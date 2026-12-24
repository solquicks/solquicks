// The 1% from quote to settlement, through the real worker.
//
// platform-cut tests the rule and verify-invoice tests the gate; this one
// walks a whole order: what a creator's storefront quotes, what the customer's
// wallet has to send, what settles, and what the books then say.
import {
  HOUR, MIN, advance, chain, pay, freshEnv, call, runScheduled, payments, wallet, signIn,
  TREASURY, ok, eq, section, finish
} from './harness.mjs';

const BUYER = wallet(77);
const CREATOR = wallet(64);
// A second wallet: the basket is made on one device and paid from another,
// which is the whole point of handing somebody a code to scan.
const PHONE = wallet(91);
// Somebody else, who takes the hours while the basket sits unpaid.
const OTHER = wallet(12);
const who = { name: 'Test Guest', contact: '@guest' };

const ADMIN = 'admin-test';

async function shop(slug = 'nova', owner = CREATOR, cut = true) {
  const env = freshEnv(cut
    ? { ADMIN_TOKEN: ADMIN, PLATFORM_CUT_SITES: slug }
    : { ADMIN_TOKEN: ADMIN });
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

section('a basket where one line could not be honoured');
{
  // A basket always settles as 'paid', even when a line inside it has to be
  // refunded -- so its fee_taken counts the whole basket. Without a debt per
  // refunded line, we kept our share of a line going back to the buyer and
  // the creator's own figures counted it too.
  const env = await shop();
  const token = signIn(env, BUYER);
  const slots = (await call(env, 'GET', '/api/booking/slots?type=coaching&site=nova')).body.slots
    .filter((s) => !s.rush);
  const one = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[0].starts, site: 'nova', ...who } })).body;
  // slots[2], not slots[1]: the grid steps every 30 minutes and the service
  // runs an hour, so the next slot along overlaps the first.
  const two = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[2].starts, site: 'nova', ...who } })).body;
  const cart = (await call(env, 'POST', '/api/cart/checkout',
    { token, body: { site: 'nova', items: [
      { kind: 'booking', ref: one.ref }, { kind: 'booking', ref: two.ref }], ...who } })).body;
  eq('the basket is split once, on its total', cart.feeUsdc, 4_000_000);

  // One of the two hours is given to somebody else, then the basket is paid
  // late -- so that line cannot be honoured and the other can.
  advance(4 * 24 * HOUR);
  await call(env, 'GET', '/api/booking/types');
  await runScheduled(env);
  const sig = pay({ from: BUYER, usdc: cart.payeeUsdc, to: CREATOR, reference: cart.reference,
    also: { to: TREASURY, usdc: cart.feeUsdc } });
  await call(env, 'POST', '/api/cart/confirm', { token, body: { ref: cart.ref, signature: sig } });

  const refunded = env._db.prepare(
    "SELECT ref, total_usd FROM bookings WHERE group_ref = ? AND status = 'refund'"
  ).all(cart.ref);
  eq('both hours had gone, so both lines are refunded', refunded.length, 2);

  const debts = env._db.prepare(
    'SELECT * FROM refunds_owed WHERE ref IN (SELECT ref FROM bookings WHERE group_ref = ?)'
  ).all(cart.ref);
  eq('each refunded line is a debt of its own', debts.length, 2);
  eq('and together they give back the whole basket share',
    debts.reduce((n, d) => n + d.usdc, 0), 4_000_000);
  ok('owed to the wallet that paid', debts.every((d) => d.buyer === BUYER));
  ok('none of them marked returned', debts.every((d) => d.returned_at === null));
  ok('the alert says our share is on the list',
    chain.alerts.some((a) => /refunds-owed list/.test(a)), chain.alerts.join(' | '));

  // The basket row still says what arrived, because that is a fact about a
  // transaction. What a creator reads has the debts taken off it.
  eq('the basket still records what we received', row(env, 'cart_groups', cart.ref).fee_taken, 4_000_000);
  const books = (await call(env, 'GET', '/api/site/earnings?site=nova',
    { token: signIn(env, CREATOR) })).body;
  eq('so our cut reads as nothing kept', books.ourCut, 0);

  // Repeating the sweep must not write a second debt or double anything.
  await runScheduled(env);
  const again = env._db.prepare(
    'SELECT COUNT(*) AS n, COALESCE(SUM(usdc), 0) AS t FROM refunds_owed WHERE ref IN ' +
    '(SELECT ref FROM bookings WHERE group_ref = ?)'
  ).get(cart.ref);
  eq('a second sweep adds no debt', again.n, 2);
  eq('and changes no amount', again.t, 4_000_000);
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

  // A FAILED transaction is still "found" on chain, with an error on it and no
  // amounts at all. Read carelessly that is "undefined is not less than what
  // we owe", and a transaction that moved nothing closed the debt.
  const flopped = await call(env, 'POST', '/api/admin/refunds/returned', {
    headers: { Authorization: 'Bearer ' + ADMIN },
    body: { ref: d.ref, signature: pay({ from: TREASURY, usdc: 2_000_000, to: BUYER, failed: true }) },
  });
  eq('a failed transaction is refused', flopped.status, 409);

  // The creator owes the other 99%. Their payment is not ours, and any
  // transfer to the buyer used to count -- so the creator paying their part
  // closed our debt too, and the buyer was left short by our share.
  const theirs = await call(env, 'POST', '/api/admin/refunds/returned', {
    headers: { Authorization: 'Bearer ' + ADMIN },
    body: { ref: d.ref, signature: pay({ from: CREATOR, usdc: 2_000_000, to: BUYER }) },
  });
  eq("the creator's own payment does not close ours", theirs.status, 409);

  // More than the debt is somebody else's money riding along, and this record
  // says what WE sent back.
  const over = await call(env, 'POST', '/api/admin/refunds/returned', {
    headers: { Authorization: 'Bearer ' + ADMIN },
    body: { ref: d.ref, signature: pay({ from: TREASURY, usdc: 9_000_000, to: BUYER }) },
  });
  eq('an overpayment is refused', over.status, 409);
  ok('after all of that the debt still stands',
    env._db.prepare('SELECT * FROM refunds_owed WHERE ref = ?').get(d.ref).returned_at === null);

  const back = pay({ from: TREASURY, usdc: 2_000_000, to: BUYER });
  const done = await call(env, 'POST', '/api/admin/refunds/returned', {
    headers: { Authorization: 'Bearer ' + ADMIN },
    body: { ref: d.ref, signature: back },
  });
  eq('the real one closes it', done.status, 200);

  // One transaction, one debt. The buyer was owed twice here and a single
  // payment closed both, so we would have sent back half of what we owed.
  env._db.prepare(
    'INSERT INTO refunds_owed (ref, kind, site_slug, buyer, usdc, fee_to, created_at) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run('second-debt', 'booking', 'nova', BUYER, 2000000, TREASURY, Date.now() - 1000);
  const second = await call(env, 'POST', '/api/admin/refunds/returned', {
    headers: { Authorization: 'Bearer ' + ADMIN },
    body: { ref: 'second-debt', signature: back },
  });
  eq('the same transaction cannot close a second debt', second.status, 409);
  ok('and that debt still stands',
    env._db.prepare("SELECT * FROM refunds_owed WHERE ref = 'second-debt'").get().returned_at === null);
  const twice = await call(env, 'POST', '/api/admin/refunds/returned', {
    headers: { Authorization: 'Bearer ' + ADMIN },
    body: { ref: d.ref, signature: back },
  });
  eq('and only once', twice.status, 409);
}

