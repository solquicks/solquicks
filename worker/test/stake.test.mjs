// Off-chain Ranger staking (security fix 2026-10-29, H1): one active stake per
// Ranger, and ownership re-checked when points are claimed. Harness in harness.mjs.

import { chain, freshEnv, call, signIn, wallet, ok, eq, section, finish, advance, setClock, HOUR, START } from './harness.mjs';

const COLLECTION = wallet(200);
const R1 = wallet(301), R2 = wallet(302);
const A = wallet(1), B = wallet(2);

// who holds which Ranger right now, as the chain would say
const owner = {};
let dasDown = false;
chain.rpc.searchAssets = (params) => {
  if (dasDown) throw new Error('das down');
  const items = Object.keys(owner).filter((m) => owner[m] === params.ownerAddress)
    .map((id) => ({ id, content: { metadata: { name: 'Ranger' }, files: [], links: {} } }));
  return { total: items.length, items };
};
// a thrown stand-in must come back as an RPC failure, not crash the harness
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (dasDown && String(url).startsWith('https://mainnet.helius-rpc.com/') && JSON.parse(init.body).method === 'searchAssets') {
    return new Response('down', { status: 503 });
  }
  return realFetch(url, init);
};

const env = freshEnv({ MOON_RANGERS_COLLECTION: COLLECTION });
let ta = signIn(env, A), tb = signIn(env, B);
const rows = (mint) => env._db.prepare('SELECT wallet FROM staked_nfts WHERE mint = ?').all(mint).map((r) => r.wallet);

section('one active stake per Ranger');
{
  owner[R1] = A; owner[R2] = A;
  const s1 = await call(env, 'POST', '/api/stake', { token: ta, body: { mints: [R1, R2] } });
  eq('A stakes both Rangers', s1.status, 200);
  eq('both are staked', (s1.body.staked || []).length, 2);

  // A moves R1 to B. Before the fix B could stake it too, and both earned.
  owner[R1] = B;
  advance(24 * HOUR);
  ta = signIn(env, A); tb = signIn(env, B);
  const s2 = await call(env, 'POST', '/api/stake', { token: tb, body: { mints: [R1] } });
  eq('B, who now holds R1, can stake it', s2.status, 200);
  eq('and R1 has exactly one stake, B\'s', JSON.stringify(rows(R1)), JSON.stringify([B]));
  const a = await call(env, 'GET', '/api/me', { token: ta });
  eq('A is left staking only the Ranger it still holds', a.body.player.stakedMints.join(','), R2);
  eq('A\'s stake count follows', a.body.player.stake.count, 1);
  ok('A keeps what R1 earned while it was verifiably A\'s, and no more',
    a.body.player.pending >= 100 && a.body.player.pending <= 200, String(a.body.player.pending));

  // the database itself refuses a second row for the same Ranger
  let threw = false;
  try { env._db.prepare('INSERT INTO staked_nfts (wallet, mint, since) VALUES (?, ?, ?)').run(A, R1, 1); } catch (e) { threw = true; }
  ok('a second stake of the same Ranger cannot be written at all', threw);

  const again = await call(env, 'POST', '/api/stake', { token: ta, body: { mints: [R1] } });
  eq('A cannot stake R1 back while B holds it', again.status, 403);
}

section('claiming re-checks ownership');
{
  advance(24 * HOUR);
  ta = signIn(env, A); tb = signIn(env, B);
  // B sells R1 on. B's stake row is still there until something checks.
  owner[R1] = wallet(3);
  const before = await call(env, 'GET', '/api/me', { token: tb });
  ok('B shows something pending', before.body.player && before.body.player.pending > 0, JSON.stringify(before));
  const c = await call(env, 'POST', '/api/claim', { token: tb });
  eq('claiming works', c.status, 200);
  eq('but R1 is no longer staked by B once it has left', JSON.stringify(rows(R1)), '[]');
  ok('and B is paid only up to when R1 was last seen in B\'s wallet (one day), not for the time since',
    c.body.awarded <= 100, String(c.body.awarded));

  dasDown = true;
  advance(HOUR);
  const d = await call(env, 'POST', '/api/claim', { token: ta });
  eq('with the ownership check down, a staker\'s claim is refused rather than paid blind', d.status, 503);
  const u = await call(env, 'POST', '/api/unstake', { token: ta, body: { mints: [R2] } });
  eq('but unstaking still works with the check down', u.status, 200);
  dasDown = false;
}

