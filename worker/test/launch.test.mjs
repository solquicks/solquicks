// The creator launchpad: an invite, a name, a set of pages, and a site at the
// end of it that is really theirs. Harness in harness.mjs.
//
// Two things here are worth more care than the rest: the origin check, because
// every creator site is a subdomain calling this worker and a sloppy match
// there opens the API to anyone who can register a lookalike domain; and the
// invite, because a code that can be spent twice is two creators fighting over
// one site.

import { generateKeyPairSync as createKeyPair, sign as nodeSign } from 'node:crypto';
import { _internals } from '../src/index.js';
import { chain, freshEnv as blankEnv, call as rawCall, signIn, wallet, ok, eq, section, finish, TREASURY, pay, advance, runScheduled, HOUR } from './harness.mjs';

// Holding anything now needs a signed-in wallet (security fix 2026-10-29).
// Tests that are not about who is signed in hold as one stand-in buyer; a test
// that is about it passes its own token, or token: null to hold signed out.
export const BUYER = wallet(77);
const NEEDS_SESSION = /^\/api\/(booking\/hold|banner\/hold|banner\/creative|bundle\/hold|bundle\/redeem|booking\/brief|cart\/checkout)$/;
async function call(env, method, path, opts = {}) {
  if (NEEDS_SESSION.test(path) && opts.token === undefined) {
    opts = Object.assign({}, opts, { token: signIn(env, BUYER) });
  }
  return rawCall(env, method, path, opts);
}

const ROOT = 'solquicks.com';
const CREATOR = wallet(500);

const freshEnv = (o) => {
  const env = blankEnv(Object.assign({ ALLOWED_ORIGINS: 'https://' + ROOT, LAUNCH_ROOT: ROOT }, o || {}));
  env._db.prepare('INSERT INTO launch_invites (code, note, created_at) VALUES (?, ?, ?)')
    .run('FOX-ALPHA', 'demo', 1);
  return env;
};

