// What the page promises must match what the Worker pays.
//
// The rate went from 100 to 1,000 and six pieces of copy still said 100,
// live, for half an hour. Every suite passed: next-feature8 compares the new
// page against the old one, and both said 100, so they agreed with each other
// and were wrong together. An agreement test cannot catch a value that is
// wrong on both sides — only a check against the source of truth can, and the
// source of truth is the Worker, because it is what actually pays.
//
// Copy that can read the constant does, so it cannot drift. This guards what
// is left: the legacy page is static HTML with the figure written out, and a
// number written out by hand is exactly what goes stale.

import { readFileSync } from 'node:fs';

const here = new URL('../../', import.meta.url);
const read = (f) => readFileSync(new URL(f, here), 'utf8');

let failed = 0;
const eq = (what, got, want) => {
  const ok = got === want;
  console.log((ok ? 'PASS ' : 'FAIL ') + what + (ok ? '' : ` — got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`));
  if (!ok) failed++;
};

const worker = read('worker/src/index.js');
const m = worker.match(/^const STAKE_RATE_PER_DAY = (\d+);/m);
if (!m) {
  console.log('FAIL could not read STAKE_RATE_PER_DAY from worker/src/index.js');
  process.exit(1);
}
const rate = Number(m[1]);
const pretty = rate.toLocaleString('en-US');
console.log(`the Worker pays ${pretty} a day, per Ranger\n`);

const page = read('src/components/Moon.tsx');
const shown = page.match(/^const STAKE_RATE_PER_DAY = (\d+);/m);
eq('the page uses the same rate', shown ? shown[1] : 'not found', String(rate));

// Every figure on the page reads that constant. If someone writes a number back
// in, say so here rather than letting it rot until a member notices.
const hard = [...page.matchAll(/([\d,]+) Fox Points (?:a day|every day)/g)].map((x) => x[1]);
eq('no rate written out by hand', hard.length ? hard.join(', ') : 'none', 'none');
const sums = [...page.matchAll(/\b(?:size|length|count) \* \d+\b[^\n]*(?:pts|\/ day)/g)].map((x) => x[0]);
eq('nor worked out from one', sums.length ? sums.join(' ; ') : 'none', 'none');

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
