// Finance tools: xStocks prices against the real stock, wallet history, a token
// safety check, stablecoin yields, and the admin revenue view.
//
// Everything here is read-only. Nothing moves money and nothing is advice: the
// stock view reports a gap, it does not say what to do about it.
//
// Helpers that live in index.js arrive as `d` (json, jupFetch, rpcCall, …) the
// same way game/routes.js gets them, so this file has no import cycle.

import { XSTOCKS } from './xstocks.js';

const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const TOKEN_2022 = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';
const STOCK_SYMBOL = new Map(XSTOCKS);

export function isXStock(mint) {
  return STOCK_SYMBOL.has(mint);
}

/// The regulated dollars whose issuer is supposed to hold these powers.
///
/// Circle really can freeze and mint USDC, and the check was right to say so —
/// it just said it in the same words it uses for an anonymous memecoin, which
/// made the safest asset on the page read as one of the most dangerous. These
/// mints get the `issuer` summary instead, the same way an xStock does.
///
/// Kept in step with STABLE_MINTS in index.js. Deliberately a list of mints
/// and not of symbols: anyone can mint a token called USDC.
const STABLE_ISSUER_MINTS = new Set([
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', // USDC
  '2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo', // PYUSD
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', // USDT
  '2u1tszSeqZ3qBWF3uNGPFc8TzMk2tdiwknnRMWGWjGWH', // USDG
  'USD1ttGY1N17NEEHLmELoaybftRBUSErhqYiQzvEmuB'   // USD1
]);

export function isRegulatedStable(mint) {
  return STABLE_ISSUER_MINTS.has(mint);
}

// ── US market hours ─────────────────────────────────────────────────────────
// xStocks trade around the clock, the stocks they track do not. Outside these
// hours the "stock price" is the last close, so a gap means less and is not
// counted towards what is normal.
const NYSE_HOLIDAYS = new Set([
  '2026-12-25',
  '2027-01-01', '2027-01-18', '2027-02-15', '2027-03-26', '2027-05-31',
  '2027-06-18', '2027-07-05', '2027-09-06', '2027-11-25', '2027-12-24',
]);

export function marketOpen(ts) {
  const parts = {};
  for (const p of new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23',
  }).formatToParts(new Date(ts))) parts[p.type] = p.value;
  if (parts.weekday === 'Sat' || parts.weekday === 'Sun') return false;
  if (NYSE_HOLIDAYS.has(parts.year + '-' + parts.month + '-' + parts.day)) return false;
  const minutes = Number(parts.hour) * 60 + Number(parts.minute);
  return minutes >= 9 * 60 + 30 && minutes < 16 * 60;
}

// ── stock prices and gaps ───────────────────────────────────────────────────
const GAP_KEEP_MS = 14 * 86400000;
const GAP_BASELINE_MS = 7 * 86400000;
// Fewer samples than this and "is that normal?" has no honest answer.
const GAP_MIN_SAMPLES = 20;
// Working out the usual gaps reads the whole table, and D1 bills by rows read.
// A week's average barely moves in six hours, so the answer is kept that long.
const GAP_BASELINE_KEEP_MS = 6 * 3600000;
const GAP_BASELINE_KEY = 'stock-baselines';
// A stock price older than this is not compared with anything.
const STOCK_STALE_MS = 10 * 60000;

// Where xStocks are not sold. Backed Finance's own terms are the authority on
// who is eligible; this list only decides whether we say so more plainly, and
// is not a legal determination. US is named in the notice on the page; the
// rest are under comprehensive sanctions. Easy to edit as Backed's terms move.
const XSTOCK_RESTRICTED = new Set(['US', 'CU', 'IR', 'KP', 'SY']);

// Cloudflare sets CF-IPCountry on the way in; request.cf.country says the same
// thing and is there for callers that bypass the header. Unknown reads as not
// restricted: the page already warns everybody, and placing somebody in a
// country we are only guessing at is worse than showing the general notice.
// A VPN moves this, which is why the notice says so rather than stating it.
function visitorCountry(request) {
  const h = request.headers.get('CF-IPCountry');
  if (h && h !== 'XX' && h !== 'T1') return h.toUpperCase();
  // T1 (Tor) and XX (unknown) are placeholders, not countries, in cf.country
  // exactly as in the header above — treating one as a country would tell a
  // visitor their own country restricts them.
  const cf = request.cf && request.cf.country;
  if (!cf) return null;
  const up = String(cf).toUpperCase();
  return up === 'XX' || up === 'T1' ? null : up;
}

