// Feature 11 (wallet cleanup): scan, the four categories, selecting and the
// BURN confirmation, and the close / unwrap / burn transactions — checked against
// the answers saved in reference/, byte for byte. Nothing is sent; the test wallet only records.
//
//   npm run build:static && node test/browser/next-feature11.test.mjs

import { createRequire } from 'node:module';
import { start, open, connect, ok, eq, done } from './next-harness.mjs';
import { reference } from './reference.mjs';

const require = createRequire(import.meta.url);
const { Keypair } = require('@solana/web3.js');
const key = (n) => Keypair.fromSeed(Uint8Array.from({ length: 32 }, (_, i) => (n * 7 + i) % 256)).publicKey.toBase58();

const env = await start();
const TOKEN = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
const T22 = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';
const WSOL = 'So11111111111111111111111111111111111111112';
const BLOCKHASH = 'EkSnNWid2cvwEVnVx9aBqawnmiCNiDgp3gUdkDPTKN1N';
const TREASURY = key(99);

const acct = (n, extra) => ({ account: key(n), mint: key(n + 500), programId: n % 5 === 0 ? T22 : TOKEN, amount: 0, amountRaw: '0', decimals: 6, rent: 2039280, ...extra });
const EMPTIES = (k) => Array.from({ length: k }, (_, i) => acct(i + 1, { empty: true }));
const HELD = [
  acct(40, { amount: 1234.5, amountRaw: '1234500000', priced: true, usd: 3.21, symbol: 'BONK', name: 'Bonk' }),
  acct(41, { amount: 9, amountRaw: '9000000', priced: false, symbol: 'ODD' }),
  acct(42, { amount: 1, amountRaw: '1', decimals: 0, nft: true, priced: false, name: 'Ranger <b>#7</b>', image: 'https://example.invalid/a.png' }),
  acct(43, { amount: 1, amountRaw: '1', decimals: 0, nft: true, priced: true, usd: 12.5, name: 'Pixel' }),
];
const WSOL_ACCT = { ...acct(60, { amount: 0.25, amountRaw: '250000000', decimals: 9 }), mint: WSOL };
const FROZEN = acct(70, { amount: 5, amountRaw: '5000000', frozen: true, name: 'Staked thing' });

const scanOf = (accounts) => ({
  accounts, feePct: 15, treasury: TREASURY, solUsd: 140, pointsPerBurn: 10,
  emptyRentLamports: accounts.filter((a) => a.empty && !a.frozen).reduce((s, a) => s + a.rent, 0),
});
const FULL = scanOf([...EMPTIES(20), ...HELD, WSOL_ACCT, FROZEN]);
const AFTER = scanOf([...HELD.slice(1), FROZEN]);

const rpc = (fail) => (m) => {
  if (m === 'getLatestBlockhash') return { context: { slot: 1 }, value: { blockhash: BLOCKHASH, lastValidBlockHeight: 1000 } };
  if (m === 'getSignatureStatuses') return { context: { slot: 1 }, value: [{ slot: 1, confirmations: null, err: fail ? { InstructionError: [0, { Custom: 1 }] } : null, confirmationStatus: 'confirmed' }] };
  if (m === 'getBlockHeight') return 10;
  return null;
};

const makeWorker = (opts) => (p, url) => {
  if (p === '/api/cleanup/scan') {
    if (opts.scanError) return { error: 'Could not read that wallet just now.' };
    return url.searchParams.get('fresh') ? opts.after || AFTER : opts.scan || FULL;
  }
  if (p === '/api/cleanup/award') return { awarded: 30, player: { points: 530, total: 530, log: [] } };
  if (p === '/api/me') return { player: { points: 500, total: 500, log: [] } };
  if (p === '/api/swap/failed' || p === '/api/swap/pending') return { ok: true };
};

