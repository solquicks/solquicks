// The member's own page, reached from the wallet chip. Signing in with Google
// gives you a Privy wallet, so the chip reads as connected - and before this
// the only thing behind it was "Disconnect?". Now it offers Profile and Log
// out, and Profile opens a page of your own.
//
// New build only: the old page has no member profile.
//
//   npm run build:static && node test/browser/next-profile.test.mjs

import { start, open, connect, ok, eq, done } from './next-harness.mjs';

// Two from the owner, one of them unread.
const NOTES = {
  announcements: [
    { id: 'a2', kind: 'deal', title: 'Half price today', body: 'On everything.',
      at: Date.now() - 3600000, unread: true },
    { id: 'a1', kind: 'news', title: 'The wishlist is open', body: 'Post something you would like.',
      at: Date.now() - 5 * 86400000, unread: false },
  ],
  unread: 1,
  signedIn: true,
  // An ordinary member: no compose box.
  owner: false,
};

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
    worker: (p) => (p === '/api/profile' ? ME
      : p === '/api/announcements' ? NOTES
      : p === '/api/announcements/seen' ? { ok: true, unread: 0 }
      : p === '/api/logout' ? { ok: true } : undefined),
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

  // ── the tabs, and the owner's inbox ──
  eq('the moved tabs are here', await b.page.isVisible('#acct-tab-points'), true);
  // Wallet Manager went back to the menu: it earns a share of the rent it
  // reclaims, and a profile tab is no place to sell something from. The
  // profile points at where it went instead of pretending it never moved.
  eq('the wallet manager is no longer a tab here', await b.page.isVisible('#acct-tab-wallet'), false);
  eq('but the profile says where it went', await b.page.isVisible('#acct-to-portfolio'), true);
  // The Wishlist stays here as well as in the menu: a member edits their own
  // listings from the Profile, while the menu row is for someone browsing.
  eq('the wishlist is still a tab here', await b.page.isVisible('#acct-tab-wishlist'), true);

  // The badge is right before the tab has ever been opened, because the list
  // is fetched with the profile rather than when the tab is clicked.
  eq('unread is shown on the tab', (await b.page.textContent('#acct-unread')).trim(), '1');

  await b.page.click('#acct-tab-inbox');
  await b.page.waitForSelector('#acct-pane-inbox');
  const inbox = await b.page.innerText('#acct-pane-inbox');
  ok('the newest announcement is there', inbox.includes('Half price today'), inbox);
  ok('and the older one too', inbox.includes('The wishlist is open'), inbox);
  // The label is upper-cased by the stylesheet, so innerText reads DEAL.
  ok('labelled by what it is', /\bdeal\b/i.test(inbox), inbox);
  ok('and dated in words', /today|hours? ago|days ago/i.test(inbox), inbox);

  eq('only the unread one is tinted',
    await b.page.locator('.acct-note.unread').count(), 1);
  // A member is not the owner, so nothing to post with.
  eq('an ordinary member gets no compose box', await b.page.isVisible('#acct-compose'), false);

  // Opening the tab clears the badge.
  await b.page.waitForFunction(() => !document.querySelector('#acct-unread'));
  eq('opening it clears the count', await b.page.isVisible('#acct-unread'), false);

  await b.close();
} finally {
  await env.stop();
}
done();
