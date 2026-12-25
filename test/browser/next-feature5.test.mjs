// Feature 5 (Store: plushie stock, soulbound collectible card) and the Games
// tab, checked against the answers saved in reference/ with the same stubbed Worker.
//
//   npm run build:static && node test/browser/next-feature5.test.mjs

import { start, open, connect, compare, text, ok, eq, done, WALLET } from './next-harness.mjs';
import { reference } from './reference.mjs';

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
    // A sold-out run is the one place the new build deliberately parts from the
    // old page: that page offered "Buy Now" for something with nothing left, and
    // sending a shopper to a buy they cannot make is the behaviour this change
    // exists to stop. The difference is declared here rather than hidden, and
    // the new wording is asserted outright below.
    const skip = label === 'sold out' ? ['buy', 'plushie'] : [];
    const { b } = await compare(env, label, '/#store', { worker: shop(product, coll) }, readStore, { skip });
    if (label === 'shop unreachable') eq('unreachable: says so rather than the typed-in number', await text(b.page, '#product-stock'), 'stock unavailable');
    if (label === 'sold out') {
      const buy = await b.page.$eval('#panel-store .buy-btn', (e) => e.textContent.trim());
      eq('sold out: the button stops offering a buy that cannot happen', buy, 'See on store.fun →');
      eq('sold out: and the line still reads sold out, not sale ended',
        await text(b.page, '#product-stock'), 'Sold out');
    }
    if (label === 'sold out') eq('sold out: count shown', await text(b.page, '#collectible-minted'), '1,234 of 100,000');
    if (label === 'tiny fraction') eq('a fraction of a percent is not rounded up', await text(b.page, '#collectible-progress'), 'under 0.1%');
    await b.close();
  }

  // More minted than the cap is a server mistake, and must not draw past the end.
  console.log('store: more minted than there are');
  {
    const b = await open(env, env.NEW, '/#store', { worker: shop({ product: { quantity: 100, sold: 7, available: 93 } }, { minted: 150000, cap: 100000 }) });
    const got = await readStore(b.page);
    eq('over the cap: says 100%', got.progress2, '100%');
    eq('over the cap: the bar stops at the end', got.fill2, '100.0000 started');
    await b.close();
  }

  // A closed run is new-build-only behaviour: the old page has never known the
  // difference, so compare() would report a mismatch that is the point of the
  // change rather than a fault. The server tests cannot see any of this -- the
  // wording and the button live here, and this is the half that slipped last
  // time, so it gets its own check.
  console.log('store: a run the shop has closed');
  {
    const b = await open(env, env.NEW, '/#store', { worker: shop(
      { product: { quantity: 100, sold: 8, available: 92, soldOut: true, saleEnded: true } },
      { minted: 7, cap: 100000 }
    ) });
    const got = await readStore(b.page);
    eq('the stock line says the sale ended, not that 92 are available', got.stock, 'Sale ended');
    ok('and no count of what is left is printed', !/92|available/i.test(got.stock), got.stock);
    ok('the button sends you to look, not to buy', /See on store\.fun/.test(got.buy), got.buy);
    ok('and never says Buy Now', !/Buy Now/.test(got.buy), got.buy);
    ok('nothing promises it is ready to ship',
      !/READY TO SHIP/i.test(await b.page.$eval('#panel-store .product-card:first-of-type',
        (e) => e.textContent)), 'badge still shown');
    await b.close();
  }

  // The ordinary case, so the lines above cannot pass by hiding the button or
  // the badge from everybody.
  console.log('store: an open run still sells');
  {
    const b = await open(env, env.NEW, '/#store', { worker: shop(
      { product: { quantity: 100, sold: 8, available: 92, soldOut: false, saleEnded: false } },
      { minted: 7, cap: 100000 }
    ) });
    const got = await readStore(b.page);
    eq('an open run still counts what is left', got.stock, '92 available');
    ok('and still offers the buy', /Buy Now/.test(got.buy), got.buy);
    ok('and still says it is ready to ship',
      /READY TO SHIP/i.test(await b.page.$eval('#panel-store .product-card:first-of-type',
        (e) => e.textContent)), 'badge missing');
    await b.close();
  }

  console.log('store: a wallet that already holds one');
  {
    const seen = {};
    {
      const b = await open(env, env.NEW, '/#store', { wallet: true, worker: (p, url) => {
        if (p === '/api/store') return { product: { quantity: 100, sold: 7, available: 93 } };
        if (p === '/api/collectible') return url.searchParams.get('wallet') === WALLET ? { minted: 10, cap: 100000, holder: true } : { minted: 10, cap: 100000 };
      } });
      await b.page.waitForSelector('#panel-store.active');
      await connect(b.page);
      // The old page reads the holder state when the tab is opened with a wallet.
      await b.page.evaluate(() => { location.hash = '#links'; });
      await b.page.click('.nav-quick-btn[data-tab="store"]');
      await b.page.waitForFunction(() => /You have one/.test(document.querySelector('#collectible-mint').textContent), null, { timeout: 8000 }).catch(() => {});
      seen.new = await readStore(b.page);
      seen.new.asked = b.calls.filter((c) => c.path === '/api/collectible').map((c) => c.search).pop();
      await b.close();
    }
    seen.saved = reference('already a holder', seen.new);
    for (const k of Object.keys(seen.saved)) eq('holder: ' + k + ' as saved', JSON.stringify(seen.new[k]), JSON.stringify(seen.saved[k]));
    eq('holder: the button says so', seen.new.mint, 'You have one ✓ (off)');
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
        // Only the explicitly added game card is excluded from the legacy
        // parity assertion. Everything else, including Moon Rangers and
        // its Fox Points copy, must still match the original Games tab.
        text: await page.$eval('#panel-games', (panel) => {
          const normalized = (s) => s.replace(/\s+/g, ' ').trim();
          const full = normalized(panel.innerText);
          const added = panel.querySelector('a[href="/games/going-postal/"]');
          return added ? normalized(full.replace(normalized(added.innerText), '')) : full;
        }),
        href: await page.$eval('#panel-games a', (e) => e.getAttribute('href')),
        bg: await page.$eval('#panel-games a', (e) => getComputedStyle(e).backgroundImage),
      };
    });
    const cards = await b.page.$$eval('#panel-games a', (els) =>
      els.map(e => ({ href:e.getAttribute('href'), text:e.innerText.replace(/\s+/g,' ').trim() })));
    eq('Moon Rangers remains the first card', cards[0]?.href, '/games/moon-rangers/');
    eq('Going Postal is the separate second card', cards[1]?.href, '/games/going-postal/');
    ok('Going Postal has its own name and play action', /^Going Postal\b/.test(cards[1]?.text ?? '') && /Play Now/.test(cards[1]?.text ?? ''));
    ok('Moon Rangers still shows Fox Points', /\+25 FP \/ match/.test(cards[0]?.text ?? ''));
    await b.close();
  }
} finally {
  await env.stop();
}
process.exit(done());
