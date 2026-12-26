// A creator's community page (#community): staking, backing and starting a
// takeover. Every transaction the page sends is taken apart here and checked
// against the program's own account order, because a wrong list only fails in
// somebody's wallet.
//
//   npm run build:static && node test/browser/next-community.test.mjs

import { createHash } from 'node:crypto';
import { PublicKey, VersionedTransaction } from '@solana/web3.js';
import { start, open, connect, ok, eq, done, WALLET } from './next-harness.mjs';

const PROGRAM = 'TakeoverVote1111111111111111111111111111111';
const MINT = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
const T22 = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';
const SYSTEM = '11111111111111111111111111111111';
const PROPOSER = '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU';
const TOKENS = 'So11111111111111111111111111111111111111112'; // stands in for their token account
const NOW = Date.now(), HOUR = 3600e3;
const hash = (s) => createHash('sha256').update(s).digest().subarray(0, 8);
const u64 = (n) => { const b = Buffer.alloc(8); b.writeBigUInt64LE(BigInt(n)); return b; };
const k = (x) => new PublicKey(x);
const pda = (...seeds) => PublicKey.findProgramAddressSync(seeds.map((s) => (typeof s === 'string' ? Buffer.from(s) : s)), k(PROGRAM))[0];
const POOL = pda('pool', k(MINT).toBuffer()), VAULT = pda('vault', k(MINT).toBuffer());
const STAKE = pda('stake', POOL.toBuffer(), k(WALLET).toBuffer());
const VOTE = (n) => pda('proposal', POOL.toBuffer(), u64(n)).toBase58();
const poolData = (count) => Buffer.concat([hash('account:Pool'), k(MINT).toBuffer(), u64(0), u64(count), u64(0), Buffer.from([1, 1])]);
const stakeData = (amount, backing) => Buffer.concat([hash('account:Stake'), POOL.toBuffer(), k(WALLET).toBuffer(), u64(amount),
  backing ? Buffer.concat([Buffer.from([1]), k(backing).toBuffer()]) : Buffer.from([0]), u64(0), Buffer.from([1]), Buffer.alloc(backing ? 0 : 32)]);
const M = 1_000_000n;
const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', CLASSIC = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', ATA = 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL';
const usdcOf = (who) => PublicKey.findProgramAddressSync([k(who).toBuffer(), k(CLASSIC).toBuffer(), k(USDC).toBuffer()], k(ATA))[0].toBase58();
const mySite = {
  slug: 'nova', name: 'Nova', handle: '@nova', tagline: '', avatar: null, socials: [], topTabs: ['links'], moreTabs: [], brand: null, domain: null,
  status: 'live', split: { usdc: 99, token: 0, platform: 1 }, hours: null, ownerWallet: WALLET, payoutWallet: null, payoutChange: null,
  paymentsPaused: false, payoutDisputed: false, createdAt: 1,
};
const QUIET = {
  '/api/launch/features': { features: [], fonts: [], socials: [{ id: 'x', name: 'X (Twitter)' }, { id: 'storefun', name: 'Store.fun shop' }] },
  '/api/site/services': { services: [] },
  '/api/site/attention': { items: [], paymentsPaused: false, payoutDisputed: false, payoutChange: null },
  '/api/site/earnings': {
    month: '2026-12', tz: 'UTC', total: 0, payments: 0, ownedSince: null, ourCut: 0, ourCutPct: 1,
    lines: [{ id: 'bookings', name: 'Bookings', usd: 0, count: 0, unit: 'paid' }],
    notCounted: [{ id: 'swaps', why: 'already paid straight to your wallet' }],
  },
};