// RDAP, as the registries answer it: 200 for a name somebody owns, 404 for one
// nobody does.
const REGISTERED = ['google.io', 'taken.com'];
// IANA's bootstrap decides which registry answers for a TLD; the registry then
// answers 200 for a name somebody owns and 404 for one nobody does.
const BOOTSTRAP = { services: [[['com', 'net'], ['https://rdap.verisign.com/com/v1/']]] };
const registries = (u) => {
  if (u.indexOf('data.iana.org') >= 0) {
    return new Response(JSON.stringify(BOOTSTRAP), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
  return new Response('', { status: REGISTERED.indexOf(decodeURIComponent(u.split('/').pop())) >= 0 ? 200 : 404 });
};
chain.rdap = registries;

const addService = (env, w, body) =>
  call(env, 'POST', '/api/site/services', { token: signIn(env, w), body });

const setHours = (env, w, body) =>
  call(env, 'POST', '/api/site/hours', { token: signIn(env, w), body });

const addProduct = (env, w, body) =>
  call(env, 'POST', '/api/site/products', { token: signIn(env, w), body });

// A wallet that can really sign, for the places where a signature is the whole
// point. wallet(n) is a made-up address with no key behind it, so a test using
// one would be asserting against a refusal it was always going to get.
function signer() {
  const { publicKey, privateKey } = createKeyPair('ed25519');
  const der = publicKey.export({ type: 'spki', format: 'der' });
  const raw = Uint8Array.from(der.subarray(der.length - 32));
  return {
    address: _internals.bytesToB58(raw),
    sign: (msg) => nodeSign(null, Buffer.from(msg, 'utf8'), privateKey).toString('base64')
  };
}

// An address with no private key behind it: exactly what a mistyped or
// program-derived address looks like, and where somebody's income would vanish.
function offCurveAddress() {
  for (let i = 0; i < 500; i++) {
    const b = crypto.getRandomValues(new Uint8Array(32));
    if (!_internals.isOnCurve(b)) return _internals.bytesToB58(b);
  }
  throw new Error('no off-curve address found');
}

const slug = (env, s) => call(env, 'GET', '/api/launch/slug?s=' + encodeURIComponent(s));
const domain = (env, n) => call(env, 'GET', '/api/launch/domain?name=' + encodeURIComponent(n));

const good = {
  code: 'FOX-ALPHA', slug: 'ripple', wallet: CREATOR, name: 'Ripple',
  handle: '@ripple', tagline: 'Making waves', avatar: 'https://img.test/r.png',
  socials: [{ id: 'x', value: '@ripple' }, { id: 'email', value: 'hi@ripple.io' }],
  topTabs: ['swap', 'store', 'book'], moreTabs: ['cleanup', 'wishlist'], domain: 'ripple.io'
};
// Launching needs the paid wallet signed in (security fix 2026-10-29, M4):
// each create signs in as the wallet it names, unless a test says otherwise.
const create = (env, body, opts = {}) => {
  const b = Object.assign({}, good, body);
  const token = opts.token !== undefined ? opts.token : signIn(env, b.wallet);
  return call(env, 'POST', '/api/launch/create', { body: b, token });
};

// ═════════════════════════════════════════════════════════════════════════════

section('the origin check, which every creator site depends on');
{
  const env = freshEnv();
  const from = async (origin) => {
    const res = await call(env, 'GET', '/api/launch/features', { origin });
    return res.cors;
  };

  eq('the main site is allowed', await from('https://solquicks.com'), 'https://solquicks.com');
  // Exact allowlist only (security fix 2026-10-29). Creator sites live at
  // /c/<slug> on the main origin, so no subdomain needs reading rights.
  eq('a subdomain is not allowed just for being under the root', await from('https://ripple.solquicks.com'), undefined);
  eq('nor one with dashes and digits', await from('https://fox-2.solquicks.com'), undefined);
  eq('www is allowed only because it is listed', await from('https://www.solquicks.com'), undefined);
  {
    const listed = freshEnv({ ALLOWED_ORIGINS: 'https://solquicks.com,https://ripple.solquicks.com' });
    const r = await call(listed, 'GET', '/api/launch/features', { origin: 'https://ripple.solquicks.com' });
    eq('a subdomain listed explicitly is allowed', r.cors, 'https://ripple.solquicks.com');
  }

  // The ways this is normally got wrong. Each of these passes a careless
  // endsWith or a substring test.
  eq('a lookalike domain is refused', await from('https://evil-solquicks.com'), undefined);
  eq('and one that only starts with ours', await from('https://solquicks.com.attacker.dev'), undefined);
  eq('a sub-subdomain is not one of ours', await from('https://a.b.solquicks.com'), undefined);
  eq('plain http is refused even on the right host', await from('http://ripple.solquicks.com'), undefined);
  eq('so is an odd port', await from('https://ripple.solquicks.com:8443'), undefined);
  eq('and an empty label', await from('https://.solquicks.com'), undefined);
  eq('a stranger gets nothing', await from('https://example.com'), undefined);

  // A cache in front of this must not hand one origin's answer to another.
  const res = await call(env, 'GET', '/api/launch/features', { origin: 'https://ripple.solquicks.com' });
  eq('the answer says it varies by who asked', res.headers.get('Vary'), 'Origin');
}

section('the invite');
{
  const env = freshEnv();
  const tryCode = (c) => call(env, 'POST', '/api/launch/invite', { body: { code: c } });

  eq('a real code opens the door', (await tryCode('FOX-ALPHA')).status, 200);
  eq('however it is typed', (await tryCode('fox-alpha')).status, 200);
  eq('a made-up one does not', (await tryCode('FOX-NOPE')).status, 404);
  eq('and nor does nothing', (await tryCode('')).status, 400);

  // A code that exists but is spent must answer exactly like one that never
  // existed, or this becomes a way to find real codes.
  await create(env, {});
  const spent = await tryCode('FOX-ALPHA');
  const never = await tryCode('FOX-NOPE');
  eq('a spent code is refused', spent.status, 404);
  eq('and says the same thing as an imaginary one', spent.body.error, never.body.error);
}

section('choosing a name');
{
  const env = freshEnv();
  eq('a good name is free', (await slug(env, 'ripple')).body.free, true);
  // The path form, not a subdomain: nothing resolves at <slug>.solquicks.com.
  eq('and comes with the address it would have', (await slug(env, 'ripple')).body.host, ROOT + '/c/ripple');

  for (const [bad, why] of [
    ['ab', 'too short'], ['-fox', 'start or end'], ['fox-', 'start or end'],
    ['fo--x', 'double'], ['Fox Fox', 'letters, numbers'], ['a'.repeat(33), 'too long']
  ]) {
    const r = await slug(env, bad);
    ok('"' + bad + '" is refused', r.body.free === false, JSON.stringify(r.body));
    ok('  and says why (' + why + ')', new RegExp(why, 'i').test(r.body.reason || ''), r.body.reason);
  }

  // Names that would be used to impersonate the thing hosting them.
  for (const taken of ['www', 'api', 'admin', 'solquicks', 'swap', 'login', 'support']) {
    eq('"' + taken + '" is not available to anyone', (await slug(env, taken)).body.free, false);
  }

  await create(env, {});
  eq('a name in use is gone', (await slug(env, 'ripple')).body.free, false);
  ok('and says so plainly', /already has/.test((await slug(env, 'ripple')).body.reason));
}

section('the domain, asked of the registry rather than guessed');
{
  const env = freshEnv();
  eq('one nobody owns is free', (await domain(env, 'ripple.io')).body.status, 'free');
  eq('one somebody owns is taken', (await domain(env, 'google.io')).body.status, 'taken');
  eq('and .com is answered too', (await domain(env, 'taken.com')).body.status, 'taken');
  eq('nonsense is not a domain', (await domain(env, 'not a domain')).body.status, 'invalid');

  // A registry that will not answer is unknown. Showing that as "free" would
  // have somebody reserve a name that is already somebody else's.
  chain.rdap = (u) => u.indexOf('data.iana.org') >= 0
    ? new Response(JSON.stringify(BOOTSTRAP), { status: 200, headers: { 'Content-Type': 'application/json' } })
    : new Response('', { status: 500 });
  const out = await domain(env, 'ripple.io');
  eq('a registry that will not answer says so', out.body.status, 'unknown');
  ok('rather than claiming it is available', out.body.status !== 'free', out.body.status);

  // Some registries answer from a laptop and not from a Worker — .xyz's does
  // exactly that, which left every .xyz unknown however long anybody waited.
  // rdap.org forwards to whichever registry owns the name, from a host this
  // can reach.
  const asked = [];
  chain.rdap = (u) => {
    asked.push(u);
    if (u.indexOf('data.iana.org') >= 0) {
      return new Response(JSON.stringify(BOOTSTRAP), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (u.indexOf('rdap.org') >= 0) {
      return new Response('', { status: REGISTERED.indexOf(decodeURIComponent(u.split('/').pop())) >= 0 ? 200 : 404 });
    }
    return new Response('', { status: 500 });   // the registry itself, unreachable
  };
  const viaProxy = await domain(env, 'nobodyhasthisone.com');
  eq('a registry we cannot reach falls back and still answers', viaProxy.body.status, 'free');
  ok('having asked the forwarder', asked.some((u) => u.indexOf('rdap.org') >= 0), asked.join(' '));

  // And the fallback must be the fallback. A registry that answers is not
  // replaced by a slower route through somebody else.
  asked.length = 0;
  chain.rdap = registries;
  await domain(env, 'nobodyhasthisone.com');
  ok('while a registry that does answer is not routed around',
    !asked.some((u) => u.indexOf('rdap.org') >= 0), asked.join(' '));

  chain.rdap = registries;

  await create(env, {});
  // An unproved claim used to reserve the name here. It no longer does: the
  // unique index covers proved domains only, so somebody typing a name into
  // the form cannot stop its real owner connecting it (migration 027).
  eq('a claim nobody has proved reserves nothing', (await domain(env, 'ripple.io')).body.status, 'free');
  env._db.prepare('UPDATE sites SET domain_verified_at = ? WHERE slug = ?').run(Date.now(), 'ripple');
  eq('a domain a site has proved is taken', (await domain(env, 'ripple.io')).body.status, 'taken');
  env._db.prepare('UPDATE sites SET domain_verified_at = NULL WHERE slug = ?').run('ripple');

  // .com is most of what anyone would type, and it used to come back unknown:
  // the old lookup went through a service that only ever answered with a
  // redirect to the real registry, which read as the registry not answering.
  const env5 = freshEnv();
  eq('a .com nobody owns is free', (await domain(env5, 'zzq-fox-9183.com')).body.status, 'free');
  eq('and one somebody owns is taken', (await domain(env5, 'taken.com')).body.status, 'taken');

  // A TLD with no RDAP service at all cannot be checked, which is not the
  // same as being free.
  eq('a TLD nobody publishes a registry for is unknown',
    (await domain(env5, 'ripple.nowhere')).body.status, 'unknown');
}

section('launching');
{
  const env = freshEnv();
  const made = await create(env, {});
  eq('the site is made', made.status, 200);
  eq('at its own address', made.body.host, ROOT + '/c/ripple');
  eq('with a path that works too', made.body.path, '/c/ripple');

  // Cash-only until domain tokens exist (decided 2026-12-11).
  eq('the creator gets everything but the fee, in cash', made.body.split.usdc, 99);
  eq('nothing goes to a token that does not exist yet', made.body.split.token, 0);
  eq('and the platform takes one', made.body.split.platform, 1);
  eq('which is all of it', made.body.split.usdc + made.body.split.token + made.body.split.platform, 100);

  const env2 = freshEnv();
  const asked = await create(env2, { tokenPct: 30 });
  eq('asking for a token share before tokens exist gets none', asked.body.split.token, 0);
  eq('so the cash stays whole', asked.body.split.usdc, 99);
  const env3 = freshEnv();
  const old = await create(env3, { usdcPct: 20 });
  eq('the old cash-share field no longer moves anything', old.body.split.usdc, 99);

  const features = await call(freshEnv(), 'GET', '/api/launch/features');
  eq('the page is told tokens are not live yet', features.body.tokensLive, false);
  eq('and how much can go into one later', features.body.tokenMaxPct, 49);
}

section('what a launch refuses');
{
  const env = freshEnv();
  eq('no signed-in wallet, no site', (await create(env, {}, { token: null })).status, 401);
  eq('a site cannot be pointed at a wallet you did not sign in with',
    (await create(env, { wallet: wallet(999) }, { token: signIn(env, CREATOR) })).status, 403);
  eq('a domain that is not a domain is refused', (await create(env, { domain: '<img src=x>.io' })).status, 400);
  eq('nor a URL dressed as one', (await create(env, { domain: 'https://ripple.io/' })).status, 400);
  {
    // The wallet can be left out of the form altogether: the session decides.
    const env9 = freshEnv();
    const b = Object.assign({}, good); delete b.wallet;
    const r = await call(env9, 'POST', '/api/launch/create', { body: b, token: signIn(env9, CREATOR) });
    eq('with no wallet in the form the signed-in one is paid', r.status, 200);
    eq('and recorded as the owner', env9._db.prepare('SELECT wallet FROM sites WHERE slug = ?').get('ripple').wallet, CREATOR);
  }
  eq('no name, no site', (await create(env, { name: '' })).status, 400);
  eq('a bad slug is refused here too, not only in the check',
    (await create(env, { slug: 'admin' })).status, 400);
  eq('two for the top bar is not three', (await create(env, { topTabs: ['swap', 'store'] })).status, 400);
  eq('nor is four', (await create(env, { topTabs: ['swap', 'store', 'book', 'cleanup'] })).status, 400);
  eq('a page that does not exist cannot be put on a site',
    (await create(env, { topTabs: ['swap', 'store', 'mainframe'] })).status, 400);
  eq('and the same page cannot be in both places',
    (await create(env, { topTabs: ['swap', 'store', 'book'], moreTabs: ['swap'] })).status, 400);

  // None of those may have spent the code.
  eq('a refused launch leaves the invite unspent', (await call(env, 'POST', '/api/launch/invite', { body: { code: 'FOX-ALPHA' } })).status, 200);
  eq('so the creator can fix it and go again', (await create(env, {})).status, 200);
}

section('two people, one code');
{
  const env = freshEnv();
  const both = await Promise.all([
    create(env, { slug: 'first', wallet: wallet(501) }),
    create(env, { slug: 'second', wallet: wallet(502) })
  ]);
  eq('only one of them gets through', both.filter((r) => r.status === 200).length, 1);
  eq('and only one site exists', env._db.prepare('SELECT COUNT(*) AS n FROM sites').get().n, 1);
}

section('the site a creator ends up with');
{
  const env = freshEnv();
  await create(env, {});
  const s = (await call(env, 'GET', '/api/site?slug=ripple')).body.site;

  eq('it knows its name', s.name, 'Ripple');
  eq('and the handle', s.handle, '@ripple');
  eq('and the tagline', s.tagline, 'Making waves');
  eq('the pages they chose are in the bar', s.topTabs.join(','), 'swap,store,book');
  eq('and the rest in the dropdown', s.moreTabs.join(','), 'cleanup,wishlist');

  // The address the creator's own customers will be asked to pay.
  eq('money goes to the creator, not to us', s.treasury, CREATOR);
  ok('and the wallet is not hidden from the page that has to ask for it', !!s.treasury);

  eq('a site nobody has made is nothing', (await call(env, 'GET', '/api/site?slug=ghost')).body.site, null);
}

section('a creator site takes its own money');
{
  // The point of the whole thing: a booking made on somebody's site is asked
  // for at their wallet and checked against their wallet. Getting this wrong
  // sends a customer's money to me and leaves the creator unpaid.
  const env = freshEnv();
  await create(env, {});

  const mine = await call(env, 'GET', '/api/booking/types');
  const theirs = await call(env, 'GET', '/api/booking/types?site=ripple');
  eq('my rate card quotes my wallet', mine.body.payTo, TREASURY);
  eq('their rate card quotes theirs', theirs.body.payTo, CREATOR);
  ok('which is not mine', theirs.body.payTo !== mine.body.payTo);

  const guest = { name: 'A Customer', contact: '@customer' };

  // Before they have set anything up, there is nothing to buy -- and in
  // particular my 'custom' is not quietly on sale on their page.
  const tooSoon = await call(env, 'POST', '/api/booking/hold',
    { body: Object.assign({ type: 'custom', site: 'ripple' }, guest) });
  eq('nothing can be booked on their site before they list something', tooSoon.status, 400);

  await addService(env, CREATOR, { site: 'ripple', ref: 'custom', name: 'A thing they do', mode: 'async', price: 250 });

  const held = await call(env, 'POST', '/api/booking/hold',
    { body: Object.assign({ type: 'custom', site: 'ripple' }, guest) });
  eq('once they list it, a booking on their site is held', held.status, 200);
  eq('and asks for the money at their wallet', held.body.payTo, CREATOR);
  eq('the booking remembers whose site it is',
    env._db.prepare('SELECT site_slug FROM bookings WHERE ref = ?').get(held.body.ref).site_slug, 'ripple');

  const ad = await call(env, 'POST', '/api/banner/hold',
    { body: Object.assign({ weeks: 4, site: 'ripple' }, guest) });
  eq('so does an ad on their site', ad.body.payTo, CREATOR);

  // A site nobody has launched cannot take money at all, rather than
  // defaulting to mine.
  const ghost = await call(env, 'POST', '/api/booking/hold',
    { body: Object.assign({ type: 'custom', site: 'nobody' }, guest) });
  eq('a site that does not exist cannot take payments', ghost.status, 503);
  eq('and certainly does not send them to me', ghost.body.payTo, undefined);
}

section('money is checked against the wallet it was asked for');
{
  // The half that matters more: a payment to me must not settle a booking made
  // on somebody else's site, and the other way round.
  const env = freshEnv();
  await create(env, {});
  // Priced the same as mine on purpose: the test is about which wallet the
  // money went to, so the amount must not be what distinguishes them.
  await addService(env, CREATOR, { site: 'ripple', ref: 'custom', name: 'A thing they do', mode: 'async', price: 250 });
  const guest = { name: 'A Customer', contact: '@customer' };

  const theirs = await call(env, 'POST', '/api/booking/hold',
    { body: Object.assign({ type: 'custom', site: 'ripple' }, guest) });

  // Paid to me, for a booking on their site.
  pay({ from: wallet(600), usdc: 250e6, reference: theirs.body.reference });
  const wrong = await call(env, 'GET', '/api/booking/watch?ref=' + theirs.body.ref);
  ok('a payment to my wallet does not settle their booking',
    wrong.body.status !== 'paid', JSON.stringify(wrong.body));

  // Paid to them, as it should have been.
  pay({ from: wallet(600), usdc: 250e6, reference: theirs.body.reference, to: CREATOR });
  const right = await call(env, 'GET', '/api/booking/watch?ref=' + theirs.body.ref);
  eq('a payment to theirs does', right.body.status, 'paid');

  // And the reverse: a booking on my site is not settled by paying them.
  const mine = await call(env, 'POST', '/api/booking/hold',
    { body: Object.assign({ type: 'custom' }, guest) });
  pay({ from: wallet(601), usdc: 250e6, reference: mine.body.reference, to: CREATOR });
  const back = await call(env, 'GET', '/api/booking/watch?ref=' + mine.body.ref);
  ok('and paying a creator does not settle a booking on mine',
    back.body.status !== 'paid', JSON.stringify(back.body));
}

section('a basket cannot mix two sites');
{
  // One payment settling lines owed to two different wallets cannot be right
  // at any price, so it is refused rather than half-paid.
  const env = freshEnv();
  await create(env, {});
  await addService(env, CREATOR, { site: 'ripple', ref: 'custom', name: 'A thing they do', mode: 'async', price: 250 });
  const guest = { name: 'A Customer', contact: '@customer' };

  const a = await call(env, 'POST', '/api/booking/hold', { body: Object.assign({ type: 'custom', site: 'ripple' }, guest) });
  const b = await call(env, 'POST', '/api/booking/hold', { body: Object.assign({ type: 'custom' }, guest) });
  const mixed = await call(env, 'POST', '/api/cart/checkout', {
    body: { items: [{ kind: 'booking', ref: a.body.ref }, { kind: 'booking', ref: b.body.ref }], ...guest }
  });
  eq('a basket from two sites is refused', mixed.status, 409);
  ok('and says why', /different sites/.test(mixed.body.error), mixed.body.error);

  const c = await call(env, 'POST', '/api/booking/hold', { body: Object.assign({ type: 'custom', site: 'ripple' }, guest) });
  const same = await call(env, 'POST', '/api/cart/checkout', {
    body: { items: [{ kind: 'booking', ref: a.body.ref }, { kind: 'booking', ref: c.body.ref }], ...guest }
  });
  eq('two from the same site is fine', same.status, 200);
  eq('and the whole basket is owed to that site', same.body.payTo, CREATOR);
}

section('the links on a creator\'s contact page');
{
  const env = freshEnv();
  await create(env, {});
  const socials = (await call(env, 'GET', '/api/site?slug=ripple')).body.site.socials;

  eq('the ones they gave are there', socials.length, 2);
  eq('a handle becomes a link to the platform',
    socials.find((s) => s.id === 'x').href, 'https://x.com/ripple');
  eq('shown as they typed it', socials.find((s) => s.id === 'x').label, '@ripple');
  eq('and an email becomes a mailto', socials.find((s) => s.id === 'email').href, 'mailto:hi@ripple.io');

  // What a creator types goes into a URL, so anything that is not a handle is
  // dropped rather than pasted into one.
  const env2 = freshEnv();
  await create(env2, { slug: 'probe', socials: [
    { id: 'x', value: '../../evil' },
    { id: 'youtube', value: 'a b c' },                   // a space is not a handle
    { id: 'website', value: 'javascript:alert(1)' },     // not https
    { id: 'website', value: 'http://insecure.test' },    // not https either
    { id: 'email', value: 'not-an-email' },
    { id: 'mainframe', value: 'whatever' },              // not a platform at all
    { id: 'telegram', value: '' }                        // nothing typed
  ] });
  const probed = (await call(env2, 'GET', '/api/site?slug=probe')).body.site.socials;
  eq('every bad one is dropped', probed.length, 0, JSON.stringify(probed));

  // One entry per platform: a second is ignored rather than shown twice.
  const env4 = freshEnv();
  await create(env4, { slug: 'twice', socials: [{ id: 'x', value: 'first' }, { id: 'x', value: 'second' }] });
  const twice = (await call(env4, 'GET', '/api/site?slug=twice')).body.site.socials;
  eq('a platform given twice appears once', twice.length, 1);
  eq('and it is the first one', twice[0].href, 'https://x.com/first');

  const env3 = freshEnv();
  await create(env3, { slug: 'fine', socials: [
    { id: 'x', value: 'ripple' }, { id: 'discord', value: 'aBc123' },
    { id: 'website', value: 'https://ripple.io' }
  ] });
  const fine = (await call(env3, 'GET', '/api/site?slug=fine')).body.site.socials;
  eq('good ones survive', fine.length, 3);
  eq('a bare handle works as well as an @ one', fine[0].href, 'https://x.com/ripple');
  eq('an https site is taken as typed', fine[2].href, 'https://ripple.io');
  ok('and every link is http(s) or mailto, never anything else',
    fine.every((f) => /^(https:\/\/|mailto:)/.test(f.href)), JSON.stringify(fine));

  const shopOf = async (value) => {
    const e = freshEnv();
    await create(e, { slug: 'fine', socials: [{ id: 'storefun', value }] });
    const s = (await call(e, 'GET', '/api/site?slug=fine')).body.site.socials[0];
    return s ? s.href : null;
  };
  eq('a shop can be its name', await shopOf('ripple'), 'https://store.fun/ripple');
  eq('or its pasted address', await shopOf('https://store.fun/ripple/'), 'https://store.fun/ripple');
  eq('somebody else\'s address is not a shop', await shopOf('https://store.fun.evil.test/ripple'), null);
  eq('nor is a page that sends people on', await shopOf('https://store.fun/x?to=//evil.test'), null);
}

section('the picture');
{
  const png = 'data:image/png;base64,' + 'A'.repeat(200);
  let n = 0;
  const status = async (avatar) =>
    (await create(freshEnv(), { slug: 'pic' + (++n), avatar: avatar })).status;

  eq('an https link is fine', await status('https://img.test/a.png'), 200);
  eq('a picture the browser made is fine', await status(png), 200);
  eq('and none at all is fine', await status(''), 200);

  eq('http is refused', await status('http://img.test/a.png'), 400);
  eq('so is javascript:', await status('javascript:alert(1)'), 400);
  // An SVG is a document that can carry script, not just an image.
  eq('and an SVG, which is a document rather than a picture',
    await status('data:image/svg+xml;base64,PHN2Zy8+'), 400);
  eq('anything dressed as a picture is refused',
    await status('data:text/html;base64,PHNjcmlwdD4='), 400);
  eq('and one too big to be a resized square',
    await status('data:image/png;base64,' + 'A'.repeat(500000)), 400);
}

section('their colours and typeface');
{
  const fine = { bg: '#F2EEFF', card: '#FFFFFF', ink: '#1E1238', accent: '#7C3AED', font: 'space', pixel: true };
  let n = 0;
  const launch = async (brand, env = freshEnv()) => {
    const slug = 'brand' + (++n);
    const made = await create(env, { slug, brand });
    const read = made.status === 200 ? (await call(env, 'GET', '/api/site?slug=' + slug)).body.site.brand : undefined;
    return { made, read, env, slug };
  };

  const kept = await launch(fine);
  eq('a brand is accepted', kept.made.status, 200);
  eq('and comes back with the site', JSON.stringify(kept.read),
    JSON.stringify({ bg: '#f2eeff', card: '#ffffff', ink: '#1e1238', accent: '#7c3aed', font: 'space', pixel: true }));
  eq('a site without one says so', (await launch(undefined)).read, null);
  eq('a dark one is fine too', (await launch({ bg: '#0B0B14', card: '#16162A', ink: '#F4F2FF', accent: '#22D3EE' })).made.status, 200);
  eq('no typeface means the house one', (await launch({ ...fine, font: undefined })).read.font, 'baloo');

  const refused = async (name, brand) => eq(name, (await launch(brand)).made.status, 400);
  await refused('text too faint for the page', { ...fine, ink: '#9C90B8' });
  await refused('text too faint for a card', { ...fine, card: '#5A4A80' });
  await refused('a colour that is a style', { ...fine, bg: 'red;} body{display:none' });
  await refused('a colour with a url in it', { ...fine, bg: 'url(https://evil.test/x)' });
  await refused('a colour hidden in a list', { ...fine, bg: ['#F2EEFF'] });
  await refused('a missing colour', { ...fine, accent: undefined });
  await refused('a typeface that is not on the list', { ...fine, font: 'Comic Sans' });
  await refused('a setting nobody asked for', { ...fine, css: 'body{}' });
  await refused('a pixel flag that is not a yes or a no', { ...fine, pixel: 'yes' });
  await refused('a list instead of a brand', [fine]);

  // A refused brand must not cost them their one invite.
  const env = freshEnv();
  await launch({ ...fine, bg: 'nope' }, env);
  eq('a refused brand does not spend the invite', (await launch(fine, env)).made.status, 200);

  // Checked on the way out as well: a row edited by hand reaches nobody.
  const set = (text) => kept.env._db.prepare('UPDATE sites SET brand = ? WHERE slug = ?').run(text, kept.slug);
  const out = async () => { const r = await call(kept.env, 'GET', '/api/site?slug=' + kept.slug); return [r.status, r.body.site && r.body.site.brand]; };
  for (const [name, text] of [['a bad colour', JSON.stringify({ ...fine, bg: 'red;}' })], ['an unknown typeface', JSON.stringify({ ...fine, font: 'gone' })],
    ['an extra field', JSON.stringify({ ...fine, logo: 'https://evil.test' })], ['text that is not JSON', '{oops']]) {
    set(text);
    eq(name + ' in the row gives the house look', JSON.stringify(await out()), '[200,null]');
  }

  const fonts = (await call(freshEnv(), 'GET', '/api/launch/features')).body.fonts;
  ok('the setup page is told the typefaces', fonts.length === 7 && fonts.every((f) => /^[A-Za-z0-9 ]+$/.test(f.name)), JSON.stringify(fonts));
}

section('a creator reads back their own sites, and nobody else\'s');
{
  const env = freshEnv();
  env._db.prepare('INSERT INTO launch_invites (code, note, created_at) VALUES (?, ?, ?)')
    .run('FOX-TWO', 'demo', 1);
  await create(env, {});                                            // ripple, CREATOR
  // Its own domain: two sites may not share one (idx_sites_domain).
  await create(env, { code: 'FOX-TWO', slug: 'eddy', name: 'Eddy', domain: 'eddy.io' });

  const mine = async (w) => call(env, 'GET', '/api/site/mine', { token: signIn(env, w) });

  const r = await mine(CREATOR);
  eq('both of their sites come back', r.status, 200);
  eq('and only theirs', r.body.sites.map((x) => x.slug).sort().join(','), 'eddy,ripple');

  const other = await mine(wallet(501));
  eq('a creator with no site gets a list, not an error', other.status, 200);
  eq('and it is empty', JSON.stringify(other.body.sites), '[]');

  const out = await call(env, 'GET', '/api/site/mine', { token: null });
  eq('signed out, nothing comes back', out.status, 401);
  ok('and it says to sign in rather than why', out.body.signIn === true && !out.body.sites, JSON.stringify(out.body));

  const one = r.body.sites.find((x) => x.slug === 'ripple');
  ok('a site carries what the dashboard needs to show it',
    one.name === 'Ripple' && one.handle === '@ripple' && one.tagline === 'Making waves' &&
    one.avatar === 'https://img.test/r.png' && one.topTabs.length === 3,
    JSON.stringify(one));
  ok('including the three things it may not change, so it can say them',
    one.domain === 'ripple.io' && one.status === 'live' && one.split.platform >= 0,
    JSON.stringify({ domain: one.domain, status: one.status, split: one.split }));
  ok('and never the wallet or the invite code that made it',
    one.wallet === undefined && one.inviteCode === undefined && one.invite_code === undefined,
    JSON.stringify(Object.keys(one)));
}

section('only the creator can change their site');
{
  const env = freshEnv();
  await create(env, {});
  const edit = (w, body) => call(env, 'POST', '/api/site/edit', { token: w === null ? null : signIn(env, w), body });
  const name = async () => (await call(env, 'GET', '/api/site?slug=ripple')).body.site.name;

  eq('a stranger signed in with their own wallet cannot', (await edit(wallet(501), { slug: 'ripple', name: 'Stolen' })).status, 404);
  eq('and the site is untouched', await name(), 'Ripple');
  eq('nor can somebody signed out', (await edit(null, { slug: 'ripple', name: 'Stolen' })).status, 401);
  eq('still untouched', await name(), 'Ripple');

  // The same answer either way, so this cannot be used to find out which
  // names are taken.
  const missing = await edit(wallet(501), { slug: 'nosuchsite', name: 'x' });
  const theirs = await edit(wallet(501), { slug: 'ripple', name: 'x' });
  eq('a site that is not yours and a site that does not exist read the same',
    JSON.stringify([missing.status, missing.body.error]), JSON.stringify([theirs.status, theirs.body.error]));

  eq('the owner can', (await edit(CREATOR, { slug: 'ripple', name: 'Ripple Two' })).status, 200);
  eq('and the change is really there', await name(), 'Ripple Two');
}

section('an edit changes what it names and leaves the rest alone');
{
  const env = freshEnv();
  await create(env, {});
  const edit = (body) => call(env, 'POST', '/api/site/edit', { token: signIn(env, CREATOR), body });
  const site = async () => (await call(env, 'GET', '/api/site?slug=ripple')).body.site;

  await edit({ slug: 'ripple', tagline: 'Still making waves' });
  const after = await site();
  eq('the field it named changed', after.tagline, 'Still making waves');
  ok('and the ones it did not are as they were',
    after.name === 'Ripple' && after.handle === '@ripple' && after.avatar === 'https://img.test/r.png',
    JSON.stringify(after));

  await edit({ slug: 'ripple', handle: '' });
  eq('an empty value clears a field rather than storing empty text', (await site()).handle, null);

  eq('an edit that names nothing is refused', (await edit({ slug: 'ripple' })).status, 400);
  eq('and so is one that names no site', (await edit({ name: 'x' })).status, 400);
}

section('an edit cannot put the site somewhere it could not have launched');
{
  const env = freshEnv();
  await create(env, {});
  const edit = (body) => call(env, 'POST', '/api/site/edit', { token: signIn(env, CREATOR), body: Object.assign({ slug: 'ripple' }, body) });
  const tabs = async () => {
    const s = (await call(env, 'GET', '/api/site?slug=ripple')).body.site;
    return s.topTabs.join(',') + ' / ' + s.moreTabs.join(',');
  };
  const before = await tabs();

  eq('an empty name is refused', (await edit({ name: '   ' })).status, 400);
  eq('a picture that is not one is refused', (await edit({ avatar: 'javascript:alert(1)' })).status, 400);
  eq('an unreadable brand is refused', (await edit({ brand: { bg: '#ffffff', card: '#ffffff', ink: '#fefefe', accent: '#000000' } })).status, 400);
  eq('a brand with a field we do not know is refused', (await edit({ brand: { bg: '#ffffff', card: '#ffffff', ink: '#000000', accent: '#000000', logo: 'https://evil.test' } })).status, 400);
  eq('two pages on the top bar is refused', (await edit({ topTabs: ['swap', 'store'] })).status, 400);
  eq('a page that is not on offer is refused', (await edit({ topTabs: ['swap', 'store', 'evil'] })).status, 400);
  eq('the same page three times is refused', (await edit({ topTabs: ['swap', 'swap', 'swap'] })).status, 400);
  eq('text where a list belongs is refused', (await edit({ topTabs: 'swap' })).status, 400);
  eq('nothing got through', await tabs(), before);

  // The pair is one decision: sending only the second list is still checked
  // against the first, which is the case a per-field check would miss.
  eq('a page already on the top bar cannot also be put in the menu',
    (await edit({ moreTabs: ['swap'] })).status, 400);
  // And the other way round, which is the direction a per-field check misses:
  // only the top bar is sent, and it collides with the menu already stored.
  eq('nor can a page already in the menu be moved onto the top bar alone',
    (await edit({ topTabs: ['swap', 'store', 'cleanup'] })).status, 400);
  eq('still nothing got through', await tabs(), before);

  eq('but a real pair is taken', (await edit({ topTabs: ['swap', 'defi', 'wishlist'], moreTabs: ['store', 'book'] })).status, 200);
  eq('and the site really moved', await tabs(), 'swap,defi,wishlist / store,book');
}

section('what an edit may never touch');
{
  const env = freshEnv();
  await create(env, {});
  const edit = (body) => call(env, 'POST', '/api/site/edit', { token: signIn(env, CREATOR), body: Object.assign({ slug: 'ripple' }, body) });
  const row = () => env._db.prepare('SELECT slug, wallet, domain, platform_pct, status, invite_code FROM sites WHERE slug = ?').get('ripple');
  const before = JSON.stringify(row());

  // Each of these is sent as if it were an ordinary field. None is: the
  // address people saved, the wallet that gets paid, the share we take, and
  // whether the site is switched on are not things a creator types over.
  await edit({ name: 'Ripple', wallet: wallet(999) });
  await edit({ name: 'Ripple', slug: 'ripple', domain: 'stolen.com' });
  await edit({ name: 'Ripple', platform_pct: 0, platformPct: 0 });
  await edit({ name: 'Ripple', status: 'paused', invite_code: 'FOX-FREE' });
  eq('none of them moved', JSON.stringify(row()), before);
}

section('a creator sells their own services, never mine');
{
  const env = freshEnv();
  await create(env, {});

  const theirs = async () => call(env, 'GET', '/api/booking/types?site=ripple');
  const mine = async () => call(env, 'GET', '/api/booking/types');

  const empty = await theirs();
  eq('a new site has an empty rate card', JSON.stringify(empty.body.types), '[]');
  eq('and says so, so the page can too', empty.body.empty, true);
  ok('my own card is not empty, which is what makes the above meaningful',
    (await mine()).body.types.length > 0);

  // The failure this guards against: my services appearing on their page at
  // my prices, paid into their wallet.
  const names = (await mine()).body.types.map((t) => t.id);
  ok('and not one of mine is on their page', names.every((n) => JSON.stringify(empty.body.types).indexOf('"' + n + '"') < 0));

  await addService(env, CREATOR, { site: 'ripple', ref: 'space', name: 'Their Space', mode: 'slot', minutes: 45, price: 80 });
  const one = await theirs();
  eq('what they listed is what their page offers', one.body.types.length, 1);
  eq('under their name', one.body.types[0].name, 'Their Space');
  eq('at their price', one.body.types[0].price, 80);
  eq('for their length', one.body.types[0].minutes, 45);

  // My own card has a 'space' too, at a different price. Same id, different
  // site, and the two must never be confused.
  const myspace = (await mine()).body.types.find((t) => t.id === 'space');
  ok('my own service of the same name is untouched', myspace && myspace.price !== 80, JSON.stringify(myspace));
  eq('and my card still has all of mine', (await mine()).body.types.length > 1, true);
}

section('a creator price is the price that gets charged');
{
  const env = freshEnv();
  await create(env, {});
  await addService(env, CREATOR, { site: 'ripple', ref: 'space', name: 'Their Space', mode: 'async', price: 80 });
  const guest = { name: 'A Customer', contact: '@customer' };

  const held = await call(env, 'POST', '/api/booking/hold',
    { body: Object.assign({ type: 'space', site: 'ripple' }, guest) });
  eq('the hold is taken', held.status, 200);
  eq('at the price they set, not the price on mine', held.body.quote.base, 80);
  eq('and the total follows it', held.body.quote.total, 80);

  // The server reads the price from the card, so a page that lies is ignored.
  const lying = await call(env, 'POST', '/api/booking/hold',
    { body: Object.assign({ type: 'space', site: 'ripple', price: 1, total: 1, base: 1 }, guest) });
  eq('a page claiming a lower price changes nothing', lying.body.quote.base, 80);
  eq('nor the total', lying.body.quote.total, 80);
  eq('and the row stores the real one',
    env._db.prepare('SELECT total_usd FROM bookings WHERE ref = ?').get(lying.body.ref).total_usd, 80);
}

section('my perk is mine to give, so it never comes off a creator price');
{
  const env = freshEnv();
  await create(env, {});
  await addService(env, CREATOR, { site: 'ripple', ref: 'space', name: 'Their Space', mode: 'async', price: 100 });

  // A customer who holds Rangers. On my site that is a discount; on theirs it
  // would be me spending their money on my marketing.
  const holder = wallet(610);
  env._db.prepare('INSERT INTO holder_positions (wallet, count, first_seen, updated_at) VALUES (?, ?, ?, ?)')
    .run(holder, 3, 1, Date.now());
  const token = signIn(env, holder);
  const guest = { name: 'A Customer', contact: '@customer' };

  const onMine = await call(env, 'POST', '/api/booking/hold',
    { token, body: Object.assign({ type: 'custom' }, guest) });
  ok('on my site a holder is still a holder', onMine.body.quote.discountPct > 0, JSON.stringify(onMine.body.quote));

  const onTheirs = await call(env, 'POST', '/api/booking/hold',
    { token, body: Object.assign({ type: 'space', site: 'ripple' }, guest) });
  eq('on theirs nothing comes off', onTheirs.body.quote.discountPct, 0);
  eq('so they are paid in full', onTheirs.body.quote.total, 100);

  const card = await call(env, 'GET', '/api/booking/types?site=ripple', { token });
  eq('and their page does not advertise my discount either', card.body.holderDiscountPct, 0);
  eq('nor call the visitor a holder', card.body.holder, false);
}

section('only the creator sets their own prices');
{
  const env = freshEnv();
  await create(env, {});
  const svc = { site: 'ripple', ref: 'space', name: 'Their Space', mode: 'async', price: 80 };

  eq('a stranger cannot add a service to their site', (await addService(env, wallet(501), svc)).status, 404);
  eq('nor can somebody signed out',
    (await call(env, 'POST', '/api/site/services', { token: null, body: svc })).status, 401);
  eq('and nothing was listed', (await call(env, 'GET', '/api/booking/types?site=ripple')).body.types.length, 0);

  eq('the owner can', (await addService(env, CREATOR, svc)).status, 200);

  // The dangerous one: changing somebody else's price.
  eq('a stranger cannot change a price on their card',
    (await addService(env, wallet(501), Object.assign({}, svc, { price: 1 }))).status, 404);
  eq('the price is as the creator left it',
    (await call(env, 'GET', '/api/booking/types?site=ripple')).body.types[0].price, 80);

  const strangerOff = await call(env, 'POST', '/api/site/services/remove',
    { token: signIn(env, wallet(501)), body: { site: 'ripple', ref: 'space' } });
  eq('nor take it off their card', strangerOff.status, 404);
  eq('it is still there', (await call(env, 'GET', '/api/booking/types?site=ripple')).body.types.length, 1);

  const read = await call(env, 'GET', '/api/site/services?site=ripple', { token: signIn(env, wallet(501)) });
  eq('and cannot even read their card as the owner sees it', read.status, 404);
}

section('what a service may be');
{
  const env = freshEnv();
  await create(env, {});
  const bad = (b) => addService(env, CREATOR, Object.assign({ site: 'ripple', ref: 'x', name: 'A thing', mode: 'async', price: 50 }, b));

  eq('a service needs a name', (await bad({ name: '  ' })).status, 400);
  eq('and a short name for the link', (await bad({ ref: '' })).status, 400);
  eq('which cannot be dressed-up text', (await bad({ ref: '../admin' })).status, 400);
  eq('nor upper case with spaces', (await bad({ ref: 'My Space' })).status, 400);
  eq('a price is needed', (await bad({ price: 0 })).status, 400);
  eq('and cannot be negative', (await bad({ price: -10 })).status, 400);
  eq('nor absurd', (await bad({ price: 1e9 })).status, 400);
  eq('a made-up mode is refused', (await bad({ mode: 'free-stuff' })).status, 400);
  eq('a timed service needs a length', (await bad({ mode: 'slot', minutes: 0 })).status, 400);
  eq('an enquiry cannot carry a price', (await bad({ mode: 'enquiry', price: 50 })).status, 400);
  eq('nothing got listed', (await call(env, 'GET', '/api/booking/types?site=ripple')).body.types.length, 0);

  eq('an enquiry with no price is fine', (await bad({ ref: 'ask', mode: 'enquiry', price: 0 })).status, 200);
}

section('taking a service off the card');
{
  const env = freshEnv();
  await create(env, {});
  await addService(env, CREATOR, { site: 'ripple', ref: 'space', name: 'Their Space', mode: 'async', price: 80 });
  const off = () => call(env, 'POST', '/api/site/services/remove', { token: signIn(env, CREATOR), body: { site: 'ripple', ref: 'space' } });
  const guest = { name: 'A Customer', contact: '@customer' };

  eq('it comes off', (await off()).status, 200);
  eq('the page no longer offers it', (await call(env, 'GET', '/api/booking/types?site=ripple')).body.types.length, 0);
  eq('and it cannot be booked', (await call(env, 'POST', '/api/booking/hold',
    { body: Object.assign({ type: 'space', site: 'ripple' }, guest) })).status, 400);
  eq('taking it off twice says so rather than pretending', (await off()).status, 404);

  // Not deleted: a booking already sold still has to be able to name what was
  // bought, and the creator may want it back.
  const still = await call(env, 'GET', '/api/site/services?site=ripple', { token: signIn(env, CREATOR) });
  eq('the creator can still see it', still.body.services.length, 1);
  eq('marked as off', still.body.services[0].active, false);

  await addService(env, CREATOR, { site: 'ripple', ref: 'space', name: 'Their Space', mode: 'async', price: 80 });
  eq('and switching it back on works', (await call(env, 'GET', '/api/booking/types?site=ripple')).body.types.length, 1);
}

section('a page that is not built cannot be put on a site');
{
  const env = freshEnv();
  // 'gacha', 'games', 'travel' and 'mine' are published to the setup page with
  // live: false, so it can show what is coming. A site carrying one would
  // render a tab that leads nowhere.
  eq('a site cannot launch with one in the menu', (await create(env, { moreTabs: ['cleanup', 'gacha'] })).status, 400);
  eq('nor on the top bar', (await create(env, { topTabs: ['swap', 'store', 'games'] })).status, 400);
  eq('and a real set still launches', (await create(env, {})).status, 200);

  const edit = (body) => call(env, 'POST', '/api/site/edit', { token: signIn(env, CREATOR), body: Object.assign({ slug: 'ripple' }, body) });
  eq('nor can one be added afterwards', (await edit({ moreTabs: ['cleanup', 'travel'] })).status, 400);
  eq('the menu is as it was', (await call(env, 'GET', '/api/site?slug=ripple')).body.site.moreTabs.join(','), 'cleanup,wishlist');

  const offered = (await call(env, 'GET', '/api/launch/features')).body.features;
  ok('the setup page is still told about them, with the flag',
    offered.some((f) => f.live === false) && offered.some((f) => f.live === true),
    JSON.stringify(offered.map((f) => [f.id, f.live])));
}

section('a creator sells their own merch, never mine');
{
  const env = freshEnv();
  await create(env, {});
  const theirs = () => call(env, 'GET', '/api/store?site=ripple');

  const empty = await theirs();
  eq('a new site has an empty shop', JSON.stringify(empty.body.products), '[]');
  eq('and says so', empty.body.empty, true);
  // The failure this exists to stop: my plushie, at my price, pointing at my
  // checkout, on somebody else's page.
  eq('and my product is not sitting in it', empty.body.product, null);

  const mine = await call(env, 'GET', '/api/store');
  ok('my own shop still has my product', !!mine.body.product, JSON.stringify(mine.body));
  ok('and offers it as a list too, so a page can read one shape',
    Array.isArray(mine.body.products) && mine.body.products.length === 1);
  eq('my shop is not empty', mine.body.empty, false);

  await addProduct(env, CREATOR, { site: 'ripple', ref: 'hoodie', name: 'Their Hoodie', price: 65, url: 'https://shop.test/hoodie', quantity: 10 });
  const one = await theirs();
  eq('what they listed is what their shop shows', one.body.products.length, 1);
  eq('under their name', one.body.products[0].name, 'Their Hoodie');
  eq('at their price', one.body.products[0].priceUsdc, 65);
  eq('pointing where they sell it', one.body.products[0].url, 'https://shop.test/hoodie');
  eq('and saying where the money changes hands', one.body.products[0].paidOn, 'the linked site');
  eq('but never a count of what is left', one.body.products[0].available, undefined);
  eq('their shop is no longer empty', one.body.empty, false);
  eq('and my product is still not in it', one.body.product, null);
}

section('a creator shop is not served to the wrong site');
{
  // /api/store caches at the edge on a key built from a fixed path. A cached
  // creator shop would have been handed to every other site, so creator
  // shops are not cached there at all.
  const env = freshEnv();
  env._db.prepare('INSERT INTO launch_invites (code, note, created_at) VALUES (?, ?, ?)').run('FOX-TWO', 'demo', 1);
  await create(env, {});
  await create(env, { code: 'FOX-TWO', slug: 'eddy', name: 'Eddy', domain: 'eddy.io', wallet: wallet(502) });
  await addProduct(env, CREATOR, { site: 'ripple', ref: 'hoodie', name: 'Their Hoodie', price: 65 });

  const a = await call(env, 'GET', '/api/store?site=ripple');
  const b = await call(env, 'GET', '/api/store?site=eddy');
  eq('the first site sees its own', a.body.products.length, 1);
  eq('the second sees none of it', b.body.products.length, 0);
  eq('and is told its shop is empty', b.body.empty, true);

  const c = await call(env, 'GET', '/api/store');
  ok('and my own shop is unaffected by either', !!c.body.product, JSON.stringify(c.body));
}

section('only the creator stocks their own shop');
{
  const env = freshEnv();
  await create(env, {});
  const item = { site: 'ripple', ref: 'hoodie', name: 'Their Hoodie', price: 65 };

  eq('a stranger cannot list something in their shop', (await addProduct(env, wallet(501), item)).status, 404);
  eq('nor can somebody signed out',
    (await call(env, 'POST', '/api/site/products', { token: null, body: item })).status, 401);
  eq('nothing was listed', (await call(env, 'GET', '/api/store?site=ripple')).body.products.length, 0);

  eq('the owner can', (await addProduct(env, CREATOR, item)).status, 200);
  eq('a stranger cannot change the price',
    (await addProduct(env, wallet(501), Object.assign({}, item, { price: 1 }))).status, 404);
  eq('it is as the creator left it',
    (await call(env, 'GET', '/api/store?site=ripple')).body.products[0].priceUsdc, 65);

  eq('nor take it down', (await call(env, 'POST', '/api/site/products/remove',
    { token: signIn(env, wallet(501)), body: { site: 'ripple', ref: 'hoodie' } })).status, 404);
  eq('it is still listed', (await call(env, 'GET', '/api/store?site=ripple')).body.products.length, 1);
}

section('what a product may be');
{
  const env = freshEnv();
  await create(env, {});
  const bad = (b) => addProduct(env, CREATOR, Object.assign({ site: 'ripple', ref: 'x', name: 'A thing', price: 10 }, b));

  eq('it needs a name', (await bad({ name: ' ' })).status, 400);
  eq('and a short name for the link', (await bad({ ref: '' })).status, 400);
  eq('which cannot be dressed-up text', (await bad({ ref: '../../etc' })).status, 400);
  eq('it needs a price', (await bad({ price: 0 })).status, 400);
  eq('which cannot be negative', (await bad({ price: -5 })).status, 400);
  eq('a link must be https', (await bad({ url: 'http://shop.test/x' })).status, 400);
  eq('and cannot be script', (await bad({ url: 'javascript:alert(1)' })).status, 400);
  eq('a picture must be a picture', (await bad({ image: 'javascript:alert(1)' })).status, 400);
  eq('and never an SVG, which can carry script',
    (await bad({ image: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' })).status, 400);
  eq('stock must be a number', (await bad({ quantity: 'lots' })).status, 400);
  eq('nothing got listed', (await call(env, 'GET', '/api/store?site=ripple')).body.products.length, 0);

  eq('no stock count at all is fine', (await bad({ ref: 'poster', quantity: '' })).status, 200);
  const p = (await call(env, 'GET', '/api/store?site=ripple')).body.products[0];
  eq('and it is not sold out', p.soldOut, false);
}

section('a shop never counts stock it cannot see');
{
  // Buying happens on the creator's own linked site, so nothing here ever
  // learns that something sold. A count would say "3 left" forever, and keep
  // saying it after the last one went.
  const env = freshEnv();
  await create(env, {});
  await addProduct(env, CREATOR, { site: 'ripple', ref: 'hoodie', name: 'Their Hoodie', price: 65, quantity: 3 });
  const shop = async () => (await call(env, 'GET', '/api/store?site=ripple')).body.products;

  const row = (await shop())[0];
  eq('a shopper is told no number of what is left', row.available, undefined);
  eq('nor how many have gone', row.sold, undefined);
  eq('nor how many were listed', row.quantity, undefined);
  eq('and not sold out while they have stock set', row.soldOut, false);

  // sold is a count of what happened, not a field a creator can type.
  await addProduct(env, CREATOR, { site: 'ripple', ref: 'hoodie', name: 'Their Hoodie', price: 65, quantity: 3, sold: 99 });
  const own = async () => (await call(env, 'GET', '/api/site/products?site=ripple',
    { token: signIn(env, CREATOR) })).body.products;
  eq('a creator cannot type over what has sold', (await own())[0].sold, 0);
  eq('though their own page still shows the stock they set', (await own())[0].quantity, 3);

  // Setting it to none is the one stock fact this side really knows, because
  // the creator said it themselves.
  await addProduct(env, CREATOR, { site: 'ripple', ref: 'hoodie', name: 'Their Hoodie', price: 65, quantity: 0 });
  eq('and they can mark a thing gone themselves', (await shop())[0].soldOut, true);

  const off = () => call(env, 'POST', '/api/site/products/remove', { token: signIn(env, CREATOR), body: { site: 'ripple', ref: 'hoodie' } });
  eq('taking it down works', (await off()).status, 200);
  eq('the shop no longer shows it', (await shop()).length, 0);
  eq('twice says so rather than pretending', (await off()).status, 404);

  const still = await call(env, 'GET', '/api/site/products?site=ripple', { token: signIn(env, CREATOR) });
  eq('the creator can still see it', still.body.products.length, 1);
  eq('marked as down', still.body.products[0].active, false);
  // Nothing sells through this side yet, so the count is zero rather than
  // unknown -- and it is the creator's own view, not a shopper's.
  eq('with what it sold still counted, which is nothing yet', still.body.products[0].sold, 0);
}

section('a creator keeps their own diary');
{
  const env = freshEnv();
  env._db.prepare('INSERT INTO launch_invites (code, note, created_at) VALUES (?, ?, ?)').run('FOX-TWO', 'demo', 1);
  await create(env, {});
  await create(env, { code: 'FOX-TWO', slug: 'eddy', name: 'Eddy', domain: 'eddy.io', wallet: wallet(502) });
  const EDDY = wallet(502);

  // Both sell an hour, both open the same hours, so any clash between them is
  // the bug rather than a difference in setup.
  const hours = { open: 7, close: 23, tz: 'America/New_York', days: [0, 1, 2, 3, 4, 5, 6] };
  await setHours(env, CREATOR, Object.assign({ site: 'ripple' }, hours));
  await setHours(env, EDDY, Object.assign({ site: 'eddy' }, hours));
  await addService(env, CREATOR, { site: 'ripple', ref: 'hour', name: 'An hour with them', mode: 'slot', minutes: 60, price: 100 });
  await addService(env, EDDY, { site: 'eddy', ref: 'hour', name: 'An hour with Eddy', mode: 'slot', minutes: 60, price: 100 });

  const slots = async (site) => (await call(env, 'GET', '/api/booking/slots?type=hour&site=' + site)).body.slots;
  const first = (await slots('ripple'))[0].starts;
  ok('both sites offer the same hour to begin with',
    (await slots('eddy')).some((s) => s.starts === first));

  const guest = { name: 'A Customer', contact: '@customer' };
  const held = await call(env, 'POST', '/api/booking/hold',
    { body: Object.assign({ type: 'hour', site: 'ripple', startsAt: first }, guest) });
  eq('an hour is booked on the first site', held.status, 200);

  ok('that hour is gone from the site it was booked on',
    !(await slots('ripple')).some((s) => s.starts === first));
  // The bug: one creator's customer taking an hour off every other creator.
  ok('but is still free on the other creator\'s site',
    (await slots('eddy')).some((s) => s.starts === first), 'eddy lost the hour too');

  const eddySame = await call(env, 'POST', '/api/booking/hold',
    { body: Object.assign({ type: 'hour', site: 'eddy', startsAt: first }, guest) });
  eq('and the other creator can really sell it', eddySame.status, 200);

  const mineSame = await call(env, 'POST', '/api/booking/hold',
    { body: Object.assign({ type: 'space', startsAt: first }, guest) });
  ok('my own hours are untouched by either of them', mineSame.status === 200, JSON.stringify(mineSame.body));

  // And the guard still works within one site.
  const twice = await call(env, 'POST', '/api/booking/hold',
    { body: Object.assign({ type: 'hour', site: 'ripple', startsAt: first }, guest) });
  ok('the same hour cannot be sold twice on the same site', twice.status !== 200, JSON.stringify(twice.body));
}

section('a creator opens when they choose, not when I do');
{
  const env = freshEnv();
  await create(env, {});
  await addService(env, CREATOR, { site: 'ripple', ref: 'hour', name: 'An hour', mode: 'slot', minutes: 60, price: 100 });
  const slots = async () => (await call(env, 'GET', '/api/booking/slots?type=hour&site=ripple')).body.slots;

  eq('before they set their hours they offer none', (await slots()).length, 0);
  ok('rather than quietly offering mine', (await call(env, 'GET', '/api/booking/slots?type=space')).body.slots.length > 0);

  const held = await call(env, 'POST', '/api/booking/hold',
    { body: { type: 'hour', site: 'ripple', startsAt: Date.now() + 3 * 86400000, name: 'A Customer', contact: '@c' } });
  ok('and a time cannot be taken anyway', held.status !== 200, JSON.stringify(held.body));

  await setHours(env, CREATOR, { site: 'ripple', open: 9, close: 11, tz: 'America/New_York', days: [0, 1, 2, 3, 4, 5, 6] });
  const open = await slots();
  ok('once set, they have times', open.length > 0);

  // 9 to 11 in New York, for an hour-long service: the last start is 10.
  const hoursOf = open.map((s) => Number(new Intl.DateTimeFormat('en-US',
    { timeZone: 'America/New_York', hour12: false, hour: '2-digit' }).format(new Date(s.starts))) % 24);
  ok('and every one of them is inside the hours they set',
    hoursOf.every((h) => h >= 9 && h <= 10), JSON.stringify([...new Set(hoursOf)].sort((a, b) => a - b)));

  await setHours(env, CREATOR, { site: 'ripple', open: 9, close: 11, tz: 'America/New_York', days: [3] });
  const wed = await slots();
  const dows = wed.map((s) => new Date(s.starts).toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'short' }));
  ok('and a site that only works one day offers only that day',
    dows.length > 0 && dows.every((d) => d === 'Wed'), JSON.stringify([...new Set(dows)]));
}

section('only the creator sets their own hours');
{
  const env = freshEnv();
  await create(env, {});
  const h = { site: 'ripple', open: 9, close: 17, tz: 'America/New_York', days: [1, 2, 3, 4, 5] };
  eq('a stranger cannot', (await setHours(env, wallet(501), h)).status, 404);
  eq('nor somebody signed out', (await call(env, 'POST', '/api/site/hours', { token: null, body: h })).status, 401);
  eq('the owner can', (await setHours(env, CREATOR, h)).status, 200);

  const bad = (b) => setHours(env, CREATOR, Object.assign({}, h, b));
  eq('a made-up timezone is refused', (await bad({ tz: 'Mars/Olympus' })).status, 400);
  eq('closing before opening is refused', (await bad({ open: 17, close: 9 })).status, 400);
  eq('no days at all is refused', (await bad({ days: [] })).status, 400);
  eq('a day that is not a day is refused', (await bad({ days: [9] })).status, 400);

  const mine = (await call(env, 'GET', '/api/site/mine', { token: signIn(env, CREATOR) })).body.sites[0];
  eq('and the dashboard is told what they are', mine.hours.tz, 'America/New_York');
  eq('with the days', mine.hours.days.join(','), '1,2,3,4,5');
}

section('a creator customer never lands in my calendar or my alerts');
{
  const env = freshEnv();
  await create(env, {});
  await setHours(env, CREATOR, { site: 'ripple', open: 7, close: 23, tz: 'America/New_York', days: [0, 1, 2, 3, 4, 5, 6] });
  await addService(env, CREATOR, { site: 'ripple', ref: 'hour', name: 'An hour', mode: 'slot', minutes: 60, price: 100 });

  const slots = (await call(env, 'GET', '/api/booking/slots?type=hour&site=ripple')).body.slots;
  const held = await call(env, 'POST', '/api/booking/hold', {
    body: { type: 'hour', site: 'ripple', startsAt: slots[0].starts,
      name: 'Jane Private', contact: 'jane@private.test', brief: 'a confidential brief' }
  });
  eq('their customer books', held.status, 200);
  pay({ from: wallet(620), usdc: held.body.usdc, reference: held.body.reference, to: CREATOR });
  const paid = await call(env, 'GET', '/api/booking/watch?ref=' + held.body.ref);
  eq('and pays the creator', paid.body.status, 'paid');

  const all = chain.alerts.join('\n');
  ok('an alert still says a sale happened', /ripple/.test(all), all);
  ok('but never their customer\'s name', all.indexOf('Jane Private') < 0, all);
  ok('nor how to reach them', all.indexOf('jane@private.test') < 0, all);
  ok('nor what they wrote', all.indexOf('confidential') < 0, all);
}

section('taking a service off the card does not reach backwards');
{
  const env = freshEnv();
  await create(env, {});
  await addService(env, CREATOR, { site: 'ripple', ref: 'hour', name: 'An hour with them', mode: 'async', price: 100 });
  await addService(env, CREATOR, { site: 'ripple', ref: 'hour2', name: 'Another hour', mode: 'async', price: 100 });
  const guest = { name: 'A Customer', contact: '@customer' };

  const held = await call(env, 'POST', '/api/booking/hold',
    { body: Object.assign({ type: 'hour', site: 'ripple' }, guest) });
  eq('somebody buys it', held.status, 200);
  pay({ from: wallet(630), usdc: 100e6, reference: held.body.reference, to: CREATOR });
  eq('and pays', (await call(env, 'GET', '/api/booking/watch?ref=' + held.body.ref)).body.status, 'paid');

  await call(env, 'POST', '/api/site/services/remove',
    { token: signIn(env, CREATOR), body: { site: 'ripple', ref: 'hour' } });

  eq('nobody new can buy it', (await call(env, 'POST', '/api/booking/hold',
    { body: Object.assign({ type: 'hour', site: 'ripple' }, guest) })).status, 400);

  // The case that costs a customer money: they held it while it was on
  // sale, the creator took it down, and then they paid.
  const inFlight = await call(env, 'POST', '/api/booking/hold',
    { body: Object.assign({ type: 'hour2', site: 'ripple' }, guest) });
  eq('somebody else holds the other service', inFlight.status, 200);
  await call(env, 'POST', '/api/site/services/remove',
    { token: signIn(env, CREATOR), body: { site: 'ripple', ref: 'hour2' } });
  pay({ from: wallet(631), usdc: inFlight.body.usdc, reference: inFlight.body.reference, to: CREATOR });
  const settled = await call(env, 'GET', '/api/booking/watch?ref=' + inFlight.body.ref);
  eq('their payment is still honoured', settled.body.status, 'paid');
}

section('my diary and my calendar stay mine');
{
  // Configured as if the calendar were really wired up. A booking of my own
  // would reach for a Google token here, and the harness throws on any
  // network call a test did not arrange -- which is exactly the proof wanted:
  // a creator's booking must never get that far.
  // A real key, so the signing step genuinely succeeds and a leak would reach
  // the network. With a fake one the attempt dies in the crypto and the test
  // passes for the wrong reason.
  const { privateKey } = createKeyPair('rsa', {
    modulusLength: 2048,
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    publicKeyEncoding: { type: 'spki', format: 'pem' }
  });
  const env = freshEnv({
    GCAL_CLIENT_EMAIL: 'calendar@solquicks.test',
    GCAL_PRIVATE_KEY: privateKey,
    GCAL_CALENDAR_ID: 'primary',
    CALENDLY_TOKEN: 'test'
  });
  await create(env, {});
  await setHours(env, CREATOR, { site: 'ripple', open: 7, close: 23, tz: 'America/New_York', days: [0, 1, 2, 3, 4, 5, 6] });
  await addService(env, CREATOR, { site: 'ripple', ref: 'hour', name: 'An hour', mode: 'slot', minutes: 60, price: 100 });

  const before = chain.calendlyCalls.length;
  await call(env, 'GET', '/api/booking/slots?type=hour&site=ripple');
  eq('their page never asks my calendar when I am free', chain.calendlyCalls.length, before);

  await call(env, 'GET', '/api/booking/slots?type=space');
  ok('mine still does', chain.calendlyCalls.length > before);

  const slots = (await call(env, 'GET', '/api/booking/slots?type=hour&site=ripple')).body.slots;
  const held = await call(env, 'POST', '/api/booking/hold', {
    body: { type: 'hour', site: 'ripple', startsAt: slots[0].starts,
      name: 'Jane Private', contact: 'jane@private.test', brief: 'a confidential brief' }
  });
  eq('their customer books and pays', held.status, 200);
  const sig = pay({ from: wallet(640), usdc: held.body.usdc, reference: held.body.reference, to: CREATOR });
  const landed = await call(env, 'GET', '/api/booking/watch?ref=' + held.body.ref);
  eq('the money lands', landed.body.status, 'paid');

  const done = await call(env, 'POST', '/api/booking/confirm',
    { body: { ref: held.body.ref, signature: landed.body.signature || sig } });
  eq('the booking confirms', done.status, 200);
  ok('and nothing about it reached Google', chain.unexpected.length === 0, JSON.stringify(chain.unexpected));
  eq('having never even asked Google for a token', chain.unexpected.length, 0,
    JSON.stringify(chain.unexpected));
}
section('a creator booking cannot send my basket to refund');
{
  // STILL_FREE_BOOKING decides whether a late-paid basket line is honoured.
  // Unscoped, a creator's booking at the same hour made my line look taken.
  const env = freshEnv();
  await create(env, {});
  await setHours(env, CREATOR, { site: 'ripple', open: 7, close: 23, tz: 'America/New_York', days: [0, 1, 2, 3, 4, 5, 6] });
  await addService(env, CREATOR, { site: 'ripple', ref: 'hour', name: 'An hour', mode: 'slot', minutes: 60, price: 100 });

  const mineSlots = (await call(env, 'GET', '/api/booking/slots?type=space')).body.slots;
  const when = mineSlots[mineSlots.length - 1].starts;

  // Mine first, into a basket.
  const ours = await call(env, 'POST', '/api/booking/hold',
    { body: { type: 'space', startsAt: when, name: 'My Customer', contact: '@mine' } });
  eq('somebody books that hour with me', ours.status, 200);
  const basket = await call(env, 'POST', '/api/cart/checkout',
    { body: { items: [{ kind: 'booking', ref: ours.body.ref }], name: 'My Customer', contact: '@mine' } });
  eq('and puts it in a basket', basket.status, 200);

  // The same hour on a creator's site, taken and paid for.
  const theirs = await call(env, 'POST', '/api/booking/hold',
    { body: { type: 'hour', site: 'ripple', startsAt: when, name: 'Their Customer', contact: '@theirs' } });
  eq('a creator sells the same hour', theirs.status, 200);
  pay({ from: wallet(660), usdc: theirs.body.usdc, reference: theirs.body.reference, to: CREATOR });
  eq('and is paid for it', (await call(env, 'GET', '/api/booking/watch?ref=' + theirs.body.ref)).body.status, 'paid');

  // My basket is paid after its hold lapsed. The hour is still mine to give.
  advance(40 * 60000);
  pay({ from: wallet(661), usdc: basket.body.usdc, reference: basket.body.reference });
  const got = await call(env, 'GET', '/api/cart/watch?ref=' + basket.body.ref);
  const said = JSON.stringify(got.body);
  ok('my late basket is still honoured', said.indexOf('refund') < 0, said);
  eq('and the booking really is mine',
    (await call(env, 'GET', '/api/booking/watch?ref=' + ours.body.ref)).body.status, 'paid');
}

section('no alert hands me somebody else\'s customer');
{
  const env = freshEnv();
  await create(env, {});
  await addService(env, CREATOR, { site: 'ripple', ref: 'job', name: 'A commission', mode: 'async', price: 100 });

  const payer = wallet(670);
  const held = await call(env, 'POST', '/api/booking/hold',
    { token: signIn(env, payer),
      body: { type: 'job', site: 'ripple', name: 'Jane Private', contact: 'jane@private.test' } });
  eq('their customer books', held.status, 200);
  pay({ from: payer, usdc: held.body.usdc, reference: held.body.reference, to: CREATOR });
  eq('and pays', (await call(env, 'GET', '/api/booking/watch?ref=' + held.body.ref)).body.status, 'paid');

  // The brief is the customer's own words, and was the worst of the three.
  chain.alerts.length = 0;
  const brief = await call(env, 'POST', '/api/booking/brief', {
    token: signIn(env, payer),
    body: { ref: held.body.ref, details: 'my home address is 14 Private Road and the gate code is 8812' }
  });
  eq('they send their brief', brief.status, 200);

  const all = chain.alerts.join('\n');
  ok('an alert says a brief arrived', all.indexOf(held.body.ref) >= 0, all);
  ok('but never their name', all.indexOf('Jane Private') < 0, all);
  ok('nor how to reach them', all.indexOf('jane@private.test') < 0, all);
  ok('nor a word of what they wrote', all.indexOf('Private Road') < 0 && all.indexOf('8812') < 0, all);
}

section('a refund alert on a creator site names nobody');
{
  const env = freshEnv();
  await create(env, {});
  await setHours(env, CREATOR, { site: 'ripple', open: 7, close: 23, tz: 'America/New_York', days: [0, 1, 2, 3, 4, 5, 6] });
  await addService(env, CREATOR, { site: 'ripple', ref: 'hour', name: 'An hour', mode: 'slot', minutes: 60, price: 100 });

  const slots = (await call(env, 'GET', '/api/booking/slots?type=hour&site=ripple')).body.slots;
  const when = slots[slots.length - 1].starts;
  const first = await call(env, 'POST', '/api/booking/hold',
    { body: { type: 'hour', site: 'ripple', startsAt: when, name: 'Jane Private', contact: 'jane@private.test' } });
  eq('their customer holds an hour', first.status, 200);

  advance(40 * 60000);
  const second = await call(env, 'POST', '/api/booking/hold',
    { body: { type: 'hour', site: 'ripple', startsAt: when, name: 'Second', contact: '@second' } });
  eq('somebody else takes it', second.status, 200);
  pay({ from: wallet(680), usdc: second.body.usdc, reference: second.body.reference, to: CREATOR });
  eq('and pays', (await call(env, 'GET', '/api/booking/watch?ref=' + second.body.ref)).body.status, 'paid');

  chain.alerts.length = 0;
  pay({ from: wallet(681), usdc: first.body.usdc, reference: first.body.reference, to: CREATOR });
  eq('the first one pays too late', (await call(env, 'GET', '/api/booking/watch?ref=' + first.body.ref)).body.status, 'refund');

  const all = chain.alerts.join('\n');
  ok('a refund is flagged', all.indexOf('Refund needed') >= 0, all);
  ok('without their customer\'s name', all.indexOf('Jane Private') < 0, all);
  ok('or their contact', all.indexOf('jane@private.test') < 0, all);
  ok('and says whose site it was', all.indexOf('ripple') >= 0, all);
}

// Naming a separate payout wallet, start to finish.
async function setPayee(env, owner, site, payee, opts = {}) {
  const token = opts.token !== undefined ? opts.token : signIn(env, owner.address);
  const started = await call(env, 'POST', '/api/site/payee/start',
    { token, body: { site, payoutWallet: payee ? payee.address : null } });
  if (started.status !== 200) return { started, done: null };
  const msg = started.body.message;
  const done = await call(env, 'POST', '/api/site/payee', {
    token,
    body: {
      nonce: started.body.nonce,
      ownerSignature: owner.sign(msg),
      payoutSignature: payee ? payee.sign(msg) : undefined
    }
  });
  return { started, done };
}

section('a creator can be paid somewhere other than where they sign in');
{
  const owner = signer();
  const purse = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });

  const { started, done } = await setPayee(env, owner, 'ripple', purse);
  eq('the owner may name one', started.status, 200);
  eq('nothing waits the first time', started.body.waitsHours, 0);
  ok('and the new wallet has to sign too', started.body.needsPayoutSignature === true, JSON.stringify(started.body));
  eq('it takes effect at once', done.status, 200);
  eq('and says where the money goes now', done.body.payoutWallet, purse.address);

  const row = env._db.prepare('SELECT wallet, payout_wallet FROM sites WHERE slug = ?').get('ripple');
  eq('the owner is unchanged', row.wallet, owner.address);
  eq('and the payee is the new wallet', row.payout_wallet, purse.address);

  const mine = await call(env, 'GET', '/api/site/mine', { token: signIn(env, owner.address) });
  eq('the dashboard shows who signs in', mine.body.sites[0].ownerWallet, owner.address);
  eq('and who gets paid', mine.body.sites[0].payoutWallet, purse.address);
}

section('the wallet that only receives money can do nothing else');
{
  // The whole point of splitting ownerOf from payeeFor. Each of these reads
  // one of those two functions, and each asserts the exact refusal -- a bare
  // "it was refused" passes when the refusal came from a missing field.
  const owner = signer();
  const purse = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  await setPayee(env, owner, 'ripple', purse);
  const purseToken = signIn(env, purse.address);
  const ownerToken = signIn(env, owner.address);

  const mine = await call(env, 'GET', '/api/site/mine', { token: purseToken });
  eq('it cannot sign in to the site', (mine.body.sites || []).length, 0);

  const svc = await call(env, 'POST', '/api/site/services',
    { token: purseToken, body: { site: 'ripple', ref: 'x', name: 'X', mode: 'async', price: 1 } });
  eq('it cannot add a service', svc.status, 404);

  const edit = await call(env, 'POST', '/api/site/edit',
    { token: purseToken, body: { slug: 'ripple', tagline: 'mine now' } });
  eq('or edit the site', edit.status, 404);
  eq('and the site is untouched',
    env._db.prepare('SELECT tagline FROM sites WHERE slug = ?').get('ripple').tagline, 'Making waves');

  // ownerOf lives behind this one. A complete, valid post, so a 403 can only
  // be the owner check and not a missing title.
  const post = { site: 'ripple', title: 'From the owner', body: 'Hello from the top.' };
  const theirs = await call(env, 'POST', '/api/announcements', { token: purseToken, body: post });
  eq('it cannot speak as the owner', theirs.status, 403);
  const ours = await call(env, 'POST', '/api/announcements', { token: ownerToken, body: post });
  eq('while the owner can, so that 403 was the owner check', ours.status, 200);

  // ownerOf again: the owner's own wishlist has no limit, everybody else is on
  // the community list. A payee is everybody else.
  const wish = await call(env, 'POST', '/api/wishlist',
    { token: purseToken, body: { url: 'https://www.amazon.com/dp/B0ABCDEFGH', country: 'us', postal: '10007', title: 'A kettle', site: 'ripple' } });
  if (wish.status === 200) {
    eq('its wishes are community wishes, not the owner\'s', wish.body.kind, 'community');
  } else {
    ok('its wishes are not the owner\'s', wish.status >= 400, String(wish.status));
  }
  const ownerWish = await call(env, 'POST', '/api/wishlist',
    { token: ownerToken, body: { url: 'https://www.amazon.com/dp/B0ZYXWVUTS', country: 'us', postal: '10007', title: 'A pan', site: 'ripple' } });
  eq("and the owner's are the owner's", ownerWish.body.kind, 'owner');

  const hand = await call(env, 'POST', '/api/site/payout/start',
    { token: purseToken, body: { site: 'ripple', newWallet: signer().address } });
  eq('it cannot hand the site to somebody else', hand.status, 404);

  const grab = await call(env, 'POST', '/api/site/payee/start',
    { token: purseToken, body: { site: 'ripple', payoutWallet: signer().address } });
  eq('or move the money on again', grab.status, 404);

  const stop = await call(env, 'POST', '/api/site/payee/cancel',
    { token: signIn(env, wallet(4242)), body: { site: 'ripple' } });
  eq('and a stranger cannot cancel what is waiting', stop.status, 403);
}

section('the money really does go to the payout wallet');
{
  // The column being set proves nothing on its own. This follows an actual
  // payment: the address the customer is shown, and the one that settles.
  const owner = signer();
  const purse = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  await setHours(env, owner.address, { site: 'ripple', open: 7, close: 23, tz: 'America/New_York', days: [0, 1, 2, 3, 4, 5, 6] });
  await addService(env, owner.address, { site: 'ripple', ref: 'hour', name: 'An hour', mode: 'slot', minutes: 60, price: 100 });
  await setPayee(env, owner, 'ripple', purse);

  const slots = (await call(env, 'GET', '/api/booking/slots?type=hour&site=ripple')).body.slots;
  const held = await call(env, 'POST', '/api/booking/hold',
    { body: { type: 'hour', site: 'ripple', startsAt: slots[0].starts, name: 'Pay', contact: '@pay' } });
  eq('a customer is shown the payout wallet', held.body.payTo, purse.address);
  ok('and not the wallet that signs in', held.body.payTo !== owner.address, held.body.payTo);

  pay({ from: wallet(820), usdc: held.body.usdc, reference: held.body.reference, to: purse.address });
  eq('paying it books the time', (await call(env, 'GET', '/api/booking/watch?ref=' + held.body.ref)).body.status, 'paid');

  // And the owner wallet is now the wrong address to pay.
  const second = await call(env, 'POST', '/api/booking/hold',
    { body: { type: 'hour', site: 'ripple', startsAt: slots[3].starts, name: 'Wrong', contact: '@wrong' } });
  pay({ from: wallet(821), usdc: second.body.usdc, reference: second.body.reference, to: owner.address });
  const stuck = await call(env, 'GET', '/api/booking/watch?ref=' + second.body.ref);
  ok('paying the owner wallet does not', stuck.body.status !== 'paid', stuck.body.status);
}

section('replacing a payout wallet gives its holder a day to object');
{
  const owner = signer();
  const first = signer();
  const second = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  await setPayee(env, owner, 'ripple', first);

  const again = await setPayee(env, owner, 'ripple', second);
  eq('the second one is told it waits', again.started.body.waitsHours, 24);
  eq('and nothing moves yet', again.done.body.payoutWallet, first.address);
  ok('but it says when it will', again.done.body.effectiveAt > Date.now(), String(again.done.body.effectiveAt));
  const still = env._db.prepare('SELECT payout_wallet FROM sites WHERE slug = ?').get('ripple');
  eq('the money still goes to the wallet in place', still.payout_wallet, first.address);

  // The holder of the wallet about to lose the income can stop it, without
  // being the owner and without a signing flow.
  const stopped = await call(env, 'POST', '/api/site/payee/cancel',
    { token: signIn(env, first.address), body: { site: 'ripple' } });
  eq('and its holder can stop it', stopped.status, 200);
  await runScheduled(env);
  advance(25 * 60 * 60 * 1000);
  await runScheduled(env);
  const after = env._db.prepare('SELECT payout_wallet FROM sites WHERE slug = ?').get('ripple');
  eq('so the day passes and nothing happened', after.payout_wallet, first.address);
}

section('a payout change nobody stops goes through on its own');
{
  const owner = signer();
  const first = signer();
  const second = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  await setPayee(env, owner, 'ripple', first);
  await setPayee(env, owner, 'ripple', second);

  await runScheduled(env);
  eq('not before its time', env._db.prepare('SELECT payout_wallet FROM sites WHERE slug = ?').get('ripple').payout_wallet, first.address);
  advance(25 * 60 * 60 * 1000);
  chain.alerts.length = 0;
  await runScheduled(env);
  eq('and then it does', env._db.prepare('SELECT payout_wallet FROM sites WHERE slug = ?').get('ripple').payout_wallet, second.address);
  ok('with a word to me', chain.alerts.join('\n').indexOf('Payout address changed') >= 0, chain.alerts.join('\n'));

  // Running again must not do it twice or alert twice.
  chain.alerts.length = 0;
  await runScheduled(env);
  eq('once only', chain.alerts.filter((a) => a.indexOf('Payout address changed') >= 0).length, 0);
}

section('handing the site over leaves the money where it was told to go');
{
  const owner = signer();
  const purse = signer();
  const heir = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  await setPayee(env, owner, 'ripple', purse);

  const token = signIn(env, owner.address);
  const started = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: heir.address } });
  const msg = started.body.message;
  const done = await call(env, 'POST', '/api/site/payout', {
    token, body: { nonce: started.body.nonce, oldSignature: owner.sign(msg), newSignature: heir.sign(msg) }
  });
  eq('the site changes hands', done.status, 200);
  const row = env._db.prepare('SELECT wallet, payout_wallet FROM sites WHERE slug = ?').get('ripple');
  eq('the new owner signs in', row.wallet, heir.address);
  eq('and the money still goes where it was told', row.payout_wallet, purse.address);

  // A thief who has just taken the owner wallet must not be able to redirect
  // the money in the same breath, even though they can sign for it.
  const grab = await call(env, 'POST', '/api/site/payee/start',
    { token: signIn(env, heir.address), body: { site: 'ripple', payoutWallet: signer().address } });
  eq('and a change straight afterwards waits', grab.body.waitsHours, 24);
}

section('a stolen site cannot redirect the money the same minute');
{
  // No separate payout wallet anywhere in this one, so the 24 hours can only
  // be coming from the handover itself.
  const owner = signer();
  const heir = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  const token = signIn(env, owner.address);

  const fresh = await call(env, 'POST', '/api/site/payee/start',
    { token, body: { site: 'ripple', payoutWallet: signer().address } });
  eq('before any handover, naming one is immediate', fresh.body.waitsHours, 0);

  const started = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: heir.address } });
  const msg = started.body.message;
  eq('the site changes hands', (await call(env, 'POST', '/api/site/payout', {
    token, body: { nonce: started.body.nonce, oldSignature: owner.sign(msg), newSignature: heir.sign(msg) }
  })).status, 200);

  const after = await call(env, 'POST', '/api/site/payee/start',
    { token: signIn(env, heir.address), body: { site: 'ripple', payoutWallet: signer().address } });
  eq('afterwards it waits a day', after.body.waitsHours, 24);

  advance(25 * 60 * 60 * 1000);
  const later = await call(env, 'POST', '/api/site/payee/start',
    { token: signIn(env, heir.address), body: { site: 'ripple', payoutWallet: signer().address } });
  eq('and once the day is past it does not', later.body.waitsHours, 0);
}

