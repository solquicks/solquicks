// "Buy with card" (MoonPay): the button under the swap and on a bookings
// invoice. Connect-first, MoonPay opens in a new tab at the link the Worker
// signed (the page never builds or signs one itself), a refusal is shown in
// words, and coming back from MoonPay lands on the right tab with one notice.
// MoonPay itself is never reached: its page is stood in for.
//
//   npm run build:static && node test/browser/next-onramp.test.mjs

import { start, open, connect, ok, eq, done, WALLET } from './next-harness.mjs';

const env = await start();
const SIGNED = 'https://buy-sandbox.moonpay.com/?apiKey=pk_test_x&currencyCode=usdc_sol&walletAddress=' + WALLET + '&signature=abc%3D';
const standIn = async (page) => {
  await page.context().route(/moonpay\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<p>MoonPay stand-in</p>' }));
};

try {
  console.log('under the swap');
  {
    const asked = [];
    const b = await open(env, env.NEW, '/#swap', {
      wallet: true, before: standIn,
      worker: (p, url) => { if (p === '/api/onramp/moonpay') { asked.push(url.search); return { url: SIGNED, sandbox: true }; } },
    });
    await b.page.waitForSelector('#panel-swap.active .card-buy-go');
    eq('the button is there', (await b.page.textContent('#panel-swap .card-buy-go')).trim(), '💳 No crypto yet? Buy USDC with a card');

    // Not connected: it asks for a wallet first and opens nothing.
    await b.page.click('#panel-swap .card-buy-go');
    await b.page.waitForSelector('.wm-option:has-text("Test Wallet")');
    eq('signed out, it asks for a wallet instead', asked.length, 0);
    await b.page.click('.wm-option:has-text("Test Wallet")');
    await b.page.waitForFunction(() => !/Connect/.test(document.querySelector('#wallet-chip-label')?.textContent || 'Connect'));

    const [tab] = await Promise.all([b.page.waitForEvent('popup'), b.page.click('#panel-swap .card-buy-go')]);
    await tab.waitForURL(/moonpay\.com/);
    eq('MoonPay opens in a new tab at the signed link, unchanged', tab.url(), SIGNED);
    eq('the link was asked for this wallet, coming back to the swap', asked[0], '?wallet=' + WALLET + '&back=swap');
    ok('and the page says where it went', /new tab/.test(await b.page.textContent('#panel-swap .card-buy-note')));
    eq('the new tab cannot reach back into this page', await tab.evaluate(() => window.opener), null);
    eq('no page errors', b.errors.join(' | '), '');
    await b.close();
  }

  console.log('on a bookings invoice');
  {
    // Enough of the booking flow to reach an invoice. The first slot is the
    // rush one, so the total is 262.50 — a figure with pennies on purpose.
    // MoonPay only takes whole dollars, so the invoice has to round *up*:
    // rounding down would leave someone a cent short of what they owe.
    const NOW = Date.now();
    const first = new Date(NOW + 3 * 24 * 3600e3);
    first.setHours(10, 0, 0, 0);
    const SLOTS = [{ starts: first.getTime(), rush: true }, { starts: first.getTime() + 24 * 3600e3, rush: false }];
    const asked = [];
    const b = await open(env, env.NEW, '/#book', {
      wallet: true, before: standIn,
      worker: (p, url) => {
        if (p === '/api/onramp/moonpay') { asked.push(url.search); return { url: SIGNED, sandbox: true }; }
        if (p === '/api/booking/types') return { types: [{ id: 'space', name: 'X Space co-host', mode: 'slot', minutes: 60, price: 250, blurb: 'An hour on air.', includes: ['Prep call'] }], policy: { rush: 'Inside 48 hours is a rush, +50%.', currency: 'Paid in USDC.' }, discountPct: 0 };
        if (p === '/api/bundle/types') return { bundles: [], policy: {}, discountPct: 0 };
        if (p === '/api/booking/slots') return { slots: SLOTS };
        if (p === '/api/booking/hold') return { ref: 'FOX-SPC00R', totalUsd: 262.5, usdc: 262500000, payTo: 'Vote111111111111111111111111111111111111111', reference: 'SysvarRent111111111111111111111111111111111', holdUntil: NOW + 20 * 60000, serverNow: NOW, type: 'space', startsAt: SLOTS[0].starts, quote: { base: 250, rushPct: 50, discountPct: 0, total: 262.5 } };
        if (/\/watch$/.test(p)) return { status: 'pending' };
      },
    });
    await b.page.waitForSelector('#panel-book.active');
    await connect(b.page);
    await b.page.click('#panel-book .bk-card:has-text("X Space co-host") .bk-go');
    await b.page.click('#panel-book #bk-slots .bk-slot >> nth=0');
    for (const [k, v] of [['#bk-name', 'Acme'], ['#bk-contact', '@acme'], ['#bk-brief', 'Launch']]) await b.page.fill(k, v);
    await b.page.click('#bk-submit');
    await b.page.waitForSelector('#pay-qr img', { timeout: 8000 });

    await b.page.waitForSelector('#panel-book .card-buy-go');
    eq('the invoice button has its own wording', (await b.page.textContent('#panel-book .card-buy-go')).trim(), '💳 Need USDC? Buy it with a card');

    const [tab] = await Promise.all([b.page.waitForEvent('popup'), b.page.click('#panel-book .card-buy-go')]);
    await tab.waitForURL(/moonpay\.com/);
    eq('it asks for enough to cover the invoice, rounded up to whole dollars', asked[0], '?wallet=' + WALLET + '&back=book&amount=263');
    ok('and the page says where it went', /new tab/.test(await b.page.textContent('#panel-book .card-buy-note')));
    eq('no page errors', b.errors.join(' | '), '');
    await b.close();
  }

  console.log('when it is not switched on');
  {
    const b = await open(env, env.NEW, '/#swap', {
      wallet: true, before: standIn,
      worker: (p) => p === '/api/onramp/moonpay' ? { status: 503, body: { error: 'card purchases are not switched on yet', configured: false } } : undefined,
    });
    await b.page.waitForSelector('#panel-swap.active .card-buy-go');
    await connect(b.page);
    const popups = [];
    b.page.context().on('page', (p) => popups.push(p));
    await b.page.click('#panel-swap .card-buy-go');
    await b.page.waitForSelector('#panel-swap .card-buy-note.bad');
    eq('it says so in words', (await b.page.textContent('#panel-swap .card-buy-note')).trim(), 'Card purchases are not switched on yet.');
    await b.page.waitForTimeout(300);
    ok('and the blank tab it opened is closed again', popups.every((p) => p.isClosed()), popups.length);
    await b.close();
  }

  console.log('coming back from MoonPay');
  {
    const b = await open(env, env.NEW, '/?onramp=swap&transactionId=tx_1&transactionStatus=pending', { before: standIn });
    await b.page.waitForSelector('#panel-swap.active');
    eq('lands on the swap', await b.page.evaluate(() => location.hash), '#swap');
    eq('with the order details tidied out of the address', await b.page.evaluate(() => location.search), '');
    await b.page.waitForSelector('#panel-swap .card-buy-note.ok');
    ok('and says the coins are on their way', /on its way/.test(await b.page.textContent('#panel-swap .card-buy-note')));
    await b.page.reload();
    await b.page.waitForSelector('#panel-swap.active .card-buy-go');
    await b.page.waitForTimeout(300);
    eq('a reload does not announce it again', await b.page.$('#panel-swap .card-buy-note'), null);

    const f = await open(env, env.NEW, '/?onramp=book&transactionStatus=failed', { before: standIn });
    await f.page.waitForSelector('#panel-book.active');
    eq('coming back from a bookings purchase lands on bookings', await f.page.evaluate(() => location.hash), '#book');
    await f.close();

    const x = await open(env, env.NEW, '/?onramp=https://evil.example', { before: standIn });
    await x.page.waitForTimeout(800);
    ok('an address it does not know is ignored', !(await x.page.evaluate(() => location.hash)).includes('evil'));
    eq('no page errors', [...b.errors, ...x.errors].join(' | '), '');
    await x.close();
    await b.close();
  }
} finally {
  await env.stop?.();
}
process.exit(done());
