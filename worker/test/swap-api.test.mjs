// The swap API, against the worker that ships: which swaps earn the fee and in
// which token, which Jupiter address is used, wallet holdings across both token
// programs, and swap history read off the chain. Harness in harness.mjs.

import { readFile } from 'node:fs/promises';
import { _internals } from '../src/index.js';
import { chain, freshEnv as blankEnv, call, wallet, signIn, ok, eq, section, finish, runScheduled, setClock, START, TREASURY, pay } from './harness.mjs';

const SOL = 'So11111111111111111111111111111111111111112';
const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const PYUSD = '2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo';
const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
const WIF = 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm';
const SPAM = 'SpamSpamSpamSpamSpamSpamSpamSpamSpamSpam1111';
const NFT = 'NftNftNftNftNftNftNftNftNftNftNftNftNftNft11';
const FEE = {
  [USDC]: '3w3oJv6xjbUTEJKfLcoijjAtAEUJkZ64po6nBBCjSijn',
  [SOL]: 'AcNQzKfefKjSCEDBbMXxEQrJgW29UVbQhjmm88k84Mqp',
  [PYUSD]: '6aypgwsaHJmrVA6gS2EH5d67EmQyoSR2CRtoX33iZ9Yh',
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB': '7y4zjYuiFw7eHDUYWByqMSmu3SebpzvvBJSQz8BVbmXL'
};
const TOKEN = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
const TOKEN22 = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';
const PRICES = { [SOL]: 150, [USDC]: 1, [PYUSD]: 1, [BONK]: 0.00002, [WIF]: 2 };
const USDT = 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB';
const BURN_POINTS = 5, CLOSE_POINTS = 2;   // what the worker pays per account
const RUG = wallet(77); // a validly formed address; the routes reject anything else
const HYPE = wallet(78); // unverified, but with deep liquidity
const META = {
  [SOL]: { symbol: 'SOL', name: 'Wrapped SOL', isVerified: true, liquidity: 900000000 },
  [USDC]: { symbol: 'USDC', name: 'USD Coin', isVerified: true, liquidity: 800000000 },
  [USDT]: { symbol: 'USDT', name: 'Tether', isVerified: true, liquidity: 300000000 },
  [PYUSD]: { symbol: 'PYUSD', name: 'PayPal USD', isVerified: true, liquidity: 20000000 },
  [BONK]: { symbol: 'BONK', name: 'Bonk', isVerified: true, liquidity: 1000000, mcap: 231826835, holderCount: 1019467,
    usdPrice: 0.0000026, stats24h: { priceChange: -3.25 }, audit: { mintAuthorityDisabled: true, freezeAuthorityDisabled: true, topHoldersPercentage: 30 }, organicScoreLabel: 'high' },
  [WIF]: { symbol: 'WIF', name: 'dogwifhat', isVerified: true, liquidity: 6000000 },
  [HYPE]: { symbol: 'HYPE', name: 'Loud But Unverified', isVerified: false, liquidity: 50000000 },
  [RUG]: { symbol: 'RUG', name: 'Totally Safe', isVerified: false, liquidity: 9000, audit: { mintAuthorityDisabled: false, freezeAuthorityDisabled: false, topHoldersPercentage: 80 } }
};

// Jupiter, as far as the worker uses it
chain.jup = (u, init) => {
  if (u.pathname === '/swap/v1/quote') {
    const fee = u.searchParams.get('platformFeeBps');
    const out = 1000000;
    return {
      inputMint: u.searchParams.get('inputMint'), outputMint: u.searchParams.get('outputMint'),
      inAmount: u.searchParams.get('amount'), outAmount: String(out), otherAmountThreshold: String(out * 0.99),
      priceImpactPct: '0.001', routePlan: [], swapUsdValue: '150', platformFee: fee ? { amount: String(out * Number(fee) / 10000), feeBps: Number(fee) } : null
    };
  }
  if (u.pathname === '/swap/v1/swap') return { swapTransaction: 'AAAA', lastValidBlockHeight: 1 };
  if (u.pathname === '/price/v3') {
    const out = {};
    for (const id of u.searchParams.get('ids').split(',')) if (PRICES[id]) out[id] = { usdPrice: PRICES[id] };
    return out;
  }
  if (u.pathname === '/tokens/v2/search') {
    return u.searchParams.get('query').split(',').filter((id) => META[id])
      .map((id) => Object.assign({ id, icon: 'https://img.test/' + META[id].symbol + '.png', decimals: 6 }, META[id]));
  }
};

// By default no token has a fee account beyond the ones written into the worker,
// which is what the chain says for every mint nobody has created one for.
chain.rpc.getAccountInfo = () => ({ value: null });
// Every mint is a classic SPL token and no wallet holds an account for it yet,
// which is what the rent check on a wallet's quote asks.
chain.rpc.getMultipleAccounts = ([addrs]) => ({ value: addrs.map((a, i) => (i === 0 ? { owner: TOKEN, lamports: 1461600 } : null)) });

const quote = async (env, inMint, outMint) => {
  const r = await call(env, 'GET', `/api/swap/quote?in=${inMint}&out=${outMint}&amount=1000000&slippage=50`);
  const sent = chain.jupCalls.filter((c) => c.url.includes('/swap/v1/quote')).pop();
  return { r, sentFee: new URL(sent.url).searchParams.get('platformFeeBps') };
};
const build = async (env, q, extra = {}) => {
  await call(env, 'POST', '/api/swap/build', { body: Object.assign({ quote: q, user: wallet(1) }, extra) });
  return chain.jupCalls.filter((c) => c.url.includes('/swap/v1/swap')).pop().body;
};
// SOL at $150, cached the way the worker caches it, so no price feed is called.
// Any quote for a pair without a fee account prices its SOL fee.
const withSolPrice = (env) => {
  env._db.prepare("INSERT OR REPLACE INTO kv_cache (k, n, ts) VALUES ('solusd', 1500000, ?)").run(Date.now());
  return env;
};
const freshEnv = (overrides) => withSolPrice(blankEnv(overrides));

// ═════════════════════════════════════════════════════════════════════════════

section('which swaps earn the fee, and in which token');
{
  const env = withSolPrice(freshEnv());
  // every quote is a $150 swap; 0.2% of it at SOL $150 is 0.002 SOL
  const cases = [
    ['SOL → USDC', SOL, USDC, USDC, 'unchanged: paid in the token received'],
    ['USDC → SOL', USDC, SOL, SOL, 'unchanged: paid in the token received'],
    ['BONK → USDC', BONK, USDC, USDC, 'unchanged: paid in the token received'],
    ['BONK → PYUSD', BONK, PYUSD, PYUSD, 'unchanged: PYUSD as the token received'],
    ['SOL → BONK', SOL, BONK, SOL, 'paid in the SOL sold'],
    ['USDC → WIF', USDC, WIF, USDC, 'paid in the USDC sold'],
    ['BONK → USDT', BONK, USDT, USDT, 'new: paid in the USDT received'],
    ['USDT → BONK', USDT, BONK, USDT, 'new: paid in the USDT sold, not in SOL'],
    ['BONK → WIF', BONK, WIF, 'sol', 'new: neither side has a fee account, so it is paid in SOL'],
    ['PYUSD → BONK', PYUSD, BONK, 'sol', 'new: a Token-2022 input is untested, so it is paid in SOL']
  ];
  for (const [label, inMint, outMint, feeMint, why] of cases) {
    const inSwap = feeMint !== 'sol';
    const { r, sentFee } = await quote(env, inMint, outMint);
    eq(`${label} — ${why}`, r.body.feeMint, inSwap ? feeMint : SOL);
    eq(`${label}: Jupiter is asked for ${inSwap ? '20 bps' : 'no fee'}`, sentFee, inSwap ? '20' : null);
    eq(`${label}: quoted at 0.2%`, r.body.feeBps, 20);
    const res = await call(env, 'POST', '/api/swap/build', { body: { quote: r.body.quote, user: wallet(1) } });
    const body = chain.jupCalls.filter((c) => c.url.includes('/swap/v1/swap')).pop().body;
    eq(`${label}: the swap is built with ${inSwap ? 'that token’s fee account' : 'no fee account'}`,
      body.feeAccount, inSwap ? FEE[feeMint] : undefined);
    eq(`${label}: ${inSwap ? 'no separate SOL payment' : 'a 0.002 SOL payment to the treasury is added'}`,
      JSON.stringify(res.body.feeTransfer), inSwap ? 'null' : JSON.stringify({ to: TREASURY, lamports: 2000000 }));
  }

  const { r } = await quote(env, SOL, BONK);
  const body = await build(env, r.body.quote, { feeAccount: wallet(66) });
  eq('a fee account sent by the client is ignored', body.feeAccount, FEE[SOL]);
}

section('a fee account created later is found on its own');
{
  const env = withSolPrice(freshEnv());
  const bonkFee = await _internals.derivedFeeAccount(BONK);
  const wifFee = await _internals.derivedFeeAccount(WIF);
  let live = {};                       // which derived accounts exist on chain
  let lookups = 0;
  chain.rpc.getAccountInfo = ([addr]) => {
    lookups++;
    const mint = live[addr];
    return mint
      ? { value: { owner: TOKEN, data: { parsed: { type: 'account', info: { mint: mint } } } } }
      : { value: null };
  };

  const quotePair = (a, b) => call(env, 'GET', `/api/swap/quote?in=${a}&out=${b}&amount=1000000&slippage=50`);
  const before = (await quotePair(BONK, WIF)).body;
  eq('with no account anywhere, the pair pays in SOL', before.feeMint, SOL);

  // someone creates the account for WIF on Jupiter's site
  live = { [wifFee]: WIF };
  const fresh = withSolPrice(freshEnv());
  const after = (await call(fresh, 'GET', `/api/swap/quote?in=${BONK}&out=${WIF}&amount=1000000&slippage=50`)).body;
  eq('the fee moves into the swap, in the token received', after.feeMint, WIF);
  eq('and no separate SOL payment is asked for', after.feeLamports, 0);
  const built = chain.jupCalls.filter((c) => c.url.includes('/swap/v1/swap')).pop();
  const res = await call(fresh, 'POST', '/api/swap/build', { body: { quote: after.quote, user: wallet(1) } });
  eq('the swap is built with the derived account',
    chain.jupCalls.filter((c) => c.url.includes('/swap/v1/swap')).pop().body.feeAccount, wifFee);

  const counted = lookups;
  await call(fresh, 'GET', `/api/swap/quote?in=${BONK}&out=${WIF}&amount=2000000&slippage=50`);
  eq('the answer is remembered rather than asked again', lookups, counted);

  // only the token being sold has one, and it is a classic SPL mint
  live = { [bonkFee]: BONK };
  const sell = withSolPrice(freshEnv());
  const sold = (await call(sell, 'GET', `/api/swap/quote?in=${BONK}&out=${WIF}&amount=1000000&slippage=50`)).body;
  eq('a fee can be taken from the token sold', sold.feeMint, BONK);

  // the same, but the mint lives under Token-2022: untested territory, so no
  chain.rpc.getAccountInfo = ([addr]) => (live[addr]
    ? { value: { owner: TOKEN22, data: { parsed: { type: 'account', info: { mint: live[addr] } } } } }
    : { value: null });
  const t22 = withSolPrice(freshEnv());
  const guarded = (await call(t22, 'GET', `/api/swap/quote?in=${BONK}&out=${WIF}&amount=1000000&slippage=50`)).body;
  eq('a Token-2022 input is left alone, and pays in SOL instead', guarded.feeMint, SOL);
  chain.rpc.getAccountInfo = () => ({ value: null });
}

section('swap: a holder lookup that fails still gives a price, and charges nothing it cannot justify');
{
  const env = withSolPrice(freshEnv());
  const who = wallet(77);
  // The read that tells a Moon Ranger from anyone else. When D1 ran out of
  // read quota on 18-12 this threw, and because it was awaited alongside the
  // slippage and fee lookups a CONNECTED wallet got no price at all, while a
  // signed-out visitor — who skips it — still got one. Moved aside here so
  // the query fails exactly as it did then.
  env._db.exec('ALTER TABLE holder_positions RENAME TO holder_positions_away');

  const q = await call(env, 'GET', `/api/swap/quote?in=${BONK}&out=${WIF}&amount=1000000&slippage=50&wallet=` + who);
  eq('the price still comes back', q.status, 200);
  // A holder pays half, so charging the standard rate because the lookup
  // failed would overcharge the very people owed the discount. Nothing is
  // taken rather than the wrong amount.
  eq('and no fee is taken rather than possibly the wrong one', q.body.feeLamports || 0, 0);

  const built = await call(env, 'POST', '/api/swap/build', { body: { quote: q.body.quote, user: who } });
  eq('the swap can still be built', built.status, 200);
  ok('with no SOL fee', !built.body.feeTransfer, built.body);

  // A fee the browser claims is never waived on its word — only this worker's
  // own failed lookup waives it. A quote priced before the fault still carries
  // one, so it is sent back for a fresh price, once.
  const stale = JSON.parse(JSON.stringify(q.body.quote));
  stale.platformFee = { amount: '1000', feeBps: 20 };
  const again = await call(env, 'POST', '/api/swap/build', { body: { quote: stale, user: who } });
  eq('a quote still carrying a fee is sent back for a fresh one', again.status, 409);
  eq('and says so', again.body.requote, true);
}

