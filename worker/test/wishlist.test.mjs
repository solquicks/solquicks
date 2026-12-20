// Profiles and the community wishlist: signing in with an email instead of a
// wallet, what a profile may post, and what the list gives away about the
// people on it. Harness in harness.mjs.

import { freshEnv as blankEnv, call, wallet, signIn, ok, eq, section, finish, advance, MIN, TREASURY } from './harness.mjs';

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
    const unverified = await call(noMail, 'POST', '/api/wishlist', { token: walletToken, body: Object.assign({ url: AMZN }, HERE) });
    eq('a member with no confirmed address cannot post', unverified.status, 400);
    eq('and is told why, in a way the page can act on', unverified.body.needsEmail, true);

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
    eq('a brand new wallet has no confirmed address, so it cannot post at all', sneak.status, 400);
  }

  section('the list, and what it does not say');
  {
    const env = envWithMail();
    const token = await joinByEmail(env, 'ivy@example.com');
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
    eq('named as they chose', list.body.community[0].by, 'Ivy');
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
} catch (e) {
  ok('the suite ran to the end', false, (e && e.stack) || String(e));
}

finish();
