// Finance tools (src/finance.js): xStock gaps and what is normal for them,
// cost to buy, wallet history, the token safety check, stablecoin yields, the
// admin-only revenue view, and the scaled-amount fix in wallet holdings.

import { chain, freshEnv, call, wallet, ok, eq, section, finish, runScheduled, advance, setClock, signIn, START, MIN, HOUR, USDC } from './harness.mjs';
import { marketOpen } from '../src/finance.js';
import { XSTOCKS } from '../src/xstocks.js';

const SPY = XSTOCKS[0][0];
const SECOND = XSTOCKS[1][0];
const T22 = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';
const SPL = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBdkW3fmFNdgjQi';

// Jupiter's price answer for SPYx: the token, the stock beside it, and the
// scaled-UI multiplier. `gap` sets how far the token sits from the stock.
let spyGap = 0;
let stockAt = () => new Date(Date.now()).toISOString();
function priceFor(ids) {
  const out = {};
  if (ids.includes(SPY)) {
    out[SPY] = {
      usdPrice: 700 * (1 + spyGap), decimals: 8, priceChange24h: 0.2, liquidity: 2600000,
      stockData: { price: 700, updatedAt: stockAt() },
      scaledUiConfig: { multiplier: 1.01 },
    };
  }
  // the second one has a token price and no stock price: it is left out
  if (ids.includes(SECOND)) out[SECOND] = { usdPrice: 100, decimals: 8, liquidity: 10 };
  return out;
}
chain.jup = (url) => {
  if (url.pathname.endsWith('/price/v3')) return priceFor(url.searchParams.get('ids').split(','));
  if (url.pathname.endsWith('/swap/v1/quote')) {
    const usd = Number(url.searchParams.get('amount')) / 1e6;
    // a bigger order gets a slightly worse price
    const perShare = 700 * (1 + usd / 1e7);
    const shares = usd / perShare;
    return {
      outAmount: String(Math.round(shares / 1.01 * 1e8)),
      priceImpactPct: String(usd / 1e7),
      routePlan: [{ swapInfo: { label: 'Meteora DLMM' } }],
    };
  }
  if (url.pathname.endsWith('/lend/v1/earn/tokens')) {
    return [
      { assetAddress: USDC, decimals: 6, totalAssets: '452698362971418', totalRate: '322',
        asset: { symbol: 'USDC', price: '1' } },
      { assetAddress: 'x', decimals: 6, totalAssets: '1000000', totalRate: '900', asset: { symbol: 'USDT', price: '1' } },
      { assetAddress: 'y', decimals: 9, totalAssets: '999999999999999', totalRate: '500', asset: { symbol: 'SOL', price: '150' } },
    ];
  }
  if (url.pathname.endsWith('/tokens/v2/search')) {
    return url.searchParams.get('query').split(',').map((id) => ({
      id, symbol: 'TKN', name: 'Token', decimals: 6, isVerified: id !== wallet(66),
      liquidity: id === wallet(66) ? 100 : 5e6, audit: { mintAuthorityDisabled: true, freezeAuthorityDisabled: true },
    }));
  }
  return undefined;
};

section('market hours');
ok('a Monday 11:00 in New York is open', marketOpen(START));
ok('a Saturday is closed', !marketOpen(Date.UTC(2026, 11, 12, 16, 0)));
ok('Christmas Day is closed', !marketOpen(Date.UTC(2026, 11, 25, 16, 0)));
ok('9:29 in New York is still closed', !marketOpen(Date.UTC(2026, 8, 14, 13, 29)));
ok('15:59 in New York is open', marketOpen(Date.UTC(2026, 8, 14, 19, 59)));

section('stocks: the gap against the real stock');
{
  const env = freshEnv();
  spyGap = 0.001;
  const r = await call(env, 'GET', '/api/finance/stocks');
  eq('answers', r.status, 200);
  eq('the stock without a stock price is left out', r.body.stocks.length, 1);
  const s = r.body.stocks[0];
  eq('symbol from the list', s.symbol, 'SPYx');
  eq('gap in basis points', s.gapBps, 10);
  eq('no baseline yet, so no verdict', s.z, null);
  eq('and nothing is called unusual', s.unusual, false);
  ok('says the market is open', r.body.marketOpen === true);
}

