// The checkout (#checkout): choosing a plan and a domain, the code, paying the
// exact amount to the right place once, and coming back to an order half done.
//
//   npm run build:static && node test/browser/next-checkout.test.mjs

import { PublicKey, VersionedTransaction } from '@solana/web3.js';
import { start, open, connect, ok, eq, text, done, WALLET } from './next-harness.mjs';

const TREASURY = '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU';
const REFERENCE = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', TOKEN = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', ATA = 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL';
const k = (x) => new PublicKey(x);
const usdcOf = (who) => PublicKey.findProgramAddressSync([k(who).toBuffer(), k(TOKEN).toBuffer(), k(USDC).toBuffer()], k(ATA))[0].toBase58();
const plan = (id, name, usd, nextUsd, more) => ({ id, name, usd, nextUsd, features: 'all', platformPct: 1, swapPct: 25, ownDomain: true, renewalYears: 0, ...more });
const PLANS = {
  agreement: 'v1', agreementUrl: 'https://solquicks.com/agreement', domains: true,
  plans: [plan('scout', 'Scout', 0, null, { platformPct: 50, swapPct: 50, ownDomain: false }), plan('pro', 'Pro', 100, 150, { features: 'swap+3' }),
    plan('fox', 'Fox', 200, 400), plan('founder', 'Founder', 500, 1000, { renewalYears: 3 })],
};
const FOUND = [
  { name: 'nova.com', available: true, sellable: true, buyCents: 1190, renewCents: 2190, founderCovers: true },
  { name: 'nova.xyz', available: false }, { name: 'nova.fun', available: null }, { name: 'nova.app', available: true, sellable: false },
];

function world(more = {}) {
  const w = { plans: PLANS, orders: [], holds: [], asked: [], landed: true, balance: 9000, sendErr: null, ...more };
  w.make = (o) => ({
    ref: 'PLAN-1', plan: 'fox', status: 'held', code: null, listUsdc: 200e6, discountUsdc: 0, usdc: 200e6, payTo: TREASURY, reference: REFERENCE,
    holdUntil: Date.now() + 30 * 60e3, serverNow: Date.now(), entitlement: null, domain: null, refundable: false, refundUsdc: 0, ...o,
  });
  const paid = (o) => ({ ...o, status: 'paid', payTo: null, reference: null, entitlement: { id: 'ent1', usedBy: null }, refundable: true, refundUsdc: o.usdc - (o.domain ? o.domain.usdc : 0) });
  w.worker = (p, url, body) => {
    if (p === '/api/checkout/plans') return w.plans || { status: 404, body: { error: 'not found' } };
    if (p === '/api/domains/search') { w.asked.push(url.searchParams.get('name')); return { results: FOUND }; }
    if (p === '/api/checkout/mine') return { orders: w.orders };
    if (p === '/api/checkout/hold') {
      w.holds.push(body);
      if (w.refuse) { const r = w.refuse; w.refuse = null; return r; }
      const off = body.code ? 20e6 : 0, dom = body.domain ? { name: body.domain, usdc: body.domainCents * 1e4, renewCents: body.domainRenewCents } : null;
      w.orders = [w.make({ plan: body.plan, code: body.code || null, discountUsdc: off, domain: dom, usdc: 200e6 - off + (dom ? dom.usdc : 0) })];
      return w.orders[0];
    }
    if (p === '/api/checkout/order') {
      w.looked = url.searchParams.get('signature');
      if (w.settles) w.orders = [paid(w.orders[0])];
      return w.orders[0];
    }
    if (p === '/api/checkout/cancel') { w.cancelled = body.ref; w.orders = []; return w.make({ status: 'held', payTo: null }); }
    if (p === '/api/checkout/refund') { w.orders = [{ ...w.orders[0], status: 'refunded', refundable: false }]; return w.orders[0]; }
    return undefined;
  };
  w.rpc = (m, params) => {
    if (m === 'getTokenAccountsByOwner') return { context: { slot: 1 }, value: [{ pubkey: usdcOf(WALLET), account: { owner: TOKEN, lamports: 1, executable: false, rentEpoch: 0, data: { program: 'spl-token', space: 165, parsed: { type: 'account', info: { tokenAmount: { uiAmount: w.balance } } } } } }] };
    if (m === 'getAccountInfo') return { context: { slot: 1 }, value: { owner: TOKEN, lamports: 1, executable: false, rentEpoch: 0, data: ['', 'base64'] } };
    if (m === 'getLatestBlockhash') return { context: { slot: 1 }, value: { blockhash: '11111111111111111111111111111111', lastValidBlockHeight: 100 } };
    if (m === 'getBlockHeight') return 1;
    if (m === 'getSignatureStatuses') return { context: { slot: 1 }, value: [w.landed ? { slot: 1, confirmations: 1, err: w.sendErr, confirmationStatus: 'confirmed' } : null] };
    return null;
  };
  return w;
}

