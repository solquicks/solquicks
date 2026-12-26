// Creator plan checkout: who gets which price, what a payment buys, what a
// code can do, and that no payment is ever both kept and forgotten.

import {
  MIN, HOUR, clock, advance, TREASURY, chain, pay, freshEnv, call as rawCall, runScheduled,
  wallet, signIn, eq, ok, section, finish
} from './harness.mjs';
import { batchAt, PLANS } from '../src/checkout.js';

const ON = { CHECKOUT_LIVE: 'true', CREATOR_AGREEMENT_VERSION: 'v1', ADMIN_TOKEN: 'admin-test' };
const live = (extra) => freshEnv(Object.assign({}, ON, extra));
const call = (env, who, method, path, body) =>
  rawCall(env, method, path, { body, token: who === null ? undefined : signIn(env, who) });
const hold = (env, who, plan, more) =>
  call(env, who, 'POST', '/api/checkout/hold', Object.assign({ plan, agreement: 'v1' }, more));
const look = (env, who, ref) => call(env, who, 'GET', '/api/checkout/order?ref=' + ref);
const order = (env, ref) => env._db.prepare('SELECT * FROM plan_orders WHERE ref = ?').get(ref);
const all = (env, table) => env._db.prepare('SELECT * FROM ' + table).all();
const makeCode = (env, more) => rawCall(env, 'POST', '/api/checkout/codes', {
  token: 'admin-test',
  body: Object.assign({ kind: 'waive', plans: ['pro', 'fox'], maxUses: 5, expiresAt: clock + 24 * HOUR }, more)
});
let n = 0;
// Paid orders put straight in the table, to stand at the edge of a batch.
function sell(env, count, plan = 'pro') {
  const s = env._db.prepare('INSERT INTO plan_orders (ref, account_wallet, plan, batch, list_units, total_units, ' +
    "reference, pay_to, status, hold_until, agreement_version, created_at) VALUES (?, ?, ?, 1, 1, 1, ?, ?, 'paid', 0, 'v1', 0)");
  for (let i = 0; i < count; i++) { n++; s.run('OLD-' + n, 'w' + n, plan, 'r' + n, TREASURY); }
}
const A = wallet(1), B = wallet(2), C = wallet(3);

section('switched off');
{
  const env = live({ CHECKOUT_LIVE: 'false' });
  eq('plans are not listed', (await call(env, A, 'GET', '/api/checkout/plans')).status, 404);
  eq('nobody can open an order', (await hold(env, A, 'pro')).status, 404);
  eq('no code can be made', (await makeCode(env)).status, 404);
  eq('no agreement means nothing is sold', (await hold(live({ CREATOR_AGREEMENT_VERSION: '' }), A, 'pro')).status, 503);
}

section('opening an order');
{
  const env = live();
  eq('signed out is asked to sign in', (await call(env, null, 'POST', '/api/checkout/hold', { plan: 'pro', agreement: 'v1' })).status, 401);
  eq('the agreement has to be accepted', (await hold(env, A, 'pro', { agreement: 'v0' })).status, 409);
  eq('Scout is not something to buy', (await hold(env, A, 'scout')).status, 400);
  eq('nor is a made-up plan', (await hold(env, A, 'constructor')).status, 400);
  const h = await hold(env, A, 'pro', { price: 1, total: 1, usdc: 1, platformPct: 0, batch: 0, payTo: B, wallet: B });
  eq('a price sent by the page is ignored', h.body.usdc, 100e6);
  eq('so is where to pay', h.body.payTo, TREASURY);
  eq('and whose order it is', order(env, h.body.ref).account_wallet, A);
  eq('the agreement version is kept', order(env, h.body.ref).agreement_version, 'v1');
  const again = await hold(env, A, 'fox');
  eq('one open order each', again.status, 409);
  eq('and it is handed back', again.body.order.ref, h.body.ref);
  eq('nobody else can read it', (await look(env, B, h.body.ref)).status, 404);
  const two = await Promise.all([hold(env, C, 'pro'), hold(env, C, 'pro')]);
  eq('two tabs open one order', all(env, 'plan_orders').filter((o) => o.account_wallet === C).length, 1);
  ok('and one of them says so', two.some((r) => r.status === 409));
}

