// Market data: the cron snapshots GeckoTerminal into D1, the routes serve the
// snapshot, and a page view only reaches GeckoTerminal when the snapshot is
// missing or stale — under one site-wide budget. Also the trending filter:
// thin pools are dropped, a token appears once, and only real mints pass.

import { _internals } from '../src/index.js';
import { chain, freshEnv, call, wallet, ok, eq, section, finish, runScheduled, advance, MIN } from './harness.mjs';

const SOL = 'So11111111111111111111111111111111111111112';
const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

const priceBody = {
  data: { attributes: {
    token_prices: { [SOL]: '61.21', [USDC]: '1.0001' },
    h24_price_change_percentage: { [SOL]: '-0.77', [USDC]: '0.03' },
    h24_volume_usd: { [SOL]: '2270417762.4', [USDC]: '642137656.8' },
    market_cap_usd: { [SOL]: '838022259.9', [USDC]: null }
  } }
};

function pool(n, { liquidity = 500000, base = wallet(100 + n), h1 = '12.5', created = '2026-09-14T10:00:00Z' } = {}) {
  return {
    data: {
      id: 'solana_pool' + n, type: 'pool',
      attributes: {
        base_token_price_usd: '0.0004', reserve_in_usd: String(liquidity), pool_created_at: created,
        price_change_percentage: { h1: h1, h6: '40', h24: '90' },
        volume_usd: { h1: '1000', h6: '6000', h24: '24000' }
      },
      relationships: {
        base_token: { data: { id: 'solana_' + base, type: 'token' } },
        quote_token: { data: { id: 'solana_' + SOL, type: 'token' } },
        dex: { data: { id: 'pumpswap', type: 'dex' } }
      }
    },
    token: { id: 'solana_' + base, type: 'token', attributes: {
      address: base, symbol: 'T' + n, name: 'Token ' + n, decimals: 6,
      image_url: n === 1 ? 'https://assets.geckoterminal.com/missing.png' : 'https://assets.geckoterminal.com/t' + n
    } }
  };
}

function trendingBody(pools) {
  return {
    data: pools.map((p) => p.data),
    included: pools.map((p) => p.token).concat([{ id: 'solana_' + SOL, type: 'token', attributes: { address: SOL, symbol: 'SOL' } }])
  };
}

const standardPools = () => [pool(1), pool(2), pool(3, { liquidity: 9000 })];
function geckoUp() {
  chain.gt = (url) => url.pathname.includes('/simple/') ? priceBody : trendingBody(standardPools());
}

section('the trending filter');
{
  const dup = wallet(500);
  const pools = [
    pool(1),
    pool(2, { liquidity: 49999 }),                 // just under the floor
    pool(3, { base: dup }), pool(4, { base: dup }),  // the same token in two pools
    pool(5, { base: 'not-a-mint' })
  ].concat(Array.from({ length: 15 }, (_, i) => pool(10 + i)));
  const out = _internals.trendingFrom(trendingBody(pools), '1h');
  ok('a pool under $50k liquidity is left out', !out.some((t) => t.symbol === 'T2'));
  eq('a token trending in two pools is listed once', out.filter((t) => t.mint === dup).length, 1);
  ok('an address that is not a mint is left out', !out.some((t) => t.symbol === 'T5'));
  eq('the list stops at ten', out.length, 10);
  eq('the change is the one for the window asked about', out[0].change, 12.5);
  eq('GeckoTerminal\'s placeholder image is not passed on', out[0].icon, null);
  ok('a real image is', /^https:\/\/assets\.geckoterminal\.com\/t\d+$/.test(out[1].icon || ''), out[1].icon);
  eq('pool age comes through', out[0].createdAt, Date.parse('2026-09-14T10:00:00Z'));
}

