import fs from 'node:fs';
const src = fs.readFileSync('src/index.js', 'utf8');
const fn = (name) => {
  const start = src.indexOf('async function ' + name + '(');
  let i = src.indexOf('{', start), depth = 0, end = -1;
  for (let j = i; j < src.length; j++) {
    if (src[j] === '{') depth++;
    else if (src[j] === '}') { depth--; if (!depth) { end = j + 1; break; } }
  }
  return src.slice(start, end);
};
// Both, so the real insert runs rather than a stand-in: claiming the
// signature exactly once is the whole of the replay protection.
const fnSrc = fn('verifyInvoice') + '\n' + fn('recordPayment');

// Stubs: a D1 that remembers inserted signatures, and a controllable chain read.
function makeEnv(seen = []) {
  const used = new Set(seen);
  const inserts = [];
  return { inserts, env: {
    TREASURY_WALLET: 'TREASURY',
    DB: { prepare(sql) { return { bind(...a) { return {
      first: async () => (sql.startsWith('SELECT') && used.has(a[0])) ? { signature: a[0] } : null,
      run: async () => { inserts.push({ sql, a }); used.add(a[0]); return {}; }
    }; } }; } }
  }};
}
let chain = {};
const alerts = [];
const verifyInvoice = new Function('inspectPayment', 'alert', 'INVOICE_CLOCK_SKEW_MS',
  fnSrc + '\nreturn verifyInvoice;')(async () => chain, async (env, t) => { alerts.push(t); }, 5 * 60000);

const USDC = n => Math.round(n * 1e6);
// Every tx carries the invoice's reference key unless a case says otherwise,
// and lands after the invoice was written (T0).
const T0 = 1_800_000_000_000;
const tx = (o) => Object.assign({ found: true, keys: ['W', 'TREASURY', 'REF'], blockTime: T0 + 60000, sol: 0 }, o);
const cases = [
  ['USDC, exact amount',        tx({ payer:'W', usdc:USDC(200) }),                       'W', true],
  // exact, not at-least (security fix 2026-10-29): a payment for something
  // else that happens to be bigger can never be reused here
  ['USDC, overpaid',            tx({ payer:'W', usdc:USDC(250) }),                       'W', 'more than this order'],
  ['USDC, a cent short',        tx({ payer:'W', usdc:USDC(199.99) }),                    'W', 'too small'],
  ['SOL only, full value',      tx({ payer:'W', usdc:0, sol:2_010_000_000 }),            'W', 'USDC only'],
  ['nothing reached treasury',  tx({ payer:'W', usdc:0 }),                               'W', 'right wallet'],
  ['sent by a different wallet',tx({ payer:'X', usdc:USDC(200) }),                       'W', 'your wallet'],
  ['watch path (no wallet)',    tx({ payer:'X', usdc:USDC(200) }),                       null, true],
  ['not on chain yet',          { found:false },                                          'W', 'not found'],
  ['no reference in the tx',    tx({ payer:'W', usdc:USDC(200), keys:['W','TREASURY'] }), 'W', 'not for this order'],
  ['watch path, wrong reference', tx({ payer:'X', usdc:USDC(200), keys:['X','TREASURY','OTHER'] }), null, 'not for this order'],
  ['paid before the invoice',   tx({ payer:'W', usdc:USDC(200), blockTime: T0 - 3600000 }), 'W', 'before this order'],
  ['treasury paying itself',    tx({ payer:'TREASURY', usdc:USDC(200) }),                null, 'come from your wallet'],
];
let pass = 0;
for (const [name, p, wallet, expect] of cases) {
  chain = p;
  const { env, inserts } = makeEnv();
  const r = await verifyInvoice(env, wallet, 'SIG-' + name, USDC(200), 'booking:FOX-1', null, { reference: 'REF', createdAt: T0 });
  const ok = expect === true ? (r.ok && r.currency === 'usdc' && inserts.length === 1 && inserts[0].a[3] === 'booking:FOX-1:usdc')
                             : (!r.ok && r.error.includes(expect) && inserts.length === 0);
  pass += ok;
  console.log((ok ? 'PASS ' : 'FAIL ') + name.padEnd(28) + (r.ok ? 'accepted as ' + r.currency : 'refused: ' + r.error));
}
// replay protection
chain = tx({ payer:'W', usdc:USDC(200) });
const { env } = makeEnv(['SIG-REPLAY']);
const r = await verifyInvoice(env, 'W', 'SIG-REPLAY', USDC(200), 'booking:FOX-1', null, { reference: 'REF', createdAt: T0 });
const replayOk = !r.ok && r.error.includes('already used');
pass += replayOk;
console.log((replayOk ? 'PASS ' : 'FAIL ') + 'same signature twice'.padEnd(28) + 'refused: ' + r.error);
const alerted = alerts.some((t) => /Overpayment/.test(t));
pass += alerted;
console.log((alerted ? 'PASS ' : 'FAIL ') + 'an overpayment is flagged for a refund');

// ── The 1% split ───────────────────────────────────────────────────────────
// The creator is paid at CREATOR, we are paid at TREASURY, and both amounts
// come out of one transaction. The order's total is unchanged: $200 is
// 199.98 to them and 2.00 to us.
const CUT = { units: USDC(2), to: 'TREASURY' };
const split = (o) => Object.assign(
  { found: true, keys: ['W', 'CREATOR', 'TREASURY', 'REF'], blockTime: T0 + 60000, sol: 0, to: {} }, o);