section('which price');
{
  eq('the hundredth is the first price', batchAt(99).index, 0);
  eq('the next is the second', batchAt(100).index, 1);
  eq('up to four hundred', batchAt(399).index, 1);
  eq('then the last', batchAt(400).index, 2);
  const env = live();
  sell(env, 99);
  const race = await Promise.all([hold(env, A, 'pro'), hold(env, B, 'pro')]);
  eq('one buyer gets the last first-price place', race.filter((r) => r.status === 200).length, 1);
  const lost = race.find((r) => r.status !== 200);
  eq('the other is told to try again, not charged more', lost.body.retry, true);
  eq('places are counted per plan', (await hold(env, C, 'fox')).body.usdc, 200e6);
  const loser = race[0].status === 200 ? B : A;
  advance(31 * MIN);
  eq('the place is still kept during the grace', (await hold(env, loser, 'pro')).status, 409);
  advance(5 * MIN);
  eq('and is free after it', (await hold(env, loser, 'pro')).body.usdc, 100e6);
  sell(env, 1);
  const list = await call(env, null, 'GET', '/api/checkout/plans');
  eq('the hundred-and-first pays the next price', list.body.plans.find((p) => p.id === 'pro').usd, 150);
}

section('paying');
{
  const env = live();
  const h = (await hold(env, A, 'founder')).body;
  pay({ from: A, usdc: 400e6, reference: h.reference });
  eq('too little buys nothing', (await look(env, A, h.ref)).body.status, 'held');
  pay({ from: A, usdc: 500e6 });
  eq('nor does a payment without the reference', (await look(env, A, h.ref)).body.status, 'held');
  pay({ from: A, usdc: 500e6, to: B, reference: h.reference });
  eq('nor one to another wallet', (await look(env, A, h.ref)).body.status, 'held');
  pay({ from: B, usdc: 500e6, reference: h.reference });
  const seen = await Promise.all([look(env, A, h.ref), look(env, A, h.ref), look(env, A, h.ref)]);
  ok('paid, from a different wallet', seen.every((r) => r.body.status === 'paid'));
  eq('one entitlement however many ask', all(env, 'entitlements').length, 1);
  eq('it belongs to the account, not the payer', all(env, 'entitlements')[0].wallet, A);
  eq('and is for what was bought', all(env, 'entitlements')[0].plan, 'founder');
  await runScheduled(env); await look(env, A, h.ref);
  eq('looking again changes nothing', all(env, 'entitlements').length, 1);
  eq('and the $400 sent first is owed back, once', all(env, 'refunds_owed').map((r) => r.buyer + r.usdc).join(), A + '400000000');
}
{
  // One transfer carrying two orders' references must not pay for both.
  const env = live();
  const a = (await hold(env, A, 'pro')).body, b = (await hold(env, B, 'pro')).body;
  const sig = pay({ from: A, usdc: 100e6, reference: a.reference });
  chain.txs.get(sig).transaction.message.accountKeys.push({ pubkey: b.reference });
  chain.byRef.set(b.reference, [{ signature: sig, err: null }]);
  await Promise.all([look(env, A, a.ref), look(env, B, b.ref)]);
  eq('one payment pays one order', all(env, 'entitlements').length, 1);
  eq('and owes nothing', all(env, 'refunds_owed').length, 0);
}
{
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  pay({ from: A, usdc: 100e6, reference: h.reference });
  env.DB.failBefore(/INSERT INTO entitlements/);
  await look(env, A, h.ref);
  eq('a write that fails undoes the lot', all(env, 'payments').length + all(env, 'entitlements').length, 0);
  eq('and the order is still open', order(env, h.ref).status, 'held');
  eq('so the next look finishes it', (await look(env, A, h.ref)).body.status, 'paid');
}
{
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  for (let i = 0; i < 5; i++) pay({ from: C, usdc: 1, reference: h.reference });
  pay({ from: A, usdc: 100e6, reference: h.reference });
  for (let i = 0; i < 60; i++) pay({ from: C, usdc: 1, reference: h.reference });
  eq('junk with the reference cannot hide the payment', (await look(env, A, h.ref)).body.status, 'paid');
}