section('two scheduled runs at the same instant apply a change once');
{
  const owner = signer();
  const first = signer();
  const second = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  await setPayee(env, owner, 'ripple', first);
  await setPayee(env, owner, 'ripple', second);
  advance(25 * 60 * 60 * 1000);

  // Hold one run at the moment it marks the change done, and let a second run
  // go all the way past it. Reading the due rows and claiming one are separate
  // steps, so without the conditional claim both would apply it and alert.
  chain.alerts.length = 0;
  const door = env.DB.pauseBefore(/^UPDATE payout_changes SET applied_at/);
  const a = runScheduled(env);
  await door.reached;
  await runScheduled(env);
  door.release();
  await a;

  eq('the wallet moved', env._db.prepare('SELECT payout_wallet FROM sites WHERE slug = ?').get('ripple').payout_wallet, second.address);
  eq('and I was told once, not twice',
    chain.alerts.filter((x) => x.indexOf('Payout address changed') >= 0).length, 1);
}

section('a signature for one change is not a signature for the other');
{
  const owner = signer();
  const other = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  const token = signIn(env, owner.address);

  // A nonce minted to move the money, spent on the endpoint that hands the
  // whole site over.
  const payee = await call(env, 'POST', '/api/site/payee/start',
    { token, body: { site: 'ripple', payoutWallet: other.address } });
  const crossed = await call(env, 'POST', '/api/site/payout', {
    token, body: { nonce: payee.body.nonce, oldSignature: owner.sign(payee.body.message),
      newSignature: other.sign(payee.body.message) }
  });
  ok('a money-change request cannot hand the site over', crossed.status >= 400, String(crossed.status));
  eq('and the owner is unchanged', env._db.prepare('SELECT wallet FROM sites WHERE slug = ?').get('ripple').wallet, owner.address);

  // And the other way round.
  const hand = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: other.address } });
  const crossedBack = await call(env, 'POST', '/api/site/payee', {
    token, body: { nonce: hand.body.nonce, ownerSignature: owner.sign(hand.body.message),
      payoutSignature: other.sign(hand.body.message) }
  });
  ok('and a handover request cannot move the money', crossedBack.status >= 400, String(crossedBack.status));
  eq('and nothing is paid elsewhere', env._db.prepare('SELECT payout_wallet FROM sites WHERE slug = ?').get('ripple').payout_wallet, null);

  // The words themselves differ, which is the real guard.
  ok('the two say different things', payee.body.message !== hand.body.message, 'identical messages');
  ok('and the money one says it grants nothing', /cannot sign in/.test(payee.body.message), payee.body.message);
}