section('stocks: the cron learns what is normal, then flags a jump');
{
  const env = freshEnv();
  setClock(START);
  // thirty readings in market hours, wobbling between +5 and +15 bps
  for (let i = 0; i < 30; i++) {
    spyGap = (i % 2 ? 15 : 5) / 10000;
    await runScheduled(env);
    advance(10 * MIN);
  }
  const n = env._db.prepare('SELECT COUNT(*) AS n FROM stock_gaps WHERE mint = ?').get(SPY).n;
  eq('one reading per run', n, 30);
  spyGap = 0.0012;
  let r = await call(env, 'GET', '/api/finance/stocks');
  const calm = r.body.stocks[0];
  eq('the usual gap is the average', calm.usualBps, 10);
  eq('a normal reading is not unusual', calm.unusual, false);
  ok('a z-score once there are enough samples', typeof calm.z === 'number');

  env._cache = { async match() {}, async put() {} };
  spyGap = -0.006;
  r = await call(env, 'GET', '/api/finance/stocks');
  const odd = r.body.stocks[0];
  eq('sixty below a usual ten is unusual', odd.unusual, true);
  ok('and the z-score says which way', odd.z < -2);

  const h = await call(env, 'GET', '/api/finance/stocks/history?mint=' + SPY);
  eq('history has every reading', h.body.points.length, 30);
  eq('history refuses a mint that is not an xStock', (await call(env, 'GET', '/api/finance/stocks/history?mint=' + wallet(5))).status, 400);
}

section('stocks: the history is cached, and a placeholder country is not a country');
{
  const env = freshEnv();
  setClock(START);
  spyGap = 5 / 10000;
  // A real cache this time: the no-op one above would hide the whole point.
  for (let i = 0; i < 5; i++) { await runScheduled(env); setClock(START + (i + 1) * 1800000); }

  const first = await call(env, 'GET', '/api/finance/stocks/history?mint=' + SPY);
  const n = first.body.points.length;
  ok('the history comes back', n > 0, first.body);

  // A week of readings for one mint, read in full on every call at 60 calls a
  // minute per IP, is what emptied the day's D1 allowance on 18-12. Written
  // straight into the database so only the cache can explain the answer.
  env._db.prepare('INSERT INTO stock_gaps (mint, ts, gap_bps, token_price, stock_price, market_open) ' +
    'VALUES (?, ?, ?, ?, ?, ?)').run(SPY, Date.now() + 1000, 99, 1, 1, 1);
  const again = await call(env, 'GET', '/api/finance/stocks/history?mint=' + SPY);
  eq('a second call inside the window reads the cache, not the table', again.body.points.length, n);

  // Each mint is cached on its own, so one does not serve another's readings.
  const SPY2 = XSTOCKS[1][0];
  const other = await call(env, 'GET', '/api/finance/stocks/history?mint=' + SPY2);
  eq('a different mint is its own answer', other.body.mint, SPY2);

  // T1 is Tor and XX is unknown: placeholders, not countries. Telling a
  // visitor their country restricts them, on the strength of one of those,
  // would be wrong in both directions.
  const tor = await call(env, 'GET', '/api/finance/stocks', { cf: { country: 'T1' } });
  eq('Tor is not a country', tor.body.country, null);
  eq('and nothing is restricted on the strength of it', tor.body.restricted, false);
  const unknown = await call(env, 'GET', '/api/finance/stocks', { cf: { country: 'xx' } });
  eq('nor is an unknown country', unknown.body.country, null);
  const real = await call(env, 'GET', '/api/finance/stocks', { cf: { country: 'us' } });
  eq('a real one from cf still counts', real.body.country, 'US');
  eq('and restricts', real.body.restricted, true);
}

