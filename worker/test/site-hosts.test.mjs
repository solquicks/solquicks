// A creator's own domain is allowed to load their shop, and nothing else.
//
// Until now the Worker answered CORS headers for solquicks.com alone, so a
// domain a creator had proved could point at us and then fail to load: the
// browser refused every call the page made. This is the allowlist that fixes
// that, and the far more important half is what it still refuses.
//
// The shape of the risk: an allowlist keyed on a string a stranger sends. So
// the tests below spend most of their effort on the ways in -- a lookalike
// host, a host that merely ends with a proved one, http, a port, a site that
// lost its proof, a route that carries a session or moves money, and the
// preflight, which is the half that gets forgotten because the GET is the
// part people remember to check.
//
//   node worker/test/site-hosts.test.mjs

import { chain, freshEnv, call, signIn, ok, eq, finish, wallet, advance } from './harness.mjs';
import { _internals } from '../src/index.js';

const env = freshEnv();
const now = Date.now();

/** A live site with a proved domain, and the hosts it was ticked for. */
function siteWith(slug, domain, hosts, { verified = true, status = 'live' } = {}) {
  env._db.prepare(
    'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, status, created_at,' +
    ' usdc_pct, token_pct, platform_pct, domain, domain_proof, domain_verified_at)' +
    " VALUES (?, ?, ?, '[]', '[]', ?, ?, ?, 99, 0, 1, ?, ?, ?)"
  ).run(slug, wallet(1), slug, 'code-' + slug, status, now, domain, 'proof-' + slug, verified ? now : null);
  for (const host of hosts) {
    env._db.prepare('INSERT INTO site_hosts (slug, domain, host, created_at) VALUES (?, ?, ?, ?)')
      .run(slug, domain, host, now);
  }
}

const allow = (res) => res.headers.get('Access-Control-Allow-Origin');

siteWith('ripple', 'ripple.example', ['ripple.example', 'www.ripple.example']);
siteWith('quiet', 'quiet.example', ['quiet.example'], { status: 'off' });
siteWith('unproved', 'unproved.example', ['unproved.example'], { verified: false });

// --- the thing that was broken ---
{
  const res = await call(env, 'GET', '/api/site?slug=ripple', { origin: 'https://ripple.example' });
  eq('a proved domain may load its own shop', allow(res), 'https://ripple.example');
  eq('and the answer says it depends on who asked', res.headers.get('Vary'), 'Origin');
}
{
  const res = await call(env, 'GET', '/api/site?slug=ripple', { origin: 'https://www.ripple.example' });
  // The case a single `domain` column cannot serve: the row holds the bare
  // name, the visitor typed www, and both were ticked.
  eq('www is allowed when it was ticked', allow(res), 'https://www.ripple.example');
}
{
  const res = await call(env, 'GET', '/api/site?slug=ripple', { origin: null });
  eq('our own site still works with no Origin at all', res.status, 200);
}
{
  const res = await call(env, 'GET', '/api/site?slug=ripple', { origin: 'https://solquicks.com' });
  eq('and our own origin is unaffected', allow(res), 'https://solquicks.com');
}

// --- the ways in ---
for (const [origin, why] of [
  ['https://notripple.example', 'a domain nobody proved'],
  ['https://evil-ripple.example', 'a lookalike'],
  ['https://ripple.example.attacker.com', 'a host that merely starts with a proved one'],
  ['https://attacker-ripple.example', 'a host that merely ends with a proved one'],
  ['http://ripple.example', 'the same name over http'],
  ['https://ripple.example:8443', 'the same name on a port'],
  ['https://RIPPLE.example/path', 'an Origin carrying a path'],
  ['null', 'the literal string null'],
  ['https://quiet.example', 'a site that is switched off'],
  ['https://unproved.example', 'a domain whose proof is not live'],
]) {
  const res = await call(env, 'GET', '/api/site?slug=ripple', { origin });
  ok('refused: ' + why, allow(res) === null, origin + ' → ' + allow(res));
}