function world({ pool = true, staked = null, backing = null, held = 40_000n * M, votes = [], past = [], ...more } = {}) {
  const w = { pool, staked, backing, held, checks: 0, moved: 0, added: [], told: [], refuse: null, ...more };
  w.answer = {
    live: true, program: PROGRAM, startFrom: NOW - HOUR,
    token: { mint: MINT, symbol: 'NOVA', decimals: 6, supply: String(99_000_000n * M), program: T22 },
    pool: { staked: String(200_000n * M), proposals: 2 },
    votes: votes.map((v) => ({ address: VOTE(v.index), proposer: PROPOSER, endsAt: NOW + 52 * HOUR + 60e3, won: false, yes: '0', ...v })), past, ...more.answer,
  };
  w.worker = (p, url, body) => {
    if (p === '/api/site') return { site: { slug: 'nova', name: 'Nova', topTabs: ['book'], moreTabs: [], socials: [], brand: null, community: w.community !== false } };
    if (p === '/api/takeover') return w.refuse ? { status: 503, body: { error: w.refuse } } : w.answer;
    if (p === '/api/takeover/check') { w.checks++; return { ok: true, moved: 1 }; }
    if (p === '/api/takeover/token') { w.added.push(body); w.answer = { ...w.answer, ...w.after }; return { ok: true }; }
    if (p === '/api/takeover/refunds') return { refunds: w.owed || [] };
    if (p === '/api/takeover/refunds/returned') {
      w.told.push(body);
      if (w.slow) { w.slow = false; return { status: 409, body: { error: 'that payment is not showing yet. Try again in a minute.', wait: true } }; }
      w.owed = w.owed.filter((r) => r.ref !== body.ref); return { ok: true };
    }
    if (p === '/api/site/mine') return { sites: w.sites || [mySite] };
    return QUIET[p];
  };
  const acc = (data) => ({ context: { slot: 1 }, value: data && { owner: PROGRAM, lamports: 1, executable: false, rentEpoch: 0, data: [data.toString('base64'), 'base64'] } });
  w.rpc = (method, params) => {
    if (method === 'getAccountInfo') {
      if (params[0] === usdcOf(WALLET) || (params[0] === usdcOf(PROPOSER) && w.buyerHasUsdc !== false)) return acc(Buffer.alloc(165));
      if (params[0] === POOL.toBase58()) return acc(w.pool ? poolData(2) : null);
      if (params[0] === STAKE.toBase58()) return acc(w.staked === null ? null : stakeData(w.staked, w.backing));
      return acc(null);
    }
    if (method === 'getTokenAccountsByOwner') {
      const one = (pubkey, amount) => ({ pubkey, account: { owner: T22, lamports: 1, executable: false, rentEpoch: 0, data: { program: 'spl-token-2022', space: 170, parsed: { type: 'account', info: { tokenAmount: { amount: String(amount), decimals: 6, uiAmount: 1, uiAmountString: '1' } } } } } });
      return { context: { slot: 1 }, value: w.held === null ? [] : [one(PROPOSER, 5n), one(TOKENS, w.held)] };
    }
    if (method === 'getLatestBlockhash') return { context: { slot: 1 }, value: { blockhash: MINT, lastValidBlockHeight: 100 } };
    if (method === 'getSignatureStatuses') return { context: { slot: 1 }, value: [{ slot: 1, confirmations: 1, err: null, confirmationStatus: 'confirmed' }] };
    if (method === 'getBlockHeight') return 1;
    return null;
  };
  return w;
}
const NAMES = Object.fromEntries(['open_pool', 'open_stake', 'stake', 'unstake', 'propose', 'back', 'unback', 'settle'].map((n) => [hash('global:' + n).toString('hex'), n]));
/** What was signed, as `name(accounts with s and w) data`. */
async function sent(b) {
  const all = await b.page.evaluate(() => window.__wallet.signed);
  const m = VersionedTransaction.deserialize(Uint8Array.from(all.at(-1))).message;
  return m.compiledInstructions.map((i) => {
    const d = Buffer.from(i.data), at = m.staticAccountKeys[i.programIdIndex].toBase58();
    return { program: at, name: at === PROGRAM ? NAMES[d.subarray(0, 8).toString('hex')] : at, data: d.subarray(at === PROGRAM ? 8 : 0).toString('hex'), keys: [...i.accountKeyIndexes].map((x) => m.staticAccountKeys[x].toBase58()) };
  });
}
const names = (l) => l.map((x) => x.name).join();
const list = (...a) => a.map(String).join();

const env = await start();
const at = async (w, opts = {}) => {
  const b = await open(env, env.NEW, '/#community', { wallet: true, worker: w.worker, rpc: w.rpc, viewport: { width: 390, height: 844 }, before: (p) => p.addInitScript(() => history.replaceState(null, '', '/c/nova' + location.hash)), ...opts });
  await b.page.locator('.co').waitFor();
  return b;
};
const btn = (b, name) => b.page.locator('.co').getByRole('button', { name, exact: true });
const said = (b, t) => b.page.locator('.co-said', { hasText: t }).waitFor();
const fits = (b) => b.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const small = (b) => b.page.locator('.co button, .co-days label').evaluateAll((l) => l.filter((x) => x.offsetHeight < 44).map((x) => x.textContent).join());
const near = { index: 0, yes: String(119_999n * M) };

