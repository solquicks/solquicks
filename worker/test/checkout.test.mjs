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
  eq('looking again changes nothing', all(env, 'entitlements').length + all(env, 'refunds_owed').length, 1);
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
