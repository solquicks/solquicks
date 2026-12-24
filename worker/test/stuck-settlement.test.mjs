// A payment taken and an order that never moved.
//
// Settling is two writes: the payment is claimed in `payments`, then the order
// is marked paid. If the second one never happens -- a request that dies, a
// database hiccup -- the money is recorded and the order still says held. Every
// later attempt then reads the claim, concludes the payment was already used,
// and answers "settling" for ever. The customer has paid and has nothing, and
// after two sweeps the order expires with no signature, no refund record and
// nothing said out loud.
//
// Each case here breaks exactly that second write, then checks that asking
// again finishes the job -- and that finishing it twice is impossible.
import {
  HOUR, MIN, advance, chain, pay, freshEnv, call, runScheduled, wallet, signIn,
  TREASURY, ok, eq, section, finish
} from './harness.mjs';

const BUYER = wallet(31);
const who = { name: 'Test Guest', contact: '@guest' };
const row = (env, table, ref) =>
  env._db.prepare('SELECT * FROM ' + table + ' WHERE ref = ?').get(ref);
const paidRows = (env) => env._db.prepare('SELECT * FROM payments').all();

async function heldBooking(env) {
  const slots = (await call(env, 'GET', '/api/booking/slots?type=space')).body.slots;
  const at = slots.filter((s) => !s.rush)[0].starts;
  return (await call(env, 'POST', '/api/booking/hold',
    { token: signIn(env, BUYER), body: { type: 'space', startsAt: at, ...who } })).body;
}

section('a booking whose payment was taken but never applied');
{
  const env = freshEnv();
  const d = await heldBooking(env);
  const sig = pay({ from: BUYER, usdc: d.usdc, to: TREASURY, reference: d.reference });

  // The claim lands; the order's own update does not.
  env.DB.failBefore(/^UPDATE bookings SET status = 'paid'/);
  const broke = await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });
  ok('the request fails outright', broke.status >= 500, String(broke.status));
  eq('but the payment is on the books', paidRows(env).length, 1);
  eq('and the order has not moved', row(env, 'bookings', d.ref).status, 'held');

  // Straight away, another request may genuinely be in flight, so nothing is
  // assumed: the answer is still "settling".
  const soon = await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });
  eq('a retry within the minute waits', soon.status, 202);
  ok('and says it is still going', soon.body.pending === true, JSON.stringify(soon.body));
  eq('the order is still held', row(env, 'bookings', d.ref).status, 'held');

  // A minute on, nobody is coming. Whoever asks next finishes it.
  advance(2 * MIN);
  const fixed = await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });
  eq('the next attempt finishes it', fixed.status, 200);
  eq('the order is paid', row(env, 'bookings', d.ref).status, 'paid');
  eq('against the payment that paid for it', row(env, 'bookings', d.ref).signature, sig);
  eq('and the payment is still recorded once', paidRows(env).length, 1);

  // And not twice.
  const encore = await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });
  ok('asking again just says it is paid',
    encore.body.alreadyPaid === true || encore.body.ok === true, JSON.stringify(encore.body));
  eq('still one payment on the books', paidRows(env).length, 1);
}

section('the poll finishes it too, without anyone confirming again');
{
  const env = freshEnv();
  const d = await heldBooking(env);
  const sig = pay({ from: BUYER, usdc: d.usdc, to: TREASURY, reference: d.reference });
  env.DB.failBefore(/^UPDATE bookings SET status = 'paid'/);
  await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });
  eq('stuck, as before', row(env, 'bookings', d.ref).status, 'held');

  advance(2 * MIN);
  const poll = await call(env, 'GET', '/api/booking/watch?ref=' + d.ref);
  eq('the page polling it gets a straight answer', poll.body.status, 'paid');
  eq('and the order really is paid', row(env, 'bookings', d.ref).status, 'paid');
}