const env = await start();
const go = (w, o = {}) => open(env, env.NEW, (o.at || '/') + '#checkout', { worker: w.worker, rpc: w.rpc, signedIn: true, wallet: true, viewport: { width: 1200, height: 1000 }, ...o });
const P = '#panel-checkout ';
const button = (b, name) => b.page.click(P + `button:has-text("${name}")`);
const see = (b, words) => b.page.waitForFunction(([s, t]) => (document.querySelector(s)?.innerText || '').includes(t), ['#panel-checkout', words], { timeout: 9000 }).then(() => true, () => false);
const signedCount = (b) => b.page.evaluate(() => window.__wallet.signAndSend);
const kept = (b) => b.page.evaluate(() => localStorage.getItem('plan-payment:PLAN-1'));

console.log('\nnot on sale');
{
  const b = await go(world({ plans: null }));
  ok('it says so', await see(b, 'Plans are not on sale yet'));
  eq('with nothing to buy', await b.page.locator(P + 'form').count(), 0);
  await b.close();
  const c = await go(world({ plans: { ...PLANS, agreementUrl: null } }));
  ok('and nothing is sold without an agreement to read', await see(c, 'Plans are not on sale yet'));
  await c.close();
}

console.log('\nchoosing');
{
  const w = world();
  const b = await go(w, { at: '/?code=event2027' });
  ok('the plans are listed', await see(b, 'Founder'));
  const all = await text(b.page, P);
  ok('with their prices from the server', all.includes('$100') && all.includes('$200') && all.includes('$500'), all.slice(0, 300));
  ok('and what you keep', all.includes('99% of your sales and 75% of your swap fees'));
  ok('Founder says its renewals and the limit', all.includes('3 years of domain renewals, for domains up to $30 a year'));
  eq('a code in the link is filled in', await b.page.inputValue('#ck-code'), 'EVENT2027');
  await b.page.fill('#ck-name', 'nova'); await button(b, 'Search');
  ok('a free name shows both prices', await see(b, '$11.90 the first year'), await text(b.page, P));
  ok('and the yearly one', (await text(b.page, P + '.ck-names')).includes('Then $21.90 a year'));
  const list = await text(b.page, P + '.ck-names');
  ok('taken, unchecked and unsellable are told apart', list.includes('nova.xyz Taken') && list.includes('nova.fun Couldn’t check it') && list.includes('nova.app Can’t be bought here'), list);
  eq('only the free one can be picked', await b.page.locator(P + '.ck-names input').count(), 1);
  await b.page.click(P + '.ck-names label');
  ok('what to know comes before paying', (await text(b.page, P + '.ck-know')).includes('can’t be refunded'));
  ok('the total has the domain in it', (await text(b.page, P + 'form .ck-total')).includes('$211.90'));
  await b.page.click(P + '.ck-plans label:has-text("Founder")');
  ok('Founder covers the renewals', (await text(b.page, P + '.ck-names')).includes('Then 3 renewals included'));
  ok('it can’t go on until they agree', await b.page.isDisabled(P + 'button:has-text("Review and pay")'));
  await b.page.click(P + '.ck-agree input');
  await button(b, 'Review and pay');
  ok('the order opens', await see(b, 'Pay for your Founder plan'));
  eq('it sends what was chosen and never a total', JSON.stringify(w.holds[0]),
    JSON.stringify({ plan: 'founder', agreement: 'v1', code: 'EVENT2027', domain: 'nova.com', domainCents: 1190, domainRenewCents: 2190 }));
  ok('the code shows as money off', (await text(b.page, P)).includes('Code EVENT2027 −$20'), await text(b.page, P));
  eq('no page errors', b.errors.join('|'), '');
  await b.close();
}

console.log('\nwhen the server says no');
{
  const w = world({ refuse: { status: 409, body: { error: 'the price of that name has changed', domain: { ...FOUND[0], buyCents: 1290 } } } });
  const b = await go(w);
  await see(b, 'Founder');
  await b.page.fill('#ck-name', 'nova'); await button(b, 'Search'); await b.page.click(P + '.ck-names label');
  await b.page.click(P + '.ck-agree input'); await button(b, 'Review and pay');
  ok('a new price is said', await see(b, 'the price of that name has changed'));
  ok('and shown in the total', (await text(b.page, P + 'form .ck-total')).includes('$212.90'), await text(b.page, P + 'form .ck-total'));
  w.refuse = { status: 409, body: { error: 'you already have an order open', order: w.make({ plan: 'pro' }) } };
  await button(b, 'Review and pay');
  ok('an order already open is brought back', await see(b, 'Pay for your Pro plan'));
  await button(b, 'Cancel and choose again');
  ok('and can be cancelled', await see(b, 'Choose your plan') && w.cancelled === 'PLAN-1');
  await b.close();
}