section('a payment buried under junk');
{
  // A first try that fails makes the reference public before anything is paid.
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  pay({ from: A, usdc: 100e6, reference: h.reference, failed: true });
  for (let i = 0; i < 90; i++) pay({ from: C, usdc: 1, reference: h.reference });
  pay({ from: A, usdc: 100e6, reference: h.reference });
  advance(3 * MIN);
  let looks = 0;
  while (looks < 12 && order(env, h.ref).status !== 'paid') { looks++; await look(env, A, h.ref); }
  eq('found within a few looks, never re-reading the same junk', looks, 5);
  eq('with its plan', all(env, 'entitlements').length, 1);
  await look(env, A, h.ref);
  const before = chain.rpcCalls.length;
  await look(env, A, h.ref);
  eq('and what was read is not read again', chain.rpcCalls.slice(before).join(), 'getSignaturesForAddress');
}
{
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  pay({ from: A, usdc: 100e6, reference: h.reference, failed: true });
  for (let i = 0; i < 90; i++) pay({ from: C, usdc: 1, reference: h.reference });
  const sig = pay({ from: A, usdc: 100e6, reference: h.reference });
  const r = await call(env, A, 'GET', '/api/checkout/order?ref=' + h.ref + '&signature=' + sig);
  eq('the buyer\'s own page settles it at once', r.body.status, 'paid');
  const b = (await hold(env, B, 'pro')).body;
  const stolen = await call(env, B, 'GET', '/api/checkout/order?ref=' + b.ref + '&signature=' + sig);
  eq('somebody else\'s payment does not settle mine', stolen.body.status, 'held');
  eq('and nothing is owed for it', all(env, 'refunds_owed').length, 0);
}
{
  // More than can be listed: the oldest are out of sight, so say so and mark nothing.
  const env = live({ TELEGRAM_ALERT_TOKEN: 't', TELEGRAM_ALERT_CHAT: 'c' });
  const h = (await hold(env, A, 'pro')).body;
  const real = pay({ from: A, usdc: 100e6, reference: h.reference });
  const junk = Array.from({ length: 5100 }, (_, i) => ({ signature: 'junk' + i, err: null, blockTime: Math.floor(clock / 1000) }));
  const dust = chain.txs.get(pay({ from: C, usdc: 1, reference: h.reference }));
  for (const j of junk) chain.txs.set(j.signature, dust);
  chain.byRef.set(h.reference, junk.concat(chain.byRef.get(h.reference)));
  advance(3 * MIN); chain.alerts.length = 0;
  await look(env, A, h.ref); await look(env, A, h.ref);
  eq('nothing is marked as read past what could be listed', order(env, h.ref).read_to, null);
  eq('it is reported, once', chain.alerts.filter((a) => a.includes(h.ref)).length, 1);
  eq('and the signature still settles it',
    (await call(env, A, 'GET', '/api/checkout/order?ref=' + h.ref + '&signature=' + real)).body.status, 'paid');
}
{
  // A node that has not caught up shows a newer transaction before an older one.
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  pay({ from: A, usdc: 100e6, reference: h.reference });
  const real = chain.byRef.get(h.reference)[0];
  pay({ from: C, usdc: 1, reference: h.reference });
  const newest = chain.byRef.get(h.reference)[0];
  chain.byRef.set(h.reference, [newest]);
  await look(env, A, h.ref);
  chain.byRef.set(h.reference, [newest, real]);
  eq('a payment that turns up behind a newer one is still found', (await look(env, A, h.ref)).body.status, 'paid');
}
{
  // One nobody can read must not hide the one behind it, or be passed too soon.
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  const bad = pay({ from: C, usdc: 100e6, reference: h.reference });
  const tx = chain.txs.get(bad); chain.txs.delete(bad);
  chain.byRef.set(h.reference, [{ signature: bad, err: null, blockTime: tx.blockTime }]);
  pay({ from: A, usdc: 100e6, reference: h.reference });
  advance(3 * MIN);
  eq('the one behind it is honoured', (await look(env, A, h.ref)).body.status, 'paid');
  eq('it is not passed while it might still be read', order(env, h.ref).read_to, null);
  chain.txs.set(bad, tx);
  await look(env, A, h.ref);
  eq('and once it can be read, it is owed back', all(env, 'refunds_owed').map((r) => r.buyer).join(), C);
}

