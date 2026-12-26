// Buying a domain for a creator: never twice, never unpaid, never unapproved,
// never past a limit, and never "failed" when nobody knows.

import {
  MIN, HOUR, clock, advance, chain, pay, freshEnv, call as rawCall, runScheduled as sweepAll,
  wallet, signIn, TREASURY, eq, ok, section, finish
} from './harness.mjs';
import { looksLikeUs, cleanName } from '../src/domains.js';
import worker from '../src/index.js';
import registrarWorker, { Ledger } from '../../worker-registrar/src/index.js';

const DAY = 24 * HOUR;
// The other half-hourly jobs wait between tries at services that are not here.
// Those waits are real time, and over a minute of it in this file, so they are
// twenty times shorter while a sweep runs. Nothing in domains.js waits there.
async function runScheduled(env) {
  const real = globalThis.setTimeout;
  globalThis.setTimeout = (f, ms, ...rest) => real(f, (ms || 0) / 20, ...rest);
  try { await sweepAll(env); } finally { globalThis.setTimeout = real; }
}
const A = wallet(1), B = wallet(2), C = wallet(3);
const CONTACT = {
  firstName: 'Zelda', lastName: 'Quimby', email: 'zelda@example.test', phone: '+1.5550100', address1: '9 Secret Lane',
  city: 'Hiddenton', state: 'CA', zip: '90001', country: 'US'
};

// ── a stand-in for Vercel, behind the real registrar Worker ─────────────────
const vercel = { free: {}, calls: [], buys: 0, onBuy: null, orders: {}, owned: new Set(), dns: {}, project: {}, confirm: null, expires: null };
const name = (n, buy = 11.9, renew = 11.9, more) => { vercel.free[n] = Object.assign({ years: 1, price: buy, renewalPrice: renew, premium: false }, more); };
const answer = (body, status = 200) => new Response(JSON.stringify(body), { status });
const mail = { sent: [], fail: false };
chain.web = async (url, init) => {
  if (url.host === 'api.resend.com') { if (mail.fail) return answer({}, 500); mail.sent.push(JSON.parse(init.body)); return answer({ id: 'm' }); }
  if (url.host !== 'api.vercel.com') return undefined;
  const body = init.body ? JSON.parse(init.body) : null;
  vercel.calls.push({ path: url.pathname, method: init.method, auth: (init.headers || {}).Authorization || null, team: url.searchParams.get('teamId'), body });
  if (url.pathname.endsWith('/domains/search')) {
    if (vercel.searchDown) return answer({}, 500);
    return answer({ results: body.domains.map((d) => Object.assign({ domain: d, available: !!vercel.free[d] }, vercel.free[d])) });
  }
  if (url.pathname.endsWith('/buy')) {
    vercel.buys++;
    if (vercel.onBuy) return vercel.onBuy(url, body);
    vercel.orders['ord_' + vercel.buys] = { name: url.pathname.split('/')[4], status: 'purchasing', line: 'pending' };
    return answer({ orderId: 'ord_' + vercel.buys, _links: {} });
  }
  if (url.pathname.includes('/orders/')) {
    const o = vercel.orders[url.pathname.split('/').pop()];
    return o ? answer({ orderId: 'x', status: o.status, domains: [{ domainName: o.name, status: o.line, error: o.error }] }) : answer({ code: 'not_found' }, 404);
  }
  if (url.pathname.endsWith('/schema')) return answer({ type: 'object', properties: {} });
  if (url.pathname.startsWith('/v5/domains/')) return answer({ domain: { expiresAt: vercel.expires } }, vercel.owned.has(url.pathname.split('/').pop()) ? 200 : 404);
  if (vercel.busy && vercel.busy.test(url.pathname)) return new Response('{}', { status: 429, headers: { 'Retry-After': '7200' } });
  if (url.pathname.endsWith('/records')) {
    if (vercel.recordsDown) return answer({}, 500);
    const n = url.pathname.split('/')[3];
    vercel.dns[n] = (vercel.dns[n] || []).concat(body.value);
    return answer({ uid: 'rec' });
  }
  if (url.pathname.endsWith('/contact-verification')) return vercel.confirm ? answer(vercel.confirm) : answer({ code: 'bought_too_recently' }, 400);
  if (url.pathname.includes('/projects/prj_site/domains')) {
    const n = init.method === 'POST' ? body.name : url.pathname.split('/').pop();
    if (init.method === 'POST') vercel.project[n] = { name: n, verified: vercel.attachOk !== false, redirect: body.redirect };
    return vercel.project[n] ? answer(vercel.project[n]) : answer({}, 404);
  }
  return undefined;
};
const REG = { REGISTRAR_LIVE: 'true', VERCEL_TEAM_ID: 'team_x', VERCEL_REGISTRAR_TOKEN: 'key', MAX_CENTS: '6000', VERCEL_PROJECT_ID: 'prj_site' };
// One ledger for each stand-in, answering one question at a time as the real one does.
const ledgerFor = (env) => {
  const kept = new Map(); let line = Promise.resolve();
  const one = new Ledger({
    storage: { get: async (k) => structuredClone(kept.get(k)), put: async (k, v) => { kept.set(k, structuredClone(v)); } },
    blockConcurrencyWhile: (f) => { const r = line.then(f); line = r.catch(() => {}); return r; }
  }, env);
  return { idFromName: (n) => n, get: () => ({ fetch: (u, init) => one.fetch(new Request(u, init)) }) };
};
const registrarEnv = (over) => { const env = Object.assign({ MAX_PER_DAY: '50', MAX_CENTS_MONTH: '500000' }, REG, over); if (!('LEDGER' in env)) env.LEDGER = ledgerFor(env); return env; };
const registrar = (over) => { const env = registrarEnv(over); return { fetch: (u, init) => registrarWorker.fetch(new Request(u, init), env) }; };

const ON = {
  CHECKOUT_LIVE: 'true', DOMAINS_LIVE: 'true', CREATOR_AGREEMENT_VERSION: 'v1', ADMIN_TOKEN: 'admin-test',
  DOMAIN_MAX_PER_DAY: '5', DOMAIN_MAX_USD_MONTH: '300', DOMAIN_MAX_USD_EACH: '60', DOMAIN_MAX_PER_CREATOR: '3'
};
const live = (extra) => { vercel.onBuy = null; vercel.searchDown = false; return freshEnv(Object.assign({ REGISTRAR: registrar() }, ON, extra)); };
const call = (env, who, method, path, body) => rawCall(env, method, path, { body, token: who === null ? undefined : signIn(env, who) });
const admin = (env, what, body) => rawCall(env, what ? 'POST' : 'GET', '/api/domains/admin' + (what ? '/' + what : ''), { body, token: 'admin-test' });
const rows = (env, t) => env._db.prepare('SELECT * FROM ' + t).all();
const row = (env, id) => env._db.prepare('SELECT * FROM domain_purchases WHERE id = ?').get(id);
const order1 = (env, ref) => env._db.prepare('SELECT * FROM plan_orders WHERE ref = ?').get(ref);
const cents = (n) => { const p = vercel.free[n]; return { domain: n, domainCents: Math.round(p.price * 100), domainRenewCents: Math.round(p.renewalPrice * 100) + 1000 }; };
const hold = (env, who, n, more) => call(env, who, 'POST', '/api/checkout/hold', Object.assign({ plan: 'pro', agreement: 'v1' }, n ? cents(n) : {}, more));
async function paid(env, who, n, more) {
  const h = (await hold(env, who, n, more)).body;
  pay({ from: who, usdc: h.usdc, reference: h.reference });
  await call(env, who, 'GET', '/api/checkout/order?ref=' + h.ref);
  return { ref: h.ref, d: env._db.prepare('SELECT * FROM domain_purchases WHERE plan_ref = ?').get(h.ref) };
}
const approve = (env, d) => admin(env, 'approve', { id: d.id, name: d.name, priceCents: d.price_cents });
const buy = (env, who, d, contact = CONTACT) => call(env, who, 'POST', '/api/domains/buy', { id: d.id, contact });
async function ready(env, who, n) { const p = await paid(env, who, n); await approve(env, p.d); return p; }

