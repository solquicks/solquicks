// Feature 6 (Book The Fox): rate card, reference lookup, slot booking, enquiry,
// the basket, bundles (now / as you go / redeeming a credit), the ad slot and
// its artwork, and the Solana Pay screen. Checked against the answers saved in reference/, same stubs.
// The USDC payment transaction each page hands the wallet is compared byte for
// byte; nothing is ever sent anywhere.
//
//   npm run build:static && node test/browser/next-feature6.test.mjs

import { start, open, connect, text, ok, eq, done, WALLET } from './next-harness.mjs';
import { reference } from './reference.mjs';

const env = await start();
const NOW = Date.now();
const MIN = 60000;
const HOUR = 60 * MIN;
const PAY_TO = 'Vote111111111111111111111111111111111111111';
const REFERENCE = 'SysvarRent111111111111111111111111111111111';
const BLOCKHASH = 'EkSnNWid2cvwEVnVx9aBqawnmiCNiDgp3gUdkDPTKN1N';

// Slots at fixed local hours a few days out, so both pages group them the same.
const base = new Date(NOW + 3 * 24 * HOUR);
base.setHours(10, 0, 0, 0);
const SLOTS = [0, 0.5, 1, 1.5, 3, 24, 24.5, 48].map((h, i) => ({ starts: base.getTime() + h * HOUR, rush: i === 0 }));

const POLICY = { rush: 'Inside 48 hours is a rush, +50%.', holder: 'Moon Ranger holders get 30% off.', cancellation: 'Free up to a day before.', refunds: 'Refunded in USDC.', currency: 'Priced in dollars, paid in USDC.' };
let META = 'Delivered in a week · digital';
const opts_meta = () => META;
const TYPES = (discountPct = 0) => ({
  types: [
    { id: 'space', name: 'X Space co-host', mode: 'slot', minutes: 60, format: 'live on X', price: 250, blurb: 'An hour on air <b>together</b>.', includes: ['Prep call', 'Promo post'], note: 'Two guests at most.' },
    { id: 'custom', name: 'Custom artwork', mode: 'async', price: 120, blurb: 'Made for you.', includes: ['One piece'], meta: opts_meta() },
    { id: 'event', name: 'In person', mode: 'enquiry', price: 2000, blurb: 'Your event.', includes: [] },
    { id: 'consult', name: 'Consult', mode: 'slot', minutes: 60, price: 199.5, blurb: 'Talk it through.', includes: ['Notes after'], cta: 'Book an hour' },
  ],
  policy: POLICY,
  discountPct,
});
const PACKS = (discountPct = 0) => ({
  bundles: [
    { id: 'space-4', name: '4× X Space co-host', qty: 4, price: 800, fullPrice: 1000, perSession: 200, unitPrice: 250, mode: 'slot', typeId: 'space', minutes: 60, validDays: 90,
      yours: discountPct ? { total: 560, perSession: 140 } : undefined },
    { id: 'custom-3', name: '3× Custom artwork', qty: 3, price: 300, fullPrice: 360, perSession: 100, unitPrice: 120, mode: 'async', typeId: 'custom', validDays: 60,
      yours: discountPct ? { total: 210, perSession: 70 } : undefined },
  ],
  policy: { credits: 'One credit is one session.', expiry: 'Credits last 90 days.', cancellation: 'Credits are not refunded.', currency: 'Paid in USDC.' },
  discountPct,
});
const RATES = { rates: [{ weeks: 4, price: 500, label: '1 month', startsAt: NOW + 2 * 24 * HOUR }], nextFree: NOW + 9 * 24 * HOUR, taken: true, holderDiscountPct: 30, holder: false, discountPct: 0, rules: 'No scams, no gambling.' };

let EXPIRED = false;
const hold = (ref, usd, extra = {}) => ({ ref, totalUsd: usd, usdc: Math.round(usd * 1e6), payTo: PAY_TO, reference: REFERENCE, holdUntil: EXPIRED ? NOW - 1000 : NOW + 20 * MIN, serverNow: NOW, ...extra });

