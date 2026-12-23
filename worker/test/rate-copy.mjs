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

// The legacy page writes the figure out, so each spot is checked by name.
const html = read('index.html');
for (const [what, re] of [
  ['the Rangers intro', /earn <strong>([\d,]+) Fox Points every day<\/strong>/],
  ['the perks list', /<b>([\d,]+) Fox Points a day<\/b>/],
  ['the rate badge', /id="moon-stake-rate">([\d,]+) \/ day, per Ranger</],
]) {
  const found = html.match(re);
  if (!found) { console.log('FAIL ' + what + ' — not found in index.html; did the markup change?'); failed++; continue; }
  eq(what + ' (index.html)', found[1], pretty);
}

// These two read the constant. If someone writes a number back in, say so
// here rather than letting it rot until a member notices.
for (const f of ['src/components/Moon.tsx', 'js/app.js']) {
  const src = read(f);
  const hard = [...src.matchAll(/([\d,]+) Fox Points (?:a day|every day)/g)].map((x) => x[1]);
  eq(`no rate written out by hand in ${f}`, hard.length ? hard.join(', ') : 'none', 'none');
}

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