section('the scheduled sweep finishes it, with nobody watching at all');
{
  const env = freshEnv();
  const d = await heldBooking(env);
  const sig = pay({ from: BUYER, usdc: d.usdc, to: TREASURY, reference: d.reference });
  env.DB.failBefore(/^UPDATE bookings SET status = 'paid'/);
  await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });

  // The customer closes the page and never comes back. Before this fix the
  // hold expired here and the money stayed gone.
  advance(2 * MIN);
  await runScheduled(env);
  eq('the sweep settles it', row(env, 'bookings', d.ref).status, 'paid');
  eq('with the right payment on it', row(env, 'bookings', d.ref).signature, sig);

  // Repeating the sweep changes nothing.
  await runScheduled(env);
  eq('and a second sweep leaves it alone', row(env, 'bookings', d.ref).status, 'paid');
  eq('one payment, still', paidRows(env).length, 1);
}

section('a stuck order whose time has gone is put on the refund list');
{
  const env = freshEnv();
  const d = await heldBooking(env);
  const sig = pay({ from: BUYER, usdc: d.usdc, to: TREASURY, reference: d.reference });
  env.DB.failBefore(/^UPDATE bookings SET status = 'paid'/);
  await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });
  eq('stuck', row(env, 'bookings', d.ref).status, 'held');

  // The hour itself passes while the order is stuck, so it cannot be honoured.
  chain.alerts.length = 0;
  advance(4 * 24 * HOUR);
  await call(env, 'GET', '/api/booking/types');
  await runScheduled(env);
  // The sweep only looks back so far, and this hour is further out than that,
  // so it is the customer's own page coming back that finds it.
  await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });
  eq('it is marked for refund rather than left expired', row(env, 'bookings', d.ref).status, 'refund');
  ok('and a refund is asked for out loud',
    chain.alerts.some((a) => /Refund needed/.test(a)), chain.alerts.join(' | '));
}

section('an ad slot, a basket and a bundle stop the same way and recover');
{
  for (const kind of ['banner', 'cart', 'bundle']) {
    const env = freshEnv();
    const token = signIn(env, BUYER);
    let ref = null, reference = null, usdc = null, table = null;

    if (kind === 'banner') {
      const weeks = (await call(env, 'GET', '/api/banner/rates')).body.rates[0].weeks;
      const d = (await call(env, 'POST', '/api/banner/hold',
        { token, body: { weeks: weeks, name: 'Test Sponsor', contact: '@sponsor' } })).body;
      ref = d.ref; reference = d.reference; usdc = d.usdc; table = 'banner_bookings';
    } else if (kind === 'cart') {
      const b = await heldBooking(env);
      const d = (await call(env, 'POST', '/api/cart/checkout',
        { token, body: { items: [{ kind: 'booking', ref: b.ref }], ...who } })).body;
      ref = d.ref; reference = d.reference; usdc = d.usdc; table = 'cart_groups';
    } else {
      const d = (await call(env, 'POST', '/api/bundle/hold',
        { token, body: { bundle: 'space-10', ...who } })).body;
      ref = d.ref; reference = d.reference; usdc = d.usdc; table = 'bundles';
    }

    const sig = pay({ from: BUYER, usdc: usdc, to: TREASURY, reference: reference });
    env.DB.failBefore(new RegExp("^UPDATE " + table + " SET status = 'paid'"));
    await call(env, 'POST', '/api/' + kind + '/confirm', { token, body: { ref: ref, signature: sig } });
    eq(kind + ': the payment is taken', paidRows(env).length, 1);
    ok(kind + ': and the order has not moved', row(env, table, ref).status !== 'paid',
      row(env, table, ref).status);

    advance(2 * MIN);
    await runScheduled(env);
    eq(kind + ': the sweep finishes it', row(env, table, ref).status, 'paid');
    eq(kind + ': one payment, once', paidRows(env).length, 1);
  }
}