{
  // An on-time payment nobody can read yet, then a late one.
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  const first = pay({ from: A, usdc: 100e6, reference: h.reference });
  const tx = chain.txs.get(first); chain.txs.delete(first);
  chain.byRef.set(h.reference, [{ signature: first, err: null, blockTime: tx.blockTime }]);
  advance(40 * MIN);
  const second = pay({ from: A, usdc: 100e6, reference: h.reference });
  await call(env, A, 'GET', '/api/checkout/order?ref=' + h.ref + '&signature=' + second);
  ok('a late one does not close the order meanwhile', order(env, h.ref).status !== 'refunded');
  chain.txs.set(first, tx);
  eq('so the one in time still buys the plan', (await look(env, A, h.ref)).body.status, 'paid');
  eq('and the late one is owed back', all(env, 'refunds_owed').map((r) => r.signature).join(), second);
}
{
  const env = live({ TELEGRAM_ALERT_TOKEN: 't', TELEGRAM_ALERT_CHAT: 'c' });
  const h = (await hold(env, A, 'pro')).body;
  chain.byRef.set(h.reference, [{ signature: 'gone', err: null, blockTime: Math.floor(clock / 1000) }]);
  chain.alerts.length = 0;
  // Already old the first time anybody looks: it still gets its hour.
  advance(3 * HOUR);
  await look(env, A, h.ref);
  eq('an old one is not passed the first time it cannot be read', order(env, h.ref).read_to, null);
  advance(59 * MIN); await look(env, A, h.ref);
  eq('nor within an hour of that', order(env, h.ref).read_to, null);
  eq('and nothing is reported yet', chain.alerts.filter((a) => a.includes('gone')).length, 0);
  advance(2 * MIN);
  await look(env, A, h.ref); await look(env, A, h.ref);
  eq('one that never can be read is passed after an hour of tries', order(env, h.ref).read_to, 'gone');
  eq('and reported once', chain.alerts.filter((a) => a.includes('gone')).length, 1);
  const v = (await look(env, A, h.ref)).body;
  eq('an ended hold shows nowhere to pay', JSON.stringify([v.payTo, v.reference]), '[null,null]');
}

{
  // Paid in time and found late, on the one look where the node could not read it.
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  const sig = pay({ from: A, usdc: 100e6, reference: h.reference });
  const tx = chain.txs.get(sig); chain.txs.delete(sig);
  chain.byRef.set(h.reference, [{ signature: sig, err: null, blockTime: tx.blockTime }]);
  advance(2 * HOUR); await look(env, A, h.ref);
  chain.txs.set(sig, tx); advance(5 * MIN);
  eq('a payment one look could not read is still honoured', (await look(env, A, h.ref)).body.status, 'paid');
}

