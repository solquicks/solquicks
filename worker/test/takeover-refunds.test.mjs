// Orders the last owner of a site was paid for and had not finished when a
// takeover moved it: cancelled once, and the right people owe the right money.

import { MIN, HOUR, clock, advance, chain, pay, freshEnv, call, runScheduled, wallet, signIn, eq, ok, section, finish, TREASURY } from './harness.mjs';

async function sweep(env) {
  const real = globalThis.setTimeout;
  globalThis.setTimeout = (f, ms, ...rest) => real(f, (ms || 0) / 20, ...rest);
  try { await runScheduled(env); } finally { globalThis.setTimeout = real; }
}

const DAY = 24 * HOUR;
const FOUNDER = wallet(1), EVE = wallet(2), FAN = wallet(3), PAYEE = wallet(4), BUYER = wallet(5), PHONE = wallet(6);
const START = clock;
const all = (env, sql, ...a) => env._db.prepare(sql).all(...a);
const one = (env, sql, ...a) => env._db.prepare(sql).get(...a);
const put = (env, table, cols) => env._db.prepare('INSERT INTO ' + table + ' (' + Object.keys(cols).join() + ') VALUES (' + Object.keys(cols).map(() => '?').join() + ')').run(...Object.values(cols));
const book = (env, ref, more = {}) => put(env, 'bookings', { ref, wallet: BUYER, type_id: 'x', mode: 'async', base_usd: 200, total_usd: 200, status: 'paid', name: 'Zed', contact: '@zed',
  created_at: clock - HOUR, site_slug: 'nova', pay_to: PAYEE, fee_taken: 2_000_000, fee_to: TREASURY, signature: 's' + ref, ...more });
const took = (env, n = 1, more = {}) => put(env, 'site_takeovers', { site_slug: 'nova', proposal: 'p' + n, pass_number: n, old_wallet: FOUNDER, new_wallet: FAN, opened_at: clock - 30 * MIN, passed_at: clock, applied_at: clock, ...more });
const state = (env, ref, t = 'bookings') => one(env, 'SELECT status FROM ' + t + ' WHERE ref = ?', ref).status;
const debt = (env, ref) => { const r = one(env, 'SELECT * FROM takeover_refunds WHERE ref = ?', ref); return r && r.usdc; };
const ours = (env, ref) => { const r = one(env, 'SELECT * FROM refunds_owed WHERE ref = ?', ref); return r && r.usdc; };
const list = async (env, who) => (await call(env, 'GET', '/api/takeover/refunds', { token: signIn(env, who) })).body.refunds;
const paidBack = (env, ref, signature, who = FOUNDER) => call(env, 'POST', '/api/takeover/refunds/returned', { token: signIn(env, who), body: { ref, signature } });

