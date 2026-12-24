// The swap redesign: the token's price, numbers and safety read sit BESIDE the
// card rather than inside it, and a token's powers are read in three tiers instead of one alarm.
//
// The point of the tiers is that a regulated dollar and an anonymous memecoin
// both have a live freeze authority, and the page used to say the same
// frightening sentence about both.
//
//   npm run build:static && node test/browser/next-swap-redesign.test.mjs

import { start, open, ok, eq, done } from './next-harness.mjs';

const env = await start();
const SOL = { mint: 'So11111111111111111111111111111111111111112', symbol: 'SOL', name: 'Solana', decimals: 9, icon: null };
const USDC = { mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', symbol: 'USDC', name: 'USD Coin', decimals: 6, icon: null };

const ISSUER = {
  tier: 'issuer', label: 'Issuer-controlled',
  note: 'The issuer can freeze or mint USDC. That is how a regulated dollar works — the same power that lets them return stolen funds. Normal for a stablecoin.',
  warnings: []
};
const CLEAN = { tier: 'clean', label: 'Locked down', note: 'Nobody can mint more, freeze your tokens, or take them back.', warnings: [] };
const CAUTION = { tier: 'caution', label: 'Be careful', note: null, warnings: ['The team can still mint more', 'Thin liquidity — expect slippage'] };

// The OTHER warning box. TokenSafety is a second component with its own
// endpoint, and it kept saying "USDC — be careful" in the card long after the
// panel beside it had been fixed. Both have to agree or the page contradicts
// itself in two places at once.
const SAFETY = {
  stablecoin: { mint: USDC.mint, summary: 'issuer', issuerKind: 'stablecoin',
    checks: [{ level: 'medium', issuer: true, text: 'The team can still mint more' }, { level: 'medium', issuer: true, text: 'The team can freeze your tokens' }] },
  memecoin: { mint: USDC.mint, summary: 'caution', issuerKind: null,
    checks: [{ level: 'medium', issuer: true, text: 'The team can still mint more' }, { level: 'medium', issuer: true, text: 'The team can freeze your tokens' }] },
};

const worker = (safety, verdict) => (p) => {
  if (p === '/api/finance/token') return verdict || SAFETY.stablecoin;
  if (p === '/api/swap/tokens') return { tokens: [SOL, USDC] };
  if (p === '/api/swap/token') {
    return { token: { ...USDC, verified: true, price: 1, change24h: 0.02, mcap: 8.4e9, liquidity: 3.6e8, holders: 5200000,
      warnings: safety.tier === 'caution' ? safety.warnings : ['The team can freeze your tokens'], safety } };
  }
  if (p === '/api/swap/leaderboard') return { top: [], weekEnd: Date.now() + 86400000, prizes: [], minUsd: 10, lastWeek: [] };
  if (p === '/api/swap/history') return { swaps: [], savedUsd: 0 };
  return undefined;
};

const load = async (safety, verdict) => {
  const b = await open(env, env.NEW, '/#swap', { worker: worker(safety, verdict) });
  await b.page.waitForTimeout(1200);
  return b;
};

{
  const b = await load(ISSUER);

  // Layout: the panel is a sibling of the card, not a child of it.
  const inCard = await b.page.$eval('#sw-side', (e) => !!e.closest('.sw-card'));
  eq('the token panel is no longer inside the swap card', inCard, false);
  const sibling = await b.page.$eval('.sw-layout', (e) =>
    !!e.querySelector(':scope > .sw-card') && !!e.querySelector(':scope > #sw-side'));
  ok('the card and the panel are side by side in one row', sibling);

  // On a laptop they really are beside each other, not stacked.
  const beside = await b.page.evaluate(() => {
    const c = document.querySelector('.sw-card').getBoundingClientRect();
    const s = document.querySelector('#sw-side').getBoundingClientRect();
    return s.left >= c.right - 2 && s.top < c.bottom;
  });
  ok('on a wide screen the panel sits to the right of the card', beside);

  // One safety box, not two. The card used to carry its own copy of the
  // verdict; the page said the same thing twice a few inches apart.
  eq('there is exactly one safety box on the page',
    await b.page.locator('#sw-safety, #sw-safe').count(), 1);
  const inSide = await b.page.evaluate(() =>
    !!document.querySelector('#sw-side #sw-safety') && !document.querySelector('.sw-card #sw-safety'));
  ok('and it sits in the panel, not in the card', inSide);

  // The tier: explained, not alarmed about.
  const v = await b.page.$eval('#sw-safety', (e) => ({ cls: e.className, text: e.innerText }));
  ok('a regulated dollar is said to be run by a company that can freeze it', /regulated company that can freeze/i.test(v.text));
  ok('and carries the issuer styling, not a caution',
    /\bissuer\b/.test(v.cls) && !/\bcaution\b/.test(v.cls));
  ok('it reads as a digital dollar, not a tokenized stock',
    /digital dollar/i.test(v.text) && !/tokenized stock/i.test(v.text));
  ok('and never says "be careful" about it', !/be careful/i.test(v.text));
  await b.page.click('#sw-safety summary');
  const all = await b.page.$eval('#sw-safety', (e) => e.innerText);
  ok('and every power is one tap away', /mint more/i.test(all) && /freeze your tokens/i.test(all) && /regulated dollar/i.test(all), all);
  eq('the loud warning box stays hidden for it',
    await b.page.$eval('#sw-warnbox', (e) => e.hidden), true);

  // The faults the user named: nothing mismatched by a few pixels.
  const even = await b.page.evaluate(() => {
    const h = [...document.querySelectorAll('.sw-leg')].map((e) => Math.round(e.getBoundingClientRect().height));
    const w = [...document.querySelectorAll('.sw-pick')].map((e) => Math.round(e.getBoundingClientRect().width));
    return { legs: new Set(h).size, legCount: h.length, pills: new Set(w).size, pillCount: w.length };
  });
  eq('both legs are exactly the same height', even.legs, 1);
  eq('and both token pills the same width', even.pills, 1);

  // The unit toggle had "1px solid var(--line)", and --line is itself a full
  // shorthand, so the whole declaration was invalid and the border vanished —
  // which is why a button read as a second copy of the token's name.
  const unit = await b.page.$eval('#sw-unit', (e) => getComputedStyle(e).borderBottomWidth);
  ok('the unit toggle has a visible border, so it reads as a button', parseFloat(unit) >= 1);

  await b.close();
}

{
  const b = await load(CLEAN, { mint: USDC.mint, summary: 'standard', issuerKind: null, checks: [] });
  const t = await b.page.$eval('#sw-safety', (e) => e.innerText);
  ok('a token that gave up its powers reads as standard', /Looks standard/i.test(t));
  eq('with no loud box either', await b.page.$eval('#sw-warnbox', (e) => e.hidden), true);
  await b.close();
}

{
  const b = await load(CAUTION, SAFETY.memecoin);
  const v = await b.page.$eval('#sw-safety', (e) => ({ cls: e.className, text: e.innerText }));
  ok('a risky token carries the caution styling', /\bcaution\b/.test(v.cls));
  ok('and still says to be careful', /be careful/i.test(v.text));
  ok('listing the powers that are on without a tap', /mint more/i.test(v.text) && /freeze/i.test(v.text));
  eq('no page errors', b.errors.length, 0);
  await b.close();
}

// An issuer's usual powers fold; anything else about the token never does.
for (const [name, issuerKind, level, text] of [
  ['a paused stock', 'xstock', 'high', 'Transfers are paused right now'],
  ['a stock with thin liquidity', 'xstock', 'medium', 'Thin liquidity — selling may move the price a lot'],
  ['a dollar with a fee', 'stablecoin', 'high', 'Every transfer pays a 6% fee to the team'],
  ['a check nobody marked', 'stablecoin', 'low', 'Something new'],
]) {
  const b = await load(ISSUER, { mint: USDC.mint, summary: 'issuer', issuerKind, extensions: ['permanentDelegate'],
    checks: [{ level: 'medium', issuer: true, text: 'The team can freeze your tokens' }, { level, text }] });
  const t = await b.page.$eval('#sw-safety', (e) => e.innerText);
  ok(name + ' says so without a tap', t.includes(text) && !t.includes('The team can freeze your tokens'), t);
  ok(name + ': and that it can be taken back', /freeze or take back/.test(t), t);
  await b.close();
}

// A token that genuinely earns it still gets the loud version here.
{
  const b = await load(CAUTION, SAFETY.memecoin);
  const v = await b.page.$eval('#sw-safety', (e) => ({ cls: e.className, text: e.innerText }));
  ok('an ordinary risky token still reads "be careful"', /be careful/i.test(v.text));
  ok('and keeps the caution styling', /\bcaution\b/.test(v.cls));
  await b.close();
}

// On a phone the panel stacks under the card instead of beside it.
{
  const b = await open(env, env.NEW, '/#swap', { worker: worker(ISSUER), viewport: { width: 390, height: 844 }, phone: true });
  await b.page.waitForTimeout(900);
  const stacked = await b.page.evaluate(() => {
    const c = document.querySelector('.sw-card').getBoundingClientRect();
    const s = document.querySelector('#sw-side').getBoundingClientRect();
    return s.top >= c.bottom - 2;
  });
  ok('on a phone the panel stacks below the card', stacked);
  eq('and nothing overflows the screen sideways',
    await b.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true);
  await b.close();
}

await env.stop();
done();
