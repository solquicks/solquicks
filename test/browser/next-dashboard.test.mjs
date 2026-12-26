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

// What the cards around the one being tested ask for, with nothing going on.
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

const env = await start();
try {
  let mine = site([X]);
  const b = await open(env, env.NEW, '/', {
    wallet: true, signedIn: true, viewport: { width: 390, height: 844 },
    worker: (p, url, body) => {
      if (p === '/api/site/mine') return { sites: [mine] };
      if (p === '/api/site/edit') {
        mine = { ...mine, socials: body.socials.map((s) => (s.id === 'storefun' ? { ...SHOP, label: s.value } : { ...X, label: s.value })) };
        return { ok: true };
      }
      return QUIET[p];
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

  // Domains bought through us, from payment to working.
  {
    const dom = (more) => ({ id: 'd1', name: 'ripple-art.com', priceCents: 1190, renewCents: 2190, state: 'waiting', problem: null,
      refundable: false, boughtAt: null, site: 'ripple', connected: false, confirmBy: null, expiresAt: null, ...more });
    let list = [dom({})], own = site([X]), extra = {}, answer = null, down = false;
    const show = async () => {
      const b = await open(env, env.NEW, '/', {
        wallet: true, signedIn: true, viewport: { width: 390, height: 844 },
        worker: (p, url, body) => {
          if (p === '/api/site/mine') return { sites: own ? [own] : [] };
          if (p === '/api/domains/mine') return down ? { status: 500, body: {} } : { domains: list };
          if (p === '/api/domains/form') return { needed: [], additional: { type: 'object', properties: extra } };
          if (p === '/api/domains/buy') { const a = answer(body); if (!a.status) list = [a.domain]; return a; }
          if (p === '/api/domains/return') { list = [dom({ state: 'returned' })]; return { domain: list[0] }; }
          if (p === '/api/site/domain') { own = { ...own, domain: body.domain }; return { ok: true }; }
          return QUIET[p];
        },
      });
      await connect(b.page);
      await b.page.evaluate(() => { location.hash = 'dashboard'; });
      return b;
    };
    const card = (b) => b.page.locator('.cd-domains');
    const says = async (what, re) => { const b = await show(); await card(b).waitFor(); let t = ''; for (let n = 0; n < 50 && !re.test(t); n++) { if (n) await b.page.waitForTimeout(100); t = await card(b).innerText(); } ok(what, re.test(t), t); await b.close(); };
    await says('paid: we check it first', /check every name by hand/);
    list = [dom({ state: 'buying' })]; await says('being bought', /being registered/);
    list = [dom({ state: 'failed' })]; await says('failed is ours to fix', /will put it right/);
    list = [dom({ state: 'bought' })]; await says('bought, on its way', /connecting it to Ripple/);
    list = [dom({ state: 'bought', site: null })]; own = null; await says('bought before there is a site', /as soon as you.ve set one up/);
    own = { ...site([X]), domain: 'ripple-art.com' };
    list = [dom({ state: 'bought', connected: true, confirmBy: Date.UTC(2027, 0, 9, 12), expiresAt: Date.UTC(2027, 11, 25, 12) })];
    await says('bought and working, with what is left to do', /Confirm your email by January 9, 2027[\s\S]*it opens Ripple: ripple-art\.com It renews on December 25, 2027 for \$21\.90/);

    list = []; let b = await show();
    await b.page.locator('.cd-rows').first().waitFor();
    eq('no domain, no card', await card(b).count(), 0);
    await b.close(); down = true; b = await show();
    await b.page.locator('.cd-rows').first().waitFor();
    eq('nor when it cannot be read', await card(b).count(), 0);
    await b.close(); down = false;

    list = [dom({ state: 'refused', refundable: true, problem: 'that name went to somebody else' })]; b = await show();
    await card(b).getByRole('button', { name: 'Send my $11.90 back' }).click();
    await card(b).getByText('is being sent back').waitFor();
    ok('they can have the money back', true);
    await b.close();

    own = { ...site([X]), domain: 'mine.com' }; list = [dom({ state: 'bought' })]; b = await show();
    await card(b).getByRole('button', { name: 'Use ripple-art.com for Ripple' }).click();
    await card(b).getByText('connecting it').waitFor();
    eq('choosing it claims it for that site', JSON.stringify(b.calls.filter((c) => c.path === '/api/site/domain').pop().body), JSON.stringify({ site: 'ripple', domain: 'ripple-art.com' }));
    await b.close();

    extra = { code: {} }; list = [dom({ state: 'details' })];
    await says('an ending that needs more is stopped before they type', /extra details/);
    extra = {}; b = await show();
    const go = card(b).getByRole('button', { name: 'Register ripple-art.com' });
    await go.waitFor();
    const buys = () => b.calls.filter((c) => c.path === '/api/domains/buy');
    await go.click();
    ok('an empty box is named', (await card(b).getByRole('alert').innerText()).includes('first name') && !buys().length);
    const me = { firstName: 'Zelda', lastName: 'Quimby', email: 'zelda@example.test', phone: '555 010 0199', address1: '9 Lane', city: 'Town', state: 'CA', zip: '90001' };
    for (const [k, v] of Object.entries(me)) await card(b).locator(`[name=${k}]`).fill(v);
    await go.click();
    ok('a phone with no country code is caught', (await card(b).getByRole('alert').innerText()).includes('country code') && !buys().length);
    await card(b).locator('[name=phone]').fill('+1 (555) 010-0199');
    answer = () => ({ status: 400, body: { error: 'check this field', field: 'zip' } });
    await go.click(); await card(b).getByText('Check zip or postal code.').waitFor();
    eq('and what they typed is still there', await card(b).locator('[name=city]').inputValue(), 'Town');
    answer = () => ({ domain: dom({ state: 'buying' }) });
    if (process.env.SHOT) await b.page.waitForTimeout(1200), await b.page.screenshot({ path: process.env.SHOT + '-domain.png', fullPage: true });
    ok('it fits a phone', await b.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await go.click(); await card(b).getByText('being registered').waitFor();
    eq('sent as the registrar wants it', JSON.stringify(buys().pop().body), JSON.stringify({ id: 'd1', contact: { ...me, phone: '+15550100199', country: 'US' } }));
    ok('and kept nowhere in the browser', !(await b.page.evaluate(() => JSON.stringify(localStorage) + JSON.stringify(sessionStorage) + location.href)).includes('Zelda'));
    eq('no page errors', b.errors.join(' | '), '');
    await b.close();
  }
} finally { await env.stop(); }
process.exit(done());