section('a refunded order on its own is not taken off the figure twice');
{
  // A single order that ends as 'refund' is already left out of the sums the
  // creator's figure is built from -- its fee_taken never counted. Taking its
  // debt off as well charged the refund to them a second time, and with one
  // order the floor at zero hid it completely.
  const env = await shop();
  const token = signIn(env, BUYER);
  const slots = (await call(env, 'GET', '/api/booking/slots?type=coaching&site=nova')).body.slots
    .filter((s) => !s.rush);

  // One good order: paid, settled, our 2 USDC kept.
  const good = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[0].starts, site: 'nova', ...who } })).body;
  const goodSig = pay({ from: BUYER, usdc: good.payeeUsdc, to: CREATOR, reference: good.reference,
    also: { to: TREASURY, usdc: good.feeUsdc } });
  await call(env, 'POST', '/api/booking/confirm', { token, body: { ref: good.ref, signature: goodSig } });
  eq('the good one is paid', row(env, 'bookings', good.ref).status, 'paid');

  // One that is paid too late to honour, so it is refunded on its own.
  const late = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[2].starts, site: 'nova', ...who } })).body;
  const lateSig = pay({ from: BUYER, usdc: late.payeeUsdc, to: CREATOR, reference: late.reference,
    also: { to: TREASURY, usdc: late.feeUsdc } });
  advance(4 * 24 * HOUR);
  await call(env, 'GET', '/api/booking/types');
  await runScheduled(env);
  await call(env, 'POST', '/api/booking/confirm', { token, body: { ref: late.ref, signature: lateSig } });
  eq('the late one is refunded', row(env, 'bookings', late.ref).status, 'refund');

  const books = (await call(env, 'GET', '/api/site/earnings?site=nova',
    { token: signIn(env, CREATOR) })).body;
  // 2.00 from the good order. The refunded one contributed nothing either way.
  eq('our cut is the good order alone', books.ourCut, 2);
}

