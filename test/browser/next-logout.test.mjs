// Disconnect ends the Fox Points session on the server too (security fix
// 2026-10-29, L6), not only in this browser. Old page vs new build: pressing
// the wallet chip and confirming must POST /api/logout with the session token,
// and leave the site signed out.
//
//   npm run build:static && node test/browser/next-logout.test.mjs

import { start, open, connect, ok, eq, done } from './next-harness.mjs';

const env = await start();
const seen = {};
try {
  for (const [who, base] of [['old', env.OLD], ['new', env.NEW]]) {
    const b = await open(env, base, '/', { wallet: true, signedIn: true, worker: (p) => (p === '/api/logout' ? { ok: true } : undefined) });
    await connect(b.page);
    b.page.on('dialog', (d) => d.accept());
    await b.page.click('#wallet-chip');
    await b.page.waitForTimeout(800);
    const logout = b.calls.filter((c) => c.path === '/api/logout');
    seen[who] = {
      logout: logout.map((c) => c.method + ' ' + (c.auth ? 'Bearer …' : 'no token')).join(','),
      tokenLeft: await b.page.evaluate(() => localStorage.getItem('fox_session')),
      chip: (await b.page.textContent('#wallet-chip-label')).trim(),
    };
    await b.close();
  }
  ok('old page logs out on the server (the reference)', seen.old.logout === 'POST Bearer …', seen.old.logout);
  eq('new page: Disconnect POSTs /api/logout with the session token', seen.new.logout, seen.old.logout);
  eq('new page: no session left in this browser', seen.new.tokenLeft, seen.old.tokenLeft);
  eq('new page: chip reads Connect again', seen.new.chip, seen.old.chip);
} finally {
  await env.stop();
}
done();
