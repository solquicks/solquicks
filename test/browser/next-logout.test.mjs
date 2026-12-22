// Logging out ends the Fox Points session on the server too (security fix
// 2026-10-29, L6), not only in this browser.
//
// The two pages ask differently and that is deliberate: the old page confirms
// in a dialog, the new one offers Profile / Log out from the chip, so a stray
// click on the thing that shows your address no longer signs you out. What
// must not differ is the outcome - /api/logout POSTed with the session token,
// nothing left behind, chip back to Connect.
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
    // The new page opens a menu; the old one has already asked and gone.
    if (who === 'new') {
      await b.page.waitForSelector('#wallet-logout', { state: 'visible' });
      await b.page.click('#wallet-logout');
    }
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
  eq('new page: Log out POSTs /api/logout with the session token', seen.new.logout, seen.old.logout);
  eq('new page: no session left in this browser', seen.new.tokenLeft, seen.old.tokenLeft);
  // Not compared against the old page any more: that one still says Connect,
  // because it has no member profile and no way to join with an email.
  ok('old page: chip reads Connect again (the reference)', /Connect/.test(seen.old.chip), seen.old.chip);
  eq('new page: chip is back to its signed-out label', seen.new.chip, 'Log in');
} finally {
  await env.stop();
}
done();
