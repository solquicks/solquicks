// Feature 14 (soulbound mint, 0.1 SOL): connect-first, a mint that lands and is
// claimed, a mint the guard refuses (no asset created), one the chain fails
// (already has one), and a wallet that already holds one. Old page vs new
// build. The asset keypair is random, so both pages get the same fixed
// randomness before minting; the signed transaction (compute limit + Candy
// Guard mint_v1, signed by the asset) must then be byte for byte the old one.
// Nothing is sent.
//
//   npm run build:static && node test/browser/next-feature14.test.mjs

import fs from 'node:fs';
import { start, open, connect, ok, eq, done } from './next-harness.mjs';

const env = await start();
const BLOCKHASH = 'EkSnNWid2cvwEVnVx9aBqawnmiCNiDgp3gUdkDPTKN1N';

const rpc = (o) => (m) => {
  if (m === 'getLatestBlockhash') return { context: { slot: 1 }, value: { blockhash: BLOCKHASH, lastValidBlockHeight: 1000 } };
  if (m === 'getSignatureStatuses') return { context: { slot: 1 }, value: [{ slot: 1, confirmations: null, err: o.chainError ? { InstructionError: [1, { Custom: 6028 }] } : null, confirmationStatus: 'confirmed' }] };
  if (m === 'getBlockHeight') return 10;
  if (m === 'getAccountInfo') return o.refused ? { context: { slot: 1 }, value: null } : { context: { slot: 1 }, value: { data: ['', 'base64'], executable: false, lamports: 3000000, owner: 'CoREENxT6tW1HoK8ypY1SxRMZTcVPm7R94rH4PZNhX7d', rentEpoch: 0, space: 0 } };
  if (m === 'getBalance') return { context: { slot: 1 }, value: 0 };
  return null;
};

const makeWorker = (o) => {
  let minted = false;
  return (p) => {
    if (p === '/api/collectible') return { minted: minted ? 13 : 12, cap: 1000, holder: !!o.holder || minted };
    if (p === '/api/collectible/claim') { minted = true; return { points: 250 }; }
  };
};

const read = async (page, tag) => {
  await page.waitForTimeout(800);
  // The old page re-runs its card load on connect and enables the button until the
  // answer arrives; wait for that answer so both pages are compared once settled.
  await page.waitForLoadState('networkidle').catch(() => {});
  return tag + ' ' + JSON.stringify({
    text: await page.$eval('#collectible-card', (e) => e.innerText.replace(/\s+/g, ' ').trim()),
    btn: await page.$eval('#collectible-mint', (b) => b.textContent + (b.disabled ? ' (off)' : '')),
    note: await page.$eval('#collectible-note', (e) => e.className + ':' + e.textContent),
  });
};

async function both(label, o, script) {
  const seen = {};
  for (const [who, base] of [['old', env.OLD], ['new', env.NEW]]) {
    const b = await open(env, base, '/#store', { rpc: rpc(o), wallet: o.wallet, signedIn: o.signedIn, worker: makeWorker(o) });
    await b.page.waitForSelector('#panel-store.active');
    const snaps = [];
    try {
      await script(b.page, async (tag) => snaps.push(await read(b.page, tag)));
    } catch (e) {
      console.log('   [' + who + '] stopped; errors:', b.errors.join(' | '));
      throw e;
    }
    seen[who] = {
      snaps,
      posts: b.calls.filter((c) => c.method === 'POST' && c.path !== '/api/nonce' && c.path !== '/api/swap/pending').map((c) => c.path + ' ' + JSON.stringify(c.body)),
      signed: await b.page.evaluate(() => (window.__wallet ? window.__wallet.signed : [])),
      errors: b.errors,
    };
    await b.close();
  }
  for (let i = 0; i < Math.max(seen.old.snaps.length, seen.new.snaps.length); i++) {
    let old = seen.old.snaps[i] || '';
    // Fixed: in WebKit the old page can re-run its card load before the wallet is known, switch the
    // mint button back on and stop there, so a holder is left with a live "You have one ✓" button.
    // The new page keeps it off; that is checked here rather than copied.
    if (o.holder && old.includes('"btn":"You have one ✓"')) {
      ok(label + ': fixed — a holder\'s mint button stays off', (seen.new.snaps[i] || '').includes('"btn":"You have one ✓ (off)"'), seen.new.snaps[i]);
      old = old.replace('"btn":"You have one ✓"', '"btn":"You have one ✓ (off)"');
    }
    if (!eq(label + ': ' + old.split(' {')[0] + ' same as old', seen.new.snaps[i], old) && process.env.SHOW) console.log('     old:', old);
  }
  if (!eq(label + ': requests same as old', JSON.stringify(seen.new.posts), JSON.stringify(seen.old.posts)) && process.env.SHOW) console.log('     old:', JSON.stringify(seen.old.posts));
  eq(label + ': transactions signed', seen.new.signed.length, seen.old.signed.length);
  for (let i = 0; i < seen.old.signed.length; i++) eq(label + ': transaction ' + (i + 1) + ' byte for byte the old one', JSON.stringify(seen.new.signed[i]), JSON.stringify(seen.old.signed[i]));
  eq(label + ': no page errors', seen.new.errors.join(' | '), '');
  if (process.env.DUMP && seen.old.signed.length) {
    const all = fs.existsSync(process.env.DUMP) ? JSON.parse(fs.readFileSync(process.env.DUMP, 'utf8')) : {};
    all[label] = { old: seen.old.signed[0], new: seen.new.signed[0] };
    fs.writeFileSync(process.env.DUMP, JSON.stringify(all));
  }
  return seen;
}

// Same "random" asset key on both pages.
const fixRandom = (page) => page.evaluate(() => {
  crypto.getRandomValues = (a) => { for (let i = 0; i < a.length; i++) a[i] = (i * 37 + 11) & 255; return a; };
});
const mint = async (page) => {
  await fixRandom(page);
  await page.click('#collectible-mint');
  await page.waitForFunction(() => !/Approve|^$/.test(document.querySelector('#collectible-note').textContent), null, { timeout: 15000 });
};

try {
  await both('signed out', {}, async (page, s) => {
    await s('landed');
    await page.click('#collectible-mint');
    await s('connect first');
  });
  const good = await both('mint', { wallet: true, signedIn: true }, async (page, s) => {
    await connect(page);
    await s('connected');
    await mint(page);
    await s('minted');
  });
  ok('mint: one transaction signed, and the claim names it', good.new.signed.length === 1 && good.new.posts.some((p) => p.startsWith('/api/collectible/claim')), good.new.posts);
  await both('refused by the guard', { wallet: true, refused: true }, async (page, s) => {
    await connect(page);
    await mint(page);
    await s('refused');
  });
  await both('already has one (chain)', { wallet: true, chainError: true }, async (page, s) => {
    await connect(page);
    await mint(page);
    await s('failed');
  });
  await both('holder', { wallet: true, holder: true }, async (page, s) => {
    await connect(page);
    await s('holder');
  });
} finally {
  await env.stop();
}
done();