for (const n of ['one.com', 'two.com', 'three.com', 'four.com', 'five.com', 'six.com', 'seven.com']) name(n);
name('dear.io', 14.99, 66.7); name('mid.co', 29.99, 24.8); name('fancy.com', 40, 12, { premium: true }); name('pair.xyz', 20, 20, { years: 2 }); name('cheap.us');

section('switched off');
{
  const env = live({ DOMAINS_LIVE: 'false' });
  const before = vercel.calls.length;
  eq('no search', (await call(env, null, 'GET', '/api/domains/search?name=one.com')).status, 404);
  eq('a plan with a domain cannot be ordered', (await hold(env, A, 'one.com')).status, 503);
  eq('a plan without one still can', (await hold(env, A, null)).status, 200);
  eq('and nobody asked the registrar anything', vercel.calls.length, before);
}

section('which names');
{
  const d = { siteHost: (s) => String(s).toLowerCase(), ourOwnHost: (n) => n.endsWith('solquicks.com') };
  for (const n of ['solquicks.net', 's0lquicks.com', 'so1quicks.com', 'sol-quicks.xyz', 'solqu1ck5.com', 'my-solquicks-shop.com', 'solquick.fun']) {
    ok(n + ' is too close to ours', looksLikeUs(n) && cleanName(d, n) === null);
  }
  for (const n of ['xn--caf-dma.com', 'café.com', '-a.com', 'a-.com', 'a b.com', 'https://a.com/x', 'a.b.com', 'com', '../x.com', 'a.com/../y']) {
    eq(n + ' is refused', cleanName(d, n), null);
  }
  eq('an ordinary one is fine', cleanName(d, 'Ripple-Art.com'), 'ripple-art.com');
}

section('prices');
{
  const env = live();
  const look = async (n) => (await call(env, null, 'GET', '/api/domains/search?name=' + n)).body.results;
  const one = (await look('one.com'))[0];
  eq('what it costs', one.buyCents, 1190);
  eq('and each year after, with our ten dollars', one.renewCents, 2190);
  eq('Founder covers it', one.founderCovers, true);
  eq('our own cost is not in the answer', Object.keys(one).filter((k) => k[0] === '_').length, 0);
  eq('cheap now and dear later is judged on later', (await look('dear.io'))[0].sellable, false);
  eq('Founder is judged on the higher price too', (await look('mid.co'))[0].founderCovers, true);
  eq('a collector price is not sold', (await look('fancy.com'))[0].sellable, false);
  eq('nor an ending that asks for more than an address', (await look('cheap.us'))[0].sellable, false);
  eq('nor two years at a time', (await look('pair.xyz'))[0].sellable, false);
  eq('taken is taken', (await look('gone.com'))[0].available, false);
  ok('a bare word tries several endings', (await look('one')).length > 3);
  eq('searching needs no key', vercel.calls.filter((c) => c.path.endsWith('/search') && c.auth).length, 0);
  vercel.searchDown = true;
  eq('not being able to ask is not "taken"', (await call(env, null, 'GET', '/api/domains/search?name=one.com')).status, 503);
}

section('a domain on an order');
{
  const env = live();
  eq('a price the page made up is refused', (await hold(env, A, 'one.com', { domainCents: 1 })).status, 409);
  const moved = await hold(env, A, 'one.com', { domainRenewCents: 1 });
  eq('the right one comes back', moved.body.domain.renewCents, 2190);
  eq('no order was opened', rows(env, 'plan_orders').length, 0);
  const h = (await hold(env, A, 'one.com')).body;
  eq('one payment for both', h.usdc, 111900000);
  eq('nothing is asked for before it is paid', rows(env, 'domain_purchases').length, 0);
  pay({ from: A, usdc: 100e6, reference: h.reference });
  await call(env, A, 'GET', '/api/checkout/order?ref=' + h.ref);
  eq('paying for the plan alone buys neither', rows(env, 'entitlements').length + rows(env, 'domain_purchases').length, 0);
  pay({ from: A, usdc: h.usdc, reference: h.reference });
  await Promise.all([1, 2].map(() => call(env, A, 'GET', '/api/checkout/order?ref=' + h.ref)));
  eq('paid opens one purchase', rows(env, 'domain_purchases').map((d) => d.state).join(), 'waiting');
  eq('a name already paid for is not sold again', (await hold(env, B, 'one.com')).status, 409);
}
{
  const env = live();
  const code = (await rawCall(env, 'POST', '/api/checkout/codes', { token: 'admin-test', body: { kind: 'waive', plans: ['pro'], maxUses: 5, expiresAt: clock + DAY } })).body.code;
  const h = (await hold(env, A, 'one.com', { code })).body;
  eq('a code never pays for a domain', h.usdc, 11900000);
  eq('so it has to be paid', h.status, 'held');
  pay({ from: A, usdc: h.usdc, reference: h.reference });
  await call(env, A, 'GET', '/api/checkout/order?ref=' + h.ref);
  eq('and a waived plan still takes no place', (await rawCall(env, 'GET', '/api/checkout/plans')).body.plans.find((p) => p.id === 'pro').usd, 100);
  const s = env._db.prepare("INSERT INTO plan_orders (ref, account_wallet, plan, batch, list_units, total_units, reference, pay_to, status, hold_until, agreement_version, created_at) VALUES (?, 'w', 'pro', 1, 1, 1, ?, 't', 'paid', 0, 'v1', 0)");
  for (let i = 0; i < 99; i++) s.run('OLD-' + i, 'r' + i);
  eq('with ninety-nine sold the hundredth is still the first price', (await hold(env, B, null)).body.usdc, 100e6);
}

section('approval');
{
  const env = live();
  const { d } = await paid(env, A, 'one.com');
  const n = vercel.buys;
  eq('unapproved is not bought', (await buy(env, A, d)).status, 409);
  eq('a stranger cannot approve', (await call(env, A, 'POST', '/api/domains/admin/approve', { id: d.id, name: d.name, priceCents: 1190 })).status, 401);
  eq('nor see the list', (await call(env, A, 'GET', '/api/domains/admin')).status, 401);
  eq('the wrong price is not approved', (await admin(env, 'approve', { id: d.id, name: d.name, priceCents: 1 })).status, 409);
  eq('nor the wrong name', (await admin(env, 'approve', { id: d.id, name: 'two.com', priceCents: 1190 })).status, 409);
  await approve(env, d);
  advance(DAY + MIN);
  const late = await buy(env, A, d);
  eq('an approval runs out', late.status, 409);
  eq('and reads as waiting on us, not failed', late.body.domain.state, 'waiting');
  eq('nothing was bought in any of that', vercel.buys, n);
  await approve(env, d);
  eq('approved again, it is ready for details', (await call(env, A, 'GET', '/api/domains/mine')).body.domains[0].state, 'details');
  eq('somebody else cannot use it', (await buy(env, B, d)).status, 404);
}