// --- only the listed routes ---
for (const [path, why] of [
  ['/api/site/mine', 'a dashboard read'],
  ['/api/site/edit', 'changing a site'],
  ['/api/site/payout', 'payout settings'],
  ['/api/domains/list', 'the domain routes'],
  ['/api/me', 'the solquicks.com account'],
  ['/api/points/buy', 'buying points'],
]) {
  const res = await call(env, 'GET', path, { origin: 'https://ripple.example' });
  ok('a creator origin is refused on ' + why, allow(res) === null, path + ' → ' + allow(res));
}

// Signing in is deliberately NOT in the list above. Section 2a refused it,
// and the sign-in design that follows allows it: a creator's shop is where a
// visitor is meant to sign in. What keeps that safe is not refusing the
// request but narrowing what the session it mints can do, which is
// session-scope.test.mjs's job -- the nonce is bound to the origin it was
// issued for, and the session is scoped to the site. Refusing it here would
// have meant no sign-in on a creator's domain at all.
{
  const res = await call(env, 'POST', '/api/session', { origin: 'https://ripple.example' });
  eq('a proved domain may start a sign-in', allow(res), 'https://ripple.example');
}

// --- the preflight, which is the half that gets forgotten ---
{
  const res = await call(env, 'OPTIONS', '/api/site?slug=ripple', { origin: 'https://ripple.example' });
  eq('the preflight allows what the GET allows', allow(res), 'https://ripple.example');
}
{
  const res = await call(env, 'OPTIONS', '/api/site/edit', { origin: 'https://ripple.example' });
  // An OPTIONS that says yes while the POST says no is still a bug, and it
  // is the one nobody notices because the request that matters fails later.
  eq('the preflight refuses what the POST refuses', allow(res), null);
}

// --- losing the proof: what the cache actually promises ---
//
// Two different claims, and the first version of these tests confused them.
// A change made straight in the database stands for another isolate doing it,
// and the honest bound there is the 60-second life of a cached answer, not
// "at once". Asserting immediacy for that case tests a promise the design
// does not make, and it would have been a false alarm every time.
{
  siteWith('lapse', 'lapse.example', ['lapse.example']);
  const before = await call(env, 'GET', '/api/site?slug=lapse', { origin: 'https://lapse.example' });
  eq('allowed while it is proved', allow(before), 'https://lapse.example');

  env._db.prepare('UPDATE sites SET domain_verified_at = NULL WHERE slug = ?').run('lapse');
  const during = await call(env, 'GET', '/api/site?slug=lapse', { origin: 'https://lapse.example' });
  ok('an answer already cached can stand for up to a minute', allow(during) === 'https://lapse.example',
    String(allow(during)));

  advance(61 * 1000);
  const after = await call(env, 'GET', '/api/site?slug=lapse', { origin: 'https://lapse.example' });
  ok('and is gone once the entry expires', allow(after) === null, String(allow(after)));
}

// --- a host whose site changed domain, with no cached answer in the way ---
{
  siteWith('moved', 'moved.example', ['moved.example']);
  env._db.prepare('UPDATE sites SET domain = ? WHERE slug = ?').run('elsewhere.example', 'moved');
  const res = await call(env, 'GET', '/api/site?slug=moved', { origin: 'https://moved.example' });
  // The join does this on its own: the row still exists and still names the
  // host, and it is refused because the site no longer claims that domain.
  // Without the join this would be a stale row nobody remembered to delete,
  // which is a stranger's domain left as an allowed origin.
  ok('a host whose site moved on is refused', allow(res) === null, String(allow(res)));
}