section('single orders');
{
  // Takeovers switched off on purpose: customers are owed all the same.
  const env = freshEnv();
  book(env, 'WORK'); book(env, 'DONE', { handled_at: clock - MIN });
  book(env, 'SOON', { mode: 'slot', starts_at: clock + HOUR }); book(env, 'TICKED', { mode: 'slot', starts_at: clock + HOUR, handled_at: clock - MIN });
  book(env, 'PAST', { mode: 'slot', starts_at: clock - MIN });
  book(env, 'ASK', { status: 'enquiry' }); book(env, 'HELD', { status: 'held' });
  book(env, 'OTHER', { site_slug: 'luna' }); book(env, 'OURS', { site_slug: null });
  book(env, 'NEW', { created_at: clock, pay_to: FAN });
  book(env, 'FREE', { fee_taken: null, fee_to: null }); book(env, 'OLDROW', { pay_to: null, fee_taken: 0 });
  book(env, 'SELF', { wallet: FOUNDER }); book(env, 'SELF2', { wallet: PAYEE });
  put(env, 'payments', { signature: 'sWORK', wallet: PHONE, lamports: 0, purpose: 'x', ts: clock });
  took(env);
  await sweep(env); await sweep(env);
  eq('what was unfinished is cancelled', ['WORK', 'SOON', 'TICKED', 'FREE', 'OLDROW', 'SELF', 'SELF2'].map((r) => state(env, r)).join(), Array(7).fill('refund').join());
  eq('what was finished, unpaid, newer or elsewhere is not', ['DONE', 'PAST', 'ASK', 'HELD', 'OTHER', 'OURS', 'NEW'].map((r) => state(env, r)).join(), 'paid,paid,enquiry,held,paid,paid,paid');
  eq('the old owner owes all but our share', debt(env, 'WORK'), 198_000_000);
  eq('and we owe our share', ours(env, 'WORK'), 2_000_000);
  eq('to the wallet that paid, not the one that booked', one(env, "SELECT buyer FROM takeover_refunds WHERE ref = 'WORK'").buyer, PHONE);
  eq('ours as well', one(env, "SELECT buyer FROM refunds_owed WHERE ref = 'WORK'").buyer, PHONE);
  eq('with no share taken they owe it all', debt(env, 'FREE'), 200_000_000);
  eq('and we owe nothing', ours(env, 'FREE'), undefined);
  eq('an order with no wallet written on it was paid to the owner', one(env, "SELECT paid_to FROM takeover_refunds WHERE ref = 'OLDROW'").paid_to, FOUNDER);
  eq('nobody owes themselves', debt(env, 'SELF') ?? debt(env, 'SELF2'), undefined);
  eq('but we still owe them our share', ours(env, 'SELF'), 2_000_000);
  const said = chain.alerts.filter((a) => a.includes('unfinished'));
  eq('it is said once', said.length, 1);
  ok('with who owes what', said[0].includes('7 unfinished orders') && said[0].includes(FOUNDER) && said[0].includes('owes customers 994.000000 USDC') && said[0].includes('We owe them 10.000000 USDC'), said[0]);

  section('a payment that lands late');
  advance(HOUR);
  env._db.prepare("UPDATE bookings SET status = 'paid' WHERE ref = 'HELD'").run();
  await sweep(env);
  eq('is caught on the next look', state(env, 'HELD') + debt(env, 'HELD'), 'refund198000000');
  advance(8 * DAY);
  book(env, 'VERYLATE', { created_at: START - HOUR });
  await sweep(env);
  eq('and nothing is touched after a week', state(env, 'VERYLATE'), 'paid');
}

section('more than one run can do');
{
  const env = freshEnv();
  for (let n = 0; n < 11; n++) book(env, 'B' + n);
  book(env, 'BAD', { wallet: null, created_at: clock - 2 * HOUR });
  took(env);
  await sweep(env);
  const left = all(env, "SELECT ref FROM bookings WHERE status = 'paid'").length;
  ok('some wait for the next run', left > 1 && left < 12, left);
  await sweep(env); await sweep(env);
  eq('all are done in the end, bar the one nobody can be paid for', all(env, "SELECT ref FROM bookings WHERE status = 'paid'").map((r) => r.ref).join(), 'BAD');
  ok('which is written down', all(env, "SELECT message FROM error_log WHERE route = 'takeover refunds'").some((r) => r.message.includes('BAD')));
}

section('two takeovers');
{
  const env = freshEnv();
  book(env, 'FIRST');
  took(env, 1);
  advance(HOUR); book(env, 'SECOND', { created_at: clock, pay_to: FAN });
  advance(HOUR); took(env, 2, { old_wallet: FAN, new_wallet: EVE, owned_since: clock - 2 * HOUR });
  await sweep(env);
  eq('each owner owes their own customers', all(env, 'SELECT owner_wallet FROM takeover_refunds ORDER BY ref').map((r) => r.owner_wallet).join(), [FOUNDER, FAN].join());
  eq('for a wallet of their own', one(env, "SELECT paid_to FROM takeover_refunds WHERE ref = 'SECOND'").paid_to, FAN);

  const late = freshEnv();
  took(late, 1);
  const had = chain.alerts.length;
  advance(6 * DAY); took(late, 2, { old_wallet: FAN, new_wallet: EVE, owned_since: clock - 6 * DAY });
  advance(2 * DAY); book(late, 'ANCIENT', { created_at: clock - 9 * DAY });
  await sweep(late);
  eq('an order from the first owner’s time is never put on the second', state(late, 'ANCIENT') + all(late, 'SELECT ref FROM takeover_refunds').length, 'paid0');
  ok('nor taken for one from before a sale', !chain.alerts.slice(had).some((a) => a.includes('worth a look')));

  const both = freshEnv();
  book(both, 'BEFORE', { created_at: clock - 9 * DAY });
  took(both, 1, { applied_at: clock - 8 * DAY });
  book(both, 'BETWEEN', { created_at: clock - 6 * DAY, pay_to: FAN });
  took(both, 2, { old_wallet: EVE, new_wallet: PHONE, owned_since: clock - 5 * DAY });
  await sweep(both);
  ok('taken, sold, then taken: only the seller’s are mentioned', / BETWEEN\./.test(chain.alerts.at(-1)) && !chain.alerts.at(-1).includes('BEFORE'), chain.alerts.at(-1));
}

