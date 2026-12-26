// The ways in that cannot work on a creator's own domain are not offered there.
//
// Email and the social sign-ins run through Privy, whose cookies are per
// parent domain and whose allowed origins are a list somebody keeps by hand.
// On solquicks.com they work; on a creator's own domain they cannot, so
// showing them there is an offer we cannot keep -- somebody types their
// address, waits for a code, and nothing arrives.
//
// This is presentation, not the lock. What a session from such a domain may
// do is decided in the Worker and tested in worker/test/session-scope. A
// control hidden here with its route still open would not be fixed. The
// reason to test it anyway is that a control I have never seen hidden is a
// claim rather than a fact -- and the only way to see it is to serve the
// page from a hostname that is not ours, which is what the route below does.
//
//   node test/browser/next-owndomain.test.mjs

import { start, open, ok, eq, done } from './next-harness.mjs';

const env = await start();
const OWN = 'http://shop.example';

/** Serve the built site at a hostname that is not ours and not localhost. */
function fromOwnDomain(base) {
  return async (page) => {
    // Registered after the harness's catch-all, so it wins for this host.
    await page.route((u) => u.href.startsWith(OWN), async (route) => {
      const url = new URL(route.request().url());
      const res = await fetch(base + url.pathname + url.search);
      const body = Buffer.from(await res.arrayBuffer());
      await route.fulfill({
        status: res.status,
        headers: { 'content-type': res.headers.get('content-type') || 'text/html' },
        body,
      });
    });
  };
}

const site = {
  slug: 'ripple', name: 'Ripple', handle: 'ripple', tagline: 'things',
  avatar: null, topTabs: ['home', 'wishlist'], moreTabs: [], socials: [], brand: null,
};
// Signed out on purpose: the join block is what somebody with no way in sees,
// and that is the whole point of the test.
const worker = (path, _u, _b, method) => {
  if (path === '/api/site') return { site };
  if (path === '/api/profile') return {};
  if (path === '/api/wishlist' && method === 'GET') return { community: [], owner: [], buying: true };
  return undefined;
};

// The wallet modal's email and social sign-ins are NOT tested here, and the
// reason is worth stating rather than leaving as a silent gap: Privy never
// initialises in the test build -- its script is not reachable, so
// Privy.methods() never settles and that whole section of the modal renders
// on no host at all. A test comparing the two hosts would have compared
// nothing and passed. I know because my first version did, and only a guard
// assertion asking "was it ever there on our side?" showed it up. That
// control is gated by the same `ownDomain` flag as the two below and is
// covered by reading the code, not by this suite.

/** The sign-up copy the Wishlist offers somebody who is not signed in. */
async function joinCopy(page) {
  await page.waitForSelector('#wl-join', { timeout: 15000 });
  return page.$eval('#wl-join', (el) => el.innerText.replace(/\s+/g, ' ').trim());
}

// --- on solquicks.com, the email way is offered ---
let ours;
{
  const a = await open(env, env.NEW, '/#wishlist', { worker });
  ours = await joinCopy(a.page);
  ok('our own site offers joining by email', /email/i.test(ours), ours.slice(0, 140));
  await a.close();
}

// --- on a creator's own domain, it is not ---
{
  const b = await open(env, OWN, '/#wishlist', { worker, before: fromOwnDomain(env.NEW) });
  const host = await b.page.evaluate(() => window.location.hostname);
  eq('the page really is served from a domain that is not ours', host, 'shop.example');

  const theirs = await joinCopy(b.page);
  ok('a wallet is still offered there', /Connect a wallet/.test(theirs), theirs.slice(0, 140));
  ok('but joining by email is not offered', !/email/i.test(theirs), theirs.slice(0, 140));

  // Without this the pair above would pass on a page where the email way was
  // never shown anywhere, which is how the first draft of this suite fooled
  // itself. If our own side stops offering it, this fails and says so.
  ok('and the comparison is a real one', /email/i.test(ours),
    'the email way was absent on solquicks.com too, so nothing was compared');
  await b.close();
}

await env.stop();
done();
