// Every suite in worker/test has to be named in the CI workflow.
//
// The workflow lists its suites by hand, which means adding a test file does
// NOT add it to CI. Three suites covering money-moving code sat unrun that
// way until a review caught it. This fails the build instead.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Anchored to this file, not to the working directory: run from worker/ it
// used to throw ENOENT and read as a failing guard rather than a misplaced one.
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');

const ci = fs.readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8');
const suites = fs.readdirSync(path.join(root, 'worker/test'))
  .filter((f) => f.endsWith('.test.mjs'))
  .map((f) => f.replace(/\.test\.mjs$/, ''));

// Either as a path or as a bare name inside one of the `for suite in …` loops.
// Bounded by anything that is not part of a suite name, so `wishlist;` at the
// end of a shell list counts and `wishlist-extra` would not be mistaken for it.
const edge = '[^A-Za-z0-9_-]';
const missing = suites.filter(function (name) {
  return !(new RegExp('(^|' + edge + ')' + name + '(' + edge + '|$)').test(ci));
});

if (missing.length) {
  console.error('::error::These suites are not run by CI: ' + missing.join(', ') +
    '. Add each to .github/workflows/ci.yml — a test nobody runs is not a test.');
  process.exit(1);
}
console.log(suites.length + ' suites, all run by CI.');