section('the cron writes snapshots; page views read them');
{
  const env = freshEnv();
  geckoUp();
  chain.gtCalls = [];
  await runScheduled(env);
  eq('one price call and three trending calls per run', chain.gtCalls.length, 4);
  ok('prices asked for with 24h change, volume and market cap',
    /include_24hr_price_change=true&include_24hr_vol=true&include_market_cap=true/.test(chain.gtCalls[0]));

  chain.gtCalls = [];
  const t = await call(env, 'GET', '/api/market/tokens');
  eq('tokens answer', t.status, 200);
  const sol = t.body.tokens.find((x) => x.symbol === 'SOL');
  eq('SOL price is a number', sol.price, 61.21);
  eq('with its 24h change', sol.change24h, -0.77);
  eq('a token GeckoTerminal had no price for is left out', t.body.tokens.length, 2);
  eq('a missing market cap is null, not 0', t.body.tokens.find((x) => x.symbol === 'USDC').mcap, null);

  const tr = await call(env, 'GET', '/api/market/trending?window=6h');
  eq('trending answers', tr.status, 200);
  eq('for the window asked', tr.body.window, '6h');
  eq('thin pools filtered from the stored list too', tr.body.pools.length, 2);
  eq('no page view reached GeckoTerminal', chain.gtCalls.length, 0);

  const bad = await call(env, 'GET', '/api/market/trending?window=7d');
  eq('an unknown window is refused', bad.status, 400);
}

section('a stale snapshot is refreshed once; a dead source serves the stale one');
{
  const env = freshEnv();
  geckoUp();
  await runScheduled(env);
  advance(41 * MIN);
  env._cache = freshEnv()._cache;   // the edge copy has long expired by now
  chain.gtCalls = [];
  const live = await call(env, 'GET', '/api/market/tokens');
  eq('stale snapshot: one live call', chain.gtCalls.length, 1);
  ok('and a fresh timestamp', Date.now() - live.body.at < 1000);

  advance(41 * MIN);
  env._cache = freshEnv()._cache;
  chain.gt = () => new Response('', { status: 429 });
  const stale = await call(env, 'GET', '/api/market/tokens');
  eq('GeckoTerminal refusing still gets an answer', stale.status, 200);
  ok('the older snapshot, with its age', Date.now() - stale.body.at > 40 * MIN);
  const logged = env._db.prepare("SELECT COUNT(*) AS n FROM error_log WHERE route = 'market'").get().n;
  ok('the failure is logged', logged >= 1);
}

section('no snapshot and no source');
{
  const env = freshEnv();
  chain.gt = () => new Response('', { status: 503 });
  chain.gtCalls = [];
  const statuses = [];
  for (let i = 0; i < 8; i++) statuses.push((await call(env, 'GET', '/api/market/tokens')).status);
  eq('nothing to serve is a 503', statuses[0], 503);
  ok('live calls are capped site-wide at four a minute, not one per visitor',
    chain.gtCalls.length === 4, 'made ' + chain.gtCalls.length);
}

section('with a CoinGecko Demo key, the same calls go to CoinGecko under that key');
{
  const env = freshEnv({ COINGECKO_DEMO_KEY: 'demo-test-key' });
  geckoUp();
  chain.gtCalls = []; chain.gtKeys = [];
  await runScheduled(env);
  eq('still four calls per run', chain.gtCalls.length, 4);
  ok('all to CoinGecko onchain', chain.gtCalls.every((u) => u.startsWith('https://api.coingecko.com/api/v3/onchain/')), chain.gtCalls[0]);
  ok('each with the key header', chain.gtKeys.every((k) => k === 'demo-test-key'));
  ok('same paths as GeckoTerminal', /\/onchain\/networks\/solana\/trending_pools\?duration=1h/.test(chain.gtCalls.join(' ')));
  const t = await call(env, 'GET', '/api/market/tokens');
  eq('and the snapshot serves the same', t.body.tokens.find((x) => x.symbol === 'SOL').price, 61.21);

  const keyless = freshEnv();
  chain.gtCalls = []; chain.gtKeys = [];
  await runScheduled(keyless);
  ok('without a key it stays on keyless GeckoTerminal', chain.gtCalls.every((u) => u.startsWith('https://api.geckoterminal.com/')) && chain.gtKeys.every((k) => k === null));
}

finish();
