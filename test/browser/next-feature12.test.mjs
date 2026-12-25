// Feature 12 (Savings, Reflect): the rate, balances and chips, the button's
// reasons, quotes, the position and history, and depositing / withdrawing.
// Checked against the answers saved in reference/. The transaction the Worker builds must reach the
// wallet byte for byte as built, on both pages. Nothing is sent.
//
//   npm run build:static && node test/browser/next-feature12.test.mjs

import { createRequire } from 'node:module';
import { start, open, connect, ok, eq, done, WALLET } from './next-harness.mjs';
import { reference } from './reference.mjs';

const require = createRequire(import.meta.url);
const { PublicKey, TransactionMessage, VersionedTransaction, TransactionInstruction } = require('@solana/web3.js');

const env = await start();
const NOW = Date.now();
const DAY = 86400000;
const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const USDC_PLUS = 'USdC6kZ8DaGgoiDYB12d1VtxvJeEXEvfSi8EFZMoVdT';
const BLOCKHASH = 'EkSnNWid2cvwEVnVx9aBqawnmiCNiDgp3gUdkDPTKN1N';

// Stands in for what Reflect builds: any v0 transaction the wallet pays for.
const builtTx = (tag) => {
  const ix = new TransactionInstruction({ programId: new PublicKey('MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr'), keys: [], data: Buffer.from(tag) });
  const msg = new TransactionMessage({ payerKey: new PublicKey(WALLET), recentBlockhash: BLOCKHASH, instructions: [ix] }).compileToV0Message();
  return Buffer.from(new VersionedTransaction(msg).serialize()).toString('base64');
};