section('buying');
{
  const env = live();
  const { d } = await ready(env, A, 'one.com');
  const n = vercel.buys;
  eq('a missing detail is named', (await buy(env, A, d, Object.assign({}, CONTACT, { zip: '' }))).body.field, 'zip');
  const two = await Promise.all([buy(env, A, d), buy(env, A, d)]);
  eq('two presses buy once', vercel.buys, n + 1);
  eq('one of them went through', two.filter((r) => r.status === 200).length, 1);
  const sent = vercel.calls.filter((c) => c.path.endsWith('/buy')).pop();
  eq('at the price that was approved', sent.body.expectedPrice, 11.9);
  eq('with renewal off', sent.body.autoRenew, false);
  eq('the order number is kept', row(env, d.id).order_id, 'ord_' + vercel.buys);
  eq('not called bought yet', row(env, d.id).state, 'buying');
  await runScheduled(env);
  eq('still going is still going', row(env, d.id).state, 'buying');
  vercel.orders['ord_' + vercel.buys].status = 'completed';
  await runScheduled(env);
  eq('an order that finished without the name is not a purchase', row(env, d.id).state, 'buying');
  vercel.orders['ord_' + vercel.buys].line = 'completed';
  await runScheduled(env);
  eq('bought when both say so', row(env, d.id).state, 'bought');
  eq('and cannot be bought again', (await buy(env, A, d)).status, 409);
  const dump = JSON.stringify(['domain_purchases', 'plan_orders', 'error_log', 'kv_cache', 'payments'].map((t) => rows(env, t))) + JSON.stringify(chain.alerts);
  ok('no part of the address is kept anywhere', !/Zelda|Quimby|Secret Lane|Hiddenton|zelda@/.test(dump));
}

section('refused');
{
  const env = live();
  const { d } = await ready(env, A, 'one.com');
  vercel.onBuy = () => answer({ status: 400, code: 'invalid_contact_info', message: 'Zelda Quimby of 9 Secret Lane' }, 400);
  const r = await buy(env, A, d);
  eq('bad details can be typed again', r.body.domain.state, 'details');
  ok('and the page is told', !!r.body.domain.problem);
  ok('without repeating them', !/Zelda|Secret/.test(JSON.stringify(r.body) + JSON.stringify(row(env, d.id)) + JSON.stringify(chain.alerts)));
  vercel.onBuy = () => answer({ status: 400, code: 'expected_price_mismatch', message: 'x' }, 400);
  await buy(env, A, d);
  eq('a price that moved goes to a person', row(env, d.id).state, 'refused');
  eq('and spends nothing', row(env, d.id).buying_at, null);
  const n = vercel.buys;
  eq('it is not tried again by itself', (await buy(env, A, d)).status + ' ' + (vercel.buys - n), '409 0');
  eq('the domain part can go back', (await admin(env, 'return', { id: d.id })).body.domain.state, 'returned');
  eq('for exactly what it cost', rows(env, 'refunds_owed').map((o) => o.usdc).join(), '11900000');
  eq('once', (await admin(env, 'return', { id: d.id })).status, 409);
  eq('and the plan stays', rows(env, 'entitlements')[0].voided_at, null);
}

section('our own buying Worker says no');
for (const [code, over] of [['over_budget', { MAX_PER_DAY: '0' }], ['over_limit', { MAX_CENTS: '1' }], ['switched_off', { REGISTRAR_LIVE: 'false' }],
  ['no_ledger', { LEDGER: undefined }], ['not_set_up', { VERCEL_REGISTRAR_TOKEN: '' }]]) {
  const env = live({ REGISTRAR: registrar(over) });
  const { d } = await ready(env, A, 'one.com');
  const n = vercel.buys, was = chain.alerts.length;
  const r = await buy(env, A, d);
  eq(code + ': they are told it is waiting on us', r.status + ' ' + /waiting on us/.test(r.body.error) + ' ' + r.body.domain.state, '409 true waiting');
  ok('and we are told why, with nothing personal', chain.alerts.slice(was).some((t) => JSON.stringify(t).includes(code)) && !/Zelda|Secret/.test(JSON.stringify(chain.alerts)));
  eq('they are not asked for their address again', (await call(env, A, 'GET', '/api/domains/mine')).body.domains[0].state, 'waiting');
  await buy(env, A, d);
  eq('pressing again tells us nothing new', chain.alerts.slice(was).filter((t) => JSON.stringify(t).includes(code)).length, 1);
  eq('nothing was bought or counted', (vercel.buys - n) + ' ' + row(env, d.id).buying_at, '0 null');
  env.REGISTRAR = registrar(); await approve(env, d);
  eq('put right and approved again, it goes through', (await buy(env, A, d)).status, 200);
}
{
  const env = live();
  const p = await ready(env, A, 'one.com');
  const inner = registrar({ REGISTRAR_LIVE: 'false' });
  env.REGISTRAR = { fetch: async (u, init) => { await call(env, A, 'POST', '/api/checkout/refund', { ref: p.ref }); return inner.fetch(u, init); } };
  await buy(env, A, p.d);
  eq('refunded meanwhile, all of it is owed', rows(env, 'refunds_owed').reduce((s, x) => s + x.usdc, 0), 111900000);
}

section('nobody knows');
for (const [what, how] of [
  ['a dropped connection', () => { throw new Error('reset'); }],
  ['a server error', () => answer({ code: 'internal_server_error' }, 500)],
  ['too many requests', () => answer({ code: 'too_many_requests' }, 429)],
  ['a reply with no order number', () => answer({})],
  ['a no in words we do not know', () => answer({ message: 'nope' }, 400)]
]) {
  const env = live();
  const { d } = await ready(env, A, 'one.com');
  vercel.onBuy = how;
  const alerts = chain.alerts.length;
  await buy(env, A, d);
  eq(what + ' is unknown', row(env, d.id).state, 'unknown');
  ok('and said out loud', chain.alerts.length > alerts);
  const n = vercel.buys;
  vercel.onBuy = null;
  await buy(env, A, d); await approve(env, d); await buy(env, A, d); advance(HOUR); await runScheduled(env);
  eq('and never tried again', vercel.buys - n, 0);
  eq('nor given back as if it failed', (await admin(env, 'return', { id: d.id })).status + ' ' + rows(env, 'refunds_owed').length, '409 0');
}
{
  // The Worker stopped between the call and the reply.
  const env = live();
  const { d } = await ready(env, A, 'one.com');
  env._db.prepare("UPDATE domain_purchases SET state = 'buying', buying_at = ? WHERE id = ?").run(clock, d.id);
  advance(MIN);
  await runScheduled(env);
  eq('a minute is not lost', row(env, d.id).state, 'buying');
  advance(6 * MIN);
  await runScheduled(env);
  eq('five minutes with no number is unknown', row(env, d.id).state, 'unknown');
  vercel.owned.add('one.com');
  eq('looking gives a person a hint', (await admin(env, 'check', { id: d.id })).body.inOurAccount, true);
  eq('and changes nothing', row(env, d.id).state, 'unknown');
  eq('a person closes it', (await admin(env, 'close', { id: d.id, as: 'bought', orderId: 'ord_z' })).body.domain.state, 'bought');
  vercel.owned.clear();
}
{
  // The reply arrives after the sweep has given up on it.
  const env = live();
  const { d } = await ready(env, A, 'one.com');
  let go; const gate = new Promise((r) => { go = r; });
  let arrived; const there = new Promise((r) => { arrived = r; });
  vercel.onBuy = async () => { arrived(); await gate; vercel.orders.late = { name: 'one.com', status: 'completed', line: 'completed' }; return answer({ orderId: 'late' }); };
  const slow = buy(env, A, d);
  await there; advance(6 * MIN); await runScheduled(env);
  eq('given up on', row(env, d.id).state, 'unknown');
  go(); await slow;
  eq('a late number is still kept', row(env, d.id).order_id, 'late');
  await runScheduled(env);
  eq('and followed to the end', row(env, d.id).state, 'bought');
}

