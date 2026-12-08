// The browser tests stand in a fake Privy SDK, so they pass even when the real
// vendor/privy.js lacks a function the site calls. That hid a missing
// getEntropyDetailsFromUser, which broke email and phone sign-in on the live
// site. This loads the real bundle and checks every SDK.x the pages use.

import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('..', import.meta.url);
// Static files live in public/ on the Next.js branch; the old index.html and
// js/ stay at the root. Look in both places.
const read = (p) => {
  try { return readFileSync(new URL(p, root), 'utf8'); }
  catch (e) { return readFileSync(new URL('public/' + p, root), 'utf8'); }
};

// The bundle expects browser-ish globals (TextEncoder, crypto, window); Node's
// own global object has enough of them. It defines `var PrivySDK`.
globalThis.window = globalThis;
globalThis.self = globalThis;
vm.runInThisContext(read('vendor/privy.js'), { filename: 'public/vendor/privy.js' });
const sdk = globalThis.PrivySDK;

let fail = 0;
if (!sdk) {
  console.error('vendor/privy.js did not define PrivySDK');
  process.exit(1);
}

for (const page of ['js/app.js', 'launch.html']) {
  const used = new Set([...read(page).matchAll(/\bSDK\.([A-Za-z_$][\w$]*)/g)].map((m) => m[1]));
  if (!used.size) {
    console.error(page + ': found no SDK.x calls; has the loader been renamed?');
    fail = 1;
  }
  for (const name of [...used].sort()) {
    const ok = sdk[name] !== undefined;
    console.log((ok ? 'ok   ' : 'FAIL ') + page + ' uses SDK.' + name);
    if (!ok) fail = 1;
  }
}

if (fail) console.error('Add the missing names to the export line in tools/build-privy.sh and rebuild.');
process.exit(fail);