section('pairs with no fee account pay in SOL');
{
  const env = withSolPrice(freshEnv());
  const holder = wallet(90);
  env._db.prepare('INSERT INTO holder_positions (wallet, count, first_seen, updated_at) VALUES (?, 1, 1, 1)').run(holder);
  const q = (who) => call(env, 'GET', `/api/swap/quote?in=${BONK}&out=${WIF}&amount=1000000&slippage=50` + (who ? '&wallet=' + who : ''));

  const plain = (await q()).body;
  eq('the quote shows the fee in lamports', plain.feeLamports, 2000000);
  const h = (await q(holder)).body;
  eq('a Moon Ranger is quoted half', h.feeLamports + ' at ' + h.feeBps + ' bps, full ' + h.fullFeeBps, '1000000 at 10 bps, full 20');
  const built = await call(env, 'POST', '/api/swap/build', { body: { quote: h.quote, user: holder } });
  eq('and built at half', built.body.feeTransfer && built.body.feeTransfer.lamports, 1000000);
  const other = await call(env, 'POST', '/api/swap/build', { body: { quote: h.quote, user: wallet(91) } });
  eq('the holder\'s quote used by another wallet is charged in full', other.body.feeTransfer && other.body.feeTransfer.lamports, 2000000);

  const answer = chain.jup;
  chain.jup = (u, init) => {
    const out = answer(u, init);
    if (u.pathname === '/swap/v1/quote') out.swapUsdValue = u.searchParams.get('amount') === '1' ? '0.0001' : undefined;
    return out;
  };
  const noValue = (await q()).body;
  eq('no dollar value on the quote: no fee rather than a guess', noValue.feeLamports + ' ' + noValue.feeMint + ' ' + noValue.feeBps, '0 null 0');
  const dust = (await call(env, 'GET', `/api/swap/quote?in=${BONK}&out=${WIF}&amount=1&slippage=50`)).body;
  eq('a fee under 1000 lamports is skipped', dust.feeLamports, 0);
  chain.jup = answer;

  const noTreasury = withSolPrice(freshEnv({ TREASURY_WALLET: undefined }));
  eq('with no treasury configured, nothing is charged', (await call(noTreasury, 'GET', `/api/swap/quote?in=${BONK}&out=${WIF}&amount=1000000&slippage=50`)).body.feeLamports, 0);
}

section('which Jupiter address is used');
{
  chain.jupCalls.length = 0;
  await quote(freshEnv(), SOL, USDC);
  const keyless = chain.jupCalls[0];
  ok('with no key: lite-api, which still works', keyless.url.startsWith('https://lite-api.jup.ag/'), keyless.url);
  eq('and no key header is sent', keyless.key, null);

  chain.jupCalls.length = 0;
  await quote(freshEnv({ JUPITER_API_KEY: 'jup-test-key' }), SOL, USDC);
  const keyed = chain.jupCalls[0];
  ok('with a key: api.jup.ag, ahead of lite-api being retired', keyed.url.startsWith('https://api.jup.ag/'), keyed.url);
  eq('and the key goes in the header', keyed.key, 'jup-test-key');

  // a key Jupiter refuses, as happened in production on 2026-09-15
  const answer = chain.jup;
  chain.jup = (u, init) => (u.host === 'api.jup.ag' ? new Response('{"code":401,"message":"Unauthorized"}', { status: 401 }) : answer(u, init));
  chain.jupCalls.length = 0;
  const env = freshEnv({ JUPITER_API_KEY: 'a-rejected-key' });
  const r = await call(env, 'GET', `/api/swap/quote?in=${SOL}&out=${USDC}&amount=1000000&slippage=50`);
  eq('a rejected key does not break quotes', r.status, 200);
  ok('the call is retried on lite-api', chain.jupCalls.some((c) => c.url.startsWith('https://lite-api.jup.ag/')));
  eq('without sending the rejected key there', chain.jupCalls.filter((c) => c.url.startsWith('https://lite-api.jup.ag/')).every((c) => c.key === null), true);
  ok('and the rejection is logged so it gets noticed',
    env._db.prepare("SELECT COUNT(*) AS n FROM error_log WHERE route = 'jupiter.key'").get().n > 0);
  chain.jup = answer;
}

section('your tokens');
{
  const owner = wallet(2);
  const acct = (mint, amount, decimals, programId) => ({
    pubkey: 'acct-' + mint.slice(0, 6) + '-' + amount,
    account: { lamports: 2039280, data: { parsed: { info: { mint, owner, state: 'initialized', tokenAmount: { amount: String(amount), decimals, uiAmount: amount / 10 ** decimals } } } } }
  });
  chain.rpc.getTokenAccountsByOwner = ([who, filter]) => ({
    value: filter.programId === TOKEN22
      ? [acct(PYUSD, 25_000_000, 6)]                                            // 25 PYUSD, Token-2022
      : [acct(USDC, 40_500_000, 6), acct(USDC, 0, 6),                          // 40.5 USDC, and an empty account
         acct(BONK, 1_000_000_00000, 5), acct(SPAM, 999_000_000, 6),          // 1,000,000 BONK ($20), unpriced spam
         acct(NFT, 1, 0), acct(SOL, 3_000_000_000, 9)]                         // an NFT, and wrapped SOL
  });
  chain.rpc.getBalance = () => ({ value: 2_000_000_000 });                     // 2 SOL native

  const env = freshEnv();
  const before = chain.rpcCalls.length;
  const r = await call(env, 'GET', '/api/swap/holdings?wallet=' + owner);
  eq('holdings load', r.status, 200);
  const list = r.body.tokens || [];
  const symbols = list.map((t) => t.symbol);
  eq('sorted by dollar value, largest first', symbols.slice(0, 4).join(','), 'SOL,USDC,PYUSD,BONK');
  const pyusd = list.find((t) => t.mint === PYUSD);
  eq('a Token-2022 token like PYUSD is included', pyusd && pyusd.amount, 25);
  eq('SOL is the native balance', list.find((t) => t.mint === SOL).amount, 2);
  ok('wrapped SOL is not counted a second time', list.filter((t) => t.mint === SOL).length === 1);
  ok('the NFT is left out', !list.some((t) => t.mint === NFT));
  eq('USDC across two accounts, the empty one ignored', list.find((t) => t.mint === USDC).amount, 40.5);
  const spam = list.find((t) => t.mint === SPAM);
  ok('an unpriced token is listed, last, with no dollar value', spam && spam.usd === null && list[list.length - 1] === spam);
  eq('total value adds up the priced tokens', r.body.totalUsd, 2 * 150 + 40.5 + 25 + 20);
  const used = chain.rpcCalls.length - before;

  const again = await call(env, 'GET', '/api/swap/holdings?wallet=' + owner);
  eq('a second look within 30 seconds is served from cache', chain.rpcCalls.length - before, used);
  eq('with the same answer', again.body.totalUsd, r.body.totalUsd);
  await call(env, 'GET', '/api/swap/holdings?wallet=' + owner + '&fresh=1');
  ok('after a swap the page can ask for fresh balances', chain.rpcCalls.length - before > used);
  eq('a malformed wallet is refused', (await call(env, 'GET', '/api/swap/holdings?wallet=nope')).status, 400);
}

// A finished swap as getTransaction reports it: `who` sells `spend`, receives
// `get`, and optionally pays a fee into one of the site's fee accounts.
function swapTx(sig, who, { solSpent = 0, spend = null, get, fee = null, solFee = 0, failed = false }) {
  const keys = [who, 'tokIn', 'tokOut'].concat(fee ? [fee.account] : []).concat(solFee ? [TREASURY] : []);
  // shaped like jsonParsed token balances: whole base units plus decimals
  const DEC = { [SOL]: 9, [USDC]: 6, [PYUSD]: 6, [BONK]: 5, [WIF]: 6 };
  const bal = (accountIndex, mint, owner, ui) => ({ accountIndex, mint, owner,
    uiTokenAmount: { amount: String(Math.round(ui * 10 ** DEC[mint])), decimals: DEC[mint], uiAmount: ui } });
  const pre = [], post = [];
  if (spend) {
    pre.push(bal(1, spend.mint, who, spend.amount + 1));
    post.push(bal(1, spend.mint, who, 1));
  }
  post.push(bal(2, get.mint, who, get.amount));
  if (fee) {
    pre.push(bal(3, fee.mint, 'referral', 5));
    post.push(bal(3, fee.mint, 'referral', 5 + fee.amount));
  }
  chain.txs.set(sig, {
    blockTime: 1789400000,
    transaction: { message: { accountKeys: keys.map((pubkey) => ({ pubkey })) } },
    meta: {
      err: failed ? { InstructionError: [0, 'Custom'] } : null, fee: 5000,
      preBalances: [10e9, 0, 0].concat(fee ? [0] : [], solFee ? [3e9] : []),
      postBalances: [10e9 - solSpent * 1e9 - solFee - 5000, 0, 0].concat(fee ? [0] : [], solFee ? [3e9 + solFee] : []),
      preTokenBalances: pre, postTokenBalances: post
    }
  });
  return sig;
}

section('being rate limited is not the same as having no route');
{
  // This is the failure people actually hit, from the production log:
  //   429 {"code":429,"message":"[API Gateway] Too many requests"} [So1111→2b1kV6 ...]
  // and it was shown to them as "no route for that pair right now" — which
  // reads as "this swap is impossible" for a trade that works a second later.
  const env = freshEnv();
  const quoteUrl = `/api/swap/quote?in=${SOL}&out=${USDC}&amount=1000000&slippage=50`;
  const tooMany = () => new Response('{"code":429,"message":"[API Gateway] Too many requests"}',
    { status: 429, headers: { 'Content-Type': 'application/json' } });
  const realJup = chain.jup;
  const jupCallsFor = async (fn) => {
    const before = chain.jupCalls.filter((c) => c.url.includes('/swap/v1/quote')).length;
    const r = await fn();
    return { r, calls: chain.jupCalls.filter((c) => c.url.includes('/swap/v1/quote')).length - before };
  };

  // One refusal, then it works. Nobody should ever see this.
  let refusals = 1;
  chain.jup = (u, init) => (u.pathname === '/swap/v1/quote' && refusals-- > 0) ? tooMany() : realJup(u, init);
  const once = await jupCallsFor(() => call(env, 'GET', quoteUrl));
  eq('a single refusal is retried rather than shown to anyone', once.r.status, 200);
  eq('which took a second call to Jupiter', once.calls, 2);
  ok('and the quote came back whole', !!once.r.body.quote, JSON.stringify(once.r.body).slice(0, 80));

  // Refused every time. It still must not claim the pair is unroutable.
  chain.jup = (u, init) => u.pathname === '/swap/v1/quote' ? tooMany() : realJup(u, init);
  const hard = await jupCallsFor(() => call(env, 'GET', quoteUrl));
  eq('a pair that is only busy is not reported as a server error', hard.r.status, 429);
  ok('it does not say there is no route', !/no route/i.test(hard.r.body.error), hard.r.body.error);
  ok('it says what is actually happening', /too many/i.test(hard.r.body.error), hard.r.body.error);
  eq('and tells the page it is worth another go', hard.r.body.retry, true);
  eq('after a bounded number of attempts, not for ever', hard.calls, 3);

  // A refusal that means "no", not "not now", must not be retried at all —
  // three attempts at an impossible swap is three times the wait for the
  // same answer.
  chain.jup = (u, init) => u.pathname === '/swap/v1/quote'
    ? new Response('{"error":"Invalid input"}', { status: 400 }) : realJup(u, init);
  const bad = await jupCallsFor(() => call(env, 'GET', quoteUrl));
  eq('a real refusal is asked once', bad.calls, 1);
  ok('and is still reported as no route', /no route/i.test(bad.r.body.error), bad.r.body.error);
  ok('with no suggestion of trying again', !bad.r.body.retry, String(bad.r.body.retry));

  chain.jup = realJup;
  const fine = await call(env, 'GET', quoteUrl);
  eq('and a working quote is unaffected by any of it', fine.status, 200);
}

section('the dollar estimate does not cost a Jupiter call every time');
{
  // Six places in the page ask for these — on load, on every token picked, on
  // every flip — and each was its own request. That volume is most of what
  // spent the rate limit that then took the quotes down with it.
  const env = freshEnv();
  const pricesFor = (ids) => call(env, 'GET', '/api/swap/prices?ids=' + ids);
  const priceCalls = () => chain.jupCalls.filter((c) => c.url.includes('/price/v3')).length;

  const before = priceCalls();
  const first = await pricesFor(SOL + ',' + USDC);
  eq('the first ask is answered', first.body.prices[SOL], 150);
  eq('and costs one call', priceCalls() - before, 1);

  const again = await pricesFor(SOL + ',' + USDC);
  eq('asking again gives the same answer', again.body.prices[SOL], 150);
  eq('for free', priceCalls() - before, 1);

  // Flipping the pair is the same question asked backwards.
  const flipped = await pricesFor(USDC + ',' + SOL);
  eq('and flipping the pair is not a new question', priceCalls() - before, 1);
  eq('answered just the same', flipped.body.prices[SOL], 150);

  // A different pair genuinely is one.
  await pricesFor(SOL + ',' + BONK);
  eq('a pair nobody has asked about does cost a call', priceCalls() - before, 2);

  // An empty answer must never be cached: Jupiter refusing once would
  // otherwise blank every dollar value on the page for the next fifteen
  // seconds, for everyone.
  const realJup = chain.jup;
  chain.jup = (u, init) => u.pathname === '/price/v3' ? new Response('', { status: 429 }) : realJup(u, init);
  const failed = await pricesFor(WIF + ',' + USDC);
  eq('a refused lookup answers with nothing rather than an error', failed.status, 200);
  eq('and nothing is what it says', Object.keys(failed.body.prices).length, 0);
  chain.jup = realJup;
  const recovered = await pricesFor(WIF + ',' + USDC);
  eq('so the next ask goes back to Jupiter rather than serving the blank', recovered.body.prices[WIF], 2);
}