section('limits');
{
  const spend = async (over, names, who) => {
    const env = live(over);
    const ds = [];
    for (let i = 0; i < names.length; i++) ds.push([who ? who[i] : wallet(10 + i), await ready(env, who ? who[i] : wallet(10 + i), names[i])]);
    const n = vercel.buys;
    await Promise.all(ds.map(([w, p]) => buy(env, w, p.d)));
    return { env, bought: vercel.buys - n, ds };
  };
  eq('so many a day, even all at once', (await spend({ DOMAIN_MAX_PER_DAY: '2' }, ['one.com', 'two.com', 'three.com', 'four.com'])).bought, 2);
  eq('so many dollars a month', (await spend({ DOMAIN_MAX_USD_MONTH: '30' }, ['one.com', 'two.com', 'three.com'])).bought, 2);
  eq('a missing limit is zero, not none', (await spend({ DOMAIN_MAX_PER_DAY: undefined }, ['one.com'])).bought, 0);
  eq('nor is a misspelt one', (await spend({ DOMAIN_MAX_USD_MONTH: 'lots' }, ['one.com'])).bought, 0);
  const r = await spend({ DOMAIN_MAX_PER_DAY: '1' }, ['one.com', 'two.com']);
  const left = rows(r.env, 'domain_purchases').find((d) => d.state === 'approved');
  ok('one stopped by a limit keeps its approval', !!left);
  advance(DAY + MIN); await approve(r.env, left);
  eq('and goes through once there is room', (await buy(r.env, left.account_wallet, left)).status, 200);
}
{
  const env = live({ DOMAIN_MAX_PER_CREATOR: '1' });
  const a = await ready(env, A, 'one.com'); await buy(env, A, a.d);
  const b = await ready(env, A, 'two.com');
  eq('so many each', (await buy(env, A, b.d)).status, 409);
}
{
  // Two people paid for one name before either had it.
  const env = live();
  const x = (await hold(env, A, 'one.com')).body, y = (await hold(env, B, 'one.com')).body;
  for (const [w, h] of [[A, x], [B, y]]) { pay({ from: w, usdc: h.usdc, reference: h.reference }); await call(env, w, 'GET', '/api/checkout/order?ref=' + h.ref); }
  const both = rows(env, 'domain_purchases');
  for (const d of both) await approve(env, d);
  const n = vercel.buys;
  await Promise.all(both.map((d) => buy(env, d.account_wallet, d)));
  eq('one name is bought once', vercel.buys - n, 1);
}

section('refunding a plan that had a domain');
{
  const env = live();
  const p = await paid(env, A, 'one.com');
  await approve(env, p.d);
  const r = await call(env, A, 'POST', '/api/checkout/refund', { ref: p.ref });
  eq('not bought yet: all of it', rows(env, 'refunds_owed').map((o) => o.usdc).join(), '111900000');
  eq('and it can no longer be bought', row(env, p.d.id).state + ' ' + (await buy(env, A, p.d)).status, 'cancelled 409');
  eq('the domain part cannot be sent twice', (await admin(env, 'return', { id: p.d.id })).status, 409);
}
{
  const env = live();
  const p = await ready(env, A, 'one.com');
  await buy(env, A, p.d);
  const view = (await call(env, A, 'GET', '/api/checkout/order?ref=' + p.ref)).body;
  eq('bought: the page says the plan part only', view.refundUsdc, 100e6);
  await call(env, A, 'POST', '/api/checkout/refund', { ref: p.ref });
  eq('and that is what is owed', rows(env, 'refunds_owed').map((o) => o.usdc).join(), '100000000');
  eq('the domain is still theirs', row(env, p.d.id).state, 'buying');
}
{
  const env = live();
  const p = await paid(env, A, 'one.com');
  await admin(env, 'return', { id: p.d.id });
  await call(env, A, 'POST', '/api/checkout/refund', { ref: p.ref });
  eq('domain first, then plan, adds up to what was paid', rows(env, 'refunds_owed').reduce((s, o) => s + o.usdc, 0), 111900000);
}
for (let i = 0; i < 4; i++) {
  // Buying and refunding at the same moment, starting in either order.
  const env = live();
  const p = await ready(env, A, 'one.com');
  const n = vercel.buys;
  const refund = () => call(env, A, 'POST', '/api/checkout/refund', { ref: p.ref });
  await Promise.all(i % 2 ? [refund(), buy(env, A, p.d)] : [buy(env, A, p.d), refund()]);
  const owed = rows(env, 'refunds_owed').reduce((s, o) => s + o.usdc, 0);
  eq('never both bought and refunded', owed, vercel.buys > n ? 100000000 : 111900000);
}

section('the buyer closes the page');
{
  const env = live();
  const { d } = await ready(env, A, 'one.com');
  let go; const gate = new Promise((r) => { go = r; });
  let arrived; const there = new Promise((r) => { arrived = r; });
  vercel.onBuy = async () => { arrived(); await gate; return answer({ orderId: 'ord_left' }); };
  const kept = [];
  const req = new Request('https://api.test/api/domains/buy', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://solquicks.com', Authorization: 'Bearer ' + signIn(env, A), 'CF-Connecting-IP': '10.9.9.9' },
    body: JSON.stringify({ id: d.id, contact: CONTACT })
  });
  const reply = worker.fetch(req, env, { waitUntil: (p) => kept.push(p), passThroughOnException() {} });
  await there;
  let over = false;
  const all = Promise.allSettled(kept).then(() => { over = true; });
  await new Promise((r) => setTimeout(r, 20));
  eq('the runtime has been asked to wait for it', over, false);
  go(); await all;
  eq('and by then the number is saved', row(env, d.id).order_id, 'ord_left');
  await reply;
}

section('the database fails as the number arrives');
{
  const env = live();
  const { d } = await ready(env, A, 'one.com');
  env.DB.failBefore(/SET order_id = \?/);
  await buy(env, A, d);
  eq('one failure is tried again', row(env, d.id).order_id, 'ord_' + vercel.buys);
}
{
  const env = live();
  const { d } = await ready(env, A, 'one.com');
  for (let i = 0; i < 4; i++) env.DB.failBefore(/SET order_id = \?/);
  const said = []; const real = console.error; console.error = (m) => said.push(String(m));
  const r = await buy(env, A, d);
  console.error = real;
  const id = 'ord_' + vercel.buys;
  eq('four failures still answer', r.status, 200);
  ok('the number is in an alert', chain.alerts.some((t) => JSON.stringify(t).includes(id)));
  ok('and in the log', rows(env, 'error_log').some((e) => e.route === 'domainOrder' && e.message.includes(id) && e.message.includes(d.id)));
  ok('and in the runtime log, with nothing personal', said.some((t) => t.includes(id)) && !/Zelda|Secret/.test(said.join()));
}

