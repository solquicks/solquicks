// Money that arrives has to reach what it bought, whichever path notices it
// first: the page's poll, its confirm call, or the scheduled sweep.

import {
  HOUR, advance, chain, pay, freshEnv, call, runScheduled, payments, wallet, signIn, ok, eq, section, finish
} from './harness.mjs';

const BUYER = wallet(77);
const OTHER = wallet(41);
const who = { name: 'Test Guest', contact: '@guest' };
const status = (env, table, ref) => env._db.prepare('SELECT status FROM ' + table + ' WHERE ref = ?').get(ref).status;
const calmSlots = async (env) =>
  (await call(env, 'GET', '/api/booking/slots?type=space')).body.slots.filter((s) => !s.rush);
const onSale = async (env, at) => (await calmSlots(env)).some((s) => s.starts === at);
const hold = (env, buyer, startsAt) =>
  call(env, 'POST', '/api/booking/hold', { token: signIn(env, buyer), body: { type: 'space', startsAt, ...who } });

async function basket() {
  const env = freshEnv();
  const token = signIn(env, BUYER);
  const at = (await calmSlots(env))[0].starts;
  const line = (await hold(env, BUYER, at)).body.ref;
  const cart = (await call(env, 'POST', '/api/cart/checkout',
    { token, body: { items: [{ kind: 'booking', ref: line }], ...who } })).body;
  return { env, token, at, line, cart };
}
const payFor = (o) => pay({ from: BUYER, usdc: o.usdc, reference: o.reference });
const sweepAnHourLater = async (env) => {
  advance(HOUR);
  await call(env, 'GET', '/api/booking/types');
  await runScheduled(env);
};

section('a basket settled by the page\'s own poll');
{
  const { env, token, at, line, cart } = await basket();
  const signature = payFor(cart);
  eq('the poll sees the payment', (await call(env, 'GET', '/api/cart/watch?ref=' + cart.ref)).body.status, 'paid');
  eq('and the booking inside is paid', status(env, 'bookings', line), 'paid');
  const again = await call(env, 'POST', '/api/cart/confirm', { token, body: { ref: cart.ref, signature } });
  eq('the page confirming straight after is harmless', [again.status, again.body.alreadyPaid].join(), '200,true');
  eq('one payment is recorded', payments(env), 1);
  await sweepAnHourLater(env);
  eq('an hour later it is still paid', status(env, 'bookings', line), 'paid');
  ok('and the hour is not back on sale', !(await onSale(env, at)));
}

section('a basket paid with the page closed');
{
  const { env, line, cart } = await basket();
  payFor(cart);
  await runScheduled(env);
  eq('the sweep pays the booking', status(env, 'bookings', line), 'paid');
}

section('a basket left half-settled is repaired');
{
  const { env, line, cart } = await basket();
  env._db.prepare("UPDATE cart_groups SET status = 'paid', signature = 'old' WHERE ref = ?").run(cart.ref);
  await runScheduled(env);
  eq('its booking is paid by the sweep', status(env, 'bookings', line), 'paid');
}

section('a healthy basket is left alone by later sweeps');
{
  const { env, line, cart } = await basket();
  payFor(cart);
  await call(env, 'GET', '/api/cart/watch?ref=' + cart.ref);
  const about = () => chain.alerts.filter((a) => a.includes(line) || a.includes(cart.ref)).length;
  const before = about();
  ok('paying it sends the alerts', before > 0);
  await runScheduled(env);
  await runScheduled(env);
  eq('two more sweeps send no more', about(), before);
  eq('and it is still paid', status(env, 'bookings', line), 'paid');
}

section('a repair happens once');
{
  const { env, line, cart } = await basket();
  env._db.prepare("UPDATE cart_groups SET status = 'paid', signature = 'old' WHERE ref = ?").run(cart.ref);
  await runScheduled(env);
  const after = chain.alerts.filter((a) => a.includes(line)).length;
  await runScheduled(env);
  eq('the second sweep does not alert again', chain.alerts.filter((a) => a.includes(line)).length, after);
}

section('a repair never takes an hour somebody else now owns');
{
  const { env, at, line, cart } = await basket();
  env._db.prepare("UPDATE cart_groups SET status = 'paid', signature = 'old' WHERE ref = ?").run(cart.ref);
  env._db.prepare("UPDATE bookings SET status = 'expired' WHERE ref = ?").run(line);
  const theirs = await hold(env, OTHER, at);
  eq('the hour was resold', theirs.status, 200);
  env._db.prepare("UPDATE bookings SET status = 'paid' WHERE ref = ?").run(theirs.body.ref);
  await runScheduled(env);
  eq('the new owner keeps it', status(env, 'bookings', theirs.body.ref), 'paid');
  const owners = env._db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE starts_at = ? AND status IN ('paid','confirmed')").get(at).n;
  eq('and only one booking owns the hour', owners, 1);
}

section('a late basket payment never takes a resold hour either');
{
  const { env, at, line, cart } = await basket();
  env._db.prepare("UPDATE cart_groups SET status = 'expired' WHERE ref = ?").run(cart.ref);
  env._db.prepare("UPDATE bookings SET status = 'expired' WHERE ref = ?").run(line);
  const theirs = await hold(env, OTHER, at);
  env._db.prepare("UPDATE bookings SET status = 'paid' WHERE ref = ?").run(theirs.body.ref);
  payFor(cart);
  await call(env, 'GET', '/api/cart/watch?ref=' + cart.ref);
  const owners = env._db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE starts_at = ? AND status IN ('paid','confirmed')").get(at).n;
  eq('only one booking owns the hour', owners, 1);
}

section('a bundle settled by the page\'s own poll');
{
  const env = freshEnv();
  const token = signIn(env, BUYER);
  const types = (await call(env, 'GET', '/api/bundle/types')).body.bundles;
  const b = types.find((x) => x.typeId === 'space') || types[0];
  const open = (await call(env, 'GET', '/api/booking/slots?type=' + b.typeId)).body.slots.filter((s) => !s.rush);
  const picked = [];
  for (const s of open) if (!picked.length || s.starts - picked[picked.length - 1] >= 24 * HOUR) picked.push(s.starts);
  const held = await call(env, 'POST', '/api/bundle/hold',
    { token, body: { bundle: b.id, slots: picked.slice(0, b.qty), ...who } });
  eq('the bundle is held with its sessions', held.status, 200);
  const lines = () => env._db.prepare('SELECT status FROM bookings WHERE bundle_ref = ?').all(held.body.ref).map((r) => r.status);
  ok('sessions are waiting on the payment', lines().length > 0 && lines().every((s) => s === 'held'), lines().join());
  payFor(held.body);
  eq('the poll sees the payment', (await call(env, 'GET', '/api/bundle/watch?ref=' + held.body.ref)).body.status, 'paid');
  ok('and every session is confirmed', lines().every((s) => s === 'confirmed'), lines().join());
  ok('and the credits have an expiry', !!env._db.prepare('SELECT expires_at FROM bundles WHERE ref = ?').get(held.body.ref).expires_at);
}

finish();
