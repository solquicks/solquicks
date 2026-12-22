// The swap redesign: the token's price, numbers and safety read sit BESIDE the
// card rather than inside it, the price strip sits BELOW the swap rather than
// above it, and a token's powers are read in three tiers instead of one alarm.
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
    checks: [{ level: 'medium', text: 'The team can still mint more' }, { level: 'medium', text: 'The team can freeze your tokens' }] },
  memecoin: { mint: USDC.mint, summary: 'caution', issuerKind: null,
    checks: [{ level: 'medium', text: 'The team can still mint more' }, { level: 'medium', text: 'The team can freeze your tokens' }] },
};

const worker = (safety, verdict) => (p) => {
  if (p === '/api/finance/token') return verdict || SAFETY.stablecoin;
  if (p === '/api/swap/tokens') return { tokens: [SOL, USDC] };
  if (p === '/api/swap/token') {
    return { token: { ...USDC, verified: true, price: 1, change24h: 0.02, mcap: 8.4e9, liquidity: 3.6e8, holders: 5200000,
      warnings: safety.tier === 'caution' ? safety.warnings : ['The team can freeze your tokens'], safety } };
  }
  if (p === '/api/market/tokens') return { tokens: [{ ...SOL, price: 57.5, change24h: 0.22, volume24h: 1.9e9 }] };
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

  // The prices moved below the swap.
  const after = await b.page.evaluate(() => {
    const strip = document.querySelector('#mk-strip');
    const card = document.querySelector('.sw-card');
    return !!(strip && card) &&
      (card.compareDocumentPosition(strip) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
  });
  ok('the price strip comes after the swap card, not before it', after);

  // The tier: explained, not alarmed about.
  eq('a regulated dollar is tagged issuer-controlled',
    (await b.page.$eval('#sw-safe .sw-safe-tag', (e) => e.textContent)).trim(), 'Issuer-controlled');
  const cls = await b.page.$eval('#sw-safe', (e) => e.className);
  ok('and carries the issuer styling', /sw-safe-issuer/.test(cls));
  const note = await b.page.$eval('#sw-safe .sw-safe-note', (e) => e.textContent);
  ok('the note says what the issuer can do', /freeze or mint/i.test(note));
  ok('and why that power exists', /regulated dollar/i.test(note));
  eq('the loud warning box stays hidden for it',
    await b.page.$eval('#sw-warnbox', (e) => e.hidden), true);

  await b.close();
}

{
  const b = await load(CLEAN);
  eq('a token that gave up its powers reads Locked down',
    (await b.page.$eval('#sw-safe .sw-safe-tag', (e) => e.textContent)).trim(), 'Locked down');
  eq('with no loud box either', await b.page.$eval('#sw-warnbox', (e) => e.hidden), true);
  await b.close();
}

{
  const b = await load(CAUTION);
  const cls = await b.page.$eval('#sw-safe', (e) => e.className);
  ok('a risky token carries the caution styling', /sw-safe-caution/.test(cls));
  const items = await b.page.$$eval('#sw-safe .sw-safe-list li', (ns) => ns.map((n) => n.textContent.trim()));
  eq('and lists every warning', items.length, 2);
  ok('including the thin liquidity one', items.some((t) => /Thin liquidity/.test(t)));
  eq('no page errors', b.errors.length, 0);
  await b.close();
}

// The in-card safety box has to tell the same story as the panel beside it.
{
  const b = await load(ISSUER);
  const v = await b.page.$eval('#sw-safety', (e) => ({ cls: e.className, text: e.innerText }));
  ok('the in-card box calls USDC issuer-controlled', /Issuer-controlled/i.test(v.text));
  ok('and no longer says "be careful"', !/be careful/i.test(v.text));
  ok('it reads as a regulated dollar, not a tokenized stock',
    /regulated dollar/i.test(v.text) && !/tokenized stock/i.test(v.text));
  ok('and is styled as its own tier rather than a caution', /\bissuer\b/.test(v.cls) && !/\bcaution\b/.test(v.cls));
  ok('the powers are still listed, not hidden',
    /mint more/i.test(v.text) && /freeze/i.test(v.text));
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