section('a basket paid from another phone owes the wallet that paid');
{
  // The basket is made while signed in on a laptop and paid by scanning the
  // code with a phone -- which is what the code is for. The debt has to name
  // the wallet the money actually left, or the refund goes to somebody who
  // never paid and the correct one is refused.
  const env = await shop();
  const token = signIn(env, BUYER);
  const slots = (await call(env, 'GET', '/api/booking/slots?type=coaching&site=nova')).body.slots
    .filter((s) => !s.rush);
  const one = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[0].starts, site: 'nova', ...who } })).body;
  const two = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[2].starts, site: 'nova', ...who } })).body;
  const cart = (await call(env, 'POST', '/api/cart/checkout',
    { token, body: { site: 'nova', items: [
      { kind: 'booking', ref: one.ref }, { kind: 'booking', ref: two.ref }], ...who } })).body;

  // Just past the hold, so the basket lapses but is still inside the window
  // the poll looks back over. Both hours are then sold to somebody else, so
  // neither line can be honoured when the basket is finally paid.
  advance(25 * MIN);
  await call(env, 'GET', '/api/booking/types');
  await runScheduled(env);
  const ot = signIn(env, OTHER);
  for (const at of [slots[0].starts, slots[2].starts]) {
    const mine = (await call(env, 'POST', '/api/booking/hold',
      { token: ot, body: { type: 'coaching', startsAt: at, site: 'nova', ...who } })).body;
    const s2 = pay({ from: OTHER, usdc: mine.payeeUsdc, to: CREATOR, reference: mine.reference,
      also: { to: TREASURY, usdc: mine.feeUsdc } });
    await call(env, 'POST', '/api/booking/confirm', { token: ot, body: { ref: mine.ref, signature: s2 } });
  }

  // PHONE pays, not BUYER -- and so it settles through the poll. Confirm
  // checks the payment came from the signed-in wallet, which is precisely
  // what paying from a second device is not.
  pay({ from: PHONE, usdc: cart.payeeUsdc, to: CREATOR, reference: cart.reference,
    also: { to: TREASURY, usdc: cart.feeUsdc } });
  await call(env, 'GET', '/api/cart/watch?ref=' + cart.ref);

  const debts = env._db.prepare(
    'SELECT * FROM refunds_owed WHERE group_ref = ?'
  ).all(cart.ref);
  eq('both lines are owed back', debts.length, 2);
  ok('owed to the wallet the money left, not the one signed in',
    debts.every((d) => d.buyer === PHONE), debts.map((d) => d.buyer).join(','));
  eq('for the whole basket share, since nothing stood',
    debts.reduce((n, d) => n + d.usdc, 0), 4_000_000);
}

