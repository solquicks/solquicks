// The profile hub: one username, a picture that is either an NFT they hold or
// a photo they sent, the links they chose, and the newsletter they opted into.
// Plus the daily bonus for wearing a Moon Ranger. Harness in harness.mjs.

import { freshEnv as blankEnv, call, wallet, signIn, ok, eq, section, finish, chain, runScheduled, TREASURY } from './harness.mjs';

// Mints are pubkeys like any other, so the harness's own generator makes them:
// a made-up string is not valid base58 and would be refused before the chain
// was ever asked, which would make these tests pass for the wrong reason.
const RANGERS = wallet(90);
const RANGER_MINT = wallet(91);
const OTHER_MINT = wallet(92);

function env0(overrides = {}) {
  return blankEnv(Object.assign({ MOON_RANGERS_COLLECTION: RANGERS }, overrides));
}

// A one-pixel PNG, as a browser would send it after shrinking a photo.
const PHOTO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

/// What the chain would say about a mint. `owner` is who holds it, and
/// `collection` decides whether it counts as a Ranger.
function asset(id, owner, collection) {
  return {
    id: id,
    ownership: { owner: owner },
    content: { links: { image: 'https://cdn.example/' + id + '.png' }, metadata: { name: 'Ranger #7' } },
    grouping: collection ? [{ group_key: 'collection', group_value: collection }] : []
  };
}