section('the plan is refunded while the domain is being bought');
for (const [what, code, end] of [
  ['details refused', 'invalid_contact_info'], ['price moved', 'expected_price_mismatch'], ['the order fails', null, true]
]) {
  const env = live();
  const p = await ready(env, A, 'one.com');
  let go; const gate = new Promise((r) => { go = r; });
  let arrived; const there = new Promise((r) => { arrived = r; });
  vercel.onBuy = async () => { arrived(); await gate; if (code) return answer({ code }, 400); vercel.orders.f = { name: 'one.com', status: 'purchasing', line: 'pending' }; return answer({ orderId: 'f' }); };
  const slow = buy(env, A, p.d);
  await there;
  await call(env, A, 'POST', '/api/checkout/refund', { ref: p.ref });
  eq(what + ': the plan part first', rows(env, 'refunds_owed').map((x) => x.usdc).join(), '100000000');
  go(); await slow;
  if (end) { Object.assign(vercel.orders.f, { status: 'failed', line: 'failed' }); await runScheduled(env); }
  eq('then the rest, so all of it is owed', rows(env, 'refunds_owed').reduce((s, x) => s + x.usdc, 0), 111900000);
  eq('and nobody is asked to approve it', row(env, p.d.id).state, 'returned');
}
{
  const env = live();
  const p = await ready(env, A, 'one.com');
  vercel.onBuy = () => answer({}, 500);
  await buy(env, A, p.d);
  await call(env, A, 'POST', '/api/checkout/refund', { ref: p.ref });
  eq('nobody knows if it was bought: that part is kept back', rows(env, 'refunds_owed').map((x) => x.usdc).join(), '100000000');
  await admin(env, 'close', { id: p.d.id, as: 'failed' });
  eq('and owed once a person says it was not', rows(env, 'refunds_owed').reduce((s, x) => s + x.usdc, 0), 111900000);
}

section('an order and its name disagree');
{
  const env = live();
  const { d } = await ready(env, A, 'one.com');
  await buy(env, A, d);
  const v = vercel.orders['ord_' + vercel.buys];
  for (const [status, line] of [['failed', 'completed'], ['completed', 'failed'], ['failed', 'pending']]) {
    Object.assign(v, { status, line });
    await runScheduled(env);
    eq(status + ' with ' + line + ' decides nothing', row(env, d.id).state, 'buying');
  }
  const before = chain.alerts.length;
  advance(HOUR + MIN); await runScheduled(env);
  ok('and a person hears after an hour', chain.alerts.length > before);
}

section('a person closes one that is stuck');
for (const [status, line, as] of [['failed', 'completed', 'bought'], ['completed', 'failed', 'failed'], ['completed', 'refunded', 'failed']]) {
  const env = live();
  const p = await ready(env, A, 'one.com');
  await buy(env, A, p.d);
  const no = row(env, p.d.id).order_id;
  Object.assign(vercel.orders[no], { status, line });
  if (as === 'failed') await call(env, A, 'POST', '/api/checkout/refund', { ref: p.ref });
  advance(59 * MIN); await runScheduled(env);
  eq(status + '/' + line + ' is not closed inside the hour', (await admin(env, 'close', { id: p.d.id, as })).status + ' ' + row(env, p.d.id).state, '409 buying');
  advance(2 * MIN);
  eq('after it, a person can', (await admin(env, 'close', { id: p.d.id, as })).status, 200);
  eq('and the order number stays', row(env, p.d.id).order_id, no);
  eq('it ends where it should', row(env, p.d.id).state, as === 'bought' ? 'bought' : 'returned');
  eq('and a refunded plan is owed all of it', rows(env, 'refunds_owed').reduce((s, x) => s + x.usdc, 0), as === 'bought' ? 0 : 111900000);
  eq('once only', (await admin(env, 'close', { id: p.d.id, as })).status, 409);
}
{
  const env = live();
  const { d } = await ready(env, A, 'one.com');
  env._db.prepare("UPDATE domain_purchases SET state = 'buying', buying_at = ? WHERE id = ?").run(clock - 2 * HOUR, d.id);
  eq('one with no order number goes through unknown first', (await admin(env, 'close', { id: d.id, as: 'failed' })).status, 409);
}

section('the name went to somebody else');
{
  const env = live();
  const x = (await hold(env, A, 'one.com')).body, y = (await hold(env, B, 'one.com')).body;
  const got = [];
  for (const [w, h] of [[A, x], [B, y]]) {
    pay({ from: w, usdc: h.usdc, reference: h.reference }); await call(env, w, 'GET', '/api/checkout/order?ref=' + h.ref);
    const d = env._db.prepare('SELECT * FROM domain_purchases WHERE plan_ref = ?').get(h.ref); await approve(env, d); got.push(d);
  }
  await buy(env, A, got[0]);
  const r = await buy(env, B, got[1]);
  ok('they are told so', /somebody else/.test(r.body.error) && /somebody else/.test(r.body.domain.problem), JSON.stringify(r.body));
  eq('nobody else can send their money back', (await call(env, A, 'POST', '/api/domains/return', { id: got[1].id })).status, 404);
  eq('they can', (await call(env, B, 'POST', '/api/domains/return', { id: got[1].id })).body.domain.state, 'returned');
  eq('for the domain part', rows(env, 'refunds_owed').map((o) => o.usdc).join(), '11900000');
  eq('once', (await call(env, B, 'POST', '/api/domains/return', { id: got[1].id })).status, 409);
  eq('and not for one being bought', (await call(env, A, 'POST', '/api/domains/return', { id: got[0].id })).status, 409);
}

section('limits, after the fact');
{
  const env = live();
  const { d } = await ready(env, A, 'one.com');
  env.DOMAIN_MAX_USD_EACH = '5';
  const n = vercel.buys;
  await buy(env, A, d);
  eq('a limit lowered after payment still holds', vercel.buys, n);
}
{
  const env = live({ DOMAIN_MAX_USD_MONTH: '15' });
  const { d } = await ready(env, A, 'one.com');
  await buy(env, A, d);
  Object.assign(vercel.orders['ord_' + vercel.buys], { status: 'failed', line: 'failed' });
  await runScheduled(env);
  await admin(env, 'return', { id: d.id });
  const b = await ready(env, B, 'two.com');
  eq('a failed one still counts after the creator is paid back', (await buy(env, B, b.d)).status, 409);
  eq('a person says the money came back', (await admin(env, 'released', { id: d.id })).status, 200);
  eq('and then it does not', (await buy(env, B, b.d)).status, 200);
  eq('one under way cannot be released', (await admin(env, 'released', { id: b.d.id })).status, 409);
}

section('only the payment that settled the order opens a purchase');
{
  const env = live();
  const h = (await hold(env, A, 'one.com')).body;
  pay({ from: A, usdc: h.usdc, reference: h.reference });
  await call(env, A, 'GET', '/api/checkout/order?ref=' + h.ref);
  env._db.prepare('DELETE FROM domain_purchases').run();
  const { openPurchaseStmt } = await import('../src/domains.js');
  const dd = { newId: () => 'dom_x' };
  await openPurchaseStmt(dd, env, h.ref, 'some-other-signature', clock).run();
  eq('another signature opens nothing', rows(env, 'domain_purchases').length, 0);
  await openPurchaseStmt(dd, env, h.ref, order1(env, h.ref).signature, clock).run();
  eq('its own does', rows(env, 'domain_purchases').length, 1);
}