section('a payout wallet nobody should be able to name');
{
  const owner = signer();
  const purse = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  const token = signIn(env, owner.address);

  const nowhere = await call(env, 'POST', '/api/site/payee/start',
    { token, body: { site: 'ripple', payoutWallet: offCurveAddress() } });
  eq('an address with no key behind it is refused', nowhere.status, 400);

  const same = await call(env, 'POST', '/api/site/payee/start',
    { token, body: { site: 'ripple', payoutWallet: owner.address } });
  eq('and so is the wallet that already signs in', same.status, 400);
  ok('with a sentence that says what to do instead', /leave this blank/.test(same.body.error || ''), same.body.error);

  const already = await call(env, 'POST', '/api/site/payee/start',
    { token, body: { site: 'ripple', payoutWallet: null } });
  eq('removing one that was never set is refused', already.status, 400);

  // Only the owner's own signature will do, even with a live session.
  const started = await call(env, 'POST', '/api/site/payee/start',
    { token, body: { site: 'ripple', payoutWallet: purse.address } });
  const noSig = await call(env, 'POST', '/api/site/payee', {
    token, body: { nonce: started.body.nonce, ownerSignature: purse.sign(started.body.message),
      payoutSignature: purse.sign(started.body.message) }
  });
  eq('a session is not a signature', noSig.status, 401);
  const unsigned = await call(env, 'POST', '/api/site/payee', {
    token, body: { nonce: started.body.nonce, ownerSignature: owner.sign(started.body.message) }
  });
  eq('and the wallet being paid has to prove it exists', unsigned.status, 401);
}

