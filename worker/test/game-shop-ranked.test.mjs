// Moon Rangers: the skin shop, ranked ratings and game tickets.
//
// The shop spends the same Fox Points balance as everything else on the site,
// so what matters is that a skin costs the server's price, only approved points
// can be spent, nothing is bought twice — not even by two requests at once —
// and a failed purchase leaves the balance as it was.
//
// Ranked results come from the game server and change ratings everyone sees,
// so they need the server secret and must count once per match, however often
// they are sent. Tickets name a wallet for the game server: they must be
// signed, expire, and be useless with any other secret.

import { HOUR, clock, advance, freshEnv, call, wallet, signIn, ok, eq, section, finish } from './harness.mjs';
import { SHOP_ITEMS, RANKED_START, rankedTier, eloDelta } from '../src/game/routes.js';
import crypto from 'node:crypto';

const SECRET = 'game-server-test-secret-0123456789';
const balance = (env, w) => (env._db.prepare('SELECT points FROM players WHERE wallet = ?').get(w) || {}).points || 0;
const give = (env, w, pts) => env._db.prepare(
  'INSERT INTO players (wallet, points, created_at, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(wallet) DO UPDATE SET points = excluded.points'
).run(w, pts, clock, clock);
const owned = (env, w) => env._db.prepare('SELECT item_id FROM game_shop_owned WHERE wallet = ? ORDER BY item_id').all(w).map((r) => r.item_id);
const buy = (env, token, body) => call(env, 'POST', '/api/game/shop/purchase', { token, body });
const ranked = (env, body, token = SECRET) => call(env, 'POST', '/api/game/ranked/result', { token, body });
const rating = (env, w) => env._db.prepare('SELECT * FROM game_ranked WHERE wallet = ?').get(w);

section('the shop: price is the server\'s');
{
  const env = freshEnv();
  const me = wallet(1);
  const token = signIn(env, me);
  give(env, me, 3000);

  const r = await buy(env, token, { item_id: 'ranger_rifle_rare', price: 1 });
  eq('a purchase answers 200', r.status, 200);
  eq('costs the listed price, not the one in the body', balance(env, me), 3000 - SHOP_ITEMS.ranger_rifle_rare);
  eq('the skin is owned', owned(env, me).join(','), 'ranger_rifle_rare');
  const ledger = env._db.prepare("SELECT points FROM events WHERE wallet = ? AND type = 'game_shop'").all(me);
  eq('and the spend is in the ledger', ledger.map((e) => e.points).join(','), String(-SHOP_ITEMS.ranger_rifle_rare));

  for (const [why, id] of [['a gun that is free', 'gun_ranger_rifle'], ['a skin from the old shop', 'rf_default'], ['an unknown id', 'ranger_rifle_gold'],
    ['a prototype key', '__proto__'], ['a non-string', 42]]) {
    const bad = await buy(env, token, { item_id: id });
    eq(why + ' is refused', bad.status, 400);
  }
  eq('and none of them cost anything', balance(env, me), 3000 - SHOP_ITEMS.ranger_rifle_rare);
}

section('the shop: no double buying, no overspending');
{
  const env = freshEnv();
  const me = wallet(2);
  const token = signIn(env, me);
  give(env, me, 2600);

  eq('the first Legendary is bought', (await buy(env, token, { item_id: 'ranger_rifle_legendary' })).status, 200);
  const again = await buy(env, token, { item_id: 'ranger_rifle_legendary' });
  eq('buying it again is refused', again.status, 409);
  eq('and charged nothing', balance(env, me), 100);
  const poor = await buy(env, token, { item_id: 'moon_sniper_legendary' });
  eq('a skin the balance can\'t cover is refused', poor.status, 402);
  eq('saying what it costs', poor.body.price, 2500);
  eq('and the balance is untouched', balance(env, me), 100);
}

section('the shop: two purchases at the same moment');
{
  const env = freshEnv();
  const me = wallet(3);
  const token = signIn(env, me);
  give(env, me, 1300);
  const both = await Promise.all([buy(env, token, { item_id: 'moon_sniper_epic' }), buy(env, token, { item_id: 'meteor_minigun_epic' })]);
  eq('only one of two 1,200-point skins fits in 1,300', both.filter((r) => r.status === 200).length, 1);
  eq('the balance never goes below zero', balance(env, me), 100);
  eq('and one skin is owned', owned(env, me).length, 1);

  give(env, me, 5000);
  const same = await Promise.all([1, 2, 3].map(() => buy(env, token, { item_id: 'star_gun_legendary' })));
  eq('three buys of the same skin at once: one goes through', same.filter((r) => r.status === 200).length, 1);
  eq('and only it is charged', balance(env, me), 5000 - SHOP_ITEMS.star_gun_legendary);
}

