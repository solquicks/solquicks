// What the original page (index.html, removed December 2026) showed and sent
// in each of these tests, saved in reference/*.json. The tests that once ran
// both pages side by side now hold the site to this, so moving off the old
// page lost no check.
//
// Changed something on purpose? Look at what differs (SHOW=1), then
//   UPDATE_REFERENCE=1 node next-featureN.test.mjs
// saves what the site does now as the new reference. Read that diff in review:
// it is the change visitors will see.
//
// The saved answers hold dates ("Thu 24 Dec"), so importing this file sets the
// test's clock to the moment they were recorded; pages get the same clock from
// clockShim. Time still runs, only from there.

import fs from 'node:fs';
import path from 'node:path';

const START = Date.UTC(2026, 11, 22, 17, 0, 0);
export const ZONE = 'America/New_York';
process.env.TZ = ZONE;

/** Moves Date by `shift` ms. Runs here and, as an init script, in each page. */
export function clockShim(shift) {
  const Real = Date;
  const now = () => Real.now() + shift;
  function Shifted(...a) {
    if (!new.target) return new Real(now()).toString();
    return a.length ? new Real(...a) : new Real(now());
  }
  Shifted.prototype = Real.prototype;
  Object.assign(Shifted, { now, parse: Real.parse, UTC: Real.UTC });
  Real.prototype.constructor = Shifted;
  globalThis.Date = Shifted;
}
export const SHIFT = START - Date.now();
clockShim(SHIFT);

const suite = path.basename(process.argv[1], '.test.mjs');
const file = new URL('./reference/' + suite + '.json', import.meta.url);
const saved = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
const UPDATE = process.env.UPDATE_REFERENCE === '1';
const now = {};
const plain = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

/** The saved answer called `key`; `current` is what the site did just now. */
export function reference(key, current) {
  if (key in now) throw new Error('two references are called "' + key + '"');
  now[key] = plain(current);
  if (UPDATE) return plain(current);
  if (!(key in saved)) throw new Error('no reference called "' + key + '" in ' + suite + '.json; see reference.mjs');
  return plain(saved[key]);
}

process.on('exit', (code) => {
  if (!UPDATE) return;
  fs.mkdirSync(new URL('./reference/', import.meta.url), { recursive: true });
  fs.writeFileSync(file, '{\n' + Object.keys(now).map((k) => JSON.stringify(k) + ': ' + JSON.stringify(now[k])).join(',\n') + '\n}\n');
  console.log('saved ' + Object.keys(now).length + ' references to reference/' + suite + '.json' + (code ? ' (the run failed: check it)' : ''));
});
