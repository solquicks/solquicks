// MoonPay's "buy with a card" link. MoonPay takes the card, the identity checks
// and the money; this Worker only fills in where the coins go, in a link signed
// with our secret so nobody can pass off a link that pays somebody else.
//
// Run: node test/onramp.test.mjs

import { createHmac } from 'node:crypto';
import { freshEnv, call, ok, eq, section, finish } from './harness.mjs';

const WALLET = '6N1NhZc8CAk3eZYyRWMkKXAqZrV8LSycURz2aMhmUhAd';
const TEST_PK = 'pk_test_onramp';   // test values for this file only
const TEST_SK = 'sk_test_onramp';
const keys = (pk = TEST_PK) => ({ MOONPAY_PUBLISHABLE_KEY: pk, MOONPAY_SECRET_KEY: TEST_SK });
const link = (env, q, ip) => call(env, 'GET', '/api/onramp/moonpay?' + new URLSearchParams(q).toString(), { ip });

// What MoonPay checks: HMAC-SHA256 over the query string, leading ? included.
function signatureHolds(u) {
  const url = new URL(u);
  const sig = url.searchParams.get('signature');
  const signed = url.search.replace(/&signature=[^&]*$/, '');
  return createHmac('sha256', TEST_SK).update(signed).digest('base64') === sig;
}

section('switched off until the keys are set');
{
  const r = await link(freshEnv(), { wallet: WALLET });
  eq('says it is not on yet rather than failing', r.status, 503);
  eq('and says so in a way the page can show', r.body.configured, false);
  const half = await link(freshEnv({ MOONPAY_PUBLISHABLE_KEY: TEST_PK }), { wallet: WALLET });
  eq('a publishable key alone is not enough to sign', half.status, 503);
}

section('the link');
{
  const r = await link(freshEnv(keys()), { wallet: WALLET });
  eq('a link comes back', r.status, 200);
  const u = new URL(r.body.url);
  eq('a test key opens the sandbox', u.origin, 'https://buy-sandbox.moonpay.com');
  eq('and says so', r.body.sandbox, true);
  eq('with our publishable key', u.searchParams.get('apiKey'), TEST_PK);
  eq('paying the visitor\'s own wallet', u.searchParams.get('walletAddress'), WALLET);
  eq('USDC on Solana unless asked otherwise', u.searchParams.get('currencyCode'), 'usdc_sol');
  eq('coming back to the swap', u.searchParams.get('redirectURL'), 'https://solquicks.com/?onramp=swap');
  ok('signed the way MoonPay checks it', signatureHolds(r.body.url), r.body.url);
  ok('the secret key is not in it', !r.body.url.includes(TEST_SK));
  eq('no amount unless one is asked for', u.searchParams.get('baseCurrencyAmount'), null);

  const swapped = r.body.url.replace(WALLET, '9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin');
  ok('a link edited to pay someone else no longer matches its signature', !signatureHolds(swapped));

  const live = await link(freshEnv(keys('pk_live_onramp')), { wallet: WALLET });
  eq('a live key opens the real widget', new URL(live.body.url).origin, 'https://buy.moonpay.com');
  eq('and is not called a sandbox', live.body.sandbox, false);

  const sol = await link(freshEnv(keys()), { wallet: WALLET, currency: 'sol', amount: '50', back: 'book' });
  const s = new URL(sol.body.url);
  eq('SOL when asked', s.searchParams.get('currencyCode'), 'sol');
  eq('an amount in dollars', s.searchParams.get('baseCurrencyAmount'), '50');
  eq('in US dollars', s.searchParams.get('baseCurrencyCode'), 'usd');
  eq('coming back to bookings', s.searchParams.get('redirectURL'), 'https://solquicks.com/?onramp=book');
  ok('still signed', signatureHolds(sol.body.url));
}

section('what it refuses');
{
  const env = freshEnv(keys());
  for (const [label, q] of [
    ['no wallet', {}],
    ['not a wallet', { wallet: 'hello' }],
    ['a coin we do not offer', { wallet: WALLET, currency: 'btc' }],
    ['somewhere else to come back to', { wallet: WALLET, back: 'https://evil.example' }],
    ['less than the smallest purchase', { wallet: WALLET, amount: '5' }],
    ['more than the largest', { wallet: WALLET, amount: '50000' }],
    ['not a whole amount', { wallet: WALLET, amount: '25.5' }],
  ]) {
    const r = await link(env, q);
    eq(label + ' is refused', r.status, 400);
    ok(label + ': with a reason, and no link', !!r.body.error && !r.body.url, JSON.stringify(r.body));
  }
}

section('a limit on how often');
{
  const env = freshEnv(keys());
  let last;
  for (let i = 0; i < 21; i++) last = await link(env, { wallet: WALLET }, '203.0.113.7');
  eq('the 21st link in a minute from one visitor is turned away', last.status, 429);
  eq('another visitor is not', (await link(env, { wallet: WALLET }, '203.0.113.8')).status, 200);
}

finish();
