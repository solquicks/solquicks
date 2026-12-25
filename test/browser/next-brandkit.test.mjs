// The brand kit built from a creator's own picture (§4.1b).
//
// The thing worth testing is not that a picture produces some colours. It is
// that the kit it produces PASSES the rules the Worker already enforces --
// 7:1 for text on the page and on a card -- because the alternative design,
// the one §4.1b rules out, is to loosen those rules until generated kits fit
// through. So every assertion here measures contrast rather than trusting the
// generator to have thought about it.
//
// It also pins the two promises made to the creator: nothing on the live site
// changes until they save, and the panels that carry warnings and payments
// keep the house colours whatever they picked.
//
//   npm run build:static && node test/browser/next-brandkit.test.mjs

import path from 'node:path';
import { start, open, connect, ok, eq, done, ROOT, WALLET } from './next-harness.mjs';

const PFP = path.join(ROOT, 'public/avatar.png');
/** A dark picture, which picks a face other than the two the page preloads. */
const DARK = path.join(ROOT, 'public/img/home/moon-rangers-foxes.webp');

const site = () => ({
  slug: 'ripple', name: 'Ripple', handle: '@ripple', tagline: 'Waves', avatar: null, socials: [],
  topTabs: ['links'], moreTabs: [], brand: null, domain: null, status: 'live',
  split: { usdc: 99, token: 0, platform: 1 }, hours: null,
  ownerWallet: WALLET, payoutWallet: null, payoutChange: null, paymentsPaused: false, payoutDisputed: false, createdAt: 1,
});

const FONTS = [
  { id: 'baloo', name: 'Baloo 2' }, { id: 'nunito', name: 'Nunito' }, { id: 'inter', name: 'Inter' },
  { id: 'space', name: 'Space Grotesk' }, { id: 'dm', name: 'DM Sans' },
  { id: 'fraunces', name: 'Fraunces' }, { id: 'jet', name: 'JetBrains Mono' },
];