try {
  {
    const w = world({ staked: 150_000n * M, votes: [near, { index: 1, yes: '0' }], past: [{ address: 'x', wallet: PROPOSER, passedAt: NOW - 24 * HOUR }] });
    const b = await at(w);
    await b.page.locator('.co h1', { hasText: '$NOVA community' }).waitFor();
    ok('anyone can read it with no wallet', (await b.page.locator('.co').innerText()).includes('2 days and 4 hours left'));
    ok('and is asked to connect before voting', await btn(b, 'Connect a wallet to back it').count() === 2);
    await connect(b.page);
    await btn(b, 'Stake more').waitFor();
    const t = await b.page.locator('.co').innerText();
    for (const x of ['150,000 $NOVA', '40,000 $NOVA', '990,000 $NOVA', '59% of staked', 'At 69% it passes right away', 'even if the vote fails', 'only ever go back to your wallet', 'won the vote on', 'details are not shared']) ok('it says ' + x, t.includes(x), t);
    ok('it fits a phone', await fits(b));
    eq('nothing floats over the buttons', await b.page.locator('#powered').count(), 0);
    eq('everything is big enough to tap', await small(b), '');
    ok('a vote costs more than they hold, so it cannot start', await btn(b, 'Burn and start a 7-day vote').isDisabled());
    if (process.env.SHOT) {
      await b.page.screenshot({ path: process.env.SHOT + '-phone.png', fullPage: true });
      await b.page.setViewportSize({ width: 1100, height: 1000 }); await b.page.waitForTimeout(300);
      await b.page.screenshot({ path: process.env.SHOT + '-desktop.png', fullPage: true });
    }
    await btn(b, 'Back this takeover').first().click();
    await said(b, 'Your stake is behind it');
    const s = await sent(b);
    eq('backing sends one thing', names(s), 'back');
    eq('to the accounts the program wants', list(...s[0].keys), list(WALLET, POOL, STAKE, VOTE(0)));
    eq('no page errors', b.errors.join(), '');
    await b.close();
  }
  {
    const w = world({ staked: 10n * M, backing: VOTE(0), votes: [near, { index: 1 }] });
    const b = await at(w); await connect(b.page);
    await btn(b, 'Take back my vote').waitFor();
    ok('moving a vote is said first', (await b.page.locator('.co').innerText()).includes('moves your vote here'));
    await btn(b, 'Back this takeover').click(); await said(b, 'behind it');
    let s = await sent(b);
    eq('switching takes the old vote back in the same go', s.map((x) => x.name + x.keys[3]).join(), 'unback' + VOTE(0) + ',back' + VOTE(1));
    await btn(b, 'Take back my vote').click(); await said(b, 'back with you');
    s = await sent(b); eq('taking it back', names(s) + s[0].keys[3], 'unback' + VOTE(0));

    await btn(b, 'Stake more').click();
    const box = b.page.getByLabel('How much to stake');
    for (const bad of ['0', 'abc', '1.2345678', '-1', '40001']) { await box.fill(bad); ok(bad + ' cannot be staked', await b.page.locator('.co form button.go').isDisabled()); }
    await box.fill('1,234.5'); await btn(b, 'Stake 1,234.5 $NOVA').click(); await said(b, 'Staked');
    s = await sent(b);
    eq('staking', names(s), 'stake');
    eq('the exact amount', s[0].data, u64(1_234_500_000).toString('hex'));
    eq('from the fullest account, with the vote it is behind', list(...s[0].keys), list(WALLET, POOL, STAKE, MINT, VAULT, TOKENS, VOTE(0), T22));
    await btn(b, 'Unstake').click(); await btn(b, 'All').click();
    eq('all is all of it', await b.page.getByLabel('How much to unstake').inputValue(), '10');
    await b.page.locator('.co form button.go').click(); await said(b, 'back in your wallet');
    s = await sent(b); eq('unstaking', names(s) + s[0].data + s[0].keys[6], 'unstake' + u64(10n * M).toString('hex') + VOTE(0));
    await b.close();
  }
  {
    const w = world({ pool: false, held: 990_000n * M, answer: { pool: null } });
    const b = await at(w); await connect(b.page);
    ok('no votes is said', (await b.page.locator('.co').innerText()).includes('No takeover right now'));
    ok('nothing staked, nothing to take out', await btn(b, 'Unstake').isDisabled());
    await btn(b, 'Stake').click(); await btn(b, 'All').click(); await b.page.locator('.co form button.go').click(); await said(b, 'Staked');
    let s = await sent(b);
    eq('the first ever stake opens what it needs', names(s), 'open_pool,open_stake,stake');
    eq('the pool', list(...s[0].keys), list(WALLET, MINT, POOL, VAULT, T22, SYSTEM));
    eq('their stake', list(...s[1].keys), list(WALLET, POOL, STAKE, SYSTEM));
    eq('and says there is no vote', s[2].keys[6], PROGRAM);
    await b.page.getByRole('radio', { name: '30 days' }).check();
    await btn(b, 'Burn and start a 30-day vote').click(); await said(b, 'Your takeover is open');
    s = await sent(b);
    eq('starting a vote', names(s), 'open_pool,propose');
    eq('for 30 days', s[1].data, '1e');
    eq('with the first number', list(...s[1].keys), list(WALLET, POOL, MINT, TOKENS, VOTE(0), T22, SYSTEM));
    w.pool = true;
    await btn(b, 'Burn and start a 30-day vote').click(); await said(b, 'Your takeover is open');
    s = await sent(b); eq('the next takes the next number, read fresh', names(s) + s[0].keys[4], 'propose' + VOTE(2));
    await b.close();
  }
  {
    const w = world({ held: null, votes: [{ index: 0, yes: String(150_000n * M), won: true }] });
    const b = await at(w); await connect(b.page);
    ok('at the line it says it has not passed yet', (await b.page.locator('.co').innerText()).includes('hasn’t passed until somebody records it'));
    await btn(b, 'Finish this takeover').click(); await said(b, 'Recorded');
    const s = await sent(b);
    eq('somebody holding none of it can finish it', names(s) + list(...s[0].keys), 'settle' + list(POOL, VOTE(0)));
    for (let i = 0; i < 30 && !w.checks; i++) await b.page.waitForTimeout(500);
    eq('and the site is asked to look', w.checks, 1);
    await b.close();
  }
  {
    const early = await at(world({ held: 990_000n * M, answer: { startFrom: NOW + 5 * 60e3 } })); await connect(early.page);
    await early.page.getByText('990,000 $NOVA').nth(1).waitFor();
    ok('and the button waits too', await btn(early, 'Burn and start a 7-day vote').isDisabled());
    await early.close();
    const w = world({ held: null, staked: 5n * M, answer: { startFrom: NOW + 5 * 60e3 } });
    const b = await at(w); await connect(b.page);
    ok('too soon after the rules, no vote can be burned for', /Votes open in \d minutes/.test(await b.page.locator('.co').innerText()));
    await btn(b, 'Unstake').click(); await btn(b, 'All').click(); await b.page.locator('.co form button.go').click(); await said(b, 'back in your wallet');
    const s = await sent(b);
    ok('unstaking with no account left makes one', s.length === 2 && s[0].program.startsWith('ATokenG') && s[0].keys[1] === s[1].keys[5], s);
    await b.page.evaluate(() => { window.__wallet.wallet.features['solana:signAndSendTransaction'].signAndSendTransaction = async () => { throw new Error('User rejected the request'); }; });
    await btn(b, 'Unstake').click(); await btn(b, 'All').click(); await b.page.locator('.co form button.go').click();
    await b.page.getByText('You cancelled it in your wallet').waitFor();
    ok('saying no in the wallet is said back', true);
    await b.close();
  }
  {
    const w = world(); w.refuse = 'could not read the vote just now. Try again in a minute.';
    const b = await at(w);
    await b.page.getByText('could not read the vote').waitFor(); w.refuse = null;
    await btn(b, 'Try again').click(); await b.page.locator('.co h1').waitFor();
    ok('a failed read can be tried again', true);
    await b.close();
    const off = await open(env, env.NEW, '/#community', { worker: world({ community: false }).worker, before: (p) => p.addInitScript(() => history.replaceState(null, '', '/c/nova' + location.hash)) });
    await off.page.waitForTimeout(800);
    eq('a site with no token has no such page', await off.page.locator('.co').count(), 0);
    await off.close();
    const own = await open(env, env.NEW, '/#community', {});
    await own.page.waitForTimeout(800);
    eq('nor does solquicks.com', await own.page.locator('.co').count(), 0);
    await own.close();
  }
  {
    const full = world().answer;
    const w = world({ answer: { token: null } }); w.after = { token: full.token };
    const b = await open(env, env.NEW, '/#dashboard', { wallet: true, signedIn: true, worker: w.worker, rpc: w.rpc, viewport: { width: 390, height: 844 } });
    const c = b.page.locator('.cd-take'); await c.waitFor();
    ok('the owner is told a vote can pass right away', (await c.innerText()).includes('one holder can pass a vote right away'));
    const add = c.getByRole('button', { name: 'Add token for good' });
    await c.getByLabel('Token address').fill(MINT);
    ok('not without agreeing', await add.isDisabled());
    await c.getByLabel(/I accept these rules/).check();
    if (process.env.SHOT) await c.screenshot({ path: process.env.SHOT + '-rules.png' });
    await add.click(); await b.page.getByText('$NOVA holders can vote').waitFor();
    eq('what is sent', JSON.stringify(w.added), JSON.stringify([{ site: 'nova', mint: MINT, rules: '2026-12-26' }]));
    await b.close();
    const off = await open(env, env.NEW, '/#dashboard', { wallet: true, signedIn: true, worker: world({ answer: { live: false } }).worker });
    await off.page.locator('.cd-site').waitFor(); await off.page.waitForTimeout(500);
    eq('nothing about it while takeovers are off', await off.page.locator('.cd-take').count() + await off.page.getByText('Community takeover').count(), 0);
    await off.close();
  }
  {
    const owe = (ref, more) => ({ ref, kind: 'booking', site: 'nova', owner: WALLET, paidTo: WALLET, buyer: PROPOSER, usdc: 198_000_000, since: NOW, name: 'Zed', contact: '@zed', ...more });
    const w = world({ answer: { live: false } });
    w.sites = []; w.slow = true; w.buyerHasUsdc = false;
    w.owed = [owe('BK-1'), owe('PACK-2', { kind: 'bundle', name: null, usdc: 594_000_001 }), owe('BK-3', { owner: PROPOSER, paidTo: PROPOSER })];
    const b = await open(env, env.NEW, '/#dashboard', { wallet: true, signedIn: true, worker: w.worker, rpc: w.rpc, viewport: { width: 390, height: 844 } });
    const c = b.page.locator('.cd-refunds'); await c.waitFor();
    const words = await c.innerText();
    ok('somebody with no site left still sees what they owe', words.includes('$990.000001 USDC') && words.includes('$198.00 to Zed') && words.includes('@zed'), words);
    ok('it fits a phone', await fits(b));
    eq('with no wallet connected it offers to connect one', await c.getByRole('button', { name: 'Connect wallet' }).count(), 3);
    await connect(b.page);
    const go = c.getByRole('button', { name: 'Send refund' }); await go.first().waitFor();
    eq('not from a wallet nobody paid', [await go.nth(0).isDisabled(), await go.nth(2).isDisabled()].join(), 'false,true');
    if (process.env.SHOT) await c.screenshot({ path: process.env.SHOT + '-refunds.png' });
    await go.nth(0).click(); await c.getByText('not showing yet').waitFor();
    const tx = await sent(b);
    eq('it opens the customer’s USDC account if they closed it, then pays', names(tx), [ATA, CLASSIC].join());
    eq('the exact amount', tx[1].data, '0c' + u64(198_000_000).toString('hex') + '06');
    eq('from them to the customer', list(...tx[1].keys), list(usdcOf(WALLET), USDC, usdcOf(PROPOSER), WALLET));
    const signed = await b.page.evaluate(() => window.__wallet.signed.length);
    await b.page.reload(); await c.getByRole('button', { name: 'Check payment' }).click();
    await c.getByText('BK-1').waitFor({ state: 'detached' });
    eq('coming back checks that payment and never sends another', await b.page.evaluate(() => window.__wallet.signed.length), 0);
    ok('the same payment both times', w.told.length === 2 && w.told[0].signature && w.told[0].signature === w.told[1].signature && signed === 1, JSON.stringify(w.told));
    await b.close();
    const odd = world(); odd.owed = undefined;
    const plain = odd.worker; let reads = 0;
    odd.worker = (p, ...a) => { if (p !== '/api/takeover/refunds') return plain(p, ...a); reads++; return {}; };
    const home = await open(env, env.NEW, '/', { wallet: true, signedIn: true, worker: odd.worker });
    await home.page.waitForTimeout(800);
    eq('it is only asked for on the dashboard', reads, 0);
    await home.page.evaluate(() => { location.hash = 'dashboard'; }); await home.page.locator('.cd-site').waitFor(); await home.page.waitForTimeout(300);
    ok('and an answer with no list breaks nothing', reads > 0 && await home.page.isVisible('#wallet-chip'), reads);
    await home.close();
    const none = await open(env, env.NEW, '/#dashboard', { wallet: true, signedIn: true, worker: world().worker });
    await none.page.locator('.cd-site').waitFor(); await none.page.waitForTimeout(500);
    eq('nothing is shown to everybody else', await none.page.locator('.cd-refunds').count(), 0);
    await none.close();
  }
} finally { await env.stop(); }
done();