section('a swap the browser never finished recording');
{
  // The failure this exists for, seen on 2026-10-09: the swap landed, the page
  // never got to record it, and the site had no idea it happened — no points,
  // missing from history, off the leaderboard. Recording ran only in the
  // browser, after confirmation, so a closed tab lost it for good.
  //
  // The page now hands the signature over BEFORE confirming, and the scheduled
  // sweep finishes the job on its own.
  const env = freshEnv();
  const me = wallet(21);
  const sig = swapTx('Q'.repeat(88), me, {
    spend: { mint: USDC, amount: 300 }, get: { mint: SOL, amount: 2 },
    fee: { account: FEE[SOL], mint: SOL, amount: 0.004 }
  });

  const handed = await call(env, 'POST', '/api/swap/pending', { body: { signature: sig } });
  eq('the signature is accepted', handed.status, 200);
  eq('and queued', env._db.prepare('SELECT COUNT(*) AS n FROM pending_swaps').get().n, 1);

  // The browser now does nothing at all — the tab is gone.
  eq('nothing is recorded yet', env._db.prepare('SELECT COUNT(*) AS n FROM swaps').get().n, 0);
  eq('and no points yet', env._db.prepare('SELECT COUNT(*) AS n FROM swap_awards').get().n, 0);

  await runScheduled(env);

  const row = env._db.prepare('SELECT * FROM swaps WHERE signature = ?').get(sig);
  ok('the sweep recorded it', !!row, 'no swap row');
  eq('against the wallet the chain names', row && row.wallet, me);
  eq('sold what was actually sold', row && (row.in_symbol + ' ' + row.in_amount), 'USDC 300');
  const award = env._db.prepare('SELECT * FROM swap_awards WHERE signature = ?').get(sig);
  ok('and the points were awarded too', !!award && award.points > 0, JSON.stringify(award));
  eq('to the same wallet', award && award.wallet, me);
  eq('the queue is emptied', env._db.prepare('SELECT COUNT(*) AS n FROM pending_swaps').get().n, 0);

  // Running again must not pay twice.
  await runScheduled(env);
  eq('one swap row, not two', env._db.prepare('SELECT COUNT(*) AS n FROM swaps').get().n, 1);
  eq('one award, not two', env._db.prepare('SELECT COUNT(*) AS n FROM swap_awards').get().n, 1);
}

section('what the pending queue refuses and forgets');
{
  const env = freshEnv();
  eq('nonsense is not a signature', (await call(env, 'POST', '/api/swap/pending', { body: { signature: 'x' } })).status, 400);
  eq('nor is nothing', (await call(env, 'POST', '/api/swap/pending', { body: {} })).status, 400);
  eq('nothing was queued', env._db.prepare('SELECT COUNT(*) AS n FROM pending_swaps').get().n, 0);

  // A signature nobody can find is not an error — it may simply not have landed
  // yet — but it must not sit in the queue for ever.
  const ghost = 'Z'.repeat(88);
  eq('an unknown signature is accepted', (await call(env, 'POST', '/api/swap/pending', { body: { signature: ghost } })).status, 200);
  await runScheduled(env);
  eq('it stays queued while it might still land',
    env._db.prepare('SELECT COUNT(*) AS n FROM pending_swaps').get().n, 1);
  eq('and the attempt is counted',
    env._db.prepare('SELECT tries FROM pending_swaps WHERE signature = ?').get(ghost).tries, 1);
  eq('nothing was recorded for it', env._db.prepare('SELECT COUNT(*) AS n FROM swaps').get().n, 0);

  // Past the point where a blockhash could still be good, it is dropped.
  env._db.prepare('UPDATE pending_swaps SET created_at = ? WHERE signature = ?')
    .run(Date.now() - 3 * 3600000, ghost);
  await runScheduled(env);
  eq('a signature too old to land is forgotten',
    env._db.prepare('SELECT COUNT(*) AS n FROM pending_swaps').get().n, 0);

  // Somebody else's signature earns them nothing: the chain says whose it is.
  const mine = wallet(22);
  const theirs = swapTx('Y'.repeat(88), mine, {
    spend: { mint: USDC, amount: 120 }, get: { mint: SOL, amount: 1 },
    fee: { account: FEE[SOL], mint: SOL, amount: 0.002 }
  });
  await call(env, 'POST', '/api/swap/pending', { body: { signature: theirs } });
  await runScheduled(env);
  const award = env._db.prepare('SELECT * FROM swap_awards WHERE signature = ?').get(theirs);
  eq('the points go to the wallet that signed it, not whoever posted it',
    award && award.wallet, mine);
}

section('swap history');
{
  const env = freshEnv();
  const me = wallet(3);
  const s1 = swapTx('S'.repeat(88), me, { solSpent: 0.5, get: { mint: BONK, amount: 3_700_000 }, fee: { account: FEE[SOL], mint: SOL, amount: 0.001 } });
  const rec = await call(env, 'POST', '/api/swap/record', { body: { signature: s1 } });
  eq('a swap is recorded', rec.status, 200);
  const sw = rec.body.swap || {};
  eq('sold: SOL', sw.in_symbol + ' ' + sw.in_amount, 'SOL 0.5');
  eq('received: BONK', sw.out_symbol + ' ' + sw.out_amount, 'BONK 3700000');
  eq('valued at what was sold', sw.usd, 75);
  eq('the fee paid is read off the chain, in SOL', sw.fee_mint + ' ' + sw.fee_amount, SOL + ' 0.001');
  eq('and it belongs to the wallet that signed it', sw.wallet, me);
  eq('recording twice is harmless', (await call(env, 'POST', '/api/swap/record', { body: { signature: s1 } })).body.already, true);

  eq('a swap not on chain yet is "try again", not an error', (await call(env, 'POST', '/api/swap/record', { body: { signature: 'N'.repeat(88) } })).status, 404);
  swapTx('F'.repeat(88), me, { solSpent: 0.5, get: { mint: BONK, amount: 1 }, failed: true });
  eq('a failed swap is not recorded', (await call(env, 'POST', '/api/swap/record', { body: { signature: 'F'.repeat(88) } })).status, 400);
  eq('a malformed signature is refused', (await call(env, 'POST', '/api/swap/record', { body: { signature: 'x' } })).status, 400);

  // a swap that earned points before history existed
  const s2 = swapTx('P'.repeat(88), me, { spend: { mint: USDC, amount: 20 }, get: { mint: WIF, amount: 10 }, fee: { account: FEE[USDC], mint: USDC, amount: 0.04 } });
  env._db.prepare('INSERT INTO swap_awards (signature, wallet, usd, points, ts) VALUES (?, ?, ?, ?, ?)').run(s2, me, 20, 20, 1);

  const h = await call(env, 'GET', '/api/swap/history?wallet=' + me);
  const rows = h.body.swaps || [];
  eq('history lists both swaps', rows.length, 2);
  const old = rows.find((x) => x.signature === s2);
  ok('including one made before history existed, filled in from its points record', !!old);
  eq('with the points it earned', old && old.points, 20);
  eq('and its pair', old && old.in_symbol + ' → ' + old.out_symbol, 'USDC → WIF');
  eq('another wallet sees none of it', (await call(env, 'GET', '/api/swap/history?wallet=' + wallet(4))).body.swaps.length, 0);
}

section('Moon Ranger holders pay half');
{
  const env = freshEnv();
  const holder = wallet(20), regular = wallet(21);
  env._db.prepare('INSERT INTO holder_positions (wallet, count, first_seen, updated_at) VALUES (?, 1, 1, 1)').run(holder);
  const q = async (who) => {
    const r = await call(env, 'GET', `/api/swap/quote?in=${SOL}&out=${BONK}&amount=1000000&slippage=50` + (who ? '&wallet=' + who : ''));
    return { r, sent: new URL(chain.jupCalls.filter((c) => c.url.includes('/swap/v1/quote')).pop().url).searchParams.get('platformFeeBps') };
  };
  const buildAs = async (user, quote) => call(env, 'POST', '/api/swap/build', { body: { quote, user } });

  const h = await q(holder);
  eq('a holder is quoted 0.1%', h.r.body.feeBps, 10);
  eq('Jupiter is asked for 10 bps', h.sent, '10');
  eq('and told the full rate, to show the saving', h.r.body.fullFeeBps + ' holder=' + h.r.body.holder, '20 holder=true');
  const n = await q(regular);
  eq('anyone else is quoted 0.2%', n.r.body.feeBps, 20);
  // Only a stake the chain confirmed in the last day counts (security fix
  // 2026-10-29): an old row says nothing about who holds the Ranger now.
  eq('a staked Ranger the chain confirmed today counts as held', (env._db.prepare('INSERT INTO staked_nfts (wallet, mint, since, verified_at) VALUES (?, ?, ?, ?)').run(wallet(22), 'm1', 1, Date.now()), (await q(wallet(22))).r.body.feeBps), 10);
  eq('an unverified stake row does not', (env._db.prepare('INSERT INTO staked_nfts (wallet, mint, since) VALUES (?, ?, ?)').run(wallet(23), 'm2', 1), (await q(wallet(23))).r.body.feeBps), 20);

  eq('a holder swapping at the holder rate is built', (await buildAs(holder, h.r.body.quote)).status, 200);
  eq('a holder quote used by a different wallet is refused', (await buildAs(regular, h.r.body.quote)).status, 409);
  eq('and asks the page to re-quote', (await buildAs(regular, h.r.body.quote)).body.requote, true);
  const stripped = Object.assign({}, n.r.body.quote, { platformFee: null });
  eq('a quote with the fee stripped out is refused', (await buildAs(regular, stripped)).status, 409);
  eq('a pair with no fee needs no fee check', (await buildAs(regular, (await call(env, 'GET', `/api/swap/quote?in=${BONK}&out=${WIF}&amount=1000000&slippage=50`)).body.quote)).status, 200);
}

section('speed setting');
{
  const env = freshEnv();
  const base = (await call(env, 'GET', `/api/swap/quote?in=${SOL}&out=${USDC}&amount=1000000&slippage=50`)).body.quote;
  const priority = async (speed) => {
    await call(env, 'POST', '/api/swap/build', { body: { quote: base, user: wallet(1), speed } });
    return chain.jupCalls.filter((c) => c.url.includes('/swap/v1/swap')).pop().body.prioritizationFeeLamports.priorityLevelWithMaxLamports;
  };
  eq('normal is medium priority, at most 0.0002 SOL', JSON.stringify(await priority('normal')), JSON.stringify({ priorityLevel: 'medium', maxLamports: 200000 }));
  eq('fast is high, at most 0.0005 SOL', JSON.stringify(await priority('fast')), JSON.stringify({ priorityLevel: 'high', maxLamports: 500000 }));
  eq('turbo is very high, capped at 0.001 SOL', JSON.stringify(await priority('turbo')), JSON.stringify({ priorityLevel: 'veryHigh', maxLamports: 1000000 }));
  eq('anything else falls back to normal', (await priority('ludicrous')).priorityLevel, 'medium');
}

section('auto slippage');
{
  const env = freshEnv();
  const auto = async (a, b) => {
    const r = await call(env, 'GET', `/api/swap/quote?in=${a}&out=${b}&amount=1000000&slippage=auto`);
    const sent = new URL(chain.jupCalls.filter((c) => c.url.includes('/swap/v1/quote')).pop().url).searchParams.get('slippageBps');
    return r.body.slippageBps + '/' + sent + (r.body.autoSlippage ? ' auto' : '');
  };
  eq('two dollar stablecoins: 0.2%', await auto(USDC, USDT), '20/20 auto');
  eq('two deep, verified tokens: 0.5%', await auto(SOL, USDC), '50/50 auto');
  eq('one side with about $1M of liquidity: 1%', await auto(SOL, BONK), '100/100 auto');
  eq('an unverified token with thin liquidity: 3%', await auto(SOL, RUG), '300/300 auto');
  eq('an unverified token is 3% however deep its liquidity looks', await auto(SOL, HYPE), '300/300 auto');
  eq('a manual choice is still honoured', (await call(env, 'GET', `/api/swap/quote?in=${SOL}&out=${BONK}&amount=1000000&slippage=300`)).body.slippageBps, 300);
}

section('token details');
{
  const env = freshEnv();
  const bonk = (await call(env, 'GET', '/api/swap/token?mint=' + BONK)).body.token;
  eq('market cap, liquidity, holders and the day\'s move', [bonk.mcap, bonk.liquidity, bonk.holders, bonk.change24h].join(' '), '231826835 1000000 1019467 -3.25');
  eq('a clean token has no warnings', bonk.warnings.length, 0);
  const rug = (await call(env, 'GET', '/api/swap/token?mint=' + RUG)).body.token;
  eq('a risky one carries every warning that applies', rug.warnings.length, 5);
  const before = chain.jupCalls.length;
  await call(env, 'GET', '/api/swap/token?mint=' + BONK);
  eq('details are cached rather than fetched every time', chain.jupCalls.length, before);
  eq('an unknown token', (await call(env, 'GET', '/api/swap/token?mint=' + wallet(30))).status, 404);
}

section('what a holder saved, in history');
{
  const env = freshEnv();
  const me = wallet(31);
  swapTx('H'.repeat(88), me, { solSpent: 1, get: { mint: USDC, amount: 149.85 }, fee: { account: FEE[USDC], mint: USDC, amount: 0.15 } });  // 0.1% of what would have been received
  swapTx('J'.repeat(88), me, { spend: { mint: USDC, amount: 100 }, get: { mint: BONK, amount: 38000000 }, fee: { account: FEE[USDC], mint: USDC, amount: 0.2 } }); // 0.2% of what was spent
  const a = (await call(env, 'POST', '/api/swap/record', { body: { signature: 'H'.repeat(88) } })).body.swap;
  eq('a discounted swap reads back as 10 bps', a.fee_bps, 10);
  eq('and saved what it paid: $0.15', a.saved_usd, 0.15);
  const b = (await call(env, 'POST', '/api/swap/record', { body: { signature: 'J'.repeat(88) } })).body.swap;
  eq('a full-rate swap reads back as 20 bps, saving nothing', b.fee_bps + ' ' + b.saved_usd, '20 0');
  const hist = (await call(env, 'GET', '/api/swap/history?wallet=' + me)).body;
  eq('history totals what was saved', hist.savedUsd + ' over ' + hist.discountedSwaps, '0.15 over 1');
}