section('stocks: where xStocks are not sold, the page says so to that visitor only');
{
  const env = freshEnv();
  setClock(START);
  env._cache = { async match() {}, async put() {} };
  spyGap = 5 / 10000;
  await runScheduled(env);

  const us = await call(env, 'GET', '/api/finance/stocks', { country: 'US' });
  eq('a US visitor is told', us.body.restricted, true);
  eq('and which country it was read as', us.body.country, 'US');

  const gb = await call(env, 'GET', '/api/finance/stocks', { country: 'GB' });
  eq('somewhere xStocks are sold is not', gb.body.restricted, false);

  // The stocks body is cached for a minute and shared by every visitor, so a
  // country read inside that cache would be the first visitor's country shown
  // to everyone after them. Hence per request, outside the cache.
  eq('prices are shown either way', gb.body.stocks.length > 0, true);
  eq('the same prices to both', us.body.stocks.length, gb.body.stocks.length);

  const unknown = await call(env, 'GET', '/api/finance/stocks');
  eq('an unreadable country is not called restricted', unknown.body.restricted, false);
  eq('and is reported unknown, not guessed', unknown.body.country, null);

  const lower = await call(env, 'GET', '/api/finance/stocks', { country: 'ir' });
  eq('the list is not case-sensitive', lower.body.restricted, true);
}

section('stocks: what is usual is worked out a few times a day, not on every visit');
{
  // That query reads every row of stock_gaps. Run on each request, it used up
  // D1's daily read limit and took every database route down with it.
  const env = freshEnv();
  setClock(START);
  env._cache = { async match() {}, async put() {} };
  for (let i = 0; i < 30; i++) {
    spyGap = (i % 2 ? 15 : 5) / 10000;
    await runScheduled(env);
    advance(10 * MIN);
  }
  let scans = 0;
  const prepare = env.DB.prepare.bind(env.DB);
  env.DB.prepare = (sql) => { if (/AVG\(gap_bps\)/.test(sql)) scans++; return prepare(sql); };
  for (let i = 0; i < 5; i++) await call(env, 'GET', '/api/finance/stocks');
  eq('five visits, one scan', scans, 1);
  const r = await call(env, 'GET', '/api/finance/stocks');
  eq('the kept answer still has the usual gap', r.body.stocks[0].usualBps, 10);
  advance(6 * HOUR + MIN);
  await call(env, 'GET', '/api/finance/stocks');
  eq('and it is worked out again after six hours', scans, 2);
}

section('stocks: a stale stock price is not recorded');
{
  const env = freshEnv();
  stockAt = () => new Date(Date.now() - HOUR).toISOString();
  await runScheduled(env);
  eq('nothing written from an hour-old stock price', env._db.prepare('SELECT COUNT(*) AS n FROM stock_gaps').get().n, 0);
  const r = await call(env, 'GET', '/api/finance/stocks');
  eq('the list still shows it, marked stale', r.body.stocks[0].stale, true);
  stockAt = () => new Date(Date.now()).toISOString();
}

section('cost to buy');
{
  const env = freshEnv();
  spyGap = 0;
  const r = await call(env, 'GET', '/api/finance/stocks/cost?mint=' + SPY);
  eq('answers', r.status, 200);
  eq('three sizes', r.body.sizes.length, 3);
  const [k1, , k50] = r.body.sizes;
  ok('shares count the scaled multiplier', Math.abs(k1.shares - 1000 / 700.07) < 0.001, String(k1.shares));
  eq('$1K pays one basis point over the stock', k1.premiumBps, 1);
  eq('$50K pays fifty', k50.premiumBps, 50);
  eq('the route is named', k1.route[0], 'Meteora DLMM');
  eq('refuses a mint that is not an xStock', (await call(env, 'GET', '/api/finance/stocks/cost?mint=' + wallet(5))).status, 400);
}

