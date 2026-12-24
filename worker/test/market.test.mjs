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

section('what is moving: one honest row per token');
{
  const deep = wallet(600), dollar = wallet(601);
  const priced = (n, price, h24, o) => {
    const p = pool(n, o);
    p.data.attributes.base_token_price_usd = String(price);
    p.data.attributes.price_change_percentage.h24 = String(h24);
    p.data.attributes.address = wallet(700 + n);
    return p;
  };
  const pageOne = trendingBody([
    priced(1, 0.5, 10),
    priced(2, 0.5, 900, { liquidity: 99999 }),
    priced(3, 2, 5, { base: deep, liquidity: 200000, created: '2026-01-01T00:00:00Z' }),
    priced(4, 1.0004, 0.1, { base: dollar }),
    priced(5, 60, 5, { base: SOL }),
    priced(6, 1, 5, { base: 'not-a-mint' }),
    Object.assign(priced(8, 3, 5, { liquidity: 1e9 }), {})
  ]);
  // a junk token against a junk token, claiming a billion
  pageOne.data[6].relationships.quote_token.data.id = 'solana_' + wallet(650);
  const pageTwo = trendingBody([priced(7, 2.1, 6, { base: deep, liquidity: 900000, created: '2026-12-20T00:00:00Z' })]);
  const out = _internals.moversFrom([pageOne, pageTwo, null]);
  eq('thin pools, junk pairs, dollars, SOL and bad addresses are left out', out.map((t) => t.symbol).sort().join(), 'T1,T7');
  const t = out.find((x) => x.mint === deep);
  eq('a token on two pages is listed once, from its deepest pool', t.liquidity, 900000);
  eq('and is as old as its oldest pool, so a new pool does not make it new', t.createdAt, Date.parse('2026-01-01T00:00:00Z'));
  eq('every window comes in the one answer', JSON.stringify(t.change), JSON.stringify({ '1h': 12.5, '6h': 40, '24h': 6 }));
  eq('volumes too', t.volume['6h'], 6000);
  const flipped = _internals.moversFrom([pageTwo, pageOne]).find((x) => x.mint === deep);
  eq('whichever page came first', flipped.liquidity + ' ' + flipped.createdAt, t.liquidity + ' ' + t.createdAt);
}

section('a token\'s chart: one call, shared, inside a budget');
{
  const real = wallet(801), fake = wallet(802);
  const pair = (address, reserve, base, quote) => ({
    attributes: { address, reserve_in_usd: String(reserve) },
    relationships: { base_token: { data: { id: 'solana_' + base } }, quote_token: { data: { id: 'solana_' + quote } } }
  });
  const candles = () => ({ data: { attributes: { ohlcv_list: [0, 1, 2].map((i) =>
    [Math.floor(Date.now() / 1000) - 1800 - i * 3600, 1, 1, 1, 60 - i, 5]).concat([[Math.floor(Date.now() / 1000) - 40 * 86400, 1, 1, 1, 9, 1], [1, 1, 1, 1, null, 1]]) } } });
  const up = (mint) => (url) => /\/ohlcv\//.test(url.pathname) ? candles()
    : /\/tokens\//.test(url.pathname) ? { data: [pair(fake, 1e9, wallet(803), mint), pair(real, 5e6, mint, USDC)] }
      : trendingBody(standardPools());
  const env = freshEnv();
  chain.gt = up(SOL);
  chain.gtCalls = [];
  const r = await call(env, 'GET', '/api/market/chart?mint=' + SOL);
  eq('answers', r.status, 200);
  const now = Math.floor(Date.now() / 1000);
  eq('oldest first, each price at the hour it closed, never in the future', JSON.stringify(r.body.points),
    JSON.stringify([[now - 5400, 58], [now - 1800, 59], [now, 60]]));
  ok('from the real pool, not the junk one claiming a billion', chain.gtCalls[1].includes('/pools/' + real + '/ohlcv/hour'), chain.gtCalls);
  eq('two calls, the first time', chain.gtCalls.length, 2);
  env._cache = freshEnv()._cache;
  await call(env, 'GET', '/api/market/chart?mint=' + SOL);
  eq('none for the next visitor', chain.gtCalls.length, 2);
  advance(61 * MIN);
  env._cache = freshEnv()._cache;
  await call(env, 'GET', '/api/market/chart?mint=' + SOL);
  eq('one an hour later: the pool is remembered', chain.gtCalls.length, 3);

  chain.gt = () => new Response('', { status: 429 });
  advance(61 * MIN);
  env._cache = freshEnv()._cache;
  eq('refused, the last copy is served', (await call(env, 'GET', '/api/market/chart?mint=' + SOL)).body.points.length, 3);
  advance(6 * 60 * MIN);
  env._cache = freshEnv()._cache;
  eq('but not one six hours old', (await call(env, 'GET', '/api/market/chart?mint=' + SOL)).body.points.length, 0);
  eq('a made-up token is refused', (await call(env, 'GET', '/api/market/chart?mint=hello')).status, 400);
}
{
  const env = freshEnv();
  chain.gt = (url) => /\/tokens\//.test(url.pathname) ? { data: [] } : trendingBody(standardPools());
  chain.gtCalls = [];
  for (let i = 0; i < 70; i++) { if (i % 30 === 29) advance(MIN); await call(env, 'GET', '/api/market/chart?mint=' + wallet(1000 + i)); }
  eq('unknown tokens can only spend half the day\'s calls', chain.gtCalls.length, 50);
  await call(env, 'GET', '/api/market/chart?mint=' + USDC);
  eq('so a listed token still gets its chart', chain.gtCalls.length, 51);
}
{
  // The day's calls all gone: the pair the page opens on still has its chart.
  const env = freshEnv();
  chain.gt = (url) => /\/ohlcv\//.test(url.pathname) ? { data: { attributes: { ohlcv_list: [[Math.floor(Date.now() / 1000) - 3600, 1, 1, 1, 60, 1]] } } }
    : /\/tokens\//.test(url.pathname) ? { data: [{ attributes: { address: wallet(801), reserve_in_usd: '5' }, relationships: { base_token: { data: { id: 'solana_' + SOL } }, quote_token: { data: { id: 'solana_' + USDC } } } }] }
      : trendingBody(standardPools());
  const day = Math.floor(Date.now() / 86400000);
  await env.DB.prepare('INSERT INTO rate_limits (k, n, expires) VALUES (?, 500, ?)').bind('marketdaily:all:' + day, (day + 1) * 86400000).run();
  await runScheduled(env);
  chain.gtCalls = [];
  eq('SOL\'s chart is kept by the cron, outside the visitors\' budget',
    (await call(env, 'GET', '/api/market/chart?mint=' + SOL)).body.points.length, 1);
  await call(env, 'GET', '/api/market/tokens');
  await call(env, 'GET', '/api/market/chart?mint=' + USDC);
  eq('and nothing else is asked for', chain.gtCalls.length, 0);
}

