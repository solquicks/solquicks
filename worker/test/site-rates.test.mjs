// Each site is charged its own plan's rate, on every kind of sale, and a rate
// nobody agreed to is never charged at all.
import {
  chain, pay, freshEnv, call, wallet, signIn, TREASURY, ok, eq, section, finish
} from './harness.mjs';
import { PLANS, siteRates } from '../src/checkout.js';

const BUYER = wallet(77), CREATOR = wallet(64);
const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';

async function shop(plan, platformPct, swapPct, switchedOn = true) {
  const env = freshEnv({ TELEGRAM_ALERT_TOKEN: 't', TELEGRAM_ALERT_CHAT: 'c', ...(switchedOn ? { PLATFORM_CUT_SITES: 'nova' } : {}) });
  env._db.prepare("INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, usdc_pct, token_pct, " +
    "platform_pct, plan, swap_pct, status, created_at) VALUES ('nova', ?, 'nova', '[]', '[]', 'inv', ?, 0, ?, ?, ?, 'live', ?)")
    .run(CREATOR, 100 - platformPct, platformPct, plan, swapPct, Date.now());
  env._db.prepare("INSERT OR REPLACE INTO kv_cache (k, n, ts) VALUES ('solusd', 1500000, ?)").run(Date.now());
  const token = signIn(env, CREATOR);
  await call(env, 'POST', '/api/site/hours', { token, body: {
    site: 'nova', open: 7, close: 23, tz: 'America/New_York', days: [0, 1, 2, 3, 4, 5, 6] } });
  await call(env, 'POST', '/api/site/services', { token, body: {
    site: 'nova', ref: 'coaching', name: 'Coaching', mode: 'slot', minutes: 60, price: 200 } });
  return env;
}
const hold = async (env) => {
  const slots = (await call(env, 'GET', '/api/booking/slots?type=coaching&site=nova')).body.slots;
  return (await call(env, 'POST', '/api/booking/hold', { token: signIn(env, BUYER), body: {
    type: 'coaching', startsAt: slots.filter((s) => !s.rush)[0].starts, site: 'nova', name: 'Test Guest', contact: '@guest' } })).body;
};
const set = (env, cols) => env._db.prepare('UPDATE sites SET ' + Object.keys(cols).map((k) => k + ' = ?').join(', ')).run(...Object.values(cols));

section('which rates count');
for (const [id, p] of Object.entries(PLANS)) {
  eq(id + ' at its own rates', JSON.stringify(siteRates({ plan: id, platform_pct: p.platformPct, swap_pct: p.swapPct })),
    JSON.stringify({ cut: p.platformPct, swap: p.swapPct }));
}
eq('a site from before plans', JSON.stringify(siteRates({ plan: null, platform_pct: 1, swap_pct: 25 })), '{"cut":1,"swap":25}');
eq('Scout swaps are half, not 25', siteRates({ plan: 'scout', platform_pct: 50, swap_pct: 25 }).swap, null);
for (const [why, row] of [
  ['a paid plan at half', { plan: 'pro', platform_pct: 50, swap_pct: 50 }],
  ['Scout at some other rate', { plan: 'scout', platform_pct: 10, swap_pct: 40 }],
  ['a plan nobody sells', { plan: 'gold', platform_pct: 1, swap_pct: 25 }],
  ['a name every object has', { plan: 'constructor', platform_pct: 1, swap_pct: 25 }],
  ['no plan, at half', { plan: null, platform_pct: 50, swap_pct: 50 }],
  ['no site', null],
]) {
  eq(why + ' is no rate at all', siteRates(row).cut, null);
}
eq('nor is Scout at 40 on swaps', siteRates({ plan: 'scout', platform_pct: 50, swap_pct: 40 }).swap, null);
eq('nor a made-up plan at 25', siteRates({ plan: 'gold', platform_pct: 1, swap_pct: 25 }).swap, null);

section('a booking');
{
  const env = await shop('scout', 50, 50);
  const d = await hold(env);
  eq('Scout: the price is the same', d.usdc, 200e6);
  eq('half is ours', d.feeUsdc, 100e6);
  eq('at our wallet', d.feeTo, TREASURY);
  // Quoted, then the creator buys Pro before it is paid.
  set(env, { plan: 'pro', platform_pct: 1 });
  pay({ from: BUYER, usdc: d.payeeUsdc, to: CREATOR, reference: d.reference, also: { to: TREASURY, usdc: d.feeUsdc } });
  eq('it settles on what was quoted', (await call(env, 'GET', '/api/booking/watch?ref=' + d.ref)).body.status, 'paid');
  eq('and records that', env._db.prepare('SELECT fee_taken FROM bookings WHERE ref = ?').get(d.ref).fee_taken, 100e6);
  eq('the next one is at the new rate', (await hold(env)).feeUsdc, 2e6);
}
for (const plan of ['pro', 'fox', 'founder', null]) {
  eq((plan || 'no plan') + ': one per cent', (await hold(await shop(plan, 1, 25))).feeUsdc, 2e6);
}
{
  const env = await shop('pro', 50, 25);
  chain.alerts.length = 0;
  const d = await hold(env);
  eq('a rate that is not the plan\'s takes nothing', d.feeUsdc, 0);
  eq('the creator is owed it all', d.payeeUsdc, 200e6);
  eq('and somebody is told', chain.alerts.filter((a) => a.includes('nova')).length, 1);
}
eq('still nothing while the share is switched off', (await hold(await shop('scout', 50, 50, false))).feeUsdc, 0);