// --- from proof to a working shop, with nothing written by hand ---
//
// Every test above seeds site_hosts directly, which proves the allowlist
// reads correctly and proves nothing at all about whether a row ever gets
// written. Review caught exactly that: a site with a proved domain and no
// row had its own origin refused, so the feature did not work end to end
// while the suite was green. This one goes the whole way.
{
  const owner = wallet(7);
  const token = await signIn(env, owner);
  env._db.prepare(
    'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, status, created_at,' +
    ' usdc_pct, token_pct, platform_pct) ' +
    " VALUES ('fresh', ?, 'fresh', '[]', '[]', 'c-fresh', 'live', ?, 99, 0, 1)"
  ).run(owner, now);

  const claim = await call(env, 'POST', '/api/site/domain', {
    token, body: { site: 'fresh', domain: 'fresh.example' },
  });
  eq('the creator claims a domain', claim.status, 200);

  const beforeProof = await call(env, 'GET', '/api/site?slug=fresh', { origin: 'https://fresh.example' });
  eq('an unproved domain is not an allowed origin', allow(beforeProof), null);

  chain.dns = () => [claim.body.record.value];
  const proved = await call(env, 'POST', '/api/site/domain/check', { token, body: { site: 'fresh' } });
  eq('the record proves it', proved.body.verified, true);

  const after = await call(env, 'GET', '/api/site?slug=fresh', { origin: 'https://fresh.example' });
  eq('and the shop now loads on its own domain', allow(after), 'https://fresh.example');

  // Pressing Check again on an already-proved domain repairs a missing row,
  // which is the only way back for a domain proved before any of this.
  env._db.prepare("DELETE FROM site_hosts WHERE slug = 'fresh'").run();
  advance(61 * 1000);
  eq('a lost row means a refused origin',
    allow(await call(env, 'GET', '/api/site?slug=fresh', { origin: 'https://fresh.example' })), null);
  await call(env, 'POST', '/api/site/domain/check', { token, body: { site: 'fresh' } });
  advance(61 * 1000);
  eq('and checking again puts it back',
    allow(await call(env, 'GET', '/api/site?slug=fresh', { origin: 'https://fresh.example' })),
    'https://fresh.example');
}

// --- a rival claimant cannot take a proved host ---
//
// The insert is keyed on host, and was unconditional. A second site may
// claim a name that somebody else has already proved -- an unproved claim
// reserves nothing -- so an unconditional INSERT OR REPLACE let the rival
// take the row and knock the real shop offline. Found in review; nothing
// could reach it, because there was no caller at the time.
{
  const rival = wallet(8);
  const rivalToken = await signIn(env, rival);
  env._db.prepare(
    'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, status, created_at,' +
    ' usdc_pct, token_pct, platform_pct) ' +
    " VALUES ('rival', ?, 'rival', '[]', '[]', 'c-rival', 'live', ?, 99, 0, 1)"
  ).run(rival, now);
  await call(env, 'POST', '/api/site/domain', {
    token: rivalToken, body: { site: 'rival', domain: 'fresh.example' },
  });

  // Through the API the rival gets nowhere: it cannot prove a name somebody
  // else holds, so it never reaches the write at all.
  chain.dns = () => [];
  await call(env, 'POST', '/api/site/domain/check', { token: rivalToken, body: { site: 'rival' } });
  eq('the rival cannot prove a name another site holds',
    env._db.prepare("SELECT slug FROM site_hosts WHERE host = 'fresh.example'").get().slug, 'fresh');

  // And straight at the helper, which is the only way to reach the guard.
  //
  // Worth being exact about why: with the callers as they stand the rival
  // cannot get here, because proving is refused for a name another site has
  // proved. So the SQL guard is defence in depth, not a live patch -- and a
  // test driven through the API would pass with the guard removed, which is
  // the sort of test that reassures without checking anything. I know,
  // because the first version of this was one: taking the guard out left it
  // green. This calls setSiteHosts directly, the way the next caller added
  // to this codebase might, and fails without the guard.
  await _internals.setSiteHosts(env, 'rival', 'fresh.example', ['fresh.example']);
  const holder = env._db.prepare("SELECT slug FROM site_hosts WHERE host = 'fresh.example'").get();
  eq('an unproved site cannot take the row even calling directly', holder && holder.slug, 'fresh');

  advance(61 * 1000);
  eq('and the real shop still loads',
    allow(await call(env, 'GET', '/api/site?slug=fresh', { origin: 'https://fresh.example' })),
    'https://fresh.example');
}

finish();
