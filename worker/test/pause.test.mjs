// The money pause switch (Solana STRIDE M3.4): one admin call stops every route
// that starts a payment, a swap or a transaction to sign, while settling money
// already sent keeps working. Harness in harness.mjs.

import { chain, freshEnv, call, wallet, signIn, pay, ok, eq, section, finish } from './harness.mjs';

const ADMIN = 'admin-secret';
const MONEY = [
  ['GET', '/api/swap/quote?in=a&out=b&amount=1&slippage=50'], ['POST', '/api/swap/build'],
  ['POST', '/api/booking/hold'], ['POST', '/api/bundle/hold'], ['POST', '/api/banner/hold'],
  ['POST', '/api/cart/checkout'], ['POST', '/api/points/buy'], ['POST', '/api/launch/create'],
  ['GET', '/api/onramp/moonpay'], ['POST', '/api/stake'], ['GET', '/api/cleanup/scan?wallet=' + wallet(3)],
  ['POST', '/api/reflect/deposit'], ['POST', '/api/reflect/withdraw'],
  // A scanned QR hands back a transaction to sign, which is money moving, so
  // the pause has to reach it. It is matched by prefix: a Set of exact paths
  // never catches /api/pay/<kind>/<ref>, and for a while this still answered
  // 200 with a transaction while every hold was being refused.
  ['POST', '/api/pay/booking/anyref'], ['GET', '/api/pay/booking/anyref'],
  ['POST', '/api/pay/cart/anyref'], ['POST', '/api/pay/bundle/anyref'],
  ['POST', '/api/pay/banner/anyref']
];
const pause = (env, paused, token = ADMIN) => call(env, 'POST', '/api/admin/pause', { body: { paused }, token });
const state = (env) => call(env, 'GET', '/api/admin/pause', { token: ADMIN });
const slot = async (env) => (await call(env, 'GET', '/api/booking/slots?type=space')).body.slots.find((s) => !s.rush);
const guest = { name: 'Test Guest', contact: '@guest' };

section('only the admin token flips it');
{
  const env = freshEnv({ ADMIN_TOKEN: ADMIN });
  eq('no token is refused', (await pause(env, true, null)).status, 401);
  eq('a player session is not the admin token', (await pause(env, true, signIn(env, wallet(1)))).status, 401);
  eq('a body that is not a boolean is refused', (await call(env, 'POST', '/api/admin/pause', { body: { paused: 'yes' }, token: ADMIN })).status, 400);
  eq('nothing was paused by any of that', (await state(env)).body.paused, false);
}

section('paused: every money route refuses, with a message the page shows');
{
  const env = freshEnv({ ADMIN_TOKEN: ADMIN });
  chain.alerts.length = 0;
  const on = await pause(env, true);
  eq('pausing answers with the new state', on.body.paused, true);
  ok('and says when', typeof on.body.since === 'string', JSON.stringify(on.body));
  ok('and sends an alert', chain.alerts.some((a) => /PAUSED/.test(a)), chain.alerts.join(' | '));
  const tok = signIn(env, wallet(2));
  for (const [method, path] of MONEY) {
    const r = await call(env, method, path, { token: tok, body: method === 'POST' ? {} : undefined });
    eq(`${method} ${path.split('?')[0]} is refused while paused`, r.status + ' ' + r.body.code, '503 paused');
  }
  const r = await call(env, 'POST', '/api/booking/hold', { token: tok, body: {} });
  ok('the refusal tells the user their wallet is unaffected', /Nothing in your wallet is affected/.test(r.body.error), r.body.error);
}

section('paused: reads, sign-in and money already sent still work');
{
  const env = freshEnv({ ADMIN_TOKEN: ADMIN });
  const buyer = wallet(4);
  const tok = signIn(env, buyer);
  const s = await slot(env);
  const h = await call(env, 'POST', '/api/booking/hold', { token: tok, body: { type: 'space', startsAt: s.starts, ...guest } });
  eq('a booking is held before the pause', h.status, 200);
  await pause(env, true);
  eq('slots can still be read', (await call(env, 'GET', '/api/booking/slots?type=space')).status, 200);
  eq('booking types can still be read', (await call(env, 'GET', '/api/booking/types')).status, 200);
  eq('signing in still works', (await call(env, 'POST', '/api/nonce', { body: { wallet: buyer } })).status, 200);
  const sig = pay({ from: buyer, usdc: h.body.usdc, reference: h.body.reference });
  const c = await call(env, 'POST', '/api/booking/confirm', { token: tok, body: { ref: h.body.ref, signature: sig } });
  eq('a payment sent before the pause still settles', c.status, 200);
}

section('resuming puts everything back');
{
  const env = freshEnv({ ADMIN_TOKEN: ADMIN });
  const tok = signIn(env, wallet(5));
  await pause(env, true);
  chain.alerts.length = 0;
  const off = await pause(env, false);
  eq('resuming answers with the new state', off.body.paused, false);
  ok('and sends an alert', chain.alerts.some((a) => /resumed/.test(a)), chain.alerts.join(' | '));
  const s = await slot(env);
  eq('a booking can be held again', (await call(env, 'POST', '/api/booking/hold', { token: tok, body: { type: 'space', startsAt: s.starts, ...guest } })).status, 200);
}

section('PAUSE_MONEY in wrangler.toml pauses without the database switch');
{
  const env = freshEnv({ ADMIN_TOKEN: ADMIN, PAUSE_MONEY: 'true' });
  const tok = signIn(env, wallet(6));
  eq('a hold is refused', (await call(env, 'POST', '/api/booking/hold', { token: tok, body: {} })).status, 503);
  const st = (await state(env)).body;
  eq('the state says it is paused by deploy, not by the switch', JSON.stringify([st.paused, st.switch, st.byDeploy]), '[true,false,true]');
  await pause(env, false);
  eq('and the switch cannot override a deploy-level pause', (await call(env, 'POST', '/api/booking/hold', { token: tok, body: {} })).status, 503);
}

finish();