/** WCAG, the same sum the Worker and src/lib/brand.ts use. */
function contrast(a, b) {
  const lum = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
      .map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
      .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
  };
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const env = await start();
try {
  let saved = null;
  const b = await open(env, env.NEW, '/', {
    wallet: true, signedIn: true,
    worker: (p, url, body) => {
      if (p === '/api/site/mine') return { sites: [site()] };
      if (p === '/api/launch/features') return { features: [], fonts: FONTS, socials: [] };
      if (p === '/api/site/services') return { services: [] };
      if (p === '/api/site/attention') return { items: [], paymentsPaused: false, payoutDisputed: false, payoutChange: null };
      if (p === '/api/site/earnings') return {
        month: '2026-12', tz: 'UTC', total: 0, payments: 0, ownedSince: null, ourCut: 0, ourCutPct: 1,
        lines: [{ id: 'bookings', name: 'Bookings', usd: 0, count: 0, unit: 'paid' }], notCounted: [],
      };
      if (p === '/api/site/edit') { saved = body; return { ok: true }; }
      return undefined;
    },
  });
  await connect(b.page);
  await b.page.evaluate(() => { location.hash = 'dashboard'; });

  await b.page.locator('.cd-row', { hasText: 'Colours and typeface' }).locator('button').click();
  await b.page.waitForSelector('.bk2');

  // Before anything is chosen there is no kit and nothing to save.
  eq('no preview before a picture is chosen', await b.page.locator('.bk2-screen').count(), 0);

  // The creator's picture never leaves the browser, so this is a local file
  // handed to the input rather than anything uploaded.
  await b.page.setInputFiles('.bk2-file', PFP);
  await b.page.waitForSelector('.bk2-screen');

  eq('all three pages are previewed', await b.page.locator('.bk2-screen').count(), 3);
  eq('and each colour in the kit is named', await b.page.locator('.bk2-sw').count(), 4);

  // The kit itself, read off the swatches the creator is being shown.
  const swatches = await b.page.evaluate(() =>
    [...document.querySelectorAll('.bk2-sw i')].map((el) => {
      const m = getComputedStyle(el).backgroundColor.match(/\d+/g);
      return '#' + m.slice(0, 3).map((v) => (+v).toString(16).padStart(2, '0')).join('');
    }));
  const [bg, card, ink, accent] = swatches;

  // The whole point. A generated kit that fails these would have to be let
  // through by weakening brandProblem(), which is what §4.1b forbids.
  ok('the text reads on the page at 7:1', contrast(ink, bg) >= 7, bg + ' / ' + ink + ' = ' + contrast(ink, bg).toFixed(2));
  ok('the text reads on a card at 7:1', contrast(ink, card) >= 7, card + ' / ' + ink + ' = ' + contrast(ink, card).toFixed(2));
  ok('the buttons stand out from the page', contrast(accent, bg) >= 1.6, contrast(accent, bg).toFixed(2));
  ok('the buttons stand out from a card', contrast(accent, card) >= 1.6, contrast(accent, card).toFixed(2));

  // The fox is the site's own picture, and the house palette was drawn from
  // it by hand. A generator that cannot land near it on its own source
  // material is not deriving anything.
  ok('the page colour is the pale blue from the picture', contrast(bg, '#d9e4eb') < 1.2, bg);
  ok('the text colour is the deep purple from the picture', contrast(ink, '#2e2440') < 1.6, ink);
  ok('the button colour is the orange from the picture', contrast(accent, '#f0821e') < 1.4, accent);

  // Preview only: the dashboard around it must still be the house look.
  const leaked = await b.page.evaluate(() => ({
    brand: document.documentElement.dataset.brand || '',
    bg: document.documentElement.style.getPropertyValue('--bg'),
  }));
  eq('the dashboard is not restyled by a preview', leaked.brand + leaked.bg, '');
  eq('and nothing has been saved yet', saved, null);

  // The strip that shows what will not follow their colours must not follow
  // their colours itself, or it is telling the creator something untrue.
  const house = await b.page.evaluate(() => {
    const el = document.querySelector('.bk2-house');
    const s = getComputedStyle(el);
    return { bg: s.backgroundColor, ink: s.color };
  });
  eq('the warning strip keeps the house card colour', house.bg, 'rgb(255, 255, 255)');
  eq('the warning strip keeps the house text colour', house.ink, 'rgb(46, 36, 64)');

  // A picture whose kit is NOT Baloo 2, because Baloo 2 is one of only two
  // faces the page already loads: a preview that does not fetch the other
  // five showed every creator Baloo 2 while naming something else, and only
  // a non-default picture can catch that.
  // Wait for THIS picture's answer, not merely for a preview to exist: the
  // fox's kit is already on screen, so anything already true of it is no
  // signal that the second picture has been read.
  const firstWhy = await b.page.textContent('.bk2-why');
  await b.page.setInputFiles('.bk2-file', DARK);
  await b.page.waitForFunction(
    (before) => (document.querySelector('.bk2-why')?.textContent || '') !== before, firstWhy);
  const named = (await b.page.textContent('.bk2-why')).split('—')[0].trim();
  ok('this picture picks a different typeface', named !== 'Baloo 2', named);
  const head = await b.page.evaluate(() =>
    getComputedStyle(document.querySelector('.bk2-screen')).getPropertyValue('--font-head').trim());
  ok('the preview is drawn in the typeface it names', head.includes(named), named + ' / ' + head);
  const fetched = await b.page.evaluate((f) =>
    [...document.querySelectorAll('link[rel=stylesheet]')].some((l) => l.href.includes(f.replace(/ /g, '+'))),
    named);
  ok('and that typeface is actually fetched', fetched, named);

  // The live site puts the creator's face on headings only; a preview that
  // styled every word would be showing a page they will never get.
  const bodyFace = await b.page.evaluate(() => {
    const el = document.querySelector('.bk2-pair em') || document.querySelector('.bk2-tile');
    return el ? getComputedStyle(el).fontFamily : '';
  });
  ok('body text in the preview keeps the house face', !bodyFace.includes(named), bodyFace);

  await b.page.setInputFiles('.bk2-file', PFP);
  await b.page.waitForFunction(() => /Baloo 2/.test(document.querySelector('.bk2-why')?.textContent || ''));

  // Only when asked for, and never into the repository: the other suites use
  // the same switch, and a test that drops a PNG in the working tree gets it
  // committed by somebody eventually.
  if (process.env.SHOT) await b.page.screenshot({ path: process.env.SHOT, fullPage: true });

  // Taking the kit fills the boxes; it still does not save.
  await b.page.click('.bk2-use');
  const inBoxes = await b.page.evaluate(() =>
    [...document.querySelectorAll('.cd-colour input[type="color"]')].map((i) => i.value));
  eq('the four boxes are filled from the kit', inBoxes.join(','), swatches.join(','));
  eq('still nothing saved', saved, null);

  await b.page.click('.cd-edit .cd-go');
  await b.page.waitForFunction(() => !document.querySelector('.bk2'));
  ok('saving sends the kit the creator saw', saved && saved.brand
    && saved.brand.bg === bg && saved.brand.card === card
    && saved.brand.ink === ink && saved.brand.accent === accent,
    JSON.stringify(saved && saved.brand));

  await b.page.close();
} catch (e) {
  ok('the suite ran to the end', false, String(e && e.stack || e));
} finally {
  await env.stop();
}
process.exit(done());