section('the wrong amount');
{
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  pay({ from: B, usdc: 99e6, reference: h.reference });
  const short = (await look(env, A, h.ref)).body;
  eq('$99 for a $100 plan leaves the order open', short.status, 'held');
  ok('and says what happened', /\$99\.00.*sent back/.test(short.note), short.note);
  pay({ from: B, usdc: 101e6, reference: h.reference });
  await Promise.all([look(env, A, h.ref), look(env, A, h.ref)]); await runScheduled(env);
  eq('both are owed back, once each, to whoever paid',
    all(env, 'refunds_owed').map((r) => r.buyer === B && r.usdc).join(), '99000000,101000000');
  pay({ from: C, usdc: 5000, reference: h.reference });
  await look(env, A, h.ref);
  eq('dust is not a debt', all(env, 'refunds_owed').length, 2);
  pay({ from: A, sol: 1e9, reference: h.reference });
  ok('SOL is said to be coming back', /SOL/.test((await look(env, A, h.ref)).body.note));
  eq('and is written down', all(env, 'payments').filter((p) => p.purpose.endsWith(':sol')).map((p) => p.lamports).join(), '1000000000');
  pay({ from: A, usdc: 100e6, reference: h.reference });
  eq('the right amount still buys it', (await look(env, A, h.ref)).body.status, 'paid');
}

section('the scheduled look stays inside the free plan');
{
  const env = live();
  for (let i = 0; i < 25; i++) {
    const h = (await hold(env, wallet(500 + i), 'pro')).body;
    pay({ from: wallet(500 + i), usdc: 100e6, reference: h.reference });
  }
  const calls = () => chain.rpcCalls.filter((m) => m === 'getTransaction' || m === 'getSignaturesForAddress').length;
  let before = calls();
  await runScheduled(live());
  const usual = calls() - before;
  before = calls();
  await runScheduled(env);
  ok('one run adds at most sixteen outside calls', calls() - before - usual <= 16, calls() - before - usual);
  for (let i = 0; i < 4; i++) { advance(MIN); await runScheduled(env); }
  eq('and nobody is left out', all(env, 'plan_orders').filter((o) => o.status === 'paid').length, 25);
}

section('one order full of junk does not hold up the rest');
{
  const env = live({ TELEGRAM_ALERT_TOKEN: 't', TELEGRAM_ALERT_CHAT: 'c' });
  const bad = [];
  for (let i = 0; i < 3; i++) {
    const h = (await hold(env, wallet(600 + i), 'pro')).body;
    for (let k = 0; k < 120; k++) pay({ from: C, usdc: 1, reference: h.reference });
    bad.push(h.ref);
  }
  const good = (await hold(env, A, 'pro')).body;
  pay({ from: A, usdc: 100e6, reference: good.reference });
  advance(3 * MIN);
  chain.alerts.length = 0;
  await runScheduled(env); advance(30 * MIN); await runScheduled(env);
  eq('somebody behind three of them is settled within two runs', order(env, good.ref).status, 'paid');
  eq('nobody is told yet', chain.alerts.filter((a) => a.includes('than we have read')).length, 0);
  advance(4 * HOUR);
  await runScheduled(env); await runScheduled(env);
  eq('after hours still behind, each is reported once',
    bad.filter((r) => chain.alerts.filter((a) => a.includes(r) && a.includes('than we have read')).length === 1).length, 3);
}

