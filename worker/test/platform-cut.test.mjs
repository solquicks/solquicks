// What we take from a creator's sale, and every reason we take nothing.
//
// Both functions are read out of the worker's own source, so the rule tested
// here is the rule that runs: a copy would drift the moment either changed.
import fs from 'node:fs';
import { siteRates } from '../src/checkout.js';
import { eq, ok, section, finish } from './harness.mjs';

const src = fs.readFileSync('src/index.js', 'utf8');
const fn = (name) => {
  const start = src.indexOf((name === 'platformCutFor' ? 'async function ' : 'function ') + name + '(');
  let i = src.indexOf('{', start), depth = 0, end = -1;
  for (let j = i; j < src.length; j++) {
    if (src[j] === '{') depth++;
    else if (src[j] === '}') { depth--; if (!depth) { end = j + 1; break; } }
  }
  return src.slice(start, end);
};
const PCT = siteRates({ plan: null, platform_pct: 1, swap_pct: 25 }).cut;
const made = new Function('isWallet', 'payeeFor', 'siteRatesFor',
  fn('platformCutUnits') + '\n' + fn('platformCutOn') + '\n' + fn('platformCutFor') +
  '\nreturn { platformCutUnits, platformCutOn, platformCutFor };'
)((w) => typeof w === 'string' && w.length > 30, async (env, slug) => env._payees[slug] || null,
  async (env) => ({ cut: env._cut === undefined ? PCT : env._cut }));
const { platformCutUnits, platformCutOn, platformCutFor } = made;

const USDC = (n) => Math.round(n * 1e6);
const OURS = 'uPMPPQ3tEXWbAVaESSbERMHG9Yb2VvAq3XU6R5J8LUc';
const THEIRS = 'Cr8torWa11etAddressThatIsLongEnoughToPass11';

section('the rate');
eq('one per cent, and nobody has changed it', PCT, 1);
eq('$200 → $2.00', platformCutUnits(USDC(200), PCT), USDC(2));
eq('$9.99 → 9.99 cents', platformCutUnits(USDC(9.99), PCT), 99900);

section('rounding falls to the creator, never to us');
// Our side floors. A cut that rounded up would take a hundredth of a cent
// more than a creator agreed to on every order that does not divide evenly.
eq('99 micro-USDC is not enough to take anything', platformCutUnits(99, PCT), 0);
eq('100 micro-USDC is exactly one', platformCutUnits(100, PCT), 1);
eq('199 micro-USDC is still one', platformCutUnits(199, PCT), 1);
eq('nothing is taken from nothing', platformCutUnits(0, PCT), 0);
eq('nor from a negative', platformCutUnits(-500, PCT), 0);

let adds = true, favours = true;
for (let total = 1; total <= 20000; total += 7) {
  const ours = platformCutUnits(total, PCT);
  if (ours + (total - ours) !== total) adds = false;
  if (ours * 100 > total) favours = false;
}
ok('the two parts always add back to the total', adds);
ok('our side is never more than one per cent', favours);

section('half, for a site on Scout');
eq('$200 → $100', platformCutUnits(USDC(200), 50), USDC(100));
eq('an odd total still rounds to the creator', platformCutUnits(3, 50), 1);

section('which storefronts it is switched on for');
// It ships OFF. Merging the split would otherwise start charging every
// creator at once, before a split payment has been proved on a real phone.
ok('unset means nobody', !platformCutOn({}, 'creator.com'));
ok('empty means nobody', !platformCutOn({ PLATFORM_CUT_SITES: '' }, 'creator.com'));
ok('blank means nobody', !platformCutOn({ PLATFORM_CUT_SITES: '   ' }, 'creator.com'));
ok('a named site is on', platformCutOn({ PLATFORM_CUT_SITES: 'creator.com' }, 'creator.com'));
ok('and only that one', !platformCutOn({ PLATFORM_CUT_SITES: 'creator.com' }, 'other.com'));
ok('a list, with spaces', platformCutOn({ PLATFORM_CUT_SITES: 'a, creator.com ,b' }, 'creator.com'));
ok('one not on the list', !platformCutOn({ PLATFORM_CUT_SITES: 'a,b' }, 'creator.com'));
ok('"all" is everyone', platformCutOn({ PLATFORM_CUT_SITES: 'all' }, 'anything'));
// 'all' is the only word that means everyone: a slug called "all" would be a
// site, and nothing else is read as a wildcard.
ok('no other wildcard works', !platformCutOn({ PLATFORM_CUT_SITES: '*' }, 'creator.com'));

section('when there is no split at all');
const env = { TREASURY_WALLET: OURS, PLATFORM_CUT_SITES: 'all', _payees: { 'creator.com': THEIRS } };
const cut = await platformCutFor(env, 'creator.com', USDC(200));
eq('a creator sale: our amount', cut && cut.units, USDC(2));
eq('a creator sale: our wallet', cut && cut.to, OURS);

eq('our own site pays us already',
  await platformCutFor(env, null, USDC(200)), null);
eq('a site with no payee is never checked against our wallet',
  await platformCutFor(env, 'nopayee.com', USDC(200)), null);
eq('a site paid at our own wallet would receive both halves',
  await platformCutFor({ TREASURY_WALLET: OURS, _payees: { 'x.com': OURS } }, 'x.com', USDC(200)), null);
eq('we are the one buying',
  await platformCutFor(env, 'creator.com', USDC(200), OURS), null);
eq('a total too small to take a hundredth of a cent from',
  await platformCutFor(env, 'creator.com', 99), null);
eq('no treasury configured',
  await platformCutFor({ TREASURY_WALLET: '', _payees: {} }, 'creator.com', USDC(200)), null);
eq('a treasury that is not a wallet',
  await platformCutFor({ TREASURY_WALLET: 'nope', _payees: { 'creator.com': THEIRS } }, 'creator.com', USDC(200)), null);
eq('another buyer is still split',
  (await platformCutFor(env, 'creator.com', USDC(200), THEIRS)).units, USDC(2));

eq('a site on another rate is quoted that rate',
  (await platformCutFor({ ...env, _cut: 50 }, 'creator.com', USDC(200))).units, USDC(100));
eq('and says which', (await platformCutFor({ ...env, _cut: 50 }, 'creator.com', USDC(200))).pct, 50);
eq('a rate we cannot vouch for takes nothing',
  await platformCutFor({ ...env, _cut: null }, 'creator.com', USDC(200)), null);

finish();