/// Jupiter's price for every xStock, with the stock price it reports beside it.
async function stockPrices(d, env) {
  const mints = XSTOCKS.map(function (x) { return x[0]; });
  const out = {};
  for (let i = 0; i < mints.length; i += 50) {
    const res = await d.jupFetch(env, '/price/v3?ids=' + mints.slice(i, i + 50).join(','));
    if (!res.ok) continue;
    Object.assign(out, await res.json().catch(function () { return {}; }));
  }
  return out;
}

/// One row per stock, or null when either price is missing or the stock price
/// is stale. gapBps is how far the token sits above (+) or below (−) the stock.
function gapRow(mint, p, now) {
  if (!p || !p.stockData) return null;
  const token = Number(p.usdPrice), stock = Number(p.stockData.price);
  if (!(token > 0) || !(stock > 0)) return null;
  const at = Date.parse(p.stockData.updatedAt || '') || 0;
  return {
    mint: mint,
    symbol: STOCK_SYMBOL.get(mint),
    tokenPrice: token,
    stockPrice: stock,
    gapBps: Math.round((token / stock - 1) * 10000 * 10) / 10,
    change24h: p.priceChange24h === undefined ? null : Number(p.priceChange24h),
    liquidity: Number(p.liquidity) || 0,
    stockAt: at || null,
    stale: !at || now - at > STOCK_STALE_MS,
  };
}

/// Cron: one gap reading per stock every half hour, kept two weeks.
export async function recordStockGaps(d, env) {
  const now = Date.now();
  const prices = await stockPrices(d, env);
  const open = marketOpen(now) ? 1 : 0;
  const rows = [];
  for (const [mint] of XSTOCKS) {
    const r = gapRow(mint, prices[mint], now);
    if (r && !r.stale) rows.push(r);
  }
  if (!rows.length) return 0;
  const stmt = env.DB.prepare(
    'INSERT INTO stock_gaps (ts, mint, gap_bps, token_price, stock_price, market_open) VALUES (?, ?, ?, ?, ?, ?) ' +
    'ON CONFLICT DO NOTHING');
  await env.DB.batch(rows.map(function (r) {
    return stmt.bind(now, r.mint, r.gapBps, r.tokenPrice, r.stockPrice, open);
  }));
  await env.DB.prepare('DELETE FROM stock_gaps WHERE ts < ?').bind(now - GAP_KEEP_MS).run();
  return rows.length;
}

/// What each stock's gap usually is, from readings taken while the market was
/// open. A z-score needs a spread, so a stock whose gap never moves has none.
async function gapBaselines(env, now) {
  const kept = await env.DB.prepare('SELECT body, fetched_at FROM market_cache WHERE k = ?')
    .bind(GAP_BASELINE_KEY).first();
  if (kept && now - kept.fetched_at < GAP_BASELINE_KEEP_MS) return JSON.parse(kept.body);
  const res = await env.DB.prepare(
    'SELECT mint, COUNT(*) AS n, AVG(gap_bps) AS mean, AVG(gap_bps * gap_bps) AS sq ' +
    'FROM stock_gaps WHERE ts >= ? AND market_open = 1 GROUP BY mint'
  ).bind(now - GAP_BASELINE_MS).all();
  const out = {};
  for (const r of res.results || []) {
    const sd = Math.sqrt(Math.max(0, r.sq - r.mean * r.mean));
    out[r.mint] = { n: r.n, mean: r.mean, sd: sd };
  }
  await env.DB.prepare(
    'INSERT INTO market_cache (k, body, fetched_at) VALUES (?, ?, ?) ' +
    'ON CONFLICT(k) DO UPDATE SET body = excluded.body, fetched_at = excluded.fetched_at'
  ).bind(GAP_BASELINE_KEY, JSON.stringify(out), now).run();
  return out;
}

