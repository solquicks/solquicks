// The creator dashboard's Merch row, and what a creator's Merch page shows.
//
// Merch is sold on Store.fun, so there is one thing to set: the shop's link.
// The links come back from the Worker as `label`, never `value`. Reading the
// wrong one made every save fail for a creator who had any link, so the
// fixture here is the Worker's own shape.
//
//   npm run build:static && node test/browser/next-dashboard.test.mjs

import { start, open, connect, ok, eq, done, WALLET } from './next-harness.mjs';

const site = (socials) => ({
  slug: 'ripple', name: 'Ripple', handle: '@ripple', tagline: 'Waves', avatar: null, socials,
  topTabs: ['links', 'store'], moreTabs: [], brand: null, domain: null, status: 'live',
  split: { usdc: 99, token: 0, platform: 1 }, hours: null,
  ownerWallet: WALLET, payoutWallet: null, payoutChange: null, paymentsPaused: false, payoutDisputed: false, createdAt: 1,
});
const X = { id: 'x', name: 'X (Twitter)', label: '@ripple', href: 'https://x.com/ripple' };
const SHOP = { id: 'storefun', name: 'Store.fun shop', label: 'ripple', href: 'https://store.fun/ripple' };

const env = await start();
try {
  let mine = site([X]);
  const b = await open(env, env.NEW, '/', {
    wallet: true, signedIn: true, viewport: { width: 390, height: 844 },
    worker: (p, url, body) => {
      if (p === '/api/site/mine') return { sites: [mine] };
      if (p === '/api/launch/features') return { features: [], fonts: [], socials: [{ id: 'x', name: 'X (Twitter)' }, { id: 'storefun', name: 'Store.fun shop' }] };
      if (p === '/api/site/services') return { services: [] };
      if (p === '/api/site/attention') return { items: [], paymentsPaused: false, payoutDisputed: false, payoutChange: null };
      if (p === '/api/site/earnings') return {
        month: '2026-12', tz: 'UTC', total: 0, payments: 0, ownedSince: null, ourCut: 0, ourCutPct: 1,
        lines: [{ id: 'bookings', name: 'Bookings', usd: 0, count: 0, unit: 'paid' }],
        notCounted: [{ id: 'swaps', why: 'already paid straight to your wallet' }],
      };
      if (p === '/api/site/edit') {
        mine = { ...mine, socials: body.socials.map((s) => (s.id === 'storefun' ? { ...SHOP, label: s.value } : { ...X, label: s.value })) };
        return { ok: true };
      }
      return undefined;
    },
  });
  await connect(b.page);
  await b.page.evaluate(() => { location.hash = 'dashboard'; });
  const row = b.page.locator('.cd-row').filter({ has: b.page.locator('b', { hasText: /^Merch$/ }) });
  await row.waitFor();
  ok('no shop yet is said plainly', (await row.textContent()).includes('No shop linked yet'));
  await row.locator('button').click();
  const box = b.page.getByPlaceholder('store.fun/yourshop');
  await box.fill('https://example.com/shop');
  await b.page.click('.cd-edit .cd-go');
  ok('a link to somewhere else is refused', (await b.page.textContent('.cd-edit .cd-err')).includes('store.fun/yourshop'));
  await box.fill('https://store.fun/ripple');
  await b.page.click('.cd-edit .cd-go');
  await b.page.waitForFunction(() => /shop is linked/.test(document.body.textContent));
  const sent = () => b.calls.filter((c) => c.path === '/api/site/edit').pop().body.socials;
  eq('the shop is saved, and their other link with it', JSON.stringify(sent()),
    JSON.stringify([{ id: 'x', value: '@ripple' }, { id: 'storefun', value: 'ripple' }]));

  await b.page.locator('.cd-row', { hasText: 'Name and links' }).locator('button').click();
  const edits = () => b.calls.filter((c) => c.path === '/api/site/edit').length;
  await b.page.locator('.cd-edit input').first().fill('Ripple Two');
  eq('the shop is not asked for twice', await b.page.locator('.cd-edit .cd-field', { hasText: 'Store.fun' }).count(), 0);
  const before = edits();
  await b.page.click('.cd-edit .cd-go');
  await b.page.waitForTimeout(300);
  eq('a creator with links can save their name', edits(), before + 1);
  eq('and keeps every link', JSON.stringify(sent().map((s) => s.id)), JSON.stringify(['x', 'storefun']));
  ok('it fits a phone', await b.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  ok('nothing says merch orders will show here', !/Merch orders/.test(await b.page.textContent('body')));
  if (process.env.SHOT) await b.page.screenshot({ path: process.env.SHOT + '-dash.png', fullPage: true });
  eq('no page errors', b.errors.join(' | '), '');

  for (const [name, socials] of [['with a shop', [X, SHOP]], ['with none', [X]], ['with a bad one', [{ ...SHOP, href: 'javascript:alert(1)' }]]]) {
    const c = await open(env, env.NEW, '/c/ripple#store', {
      viewport: { width: 390, height: 844 },
      worker: (p) => (p === '/api/site' ? { site: site(socials) } : undefined),
    });
    const panel = c.page.locator('#panel-store');
    await panel.locator('.soon').waitFor();
    const text = await panel.textContent();
    ok(name + ': my plushie is not on it', !/plushie|Fox Points/i.test(text), text.slice(0, 120));
    const href = await panel.locator('a.buy-btn').count() ? await panel.locator('a.buy-btn').getAttribute('href') : null;
    eq(name + ': the button', href, name === 'with a shop' ? 'https://store.fun/ripple' : null);
    if (process.env.SHOT && href) await c.page.screenshot({ path: process.env.SHOT + '-shop.png' });
    eq(name + ': no page errors', c.errors.join(' | '), '');
  }
} finally { await env.stop(); }
process.exit(done());