section('holder perks count only a recently verified stake');
{
  const env2 = freshEnv({ MOON_RANGERS_COLLECTION: COLLECTION });
  const C = wallet(4);
  const tc = signIn(env2, C);
  // a stake row from before migration 005, never verified
  env2._db.prepare('INSERT INTO staked_nfts (wallet, mint, since) VALUES (?, ?, ?)').run(C, wallet(305), 1);
  env2._db.prepare('INSERT INTO stakes (wallet, staked, since, count, banked) VALUES (?, 1, 1, 1, 0)').run(C);
  const q1 = await call(env2, 'GET', '/api/booking/types', { token: tc });
  owner[wallet(305)] = C;
  await call(env2, 'GET', '/api/rangers', { token: tc });
  const q2 = await call(env2, 'GET', '/api/booking/types', { token: tc });
  eq('an unverified stake from before the fix is not a holder', q1.body.tier, null);
  eq('once the chain has confirmed it, it is', q2.body.tier, 'ranger');
  advance(25 * HOUR);
  const tc2 = signIn(env2, C);
  const q3 = await call(env2, 'GET', '/api/booking/types', { token: tc2 });
  eq('and a day later without a fresh check it is not again', q3.body.tier, null);
  const v = env2._db.prepare('SELECT verified_at FROM staked_nfts WHERE wallet = ?').get(C);
  ok('visiting the Rangers page stamps the stake as verified', v && v.verified_at > 0);
}

// ── the rate going from 100 to 1,000 a day ──
//
// Accrual is recomputed from `since` on every read, so raising the constant
// on its own would have paid every existing staker ten times over for days
// they had already earned at the old rate. The clock is split at a fixed
// instant instead. These check the split, because getting it wrong hands out
// points that were never earned and nobody would notice until a payout.
section('the rate rises without repaying the past');
{
  const CUT = Date.UTC(2026, 11, 23, 0, 0, 0);
  const env3 = freshEnv();
  const D = wallet(41), E = wallet(42), F = wallet(43);
  const R = wallet(44), R2 = wallet(45), R3 = wallet(46);
  chain.rpc.searchAssets = ([params]) => ({
    items: [{ id: R }, { id: R2 }, { id: R3 }].filter(() =>
      params && params.ownerAddress && true),
    total: 3
  });

  // D stakes ten whole days before the change and reads a day after it.
  setClock(CUT - 10 * 24 * HOUR);
  let td = signIn(env3, D);
  chain.rpc.searchAssets = () => ({ items: [{ id: R }], total: 1 });
  await call(env3, 'POST', '/api/stake', { token: td, body: { mints: [R] } });
  setClock(CUT + 1 * 24 * HOUR);
  td = signIn(env3, D);
  const d = await call(env3, 'GET', '/api/me', { token: td });
  // ten days at 100 = 1,000, then one day at 1,000 = 1,000. Two thousand.
  eq('a stake spanning the change earns the old rate before it and the new rate after',
    d.body.player.pending, 2000);

  // E stakes entirely after the change: five days, all at the new rate.
  setClock(CUT + 2 * 24 * HOUR);
  let te = signIn(env3, E);
  chain.rpc.searchAssets = () => ({ items: [{ id: R2 }], total: 1 });
  await call(env3, 'POST', '/api/stake', { token: te, body: { mints: [R2] } });
  setClock(CUT + 7 * 24 * HOUR);
  te = signIn(env3, E);
  const e = await call(env3, 'GET', '/api/me', { token: te });
  eq('a stake begun after the change earns the new rate throughout', e.body.player.pending, 5000);

  // F stakes and unstakes entirely before the change: untouched by any of it.
  const env4 = freshEnv();
  setClock(CUT - 30 * 24 * HOUR);
  let tf = signIn(env4, F);
  chain.rpc.searchAssets = () => ({ items: [{ id: R3 }], total: 1 });
  await call(env4, 'POST', '/api/stake', { token: tf, body: { mints: [R3] } });
  setClock(CUT - 26 * 24 * HOUR);
  tf = signIn(env4, F);
  const f = await call(env4, 'GET', '/api/me', { token: tf });
  eq('four days wholly before the change are still worth 100 a day', f.body.player.pending, 400);

  // The board has its own copy of the sum, in SQL. If the two ever disagree
  // a staker sees one number on the page and a different one on the board.
  // The board joins from `players`, so a wallet that has only ever staked is
  // not on it at all. Give D a point so the row exists and the sums can be
  // compared; the point is the stake half, not the join.
  setClock(CUT + 1 * 24 * HOUR);
  env3._db.prepare('INSERT INTO players (wallet, points, created_at, updated_at) VALUES (?, ?, ?, ?) ' +
    'ON CONFLICT(wallet) DO UPDATE SET points = excluded.points').run(D, 1, CUT, CUT);
  const board = await call(env3, 'GET', '/api/leaderboard');
  const mine = (board.body.players || []).filter((p) => p.wallet === D)[0];
  ok('the leaderboard agrees with the balance across the change',
    mine && mine.points === d.body.player.pending + 1,
    JSON.stringify({ board: mine && mine.points, me: d.body.player.pending }));

  setClock(START);
}

finish();