function withBaseline(row, b) {
  if (!b || b.n < GAP_MIN_SAMPLES || !(b.sd > 0)) {
    return Object.assign(row, { usualBps: null, z: null, unusual: false, samples: b ? b.n : 0 });
  }
  const z = Math.round(((row.gapBps - b.mean) / b.sd) * 10) / 10;
  return Object.assign(row, {
    usualBps: Math.round(b.mean * 10) / 10, z: z,
    // two standard deviations and at least a quarter of a percent from usual,
    // so a stock with a razor-thin normal spread does not light up on noise
    unusual: Math.abs(z) >= 2 && Math.abs(row.gapBps - b.mean) >= 25,
    samples: b.n,
  });
}

// ── cost to buy ─────────────────────────────────────────────────────────────
const COST_SIZES = [1000, 10000, 50000];

/// What $1K, $10K and $50K of USDC actually buys, measured against the stock
/// price: the premium includes the gap, the price impact and the route's fees.
async function costToBuy(d, env, mint) {
  const priceRes = await d.jupFetch(env, '/price/v3?ids=' + mint);
  const p = priceRes.ok ? (await priceRes.json().catch(function () { return {}; }))[mint] : null;
  if (!p || !p.stockData) return null;
  const stock = Number(p.stockData.price);
  const multiplier = (p.scaledUiConfig && Number(p.scaledUiConfig.multiplier)) || 1;
  const decimals = Number(p.decimals) || 8;
  const sizes = [];
  for (const usd of COST_SIZES) {
    const res = await d.jupFetch(env, '/swap/v1/quote?inputMint=' + USDC + '&outputMint=' + mint +
      '&amount=' + usd * 1e6 + '&slippageBps=50&swapMode=ExactIn');
    const q = res.ok ? await res.json().catch(function () { return null; }) : null;
    if (!q || !q.outAmount) { sizes.push({ usd: usd, error: 'no route' }); continue; }
    // the raw amount is pre-scaling; one stock-equivalent share is raw × multiplier
    const shares = Number(q.outAmount) / Math.pow(10, decimals) * multiplier;
    const perShare = usd / shares;
    sizes.push({
      usd: usd,
      shares: Math.round(shares * 1e6) / 1e6,
      perShare: Math.round(perShare * 100) / 100,
      premiumBps: Math.round((perShare / stock - 1) * 10000 * 10) / 10,
      impactPct: Number(q.priceImpactPct) * 100 || 0,
      route: (q.routePlan || []).map(function (r) { return r.swapInfo && r.swapInfo.label; }).filter(Boolean),
    });
  }
  return { mint: mint, symbol: STOCK_SYMBOL.get(mint), stockPrice: stock, sizes: sizes };
}

// ── wallet history ──────────────────────────────────────────────────────────
// Helius's parsed history, reduced to what changed for this one wallet. The
// page turns pages of it into a CSV for taxes.
async function walletHistory(d, env, wallet, before) {
  const url = 'https://api-mainnet.helius-rpc.com/v0/addresses/' + wallet + '/transactions?limit=100' +
    (before ? '&before=' + before : '');
  const res = await fetch(url, { headers: { 'X-Api-Key': env.HELIUS_API_KEY } });
  if (!res.ok) throw new Error('history ' + res.status);
  const list = await res.json();
  const mints = new Set();
  const rows = (Array.isArray(list) ? list : []).map(function (tx) {
    const net = {};
    const add = function (mint, amount) { net[mint] = (net[mint] || 0) + amount; };
    for (const n of tx.nativeTransfers || []) {
      if (n.fromUserAccount === wallet) add('SOL', -n.amount / 1e9);
      if (n.toUserAccount === wallet) add('SOL', n.amount / 1e9);
    }
    for (const t of tx.tokenTransfers || []) {
      const amt = Number(t.tokenAmount) || 0;
      if (t.fromUserAccount === wallet) add(t.mint, -amt);
      if (t.toUserAccount === wallet) add(t.mint, amt);
    }
    const paidFee = tx.feePayer === wallet;
    // the fee is counted on its own line, not inside the SOL change
    if (paidFee && net.SOL !== undefined) net.SOL += (tx.fee || 0) / 1e9;
    const changes = Object.keys(net)
      .filter(function (m) { return Math.abs(net[m]) > 1e-12; })
      .map(function (m) { if (m !== 'SOL') mints.add(m); return { mint: m, amount: net[m] }; });
    return {
      signature: tx.signature,
      ts: (tx.timestamp || 0) * 1000,
      type: tx.type || 'UNKNOWN',
      source: tx.source || '',
      description: String(tx.description || '').slice(0, 240),
      feeSol: paidFee ? (tx.fee || 0) / 1e9 : 0,
      failed: !!tx.transactionError,
      changes: changes,
    };
  });
  const info = mints.size ? await d.tokenInfo(env, Array.from(mints).slice(0, 60)).catch(function () { return {}; }) : {};
  for (const r of rows) {
    for (const c of r.changes) {
      c.symbol = c.mint === 'SOL' ? 'SOL' : (STOCK_SYMBOL.get(c.mint) || (info[c.mint] && info[c.mint].symbol) || null);
    }
  }
  return {
    wallet: wallet,
    transactions: rows,
    // Helius pages by signature; a short page is the end of the history
    next: rows.length === 100 ? rows[rows.length - 1].signature : null,
  };
}