section('wallet cleanup');
{
  chain.rpc.getTokenAccountsByOwner = () => ({ value: [] });
  const ask = async (env) => (await call(env, 'GET', '/api/cleanup/scan?wallet=' + BUYER + '&site=nova')).body.ourFee;
  eq('Scout: half of the fee', JSON.stringify(await ask(await shop('scout', 50, 50))), JSON.stringify({ to: TREASURY, pct: 50 }));
  eq('Pro: one per cent of it', JSON.stringify(await ask(await shop('pro', 1, 25))), JSON.stringify({ to: TREASURY, pct: 1 }));
  eq('a wrong rate: none', await ask(await shop('pro', 7, 25)), null);
}

section('swaps');
{
  chain.rpc.getMultipleAccounts = ([keys]) => ({ value: keys.map(() => null) });
  chain.jup = (url) => (url.pathname.endsWith('/quote')
    ? { inputMint: USDC, outputMint: BONK, inAmount: '1000000000', outAmount: '5', otherAmountThreshold: '4', slippageBps: 50, swapUsdValue: '1000', priceImpactPct: '0', routePlan: [], platformFee: null }
    : { swapTransaction: 'AA', lastValidBlockHeight: 1, prioritizationFeeLamports: 1 });
  const ask = async (env) => {
    const q = (await call(env, 'GET', '/api/swap/quote?in=' + USDC + '&out=' + BONK + '&amount=1000000000&slippage=50&site=nova')).body;
    const b = (await call(env, 'POST', '/api/swap/build', { body: { quote: q.quote, user: wallet(1), site: 'nova' } })).body;
    return { q, theirs: b.creatorTransfer ? b.creatorTransfer.lamports : 0, ours: b.feeTransfer ? b.feeTransfer.lamports : 0 };
  };
  const pro = await ask(await shop('pro', 1, 25));
  const whole = pro.ours + pro.theirs;
  ok('there is a fee to divide', whole > 0, JSON.stringify(pro.q));
  eq('Pro: three quarters to the creator', pro.theirs, whole - Math.floor(whole / 4));
  const half = await ask(await shop('scout', 50, 50));
  eq('Scout: half', half.ours, Math.floor(whole / 2));
  eq('the swapper pays the same', half.ours + half.theirs, whole);
  eq('and the page says so', half.q.creatorSharePct, 50);
  const wrong = await ask(await shop('scout', 50, 25));
  eq('Scout stored at a quarter is not its rate: we take nothing', wrong.ours + '/' + wrong.theirs, '0/' + whole);
  const odd = await ask(await shop('pro', 1, 40));
  eq('a wrong rate: nothing to us', odd.ours, 0);
  eq('and the creator is paid the whole of it', odd.theirs, whole);
  // Not a wrong rate but one that cannot be read at all.
  const broken = await shop('pro', 1, 25);
  broken._db.exec('ALTER TABLE sites DROP COLUMN swap_pct');
  const was = chain.alerts.length;
  const lost = await ask(broken);
  await ask(broken);
  eq('a rate that cannot be read: the swap still works, all of it theirs', lost.ours + '/' + lost.theirs, '0/' + whole);
  ok('it is written down', broken._db.prepare("SELECT COUNT(*) AS n FROM error_log WHERE route = 'siteRates'").get().n > 0);
  eq('and reported once', chain.alerts.slice(was).filter((a) => a.includes('Could not read the swap rate')).length, 1);
  // Switching the share on is for sales. Swaps never went through it.
  eq('swaps are split whether or not the share is on', (await ask(await shop('pro', 1, 25, false))).ours, Math.floor(whole / 4));
}

section('nobody writes their own');
{
  const env = await shop('scout', 50, 50);
  await call(env, 'POST', '/api/site/edit', { token: signIn(env, CREATOR), body: {
    site: 'nova', name: 'Nova', plan: 'founder', platform_pct: 0, platformPct: 0, swap_pct: 0, swapPct: 0 } });
  const row = env._db.prepare('SELECT plan, platform_pct, swap_pct FROM sites').get();
  eq('a creator sending a plan and rates changes none of them', JSON.stringify(row), '{"plan":"scout","platform_pct":50,"swap_pct":50}');
}

finish();