section('a site that was sold first');
{
  const env = freshEnv();
  const notes = () => chain.alerts.filter((a) => a.includes('worth a look'));
  const before = notes().length;
  book(env, 'SELLERS', { created_at: clock - 3 * HOUR, name: 'Hidden' }); book(env, 'SELLERSDONE', { created_at: clock - 3 * HOUR, handled_at: clock - 150 * MIN });
  book(env, 'BUYERS', { pay_to: EVE });
  book(env, 'HASTY', { pay_to: EVE, handled_at: clock - MIN }); book(env, 'HONEST', { pay_to: EVE, handled_at: clock - 40 * MIN });
  took(env, 1, { old_wallet: EVE, owned_since: clock - 2 * HOUR });
  await sweep(env); await sweep(env);
  eq('nobody owes for what the seller was paid', state(env, 'SELLERS') + debt(env, 'SELLERS') + ours(env, 'SELLERS'), 'paidundefinedundefined');
  eq('the one who lost it owes for their own time', one(env, 'SELECT ref, owner_wallet FROM takeover_refunds').owner_wallet + debt(env, 'BUYERS'), EVE + '198000000');
  ok('and is shown nobody else’s customers', !JSON.stringify(await list(env, EVE)).includes('Hidden') && (await list(env, EVE)).length === 1);
  const said = notes().slice(before);
  eq('I am told, once', said.length, 1);
  ok('which were left alone', / SELLERS\./.test(said[0]) && !said[0].includes('SELLERSDONE') && !said[0].includes('BUYERS'), said[0]);
  ok('and which were ticked once a vote was open', / HASTY\./.test(said[0]) && !said[0].includes('HONEST'), said[0]);
  ok('but not that it was sold to get away', !said[0].includes('sold after'));
  ok('with when it was sold, and to whom', said[0].includes(new Date(clock - 2 * HOUR).toUTCString()) && said[0].includes('to ' + EVE), said[0]);
  ok('and that the seller is not known, when there is no record', said[0].includes('no record of'));

  const quiet = freshEnv();
  const asks = (n, from, to, at) => put(quiet, 'payout_nonces', { nonce: n, site_slug: 'nova', old_wallet: from, new_wallet: to, expires: at + MIN, used_at: at });
  asks('older', PAYEE, EVE, clock - 5 * DAY); asks('real', FOUNDER, EVE, clock - 2 * HOUR - 5); asks('dropped', FAN, PHONE, clock - 2 * HOUR); asks('after', FAN, EVE, clock - HOUR);
  took(quiet, 1, { old_wallet: EVE, owned_since: clock - 2 * HOUR });
  await sweep(quiet);
  ok('a sale is told even with nothing left undone, naming who sold it', notes().at(-1).includes('by ' + FOUNDER + ' to ' + EVE), notes().at(-1));

  const dodge = freshEnv();
  book(dodge, 'LEFT', { created_at: clock - HOUR }); book(dodge, 'WIPED', { created_at: clock - HOUR, handled_at: clock - 20 * MIN });
  took(dodge, 1, { old_wallet: EVE, owned_since: clock - 10 * MIN });
  await sweep(dodge);
  ok('sold with the vote already open, it says so', notes().at(-1).includes('LEFT') && notes().at(-1).includes('sold after the vote opened'), notes().at(-1));
  ok('and what the seller ticked first', / WIPED\./.test(notes().at(-1)));

  const plain = freshEnv(), had = notes().length;
  book(plain, 'JUSTONE'); took(plain);
  await sweep(plain);
  eq('with nothing odd it says nothing', notes().length, had);
}