section('wallet history');
{
  const env = freshEnv();
  const me = wallet(10), other = wallet(11), mint = wallet(12);
  const sig = (n) => 's'.repeat(87) + n;
  chain.web = (url) => {
    if (url.hostname !== 'api-mainnet.helius-rpc.com') return undefined;
    eq('the key goes in a header, not the address', url.searchParams.get('api-key'), null);
    return [
      { signature: sig(1), timestamp: 1765400000, type: 'SWAP', source: 'JUPITER', description: 'swapped',
        fee: 5000, feePayer: me,
        nativeTransfers: [{ fromUserAccount: me, toUserAccount: other, amount: 1e9 + 5000 }],
        tokenTransfers: [{ fromUserAccount: other, toUserAccount: me, mint: mint, tokenAmount: 150 }] },
      { signature: sig(2), timestamp: 1765300000, type: 'TRANSFER', source: 'SYSTEM_PROGRAM', description: 'received',
        fee: 5000, feePayer: other, transactionError: null,
        nativeTransfers: [{ fromUserAccount: other, toUserAccount: me, amount: 2e8 }], tokenTransfers: [] },
    ];
  };
  const r = await call(env, 'GET', '/api/finance/history?wallet=' + me);
  eq('answers', r.status, 200);
  const [swap, recv] = r.body.transactions;
  eq('the fee is its own line', swap.feeSol, 0.000005);
  const sol = swap.changes.find((c) => c.mint === 'SOL');
  eq('and is not counted again in the SOL change', sol.amount, -1);
  eq('the token received', swap.changes.find((c) => c.mint === mint).amount, 150);
  eq('with its symbol', swap.changes.find((c) => c.mint === mint).symbol, 'TKN');
  eq('a fee someone else paid is not ours', recv.feeSol, 0);
  eq('a short page has no next page', r.body.next, null);
  eq('refuses a bad address', (await call(env, 'GET', '/api/finance/history?wallet=nope')).status, 400);
  eq('refuses a bad page cursor', (await call(env, 'GET', '/api/finance/history?wallet=' + me + '&before=x')).status, 400);
  chain.web = null;
}