section('the shop: guns');
{
  const env = freshEnv({ SERVER_TO_WORKER_SECRET: SECRET });
  const me = wallet(7);
  const token = signIn(env, me);
  eq('12 guns with 3 skins each, 4 guns and 6 traits to unlock', Object.keys(SHOP_ITEMS).length, 46);
  give(env, me, SHOP_ITEMS.gun_eclipse_rifle - 1);
  eq('one point short is refused', (await buy(env, token, { item_id: 'gun_eclipse_rifle' })).status, 402);
  eq('nothing is owned', owned(env, me).length, 0);
  eq('nothing is in the ledger', env._db.prepare("SELECT COUNT(*) AS n FROM events WHERE type = 'game_shop'").get().n, 0);
  give(env, me, SHOP_ITEMS.gun_eclipse_rifle);
  eq('the exact price is enough', (await buy(env, token, { item_id: 'gun_eclipse_rifle' })).status, 200);
  eq('and leaves nothing', balance(env, me), 0);
  give(env, me, 500 + SHOP_ITEMS.trait_dash);
  await buy(env, token, { item_id: 'trait_dash' });
  await buy(env, token, { item_id: 'ranger_rifle_rare' });
  const t = await call(env, 'POST', '/api/game/ticket', { token });
  const claims = JSON.parse(Buffer.from(t.body.ticket.split('.')[0], 'base64url').toString());
  eq('the game ticket lists bought guns, not skins', JSON.stringify(claims.g), '["eclipse_rifle"]');
  eq('and bought traits', JSON.stringify(claims.t), '["dash"]');
}

section('the shop: a failure half way takes nothing');
for (const [what, table, when] of [['the ledger', 'events', 'INSERT'], ['the balance', 'players', 'UPDATE']]) {
  const env = freshEnv();
  const me = wallet(8);
  const token = signIn(env, me);
  give(env, me, 5000);
  env._db.exec(`CREATE TRIGGER broken BEFORE ${when} ON ${table} BEGIN SELECT RAISE(ABORT, 'disk trouble'); END`);
  const r = await buy(env, token, { item_id: 'gun_void_cannon' });
  ok(what + ' failing is an error, not a sale', r.status >= 500, r.status);
  env._db.exec('DROP TRIGGER broken');
  eq('the points are still there', balance(env, me), 5000);
  eq('and nothing is owned', owned(env, me).length, 0);
  eq('so trying again works', (await buy(env, token, { item_id: 'gun_void_cannon' })).status, 200);
}

section('the shop: pending game points are not spendable');
{
  const env = freshEnv();
  const me = wallet(4);
  const token = signIn(env, me);
  give(env, me, 0);
  env._db.prepare("INSERT INTO game_pending_points (wallet, source, source_id, base_fp, status, created_at) VALUES (?, 'share', 'x', 5000, 'earned', ?)").run(me, clock);
  const r = await buy(env, token, { item_id: 'moon_shotgun_rare' });
  eq('5,000 points in review buy nothing', r.status, 402);
  eq('nothing is owned', owned(env, me).length, 0);
}

section('the shop: needs a session, and it is the session\'s wallet');
{
  const env = freshEnv();
  const me = wallet(5), victim = wallet(6);
  give(env, victim, 9000);
  eq('no session: 401', (await buy(env, null, { item_id: 'ranger_rifle_rare', wallet: victim })).status, 401);
  eq('a made-up token: 401', (await buy(env, 'nope', { item_id: 'ranger_rifle_rare' })).status, 401);
  const token = signIn(env, me);
  give(env, me, 0);
  await buy(env, token, { item_id: 'ranger_rifle_rare', wallet: victim });
  eq('naming another wallet spends nothing of theirs', balance(env, victim), 9000);
  const list = await call(env, 'GET', '/api/game/shop/owned', { token });
  eq('owned lists only this wallet', JSON.stringify(list.body.items), '[]');
}