section('points: every write can fail, and the balance still ends up right');
{
  // Crediting is several writes. Marking the purchase paid and then adding the
  // points separately meant a failure in between left a purchase saying paid
  // for thousands of points and a balance of nothing -- for ever, because
  // every repair path skips a row that already says paid.
  //
  // So the balance is what is checked here, not the purchase's status.
  const balance = (env, w) => {
    const r = env._db.prepare('SELECT points, bought FROM players WHERE wallet = ?').get(w);
    return r ? r.points + '/' + r.bought : 'no player';
  };

  for (const breaks of [
    /^UPDATE point_purchases SET status = 'paid'/,
    /^UPDATE players SET points = points \+/,
    /^INSERT INTO events/,
  ]) {
    const env = freshEnv();
    const token = signIn(env, BUYER);
    const buy = (await call(env, 'POST', '/api/points/buy', { token, body: { usd: 5 } })).body;
    const sig = pay({ from: BUYER, usdc: buy.usdc, to: TREASURY, reference: buy.reference });

    env.DB.failBefore(breaks);
    await call(env, 'POST', '/api/points/confirm', { token, body: { ref: buy.ref, signature: sig } });
    eq(String(breaks) + ': the money is taken', paidRows(env).length, 1);

    advance(2 * MIN);
    await call(env, 'POST', '/api/points/confirm', { token, body: { ref: buy.ref, signature: sig } });
    eq(String(breaks) + ': the purchase is settled', row(env, 'point_purchases', buy.ref).status, 'paid');
    eq(String(breaks) + ': and the points are really there',
      balance(env, BUYER), buy.points + '/' + buy.points);

    // Not twice, either.
    await call(env, 'POST', '/api/points/confirm', { token, body: { ref: buy.ref, signature: sig } });
    await runScheduled(env);
    eq(String(breaks) + ': and not credited twice',
      balance(env, BUYER), buy.points + '/' + buy.points);
    eq(String(breaks) + ': one event for it', env._db.prepare(
      "SELECT COUNT(*) AS n FROM events WHERE wallet = ? AND type = 'purchase'").get(BUYER).n, 1);
  }
}

section('several resumes at once settle it once, and say nothing alarming');
{
  // Before resuming existed only one request could get this far: the rest lost
  // the race to claim the payment and stopped at 'settling'. A resume has no
  // claim to lose, so several arrive together -- and each told somebody to
  // consider refunding a perfectly good order.
  const env = freshEnv();
  const d = await heldBooking(env);
  const sig = pay({ from: BUYER, usdc: d.usdc, to: TREASURY, reference: d.reference });
  env.DB.failBefore(/^UPDATE bookings SET status = 'paid'/);
  await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });

  advance(2 * MIN);
  chain.alerts.length = 0;
  const all = await Promise.all([
    call(env, 'POST', '/api/booking/confirm', { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } }),
    call(env, 'POST', '/api/booking/confirm', { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } }),
    call(env, 'GET', '/api/booking/watch?ref=' + d.ref),
  ]);
  ok('none of them fails', all.every((r) => r.status < 400), all.map((r) => r.status).join(','));
  eq('the order is paid', row(env, 'bookings', d.ref).status, 'paid');
  eq('and booked once', chain.alerts.filter((a) => /New booking/.test(a)).length, 1);
  eq('with nobody told to consider a refund',
    chain.alerts.filter((a) => /check whether a refund is owed/.test(a)).length, 0);
}