section('the switch does not strand a purchase');
{
  const env = live();
  const { d } = await ready(env, A, 'one.com');
  await buy(env, A, d);
  env.DOMAINS_LIVE = 'false';
  Object.assign(vercel.orders['ord_' + vercel.buys], { status: 'failed', line: 'refunded', error: { code: 'registry_error' } });
  await runScheduled(env);
  eq('one already going is followed', row(env, d.id).state, 'failed');
  eq('and what it cost still counts against the limit', row(env, d.id).buying_at > 0, true);
  eq('the creator can be paid back', (await admin(env, 'return', { id: d.id })).status, 200);
}
{
  const env = live({ REGISTRAR: undefined });
  const { d } = await ready(env, A, 'one.com');
  eq('with no buying Worker nothing starts', (await buy(env, A, d)).status + ' ' + row(env, d.id).state, '409 approved');
}

section('the buying Worker');
{
  const ask = async (path, body, over, method = 'POST') => {
    const r = await registrarWorker.fetch(new Request('https://registrar' + path, { method, body: method === 'POST' ? JSON.stringify(body) : undefined }), registrarEnv(over));
    return r.status === 200 ? r.json() : r.status;
  };
  const good = { name: 'one.com', priceCents: 1190, contact: CONTACT };
  const n = vercel.calls.length;
  eq('switched off buys nothing', (await ask('/buy', good, { REGISTRAR_LIVE: 'false' })).sent, false);
  eq('its own limit holds', (await ask('/buy', Object.assign({}, good, { priceCents: 6001 }))).code, 'over_limit');
  eq('a missing limit is no purchase', (await ask('/buy', good, { MAX_CENTS: undefined })).code, 'over_limit');
  eq('no key, no call', (await ask('/buy', good, { VERCEL_REGISTRAR_TOKEN: '' })).code, 'not_set_up');
  for (const bad of ['one.com/../../x', '../orders', 'a.b.com', 'one.com?x=1', '']) eq('"' + bad + '" is not a name', (await ask('/buy', Object.assign({}, good, { name: bad }))).code, 'bad_name');
  eq('an order number cannot be a path', (await ask('/order', { name: 'one.com', orderId: '../domains/one.com' })).code, 'bad_order');
  for (const p of ['/auth-code', '/delete', '/transfer', '/constructor', '/__proto__', '/v1/registrar/domains/one.com/buy']) eq(p + ' is not something it does', await ask(p, good), 404);
  eq('nor is reading', await ask('/buy', null, {}, 'GET'), 404);
  eq('none of that reached the registrar', vercel.calls.length, n);
}

section('the buying Worker keeps its own count');
{
  const good = { name: 'one.com', priceCents: 1190, contact: CONTACT };
  const post = (r) => r.fetch('https://registrar/buy', { method: 'POST', body: JSON.stringify(good) }).then((x) => x.json());
  const many = (r, n) => Promise.all(Array.from({ length: n }, () => post(r)));
  vercel.onBuy = null;
  let n = vercel.buys;
  const day = registrar({ MAX_PER_DAY: '2' });
  const got = await many(day, 6);
  eq('so many a day, whoever asks and however fast', vercel.buys - n, 2);
  eq('and the rest were never sent', got.filter((g) => g.sent === false && g.code === 'over_budget').length, 4);
  advance(DAY + MIN); n = vercel.buys; await post(day);
  eq('tomorrow there is room', vercel.buys - n, 1);
  n = vercel.buys; const month = registrar({ MAX_CENTS_MONTH: '2500' }); await many(month, 5);
  eq('so much in thirty days', vercel.buys - n, 2);
  advance(29 * DAY); n = vercel.buys; await post(month);
  eq('still, on day twenty-nine', vercel.buys - n, 0);
  advance(2 * DAY); await post(month);
  eq('and not after', vercel.buys - n, 1);
  for (const [what, over] of [['no daily limit', { MAX_PER_DAY: undefined }], ['no monthly limit', { MAX_CENTS_MONTH: undefined }], ['a misspelt one', { MAX_CENTS_MONTH: 'lots' }], ['no ledger', { LEDGER: undefined }]]) {
    n = vercel.buys; const g = await post(registrar(over));
    eq(what + ' buys nothing', (vercel.buys - n) + ' ' + g.sent, '0 false');
  }
  const one = registrar({ MAX_PER_DAY: '1' });
  vercel.onBuy = () => answer({ code: 'invalid_contact_info' }, 400); await post(one);
  vercel.onBuy = () => answer({}, 500); n = vercel.buys; await post(one);
  eq('a clear no is given back', vercel.buys - n, 1);
  vercel.onBuy = null; n = vercel.buys; await post(one);
  eq('not knowing is not', vercel.buys - n, 0);
}

section('what needs a person');
{
  const env = live({ OWNER_EMAIL: 'owner@example.test', RESEND_API_KEY: 'k' });
  const list = async () => (await admin(env)).body;
  mail.sent.length = 0;
  await runScheduled(env);
  eq('nothing to do, nothing sent', mail.sent.length + ' ' + (await list()).count, '0 0');
  const one = await paid(env, A, 'one.com');
  mail.fail = true; await runScheduled(env); mail.fail = false;
  await runScheduled(env); await runScheduled(env);
  eq('one mail for one name, after one that failed', mail.sent.length, 1);
  ok('to the owner, with the name and price', mail.sent[0].to[0] === 'owner@example.test' && /one\.com, \$11\.90: to approve/.test(mail.sent[0].text), JSON.stringify(mail.sent[0]));
  eq('the page has it too', (await list()).needs.domains.map((p) => p.name + ' ' + p.need).join(), 'one.com approve');
  const first = (await list()).needs.domains[0];
  ok('with the plan and what they paid', !!first.plan && first.paid_units > first.price_cents * 10000 && first.site_name === null, JSON.stringify(first));
  await approve(env, one.d);
  eq('approved, it is the creator\'s turn', (await list()).count, 0);
  vercel.onBuy = () => answer({}, 500); await buy(env, A, one.d); vercel.onBuy = null;
  const two = await paid(env, B, 'two.com');
  await call(env, B, 'POST', '/api/checkout/refund', { ref: two.ref });
  await runScheduled(env);
  eq('two new things, one mail', mail.sent.length, 2);
  ok('which says both', /one\.com.*stuck/.test(mail.sent[1].text) && /\$111\.90 to send back/.test(mail.sent[1].text), mail.sent[1].text);
  const l = await list();
  eq('and the page counts both', l.count + ' ' + l.needs.domains[0].need + ' ' + l.needs.refunds[0].usdc, '2 stuck 111900000');
  eq('with what has been used', JSON.stringify(l.used), '{"today":1,"monthCents":1190}');
  ok('nothing personal in any mail', !/Zelda|Quimby|Secret Lane|zelda@/.test(JSON.stringify(mail.sent)));
  eq('a creator cannot see the list', (await call(env, A, 'GET', '/api/domains/admin')).status, 401);
  eq('nor the refunds', (await call(env, A, 'GET', '/api/admin/refunds')).status, 401);
  eq('signed out is the same', (await call(env, null, 'GET', '/api/admin/refunds')).status + ' ' + (await call(env, null, 'POST', '/api/admin/refunds/returned', { ref: two.ref, signature: 'x' })).status, '401 401');
  eq('nor close one', (await call(env, A, 'POST', '/api/admin/refunds/returned', { ref: two.ref, signature: 'x' })).status, 401);
  eq('the treasury wallet can see them', (await call(env, TREASURY, 'GET', '/api/admin/refunds')).body.owedUsdc, 111900000);
  eq('but not close one without a real payment', (await call(env, TREASURY, 'POST', '/api/admin/refunds/returned', { ref: two.ref, signature: 'made-up' })).status, 409);
}
{
  // Mail is down the whole time. The purchase must not notice, and the page
  // must still say everything the mail could not.
  const env = live({ OWNER_EMAIL: 'owner@example.test', RESEND_API_KEY: 'k' });
  mail.sent.length = 0; mail.fail = true;
  const p = await ready(env, A, 'one.com');
  await paid(env, B, 'two.com');
  await buy(env, A, p.d);
  Object.assign(vercel.orders['ord_' + vercel.buys], { status: 'completed', line: 'completed' });
  await runScheduled(env);
  mail.fail = false;
  eq('mail being down does not hold up a purchase', row(env, p.d.id).state, 'bought');
  eq('and the page still lists what is waiting', (await admin(env)).body.needs.domains.map((x) => x.name).join(), 'two.com');
  eq('nothing went out', mail.sent.length, 0);
}
{
  // One address asking over and over is stopped, whoever it says it is.
  const env = live();
  const codes = [];
  for (let i = 0; i < 40; i++) codes.push((await rawCall(env, 'GET', '/api/admin/refunds', { ip: '10.77.0.1' })).status);
  ok('the refund list is rate limited', codes[0] === 401 && codes.at(-1) === 429, codes.join());
}
{
  const env = live({ RESEND_API_KEY: 'k' });
  mail.sent.length = 0; await paid(env, A, 'one.com'); await runScheduled(env);
  eq('with no address set, nothing is sent', mail.sent.length, 0);
}
{
  const renv = registrarEnv({ MAX_PER_DAY: '1' });
  const env = live({ REGISTRAR: { fetch: (u, init) => registrarWorker.fetch(new Request(u, init), renv) } });
  const p = await ready(env, A, 'one.com');
  await buy(env, A, p.d);
  const seen = (await rawCall(env, 'GET', '/api/domains/admin/ledger', { token: 'admin-test' })).body.spent;
  eq('the buying Worker says what it counted', seen.map((s) => s.name + ' ' + s.cents).join(), 'one.com 1190');
  eq('only to us', (await call(env, A, 'GET', '/api/domains/admin/ledger')).status, 401);
  const q = await ready(env, B, 'two.com');
  eq('full', (await buy(env, B, q.d)).status, 409);
  await env.REGISTRAR.fetch('https://registrar/spent', { method: 'POST', body: JSON.stringify({ giveBack: seen[0].id, list: false }) });
  await approve(env, q.d);
  eq('asking does not make room', (await buy(env, B, q.d)).status, 409);
  for (const none of ['', undefined, 'nonsense', ',,']) {
    renv.LEDGER_FORGET = none;
    const left = (await rawCall(env, 'GET', '/api/domains/admin/ledger', { token: 'admin-test' })).body.spent;
    eq(JSON.stringify(none) + ' forgets nothing', left.length, 1);
    ok('and it says what and when, not who', left[0].at > 0 && Object.keys(left[0]).sort().join() === 'at,cents,id,name', JSON.stringify(left));
  }
  renv.LEDGER_FORGET = 'nonsense, ' + seen[0].id;
  await approve(env, q.d);
  eq('its own setting does', (await buy(env, B, q.d)).status, 200);
}