console.log('\npaying');
{
  const w = world({ settles: true }); w.orders = [w.make({ usdc: 211.9e6, domain: { name: 'nova.com', usdc: 11.9e6, renewCents: 2190 } })];
  const b = await go(w);
  ok('an open order is found again on load', await see(b, 'Pay for your Fox plan'));
  ok('with its time left', /\d\d:\d\d/.test(await text(b.page, P + '.ck-clock')), await text(b.page, P + '.ck-clock'));
  await connect(b.page);
  await button(b, 'Pay $211.90 USDC');
  ok('it is settled', await see(b, 'Your Fox plan is ready'));
  eq('one payment is asked for', await signedCount(b), 1);
  const tx = VersionedTransaction.deserialize(Uint8Array.from(await b.page.evaluate(() => window.__wallet.signed[0])));
  const keys = tx.message.staticAccountKeys.map((x) => x.toBase58()), ix = tx.message.compiledInstructions[0];
  const at = ix.accountKeyIndexes.map((i) => keys[i]);
  eq('one instruction', tx.message.compiledInstructions.length, 1);
  eq('a checked token transfer', keys[ix.programIdIndex] + ix.data[0], TOKEN + 12);
  eq('of exactly the total', String(Buffer.from(ix.data).readBigUInt64LE(1)), '211900000');
  eq('from theirs, in USDC, to ours, signed by them, with the reference', at.join(), [usdcOf(WALLET), USDC, usdcOf(TREASURY), WALLET, REFERENCE].join());
  ok('the server is given the signature', !!w.looked && w.looked.length > 80, w.looked);
  eq('which is forgotten once settled', await kept(b), null);
  ok('the domain’s next step is said', (await text(b.page, P)).includes('nova.com before buying it'));
  await button(b, 'Get a refund');
  ok('a refund leaves the bought domain out, and asks first', (await text(b.page, P)).includes('Yes, refund $200') && w.orders[0].status === 'paid');
  await button(b, 'Yes, refund');
  ok('then says it is on its way', await see(b, 'This order is being refunded'));
  await b.close();
}

console.log('\na payment not seen yet');
{
  const w = world(); w.orders = [w.make()];
  const b = await go(w); await see(b, 'Pay for'); await connect(b.page); await button(b, 'Pay $200 USDC');
  ok('the page says it is checking', await see(b, 'Checking your payment'));
  ok('the signature is kept', !!(await kept(b)));
  eq('and there is no second Pay button', await b.page.locator(P + 'button:has-text("Pay $")').count(), 0);
  await b.page.reload();
  ok('after a reload it is still checking', await see(b, 'Checking your payment'));
  eq('with nothing to pay twice', await b.page.locator(P + 'button:has-text("Pay $")').count(), 0);
  w.settles = true;
  ok('and it settles by itself', await see(b, 'Your Fox plan is ready'));
  await b.close();
}
{
  // The signature is kept before the chain has been heard from at all.
  const w = world({ landed: false }); w.orders = [w.make()];
  const b = await go(w); await see(b, 'Pay for'); await connect(b.page); await button(b, 'Pay $200 USDC');
  ok('closing the page mid-payment loses nothing', await b.page.waitForFunction(() => localStorage.getItem('plan-payment:PLAN-1'), null, { timeout: 5000 }).then(() => true, () => false));
  await b.close();
}
{
  const w = world({ sendErr: { InstructionError: [0, 'Custom'] } }); w.orders = [w.make()];
  const b = await go(w); await see(b, 'Pay for'); await connect(b.page); await button(b, 'Pay $200 USDC');
  ok('one that failed on chain can be tried again', await see(b, 'nothing was taken'));
  eq('and is not kept', await kept(b), null);
  ok('the Pay button is back', await b.page.isVisible(P + 'button:has-text("Pay $200 USDC")'));
  await b.close();
}
{
  const w = world({ balance: 12.5 }); w.orders = [w.make()];
  const b = await go(w); await see(b, 'Pay for'); await connect(b.page); await button(b, 'Pay $200 USDC');
  ok('too little USDC is said before the wallet is asked', await see(b, 'This wallet has $12.50 USDC. You need $200.'));
  eq('and nothing is signed', await signedCount(b), 0);
  await b.close();
}

console.log('\nran out');
{
  const w = world(); w.orders = [w.make({ holdUntil: Date.now() + 2500 })];
  const b = await go(w);
  ok('the time ends on screen', await see(b, 'This order ran out'));
  eq('with nowhere to pay', await b.page.locator(P + 'button:has-text("Pay $")').count(), 0);
  await button(b, 'Start again');
  ok('and they can start again', await see(b, 'Choose your plan'));
  await b.close();
}

console.log('\nsigned out, and on a phone');
{
  const b = await go(world(), { signedIn: false, phone: true, viewport: { width: 360, height: 800 } });
  ok('it asks for a wallet, not for money', await see(b, 'Connect a wallet to continue'));
  eq('nothing runs off the side', await b.page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false);
  const small = await b.page.$$eval(P + 'button, ' + P + '.ck-names label', (els) => els.filter((e) => e.checkVisibility() && e.getBoundingClientRect().height < 44).length);
  eq('every button is big enough to tap', small, 0);
  eq('no page errors', b.errors.join('|'), '');
  await b.close();
}

await env.stop();
done();