section('a SOL-paid fee, read back off the chain');
{
  const env = freshEnv();
  const me = wallet(92);
  // $150 of BONK for WIF, with 0.002 SOL ($0.30, 20 bps) sent to the treasury
  swapTx('T'.repeat(88), me, { spend: { mint: BONK, amount: 7_500_000 }, get: { mint: WIF, amount: 74.85 }, solFee: 2_000_000 });
  const a = (await call(env, 'POST', '/api/swap/record', { body: { signature: 'T'.repeat(88) } })).body.swap || {};
  eq('recorded as paid in SOL', a.fee_mint + ' ' + a.fee_amount, SOL + ' 0.002');
  eq('at 20 bps of the swap', a.fee_bps, 20);
  eq('the fee is not mistaken for SOL sold', a.in_symbol + ' ' + a.usd, 'BONK 150');
  swapTx('U'.repeat(88), me, { spend: { mint: BONK, amount: 7_500_000 }, get: { mint: WIF, amount: 74.85 }, solFee: 1_000_000 });
  const b = (await call(env, 'POST', '/api/swap/record', { body: { signature: 'U'.repeat(88) } })).body.swap || {};
  eq('a holder\'s half fee reads back as 10 bps, saving $0.15', b.fee_bps + ' ' + b.saved_usd, '10 0.15');
  swapTx('V'.repeat(88), me, { spend: { mint: BONK, amount: 7_500_000 }, get: { mint: WIF, amount: 74.85 }, solFee: 1000 });
  const c = (await call(env, 'POST', '/api/swap/record', { body: { signature: 'V'.repeat(88) } })).body.swap || {};
  eq('a few lamports sent to the treasury alongside a swap made elsewhere are not a fee', c.fee_mint, null);

  // the scheduled job also watches the treasury, which receives booking payments too
  const swapSig = swapTx('W'.repeat(80) + 'treasury', wallet(93), { spend: { mint: BONK, amount: 7_500_000 }, get: { mint: WIF, amount: 74.85 }, solFee: 2_000_000 });
  const paySig = pay({ from: wallet(94), usdc: 250e6 });
  chain.byRef.set(TREASURY, [{ signature: swapSig, err: null }, { signature: paySig, err: null }]);
  await runScheduled(env);
  eq('a SOL-fee swap nobody reported is found through the treasury', env._db.prepare('SELECT fee_mint FROM swaps WHERE signature = ?').get(swapSig)?.fee_mint, SOL);
  const fetches = () => chain.rpcCalls.filter((m) => m === 'getTransaction').length;
  const before = fetches();
  await runScheduled(env);
  eq('a booking payment is looked at once, then left alone', fetches(), before);
  chain.byRef.delete(TREASURY);
}

section('weekly swap leaderboard');
{
  const env = freshEnv();
  const DAY = 86400000;
  const monday = Date.UTC(2026, 8, 14);                 // the harness clock starts on this Monday
  const [a, b, c, d, e] = [wallet(40), wallet(41), wallet(42), wallet(43), wallet(44)];
  const put = (sig, who, usd, ts, feePaid = true) => env._db.prepare(
    'INSERT INTO swaps (signature, wallet, in_mint, in_amount, out_mint, out_amount, usd, fee_mint, fee_amount, ts) VALUES (?, ?, ?, 1, ?, 1, ?, ?, ?, ?)'
  ).run(sig, who, SOL, USDC, usd, feePaid ? SOL : null, feePaid ? 0.001 : null, ts);
  put('w1', a, 300, monday + DAY); put('w2', a, 50, monday + 2 * DAY);   // a: 350
  put('w3', b, 400, monday + DAY);                                          // b: 400
  put('w4', c, 90, monday + 3 * DAY);                                       // c: 90
  put('w5', d, 10, monday + 3 * DAY);                                       // d: 10, under the minimum
  put('w6', e, 5000, monday + DAY, false);                                  // e: no fee paid — not a site swap
  put('w7', e, 9000, monday - DAY);                                         // e: last week

  const board = (await call(env, 'GET', '/api/swap/leaderboard')).body;
  eq('the week starts on Monday, UTC', board.weekStart, monday);
  eq('ranked by volume this week', board.top.map((r) => r.usd).join(','), '400,350,90,10');
  eq('swaps from two trades add up', board.top[1].swaps, 2);
  ok('a swap that paid no fee does not count', !board.top.some((r) => r.wallet === e));
  eq('prizes and minimum are published', board.prizes.join('/') + ' min $' + board.minUsd, '500/250/100 min $25');

  // badges: read from D1 rather than the chain, so the board costs nothing
  env._db.prepare('INSERT INTO holder_positions (wallet, count, first_seen, updated_at) VALUES (?, 2, 1, 1)').run(a);
  env._db.prepare('INSERT INTO collectibles (wallet, asset, signature, minted_at, points) VALUES (?, ?, ?, 1, 250)').run(b, 'asset-b', 'sig-b');
  env._db.prepare('INSERT INTO collectibles (wallet, asset, signature, minted_at, points) VALUES (?, ?, ?, 1, 250)').run(a, 'asset-a', 'sig-a');
  env._db.prepare('INSERT INTO staked_nfts (wallet, mint, since, verified_at) VALUES (?, ?, 1, ?)').run(c, 'staked-c', Date.now());
  const boardRes = await call(env, 'GET', '/api/swap/leaderboard');
  eq('the board still answers once there are badges to work out', boardRes.status, 200);
  const badged = boardRes.body.top;
  const tierOf = (who) => (badged.find((r) => r.wallet === who) || {}).tier;
  eq('a Ranger holder is badged as one', tierOf(a), 'ranger');
  eq('holding both shows the Ranger badge only', tierOf(a), 'ranger');
  eq('a collectible holder gets its own badge', tierOf(b), 'collectible');
  eq('a staked Ranger the chain confirmed today still counts', tierOf(c), 'ranger');
  eq('everyone else has no badge', tierOf(d), null);
  ok('and no chain call was made for any of it',
    !chain.rpcCalls.slice(-6).includes('searchAssets'), chain.rpcCalls.slice(-6).join(','));

  // the week closes: pay out only after the grace period, and only once
  setClock(monday + 7 * DAY + 3600000);                 // one hour after the week ended
  await runScheduled(env);
  eq('nothing is paid during the grace period', env._db.prepare('SELECT COUNT(*) AS n FROM swap_weekly_awards').get().n, 0);
  setClock(monday + 7 * DAY + 3 * 3600000);
  await runScheduled(env);
  const awards = env._db.prepare('SELECT rank, wallet, points FROM swap_weekly_awards ORDER BY rank').all();
  eq('the top three are paid 500, 250 and 100', awards.map((r) => r.points).join(','), '500,250,100');
  eq('in the right order', awards.map((r) => r.wallet).join(','), [b, a, c].join(','));
  eq('and the points land on their balances', env._db.prepare('SELECT points FROM players WHERE wallet = ?').get(b).points, 500);
  await runScheduled(env);
  eq('a second run pays nobody twice', env._db.prepare('SELECT points FROM players WHERE wallet = ?').get(b).points, 500);
  eq('last week\'s winners are shown', (await call(env, 'GET', '/api/swap/leaderboard')).body.lastWeek.length, 3);
  setClock(START);
}

section('a quiet week pays below the minimum to no one');
{
  const env = freshEnv();
  const monday = Date.UTC(2026, 8, 14);
  env._db.prepare('INSERT INTO swaps (signature, wallet, in_mint, in_amount, out_mint, out_amount, usd, fee_mint, fee_amount, ts) VALUES (?, ?, ?, 1, ?, 1, ?, ?, ?, ?)')
    .run('q1', wallet(45), SOL, USDC, 24.99, SOL, 0.001, monday + 86400000);
  setClock(monday + 7 * 86400000 + 3 * 3600000);
  await runScheduled(env);
  eq('$24.99 of volume wins nothing', env._db.prepare('SELECT COUNT(*) AS n FROM swap_weekly_awards').get().n, 0);
  setClock(START);
}

section('site swaps are recorded from the fee accounts');
{
  const env = freshEnv();
  const me = wallet(46);
  const sig = swapTx('F'.repeat(80) + 'feeacct', me, { solSpent: 0.5, get: { mint: BONK, amount: 1000 }, fee: { account: FEE[SOL], mint: SOL, amount: 0.001 } });
  chain.byRef.set(FEE[SOL], [{ signature: sig, err: null }]);
  await runScheduled(env);
  eq('a swap nobody reported is found and recorded', env._db.prepare('SELECT wallet FROM swaps WHERE signature = ?').get(sig)?.wallet, me);
  const before = chain.rpcCalls.filter((m) => m === 'getTransaction').length;
  await runScheduled(env);
  eq('and not fetched again once known', chain.rpcCalls.filter((m) => m === 'getTransaction').length, before);
  chain.byRef.delete(FEE[SOL]);
}

section('points still check who signed the swap');
{
  const env = freshEnv();
  const token = signIn(env, wallet(5));
  const sig = swapTx('Q'.repeat(88), wallet(6), { solSpent: 1, get: { mint: USDC, amount: 150 } });
  const r = await call(env, 'POST', '/api/swap/award', { token, body: { signature: sig } });
  ok('claiming points for someone else’s swap is refused', /not signed by your wallet/.test(r.body.error || ''), JSON.stringify(r.body));
  const mine = swapTx('R'.repeat(88), wallet(5), { solSpent: 1, get: { mint: USDC, amount: 150 } });
  const r2 = await call(env, 'POST', '/api/swap/award', { token, body: { signature: mine } });
  eq('your own $150 swap earns 150 points', r2.body.awarded, 150);
}

section('the daily swap points cap holds under parallel awards');
{
  // Security fix 2026-10-29 (M1): the room left under the cap is worked out
  // inside the insert, so parallel awards cannot each see the same room.
  const env = freshEnv();
  const me = wallet(7);
  const token = signIn(env, me);
  env._db.prepare('INSERT INTO players (wallet, points, created_at, updated_at) VALUES (?, 0, 0, 0)').run(me);
  const sigs = ['S', 'T', 'U', 'V', 'W'].map((c) => swapTx(c.repeat(88), me, { solSpent: 1, get: { mint: USDC, amount: 150 } }));
  const r = await Promise.all(sigs.map((sig) => call(env, 'POST', '/api/swap/award', { token, body: { signature: sig } })));
  const total = r.reduce((n, x) => n + (x.body.awarded || 0), 0);
  eq('five $150 swaps at once earn the daily cap, not 750', total, 500);
  eq('and the balance agrees', env._db.prepare('SELECT points FROM players WHERE wallet = ?').get(me).points, 500);
}

section('cleanup pays only for real cleanup (L1)');
{
  const env = freshEnv();
  const me = wallet(96);
  const token = signIn(env, me);
  const farm = 'Z'.repeat(88);
  chain.txs.set(farm, {
    blockTime: 1789400000,
    transaction: { message: {
      accountKeys: [{ pubkey: me }],
      instructions: [
        { parsed: { type: 'create', info: { account: 'fresh1' } } },
        { parsed: { type: 'createAccount', info: { newAccount: 'fresh2' } } },
        { parsed: { type: 'initializeAccount3', info: { account: 'fresh2' } } },
        { parsed: { type: 'burn', info: { account: 'fresh1', amount: '5' } } },
        { parsed: { type: 'closeAccount', info: { account: 'fresh1' } } },
        { parsed: { type: 'closeAccount', info: { account: 'fresh2' } } },
        { parsed: { type: 'burnChecked', info: { account: 'old1', tokenAmount: { amount: '0' } } } },
        { parsed: { type: 'burn', info: { account: 'old2', amount: '0' } } }
      ]
    } },
    meta: { err: null, fee: 5000, preBalances: [1e9], postBalances: [1e9], preTokenBalances: [], postTokenBalances: [],
      innerInstructions: [] }
  });
  const r = await call(env, 'POST', '/api/cleanup/award', { token, body: { signature: farm } });
  eq('opening accounts and closing them in one go, or burning nothing, earns nothing', r.body.awarded, 0);
  const real = 'Y'.repeat(88);
  chain.txs.set(real, {
    blockTime: 1789400000,
    transaction: { message: {
      accountKeys: [{ pubkey: me }],
      instructions: [
        { parsed: { type: 'burnChecked', info: { account: 'old3', tokenAmount: { amount: '42' } } } },
        { parsed: { type: 'closeAccount', info: { account: 'old3' } } }
      ]
    } },
    meta: { err: null, fee: 5000, preBalances: [1e9], postBalances: [1e9], preTokenBalances: [], postTokenBalances: [] }
  });
  const r2 = await call(env, 'POST', '/api/cleanup/award', { token, body: { signature: real } });
  eq('burning real dust from an old account and closing it still pays', r2.body.awarded, BURN_POINTS);
}

