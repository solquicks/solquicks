// Feature 9 (Moon Rangers on-chain staking, ?devnet=1): pick Rangers, stake
// them through the program, then unstake. Old page vs new build: the screens,
// the alerts, and every transaction handed to the wallet, byte for byte.
// Nothing is sent; the RPC is stubbed and the test wallet only records.
//
//   npm run build:static && node test/browser/next-feature9.test.mjs

import { start, open, connect, text, ok, eq, done } from './next-harness.mjs';

const env = await start();
const NOW = Date.now();
const DAY = 86400000;
// Real 32-byte keys, so the program addresses derive the way they would on chain.
const MINTS = ['DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN', '7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr'];
const TREASURY = 'Vote111111111111111111111111111111111111111';
const BLOCKHASH = 'EkSnNWid2cvwEVnVx9aBqawnmiCNiDgp3gUdkDPTKN1N';

// The on-chain config: 8-byte discriminator, admin, then the treasury.
const bs58 = (await import('bs58')).default;
const configData = Buffer.concat([Buffer.alloc(8, 7), Buffer.alloc(32, 9), Buffer.from(bs58.decode(TREASURY)), Buffer.alloc(16)]).toString('base64');

const rpc = (failMint) => (m, params) => {
  if (m === 'searchAssets') return { total: 3, items: [] };
  if (m === 'getAccountInfo') return { context: { slot: 1 }, value: { data: [configData, 'base64'], executable: false, lamports: 1e6, owner: 'DSWFRcF4Ky9Nw7RQUUa2M9nnXD4kRrbYGjegF7dyJ9B5', rentEpoch: 0, space: 88 } };
  if (m === 'getLatestBlockhash') return { context: { slot: 1 }, value: { blockhash: BLOCKHASH, lastValidBlockHeight: 1000 } };
  if (m === 'getSignatureStatuses') return { context: { slot: 1 }, value: (params[0] || []).map(() => ({ slot: 1, confirmations: null, err: failMint ? { InstructionError: [0, { Custom: 6001 }] } : null, confirmationStatus: 'confirmed' })) };
  if (m === 'getBlockHeight') return 10;
  return null;
};

const worker = (p) => {
  if (p === '/api/rangers') return { verified: true, rangers: MINTS.map((m, i) => ({ mint: m, name: 'Ranger ' + (i + 1), image: '' })), staked: [], stakedAt: {}, feeLamports: 0 };
  if (p === '/api/me') return { player: { points: 500, total: 500, log: [], stake: { staked: false, since: 0, count: 0, accrued: 0 } } };
  if (p === '/api/mission') return { standing: null };
  if (p === '/api/analytics') return { error: 'down' };
};

async function run(base, failMint) {
  const dialogs = [];
  const b = await open(env, base, '/?devnet=1#moon', { signedIn: true, wallet: true, rpc: rpc(failMint), worker });
  b.page.on('dialog', (d) => { dialogs.push(d.message().replace(/tx\/\w+/, 'tx/·')); void d.accept(); });
  await b.page.waitForSelector('#panel-moon.active');
  await connect(b.page);
  await b.page.waitForSelector('#moon-picker:not([hidden])');
  await b.page.waitForTimeout(500);
  const r = [];
  const snap = async (tag) => r.push(tag + ' ' + JSON.stringify({ devnet: await b.page.$eval('#moon-devnet', (e) => !e.hidden), cards: await b.page.$$eval('#rg-grid .rg-card', (e) => e.map((x) => x.className).join(',')), status: await text(b.page, '#moon-stake-status') }));
  await snap('start');
  await b.page.click('#rg-grid .rg-card >> nth=2'); // leave two picked
  await b.page.click('#moon-stake-btn');
  await b.page.waitForFunction(() => window.__wallet.signed.length >= 2, null, { timeout: 15000 }).catch(() => {});
  await b.page.waitForTimeout(800);
  await snap('staked two');
  if (!failMint) {
    await b.page.click('#rg-selall').catch(() => {});
    await b.page.click('#rg-selall').catch(() => {});
    await b.page.click('#moon-stake-btn');
    await b.page.waitForFunction(() => window.__wallet.signed.length >= 4, null, { timeout: 15000 }).catch(() => {});
    await b.page.waitForTimeout(800);
    await snap('unstaked');
  }
  const signed = await b.page.evaluate(() => window.__wallet.signed);
  const posts = b.calls.filter((c) => c.method === 'POST').map((c) => c.path);
  const errors = b.errors;
  await b.close();
  return { r, dialogs, signed, posts, errors };
}

try {
  for (const failMint of [false, true]) {
    const label = failMint ? 'a failed transaction' : 'stake then unstake';
    console.log(label);
    const old = await run(env.OLD, failMint);
    const neu = await run(env.NEW, failMint);
    // Deliberate fix: when every transaction failed, the old page left "Staking 2 of 2…" up for good.
    if (failMint) {
      ok(label + ': the old page left a stale "Staking 2 of 2…"', old.r[1].includes('Staking 2 of 2'), old.r[1]);
      ok(label + ': status goes back to ready', neu.r[1].includes('"status":"Ready to stake"'), neu.r[1]);
      old.r[1] = old.r[1].replace('Staking 2 of 2…', 'Ready to stake');
    }
    for (let i = 0; i < old.r.length; i++) if (!eq(label + ': ' + old.r[i].split(' ')[0] + ' same as old', neu.r[i], old.r[i]) && process.env.SHOW) console.log('     old:', old.r[i]);
    eq(label + ': alerts same as old', JSON.stringify(neu.dialogs), JSON.stringify(old.dialogs));
    eq(label + ': transactions signed', neu.signed.length + '/' + old.signed.length, failMint ? '2/2' : '4/4');
    for (let i = 0; i < old.signed.length; i++) eq(label + ': transaction ' + (i + 1) + ' byte for byte the old one', JSON.stringify(neu.signed[i]), JSON.stringify(old.signed[i]));
    eq(label + ': no off-chain stake calls on devnet', neu.posts.filter((p) => /stake/.test(p)).join(','), '');
    eq(label + ': no page errors', neu.errors.join(' | '), '');
    if (process.env.TX_OUT && !failMint) (await import('node:fs')).writeFileSync(process.env.TX_OUT, JSON.stringify(Object.fromEntries(old.signed.map((t, i) => [['stake1', 'stake2', 'unstake1', 'unstake2'][i], { old: t, new: neu.signed[i] }]))));
    ok(label + ': something was asked of the wallet', neu.signed.length > 0);
  }
} finally {
  await env.stop();
}
done();