section('ranked: tiers and Elo');
{
  eq('a new player is Silver', rankedTier(RANKED_START), 'Silver');
  eq('1700 is Moon', rankedTier(1700), 'Moon');
  eq('0 is Bronze', rankedTier(0), 'Bronze');
  eq('an even win gains 16', eloDelta(1000, 1000, 1, 32), 16);
  eq('an even loss loses 16', eloDelta(1000, 1000, 0, 32), -16);
  ok('beating a stronger side gains more', eloDelta(1000, 1400, 1, 32) > 16);
}

section('ranked: only the game server reports, and only once');
{
  const env = freshEnv({ SERVER_TO_WORKER_SECRET: SECRET });
  const [a1, a2, b1] = [wallet(10), wallet(11), wallet(12)];
  const body = { match_id: 'r1', winning_team: 'A', players: [{ wallet: a1, team: 'A' }, { wallet: a2, team: 'A' }, { wallet: b1, team: 'B' }] };

  eq('a player session can\'t report', (await ranked(env, body, signIn(env, a1))).status, 401);
  eq('no token can\'t either', (await ranked(env, body, null)).status, 401);
  eq('nothing changed', rating(env, a1), undefined);

  const r = await ranked(env, body);
  eq('the server reports', r.status, 200);
  eq('winners gain 16 at even strength', rating(env, a1).rating, 1016);
  eq('the loser drops 16', rating(env, b1).rating, 984);
  eq('wins and losses are counted', rating(env, a1).wins + '/' + rating(env, b1).losses, '1/1');

  const replay = await ranked(env, body);
  eq('a replay answers', replay.status, 200);
  eq('but changes nothing', rating(env, a1).rating + '/' + rating(env, a1).matches, '1016/1');

  const dup = await ranked(env, { match_id: 'r2', winning_team: 'A', players: [{ wallet: a1, team: 'A' }, { wallet: a1, team: 'B' }, { wallet: 'not-a-wallet', team: 'B' }] });
  eq('a wallet listed twice counts once, bad wallets not at all', dup.body.results.length, 1);
}

section('ranked: leaving is a loss, bots-only opponents count half');
{
  const env = freshEnv({ SERVER_TO_WORKER_SECRET: SECRET });
  const [a, b] = [wallet(20), wallet(21)];
  await ranked(env, { match_id: 'q1', winning_team: 'A', players: [{ wallet: a, team: 'A', forfeit: true }, { wallet: b, team: 'B' }] });
  eq('a winner who left early still loses', rating(env, a).losses, 1);
  const solo = wallet(22);
  await ranked(env, { match_id: 'q2', winning_team: 'A', players: [{ wallet: solo, team: 'A' }] });
  eq('beating bots moves rating half as much', rating(env, solo).rating, 1008);

  const board = await call(env, 'GET', '/api/game/ranked/leaderboard', {});
  eq('the leaderboard is public', board.status, 200);
  eq('and sorted by rating (the bots-only winner leads; both others lost)', board.body.rows[0].wallet, solo);
  eq('a forfeit costs the leaver like any loss', rating(env, a).rating, 984);
  const me = await call(env, 'GET', '/api/game/ranked/me', { token: signIn(env, wallet(23)) });
  eq('a player with no games starts at 1000', me.body.rating + ' ' + me.body.tier, '1000 Silver');
}

section('tickets: signed, short-lived, the session\'s wallet');
{
  const env = freshEnv({ SERVER_TO_WORKER_SECRET: SECRET });
  const me = wallet(30);
  eq('no session, no ticket', (await call(env, 'POST', '/api/game/ticket', {})).status, 401);
  const t = await call(env, 'POST', '/api/game/ticket', { token: signIn(env, me) });
  eq('a ticket is issued', t.status, 200);
  const [payload, sig] = t.body.ticket.split('.');
  const claims = JSON.parse(Buffer.from(payload, 'base64url').toString());
  eq('it names the session\'s wallet', claims.w, me);
  eq('and expires in 10 minutes', claims.exp - clock, 10 * 60 * 1000);
  const want = crypto.createHmac('sha256', SECRET).update('moon-rangers-ticket.v1.' + payload).digest('base64url');
  eq('signed with the shared secret, domain-separated', sig, want);
  const other = crypto.createHmac('sha256', 'another-secret').update('moon-rangers-ticket.v1.' + payload).digest('base64url');
  ok('a different secret gives a different signature', other !== sig);

  const unset = freshEnv();
  const u = await call(unset, 'POST', '/api/game/ticket', { token: signIn(unset, me) });
  eq('without the secret configured, no tickets', u.status, 503);
  advance(HOUR);
}

finish();
