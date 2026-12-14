// Feature 5 (Store: plushie stock, soulbound collectible card) and the Games
// tab, old page vs new build with the same stubbed Worker.
//
//   npm run build:static && node test/browser/next-feature5.test.mjs

import { start, open, connect, compare, text, ok, eq, done, WALLET } from './next-harness.mjs';

const env = await start();

const readStore = async (page) => {
  await page.waitForSelector('#panel-store.active');
  await page.waitForTimeout(700);
  return {
    stock: await text(page, '#product-stock'),
    progress: await text(page, '#store-progress'),
    fill: await page.$eval('#store-fill', (e) => e.style.width),
    buy: await page.$eval('#panel-store .buy-btn', (e) => [e.getAttribute('href'), e.target, e.rel, e.textContent.trim()].join(' ')),
    plushie: await text(page, '#panel-store .product-card:first-of-type .product-info'),
    images: await page.$$eval('#panel-store .carousel-img', (els) => els.map((e) => e.getAttribute('src') + '|' + e.alt).join(' ')),
    card: await text(page, '#collectible-card'),
    badge: await text(page, '#collectible-badge'),
    minted: await text(page, '#collectible-minted'),
    progress2: await text(page, '#collectible-progress'),
    fill2: await page.$eval('#collectible-fill', (e) => parseFloat(e.style.width || '0').toFixed(4) + (e.classList.contains('started') ? ' started' : '')),
    mint: await page.$eval('#collectible-mint', (e) => e.textContent.trim() + (e.disabled ? ' (off)' : '')),
    note: await text(page, '#collectible-note'),
    art: await page.$eval('#collectible-art', (e) => e.getAttribute('src')),
  };
};

const shop = (product, collectible) => (p) => {
  if (p === '/api/store') return product;
  if (p === '/api/collectible') return collectible;
  if (p === '/api/points/packs') return { packs: [] };
};

try {
  console.log('store');
  for (const [label, product, coll] of [
    ['in stock', { product: { quantity: 100, sold: 12, available: 88, soldOut: false } }, { minted: 0, cap: 100000 }],
    ['sold out', { product: { quantity: 100, sold: 100, available: 0, soldOut: true } }, { minted: 1234, cap: 100000 }],
    ['shop unreachable', { status: 500, body: { error: 'down' } }, { minted: 5, cap: 100000 }],
    ['no product', { product: null }, { minted: 99999, cap: 100000 }],
    ['tiny fraction', { product: { quantity: 100, sold: 7, available: 93 } }, { minted: 50, cap: 100000 }],
    ['no cap', { product: { quantity: 100, sold: 7, available: 93 } }, { minted: 42, cap: 0 }],
  ]) {
    const { b } = await compare(env, label, '/#store', { worker: shop(product, coll) }, readStore);
    if (label === 'shop unreachable') eq('unreachable: says so rather than the typed-in number', await text(b.page, '#product-stock'), 'stock unavailable');
    // The mint is on hold (see MINT.onHold), so the card is hidden and these
    // read empty on both pages. When it reopens, restore the figures: sold out
    // was '1,234 of 100,000' and the tiny fraction was 'under 0.1%'. The
    // open-mint rendering itself stays covered in site.test.mjs, which lifts
    // the hold and checks the counts and the bar there.
    if (label === 'sold out') eq('sold out: count hidden while held', await text(b.page, '#collectible-minted'), '');
    if (label === 'tiny fraction') eq('progress hidden while held', await text(b.page, '#collectible-progress'), '');
    await b.close();
  }

  console.log('store: a wallet that already holds one');
  {
    const seen = {};
    for (const [who, base] of [['old', env.OLD], ['new', env.NEW]]) {
      const b = await open(env, base, '/#store', { wallet: true, worker: (p, url) => {
        if (p === '/api/store') return { product: { quantity: 100, sold: 7, available: 93 } };
        if (p === '/api/collectible') return url.searchParams.get('wallet') === WALLET ? { minted: 10, cap: 100000, holder: true } : { minted: 10, cap: 100000 };
      } });
      await b.page.waitForSelector('#panel-store.active');
      await connect(b.page);
      // The old page reads the holder state when the tab is opened with a wallet.
      await b.page.evaluate(() => { location.hash = '#links'; });
      await b.page.click('.nav-quick-btn[data-tab="store"]');
      await b.page.waitForFunction(() => /You have one/.test(document.querySelector('#collectible-mint').textContent), null, { timeout: 8000 }).catch(() => {});
      seen[who] = await readStore(b.page);
      seen[who].asked = b.calls.filter((c) => c.path === '/api/collectible').map((c) => c.search).pop();
      await b.close();
    }
    for (const k of Object.keys(seen.old)) eq('holder: ' + k + ' same as old', JSON.stringify(seen.new[k]), JSON.stringify(seen.old[k]));
    // Held: the card never asks the worker who holds one, so the holder badge
    // cannot appear. Restore 'You have one ✓ (off)' when the mint reopens.
    eq('holder: the button says the mint is shut', seen.new.mint, 'Opening soon (off)');
  }

  console.log('store: the photos turn over');
  {
    const b = await open(env, env.NEW, '/#store', { worker: shop({ product: null }, { minted: 0, cap: 1 }) });
    const first = await b.page.$eval('.carousel-img.active', (e) => e.getAttribute('src'));
    await b.page.waitForTimeout(3700);
    const second = await b.page.$eval('.carousel-img.active', (e) => e.getAttribute('src'));
    ok('the next photo after 3.5 s', first === '/img/plushie-1.jpg' && second === '/img/plushie-2.jpg', [first, second]);
    await b.page.click('.cdot:nth-child(3)');
    eq('a dot picks a photo', await b.page.$eval('.carousel-img.active', (e) => e.getAttribute('src')), '/img/plushie-3.jpg');
    eq('and its dot lights', await b.page.$$eval('.cdot', (els) => els.findIndex((e) => e.classList.contains('active'))), 2);
    ok('the store is asked once however often the tab is opened', b.calls.filter((c) => c.path === '/api/store').length === 1);
    await b.close();
  }

  console.log('games');
  {
    const { b } = await compare(env, 'games', '/#games', {}, async (page) => {
      await page.waitForSelector('#panel-games.active');
      return {
        text: await text(page, '#panel-games'),
        href: await page.$eval('#panel-games a', (e) => e.getAttribute('href')),
        box: await page.$eval('#panel-games a', (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)].join('x'); }),
        bg: await page.$eval('#panel-games a', (e) => getComputedStyle(e).backgroundImage),
      };
    });
    await b.close();
  }
} finally {
  await env.stop();
}
process.exit(done());