const rpc = (b) => (m, params) => {
  if (m === 'getBalance') return { context: { slot: 1 }, value: Math.round(b.sol * 1e9) };
  // A deposit is only reported once it has landed — "Deposited 500 USDC" used
  // to appear the moment the wallet handed back a signature, for a
  // transaction that might still fail.
  if (m === 'getSignatureStatuses') {
    if (b.txFails) return { context: { slot: 1 }, value: [{ slot: 1, confirmations: null, err: { InstructionError: [0, 'Custom'] }, confirmationStatus: 'processed' }] };
    return { context: { slot: 1 }, value: [{ slot: 1, confirmations: null, err: null, confirmationStatus: 'confirmed' }] };
  }
  if (m === 'getBlockHeight') return 10;
  if (m === 'getTokenAccountsByOwner') {
    if (b.fail) throw new Error('rpc down');
    const mint = params[1].mint;
    const ui = mint === USDC ? b.usdc : mint === USDC_PLUS ? b.held : 0;
    return { context: { slot: 1 }, value: ui ? [{ pubkey: WALLET, account: { data: { parsed: { info: { mint, tokenAmount: { uiAmount: ui, amount: String(Math.round(ui * 1e6)), decimals: 6 } }, type: 'account' }, program: 'spl-token', space: 165 }, executable: false, lamports: 2039280, owner: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', rentEpoch: 0, space: 165 } }] : [] };
  }
  return null;
};

const makeWorker = (o) => (p, url, body) => {
  if (p === '/api/reflect/apy') return o.apy || { apy: 6.234, measured: true, since: NOW - 9 * DAY };
  if (p === '/api/reflect/quote') {
    if (o.quoteError) return { status: 502, body: { error: 'Reflect did not answer.' } };
    return { outAmount: body.side === 'mint' ? Math.floor(body.amount * 0.9916) : Math.floor(body.amount * 1.0123) };
  }
  if (p === '/api/reflect/deposit') return o.buildError ? { status: 400, body: { error: 'Deposits are paused.' } } : { transaction: builtTx('deposit ' + body.amount + ' ' + body.minReceived) };
  if (p === '/api/reflect/withdraw') return { transaction: builtTx('withdraw ' + body.amount + ' ' + body.minReceived) };
  if (p === '/api/reflect/record') return { ok: true };
  if (p === '/api/reflect/history') return { rows: o.rows || [] };
};

const read = async (page, tag) => {
  await page.waitForTimeout(700);
  return tag + ' ' + JSON.stringify({
    // sections added after the migration (data-added) have no old-page twin, and
    // the rate, the footer and the risk note were redrawn: next-graphs.test.mjs reads those
    text: await page.$eval('#panel-defi', (e) => {
      const out = [...e.querySelectorAll('[data-added], .df-rate, .run-by, .sw-foot:not([id]), .df-risk')];
      const was = out.map((a) => a.style.display);
      out.forEach((a) => { a.style.display = 'none'; });
      const text = e.innerText.replace(/\s+/g, ' ').trim();
      out.forEach((a, i) => { a.style.display = was[i]; });
      return text;
    }),
    go: await page.$eval('#df-go', (b) => b.textContent + (b.disabled ? ' (off)' : '')),
    msg: await page.$eval('#df-msg', (e) => e.className + ':' + e.textContent),
    gain: await page.$eval('#df-pos-gain', (e) => e.className),
    link: await page.$eval('#df-receipt-link', (e) => e.getAttribute('href') || ''),
  });
};

async function both(label, o, script) {
  const seen = {};
  {
    const b = await open(env, env.NEW, '/#savings', { rpc: rpc(o.bal || { usdc: 0, held: 0, sol: 0 }), wallet: o.wallet, worker: makeWorker(o) });
    await b.page.waitForSelector('#panel-defi.active');
    const snaps = [];
    try {
      await script(b.page, async (tag) => snaps.push(await read(b.page, tag)));
    } catch (e) {
      console.log('   stopped; errors:', b.errors.join(' | '));
      throw e;
    }
    seen.new = {
      snaps,
      posts: b.calls.filter((c) => c.method === 'POST' && /reflect\/(deposit|withdraw|record)/.test(c.path)).map((c) => c.path + ' ' + JSON.stringify(c.body)),
      signed: await b.page.evaluate(() => (window.__wallet ? window.__wallet.signed : [])),
      errors: b.errors,
    };
    await b.close();
  }
  seen.saved = reference(label, seen.new);
  for (let i = 0; i < Math.max(seen.saved.snaps.length, seen.new.snaps.length); i++) {
    const old = seen.saved.snaps[i] || '';
    if (!eq(label + ': ' + old.split(' {')[0] + ' as saved', seen.new.snaps[i], old) && process.env.SHOW) console.log('     saved:', old);
  }
  if (!eq(label + ': requests as saved', JSON.stringify(seen.new.posts), JSON.stringify(seen.saved.posts)) && process.env.SHOW) console.log('     saved:', JSON.stringify(seen.saved.posts));
  eq(label + ': transactions signed', seen.new.signed.length, seen.saved.signed.length);
  for (let i = 0; i < seen.saved.signed.length; i++) eq(label + ': transaction ' + (i + 1) + ' byte for byte the saved one', JSON.stringify(seen.new.signed[i]), JSON.stringify(seen.saved.signed[i]));
  eq(label + ': no page errors', seen.new.errors.join(' | '), '');
  return seen;
}

const type = async (page, v) => { await page.fill('#df-amount', v); };

try {
  console.log('the rate');
  await both('measured', {}, async (page, s) => { await s('rate'); });
  await both('published', { apy: { apy: 5, at: NOW - DAY } }, async (page, s) => { await s('rate'); });
  await both('not published', { apy: { apy: null, published: false } }, async (page, s) => { await s('rate'); });
  await both('rate down', { apy: { status: 500, body: { error: 'x' } } }, async (page, s) => { await s('rate'); });

  console.log('typing, signed out');
  await both('no wallet', {}, async (page, s) => {
    for (const v of ['', 'abc', '1.0000001', '0', '12.5']) { await type(page, v); await s('typed ' + JSON.stringify(v)); }
    await page.click('#df-go');
    await s('asked to connect');
  });

  console.log('a wallet with money');
  const bal = { usdc: 640.5, held: 100, sol: 0.5 };
  const rows = [{ side: 'in', amount: 120, ts: NOW - 5 * DAY, signature: 'sigA' }, { side: 'out', amount: 30, ts: NOW - DAY, signature: 'sigB' }];
  await both('balances', { wallet: true, bal, rows }, async (page, s) => {
    await connect(page);
    await s('connected');
    await page.click('#df-chips button >> nth=1');
    await s('chip 100');
    await page.click('#df-max');
    await s('max');
    await type(page, '1000');
    await s('too much');
    await page.click('#df-side-out');
    await s('withdraw side');
    await type(page, '150');
    await s('more than deposited');
  });
  await both('no sol', { wallet: true, bal: { usdc: 50, held: 0, sol: 0.001 } }, async (page, s) => {
    await connect(page);
    await type(page, '10');
    await s('no fee money');
  });
  await both('quote fails', { wallet: true, bal, quoteError: true }, async (page, s) => {
    await connect(page);
    await type(page, '10');
    await s('no quote');
  });
  await both('build refused', { wallet: true, bal, buildError: true }, async (page, s) => {
    await connect(page);
    await type(page, '10');
    await page.waitForTimeout(700);
    await page.click('#df-go');
    await s('refused');
  });

  // The rate line itself, which the saved text above leaves out.
  console.log('what the rate line says');
  for (const [what, apy, rate, note] of [
    ['a rate that came back', { apy: 5.25, at: NOW - DAY }, /5\.25%/, /Variable rate, published/],
    ['none published yet', { status: 502, body: { apy: null, published: false, error: 'x' } }, null, /^No rate published yet\. Depositing and withdrawing still work\.$/],
    ['no answer', { status: 500, body: { error: 'x' } }, null, /^Could not reach the rate just now\. Depositing still works\.$/],
  ]) {
    const b = await open(env, env.NEW, '/#savings', { rpc: rpc({ usdc: 0, held: 0, sol: 0 }), worker: makeWorker({ apy }) });
    await b.page.waitForSelector('#panel-defi.active');
    await b.page.waitForTimeout(700);
    const shown = (await b.page.textContent('#df-apy')).trim();
    if (rate) ok('rate, ' + what + ': shown as it came', rate.test(shown), shown);
    else ok('rate, ' + what + ': no number is made up', !/\d/.test(shown), shown);
    const line = (await b.page.textContent('#df-apy-note')).trim();
    ok('rate, ' + what + ': the note says which', note.test(line), line);
    await b.close();
  }

  // 100 held is quoted at 101.23. Putting in more than that is a loss, and a
  // loss is never dressed as money earned.
  console.log('up, level and down');
  for (const [put, want, down] of [[90, '+11.23 earned', false], [101.23, 'Level with what you put in', false], [120, '18.77 below what you put in', true]]) {
    const b = await open(env, env.NEW, '/#savings', { rpc: rpc(bal), wallet: true, worker: makeWorker({ rows: [{ side: 'in', amount: put, ts: NOW - DAY, signature: 's' }] }) });
    await b.page.waitForSelector('#panel-defi.active');
    await connect(b.page);
    await b.page.waitForFunction(() => document.querySelector('#df-pos-gain')?.textContent.trim(), null, { timeout: 8000 }).catch(() => {});
    eq('put in ' + put + ': says', (await b.page.textContent('#df-pos-gain')).trim(), want);
    eq('put in ' + put + ': marked as down', (await b.page.getAttribute('#df-pos-gain', 'class')).split(' ').includes('down'), down);
    await b.close();
  }

  console.log('deposit and withdraw');
  const moved = await both('deposit + withdraw', { wallet: true, bal, rows }, async (page, s) => {
    await connect(page);
    await type(page, '25.5');
    await page.waitForTimeout(700);
    await s('quoted');
    await page.click('#df-go');
    await page.waitForFunction(() => !document.querySelector('#df-receipt').hidden, null, { timeout: 10000 });
    await s('deposited');
    await type(page, '3');
    await s('receipt cleared');
    await page.click('#df-side-out');
    await page.waitForTimeout(700);
    await page.click('#df-go');
    await page.waitForFunction(() => !document.querySelector('#df-receipt').hidden, null, { timeout: 10000 });
    await s('withdrew');
  });
  ok('deposit + withdraw: deposit asked for the quoted floor', moved.new.posts.some((p) => p.startsWith('/api/reflect/deposit') && p.includes('"amount":25500000') && p.includes('"minReceived":' + Math.floor(Math.floor(25500000 * 0.9916) * 0.99))), moved.new.posts);
  eq('deposit + withdraw: two transactions reached the wallet', moved.new.signed.length + '/' + moved.saved.signed.length, '2/2');
  ok('deposit + withdraw: each recorded', moved.new.posts.filter((p) => p.startsWith('/api/reflect/record')).length === 2, moved.new.posts);
} finally {
  await env.stop();
}
done();