section('an empty answer from the provider does not stick');
{
  const candle = () => ({ data: { attributes: { ohlcv_list: [[Math.floor(Date.now() / 1000) - 3600, 1, 1, 1, 60, 1]] } } });
  const found = (mint) => ({ data: [{ attributes: { address: wallet(801), reserve_in_usd: '5' }, relationships: { base_token: { data: { id: 'solana_' + mint } }, quote_token: { data: { id: 'solana_' + USDC } } } }] });
  const answers = (search, candles) => (url) => /\/ohlcv\//.test(url.pathname) ? candles() : /\/tokens\//.test(url.pathname) ? search() : trendingBody(standardPools());
  const none = () => ({ data: [] });
  const noCandles = () => ({ data: { attributes: { ohlcv_list: [] } } });
  const points = async (env, mint) => { env._cache = freshEnv()._cache; return (await call(env, 'GET', '/api/market/chart?mint=' + mint)).body.points.length; };
  const asked = () => chain.gtCalls.filter((u) => /tokens\/|ohlcv/.test(u)).length;

  const env = freshEnv();
  chain.gt = answers(none, candle);
  await runScheduled(env);
  eq('told SOL has no pool, there is no chart', await points(env, SOL), 0);
  chain.gt = answers(() => found(SOL), candle);
  advance(61 * MIN);
  await runScheduled(env);
  eq('and an hour later it is back', await points(env, SOL), 1);

  await env.DB.prepare("DELETE FROM market_cache WHERE k = ?").bind('pool:' + SOL).run();
  chain.gt = answers(none, candle);
  advance(61 * MIN);
  await runScheduled(env);
  eq('a chart already drawn survives "no pool"', await points(env, SOL), 1);
  chain.gtCalls = [];
  for (let i = 0; i < 5; i++) await points(env, SOL);
  eq('without asking again for every visitor', asked(), 0);
  advance(6 * 60 * MIN);
  await runScheduled(env);
  eq('but not past six hours', await points(env, SOL), 0);

  const env2 = freshEnv();
  chain.gt = answers(() => found(SOL), candle);
  await runScheduled(env2);
  chain.gt = answers(() => found(SOL), noCandles);
  advance(61 * MIN);
  await runScheduled(env2);
  eq('nor does an answer with no prices wipe it', await points(env2, SOL), 1);
  chain.gtCalls = [];
  for (let i = 0; i < 5; i++) await points(env2, SOL);
  eq('and the next visitors do not each ask again', asked(), 0);
  chain.gt = answers(() => found(SOL), candle);
  advance(61 * MIN);
  await points(env2, SOL);
  eq('one does an hour later', asked(), 1);

  const env3 = freshEnv(), odd = wallet(4242);
  chain.gt = answers(none, candle);
  chain.gtCalls = [];
  await points(env3, odd);
  advance(61 * MIN);
  await points(env3, odd);
  eq('an unfamiliar token with no pool is not asked again within the hour', asked(), 1);
  advance(24 * 60 * MIN);
  await points(env3, odd);
  eq('only the next day', asked(), 2);
}