// ── token safety ────────────────────────────────────────────────────────────
// Token-2022 extensions that let someone other than the holder act on the
// holder's tokens, or that change what a transfer does.
// `issuer` marks a power a regulated issuer is expected to hold. The swap page
// tucks those behind a line that says so, and shows everything else, so a check
// nobody marked is always seen.
const RISKY_EXTENSIONS = {
  permanentDelegate: { level: 'high', issuer: true, text: 'Someone can move or burn tokens out of any wallet (permanent delegate)' },
  transferHook: { level: 'medium', issuer: true, text: 'Every transfer runs a program the team controls (transfer hook)' },
  pausableConfig: { level: 'medium', issuer: true, text: 'The team can pause all transfers' },
  defaultAccountState: { level: 'medium', issuer: true, text: 'New token accounts can start frozen' },
  nonTransferable: { level: 'medium', text: 'This token cannot be transferred at all' },
  mintCloseAuthority: { level: 'low', issuer: true, text: 'The mint can be closed by its authority' },
};

async function tokenSafety(d, env, mint) {
  const [infoMap, acct] = await Promise.all([
    d.tokenInfo(env, [mint]).catch(function () { return {}; }),
    // a failed read is an error, not "not a mint", so it is not caught here
    d.rpcCall(env, 'getAccountInfo', [mint, { encoding: 'jsonParsed' }]),
  ]);
  const value = acct && acct.value;
  const parsed = value && value.data && value.data.parsed;
  if (!parsed || parsed.type !== 'mint') return null;
  const m = parsed.info;
  const checks = [];
  const flag = function (level, text, issuer) {
    checks.push(issuer ? { level: level, text: text, issuer: true } : { level: level, text: text });
  };

  if (m.mintAuthority) flag('medium', 'The team can still mint more', true);
  else checks.push({ level: 'ok', text: 'No one can mint more' });
  if (m.freezeAuthority) flag('medium', 'The team can freeze your tokens', true);
  else checks.push({ level: 'ok', text: 'No one can freeze your tokens' });

  const extensions = [];
  for (const ext of m.extensions || []) {
    const name = ext.extension;
    extensions.push(name);
    if (name === 'transferFeeConfig') {
      const fee = ext.state && ext.state.newerTransferFee;
      const bps = fee ? Number(fee.transferFeeBasisPoints) : 0;
      if (bps > 0) flag(bps >= 500 ? 'high' : 'medium', 'Every transfer pays a ' + (bps / 100) + '% fee to the team');
      continue;
    }
    if (name === 'defaultAccountState' && ext.state && ext.state.accountState !== 'frozen') continue;
    // the extension can be present with no hook program set, which does nothing
    if (name === 'transferHook' && !(ext.state && ext.state.programId)) continue;
    if (name === 'pausableConfig' && ext.state && ext.state.paused) {
      flag('high', 'Transfers are paused right now');
      continue;
    }
    const risk = RISKY_EXTENSIONS[name];
    if (risk) flag(risk.level, risk.text, risk.issuer);
  }

  const t = infoMap[mint];
  const card = t ? d.tokenCard(t) : null;
  const audit = (t && t.audit) || {};
  if (t && !t.isVerified) flag('medium', 'Not on Jupiter’s verified list');
  if (t && t.isVerified) checks.push({ level: 'ok', text: 'On Jupiter’s verified list' });
  if (Number(audit.topHoldersPercentage) > 50) flag('medium', 'Top 10 wallets hold ' + Math.round(audit.topHoldersPercentage) + '%');
  if (t && Number(t.liquidity) < 25000) flag('medium', 'Thin liquidity — selling may move the price a lot');

  const highs = checks.filter(function (c) { return c.level === 'high'; }).length;
  const mediums = checks.filter(function (c) { return c.level === 'medium'; }).length;
  return {
    mint: mint,
    program: value.owner === TOKEN_2022 ? 'Token-2022' : 'SPL Token',
    decimals: m.decimals,
    supply: m.supply,
    mintAuthority: m.mintAuthority || null,
    freezeAuthority: m.freezeAuthority || null,
    extensions: extensions,
    xstock: isXStock(mint),
    token: card,
    checks: checks,
    // An xStock's issuer, and a regulated dollar's, keep these powers on
    // purpose. Calling either "high risk" would be noise; saying who holds the
    // powers and why is the useful version. issuerKind tells the page which
    // explanation to give, since a stablecoin is not a tokenized stock.
    issuerKind: isXStock(mint) ? 'xstock' : isRegulatedStable(mint) ? 'stablecoin' : null,
    summary: (isXStock(mint) || isRegulatedStable(mint)) && (highs || mediums) ? 'issuer'
      : highs ? 'high' : mediums >= 2 ? 'caution' : mediums ? 'minor' : 'standard',
  };
}