section('a buried order is read faster, and never given up on while unread');
{
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  for (let k = 0; k < 40; k++) pay({ from: C, usdc: 1, reference: h.reference });
  pay({ from: A, usdc: 100e6, reference: h.reference });
  advance(3 * MIN);
  let runs = 0;
  while (runs < 20 && order(env, h.ref).status !== 'paid') { runs++; await runScheduled(env); advance(MIN); }
  // Forty-one to read. Five calls a run would be eleven runs.
  ok('calls nobody else needs go to the order still behind', runs <= 4, runs);
  await runScheduled(env);
  eq('read to the end, it is no longer marked', order(env, h.ref).behind, 0);
}
{
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  for (let k = 0; k < 60; k++) pay({ from: C, usdc: 1, reference: h.reference });
  pay({ from: A, usdc: 100e6, reference: h.reference });
  const quiet = (await hold(env, B, 'pro')).body;
  advance(3 * MIN);
  await runScheduled(env);
  eq('it is marked as not read to the end', order(env, h.ref).behind, 1);
  eq('one with nothing on it is not', order(env, quiet.ref).behind, 0);
  advance(80 * HOUR);
  const looked = order(env, quiet.ref).checked_at;
  for (let i = 0; i < 6; i++) { await runScheduled(env); advance(MIN); }
  eq('past 72 hours the payment is still found', order(env, h.ref).status, 'paid');
  eq('and an order that was read to the end is let go', order(env, quiet.ref).checked_at, looked);
}
{
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  for (let k = 0; k < 60; k++) pay({ from: C, usdc: 1, reference: h.reference });
  advance(3 * MIN);
  await runScheduled(env);
  advance(31 * 24 * HOUR);
  const looked = order(env, h.ref).checked_at;
  await runScheduled(env);
  eq('after 30 days even that stops', order(env, h.ref).checked_at, looked);
}

section('a failed lookup is not the same as nothing there');
{
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  for (let k = 0; k < 60; k++) pay({ from: C, usdc: 1, reference: h.reference });
  pay({ from: A, usdc: 100e6, reference: h.reference });
  advance(3 * MIN);
  await runScheduled(env);
  advance(73 * HOUR);
  const real = globalThis.fetch;
  let refused = 0;
  globalThis.fetch = async (url, init) => {
    if (init && typeof init.body === 'string' && init.body.includes('getSignaturesForAddress')) {
      refused++;
      return new Response('slow down', { status: 429 });
    }
    return real(url, init);
  };
  await runScheduled(env);
  globalThis.fetch = real;
  ok('the lookup really was refused', refused > 0, refused);
  eq('it is still marked as not read to the end', order(env, h.ref).behind, 1);
  for (let i = 0; i < 6; i++) { advance(MIN); await runScheduled(env); }
  eq('so the payment is found once lookups work again', order(env, h.ref).status, 'paid');
}
{
  // Too many to list, and every one that can be listed failed on chain.
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  pay({ from: A, usdc: 100e6, reference: h.reference });
  const junk = Array.from({ length: 5100 }, (_, i) => ({ signature: 'dud' + i, err: {}, blockTime: Math.floor(clock / 1000) }));
  chain.byRef.set(h.reference, junk.concat(chain.byRef.get(h.reference)));
  advance(3 * MIN);
  await runScheduled(env);
  eq('nothing listed needed reading, and it is still not read to the end', order(env, h.ref).behind, 1);
}

