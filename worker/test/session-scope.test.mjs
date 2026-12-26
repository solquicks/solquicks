import { readFileSync } from 'node:fs';
// A session knows where it was made, and a creator's domain gets a narrow one.
//
// `sessions` used to be (token, wallet, expires): any token opened any route.
// That was right while solquicks.com was the only origin and wrong the moment
// a creator's own domain could serve a shop, because we do not control that
// domain -- its DNS is pointed by the creator, and on the worst day by
// whoever took their registrar account.
//
// So the question these tests ask is never "can the page be trusted". It is
// "what is the owner of this domain allowed to do on the day it is stolen".
// A stolen domain that can take an order is a shop with a bad day. One that
// can change where money goes, spend somebody's Fox Points, or read an
// account is a theft. Most of what is below is therefore about refusal.
//
//   node worker/test/session-scope.test.mjs

import { freshEnv, call, ok, eq, finish, wallet, advance } from './harness.mjs';
import fs from 'node:fs';
import { _internals } from '../src/index.js';

// The switch is on for this suite. There is a test below for what
// happens with it off, which is the state it ships in.
const env = freshEnv({ CREATOR_SIGNIN_LIVE: 'true' });
const now = Date.now();
const OURS = 'https://solquicks.com';
const THEIRS = 'https://ripple.example';

env._db.prepare(
  'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, status, created_at,' +
  ' usdc_pct, token_pct, platform_pct, domain, domain_proof, domain_verified_at)' +
  " VALUES ('ripple', ?, 'ripple', '[]', '[]', 'c1', 'live', ?, 99, 0, 1, 'ripple.example', 'p1', ?)"
).run(wallet(1), now, now);
env._db.prepare('INSERT INTO site_hosts (slug, domain, host, created_at) VALUES (?, ?, ?, ?)')
  .run('ripple', 'ripple.example', 'ripple.example', now);

/** A session row straight in the table, so the tests do not depend on signing. */
function session(token, who, origin, slug, ttl = 60 * 60 * 1000) {
  env._db.prepare(
    'INSERT INTO sessions (token, wallet, expires, origin, site_slug) VALUES (?, ?, ?, ?, ?)'
  ).run(token, who, now + ttl, origin, slug);
}

const HOUSE = wallet(2);
session('t-house', HOUSE, null, null);                 // pre-033 row: NULL origin
session('t-shop', HOUSE, THEIRS, 'ripple');

// --- a row from before the migration keeps exactly what it had ---
{
  const r = await call(env, 'GET', '/api/me', { token: 't-house', origin: OURS });
  ok('an older session still works on solquicks.com', r.status !== 401, String(r.status));
}
{
  // The one thing the migration must not do is widen what already exists.
  const r = await call(env, 'GET', '/api/me', { token: 't-house', origin: THEIRS });
  eq('and is refused when presented from a creator domain', r.status, 401);
}
{
  const r = await call(env, 'GET', '/api/me', { token: 't-house', origin: null });
  ok('a request with no Origin at all is unaffected', r.status !== 401, String(r.status));
}

// --- what a creator-domain session may do ---
{
  const r = await call(env, 'POST', '/api/logout', { token: 't-shop', origin: THEIRS });
  ok('it can end itself', r.status !== 401, String(r.status));
  session('t-shop', HOUSE, THEIRS, 'ripple');
}
{
  // And buying, which is the point of the whole thing. I claimed at one
  // stage that these routes read no session and so needed no scope; that was
  // wrong, review caught it, and this is the test that would have caught it
  // sooner. /api/cart/checkout answers signInFirst without a session, so
  // leaving it out would have meant a signed-in customer on a creator's
  // domain could not buy anything.
  // Asked of getSession directly, which is where the decision is made.
  //
  // Driving the handlers looked like the more honest test and was the
  // weaker one: they check the body first, so an empty basket comes back
  // "the basket is empty" long before the session is read, and asserting
  // "not 401" passed with every one of these routes removed from the allow
  // list. Two mutation runs in a row told me the test was decorative. This
  // version fails the moment a route leaves the list.
  for (const [path, what] of [
    ['/api/cart/checkout', 'buy from the shop'],
    ['/api/cart/confirm', 'confirm that purchase'],
    ['/api/booking/hold', 'hold a booking'],
    ['/api/booking/confirm', 'confirm it'],
    ['/api/bundle/hold', 'hold a bundle'],
    ['/api/bundle/confirm', 'confirm that too'],
    ['/api/banner/rates', 'be quoted for a banner'],
    ['/api/banner/hold', 'hold the slot'],
    ['/api/banner/creative', 'upload the artwork'],
    ['/api/banner/confirm', 'and pay for it'],
  ]) {
    const req = new Request('https://api.test' + path, {
      method: 'POST', headers: { Authorization: 'Bearer t-shop', Origin: THEIRS },
    });
    eq('a customer on the creator\u2019s domain can ' + what,
      await _internals.getSession(req, env), HOUSE);
  }
}