section('a lookup that fails for a moment says nothing and settles later');
{
  // "Cannot read it right now" is not "this will never work". Said out loud it
  // became an identical alert on every poll, and then a later poll settled it.
  const env = freshEnv();
  const d = await heldBooking(env);
  const sig = pay({ from: BUYER, usdc: d.usdc, to: TREASURY, reference: d.reference });
  env.DB.failBefore(/^UPDATE bookings SET status = 'paid'/);
  await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });

  // The transaction briefly cannot be read.
  const real = chain.txs.get(sig);
  chain.txs.delete(sig);
  advance(2 * MIN);
  chain.alerts.length = 0;
  for (let i = 0; i < 5; i++) {
    const r = await call(env, 'GET', '/api/booking/watch?ref=' + d.ref);
    ok('poll ' + i + ' waits rather than failing', r.status < 400, String(r.status));
  }
  eq('and nothing is called stuck', chain.alerts.filter((a) => /Stuck payment/.test(a)).length, 0);
  eq('the order is still held', row(env, 'bookings', d.ref).status, 'held');

  // It comes back, and the next poll finishes it.
  chain.txs.set(sig, real);
  const done = await call(env, 'GET', '/api/booking/watch?ref=' + d.ref);
  eq('the next poll settles it', done.body.status, 'paid');
  eq('really paid', row(env, 'bookings', d.ref).status, 'paid');
}

section('a payment that truly cannot be finished is said once, not every poll');
{
  const env = freshEnv();
  const d = await heldBooking(env);
  const sig = pay({ from: BUYER, usdc: d.usdc, to: TREASURY, reference: d.reference });
  env.DB.failBefore(/^UPDATE bookings SET status = 'paid'/);
  await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });
  env._db.prepare('UPDATE bookings SET total_usd = 9999 WHERE ref = ?').run(d.ref);

  advance(2 * MIN);
  chain.alerts.length = 0;
  for (let i = 0; i < 5; i++) {
    await call(env, 'POST', '/api/booking/confirm',
      { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });
  }
  eq('said exactly once over five attempts',
    chain.alerts.filter((a) => /Stuck payment/.test(a)).length, 1);
}

section('a stuck points purchase is credited on the next attempt');
{
  const env = freshEnv();
  const token = signIn(env, BUYER);
  const buy = (await call(env, 'POST', '/api/points/buy', { token, body: { usd: 5 } })).body;
  const sig = pay({ from: BUYER, usdc: buy.usdc, to: TREASURY, reference: buy.reference });

  env.DB.failBefore(/^UPDATE point_purchases SET status = 'paid'/);
  await call(env, 'POST', '/api/points/confirm', { token, body: { ref: buy.ref, signature: sig } });
  eq('the money is taken', paidRows(env).length, 1);
  eq('and nothing is credited', row(env, 'point_purchases', buy.ref).status, 'held');

  advance(2 * MIN);
  const fixed = await call(env, 'POST', '/api/points/confirm', { token, body: { ref: buy.ref, signature: sig } });
  ok('asking again credits it', fixed.body.ok, JSON.stringify(fixed.body));
  eq('the purchase is paid', row(env, 'point_purchases', buy.ref).status, 'paid');

  const twice = await call(env, 'POST', '/api/points/confirm', { token, body: { ref: buy.ref, signature: sig } });
  ok('and it cannot be credited twice', twice.body.alreadyPaid === true || twice.body.ok === true,
    JSON.stringify(twice.body));
  eq('one payment on the books', paidRows(env).length, 1);
}

section('a payment that cannot be finished is said out loud');
{
  // Recorded against the order, but the order cannot be honoured on the terms
  // it was quoted. Nothing automatic can fix that, so it must not sit there
  // reading "settling" with no one told.
  const env = freshEnv();
  const d = await heldBooking(env);
  const sig = pay({ from: BUYER, usdc: d.usdc, to: TREASURY, reference: d.reference });
  env.DB.failBefore(/^UPDATE bookings SET status = 'paid'/);
  await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });

  // The price is changed underneath it, so the amount no longer matches.
  env._db.prepare('UPDATE bookings SET total_usd = 9999 WHERE ref = ?').run(d.ref);
  chain.alerts.length = 0;
  advance(2 * MIN);
  const stuck = await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });
  ok('the customer is not told it is paid',
    stuck.body.pending === true && !stuck.body.ok, JSON.stringify(stuck.body));
  ok('and somebody is told it is stuck',
    chain.alerts.some((a) => /Stuck payment/.test(a)), chain.alerts.join(' | '));
}