eq('no stray calls', chain.unexpected.join(), '');
section('after it is bought');
{
  chain.dns = (n) => vercel.dns[n.replace(/^_solquicks\./, '')] || [];
  const reset = () => { vercel.dns = {}; vercel.project = {}; vercel.confirm = null; vercel.attachOk = true; vercel.recordsDown = false; vercel.expires = null; };
  const site = (env, slug, ref, who, domain = null) => {
    env._db.prepare("INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, usdc_pct, token_pct, platform_pct, domain, created_at) VALUES (?, ?, ?, '[]', '[]', ?, 99, 0, 1, ?, ?)").run(slug, who, slug, 'c' + slug, domain, clock);
    if (ref) env._db.prepare('UPDATE entitlements SET spent_by_site = ? WHERE source_ref = ?').run(slug, ref);
  };
  const at = (env, slug) => env._db.prepare('SELECT * FROM sites WHERE slug = ?').get(slug);
  const bought = async (env, who, n) => {
    const p = await ready(env, who, n); await buy(env, who, p.d);
    Object.assign(vercel.orders['ord_' + vercel.buys], { status: 'completed', line: 'completed' });
    return p;
  };
  const posts = (end) => vercel.calls.filter((c) => c.method === 'POST' && c.path.endsWith(end)).length;

  reset();
  let env = live();
  let p = await bought(env, A, 'one.com');
  await runScheduled(env);
  eq('with no site yet it waits', row(env, p.d.id).state + ' ' + row(env, p.d.id).attached_at, 'bought null');
  eq('and tells the owner nothing', (await admin(env)).body.count, 0);
  site(env, 'ripple', p.ref, A);
  let n = posts('/records');
  await runScheduled(env);
  ok('the site has the name, proved and connected', at(env, 'ripple').domain === 'one.com' && at(env, 'ripple').domain_verified_at > 0 && row(env, p.d.id).attached_at > 0, JSON.stringify(row(env, p.d.id)));
  eq('www goes to it', vercel.project['www.one.com'].redirect, 'one.com');
  const may = async (env, host) => (await rawCall(env, 'GET', '/api/site?slug=ripple', { origin: 'https://' + host })).headers.get('Access-Control-Allow-Origin') === 'https://' + host;
  ok('and the page it opens may load the shop', await may(env, 'one.com'));
  ok('www may not, being only a redirect', !await may(env, 'www.one.com'));
  eq('one record for one proof', posts('/records') - n, 1);
  n = vercel.calls.filter((c) => c.path.includes('/projects/')).length;
  await runScheduled(env);
  eq('finished, it is left alone', vercel.calls.filter((c) => c.path.includes('/projects/')).length, n);
  const theirs = (await call(env, A, 'GET', '/api/domains/mine')).body.domains[0];
  eq('the creator sees it connected, and to which site', theirs.connected + ' ' + theirs.site, 'true ripple');

  // They disconnect it on purpose, then choose it again.
  await call(env, A, 'POST', '/api/site/domain', { site: 'ripple', domain: '' });
  await runScheduled(env);
  eq('one taken off on purpose stays off', at(env, 'ripple').domain, null);
  await call(env, A, 'POST', '/api/site/domain', { site: 'ripple', domain: 'one.com' });
  await runScheduled(env);
  ok('chosen again, it is proved again', at(env, 'ripple').domain_verified_at > 0);

  // The list can't be written, at a moment when all else works.
  reset(); env = live();
  p = await bought(env, A, 'one.com'); site(env, 'ripple', p.ref, A);
  const batch = env.DB.batch;
  let stopped = 0;
  env.DB.batch = async function (list) { if (list.some((s) => /site_hosts/.test(s._sql))) { stopped++; throw new Error('D1 is away'); } return batch.call(env.DB, list); };
  await runScheduled(env); env.DB.batch = batch;
  ok('the rest carries on', stopped === 1 && row(env, p.d.id).attached_at > 0, stopped);
  ok('and it is not listed yet', !await may(env, 'one.com'));
  advance(HOUR); await runScheduled(env);
  ok('the next run lists it', await may(env, 'one.com'));

  reset(); env = live();
  p = await bought(env, A, 'one.com');
  site(env, 'ripple', p.ref, A, 'mine.com');
  await runScheduled(env); await runScheduled(env);
  eq('a domain they already use is not replaced', at(env, 'ripple').domain, 'mine.com');
  env._db.prepare("UPDATE sites SET domain_proof = ?, domain_verified_at = ?, domain_checked_at = ? WHERE slug = 'ripple'").run('b'.repeat(32), clock, clock);
  await runScheduled(env);
  eq('nor is the bought one connected behind it', Object.keys(vercel.project).length + ' ' + row(env, p.d.id).attached_at, '0 null');

  // They type in their own at the very moment the bought one is being claimed.
  reset(); env = live();
  p = await bought(env, A, 'one.com'); site(env, 'ripple', p.ref, A);
  const prepare = env.DB.prepare;
  env.DB.prepare = function (sql) {
    if (sql.startsWith('UPDATE sites SET domain = ?1, domain_proof')) env._db.prepare("UPDATE sites SET domain = 'mine.com' WHERE slug = 'ripple'").run();
    return prepare.call(env.DB, sql);
  };
  await runScheduled(env); env.DB.prepare = prepare;
  eq('their own choice wins', at(env, 'ripple').domain, 'mine.com');

  reset(); env = live();
  p = await bought(env, A, 'one.com'); site(env, 'ripple', p.ref, A);
  vercel.recordsDown = true;
  await runScheduled(env);
  eq('no record, not served', at(env, 'ripple').domain_verified_at, null);
  vercel.recordsDown = false; const real = chain.dns; chain.dns = () => null;
  await runScheduled(env);
  eq('nobody could look, not served', at(env, 'ripple').domain_verified_at, null);
  chain.dns = () => ['solquicks-site-verification=' + '0'.repeat(32)];
  await runScheduled(env);
  eq('somebody else\'s proof, not served', at(env, 'ripple').domain_verified_at, null);
  chain.dns = real; vercel.attachOk = false; n = posts('/records');
  await runScheduled(env);
  ok('proved but not connected is not called connected', at(env, 'ripple').domain_verified_at > 0 && row(env, p.d.id).attached_at === null);
  eq('and the record is not written again', posts('/records') - n, 0);
  advance(DAY + HOUR);
  eq('a day of that goes to the owner', (await admin(env)).body.needs.domains.map((x) => x.need).join(), 'connect');
  vercel.project = {}; vercel.attachOk = true; await runScheduled(env);
  eq('and clears itself', (await admin(env)).body.count, 0);

  reset(); env = live();
  p = await bought(env, A, 'one.com'); site(env, 'ripple', p.ref, A);
  vercel.busy = /records/; await runScheduled(env);
  n = vercel.calls.length; advance(HOUR); await runScheduled(env);
  eq('told to wait two hours, it does', vercel.calls.length - n, 0);
  vercel.busy = /projects/; advance(HOUR + MIN); await runScheduled(env);
  ok('proved, and told to wait before connecting', at(env, 'ripple').domain_verified_at > 0 && row(env, p.d.id).attached_at === null);
  n = vercel.calls.length; advance(HOUR); await runScheduled(env);
  eq('it waits there too', vercel.calls.length - n, 0);
  vercel.busy = null; advance(HOUR + MIN); await runScheduled(env);
  eq('then carries on, still bought', row(env, p.d.id).state + ' ' + (row(env, p.d.id).attached_at > 0), 'bought true');
  eq('and there is nothing to refund or buy again', (await call(env, A, 'POST', '/api/domains/return', { id: p.d.id })).status + ' ' + (await buy(env, A, p.d)).status, '409 409');

  reset(); env = live();
  p = await bought(env, A, 'one.com'); site(env, 'ripple', p.ref, A);
  env._db.prepare("INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, usdc_pct, token_pct, platform_pct, domain, domain_verified_at, domain_checked_at, created_at) VALUES ('other', ?, 'o', '[]', '[]', 'x', 99, 0, 1, 'one.com', ?, ?, ?)").run(B, clock, clock, clock);
  await runScheduled(env);
  eq('two sites are never served on one name', at(env, 'ripple').domain_verified_at, null);
  eq('nor listed for it', env._db.prepare("SELECT COUNT(*) AS n FROM site_hosts WHERE slug = 'ripple'").get().n, 0);

  // The confirmation email.
  reset(); env = live({ OWNER_EMAIL: 'owner@example.test', RESEND_API_KEY: 'k' });
  p = await bought(env, A, 'one.com'); site(env, 'ripple', p.ref, A);
  vercel.owned.add('one.com'); vercel.expires = clock + 365 * DAY;
  vercel.confirm = { verified: false, verifyBy: new Date(clock + 15 * DAY).toISOString(), email: CONTACT.email };
  await runScheduled(env);
  eq('not asked in the first hour', row(env, p.d.id).looked_at, null);
  advance(2 * HOUR); await runScheduled(env);
  const mine = async () => (await call(env, A, 'GET', '/api/domains/mine')).body.domains[0];
  ok('they are told by when', (await mine()).confirmBy === Date.parse(vercel.confirm.verifyBy) && (await mine()).expiresAt === vercel.expires, JSON.stringify(await mine()));
  eq('the owner is not, with two weeks left', (await admin(env)).body.count, 0);
  mail.sent.length = 0; advance(11 * DAY); await runScheduled(env);
  eq('with four days left, the owner is', (await admin(env)).body.needs.domains.map((x) => x.need).join(), 'confirm');
  ok('by mail too, once', mail.sent.length === 1 && /one\.com.*confirmation email/.test(mail.sent[0].text), JSON.stringify(mail.sent));
  ok('the address is kept nowhere', !JSON.stringify([rows(env, 'domain_purchases'), rows(env, 'kv_cache'), rows(env, 'error_log'), mail.sent, chain.alerts]).includes(CONTACT.email));
  vercel.confirm = { verified: true }; advance(7 * HOUR); await runScheduled(env);
  eq('answered, it goes away', (await admin(env)).body.count + ' ' + (await mine()).confirmBy, '0 null');
  vercel.owned.clear();
  chain.dns = null;
}