section('a debt that could not be written is written on the next pass, once');
{
  // The lines are set to 'refund' and the debts written after. If that write
  // fails the lines are no longer 'expired', so nothing looked at them again
  // and the debt was never written -- the same gap as a half-finished
  // settlement. The repair must also not hand back more than we took: a pass
  // that starts its tally from zero gives the whole pot to whatever is left.
  const env = await shop();
  const token = signIn(env, BUYER);
  const slots = (await call(env, 'GET', '/api/booking/slots?type=coaching&site=nova')).body.slots
    .filter((s) => !s.rush);
  const one = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[0].starts, site: 'nova', ...who } })).body;
  const two = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[2].starts, site: 'nova', ...who } })).body;
  const cart = (await call(env, 'POST', '/api/cart/checkout',
    { token, body: { site: 'nova', items: [
      { kind: 'booking', ref: one.ref }, { kind: 'booking', ref: two.ref }], ...who } })).body;

  advance(4 * 24 * HOUR);
  await call(env, 'GET', '/api/booking/types');
  await runScheduled(env);
  const sig = pay({ from: BUYER, usdc: cart.payeeUsdc, to: CREATOR, reference: cart.reference,
    also: { to: TREASURY, usdc: cart.feeUsdc } });
  env.DB.failBefore(/INSERT OR IGNORE INTO refunds_owed/);
  await call(env, 'POST', '/api/cart/confirm', { token, body: { ref: cart.ref, signature: sig } })
    .catch(() => {});

  const refunded = env._db.prepare(
    "SELECT ref FROM bookings WHERE group_ref = ? AND status = 'refund'"
  ).all(cart.ref);
  eq('the lines are refunded', refunded.length, 2);
  const none = env._db.prepare(
    'SELECT COUNT(*) AS n FROM refunds_owed WHERE ref IN (SELECT ref FROM bookings WHERE group_ref = ?)'
  ).get(cart.ref);
  eq('and the debt did not get written', none.n, 0);

  const beforeSweep = chain.alerts.length;
  await runScheduled(env);
  const after = env._db.prepare(
    'SELECT COUNT(*) AS n, COALESCE(SUM(usdc), 0) AS t FROM refunds_owed WHERE ref IN ' +
    '(SELECT ref FROM bookings WHERE group_ref = ?)'
  ).get(cart.ref);
  eq('the next pass writes it', after.n, 2);
  eq('for exactly what we took, no more', after.t, 4_000_000);

  // And somebody is told. The alert at refund time comes after the write that
  // failed, so without this the debt sat on the list and nobody knew to send
  // anything back -- the creator's own 99% included.
  const said = chain.alerts.slice(beforeSweep);
  eq('and somebody is told a refund is needed',
    said.filter((a) => /Refund needed/.test(a)).length, 1);
  ok('naming what we owe', said.some((a) => /4\.000000 USDC/.test(a)), said.join(' | '));
  eq('and no booking is announced a second time',
    said.filter((a) => /New booking/.test(a)).length, 0);

  // And again, to be sure the repair is not itself repeatable upwards.
  await runScheduled(env);
  const twice = env._db.prepare(
    'SELECT COUNT(*) AS n, COALESCE(SUM(usdc), 0) AS t FROM refunds_owed WHERE ref IN ' +
    '(SELECT ref FROM bookings WHERE group_ref = ?)'
  ).get(cart.ref);
  eq('a third pass adds nothing', twice.n, 2);
  eq('and still totals what we took', twice.t, 4_000_000);
}

section('a basket with one line good and one refunded owes only that line');
{
  // The refund pass runs before the good lines are marked paid, so a line
  // that is perfectly fine still reads 'expired' while the debt is worked out.
  // Read as "nothing is left standing", the refunded line was handed the WHOLE
  // basket share: the creator's entire cut given back over one line of two.
  const env = await shop();
  const token = signIn(env, BUYER);
  const slots = (await call(env, 'GET', '/api/booking/slots?type=coaching&site=nova')).body.slots
    .filter((s) => !s.rush);
  const keep = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[0].starts, site: 'nova', ...who } })).body;
  const lose = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[2].starts, site: 'nova', ...who } })).body;
  const cart = (await call(env, 'POST', '/api/cart/checkout',
    { token, body: { site: 'nova', items: [
      { kind: 'booking', ref: keep.ref }, { kind: 'booking', ref: lose.ref }], ...who } })).body;
  eq('our share of the basket', cart.feeUsdc, 4_000_000);

  // The hold lapses, and only the SECOND hour is sold to somebody else. The
  // first is still free when the basket is finally paid.
  advance(25 * MIN);
  await call(env, 'GET', '/api/booking/types');
  await runScheduled(env);
  const ot = signIn(env, OTHER);
  const theirs = (await call(env, 'POST', '/api/booking/hold',
    { token: ot, body: { type: 'coaching', startsAt: slots[2].starts, site: 'nova', ...who } })).body;
  const s2 = pay({ from: OTHER, usdc: theirs.payeeUsdc, to: CREATOR, reference: theirs.reference,
    also: { to: TREASURY, usdc: theirs.feeUsdc } });
  await call(env, 'POST', '/api/booking/confirm', { token: ot, body: { ref: theirs.ref, signature: s2 } });

  const sig = pay({ from: BUYER, usdc: cart.payeeUsdc, to: CREATOR, reference: cart.reference,
    also: { to: TREASURY, usdc: cart.feeUsdc } });
  await call(env, 'POST', '/api/cart/confirm', { token, body: { ref: cart.ref, signature: sig } });

  eq('the free hour is booked', row(env, 'bookings', keep.ref).status, 'paid');
  eq('and the sold one is refunded', row(env, 'bookings', lose.ref).status, 'refund');

  const debts = env._db.prepare(
    'SELECT COUNT(*) AS n, COALESCE(SUM(usdc), 0) AS t FROM refunds_owed WHERE group_ref = ?'
  ).get(cart.ref);
  eq('one debt, for the refunded line alone', debts.n, 1);
  eq("and only that line's share of our cut", debts.t, 2_000_000);

  // 4.00 taken on the basket, less the 2.00 we are holding for the refunded
  // line, plus 2.00 on the hour the storefront then sold to somebody else --
  // a real sale of theirs, earning a share like any other.
  const books = (await call(env, 'GET', '/api/site/earnings?site=nova',
    { token: signIn(env, CREATOR) })).body;
  eq('so the figure counts what stood and not what is owed back', books.ourCut, 4);
}