section('late, twice, and switched off in between');
{
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  advance(33 * MIN);
  pay({ from: A, usdc: 100e6, reference: h.reference });
  advance(HOUR);
  env.CHECKOUT_LIVE = 'false';
  await runScheduled(env);
  eq('paid in time but found after it lapsed, switch off: honoured', order(env, h.ref).status, 'paid');
  eq('with its entitlement', all(env, 'entitlements').length, 1);
  pay({ from: B, usdc: 100e6, reference: h.reference });
  await runScheduled(env); await runScheduled(env);
  const owed = all(env, 'refunds_owed');
  eq('a second payment is owed back once', owed.length, 1);
  eq('in full', owed[0].usdc, 100e6);
  eq('to whoever sent it', owed[0].buyer, B);
  eq('and buys nothing more', all(env, 'entitlements').length, 1);
}
{
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  advance(36 * MIN);
  pay({ from: A, usdc: 100e6, reference: h.reference });
  await Promise.all([look(env, A, h.ref), look(env, A, h.ref)]);
  eq('too late: no plan', all(env, 'entitlements').length, 0);
  eq('the whole amount is owed back, once', all(env, 'refunds_owed').map((r) => r.usdc).join(), '100000000');
  eq('and the order says so', order(env, h.ref).status, 'refunded');
}
{
  const env = live();
  const h = (await hold(env, A, 'pro')).body;
  await call(env, A, 'POST', '/api/checkout/cancel', { ref: h.ref });
  eq('cancelling lets them pick again', (await hold(env, A, 'fox')).status, 200);
  advance(2 * MIN);
  pay({ from: A, usdc: 100e6, reference: h.reference });
  eq('a payment already on its way still counts', (await look(env, A, h.ref)).body.status, 'paid');
  eq('nobody else can cancel it', (await call(env, B, 'POST', '/api/checkout/cancel', { ref: h.ref })).status, 404);
}
{
  const env = live();
  for (let i = 0; i < 3; i++) {
    const h = (await hold(env, A, 'pro')).body;
    await call(env, A, 'POST', '/api/checkout/cancel', { ref: h.ref });
  }
  eq('one wallet cannot open and cancel its way through the places', (await hold(env, A, 'pro')).status, 409);
}

section('codes');
{
  const env = live();
  eq('only the owner makes them', (await call(env, A, 'POST', '/api/checkout/codes', {})).status, 401);
  eq('or lists them', (await call(env, A, 'GET', '/api/checkout/codes')).status, 401);
  eq('an expiry is required', (await makeCode(env, { expiresAt: undefined })).status, 400);
  eq('so is a limit', (await makeCode(env, { maxUses: undefined })).status, 400);
  eq('and a real plan', (await makeCode(env, { plans: ['scout'] })).status, 400);
  const code = (await makeCode(env, { maxUses: 1 })).body.code;
  ok('ten characters nobody chose', /^[A-HJKMNP-Z2-9]{10}$/.test(code), code);
  const wrong = await hold(env, A, 'pro', { code: 'WRONGCODE2' });
  const notFor = await hold(env, A, 'founder', { code });
  eq('a wrong code is refused', wrong.status, 400);
  eq('and answers the same as one for another plan', JSON.stringify(notFor.body), JSON.stringify(wrong.body));
  const race = await Promise.all([hold(env, A, 'pro', { code }), hold(env, B, 'pro', { code })]);
  eq('the last use goes to one person', race.filter((r) => r.status === 200).length, 1);
  const won = race.find((r) => r.status === 200).body;
  eq('nothing to pay, so it is settled', won.status, 'paid');
  eq('with one entitlement', all(env, 'entitlements').length, 1);
  eq('marked as from a code', all(env, 'entitlements')[0].source, 'code');
  eq('which is not refundable', won.refundable, false);
  const who = order(env, won.ref).account_wallet;
  eq('and cannot be turned into money', (await call(env, who, 'POST', '/api/checkout/refund', { ref: won.ref })).status, 409);
  eq('no debt was written', all(env, 'refunds_owed').length, 0);
}
{
  const env = live();
  const five = (await makeCode(env, { kind: 'amount_off', offUsd: 5, plans: ['pro'] })).body.code;
  const h = await hold(env, A, 'pro', { code: five.toLowerCase() });
  eq('five dollars off', h.body.usdc, 95e6);
  pay({ from: A, usdc: 95e6, reference: h.body.reference });
  eq('is what has to be paid', (await look(env, A, h.body.ref)).body.status, 'paid');
  eq('once each', (await hold(env, A, 'pro', { code: five })).status, 400);
  await rawCall(env, 'POST', '/api/checkout/codes/disable', { token: 'admin-test', body: { code: five } });
  eq('switched off, it stops', (await hold(env, B, 'pro', { code: five })).status, 400);
  const old = (await makeCode(env, { expiresAt: clock + MIN })).body.code;
  advance(2 * MIN);
  eq('expired, it stops', (await hold(env, B, 'pro', { code: old })).status, 400);
  sell(env, 98);
  const free = (await makeCode(env)).body.code;
  await hold(env, B, 'pro', { code: free });
  eq('a waived plan does not use up a place', (await hold(env, C, 'pro')).body.usdc, 100e6);
}
{
  const env = live();
  const code = (await makeCode(env, { maxUses: 1, kind: 'amount_off', offUsd: 10 })).body.code;
  await hold(env, A, 'pro', { code });
  advance(32 * MIN);
  eq('a use is kept through the grace', (await hold(env, B, 'pro', { code })).status, 400);
  advance(4 * MIN);
  eq('then comes back if nobody paid', (await hold(env, B, 'pro', { code })).status, 200);
}
{
  const env = live();
  for (let i = 0; i < 10; i++) await hold(env, A, 'pro', { code: 'GUESS' + i });
  eq('guessing codes runs out', (await hold(env, A, 'pro', { code: 'GUESSX' })).status, 429);
}

