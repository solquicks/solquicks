// The points flip takes earned points only (owner's decision, 2026-12-22).
// Points bought with USDC buy things in the game, so they never go on a coin
// toss. Everything here goes through the real routes: buy, confirm, shop, flip.

import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { freshEnv, call, wallet, signIn, pay, eq, ok, section, finish } from './harness.mjs';

const row = (env, w) => env._db.prepare('SELECT points, bought FROM players WHERE wallet = ?').get(w);
const earn = (env, w, n) => env._db.prepare(
  'INSERT INTO players (wallet, points, created_at, updated_at) VALUES (?, ?, 0, 0) ON CONFLICT(wallet) DO UPDATE SET points = points + ?').run(w, n, n);
const flip = (env, token, wager) => call(env, 'POST', '/api/flip', { token, body: { wager, call: 'heads' } });
async function buyPoints(env, me, token, usd) {
  const h = (await call(env, 'POST', '/api/points/buy', { token, body: { usd } })).body;
  const sig = pay({ from: me, usdc: h.usdc, reference: h.reference });
  const c = await call(env, 'POST', '/api/points/confirm', { token, body: { ref: h.ref, signature: sig } });
  return { h, sig, c };
}

section('bought points cannot be wagered');
{
  const env = freshEnv(), me = wallet(1), token = signIn(env, me);
  const { h, sig, c } = await buyPoints(env, me, token, 5);
  eq('the purchase goes through', c.status, 200);
  eq('all of it counts as bought', row(env, me).bought, h.points);
  eq('and the page is told', c.body.player.bought, h.points);
  await call(env, 'POST', '/api/points/confirm', { token, body: { ref: h.ref, signature: sig } });
  eq('confirming twice does not count it twice', row(env, me).bought, h.points);
  const r = await flip(env, token, 10);
  eq('the smallest flip is refused', r.status, 400);
  ok('and says why', /only earned points/i.test(r.body.error), r.body.error);
  eq('nothing was taken', row(env, me).points, h.points);
  eq('no flip was recorded', env._db.prepare('SELECT COUNT(*) AS n FROM flips').get().n, 0);
}

section('earned points still can, and only those');
{
  const env = freshEnv(), me = wallet(2), token = signIn(env, me);
  const { h } = await buyPoints(env, me, token, 5);
  earn(env, me, 100);
  eq('one more than was earned is refused', (await flip(env, token, 101)).status, 400);
  const r = await flip(env, token, 100);
  eq('everything earned can be wagered', r.status, 200);
  eq('win or lose, only the earned part moved', row(env, me).points, h.points + (r.body.won ? 200 : 0));
  eq('and the bought part did not', row(env, me).bought, h.points);
}

section('many flips at once cannot reach the bought points');
{
  const env = freshEnv(), me = wallet(3), token = signIn(env, me);
  const { h } = await buyPoints(env, me, token, 5);
  earn(env, me, 100);
  await Promise.all(Array.from({ length: 20 }, () => flip(env, token, 100)));
  ok('the balance never drops below what was bought', row(env, me).points >= h.points, JSON.stringify(row(env, me)));
  eq('bought is unchanged', row(env, me).bought, h.points);
}

section('the shop uses bought points first');
{
  const env = freshEnv(), me = wallet(4), token = signIn(env, me);
  const { h } = await buyPoints(env, me, token, 5);
  earn(env, me, 1000);
  const shop = (item_id) => call(env, 'POST', '/api/game/shop/purchase', { token, body: { item_id } });
  eq('a 4,000-point gun is bought', (await shop('gun_void_cannon')).status, 200);
  eq('out of the bought points', row(env, me).bought, h.points - 4000);
  eq('leaving every earned point', row(env, me).points - row(env, me).bought, 1000);
  eq('a 1,200-point skin takes the rest of them', (await shop('ranger_rifle_epic')).status, 200);
  eq('bought never goes below zero', row(env, me).bought, 0);
  eq('and the total is right', row(env, me).points, h.points + 1000 - 4000 - 1200);
  const before = row(env, me);
  eq('a purchase that fails', (await shop('gun_nebula_beam')).status, 402);
  eq('changes neither number', JSON.stringify(row(env, me)), JSON.stringify(before));
}

section('the migration');
{
  const schema = fs.readFileSync(new URL('../schema.sql', import.meta.url), 'utf8');
  const db = new DatabaseSync(':memory:');
  db.exec(schema);
  db.exec('ALTER TABLE players DROP COLUMN bought');
  const add = db.prepare('INSERT INTO players (wallet, points, created_at, updated_at) VALUES (?, ?, 0, 0)');
  add.run('none', 700); add.run('holds', 9000); add.run('spent', 300); add.run('unpaid', 50);
  const buy = db.prepare("INSERT INTO point_purchases (ref, wallet, usd, bonus_pct, points, status, hold_until, created_at, reference) VALUES (?, ?, 5, 0, ?, ?, 0, 0, ?)");
  buy.run('a', 'holds', 2000, 'paid', 'ra'); buy.run('b', 'holds', 3000, 'paid', 'rb');
  buy.run('c', 'spent', 5000, 'paid', 'rc'); buy.run('d', 'unpaid', 5000, 'expired', 'rd');
  db.exec(fs.readFileSync(new URL('../migrations/014-bought-points.sql', import.meta.url), 'utf8'));
  const got = Object.fromEntries(db.prepare('SELECT wallet, bought FROM players').all().map((r) => [r.wallet, r.bought]));
  eq('someone who never bought', got.none, 0);
  eq('two purchases add up', got.holds, 5000);
  eq('never more than is still held', got.spent, 300);
  eq('an unpaid purchase does not count', got.unpaid, 0);
}

finish();