section('orders nobody can work out');
{
  const env = freshEnv();
  for (let n = 0; n < 9; n++) book(env, 'STUCK' + n, { wallet: null, created_at: clock - 2 * HOUR });
  book(env, 'GOOD');
  put(env, 'bundles', { ref: 'GOODPACK', wallet: BUYER, bundle_id: 'five', type_id: 'x', qty: 5, base_usd: 1000, total_usd: 1000, status: 'paid', name: 'Zed', contact: '@zed', created_at: clock - HOUR, expires_at: clock + DAY, site_slug: 'nova', pay_to: PAYEE, signature: 'sGP' });
  const before = chain.alerts.length;
  took(env);
  await sweep(env); advance(30 * MIN); await sweep(env);
  eq('they do not hold up the others', state(env, 'GOOD') + state(env, 'GOODPACK', 'bundles'), 'refundrefund');
  advance(30 * MIN); await sweep(env);
  const tried = all(env, "SELECT k FROM kv_cache WHERE k LIKE 'refundstuck:%'").length;
  eq('all of them are tried', tried, 9);
  const said = chain.alerts.slice(before).filter((a) => a.includes('need a person'));
  ok('I am told once a day, not every half hour', said.length === 1 && said[0].includes('STUCK0'), said.join('|'));
  // The one tried last is the one a fixed order would never get back to.
  const last = one(env, "SELECT substr(k, 13) AS ref FROM kv_cache WHERE k LIKE 'refundstuck:%' ORDER BY ts DESC").ref;
  env._db.prepare('UPDATE bookings SET wallet = ? WHERE ref = ?').run(BUYER, last);
  for (let n = 0; n < 2; n++) { advance(30 * MIN); await sweep(env); }
  eq('one put right goes through', state(env, last) + debt(env, last), 'refund198000000');
}

section('baskets');
{
  const env = freshEnv();
  put(env, 'cart_groups', { ref: 'CART', wallet: BUYER, total_usd: 300, status: 'paid', created_at: clock - HOUR, signature: 'sCART', site_slug: 'nova', pay_to: PAYEE, fee_usdc: 3_000_000, fee_to: TREASURY, fee_taken: 3_000_000 });
  put(env, 'payments', { signature: 'sCART', wallet: PHONE, lamports: 0, purpose: 'x', ts: clock });
  const line = { group_ref: 'CART', fee_taken: null, fee_to: null, signature: null };
  book(env, 'LINE1', line); book(env, 'LINE2', { ...line, total_usd: 100, handled_at: clock - MIN });
  took(env);
  await sweep(env);
  eq('an unfinished line goes back, a finished one stays', state(env, 'LINE1') + state(env, 'LINE2'), 'refundpaid');
  eq('with its part of what we took', debt(env, 'LINE1') + '/' + ours(env, 'LINE1'), '198000000/2000000');
  eq('to whoever paid for the basket', one(env, "SELECT buyer FROM takeover_refunds WHERE ref = 'LINE1'").buyer, PHONE);
  await sweep(env);
  eq('and the basket repair adds nothing', one(env, 'SELECT COUNT(*) AS n, SUM(usdc) AS s FROM refunds_owed').n + ':' + one(env, 'SELECT SUM(usdc) AS s FROM refunds_owed').s, '1:2000000');
}

section('bundles');
{
  const env = freshEnv();
  const pack = (ref, more = {}) => put(env, 'bundles', { ref, wallet: BUYER, bundle_id: 'five', type_id: 'x', qty: 5, base_usd: 1000, total_usd: 1000, status: 'paid', name: 'Zed', contact: '@zed',
    created_at: clock - DAY, expires_at: clock + 30 * DAY, site_slug: 'nova', pay_to: PAYEE, fee_taken: 10_000_000, fee_to: TREASURY, signature: 's' + ref, ...more });
  const session = (ref, bundle, more) => book(env, ref, { bundle_ref: bundle, base_usd: 0, total_usd: 0, fee_taken: null, status: 'confirmed', mode: 'slot', ...more });
  pack('PACK'); session('USED', 'PACK', { starts_at: clock - HOUR }); session('NEXT', 'PACK', { starts_at: clock + DAY });
  session('SENT', 'PACK', { mode: 'async', handled_at: clock - MIN }); session('OWED', 'PACK', { mode: 'async' });
  pack('SPENT', { qty: 1 }); session('ONLY', 'SPENT', { starts_at: clock - HOUR });
  pack('LAPSED', { expires_at: clock - MIN });
  took(env);
  await sweep(env); await sweep(env);
  eq('three of five sessions are owed', debt(env, 'PACK') + '/' + ours(env, 'PACK'), '594000000/6000000');
  eq('the bundle can no longer be used', state(env, 'PACK', 'bundles'), 'refund');
  eq('sessions to come are off, sessions had are not', ['USED', 'NEXT', 'SENT', 'OWED'].map((r) => state(env, r)).join(), 'confirmed,returned,confirmed,returned');
  eq('a session is never refunded on its own as well', all(env, 'SELECT ref FROM takeover_refunds').length, 1);
  eq('a used-up or lapsed bundle is owed nothing', state(env, 'SPENT', 'bundles') + state(env, 'LAPSED', 'bundles'), 'paidpaid');
}