section('refunds');
async function bought(env, who = A) {
  const h = (await hold(env, who, 'pro')).body;
  pay({ from: B, usdc: 100e6, reference: h.reference });
  await look(env, who, h.ref);
  return h.ref;
}
{
  const env = live();
  const ref = await bought(env);
  eq('not by somebody else', (await call(env, C, 'POST', '/api/checkout/refund', { ref })).status, 404);
  env.CHECKOUT_LIVE = 'false';
  const r = await Promise.all([1, 2, 3].map(() => call(env, A, 'POST', '/api/checkout/refund', { ref })));
  eq('one request wins, with the switch off', r.filter((x) => x.status === 200).length, 1);
  const owed = all(env, 'refunds_owed');
  eq('one debt', owed.length, 1);
  eq('for what was paid', owed[0].usdc, 100e6);
  eq('to the wallet that paid', owed[0].buyer, B);
  ok('the entitlement is gone', !!all(env, 'entitlements')[0].voided_at);
  const back = pay({ from: TREASURY, to: B, usdc: 100e6 });
  const closed = await rawCall(env, 'POST', '/api/admin/refunds/returned', { token: 'admin-test', body: { ref, signature: back } });
  eq('and the existing refund screen can close it', closed.status, 200);
}
{
  // Opening a site, as the site builder will: the same conditional update.
  const env = live();
  const ref = await bought(env);
  const launch = () => env.DB.prepare(
    "UPDATE entitlements SET spent_by_site = 'site', spent_at = 1 WHERE source_ref = ? AND spent_by_site IS NULL AND voided_at IS NULL"
  ).bind(ref).run();
  const [r, l] = await Promise.all([call(env, A, 'POST', '/api/checkout/refund', { ref }), launch()]);
  eq('a refund and a launch cannot both win', (r.status === 200 ? 1 : 0) + l.meta.changes, 1);
  eq('and a debt exists only if the refund did', all(env, 'refunds_owed').length, r.status === 200 ? 1 : 0);
}
{
  const env = live();
  const ref = await bought(env);
  env._db.prepare("UPDATE entitlements SET spent_by_site = 'site'").run();
  const r = await call(env, A, 'POST', '/api/checkout/refund', { ref });
  eq('a live site is not refunded', r.status, 409);
  eq('and nothing is owed', all(env, 'refunds_owed').length, 0);
  eq('the order still stands', order(env, ref).status, 'paid');
}

section('the table of plans');
eq('Scout keeps half', PLANS.scout.platformPct + '/' + PLANS.scout.swapPct, '50/50');
for (const id of ['pro', 'fox', 'founder']) eq(id + ' is one per cent', PLANS[id].platformPct + '/' + PLANS[id].swapPct, '1/25');
eq('prices match the launch page', ['pro', 'fox', 'founder'].map((p) => PLANS[p].prices.join('-')).join(), '100-150-200,200-400-500,500-1000-1200');

finish();
