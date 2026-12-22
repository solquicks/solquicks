// The owner's line to their community: who may post, who may read, what the
// unread count does, and that mail only reaches people who asked for it.
// Harness in harness.mjs.

import { freshEnv as blankEnv, call, wallet, signIn, ok, eq, section, finish, advance, MIN, TREASURY } from './harness.mjs';

const ADMIN = 'admin-token-for-tests';

function envWithMail(overrides = {}) {
  const sent = [];
  const env = blankEnv(Object.assign({
    ADMIN_TOKEN: ADMIN,
    EMAIL: { send: async (m) => { sent.push(m); } },
    EMAIL_FROM: 'hello@solquicks.com'
  }, overrides));
  env._sent = sent;
  return env;
}


/// A creator storefront, paid at `w`.
function site(env, slug, w) {
  env._db.prepare(
    'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, ' +
    "usdc_pct, token_pct, platform_pct, status, created_at) " +
    "VALUES (?, ?, ?, '[]', '[]', ?, 100, 0, 10, 'live', ?)"
  ).run(slug, w, slug, 'inv-' + slug, Date.now());
}

async function main() {
  section('only the owner can post');
  {
    const env = envWithMail();
    const stranger = signIn(env, wallet(1));

    const nobody = await call(env, 'POST', '/api/announcements', { body: { title: 'Hi', body: 'There' } });
    eq('a stranger cannot post to the main site', nobody.status, 403);

    const signedIn = await call(env, 'POST', '/api/announcements', {
      token: stranger, body: { title: 'Hi', body: 'There' }
    });
    eq('nor can any signed-in member', signedIn.status, 403);

    const posted = await call(env, 'POST', '/api/announcements', {
      token: ADMIN, body: { title: 'The wishlist is open', body: 'Post something you would like.' }
    });
    eq('the admin token can', posted.status, 200);
    eq('and it comes back as news by default', posted.body.announcement.kind, 'news');
    eq('with nothing emailed unless asked', posted.body.emailed, 0);

    const empty = await call(env, 'POST', '/api/announcements', { token: ADMIN, body: { title: '', body: 'x' } });
    eq('a headline is required', empty.status, 400);
    const silent = await call(env, 'POST', '/api/announcements', { token: ADMIN, body: { title: 'x', body: '' } });
    eq('and so is saying something', silent.status, 400);
  }

  section("a creator posts to their own storefront, and only theirs");
  {
    const env = envWithMail();
    const owner = wallet(2);
    const other = wallet(3);
    site(env, 'ivy', owner);
    site(env, 'rex', other);
    const ownerToken = signIn(env, owner);

    const mine = await call(env, 'POST', '/api/announcements?site=ivy', {
      token: ownerToken, body: { title: 'Half price today', body: 'On everything.', kind: 'deal' }
    });
    eq('the wallet a site pays into may post to it', mine.status, 200);
    eq('and the kind is kept', mine.body.announcement.kind, 'deal');

    const theirs = await call(env, 'POST', '/api/announcements?site=rex', {
      token: ownerToken, body: { title: 'Hello', body: 'From somebody else.' }
    });
    eq('but not to a storefront that is not theirs', theirs.status, 403);

    const main = await call(env, 'POST', '/api/announcements', {
      token: ownerToken, body: { title: 'Hello', body: 'From a creator.' }
    });
    eq('nor to the main site', main.status, 403);

    const onIvy = await call(env, 'GET', '/api/announcements?site=ivy');
    eq("it shows on the creator's own page", onIvy.body.announcements.length, 1);
    const onRex = await call(env, 'GET', '/api/announcements?site=rex');
    eq('and on nobody else’s', onRex.body.announcements.length, 0);
    const onMain = await call(env, 'GET', '/api/announcements');
    eq('and not on the main site either', onMain.body.announcements.length, 0);
  }

  section('what a member sees, and what counts as unread');
  {
    const env = envWithMail();
    await call(env, 'POST', '/api/announcements', { token: ADMIN, body: { title: 'One', body: 'First.' } });
    // Real posts are minutes apart, and the clock here is frozen unless moved.
    advance(MIN);
    await call(env, 'POST', '/api/announcements', { token: ADMIN, body: { title: 'Two', body: 'Second.' } });

    // Announcements are public: a visitor who has not signed in should still
    // be able to read the news.
    const out = await call(env, 'GET', '/api/announcements');
    eq('a signed-out visitor can read them', out.body.announcements.length, 2);
    eq('they just have no unread count', out.body.unread, 0);
    eq('and nothing is marked unread for them', out.body.announcements[0].unread, false);

    const token = signIn(env, wallet(4));
    const seen = await call(env, 'GET', '/api/announcements', { token });
    eq('a member has not read them yet', seen.body.unread, 2);
    eq('newest first', seen.body.announcements[0].title, 'Two');

    const marked = await call(env, 'POST', '/api/announcements/seen', { token });
    eq('opening the tab marks them read', marked.status, 200);
    const after = await call(env, 'GET', '/api/announcements', { token });
    eq('and the count clears', after.body.unread, 0);
    eq('with nothing still tinted', after.body.announcements.filter((a) => a.unread).length, 0);

    // A new one after that is unread again, without disturbing the old ones.
    advance(MIN);
    await call(env, 'POST', '/api/announcements', { token: ADMIN, body: { title: 'Three', body: 'Third.' } });
    const fresh = await call(env, 'GET', '/api/announcements', { token });
    eq('a later post is unread again', fresh.body.unread, 1);
    eq('and it is the new one', fresh.body.announcements.find((a) => a.unread).title, 'Three');

    const anon = await call(env, 'POST', '/api/announcements/seen');
    eq('marking read needs a session', anon.status, 401);
  }

  section('mail goes only to people who asked for it');
  {
    const env = envWithMail();

    // Three members: one opted in and confirmed, one opted in but never
    // confirmed the address, one who never ticked the box.
    const yes = signIn(env, wallet(5));
    await call(env, 'POST', '/api/profile/email/start', { token: yes, body: { email: 'yes@example.com' } });
    const code = (env._sent[env._sent.length - 1].text.match(/\b(\d{6})\b/) || [])[1];
    await call(env, 'POST', '/api/profile/email/verify', { token: yes, body: { email: 'yes@example.com', code } });
    await call(env, 'POST', '/api/profile', { token: yes, body: { newsletter: true } });

    const unconfirmed = signIn(env, wallet(6));
    await call(env, 'POST', '/api/profile/email/start', { token: unconfirmed, body: { email: 'maybe@example.com' } });
    await call(env, 'POST', '/api/profile', { token: unconfirmed, body: { newsletter: true } });

    const no = signIn(env, wallet(7));
    await call(env, 'POST', '/api/profile/email/start', { token: no, body: { email: 'no@example.com' } });
    const noCode = (env._sent[env._sent.length - 1].text.match(/\b(\d{6})\b/) || [])[1];
    await call(env, 'POST', '/api/profile/email/verify', { token: no, body: { email: 'no@example.com', code: noCode } });

    env._sent.length = 0;
    const posted = await call(env, 'POST', '/api/announcements', {
      token: ADMIN, body: { title: 'A deal', body: 'Half price.', email: true }
    });
    eq('it reaches exactly the one who asked', posted.body.emailed, 1);
    eq('so one mail went out', env._sent.length, 1);
    eq('to them', env._sent[0].to, 'yes@example.com');
    ok('and it says how to stop it', env._sent[0].text.includes('Turn it off on your profile'),
      env._sent[0].text);

    // An unconfirmed address is somebody else's inbox until it is proven.
    ok('never to an unconfirmed address',
      !env._sent.some((m) => m.to === 'maybe@example.com'), JSON.stringify(env._sent.map((m) => m.to)));
    ok('and never to somebody who did not tick the box',
      !env._sent.some((m) => m.to === 'no@example.com'), JSON.stringify(env._sent.map((m) => m.to)));

    env._sent.length = 0;
    await call(env, 'POST', '/api/announcements', { token: ADMIN, body: { title: 'Quiet', body: 'No mail.' } });
    eq('and a post that did not ask for mail sends none', env._sent.length, 0);
  }

  section('with no mail sender, nothing is claimed to have gone');
  {
    // The live site has no Resend key yet. A post must not report sending
    // mail it could not send.
    const env = blankEnv({ ADMIN_TOKEN: ADMIN });
    const token = signIn(env, wallet(8));
    env._db.prepare("UPDATE profiles SET email = 'a@b.com', email_ok = 1, newsletter = 1").run();

    const posted = await call(env, 'POST', '/api/announcements', {
      token: ADMIN, body: { title: 'Nothing sends', body: 'Yet.', email: true }
    });
    eq('the announcement still posts', posted.status, 200);
    eq('but it reports nothing sent', posted.body.emailed, 0);
  }

  section('taking one down');
  {
    const env = envWithMail();
    const posted = await call(env, 'POST', '/api/announcements', {
      token: ADMIN, body: { title: 'Oops', body: 'Wrong.' }
    });
    const id = posted.body.announcement.id;

    const stranger = signIn(env, wallet(9));
    const theirs = await call(env, 'DELETE', '/api/announcements/' + id, { token: stranger });
    eq('a member cannot take it down', theirs.status, 403);

    const gone = await call(env, 'DELETE', '/api/announcements/' + id, { token: ADMIN });
    eq('the owner can', gone.status, 200);
    // Deleting the post does not unsend the mail, and saying so beats letting
    // the owner believe it did.
    eq('and it does not pretend to recall an email', gone.body.emailRecalled, false);

    const left = await call(env, 'GET', '/api/announcements');
    eq('it is off the list', left.body.announcements.length, 0);

    const missing = await call(env, 'DELETE', '/api/announcements/' + id, { token: ADMIN });
    eq('deleting it twice says so plainly', missing.status, 404);
  }

  section('the owner can post from the site, without an admin token');
  {
    // The treasury wallet is the main site's owner. Posting from the site
    // itself is the whole point: an admin token in a browser would be a
    // secret handed to anyone who opened the console.
    const env = envWithMail({ TREASURY_WALLET: TREASURY });
    const owner = signIn(env, TREASURY);
    const posted = await call(env, 'POST', '/api/announcements', {
      token: owner, body: { title: 'From the owner', body: 'Signed in, no token.' }
    });
    eq('the treasury wallet may post', posted.status, 200);

    const sees = await call(env, 'GET', '/api/announcements', { token: owner });
    eq('and is told it owns the page', sees.body.owner, true);

    const member = signIn(env, wallet(11));
    const theirs = await call(env, 'GET', '/api/announcements', { token: member });
    eq('an ordinary member is not', theirs.body.owner, false);
    const tryIt = await call(env, 'POST', '/api/announcements', {
      token: member, body: { title: 'No', body: 'Thanks.' }
    });
    eq('and still cannot post', tryIt.status, 403);

    const down = await call(env, 'DELETE', '/api/announcements/' + posted.body.announcement.id, { token: owner });
    eq('the owner can take its own post down too', down.status, 200);
  }

  finish();
}

main();