section('going back to being paid at the owner wallet');
{
  const owner = signer();
  const purse = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  await setPayee(env, owner, 'ripple', purse);

  const back = await setPayee(env, owner, 'ripple', null);
  eq('the owner can ask for it back', back.started.status, 200);
  ok('with nobody new to sign', back.started.body.needsPayoutSignature === false, JSON.stringify(back.started.body));
  eq('and it waits, because somebody is losing income', back.started.body.waitsHours, 24);
  advance(25 * 60 * 60 * 1000);
  await runScheduled(env);
  eq('then the owner is paid again', env._db.prepare('SELECT payout_wallet FROM sites WHERE slug = ?').get('ripple').payout_wallet, null);
}

section('where a creator is paid moves only when both wallets say so');
{
  const held = signer();          // paid today
  const moving = signer();        // paid from now on
  const env = freshEnv();
  await create(env, { wallet: held.address });
  const token = signIn(env, held.address);

  const started = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: moving.address } });
  eq('the creator may ask', started.status, 200);
  ok('and is told exactly what to sign', typeof started.body.message === 'string', JSON.stringify(started.body));
  const msg = started.body.message;
  ok('the words name the site', msg.indexOf('ripple') >= 0, msg);
  ok('and the wallet being left behind', msg.indexOf(held.address) >= 0, msg);
  ok('and the one taking over', msg.indexOf(moving.address) >= 0, msg);
  ok('and say what it does', msg.toLowerCase().indexOf('change where') >= 0, msg);

  // One signature is not enough, in either direction.
  const onlyOld = await call(env, 'POST', '/api/site/payout', {
    token, body: { nonce: started.body.nonce, oldSignature: held.sign(msg), newSignature: moving.sign('something else') }
  });
  eq('the new wallet has to sign the same words', onlyOld.status, 401);
  const onlyNew = await call(env, 'POST', '/api/site/payout', {
    token, body: { nonce: started.body.nonce, oldSignature: moving.sign(msg), newSignature: moving.sign(msg) }
  });
  eq('and so does the old one', onlyNew.status, 401);

  chain.alerts.length = 0;
  const done = await call(env, 'POST', '/api/site/payout', {
    token, body: { nonce: started.body.nonce, oldSignature: held.sign(msg), newSignature: moving.sign(msg) }
  });
  eq('both together move it', done.status, 200);
  const row = env._db.prepare('SELECT wallet FROM sites WHERE slug = ?').get('ripple');
  eq('and the site is paid somewhere new', row.wallet, moving.address);
  ok('and I am told', chain.alerts.join('\n').indexOf('Payout wallet changed') >= 0, chain.alerts.join('\n'));

  // The same signatures again must not work, or a captured request would be a
  // second change nobody asked for.
  const again = await call(env, 'POST', '/api/site/payout', {
    token, body: { nonce: started.body.nonce, oldSignature: held.sign(msg), newSignature: moving.sign(msg) }
  });
  ok('the same request cannot be sent twice', again.status >= 400, String(again.status));
}

section('moving the payout wallet moves the dashboard login with it');
{
  // Not an endorsement -- a record of what one column doing two jobs actually
  // does, so a change to it has to argue with a failing test rather than
  // discover this on a creator. sites.wallet is both who owns the site and who
  // is paid, so moving the payee moves who can sign in.
  const held = signer();
  const moving = signer();
  const env = freshEnv();
  await create(env, { wallet: held.address });
  const token = signIn(env, held.address);
  const started = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: moving.address } });
  const msg = started.body.message;
  await call(env, 'POST', '/api/site/payout', {
    token, body: { nonce: started.body.nonce, oldSignature: held.sign(msg), newSignature: moving.sign(msg) }
  });

  const oldSees = await call(env, 'GET', '/api/site/mine', { token: signIn(env, held.address) });
  eq('the wallet that used to be paid now sees no site', (oldSees.body.sites || []).length, 0);
  const newSees = await call(env, 'GET', '/api/site/mine', { token: signIn(env, moving.address) });
  eq('and the new one has the dashboard', (newSees.body.sites || []).length, 1);
}

section('two payout changes arriving at the same instant');
{
  const held = signer();
  const moving = signer();
  const env = freshEnv();
  await create(env, { wallet: held.address });
  const token = signIn(env, held.address);
  const started = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: moving.address } });
  const body = { nonce: started.body.nonce, oldSignature: held.sign(started.body.message),
    newSignature: moving.sign(started.body.message) };

  // Hold the first one at the moment it goes to spend the nonce, and let an
  // identical second one run the whole way through behind it. Reading the row
  // and marking it used are not one step, so without a conditional update both
  // would pass the "already used?" check and both would move the wallet.
  const door = env.DB.pauseBefore(/^UPDATE payout_nonces SET used_at/);
  const first = call(env, 'POST', '/api/site/payout', { token, body });
  await door.reached;
  const second = await call(env, 'POST', '/api/site/payout', { token, body });
  door.release();
  const a = await first;

  const wins = [a.status, second.status].filter((x) => x === 200).length;
  eq('exactly one of them lands', wins, 1);
  const row = env._db.prepare('SELECT wallet FROM sites WHERE slug = ?').get('ripple');
  eq('and the wallet moved once', row.wallet, moving.address);
  const spent = env._db.prepare('SELECT COUNT(*) AS n FROM payout_nonces WHERE used_at IS NOT NULL').get();
  eq('on one spent request', spent.n, 1);
}

section('two different payout changes, both properly signed');
{
  const held = signer();
  const one = signer();
  const two = signer();
  const env = freshEnv();
  await create(env, { wallet: held.address });
  const token = signIn(env, held.address);

  const a = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: one.address } });
  const b = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: two.address } });
  const bodyA = { nonce: a.body.nonce, oldSignature: held.sign(a.body.message), newSignature: one.sign(a.body.message) };
  const bodyB = { nonce: b.body.nonce, oldSignature: held.sign(b.body.message), newSignature: two.sign(b.body.message) };

  // Different nonces, so the single-use check cannot separate these two: both
  // spend their own row and both reach the statement that moves the site.
  chain.alerts.length = 0;
  const door = env.DB.pauseBefore(/^UPDATE sites SET wallet/);
  const first = call(env, 'POST', '/api/site/payout', { token, body: bodyA });
  await door.reached;
  const second = await call(env, 'POST', '/api/site/payout', { token, body: bodyB });
  door.release();
  const firstDone = await first;

  const winners = [firstDone, second].filter((r) => r.status === 200);
  eq('only one of them wins', winners.length, 1);
  const row = env._db.prepare('SELECT wallet FROM sites WHERE slug = ?').get('ripple');
  eq('and the winner is the wallet the site is really paid at', row.wallet, winners[0].body.wallet);
  const loser = [firstDone, second].find((r) => r.status !== 200);
  eq('the other is told, not congratulated', loser.status, 409);

  // The alert is the only way I learn about this, so it must not name a wallet
  // the site is not actually paid at.
  const said = chain.alerts.join('\n');
  eq('I am told once', said.split('Payout wallet changed').length - 1, 1);
  ok('and it names the wallet that really won', said.indexOf(row.wallet) >= 0, said);
  const lost = row.wallet === one.address ? two.address : one.address;
  ok('and never the one that did not', said.indexOf(lost) < 0, said);
}

section('a payout change clears the other requests behind it');
{
  const held = signer();
  const one = signer();
  const two = signer();
  const env = freshEnv();
  await create(env, { wallet: held.address });
  const token = signIn(env, held.address);

  const a = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: one.address } });
  const b = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: two.address } });

  await call(env, 'POST', '/api/site/payout', {
    token, body: { nonce: a.body.nonce, oldSignature: held.sign(a.body.message), newSignature: one.sign(a.body.message) }
  });
  const left = env._db.prepare('SELECT COUNT(*) AS n FROM payout_nonces WHERE site_slug = ? AND used_at IS NULL').get('ripple');
  eq('nothing signable is left lying around', left.n, 0);

  const stale = await call(env, 'POST', '/api/site/payout', {
    token: signIn(env, one.address),
    body: { nonce: b.body.nonce, oldSignature: held.sign(b.body.message), newSignature: two.sign(b.body.message) }
  });
  ok('and the older signature is dead', stale.status >= 400, String(stale.status));
}

section('a creator is only asked to wait for something that ends');
{
  const held = signer();
  const moving = signer();
  const env = freshEnv();
  await create(env, { wallet: held.address });
  await setHours(env, held.address, { site: 'ripple', open: 7, close: 23, tz: 'America/New_York', days: [0, 1, 2, 3, 4, 5, 6] });
  await addService(env, held.address, { site: 'ripple', ref: 'hour', name: 'An hour', mode: 'slot', minutes: 60, price: 100 });
  const slots = (await call(env, 'GET', '/api/booking/slots?type=hour&site=ripple')).body.slots;
  const booking = await call(env, 'POST', '/api/booking/hold',
    { body: { type: 'hour', site: 'ripple', startsAt: slots[slots.length - 1].starts, name: 'Gone', contact: '@gone' } });
  const token = signIn(env, held.address);

  // A row from before the column, left behind in a state nothing ever clears.
  env._db.prepare("UPDATE bookings SET pay_to = NULL, status = 'expired' WHERE ref = ?").run(booking.body.ref);
  const notBlocked = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: moving.address } });
  eq('a lapsed order does not wall them in for ever', notBlocked.status, 200);

  // One somebody is actually on a payment screen for still does.
  env._db.prepare("UPDATE bookings SET status = 'held' WHERE ref = ?").run(booking.body.ref);
  const blocked = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: moving.address } });
  eq('but a live one does', blocked.status, 409);
  ok('and says how long that lasts', /20 minutes/.test(blocked.body.error || ''), blocked.body.error);
}

