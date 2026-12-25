// Profiles and the community wishlist: signing in with an email instead of a
// wallet, what a profile may post, and what the list gives away about the
// people on it. Harness in harness.mjs.

import { freshEnv as blankEnv, call, wallet, signIn, ok, eq, section, finish, advance, MIN, TREASURY, chain, pay } from './harness.mjs';

// SP3ND's USDC wallet for an order. Not anybody's home: a payment destination.
const SP3ND_WALLET = 'Sp3ndSp3ndSp3ndSp3ndSp3ndSp3ndSp3ndSp3nd111';

// Every environment gets a stand-in for Cloudflare's Email Sending binding, so
// a test can read what would have gone out. One without it is how the worker
// looks today, before the domain's DNS moves and the real binding exists.
function envWithMail(overrides = {}) {
  const sent = [];
  const env = blankEnv(Object.assign({
    EMAIL: { send: async (m) => { sent.push(m); } },
    EMAIL_FROM: 'hello@solquicks.com'
  }, overrides));
  env._sent = sent;
  return env;
}
const codeIn = (msg) => (msg.subject.match(/\b(\d{6})\b/) || [])[1];

const makeSite = (env, slug, w, status = 'live') => env._db.prepare(
  'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, ' +
  "usdc_pct, token_pct, platform_pct, status, created_at) VALUES (?, ?, ?, '[]', '[]', ?, 100, 0, 10, ?, ?)"
).run(slug, w, slug, 'inv-' + slug, status, Date.now());

// Signs an email address up from scratch and returns its session token.
async function joinByEmail(env, email) {
  await call(env, 'POST', '/api/profile/email/start', { body: { email } });
  const code = codeIn(env._sent[env._sent.length - 1]);
  const done = await call(env, 'POST', '/api/profile/email/verify', { body: { email, code } });
  return done.body.token;
}

const AMZN = 'https://www.amazon.com/dp/B0ABCDEFGH';
const AMZN2 = 'https://www.amazon.co.uk/dp/B0ZYXWVUTS';
const HERE = { country: 'US', postal: '10007' };

