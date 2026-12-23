// The 1% from quote to settlement, through the real worker.
//
// platform-cut tests the rule and verify-invoice tests the gate; this one
// walks a whole order: what a creator's storefront quotes, what the customer's
// wallet has to send, what settles, and what the books then say.
import {
  HOUR, advance, chain, pay, freshEnv, call, runScheduled, payments, wallet, signIn,
  TREASURY, ok, eq, section, finish
} from './harness.mjs';

const BUYER = wallet(77);
const CREATOR = wallet(64);
const who = { name: 'Test Guest', contact: '@guest' };

const ADMIN = 'admin-test';

async function shop(slug = 'nova', owner = CREATOR) {
  const env = freshEnv({ ADMIN_TOKEN: ADMIN });
  env._db.prepare(
    'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, ' +
    'usdc_pct, token_pct, platform_pct, status, created_at) ' +
    "VALUES (?, ?, ?, '[]', '[]', ?, 100, 0, 10, 'live', ?)"
  ).run(slug, owner, slug, 'inv-' + slug, Date.now());
  const token = signIn(env, owner);
  await call(env, 'POST', '/api/site/hours', { token, body: {
    site: slug, open: 7, close: 23, tz: 'America/New_York', days: [0, 1, 2, 3, 4, 5, 6] } });
  await call(env, 'POST', '/api/site/services', { token, body: {
    site: slug, ref: 'coaching', name: 'Coaching', mode: 'slot', minutes: 60, price: 200 } });
  return env;
}
const row = (env, table, ref) =>
  env._db.prepare('SELECT * FROM ' + table + ' WHERE ref = ?').get(ref);
const holdOne = async (env, slug) => {
  const slots = (await call(env, 'GET', '/api/booking/slots?type=coaching&site=' + slug)).body.slots;
  const at = slots.filter((s) => !s.rush)[0].starts;
  return (await call(env, 'POST', '/api/booking/hold',
    { token: signIn(env, BUYER), body: { type: 'coaching', startsAt: at, site: slug, ...who } })).body;
};

section('what a storefront quotes');
{
  const env = await shop();
  const d = await holdOne(env, 'nova');
  eq('the price is unchanged', d.usdc, 200_000_000);
  eq('and still quoted at the creator', d.payTo, CREATOR);
  eq('our share is named separately', d.feeUsdc, 2_000_000);
  eq('at our own treasury, no new address', d.feeTo, TREASURY);
  eq('the creator is owed the rest', d.payeeUsdc, 198_000_000);
  eq('which adds back to the price', d.payeeUsdc + d.feeUsdc, d.usdc);

  const stored = row(env, 'bookings', d.ref);
  eq('written onto the order at hold time, not worked out later', stored.fee_usdc, 2_000_000);
  eq('with the wallet it goes to', stored.fee_to, TREASURY);
  ok('and nothing recorded as taken until it settles', stored.fee_taken === null);
}

section('our own site quotes no split');
{
  const env = freshEnv();
  const slots = (await call(env, 'GET', '/api/booking/slots?type=space')).body.slots;
  const at = slots.filter((s) => !s.rush)[0].starts;
  const d = (await call(env, 'POST', '/api/booking/hold',
    { token: signIn(env, BUYER), body: { type: 'space', startsAt: at, ...who } })).body;
  eq('we are already the payee', d.payTo, TREASURY);
  eq('so there is nothing to divert', d.feeUsdc, 0);
  eq('and no second address', d.feeTo, null);
  eq('the whole total is theirs', d.payeeUsdc, d.usdc);
}

section('paying it');
{
  const env = await shop();
  const d = await holdOne(env, 'nova');
  pay({ from: BUYER, usdc: d.payeeUsdc, to: CREATOR, reference: d.reference,
    also: { to: TREASURY, usdc: d.feeUsdc } });
  eq('the poll settles it', (await call(env, 'GET', '/api/booking/watch?ref=' + d.ref)).body.status, 'paid');
  const stored = row(env, 'bookings', d.ref);
  eq('and records what we actually took', stored.fee_taken, 2_000_000);
  eq('one payment, once', payments(env), 1);
}

section('a payment that skips our share does not settle');
{
  const env = await shop();
  const d = await holdOne(env, 'nova');
  // 99% to the creator and nothing to us: settling this would be a one per
  // cent discount anybody could help themselves to.
  pay({ from: BUYER, usdc: d.payeeUsdc, to: CREATOR, reference: d.reference });
  const watch = await call(env, 'GET', '/api/booking/watch?ref=' + d.ref);
  ok('the poll does not call it paid', watch.body.status !== 'paid');
  eq('the order is still held', row(env, 'bookings', d.ref).status, 'held');
  eq('and nothing is recorded against it', payments(env), 0);
}

section('a page from before the split still works');
{
  const env = await shop();
  const d = await holdOne(env, 'nova');
  // The whole total in one transfer, which is all an older page knows how to
  // send. The creator has every penny the customer paid, so the order is
  // good and our share is simply not taken.
  pay({ from: BUYER, usdc: d.usdc, to: CREATOR, reference: d.reference });
  eq('it settles', (await call(env, 'GET', '/api/booking/watch?ref=' + d.ref)).body.status, 'paid');
  eq('with nothing taken', row(env, 'bookings', d.ref).fee_taken, 0);
  ok('and we are told we did not get it',
    chain.alerts.some((a) => /share not taken/i.test(a)), chain.alerts.join(' | '));
  // The books have to say nothing was taken, not what the rate says was due:
  // a figure worked out from the rate would claim $2 we never received.
  const books = (await call(env, 'GET', '/api/site/earnings?site=nova',
    { token: signIn(env, CREATOR) })).body;
  eq('the sale is counted', books.total, 200);
  eq('and our share is reported as nothing, because it was', books.ourCut, 0);
}