section('the old wallet can do nothing for the site afterwards');
{
  const held = signer();
  const moving = signer();
  const env = freshEnv();
  await create(env, { wallet: held.address });
  const oldToken = signIn(env, held.address);
  const started = await call(env, 'POST', '/api/site/payout/start',
    { token: oldToken, body: { site: 'ripple', newWallet: moving.address } });
  const msg = started.body.message;
  await call(env, 'POST', '/api/site/payout', {
    token: oldToken, body: { nonce: started.body.nonce, oldSignature: held.sign(msg), newSignature: moving.sign(msg) }
  });

  // The same token, never signed out. It has to stop working for this site on
  // its own, because nobody revokes it.
  const svc = await call(env, 'POST', '/api/site/services',
    { token: oldToken, body: { site: 'ripple', ref: 'sneak', name: 'Sneak', mode: 'async', price: 1 } });
  ok('it cannot add a service', svc.status >= 400, String(svc.status));
  const hrs = await call(env, 'POST', '/api/site/hours',
    { token: oldToken, body: { site: 'ripple', open: 1, close: 2, tz: 'America/New_York', days: [1] } });
  ok('or change the opening hours', hrs.status >= 400, String(hrs.status));
  const again = await call(env, 'POST', '/api/site/payout/start',
    { token: oldToken, body: { site: 'ripple', newWallet: signer().address } });
  ok('or move the money again', again.status >= 400, String(again.status));
}

section('a payout change nobody should be able to start');
{
  const held = signer();
  const moving = signer();
  const env = freshEnv();
  await create(env, { wallet: held.address });

  const stranger = await call(env, 'POST', '/api/site/payout/start',
    { token: signIn(env, wallet(9001)), body: { site: 'ripple', newWallet: moving.address } });
  ok('somebody else cannot', stranger.status >= 400, String(stranger.status));

  const signedOut = await call(env, 'POST', '/api/site/payout/start',
    { token: null, body: { site: 'ripple', newWallet: moving.address } });
  eq('and nor can a stranger with no session', signedOut.status, 401);

  const token = signIn(env, held.address);
  const same = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: held.address } });
  eq('moving it to where it already is is refused', same.status, 400);

  const nowhere = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: offCurveAddress() } });
  eq('an address with no key behind it is refused', nowhere.status, 400);
  ok('and says why', /sign for itself/.test(nowhere.body.error || ''), nowhere.body.error);

  const nonsense = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: 'not-a-wallet' } });
  eq('and so is nonsense', nonsense.status, 400);
}

section('a payout request does not wait around');
{
  const held = signer();
  const moving = signer();
  const env = freshEnv();
  await create(env, { wallet: held.address });
  const token = signIn(env, held.address);

  const started = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: moving.address } });
  const msg = started.body.message;
  advance(11 * 60000);
  const late = await call(env, 'POST', '/api/site/payout', {
    token, body: { nonce: started.body.nonce, oldSignature: held.sign(msg), newSignature: moving.sign(msg) }
  });
  eq('an hour later is too late', late.status, 401);
  const row = env._db.prepare('SELECT wallet FROM sites WHERE slug = ?').get('ripple');
  eq('and nothing moved', row.wallet, held.address);
}

section('a customer part-way through paying holds the payout wallet still');
{
  const held = signer();
  const moving = signer();
  const env = freshEnv();
  await create(env, { wallet: held.address });
  await setHours(env, held.address, { site: 'ripple', open: 7, close: 23, tz: 'America/New_York', days: [0, 1, 2, 3, 4, 5, 6] });
  await addService(env, held.address, { site: 'ripple', ref: 'hour', name: 'An hour', mode: 'slot', minutes: 60, price: 100 });
  const slots = (await call(env, 'GET', '/api/booking/slots?type=hour&site=ripple')).body.slots;
  const booking = await call(env, 'POST', '/api/booking/hold',
    { body: { type: 'hour', site: 'ripple', startsAt: slots[0].starts, name: 'Mid', contact: '@mid' } });
  eq('somebody is holding a time', booking.status, 200);

  // Force the row back to how it looked before pay_to existed: those are the
  // only rows that settle against whatever the wallet is at the time.
  env._db.prepare('UPDATE bookings SET pay_to = NULL WHERE ref = ?').run(booking.body.ref);

  const token = signIn(env, held.address);
  const blocked = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: moving.address } });
  eq('the change waits for them', blocked.status, 409);
  ok('and says how many', blocked.body.outstanding >= 1, JSON.stringify(blocked.body));

  // Once that row knows its own payee, there is nothing left to protect.
  env._db.prepare('UPDATE bookings SET pay_to = ? WHERE ref = ?').run(held.address, booking.body.ref);
  const allowed = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: moving.address } });
  eq('then it may go ahead', allowed.status, 200);
}

section('a customer pays the address they were shown, not the one in force later');
{
  const held = signer();
  const moving = signer();
  const env = freshEnv();
  await create(env, { wallet: held.address });
  await setHours(env, held.address, { site: 'ripple', open: 7, close: 23, tz: 'America/New_York', days: [0, 1, 2, 3, 4, 5, 6] });
  await addService(env, held.address, { site: 'ripple', ref: 'hour', name: 'An hour', mode: 'slot', minutes: 60, price: 100 });
  const slots = (await call(env, 'GET', '/api/booking/slots?type=hour&site=ripple')).body.slots;
  const booking = await call(env, 'POST', '/api/booking/hold',
    { body: { type: 'hour', site: 'ripple', startsAt: slots[0].starts, name: 'Quoted', contact: '@quoted' } });

  // The wallet moves while they are still at the payment screen.
  env._db.prepare('UPDATE sites SET wallet = ? WHERE slug = ?').run(moving.address, 'ripple');

  pay({ from: wallet(702), usdc: booking.body.usdc, reference: booking.body.reference, to: held.address });
  const watched = await call(env, 'GET', '/api/booking/watch?ref=' + booking.body.ref);
  eq('paying the quoted address still books it', watched.body.status, 'paid');
}


section('a seller cannot leave a tap running into their own wallet');
{
  // The whole point of the handover hold is that a stolen owner wallet cannot
  // redirect the money as its next step. The mirror of it: a change the OLD
  // owner signed must not come into effect after the site has changed hands,
  // or selling a site hands over the shop and keeps the till.
  const owner = signer();
  const heir = signer();
  const keep = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  // A payout wallet already in place, so the seller's next request waits its
  // day rather than applying at once -- which is exactly the window they
  // would be exploiting.
  await setPayee(env, owner, 'ripple', signer());

  const sneak = await setPayee(env, owner, 'ripple', keep);
  eq('the old owner queues a change to their own wallet', sneak.done.status, 200);
  ok('and it is waiting, not done', sneak.done.body.effectiveAt > 0, JSON.stringify(sneak.done.body));

  const token = signIn(env, owner.address);
  const started = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: heir.address } });
  const msg = started.body.message;
  const handed = await call(env, 'POST', '/api/site/payout', {
    token, body: { nonce: started.body.nonce, oldSignature: owner.sign(msg), newSignature: heir.sign(msg) }
  });
  eq('then sells the site', handed.status, 200);

  const dropped = env._db.prepare(
    'SELECT cancelled_at FROM payout_changes WHERE site_slug = ?'
  ).get('ripple');
  ok('the waiting change is cancelled by the handover', !!dropped.cancelled_at, JSON.stringify(dropped));

  advance(25 * HOUR);
  await runScheduled(env);
  const row = env._db.prepare('SELECT wallet, payout_wallet FROM sites WHERE slug = ?').get('ripple');
  eq('the new owner still owns it', row.wallet, heir.address);
  ok('and the seller is not being paid', row.payout_wallet !== keep.address, String(row.payout_wallet));
}

section('a waiting change the handover somehow missed still does not apply');
{
  // The backstop for the test above. The handover clears waiting changes, but
  // the apply step must not take a change on trust either: it binds the
  // requester to the site's CURRENT owner in the same statement that marks it
  // applied. Here the cancellation is undone by hand, which is the state any
  // future route that forgets to clear would leave behind.
  const owner = signer();
  const heir = signer();
  const keep = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  await setPayee(env, owner, 'ripple', signer());
  await setPayee(env, owner, 'ripple', keep);

  const token = signIn(env, owner.address);
  const started = await call(env, 'POST', '/api/site/payout/start',
    { token, body: { site: 'ripple', newWallet: heir.address } });
  const msg = started.body.message;
  await call(env, 'POST', '/api/site/payout', {
    token, body: { nonce: started.body.nonce, oldSignature: owner.sign(msg), newSignature: heir.sign(msg) }
  });
  // Put the seller's change back exactly as it was before the handover.
  env._db.prepare('UPDATE payout_changes SET cancelled_at = NULL WHERE site_slug = ?').run('ripple');

  advance(25 * HOUR);
  await runScheduled(env);
  const row = env._db.prepare('SELECT payout_wallet FROM sites WHERE slug = ?').get('ripple');
  ok('the apply step refuses it on its own', row.payout_wallet !== keep.address, String(row.payout_wallet));
  const after = env._db.prepare('SELECT applied_at, cancelled_at FROM payout_changes WHERE site_slug = ?').get('ripple');
  ok('and does not leave it to be retried for ever', !!after.cancelled_at, JSON.stringify(after));
  ok('nor records it as applied', !after.applied_at, JSON.stringify(after));
}

section('only one payout change can be waiting at a time');
{
  const owner = signer();
  const a = signer();
  const b = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  await setPayee(env, owner, 'ripple', signer());

  const first = await setPayee(env, owner, 'ripple', a);
  eq('the first one is queued', first.done.status, 200);

  // Both requests started before either was signed, which is what gets past a
  // read-then-write check at /payee/start.
  const token = signIn(env, owner.address);
  const startedB = await call(env, 'POST', '/api/site/payee/start',
    { token, body: { site: 'ripple', payoutWallet: b.address } });
  eq('a second cannot even be started', startedB.status, 409);
}

section('two payout changes signed at the same instant');
{
  const owner = signer();
  const a = signer();
  const b = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  await setPayee(env, owner, 'ripple', signer());

  const token = signIn(env, owner.address);
  // Two nonces raised before either is spent: the read at /payee/start cannot
  // see a change that has not been inserted yet, so both get this far.
  const s1 = await call(env, 'POST', '/api/site/payee/start',
    { token, body: { site: 'ripple', payoutWallet: a.address } });
  env._db.prepare('DELETE FROM payout_changes WHERE site_slug = ?').run('ripple');
  const s2 = await call(env, 'POST', '/api/site/payee/start',
    { token, body: { site: 'ripple', payoutWallet: b.address } });
  eq('both requests are raised', s1.status + s2.status, 400);

  const d1 = await call(env, 'POST', '/api/site/payee', {
    token, body: { nonce: s1.body.nonce, ownerSignature: owner.sign(s1.body.message), payoutSignature: a.sign(s1.body.message) }
  });
  const d2 = await call(env, 'POST', '/api/site/payee', {
    token, body: { nonce: s2.body.nonce, ownerSignature: owner.sign(s2.body.message), payoutSignature: b.sign(s2.body.message) }
  });
  eq('the first is queued', d1.status, 200);
  eq('and the second is refused rather than queued beside it', d2.status, 409);

  const waiting = env._db.prepare(
    'SELECT COUNT(*) AS n FROM payout_changes WHERE site_slug = ? AND applied_at IS NULL AND cancelled_at IS NULL'
  ).get('ripple');
  eq('exactly one is waiting', waiting.n, 1);
}

section('cancelling stops every waiting change, not the first one it finds');
{
  const owner = signer();
  const a = signer();
  const b = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  await setPayee(env, owner, 'ripple', signer());
  await setPayee(env, owner, 'ripple', a);

  // The index is dropped for exactly as long as it takes to put a second
  // waiting row in. That row cannot occur while the index is there, which is
  // the point -- this is checking the second line of defence, so that if the
  // index is ever dropped or the state arrives by some route nobody has
  // thought of, cancel still stops everything. Stopping only the row the read
  // returned is how somebody presses the button, sees it succeed, and is
  // redirected anyway.
  env._db.prepare('DROP INDEX idx_payout_changes_one_waiting').run();
  env._db.prepare(
    'INSERT INTO payout_changes (id, site_slug, new_wallet, requested_by, effective_at, created_at) ' +
    'VALUES (?, ?, ?, ?, ?, ?)'
  ).run('pc_forced', 'ripple', b.address, owner.address, Date.now() + 1000, Date.now());
  // Not put back: this env is this test's own, and with two waiting rows in
  // it the index could not be created anyway -- which is itself the proof
  // that the state being checked here cannot arise while it exists.

  const stop = await call(env, 'POST', '/api/site/payee/cancel',
    { token: signIn(env, owner.address), body: { site: 'ripple' } });
  eq('the owner stops it', stop.status, 200);
  const left = env._db.prepare(
    'SELECT COUNT(*) AS n FROM payout_changes WHERE site_slug = ? AND applied_at IS NULL AND cancelled_at IS NULL'
  ).get('ripple');
  eq('and nothing is left running', left.n, 0);

  advance(25 * HOUR);
  await runScheduled(env);
  const row = env._db.prepare('SELECT payout_wallet FROM sites WHERE slug = ?').get('ripple');
  ok('neither of them gets the money', row.payout_wallet !== a.address && row.payout_wallet !== b.address,
    String(row.payout_wallet));
}

section('a payout wallet cannot block its replacement for ever');
{
  // The dispute this cannot resolve on its own: either the owner is trying to
  // move away from a wallet they no longer control, or somebody holding the
  // payout wallet is cancelling every replacement to keep the income. Nothing
  // here can tell which. So the second attempt waits for a person instead of
  // letting whoever repeats themselves win.
  const owner = signer();
  const thief = signer();
  const safe = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  await setPayee(env, owner, 'ripple', thief);

  const first = await setPayee(env, owner, 'ripple', safe);
  eq('the owner asks to move away', first.done.status, 200);

  const stop = await call(env, 'POST', '/api/site/payee/cancel',
    { token: signIn(env, thief.address), body: { site: 'ripple' } });
  eq('the payout wallet stops it', stop.status, 200);

  const again = await setPayee(env, owner, 'ripple', safe);
  eq('the owner may ask again', again.done.status, 200);
  eq('but it is held rather than queued', again.done.body.held, true);
  eq('and no clock is given for it', again.done.body.effectiveAt, null);

  advance(30 * HOUR);
  await runScheduled(env);
  const row = env._db.prepare('SELECT payout_wallet FROM sites WHERE slug = ?').get('ripple');
  eq('so waiting it out changes nothing', row.payout_wallet, thief.address);
}

section('an owner can shut their own till while that is sorted out');
{
  const owner = signer();
  const thief = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  await setHours(env, owner.address,
    { site: 'ripple', open: 7, close: 23, tz: 'America/New_York', days: [0, 1, 2, 3, 4, 5, 6] });
  await addService(env, owner.address,
    { site: 'ripple', ref: 'hour', name: 'An hour with them', mode: 'slot', minutes: 60, price: 100 });
  await setPayee(env, owner, 'ripple', thief);

  const slot = (await call(env, 'GET', '/api/booking/slots?type=hour&site=ripple')).body.slots[0].starts;
  const paused = await call(env, 'POST', '/api/site/pause',
    { token: signIn(env, owner.address), body: { site: 'ripple', paused: true } });
  eq('the owner pauses payments', paused.status, 200);

  const held = await call(env, 'POST', '/api/booking/hold', {
    body: { site: 'ripple', type: 'hour', startsAt: slot, name: 'Someone', contact: 'a@b.co' }
  });
  eq('and nothing new can be ordered', held.status, 503);

  const back = await call(env, 'POST', '/api/site/pause',
    { token: signIn(env, owner.address), body: { site: 'ripple', paused: false } });
  eq('the owner can open again', back.status, 200);
  const held2 = await call(env, 'POST', '/api/booking/hold', {
    body: { site: 'ripple', type: 'hour', startsAt: slot, name: 'Someone', contact: 'a@b.co' }
  });
  eq('and the shop takes orders', held2.status, 200);
}

section('the wallet being paid cannot shut the shop');
{
  const owner = signer();
  const purse = signer();
  const env = freshEnv();
  await create(env, { wallet: owner.address });
  await setPayee(env, owner, 'ripple', purse);

  const theirs = await call(env, 'POST', '/api/site/pause',
    { token: signIn(env, purse.address), body: { site: 'ripple', paused: true } });
  eq('a wallet that only receives money is refused', theirs.status, 404);
  const row = env._db.prepare('SELECT payments_paused_at FROM sites WHERE slug = ?').get('ripple');
  ok('and the site is still open', !row.payments_paused_at, String(row.payments_paused_at));

  const mine = await call(env, 'POST', '/api/site/pause',
    { token: signIn(env, owner.address), body: { site: 'ripple', paused: true } });
  eq('while the owner may', mine.status, 200);
}