section('a repair with one debt already written adds only the rest');
{
  // One line's debt recorded and another's missing is the state the repair
  // exists for. The natural way in is a hold landing between the two passes,
  // which leaves a line 'expired' for the next sweep to refund -- a race, so
  // the state is set up directly here rather than raced for.
  //
  // What matters is the arithmetic: a pass that starts its tally at zero hands
  // the rest of the pot to whatever it is looking at, so the two together came
  // to more than we ever took.
  const env = await shop();
  const token = signIn(env, BUYER);
  const slots = (await call(env, 'GET', '/api/booking/slots?type=coaching&site=nova')).body.slots
    .filter((s) => !s.rush);
  const one = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[0].starts, site: 'nova', ...who } })).body;
  const two = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[2].starts, site: 'nova', ...who } })).body;
  const cart = (await call(env, 'POST', '/api/cart/checkout',
    { token, body: { site: 'nova', items: [
      { kind: 'booking', ref: one.ref }, { kind: 'booking', ref: two.ref }], ...who } })).body;

  advance(4 * 24 * HOUR);
  await call(env, 'GET', '/api/booking/types');
  await runScheduled(env);
  const sig = pay({ from: BUYER, usdc: cart.payeeUsdc, to: CREATOR, reference: cart.reference,
    also: { to: TREASURY, usdc: cart.feeUsdc } });
  await call(env, 'POST', '/api/cart/confirm', { token, body: { ref: cart.ref, signature: sig } });
  const both = env._db.prepare('SELECT COUNT(*) AS n FROM refunds_owed WHERE group_ref = ?').get(cart.ref);
  eq('both debts are there to begin with', both.n, 2);

  // Take one away: a line sent back with nothing recorded against it.
  env._db.prepare('DELETE FROM refunds_owed WHERE ref = ?').run(two.ref);
  const half = env._db.prepare(
    'SELECT COUNT(*) AS n, COALESCE(SUM(usdc), 0) AS t FROM refunds_owed WHERE group_ref = ?'
  ).get(cart.ref);
  eq('one debt left', half.n, 1);
  eq('for half the pot', half.t, 2_000_000);

  await runScheduled(env);
  const fixed = env._db.prepare(
    'SELECT COUNT(*) AS n, COALESCE(SUM(usdc), 0) AS t FROM refunds_owed WHERE group_ref = ?'
  ).get(cart.ref);
  eq('the missing one is written', fixed.n, 2);
  eq('and the two together are still exactly what we took', fixed.t, 4_000_000);
}