// --- and what it may not ---
for (const [path, method, why] of [
  ['/api/me', 'GET', 'the solquicks.com account'],
  ['/api/site/edit', 'POST', 'changing the site'],
  ['/api/site/payout', 'POST', 'where the money goes'],
  ['/api/site/domain', 'POST', 'proving a replacement domain'],
  ['/api/site/earnings', 'GET', 'what the site has earned'],
  ['/api/points/buy', 'POST', 'crediting Fox Points'],
  ['/api/stake', 'POST', 'staking somebody\u2019s Rangers'],
  ['/api/swap/points', 'POST', 'spending points'],
  ['/api/wishlist', 'POST', 'a delivery address'],
  ['/api/claim', 'POST', 'claiming points'],
]) {
  const r = await call(env, method, path, {
    token: 't-shop', origin: THEIRS, body: method === 'GET' ? undefined : {},
  });
  eq('a creator session cannot reach ' + why, r.status, 401);
}

// Every route a creator session may use is driven above rather than read out
// of the source, because reading the source is how this went wrong twice:
// once in the design, which enumerated by searching for getSession and missed
// the eighteen routes behind the gate, and once by me, searching for a path
// and landing in the rate-limit list instead of the handler.

// --- the token is useless anywhere but the domain it was made on ---
{
  const r = await call(env, 'POST', '/api/logout', { token: 't-shop', origin: OURS });
  eq('a creator token presented on solquicks.com is not a session', r.status, 401);
}
{
  const r = await call(env, 'POST', '/api/logout', { token: 't-shop', origin: 'https://other.example' });
  eq('nor on a different creator domain', r.status, 401);
}

// --- the proof is re-checked on every request, not trusted from the row ---
{
  env._db.prepare('UPDATE sites SET status = ? WHERE slug = ?').run('off', 'ripple');
  advance(61 * 1000);
  const r = await call(env, 'POST', '/api/logout', { token: 't-shop', origin: THEIRS });
  // The row still says ripple. What stops it is the live lookup, which is
  // why a missed deletion anywhere else does no harm.
  eq('a session stops when its site stops being live', r.status, 401);
  env._db.prepare('UPDATE sites SET status = ? WHERE slug = ?').run('live', 'ripple');
  advance(61 * 1000);
}

// --- section 6: ending a proof deletes the sessions in the same write ---
{
  const before = env._db.prepare("SELECT COUNT(*) AS n FROM sessions WHERE site_slug = 'ripple'").get().n;
  ok('the shop has a session to lose', before > 0, String(before));
  // As the owner, so the disconnect actually happens. An earlier version of
  // this signed in as somebody else, got a 403, and then checked the session
  // count inside an `if (status === 200)` -- so the assertion that matters
  // never ran and the suite passed anyway. A conditional assertion is a
  // test-shaped hole.
  session('t-owner', wallet(1), null, null);
  const r = await call(env, 'POST', '/api/site/domain', {
    token: 't-owner', origin: OURS, body: { site: 'ripple', name: '' },
  });
  eq('the creator disconnects the domain', r.status, 200);
  const after = env._db.prepare("SELECT COUNT(*) AS n FROM sessions WHERE site_slug = 'ripple'").get().n;
  eq('and its sessions went with the proof', after, 0);
}