section('cleanup points are paid once, not twice');
{
  const env = freshEnv();
  const me = wallet(95);
  const token = signIn(env, me);
  const sig = 'C'.repeat(88);
  chain.txs.set(sig, {
    blockTime: 1789400000,
    transaction: { message: {
      accountKeys: [{ pubkey: me }],
      instructions: [{ parsed: { type: 'burn', info: { account: 'acctA', amount: '12' } } },
        { parsed: { type: 'closeAccount', info: { account: 'acctA' } } }, { parsed: { type: 'closeAccount', info: { account: 'acctB' } } }]
    } },
    meta: { err: null, fee: 5000, preBalances: [1e9], postBalances: [1e9], preTokenBalances: [], postTokenBalances: [] }
  });
  const first = await call(env, 'POST', '/api/cleanup/award', { token, body: { signature: sig } });
  eq('a burn and a spare close are paid', first.body.awarded, BURN_POINTS + CLOSE_POINTS);
  const again = await call(env, 'POST', '/api/cleanup/award', { token, body: { signature: sig } });
  eq('sending the same one again is not an error', again.status, 200);
  eq('and pays nothing the second time', again.body.awarded + ' already=' + again.body.already, '0 already=true');

  // Two tabs at once: both get past the "already paid?" check, and the second
  // insert used to hit the primary key and hand that person a 500 — which is
  // what production logged.
  const env2 = freshEnv();
  const two = me;                       // the same wallet that signed that cleanup
  const token2 = signIn(env2, two);
  const door = env2.DB.pauseBefore(/^INSERT INTO swap_awards/);
  const a = call(env2, 'POST', '/api/cleanup/award', { token: token2, body: { signature: sig } });
  await door.reached;
  const b = await call(env2, 'POST', '/api/cleanup/award', { token: token2, body: { signature: sig } });
  door.release();
  const aDone = await a;
  const paid = [aDone.body.awarded, b.body.awarded].sort();
  eq('both get a plain answer, not an error', aDone.status + '/' + b.status, '200/200');
  eq('exactly one of them is paid', paid.join(','), [0, BURN_POINTS + CLOSE_POINTS].join(','));
  eq('so the points are only credited once',
    env2._db.prepare("SELECT COALESCE(SUM(points), 0) AS n FROM events WHERE wallet = ? AND type = 'cleanup'").get(two).n,
    BURN_POINTS + CLOSE_POINTS);
  eq('and nothing is logged as a failure', env2._db.prepare('SELECT COUNT(*) AS n FROM error_log').get().n, 0);
}

section('cleanup scan after closing accounts');
{
  // Closing accounts, then re-scanning, used to show the closed accounts again:
  // the scan was cached for 60 seconds and read the finalized chain state.
  const owner = wallet(7);
  let empties = 5;
  const commitments = [];
  chain.rpc.getTokenAccountsByOwner = ([who, filter, opts]) => {
    commitments.push(opts && opts.commitment);
    if (filter.programId === TOKEN22) return { value: [] };
    return { value: Array.from({ length: empties }, (_, i) => ({
      pubkey: 'empty' + i,
      account: { lamports: 2039280, data: { parsed: { info: { mint: USDC, owner, state: 'initialized', tokenAmount: { amount: '0', decimals: 6, uiAmount: 0 } } } } }
    })) };
  };
  chain.rpc.getAssetBatch = () => [];
  const env = freshEnv();
  // the scan also shows a SOL price, cached for five minutes; start with one cached
  env._db.prepare("INSERT OR REPLACE INTO kv_cache (k, n, ts) VALUES ('solusd', 1500000, ?)").run(Date.now());
  const scan = (fresh) => call(env, 'GET', '/api/cleanup/scan?wallet=' + owner + (fresh ? '&fresh=1' : ''));
  const emptyCount = (r) => (r.body.accounts || []).filter((a) => a.empty).length;

  eq('a first scan finds the 5 empty accounts', emptyCount(await scan()), 5);
  empties = 0; // the person closes them
  eq('an ordinary re-scan within a minute is the cached one', emptyCount(await scan()), 5);
  eq('the re-scan the page makes after closing asks for fresh numbers, and gets 0', emptyCount(await scan(true)), 0);
  ok('and every token-account read uses confirmed, not finalized, state',
    commitments.length > 0 && commitments.every((c) => c === 'confirmed'), JSON.stringify(commitments));
}

// ═════════════════════════════════════════════════════════════════════════════

// ═════════════════════════════════════════════════════════════════════════════

section('a liquidity position is never offered for burning');
// These three sections stub chain heavily. What they set is put back
// afterwards, so a later section still sees the harness it was written
// against rather than this one's leftovers.
const chainWas = { accounts: chain.rpc.getTokenAccountsByOwner, assets: chain.rpc.getAssetBatch, jup: chain.jup };
{
  // The dangerous case this feature always had. A position on Orca, Raydium or
  // Meteora is held as an NFT - one unit, no decimals, no price anywhere - so
  // it has exactly the shape of a spam airdrop. Burning it destroys the
  // position and everything deposited in it, and there is no way back.
  const owner = wallet(11);
  const held = [
    ['pos_orca', 'MintOrca1111111111111111111111111111111111', 'Orca Whirlpool Position', 'OWP'],
    ['pos_ray', 'MintRay11111111111111111111111111111111111', 'Raydium Concentrated Liquidity', 'RCL'],
    ['pos_met', 'MintMet11111111111111111111111111111111111', 'Meteora Position', null],
    ['rcpt_kam', 'MintKam11111111111111111111111111111111111', 'Kamino Vault Receipt', null],
    ['junk', 'MintJunk1111111111111111111111111111111111', 'FREE AIRDROP CLAIM NOW', 'SCAM']
  ];
  chain.rpc.getTokenAccountsByOwner = ([who, filter]) => {
    if (filter.programId === TOKEN22) return { value: [] };
    return { value: held.map(([pubkey, mint]) => ({
      pubkey,
      account: { lamports: 2039280, data: { parsed: { info: { mint, owner: who, state: 'initialized', tokenAmount: { amount: '1', decimals: 0, uiAmount: 1 } } } } }
    })) };
  };
  chain.rpc.getAssetBatch = () => held.map(([, mint, name, symbol]) => ({
    id: mint, content: { metadata: { name, symbol } }
  }));
  const env = freshEnv();
  env._db.prepare("INSERT OR REPLACE INTO kv_cache (k, n, ts) VALUES ('solusd', 1500000, ?)").run(Date.now());
  // Priced, so nothing here is held back for the separate reason of a failed
  // lookup: this section is only about what the thing is.
  chain.jup = async () => Object.fromEntries(held.map(([, mint]) => [mint, { usdPrice: 0 }]));

  const r = await call(env, 'GET', '/api/cleanup/scan?wallet=' + owner);
  const by = Object.fromEntries((r.body.accounts || []).map((a) => [a.account, a]));

  eq('an Orca position is kept', by.pos_orca.keep, true);
  eq('a Raydium position is kept', by.pos_ray.keep, true);
  eq('a Meteora position is kept', by.pos_met.keep, true);
  eq('a vault receipt is kept', by.rcpt_kam.keep, true);
  ok('and each one says why, in words somebody can act on',
    /close or withdraw it where you opened it/i.test(by.pos_orca.keepWhy || ''), by.pos_orca.keepWhy);

  // The feature still has to do its job.
  eq('an actual spam airdrop is still burnable', by.junk.keep, false);
  eq('and carries no warning it does not need', by.junk.keepWhy, null);
}

section('an empty account is closable whatever it once held');
{
  // Closing an empty account destroys nothing, so the position check must not
  // leave somebody unable to reclaim the rent from a position they have
  // already closed properly.
  const owner = wallet(12);
  chain.rpc.getTokenAccountsByOwner = ([who, filter]) => {
    if (filter.programId === TOKEN22) return { value: [] };
    return { value: [{
      pubkey: 'spent_pos',
      account: { lamports: 2039280, data: { parsed: { info: { mint: 'MintOrca1111111111111111111111111111111111', owner: who, state: 'initialized', tokenAmount: { amount: '0', decimals: 0, uiAmount: 0 } } } } }
    }] };
  };
  chain.rpc.getAssetBatch = () => [{ id: 'MintOrca1111111111111111111111111111111111', content: { metadata: { name: 'Orca Whirlpool Position', symbol: 'OWP' } } }];
  const env = freshEnv();
  env._db.prepare("INSERT OR REPLACE INTO kv_cache (k, n, ts) VALUES ('solusd', 1500000, ?)").run(Date.now());

  const r = await call(env, 'GET', '/api/cleanup/scan?wallet=' + owner);
  const a = (r.body.accounts || [])[0];
  eq('the emptied position account is not held back', a.keep, false);
  eq('its rent counts towards what can be reclaimed', r.body.emptyRentLamports, 2039280);
}

section('a price lookup that failed is not a price of zero');
{
  // Before this, every mint past the fiftieth went unpriced, and a lookup that
  // failed outright looked the same as a token with no market. Both read on
  // the page as a dash, which reads as "worthless".
  const owner = wallet(13);
  const many = Array.from({ length: 120 }, (_, i) => 'Mint' + String(i).padStart(40, '0'));
  chain.rpc.getTokenAccountsByOwner = ([who, filter]) => {
    if (filter.programId === TOKEN22) return { value: [] };
    return { value: many.map((mint, i) => ({
      pubkey: 'acct' + i,
      account: { lamports: 2039280, data: { parsed: { info: { mint, owner: who, state: 'initialized', tokenAmount: { amount: '1000000', decimals: 6, uiAmount: 1 } } } } }
    })) };
  };
  chain.rpc.getAssetBatch = () => [];
  const env = freshEnv();
  env._db.prepare("INSERT OR REPLACE INTO kv_cache (k, n, ts) VALUES ('solusd', 1500000, ?)").run(Date.now());

  const pages = [];
  chain.jup = async (u) => {
    const ids = (u.searchParams.get('ids') || '').split(',').filter(Boolean);
    pages.push(ids.length);
    return Object.fromEntries(ids.map((m) => [m, { usdPrice: 2 }]));
  };
  const r = await call(env, 'GET', '/api/cleanup/scan?wallet=' + owner);
  ok('every mint is priced, not just the first fifty',
    (r.body.accounts || []).every((a) => a.priced), (r.body.accounts || []).filter((a) => !a.priced).length + ' unpriced');
  ok('asked for in pages of fifty', pages.length === 3 && pages[0] === 50, JSON.stringify(pages));
  eq('and the page is told the prices are good', r.body.pricesOk, true);

  // Now the lookup falls over.
  chain.jup = async () => new Response('nope', { status: 500 });
  const r2 = await call(env, 'GET', '/api/cleanup/scan?wallet=' + owner + '&fresh=1');
  eq('a failed lookup is reported as such, not as no value', r2.body.pricesOk, false);
  ok('and nothing claims a price it does not have',
    (r2.body.accounts || []).every((a) => a.priced === false && a.usd === null), 'a price was invented');
}

chain.rpc.getTokenAccountsByOwner = chainWas.accounts;
chain.rpc.getAssetBatch = chainWas.assets;
chain.jup = chainWas.jup;
if (!chainWas.accounts) delete chain.rpc.getTokenAccountsByOwner;
if (!chainWas.assets) delete chain.rpc.getAssetBatch;

// ═════════════════════════════════════════════════════════════════════════════

section('the cleanup fee belongs to whoever\'s storefront reclaimed it');
{
  // One build serves every creator. A creator helping their own audience
  // reclaim rent earns that fee; the main site earns it on the main site; and
  // a site that is not live charges nothing rather than quietly paying us.
  chain.rpc.getTokenAccountsByOwner = ([who, filter]) => {
    if (filter.programId === TOKEN22) return { value: [] };
    return { value: [{
      pubkey: 'empty0',
      account: { lamports: 2039280, data: { parsed: { info: { mint: USDC, owner: who, state: 'initialized', tokenAmount: { amount: '0', decimals: 6, uiAmount: 0 } } } } }
    }] };
  };
  chain.rpc.getAssetBatch = () => [];
  const env = freshEnv();
  env._db.prepare("INSERT OR REPLACE INTO kv_cache (k, n, ts) VALUES ('solusd', 1500000, ?)").run(Date.now());
  const theirs = wallet(64);
  const makeSite = (slug, w, status) => env._db.prepare(
    'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, ' +
    'usdc_pct, token_pct, platform_pct, status, created_at) ' +
    "VALUES (?, ?, ?, '[]', '[]', ?, 99, 0, 1, ?, ?)"
  ).run(slug, w, slug, 'inv-' + slug, status, Date.now());
  makeSite('nova', theirs, 'live');
  makeSite('draft', wallet(65), 'pending');

  const at = (site, w) => call(env, 'GET', '/api/cleanup/scan?fresh=1&wallet=' + w + (site ? '&site=' + site : ''));
  const main = await at(null, wallet(60));
  const nova = await at('nova', wallet(61));
  const draft = await at('draft', wallet(62));

  eq('on the main site the fee goes to the main treasury', main.body.treasury, TREASURY);
  eq("on a creator's storefront it goes to the creator", nova.body.treasury, theirs);
  eq('a storefront that is not live charges nothing at all', draft.body.treasury, null);
  eq('and the rate is the same wherever it is reclaimed', nova.body.feePct, main.body.feePct);

  // The body carries a payout address, so one cache entry must never be shared
  // between sites: the wallet alone as a key would hand nova's visitor the
  // main treasury, or worse, hand the main site nova's.
  const again = await call(env, 'GET', '/api/cleanup/scan?wallet=' + wallet(63));
  const sameWalletElsewhere = await call(env, 'GET', '/api/cleanup/scan?wallet=' + wallet(63) + '&site=nova');
  eq('the same wallet on the main site keeps the main treasury', again.body.treasury, TREASURY);
  eq('and on the storefront still gets the creator, not a cached stranger',
    sameWalletElsewhere.body.treasury, theirs);
}

// ═════════════════════════════════════════════════════════════════════════════