section('token safety');
{
  const env = freshEnv();
  const plain = wallet(65), scary = wallet(66);
  chain.rpc.getAccountInfo = ([mint]) => ({
    value: mint === plain
      ? { owner: SPL, data: { parsed: { type: 'mint', info: { decimals: 6, supply: '1000', mintAuthority: null, freezeAuthority: null } } } }
      : { owner: T22, data: { parsed: { type: 'mint', info: {
          decimals: 6, supply: '1000', mintAuthority: wallet(1), freezeAuthority: null,
          extensions: [
            { extension: 'permanentDelegate', state: { delegate: wallet(2) } },
            { extension: 'transferFeeConfig', state: { newerTransferFee: { transferFeeBasisPoints: 300 } } },
            { extension: 'defaultAccountState', state: { accountState: 'initialized' } },
          ] } } } },
  });
  let r = await call(env, 'GET', '/api/finance/token?mint=' + plain);
  eq('a plain verified mint is standard', r.body.summary, 'standard');
  eq('on the classic program', r.body.program, 'SPL Token');
  r = await call(env, 'GET', '/api/finance/token?mint=' + scary);
  eq('a permanent delegate is high risk', r.body.summary, 'high');
  ok('the transfer fee is named with its rate', r.body.checks.some((c) => /3% fee/.test(c.text)));
  ok('an unfrozen default state is not flagged', !r.body.checks.some((c) => /start frozen/.test(c.text)));
  ok('mint authority is flagged', r.body.checks.some((c) => /mint more/.test(c.text)));
  // an xStock's issuer powers get their own verdict, and an empty hook is not a hook
  chain.rpc.getAccountInfo = () => ({ value: { owner: T22, data: { parsed: { type: 'mint', info: {
    decimals: 8, supply: '1', mintAuthority: wallet(1), freezeAuthority: wallet(1),
    extensions: [{ extension: 'permanentDelegate', state: {} }, { extension: 'transferHook', state: { programId: null } }] } } } } });
  r = await call(env, 'GET', '/api/finance/token?mint=' + SPY);
  eq('an xStock is issuer-controlled, not "high risk"', r.body.summary, 'issuer');
  eq('and says it is a stock, so the page explains the right thing', r.body.issuerKind, 'xstock');
  ok('a hook with no program is not flagged', !r.body.checks.some((c) => /transfer runs/.test(c.text)));

  // A regulated dollar's issuer holds the same powers on purpose. Saying
  // "be careful" about USDC in the same words used for an anonymous
  // memecoin made the safest asset on the page read as one of the riskiest.
  const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
  const FAKE_USDC = wallet(69);
  chain.rpc.getAccountInfo = () => ({ value: { owner: SPL, data: { parsed: { type: 'mint', info: {
    decimals: 6, supply: '1000', mintAuthority: wallet(1), freezeAuthority: wallet(1) } } } } });
  r = await call(env, 'GET', '/api/finance/token?mint=' + USDC_MINT);
  eq('USDC is issuer-controlled, not "be careful"', r.body.summary, 'issuer');
  eq('and is named as a stablecoin, not a stock', r.body.issuerKind, 'stablecoin');
  ok('the powers are still listed, not hidden',
    r.body.checks.some((c) => /mint more/.test(c.text)) && r.body.checks.some((c) => /freeze/i.test(c.text)));

  // The page tucks an issuer's expected powers behind one line. Anything else
  // about the token must not be marked as one of them.
  const loose = (body) => body.checks.filter((c) => c.level !== 'ok' && !c.issuer).map((c) => c.text).join('|');
  ok('its usual powers are marked as an issuer\'s', !/mint more|freeze/.test(loose(r.body)), loose(r.body));
  const token = (extensions) => { chain.rpc.getAccountInfo = () => ({ value: { owner: T22, data: { parsed: { type: 'mint', info: {
    decimals: 6, supply: '1000', mintAuthority: wallet(1), freezeAuthority: wallet(1), extensions } } } } }); };
  token([{ extension: 'pausableConfig', state: { paused: true } }, { extension: 'permanentDelegate', state: {} }]);
  r = await call(env, 'GET', '/api/finance/token?mint=' + XSTOCKS[2][0]);
  eq('a paused stock is still issuer-controlled', r.body.summary, 'issuer');
  ok('but the pause is not one of the usual powers', /paused right now/.test(loose(r.body)) && !/permanent delegate/.test(loose(r.body)), loose(r.body));
  token([{ extension: 'transferFeeConfig', state: { newerTransferFee: { transferFeeBasisPoints: 100 } } }]);
  r = await call(env, 'GET', '/api/finance/token?mint=2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo');
  ok('nor is a fee on a dollar', r.body.summary === 'issuer' && /1% fee/.test(loose(r.body)), loose(r.body));
  chain.rpc.getAccountInfo = () => ({ value: { owner: SPL, data: { parsed: { type: 'mint', info: {
    decimals: 6, supply: '1000', mintAuthority: wallet(1), freezeAuthority: wallet(1) } } } } });

  // The tier keys on the mint, not the symbol: anyone can mint a "USDC".
  r = await call(env, 'GET', '/api/finance/token?mint=' + FAKE_USDC);
  eq('an imposter dollar gets no issuer tier', r.body.summary, 'caution');
  eq('and no issuerKind', r.body.issuerKind, null);
  chain.rpc.getAccountInfo = () => ({ value: { owner: SPL, data: { parsed: { type: 'account', info: {} } } } });
  eq('a token account is not a mint', (await call(env, 'GET', '/api/finance/token?mint=' + wallet(67))).status, 404);
  chain.rpc.getAccountInfo = () => { throw new Error('rpc down'); };
  const down = await call(env, 'GET', '/api/finance/token?mint=' + wallet(68));
  eq('a failed chain read is a 502, not "not a mint"', down.status, 502);
  delete chain.rpc.getAccountInfo;
}

section('stablecoin yields');
{
  const env = freshEnv();
  chain.web = (url) => {
    if (url.hostname !== 'api.kamino.finance') return undefined;
    return [
      { liquidityToken: 'USDC', liquidityTokenMint: USDC, supplyApy: '0', totalSupplyUsd: '0.1' },
      { liquidityToken: 'USDC', liquidityTokenMint: USDC, supplyApy: '0.0869', totalSupplyUsd: '89866420' },
      { liquidityToken: 'JitoSOL', liquidityTokenMint: 'j', supplyApy: '0.08', totalSupplyUsd: '9e8' },
    ];
  };
  const r = await call(env, 'GET', '/api/finance/yields');
  eq('answers', r.status, 200);
  const k = r.body.pools.find((p) => p.protocol === 'Kamino');
  eq('Kamino picks the biggest USDC reserve, as a percentage', k.apy, 8.69);
  const j = r.body.pools.find((p) => p.protocol === 'Jupiter Lend');
  eq('Jupiter Lend basis points become a percentage', j.apy, 3.22);
  eq('small pools and non-stablecoins are left out', r.body.pools.length, 2);
  eq('highest first', r.body.pools[0].protocol, 'Kamino');
  chain.web = null;
}