async function main() {
  section('one name, and the links beside it');
  {
    const env = env0();
    const w = wallet(1);
    const token = signIn(env, w);

    const saved = await call(env, 'POST', '/api/profile', {
      token, body: { handle: 'ivy', bio: 'Here for the rangers.', x: '@ivy', website: 'ivy.dev' }
    });
    eq('the profile saves', saved.status, 200);
    eq('the username is the name', saved.body.profile.handle, 'ivy');
    eq('the bio is kept', saved.body.profile.bio, 'Here for the rangers.');
    // Stored as a bare handle, whatever shape it arrived in, so the page
    // renders one thing rather than three.
    eq('an @ is stripped from the X handle', saved.body.profile.x, 'ivy');
    ok('a bare domain becomes a real address', saved.body.profile.website.startsWith('https://ivy.dev'),
      saved.body.profile.website);

    const full = await call(env, 'POST', '/api/profile', { token, body: { x: 'https://x.com/ivy/status/9' } });
    eq('a pasted X link becomes the handle', full.body.profile.x, 'ivy');

    const bad = await call(env, 'POST', '/api/profile', { token, body: { x: 'not a handle!' } });
    eq('rubbish is refused rather than stored', bad.status, 400);

    // A `javascript:` address saved here would run in every visitor's page the
    // moment the profile was shown.
    const script = await call(env, 'POST', '/api/profile', { token, body: { website: 'javascript:alert(1)' } });
    eq('a script address is refused', script.status, 400);
    const nodot = await call(env, 'POST', '/api/profile', { token, body: { website: 'localhost' } });
    eq('something that is not an address is refused', nodot.status, 400);

    const stillThere = await call(env, 'GET', '/api/profile', { token });
    eq('and none of that changed what was saved', stillThere.body.profile.website, saved.body.profile.website);

    // Two names for one person was the first thing anybody asked about.
    const old = await call(env, 'POST', '/api/profile', { token, body: { display: 'Ivy The Second' } });
    eq('a display name alone changes nothing', old.status, 400);
    const unchanged = await call(env, 'GET', '/api/profile', { token });
    eq('so there is still one name', unchanged.body.profile.handle, 'ivy');
  }

  section('a picture you hold, or one you took');
  {
    const env = env0();
    const w = wallet(2);
    const token = signIn(env, w);
    const saveRpc = chain.rpc.getAsset;
    chain.rpc.getAsset = (p) => (p.id === RANGER_MINT ? asset(RANGER_MINT, w, RANGERS)
      : p.id === OTHER_MINT ? asset(OTHER_MINT, w, null) : null);

    const r = await call(env, 'POST', '/api/profile/avatar', { token, body: { mint: RANGER_MINT } });
    eq('a Ranger they hold can be their picture', r.status, 200);
    eq('the picture is the one on chain', r.body.profile.avatar, 'https://cdn.example/' + RANGER_MINT + '.png');
    eq('and it is remembered as an NFT', r.body.profile.avatarKind, 'nft');
    eq('the mint is kept, so it can be re-checked later', r.body.profile.avatarMint, RANGER_MINT);
    eq('and it earns', r.body.rangerPfp, true);

    const plain = await call(env, 'POST', '/api/profile/avatar', { token, body: { mint: OTHER_MINT } });
    eq('any other NFT works too', plain.status, 200);
    eq('it just does not earn', plain.body.rangerPfp, false);

    // Somebody else's Ranger, named by a member who does not hold it.
    chain.rpc.getAsset = () => asset(RANGER_MINT, wallet(3), RANGERS);
    const theft = await call(env, 'POST', '/api/profile/avatar', { token, body: { mint: RANGER_MINT } });
    eq('an NFT they do not hold is refused', theft.status, 403);
    const after = await call(env, 'GET', '/api/profile', { token });
    eq('and the picture they had is untouched', after.body.profile.avatarMint, OTHER_MINT);

    const photo = await call(env, 'POST', '/api/profile/avatar', { token, body: { photo: PHOTO } });
    eq('a photo is accepted', photo.status, 200);
    eq('and marked as one', photo.body.profile.avatarKind, 'upload');
    eq('with no mint left behind to earn on', photo.body.profile.avatarMint, null);

    // An SVG is a document that can carry script, so it is not a picture here.
    const svg = await call(env, 'POST', '/api/profile/avatar', {
      token, body: { photo: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' }
    });
    eq('an SVG is refused', svg.status, 400);

    const cleared = await call(env, 'POST', '/api/profile/avatar', { token, body: { clear: true } });
    eq('a picture can be taken off', cleared.body.profile.avatar, null);
    eq('and the kind goes with it', cleared.body.profile.avatarKind, null);

    const nothing = await call(env, 'POST', '/api/profile/avatar', { token, body: {} });
    eq('sending neither is refused', nothing.status, 400);
    chain.rpc.getAsset = saveRpc;
  }

  section('ten points a day for wearing a Ranger');
  {
    const env = env0();
    const w = wallet(4);
    const token = signIn(env, w);
    const saveRpc = chain.rpc.getAsset;
    chain.rpc.getAsset = () => asset(RANGER_MINT, w, RANGERS);
    await call(env, 'POST', '/api/profile/avatar', { token, body: { mint: RANGER_MINT } });

    await runScheduled(env);
    const one = env._db.prepare('SELECT points FROM players WHERE wallet = ?').get(w);
    eq('the bonus is paid once', one.points, 10);

    // A sweep that runs again the same day must not pay again: the day is part
    // of the primary key precisely so a retry cannot double up.
    await runScheduled(env);
    const two = env._db.prepare('SELECT points FROM players WHERE wallet = ?').get(w);
    eq('and not twice in one day', two.points, 10);

    const rows = env._db.prepare('SELECT type, points FROM events WHERE wallet = ?').all(w);
    const bonus = rows.filter((e) => e.type === 'ranger-pfp');
    eq('with one event to show for it', bonus.length, 1);
    chain.rpc.getAsset = saveRpc;
  }

  section('a Ranger that is sold stops earning');
  {
    const env = env0();
    const w = wallet(5);
    const token = signIn(env, w);
    const saveRpc = chain.rpc.getAsset;
    chain.rpc.getAsset = () => asset(RANGER_MINT, w, RANGERS);
    await call(env, 'POST', '/api/profile/avatar', { token, body: { mint: RANGER_MINT } });

    // Sold overnight. The picture is still set, but it is not theirs now.
    chain.rpc.getAsset = () => asset(RANGER_MINT, wallet(6), RANGERS);
    await runScheduled(env);
    const row = env._db.prepare('SELECT points FROM players WHERE wallet = ?').get(w);
    eq('nothing is paid for an NFT they no longer hold', (row && row.points) || 0, 0);

    // A lookup that fails is not a holding that failed. Skipping is right:
    // paying on a failed read would pay for a Ranger that is gone.
    chain.rpc.getAsset = () => { throw new Error('rpc down'); };
    await runScheduled(env);
    const after = env._db.prepare('SELECT points FROM players WHERE wallet = ?').get(w);
    eq('and nothing is paid when the chain cannot be read', (after && after.points) || 0, 0);
    chain.rpc.getAsset = saveRpc;
  }

  section('the newsletter is opted into, never assumed');
  {
    const env = env0();
    const token = signIn(env, wallet(7));

    const fresh = await call(env, 'GET', '/api/profile', { token });
    eq('nobody is signed up by default', fresh.body.profile.newsletter, false);

    const on = await call(env, 'POST', '/api/profile', { token, body: { newsletter: true } });
    eq('they can opt in', on.status, 200);
    const read = await call(env, 'GET', '/api/profile', { token });
    eq('and it sticks', read.body.profile.newsletter, true);
    const when = env._db.prepare('SELECT newsletter_at FROM profiles WHERE id = ?').get(read.body.profile.id);
    ok('with a record of when they agreed', when.newsletter_at > 0, when.newsletter_at);

    const off = await call(env, 'POST', '/api/profile', { token, body: { newsletter: false } });
    eq('and they can opt back out', off.status, 200);
    const gone = await call(env, 'GET', '/api/profile', { token });
    eq('which also sticks', gone.body.profile.newsletter, false);
  }

  section('none of it is open to a stranger');
  {
    const env = env0();
    const nobody = await call(env, 'POST', '/api/profile/avatar', { body: { photo: PHOTO } });
    eq('setting a picture needs a session', nobody.status, 401);
    const list = await call(env, 'GET', '/api/profile/nfts');
    eq('so does listing what you hold', list.status, 401);
  }

  finish();
}

main();
