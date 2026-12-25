// Wallet behaviour the old suite checked through the old page's globals, here
// checked through the page itself, checked against the answers saved in reference/:
//  - the connect sheet lists a wallet once, even when it also sets window.solana
//  - a wallet that goes quiet (locks, reports no accounts) ends the connection
//    but stays remembered, so a reload reconnects
//  - bot protection on the swap starts off on a phone and on on a desktop
//
//   npm run build:static && node test/browser/next-wallet.test.mjs

import { start, open, connect, ok, eq, done } from './next-harness.mjs';
import { reference } from './reference.mjs';

const env = await start();

// Real wallets also set window.solana (the same wallet, with no name of its own).
const extras = () => {
  window.solana = { isTestWallet: true, connect: async () => ({}) };
  Object.defineProperty(window.solana, 'name', { value: undefined });
};

// Just enough of the Worker for a SOL → USDC quote, so the swap details (and
// the bot-protection toggle in them) are drawn.
const SOL = { mint: 'So11111111111111111111111111111111111111112', symbol: 'SOL', name: 'Solana', decimals: 9, icon: null };
const USDC = { mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', symbol: 'USDC', name: 'USD Coin', decimals: 6, icon: null };
const swapWorker = (p, url) => {
  const q = url.searchParams;
  if (p === '/api/swap/tokens') return { tokens: [SOL, USDC] };
  if (p === '/api/swap/prices') return { prices: { [SOL.mint]: 150, [USDC.mint]: 1 } };
  if (p === '/api/swap/quote') {
    const amount = Number(q.get('amount'));
    const out = Math.floor((amount / 1e9) * 150 * 0.997 * 1e6);
    return {
      quote: { inputMint: SOL.mint, outputMint: USDC.mint, inAmount: String(amount), outAmount: String(out), otherAmountThreshold: String(Math.floor(out * 0.995)), priceImpactPct: '0.0012', slippageBps: 50, swapUsdValue: String((amount / 1e9) * 150), platformFee: { amount: '1', feeBps: 20 }, routePlan: [{ swapInfo: { label: 'Raydium' }, percent: 100 }] },
      feeMint: USDC.mint, feeBps: 20, fullFeeBps: 20, holder: false, tier: null, autoSlippage: true, slippageBps: 50,
    };
  }
};

const seen = { new: {} };
try {
  {
    const b = await open(env, env.NEW, '/', { wallet: true, init: extras });
    await b.page.click('#wallet-chip');
    await b.page.waitForSelector('.wm-option');
    seen.new.offered = await b.page.$$eval('.wm-option', (els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
    await b.page.click('.wm-option:has-text("Test Wallet")');
    await b.page.waitForFunction(() => {
      const t = (document.querySelector('#wallet-chip-label')?.textContent || '').trim();
      return !!t && t !== 'Log in' && t !== 'Account' && t !== 'Connect';
    });
    seen.new.remembered = !!(await b.page.evaluate(() => localStorage.getItem('wallet_last')));
    // The wallet locks: it reports no accounts.
    await b.page.evaluate(() => {
      window.__wallet.wallet.accounts.length = 0;
      for (const [ev, fn] of window.__wallet.listeners) if (ev === 'change') fn({ accounts: [] });
    });
    await b.page.waitForTimeout(600);
    seen.new.chipAfterQuiet = (await b.page.textContent('#wallet-chip-label')).trim();
    seen.new.stillRemembered = !!(await b.page.evaluate(() => localStorage.getItem('wallet_last')));
    seen.new.errors = b.errors.join(' | ');
    await b.close();

    // Pressing Log out is the other thing, and does forget it.
    const d = await open(env, env.NEW, '/', { wallet: true });
    await connect(d.page);
    eq('remembered before logging out', !!(await d.page.evaluate(() => localStorage.getItem('wallet_last'))), true);
    await d.page.click('#wallet-chip');
    await d.page.click('#wallet-logout');
    await d.page.waitForFunction(() => document.querySelector('#wallet-chip-label').textContent.trim() === 'Log in', null, { timeout: 10000 });
    eq('logging out forgets the wallet', await d.page.evaluate(() => localStorage.getItem('wallet_last')), null);
    await d.page.reload();
    await d.page.waitForTimeout(1500);
    eq('and a reload does not bring it back', (await d.page.textContent('#wallet-chip-label')).trim(), 'Log in');
    await d.close();

    for (const [kind, viewport, mobile] of [['desktop', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 844 }, true]]) {
      const p = await open(env, env.NEW, '/#swap', { viewport, phone: mobile, worker: swapWorker });
      const page = p.page;
      await page.waitForSelector('#sw-in-amount', { state: 'visible', timeout: 20000 });
      await page.waitForFunction(() => document.getElementById('sw-in-token').textContent.trim() === 'SOL', null, { timeout: 15000 });
      await page.fill('#sw-in-amount', '1');
      await page.waitForSelector('.sw-protect button', { state: 'visible', timeout: 15000 });
      seen.new[kind] = await page.evaluate(() => (window.matchMedia('(hover: hover) and (pointer: fine)').matches ? 'keyboard' : 'touch'));
      seen.new[kind + 'Protect'] = await page.$$eval('.sw-protect button', (bs) => bs.map((x) => x.textContent.trim() + (x.classList.contains('on') ? '*' : '')).join(' '));
      await p.close();
    }
  }
  seen.saved = reference('wallet', seen.new);

  const once = (list) => list.filter((n) => /Test Wallet/.test(n)).length;
  eq('new page lists the wallet once', once(seen.new.offered), 1);
  ok('new page: no anonymous "Solana Wallet" row', !seen.new.offered.some((n) => /^Solana Wallet/i.test(n) || !n), seen.new.offered.join(','));
  eq('new page offers the same wallets as the old', JSON.stringify(seen.new.offered), JSON.stringify(seen.saved.offered));
  eq('new page remembers a connected wallet', seen.new.remembered, true);
  // The two pages word it differently now: the old one has no member profile,
  // so it can only ever be asking for a wallet. Both mean "signed out".
  eq('a wallet going quiet ends the connection', seen.new.chipAfterQuiet, 'Log in');
  eq('but is still remembered, so a reload picks it up', seen.new.stillRemembered, true);
  eq('the desktop test browser has a real keyboard', seen.new.desktop, 'keyboard');
  eq('the phone test browser is touch', seen.new.phone, 'touch');
  eq('desktop: bot protection as saved', seen.new.desktopProtect, seen.saved.desktopProtect);
  eq('phone: bot protection as saved', seen.new.phoneProtect, seen.saved.phoneProtect);
  ok('phone: bot protection starts off', seen.new.phoneProtect && seen.new.phoneProtect !== seen.new.desktopProtect,
    'desktop ' + seen.new.desktopProtect + ' / phone ' + seen.new.phoneProtect);
  eq('no page errors on the new build', seen.new.errors, '');
} finally {
  await env.stop();
}
done();