section('Needs attention lists what is waiting, and only that');
{
  // The design's rule is that only a deadline or a person waiting belongs
  // here, because a list that cries wolf stops being read. These assertions
  // are mostly about what is NOT on the list.
  const env = freshEnv();
  await create(env, {});
  const token = signIn(env, CREATOR);
  const now = Date.now();
  const DAY = 24 * HOUR;

  // A real service row, so the list is tested naming it rather than falling
  // back to its id.
  await call(env, 'POST', '/api/site/services', {
    token, body: { site: 'ripple', ref: 'intro', name: 'Intro call', mode: 'slot', minutes: 30, price: 100 },
  });

  let n = 0;
  const booking = (o) => {
    n += 1;
    env._db.prepare(
      'INSERT INTO bookings (ref, wallet, type_id, mode, starts_at, minutes, base_usd, rush_pct, ' +
      'discount_pct, total_usd, status, name, contact, brief, created_at, site_slug, time_confirmed_at) ' +
      'VALUES (?, ?, ?, ?, ?, 30, 100, 0, 0, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run('bk' + n, o.wallet || null, o.type || 'intro', o.mode, o.startsAt || null,
      o.total === undefined ? 100 : o.total, o.status, o.who || 'Ada',
      o.contact === undefined ? 'ada@example.com' : o.contact, o.brief || null,
      o.created || now, o.site === undefined ? 'ripple' : o.site, o.agreed || null);
    return 'bk' + n;
  };

  const list = async () => (await call(env, 'GET', '/api/site/attention?site=ripple', { token })).body;

  const enquiry = booking({ mode: 'enquiry', status: 'enquiry', total: 0, created: now - 2 * DAY,
    brief: 'Can you speak at our thing in March?' });
  const work = booking({ mode: 'async', status: 'paid' });
  // A time the creator has already agreed, two days out: the reminder.
  const soon = booking({ mode: 'slot', status: 'confirmed', startsAt: now + 6 * HOUR,
    agreed: now - HOUR });
  // A time nobody has agreed to yet, three weeks out. A booking is never
  // refused for clashing, so this is a person waiting however far off it is.
  const unagreed = booking({ mode: 'slot', status: 'confirmed', startsAt: now + 20 * DAY });

  // Each of these is a thing a creator might think belongs here and does not.
  booking({ mode: 'slot', status: 'confirmed', startsAt: now + 20 * DAY, agreed: now - HOUR });
  booking({ mode: 'slot', status: 'held', startsAt: now + 6 * HOUR });
  booking({ mode: 'async', status: 'expired' });
  booking({ mode: 'async', status: 'refund' });
  booking({ mode: 'slot', status: 'confirmed', startsAt: now - 3 * HOUR });
  // Somebody else's storefront.
  booking({ mode: 'enquiry', status: 'enquiry', total: 0, site: 'elsewhere' });

  const first = await list();
  eq('four things are waiting, and only four', first.items.length, 4);
  const refs = first.items.map((i) => i.ref);
  ok('the unanswered question is one', refs.includes(enquiry), refs.join(','));
  ok('the paid work nobody has done is another', refs.includes(work), refs.join(','));
  ok('the hour that is nearly here', refs.includes(soon), refs.join(','));
  ok('and the time nobody has agreed to yet', refs.includes(unagreed), refs.join(','));

  const kinds = {};
  for (const i of first.items) kinds[i.ref] = i.kind;
  eq('an enquiry is named as one', kinds[enquiry], 'enquiry');
  eq('paid work is named as work', kinds[work], 'work');
  eq('an agreed hour that is nearly here is named as soon', kinds[soon], 'soon');
  eq('an unagreed time is named as one to confirm', kinds[unagreed], 'confirm');
  eq('and the service is named, not its id',
    first.items.find((i) => i.ref === work).service, 'Intro call');

  // How to answer them, which is the whole point of knowing they are there.
  const ask = first.items.find((i) => i.ref === enquiry);
  eq('the way to reach them comes with it', ask.contact, 'ada@example.com');
  eq('and what they actually asked', ask.brief, 'Can you speak at our thing in March?');

  // What it refuses to count, stated as assertions rather than left implied.
  ok('an agreed time three weeks out is in the diary, not on this list',
    !refs.includes('bk5'), refs.join(','));
  ok('an unpaid hold is not a person waiting on the creator', !refs.includes('bk6'), refs.join(','));
  ok('expired work is not waiting on anybody', !refs.includes('bk7'), refs.join(','));
  ok('nor is a refund', !refs.includes('bk8'), refs.join(','));
  ok('an hour that has already passed is not coming', !refs.includes('bk9'), refs.join(','));
  ok("and another storefront's enquiry is theirs, not this creator's",
    !refs.includes('bk10'), refs.join(','));

  // Marking one done is the only way anything leaves.
  const done = (ref, who) => call(env, 'POST', '/api/site/attention/done',
    { token: who === undefined ? token : who, body: { site: 'ripple', ref: ref } });
  eq('a stranger cannot clear a creator\'s list', (await done(enquiry, signIn(env, wallet(77)))).status, 404);
  eq('nor can somebody signed out', (await done(enquiry, null)).status, 401);
  eq("and a ref from another storefront is not theirs to clear", (await done('bk10')).status, 404);
  eq('the owner can', (await done(enquiry)).status, 200);
  eq('and it is gone from the list', (await list()).items.length, 3);
  eq('clearing the same one twice is refused rather than silently fine',
    (await done(enquiry)).status, 404);

  // Reading it at all is the owner's alone.
  eq('a stranger cannot read the list',
    (await call(env, 'GET', '/api/site/attention?site=ripple', { token: signIn(env, wallet(78)) })).status, 404);
  eq('nor can somebody signed out',
    (await call(env, 'GET', '/api/site/attention?site=ripple', { token: null })).status, 401);
}

section('agreeing a time, and being able to take either mark back');
{
  const env = freshEnv();
  await create(env, {});
  const token = signIn(env, CREATOR);
  const now = Date.now();
  const DAY = 24 * HOUR;
  const put = (ref, startsIn) => env._db.prepare(
    'INSERT INTO bookings (ref, type_id, mode, starts_at, minutes, base_usd, rush_pct, discount_pct, ' +
    "total_usd, status, name, created_at, site_slug) " +
    "VALUES (?, 'intro', 'slot', ?, 30, 100, 0, 0, 100, 'paid', 'Ada', ?, 'ripple')"
  ).run(ref, now + startsIn, now);

  const list = async () => (await call(env, 'GET', '/api/site/attention?site=ripple', { token })).body;
  const kindOf = async (ref) => {
    const hit = (await list()).items.find((i) => i.ref === ref);
    return hit ? hit.kind : null;
  };
  const confirm = (ref, opts = {}) => call(env, 'POST', '/api/site/attention/confirm', {
    token: opts.token === undefined ? token : opts.token,
    body: { site: opts.site || 'ripple', ref: ref, undo: opts.undo || false },
  });

  put('far', 20 * DAY);
  put('near', 6 * HOUR);

  eq('a time nobody agreed to asks to be confirmed', await kindOf('far'), 'confirm');
  eq('the owner can agree it', (await confirm('far')).status, 200);
  eq('and it leaves the list', await kindOf('far'), null);
  eq('agreeing twice is refused rather than silently fine', (await confirm('far')).status, 404);

  // The reason it is its own field: agreeing a time in January must not also
  // dismiss the reminder two days before it, which is a different job.
  eq('a near time still asks to be confirmed first', await kindOf('near'), 'confirm');
  eq('agreeing it', (await confirm('near')).status, 200);
  eq('turns it into the reminder rather than removing it', await kindOf('near'), 'soon');

  // And the two marks are genuinely separate.
  const done = (ref, undo) => call(env, 'POST', '/api/site/attention/done',
    { token, body: { site: 'ripple', ref: ref, undo: undo || false } });
  eq('the reminder can then be cleared', (await done('near')).status, 200);
  eq('which empties the list', (await list()).items.length, 0);
  eq('clearing it did not un-agree the time',
    (await confirm('near')).status, 404);

  // Taking a mark back, which the comment promises and now the code does.
  eq('clearing can be undone', (await done('near', true)).status, 200);
  eq('and the reminder comes back as the reminder', await kindOf('near'), 'soon');
  eq('undoing twice is refused', (await done('near', true)).status, 404);
  eq('agreeing can be undone too', (await confirm('far', { undo: true })).status, 200);
  eq('and it asks to be confirmed again', await kindOf('far'), 'confirm');

  // Neither mark is anybody else's to move. The site scope on the write is
  // what stops a creator naming their own site and somebody else's booking.
  env._db.prepare(
    'INSERT INTO bookings (ref, type_id, mode, starts_at, minutes, base_usd, rush_pct, discount_pct, ' +
    "total_usd, status, name, created_at, site_slug) " +
    "VALUES ('theirs', 'intro', 'slot', ?, 30, 100, 0, 0, 100, 'paid', 'Bo', ?, 'elsewhere')"
  ).run(now + 20 * DAY, now);
  eq("another storefront's booking cannot be agreed from this one",
    (await confirm('theirs')).status, 404);
  eq('nor can it be un-agreed', (await confirm('theirs', { undo: true })).status, 404);

  eq('a stranger cannot agree a time for somebody',
    (await confirm('far', { token: signIn(env, wallet(81)) })).status, 404);
  eq('nor can somebody signed out', (await confirm('far', { token: null })).status, 401);
  eq('and a ref with no site named is refused',
    (await call(env, 'POST', '/api/site/attention/confirm',
      { token, body: { ref: 'far' } })).status, 400);
}

section('a paused till and a waiting payout change are on the list too');
{
  // Neither has a person waiting, but both cost a creator money every hour
  // they are forgotten, which is the same test.
  const env = freshEnv();
  await create(env, {});
  const token = signIn(env, CREATOR);
  const at = async () => (await call(env, 'GET', '/api/site/attention?site=ripple', { token })).body;

  const quiet = await at();
  eq('nothing is wrong to begin with', quiet.paymentsPaused, false);
  eq('and nothing is waiting to move', quiet.payoutChange, null);

  await call(env, 'POST', '/api/site/pause', { token, body: { site: 'ripple', paused: true } });
  eq('a stopped till shows here', (await at()).paymentsPaused, true);

  env._db.prepare(
    'INSERT INTO payout_changes (id, site_slug, new_wallet, requested_by, effective_at, created_at) ' +
    'VALUES (?, ?, ?, ?, ?, ?)'
  ).run('pc1', 'ripple', wallet(55), CREATOR, Date.now() + 24 * HOUR, Date.now());
  const withChange = await at();
  eq('so does a payout change that has not landed yet', withChange.payoutChange.to, wallet(55));
  ok('with when it lands', withChange.payoutChange.effectiveAt > Date.now(),
    String(withChange.payoutChange.effectiveAt));
}

section('Earnings count money that arrived, and nothing else');
{
  const env = freshEnv();
  await create(env, {});
  const token = signIn(env, CREATOR);
  await call(env, 'POST', '/api/site/hours', {
    token, body: { site: 'ripple', tz: 'America/New_York', open: 9, close: 18, days: [1, 2, 3, 4, 5] },
  });

  // Mid-November in New York, so a month either side is unambiguous.
  const nov = Date.UTC(2026, 10, 15, 17, 0, 0);
  const paid = (o) => env._db.prepare(
    'INSERT INTO bookings (ref, type_id, mode, minutes, base_usd, rush_pct, discount_pct, ' +
    'total_usd, status, created_at, paid_at, site_slug) VALUES (?, ?, ?, 30, ?, 0, 0, ?, ?, ?, ?, ?)'
  ).run(o.ref, 'intro', 'slot', o.usd, o.usd, o.status || 'paid',
    (o.at || nov) - HOUR, o.paidAt === null ? null : (o.at || nov),
    o.site === undefined ? 'ripple' : o.site);

  const ad = (ref, usd, at, status) => env._db.prepare(
    'INSERT INTO banner_bookings (ref, weeks, starts_at, ends_at, total_usd, status, created_at, paid_at, site_slug) ' +
    'VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?)'
  ).run(ref, at, at + 7 * 24 * HOUR, usd, status || 'paid', at - HOUR, at, 'ripple');

  paid({ ref: 'e1', usd: 150 });
  paid({ ref: 'e2', usd: 250, status: 'confirmed' });
  ad('a1', 400, nov);

  // Each of these is money that did not arrive, or did not arrive here.
  paid({ ref: 'e3', usd: 999, status: 'held', paidAt: null });
  paid({ ref: 'e4', usd: 999, status: 'expired', paidAt: null });
  paid({ ref: 'e5', usd: 999, status: 'refund' });
  paid({ ref: 'e6', usd: 999, site: 'elsewhere' });
  paid({ ref: 'e7', usd: 999, at: Date.UTC(2026, 9, 15, 17, 0, 0) });
  paid({ ref: 'e8', usd: 999, at: Date.UTC(2026, 11, 15, 17, 0, 0) });

  // A bundle: the money is on its own row, and the sessions redeemed out of
  // it are written at zero. Leaving bundles out loses the largest sale a
  // creator makes; counting the redemptions as well would bill it twice.
  env._db.prepare(
    'INSERT INTO bundles (ref, bundle_id, type_id, qty, base_usd, discount_pct, total_usd, ' +
    "status, created_at, paid_at, site_slug) VALUES ('bu1', 'five', 'intro', 5, 750, 20, 600, " +
    "'paid', ?, ?, 'ripple')"
  ).run(nov - HOUR, nov);
  // Two sessions already taken out of it, priced at zero as the real path does.
  for (const r of ['red1', 'red2']) {
    env._db.prepare(
      'INSERT INTO bookings (ref, type_id, mode, minutes, base_usd, rush_pct, discount_pct, ' +
      "total_usd, status, created_at, site_slug, bundle_ref) " +
      "VALUES (?, 'intro', 'slot', 30, 0, 0, 0, 0, 'confirmed', ?, 'ripple', 'bu1')"
    ).run(r, nov);
  }

  // A wishlist gift: the goods are SP3ND's money, the fee is the creator's.
  env._db.prepare(
    'INSERT INTO wishlist_claims (id, item_id, site_slug, buyer_profile, status, total_cents, ' +
    "fee_cents, created_at, updated_at) VALUES ('wc1', 'i1', 'ripple', 'p1', 'paid', 12000, 600, ?, ?)"
  ).run(nov - HOUR, nov);
  // One that nobody has paid for.
  env._db.prepare(
    'INSERT INTO wishlist_claims (id, item_id, site_slug, buyer_profile, status, total_cents, ' +
    "fee_cents, created_at, updated_at) VALUES ('wc2', 'i2', 'ripple', 'p1', 'quoted', 9900, 495, ?, ?)"
  ).run(nov - HOUR, nov);
  // One paid on somebody else's storefront.
  env._db.prepare(
    'INSERT INTO wishlist_claims (id, item_id, site_slug, buyer_profile, status, total_cents, ' +
    "fee_cents, created_at, updated_at) VALUES ('wc3', 'i3', 'elsewhere', 'p1', 'paid', 50000, 2500, ?, ?)"
  ).run(nov - HOUR, nov);

  const got = await call(env, 'GET', '/api/site/earnings?site=ripple&month=2026-11', { token });
  eq('the month totals what actually arrived', got.body.total, 1406);
  eq('and counts the payments behind it', got.body.payments, 5);
  const by0 = {};
  for (const l of got.body.lines) by0[l.id] = l;
  eq('the bundle is counted once, at what was paid for it', by0.bundles.usd, 600);
  eq('and the sessions redeemed out of it are not a second sale', by0.bundles.count, 1);
  ok('nor do they inflate the bookings count',
    by0.bookings.count === 2, String(by0.bookings.count));
  eq('only the creator\'s cut of a gift is theirs', by0.gifts.usd, 6);
  eq('and an unpaid gift is not income', by0.gifts.count, 1);
  const by = {};
  for (const l of got.body.lines) by[l.id] = l;
  eq('bookings are their own line', by.bookings.usd, 400);
  eq('with how many', by.bookings.count, 2);
  eq('so is the ad slot', by.ads.usd, 400);
  eq('read in the creator\'s own timezone', got.body.tz, 'America/New_York');

  // What it refuses to count, each as its own assertion.
  eq('held, expired, refunded and other-month money are all absent',
    by.bookings.usd, 400);
  eq('a month with nothing in it says nothing, not a guess',
    (await call(env, 'GET', '/api/site/earnings?site=ripple&month=2026-09', { token })).body.total, 0);
  eq('September counts no payments either',
    (await call(env, 'GET', '/api/site/earnings?site=ripple&month=2026-09', { token })).body.payments, 0);
  eq('October sees only October',
    (await call(env, 'GET', '/api/site/earnings?site=ripple&month=2026-10', { token })).body.total, 999);
  eq('and December only December',
    (await call(env, 'GET', '/api/site/earnings?site=ripple&month=2026-12', { token })).body.total, 999);

  // The cut is reported as what we really take, which is nothing.
  eq('our cut is the real figure, not the policy one', got.body.ourCut, 0);

  // And the two we cannot count say so by name.
  const missing = got.body.notCounted.map((n) => n.id).sort().join(',');
  eq('the two we cannot count are named', missing, 'cleanup,swaps');
  ok('each says why, since a blank looks the same as nothing earned',
    got.body.notCounted.every((n) => typeof n.why === 'string' && n.why.length > 8),
    JSON.stringify(got.body.notCounted));

  // The books are the owner's alone.
  eq('a stranger cannot read them',
    (await call(env, 'GET', '/api/site/earnings?site=ripple&month=2026-11',
      { token: signIn(env, wallet(79)) })).status, 404);
  eq('nor can somebody signed out',
    (await call(env, 'GET', '/api/site/earnings?site=ripple&month=2026-11', { token: null })).status, 401);
  eq('a month that is not a month is refused',
    (await call(env, 'GET', '/api/site/earnings?site=ripple&month=2026-13', { token })).status, 400);
}

section('a site that changed hands does not hand over its takings');
{
  // The money paid before a handover went to the previous owner's wallet.
  // Showing it to the new one under "paid to your wallet" would be false, so
  // the month starts at the handover and the page is told it was cut short.
  const env = freshEnv();
  await create(env, {});
  const token = signIn(env, CREATOR);
  await call(env, 'POST', '/api/site/hours', {
    token, body: { site: 'ripple', tz: 'America/New_York', open: 9, close: 18, days: [1, 2, 3, 4, 5] },
  });

  const early = Date.UTC(2026, 10, 5, 17, 0, 0);
  const handover = Date.UTC(2026, 10, 10, 17, 0, 0);
  const later = Date.UTC(2026, 10, 20, 17, 0, 0);
  const paid = (ref, at, usd) => env._db.prepare(
    'INSERT INTO bookings (ref, type_id, mode, minutes, base_usd, rush_pct, discount_pct, ' +
    "total_usd, status, created_at, paid_at, site_slug) " +
    "VALUES (?, 'intro', 'slot', 30, ?, 0, 0, ?, 'paid', ?, ?, 'ripple')"
  ).run(ref, usd, usd, at - HOUR, at);
  paid('before', early, 500);
  paid('after', later, 120);

  const whole = await call(env, 'GET', '/api/site/earnings?site=ripple&month=2026-11', { token });
  eq('with no handover the whole month is theirs', whole.body.total, 620);
  eq('and nothing says otherwise', whole.body.ownedSince, null);

  env._db.prepare('UPDATE sites SET owner_changed_at = ? WHERE slug = ?').run(handover, 'ripple');
  const mine = await call(env, 'GET', '/api/site/earnings?site=ripple&month=2026-11', { token });
  eq('after a handover only what came in since is counted', mine.body.total, 120);
  eq('and only those payments', mine.body.payments, 1);
  eq('with the date the page needs to explain it', mine.body.ownedSince, handover);

  // A month entirely before the handover is nothing of theirs, and says so.
  const old = await call(env, 'GET', '/api/site/earnings?site=ripple&month=2026-10', { token });
  eq('a month before they owned it shows nothing', old.body.total, 0);
  eq('and is marked as cut short rather than looking empty', old.body.ownedSince, handover);

  // A month wholly after is their whole month, with no caveat to make.
  const after = await call(env, 'GET', '/api/site/earnings?site=ripple&month=2026-12', { token });
  eq('a month they owned throughout needs no caveat', after.body.ownedSince, null);
}

section('a month that loses an hour to the clocks still has every payment in it');
{
  // The hour the clocks go forward is why the month edges are corrected rather
  // than computed from one offset: get it wrong and a payment in that hour
  // falls into neither month, or into both.
  const env = freshEnv();
  await create(env, {});
  const token = signIn(env, CREATOR);
  await call(env, 'POST', '/api/site/hours', {
    token, body: { site: 'ripple', tz: 'America/New_York', open: 9, close: 18, days: [1, 2, 3, 4, 5] },
  });

  // 1 March 2027, 00:30 in New York, which is still winter time there.
  const firstMinute = Date.UTC(2027, 2, 1, 5, 30, 0);
  // 28 February 2027, 23:30 in New York: the month before, by half an hour.
  const lastMinute = Date.UTC(2027, 2, 1, 4, 30, 0);
  const put = (ref, at) => env._db.prepare(
    'INSERT INTO bookings (ref, type_id, mode, minutes, base_usd, rush_pct, discount_pct, ' +
    "total_usd, status, created_at, paid_at, site_slug) VALUES (?, 'intro', 'slot', 30, 100, 0, 0, 100, 'paid', ?, ?, 'ripple')"
  ).run(ref, at - HOUR, at);
  put('m1', firstMinute);
  put('m2', lastMinute);

  const mar = await call(env, 'GET', '/api/site/earnings?site=ripple&month=2027-03', { token });
  const feb = await call(env, 'GET', '/api/site/earnings?site=ripple&month=2027-02', { token });
  eq('the first half-hour of March is in March', mar.body.total, 100);
  eq('the last half-hour of February is in February', feb.body.total, 100);
  eq('and neither month claims the other\'s', mar.body.payments + feb.body.payments, 2);
}