// Cleanup is one half of Wallet Manager on the new page, so a Portfolio /
// Cleanup switch sits above it there and on no account can sit above it on the
// old one, which has no Portfolio to switch to. That is the only difference
// between the two panels, and it is deliberate, so the switch is left out of
// the snapshot rather than compared and excused: everything below it still has
// to match the old page exactly, which is what these tests are for.
const WM_SWITCH = '.wm-switch';
const read = async (page, tag) => {
  await page.waitForTimeout(350);
  return tag + ' ' + JSON.stringify({
    text: await page.$eval('#panel-cleanup', (e, sel) => {
      const sw = e.querySelector(sel);
      const text = e.innerText.replace(/\s+/g, ' ').trim();
      if (!sw) return text;
      return text.replace(sw.innerText.replace(/\s+/g, ' ').trim(), '').replace(/\s+/g, ' ').trim();
    }, WM_SWITCH),
    off: await page.$$eval('#panel-cleanup button[disabled]', (b) => b.filter((x) => x.checkVisibility()).map((x) => x.textContent.trim()).join('|')),
    on: await page.$$eval('#panel-cleanup .on, #panel-cleanup .empty', (b, sel) => b.filter((x) => x.checkVisibility() && !x.closest(sel)).map((x) => x.className + ':' + (x.dataset.cat || x.dataset.acct || '')).join('|'), WM_SWITCH),
    checked: await page.$$eval('#panel-cleanup input[type=checkbox]', (b) => b.filter((x) => x.checked).length),
    modal: !!(await page.$('#wm-backdrop')),
  });
};

async function both(label, opts, script) {
  const seen = {};
  {
    const b = await open(env, env.NEW, '/#cleanup', { rpc: rpc(opts.fail), signedIn: opts.signedIn, wallet: opts.wallet, worker: makeWorker(opts) });
    await b.page.waitForSelector('#panel-cleanup.active');
    const snaps = [];
    try {
      await script(b.page, async (tag) => snaps.push(await read(b.page, tag)));
    } catch (e) {
      console.log('   stopped; errors:', b.errors.join(' | '));
      throw e;
    }
    seen.new = {
      snaps,
      posts: b.calls.filter((c) => c.method === 'POST' && /cleanup|failed/.test(c.path)).map((c) => c.path + (c.path === '/api/swap/failed' ? '' : ' ' + JSON.stringify(c.body))),
      scans: b.calls.filter((c) => c.path === '/api/cleanup/scan').map((c) => c.search.replace(/wallet=\w+/, 'wallet=·')).join(' '),
      signed: await b.page.evaluate(() => (window.__wallet ? window.__wallet.signed : [])),
      errors: b.errors,
    };
    await b.close();
  }
  seen.saved = reference(label, seen.new);
  for (let i = 0; i < Math.max(seen.saved.snaps.length, seen.new.snaps.length); i++) {
    const o = seen.saved.snaps[i] || '';
    if ((opts.fixed || []).includes(o.split(' {')[0])) continue;
    if (!eq(label + ': ' + o.split(' {')[0] + ' as saved', seen.new.snaps[i], o) && process.env.SHOW) console.log('     saved:', o);
  }
  eq(label + ': scans as saved', seen.new.scans, seen.saved.scans);
  if (!eq(label + ': posts as saved', JSON.stringify(seen.new.posts), JSON.stringify(seen.saved.posts)) && process.env.SHOW) console.log('     saved:', JSON.stringify(seen.saved.posts));
  eq(label + ': transactions signed', seen.new.signed.length, seen.saved.signed.length);
  for (let i = 0; i < seen.saved.signed.length; i++) eq(label + ': transaction ' + (i + 1) + ' byte for byte the saved one', JSON.stringify(seen.new.signed[i]), JSON.stringify(seen.saved.signed[i]));
  eq(label + ': no page errors', seen.new.errors.join(' | '), '');
  return seen;
}