// ── stablecoin yields ───────────────────────────────────────────────────────
const KAMINO_MAIN = '7u3HeHxYDLhnCoErrtycNokbQYbWGzLs6JSDqGAv5PfF';
const STABLES = new Set(['USDC', 'USDT', 'PYUSD', 'USDG', 'USDS']);
// Below this a pool is too small to be worth listing next to the big ones.
const YIELD_MIN_TVL = 1000000;

async function stableYields(d, env) {
  const out = [];
  // null marks a source that did not answer, so a partial list is not cached long
  const [kamino, jup] = await Promise.all([
    fetch('https://api.kamino.finance/kamino-market/' + KAMINO_MAIN + '/reserves/metrics')
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
    d.jupFetch(env, '/lend/v1/earn/tokens')
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
  ]);
  // Kamino lists a few reserves per token; the biggest is the one people use
  const bestKamino = {};
  for (const r of Array.isArray(kamino) ? kamino : []) {
    if (!STABLES.has(r.liquidityToken)) continue;
    const tvl = Number(r.totalSupplyUsd) || 0;
    if (!bestKamino[r.liquidityToken] || tvl > bestKamino[r.liquidityToken].tvl) {
      bestKamino[r.liquidityToken] = { tvl: tvl, apy: Number(r.supplyApy) * 100, mint: r.liquidityTokenMint };
    }
  }
  for (const sym of Object.keys(bestKamino)) {
    const k = bestKamino[sym];
    if (k.tvl < YIELD_MIN_TVL) continue;
    out.push({ protocol: 'Kamino', asset: sym, mint: k.mint, apy: round2(k.apy), tvlUsd: Math.round(k.tvl),
      url: 'https://kamino.com/lend' });
  }
  for (const t of Array.isArray(jup) ? jup : []) {
    const sym = t.asset && t.asset.symbol;
    if (!STABLES.has(sym)) continue;
    const tvl = Number(t.totalAssets) / Math.pow(10, Number(t.decimals) || 6) * (Number(t.asset.price) || 1);
    if (tvl < YIELD_MIN_TVL) continue;
    // totalRate is supply plus rewards, in basis points
    out.push({ protocol: 'Jupiter Lend', asset: sym, mint: t.assetAddress, apy: round2(Number(t.totalRate) / 100),
      tvlUsd: Math.round(tvl), url: 'https://jup.ag/lend/earn' });
  }
  out.sort(function (a, b) { return b.apy - a.apy; });
  return { pools: out, complete: kamino !== null && jup !== null };
}

function round2(n) { return Math.round(n * 100) / 100; }

