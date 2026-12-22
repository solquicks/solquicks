// src/lib/mint.ts encodes the Candy Guard mint by hand rather than shipping
// Metaplex's SDK. The fixture is what that SDK produces for the same inputs
// (collectible/make-fixture.mjs), so any drift in accounts, order, flags or
// data shows up here instead of on someone's 0.1 SOL.
//
// Needs the root `npm ci`. Run: node test/mint-ix.test.mjs

import fs from 'node:fs';
import { registerHooks } from 'node:module';

// The app's files import each other without an extension, as Next.js allows.
registerHooks({
  resolve(specifier, context, next) {
    try { return next(specifier, context); } catch (e) {
      if (!specifier.startsWith('.')) throw e;
      return next(specifier + '.ts', context);
    }
  },
});

const fixture = JSON.parse(fs.readFileSync(new URL('./browser/mint-ix.fixture.json', import.meta.url), 'utf8'));
const { collectibleMintIx } = await import('../src/lib/mint.ts');
const ix = await collectibleMintIx(fixture.input);

let failed = 0;
const same = (name, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : `\n  got  ${JSON.stringify(got)}\n  want ${JSON.stringify(want)}`));
  if (!ok) failed++;
};
same('the same program', ix.programId.toBase58(), fixture.programId);
same('the same instruction data', Buffer.from(ix.data).toString('hex'), fixture.data);
same('the same number of accounts', ix.keys.length, fixture.keys.length);
same('the same accounts, in the same order, with the same flags',
  ix.keys.map((k) => ({ pubkey: k.pubkey.toBase58(), isSigner: k.isSigner, isWritable: k.isWritable })),
  fixture.keys.map((k) => ({ pubkey: k.pubkey, isSigner: k.isSigner, isWritable: k.isWritable })));
process.exit(failed ? 1 : 0);