// --- the list is checked against the router, not written out and trusted ---
//
// The earlier draft of this design built its route list by searching for
// getSession() calls, which missed all eighteen routes that reach the session
// through the gate instead -- a third of the surface. The lesson is not
// "check twice": enumerating a security surface by an implementation detail
// misses whatever is implemented differently. So the lists are compared with
// the router itself, and this fails when a signed-in route is in neither.
{
  const raw = fs.readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
  // Comments out first. Reading quoted strings from source that still has
  // "a creator's time" in a comment pulls the apostrophes in as routes, which
  // is how the first version of this check reported nonsense.
  const src = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^[ \t]*\/\/.*$/gm, '');
  const gated = [...src.match(/const SESSION_ROUTES = new Set\(\[([\s\S]*?)\]\)/)[1]
    .matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const allowed = new Set([...src.match(/const CREATOR_SESSION_OK = new Set\(\[([\s\S]*?)\]\)/)[1]
    .matchAll(/'([^']+)'/g)].map((m) => m[1]));

  const unjudged = gated.filter((r) => !allowed.has(r) && r !== '/api/logout');
  ok('every gated route is either allowed or refused by default',
    gated.every((r) => allowed.has(r) || unjudged.includes(r)), String(gated.length));
  ok('and only logout from the gate is allowed through',
    [...allowed].filter((r) => gated.includes(r)).join(',') === '/api/logout',
    [...allowed].filter((r) => gated.includes(r)).join(','));

  // Every route a creator session may use must also be reachable by the
  // browser, or it is allowed in principle and refused in practice.
  const cors = new Set([...src.match(/const CREATOR_ORIGIN_ROUTES = new Set\(\[([\s\S]*?)\]\)/)[1]
    .matchAll(/'([^']+)'/g)].map((m) => m[1]));
  const unreachable = [...allowed].filter((r) => !cors.has(r));
  eq('nothing is allowed a session but refused the request', unreachable.join(','), '');
}

// --- the payment reference is matched by shape, not by prefix ---
//
// Asked for in review, and the reason is the same one that makes the rest of
// the list literal: a bare `/api/pay/` would carry along whatever gets added
// underneath it later. A reference is base58 of 32 bytes, so that is what is
// matched, and a route added beneath stays refused until somebody says so.
{
  // Its own site: the section 6 test above disconnected ripple.example, so
  // by this point there is no proved domain left to be allowed from.
  env._db.prepare(
    'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, status, created_at,' +
    ' usdc_pct, token_pct, platform_pct, domain, domain_proof, domain_verified_at)' +
    " VALUES ('payer', ?, 'payer', '[]', '[]', 'c-pay', 'live', ?, 99, 0, 1, 'payer.example', 'p2', ?)"
  ).run(wallet(9), now, now);
  env._db.prepare('INSERT INTO site_hosts (slug, domain, host, created_at) VALUES (?, ?, ?, ?)')
    .run('payer', 'payer.example', 'payer.example', now);
  const PAYS = 'https://payer.example';
  const allow = (res) => res.headers.get('Access-Control-Allow-Origin');
  const ref = '2HimbYQvotPzCCAoz2gc6ZsXNTSrGjE23wFFuXjC4kvw';
  eq('one real reference is allowed',
    allow(await call(env, 'GET', '/api/pay/' + ref, { origin: PAYS })), PAYS);
  for (const [path, why] of [
    ['/api/pay/' + ref + '/refund', 'a route added underneath one'],
    ['/api/pay/anything', 'something that is not a reference'],
    ['/api/pay/', 'the bare prefix'],
    ['/api/pay/' + ref + '0l', 'base58 has no 0 or l'],
  ]) {
    eq('refused: ' + why, allow(await call(env, 'GET', path, { origin: PAYS })), null);
  }
}

// --- every origin route that reads a session may read one ---
//
// Asked for in review, and it is the test that would have caught my mistake
// without anybody reading the router. Twice now a route list here has been
// wrong because I built it by searching for a path and reading what followed,
// and the first place a path appears is the public rate-limit block near the
// top, not the handler. So this does not read my lists at all: it reads the
// source, finds every route a creator's domain may call, bounds each handler
// at the next route test, and asks whether the handler reads a session. If it
// does, it must also be allowed to -- otherwise the Worker takes the call and
// then tells the caller to sign in, which is what happened to booking/brief
// and bundle/redeem.
{
  const src = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
  // Strip comments first: an apostrophe in prose reads as a quote and pulled
  // "a creator's time" in as a route the first time I did this.
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

  const listOf = (name) => {
    const at = code.indexOf('const ' + name + ' = new Set([');
    const end = code.indexOf('])', at);
    return new Set((code.slice(at, end).match(/'(\/api\/[^']+)'/g) || [])
      .map((q) => q.slice(1, -1)));
  };
  const mayCall = listOf('CREATOR_ORIGIN_ROUTES');
  const mayRead = listOf('CREATOR_SESSION_OK');
  ok('the route lists were found in the source', mayCall.size > 10 && mayRead.size > 5,
    mayCall.size + ' callable, ' + mayRead.size + ' may read a session');

  // Every place the router tests a path, in order, so each handler can be
  // bounded at the start of the next one instead of a guessed length.
  const bounds = [];
  const test = /if \(path === '(\/api\/[^']+)'/g;
  let m;
  while ((m = test.exec(code))) bounds.push([m.index, m[1]]);

  const bodyOf = (route) => {
    // The LAST test for a path is its handler; an earlier one is a gate, and
    // reading the first is how I got this wrong twice.
    const mine = bounds.filter(([, name]) => name === route);
    if (!mine.length) return null;
    const [from] = mine[mine.length - 1];
    const next = bounds.find(([at]) => at > from);
    return code.slice(from, next ? next[0] : from + 6000);
  };

  const refused = [];
  const optional = [];
  for (const route of mayCall) {
    if (mayRead.has(route)) continue;
    const body = bodyOf(route);
    if (!body || !/getSession|ownsRow|ownsSite/.test(body)) continue;
    // The distinction that matters is not "does it read a session" but "does
    // it REFUSE without one". A route that reads one and carries on (the
    // types routes take it to show the Moon Rangers discount, which only
    // applies on our own site anyway) is fine getting null. A route that
    // answers signInFirst takes the call and then tells a paying customer to
    // sign in, which is what happened to booking/brief and bundle/redeem.
    if (/signInFirst|signIn: true/.test(body)) refused.push(route);
    else optional.push(route);
  }
  eq('no callable route refuses a session it is not allowed to read',
    refused.join(', ') || 'none', 'none');
  // Not a failure, but said out loud rather than silently skipped, so the
  // next person knows these were looked at and judged safe.
  ok('and the routes that read one optionally are only the price ones',
    optional.every((r) => /\/types$/.test(r)), optional.join(', ') || 'none');
}

// --- a shop session is held to its own shop ---
//
// The hole review actually walked through, and the worst of the four: signed
// in on ripple.example, POST /api/banner/hold with site "other" returned 200,
// and leaving the site out meant solquicks.com. The session was scoped to an
// origin and to a set of routes, and then the handler read the site from the
// body -- so the scope decided which calls were allowed and nothing decided
// whose shop they acted on. A stolen domain could have taken orders against
// any other creator, or against us.
{
  // Its own proved domain: the section 6 test above disconnected
  // ripple.example, so without this the gate never runs and every assertion
  // below passes for the wrong reason. It did, on the first run.
  const MINE = 'https://held.example';
  env._db.prepare(
    'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, status, created_at,' +
    ' usdc_pct, token_pct, platform_pct, domain, domain_proof, domain_verified_at)' +
    " VALUES ('held', ?, 'held', '[]', '[]', 'c-held', 'live', ?, 99, 0, 1, 'held.example', 'p3', ?)"
  ).run(wallet(4), now, now);
  env._db.prepare('INSERT INTO site_hosts (slug, domain, host, created_at) VALUES (?, ?, ?, ?)')
    .run('held', 'held.example', 'held.example', now);
  env._db.prepare(
    'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, status, created_at,' +
    ' usdc_pct, token_pct, platform_pct) ' +
    " VALUES ('other', ?, 'other', '[]', '[]', 'c-other', 'live', ?, 99, 0, 1)"
  ).run(wallet(5), now);
  session('t-held', HOUSE, MINE, 'held');

  const ad = { weeks: 1, name: 'n', contact: 'c' };
  for (const [body, why] of [
    [{ ...ad, site: 'other' }, 'another creator\u2019s shop'],
    [{ ...ad }, 'no site at all, which used to mean solquicks.com'],
  ]) {
    const r = await call(env, 'POST', '/api/banner/hold', { token: 't-held', origin: MINE, body });
    eq('a shop session cannot act on ' + why, r.status, 403);
  }

  // Its own shop is not refused, or the gate would just be a wall. Any status
  // but 403 is the point: what the booking then does is not this test's.
  for (const [body, why] of [
    [{ ...ad, site: 'held' }, 'its own shop'],
    [{ ...ad, site: ' HELD ' }, 'its own shop spelled untidily'],
  ]) {
    const r = await call(env, 'POST', '/api/banner/hold', { token: 't-held', origin: MINE, body });
    ok('and it can still act on ' + why, r.status !== 403, String(r.status));
  }

  // A reference naming another shop's order is refused: banner/creative and
  // the confirm routes take a ref alone, so without this a stolen domain
  // would act on somebody else's row.
  env._db.prepare(
    'INSERT INTO banner_bookings (ref, wallet, weeks, starts_at, ends_at, total_usd,' +
    ' status, hold_until, name, contact, created_at, reference, site_slug)' +
    " VALUES ('AD-R7KQ2M', ?, 1, ?, ?, 10, 'held', ?, 'n', 'c', ?, 'r1', 'other')"
  ).run(wallet(5), now, now + 604800000, now + 600000, now);
  const stolen = await call(env, 'POST', '/api/banner/creative', {
    token: 't-held', origin: MINE, body: { ref: 'AD-R7KQ2M', site: 'held' },
  });
  // Asserted on the MESSAGE, not just the 403. The handler refuses this one
  // anyway with "sign in with the wallet that booked this", so a status check
  // passed with the ref check removed -- the mutation run said 0 failures and
  // that is the only reason I know. The gate's own words are what prove the
  // gate ran, and a stolen ref from the SAME wallet would get past a check
  // that only looked at the wallet.
  eq('a reference belonging to another shop is refused', stolen.status, 403);
  eq('and it is the shop gate that refuses it, not the handler',
    (stolen.body && stolen.body.error) || '', 'that is not this shop');
}

// --- the four ways the first gate could be walked round ---
//
// All four found in review, on a real signed-in session, and all four are the
// same mistake: THE GATE AND THE HANDLERS READ THE SAME FIELDS DIFFERENTLY.
// A gate that re-implements how a handler reads its arguments is a gate with
// a seam in it, and these are the seams. Each asserts the ROW IS UNCHANGED
// and not merely the status, because a 403 proves nothing about what a
// handler did before answering.
{
  const MINE2 = 'https://seam.example';
  env._db.prepare(
    'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, status, created_at,' +
    ' usdc_pct, token_pct, platform_pct, domain, domain_proof, domain_verified_at)' +
    " VALUES ('seam', ?, 'seam', '[]', '[]', 'c-seam', 'live', ?, 99, 0, 1, 'seam.example', 'p5', ?)"
  ).run(wallet(8), now, now);
  env._db.prepare('INSERT INTO site_hosts (slug, domain, host, created_at) VALUES (?, ?, ?, ?)')
    .run('seam', 'seam.example', 'seam.example', now);
  session('t-seam', HOUSE, MINE2, 'seam');

  // Somebody else's order, and one of ours with no site at all.
  const theirBooking = (ref, site) => env._db.prepare(
    'INSERT INTO bookings (ref, wallet, type_id, mode, base_usd, total_usd, status,' +
    ' created_at, brief, site_slug)' +
    " VALUES (?, ?, 'consult', 'call', 10, 10, 'paid', ?, 'untouched', ?)"
  ).run(ref, wallet(9), now, site);
  theirBooking('FOX-M4NQ7R', 'other');
  theirBooking('FOX-P9TKX3', null);
  const briefOf = (ref) => env._db.prepare('SELECT brief FROM bookings WHERE ref = ?').get(ref).brief;

  // 1. The query read first. siteOf takes body.site first and the query
  //    second; the old gate took the query first, so this held an ad on
  //    "other" and answered 200.
  const adRows = () => env._db.prepare('SELECT COUNT(*) AS n FROM banner_bookings').get().n;
  const before = adRows();
  const split = await call(env, 'POST', '/api/banner/hold?site=seam', {
    token: 't-seam', origin: MINE2,
    body: { site: 'other', weeks: 1, name: 'n', contact: 'c' },
  });
  eq('a POST naming two different shops is refused', split.status, 403);
  eq('and no ad was held for the other shop', adRows(), before);

  //    The ban on query arguments is separate from that, and the mutation run
  //    proved it: with the ban removed the two assertions above still passed,
  //    because siteOf takes the body first and the body named another shop.
  //    They test the single source, not the ban. This one tests the ban --
  //    only a query site, matching this very shop, which the gate refuses
  //    anyway. It is defence in depth against a handler that one day reads
  //    the query, and without this assertion nothing would notice it going.
  const queryOnly = await call(env, 'POST', '/api/banner/hold?site=seam', {
    token: 't-seam', origin: MINE2, body: { weeks: 1, name: 'n', contact: 'c' },
  });
  eq('a POST may not carry its site in the query even when it is the right one',
    queryOnly.status, 403);
  eq('and that held no ad either', adRows(), before);

  // 2. The reference read from two places. The old gate preferred ?ref= and
  //    the handlers read body.ref, so this changed a solquicks.com order.
  const twoPlaces = await call(env, 'POST', '/api/booking/brief?ref=FOX-M4NQ7R', {
    token: 't-seam', origin: MINE2, body: { ref: 'FOX-P9TKX3', brief: 'taken' },
  });
  eq('a POST naming two different references is refused', twoPlaces.status, 403);
  eq("and our own order's brief is untouched", briefOf('FOX-P9TKX3'), 'untouched');

  // 3. Tidied later. The gate looked the raw string up and the handlers trim
  //    it, and bundle/redeem upper-cases as well -- so a leading space or
  //    small letters missed the row the gate checked and found it anyway.
  for (const [ref, why] of [
    [' FOX-M4NQ7R', 'a leading space'],
    ['FOX-M4NQ7R ', 'a trailing space'],
    ['fox-m4nq7r', 'small letters'],
  ]) {
    const r = await call(env, 'POST', '/api/booking/brief', {
      token: 't-seam', origin: MINE2, body: { ref, brief: 'taken' },
    });
    eq('a reference with ' + why + ' is refused outright', r.status, 403);
  }
  eq("and the other shop's brief is untouched after all of them",
    briefOf('FOX-M4NQ7R'), 'untouched');

  // 4. A lookup that errors. The old gate caught it as null and carried on,
  //    which turned an unreadable table into an open door.
  {
    const real = env.DB.prepare;
    env.DB.prepare = (sql) => {
      if (/FROM bookings WHERE ref/.test(sql)) throw new Error('no such table');
      return real.call(env.DB, sql);
    };
    const broken = await call(env, 'POST', '/api/booking/brief', {
      token: 't-seam', origin: MINE2, body: { ref: 'FOX-M4NQ7R', brief: 'taken' },
    });
    env.DB.prepare = real;
    eq('a reference the database cannot be read for is refused', broken.status, 403);
    eq('and that order is untouched too', briefOf('FOX-M4NQ7R'), 'untouched');
  }

  // The shop's own well-formed call still works, or this is just a wall.
  const ok2 = await call(env, 'POST', '/api/banner/hold', {
    token: 't-seam', origin: MINE2, body: { site: 'seam', weeks: 1, name: 'n', contact: 'c' },
  });
  ok('and the shop can still buy its own banner', ok2.status !== 403, String(ok2.status));
}

// --- after a takeover, the old owner's session gives them nothing ---
//
// Raised by the session doing the community-takeover tool: a takeover changes
// sites.wallet and KEEPS the domain, so a session the old owner opened on
// that domain outlives their ownership. Two things already stop it, and I
// checked both rather than taking the reassurance: ownsSite reads sites.wallet
// on every call instead of trusting the session, and the owner routes are not
// callable from a creator's domain at all. Tested because it is a real
// interaction between two people's work, and because "it may already be fine"
// is how a hole stays open.
{
  const HANDOVER = 'https://sold.example';
  env._db.prepare(
    'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, status, created_at,' +
    ' usdc_pct, token_pct, platform_pct, domain, domain_proof, domain_verified_at)' +
    " VALUES ('sold', ?, 'sold', '[]', '[]', 'c-sold', 'live', ?, 99, 0, 1, 'sold.example', 'p4', ?)"
  ).run(wallet(6), now, now);
  env._db.prepare('INSERT INTO site_hosts (slug, domain, host, created_at) VALUES (?, ?, ?, ?)')
    .run('sold', 'sold.example', 'sold.example', now);
  session('t-old', wallet(6), HANDOVER, 'sold');

  // The takeover: the site changes hands, the domain does not move.
  env._db.prepare('UPDATE sites SET wallet = ? WHERE slug = ?').run(wallet(7), 'sold');

  for (const path of ['/api/site/edit', '/api/site/payout', '/api/site/earnings']) {
    const req = new Request('https://api.test' + path, {
      method: 'POST', headers: { Authorization: 'Bearer t-old', Origin: HANDOVER },
    });
    eq('the old owner opens nothing at ' + path,
      await _internals.getSession(req, env), null);
  }
  // And the ownership check itself has moved on, which is the part that would
  // matter if an owner route ever became callable from a creator's domain.
  eq('and they no longer own the site', await _internals.ownsSite(env, 'sold', wallet(6)), false);
  eq('while the new owner does', await _internals.ownsSite(env, 'sold', wallet(7)), true);
}

// --- with the switch off, which is how it ships, none of this exists ---
//
// Asked for in review, and the reasoning is the design's own: Sign In With
// Solana is worth what the wallets implement, the table of which wallets warn
// on a domain mismatch is still empty, and nobody has tested it. Off by
// default means this code can land and be read while that is found out.
{
  const off = freshEnv();
  const now2 = Date.now();
  off._db.prepare(
    'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, status, created_at,' +
    ' usdc_pct, token_pct, platform_pct, domain, domain_proof, domain_verified_at)' +
    " VALUES ('ripple', ?, 'ripple', '[]', '[]', 'c1', 'live', ?, 99, 0, 1, 'ripple.example', 'p1', ?)"
  ).run(wallet(1), now2, now2);
  off._db.prepare('INSERT INTO site_hosts (slug, domain, host, created_at) VALUES (?, ?, ?, ?)')
    .run('ripple', 'ripple.example', 'ripple.example', now2);
  off._db.prepare(
    'INSERT INTO sessions (token, wallet, expires, origin, site_slug) VALUES (?, ?, ?, ?, ?)'
  ).run('t-off', HOUSE, now2 + 3600000, THEIRS, 'ripple');

  const asked = await call(off, 'POST', '/api/nonce', { origin: THEIRS, body: { wallet: HOUSE } });
  eq('no creator-domain sign-in can be started', asked.status, 403);

  // And a session minted while it was on stops working, rather than running
  // out in its own time. A switch that only stops new sign-ins is not off.
  const req = new Request('https://api.test/api/cart/checkout', {
    method: 'POST', headers: { Authorization: 'Bearer t-off', Origin: THEIRS },
  });
  eq('and one made earlier opens nothing', await _internals.getSession(req, off), null);

  // Our own sign-in is untouched by the switch.
  const ours2 = await call(off, 'POST', '/api/nonce', { body: { wallet: HOUSE } });
  eq('solquicks.com still signs people in', ours2.status, 200);
}

finish();