// ── revenue (admin) ─────────────────────────────────────────────────────────
// Every source of income the Worker records, in USD, by day. The store sells
// through store.fun and the Worker never sees those orders, so they are not
// here and the page says so.
const REVENUE_SOURCES = [
  { key: 'swaps', label: 'Swap fees',
    sql: 'SELECT ts AS t, usd * fee_bps / 10000.0 AS usd, NULL AS site FROM swaps WHERE fee_bps > 0 AND usd > 0 AND ts >= ?' },
  { key: 'bookings', label: 'Bookings',
    sql: "SELECT paid_at AS t, total_usd AS usd, site_slug AS site FROM bookings WHERE status IN ('paid','confirmed') AND bundle_ref IS NULL AND paid_at >= ?" },
  { key: 'bundles', label: 'Bundles',
    sql: "SELECT paid_at AS t, total_usd AS usd, site_slug AS site FROM bundles WHERE status = 'paid' AND paid_at >= ?" },
  { key: 'ads', label: 'Banner ads',
    sql: "SELECT paid_at AS t, total_usd AS usd, site_slug AS site FROM banner_bookings WHERE status = 'paid' AND paid_at >= ?" },
  { key: 'points', label: 'Fox Points sales',
    sql: "SELECT paid_at AS t, usd AS usd, NULL AS site FROM point_purchases WHERE status = 'paid' AND paid_at >= ?" },
];

export function adminWallets(env) {
  return String(env.ADMIN_WALLETS || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
}

async function revenue(env, days) {
  const now = Date.now();
  const since = now - days * 86400000;
  const dayKey = function (t) { return new Date(t).toISOString().slice(0, 10); };
  const series = {};
  for (let t = since; t <= now; t += 86400000) series[dayKey(t)] = {};
  const totals = {};
  const bySite = {};
  for (const s of REVENUE_SOURCES) {
    const all = await env.DB.prepare(
      'SELECT COALESCE(SUM(usd), 0) AS usd, COUNT(*) AS n FROM (' + s.sql + ')').bind(0).first();
    const d7 = await env.DB.prepare(
      'SELECT COALESCE(SUM(usd), 0) AS usd FROM (' + s.sql + ')').bind(now - 7 * 86400000).first();
    const rows = await env.DB.prepare(s.sql).bind(since).all();
    let inRange = 0;
    for (const r of rows.results || []) {
      const k = dayKey(r.t);
      if (!series[k]) series[k] = {};
      series[k][s.key] = (series[k][s.key] || 0) + r.usd;
      inRange += r.usd;
      const site = r.site || 'solquicks';
      bySite[site] = (bySite[site] || 0) + r.usd;
    }
    totals[s.key] = { label: s.label, allTime: round2(all.usd), count: all.n, last7: round2(d7.usd), range: round2(inRange) };
  }
  // money that went back out: referral payouts that have been paid
  const paidOut = await env.DB.prepare(
    "SELECT COALESCE(SUM(usd), 0) AS usd FROM invite_claims WHERE status = 'paid'").first();
  return {
    days: days,
    totals: totals,
    series: Object.keys(series).sort().map(function (k) {
      const row = { day: k };
      for (const s of REVENUE_SOURCES) row[s.key] = round2(series[k][s.key] || 0);
      return row;
    }),
    bySite: Object.keys(bySite).map(function (k) { return { site: k, usd: round2(bySite[k]) }; })
      .sort(function (a, b) { return b.usd - a.usd; }),
    referralPayouts: round2(paidOut.usd),
    notTracked: ['Store (sold through store.fun)'],
  };
}

// ── routes ──────────────────────────────────────────────────────────────────
/// `seconds` may be a function of the answer, for answers worth keeping less long.
async function cached(ctx, key, seconds, make) {
  const cache = caches.default;
  const req = new Request('https://finance.cache/' + key);
  const hit = await cache.match(req);
  if (hit) return hit.json();
  const body = await make();
  if (body) {
    const ttl = typeof seconds === 'function' ? seconds(body) : seconds;
    ctx.waitUntil(cache.put(req, new Response(JSON.stringify(body), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=' + ttl },
    })));
  }
  return body;
}

