// Feature 13 (Swap, Jupiter through the Worker): market strip, trending, the
// picker, quotes and their failures, balances, settings, shared links, history,
// the weekly board — and the swap itself. The transaction the wallet is asked to
// sign must be byte for byte the saved one, with bot protection off (Jupiter's
// transaction plus the SOL fee) and on (plus the Sender tip, re-packed through
// an address lookup table). Nothing is sent anywhere real.
//
//   npm run build:static && node test/browser/next-feature13.test.mjs

import fs from 'node:fs';
import { createRequire } from 'node:module';
import { start, open, connect, ok, eq, done, WALLET } from './next-harness.mjs';
import { reference } from './reference.mjs';

const require = createRequire(import.meta.url);
const { PublicKey, TransactionMessage, VersionedTransaction, TransactionInstruction, AddressLookupTableAccount, Keypair } = require('@solana/web3.js');

const env = await start();
const NOW = Date.now();
const SOL = { mint: 'So11111111111111111111111111111111111111112', symbol: 'SOL', name: 'Solana', decimals: 9, icon: null };
const USDC = { mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', symbol: 'USDC', name: 'USD Coin', decimals: 6, icon: null };
const BONK = { mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', symbol: 'BONK', name: 'Bonk', decimals: 5, icon: null };
const ODD = { mint: 'Odd1111111111111111111111111111111111111111', symbol: 'ODD', name: 'Odd token', decimals: 6, icon: null, verified: false, warnings: ['Freeze authority is set'] };
const BLOCKHASH = 'EkSnNWid2cvwEVnVx9aBqawnmiCNiDgp3gUdkDPTKN1N';
const TREASURY = 'GmH5dCCSkCJiM5ndYGHH8M6KKxKDn9SnkmNPDZKzk5R7';
const key = (n) => Keypair.fromSeed(new Uint8Array(32).fill(n)).publicKey;
const ALT = key(40);
const ALT_ADDRS = [key(41), key(42), key(43)];

// Stands in for Jupiter's transaction: v0, paid by the wallet, reaching two
// accounts through a lookup table, so re-packing has to resolve it.
function jupiterTx(tag) {
  const table = new AddressLookupTableAccount({ key: ALT, state: { deactivationSlot: BigInt('18446744073709551615'), lastExtendedSlot: 0, lastExtendedSlotStartIndex: 0, authority: undefined, addresses: ALT_ADDRS } });
  const ix = new TransactionInstruction({
    programId: new PublicKey('JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4'),
    keys: [{ pubkey: new PublicKey(WALLET), isSigner: true, isWritable: true }, { pubkey: ALT_ADDRS[0], isSigner: false, isWritable: true }, { pubkey: ALT_ADDRS[2], isSigner: false, isWritable: false }],
    data: Buffer.from(tag),
  });
  const msg = new TransactionMessage({ payerKey: new PublicKey(WALLET), recentBlockhash: BLOCKHASH, instructions: [ix] }).compileToV0Message([table]);
  return Buffer.from(new VersionedTransaction(msg).serialize()).toString('base64');
}
const altAccount = () => {
  const bytes = Buffer.alloc(56 + 32 * ALT_ADDRS.length);
  ALT_ADDRS.forEach((a, i) => a.toBuffer().copy(bytes, 56 + 32 * i));
  return { data: [bytes.toString('base64'), 'base64'], executable: false, lamports: 1, owner: 'AddressLookupTab1e1111111111111111111111111', rentEpoch: 0, space: bytes.length };
};

const rpc = (b) => (m, params) => {
  if (m === 'getBalance') return { context: { slot: 1 }, value: Math.round(b.sol * 1e9) };
  if (m === 'getTokenAccountsByOwner') {
    const mint = params[1].mint;
    const ui = b[mint] || 0;
    return { context: { slot: 1 }, value: ui ? [{ pubkey: WALLET, account: { data: { parsed: { info: { mint, tokenAmount: { uiAmount: ui, amount: '1', decimals: 6 } }, type: 'account' }, program: 'spl-token', space: 165 }, executable: false, lamports: 2039280, owner: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', rentEpoch: 0, space: 165 } }] : [] };
  }
  if (m === 'getMultipleAccounts') return { context: { slot: 1 }, value: params[0].map(() => altAccount()) };
  if (m === 'sendTransaction') return '5'.repeat(88);
  if (m === 'getSignatureStatuses') return { context: { slot: 1 }, value: [{ slot: 1, confirmations: null, err: null, confirmationStatus: 'confirmed' }] };
  if (m === 'getBlockHeight') return 10;
  if (m === 'getLatestBlockhash') return { context: { slot: 1 }, value: { blockhash: BLOCKHASH, lastValidBlockHeight: 1000 } };
  return null;
};

const PRICES = { [SOL.mint]: 150, [USDC.mint]: 1, [BONK.mint]: 0.00002, [ODD.mint]: 0.5 };
const RATE = (inM, outM) => PRICES[inM] / PRICES[outM];
const DEC = { [SOL.mint]: 9, [USDC.mint]: 6, [BONK.mint]: 5, [ODD.mint]: 6 };

const makeWorker = (o) => (p, url, body) => {
  const q = url.searchParams;
  if (p === '/api/swap/tokens') return { tokens: [SOL, USDC, BONK] };
  if (p === '/api/swap/prices') return { prices: Object.fromEntries(q.get('ids').split(',').map((m) => [m, PRICES[m]])) };
  if (p === '/api/swap/quote') {
    if (o.quote) { const r = o.quote(q); if (r) return r; }
    const inM = q.get('in'), outM = q.get('out');
    const amount = Number(q.get('amount'));
    const out = Math.floor((amount / 10 ** DEC[inM]) * RATE(inM, outM) * 0.997 * 10 ** DEC[outM]);
    return {
      quote: { inputMint: inM, outputMint: outM, inAmount: String(amount), outAmount: String(out), otherAmountThreshold: String(Math.floor(out * 0.995)), priceImpactPct: o.impact || '0.0012', slippageBps: 50, swapUsdValue: String((amount / 10 ** DEC[inM]) * PRICES[inM]), platformFee: { amount: String(Math.floor(out * 0.002)), feeBps: 20 }, routePlan: [{ swapInfo: { label: 'Raydium' }, percent: 100 }, { swapInfo: { label: 'Orca' }, percent: 100 }] },
      ...(o.solFee ? { feeLamports: 300000, feeBps: 20, fullFeeBps: 20 } : { feeMint: outM, feeBps: o.holder ? 10 : 20, fullFeeBps: 20 }),
      holder: !!o.holder, tier: o.holder ? 'ranger' : null, autoSlippage: q.get('slippage') === 'auto', slippageBps: 50,
    };
  }
  if (p === '/api/swap/build') {
    if (o.buildError) return { error: o.buildError };
    return { swapTransaction: jupiterTx('swap ' + body.quote.inAmount + ' ' + body.speed), lastValidBlockHeight: 1000, ...(o.solFee ? { feeTransfer: { to: TREASURY, lamports: 300000 } } : {}) };
  }
  if (p === '/api/swap/token') {
    const mint = q.get('mint');
    const t = [SOL, USDC, BONK, ODD].find((x) => x.mint === mint);
    return t ? { token: { ...t, verified: t !== ODD, warnings: t.warnings || [], price: PRICES[mint], change24h: mint === BONK.mint ? -4.2 : 1.5, mcap: 1.2e9, liquidity: 4.5e7, holders: 812345 } } : {};
  }
  if (p === '/api/swap/search') return { tokens: /odd/i.test(q.get('q')) ? [ODD] : [] };
  if (p === '/api/swap/holdings') return { totalUsd: 500, tokens: [{ ...SOL, amount: 2, usd: 300, verified: true }, { ...USDC, amount: 200, usd: 200, verified: true }, { mint: key(9).toBase58(), symbol: 'SPAM', name: 'spam', decimals: 0, amount: 1000, usd: 0, verified: false }] };
  if (p === '/api/swap/history') return { swaps: o.history || [], savedUsd: o.history ? 1.25 : 0 };
  if (p === '/api/swap/leaderboard') return { top: o.board || [], weekEnd: NOW + 3 * 86400000 + 5 * 3600000, prizes: [500, 250, 100], minUsd: 10, lastWeek: o.lastWeek || [] };
  if (p === '/api/market/tokens') return { tokens: [{ ...BONK, price: 0.00002, change24h: 12.5, volume24h: 3.4e8 }, { ...USDC, price: 1, change24h: 0, volume24h: 9e9 }] };
  if (p === '/api/market/trending') return { pools: [{ mint: BONK.mint, symbol: 'BONK', price: 0.00002, change: 3.1, liquidity: 2e6, volume: 9e6, createdAt: NOW - 3600000 }], at: Date.now() - 630000 };  // relative to each request, mid-minute, so it can't drift between pages
  if (p === '/api/market/movers') return { movers: [{ mint: BONK.mint, symbol: 'BONK', name: 'Bonk', icon: null, pool: null, price: 0.00002, change: { '1h': 1, '6h': 2, '24h': 3.1 }, volume: { '1h': 1e5, '6h': 1e6, '24h': 9e6 }, liquidity: 2e6, createdAt: NOW - 90 * 86400000 }], at: NOW };
  if (p === '/api/swap/points') return { minUsd: 5, perUsd: 2, remaining: 400 };
  if (p === '/api/swap/award') return { awarded: 60, player: { points: 60, total: 60, log: [] } };
  if (p === '/api/swap/record') return { ok: true };
  if (p === '/api/swap/pending' || p === '/api/swap/failed') return { ok: true };
};

const read = async (page, tag) => {
  await page.waitForTimeout(900);
  return tag + ' ' + JSON.stringify({
    // The card button (MoonPay) is new, with nothing to compare it to on the old
    // page; next-onramp.test.mjs checks it. Sections added after the migration
    // (data-added) have none either. Both are left out of the comparison here.
    text: await page.$eval('#panel-swap', (e) => {
      // The charts, "What's moving" and the shorter notes replaced the price
      // strip, trending and the partner row: next-graphs.test.mjs reads those.
      // The weekly board folds up now, so it is opened to be compared.
      const board = e.querySelector('#sw-board');
      if (board && board.tagName === 'DETAILS') board.open = true;
      const card = [...e.querySelectorAll('.card-buy, [data-added], #mk-strip, #mk-trend, #sw-token, .run-by, .sw-foot, #sw-board > summary, #sw-board > .sw-history-title, #sw-board-ends')];
      card.forEach((n) => { n.style.display = 'none'; });
      const t = e.innerText;
      card.forEach((n) => { n.style.display = ''; });
      return t;
    }).then((t) => t.replace(/↻( \d+s)?/g, '')  /* the countdown ticks once a second on both pages; whether a tick landed yet is timing */.replace(/\s+/g, ' ').trim()),
    go: await page.$eval('#sw-go', (b) => b.textContent + (b.disabled ? ' (off)' : '')),
    msg: await page.$eval('#sw-msg', (e) => e.className + ':' + e.innerText),
    out: await page.$eval('#sw-out-amount', (e) => e.className + ':' + e.value),
    on: await page.$$eval('#panel-swap button.on', (bs) => bs.filter((b) => !b.closest('[data-added], #mk-trend, #sw-token')).map((b) => b.textContent.trim()).join(',')),
    warn: await page.$$eval('#panel-swap .sw-warn', (es) => es.length),
  });
};

async function both(label, o, script, path = '/#swap') {
  const seen = {};
  {
    const b = await open(env, env.NEW, path, { rpc: rpc(o.bal || { sol: 0 }), wallet: o.wallet, signedIn: o.signedIn, worker: makeWorker(o) });
    await b.page.waitForSelector('#panel-swap.active');
    await b.page.waitForFunction(() => document.querySelector('#sw-unit').textContent !== '$' || document.querySelector('#sw-unit').classList.contains('on'), null, { timeout: 10000 }).catch(() => {});
    const snaps = [];
    try {
      await script(b.page, async (tag) => snaps.push(await read(b.page, tag)));
    } catch (e) {
      console.log('   stopped; errors:', b.errors.join(' | '));
      throw e;
    }
    seen.new = {
      snaps,
      posts: b.calls.filter((c) => c.method === 'POST').map((c) => c.path + ' ' + JSON.stringify(c.body).replace(/ @ [^"]*/, '')  /* the code location in an error report: Chrome writes 'at …', Firefox and Safari 'fn@…' */),
      quotes: b.calls.filter((c) => c.path === '/api/swap/quote').map((c) => c.search),
      signed: await b.page.evaluate(() => (window.__wallet ? window.__wallet.signed : [])),
      errors: b.errors,
    };
    await b.close();
  }
  seen.saved = reference(label, seen.new);
  for (let i = 0; i < Math.max(seen.saved.snaps.length, seen.new.snaps.length); i++) {
    const old = seen.saved.snaps[i] || '';
    const step = old.split(' {')[0];
    // Deliberate fixes: the old page left stale "≈ $" lines under emptied boxes after a swap.
    const stale = (x) => ((o.fixed || []).includes('stale-usd') && step === 'swapped' ? String(x).replace(/≈ \$[\d,.]+ /g, '') : x);
    // The redesign moves the token panel out of the card to sit beside it, and
    // the price strip below the swap instead of above it, so the new page's
    // blocks no longer come in the old page's order. The panel's words are
    // compared as an unordered multiset: anything that goes missing, appears
    // twice, or changes wording still fails — only the order is allowed to
    // differ. Every other field below (the button, the amounts, the settings,
    // the calls, the signed bytes) is still compared exactly.
    const norm = (x) => stale(x).replace(/"text":"([\s\S]*?)","go":/,
      (m, t) => '"text":"' + t.split(' ').sort().join(' ') + '","go":');
    if (!eq(label + ': ' + step + ' as saved', norm(seen.new.snaps[i]), norm(old)) && process.env.SHOW) console.log('     saved:', old);
  }
  if ((o.fixed || []).includes('stale-usd')) ok(label + ': fixed — no stale dollar lines under the emptied boxes', !/≈ \$/.test(seen.new.snaps[seen.new.snaps.length - 1]), seen.new.snaps.at(-1));
  const lastQuote = (s) => s.quotes[s.quotes.length - 1] || '';
  eq(label + ': last quote asked the same', lastQuote(seen.new), lastQuote(seen.saved));
  if (!eq(label + ': requests sent the same', JSON.stringify(seen.new.posts), JSON.stringify(seen.saved.posts)) && process.env.SHOW) console.log('     saved:', JSON.stringify(seen.saved.posts));
  eq(label + ': transactions signed', seen.new.signed.length, seen.saved.signed.length);
  for (let i = 0; i < seen.saved.signed.length; i++) eq(label + ': transaction ' + (i + 1) + ' byte for byte the saved one', JSON.stringify(seen.new.signed[i]), JSON.stringify(seen.saved.signed[i]));
  eq(label + ': no page errors', seen.new.errors.join(' | '), '');
  return seen;
}

const type = async (page, v) => { await page.fill('#sw-in-amount', v); };
const fixRandom = (page) => page.evaluate(() => { Math.random = () => 0.35; });
const swapped = (page) => page.waitForFunction(() => /Swapped|Sent|cancel|price|Not enough|took too long/.test(document.querySelector('#sw-msg').innerText), null, { timeout: 15000 });

try {
  console.log('landing and quoting, signed out');
  await both('signed out', {}, async (page, s) => {
    await s('landed');
    await type(page, '2');
    await s('quoted');
    await page.click('#sw-unit');
    await s('dollars');
    await page.click('#sw-unit');
    await page.click('[data-bps="100"]');
    await s('slippage 1%');
    await page.click('[data-speed="turbo"]');
    await page.click('[data-protect="off"]');
    await s('turbo, protection off');
    await page.click('.sw-flip button');
    await s('flipped');
    await type(page, '');
    await s('cleared');
  });

  console.log('the picker');
  await both('picker', {}, async (page, s) => {
    await page.click('#sw-out-token');
    await s('open');
    await page.click('.sw-star >> nth=2');
    await s('starred');
    await page.fill('#sw-search', 'odd');
    await s('searched');
    await page.click('.sw-result-pick >> nth=0');
    await s('chose ODD');
    await page.click('#sw-in-token');
    await page.fill('#sw-search', 'zzz');
    await s('nothing found');
    await page.click('.sw-picker-x');
    await page.locator('.mk-chip, .mk-buy').first().click();
    await s('market pick');
    await page.click('[data-win="1h"]');
    await s('window 1h');
  });

  console.log('quote trouble');
  await both('no route', { quote: () => ({ error: 'No route found for this pair.' }) }, async (page, s) => { await type(page, '1'); await s('no route'); });
  await both('big impact', { impact: '0.05' }, async (page, s) => { await type(page, '1'); await s('impact'); });

  console.log('a wallet');
  const bal = { sol: 2.5, [USDC.mint]: 40 };
  const board = [{ rank: 1, wallet: WALLET, usd: 120, swaps: 3, tier: 'ranger' }, { rank: 2, wallet: TREASURY, usd: 50, swaps: 1, tier: 'collectible' }];
  const history = Array.from({ length: 7 }, (_, i) => ({ in_amount: 1 + i, in_symbol: 'SOL', in_mint: SOL.mint, out_amount: 150 * (1 + i), out_symbol: '', out_mint: USDC.mint, usd: 150 * (1 + i), points: i ? 10 : 0, signature: 'sig' + i, ts: NOW - i * 86400000 }));
  await both('wallet', { wallet: true, bal, board, history, holder: true }, async (page, s) => {
    await connect(page);
    await s('connected');
    await page.click('#sw-pcts button >> nth=1');
    await s('half');
    await page.click('#sw-pcts button >> nth=2');
    await s('max');
    await type(page, '2.49');
    await s('leaves too little SOL');
    await type(page, '9');
    await s('not enough');
    await page.click('#sw-history-more');
    await s('all history');
    await page.click('#sw-in-token');
    await s('your tokens');
    await page.click('.sw-hidden-toggle');
    await s('spam shown');
  });

  console.log('swapping');
  const swapOff = await both('protection off, SOL fee', { wallet: true, bal, solFee: true, signedIn: true, fixed: ['stale-usd'] }, async (page, s) => {
    await connect(page);
    await type(page, '0.5');
    await page.waitForTimeout(800);
    await page.click('[data-protect="off"]');
    await s('quoted');
    await page.click('#sw-go');
    await swapped(page);
    await s('swapped');
  });
  ok('protection off: the signed swap carries the SOL fee to the treasury', swapOff.new.signed.length === 1 && swapOff.new.posts.some((p) => p.startsWith('/api/swap/award')), swapOff.new.posts);
  const swapOn = await both('protection on, Sender tip', { wallet: true, bal, solFee: true, fixed: ['stale-usd'] }, async (page, s) => {
    await connect(page);
    await fixRandom(page);
    await type(page, '0.5');
    await page.waitForTimeout(800);
    await page.click('[data-protect="on"]');
    await page.click('#sw-go');
    await swapped(page);
    await s('swapped');
  });
  ok('protection on: signed without sending, re-packed through the lookup table', swapOn.new.signed.length === 1, swapOn.new.signed.length);
  await both('fee in the token, protection off', { wallet: true, bal, fixed: ['stale-usd'] }, async (page, s) => {
    await connect(page);
    await type(page, '0.5');
    await page.waitForTimeout(800);
    await page.click('[data-protect="off"]');
    await page.click('#sw-go');
    await swapped(page);
    await s('swapped');
  });
  await both('slippage refusal', { wallet: true, bal, buildError: 'Simulation failed: custom program error: 0x1771' }, async (page, s) => {
    await connect(page);
    await type(page, '0.5');
    await page.waitForTimeout(800);
    await page.click('#sw-go');
    await swapped(page);
    await s('refused');
    await page.click('.sw-fixbtn');
    await s('raised to 1%');
  });

  // On a creator's site the fee is two transfers, theirs and ours, inside the
  // transaction the visitor signs. Both or neither: dropping one alone would
  // short the creator or waive our cut. The old page's tests never covered it.
  console.log("a creator's share of the fee");
  {
    const CREATOR = key(50).toBase58();
    const SITE = { slug: 'ripple', name: 'Ripple', handle: 'ripple', tagline: 'Waves', avatar: null, socials: [], topTabs: ['swap'], moreTabs: [], brand: null };
    const base = makeWorker({ solFee: true });
    const worker = (p, url, body) => {
      if (p === '/api/site') return { site: SITE };
      const r = base(p, url, body);
      if (p !== '/api/swap/build') return r;
      return { ...r, feeTransfer: { to: TREASURY, lamports: 75000 }, creatorTransfer: { to: CREATOR, lamports: 225000 } };
    };
    // Every SOL transfer in the signed transaction, as "recipient lamports".
    const transfers = (bytes) => {
      const m = VersionedTransaction.deserialize(new Uint8Array(bytes)).message;
      const keys = m.staticAccountKeys.map((k) => k.toBase58());
      return m.compiledInstructions
        .filter((i) => keys[i.programIdIndex] === '11111111111111111111111111111111' && Buffer.from(i.data).readUInt32LE(0) === 2)
        .map((i) => keys[i.accountKeyIndexes[0]] + ' > ' + keys[i.accountKeyIndexes[1]] + ' ' + Buffer.from(i.data).readBigUInt64LE(4));
    };
    const swapWith = async (sol) => {
      const b = await open(env, env.NEW, '/c/ripple?swap=USDC-BONK&amount=25', { wallet: true, rpc: rpc({ sol, [USDC.mint]: 40 }), worker });
      await b.page.waitForSelector('#panel-swap.active');
      await connect(b.page);
      await b.page.waitForTimeout(1500);
      await b.page.click('[data-protect="off"]');
      await b.page.click('#sw-go');
      await swapped(b.page);
      const signed = await b.page.evaluate(() => window.__wallet.signed);
      const msg = await b.page.textContent('#sw-msg');
      await b.close();
      return { signed, msg };
    };
    // The two shares and the 0.005 SOL kept back for network fees.
    const enough = 0.0053;
    const paid = await swapWith(enough);
    eq('creator site: one transaction signed', paid.signed.length, 1, paid.msg);
    eq('creator site: pays us and the creator, exact amounts', paid.signed.length && transfers(paid.signed[0]).sort().join(' | '),
      [WALLET + ' > ' + TREASURY + ' 75000', WALLET + ' > ' + CREATOR + ' 225000'].sort().join(' | '));
    const short = await swapWith(enough - 0.0001);
    eq('creator site, too little SOL: the swap still goes through', short.signed.length, 1, short.msg);
    eq('creator site, too little SOL: neither share is taken', short.signed.length && transfers(short.signed[0]).join(' | '), '');
  }

  console.log('being busy does not become "No route"');
  {
    let busy = null;
    const b = await open(env, env.NEW, '/#swap', { rpc: rpc({ sol: 0 }), worker: makeWorker({ quote: () => busy }) });
    const { page } = b;
    const look = () => page.evaluate(() => {
      const go = document.querySelector('#sw-go');
      return { out: document.querySelector('#sw-out-amount').value, usd: document.querySelector('#sw-out-usd')?.textContent.trim() || '', go: go.textContent.trim(), off: go.disabled, msg: document.querySelector('#sw-msg').innerText };
    });
    const says = (re) => page.waitForFunction((s) => new RegExp(s).test(document.querySelector('#sw-msg').innerText), re, { timeout: 10000 });
    await page.waitForSelector('#panel-swap.active');
    await type(page, '1');
    await page.waitForFunction(() => /^149\.55/.test(document.querySelector('#sw-out-amount').value), null, { timeout: 10000 });
    const good = (await look()).out;
    for (const [how, answer] of [['a 429', { status: 429, body: { error: 'Busy' } }], ['"try again" from the Worker', { error: 'Busy', retry: true }]]) {
      busy = answer;
      await page.click('#sw-refresh');
      await says('Busy for a moment').catch(() => {});
      const during = await look();
      eq('busy, ' + how + ': the price that was good stays', during.out, good);
      ok('busy, ' + how + ': the button does not turn into No route', !/No route|Try again/.test(during.go), during);
      ok('busy, ' + how + ': it says how old the price is', /from \d+s ago/.test(during.msg) && !/no route/i.test(during.msg), during);
      busy = null;
      await page.waitForFunction(() => !/Busy/.test(document.querySelector('#sw-msg').innerText), null, { timeout: 15000 }).catch(() => {});
      ok('busy, ' + how + ': it recovers with nobody touching it', !/Busy/.test((await look()).msg), await look());
    }
    // A new amount has no good price to keep, so none may be left lying around.
    busy = { status: 429, body: { error: 'Busy' } };
    await type(page, '1.5');
    await page.waitForFunction(() => /Try again|No route/.test(document.querySelector('#sw-go').textContent), null, { timeout: 10000 });
    const fresh = await look();
    eq('busy on a new amount: the button says try again', fresh.go, 'Try again');
    eq('busy on a new amount: no old number under it', fresh.out, '');
    ok('busy on a new amount: nor an old dollar value', !/\d/.test(fresh.usd), fresh.usd);
    busy = null;
    await page.waitForFunction(() => /^224\.32/.test(document.querySelector('#sw-out-amount').value), null, { timeout: 15000 }).catch(() => {});
    ok('busy on a new amount: priced by itself soon after', /^224\.32/.test((await look()).out), await look());
    // A pair that really has no route is still called that.
    busy = { status: 502, body: { error: 'No route found for this pair.' } };
    await type(page, '1.75');
    await page.waitForFunction(() => /Try again|No route/.test(document.querySelector('#sw-go').textContent), null, { timeout: 10000 });
    const none = await look();
    eq('a real refusal is still No route', none.go, 'No route');
    eq('a real refusal leaves no old number', none.out, '');
    eq('busy: no page errors', b.errors.join(' | '), '');
    await b.close();
  }

  // One swap with bot protection on or off, up to pressing the button. `init`
  // runs before the page's own code, `before` can answer Helius Sender.
  const pressSwap = async (protect, { init, before, setup } = {}) => {
    const b = await open(env, env.NEW, '/#swap', { wallet: true, rpc: rpc(bal), worker: makeWorker({ solFee: true }), init, before });
    await b.page.waitForSelector('#panel-swap.active');
    await connect(b.page);
    if (setup) await b.page.evaluate(setup);
    await type(b.page, '0.5');
    await b.page.waitForTimeout(800);
    await b.page.click('[data-protect="' + protect + '"]');
    await b.page.click('#sw-go');
    return b;
  };

  // Reported 13 October: a phone wallet approves the swap and never hands it
  // back. Nothing was sent, so the page has to give up and say so. Only the
  // 45 second wait is shortened: any other length is left alone and this fails.
  console.log('a wallet that approves and never answers');
  {
    const b = await pressSwap('on', {
      init: () => {
        const real = window.setTimeout;
        window.setTimeout = (fn, ms, ...a) => real(fn, ms === 45000 ? 1200 : ms, ...a);
      },
      setup: () => {
        window.__wallet.wallet.features['solana:signTransaction'].signTransaction = () => { window.__wallet.signOnly++; return new Promise(() => {}); };
      },
    });
    await b.page.waitForFunction(() => /nothing was taken/i.test(document.querySelector('#sw-msg').innerText), null, { timeout: 8000 }).catch(() => {});
    const msg = await b.page.innerText('#sw-msg');
    eq('no answer: the wallet was asked once', await b.page.evaluate(() => window.__wallet.signOnly), 1);
    ok('no answer: it gives up and says nothing was taken', /nothing was taken/i.test(msg), msg);
    ok('no answer: it points at bot protection', /bot protection/i.test(msg), msg);
    ok('no answer: it never says Sent, and links no receipt', !/\bSent\b/.test(msg) && !/solscan/i.test(await b.page.innerHTML('#sw-msg')), msg);
    eq('no answer: nothing was sent to the network', b.rpcCalls.filter((c) => c.method === 'sendTransaction').length, 0);
    ok('no answer: the button can be pressed again', !(await b.page.isDisabled('#sw-go')), await b.page.textContent('#sw-go'));
    await b.close();
  }

  // Bot protection hands the signed swap to Helius Sender. Anything but a
  // signature back means it was not taken, and the same bytes go the usual way.
  console.log('what Sender answers');
  for (const [how, status, body, fallback] of [
    ['takes it', 200, { result: '5'.repeat(88) }, 0],
    ['is down', 503, { message: 'unavailable' }, 1],
    ['refuses it', 200, { error: { code: -32000, message: 'no' } }, 1],
    ['answers nothing', 200, {}, 1],
    ['says no but sends a result', 500, { result: '5'.repeat(88) }, 1],
  ]) {
    const got = [];
    const b = await pressSwap('on', { before: (page) => page.route(/sender\.helius-rpc\.com/, (r) => {
      got.push([r.request().url(), JSON.parse(r.request().postData())]);
      return r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    }) });
    await swapped(b.page);
    const sent = b.rpcCalls.filter((c) => c.method === 'sendTransaction');
    ok('Sender ' + how + ': it was offered the swap, protected', got.length > 0 && /mev-protect=true/.test(got[0][0]) && got[0][1].params[1].skipPreflight === true && got[0][1].params[1].maxRetries === 0, got[0]);
    eq('Sender ' + how + ': sent the usual way ' + fallback + ' times', sent.length, fallback);
    if (fallback) eq('Sender ' + how + ': the same signed bytes', sent[0]?.params[0], got[0]?.[1].params[0]);
    ok('Sender ' + how + ': the swap finishes', /Swapped/.test(await b.page.innerText('#sw-msg')), await b.page.innerText('#sw-msg'));
    eq('Sender ' + how + ': signed once', await b.page.evaluate(() => window.__wallet.signed.length), 1);
    await b.close();
  }

  // One name on the board reads as nobody being here, so it stays a count until
  // a second wallet joins. Two is a race, and both are named.
  console.log('the weekly board, by how many are on it');
  {
    const TOP = [{ rank: 1, wallet: TREASURY, usd: 120, swaps: 3 }, { rank: 2, wallet: key(60).toBase58(), usd: 50, swaps: 1 }, { rank: 3, wallet: key(61).toBase58(), usd: 9, swaps: 1 }];
    const brief = (w) => w.slice(0, 4) + '…' + w.slice(-4);
    for (const n of [0, 1, 2, 3]) {
      const b = await open(env, env.NEW, '/#swap', { rpc: rpc({ sol: 0 }), worker: makeWorker({ board: TOP.slice(0, n), lastWeek: TOP.slice(0, n) }) });
      await b.page.waitForSelector('#panel-swap.active');
      await b.page.waitForFunction(() => document.querySelector('#sw-board-list')?.textContent.trim(), null, { timeout: 10000 });
      const got = await b.page.evaluate(() => ({
        rows: [...document.querySelectorAll('#sw-board-list .sw-hrow')].map((r) => r.textContent.replace(/\s+/g, ' ').trim()),
        list: document.querySelector('#sw-board-list').textContent.replace(/\s+/g, ' ').trim(),
        last: document.querySelector('#sw-board-last').textContent.trim(),
        prizes: document.querySelector('#sw-board-prizes').textContent.trim(),
      }));
      eq('board of ' + n + ': wallets named', got.rows.length, n < 2 ? 0 : n);
      eq('board of ' + n + ': last week', got.last, n < 2 ? '' : 'Last week: ' + TOP.slice(0, n).map((r, i) => ['1st', '2nd', '3rd'][i] + ' ' + brief(r.wallet)).join(', '));
      if (n === 0) ok('board of 0: first place is open', /First place is open/.test(got.list), got.list);
      if (n === 1) {
        ok('board of 1: a count, and what it takes to join', /^1 wallet swapping this week/.test(got.list) && /\$10 is all it takes/.test(got.list), got.list);
        ok('board of 1: nobody is named', !got.list.includes('…'), got.list);
        ok('board of 1: the prizes say Fox Points before the numbers', got.prizes.indexOf('Fox Points') >= 0 && got.prizes.indexOf('Fox Points') < got.prizes.indexOf('500'), got.prizes);
      }
      if (n === 3) ok('board of 3: under the minimum wins no prize', /\+250 pts/.test(got.rows[1]) && !/pts/.test(got.rows[2]), got.rows);
      eq('board of ' + n + ': no page errors', b.errors.join(' | '), '');
      await b.close();
    }
  }

  // The choice has to outlive the visit, both ways, or somebody whose wallet
  // cannot sign a protected swap meets the same dead end every time.
  console.log('bot protection is remembered');
  {
    const b = await open(env, env.NEW, '/#swap', { rpc: rpc({ sol: 0 }), worker: makeWorker({}) });
    const quoted = async () => {
      await b.page.waitForSelector('#panel-swap.active');
      await type(b.page, '1');
      await b.page.waitForSelector('[data-protect="on"]', { state: 'visible', timeout: 10000 });
    };
    const chosen = () => b.page.$$eval('[data-protect].on', (els) => els.map((e) => e.dataset.protect).join(','));
    await quoted();
    for (const pick of ['off', 'on', 'off']) {
      await b.page.click('[data-protect="' + pick + '"]');
      await b.page.reload();
      await quoted();
      eq('protection ' + pick + ': still ' + pick + ' after a reload', await chosen(), pick);
    }
    await b.close();
  }

  // The offer to allow more slippage stops at the top step, and only appears
  // when slippage was what went wrong.
  console.log('where the slippage offer stops');
  for (const [what, bps, buildError, offer] of [
    ['at 1%', '100', 'custom program error: 0x1771', 'Allow 3% and re-price'],
    ['at the top step', '300', 'custom program error: 0x1771', ''],
    ['when it was something else', '50', 'Jupiter is not answering.', ''],
  ]) {
    const b = await open(env, env.NEW, '/#swap', { wallet: true, rpc: rpc(bal), worker: makeWorker({ buildError }) });
    await b.page.waitForSelector('#panel-swap.active');
    await connect(b.page);
    await type(b.page, '0.5');
    await b.page.waitForTimeout(800);
    await b.page.click('[data-bps="' + bps + '"]');
    await b.page.waitForTimeout(800);
    await b.page.click('#sw-go');
    await b.page.waitForFunction(() => document.querySelector('#sw-msg').className.includes('err') || document.querySelector('.sw-fixbtn'), null, { timeout: 10000 }).catch(() => {});
    await b.page.waitForTimeout(300);
    ok('slippage offer ' + what + ': the swap was refused', (await b.page.innerText('#sw-msg')).trim() !== '' && await b.page.evaluate(() => window.__wallet.signed.length) === 0, await b.page.innerText('#sw-msg'));
    eq('slippage offer ' + what, (await b.page.$$eval('.sw-fixbtn', (els) => els.map((e) => e.textContent.trim()))).join(','), offer);
    await b.close();
  }

  // Some wallets throw a bare object. The report has to say what was in it:
  // "[object Object]" is what made one of these impossible to look into.
  console.log('a wallet that throws a plain object');
  {
    const b = await pressSwap('on', { setup: () => {
      window.__wallet.wallet.features['solana:signTransaction'].signTransaction = async () => { throw { reason: 'vault sealed', where: 7 }; };
    } });
    await b.page.waitForFunction(() => document.querySelector('#sw-msg').innerText.trim() && !document.querySelector('#sw-go').disabled, null, { timeout: 10000 }).catch(() => {});
    await b.page.waitForTimeout(400);
    const sent = JSON.stringify(b.calls.filter((c) => c.method === 'POST').map((c) => [c.path, c.body]));
    ok('plain object: the report carries what the wallet said', sent.includes('vault sealed'), sent);
    ok('plain object: nobody is shown [object Object]', !/\[object/.test(sent + await b.page.innerText('#sw-msg')), await b.page.innerText('#sw-msg'));
    await b.close();
  }

  console.log('a shared link');
  // Old page: loadSwap ran twice on landing and the second run reset the pair to
  // SOL → USDC after the link had set it, keeping only the amount. Fixed; the
  // new page must open the pair the link names.
  {
    const b = await open(env, env.NEW, '/?swap=USDC-BONK&amount=25', { rpc: rpc({ sol: 0 }), worker: makeWorker({}) });
    await b.page.waitForSelector('#panel-swap.active');
    await b.page.waitForTimeout(1500);
    const got = await b.page.evaluate(() => [document.querySelector('#sw-in-token').textContent, document.querySelector('#sw-out-token').textContent, document.querySelector('#sw-in-amount').value, location.search + location.hash].join(' '));
    eq('link: fixed — opens USDC → BONK with 25, and the address loses the link', got, 'USDC BONK 25 #swap');
    eq('link: no page errors', b.errors.join(' | '), '');
    await b.close();
  }
  await both('bad link', {}, async (page, s) => { await s('opened'); }, '/?swap=USDC-Nope&amount=25');
} finally {
  await env.stop();
}
done();