section('sweeping a settled basket again says nothing, share or no share');
{
  // The repair that finds missing debts must not drag the basket back through
  // markCartPaid, which announces every paid line and re-syncs the calendar.
  // A basket we took nothing from has no debt to write and so matched for
  // ever: four sweeps, four more "New booking" alerts for the same hour. It
  // happened with the share switched OFF as much as on, so every basket of
  // that shape already in the database would have started doing it on deploy.
  for (const cut of [false, true]) {
    const slug = cut ? 'nova' : 'plain';
    const env = cut ? await shop(slug) : await shop(slug, CREATOR, false);
    const token = signIn(env, BUYER);
    const slots = (await call(env, 'GET', '/api/booking/slots?type=coaching&site=' + slug)).body.slots
      .filter((s) => !s.rush);
    const keep = (await call(env, 'POST', '/api/booking/hold',
      { token, body: { type: 'coaching', startsAt: slots[0].starts, site: slug, ...who } })).body;
    const lose = (await call(env, 'POST', '/api/booking/hold',
      { token, body: { type: 'coaching', startsAt: slots[2].starts, site: slug, ...who } })).body;
    const cart = (await call(env, 'POST', '/api/cart/checkout',
      { token, body: { site: slug, items: [
        { kind: 'booking', ref: keep.ref }, { kind: 'booking', ref: lose.ref }], ...who } })).body;

    advance(25 * MIN);
    await call(env, 'GET', '/api/booking/types');
    await runScheduled(env);
    const ot = signIn(env, OTHER);
    const theirs = (await call(env, 'POST', '/api/booking/hold',
      { token: ot, body: { type: 'coaching', startsAt: slots[2].starts, site: slug, ...who } })).body;
    const s2 = cut
      ? pay({ from: OTHER, usdc: theirs.payeeUsdc, to: CREATOR, reference: theirs.reference,
          also: { to: TREASURY, usdc: theirs.feeUsdc } })
      : pay({ from: OTHER, usdc: theirs.usdc, to: CREATOR, reference: theirs.reference });
    await call(env, 'POST', '/api/booking/confirm', { token: ot, body: { ref: theirs.ref, signature: s2 } });

    const sig = cut
      ? pay({ from: BUYER, usdc: cart.payeeUsdc, to: CREATOR, reference: cart.reference,
          also: { to: TREASURY, usdc: cart.feeUsdc } })
      : pay({ from: BUYER, usdc: cart.usdc, to: CREATOR, reference: cart.reference });
    await call(env, 'POST', '/api/cart/confirm', { token, body: { ref: cart.ref, signature: sig } });
    eq('the good hour is booked (cut ' + cut + ')', row(env, 'bookings', keep.ref).status, 'paid');
    eq('and the sold one is refunded (cut ' + cut + ')', row(env, 'bookings', lose.ref).status, 'refund');

    // Four sweeps. Nothing new may be said about a basket already dealt with.
    let said = 0;
    for (let i = 0; i < 4; i++) {
      const before = chain.alerts.length;
      await runScheduled(env);
      said += chain.alerts.length - before;
    }
    eq('four more sweeps say nothing at all (cut ' + cut + ')', said, 0);
  }
}

section('a basket that really is stuck is repaired from behind a crowd');
{
  // The missing-debt search and the stuck-line repair share a sweep but not a
  // query. Sharing one, 26 baskets that can never owe anything filled the
  // LIMIT and a customer who had paid sat without their booking.
  const env = await shop();
  const token = signIn(env, BUYER);

  // 26 settled baskets on this storefront that will never have a debt.
  for (let i = 0; i < 26; i++) {
    env._db.prepare(
      "INSERT INTO cart_groups (ref, site_slug, wallet, total_usd, status, signature, " +
      'fee_taken, paid_at, created_at) ' +
      "VALUES (?, 'nova', ?, 100, 'paid', ?, 0, ?, ?)"
    ).run('CROWD-' + i, BUYER, 'crowdsig' + i, Date.now(), Date.now());
    env._db.prepare(
      "INSERT INTO bookings (ref, type_id, mode, site_slug, wallet, name, base_usd, " +
      'total_usd, status, group_ref, created_at) ' +
      "VALUES (?, 'coaching', 'slot', 'nova', ?, 'x', 100, 100, 'refund', ?, ?)"
    ).run('CROWDB-' + i, BUYER, 'CROWD-' + i, Date.now());
  }

  // And one real basket whose line is still waiting to be settled.
  const slots = (await call(env, 'GET', '/api/booking/slots?type=coaching&site=nova')).body.slots
    .filter((s) => !s.rush);
  const one = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[0].starts, site: 'nova', ...who } })).body;
  const cart = (await call(env, 'POST', '/api/cart/checkout',
    { token, body: { site: 'nova', items: [{ kind: 'booking', ref: one.ref }], ...who } })).body;
  const sig = pay({ from: BUYER, usdc: cart.payeeUsdc, to: CREATOR, reference: cart.reference,
    also: { to: TREASURY, usdc: cart.feeUsdc } });
  await call(env, 'POST', '/api/cart/confirm', { token, body: { ref: cart.ref, signature: sig } });
  // Put its line back to waiting, as a half-finished pass would leave it.
  env._db.prepare("UPDATE bookings SET status = 'expired', signature = NULL WHERE ref = ?")
    .run(one.ref);

  await runScheduled(env);
  eq('the real one is repaired, not crowded out', row(env, 'bookings', one.ref).status, 'paid');
}