/// Answers /api/finance/*, or returns null for a path it does not know.
export async function handleFinanceRequest(path, request, env, ctx, d, build) {
  if (request.method !== 'GET') return null;
  const url = new URL(request.url);
  const json = function (body, status) { return d.json(request, env, body, status || 200); };
  if (await d.rateLimited(request, env, path, null)) return d.tooMany(request, env);

  if (path === '/api/finance/stocks') {
    const body = await cached(ctx, build + '/stocks', 60, async function () {
      const now = Date.now();
      const [prices, baselines] = await Promise.all([stockPrices(d, env), gapBaselines(env, now)]);
      const stocks = [];
      for (const [mint] of XSTOCKS) {
        const r = gapRow(mint, prices[mint], now);
        if (r) stocks.push(withBaseline(r, baselines[mint]));
      }
      stocks.sort(function (a, b) { return b.liquidity - a.liquidity; });
      return { stocks: stocks, marketOpen: marketOpen(now), at: now, minSamples: GAP_MIN_SAMPLES };
    });
    // Outside the cache on purpose. That body is shared by everyone for a
    // minute, so a country put inside it would be the first visitor's country
    // shown to every visitor after them.
    const country = visitorCountry(request);
    return json(Object.assign({}, body, {
      country: country,
      restricted: country ? XSTOCK_RESTRICTED.has(country) : false,
    }));
  }

  if (path === '/api/finance/stocks/history') {
    const mint = url.searchParams.get('mint');
    if (!isXStock(mint)) return json({ error: 'not an xStock' }, 400);
    // Every other endpoint here is cached; this one was not, and it is the
    // most expensive of them — a week of gap readings for one mint, a few
    // hundred rows, read in full on every call, at 60 calls a minute per IP.
    // That alone could burn the day's D1 read allowance in a couple of hours,
    // which is how the site went down on 18-12. The cron only writes every 30
    // minutes, so there is nothing newer to show in between.
    const body = await cached(ctx, build + '/stocks/history/' + mint, 300, async function () {
      const rows = await env.DB.prepare(
        'SELECT ts, gap_bps AS gap, market_open AS open FROM stock_gaps WHERE mint = ? AND ts >= ? ORDER BY ts'
      ).bind(mint, Date.now() - GAP_KEEP_MS).all();
      return { mint: mint, symbol: STOCK_SYMBOL.get(mint), points: rows.results || [] };
    });
    return json(body);
  }

  if (path === '/api/finance/stocks/cost') {
    const mint = url.searchParams.get('mint');
    if (!isXStock(mint)) return json({ error: 'not an xStock' }, 400);
    const body = await cached(ctx, build + '/cost/' + mint, 60, function () { return costToBuy(d, env, mint); });
    return body ? json(body) : json({ error: 'no price for that stock right now' }, 502);
  }

  if (path === '/api/finance/history') {
    const wallet = url.searchParams.get('wallet');
    const before = url.searchParams.get('before');
    if (!d.isWallet(wallet)) return json({ error: 'not a wallet address' }, 400);
    if (before && !/^[1-9A-HJ-NP-Za-km-z]{64,96}$/.test(before)) return json({ error: 'bad page' }, 400);
    if (!env.HELIUS_API_KEY) return json({ error: 'unavailable' }, 503);
    try {
      const body = await cached(ctx, build + '/history/' + wallet + '/' + (before || 'top'), 60,
        function () { return walletHistory(d, env, wallet, before); });
      return json(body);
    } catch (e) {
      await d.logError(env, 'finance.history', (e && e.message) || e);
      return json({ error: 'could not read that wallet’s history just now' }, 502);
    }
  }

  if (path === '/api/finance/token') {
    const mint = url.searchParams.get('mint');
    if (!d.isWallet(mint)) return json({ error: 'not a token address' }, 400);
    try {
      const body = await cached(ctx, build + '/token/' + mint, 300, function () { return tokenSafety(d, env, mint); });
      return body ? json(body) : json({ error: 'that address is not a token mint' }, 404);
    } catch (e) {
      await d.logError(env, 'finance.token', (e && e.message) || e);
      return json({ error: 'could not read that token just now — try again in a moment' }, 502);
    }
  }

  if (path === '/api/finance/yields') {
    const body = await cached(ctx, build + '/yields', function (b) { return b.complete ? 600 : 60; }, async function () {
      const y = await stableYields(d, env);
      return { pools: y.pools, complete: y.complete, at: Date.now() };
    });
    return json(body);
  }

  if (path === '/api/finance/revenue') {
    const wallet = await d.getSession(request, env);
    if (!wallet) return json({ error: 'not signed in' }, 401);
    if (adminWallets(env).indexOf(wallet) < 0) return json({ error: 'admin only' }, 403);
    const days = Math.min(365, Math.max(7, Number(url.searchParams.get('days')) || 30));
    return json(await revenue(env, days));
  }

  return null;
}