section("another order's payment is never resumed into this one");
{
  // The whole mechanism turns on one question: is this claim THIS order's?
  // If resuming ever stopped asking, one payment would settle two orders and
  // the second would be free.
  const env = freshEnv();
  const mine = await heldBooking(env);
  const sig = pay({ from: BUYER, usdc: mine.usdc, to: TREASURY, reference: mine.reference });
  await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: mine.ref, signature: sig } });
  eq('the first order is paid properly', row(env, 'bookings', mine.ref).status, 'paid');

  // A second order, and somebody offering the first one's payment for it.
  const slots = (await call(env, 'GET', '/api/booking/slots?type=space')).body.slots;
  const later = slots.filter((s) => !s.rush)[2].starts;
  const other = (await call(env, 'POST', '/api/booking/hold',
    { token: signIn(env, BUYER), body: { type: 'space', startsAt: later, ...who } })).body;

  advance(2 * MIN);
  const tried = await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: other.ref, signature: sig } });
  ok('it is refused', tried.status >= 400, String(tried.status) + ' ' + JSON.stringify(tried.body));
  eq('and that order is still unpaid', row(env, 'bookings', other.ref).status, 'held');

  // Nor by the sweep, which sees the same payment and the same reference.
  await runScheduled(env);
  eq('the sweep does not settle it either', row(env, 'bookings', other.ref).status, 'held');
  eq('one payment on the books throughout', paidRows(env).length, 1);
}

section('a claim under some other name is not this order\'s to resume');
{
  // Resuming turns on one question: is this claim THIS order's? The test
  // above cannot reach the answer, because a payment for another order fails
  // the reference check first. This asks it directly: same payment, same
  // reference, claimed under a different name.
  //
  // Without the check the order would settle on a payment already spent
  // somewhere else, and the money would be counted twice.
  const env = freshEnv();
  const d = await heldBooking(env);
  const sig = pay({ from: BUYER, usdc: d.usdc, to: TREASURY, reference: d.reference });
  env._db.prepare(
    'INSERT INTO payments (signature, wallet, lamports, purpose, ts) VALUES (?, ?, 0, ?, ?)'
  ).run(sig, BUYER, 'something:else:usdc', Date.now() - 10 * MIN);

  const tried = await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });
  eq('it is refused outright, not resumed', tried.status, 402);
  eq('as a payment already spent', tried.body.error, 'this payment was already used');
  eq('and the order stays unpaid', row(env, 'bookings', d.ref).status, 'held');

  await runScheduled(env);
  eq('the sweep will not take it either', row(env, 'bookings', d.ref).status, 'held');
}

section('a points retry says the same thing a booking retry says');
{
  const env = freshEnv();
  const token = signIn(env, BUYER);
  const buy = (await call(env, 'POST', '/api/points/buy', { token, body: { usd: 5 } })).body;
  const sig = pay({ from: BUYER, usdc: buy.usdc, to: TREASURY, reference: buy.reference });
  env.DB.failBefore(/^UPDATE point_purchases SET status = 'paid'/);
  await call(env, 'POST', '/api/points/confirm', { token, body: { ref: buy.ref, signature: sig } });

  // Within the minute. A flat 402 "already used" reads to the person who has
  // just paid as a refusal, where every other kind says "still going".
  const soon = await call(env, 'POST', '/api/points/confirm', { token, body: { ref: buy.ref, signature: sig } });
  eq('it waits rather than refusing', soon.status, 202);
  ok('and says it is still going', soon.body.pending === true, JSON.stringify(soon.body));

  // A payment claimed by something else is still a flat refusal.
  const other = freshEnv();
  const t2 = signIn(other, BUYER);
  const b2 = (await call(other, 'POST', '/api/points/buy', { token: t2, body: { usd: 5 } })).body;
  const s2 = pay({ from: BUYER, usdc: b2.usdc, to: TREASURY, reference: b2.reference });
  other._db.prepare(
    'INSERT INTO payments (signature, wallet, lamports, purpose, ts) VALUES (?, ?, 0, ?, ?)'
  ).run(s2, BUYER, 'something:else:usdc', Date.now());
  const no = await call(other, 'POST', '/api/points/confirm', { token: t2, body: { ref: b2.ref, signature: s2 } });
  eq("someone else's payment is still refused", no.status, 402);
}