section('ads');
{
  const env = freshEnv();
  const ad = (ref, from, to) => put(env, 'banner_bookings', { ref, wallet: BUYER, weeks: 1, starts_at: clock + from, ends_at: clock + to, total_usd: 70, status: 'paid', created_at: clock - 10 * DAY, site_slug: 'nova', pay_to: PAYEE, signature: 's' + ref });
  ad('RUNNING', -5 * DAY, 2 * DAY); ad('AHEAD', 3 * DAY, 10 * DAY); ad('OVER', -9 * DAY, -2 * DAY);
  took(env);
  await sweep(env);
  eq('a running ad is owed the days it has left', debt(env, 'RUNNING'), 20_000_000);
  eq('one that never ran is owed all of it', debt(env, 'AHEAD'), 70_000_000);
  eq('one that is over, nothing', state(env, 'OVER', 'banner_bookings'), 'paid');
}

section('paying it back');
{
  const env = freshEnv();
  book(env, 'A'); book(env, 'B'); book(env, 'C');
  took(env); await sweep(env);
  eq('a visitor sees none of it', (await call(env, 'GET', '/api/takeover/refunds')).status, 401);
  eq('nor does the new owner', (await list(env, FAN)).length, 0);
  const mine = await list(env, FOUNDER);
  eq('the old owner sees each one', mine.map((r) => r.ref).join(), 'A,B,C');
  eq('with who to tell and pay', JSON.stringify([mine[0].contact, mine[0].buyer, mine[0].usdc, mine[0].site, mine[0].paidTo]), JSON.stringify(['@zed', BUYER, 198_000_000, 'nova', PAYEE]));
  const early = pay({ from: FOUNDER, to: BUYER, usdc: 198_000_000 });
  chain.txs.get(early).blockTime -= 3600;
  const refused = async (why, sig, who) => { const r = await paidBack(env, 'A', sig, who); ok(why + ' does not close it', r.status >= 400 && r.body.error, JSON.stringify(r.body)); };
  await refused('a payment nobody made', 'sigNone');
  await refused('one from before the takeover', early);
  await refused('too little', pay({ from: FOUNDER, to: BUYER, usdc: 197_999_999 }));
  await refused('too much', pay({ from: FOUNDER, to: BUYER, usdc: 198_000_001 }));
  await refused('one that failed', pay({ from: FOUNDER, to: BUYER, usdc: 198_000_000, failed: true }));
  ok('and they are told nothing was sent', /failed/.test((await paidBack(env, 'A', pay({ from: FOUNDER, to: BUYER, usdc: 198_000_000, failed: true }))).body.error));
  await refused('one to somebody else', pay({ from: FOUNDER, to: EVE, usdc: 198_000_000 }));
  await refused('somebody else’s payment', pay({ from: EVE, to: BUYER, usdc: 198_000_000 }));
  const good = pay({ from: FOUNDER, to: BUYER, usdc: 198_000_000 });
  await refused('somebody else asking', good, EVE);
  eq('the right one does', (await paidBack(env, 'A', good)).status, 200);
  eq('and saying so twice is fine', (await paidBack(env, 'A', good)).status, 200);
  eq('one payment is one refund', (await paidBack(env, 'B', good)).status, 409);
  eq('the wallet they were paid at will do', (await paidBack(env, 'B', pay({ from: PAYEE, to: BUYER, usdc: 198_000_000 }))).status, 200);
  eq('the rest is still owed', (await list(env, FOUNDER)).map((r) => r.ref).join(), 'C');
  eq('and so is our part of all three', all(env, 'SELECT ref FROM refunds_owed WHERE returned_at IS NULL').length, 3);
}

finish();
