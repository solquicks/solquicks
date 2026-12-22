// Feature 10 (Fox Points top-ups): the packs card on the Store tab, buying a
// pack (sign-in first, errors), the payment screen it hands off to on the Book
// tab, and the USDC transaction the wallet is asked to sign — old page vs new
// build, byte for byte. Nothing is sent.
//
//   npm run build:static && node test/browser/next-feature10.test.mjs

import { start, open, connect, ok, eq, done } from './next-harness.mjs';

const env = await start();
const NOW = Date.now();
const PAY_TO = 'Vote111111111111111111111111111111111111111';
const REFERENCE = 'SysvarRent111111111111111111111111111111111';
const BLOCKHASH = 'EkSnNWid2cvwEVnVx9aBqawnmiCNiDgp3gUdkDPTKN1N';
const PACKS = { packs: [{ usd: 5, points: 500 }, { usd: 20, points: 2200, bonusPct: 10 }, { usd: 50, points: 6000, bonusPct: 20 }], note: 'Points are a score, not money. No refunds.' };

const rpc = (m) => {
  if (m === 'getAccountInfo') return { context: { slot: 1 }, value: { data: ['', 'base64'], executable: false, lamports: 2039280, owner: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', rentEpoch: 0, space: 165 } };
  if (m === 'getLatestBlockhash') return { context: { slot: 1 }, value: { blockhash: BLOCKHASH, lastValidBlockHeight: 1000 } };
  if (m === 'getSignatureStatuses') return { context: { slot: 1 }, value: [{ slot: 1, confirmations: null, err: null, confirmationStatus: 'confirmed' }] };
  if (m === 'getBlockHeight') return 10;
  return null;
};

const makeWorker = (opts = {}) => (p, url, body) => {
  if (p === '/api/points/packs') return opts.packs === undefined ? PACKS : opts.packs;
  if (p === '/api/points/buy') return opts.buyError ? { error: opts.buyError } : { ref: 'PTS-' + body.usd, points: body.usd === 20 ? 2200 : 500, totalUsd: body.usd, usdc: body.usd * 1e6, payTo: PAY_TO, reference: REFERENCE, holdUntil: NOW + 20 * 60000, serverNow: NOW };
  if (p === '/api/points/confirm') return { ok: true };
  if (p === '/api/me') return { player: { points: 2700, total: 2700, log: [] } };
};

const read = async (page, tag) => {
  await page.waitForTimeout(400);
  return tag + ' ' + JSON.stringify({
    // No spaces: a card on a closed tab has no layout, so innerText falls back to the raw text.
    card: await page.$eval('#pts-card', (e) => (e.hidden ? 'hidden' : e.innerText.replace(/\s+/g, ''))),
    tab: await page.$eval('.panel.active', (e) => e.id),
    book: await page.$eval('#panel-book', (e) => (e.classList.contains('active') ? e.innerText.replace(/^Services\s+Contact\s+/, '').replace(/held \d+:\d\d/, 'held ·').replace(/\s+/g, ' ').trim() : '')),
    modal: !!(await page.$('#wm-backdrop')),
  });
};

async function both(label, opts, script) {
  const seen = {};
  for (const [who, base] of [['old', env.OLD], ['new', env.NEW]]) {
    const b = await open(env, base, '/#store', { rpc, signedIn: opts.signedIn, wallet: opts.wallet, worker: makeWorker(opts) });
    await b.page.waitForSelector('#panel-store.active');
    await b.page.waitForTimeout(400);
    const snaps = [];
    try {
      await script(b.page, async (tag) => snaps.push(await read(b.page, tag)));
    } catch (e) {
      console.log('   [' + who + '] ' + label + ' stopped; errors:', b.errors.join(' | ').slice(0, 1500));
      throw e;
    }
    seen[who] = {
      snaps,
      gets: b.calls.filter((c) => c.path === '/api/points/packs').map((c) => (c.auth ? 'auth' : 'anon')).join(','),
      posts: b.calls.filter((c) => c.method === 'POST' && /points/.test(c.path)).map((c) => c.path + ' ' + JSON.stringify(c.body)),
      signed: await b.page.evaluate(() => window.__wallet ? window.__wallet.signed : []),
      errors: b.errors,
    };
    await b.close();
  }
  for (let i = 0; i < seen.old.snaps.length; i++) {
    const o = seen.old.snaps[i];
    if ((opts.fixed || []).includes(o.split(' {')[0])) continue;
    if (!eq(label + ': ' + o.split(' {')[0] + ' same as old', seen.new.snaps[i], o) && process.env.SHOW) console.log('     old:', o);
  }
  // The old page fetched the packs twice when it opened on #store; once is enough.
  eq(label + ': pack requests same as old (less its duplicate on landing)', seen.new.gets, seen.old.gets.replace(/^(\w+),\1/, '$1')) || console.log('     old:', seen.old.gets);
  eq(label + ': posts same as old', JSON.stringify(seen.new.posts), JSON.stringify(seen.old.posts));
  eq(label + ': no page errors', seen.new.errors.join(' | '), '');
  return seen;
}

try {
  console.log('the packs card');
  await both('signed out', {}, async (page, s) => { await s('card'); });
  await both('no packs', { packs: { packs: [] } }, async (page, s) => { await s('card'); });
  await both('packs down', { packs: { error: 'down' } }, async (page, s) => { await s('card'); });
  await both('reopened', {}, async (page, s) => {
    await page.click('.tab-btn[data-tab="leaderboard"], [data-tab="leaderboard"]').catch(() => page.evaluate(() => { location.hash = '#leaderboard'; }));
    await page.waitForTimeout(300);
    await page.evaluate(() => { location.hash = '#store'; });
    await s('again');
  });

  console.log('buying');
  // Deliberate fix: the old page said "Connect a wallet first" the moment the sheet opened,
  // while the person was still choosing a wallet. The new one waits until the sheet is closed.
  const closes = await both('signed out, closes the sheet', { fixed: ['sheet open'] }, async (page, s) => {
    await page.click('.pts-pack >> nth=0');
    await s('sheet open');
    await page.keyboard.press('Escape');
    await s('told to connect');
  });
  ok('sheet open: the old page already said it had failed', closes.old.snaps[0].includes('Connectawalletfirst'));
  ok('sheet open: the new one says nothing yet', !closes.new.snaps[0].includes('Connectawalletfirst') && closes.new.snaps[0].includes('"modal":true'), closes.new.snaps[0]);
  await both('buy refused', { signedIn: true, wallet: true, buyError: 'Top-ups are paused.' }, async (page, s) => {
    await connect(page);
    await page.click('.pts-pack >> nth=1');
    await s('refused');
  });
  const paid = await both('pay with the wallet', { signedIn: true, wallet: true }, async (page, s) => {
    await connect(page);
    await page.click('.pts-pack >> nth=1');
    await page.waitForSelector('#pay-wallet');
    await s('payment screen');
    await page.click('#pay-wallet');
    await page.waitForSelector('.bk-done', { timeout: 15000 });
    await s('credited');
    await page.click('#panel-book button:has-text("See your points")');
    await s('points tab');
  });
  eq('pay with the wallet: one transaction each', paid.new.signed.length + '/' + paid.old.signed.length, '1/1');
  eq('pay with the wallet: the USDC transaction is byte for byte the old one', JSON.stringify(paid.new.signed), JSON.stringify(paid.old.signed));
  ok('pay with the wallet: it moves 20 USDC', paid.new.signed[0] && Buffer.from(paid.new.signed[0]).includes(Buffer.from([12, ...new Uint8Array(new BigUint64Array([20000000n]).buffer), 6])));
  ok('pay with the wallet: confirmed with the reference', paid.new.posts.includes('/api/points/confirm {"ref":"PTS-20","signature":"' + 'x'.repeat(0)) || paid.new.posts.some((p) => p.startsWith('/api/points/confirm {"ref":"PTS-20"')), paid.new.posts);
  if (process.env.TX_OUT) (await import('node:fs')).writeFileSync(process.env.TX_OUT, JSON.stringify({ pointsTopUp: { old: paid.old.signed[0], new: paid.new.signed[0] } }));
} finally {
  await env.stop();
}
done();
