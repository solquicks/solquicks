// The member's own page, reached from the wallet chip. Signing in with Google
// gives you a Privy wallet, so the chip reads as connected - and before this
// the only thing behind it was "Disconnect?". Now it offers Profile and Log
// out, and Profile opens a page of your own.
//
// New build only: the old page has no member profile.
//
//   npm run build:static && node test/browser/next-profile.test.mjs

import { start, open, connect, ok, eq, done } from './next-harness.mjs';

const env = await start();

const ME = {
  profile: {
    id: 'p_1', handle: 'foxfan', display: 'Fox Fan', bio: 'Here for the rangers.',
    wallet: null, email: 'fan@example.com', emailOk: true, ranger: true,
  },
  wishlist: { used: 1, allowed: 3 },
};

try {
  const b = await open(env, env.NEW, '/', {
    wallet: true, signedIn: true,
    worker: (p) => (p === '/api/profile' ? ME : p === '/api/logout' ? { ok: true } : undefined),
  });
  await connect(b.page);

  // The chip no longer signs you out on the spot.
  const before = await b.page.isVisible('#wallet-menu');
  ok('the menu starts closed', before === false, String(before));

  await b.page.click('#wallet-chip');
  await b.page.waitForSelector('#wallet-menu', { state: 'visible' });
  eq('the chip offers Profile', (await b.page.textContent('#wallet-profile')).trim(), 'Profile');
  eq('and Log out', (await b.page.textContent('#wallet-logout')).trim(), 'Log out');

  // Opening the menu must not have signed anybody out.
  eq('opening it logs nobody out', b.calls.filter((c) => c.path === '/api/logout').length, 0);
  ok('and the session is still here', !!(await b.page.evaluate(() => localStorage.getItem('fox_session'))), 'gone');

  await b.page.click('#wallet-profile');
  await b.page.waitForSelector('#acct-name', { state: 'visible' });
  eq('Profile opens the member page', (await b.page.textContent('#acct-name')).trim(), 'Fox Fan');
  eq('a holder is marked as one', (await b.page.textContent('#acct-ranger')).trim(), 'Moon Ranger');
  ok('a confirmed email is shown as confirmed',
    (await b.page.textContent('#acct-email')).includes('confirmed'),
    await b.page.textContent('#acct-email'));
  ok('and it says what is left of the wishlist allowance',
    (await b.page.textContent('#acct-allowance')).replace(/\s+/g, ' ').includes('1 of 3'),
    await b.page.textContent('#acct-allowance'));

  // A confirmed email is not asked for again.
  eq('no second ask for an email already confirmed', await b.page.isVisible('#acct-email-in'), false);

  // The address bar carries it, so the page can be returned to.
  ok('the page has a link of its own', (b.page.url() || '').includes('account'), b.page.url());

  // Nothing is saved until something is typed.
  eq('Save is off until something changes', await b.page.isDisabled('#acct-save'), true);
  await b.page.fill('#acct-bio', 'Here for the rangers and the kettle.');
  eq('and on once it has', await b.page.isDisabled('#acct-save'), false);

  await b.close();
} finally {
  await env.stop();
}
done();
