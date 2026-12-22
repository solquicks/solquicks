// The three safety tiers on the swap page. A regulated dollar and an anonymous
// memecoin both have a live freeze authority, and the page used to say the same
// alarming sentence about both. These assert the tier each one gets, and that a
// stablecoin's OTHER warnings are not swallowed along with the expected ones.

import { chain, freshEnv as blankEnv, call, wallet, ok, eq, section, finish } from './harness.mjs';

const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const USDT = 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB';
const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
const RUG = wallet(77);
const PYUSD = '2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo'; // on the list, thin here
const FAKE = wallet(80);   // claims to be a dollar, is not one of the known mints

// Circle really can freeze and mint USDC. The fixture says so, because that is
// the case the redesign is about.
const ISSUER_AUDIT = { mintAuthorityDisabled: false, freezeAuthorityDisabled: false, topHoldersPercentage: 10 };
const LOCKED = { mintAuthorityDisabled: true, freezeAuthorityDisabled: true, topHoldersPercentage: 20 };

const META = {
  [USDC]: { symbol: 'USDC', name: 'USD Coin', isVerified: true, liquidity: 800000000, audit: ISSUER_AUDIT },
  [USDT]: { symbol: 'USDT', name: 'Tether', isVerified: true, liquidity: 300000000, audit: ISSUER_AUDIT },
  [BONK]: { symbol: 'BONK', name: 'Bonk', isVerified: true, liquidity: 1000000, audit: LOCKED },
  [RUG]: { symbol: 'RUG', name: 'Totally Safe', isVerified: false, liquidity: 9000, audit: ISSUER_AUDIT },
  // On the stablecoin list, but with liquidity thin enough to be worth saying.
  [PYUSD]: { symbol: 'PYUSD', name: 'PayPal USD', isVerified: true, liquidity: 900, audit: ISSUER_AUDIT },
  [FAKE]: { symbol: 'USDC', name: 'Imposter Dollar', isVerified: true, liquidity: 500000, audit: ISSUER_AUDIT }
};

chain.jup = (u) => {
  if (u.pathname === '/tokens/v2/search') {
    return u.searchParams.get('query').split(',').filter((id) => META[id])
      .map((id) => Object.assign({ id, decimals: 6 }, META[id]));
  }
  return {};
};

const find = async (mint) => {
  const r = await call(blankEnv(), 'GET', '/api/swap/search?q=' + mint);
  return (r.body.tokens || [])[0];
};

section('a regulated dollar is explained, not alarmed about');
{
  const t = await find(USDC);
  ok(!!t, 'the search finds USDC');
  eq('USDC is issuer-controlled, not a warning', t.safety.tier, 'issuer');
  eq('and is labelled as such', t.safety.label, 'Issuer-controlled');
  ok(/freeze or mint/i.test(t.safety.note), 'the note says plainly what the issuer can do');
  ok(/regulated dollar/i.test(t.safety.note), 'and says why that power exists');
  eq('with nothing left in the loud list', t.safety.warnings.length, 0);

  // The flat list is untouched, so anything already reading it still works.
  ok(t.warnings.length >= 2, 'the old flat warnings list is still populated');
  ok(t.warnings.indexOf('The team can freeze your tokens') >= 0, 'and still contains the freeze line');
}

section('USDT gets the same treatment');
{
  const t = await find(USDT);
  eq('USDT is issuer-controlled too', t.safety.tier, 'issuer');
}

section('a token that gave up its powers says so quietly');
{
  const t = await find(BONK);
  eq('BONK is locked down', t.safety.tier, 'clean');
  eq('with the quiet label', t.safety.label, 'Locked down');
  ok(/Nobody can mint more/i.test(t.safety.note), 'and says nobody holds the keys');
  eq('and no warnings', t.safety.warnings.length, 0);
}

section('something genuinely risky keeps the loud box');
{
  const t = await find(RUG);
  eq('RUG is a caution', t.safety.tier, 'caution');
  eq('with no soothing note', t.safety.note, null);
  ok(t.safety.warnings.length >= 3, 'and keeps every warning');
  ok(t.safety.warnings.indexOf('The team can freeze your tokens') >= 0, 'freeze included');
  ok(t.safety.warnings.some((w) => /Thin liquidity/.test(w)), 'thin liquidity included');
}

section('a stablecoin does not get its OTHER problems swallowed');
{
  const t = await find(PYUSD);
  eq('it is still issuer-controlled', t.safety.tier, 'issuer');
  eq('but thin liquidity survives', t.safety.warnings.length, 1);
  ok(/Thin liquidity/.test(t.safety.warnings[0]), 'and it is the liquidity one');
}

section('calling yourself USDC is not enough');
{
  const t = await find(FAKE);
  eq('an imposter is not given the issuer tier', t.safety.tier, 'caution');
  ok(t.safety.warnings.indexOf('The team can freeze your tokens') >= 0,
    'it keeps the freeze warning in full');
}

finish();