section('the cron writes the snapshot; page views read it');
{
  const env = freshEnv();
  geckoUp();
  chain.gtCalls = [];
  await runScheduled(env);
  eq('four calls per run, and SOL\'s chart', chain.gtCalls.filter((u) => /pools\?/.test(u) && !/tokens/.test(u)).length + '+' + chain.gtCalls.filter((u) => /tokens\/|ohlcv/.test(u)).length, '4+1');
  eq('three of them the busiest pools', chain.gtCalls.filter((u) => /pools\?sort=h24_volume_usd_desc&page=[123]&/.test(u)).length, 3);

  chain.gtCalls = [];
  const mv = await call(env, 'GET', '/api/market/movers');
  eq('movers answer', mv.status, 200);
  eq('with the tokens that qualify', mv.body.movers.length, 2);
  ok('and when they were read', mv.body.at > 0);
  eq('no page view reached GeckoTerminal', chain.gtCalls.length, 0);

  // Pages opened before this still ask the two old questions.
  const t = await call(env, 'GET', '/api/market/tokens');
  eq('tokens answer', t.status, 200);
  ok('prices asked for with 24h change, volume and market cap',
    /include_24hr_price_change=true&include_24hr_vol=true&include_market_cap=true/.test(chain.gtCalls[0]));
  const sol = t.body.tokens.find((x) => x.symbol === 'SOL');
  eq('SOL price is a number', sol.price, 61.21);
  eq('with its 24h change', sol.change24h, -0.77);
  eq('a token GeckoTerminal had no price for is left out', t.body.tokens.length, 2);
  eq('a missing market cap is null, not 0', t.body.tokens.find((x) => x.symbol === 'USDC').mcap, null);

  const tr = await call(env, 'GET', '/api/market/trending?window=6h');
  eq('trending answers', tr.status, 200);
  eq('for the window asked', tr.body.window, '6h');
  eq('thin pools filtered from the stored list too', tr.body.pools.length, 2);
  eq('one live call each', chain.gtCalls.length, 2);

  const bad = await call(env, 'GET', '/api/market/trending?window=7d');
  eq('an unknown window is refused', bad.status, 400);
}

section('a half-broken provider cannot spend the month');
for (const [name, gt] of [
  ['one page refused', (url) => /trending/.test(url.pathname) ? new Response('', { status: 429 }) : trendingBody([pool(1)])],
  ['nothing qualifies', () => trendingBody([])]
]) {
  const env = freshEnv();
  geckoUp();
  await runScheduled(env);
  advance(41 * MIN);
  chain.gt = gt;
  chain.gtCalls = [];
  for (let i = 0; i < 60; i++) { env._cache = freshEnv()._cache; advance(MIN / 2); await call(env, 'GET', '/api/market/movers'); }
  eq(name + ': half an hour of visitors makes no calls', chain.gtCalls.length, 0);
  advance(6 * 60 * MIN);
  env._cache = freshEnv()._cache;
  eq(name + ': and a list hours old is not called moving', (await call(env, 'GET', '/api/market/movers')).status, 503);
}

section('one page failing keeps the last good list');
{
  const env = freshEnv();
  geckoUp();
  await runScheduled(env);
  advance(41 * MIN);
  env._cache = freshEnv()._cache;
  chain.gt = (url) => /page=2/.test(url.search) ? new Response('', { status: 429 }) : trendingBody([pool(1)]);
  const r = await call(env, 'GET', '/api/market/movers');
  eq('the older list is served whole', r.body.movers.length, 2);
}

section('a stale snapshot is refreshed once; a dead source serves the stale one');
{
  const env = freshEnv();
  geckoUp();
  await call(env, 'GET', '/api/market/tokens');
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
  eq('still four calls per run, and a try at SOL\'s chart', chain.gtCalls.length, 5);
  ok('all to CoinGecko onchain', chain.gtCalls.every((u) => u.startsWith('https://api.coingecko.com/api/v3/onchain/')), chain.gtCalls[0]);
  ok('each with the key header', chain.gtKeys.every((k) => k === 'demo-test-key'));
  ok('same paths as GeckoTerminal', /\/onchain\/networks\/solana\/trending_pools\?duration=24h/.test(chain.gtCalls.join(' ')));
  const t = await call(env, 'GET', '/api/market/tokens');
  eq('and the snapshot serves the same', t.body.tokens.find((x) => x.symbol === 'SOL').price, 61.21);

  const keyless = freshEnv();
  chain.gtCalls = []; chain.gtKeys = [];
  await runScheduled(keyless);
  ok('without a key it stays on keyless GeckoTerminal', chain.gtCalls.every((u) => u.startsWith('https://api.geckoterminal.com/')) && chain.gtKeys.every((k) => k === null));
}

finish();