/** A Worker with every booking endpoint. `state.paid` marks references the watch reports as paid. */
function makeWorker(opts = {}) {
  const state = { paid: new Set(), refund: new Set(), gone: opts.gone || null, discount: opts.discount || 0, confirms: 0 };
  const worker = (p, url, body, method, auth) => {
    const q = url.searchParams;
    if (p === '/api/booking/types') return TYPES(state.discount);
    if (p === '/api/bundle/types') return PACKS(state.discount);
    if (p === '/api/booking/slots') return { slots: q.get('type') === 'custom' ? [] : SLOTS };
    if (p === '/api/banner/rates') {
      // A down server answers, so the fetch resolves and only reading the
      // rates throws. That used to happen outside the try and left the
      // panel on "Loading rates…" with nothing said.
      if (opts.adDown) return { status: 500, body: { error: 'server error' } };
      return opts.holder && auth ? { ...RATES, holder: true, discountPct: 30 } : RATES;
    }
    if (opts.signIn && /hold$/.test(p)) return { status: 401, body: { error: 'Sign in first.', signIn: true } };
    if (p === '/api/booking/hold') {
      if (body.type === 'event') return { ref: 'FOX-EVT001', type: 'event' };
      const rush = body.startsAt === SLOTS[0].starts;
      const total = rush ? 262.5 : body.type === 'consult' ? 199.5 : 250;
      return hold(body.type === 'consult' ? 'FOX-CON001' : 'FOX-SPC00' + (rush ? 'R' : '1'), total, {
        type: body.type, startsAt: body.startsAt, quote: { base: body.type === 'consult' ? 199.5 : 250, rushPct: rush ? 50 : 0, discountPct: rush ? 30 : 0, total },
        ...(body.type === 'consult' ? { calendly: 'https://calendly.com/x/hour' } : {}),
      });
    }
    if (p === '/api/banner/hold') return hold('AD-' + body.weeks + 'W', 500, { weeks: body.weeks, startsAt: NOW + 2 * 24 * HOUR, endsAt: NOW + (2 + 7 * body.weeks) * 24 * HOUR, baseUsd: 500, discountPct: 0 });
    if (p === '/api/bundle/hold') return hold('PACK-' + body.bundle.toUpperCase(), body.bundle === 'space-4' ? 800 : 300, { qty: body.bundle === 'space-4' ? 4 : 3, bookLater: !body.slots });
    if (p === '/api/cart/checkout') {
      if (state.gone && body.items.some((i) => i.ref === state.gone)) { const g = state.gone; state.gone = null; return { error: 'That time has gone', gone: true, ref: g }; }
      return hold('CART-0001', 1350, { items: body.items.map((i) => ({ kind: i.kind, ref: i.ref })), total: 1350 });
    }
    if (/\/watch$/.test(p)) {
      const ref = q.get('ref');
      if (state.refund.has(ref)) return { status: 'refund' };
      return state.paid.has(ref) ? { status: 'paid', signature: '5igPaid' + ref } : { status: 'pending' };
    }
    if (/\/confirm$/.test(p)) {
      state.confirms++;
      // The money has already left by the time confirm is called, so a failure
      // here must never be answered by sending a second payment.
      if (opts.confirmFailsOnce && state.confirms === 1) return { status: 500, body: { error: 'server error' } };
      return { ok: true };
    }
    if (p === '/api/booking/brief') return { ok: true };
    if (p === '/api/banner/creative') return body.url ? { ok: true } : { error: 'The link has to start with https://' };
    if (p === '/api/booking/lookup') {
      const ref = q.get('ref');
      if (ref === 'FOX-1') return { kind: 'booking', booking: { type: 'space', startsAt: SLOTS[3].starts, totalUsd: 250, status: 'paid' }, details: 'Talk about <script>x</script>' };
      if (ref === 'AD-1') return { kind: 'banner', banner: { startsAt: NOW, endsAt: NOW + 7 * 24 * HOUR, total: 300, status: 'paid', hasCreative: false } };
      if (ref === 'AD-2') return { kind: 'banner', banner: { startsAt: NOW, endsAt: NOW + 7 * 24 * HOUR, total: 300, status: 'paid', hasCreative: true, approved: true } };
      if (/^PACK-/.test(ref)) return bundleLook(ref);
      return { error: 'Nothing found with that reference.' };
    }
    if (p === '/api/bundle/lookup') return bundleLook(q.get('ref'));
    if (p === '/api/bundle/redeem') return { booking: { ref: 'FOX-RDM001', type: body.ref === 'PACK-CUSTOM-3' ? 'custom' : 'space', startsAt: body.startsAt || null }, bundle: { credits: { left: 1 } } };
  };
  return { state, worker };
}
function bundleLook(ref) {
  if (ref === 'PACK-UNPAID') return { kind: 'bundle', typeName: 'X Space', mode: 'slot', bundle: { ref, type: 'space', status: 'held', qty: 4 } };
  const async = ref === 'PACK-CUSTOM-3';
  return {
    kind: 'bundle', typeName: async ? 'Custom artwork' : 'X Space', mode: async ? 'async' : 'slot',
    bundle: { ref, type: async ? 'custom' : 'space', status: 'paid', qty: async ? 3 : 4, credits: { qty: async ? 3 : 4, used: 2, left: async ? 1 : 2, expiresAt: NOW + 80 * 24 * HOUR } },
    sessions: async ? [] : [{ ref: 'FOX-A', startsAt: SLOTS[1].starts, status: 'confirmed' }, { ref: 'FOX-B', startsAt: null, status: 'held' }],
  };
}