section('ranking the tokens worth a fee account');
{
  const env = freshEnv();
  // Three Jupiter lists, deliberately disagreeing: the busiest token is small,
  // the biggest barely trades, and one appears on two lists.
  const tok = (id, symbol, vol, mcap, liq, holders, organic) => ({
    id, symbol, name: symbol, decimals: 6, isVerified: true,
    tokenProgram: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
    stats24h: { buyVolume: vol / 2, sellVolume: vol / 2 },
    mcap, liquidity: liq, holderCount: holders, organicScore: organic
  });
  const busy = tok(wallet(70), 'BUSY', 9e6, 1e6, 5e4, 100, 10);
  const big = tok(wallet(71), 'BIG', 1e4, 9e9, 2e6, 90000, 60);
  const deep = tok(wallet(72), 'DEEP', 5e6, 5e6, 8e6, 500, 40);
  const real = tok(wallet(73), 'REAL', 2e6, 3e6, 1e6, 4000, 99);
  const restoreJup = chain.jup;
  chain.jup = (u) => {
    if (u.pathname.includes('toptraded')) return new Response(JSON.stringify([busy, deep]));
    if (u.pathname.includes('toptrending')) return new Response(JSON.stringify([big, busy]));
    if (u.pathname.includes('toporganicscore')) return new Response(JSON.stringify([real]));
    return new Response('[]', { status: 404 });
  };

  const top = async (rank) => (await call(env, 'GET', '/api/swap/top' + (rank ? '?rank=' + rank : ''))).body;

  const byVolume = await top();
  eq('by default the busiest comes first', byVolume.tokens[0].symbol, 'BUSY');
  eq('and the default is named', byVolume.rank, 'volume');
  ok('the rankings on offer are published', byVolume.ranks.some((r) => r.id === 'mcap'), JSON.stringify(byVolume.ranks));

  eq('by market cap, the biggest comes first', (await top('mcap')).tokens[0].symbol, 'BIG');
  eq('by liquidity, the deepest', (await top('liquidity')).tokens[0].symbol, 'DEEP');
  eq('by organic score, the realest', (await top('organic')).tokens[0].symbol, 'REAL');
  eq('by holders, the widest held', (await top('holders')).tokens[0].symbol, 'BIG');
  eq('a ranking nobody offers falls back to volume', (await top('nonsense')).rank, 'volume');

  // The pool is the three lists merged: ranking by market cap must reach a
  // token that never appears on the busiest list at all.
  const pool = (await top('mcap')).tokens;
  eq('every list feeds the pool, once each', pool.length, 4);
  eq('a token on two lists is not counted twice',
    pool.filter((t) => t.symbol === 'BUSY').length, 1);
  ok('and every metric travels with it',
    pool.every((t) => t.mcap !== undefined && t.liquidity !== undefined && t.organicScore !== undefined));
  chain.jup = restoreJup;   // later sections want the ordinary stand-in back
}

section('which tokens are worth a fee account');
{
  const env = freshEnv();
  const DAY = 86400000;
  const now = Date.now();
  const put = (sig, a, b, ts) => env._db.prepare(
    'INSERT INTO swaps (signature, wallet, in_mint, in_symbol, in_amount, out_mint, out_symbol, out_amount, usd, ts) ' +
    'VALUES (?, ?, ?, ?, 1, ?, ?, 1, 100, ?)'
  ).run(sig, wallet(60), a[0], a[1], b[0], b[1], ts);

  put('t1', [SOL, 'SOL'], [BONK, 'BONK'], now - DAY);
  put('t2', [BONK, 'BONK'], [WIF, 'WIF'], now - 2 * DAY);
  put('t3', [USDC, 'USDC'], [BONK, 'BONK'], now - 3 * DAY);
  put('t4', [WIF, 'WIF'], [USDC, 'USDC'], now - 200 * DAY);   // older than the window

  const body = (await call(env, 'GET', '/api/swap/traded')).body;
  const bonk = body.tokens.find((t) => t.mint === BONK);
  eq('a mint traded on both sides is counted each time', bonk.swaps, 3);
  eq('the busiest comes first', body.tokens[0].mint, BONK);
  eq('and carries its symbol', bonk.symbol, 'BONK');
  eq('a swap older than the window is left out', (body.tokens.find((t) => t.mint === WIF) || {}).swaps, 1);
  ok('what the site turns over is not published', body.tokens.every((t) => t.usd === undefined));
}

section('the soulbound collectible');
{
  const COLLECTION = 'CoLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL1';
  const env = freshEnv({ COLLECTIBLE_COLLECTION: COLLECTION });
  const owner = wallet(120), ranger = wallet(121), nobody = wallet(122);
  const asset = wallet(123);

  // The chain: one collectible, owned by `owner`, in our collection.
  const assets = {};
  assets[asset] = { id: asset, ownership: { owner: owner }, grouping: [{ group_key: 'collection', group_value: COLLECTION }] };
  chain.rpc.getAsset = (params) => assets[params.id] || null;
  chain.rpc.searchAssets = (params) => {
    const all = Object.values(assets).filter((a) =>
      (a.grouping[0] || {}).group_value === (params.grouping || [])[1]);
    const mine = params.ownerAddress ? all.filter((a) => a.ownership.owner === params.ownerAddress) : all;
    return { items: params.page > 1 ? [] : mine, total: mine.length };
  };

  const state = async (who) => (await call(env, 'GET', '/api/collectible' + (who ? '?wallet=' + who : ''))).body;

  eq('the card knows how many exist', (await state()).minted, 1);
  eq('and what it costs', (await state()).priceSol, 0.1);

  // The page draws a progress bar from these two numbers, so the ceiling has to
  // be the real one. The candy machine was created from collectible/config.json
  // and stops selling at its itemsAvailable whatever the worker claims — read
  // it from that file rather than repeating the number here.
  const mintConfig = JSON.parse(
    await readFile(new URL('../../collectible/config.json', import.meta.url), 'utf8'));
  eq('and the ceiling is the one the candy machine was built with',
    (await state()).cap, mintConfig.itemsAvailable);
  eq('a mint that is not configured still knows the ceiling',
    (await call(freshEnv({ COLLECTIBLE_COLLECTION: '' }), 'GET', '/api/collectible')).body.cap,
    mintConfig.itemsAvailable);
  eq('a holder is recognised', (await state(owner)).holder, true);
  eq('someone without one is not', (await state(nobody)).holder, false);

  // ── the perks ──
  env._db.prepare('INSERT INTO holder_positions (wallet, count, first_seen, updated_at) VALUES (?, 1, 1, 1)').run(ranger);
  const quoteAs = async (who) =>
    (await call(env, 'GET', `/api/swap/quote?in=${SOL}&out=${BONK}&amount=1000000&slippage=50&wallet=` + who)).body;

  // The collectible carries no fee perk any more — only Moon Rangers get one,
  // so there is one thing to explain rather than two to rank against each other.
  eq('a collectible holder pays the standard 0.2%', (await quoteAs(owner)).feeBps, 20);
  eq('which tier it is', (await quoteAs(owner)).tier, 'collectible');
  eq('nobody pays the full 0.2%', (await quoteAs(nobody)).feeBps, 20);

  // Someone holding both must never be charged the worse of the two rates.
  assets[wallet(124)] = { id: wallet(124), ownership: { owner: ranger }, grouping: [{ group_key: 'collection', group_value: COLLECTION }] };
  eq('a Ranger who also mints one keeps the Ranger rate', (await quoteAs(ranger)).feeBps, 10);
  eq('and is called a Ranger, not a collectible holder', (await quoteAs(ranger)).tier, 'ranger');

  // ── claiming the points ──
  const claim = (body) => call(env, 'POST', '/api/collectible/claim', { body: body });
  const good = { wallet: owner, asset: asset, signature: 'C'.repeat(88) };

  // The perk checks above already found this collectible on chain and cached
  // it. Being known as a holder must not cost the person their points.
  const first = await claim(good);
  eq('minting pays 250 Fox Points, even after a perk check found it first', first.body.points, 250);
  const again = await claim(good);
  eq('claiming twice pays nothing more', again.body.points + ' ' + again.body.already, '0 true');

  const stolen = await claim({ wallet: nobody, asset: asset, signature: 'D'.repeat(88) });
  eq("another wallet cannot claim someone else's collectible", stolen.status, 403);

  // Passed on to another wallet after it was claimed: the asset is unique, and
  // that used to surface as a 500 (I5).
  const was = assets[asset].ownership.owner;
  assets[asset].ownership.owner = nobody;
  const passedOn = await claim({ wallet: nobody, asset: asset, signature: 'H'.repeat(88) });
  eq('a collectible claimed once and passed on is a plain 409, not a 500', passedOn.status, 409);
  eq('and pays nothing', (env._db.prepare('SELECT COUNT(*) AS n FROM collectibles WHERE wallet = ?').get(nobody)).n, 0);
  assets[asset].ownership.owner = was;

  assets[wallet(125)] = { id: wallet(125), ownership: { owner: nobody }, grouping: [{ group_key: 'collection', group_value: wallet(126) }] };
  const imposter = await claim({ wallet: nobody, asset: wallet(125), signature: 'E'.repeat(88) });
  eq('an NFT from some other collection earns nothing', imposter.status, 400);

  const invented = await claim({ wallet: nobody, asset: wallet(127), signature: 'F'.repeat(88) });
  eq('a made-up asset earns nothing', invented.status, 404);

  // ── what the discount was worth, at either rate ──
  const me = wallet(128);
  swapTx('G'.repeat(87) + '1', me, { spend: { mint: BONK, amount: 7_500_000 }, get: { mint: WIF, amount: 74.85 }, solFee: 1_500_000 });
  const rec = (await call(env, 'POST', '/api/swap/record', { body: { signature: 'G'.repeat(87) + '1' } })).body.swap || {};
  // Nothing about a perk may cost credits without a ceiling: a proxy pool
  // asking about thousands of fresh wallets would otherwise drain the same
  // Helius budget the Ranger grid and holder analytics depend on.
  const drained = freshEnv({ COLLECTIBLE_COLLECTION: COLLECTION });
  drained._db.prepare(
    "INSERT INTO rate_limits (k, n, expires) VALUES (?, 99999, ?)"
  ).run('collectiblebudget:all:' + Math.floor(Date.now() / 3600000), Date.now() + 3600000);
  // The minted count is cached for everyone and is not the thing under test;
  // warm it so the only call this route could make is the holder lookup.
  drained._db.prepare("INSERT INTO kv_cache (k, n, ts) VALUES ('collectible:minted', 5, ?)").run(Date.now());
  const before = chain.rpcCalls.length;
  eq('with the hourly budget spent, nobody is quoted a discount',
    (await call(drained, 'GET', '/api/collectible?wallet=' + wallet(129))).body.holder, false);
  eq('and no lookup was made', chain.rpcCalls.length, before);

  eq('a collectible fee reads back as 15 bps', rec.fee_bps, 15);
  // 15 bps paid where 20 would have been: the saving is a third of the fee,
  // not the whole of it as it is for a Ranger.
  eq('and saved a third of it: $0.075', rec.saved_usd, 0.075);
}

// An unconfigured collection must not hand out perks or pretend to be open.
section('before the collectible opens');
{
  const env = freshEnv();
  const body = (await call(env, 'GET', '/api/collectible?wallet=' + wallet(130))).body;
  eq('the card says it is not open', body.open + ' ' + body.minted, 'false 0');
  eq('nobody counts as a holder', body.holder, false);
  eq('and claiming is refused', (await call(env, 'POST', '/api/collectible/claim',
    { body: { wallet: wallet(130), asset: wallet(131), signature: 'H'.repeat(88) } })).status, 503);
}

// ═════════════════════════════════════════════════════════════════════════════
// The swap API for bots: route options, the rent flag, and error codes.

section('route options pass through to Jupiter, and only when asked');
{
  const env = freshEnv();
  const base = `/api/swap/quote?in=${SOL}&out=${BONK}&amount=1000000&slippage=50`;
  const lastQuote = () => new URL(chain.jupCalls.filter((c) => c.url.includes('/swap/v1/quote')).pop().url).searchParams;

  const plain = await call(env, 'GET', base);
  eq('a quote with no options still works', plain.status, 200);
  const sentPlain = lastQuote();
  ok('and sends none of them, so the page asks Jupiter exactly what it did before',
    !sentPlain.has('onlyDirectRoutes') && !sentPlain.has('restrictIntermediateTokens') && !sentPlain.has('maxAccounts'),
    sentPlain.toString());
  eq('the page sees the same parameters it always sent', [...sentPlain.keys()].sort().join(','),
    'amount,inputMint,outputMint,platformFeeBps,slippageBps'.split(',').filter((k) => sentPlain.has(k)).sort().join(','));
  eq('and no options are reported as applied', JSON.stringify(plain.body.routeOptions), '{}');

  const all = await call(env, 'GET', base + '&onlyDirectRoutes=true&restrictIntermediateTokens=false&maxAccounts=40');
  eq('a quote with every option works', all.status, 200);
  const sentAll = lastQuote();
  eq('onlyDirectRoutes goes through', sentAll.get('onlyDirectRoutes'), 'true');
  eq('restrictIntermediateTokens goes through', sentAll.get('restrictIntermediateTokens'), 'false');
  eq('maxAccounts goes through', sentAll.get('maxAccounts'), '40');
  eq('and the answer says which were applied', JSON.stringify(all.body.routeOptions),
    '{"onlyDirectRoutes":true,"restrictIntermediateTokens":false,"maxAccounts":40}');

  const digits = await call(env, 'GET', base + '&onlyDirectRoutes=1&restrictIntermediateTokens=0');
  eq('1 and 0 are read as true and false', JSON.stringify(digits.body.routeOptions),
    '{"onlyDirectRoutes":true,"restrictIntermediateTokens":false}');
  eq('the edges of maxAccounts are allowed: 16', (await call(env, 'GET', base + '&maxAccounts=16')).status, 200);
  eq('and 64', (await call(env, 'GET', base + '&maxAccounts=64')).status, 200);

  const before = chain.jupCalls.length;
  for (const [q, why] of [
    ['onlyDirectRoutes=yes', 'a word that is not true or false'],
    ['onlyDirectRoutes=', 'an empty value'],
    ['restrictIntermediateTokens=TRUE', 'shouting'],
    ['maxAccounts=abc', 'a maxAccounts that is not a number'],
    ['maxAccounts=15', 'a maxAccounts below 16'],
    ['maxAccounts=65', 'a maxAccounts above 64'],
    ['maxAccounts=40.5', 'a fractional maxAccounts'],
    ['maxAccounts=-20', 'a negative maxAccounts'],
    ['maxAccounts=', 'an empty maxAccounts']
  ]) {
    const r = await call(env, 'GET', base + '&' + q);
    eq('refused: ' + why, r.status + ' ' + r.body.code, '400 BAD_OPTION');
    ok('  and says which option', /onlyDirectRoutes|restrictIntermediateTokens|maxAccounts/.test(r.body.error || ''), r.body.error);
  }
  eq('no refused option reached Jupiter', chain.jupCalls.length, before);

  // They are quote options: the route is fixed in the quote by the time it is
  // built, so the build call to Jupiter is unchanged.
  const sent = await build(env, all.body.quote);
  ok('building from such a quote sends Jupiter the same fields as always',
    !('onlyDirectRoutes' in sent) && !('maxAccounts' in sent) && !('restrictIntermediateTokens' in sent),
    JSON.stringify(Object.keys(sent)));
  eq('and the route Jupiter chose travels inside the quote', sent.quoteResponse.outputMint, BONK);
}