const splitCases = [
  ['both sides exact',
    split({ payer:'W', usdc:USDC(198), to:{ TREASURY: USDC(2) } }), 'paid', USDC(2)],
  // What every page built before the split does, and what the plain QR can
  // only do. The buyer paid the full price and the creator holds all of it.
  ['creator paid in full, nothing to us',
    split({ payer:'W', usdc:USDC(200), to:{ TREASURY: 0 } }), 'paid', 0],
  // The one that must never settle: skipping our transfer would be a 1%
  // discount anybody could take.
  ['creator paid 99%, nothing to us',
    split({ payer:'W', usdc:USDC(198), to:{ TREASURY: 0 } }), 'too small', null],
  ['our share short',
    split({ payer:'W', usdc:USDC(198), to:{ TREASURY: USDC(1) } }), 'too small', null],
  ['creator short, ours exact',
    split({ payer:'W', usdc:USDC(190), to:{ TREASURY: USDC(2) } }), 'too small', null],
  ['the two amounts swapped',
    split({ payer:'W', usdc:USDC(2), to:{ TREASURY: USDC(198) } }), 'more than this order', null],
  ['our share overpaid',
    split({ payer:'W', usdc:USDC(198), to:{ TREASURY: USDC(5) } }), 'more than this order', null],
  ['nothing reached either',
    split({ payer:'W', usdc:0, to:{ TREASURY: 0 } }), 'right wallet', null],
  ['paid in SOL',
    split({ payer:'W', usdc:0, sol:2_010_000_000, to:{ TREASURY: 0 } }), 'USDC only', null],
  // Our own wallet buying from a creator: our balance falls by the price and
  // rises by our cut, so the split cannot be read. Full total to the creator.
  // Our wallet paying out 200 shows as a FALL of 200, not as zero. Written
  // the weak way, this case passed whether or not the buyer was checked for.
  ['our wallet is the buyer',
    split({ payer:'TREASURY', usdc:USDC(200), to:{ TREASURY: -USDC(200) } }), 'paid', 0],
];
for (const [name, p, expect, taken] of splitCases) {
  chain = p;
  const { env, inserts } = makeEnv();
  const r = await verifyInvoice(env, null, 'SPLIT-' + name, USDC(200), 'booking:FOX-9', 'CREATOR',
    { reference: 'REF', createdAt: T0 }, CUT);
  const ok = expect === 'paid'
    ? (r.ok && r.cutTaken === taken && inserts.length === 1)
    : (!r.ok && r.error.includes(expect) && inserts.length === 0);
  pass += ok;
  console.log((ok ? 'PASS ' : 'FAIL ') + name.padEnd(34) +
    (r.ok ? 'settled, we took ' + r.cutTaken : 'refused: ' + r.error));
}

// A signature pays one order, split or not.
chain = split({ payer:'W', usdc:USDC(198), to:{ TREASURY: USDC(2) } });
const { env: e2 } = makeEnv(['SPLIT-REPLAY']);
const r2 = await verifyInvoice(e2, null, 'SPLIT-REPLAY', USDC(200), 'booking:FOX-9', 'CREATOR',
  { reference: 'REF', createdAt: T0 }, CUT);
const replay2 = !r2.ok && r2.error.includes('already used');
pass += replay2;
console.log((replay2 ? 'PASS ' : 'FAIL ') + 'one signature, one order'.padEnd(34) + 'refused: ' + r2.error);

// Being paid in full is not silent: it is money we were owed and did not get.
const flagged = alerts.some((t) => /Our share not taken/.test(t));
pass += flagged;
console.log((flagged ? 'PASS ' : 'FAIL ') + 'a share we did not take is flagged');

// A cut of zero, or one pointing at the creator's own wallet, is no split at
// all: the order must behave exactly as it did before any of this existed.
chain = tx({ payer:'W', usdc:USDC(200) });
const { env: e3 } = makeEnv();
const r3 = await verifyInvoice(e3, 'W', 'SIG-NOCUT', USDC(200), 'booking:FOX-1', null,
  { reference: 'REF', createdAt: T0 }, { units: 0, to: 'TREASURY' });
const noCut = r3.ok && r3.cutTaken === 0;
pass += noCut;
console.log((noCut ? 'PASS ' : 'FAIL ') + 'a zero cut is no split'.padEnd(34) +
  (r3.ok ? 'settled whole' : 'refused: ' + r3.error));

// One owner on both sides sees the whole total twice, once as the payee and
// once as us. Read as a split, a correct payment would be refused.
chain = tx({ payer:'W', usdc:USDC(200), to:{ TREASURY: USDC(200) } });
const { env: e4 } = makeEnv();
const r4 = await verifyInvoice(e4, 'W', 'SIG-SAME', USDC(200), 'booking:FOX-1', 'TREASURY',
  { reference: 'REF', createdAt: T0 }, { units: USDC(2), to: 'TREASURY' });
const same = r4.ok && r4.cutTaken === 0;
pass += same;
console.log((same ? 'PASS ' : 'FAIL ') + 'our wallet as the payee is no split'.padEnd(34) +
  (r4.ok ? 'settled whole' : 'refused: ' + r4.error));

const total = cases.length + 2 + splitCases.length + 4;
console.log(`\n${pass}/${total} passed`);
process.exit(pass === total ? 0 : 1);