section('a failed debt write leaves the good line to the sweep as well');
{
  // Worth pinning down, because it is not what I assumed. The debt write
  // throws from inside markCartPaid BEFORE the good lines are marked paid, so
  // a failure leaves the refunded line sent back AND the good line still
  // waiting. The next sweep does both: books the good hour for the first time
  // and writes the debt.
  const env = await shop();
  const token = signIn(env, BUYER);
  const slots = (await call(env, 'GET', '/api/booking/slots?type=coaching&site=nova')).body.slots
    .filter((s) => !s.rush);
  const keep = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[0].starts, site: 'nova', ...who } })).body;
  const lose = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[2].starts, site: 'nova', ...who } })).body;
  const cart = (await call(env, 'POST', '/api/cart/checkout',
    { token, body: { site: 'nova', items: [
      { kind: 'booking', ref: keep.ref }, { kind: 'booking', ref: lose.ref }], ...who } })).body;

  advance(25 * MIN);
  await call(env, 'GET', '/api/booking/types');
  await runScheduled(env);
  const ot = signIn(env, OTHER);
  const theirs = (await call(env, 'POST', '/api/booking/hold',
    { token: ot, body: { type: 'coaching', startsAt: slots[2].starts, site: 'nova', ...who } })).body;
  await call(env, 'POST', '/api/booking/confirm', { token: ot, body: { ref: theirs.ref,
    signature: pay({ from: OTHER, usdc: theirs.payeeUsdc, to: CREATOR, reference: theirs.reference,
      also: { to: TREASURY, usdc: theirs.feeUsdc } }) } });

  const sig = pay({ from: BUYER, usdc: cart.payeeUsdc, to: CREATOR, reference: cart.reference,
    also: { to: TREASURY, usdc: cart.feeUsdc } });
  env.DB.failBefore(/INSERT OR IGNORE INTO refunds_owed/);
  await call(env, 'POST', '/api/cart/confirm', { token, body: { ref: cart.ref, signature: sig } })
    .catch(() => {});
  eq('the sold hour is sent back', row(env, 'bookings', lose.ref).status, 'refund');
  eq('the good hour is left waiting', row(env, 'bookings', keep.ref).status, 'expired');

  const before = chain.alerts.length;
  await runScheduled(env);
  const said = chain.alerts.slice(before);
  eq('the sweep books the good hour', row(env, 'bookings', keep.ref).status, 'paid');
  eq('announcing it once, for the first time',
    said.filter((a) => /New booking/.test(a)).length, 1);
  const debts = env._db.prepare(
    'SELECT COUNT(*) AS n, COALESCE(SUM(usdc), 0) AS t FROM refunds_owed WHERE group_ref = ?'
  ).get(cart.ref);
  eq('and writes the one debt', debts.n, 1);
  eq("for the refunded line's share alone", debts.t, 2_000_000);

  const quiet = chain.alerts.length;
  await runScheduled(env);
  await runScheduled(env);
  eq('later sweeps say nothing', chain.alerts.length - quiet, 0);
}