section('what the buying Worker can write');
{
  const ask = (path, body, over) => registrar(over).fetch('https://registrar' + path, { method: 'POST', body: JSON.stringify(body) }).then((r) => r.json());
  const good = 'a'.repeat(32);
  const n = vercel.calls.length;
  for (const v of ['v=spf1 +all', good + 'a', good + ' x', '', undefined, { a: 1 }, [good]]) eq(JSON.stringify(v) + ' is not a proof', (await ask('/prove', { name: 'one.com', proof: v })).code, 'bad_proof');
  for (const host of ['solquicks.com', 'one.com']) for (const act of ['/prove', '/attach']) eq(act + ' leaves ' + host + ' alone, never ordered here', (await ask(act, { name: host, proof: good })).code, 'not_ours');
  eq('no project, no connecting', (await ask('/attach', { name: 'one.com' }, { VERCEL_PROJECT_ID: '' })).code, 'not_set_up');
  eq('none of that left here', vercel.calls.length, n);
  const same = registrar(), post = (path, body) => same.fetch('https://registrar' + path, { method: 'POST', body: JSON.stringify(body) }).then((r) => r.json());
  vercel.onBuy = null; await post('/buy', { name: 'one.com', priceCents: 1190, contact: CONTACT });
  advance(40 * DAY);
  await post('/prove', { name: 'one.com', proof: good, value: 'v=spf1', type: 'NS', host: '@' });
  const sent = vercel.calls.at(-1).body;
  eq('one it ordered, however long ago: always the same record', [sent.type, sent.name, sent.value].join(' '), 'TXT _solquicks solquicks-site-verification=' + good);
  vercel.confirm = { verified: false, verifyBy: '2027-01-09T00:00:00Z', email: 'zelda@example.test' };
  eq('the address stays inside', JSON.stringify(await ask('/confirmed', { name: 'one.com' })).includes('zelda'), false);
}

finish();