section('a domain the creator already owns');
{
  // The flow used to accept only an UNREGISTERED domain, which is the one
  // thing a creator's own domain never is: it told them their own name
  // belonged to somebody else and left Next disabled. `own=1` asks the
  // question the creator is actually answering.
  const env = freshEnv();
  chain.rdap = registries;
  const own = (n) => call(env, 'GET', '/api/launch/domain?own=1&name=' + encodeURIComponent(n));

  eq('a domain they own reads as registered, not as a problem',
    (await own('taken.com')).body.status, 'registered');
  eq('and that is not an error to the page', (await own('taken.com')).body.reason, null);
  const free = await own('zzq-fox-9183.com');
  eq('one nobody owns cannot be theirs to connect', free.body.status, 'unregistered');
  ok('and it says why', /nobody owns that yet/.test(free.body.reason || ''), free.body.reason);
  // A registry that does not answer must stay "unknown" in both modes: told a
  // domain is unregistered, a creator would think they had lost it.
  chain.rdap = () => new Response('', { status: 500 });
  eq('a registry that will not answer is unknown, not unregistered',
    (await own('whatever.com')).body.status, 'unknown');
}

section('proving a domain, and what happens before it is proved');
{
  const env = freshEnv();
  chain.rdap = registries;
  const token = signIn(env, CREATOR);
  await create(env, { domain: '' });

  const claim = await call(env, 'POST', '/api/site/domain',
    { body: { site: 'ripple', domain: 'Shop.Ripple.IO' }, token });
  eq('the claim is accepted', claim.body.ok, true);
  eq('and the name is stored lower case', claim.body.domain, 'shop.ripple.io');
  eq('but nothing is proved yet', claim.body.verified, false);
  eq('and the record to add is spelled out', claim.body.record.host, '_solquicks.shop.ripple.io');
  ok('with a token in its value', /^solquicks-site-verification=[0-9a-f]{32}$/.test(claim.body.record.value),
    claim.body.record.value);

  // The whole point of the proof: until it is there, the domain serves nothing.
  const before = await call(env, 'GET', '/api/site?host=shop.ripple.io');
  eq('an unproved domain serves no site at all', before.body.site, null);

  // A resolver that will not answer is not the same as no record.
  chain.dns = () => null;
  const flaky = await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token });
  eq('a lookup that failed is unknown', flaky.body.status, 'unknown');
  eq('and it does not count as proved', flaky.body.verified, false);

  // A record that genuinely is not there yet.
  chain.dns = () => [];
  const missing = await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token });
  eq('no record yet is its own answer', missing.body.status, 'missing');
  ok('and the record is repeated so they can fix it',
    missing.body.record.value === claim.body.record.value, 'record not echoed');

  // Somebody else's token on the domain proves nothing.
  chain.dns = () => ['solquicks-site-verification=' + 'f'.repeat(32)];
  const wrong = await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token });
  eq('a token we did not issue is not proof', wrong.body.verified, false);

  // The real thing.
  chain.dns = () => ['v=spf1 -all', claim.body.record.value];
  const proved = await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token });
  eq('the right record proves it', proved.body.verified, true);
  eq('and it was read at the right name', chain.dnsCalls[chain.dnsCalls.length - 1], '_solquicks.shop.ripple.io');

  const after = await call(env, 'GET', '/api/site?host=shop.ripple.io');
  eq('now the domain serves the site', after.body.site && after.body.site.slug, 'ripple');
  const www = await call(env, 'GET', '/api/site?host=www.shop.ripple.io');
  eq('and www does too', www.body.site && www.body.site.slug, 'ripple');
}

section('a domain is not a way into somebody else\'s site');
{
  const env = freshEnv();
  chain.rdap = registries;
  chain.dns = () => [];
  const mine = signIn(env, CREATOR);
  await create(env, { domain: '' });

  const other = wallet(9);
  const theirs = signIn(env, other);
  eq('somebody else cannot claim a domain for my site',
    (await call(env, 'POST', '/api/site/domain', { body: { site: 'ripple', domain: 'x.com' }, token: theirs })).status, 403);
  eq('nor check one', (await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token: theirs })).status, 403);
  eq('and signed out is not allowed either',
    (await call(env, 'POST', '/api/site/domain', { body: { site: 'ripple', domain: 'x.com' } })).status, 401);

  eq('nonsense is refused',
    (await call(env, 'POST', '/api/site/domain', { body: { site: 'ripple', domain: 'not a domain' }, token: mine })).status, 400);

  // Two sites cannot both prove the same name.
  await call(env, 'POST', '/api/site/domain', { body: { site: 'ripple', domain: 'shared.com' }, token: mine });
  env._db.prepare('UPDATE sites SET domain_verified_at = ? WHERE slug = ?').run(Date.now(), 'ripple');
  await env._db.prepare(
    "INSERT INTO sites (slug, wallet, name, handle, tagline, avatar, top_tabs, more_tabs, socials, invite_code, status, usdc_pct, token_pct, platform_pct, created_at) " +
    "VALUES ('second', ?, 'Second', '@second', 't', '', '[]', '[]', '[]', 'INV-SECOND', 'live', 100, 0, 1, ?)"
  ).run(other, Date.now());
  const clash = await call(env, 'POST', '/api/site/domain',
    { body: { site: 'second', domain: 'shared.com' }, token: theirs });
  eq('the second site is turned away', clash.status, 409);

  // Letting go of a domain is always allowed: a creator who has lost one must
  // not be stuck pointing at it.
  const drop = await call(env, 'POST', '/api/site/domain', { body: { site: 'ripple', domain: '' }, token: mine });
  eq('a domain can be disconnected', drop.body.domain, null);
  eq('and then it serves nothing', (await call(env, 'GET', '/api/site?host=shared.com')).body.site, null);
}

section('our own hosts, and odd spellings of a name');
{
  const env = freshEnv();
  chain.rdap = registries;
  const token = signIn(env, CREATOR);
  await create(env, { domain: '' });
  const claim = (d) => call(env, 'POST', '/api/site/domain', { body: { site: 'ripple', domain: d }, token });

  // Nobody could ever prove one of ours, since that means writing to our DNS.
  // But a claim alone would park the name and keep anyone else off it, so it
  // is refused before it is written.
  for (const host of ['solquicks.com', 'www.solquicks.com', 'shop.solquicks.com', 'SOLQUICKS.COM']) {
    eq('our own host is not theirs to claim: ' + host, (await claim(host)).status, 400);
  }
  eq('and nothing was stored',
    env._db.prepare('SELECT domain FROM sites WHERE slug = ?').get('ripple').domain, null);

  // One spelling of a host. A trailing dot is the same name root-anchored, a
  // port is not part of a host, and www is the same site.
  // A pasted link is refused, not quietly turned into a domain: cleaning it
  // would undo the check that stops a site carrying a URL as its "domain".
  eq('a URL is not laundered into a host', (await claim('https://theirs.com/shop')).status, 400);
  eq('and nothing was stored by it',
    env._db.prepare('SELECT domain FROM sites WHERE slug = ?').get('ripple').domain, null);

  await claim('WWW.Theirs.COM:8443');
  eq('a host is stored one way however it was typed',
    env._db.prepare('SELECT domain FROM sites WHERE slug = ?').get('ripple').domain, 'theirs.com');

  env._db.prepare('UPDATE sites SET domain_verified_at = ? WHERE slug = ?').run(Date.now(), 'ripple');
  for (const asked of ['theirs.com', 'THEIRS.COM', 'www.theirs.com', 'theirs.com.', 'theirs.com:443']) {
    const r = await call(env, 'GET', '/api/site?host=' + encodeURIComponent(asked));
    eq('and found again however it is asked for: ' + asked, r.body.site && r.body.site.slug, 'ripple');
  }

  // A row from before the guard must not serve one of ours either.
  env._db.prepare('UPDATE sites SET domain = ?, domain_verified_at = ? WHERE slug = ?')
    .run('shop.solquicks.com', Date.now(), 'ripple');
  eq('and an old row cannot serve one of ours',
    (await call(env, 'GET', '/api/site?host=shop.solquicks.com')).body.site, null);
}

section('a proof is looked at again, and does not stand for ever');
{
  // Proved once would otherwise mean proved for ever: a domain that changes
  // hands would keep serving the previous creator's site.
  const env = freshEnv();
  chain.rdap = registries;
  const token = signIn(env, CREATOR);
  await create(env, { domain: '' });
  const claim = await call(env, 'POST', '/api/site/domain',
    { body: { site: 'ripple', domain: 'theirs.com' }, token });
  chain.dns = () => [claim.body.record.value];
  await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token });

  // Nothing is due yet, so nothing is looked at.
  chain.dnsCalls.length = 0;
  await runScheduled(env);
  eq('a fresh proof is left alone', chain.dnsCalls.length, 0);

  advance(8 * 24 * HOUR);

  // A resolver having a bad minute must not take a creator's domain down.
  chain.dns = () => null;
  chain.alerts.length = 0;
  await runScheduled(env);
  const stillThere = (await call(env, 'GET', '/api/site?host=theirs.com')).body.site;
  eq('a lookup that failed changes nothing', stillThere && stillThere.slug, 'ripple');
  eq('and says nothing to anyone', chain.alerts.length, 0);

  // The record really is gone. It takes two looks in a row, not one: see
  // "one missing answer is not enough to take a domain down" below. Each look
  // needs its own week, because a row is only due once it has gone that long
  // since it was last looked at -- and the failed look above counts as one.
  chain.dns = () => [];
  for (let i = 0; i < 2; i += 1) { advance(8 * 24 * HOUR); await runScheduled(env); }
  eq('a record that is gone stops the domain serving',
    (await call(env, 'GET', '/api/site?host=theirs.com')).body.site, null);
  ok('and the creator is told why', chain.alerts.some((a) => /theirs\.com/.test(a) && /ripple/.test(a)),
    chain.alerts.join(' | '));
  const bySlug = (await call(env, 'GET', '/api/site?slug=ripple')).body.site;
  eq('but the site itself is untouched', bySlug && bySlug.slug, 'ripple');

  // Putting the record back proves it again. A week has gone by in this test,
  // so the sign-in from the top of it has long since expired.
  const later = signIn(env, CREATOR);
  const again = await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token: later });
  eq('and it can be proved again once the record is back', again.body.status, 'missing');
  chain.dns = () => [claim.body.record.value];
  eq('yes, once it really is back',
    (await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token: later })).body.verified, true);
}

section('a lookup in flight cannot prove a domain that arrived after it');
{
  // Reported in review and reproduced: recheckDomains wrote on the slug alone,
  // so claiming a different domain while a recheck was awaiting DNS marked the
  // NEW one proved. An attacker running the nameserver holds the answer open
  // for exactly as long as they need.
  const env = freshEnv();
  chain.rdap = registries;
  const token = signIn(env, CREATOR);
  await create(env, { domain: '' });
  const mine = await call(env, 'POST', '/api/site/domain',
    { body: { site: 'ripple', domain: 'mine.com' }, token });
  chain.dns = () => [mine.body.record.value];
  await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token });
  advance(8 * 24 * HOUR);
  const later = signIn(env, CREATOR);

  // The nameserver answers for mine.com only after the claim has moved on.
  let swapped = false;
  chain.dns = (name) => {
    if (!swapped && name === '_solquicks.mine.com') {
      swapped = true;
      env._db.prepare(
        'UPDATE sites SET domain = ?, domain_proof = ?, domain_verified_at = NULL WHERE slug = ?'
      ).run('victim.com', 'attacker-chosen-token', 'ripple');
    }
    return [mine.body.record.value];
  };
  await runScheduled(env);

  const row = env._db.prepare('SELECT domain, domain_verified_at FROM sites WHERE slug = ?').get('ripple');
  ok('the swap really did happen mid-lookup', swapped, 'the test did not exercise the race');
  eq('and the domain that arrived is not proved by it', row.domain_verified_at, null);
  eq('so it serves nobody', (await call(env, 'GET', '/api/site?host=victim.com')).body.site, null);

  // The same race through the check route.
  chain.dns = (name) => {
    if (name === '_solquicks.victim.com') {
      env._db.prepare('UPDATE sites SET domain = ?, domain_proof = ? WHERE slug = ?')
        .run('other.com', 'another-token', 'ripple');
    }
    return ['solquicks-site-verification=attacker-chosen-token'];
  };
  const raced = await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token: later });
  eq('the check route will not write about a domain that moved', raced.body.verified, false);
  eq('and says so plainly', raced.body.status, 'changed');
  eq('nothing was proved', env._db.prepare('SELECT domain_verified_at FROM sites WHERE slug = ?').get('ripple').domain_verified_at, null);
}

section('domains that never answer cannot block the queue');
{
  // Also from review: ordering by when a proof was last CONFIRMED means a
  // failed lookup leaves the row where it was, so five unanswerable domains
  // are picked every run for ever and a sixth is never reached.
  const env = freshEnv();
  chain.rdap = registries;
  const sites = ['aa', 'bb', 'cc', 'dd', 'ee', 'ff'];
  const now = Date.now();
  sites.forEach((slug, i) => {
    env._db.prepare(
      "INSERT INTO sites (slug, wallet, name, handle, tagline, avatar, top_tabs, more_tabs, socials, " +
      "domain, domain_proof, domain_verified_at, invite_code, status, usdc_pct, token_pct, platform_pct, created_at) " +
      "VALUES (?, ?, ?, '@x', 't', '', '[]', '[]', '[]', ?, ?, ?, ?, 'live', 100, 0, 1, ?)"
    ).run(slug, wallet(i + 20), slug, slug + '.com', 'tok-' + slug, now - 30 * 24 * HOUR, 'INV-' + slug, now);
  });
  // The five dead ones never answer; ff's record is simply gone.
  chain.dns = (name) => (name === '_solquicks.ff.com' ? [] : null);
  for (let i = 0; i < 4; i += 1) { await runScheduled(env); advance(8 * 24 * HOUR); }
  ok('the one with a real answer did get looked at',
    chain.dnsCalls.filter((n) => n === '_solquicks.ff.com').length > 0,
    'ff was never asked in ' + chain.dnsCalls.length + ' lookups');
  eq('and it stopped serving once it had missed twice',
    env._db.prepare('SELECT domain_verified_at FROM sites WHERE slug = ?').get('ff').domain_verified_at, null);
  eq('while the silent ones are left alone',
    env._db.prepare('SELECT COUNT(*) c FROM sites WHERE domain_verified_at IS NOT NULL').get().c, 5);
}

section('one missing answer is not enough to take a domain down');
{
  const env = freshEnv();
  chain.rdap = registries;
  const token = signIn(env, CREATOR);
  await create(env, { domain: '' });
  const claim = await call(env, 'POST', '/api/site/domain',
    { body: { site: 'ripple', domain: 'theirs.com' }, token });
  chain.dns = () => [claim.body.record.value];
  await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token });

  advance(8 * 24 * HOUR);
  chain.dns = () => [];
  await runScheduled(env);
  const after1 = (await call(env, 'GET', '/api/site?host=theirs.com')).body.site;
  eq('one miss leaves it serving', after1 && after1.slug, 'ripple');

  advance(8 * 24 * HOUR);
  await runScheduled(env);
  eq('two in a row takes it down', (await call(env, 'GET', '/api/site?host=theirs.com')).body.site, null);

  // And a record that comes back resets the count rather than leaving it
  // one miss away from being dropped for ever.
  const back = signIn(env, CREATOR);
  chain.dns = () => [claim.body.record.value];
  await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token: back });
  eq('the miss count is cleared when it proves again',
    env._db.prepare('SELECT domain_misses FROM sites WHERE slug = ?').get('ripple').domain_misses, 0);
}

section('a domain named at setup can actually be proved');
{
  // Reported in review: create stored the domain with no token, so the check
  // route told the creator to publish "solquicks-site-verification=null",
  // which domainProved then refused. A domain typed at setup could never be
  // proved at all.
  const env = freshEnv();
  chain.rdap = registries;
  const token = signIn(env, CREATOR);
  await create(env, { domain: 'theirs.com' });
  const proof = env._db.prepare('SELECT domain_proof FROM sites WHERE slug = ?').get('ripple').domain_proof;
  ok('setup issues a real token', /^[0-9a-f]{32}$/.test(proof || ''), String(proof));

  chain.dns = () => [];
  const asked = await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token });
  ok('and the record it asks for has that token in it',
    asked.body.record.value === 'solquicks-site-verification=' + proof, asked.body.record.value);
  chain.dns = () => ['solquicks-site-verification=' + proof];
  eq('which proves it', (await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token })).body.verified, true);

  // Setup takes the hosts the connect route takes, and refuses ours.
  const env2 = freshEnv();
  eq('a co.uk is a domain at setup too', (await create(env2, { slug: 'teaco', domain: 'yourname.co.uk' })).status, 200);
  const env3 = freshEnv();
  eq('and so is a subdomain', (await create(env3, { slug: 'shoply', domain: 'shop.example.com' })).status, 200);
  const env4 = freshEnv();
  eq('but ours is not theirs to take at setup',
    (await create(env4, { slug: 'cheeky', domain: 'shop.solquicks.com' })).status, 400);
}

section('an unproved domain is not shown as the site address');
{
  const env = freshEnv();
  chain.rdap = registries;
  const token = signIn(env, CREATOR);
  await create(env, { domain: 'theirs.com' });
  eq('a claim nobody has proved is not handed out as the address',
    (await call(env, 'GET', '/api/site?slug=ripple')).body.site.domain, null);
  env._db.prepare('UPDATE sites SET domain_verified_at = ? WHERE slug = ?').run(Date.now(), 'ripple');
  eq('once proved, it is', (await call(env, 'GET', '/api/site?slug=ripple')).body.site.domain, 'theirs.com');
}

section('an older domain, stored before proofs existed');
{
  // Migration 027 leaves domain_proof null on rows that already carried a
  // domain, and the check route then told their creator to publish the word
  // "null". It issues one instead of making them disconnect and re-claim.
  const env = freshEnv();
  chain.rdap = registries;
  const token = signIn(env, CREATOR);
  await create(env, { domain: 'theirs.com' });
  env._db.prepare('UPDATE sites SET domain_proof = NULL WHERE slug = ?').run('ripple');

  chain.dns = () => [];
  const first = await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token });
  const issued = env._db.prepare('SELECT domain_proof FROM sites WHERE slug = ?').get('ripple').domain_proof;
  ok('a token is issued on the spot', /^[0-9a-f]{32}$/.test(issued || ''), String(issued));
  eq('and the record asks for that token', first.body.record.value, 'solquicks-site-verification=' + issued);
  ok('never for the word null', !/null/.test(first.body.record.value), first.body.record.value);

  chain.dns = () => ['solquicks-site-verification=' + issued];
  eq('which then proves it',
    (await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token })).body.verified, true);
}

section('a record that has gone is noticed in a day, not a fortnight');
{
  // The second look used to be a week after the first, so a record removed on
  // day one went on serving until day sixteen.
  const env = freshEnv();
  chain.rdap = registries;
  const token = signIn(env, CREATOR);
  await create(env, { domain: '' });
  const claim = await call(env, 'POST', '/api/site/domain',
    { body: { site: 'ripple', domain: 'theirs.com' }, token });
  chain.dns = () => [claim.body.record.value];
  await call(env, 'POST', '/api/site/domain/check', { body: { site: 'ripple' }, token });

  advance(8 * 24 * HOUR);
  chain.dns = () => [];
  await runScheduled(env);
  const afterFirst = (await call(env, 'GET', '/api/site?host=theirs.com')).body.site;
  eq('one miss still leaves it serving', afterFirst && afterFirst.slug, 'ripple');

  // A day later, not a week.
  advance(25 * HOUR);
  await runScheduled(env);
  eq('and the next day it stops', (await call(env, 'GET', '/api/site?host=theirs.com')).body.site, null);
}

finish();