section('a debt missing beside a line already booked is written in silence');
{
  // The state the repair is really for: the basket is fully settled, the good
  // line announced long ago, and one debt is not on the ledger. Writing it
  // must not take the basket back through markCartPaid -- a second "New
  // booking" for an hour the creator has already arranged their day around.
  const env = await shop();
  const token = signIn(env, BUYER);
  const slots = (await call(env, 'GET', '/api/booking/slots?type=coaching&site=nova')).body.slots
    .filter((s) => !s.rush);
  const keep = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[0].starts, site: 'nova', ...who } })).body;
  const lose = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[2].starts, site: 'nova', ...who } })).body;
  const cart = (await call(env, 'POST', '/api/cart/checkout',
    { token, body: { site: 'nova', items: [
      { kind: 'booking', ref: keep.ref }, { kind: 'booking', ref: lose.ref }], ...who } })).body;

  advance(25 * MIN);
  await call(env, 'GET', '/api/booking/types');
  await runScheduled(env);
  const ot = signIn(env, OTHER);
  const theirs = (await call(env, 'POST', '/api/booking/hold',
    { token: ot, body: { type: 'coaching', startsAt: slots[2].starts, site: 'nova', ...who } })).body;
  await call(env, 'POST', '/api/booking/confirm', { token: ot, body: { ref: theirs.ref,
    signature: pay({ from: OTHER, usdc: theirs.payeeUsdc, to: CREATOR, reference: theirs.reference,
      also: { to: TREASURY, usdc: theirs.feeUsdc } }) } });
  await call(env, 'POST', '/api/cart/confirm', { token, body: { ref: cart.ref,
    signature: pay({ from: BUYER, usdc: cart.payeeUsdc, to: CREATOR, reference: cart.reference,
      also: { to: TREASURY, usdc: cart.feeUsdc } }) } });
  eq('the good hour is booked', row(env, 'bookings', keep.ref).status, 'paid');
  eq('and its debt was written', env._db.prepare(
    'SELECT COUNT(*) AS n FROM refunds_owed WHERE group_ref = ?').get(cart.ref).n, 1);

  // Lose the ledger row, leaving the basket settled and the debt missing.
  env._db.prepare('DELETE FROM refunds_owed WHERE group_ref = ?').run(cart.ref);

  const before = chain.alerts.length;
  await runScheduled(env);
  const said = chain.alerts.slice(before);
  eq('the debt is written back', env._db.prepare(
    'SELECT COALESCE(SUM(usdc), 0) AS t FROM refunds_owed WHERE group_ref = ?').get(cart.ref).t,
    2_000_000);
  eq('a refund is asked for', said.filter((a) => /Refund needed/.test(a)).length, 1);
  eq('and the booked hour is NOT announced again',
    said.filter((a) => /New booking/.test(a)).length, 0);
}

section('a share too small to split still stops the search');
{
  // With a pot of one millionth, a line's share floors to nothing. Skipped
  // rather than written down, that line had no ledger row, so the search for
  // lines without one found it again on every sweep for ever. Harmless in
  // itself -- it says nothing and books nothing -- but it never finishes, and
  // a search that never finishes is one more thing to go wrong later.
  const env = await shop();
  const token = signIn(env, BUYER);
  const slots = (await call(env, 'GET', '/api/booking/slots?type=coaching&site=nova')).body.slots
    .filter((s) => !s.rush);
  const one = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[0].starts, site: 'nova', ...who } })).body;
  const two = (await call(env, 'POST', '/api/booking/hold',
    { token, body: { type: 'coaching', startsAt: slots[2].starts, site: 'nova', ...who } })).body;
  const cart = (await call(env, 'POST', '/api/cart/checkout',
    { token, body: { site: 'nova', items: [
      { kind: 'booking', ref: one.ref }, { kind: 'booking', ref: two.ref }], ...who } })).body;

  advance(4 * 24 * HOUR);
  await call(env, 'GET', '/api/booking/types');
  await runScheduled(env);
  const sig = pay({ from: BUYER, usdc: cart.payeeUsdc, to: CREATOR, reference: cart.reference,
    also: { to: TREASURY, usdc: cart.feeUsdc } });
  env.DB.failBefore(/INSERT OR IGNORE INTO refunds_owed/);
  await call(env, 'POST', '/api/cart/confirm', { token, body: { ref: cart.ref, signature: sig } })
    .catch(() => {});
  // A pot of one: every line's share floors to nothing.
  env._db.prepare('UPDATE cart_groups SET fee_taken = 1 WHERE ref = ?').run(cart.ref);

  await runScheduled(env);
  const missing = env._db.prepare(
    "SELECT COUNT(*) AS n FROM bookings WHERE group_ref = ? AND status = 'refund' " +
    'AND ref NOT IN (SELECT ref FROM refunds_owed)'
  ).get(cart.ref);
  eq('every line sent back has a row, so the search is done', missing.n, 0);
  const owed = env._db.prepare(
    'SELECT COALESCE(SUM(usdc), 0) AS t FROM refunds_owed WHERE group_ref = ?'
  ).get(cart.ref);
  ok('and no more is owed than was ever taken', owed.t <= 1, String(owed.t));

  // Nothing new said on later sweeps either.
  const quiet = chain.alerts.length;
  await runScheduled(env);
  await runScheduled(env);
  eq('and nothing is said about it again', chain.alerts.length - quiet, 0);
}

finish();