try {
  console.log('scanning');
  await both('no wallet', {}, async (page, s) => {
    await s('start');
    await page.click('#cl-scan');
    await s('sheet');
    await page.keyboard.press('Escape');
    await s('closed');
  });
  const failed = await both('scan fails', { wallet: true, scanError: true, fixed: ['failed'] }, async (page, s) => {
    await connect(page);
    await page.click('#cl-scan');
    await s('failed');
  });
  ok('scan fails: the new one says it', failed.new.snaps[0].includes('Could not read that wallet just now.'), failed.new.snaps[0]);

  // The answer to a scan names the wallet the fee goes to. A creator's site that
  // did not say whose it was had their fee sent to us.
  {
    const SITE = { slug: 'ripple', name: 'Ripple', handle: 'ripple', tagline: 'Waves', avatar: null, socials: [], topTabs: ['cleanup'], moreTabs: [], brand: null };
    const base = makeWorker({});
    const b = await open(env, env.NEW, '/c/ripple#cleanup', { wallet: true, rpc: rpc(), worker: (p, u, body) => (p === '/api/site' ? { site: SITE } : base(p, u, body)) });
    await b.page.waitForSelector('#panel-cleanup.active');
    await connect(b.page);
    await b.page.click('#cl-scan');
    await b.page.waitForSelector('#cl-results:not([hidden])');
    const asked = b.calls.filter((c) => c.path === '/api/cleanup/scan').map((c) => c.search);
    ok("a creator's site: the scan says whose site it is", asked.length === 1 && /&site=ripple(&|$)/.test(asked[0]), asked);
    await b.close();
  }

  console.log('looking around');
  await both('categories', { wallet: true }, async (page, s) => {
    await connect(page);
    await page.click('#cl-scan');
    await page.waitForSelector('#cl-results:not([hidden])');
    await s('scanned');
    for (const c of ['tok', 'nft', 'locked', 'rent']) {
      await page.click('.cl-tab[data-cat="' + c + '"]');
      await s('tab ' + c);
    }
    await page.click('#panel-cleanup .bk-back');
    await s('scan again');
  });
  await both('nothing to do', { wallet: true, scan: scanOf([]) }, async (page, s) => {
    await connect(page);
    await page.click('#cl-scan');
    await page.waitForSelector('#cl-results:not([hidden])');
    await s('empty wallet');
  });
  await both('only tokens', { wallet: true, scan: scanOf([HELD[0]]) }, async (page, s) => {
    await connect(page);
    await page.click('#cl-scan');
    await page.waitForSelector('#cl-results:not([hidden])');
    await s('opens on tokens');
  });

  console.log('closing empty accounts (two signatures), signed in');
  const closed = await both('close', { wallet: true, signedIn: true }, async (page, s) => {
    await connect(page);
    await page.click('#cl-scan');
    await page.waitForSelector('#cl-results:not([hidden])');
    await page.click('#cl-close-btn');
    await page.waitForFunction(() => /Closed 20/.test(document.querySelector('#cl-msg').textContent), null, { timeout: 15000 });
    await page.waitForTimeout(600);
    await s('closed');
  });
  ok('close: two transactions (18 + 2 accounts)', closed.new.signed.length === 2, closed.new.signed.length);

  console.log('unwrapping');
  const unwrapped = await both('unwrap', { wallet: true }, async (page, s) => {
    await connect(page);
    await page.click('#cl-scan');
    await page.waitForSelector('#cl-results:not([hidden])');
    await page.click('#cl-wsol-btn');
    await page.waitForFunction(() => /Unwrapped/.test(document.querySelector('#cl-msg').textContent), null, { timeout: 15000 });
    await s('unwrapped');
  });

  console.log('burning');
  const burned = await both('burn', { wallet: true, signedIn: true, fixed: ['picked again'] }, async (page, s) => {
    await connect(page);
    await page.click('#cl-scan');
    await page.waitForSelector('#cl-results:not([hidden])');
    await page.click('.cl-tab[data-cat="tok"]');
    await page.click('#cl-pane-tok .cl-selall');
    await s('all tokens');
    await page.click('#cl-pane-tok .cl-selall');
    await s('cleared');
    await page.click('#cl-toks .cl-row >> nth=1');
    await s('one unpriced');
    await page.click('.cl-tab[data-cat="nft"]');
    await page.click('#cl-nfts .cl-row >> nth=0');
    await s('plus an nft');
    await page.fill('#cl-confirm-input', 'burn it');
    await s('wrong word');
    await page.fill('#cl-confirm-input', ' burn ');
    await s('typed burn');
    await page.click('#cl-burn-btn');
    await page.waitForFunction(() => /Burned and closed/.test(document.querySelector('#cl-msg').textContent), null, { timeout: 15000 });
    await page.waitForTimeout(600);
    await s('burned');
    await page.click('.cl-tab[data-cat="tok"]');
    await page.click('#cl-toks .cl-row >> nth=0');
    await s('picked again');
  });
  // Deliberate fix: after a burn the old button kept "Signing 1 of 1…" for the next selection.
  const again = (who) => burned[who].snaps.find((x) => x.startsWith('picked again {'));
  ok('burn: the new one says "Burn and close"', again('new').includes('Burn and close') && !again('new').includes('Signing'), again('new'));

  console.log('a failed transaction');
  await both('fails on chain', { wallet: true, fail: true }, async (page, s) => {
    await connect(page);
    await page.click('#cl-scan');
    await page.waitForSelector('#cl-results:not([hidden])');
    await page.click('#cl-close-btn');
    await page.waitForFunction(() => document.querySelector('#cl-msg').className.includes('bad'), null, { timeout: 15000 });
    await s('failed');
  });
  {
    const b = await open(env, env.NEW, '/#cleanup', { wallet: true, rpc: rpc(true), worker: makeWorker({ fail: true }) });
    await connect(b.page);
    await b.page.click('#cl-scan');
    await b.page.waitForSelector('#cl-results:not([hidden])');
    await b.page.click('.cl-tab[data-cat="tok"]');
    await b.page.click('#cl-toks .cl-row >> nth=1');
    await b.page.fill('#cl-confirm-input', 'burn');
    await b.page.click('#cl-burn-btn');
    await b.page.waitForFunction(() => document.querySelector('#cl-msg').className.includes('bad'), null, { timeout: 15000 });
    await b.page.waitForTimeout(400);
    ok('a burn that fails: it does not say burned', !/Burned/.test(await b.page.innerText('#cl-msg')), await b.page.innerText('#cl-msg'));
    eq('a burn that fails: the button is itself again', await b.page.$eval('#cl-burn-btn', (e) => e.textContent.trim().replace(/ \d.*/, '')), 'Burn and close');
    if (!(await b.page.inputValue('#cl-confirm-input').catch(() => ''))) await b.page.fill('#cl-confirm-input', 'burn');
    ok('a burn that fails: and can be pressed again', !(await b.page.isDisabled('#cl-burn-btn')));
    eq('a burn that fails: one signature asked for', await b.page.evaluate(() => window.__wallet.signed.length), 1);
    await b.close();
  }

  // Cleanup and Portfolio are one menu entry now, so the way between them is
  // the switch rather than a trip back to the menu. Both halves keep their own
  // #hash, which is what makes links shared before the change still land.
  console.log('wallet manager: the two halves');
  {
    const b = await open(env, env.NEW, '/#cleanup', { worker: makeWorker({}) });
    await b.page.waitForSelector('#panel-cleanup.active');
    eq('wm: #cleanup opens on the cleanup side',
      await b.page.$eval('#panel-cleanup .wm-cleanup', (e) => e.className.includes('on')), true);
    await b.page.click('#panel-cleanup .wm-portfolio');
    await b.page.waitForSelector('#panel-portfolio.active', { timeout: 10000 });
    eq('wm: the switch moves to the portfolio half', await b.page.evaluate(() => location.hash), '#portfolio');
    eq('wm: and that half says so',
      await b.page.$eval('#panel-portfolio .bk-lead', (e) => e.textContent.trim()), 'Portfolio');
    // The switch you click on the way back is the one in the half you are on.
    await b.page.click('#panel-portfolio .wm-cleanup');
    await b.page.waitForSelector('#panel-cleanup.active', { timeout: 10000 });
    eq('wm: and back again', await b.page.evaluate(() => location.hash), '#cleanup');
    await b.close();
  }
  {
    const b = await open(env, env.NEW, '/#portfolio', { worker: makeWorker({}) });
    await b.page.waitForSelector('#panel-portfolio.active');
    eq('wm: #portfolio still opens its own half directly',
      await b.page.$eval('#panel-portfolio .wm-portfolio', (e) => e.className.includes('on')), true);
    await b.close();
  }

} finally {
  await env.stop();
}
done();