section('a resume does not mind which phone paid');
{
  // Every priced hold needs a sign-in, so the order names the laptop that made
  // it -- but a code scanned on a phone is paid by that phone. Checking the
  // payer on a resume reported the ordinary case as a mismatch, every time the
  // person who made the order came back to the page.
  const env = freshEnv();
  const d = await heldBooking(env);
  const phone = wallet(88);
  const sig = pay({ from: phone, usdc: d.usdc, to: TREASURY, reference: d.reference });

  // Paid from the phone, and the write after the claim fails.
  env.DB.failBefore(/^UPDATE bookings SET status = 'paid'/);
  // The poll, because that is how a payment from another phone gets claimed at
  // all: a confirm would refuse it as "not your wallet" before claiming
  // anything. The failing write comes back out of it as a thrown error rather
  // than a status, which is itself the shape of the bug.
  try {
    await call(env, 'GET', '/api/booking/watch?ref=' + d.ref);
  } catch (e) { /* the write failed, as arranged */ }
  eq('the payment is taken', paidRows(env).length, 1);
  eq('and the order has not moved', row(env, 'bookings', d.ref).status, 'held');

  // Now the person who made it comes back on their laptop and confirms.
  advance(2 * MIN);
  chain.alerts.length = 0;
  const back = await call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: sig } });
  ok('it is finished, not refused', back.status < 400, String(back.status));
  eq('the order is paid', row(env, 'bookings', d.ref).status, 'paid');
  eq('and nothing is called stuck', chain.alerts.filter((a) => /Stuck payment/.test(a)).length, 0);
}

section('a different payment landing mid-settlement still asks for a refund');
{
  // The quiet return is only for THIS payment arriving twice. A DIFFERENT
  // payment turning up for an order that has meanwhile been settled is money
  // somebody is owed back, and it must still be said -- or the silence added
  // to stop false alarms would swallow the real alarm.
  //
  // The confirm route answers "already paid" without looking, so the only way
  // in is the race the quiet return exists for: this settlement reads the
  // order as expired, and by the time it writes, another has paid it.
  const env = freshEnv();
  const d = await heldBooking(env);
  const mine = pay({ from: BUYER, usdc: d.usdc, to: TREASURY, reference: d.reference });
  const theirs = pay({ from: BUYER, usdc: d.usdc, to: TREASURY, reference: d.reference });

  // Let the hold lapse and the hour pass, so settling takes the refund path.
  advance(4 * 24 * HOUR);
  await call(env, 'GET', '/api/booking/types');
  await runScheduled(env);

  // Hold this settlement just before it writes, settle the order on the OTHER
  // payment behind its back, then let it go.
  const door = env.DB.pauseBefore(/^UPDATE bookings SET status = 'refund'/);
  const inflight = call(env, 'POST', '/api/booking/confirm',
    { token: signIn(env, BUYER), body: { ref: d.ref, signature: mine } });
  await door.reached;
  env._db.prepare("UPDATE bookings SET status = 'refund', signature = ? WHERE ref = ?")
    .run(theirs, d.ref);
  chain.alerts.length = 0;
  door.release();
  await inflight;

  eq('somebody is told to check whether a refund is owed',
    chain.alerts.filter((a) => /check whether a refund is owed/.test(a)).length, 1);
  eq('and the order still carries the payment that settled it',
    row(env, 'bookings', d.ref).signature, theirs);
}

finish();