section('revenue: admin only');
{
  const admin = wallet(90), stranger = wallet(91);
  const env = freshEnv({ ADMIN_WALLETS: admin });
  const db = env._db;
  const now = Date.now();
  db.prepare("INSERT INTO swaps (signature, wallet, in_mint, in_amount, out_mint, out_amount, usd, fee_bps, ts) VALUES ('a', ?, 'x', 1, 'y', 1, 1000, 20, ?)").run(stranger, now - HOUR);
  db.prepare("INSERT INTO swaps (signature, wallet, in_mint, in_amount, out_mint, out_amount, usd, fee_bps, ts) VALUES ('b', ?, 'x', 1, 'y', 1, 1000, 0, ?)").run(stranger, now - HOUR);
  const booking = "INSERT INTO bookings (ref, type_id, mode, base_usd, total_usd, status, created_at, paid_at, bundle_ref, site_slug) VALUES (?, 't', 'm', 0, ?, ?, ?, ?, ?, ?)";
  db.prepare(booking).run('B1', 150, 'paid', now, now - 2 * 86400000, null, null);
  db.prepare(booking).run('B2', 0, 'paid', now, now, 'BUNDLE1', null);
  db.prepare(booking).run('B3', 99, 'held', now, null, null, null);
  db.prepare(booking).run('B4', 40, 'paid', now, now - 40 * 86400000, null, 'alice');

  eq('signed out is 401', (await call(env, 'GET', '/api/finance/revenue')).status, 401);
  eq('a signed-in stranger is 403', (await call(env, 'GET', '/api/finance/revenue', { token: signIn(env, stranger) })).status, 403);
  const r = await call(env, 'GET', '/api/finance/revenue', { token: signIn(env, admin) });
  eq('the admin gets it', r.status, 200);
  eq('swap fees count only swaps that paid one', r.body.totals.swaps.allTime, 2);
  eq('bookings count paid ones, not bundle redemptions or holds', r.body.totals.bookings.allTime, 190);
  eq('the 30-day range leaves out the old one', r.body.totals.bookings.range, 150);
  eq('a day per row, for the chart', r.body.series.length >= 30, true);
  ok('the store is named as not tracked', r.body.notTracked.length === 1);
  const empty = freshEnv();
  eq('no admin list means nobody', (await call(empty, 'GET', '/api/finance/revenue', { token: signIn(empty, admin) })).status, 403);
}

section('wallet holdings: xStocks are valued with their multiplier');
{
  const env = freshEnv();
  const me = wallet(20);
  chain.rpc.getTokenAccountsByOwner = ([, { programId }]) => ({
    value: programId === T22 ? [{ account: { data: { parsed: { info: {
      mint: SPY, tokenAmount: { amount: '200000000', decimals: 8 } } } } } }] : [],
  });
  chain.rpc.getBalance = () => ({ value: 0 });
  spyGap = 0;
  const r = await call(env, 'GET', '/api/swap/holdings?wallet=' + me);
  eq('answers', r.status, 200);
  const t = r.body.tokens.find((x) => x.mint === SPY);
  eq('two raw tokens are 2.02 shares', t.uiAmount, 2.02);
  eq('worth 2.02 × $700', t.usd, 1414);
  eq('marked as a stock', t.stock, true);
  eq('with its 24h change', t.change24h, 0.2);
  delete chain.rpc.getTokenAccountsByOwner;
  delete chain.rpc.getBalance;
}

section('unknown finance path');
eq('is a 404', (await call(freshEnv(), 'GET', '/api/finance/nope')).status, 404);

finish();