section('the rent a swap costs when the wallet has never held the token');
{
  // Checked against @solana/spl-token's getAssociatedTokenAddressSync.
  const OWNER = '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM';
  const BONK_ATA = '5hpfC9VBxVcoW9opCnM2PqR6YWRLBzrBpabJTZnwwNiw';
  const PYUSD_ATA_2022 = '897krAvWH3RbymaCYE3o9emopUwocieHuKTUk9nySpq6';
  const WIF_ATA = '7XX64f8UKE1nxNCSwncCUj3c2FJYdXHmDV5xd5DRdFky';
  const asked = [];
  const owned = new Set();
  const programs = { [PYUSD]: TOKEN22 };
  const realRpc = chain.rpc.getMultipleAccounts;
  chain.rpc.getMultipleAccounts = ([addrs, opts]) => {
    asked.push({ addrs, opts });
    return { value: addrs.map((a, i) => i === 0
      ? (programs[a] === null ? null : { owner: programs[a] || TOKEN, lamports: 1461600 })
      : owned.has(a) ? { owner: programs[addrs[0]] || TOKEN, lamports: 2039280 } : null) };
  };
  const q = (out, who, env) => call(env, 'GET', `/api/swap/quote?in=${USDC}&out=${out}&amount=1000000&slippage=50` + (who ? '&wallet=' + who : ''));

  {
    const env = freshEnv();
    const r = await q(BONK, null, env);
    eq('with no wallet, the quote is still a quote', r.status, 200);
    eq('and the rent is marked unchecked', r.body.rent.checked, false);
    eq('needsNewTokenAccount is unknown, not false', r.body.rent.needsNewTokenAccount, null);
    eq('and nothing was looked up', asked.length, 0);
  }
  {
    const env = freshEnv();
    const r = await q(BONK, OWNER, env);
    eq('a wallet that has never held the token needs a new account', r.body.rent.needsNewTokenAccount, true);
    eq('one of them', r.body.rent.newTokenAccounts, 1);
    eq('at the classic token account rent', r.body.rent.rentLamports, 2039280);
    eq('which is about 0.00204 SOL', r.body.rent.rentSol, 0.00203928);
    eq('at the right address', r.body.rent.account, BONK_ATA);
    eq('under the classic token program', r.body.rent.tokenProgram, TOKEN);
    eq('in one lookup', asked.length, 1);
    eq('of the mint and both possible accounts', asked[0].addrs.length, 3);
    eq('asking for no account data at all', JSON.stringify(asked[0].opts.dataSlice), '{"offset":0,"length":0}');
    eq('the fee and the quote are untouched by it', r.body.feeBps + ' ' + !!r.body.quote, '20 true');

    const again = await q(BONK, OWNER, env);
    eq('quoting the same token again is answered from the cache', asked.length, 1);
    eq('with the same answer', again.body.rent.needsNewTokenAccount, true);

    const built = await call(env, 'POST', '/api/swap/build', { body: { quote: again.body.quote, user: OWNER } });
    eq('the build carries the same rent answer', built.body.rent && built.body.rent.rentLamports, 2039280);
    eq('without another lookup', asked.length, 1);
  }
  {
    const env = freshEnv();
    owned.add(WIF_ATA);
    const r = await q(WIF, OWNER, env);
    eq('a wallet that already holds the token needs no new account', r.body.rent.needsNewTokenAccount, false);
    eq('so none are created', r.body.rent.newTokenAccounts, 0);
    eq('and costs no rent', r.body.rent.rentLamports, 0);
    eq('and it was checked', r.body.rent.checked, true);
  }
  {
    const env = freshEnv();
    const r = await q(PYUSD, OWNER, env);
    eq('a Token-2022 token is found under its own program', r.body.rent.tokenProgram, TOKEN22);
    eq('at its own address', r.body.rent.account, PYUSD_ATA_2022);
    eq('at the larger Token-2022 rent', r.body.rent.rentLamports, 2074080);
    ok('and says extensions can cost more', /extension/.test(r.body.rent.note || ''), r.body.rent.note);
  }
  {
    const env = freshEnv();
    const n = asked.length;
    const r = await call(env, 'GET', `/api/swap/quote?in=${USDC}&out=${SOL}&amount=1000000&slippage=50&wallet=${OWNER}`);
    eq('receiving SOL needs no new account', r.body.rent.needsNewTokenAccount, false);
    eq('costs no rent', r.body.rent.rentLamports, 0);
    eq('and needs no lookup', asked.length, n);
  }
  {
    const env = freshEnv();
    programs[HYPE] = null;   // the chain has no such mint
    const r = await q(HYPE, OWNER, env);
    eq('a mint the chain does not know leaves the rent unchecked', r.body.rent.checked, false);
    eq('and the quote still answers', r.status, 200);
    delete programs[HYPE];
  }
  {
    const env = freshEnv();
    chain.rpc.getMultipleAccounts = () => { throw new Error('node down'); };
    const r = await q(BONK, OWNER, env);
    eq('when the lookup fails, the quote does not', r.status, 200);
    eq('the rent is unchecked', r.body.rent.checked, false);
    eq('and nothing claims it is free', r.body.rent.rentLamports, null);
  }
  {
    const env = freshEnv({ HELIUS_API_KEY: undefined });
    const r = await q(BONK, OWNER, env);
    eq('with no RPC configured, the quote still answers', r.status, 200);
    eq('and the rent is unchecked', r.body.rent.checked, false);
  }
  {
    const env = freshEnv();
    const r = await q(BONK, 'not-a-wallet', env);
    eq('a malformed wallet on a quote is not an error, as before', r.status, 200);
    eq('it just leaves the rent unchecked', r.body.rent.checked, false);
  }
  chain.rpc.getMultipleAccounts = realRpc;
}

section('every swap error carries a stable code beside the sentence');
{
  const env = freshEnv();
  const Q = (qs) => call(env, 'GET', '/api/swap/quote?' + qs);
  const r1 = await Q(`in=nope&out=${BONK}&amount=1`);
  eq('a bad mint', r1.status + ' ' + r1.body.code + ' ' + r1.body.error, '400 BAD_MINT pick two tokens');
  const r2 = await Q(`in=${BONK}&out=${BONK}&amount=1`);
  eq('the same token twice', r2.status + ' ' + r2.body.code + ' ' + r2.body.error, '400 SAME_MINT those are the same token');
  for (const a of ['', '0', '-5', '1.5', 'abc']) {
    const r = await Q(`in=${SOL}&out=${BONK}&amount=${a}`);
    eq('a bad amount: ' + JSON.stringify(a), r.status + ' ' + r.body.code + ' ' + r.body.error, '400 BAD_AMOUNT enter an amount');
  }

  const realJup = chain.jup;
  const answer = (status, body) => (u, init) => u.pathname === '/swap/v1/quote'
    ? new Response(JSON.stringify(body), { status }) : realJup(u, init);
  const ok200 = `in=${SOL}&out=${BONK}&amount=1000000&slippage=50`;

  chain.jup = answer(429, { code: 429 });
  const busy = await Q(ok200);
  eq('Jupiter throttling us', busy.status + ' ' + busy.body.code, '429 UPSTREAM_BUSY');
  eq('  keeps its sentence and retry flag', busy.body.error + ' ' + busy.body.retry, 'too many quotes at once — trying again in a moment true');
  chain.jup = answer(400, { error: 'Could not find any route' });
  const none = await Q(ok200);
  eq('Jupiter finding no route', none.status + ' ' + none.body.code, '502 NO_ROUTE');
  eq('  keeps its sentence and retry flag', none.body.error + ' ' + none.body.retry, 'no route for that pair right now false');
  chain.jup = answer(500, { error: 'boom' });
  const down = await Q(ok200);
  eq('Jupiter itself failing', down.status + ' ' + down.body.code, '502 UPSTREAM_ERROR');
  eq('  says the same thing to the page as before', down.body.error, 'no route for that pair right now');
  chain.jup = answer(200, { error: 'No routes found' });
  const inBody = await Q(ok200);
  eq('a quote whose body is an error', inBody.status + ' ' + inBody.body.code + ' ' + inBody.body.error, '400 NO_ROUTE No routes found');
  chain.jup = realJup;

  // build
  const B = (body) => call(env, 'POST', '/api/swap/build', { body });
  const good = (await call(env, 'GET', `/api/swap/quote?in=${USDC}&out=${SOL}&amount=1000000&slippage=50`)).body.quote;
  const b1 = await B({ user: wallet(1) });
  eq('a build with no quote', b1.status + ' ' + b1.body.code + ' ' + b1.body.error, '400 BAD_QUOTE missing quote or wallet');
  const b2 = await B({ quote: good, user: 'nope' });
  eq('a build with a bad wallet', b2.status + ' ' + b2.body.code + ' ' + b2.body.error, '400 BAD_WALLET missing quote or wallet');
  const stale = Object.assign({}, good, { platformFee: { amount: '1', feeBps: 5 } });
  const b3 = await B({ quote: stale, user: wallet(1) });
  eq('a quote at the wrong fee', b3.status + ' ' + b3.body.code, '409 QUOTE_EXPIRED');
  eq('  still asks the page to requote', b3.body.requote, true);
  const answerSwap = (status, body) => (u, init) => u.pathname === '/swap/v1/swap'
    ? new Response(JSON.stringify(body), { status }) : realJup(u, init);
  chain.jup = answerSwap(429, {});
  const b4 = await B({ quote: good, user: wallet(1) });
  eq('Jupiter too busy to build', b4.status + ' ' + b4.body.code + ' ' + b4.body.retry, '429 UPSTREAM_BUSY true');
  chain.jup = answerSwap(400, { error: 'Invalid quote' });
  const b5 = await B({ quote: good, user: wallet(1) });
  eq('Jupiter refusing to build', b5.status + ' ' + b5.body.code + ' ' + b5.body.error, '502 UPSTREAM_ERROR Invalid quote');
  chain.jup = realJup;

  // pending, record, award
  const p1 = await call(env, 'POST', '/api/swap/pending', { body: { signature: 'short' } });
  eq('pending with a bad signature', p1.status + ' ' + p1.body.code + ' ' + p1.body.error, '400 BAD_SIGNATURE that is not a signature');
  const rec = (signature, e = env) => call(e, 'POST', '/api/swap/record', { body: { signature } });
  const r3 = await rec('0OIl');
  eq('record with a bad signature', r3.status + ' ' + r3.body.code + ' ' + r3.body.error, '400 BAD_SIGNATURE which swap?');
  const r4 = await rec('N'.repeat(88));
  eq('record of a swap not on chain yet', r4.status + ' ' + r4.body.code + ' ' + r4.body.error, '404 NOT_FOUND swap not found yet');
  const failed = swapTx('F'.repeat(88), wallet(40), { solSpent: 1, get: { mint: USDC, amount: 150 }, failed: true });
  const r5 = await rec(failed);
  eq('record of a failed swap', r5.status + ' ' + r5.body.code + ' ' + r5.body.error, '400 SWAP_FAILED that swap failed');
  const r6 = await rec('N'.repeat(88), freshEnv({ HELIUS_API_KEY: undefined }));
  eq('record with no RPC configured', r6.status + ' ' + r6.body.code, '503 UNAVAILABLE');

  const a0 = await call(env, 'POST', '/api/swap/award', { body: { signature: 'N'.repeat(88) } });
  eq('award without signing in', a0.status + ' ' + a0.body.code + ' ' + a0.body.error, '401 NOT_SIGNED_IN not signed in');
  const token = signIn(env, wallet(41));
  const award = (signature) => call(env, 'POST', '/api/swap/award', { token, body: { signature } });
  const a1 = await award('');
  eq('award with no signature', a1.status + ' ' + a1.body.code, '400 BAD_SIGNATURE');
  const a2 = await award('M'.repeat(88));
  eq('award of a swap not on chain yet keeps its 400, which the page retries on', a2.status + ' ' + a2.body.code + ' ' + a2.body.error,
    '400 NOT_FOUND swap not found yet');
  const theirs = swapTx('T'.repeat(88), wallet(42), { solSpent: 1, get: { mint: USDC, amount: 150 } });
  const a3 = await award(theirs);
  eq('award of someone else’s swap', a3.status + ' ' + a3.body.code, '400 WRONG_WALLET');

  // rate limits: the swap routes say so in a code, the rest of the site is unchanged
  let last;
  for (let i = 0; i < 21; i++) last = await call(env, 'POST', '/api/swap/pending', { ip: '10.9.9.9', body: { signature: 'short' } });
  eq('the 21st pending call in a minute is limited', last.status + ' ' + last.body.code, '429 RATE_LIMITED');
  eq('  with the same sentence as before', last.body.error, 'Slow down a moment and try again.');
  eq('  and the same Retry-After', last.headers.get('Retry-After'), '60');
  for (let i = 0; i < 11; i++) last = await call(env, 'POST', '/api/nonce', { ip: '10.9.9.8', body: { wallet: wallet(43) } });
  eq('a limited sign-in is still limited', last.status, 429);
  eq('  but carries no new field, outside the swap routes', last.body.code, undefined);
  const gate = await call(env, 'POST', '/api/flip', { body: {} });
  eq('and the session gate elsewhere is unchanged', gate.status + ' ' + gate.body.code, '401 undefined');
}