const rpc = (m, _params, opts = {}) => {
  if (m === 'getAccountInfo') return { context: { slot: 1 }, value: { data: ['', 'base64'], executable: false, lamports: 2039280, owner: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', rentEpoch: 0, space: 165 } };
  if (m === 'getLatestBlockhash') return { context: { slot: 1 }, value: { blockhash: BLOCKHASH, lastValidBlockHeight: 1000 } };
  if (m === 'getSignatureStatuses') {
    const history = !!(_params && _params[1] && _params[1].searchTransactionHistory);
    // The retry lookup cannot be reached. Nothing may be sent on a guess.
    if (opts.lookupFails && history) return { __rpcError: 'rpc down' };
    // A payment that failed on chain is dead: re-confirming it could never
    // succeed, so a retry has to send a new one.
    if (opts.txFails) return { context: { slot: 1 }, value: [{ slot: 1, confirmations: null, err: { InstructionError: [0, 'Custom'] }, confirmationStatus: 'processed' }] };
    // Lands in the last valid block: invisible to the ordinary status read
    // that happens before the height is checked, and visible only to the
    // lookup afterwards. Calling that expired would pay twice.
    if (opts.landsLate) {
      if (!history) return { context: { slot: 1 }, value: [null] };
      return { context: { slot: 1 }, value: [{ slot: 1, confirmations: null, err: null, confirmationStatus: 'confirmed' }] };
    }
    // Never on chain at all, and its blockhash can no longer be accepted.
    if (opts.dropped) return { context: { slot: 1 }, value: [null] };
    return { context: { slot: 1 }, value: [{ slot: 1, confirmations: null, err: null, confirmationStatus: 'confirmed' }] };
  }
  // Past the blockhash's last valid height, so the expiry path is taken.
  if (m === 'getBlockHeight') return opts.landsLate || opts.dropped ? 5000 : 10;
  return null;
};

const snap = async (page, tag) => {
  await page.waitForTimeout(450);
  return tag + ' ' + JSON.stringify({
    // The card button (MoonPay) is new, with nothing to compare it to on the old
    // page; next-onramp.test.mjs checks it. The Services | Contact switch is new
    // too, and next-feature1 checks that. Both are left out of the comparison.
    text: await page.$eval('#panel-book', (e) => {
      const card = [...e.querySelectorAll('.card-buy, .bk-switch')];
      card.forEach((n) => { n.style.display = 'none'; });
      const t = e.innerText;
      card.forEach((n) => { n.style.display = ''; });
      return t.replace(/held \d+:\d\d/, 'held ·').replace(/\s+/g, ' ').trim();
    }),
    qr: await page.$eval('#pay-qr img', (i) => i.src).catch(() => ''),
    off: await page.$$eval('#panel-book button[disabled]', (b) => b.filter((x) => x.checkVisibility()).map((x) => x.textContent.trim()).join('|')),
    on: await page.$$eval('#panel-book .on:not(.df-side), #panel-book .taken', (b) => b.filter((x) => x.checkVisibility()).map((x) => x.className + ':' + x.textContent.trim()).join('|')),
  });
};

/** Runs `script` and compares every snapshot, the requests and the alerts with the saved ones. */
async function both(label, opts, script) {
  const seen = {};
  {
    const w = makeWorker(opts);
    const b = await open(env, env.NEW, '/#book', { rpc: (m, params) => rpc(m, params, opts), signedIn: opts.signedIn, wallet: opts.wallet, worker: w.worker });
    await b.page.waitForSelector('#panel-book.active');
    await b.page.waitForSelector('#bk-list .bk-card');
    const snaps = [];
    const s = async (tag) => snaps.push(await snap(b.page, tag));
    await script(b.page, s, w.state, b);
    seen.new = {
      snaps,
      posts: b.calls.filter((c) => c.method === 'POST').map((c) => c.path + ' ' + JSON.stringify(c.body)),
      signed: await b.page.evaluate(() => (window.__wallet ? window.__wallet.signed : [])),
      errors: b.errors,
      modal: await b.page.$('#wm-backdrop').then((x) => !!x),
    };
    await b.close();
  }
  seen.saved = reference(label, seen.new);
  const n = Math.max(seen.saved.snaps.length, seen.new.snaps.length);
  for (let i = 0; i < n; i++) {
    const o = seen.saved.snaps[i] || '';
    if ((opts.fixed || []).includes(o.split(' {')[0])) continue;
    if (!eq(label + ': ' + o.split(' ')[0] + ' as saved', seen.new.snaps[i], o) && process.env.SHOW) console.log('     saved:', o);
  }
  if (!eq(label + ': requests as saved', JSON.stringify(seen.new.posts), JSON.stringify(seen.saved.posts)) && process.env.SHOW) console.log('     saved:', JSON.stringify(seen.saved.posts));
  eq(label + ': no page errors', seen.new.errors.join(' | '), '');
  return seen;
}

const click = (page, sel) => page.click('#panel-book ' + sel);
const fill = async (page, pairs) => { for (const [k, v] of pairs) await page.fill(k, v); };

try {
  console.log('ad slot, holder price');
  // The worker only knows a holder by their session. The rates used to be asked
  // for without it, so a holder was shown the card price until the hold.
  await both('ad holder', { holder: true, signedIn: true }, async (page, s) => {
    await click(page, '.bk-ad .bk-go'); await page.waitForSelector('#ad-submit'); await s('ad form');
  }).then((seen) => {
    ok('ad holder: shown $350, not $500', /\$350.*30% off, was \$500/.test(seen.new.snaps[0]), seen.new.snaps[0]);
  });

  console.log('ad slot, rates server down');
  await both('ad down', { adDown: true }, async (page, s) => {
    await click(page, '.bk-ad .bk-go');
    await page.waitForFunction(() => !/Loading rates/.test(document.body.innerText), null, { timeout: 8000 });
    await s('rates down');
  }).then((seen) => {
    ok('ad down: says so rather than spinning', /Could not load advertising rates/.test(seen.new.snaps[0]), seen.new.snaps[0]);
    ok('ad down: and says the space is still for sale', /still for sale/.test(seen.new.snaps[0]), seen.new.snaps[0]);
    ok('ad down: nothing left loading', !/Loading rates/.test(seen.new.snaps[0]), seen.new.snaps[0]);
  });

  console.log('rate card');
  await both('signed out', {}, async (page, s) => { await s('card'); });
  await both('holder discount', { discount: 30 }, async (page, s) => { await s('card'); });
  {
    // Hardening: a service's meta line comes from the creator's site config and is shown as text.
    META = 'Delivered in a week · <img src=x onerror=alert(1)>';
    const w = makeWorker();
    const b = await open(env, env.NEW, '/#book', { worker: w.worker });
    await b.page.waitForSelector('#bk-list .bk-card');
    eq('meta markup is shown as text', await b.page.$$eval('.bk-meta img', (x) => x.length), 0);
    ok('meta markup is shown as text (visible)', (await b.page.textContent('#bk-list')).includes('<img src=x'));
    await b.close();
    META = 'Delivered in a week · digital';
  }

  for (const [what, body] of [['no types', { policy: POLICY }], ['types without includes', { types: [{ id: 'x', name: 'X', mode: 'slot', price: 1 }], policy: POLICY }]]) {
    const seen = {};
    {
      const b = await open(env, env.NEW, '/#book', { worker: (p) => (p === '/api/booking/types' ? body : undefined) });
      await b.page.waitForSelector('#panel-book.active');
      await b.page.waitForTimeout(600);
      seen.new = { list: await b.page.$eval('#bk-list', (e) => e.innerText.trim()), errors: b.errors };
      await b.close();
    }
    seen.saved = reference('bad rate card, ' + what, seen.new);
    eq('bad rate card (' + what + '): as saved', seen.new.list, seen.saved.list);
    eq('bad rate card (' + what + '): no page errors', seen.new.errors.join(' | '), '');
  }

  console.log('reference lookup');
  await both('lookup', {}, async (page, s) => {
    await click(page, '.bk-find-row button'); await s('empty');
    await page.fill('#bk-find', 'nope'); await click(page, '.bk-find-row button'); await s('missing');
    await page.fill('#bk-find', 'fox-1'); await click(page, '.bk-find-row button'); await s('booking');
    await click(page, '.bk-back'); await s('back');
    await page.fill('#bk-find', 'AD-2'); await click(page, '.bk-find-row button'); await s('ad with art');
    await click(page, '.bk-back');
    await page.fill('#bk-find', 'ad-1'); await click(page, '.bk-find-row button'); await s('ad no art');
    await click(page, 'button:has-text("Send the artwork")'); await s('art form');
    await fill(page, [['#ad-sponsor', 'Acme'], ['#ad-headline', 'Hi']]);
    await click(page, '#ad-send'); await s('art refused');
    await page.fill('#ad-url', 'https://acme.test'); await click(page, '#ad-send'); await s('art sent');
    await click(page, 'button:has-text("Done")');
    await page.fill('#bk-find', 'PACK-UNPAID'); await click(page, '.bk-find-row button'); await s('bundle unpaid');
    await click(page, '.bk-back');
    await page.fill('#bk-find', 'PACK-1'); await click(page, '.bk-find-row button'); await s('bundle');
    await click(page, 'button:has-text("Book a session")'); await s('redeem slots');
    await click(page, '#redeem-slots .bk-slot >> nth=2'); await s('redeemed');
    await page.fill('#bk-brief-after', ''); await click(page, '#bk-brief-send'); await s('brief empty');
    await page.fill('#bk-brief-after', 'Guests: @a'); await click(page, '#bk-brief-send'); await s('brief sent');
    await click(page, 'button:has-text("Book another")'); await s('bundle again');
  });

  console.log('a slot, paid with the connected wallet');
  const paid = await both('slot + wallet', { signedIn: true, wallet: true }, async (page, s) => {
    await connect(page);
    await click(page, '.bk-card:has-text("X Space co-host") .bk-go'); await s('slots');
    await click(page, '#bk-slots .bk-slot >> nth=0'); await s('form');
    await click(page, '#bk-submit'); await s('needs details');
    await click(page, 'button:has-text("← Change time")'); await s('change time');
    await click(page, '#bk-slots .bk-slot >> nth=0');
    await fill(page, [['#bk-name', 'Acme'], ['#bk-contact', '@acme'], ['#bk-brief', 'Launch']]);
    await click(page, '#bk-submit');
    await page.waitForSelector('#pay-qr img', { timeout: 8000 });
    await s('pay screen');
    await click(page, '#pay-wallet');
    await page.waitForSelector('.bk-done', { timeout: 15000 });
    await s('booked');
  });
  eq('slot + wallet: the wallet was asked to sign once', paid.new.signed.length + '/' + paid.saved.signed.length, '1/1');
  eq('slot + wallet: the USDC transaction is byte for byte the saved one', JSON.stringify(paid.new.signed), JSON.stringify(paid.saved.signed));
  ok('slot + wallet: it moves 262.50 USDC (262500000 units)', paid.new.signed[0] && Buffer.from(paid.new.signed[0]).includes(Buffer.from([12, ...new Uint8Array(new BigUint64Array([262500000n]).buffer), 6])), 'TransferChecked data not found');
  ok('slot + wallet: confirmed with the reference', paid.new.posts.some((p) => p.startsWith('/api/booking/confirm {"ref":"FOX-SPC00R"')), paid.new.posts);

  // The money leaves the wallet before confirm is called. sendUsdc used to run
  // again on every press of "Try again" and the first signature was thrown
  // away, so a confirm that failed charged the customer a second time — while
  // the page promised "you will not be charged twice".
  console.log('try again after a failed confirm pays once, not twice');
  const reconfirm = await both('retry after a failed confirm', { signedIn: true, wallet: true, confirmFailsOnce: true }, async (page, s) => {
    await connect(page);
    await click(page, '.bk-card:has-text("X Space co-host") .bk-go');
    await click(page, '#bk-slots .bk-slot >> nth=0');
    await fill(page, [['#bk-name', 'Acme'], ['#bk-contact', '@acme'], ['#bk-brief', 'Launch']]);
    await click(page, '#bk-submit');
    await page.waitForSelector('#pay-qr img', { timeout: 8000 });
    await click(page, '#pay-wallet');
    await page.waitForFunction(() => /Try again/.test(document.querySelector('#pay-wallet')?.textContent || ''), null, { timeout: 15000 });
    await s('confirm failed');
    await click(page, '#pay-wallet');
    await page.waitForSelector('.bk-done', { timeout: 15000 });
    await s('booked on the second confirm');
  });
  eq('failed confirm: the wallet was asked to sign once, not twice', reconfirm.new.signed.length + '/' + reconfirm.saved.signed.length, '1/1');
  eq('failed confirm: both pages behave the same', JSON.stringify(reconfirm.new.snaps), JSON.stringify(reconfirm.saved.snaps));
  ok('failed confirm: the second attempt re-confirms the same signature',
    (() => {
      const c = reconfirm.new.posts.filter((x) => /\/confirm /.test(x));
      return c.length === 2 && c[0] === c[1];
    })(), reconfirm.new.posts);
  ok('failed confirm: it ends up booked', /booked on the second confirm/.test(reconfirm.new.snaps.join(' ')), reconfirm.new.snaps);

  // The other half of the same rule: a payment that is genuinely dead must not
  // be re-confirmed for ever. Remembering one of those would leave the
  // customer unable to pay for this booking at all.
  console.log('try again after an on-chain failure does send a new payment');
  const dead = await both('retry after an on-chain failure', { signedIn: true, wallet: true, txFails: true }, async (page, s) => {
    await connect(page);
    await click(page, '.bk-card:has-text("X Space co-host") .bk-go');
    await click(page, '#bk-slots .bk-slot >> nth=0');
    await fill(page, [['#bk-name', 'Acme'], ['#bk-contact', '@acme'], ['#bk-brief', 'Launch']]);
    await click(page, '#bk-submit');
    await page.waitForSelector('#pay-qr img', { timeout: 8000 });
    await click(page, '#pay-wallet');
    await page.waitForFunction(() => /Try again/.test(document.querySelector('#pay-wallet')?.textContent || ''), null, { timeout: 20000 });
    await s('failed on chain');
    await click(page, '#pay-wallet');
    await page.waitForFunction(() => /Try again/.test(document.querySelector('#pay-wallet')?.textContent || ''), null, { timeout: 20000 });
    await s('and again');
  });
  eq('dead payment: a second transaction is sent, not a re-confirm', dead.new.signed.length + '/' + dead.saved.signed.length, '2/2');
  ok('dead payment: nothing was confirmed', !dead.new.posts.some((x) => /\/confirm /.test(x)), dead.new.posts);

  // The status is read BEFORE the block height, so a payment that lands in the
  // last valid block is invisible until afterwards. Declaring it expired on the
  // height alone — and letting a retry send a new one — charges for a payment
  // that actually went through.
  console.log('a payment that lands in the last valid block is not called expired');
  const late = await both('lands in the last valid block', { signedIn: true, wallet: true, landsLate: true }, async (page, s) => {
    await connect(page);
    await click(page, '.bk-card:has-text("X Space co-host") .bk-go');
    await click(page, '#bk-slots .bk-slot >> nth=0');
    await fill(page, [['#bk-name', 'Acme'], ['#bk-contact', '@acme'], ['#bk-brief', 'Launch']]);
    await click(page, '#bk-submit');
    await page.waitForSelector('#pay-qr img', { timeout: 8000 });
    await click(page, '#pay-wallet');
    await page.waitForSelector('.bk-done', { timeout: 20000 });
    await s('booked on the payment that landed');
  });
  eq('lands late: paid once, never twice', late.new.signed.length + '/' + late.saved.signed.length, '1/1');
  ok('lands late: it was confirmed', late.new.posts.some((x) => /\/confirm /.test(x)), late.new.posts);

  // The other side of that: one that really never landed, and whose blockhash
  // can no longer be accepted, has to be payable again — otherwise the
  // customer is stuck on this order for as long as the hold lasts.
  console.log('a payment that never landed can be sent again');
  const dropped = await both('never landed', { signedIn: true, wallet: true, dropped: true }, async (page, s) => {
    await connect(page);
    await click(page, '.bk-card:has-text("X Space co-host") .bk-go');
    await click(page, '#bk-slots .bk-slot >> nth=0');
    await fill(page, [['#bk-name', 'Acme'], ['#bk-contact', '@acme'], ['#bk-brief', 'Launch']]);
    await click(page, '#bk-submit');
    await page.waitForSelector('#pay-qr img', { timeout: 8000 });
    await click(page, '#pay-wallet');
    await page.waitForFunction(() => /Try again/.test(document.querySelector('#pay-wallet')?.textContent || ''), null, { timeout: 25000 });
    await s('expired');
    await click(page, '#pay-wallet');
    await page.waitForFunction(() => (window.__wallet?.signed?.length || 0) >= 2, null, { timeout: 25000 });
    await s('sent again');
  });
  eq('never landed: a second payment is allowed', dropped.new.signed.length + '/' + dropped.saved.signed.length, '2/2');

  // And when we cannot tell, nothing is sent. This is the case that charges
  // somebody twice if it is guessed at.
  console.log('when the lookup fails nothing more is sent');
  const blind = await both('lookup fails', { signedIn: true, wallet: true, confirmFailsOnce: true, lookupFails: true }, async (page, s) => {
    await connect(page);
    await click(page, '.bk-card:has-text("X Space co-host") .bk-go');
    await click(page, '#bk-slots .bk-slot >> nth=0');
    await fill(page, [['#bk-name', 'Acme'], ['#bk-contact', '@acme'], ['#bk-brief', 'Launch']]);
    await click(page, '#bk-submit');
    await page.waitForSelector('#pay-qr img', { timeout: 8000 });
    await click(page, '#pay-wallet');
    await page.waitForFunction(() => /Try again/.test(document.querySelector('#pay-wallet')?.textContent || ''), null, { timeout: 20000 });
    await s('confirm failed');
    await click(page, '#pay-wallet');
    await page.waitForFunction(() => /Try again/.test(document.querySelector('#pay-wallet')?.textContent || ''), null, { timeout: 20000 });
    await s('still checking');
  });
  eq('lookup fails: nothing further was sent', blind.new.signed.length + '/' + blind.saved.signed.length, '1/1');
  ok('lookup fails: and it says so', /Nothing further has been sent/.test(blind.new.snaps.join(' ')), blind.new.snaps);

  console.log('consult: no rush, calendly link, brief');
  await both('consult', {}, async (page, s, state) => {
    await click(page, '.bk-card:has-text("Consult") .bk-go');
    await click(page, '#bk-slots .bk-slot >> nth=3');
    await fill(page, [['#bk-name', 'Acme'], ['#bk-contact', 'a@b.c']]);
    await click(page, '#bk-submit');
    await page.waitForSelector('#pay-status');
    await s('pay');
    state.paid.add('FOX-CON001');
    await page.waitForSelector('.bk-done', { timeout: 8000 });
    await s('paid by scan');
  });

  console.log('enquiry and made-to-order');
  await both('enquiry', {}, async (page, s) => {
    await click(page, '.bk-card:has-text("In person") .bk-go'); await s('form');
    await fill(page, [['#bk-name', 'Acme'], ['#bk-contact', '@acme']]);
    await click(page, '#bk-submit'); await s('sent');
    await click(page, 'button:has-text("Book something else")'); await s('back');
    await click(page, '.bk-card:has-text("Custom artwork") .bk-go'); await s('async form');
  });

  console.log('the basket');
  // Deliberate fixes, checked below: the old page wiped the "taken out of your basket"
  // message the moment it set it, and left a dropped line on the review screen.
  const basket = await both('basket', { gone: 'FOX-SPC001', fixed: ['a line went', 'dropped a line'] }, async (page, s, state) => {
    await click(page, '.bk-card:has-text("X Space co-host") .bk-go');
    await click(page, '#bk-slots .bk-slot >> nth=2');
    await fill(page, [['#bk-name', 'Acme'], ['#bk-contact', '@acme']]);
    await click(page, '#bk-add'); await s('one in basket');
    await click(page, '.bk-ad .bk-go'); await s('ad form');
    // One length on sale now, already selected, so there is nothing to pick.
    await s('a month');
    await click(page, '#ad-add'); await s('ad needs details');
    await fill(page, [['#ad-name', 'Acme'], ['#ad-contact', '@acme']]);
    await click(page, '#ad-add'); await s('two in basket');
    await click(page, '.bk-ad .bk-go');
    await fill(page, [['#ad-name', 'Acme'], ['#ad-contact', '@acme']]);
    await click(page, '#ad-add'); await s('same ad twice is one line');
    await click(page, '.bk-cart-go'); await s('checkout');
    await click(page, '#cart-go'); await s('a line went');
    await click(page, '.bk-cart-x'); await s('dropped a line');
  });
  const step = (who, tag) => basket[who].snaps.find((x) => x.startsWith(tag + ' {'));
  ok('basket: says which line went and why', step('new', 'a line went').includes('That time has gone. It has been taken out of your basket — the rest is still here.'), step('new', 'a line went'));
  // Once the expired session is taken out, the advertising line is what is left,
  // and the review shows that and only that. The ad used to be two lines here
  // because two run lengths were on sale; a month is the only one now.
  ok('basket: review shows only what is left when a line goes',
    step('new', 'a line went').includes('Advertising · ') && step('new', 'a line went').includes('Total $500'),
    step('new', 'a line went'));
  ok('basket: dropping the last line empties the basket',
    !step('new', 'dropped a line').includes('YOUR BASKET'), step('new', 'dropped a line'));
  await both('basket paid', {}, async (page, s, state) => {
    await click(page, '.bk-card:has-text("X Space co-host") .bk-go');
    await click(page, '#bk-slots .bk-slot >> nth=2');
    await fill(page, [['#bk-name', 'Acme'], ['#bk-contact', '@acme']]);
    await click(page, '#bk-add');
    await click(page, '.bk-ad .bk-go');
    await fill(page, [['#ad-name', 'Acme'], ['#ad-contact', '@acme']]);
    await click(page, '#ad-add');
    await click(page, '.bk-cart-go');
    await click(page, '#cart-go');
    await page.waitForSelector('#pay-status');
    await s('pay');
    state.paid.add('CART-0001');
    await page.waitForSelector('.bk-done', { timeout: 8000 });
    await s('done');
    await click(page, 'button:has-text("Add your banner artwork")'); await s('art');
  });

  console.log('bundles');
  await both('bundle now', {}, async (page, s, state) => {
    await click(page, '.bk-pack:has-text("4×") .bk-go'); await s('choice');
    await click(page, '#pack-now'); await s('slots');
    for (const n of [0, 2, 4]) await click(page, '#pack-next .bk-slot >> nth=' + n);
    await s('three picked, overlaps greyed');
    await click(page, '#pack-next .bk-slot >> nth=2'); await s('unpicked one');
    for (const n of [5, 7]) await click(page, '#pack-next .bk-slot >> nth=' + n);
    await s('four, the rest greyed');
    await click(page, '.bk-picked .bk-go'); await s('form');
    await click(page, 'button:has-text("← Change times")'); await s('change times');
    for (const n of [7, 2]) await click(page, '#pack-next .bk-slot >> nth=' + n);
    await s('swapped one');
    await click(page, '.bk-picked .bk-go');
    await fill(page, [['#pack-name', 'Acme'], ['#pack-contact', '@acme']]);
    await click(page, '#pack-submit');
    await page.waitForSelector('#pay-status');
    await s('pay');
    state.paid.add('PACK-SPACE-4');
    await page.waitForSelector('.bk-done', { timeout: 8000 });
    await s('bought');
  });
  await both('bundle later + credit', { discount: 30 }, async (page, s, state) => {
    await click(page, '.bk-pack:has-text("3×") .bk-go'); await s('form straight away');
    await fill(page, [['#pack-name', 'Acme'], ['#pack-contact', '@acme']]);
    await click(page, '#pack-submit');
    await page.waitForSelector('#pay-status');
    await s('pay');
    state.paid.add('PACK-CUSTOM-3');
    await page.waitForSelector('.bk-done', { timeout: 8000 });
    await s('bought');
    await click(page, 'button:has-text("Book your first session")'); await s('bundle');
    await click(page, 'button:has-text("Use a credit")'); await s('used');
  });

  console.log('holds that end, refunds, signing in first');
  await both('refund', {}, async (page, s, state) => {
    await click(page, '.bk-card:has-text("X Space co-host") .bk-go');
    await click(page, '#bk-slots .bk-slot >> nth=2');
    await fill(page, [['#bk-name', 'Acme'], ['#bk-contact', '@acme']]);
    await click(page, '#bk-submit');
    await page.waitForSelector('#pay-status');
    state.refund.add('FOX-SPC001');
    await page.waitForSelector('#pay-status.ended', { timeout: 8000 });
    await s('refunded');
  });
  EXPIRED = true;
  await both('hold already over', { wallet: true }, async (page, s) => {
    await click(page, '.bk-card:has-text("X Space co-host") .bk-go');
    await click(page, '#bk-slots .bk-slot >> nth=2');
    await fill(page, [['#bk-name', 'Acme'], ['#bk-contact', '@acme']]);
    await click(page, '#bk-submit');
    await page.waitForSelector('#pay-status.ended', { timeout: 8000 });
    await s('ended');
  });
  EXPIRED = false;
  const signIn = await both('sign in first', { signIn: true }, async (page, s) => {
    await click(page, '.bk-card:has-text("X Space co-host") .bk-go');
    await click(page, '#bk-slots .bk-slot >> nth=2');
    await fill(page, [['#bk-name', 'Acme'], ['#bk-contact', '@acme']]);
    await click(page, '#bk-submit');
    await page.waitForTimeout(300);
    await page.keyboard.press('Escape');
    await s('asked to sign in');
  });
  ok('sign in first: the message says what to do', signIn.new.snaps[0].includes('Connect your wallet first'), signIn.new.snaps[0]);
  {
    const w = makeWorker({});
    const b = await open(env, env.NEW, '/#book', {
      rpc: (m, params) => rpc(m, params, {}),
      worker: (p, ...a) => (p === '/api/booking/slots' ? { slots: SLOTS.map((x, i) => ({ ...x, confirm: i === 1 })) } : w.worker(p, ...a)),
    });
    await b.page.waitForSelector('#bk-list .bk-card');
    await click(b.page, '.bk-card:has-text("X Space co-host") .bk-go');
    await b.page.waitForSelector('#bk-slots .bk-slot');
    eq('only the unsure time is marked', await b.page.locator('#bk-slots .bk-tbc').count(), 1);
    ok('and the page says it can still be booked', /can still be booked and paid for/.test(await text(b.page, '#bk-slots')));
    eq('it can be picked', await b.page.locator('#bk-slots .bk-slot >> nth=1').isEnabled(), true);
    await b.close();
  }
  // On a creator's site the times, the hold and the services are theirs. Asking
  // for times without saying whose offered ours, and refused every service of
  // their own. Bundles are only ever ours, so none are offered there.
  {
    const SITE = { slug: 'ripple', name: 'Ripple', handle: 'ripple', tagline: 'Waves', avatar: null, socials: [], topTabs: ['book'], moreTabs: [], brand: null };
    const w = makeWorker({});
    const b = await open(env, env.NEW, '/c/ripple#book', {
      wallet: true, signedIn: true, rpc: (m, params) => rpc(m, params, {}),
      worker: (p, ...a) => (p === '/api/site' ? { site: SITE } : w.worker(p, ...a)),
    });
    await b.page.waitForSelector('#bk-list .bk-card');
    await click(b.page, '.bk-card:has-text("X Space co-host") .bk-go');
    await click(b.page, '#bk-slots .bk-slot >> nth=2');
    await fill(b.page, [['#bk-name', 'Acme'], ['#bk-contact', '@acme']]);
    await click(b.page, '#bk-submit');
    await b.page.waitForSelector('#pay-status', { timeout: 8000 }).catch(() => {});
    for (const what of ['types', 'slots']) {
      const asked = b.calls.filter((c) => c.path === '/api/booking/' + what).map((c) => c.search);
      ok("a creator's site: asks for its own " + what, asked.length === 1 && /[?&]site=ripple(&|$)/.test(asked[0]), asked);
    }
    eq("a creator's site: the booking is made with them", b.calls.filter((c) => c.path === '/api/booking/hold').map((c) => c.body.site).join(), 'ripple');
    eq("a creator's site: our bundles are not asked for", b.calls.filter((c) => c.path === '/api/bundle/types').length, 0);
    await b.close();
  }
} finally {
  await env.stop();
}
done();