try {
  section('joining with an email, when no mail can be sent yet');
  {
    // The worker as it stands: the domain's DNS is not on Cloudflare, so there
    // is no Email Sending binding. A code that cannot be delivered is worse
    // than no code, because the member waits for mail that never comes.
    const env = blankEnv();
    const out = await call(env, 'POST', '/api/profile/email/start', { body: { email: 'ada@example.com' } });
    eq('signing up says it is not switched on rather than failing oddly', out.status, 503);
    eq('and says so in a way the page can act on', out.body.emailDown, true);
    ok('the message points at the way in that does work', /wallet/i.test(out.body.error), out.body.error);
  }

  section('joining with an email');
  {
    const env = envWithMail();
    const start = await call(env, 'POST', '/api/profile/email/start', { body: { email: 'Ada@Example.com ' } });
    eq('the address is taken', start.status, 200);
    eq('and kept in one case, so one person is one member', start.body.email, 'ada@example.com');
    eq('one email went out', env._sent.length, 1);
    eq('to the address given', env._sent[0].to, 'ada@example.com');

    const code = codeIn(env._sent[0]);
    ok('with a six-digit code in it', /^\d{6}$/.test(code || ''), env._sent[0].subject);

    const bad = await call(env, 'POST', '/api/profile/email/verify', { body: { email: 'ada@example.com', code: '000000' } });
    eq('a wrong code is refused', bad.status, 400);

    const done = await call(env, 'POST', '/api/profile/email/verify', { body: { email: 'ada@example.com', code } });
    eq('the right code signs them in', done.status, 200);
    ok('and hands back a session', typeof done.body.token === 'string' && done.body.token.length > 20);
    eq('the profile knows its address is proven', done.body.profile.emailOk, true);
    eq('and it has no wallet, which is the whole point', done.body.profile.wallet, null);

    const again = await call(env, 'POST', '/api/profile/email/verify', { body: { email: 'ada@example.com', code } });
    eq('the same code cannot be used twice', again.status, 400);

    const me = await call(env, 'GET', '/api/profile', { token: done.body.token });
    eq('the session reads back the profile', me.body.profile.id, done.body.profile.id);
    eq('which can post one item', me.body.wishlist.allowed, 1);
  }

  section('a code is not a way in on its own');
  {
    const env = envWithMail();
    await call(env, 'POST', '/api/profile/email/start', { body: { email: 'bo@example.com' } });
    const code = codeIn(env._sent[0]);

    for (let i = 0; i < 5; i++) {
      await call(env, 'POST', '/api/profile/email/verify', { body: { email: 'bo@example.com', code: '111111' } });
    }
    const after = await call(env, 'POST', '/api/profile/email/verify', { body: { email: 'bo@example.com', code } });
    eq('guessing is cut off after five tries, even with the right code', after.status, 429);

    const row = env._db.prepare('SELECT code_hash FROM email_codes WHERE email = ?').get('bo@example.com');
    ok('and the code itself was never stored', row.code_hash !== code && row.code_hash.length === 64, row.code_hash);
  }

  section('a code does not last');
  {
    const env = envWithMail();
    await call(env, 'POST', '/api/profile/email/start', { body: { email: 'cy@example.com' } });
    const code = codeIn(env._sent[0]);
    advance(16 * MIN);
    const late = await call(env, 'POST', '/api/profile/email/verify', { body: { email: 'cy@example.com', code } });
    eq('a quarter of an hour later it is no good', late.status, 400);
    ok('and it says to ask for another', /new one/i.test(late.body.error), late.body.error);
  }

  section('one person, not two');
  {
    const env = envWithMail();
    const w = wallet(1);
    const token = signIn(env, w);
    await call(env, 'POST', '/api/profile/email/start', { body: { email: 'dee@example.com' } });
    const code = codeIn(env._sent[0]);
    const done = await call(env, 'POST', '/api/profile/email/verify', { body: { email: 'dee@example.com', code }, token });
    eq('proving an address while signed in with a wallet works', done.status, 200);
    eq('and the address joins that wallet rather than making a second member', done.body.profile.wallet, w);

    const n = env._db.prepare('SELECT COUNT(*) AS n FROM profiles').get().n;
    eq('so there is one profile, not two', n, 1);

    // Somebody else must not be able to attach an address that is already a
    // member's - that would be a way to take over their wishlist.
    const other = signIn(env, wallet(2));
    await call(env, 'POST', '/api/profile/email/start', { body: { email: 'dee@example.com' } });
    const code2 = codeIn(env._sent[env._sent.length - 1]);
    const steal = await call(env, 'POST', '/api/profile/email/verify', { body: { email: 'dee@example.com', code: code2 }, token: other });
    eq('an address already in use will not move to another profile', steal.status, 409);
  }

  section('an email session proves an inbox, never a key');
  {
    // The security property the two session tables exist for. A money path asks
    // getSession(), which only ever reads the wallet table, so an email token
    // cannot reach one however well-formed it is.
    const env = envWithMail();
    const token = await joinByEmail(env, 'eli@example.com');
    const held = await call(env, 'POST', '/api/booking/hold', {
      token, body: { type: 'call', startsAt: Date.now() + 86400000, minutes: 30 }
    });
    ok('holding something that costs money still needs a wallet', held.status === 401 || held.status === 400, held.status + ' ' + JSON.stringify(held.body).slice(0, 120));
  }

  section('what a wishlist item has to be');
  {
    const env = envWithMail();
    const token = await joinByEmail(env, 'fay@example.com');

    const noMail = blankEnv();
    const w = wallet(3);
    const walletToken = signIn(noMail, w);
    // An email is wanted, not demanded. It is needed at the moment somebody
    // buys, not at the moment you post, so asking for it up front would only
    // shut people out of something that may never happen to them.
    const unverified = await call(noMail, 'POST', '/api/wishlist', { token: walletToken, body: Object.assign({ url: AMZN }, HERE) });
    eq('a member with no confirmed address can still post', unverified.status, 200);

    const elsewhere = await call(env, 'POST', '/api/wishlist', { token, body: Object.assign({ url: 'https://example.com/thing' }, HERE) });
    eq('a link to a shop nobody can buy from is refused', elsewhere.status, 400);

    const insecure = await call(env, 'POST', '/api/wishlist', { token, body: Object.assign({ url: 'http://www.amazon.com/dp/B0ABCDEFGH' }, HERE) });
    eq('and so is one that is not https', insecure.status, 400);

    const nowhere = await call(env, 'POST', '/api/wishlist', { token, body: { url: AMZN, country: 'USA', postal: '10007' } });
    eq('the country has to be the two letters SP3ND wants', nowhere.status, 400);

    const made = await call(env, 'POST', '/api/wishlist', {
      token,
      body: { url: AMZN + '?tag=someone-20&ref=xyz', country: 'us', postal: '10007', title: 'A kettle' }
    });
    eq('a real link is taken', made.status, 200);
    eq('and lands on the community list', made.body.kind, 'community');

    const row = env._db.prepare('SELECT url, country, postal_code FROM wishlist_items WHERE id = ?').get(made.body.id);
    eq("somebody else's affiliate tag is not kept", row.url, AMZN);
    eq('the country is stored as SP3ND wants it', row.country, 'US');
    eq('and the postal code is kept, because pricing needs it', row.postal_code, '10007');
  }

  section('one item each, three for a Moon Ranger');
  {
    const env = envWithMail();
    const token = await joinByEmail(env, 'gus@example.com');
    const first = await call(env, 'POST', '/api/wishlist', { token, body: Object.assign({ url: AMZN }, HERE) });
    eq('the first item goes up', first.status, 200);

    const same = await call(env, 'POST', '/api/wishlist', { token, body: Object.assign({ url: AMZN }, HERE) });
    eq('the same link twice is the same wish', same.status, 409);

    const second = await call(env, 'POST', '/api/wishlist', { token, body: Object.assign({ url: AMZN2 }, HERE) });
    eq('a second item is one too many', second.status, 409);
    ok('and the reason names the way to get more', /moon ranger/i.test(second.body.error), second.body.error);

    const holder = envWithMail();
    const hw = wallet(4);
    const ht = signIn(holder, hw, { holder: true });
    await call(holder, 'POST', '/api/profile/email/start', { body: { email: 'hal@example.com' } });
    const hc = codeIn(holder._sent[0]);
    await call(holder, 'POST', '/api/profile/email/verify', { body: { email: 'hal@example.com', code: hc }, token: ht });

    const me = await call(holder, 'GET', '/api/profile', { token: ht });
    eq('a Ranger holder is allowed three', me.body.wishlist.allowed, 3);
    for (const u of [AMZN, AMZN2, 'https://www.ebay.com/itm/123456789']) {
      const r = await call(holder, 'POST', '/api/wishlist', { token: ht, body: Object.assign({ url: u }, HERE) });
      eq('item on ' + new URL(u).hostname + ' goes up', r.status, 200);
    }
    const fourth = await call(holder, 'POST', '/api/wishlist', { token: ht, body: Object.assign({ url: 'https://www.amazon.de/dp/B0QQQQQQQQ' }, HERE) });
    eq('a fourth is refused', fourth.status, 409);

    // The allowance belongs to the person, not the key they signed in with.
    const second2 = signIn(holder, wallet(5));
    const sneak = await call(holder, 'POST', '/api/wishlist', { token: second2, body: Object.assign({ url: AMZN }, HERE) });
    eq('and a second wallet is a second person, with an allowance of its own', sneak.status, 200);
    const mine = await call(holder, 'GET', '/api/profile', { token: second2 });
    eq('one item, because that wallet holds no Ranger', mine.body.wishlist.allowed, 1);
    eq('and it has used it', mine.body.wishlist.used, 1);
  }

  section('the list, and what it does not say');
  {
    const env = envWithMail();
    const token = await joinByEmail(env, 'ivy@example.com');
    // One name, not two. A `display` sent by an old client is ignored rather
    // than quietly becoming a second name nobody can see or edit.
    await call(env, 'POST', '/api/profile', { token, body: { handle: 'ivy', display: 'Ivy' } });
    await call(env, 'POST', '/api/wishlist', { token, body: Object.assign({ url: AMZN, title: 'A kettle' }, HERE) });

    // The site's own owner keeps a separate list, with no limit on it.
    const ownerToken = signIn(env, TREASURY);
    await call(env, 'POST', '/api/profile/email/start', { body: { email: 'me@solquicks.com' } });
    const oc = codeIn(env._sent[env._sent.length - 1]);
    await call(env, 'POST', '/api/profile/email/verify', { body: { email: 'me@solquicks.com', code: oc }, token: ownerToken });
    for (const u of [AMZN2, 'https://www.ebay.co.uk/itm/999', 'https://www.amazon.fr/dp/B0FFFFFFFF']) {
      const r = await call(env, 'POST', '/api/wishlist', { token: ownerToken, body: Object.assign({ url: u }, HERE) });
      eq('the owner is not held to one item', r.status, 200);
      eq('and their items are their own list', r.body.kind, 'owner');
    }

    const list = await call(env, 'GET', '/api/wishlist');
    eq('the community list has the member on it', list.body.community.length, 1);
    eq('named by their one username', list.body.community[0].by, 'ivy');
    eq("the owner's list is separate", list.body.owner.length, 3);
    eq('and buying is honestly reported as not ready', list.body.buying, false);

    const text = JSON.stringify(list.body);
    // The postal code is the one field that narrows a stranger to a few
    // streets, and the page has no use for it: only the worker does, to price
    // the thing. The country is enough to show.
    ok('no postal code is handed to the page', !/10007/.test(text), text.slice(0, 200));
    ok("and no member's email either", !/ivy@example\.com/.test(text), text.slice(0, 200));
    eq('the country is shown, which is harmless and useful', list.body.community[0].country, 'US');
  }

  section("a storefront's wishlist is its own");
  {
    const env = envWithMail();
    const nova = wallet(7);
    makeSite(env, 'nova', nova);
    const token = await joinByEmail(env, 'jo@example.com');
    await call(env, 'POST', '/api/wishlist', { token, body: Object.assign({ url: AMZN, site: 'nova' }, HERE) });

    const theirs = await call(env, 'GET', '/api/wishlist?site=nova');
    eq("the creator's own list has it", theirs.body.community.length, 1);
    const main = await call(env, 'GET', '/api/wishlist');
    eq('and the main site does not show somebody else\'s community', main.body.community.length, 0);

    // Each community keeps its own list. Being on a creator's wishlist must not
    // spend the one slot a member has on anybody else's.
    const alsoHere = await call(env, 'POST', '/api/wishlist', { token, body: Object.assign({ url: AMZN2 }, HERE) });
    eq('a member on one storefront can still post on another', alsoHere.status, 200);
    const andAnother = await call(env, 'POST', '/api/wishlist', { token, body: Object.assign({ url: 'https://www.amazon.ca/dp/B0CCCCCCCC', site: 'nova' }, HERE) });
    eq('but their one slot on each is still one', andAnother.status, 409);

    // The creator is the owner of their own storefront, not of this one.
    const novaOwner = signIn(env, nova);
    await call(env, 'POST', '/api/profile/email/start', { body: { email: 'nova@example.com' } });
    const nc = codeIn(env._sent[env._sent.length - 1]);
    await call(env, 'POST', '/api/profile/email/verify', { body: { email: 'nova@example.com', code: nc }, token: novaOwner });
    const onTheirs = await call(env, 'POST', '/apiti/wishlist'.replace('ti', ''), { token: novaOwner, body: Object.assign({ url: AMZN2, site: 'nova' }, HERE) });
    eq("on their own storefront they are the owner", onTheirs.body.kind, 'owner');
    const onOurs = await call(env, 'POST', '/api/wishlist', { token: novaOwner, body: Object.assign({ url: 'https://www.amazon.es/dp/B0SSSSSSSS' }, HERE) });
    eq('on the main site they are just a member', onOurs.body.kind, 'community');
  }

  section('taking an item down');
  {
    const env = envWithMail();
    const mine = await joinByEmail(env, 'kit@example.com');
    const added = await call(env, 'POST', '/api/wishlist', { token: mine, body: Object.assign({ url: AMZN }, HERE) });

    const stranger = await joinByEmail(env, 'lee@example.com');
    const theft = await call(env, 'POST', '/api/wishlist/remove', { token: stranger, body: { id: added.body.id } });
    eq("somebody else's item cannot be taken down", theft.status, 404);

    const gone = await call(env, 'POST', '/api/wishlist/remove', { token: mine, body: { id: added.body.id } });
    eq('your own can', gone.status, 200);
    const list = await call(env, 'GET', '/api/wishlist');
    eq('and it leaves the list', list.body.community.length, 0);

    const room = await call(env, 'POST', '/api/wishlist', { token: mine, body: Object.assign({ url: AMZN2 }, HERE) });
    eq('which frees the slot it was using', room.status, 200);
  }

  section('handles');
  {
    const env = envWithMail();
    const a = await joinByEmail(env, 'mo@example.com');
    const b = await joinByEmail(env, 'ned@example.com');
    eq('a handle can be set', (await call(env, 'POST', '/api/profile', { token: a, body: { handle: 'mo_the_fox' } })).status, 200);
    eq('the same handle cannot be taken twice', (await call(env, 'POST', '/api/profile', { token: b, body: { handle: 'MO_THE_FOX' } })).status, 409);
    eq('and a handle with spaces in it is refused', (await call(env, 'POST', '/api/profile', { token: b, body: { handle: 'ned the fox' } })).status, 400);
  }

  section('signed out');
  {
    const env = envWithMail();
    eq('reading a profile signed out is empty, not an error', (await call(env, 'GET', '/api/profile')).body.profile, null);
    eq('posting an item signed out is refused', (await call(env, 'POST', '/api/wishlist', { body: Object.assign({ url: AMZN }, HERE) })).status, 401);
    eq('and the list itself is public', (await call(env, 'GET', '/api/wishlist')).status, 200);
  }
section('mail goes out over an ordinary API, with no nameserver move');
{
  // Cloudflare Email needs the domain on Cloudflare's nameservers, which is
  // not happening. The first route is an HTTPS API instead, so a key is the
  // whole setup.
  const sent = [];
  const env = blankEnv({ RESEND_API_KEY: 'key-test', EMAIL_FROM: 'hello@solquicks.com' });
  chain.web = async (u, init) => {
    if (u.hostname !== 'api.resend.com') return undefined;
    sent.push({ auth: (init.headers || {}).Authorization, body: JSON.parse(init.body) });
    return { id: 'mail_1' };
  };
  const r = await call(env, 'POST', '/api/profile/email/start', { body: { email: 'new@example.com' } });
  eq('a code can be asked for', r.status, 200);
  eq('one message went out', sent.length, 1);
  ok('authorised with the key', (sent[0].auth || '').startsWith('Bearer '), String(sent[0].auth));
  eq('to the person who asked', sent[0].body.to[0], 'new@example.com');
  ok('from our own address, once the domain is verified', sent[0].body.from.includes('hello@solquicks.com'), sent[0].body.from);
  ok('carrying a code', /\d{6}/.test(sent[0].body.text), sent[0].body.text.slice(0, 80));
  ok('and a plain-text part, not only html', !!sent[0].body.text && !!sent[0].body.html, 'missing a part');

  // Before the domain is verified the provider rejects our own address, so
  // mail goes from its test sender rather than failing where nobody can act.
  const env2 = blankEnv({ RESEND_API_KEY: 'key-test', EMAIL_FROM: 'hello@solquicks.com', EMAIL_FROM_VERIFIED: 'false' });
  sent.length = 0;
  await call(env2, 'POST', '/api/profile/email/start', { body: { email: 'new@example.com' } });
  ok('it falls back to the provider\'s sender', sent[0].body.from.includes('resend.dev'), sent[0].body.from);

  // A provider that rejects the call must not look like a code that was sent.
  const env3 = blankEnv({ RESEND_API_KEY: 'key-test' });
  chain.web = async (u) => (u.hostname === 'api.resend.com' ? new Response('nope', { status: 422 }) : undefined);
  const bad = await call(env3, 'POST', '/api/profile/email/start', { body: { email: 'new@example.com' } });
  ok('a refused send is reported, not swallowed', bad.status >= 400, bad.status + ' ' + JSON.stringify(bad.body));

  // And with no key at all, the old honest answer.
  const env4 = blankEnv();
  const off = await call(env4, 'POST', '/api/profile/email/start', { body: { email: 'new@example.com' } });
  eq('with no mail set up it says so rather than losing the code', off.status, 503);
  chain.web = null;
}

  // ── buying ────────────────────────────────────────────────────────────────

  // SP3ND, stood in for. Every call it would make is recorded so a test can
  // check what we actually sent it, which is the only way to prove a street
  // address goes there and nowhere else.
  function withSp3nd(opts = {}) {
    const env = envWithMail(Object.assign({
      SP3ND_API_KEY: 'k-test', SP3ND_API_SECRET: 's-test'
    }, opts.env || {}));
    const calls = [];
    env._sp3nd = calls;
    chain.web = async (u, init) => {
      if (!u.hostname.includes('cloudfunctions.net')) return undefined;
      const fn = u.pathname.replace(/^\//, '');
      const body = init && init.body ? JSON.parse(init.body) : null;
      calls.push({ fn, body, query: Object.fromEntries(u.searchParams), headers: (init && init.headers) || {} });
      if (opts.fail && opts.fail[fn]) return new Response(JSON.stringify(opts.fail[fn]), { status: 409 });
      if (fn === 'createPartnerCart') return { cart_id: 'cart_1' };
      if (fn === 'createPartnerOrder') {
        return {
          order_id: 'ord_1', order_number: 'SP-1001',
          payment_ready: opts.review ? false : true,
          total: opts.total || '42.50', currency: 'USDC',
          status: opts.review ? 'Awaiting Review' : 'Created'
        };
      }
      if (fn === 'createPartnerTransaction') {
        return {
          success: true, status: 'pending', order_id: 'ord_1', order_number: 'SP-1001',
          amount: opts.total || '42.50', currency: 'USDC',
          memo: 'sp3nd:ord_1', recipient_address: SP3ND_WALLET
        };
      }
      if (fn === 'getPartnerOrder') return { order_id: 'ord_1', status: 'Paid' };
      return {};
    };
    return env;
  }

  // Signs two people up and puts one item on the list. Returns everything the
  // buying tests need.
  async function listed(env, { site = null } = {}) {
    const ownerToken = await joinByEmail(env, 'owner@example.com');
    const added = await call(env, 'POST', '/api/wishlist', {
      token: ownerToken, body: Object.assign({ url: AMZN, title: 'A kettle', site }, HERE)
    });
    const buyerWallet = wallet(21);
    const buyerToken = signIn(env, buyerWallet);
    await call(env, 'POST', '/api/profile/email/start', { body: { email: 'buyer@example.com' } });
    const bc = codeIn(env._sent[env._sent.length - 1]);
    await call(env, 'POST', '/api/profile/email/verify', { body: { email: 'buyer@example.com', code: bc }, token: buyerToken });
    return { ownerToken, buyerToken, buyerWallet, item: added.body.id };
  }

  const linkIn = (msg) => (msg.text.match(/claim=(\w+)&t=([a-f0-9]+)/) || []).slice(1);

  section('buying, before SP3ND is fully connected');
  {
    // Today's state: one of the two things SP3ND wants is missing, so it would
    // reject every call. Better to say so than to start a purchase that cannot
    // finish halfway through.
    const env = envWithMail({ SP3ND_API_KEY: 'k-test' });
    const { buyerToken, item } = await listed(env);
    eq('the list says buying is not open', (await call(env, 'GET', '/api/wishlist')).body.buying, false);
    const tried = await call(env, 'POST', '/api/wishlist/claim', { token: buyerToken, body: { id: item } });
    eq('and claiming is refused rather than half-done', tried.status, 503);
    eq('the item is still on the list', (await call(env, 'GET', '/api/wishlist')).body.community.length, 1);
  }

  section('claiming an item');
  {
    const env = withSp3nd();
    const { buyerToken, ownerToken, item } = await listed(env);
    eq('the list says buying is open', (await call(env, 'GET', '/api/wishlist')).body.buying, true);

    const mine = await call(env, 'POST', '/api/wishlist/claim', { token: ownerToken, body: { id: item } });
    ok('you cannot buy your own item', mine.status === 400 || mine.status === 401, mine.status + '');

    const before = env._sent.length;
    const claimed = await call(env, 'POST', '/api/wishlist/claim', { token: buyerToken, body: { id: item } });
    eq('a buyer can claim it', claimed.status, 200);
    eq('and it starts by asking, not by charging', claimed.body.status, 'asking');
    eq('nothing was sent to SP3ND yet', env._sp3nd.length, 0);

    const ask = env._sent[before];
    eq('the member who listed it is written to', ask.to, 'owner@example.com');
    ok('with a one-time link', linkIn(ask).length === 2, ask.text.slice(0, 160));
    ok('and a promise the buyer will not see their address', /never sees your address/i.test(ask.text), ask.text.slice(0, 200));

    eq('the item leaves the open list while it is being bought',
      (await call(env, 'GET', '/api/wishlist')).body.community.length, 0);

    const second = signIn(env, wallet(22));
    await call(env, 'POST', '/api/profile/email/start', { body: { email: 'second@example.com' } });
    const sc = codeIn(env._sent[env._sent.length - 1]);
    await call(env, 'POST', '/api/profile/email/verify', { body: { email: 'second@example.com', code: sc }, token: second });
    const race = await call(env, 'POST', '/api/wishlist/claim', { token: second, body: { id: item } });
    ok('two buyers cannot both be told it is theirs', race.status === 409 || race.status === 404, race.status + '');
  }

  section('an item nobody can be reached about');
  {
    const env = withSp3nd();
    // Posted from a wallet with no email, which is allowed.
    const owner = signIn(env, wallet(41));
    const added = await call(env, 'POST', '/api/wishlist', { token: owner, body: Object.assign({ url: AMZN, title: 'A lamp' }, HERE) });
    eq('it goes up', added.status, 200);
    ok('and it is on the list for anyone to see', (await call(env, 'GET', '/api/wishlist')).body.community.length === 1, 'missing');

    const buyerToken = signIn(env, wallet(42));
    await call(env, 'POST', '/api/profile/email/start', { body: { email: 'kind@example.com' } });
    const c = codeIn(env._sent[env._sent.length - 1]);
    await call(env, 'POST', '/api/profile/email/verify', { body: { email: 'kind@example.com', code: c }, token: buyerToken });

    const tried = await call(env, 'POST', '/api/wishlist/claim', { token: buyerToken, body: { id: added.body.id } });
    eq('but buying it is refused, because there is nobody to ask for an address', tried.status, 409);
    eq('nothing was sent to SP3ND', env._sp3nd.length, 0);
    eq('and the item stays on the list', (await call(env, 'GET', '/api/wishlist')).body.community.length, 1);
  }

  section('the address goes to SP3ND and nowhere else');
  {
    const env = withSp3nd();
    const { buyerToken, item } = await listed(env);
    const claimed = await call(env, 'POST', '/api/wishlist/claim', { token: buyerToken, body: { id: item } });
    const [claimId, askToken] = linkIn(env._sent[env._sent.length - 1]);
    eq('the link names the claim that was made', claimId, claimed.body.claim);

    const wrong = await call(env, 'POST', '/api/wishlist/address', {
      body: { claim: claimId, token: 'deadbeef', name: 'Ada', address1: '1 Main St', city: 'NY', country: 'United States', postalCode: '10007' }
    });
    eq('a guessed link is refused', wrong.status, 404);

    const given = await call(env, 'POST', '/api/wishlist/address', {
      body: {
        claim: claimId, token: askToken, name: 'Ada Lovelace', address1: '12 Mapleway',
        city: 'New York', state: 'NY', country: 'United States', postalCode: '10007', phone: '+12125550123'
      }
    });
    eq('the address is accepted', given.status, 200);
    eq('and SP3ND prices it', given.body.status, 'quoted');

    const order = env._sp3nd.find((c) => c.fn === 'createPartnerOrder');
    eq('SP3ND was given the street', order.body.shipping_address.address1, '12 Mapleway');
    eq('and told who it is for', order.body.shipping_address.recipient, 'Ada Lovelace');
    eq('and the buyer is the one it emails about the order', order.body.customer_email, 'buyer@example.com');
    ok('the call carried both of the headers SP3ND wants',
      !!order.headers['X-API-Key'] && !!order.headers['X-API-Secret'], Object.keys(order.headers).join(','));

    // The point of the whole design: having passed it on, we keep none of it.
    const dump = JSON.stringify(env._db.prepare('SELECT * FROM wishlist_claims').all()) +
      JSON.stringify(env._db.prepare('SELECT * FROM wishlist_items').all());
    ok('no street address was written down', !/Mapleway/.test(dump), dump.slice(0, 200));
    ok('and no phone number either', !/2125550123/.test(dump), dump.slice(0, 200));

    const told = env._sent[env._sent.length - 1];
    eq('the buyer is told the total', told.to, 'buyer@example.com');
    ok('with the figure SP3ND set', /42\.50/.test(told.text), told.text.slice(0, 160));
    ok('and that nothing has been taken yet', /[Nn]othing has been taken/.test(told.text), told.text.slice(0, 200));
  }

  section('a shop that will not ship there');
  {
    const env = withSp3nd({ fail: { createPartnerCart: { error: 'EBAY_UNDELIVERABLE' } } });
    const { buyerToken, item } = await listed(env);
    await call(env, 'POST', '/api/wishlist/claim', { token: buyerToken, body: { id: item } });
    const [claimId, askToken] = linkIn(env._sent[env._sent.length - 1]);
    const out = await call(env, 'POST', '/api/wishlist/address', {
      body: { claim: claimId, token: askToken, name: 'Ada', address1: '1 Main St', city: 'NY', country: 'United States', postalCode: '10007' }
    });
    eq('it is refused', out.status, 409);
    ok('and says plainly that nobody paid', /[Nn]obody has been charged/.test(out.body.error), out.body.error);
    eq('the item goes back on the list', (await call(env, 'GET', '/api/wishlist')).body.community.length, 1);
    eq('and no order was ever made', env._sp3nd.filter((c) => c.fn === 'createPartnerOrder').length, 0);
  }

  section('an order SP3ND wants to quote by hand');
  {
    // A review is a normal, resumable state in SP3ND's own words, not a fault.
    const env = withSp3nd({ review: true });
    const { buyerToken, item } = await listed(env);
    await call(env, 'POST', '/api/wishlist/claim', { token: buyerToken, body: { id: item } });
    const [claimId, askToken] = linkIn(env._sent[env._sent.length - 1]);
    const out = await call(env, 'POST', '/api/wishlist/address', {
      body: { claim: claimId, token: askToken, name: 'Ada', address1: '1 Main St', city: 'NY', country: 'United States', postalCode: '10007' }
    });
    eq('it waits rather than failing', out.body.status, 'reviewing');
    const asked = await call(env, 'POST', '/api/wishlist/pay', { token: buyerToken, body: { claim: claimId } });
    eq('and nobody can be asked to pay until SP3ND says it is ready', asked.status, 404);
  }

  section('only the buyer\'s own payment, for this order, once');
  {
    const env = withSp3nd();
    const { buyerToken, buyerWallet, item } = await listed(env);
    const quote = async (id) => {
      await call(env, 'POST', '/api/wishlist/claim', { token: buyerToken, body: { id } });
      const [claim, t] = linkIn(env._sent[env._sent.length - 1]);
      await call(env, 'POST', '/api/wishlist/address', {
        body: { claim, token: t, name: 'Ada', address1: '1 Main St', city: 'NY', country: 'United States', postalCode: '10007' }
      });
      await call(env, 'POST', '/api/wishlist/pay', { token: buyerToken, body: { claim } });
      return claim;
    };
    const paid = (claim, signature) => call(env, 'POST', '/api/wishlist/paid', { token: buyerToken, body: { claim, signature } });
    const good = { from: buyerWallet, usdc: 42500000, to: SP3ND_WALLET, memo: 'sp3nd:ord_1' };

    const early = pay(good);
    advance(10 * MIN);
    const claim = await quote(item);
    const statusOf = (id) => env._db.prepare('SELECT status FROM wishlist_claims WHERE id = ?').get(id).status;

    eq('a payment older than the order is refused', (await paid(claim, early)).status, 409);
    eq("a stranger's payment is refused", (await paid(claim, pay({ ...good, from: wallet(99) }))).status, 409);
    eq("another order's memo is refused", (await paid(claim, pay({ ...good, memo: 'sp3nd:ord_2' }))).status, 409);
    eq('a payment with no memo is refused', (await paid(claim, pay({ ...good, memo: null }))).status, 409);
    eq('and the order is still waiting', statusOf(claim), 'quoted');

    const sig = pay(good);
    const both = await Promise.all([paid(claim, sig), paid(claim, sig)]);
    eq('sent twice at once, both are told it is paid', both.map((r) => r.body.status).join(), 'paid,paid');
    eq('and it is recorded once', env._db.prepare('SELECT COUNT(*) AS n FROM payments WHERE signature = ?').get(sig).n, 1);

    const again = await joinByEmail(env, 'second-owner@example.com');
    const added = await call(env, 'POST', '/api/wishlist', { token: again, body: Object.assign({ url: AMZN2, title: 'Two' }, HERE) });
    const next = await quote(added.body.id);
    eq('the same payment cannot settle a second order', (await paid(next, sig)).status, 409);
    eq('which stays unpaid', statusOf(next), 'quoted');
  }

  section("a storefront's wishlist fee, and our one per cent of it");
  {
    const env = withSp3nd({ env: { PLATFORM_CUT_SITES: 'nova' } });
    const CREATOR = wallet(64);
    env._db.prepare(
      'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, ' +
      "usdc_pct, token_pct, platform_pct, status, created_at) " +
      "VALUES ('nova', ?, 'Nova', '[]', '[]', 'inv-nova', 100, 0, 10, 'live', ?)"
    ).run(CREATOR, Date.now());
    const { buyerToken, item } = await listed(env, { site: 'nova' });
    await call(env, 'POST', '/api/wishlist/claim', { token: buyerToken, body: { id: item, site: 'nova' } });
    const [claimId, askToken] = linkIn(env._sent[env._sent.length - 1]);
    await call(env, 'POST', '/api/wishlist/address', {
      body: { claim: claimId, token: askToken, name: 'Ada', address1: '1 Main St', city: 'NY', country: 'United States', postalCode: '10007' }
    });
    const owed = await call(env, 'POST', '/api/wishlist/pay',
      { token: buyerToken, body: { claim: claimId, site: 'nova' } });

    eq('the shop is still paid its own price in full', owed.body.amount, '42500000');
    eq('the buyer is still charged the same fee', owed.body.fee.shown, '0.42');
    eq('which goes to the storefront', owed.body.fee.to, CREATOR);
    // Our share comes OUT of their 0.42, not on top of it: 420000 micro-USDC
    // less our one per cent of it, 4200.
    eq('less our one per cent of it', owed.body.fee.amount, '415800');
    eq('which is ours', owed.body.ourFee.to, TREASURY);
    eq('and is exactly that one per cent', owed.body.ourFee.amount, 4200);
    eq('the two parts add back to the whole fee',
      String(BigInt(owed.body.fee.amount) + BigInt(owed.body.ourFee.amount)), '420000');
  }

  section('paying for it');
  {
    const env = withSp3nd();
    const { buyerToken, buyerWallet, item } = await listed(env);
    await call(env, 'POST', '/api/wishlist/claim', { token: buyerToken, body: { id: item } });
    const [claimId, askToken] = linkIn(env._sent[env._sent.length - 1]);
    await call(env, 'POST', '/api/wishlist/address', {
      body: { claim: claimId, token: askToken, name: 'Ada', address1: '1 Main St', city: 'NY', country: 'United States', postalCode: '10007' }
    });

    const owed = await call(env, 'POST', '/api/wishlist/pay', { token: buyerToken, body: { claim: claimId } });
    eq('the money goes to SP3ND, at the address SP3ND named', owed.body.payTo, SP3ND_WALLET);
    eq('for exactly what SP3ND asked', owed.body.amount, '42500000');
    eq('shown to the buyer in plain money', owed.body.total, '42.50');
    eq("and SP3ND's memo rides along", owed.body.memo, 'sp3nd:ord_1');
    // One percent, as a second transfer. It cannot be folded into SP3ND's own
    // amount, because SP3ND owns that figure.
    eq('this site takes one percent', owed.body.fee.shown, '0.42');
    eq('paid to the treasury', owed.body.fee.to, TREASURY);
    eq('in USDC base units', owed.body.fee.amount, '420000');
    eq('and on our own site there is no second share to take', owed.body.ourFee, null);

    const short = pay({ from: buyerWallet, usdc: 1000000, to: SP3ND_WALLET, memo: 'sp3nd:ord_1' });
    const tooLittle = await call(env, 'POST', '/api/wishlist/paid', { token: buyerToken, body: { claim: claimId, signature: short } });
    eq('a payment that is short is not a payment', tooLittle.status, 409);
    eq('and the shop is told nothing', env._sp3nd.filter((c) => c.fn === 'getPartnerOrder').length, 0);

    const sig = pay({ from: buyerWallet, usdc: 42500000, to: SP3ND_WALLET, memo: 'sp3nd:ord_1' });
    const done = await call(env, 'POST', '/api/wishlist/paid', { token: buyerToken, body: { claim: claimId, signature: sig } });
    eq('the full amount settles it', done.body.status, 'paid');
    eq('and the buyer gets the order number', done.body.order, 'SP-1001');
    eq('the item is marked bought', (await call(env, 'GET', '/api/wishlist')).body.community.length, 0);

    const toOwner = env._sent[env._sent.length - 1];
    eq('whoever listed it is told it is on its way', toOwner.to, 'owner@example.com');

    const twice = await call(env, 'POST', '/api/wishlist/paid', { token: buyerToken, body: { claim: claimId, signature: sig } });
    eq('saying so again changes nothing', twice.body.status, 'paid');
  }

  section("the cut follows the storefront it was listed on");
  {
    const env = withSp3nd();
    const nova = wallet(31);
    makeSite(env, 'nova', nova);
    const { buyerToken, item } = await listed(env, { site: 'nova' });
    await call(env, 'POST', '/api/wishlist/claim', { token: buyerToken, body: { id: item, site: 'nova' } });
    const [claimId, askToken] = linkIn(env._sent[env._sent.length - 1]);
    // Was https://nova.solquicks.com, which resolves to nothing: the wildcard
    // is on the hosting project but no DNS record exists for it. An email is
    // the worst place to put a dead link, so this is the served path form.
    ok('the email points at the creator\'s own storefront',
      env._sent[env._sent.length - 1].text.includes('https://solquicks.com/c/nova'),
      env._sent[env._sent.length - 1].text.slice(0, 200));
    await call(env, 'POST', '/api/wishlist/address', {
      body: { claim: claimId, token: askToken, name: 'Ada', address1: '1 Main St', city: 'NY', country: 'United States', postalCode: '10007' }
    });
    const owed = await call(env, 'POST', '/api/wishlist/pay', { token: buyerToken, body: { claim: claimId, site: 'nova' } });
    eq("the creator earns from their own community, not us", owed.body.fee.to, nova);
  }

  section("a paused storefront takes no cut of a wishlist buy");
  {
    // The fee here is the creator's in full, so pausing means the buyer pays
    // the shop's price and nothing on top -- not that we keep the creator's
    // percent while they are trying to work out where their money goes.
    const env = withSp3nd();
    const nova = wallet(32);
    makeSite(env, 'nova', nova);
    env._db.prepare('UPDATE sites SET payments_paused_at = ? WHERE slug = ?')
      .run(Date.now(), 'nova');
    const { buyerToken, item } = await listed(env, { site: 'nova' });
    await call(env, 'POST', '/api/wishlist/claim', { token: buyerToken, body: { id: item, site: 'nova' } });
    const [claimId, askToken] = linkIn(env._sent[env._sent.length - 1]);
    await call(env, 'POST', '/api/wishlist/address', {
      body: { claim: claimId, token: askToken, name: 'Ada', address1: '1 Main St',
        city: 'NY', country: 'United States', postalCode: '10007' }
    });
    // Read BEFORE paying: the figure stored when SP3ND priced it is what the
    // buyer sees on their own list of claims, and asking to pay rewrites it.
    // A stale fee here would promise a charge that never comes.
    const quotedList = await call(env, 'GET', '/api/wishlist/claim', { token: buyerToken });
    eq('their list shows no cut as soon as it is priced', quotedList.body.claims[0].fee, '0.00');
    eq('next to the price they really pay', quotedList.body.claims[0].total, '42.50');

    const owed = await call(env, 'POST', '/api/wishlist/pay',
      { token: buyerToken, body: { claim: claimId, site: 'nova' } });
    // No fee line at all, not a line reading zero: there is no instruction to
    // sign, so the buyer pays the shop's price and nothing else.
    eq('the buyer is asked for no cut while the storefront is paused', owed.body.fee, null);
    eq('and is still asked for the goods themselves, in full', owed.body.total, '42.50');
  }

  // --- A row worth reading: a picture, what it is, and why ----------------
  //
  // The point of the redesign. The assertions that matter here are the ones
  // about who may change a row, because an item is a public request for a
  // stranger's money and a row that can be edited underneath them is a way to
  // take it: claim a cheap thing, have it swapped for an expensive one.

  const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==';
  const PNG2 = 'data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4H';

  section('a row carries a picture, what it is, and why');
  {
    const env = envWithMail();
    const token = await joinByEmail(env, 'ada@example.com');
    const added = await call(env, 'POST', '/api/wishlist', {
      token,
      body: Object.assign({
        url: AMZN, title: 'Noise-cancelling headphones',
        summary: 'Over-ear, wired, for long train journeys',
        note: 'I work from trains three days a week and cannot hear myself think.',
        price: 328, image: PNG
      }, HERE)
    });
    eq('it goes up', added.status, 200);

    const [row] = (await call(env, 'GET', '/api/wishlist')).body.community;
    ok('the row points at a picture', /^\/api\/wishlist\/photo\//.test(row.photo || ''), String(row.photo));
    eq('but does not carry the bytes', row.image, undefined);
    const shot = await call(env, 'GET', row.photo);
    eq('and the picture is served from there', shot.status, 200);
    eq('what it is comes back', row.summary, 'Over-ear, wired, for long train journeys');
    ok('and why they want it', /cannot hear myself think/.test(row.note), String(row.note));
    eq('the price is the number they typed', row.price, 328);
  }

  section('the price is theirs, and is not allowed to be nonsense');
  {
    const env = envWithMail();
    const token = await joinByEmail(env, 'bo@example.com');
    const add = (price, url) => call(env, 'POST', '/api/wishlist', {
      token, body: Object.assign({ url, price }, HERE)
    });

    // Each of these is dropped rather than refused: a bad price should not
    // stop somebody posting the thing they want.
    await add(-5, AMZN);
    eq('a negative price is simply not shown', (await call(env, 'GET', '/api/wishlist')).body.community[0].price, null);

    const holder = await joinByEmail(env, 'cy@example.com');
    await call(env, 'POST', '/api/wishlist', { token: holder, body: Object.assign({ url: AMZN2, price: 'free' }, HERE) });
    const words = (await call(env, 'GET', '/api/wishlist')).body.community.find((r) => r.url === AMZN2);
    eq('and neither is a word', words.price, null);

    const dee = await joinByEmail(env, 'dee@example.com');
    await call(env, 'POST', '/api/wishlist', { token: dee, body: Object.assign({ url: 'https://www.ebay.com/itm/123456789012', price: 9e9 }, HERE) });
    const silly = (await call(env, 'GET', '/api/wishlist')).body.community.find((r) => /ebay/.test(r.url));
    eq('nor a number nobody is paying', silly.price, null);
  }

  section('the picture is checked on the server, not only in the browser');
  {
    const env = envWithMail();
    const token = await joinByEmail(env, 'eve@example.com');
    const tryImage = (image, url) => call(env, 'POST', '/api/wishlist', {
      token, body: Object.assign({ url, image }, HERE)
    });

    // The one that matters. An SVG is a document that can carry script, and
    // this is rendered on a page strangers read.
    const svg = await tryImage('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=', AMZN);
    eq('an SVG is refused', svg.status, 400);

    // Only data URLs. A link means our page fetches whatever is behind it
    // later, and whatever is behind it can change after it was approved.
    const linked = await tryImage('https://example.com/kettle.png', AMZN);
    eq('a link to somebody else\'s server is refused', linked.status, 400);

    const js = await tryImage('data:text/html;base64,PHNjcmlwdD4=', AMZN);
    eq('and so is anything that is not an image', js.status, 400);

    const huge = await tryImage('data:image/png;base64,' + 'A'.repeat(300000), AMZN);
    eq('an enormous one is refused', huge.status, 400);

    eq('none of them got onto the list', (await call(env, 'GET', '/api/wishlist')).body.community.length, 0);

    const good = await tryImage(PNG, AMZN);
    eq('a small PNG is fine', good.status, 200);
  }

  section('only the person whose item it is can change it');
  {
    const env = envWithMail();
    const mine = await joinByEmail(env, 'fay@example.com');
    const added = await call(env, 'POST', '/api/wishlist', {
      token: mine, body: Object.assign({ url: AMZN, title: 'A kettle', price: 40 }, HERE)
    });
    const id = added.body.id;

    const stranger = await joinByEmail(env, 'mal@example.com');
    const theirs = await call(env, 'POST', '/api/wishlist/edit', {
      token: stranger, body: { id, title: 'A gold kettle', price: 4000 }
    });
    eq('a stranger cannot edit it', theirs.status, 404);

    const out = await call(env, 'POST', '/api/wishlist/edit', { body: { id, title: 'Nope' } });
    eq('and neither can somebody signed in as nobody', out.status, 401);

    const still = (await call(env, 'GET', '/api/wishlist')).body.community.find((r) => r.id === id);
    eq('the title is untouched', still.title, 'A kettle');
    eq('and so is the price', still.price, 40);

    const ok1 = await call(env, 'POST', '/api/wishlist/edit', {
      token: mine, body: { id, title: 'A better kettle', summary: 'Stovetop, 1.5L', price: 55 }
    });
    eq('the person who listed it can', ok1.status, 200);
    const now = (await call(env, 'GET', '/api/wishlist')).body.community.find((r) => r.id === id);
    eq('the title changed', now.title, 'A better kettle');
    eq('what it is was added', now.summary, 'Stovetop, 1.5L');
    eq('and the price moved', now.price, 55);
  }

  section('an edit leaves alone what it does not mention');
  {
    const env = envWithMail();
    const token = await joinByEmail(env, 'gus@example.com');
    const added = await call(env, 'POST', '/api/wishlist', {
      token,
      body: Object.assign({ url: AMZN, title: 'A kettle', note: 'Mine broke', image: PNG, price: 40 }, HERE)
    });
    const id = added.body.id;

    await call(env, 'POST', '/api/wishlist/edit', { token, body: { id, price: 45 } });
    const after = (await call(env, 'GET', '/api/wishlist')).body.community[0];
    eq('the price changed', after.price, 45);
    eq('the note is still there', after.note, 'Mine broke');
    ok('and so is the picture', !!after.photo, String(after.photo));

    // Sending an empty one is how you take a picture off, as against leaving
    // it out, which is how you say nothing about it.
    await call(env, 'POST', '/api/wishlist/edit', { token, body: { id, image: '' } });
    eq('an empty picture clears it', (await call(env, 'GET', '/api/wishlist')).body.community[0].photo, null);

    const nothing = await call(env, 'POST', '/api/wishlist/edit', { token, body: { id } });
    eq('an edit that changes nothing says so', nothing.status, 400);

    const bad = await call(env, 'POST', '/api/wishlist/edit', {
      token, body: { id, image: 'data:image/svg+xml;base64,PHN2Zz4=' }
    });
    eq('and an edit cannot sneak an SVG in either', bad.status, 400);
    eq('nothing was written', (await call(env, 'GET', '/api/wishlist')).body.community[0].photo, null);

    const swapped = await call(env, 'POST', '/api/wishlist/edit', { token, body: { id, image: PNG2 } });
    eq('a good one replaces it', swapped.status, 200);
    ok('and it comes back', !!(await call(env, 'GET', '/api/wishlist')).body.community[0].photo);
  }

  section('an item somebody is buying cannot be changed underneath them');
  {
    // The attack this closes: list something cheap, wait for a stranger to
    // claim it, then edit it into something expensive before they pay. The
    // statement matches on status 'open', so a claimed row simply does not
    // match and nothing is written.
    const env = withSp3nd();
    const { ownerToken, buyerToken, item } = await listed(env);
    await call(env, 'POST', '/api/wishlist/claim', { token: buyerToken, body: { id: item } });

    const sneak = await call(env, 'POST', '/api/wishlist/edit', {
      token: ownerToken, body: { id: item, title: 'A car', price: 40000 }
    });
    eq('the person who listed it cannot edit it once it is claimed', sneak.status, 404);

    const row = env._db.prepare('SELECT title, price_usd, status FROM wishlist_items WHERE id = ?').get(item);
    eq('the title in the database is unchanged', row.title, 'A kettle');
    eq('and no price was written', row.price_usd, null);
    eq('and it is still being bought', row.status, 'claimed');

    const gone = await call(env, 'POST', '/api/wishlist/remove', { token: ownerToken, body: { id: item } });
    eq('nor can they pull it out from under the buyer', gone.status, 404);
  }

  section('a picture has its own address, and is not carried in the list');
  {
    const env = envWithMail();
    const token = await joinByEmail(env, 'hal@example.com');
    await call(env, 'POST', '/api/wishlist', {
      token, body: Object.assign({ url: AMZN, image: PNG }, HERE)
    });

    const list = await call(env, 'GET', '/api/wishlist');
    const row = list.body.community[0];

    // The point of the change: a long list used to carry every picture, so a
    // page of them was megabytes and all of it was read out of D1 each time.
    const asText = JSON.stringify(list.body);
    eq('the list does not contain the picture data', asText.includes('base64'), false);
    ok('the address carries a version, so it can be cached forever',
      /\?v=[A-Za-z0-9]+$/.test(row.photo), row.photo);

    const got = await call(env, 'GET', row.photo);
    eq('the picture is there', got.status, 200);
    eq('and says what it is', got.headers.get('Content-Type'), 'image/png');
    const cc = got.headers.get('Cache-Control') || '';
    ok('cached hard', /immutable/.test(cc), cc);
    // The word that makes removal work. Under public, a shared cache in front
    // of the worker would keep handing a taken-down picture to people who had
    // never seen it, and the 404 below would never get the chance to run.
    ok('but only in the viewer own browser, never a shared cache',
      /private/.test(cc) && !/public/.test(cc), cc);
    ok('and never sniffed into something else',
      /nosniff/.test(got.headers.get('X-Content-Type-Options') || ''));

    const tag = got.headers.get('ETag');
    ok('it has a version tag', !!tag, String(tag));
    const again = await call(env, 'GET', row.photo, { headers: { 'If-None-Match': tag } });
    eq('asking again with the tag sends no bytes back', again.status, 304);

    // Editing the picture has to change the address, or a cached copy would
    // outlive the thing it was a picture of.
    await call(env, 'POST', '/api/wishlist/edit', { token, body: { id: row.id, image: PNG2 } });
    const moved = (await call(env, 'GET', '/api/wishlist')).body.community[0];
    ok('changing the picture changes the address', moved.photo !== row.photo, moved.photo);
    eq('and the new one is served', (await call(env, 'GET', moved.photo)).headers.get('Content-Type'), 'image/webp');

    // The version is the picture, not the row. Changing the price must not
    // throw away a cached copy of a picture that did not change.
    await call(env, 'POST', '/api/wishlist/edit', { token, body: { id: row.id, price: 99 } });
    const repriced = (await call(env, 'GET', '/api/wishlist')).body.community[0];
    eq('changing the price leaves the picture cached', repriced.photo, moved.photo);
    eq('and the price really did change', repriced.price, 99);

    await call(env, 'POST', '/api/wishlist/remove', { token, body: { id: row.id } });
    eq('a taken-down item serves no picture', (await call(env, 'GET', moved.photo)).status, 404);
    eq('and neither does an id that never existed',
      (await call(env, 'GET', '/api/wishlist/photo/w_nope')).status, 404);
  }

  section('the person whose page it is can take anything off it');
  {
    // This did not exist, and it mattered the moment members could post
    // pictures: anyone could leave an image on somebody else's public page
    // and be the only person able to remove it.
    const env = envWithMail();
    const member = await joinByEmail(env, 'ivy@example.com');
    const added = await call(env, 'POST', '/api/wishlist', {
      token: member, body: Object.assign({ url: AMZN, title: 'Something unwelcome', image: PNG }, HERE)
    });
    const id = added.body.id;

    const stranger = await joinByEmail(env, 'nosy@example.com');
    eq('a passer-by still cannot take it down',
      (await call(env, 'POST', '/api/wishlist/remove', { token: stranger, body: { id } })).status, 404);
    eq('it is still up', (await call(env, 'GET', '/api/wishlist')).body.community.length, 1);

    const owner = signIn(env, TREASURY);
    const seen = await call(env, 'GET', '/api/wishlist', { token: owner });
    eq('the owner is told they can moderate', seen.body.moderator, true);
    eq('a signed-out reader is not', (await call(env, 'GET', '/api/wishlist')).body.moderator, false);

    const pulled = await call(env, 'POST', '/api/wishlist/remove', { token: owner, body: { id } });
    eq('the owner can take it down', pulled.status, 200);
    eq('and it is recorded as a moderator doing it', pulled.body.asOwner, true);
    eq('it is off the list', (await call(env, 'GET', '/api/wishlist')).body.community.length, 0);
    eq('and its picture stops being served',
      (await call(env, 'GET', '/api/wishlist/photo/' + id)).status, 404);
  }

  section('an owner moderates their own page and nobody else\'s');
  {
    const env = envWithMail();
    const nova = wallet(71);
    makeSite(env, 'nova', nova);

    // One item on the main site, one on the storefront.
    const a = await joinByEmail(env, 'jo@example.com');
    const main = await call(env, 'POST', '/api/wishlist', { token: a, body: Object.assign({ url: AMZN }, HERE) });
    const b = await joinByEmail(env, 'kit@example.com');
    const onNova = await call(env, 'POST', '/api/wishlist', {
      token: b, body: Object.assign({ url: AMZN2, site: 'nova' }, HERE)
    });

    const novaOwner = signIn(env, nova);
    const reach = await call(env, 'POST', '/api/wishlist/remove', {
      token: novaOwner, body: { id: main.body.id }
    });
    eq("a creator cannot reach onto the main site's list", reach.status, 404);

    // The one that matters, and the one the first version of this test missed:
    // above, the creator is simply not an owner of the main site, so it fails
    // the ownership check and never reaches the site clause at all. Here they
    // ARE an owner -- of nova -- and aim at an item on another list. Only the
    // site clause can stop this.
    const crossed = await call(env, 'POST', '/api/wishlist/remove', {
      token: novaOwner, body: { id: main.body.id, site: 'nova' }
    });
    eq('nor can they moderate another page while owning their own', crossed.status, 404);
    eq('the main item is still up', (await call(env, 'GET', '/api/wishlist')).body.community.length, 1);

    const mainOwner = signIn(env, TREASURY);
    const down = await call(env, 'POST', '/api/wishlist/remove', {
      token: mainOwner, body: { id: onNova.body.id, site: 'nova' }
    });
    eq("nor is the main site's owner a moderator of every storefront", down.status, 404);
    eq('the storefront item is still up',
      (await call(env, 'GET', '/api/wishlist?site=nova')).body.community.length, 1);

    const own = await call(env, 'POST', '/api/wishlist/remove', {
      token: novaOwner, body: { id: onNova.body.id, site: 'nova' }
    });
    eq('the creator can take down what is on their own page', own.status, 200);
  }

} catch (e) {
  ok('the suite ran to the end', false, (e && e.stack) || String(e));
}

finish();