section('the SOL fee needs two price sources that agree (STRIDE E2/E3)');
{
  const { agreedSolPrice } = _internals;
  eq('three close answers: their mean', agreedSolPrice([150, 151, 149]), 150);
  eq('one wild answer is dropped', agreedSolPrice([150, 1.5, 150.6]), 150.3);
  eq('one source alone is not trusted', agreedSolPrice([150, null, null]), null);
  eq('two sources that disagree are not trusted', agreedSolPrice([150, 120, null]), null);
  eq('absurd values are ignored', agreedSolPrice([0, 1e9, NaN]), null);

  // Stand-in price feeds. Each test sets what the three sources answer.
  let feeds = {};
  const priceHost = (u) => ['api.coinbase.com', 'api.coingecko.com', 'api.kraken.com'].find((h) => u.startsWith('https://' + h + '/') && !u.includes('/onchain/'));
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const host = priceHost(String(url));
    if (!host) return realFetch(url, init);
    const v = feeds[host];
    if (v === undefined) return new Response('down', { status: 503 });
    const body = host === 'api.coinbase.com' ? { data: { amount: String(v) } }
      : host === 'api.kraken.com' ? { result: { SOLUSD: { c: [String(v)] } } }
      : { solana: { usd: v } };
    return new Response(JSON.stringify(body), { status: 200 });
  };
  const solFee = async (env) => {
    const { r } = await quote(env, BONK, WIF);
    const res = await call(env, 'POST', '/api/swap/build', { body: { quote: r.body.quote, user: wallet(1) } });
    return res.body.feeTransfer;
  };

  feeds = { 'api.coinbase.com': 150, 'api.kraken.com': 150 };
  eq('two agreeing sources: 0.002 SOL on a $150 swap', JSON.stringify(await solFee(blankEnv())), JSON.stringify({ to: TREASURY, lamports: 2000000 }));

  feeds = { 'api.coinbase.com': 1.5 };
  eq('one source saying $1.50 charges nothing, not 0.2 SOL', await solFee(blankEnv()), null);

  feeds = { 'api.coinbase.com': 1.5, 'api.kraken.com': 150, 'api.coingecko.com': 150.6 };
  eq('a lone bad source is outvoted', (await solFee(blankEnv())).lamports, Math.floor(150 * 20 / 10000 / 150.3 * 1e9));

  feeds = {};
  const stale = blankEnv();
  stale._db.prepare("INSERT OR REPLACE INTO kv_cache (k, n, ts) VALUES ('solusd', 1500000, ?)").run(Date.now() - 10 * 60000);
  eq('every source down: a 10-minute-old price still works', (await solFee(stale)).lamports, 2000000);
  const old = blankEnv();
  old._db.prepare("INSERT OR REPLACE INTO kv_cache (k, n, ts) VALUES ('solusd', 1500000, ?)").run(Date.now() - 60 * 60000);
  eq('every source down: an hour-old price charges nothing', await solFee(old), null);

  globalThis.fetch = realFetch;
}

section('a swap on a creator storefront pays them three quarters, in the same transaction');
{
  // Jupiter takes exactly one fee account per swap and it must be a token
  // account for one mint, so a cut taken there cannot be divided. On a
  // creator's storefront the fee skips Jupiter and is charged in SOL instead,
  // as two transfers appended to the swapper's own transaction.
  const env = blankEnv();
  env._db.prepare("INSERT OR REPLACE INTO kv_cache (k, n, ts) VALUES ('solusd', 1500000, ?)").run(Date.now());
  const theirs = wallet(91);
  const site = (slug, w, status) => env._db.prepare(
    'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, ' +
    'usdc_pct, token_pct, platform_pct, status, created_at) ' +
    "VALUES (?, ?, ?, '[]', '[]', ?, 99, 0, 1, ?, ?)"
  ).run(slug, w, slug, 'inv-' + slug, status, Date.now());
  site('nova', theirs, 'live');
  site('draft', wallet(92), 'pending');
  site('nowallet', TREASURY, 'live');

  const ask = (s) => call(env, 'GET', '/api/swap/quote?in=' + USDC + '&out=' + BONK +
    '&amount=1000000&slippage=50' + (s ? '&site=' + s : ''));
  const sentTo = () => {
    const u = chain.jupCalls.filter((c) => c.url.includes('/swap/v1/quote')).pop().url;
    return new URL(u).searchParams.get('platformFeeBps');
  };
  const made = async (q, s) => {
    const r = await call(env, 'POST', '/api/swap/build',
      { body: s ? { quote: q, user: wallet(1), site: s } : { quote: q, user: wallet(1) } });
    const sent = chain.jupCalls.filter((c) => c.url.includes('/swap/v1/swap')).pop().body;
    return { r, sent };
  };

  // ── solquicks.com itself is untouched ──
  const main = await ask(null);
  eq('on our own site Jupiter still takes the fee', sentTo(), '20');
  const mainBuilt = await made(main.body.quote, null);
  ok('and it goes to our own fee account', !!mainBuilt.sent.feeAccount, JSON.stringify(mainBuilt.sent.feeAccount));
  eq('with nothing owed to any creator', mainBuilt.r.body.creatorTransfer, null);
  eq('and no SOL charged on top', mainBuilt.r.body.feeTransfer, null);

  // ── a live storefront splits it ──
  const nova = await ask('nova');
  eq('on a storefront Jupiter is asked for no fee at all', sentTo(), null);
  eq('the whole fee is quoted in SOL instead', nova.body.feeLamports, 2000000);
  eq('the rate shown to the swapper is unchanged', nova.body.feeBps, 20);
  eq('and the page is told the storefront earns three quarters', nova.body.creatorLamports, 1500000);
  eq('named as a share, for the page to say so', nova.body.creatorSharePct, 75);

  const built = await made(nova.body.quote, 'nova');
  ok('the swap carries no Jupiter fee account', !built.sent.feeAccount, JSON.stringify(built.sent.feeAccount));
  eq('the storefront is paid three quarters', built.r.body.creatorTransfer.lamports, 1500000);
  eq('to the wallet it is already paid at', built.r.body.creatorTransfer.to, theirs);
  eq('and we keep a quarter', built.r.body.feeTransfer.lamports, 500000);
  eq('ours goes to the treasury', built.r.body.feeTransfer.to, TREASURY);
  eq('nothing is lost between the two',
    built.r.body.creatorTransfer.lamports + built.r.body.feeTransfer.lamports, 2000000);

  // ── a storefront that cannot be paid never costs us the fee ──
  const draft = await ask('draft');
  eq('a storefront that is not live gets no cut, and Jupiter takes ours', sentTo(), '20');
  const draftBuilt = await made(draft.body.quote, 'draft');
  eq('with nothing sent to it', draftBuilt.r.body.creatorTransfer, null);
  ok('and our own fee account still used', !!draftBuilt.sent.feeAccount, 'the fee was waived');

  const unknown = await ask('nosuchsite');
  eq('a slug with no storefront behind it is the same', sentTo(), '20');

  const same = await ask('nowallet');
  eq('a storefront paid at our own treasury is not a creator', sentTo(), '20');

  // ── the client does not get to name the wallet ──
  const spoof = await call(env, 'POST', '/api/swap/build',
    { body: { quote: main.body.quote, user: wallet(1), site: 'nova', creatorTransfer: { to: wallet(93), lamports: 9e9 } } });
  ok('a payout wallet sent by the client is ignored',
    !spoof.body.creatorTransfer || spoof.body.creatorTransfer.to === theirs,
    JSON.stringify(spoof.body.creatorTransfer));

  // ── a holder still pays half, and half still splits ──
  const holder = wallet(94);
  env._db.prepare('INSERT INTO holder_positions (wallet, count, first_seen, updated_at) VALUES (?, 1, 1, 1)').run(holder);
  const cheap = await call(env, 'GET', '/api/swap/quote?in=' + USDC + '&out=' + BONK +
    '&amount=1000000&slippage=50&site=nova&wallet=' + holder);
  eq('a Moon Ranger is still charged half', cheap.body.feeBps, 10);
  eq('on half the SOL', cheap.body.feeLamports, 1000000);
  eq('and the storefront still takes three quarters of it', cheap.body.creatorLamports, 750000);
}

section('the split never rounds in our favour');
{
  const { splitLamports } = _internals;
  eq('an even fee halves cleanly', JSON.stringify(splitLamports(2000000, 25)), JSON.stringify({ ours: 500000, creator: 1500000 }));
  eq('an odd one rounds to the creator', JSON.stringify(splitLamports(7, 25)), JSON.stringify({ ours: 1, creator: 6 }));
  eq('one lamport goes to the creator', JSON.stringify(splitLamports(1, 25)), JSON.stringify({ ours: 0, creator: 1 }));
  eq('three lamports keep nothing back', JSON.stringify(splitLamports(3, 25)), JSON.stringify({ ours: 0, creator: 3 }));
  eq('nothing splits to nothing', JSON.stringify(splitLamports(0, 25)), JSON.stringify({ ours: 0, creator: 0 }));
  ok('and the two always add up to the whole fee',
    [1, 3, 7, 99, 100, 12345, 2000000, 999999999].every((n) => {
      const s = splitLamports(n, 25);
      return s.ours + s.creator === n && s.creator >= s.ours;
    }), 'a split lost or gained lamports');
}

section('a creator who has stopped their till stops earning everywhere');
{
  // Pausing exists for a creator who is not sure where their money is going.
  // It has to reach the fees that are paid straight out, not only the ones
  // that quote a price through a hold -- otherwise the one thing they asked
  // to stop keeps running.
  chain.rpc.getTokenAccountsByOwner = ([who, filter]) => {
    if (filter.programId === TOKEN22) return { value: [] };
    return { value: [{
      pubkey: 'empty0',
      account: { lamports: 2039280, data: { parsed: { info: { mint: USDC, owner: who,
        state: 'initialized', tokenAmount: { amount: '0', decimals: 6, uiAmount: 0 } } } } }
    }] };
  };
  chain.rpc.getAssetBatch = () => [];
  const env = freshEnv();
  env._db.prepare("INSERT OR REPLACE INTO kv_cache (k, n, ts) VALUES ('solusd', 1500000, ?)").run(Date.now());
  const theirs = wallet(81);
  env._db.prepare(
    'INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, ' +
    'usdc_pct, token_pct, platform_pct, status, created_at) ' +
    "VALUES ('halt', ?, 'Halt', '[]', '[]', 'inv-halt', 99, 0, 1, 'live', ?)"
  ).run(theirs, Date.now());

  const pause = (on) => env._db.prepare('UPDATE sites SET payments_paused_at = ? WHERE slug = ?')
    .run(on ? Date.now() : null, 'halt');

  // ── swaps ──
  const ask = () => call(env, 'GET', '/api/swap/quote?in=' + USDC + '&out=' + BONK +
    '&amount=1000000&slippage=50&site=halt');
  const jupFee = () => {
    const u = chain.jupCalls.filter((c) => c.url.includes('/swap/v1/quote')).pop().url;
    return new URL(u).searchParams.get('platformFeeBps');
  };

  const open = await ask();
  eq('running, the swapper is charged the whole fee', open.body.feeLamports, 2000000);
  eq('and the storefront earns three quarters of it', open.body.creatorLamports, 1500000);

  pause(true);
  const shut = await ask();
  eq('paused, the creator earns nothing on a swap', shut.body.creatorLamports, 0);
  // The point of the whole exercise: their share is not charged, rather than
  // charged and quietly kept by us.
  eq('and the swapper is charged only our quarter', shut.body.feeLamports, 500000);
  eq('the fee is still taken in SOL, so the price does not change shape', jupFee(), null);

  const built = await call(env, 'POST', '/api/swap/build',
    { body: { quote: shut.body.quote, user: wallet(1), site: 'halt' } });
  eq('nothing at all is sent to the paused creator', built.body.creatorTransfer, null);
  eq('and we are paid our quarter and no more', built.body.feeTransfer.lamports, 500000);

  // ── wallet cleanup ──
  const scan = (w) => call(env, 'GET', '/api/cleanup/scan?fresh=1&site=halt&wallet=' + w);
  const shutScan = await scan(wallet(82));
  eq('a paused storefront charges no cleanup fee', shutScan.body.feePct, 0);
  pause(false);
  const openScan = await scan(wallet(83));
  eq('and charges it again once they start back up', openScan.body.feePct, 10);
}

finish();