section('the terms on the order are the terms, not today\'s');
{
  const env = await shop();
  const d = await holdOne(env, 'nova');
  // As if this had been quoted at a different rate. Nothing about the order
  // changes except the share written on it -- so a settlement that worked the
  // figure out again instead of reading it would demand 2.00 and refuse the
  // 5.00 this customer was actually shown and actually sent.
  env._db.prepare('UPDATE bookings SET fee_usdc = 5000000 WHERE ref = ?').run(d.ref);
  pay({ from: BUYER, usdc: 195_000_000, to: CREATOR, reference: d.reference,
    also: { to: TREASURY, usdc: 5_000_000 } });
  eq('paying what the order says settles it',
    (await call(env, 'GET', '/api/booking/watch?ref=' + d.ref)).body.status, 'paid');
  eq('and that is what is recorded as taken', row(env, 'bookings', d.ref).fee_taken, 5_000_000);
}

section('an order quoted before the split existed');
{
  const env = await shop();
  const d = await holdOne(env, 'nova');
  // NULL terms: exactly how every row in the live database reads today.
  env._db.prepare('UPDATE bookings SET fee_usdc = NULL, fee_to = NULL WHERE ref = ?').run(d.ref);
  pay({ from: BUYER, usdc: d.usdc, to: CREATOR, reference: d.reference });
  eq('is settled the way it always was', (await call(env, 'GET', '/api/booking/watch?ref=' + d.ref)).body.status, 'paid');
  eq('and takes nothing', row(env, 'bookings', d.ref).fee_taken, 0);
}

section('the earnings a creator reads');
{
  const env = await shop();
  const d = await holdOne(env, 'nova');
  pay({ from: BUYER, usdc: d.payeeUsdc, to: CREATOR, reference: d.reference,
    also: { to: TREASURY, usdc: d.feeUsdc } });
  await call(env, 'GET', '/api/booking/watch?ref=' + d.ref);
  const books = (await call(env, 'GET', '/api/site/earnings?site=nova',
    { token: signIn(env, CREATOR) })).body;
  eq('the sale is counted whole', books.total, 200);
  eq('and our share is shown as what it really was', books.ourCut, 2);
  eq('with the rate it was taken at', books.ourCutPct, 1);
}

section('a paused storefront');
{
  const env = await shop();
  env._db.prepare('UPDATE sites SET payments_paused_at = ? WHERE slug = ?').run(Date.now(), 'nova');
  const res = await call(env, 'POST', '/api/booking/hold',
    { token: signIn(env, BUYER), body: { type: 'coaching', startsAt: Date.now() + 3 * 24 * HOUR, site: 'nova', ...who } });
  eq('takes no order at all, so there is nothing to split', res.status, 503);
}

section('what we owe back when a refund is due');
{
  const env = await shop();
  const d = await holdOne(env, 'nova');
  // Paid after the hold ended AND after the hour itself has gone, so there is
  // nothing left to honour. A late payment for an hour still free is booked
  // instead, which is why the clock has to go past the hour and not just
  // past the twenty-minute hold.
  advance(4 * 24 * HOUR);
  await call(env, 'GET', '/api/booking/types');
  await runScheduled(env);
  const sig = pay({ from: BUYER, usdc: d.payeeUsdc, to: CREATOR, reference: d.reference,
    also: { to: TREASURY, usdc: d.feeUsdc } });
  await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });
  eq('the order is marked for refund', row(env, 'bookings', d.ref).status, 'refund');

  const owed = env._db.prepare('SELECT * FROM refunds_owed WHERE ref = ?').get(d.ref);
  ok('and our share is written down as a debt', !!owed);
  eq('for what we actually received', owed && owed.usdc, 2_000_000);
  eq('owed to the wallet that paid', owed && owed.buyer, BUYER);
  ok('not marked returned', owed && owed.returned_at === null);
  ok('the alert says what each side owes',
    chain.alerts.some((a) => /storefront owes/.test(a) && /we owe/.test(a)), chain.alerts.join(' | '));

  const list = (await call(env, 'GET', '/api/admin/refunds',
    { headers: { Authorization: 'Bearer ' + ADMIN } })).body;
  eq('it is on the list to send by hand', list.refunds.length, 1);
  eq('totalled in dollars', list.owedUsd, 2);

  // Closed only against a transaction in which the buyer really got it.
  const nothing = await call(env, 'POST', '/api/admin/refunds/returned', {
    headers: { Authorization: 'Bearer ' + ADMIN },
    body: { ref: d.ref, signature: pay({ from: TREASURY, usdc: 1, to: BUYER }) },
  });
  eq('a short return is refused', nothing.status, 409);
  ok('and the debt still stands',
    env._db.prepare('SELECT * FROM refunds_owed WHERE ref = ?').get(d.ref).returned_at === null);

  const back = pay({ from: TREASURY, usdc: 2_000_000, to: BUYER });
  const done = await call(env, 'POST', '/api/admin/refunds/returned', {
    headers: { Authorization: 'Bearer ' + ADMIN },
    body: { ref: d.ref, signature: back },
  });
  eq('the real one closes it', done.status, 200);
  const twice = await call(env, 'POST', '/api/admin/refunds/returned', {
    headers: { Authorization: 'Bearer ' + ADMIN },
    body: { ref: d.ref, signature: back },
  });
  eq('and only once', twice.status, 409);
}

finish();
