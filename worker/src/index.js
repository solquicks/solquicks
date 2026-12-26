// solquicks Fox Points API
// Points live here, not in the visitor's browser. Every award is decided
// server-side; the client can only ask, never assert a balance.

import { handleGameRequest, adminListPending, adminDecidePending } from './game/routes.js';
import { handleFinanceRequest, recordStockGaps, isXStock } from './finance.js';
import { handleCheckoutRequest, siteRates, sweepPlanOrders, isAdmin as checkoutAdmin } from './checkout.js';
import { handleDomainRequest, sweepDomains } from './domains.js';
import { addressIsHeld, handleTakeoverRequest, sweepTakeovers, takeoverLive } from './takeover.js';

const DAY_MS = 86400000;
const STAKE_RATE_PER_DAY = 1000;
// What a Ranger earned before the rate went up, and the moment it changed.
//
// Accrual is worked out from `since` every time it is read, so simply
// changing the number above would have paid every existing staker ten times
// over for days they had already earned at 100. Splitting the clock at a
// fixed instant keeps the past worth what it was worth, and needs no write
// to the stakes table — nothing is banked, migrated or backed up, so there
// is no window in which a deploy and a database step disagree.
const STAKE_OLD_RATE_PER_DAY = 100;
const STAKE_RATE_CHANGED_AT = Date.UTC(2026, 11, 23, 0, 0, 0);   // 2026-12-23T00:00:00Z

/// Points one Ranger earns between two instants, at whichever rate applied.
/// Not rounded: callers multiply by the number of Rangers and floor once, so
/// the result matches what a single floor at the end always gave.
function stakePointsPerRanger(since, now) {
  if (!since || now <= since) return 0;
  const cut = STAKE_RATE_CHANGED_AT;
  const before = Math.max(0, Math.min(now, cut) - since);
  const after = Math.max(0, now - Math.max(since, cut));
  return (before / DAY_MS) * STAKE_OLD_RATE_PER_DAY + (after / DAY_MS) * STAKE_RATE_PER_DAY;
}
// Was 30 days with no way to end one early (L6). A week, and /api/logout now
// ends it on the server when someone disconnects.
const SESSION_TTL_MS = 7 * DAY_MS;
/**
 * A session made on a creator's own domain lasts two hours, not seven days.
 *
 * The design said the solquicks.com session was a day; it is a week, which
 * only makes the gap matter more. A shop visit does not need either. Whatever
 * a domain takeover inherits, it inherits for this long, so this is the one
 * number in the whole design that shortens the blast radius without asking
 * anybody to be careful.
 */
const CREATOR_SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const NONCE_TTL_MS = 5 * 60 * 1000;
const FLIP_MIN = 10;
const FLIP_MAX = 1000;   // caps how fast a balance can swing in one go

// Only what can really be earned. The mini-game and gacha are listed on the site
// as coming soon, and used to be claimable through a generic /api/award that
// checked nothing — 50 points a request, 30 a minute, for features that did not
// exist. Each gets its own verified route when it is actually built.
const AWARDS = { visit: 10, plushie: 500 };

const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
function b58decode(s) {
  let bytes = [0];
  for (const ch of s) {
    const v = B58.indexOf(ch);
    if (v < 0) throw new Error('bad base58');
    let carry = v;
    for (let i = 0; i < bytes.length; i++) {
      carry += bytes[i] * 58;
      bytes[i] = carry & 0xff;
      carry >>= 8;
    }
    while (carry) { bytes.push(carry & 0xff); carry >>= 8; }
  }
  for (const ch of s) { if (ch === '1') bytes.push(0); else break; }
  return new Uint8Array(bytes.reverse());
}

function b58encode(bytes) {
  let digits = [0];
  for (const b of bytes) {
    let carry = b;
    for (let i = 0; i < digits.length; i++) {
      carry += digits[i] << 8;
      digits[i] = carry % 58;
      carry = (carry / 58) | 0;
    }
    while (carry) { digits.push(carry % 58); carry = (carry / 58) | 0; }
  }
  let out = '';
  for (const b of bytes) { if (b === 0) out += '1'; else break; }
  for (let i = digits.length - 1; i >= 0; i--) out += B58[digits[i]];
  return out;
}

/// A Solana Pay reference: 32 random bytes used as a throwaway account key on
/// the transfer. It is never signed, so it does not need to be on the curve —
/// it exists purely so a payment can be found again later.
function newReference() {
  return b58encode(crypto.getRandomValues(new Uint8Array(32)));
}

function isWallet(w) {
  if (typeof w !== 'string' || w.length < 32 || w.length > 44) return false;
  try { return b58decode(w).length === 32; } catch (e) { return false; }
}

/// An exact allowlist, nothing else. Creator sites are served at /c/<slug> on
/// the main origin, so they need no entry of their own. Any https subdomain of
/// the launch root used to be allowed as well; that was dropped (security fix
/// 2026-10-29) so a subdomain handed to anyone else, or taken over, can never
/// read API answers with somebody's session. If wildcard creator subdomains
/// are ever switched on, add each one to ALLOWED_ORIGINS explicitly.
function originAllowed(origin, env) {
  if (!origin) return false;
  const exact = (env.ALLOWED_ORIGINS || '').split(',').map(function (s) { return s.trim(); })
    .filter(Boolean);
  return exact.indexOf(origin) >= 0;
}

/// A creator's own domain, resolved for THIS request and remembered here.
///
/// Keyed on the request object rather than passed down, because corsHeaders()
/// is called from roughly a hundred places and threading an extra argument
/// through all of them is a hundred chances to miss one -- and the one that
/// is missed is a creator's shop that silently will not load.
const CREATOR_ORIGIN = new WeakMap();

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin');
  const h = {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json',
    // The answer depends on who asked, so a cache must not hand one origin's
    // answer to another.
    'Vary': 'Origin'
  };
  // Our own hosts, or a creator's domain that this request already proved.
  // Never a lookup from in here: this is synchronous and must stay so.
  if (originAllowed(origin, env) || CREATOR_ORIGIN.get(request) === origin) {
    h['Access-Control-Allow-Origin'] = origin;
  }
  return h;
}

/// The only routes a creator's own domain may call.
///
/// A literal list, not a prefix. Most entries are public reads a shopfront
/// needs -- who the site is, what it sells, what it charges -- and the rest
/// are the sign-in and buying calls, which do carry a session and do move
/// money. The earlier wording said nothing here carried a session, and that
/// stopped being true the moment buying was added; it was flagged in review
/// rather than noticed here.
///
/// What this list settles is only whether the browser may make the call.
/// What the session may then do is CREATOR_SESSION_OK's question, and a
/// route needs to pass both to work from a creator's domain.
///
/// A prefix rule would have been shorter and wrong. `/api/site` is a public
/// read; `/api/site/edit` and `/api/site/payout` are not, and they live under
/// the same prefix. Spelling them out means a route added later is refused
/// until somebody deliberately adds it, which is the safe direction to fail.
const CREATOR_ORIGIN_ROUTES = new Set([
  '/api/site',
  '/api/launch/features',
  '/api/booking/types',
  '/api/booking/slots',
  '/api/bundle/types',
  '/api/store',
  '/api/swap/tokens',
  '/api/swap/prices',
  // Asked for tab by tab in review, rather than guessed from route names.
  // The page frame itself calls these two on every creator page, so without
  // them a shop that otherwise loads has a dead banner and reports nothing.
  '/api/banner/live',
  '/api/banner/event',
  // What the Book tab reads before anyone has committed to anything.
  '/api/booking/brief',
  '/api/banner/rates',
  // Signing in, and buying. Section 2a left these to the sign-in design on
  // purpose, because whether the browser may make the call and whether the
  // session may do anything are two separate decisions: this list settles
  // the first, CREATOR_SESSION_OK the second, and being in this one alone
  // grants nothing.
  '/api/nonce',
  '/api/session',
  '/api/logout',
  '/api/cart/checkout', '/api/cart/confirm',
  '/api/booking/hold', '/api/booking/confirm',
  '/api/bundle/hold', '/api/bundle/confirm',
  '/api/banner/hold', '/api/banner/creative', '/api/banner/confirm',
  // Finishing what those start. The tab-by-tab read caught this: checkout
  // and confirm without the routes that poll for the payment would have
  // taken an order and then hung, which is worse than not taking it. An
  // allowlist written from route names rather than from the flow is how
  // that happens.
  '/api/cart/watch', '/api/booking/watch', '/api/bundle/watch', '/api/banner/watch',
  '/api/bundle/redeem',
]);

/*
 * What is deliberately NOT here, from the same tab-by-tab read:
 *
 * - Fox Points, Moon Rangers, Games, Savings and the Wishlist. Each is a
 *   solquicks.com feature a creator may switch on, and each reads or moves
 *   something belonging to the person rather than to the shop -- points,
 *   staked Rangers, a delivery address. They stay on solquicks.com, which is
 *   the sign-in design's call, not a gap here.
 * - The swap beyond its two public price reads. Building a swap from a
 *   creator's page is the same risk as section 8's payment, and it deserves
 *   its own decision rather than arriving as a side effect of this list.
 * - Everything a purchase needs after checkout: the watch routes and
 *   /api/pay/. Those come with the sign-in change, where the buying routes
 *   themselves are -- allowing half a checkout would take an order and then
 *   hang.
 *
 * None of these is refused by accident. A creator who turns one of those
 * tabs on today gets it on their .solquicks.com address, which still works.
 */

/**
 * `/api/pay/<ref>`, the one prefix, and why it is allowed to be one.
 *
 * The list above is literal because `/api/site` and `/api/site/edit` share a
 * prefix, so a prefix rule there would hand over the dangerous sibling along
 * with the harmless one. `/api/pay/` has no such sibling: every route under
 * it builds a payment transaction and nothing else, which the router already
 * depends on for its rate limit. The reference is part of the path, so there
 * is no fixed string to list.
 *
 * It gives away less than it looks. The Worker sets the amount, the payee
 * and the reference from the order, so what comes back is the payment for
 * that order whoever asks for it.
 */
/**
 * One payment reference, in the shape we actually mint, and nothing after it.
 *
 * A bare `/api/pay/` prefix would have carried along whatever is added under
 * it later, which is the thing a literal list exists to prevent. A reference
 * is base58 of 32 random bytes, so matching that shape means a route added
 * beneath this one stays refused until somebody decides otherwise.
 */
const PAY_REF_RE = /^\/api\/pay\/[1-9A-HJ-NP-Za-km-z]{32,44}$/;

function creatorRouteAllowed(path) {
  return CREATOR_ORIGIN_ROUTES.has(path) || PAY_REF_RE.test(path);
}

/**
 * Routes where a creator-domain request must name its own site, and routes
 * where it must name a row belonging to it.
 *
 * Found in review, and it was the serious one: a session signed in on
 * ripple.example could POST /api/banner/hold with site "other" and get a 200,
 * and leaving the site out entirely meant solquicks.com. The session was
 * scoped to an origin and to a set of routes, and then the handler took the
 * site from the body, so the scope decided WHICH CALLS were allowed and
 * nothing decided WHOSE SHOP they acted on. A stolen domain could have taken
 * orders against any other creator, or against us.
 *
 * Checked centrally rather than in each handler. There are forty-six callers
 * of siteOf() and four order tables, and a rule that has to be remembered in
 * every one of them is a rule that will be missed -- which is the same
 * reasoning as putting the session check inside getSession.
 */
const CREATOR_SITE_REQUIRED = new Set([
  '/api/banner/rates', '/api/banner/hold', '/api/banner/watch',
  '/api/booking/hold', '/api/bundle/hold',
]);

/** Tables a payment reference can belong to, each carrying its site. */
const REF_TABLES = ['bookings', 'cart_groups', 'banner_bookings', 'bundles'];

/**
 * An order reference, exactly as refCode mints one.
 *
 * The character class is strict and the length is not: refCode's alphabet has
 * no I, L, O, 0 or 1, and never lower case, but REF_LENGTH has changed over
 * time, so live rows carry both six and ten characters after the prefix. I
 * checked the real rows before settling this rather than guessing a length --
 * a matcher that refused a real customer's reference would be a worse bug
 * than the one it is here to fix.
 */
const ORDER_REF_RE = /^[A-Z]{2,6}-[A-HJ-NP-Z2-9]{4,24}$/;

/**
 * Hold a creator-domain request to its own shop.
 *
 * Returns a Response to refuse with, or null to carry on. Only ever called for
 * a request already established as coming from a creator's proved domain with
 * a session, so solquicks.com is untouched by it.
 *
 * The first version of this gate was bypassable, and the reason is worth
 * stating because it is a whole class and not four bugs: THE GATE AND THE
 * HANDLERS READ THE SAME FIELDS DIFFERENTLY. siteOf() takes body.site first
 * and the query second; my gate took the query first. So ?site=mine with a
 * body naming another shop satisfied the gate and the handler then acted on
 * the other one. The same split let a query reference pass the check while
 * the handler used the body's, and let " BK-X" through because the gate
 * looked up the raw string and the handler trimmed it.
 *
 * So this version does not re-read anything. On a POST the query may not
 * carry site or ref at all, which leaves exactly one place each value can
 * come from; the site then comes from siteOf() itself, the same call on the
 * same inputs the handler will make. A reference must match the exact minted
 * shape with no tidying, so there is nothing left for a handler's trim or
 * upper-case to change. A lookup that errors is a refusal, not a pass.
 */
async function creatorShopGate(request, env, path, slug) {
  const url = new URL(request.url);
  const post = request.method === 'POST';
  const no = () => json(request, env, { error: 'that is not this shop' }, 403);

  // A POST carries its arguments in the body. Anything in the query is either
  // a mistake or an attempt to have the two readers disagree, and the GETs
  // that legitimately use ?ref= and ?site= are unaffected.
  if (post && (url.searchParams.has('site') || url.searchParams.has('ref'))) return no();

  let body = null;
  if (post) {
    try { body = await request.clone().json(); } catch (e) { body = null; }
    if (body !== null && (typeof body !== 'object' || Array.isArray(body))) return no();
  }

  // siteOf itself, not a second reading of what it does.
  const named = siteOf(url, body);
  if (named && named !== slug) return no();
  // Missing is refused where the route acts on a shop: with no site the
  // handlers fall back to solquicks.com, so silence was a way of naming us.
  if (!named && CREATOR_SITE_REQUIRED.has(path)) return no();

  // One source for the reference too: the body on a POST, the query on a GET.
  const raw = post ? (body && body.ref) : url.searchParams.get('ref');
  if (raw !== undefined && raw !== null && raw !== '') {
    if (typeof raw !== 'string' || !ORDER_REF_RE.test(raw)) return no();
    for (const table of REF_TABLES) {
      let row;
      try {
        row = await env.DB.prepare(
          'SELECT site_slug FROM ' + table + ' WHERE ref = ?'
        ).bind(raw).first();
      } catch (e) {
        // A database error must not be a way through. The old version caught
        // this as null and carried on, which made an unreadable table into an
        // open door.
        return no();
      }
      // A row with no site is one of ours, which is not this shop either.
      if (row && (row.site_slug || null) !== slug) return no();
    }
  }
  return null;
}

/// A host that could plausibly be ours to look up. Checked before any read.
///
/// Anyone can put anything in an Origin header, and a database read per
/// made-up host is a way in: caching the misses does not bound it, because
/// every new invention is a fresh read and a fresh cache entry. This site has
/// already lost an afternoon to too many D1 reads, so the cheap string tests
/// come first and the database only sees what survives them.
const ORIGIN_HOST_RE = /^(?=.{4,253}$)([a-z0-9-]{1,63}\.)+[a-z]{2,24}$/;

function creatorOriginHost(origin) {
  if (!origin || origin.length > 300) return null;
  let url;
  try { url = new URL(origin); } catch (e) { return null; }
  // https only, and no port: a page served over http, or on a port, is not a
  // creator's shop as we attach it.
  if (url.protocol !== 'https:' || url.port) return null;
  // An Origin is scheme://host[:port] and nothing else. Anything with a path
  // was not sent by a browser.
  if (url.pathname !== '/' || url.search || url.hash) return null;
  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  if (!ORIGIN_HOST_RE.test(host)) return null;
  if (ourOwnHost(host)) return null;   // handled by ALLOWED_ORIGINS, not here
  return host;
}

/// Per-isolate memory of which hosts are allowed. Capped, because the keys
/// come from strangers.
const ORIGIN_CACHE = new Map();
const ORIGIN_CACHE_MS = 60 * 1000;
const ORIGIN_CACHE_MAX = 500;

/// Forget a host, so un-proving a domain takes effect in this isolate at
/// once rather than up to a minute later.
function forgetOrigin(host) {
  if (host) ORIGIN_CACHE.delete(String(host).toLowerCase());
}

/**
 * Is this origin a creator's proved, live domain?
 *
 * The join does the work: a host is only allowed while the site still claims
 * the domain it was ticked under, that domain is still proved, and the site
 * is still live. Clearing the proof, changing the domain or failing the
 * weekly re-check stops every host of that domain with no second cleanup to
 * forget -- and forgetting that cleanup would leave a stranger's domain as an
 * allowed origin, which is the whole risk.
 *
 * `status = 'live'` and nothing about pausing: a paused site has stopped
 * taking money, it has not been unpublished. Refusing it here would tell the
 * visitor the shop cannot load, which is false and the worst reading of a
 * billing state.
 */
async function creatorOriginAllowed(env, origin) {
  const host = creatorOriginHost(origin);
  if (!host) return null;

  const now = Date.now();
  const hit = ORIGIN_CACHE.get(host);
  if (hit && hit.until > now) return hit.slug;

  let row;
  try {
    row = await env.DB.prepare(
      'SELECT h.slug AS slug FROM site_hosts h' +
      ' JOIN sites s ON s.slug = h.slug AND s.domain = h.domain' +
      " WHERE h.host = ? AND s.domain_verified_at IS NOT NULL AND s.status = 'live'"
    ).bind(host).first();
  } catch (e) {
    // A failed read is not a "no". Storing it as one would take a creator's
    // site off the air for a minute over a blip in the database.
    return null;
  }

  const slug = row && row.slug ? row.slug : null;
  // Misses are cached too, under the same cap, or a flood of invented hosts
  // reaches the database once per request each.
  if (ORIGIN_CACHE.size >= ORIGIN_CACHE_MAX) {
    const oldest = ORIGIN_CACHE.keys().next();
    if (!oldest.done) ORIGIN_CACHE.delete(oldest.value);
  }
  ORIGIN_CACHE.set(host, { slug, until: now + ORIGIN_CACHE_MS });
  return slug;
}

/**
 * Replace the hosts a site is served from.
 *
 * Exported for whoever owns the tick-boxes and for the buying flow, so no two
 * places write this table their own way. Hosts are normalised and checked
 * here, never taken as given: these strings become an allowlist.
 */
/*
 * Callers pass the bare domain alone today, and that is deliberate rather
 * than an oversight: it is the host we tell a creator to point at us, and for
 * a bought domain it is the only one the site is served from, since www is
 * attached as a redirect to it. The tick-boxes that would let a creator ask
 * for www as well are not built. Writing www speculatively would list an
 * origin we may not serve, and an allowlist should name what is true now.
 */
async function setSiteHosts(env, slug, domain, hosts) {
  const clean = [];
  for (const raw of Array.isArray(hosts) ? hosts : []) {
    const host = String(raw || '').trim().toLowerCase().replace(/\.$/, '');
    if (!ORIGIN_HOST_RE.test(host) || ourOwnHost(host)) continue;
    // A host has to belong to the domain it is proved under, or proving one
    // name would let a creator claim any other.
    if (host !== domain && host !== 'www.' + domain) continue;
    if (clean.indexOf(host) < 0) clean.push(host);
  }
  const now = Date.now();
  const writes = [env.DB.prepare('DELETE FROM site_hosts WHERE slug = ?').bind(slug)];
  for (const host of clean) {
    // The proof is checked by the INSERT itself, not by the caller.
    //
    // Found in review, and it was a real hole: the insert is keyed on host
    // and was unconditional, so a second site claiming the same name -- which
    // it may do, since an unproved claim reserves nothing -- could take the
    // row from the site that had actually proved it and knock a working shop
    // offline. Worse, it would then own that origin.
    //
    // SELECT ... WHERE verified makes the row appear only while this slug
    // really has that domain proved. A caller that gets it wrong writes
    // nothing instead of writing somebody else's host.
    writes.push(env.DB.prepare(
      'INSERT OR REPLACE INTO site_hosts (slug, domain, host, created_at)' +
      ' SELECT ?, ?, ?, ? FROM sites' +
      ' WHERE slug = ? AND domain = ? AND domain_verified_at IS NOT NULL'
    ).bind(slug, domain, host, now, slug, domain));
  }
  await env.DB.batch(writes);
  // After the write lands, not inside it: a batch cannot clear an in-memory
  // cache, and dropping it first would let a racing read put the old answer
  // straight back.
  for (const host of clean) forgetOrigin(host);
  forgetOrigin(domain);
  forgetOrigin('www.' + domain);
  return clean;
}

function json(request, env, body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders(request, env) });
}

function randomToken() {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  return [...b].map(x => x.toString(16).padStart(2, '0')).join('');
}

// The time the nonce was issued is part of what is signed (L6), so a
// signature shown to a user is plainly dated and only good for the five
// minutes its nonce lives. Derived from the nonce's own expiry, so nothing
// new is stored.
/**
 * What the wallet shows the person before they sign.
 *
 * `site` is the creator's host when the sign-in was started on their own
 * domain, and null on solquicks.com. Getting this wrong is not cosmetic:
 * review found that a creator's domain was shown, word for word, the message
 * that mints a full seven-day solquicks.com session -- so a stolen domain's
 * server could ask for a nonce, show that exact message to a real visitor,
 * and be handed the whole account. Naming the domain does not stop a forged
 * Origin, and section 4b is honest that nothing here does. What it stops is
 * us teaching customers that a solquicks.com message is a normal thing to
 * see on somebody else's site, which is the habit the attack relies on.
 */
function signInMessage(wallet, nonce, expires, site) {
  const head = site
    ? site + ' wants you to sign in.\n\n' +
      'This is for buying on ' + site + ' only. It does not sign you in to ' +
      'solquicks.com or open your account there.\n\n'
    : 'solquicks.com wants you to sign in.\n\n' +
      'This proves you own this wallet. It is free and does not move any funds.\n\n';
  return head +
    'Wallet: ' + wallet + '\n' +
    'Nonce: ' + nonce + '\n' +
    'Issued at: ' + new Date(expires - NONCE_TTL_MS).toISOString();
}

/**
 * Sign-in from a creator's own domain, off until somebody turns it on.
 *
 * Asked for in review, and it is the right shape: the design says the table
 * of which wallets warn on a domain mismatch gets filled in before this
 * ships, and that table is still empty. The whole guarantee of Sign In With
 * Solana is worth exactly what the wallets implement, and nobody has tested
 * which do. With the switch off no creator-domain nonce is issued and no such
 * session opens anything, so the code can land and be reviewed while the
 * answer to that question is still being found out.
 *
 * Checked when the nonce is issued AND in getSession, so turning it off also
 * stops sessions that were minted while it was on.
 */
function creatorSignInLive(env) {
  return String(env.CREATOR_SIGNIN_LIVE || '').toLowerCase() === 'true';
}

/// Ten minutes. Short on purpose: both wallets are expected to be in front of
/// the same person at the same moment, and a request to redirect somebody's
/// income should not sit around waiting to be replayed.
const PAYOUT_NONCE_TTL_MS = 10 * 60 * 1000;

/// How long a payout change waits when there is something to lose.
///
/// Not the seven days a lost owner wallet takes. The owner is signing here, so
/// ownership is proven; the day exists so whoever holds the payout wallet
/// today can notice and stop it, and so a freshly stolen owner wallet cannot
/// redirect the money in the same minute it is stolen.
const PAYOUT_HOLD_MS = 24 * 60 * 60 * 1000;

/// What the owner, and any wallet being newly named, sign to change where a
/// site's money goes.
///
/// Deliberately different words from payoutChangeMessage: that one hands the
/// whole site over, this one only moves the money. A signature collected for
/// one must never read as a signature for the other.
function payeeChangeMessage(site, owner, payee, nonce, expires) {
  return 'solquicks.com — change where ' + site + ' receives money.\n\n' +
    (payee
      ? 'Future payments for this site go to the wallet below. It receives money only: ' +
        'it cannot sign in to this site, change it, or moderate it.\n\n' +
        'Paid to: ' + payee + '\n'
      : 'This site goes back to being paid at the wallet that signs in.\n\n') +
    'Site: ' + site + '\n' +
    'Signed in as: ' + owner + '\n' +
    'Nonce: ' + nonce + '\n' +
    'Expires: ' + new Date(expires).toISOString();
}

/// What both wallets sign to move a site's income.
///
/// It names the site and the action, so neither signature can be lifted onto
/// another site or mistaken for a sign-in. The nonce makes it work once and
/// the expiry makes it work briefly.
function payoutChangeMessage(site, oldWallet, newWallet, nonce, expires) {
  return 'solquicks.com — change where ' + site + ' is paid.\n\n' +
    'Every future payment for this site goes to the new wallet. This signature ' +
    'moves no funds by itself.\n\n' +
    'Site: ' + site + '\n' +
    'From: ' + oldWallet + '\n' +
    'To: ' + newWallet + '\n' +
    'Nonce: ' + nonce + '\n' +
    'Expires: ' + new Date(expires).toISOString();
}

/// Whether an address could ever sign for itself.
///
/// isWallet only says the text decodes to 32 bytes. A program address decodes
/// too and has no private key, so sending somebody's income to one would be
/// sending it nowhere. The new wallet signing proves this anyway; checking it
/// first turns a baffling "bad signature" into a sentence that says what is
/// wrong.
function canSign(w) {
  if (!isWallet(w)) return false;
  try { return isOnCurve(b58decode(w)); } catch (e) { return false; }
}

/// Rows quoted before pay_to existed that somebody could still be paying.
///
/// Those settle against whatever the site's wallet is at the time, which is
/// only correct while it has never moved. Changing it with one of them
/// outstanding would check a customer's payment against an address they were
/// never shown.
///
/// Only held rows count, and that is the whole point of the filter: a held row
/// lapses within the hold window, so the creator is being asked to wait for
/// something that definitely ends. Expired and enquiry rows never clear by
/// themselves, so counting them would tell a creator to wait for a thing that
/// may never happen -- a wall, not a wait. An expired row is already a manual
/// refund if money turns up late, and no row of this kind exists on any
/// creator site: checked against the live database, all four tables, nothing
/// with a site and no payee.
async function unpricedRowsFor(env, site) {
  const tables = ['bookings', 'cart_groups', 'bundles', 'banner_bookings'];
  let n = 0;
  for (const t of tables) {
    const row = await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM ' + t +
      " WHERE site_slug = ? AND pay_to IS NULL AND status = 'held'"
    ).bind(site).first();
    n += (row && row.n) || 0;
  }
  return n;
}

/// The payout change this site is waiting on, if any.
async function pendingPayoutChange(env, site) {
  return env.DB.prepare(
    'SELECT * FROM payout_changes WHERE site_slug = ? AND applied_at IS NULL AND cancelled_at IS NULL ' +
    'ORDER BY effective_at LIMIT 1'
  ).bind(site).first();
}

/// Put every payout change that has waited its day into effect.
///
/// Runs on the schedule rather than when somebody next looks, so a creator who
/// never opens the dashboard still gets paid where they asked to be. Marking
/// the row applied is conditional, so two runs overlapping cannot both do it.
async function applyDuePayoutChanges(env) {
  const due = await env.DB.prepare(
    'SELECT * FROM payout_changes WHERE applied_at IS NULL AND cancelled_at IS NULL AND held_at IS NULL ' +
    'AND effective_at <= ? LIMIT 50'
  ).bind(Date.now()).all();
  for (const row of (due.results || [])) {
    // The ownership check is part of the claim, not a read before it.
    //
    // Whoever asked for this has to still own the site at the moment it takes
    // effect. Without that, an owner could request a change to their own
    // wallet, hand the site over, and have this redirect the new owner's
    // income a day later -- a sale with a tap left running. Handover cancels
    // waiting changes too; this is the backstop for any route that forgets.
    const claimed = await env.DB.prepare(
      'UPDATE payout_changes SET applied_at = ? WHERE id = ? AND applied_at IS NULL AND cancelled_at IS NULL ' +
      'AND requested_by = (SELECT wallet FROM sites WHERE slug = payout_changes.site_slug)'
    ).bind(Date.now(), row.id).run();
    if (claimed.meta.changes !== 1) {
      // Either another run of this got there first, or the owner has changed.
      // Re-read rather than guess: a row still sitting here untouched failed
      // the ownership test, and leaving it would retry it every minute for
      // ever.
      const still = await env.DB.prepare(
        'SELECT applied_at, cancelled_at FROM payout_changes WHERE id = ?'
      ).bind(row.id).first();
      if (still && !still.applied_at && !still.cancelled_at) {
        await env.DB.prepare(
          'UPDATE payout_changes SET cancelled_at = ? WHERE id = ? AND applied_at IS NULL AND cancelled_at IS NULL'
        ).bind(Date.now(), row.id).run();
        await alert(env, '🛑 Payout change dropped — ' + row.site_slug + '\n' +
          'the wallet that asked for it no longer owns the site');
      }
      continue;
    }
    await env.DB.prepare('UPDATE sites SET payout_wallet = ? WHERE slug = ?')
      .bind(row.new_wallet || null, row.site_slug).run();
    await alert(env, '💸 Payout address changed — ' + row.site_slug + '\n' +
      (row.new_wallet ? 'now paid to ' + row.new_wallet : 'back to the owner wallet'));
  }
}

/// Stop everything in flight for a site's payout address.
///
/// Called when the site changes hands. A waiting change was signed by a wallet
/// that is about to stop being the owner, and an unused nonce was raised by
/// one, so neither means anything any more -- and leaving either alive is how
/// a seller keeps a tap running into their own wallet after the sale.
async function clearPayoutRequests(env, site) {
  const now = Date.now();
  await env.DB.prepare(
    'UPDATE payout_changes SET cancelled_at = ? WHERE site_slug = ? AND applied_at IS NULL AND cancelled_at IS NULL'
  ).bind(now, site).run();
  await env.DB.prepare(
    'UPDATE payee_nonces SET used_at = ? WHERE site_slug = ? AND used_at IS NULL'
  ).bind(now, site).run();
}

/// Is this site refusing new orders?
///
/// Its own read rather than a flag on payeeFor, because settling an order that
/// was already quoted must keep working: pausing stops money arriving, it does
/// not strand money somebody has already sent.
async function paymentsPaused(env, site) {
  if (!site) return false;
  const row = await env.DB.prepare('SELECT payments_paused_at FROM sites WHERE slug = ?').bind(site).first();
  return !!(row && row.payments_paused_at);
}

async function verifySignature(wallet, message, signatureB64) {
  const pub = b58decode(wallet);
  if (pub.length !== 32) return false;
  const sig = Uint8Array.from(atob(signatureB64), c => c.charCodeAt(0));
  if (sig.length !== 64) return false;
  const key = await crypto.subtle.importKey('raw', pub, { name: 'Ed25519' }, false, ['verify']);
  return crypto.subtle.verify('Ed25519', key, sig, new TextEncoder().encode(message));
}

/**
 * What a session made on a creator's own domain may do: buy on that shop.
 *
 * Refused by default, which is the whole point of holding it as an allow
 * list. A route added next month is unreachable from a creator's domain
 * until somebody puts it here on purpose, and the safe direction to fail is
 * "the new thing does not work yet" rather than "the new thing is exposed".
 *
 * The question for each line is not "is this sensitive". It is "would I mind
 * the owner of this domain doing this, on the day the domain is stolen". A
 * stolen domain that can take an order is a shop with a bad day. One that can
 * change where money goes, spend somebody's Fox Points, or collect a home
 * address is a theft.
 *
 * A note on how this list was checked, because I got it wrong once and the
 * way I got it wrong is the same way the design got it wrong before me. I
 * read each handler out of the router by searching for its path and reading
 * the text that followed -- but the first place a path appears is the public
 * rate-limit block near the top of the router, not the handler, so what I
 * read was a list of paths and concluded that buying touches no session at
 * all. It does: /api/cart/checkout refuses with signInFirst when there is no
 * session, and the booking, bundle and banner routes read one too. Review
 * caught it. The handlers are now bounded by the NEXT path test rather than
 * by a guessed number of characters, and session-scope.test.mjs drives the
 * routes rather than reading the file.
 */
const CREATOR_SESSION_OK = new Set([
  // Buying merch on that shop.
  '/api/cart/checkout', '/api/cart/confirm',
  // Booking that creator's time, alone or bundled.
  '/api/booking/hold', '/api/booking/confirm',
  '/api/bundle/hold', '/api/bundle/confirm',
  // An advertiser buying that site's banner slot. rates reads the session
  // too, to price what this buyer would pay.
  '/api/banner/rates', '/api/banner/hold', '/api/banner/creative', '/api/banner/confirm',
  // Collecting what has already been paid for. Found in review and the
  // reasoning behind it is the one I keep having to relearn: both routes were
  // allowed through to the Worker but not allowed to read a session, so a
  // customer who had paid got "sign in with the wallet that booked this" and
  // had no way to give the brief or redeem the bundle they owned. Taking
  // somebody's money and then refusing them the thing is worse than refusing
  // the sale, and it would have been found by a buyer, not by us.
  '/api/booking/brief', '/api/bundle/redeem',
  // Ending a session is always safe, and a session nobody can end is worse.
  // This one reaches the session through the gate rather than in its own
  // handler, which is exactly the shape that was missed before.
  '/api/logout',
]);

/**
 * Is this request carrying a session, and may that session do this?
 *
 * Every caller gets the answer from here, so refusing by default needed no
 * change at any of the forty-odd call sites -- and a route that forgets to
 * ask is a route with no session at all rather than one with an unchecked
 * session. Putting the rule anywhere else would have meant trusting forty
 * places to remember it.
 */
async function getSession(request, env) {
  const auth = request.headers.get('Authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return null;
  const row = await env.DB.prepare(
    'SELECT wallet, expires, origin, site_slug FROM sessions WHERE token = ?'
  ).bind(token).first();
  if (!row || row.expires < Date.now()) return null;

  const sent = request.headers.get('Origin');
  const made = row.origin || null;

  // NULL origin is a row from before migration 033, read as solquicks.com
  // only. Reading it as "anywhere" would have widened every existing session
  // the moment the column appeared, which is the one thing a migration like
  // this must not do.
  if (!made) {
    // A solquicks.com token presented from a domain we do not control is not
    // a session. No Origin at all stays allowed: that is a server or a
    // script, not a browser being pointed somewhere it should not be.
    if (sent && !originAllowed(sent, env)) return null;
    return row.wallet;
  }

  // From here on it is a creator-domain session, and narrow.
  if (sent !== made) return null;
  const path = new URL(request.url).pathname.replace(/\/+$/, '');
  if (!CREATOR_SESSION_OK.has(path)) return null;

  // The proof is re-checked on every request, not trusted from the row. It
  // costs one cached lookup and it means a missed deletion anywhere does no
  // harm: the moment a domain stops being proved, or its site stops being
  // live, or the site claims a different name, its sessions stop opening
  // anything. Section 6 deletes them too -- this is what makes forgetting to
  // survivable rather than fatal.
  // Checked here as well as at the nonce, so turning the switch off stops
  // sessions that were minted while it was on rather than leaving them to
  // run out. A switch that only stops new sign-ins is not an off switch.
  if (!creatorSignInLive(env)) return null;
  const slug = await creatorOriginAllowed(env, made);
  if (!slug || slug !== row.site_slug) return null;
  return row.wallet;
}

/// --- Profiles -------------------------------------------------------------
/// A profile is who somebody is in this community. It may carry a wallet, an
/// email, or both. Not everybody has a Solana wallet and nobody should have to
/// make one just to join in, so email is a first-class way in - for a creator's
/// storefront as much as for this one. Giving an email is encouraged, never
/// required: a member may stay anonymous and simply not use the parts that need
/// to reach them.

function newId(prefix) {
  const b = crypto.getRandomValues(new Uint8Array(12));
  return prefix + '_' + [...b].map(x => x.toString(16).padStart(2, '0')).join('');
}

/// Codes are stored hashed, so somebody who can read the table still cannot
/// sign in as anyone.
async function hashCode(code) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code)));
  return [...bytes].map(x => x.toString(16).padStart(2, '0')).join('');
}

/// Trimmed and lowercased, because an inbox does not care about case and the
/// same person signing up twice in different case is still one person. The
/// shape check is deliberately loose - the only real proof an address works is
/// that the code arrives at it.
function cleanEmail(value) {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  if (email.length < 6 || email.length > 254) return null;
  if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email)) return null;
  return email;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/// Six digits: short enough to read out of an email and type. Short codes are
/// made safe by capping the tries, not by length.
function newCode() {
  const b = crypto.getRandomValues(new Uint32Array(1));
  return String(100000 + (b[0] % 900000));
}
const MAX_CODE_TRIES = 5;
const CODE_TTL_MS = 15 * 60 * 1000;
const PROFILE_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
/// How many codes one address may be sent in an hour, so this cannot be used to
/// post mail to somebody who never asked for it.
const MAX_CODES_PER_HOUR = 5;

/// Sending mail without moving the domain.
///
/// Cloudflare Email Service needs solquicks.com on Cloudflare's own
/// nameservers, which is not happening, so the first route here is an ordinary
/// HTTPS API instead: Resend. That needs no nameserver change at all. With
/// nothing but a key it will send from the provider's own test address, which
/// is enough to try the whole flow end to end; to send as solquicks.com you
/// add three records at whatever registrar the domain already uses, and
/// nothing else moves.
///
/// The Cloudflare binding is kept as a second route, so if the domain ever
/// does land there this keeps working with one setting removed.
///
/// Whichever route is used, a failure is reported rather than swallowed: the
/// caller turns that into "we could not reach them just now", and a sign-in
/// code is never silently lost.
const RESEND_API = 'https://api.resend.com/emails';

/// What the "from" line says. A provider that has not verified the domain
/// rejects anything but its own test sender, so the fallback is that sender
/// rather than a failure nobody can act on.
function senderFor(env) {
  if (env.EMAIL_FROM_VERIFIED === 'false') return 'onboarding@resend.dev';
  return env.EMAIL_FROM || 'hello@solquicks.com';
}

async function sendEmail(env, msg) {
  const html = '<p>' + escapeHtml(msg.text).replace(/\n/g, '<br>') + '</p>';
  const name = msg.fromName || 'solquicks';

  if (env.RESEND_API_KEY) {
    try {
      const res = await fetch(RESEND_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + env.RESEND_API_KEY
        },
        body: JSON.stringify({
          from: name + ' <' + senderFor(env) + '>',
          to: [msg.to],
          subject: msg.subject,
          text: msg.text,
          html: html
        })
      });
      if (res.ok) return { sent: true, via: 'resend' };
      const why = await res.text().catch(function () { return ''; });
      await logError(env, 'email.resend', res.status + ' ' + why.slice(0, 200));
      return { sent: false, reason: 'send-failed' };
    } catch (e) {
      await logError(env, 'email.resend', (e && e.message) || e);
      return { sent: false, reason: 'send-failed' };
    }
  }

  if (env.EMAIL && typeof env.EMAIL.send === 'function') {
    try {
      await env.EMAIL.send({
        to: msg.to,
        from: { email: senderFor(env), name: name },
        subject: msg.subject,
        text: msg.text,
        html: html
      });
      return { sent: true, via: 'cloudflare' };
    } catch (e) {
      await logError(env, 'email.send', (e && e.message) || e);
      return { sent: false, reason: 'send-failed' };
    }
  }

  return { sent: false, reason: 'no-sender' };
}

/// The profile a wallet owns, made the first time it is seen. A wallet that has
/// signed in has already proved itself, so there is nothing to verify.
async function profileForWallet(env, wallet, siteSlug) {
  const found = await env.DB.prepare('SELECT * FROM profiles WHERE wallet = ?').bind(wallet).first();
  if (found) return found;
  const now = Date.now();
  await env.DB.prepare(
    'INSERT INTO profiles (id, wallet, site_slug, created_at, updated_at) VALUES (?, ?, ?, ?, ?) ' +
    'ON CONFLICT(wallet) WHERE wallet IS NOT NULL DO NOTHING'
  ).bind(newId('p'), wallet, siteSlug || null, now, now).run();
  return env.DB.prepare('SELECT * FROM profiles WHERE wallet = ?').bind(wallet).first();
}

/// Who is asking: a wallet session, or an email one. The wallet is tried first,
/// because a member holding both should get the identity that can do more.
/// Money paths deliberately keep asking getSession() instead of this, so an
/// email login - which proves an inbox, not a key - can never reach them.
async function getProfile(request, env, siteSlug) {
  const wallet = await getSession(request, env);
  if (wallet) return profileForWallet(env, wallet, siteSlug);
  const auth = request.headers.get('Authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return null;
  const row = await env.DB.prepare(
    'SELECT p.* FROM profile_sessions s JOIN profiles p ON p.id = s.profile_id ' +
    'WHERE s.token = ? AND s.expires > ?'
  ).bind(token, Date.now()).first();
  return row || null;
}

/// What the page is allowed to know about somebody else. A profile row carries
/// an email, which is nobody else's business.
/// A picture is either an NFT the member holds or a photo they uploaded.
///
/// The difference matters after the fact, not just when it is set: an uploaded
/// photo cannot stop being theirs, but an NFT can be sold the minute after. So
/// the mint is kept, and the daily job re-checks it before paying the bonus.
/// A photo is resized to a square in the browser and arrives as a data URL,
/// checked by avatarProblem — the same path a creator's own picture takes. No
/// bucket, nothing to host, and SVG is refused there because it is a document
/// that can carry script.

/// Does this wallet hold this exact NFT right now, and is it a Moon Ranger?
/// Asked of the chain, never of the client: a member naming a mint they do not
/// own would otherwise wear somebody else's picture and collect the bonus for
/// it. Returns null when it is not theirs, so the caller cannot half-succeed.
async function heldNft(env, wallet, mint) {
  if (!isWallet(wallet) || !isWallet(mint)) return null;
  const asset = await rpcCall(env, 'getAsset', { id: mint }).catch(function () { return null; });
  if (!asset || !asset.id) return null;
  if (!asset.ownership || asset.ownership.owner !== wallet) return null;
  const c = asset.content || {};
  const image = (c.links && c.links.image) || ((c.files || [])[0] || {}).cdn_uri || ((c.files || [])[0] || {}).uri || null;
  // Only https. An ipfs:// or data: picture would either not load or would be
  // a payload the page renders from a string a member chose.
  if (!image || !/^https:\/\//i.test(String(image))) return null;
  const ranger = (asset.grouping || []).some(function (g) {
    return g && g.group_key === 'collection' && g.group_value === env.MOON_RANGERS_COLLECTION;
  });
  return {
    image: String(image).slice(0, 400),
    name: (c.metadata && c.metadata.name) || null,
    ranger: !!ranger
  };
}

/// Who may post to a site's announcements. A creator's storefront belongs to
/// the wallet it pays into; the main site belongs to the treasury wallet, or
/// to whoever holds the admin token. Keyed on the wallet rather than the admin
/// token so the owner can post from the site itself, without a secret ever
/// being handed to a browser.
async function ownsAnnouncements(request, env, site) {
  if (tokenMatches(request.headers.get('Authorization') || '', env.ADMIN_TOKEN)) return true;
  const wallet = await getSession(request, env);
  if (!wallet) return false;
  if (!site) return !!env.TREASURY_WALLET && wallet === env.TREASURY_WALLET;
  const owner = await ownerOf(env, site).catch(function () { return null; });
  return !!owner && owner === wallet;
}

function publicProfile(row) {
  if (!row) return null;
  return {
    id: row.id,
    handle: row.handle || null,
    // One name, not two. `display` is a column that is no longer written; it is
    // still read so a profile saved before migrations/012 keeps the name its
    // owner chose rather than appearing to have been renamed.
    display: row.display || row.handle || null,
    bio: row.bio || null,
    wallet: row.wallet || null,
    avatar: row.avatar || null,
    avatarKind: row.avatar_kind || null,
    avatarMint: row.avatar_mint || null,
    x: row.x_handle || null,
    website: row.website || null,
    ranger: null
  };
}

/// One item each, three for a Moon Ranger holder. Counted against the profile -
/// the person - so signing in with a second wallet does not buy a second
/// allowance. A holder check needs a wallet, so a member with only an email is
/// on the base allowance by definition.
const WISHLIST_LIMIT = { base: 1, ranger: 3 };
async function wishlistAllowance(env, profile) {
  if (!profile || !profile.wallet) return WISHLIST_LIMIT.base;
  try {
    if (await isRangerHolder(env, profile.wallet)) return WISHLIST_LIMIT.ranger;
  } catch (e) {
    await logError(env, 'wishlist.allowance', (e && e.message) || e);
  }
  return WISHLIST_LIMIT.base;
}

/// How many community items a profile already has up on one storefront. Scoped
/// to the site, because each community keeps its own list: being on a
/// creator's wishlist should not use up the slot on somebody else's. Owner
/// items are left out - a storefront's owner has no limit on their own list,
/// so counting those would quietly spend their allowance elsewhere.
async function wishlistUsed(env, profileId, siteSlug) {
  const row = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM wishlist_items WHERE profile_id = ? AND status = 'open' " +
    "AND kind = 'community' AND ((? IS NULL AND site_slug IS NULL) OR site_slug = ?)"
  ).bind(profileId, siteSlug || null, siteSlug || null).first();
  return (row && row.n) || 0;
}

/// --- SP3ND ----------------------------------------------------------------
/// The checkout that can actually buy from Amazon and eBay. We hand it a
/// product link and a delivery address; it buys the thing and ships it.
///
/// Two of its rules shape everything below. SP3ND owns the price - "values you
/// send are never payment authority" - so every figure a buyer is shown comes
/// from SP3ND's own reply, never from the page and never from our own sums.
/// And `payment_ready` is the only gate: a status, a role or a total does not
/// authorise payment by itself.
const SP3ND_BASE = 'https://us-central1-sp3nddotshop-prod.cloudfunctions.net';

/// SP3ND wants both of its headers and rejects a call carrying only one, so a
/// worker that has been given half of what it needs reports "not connected"
/// rather than failing in the middle of somebody's purchase.
function sp3ndReady(env) {
  return !!(env.SP3ND_API_KEY && env.SP3ND_API_SECRET);
}

async function sp3nd(env, fn, opts = {}) {
  if (!sp3ndReady(env)) return { ok: false, notConfigured: true, error: 'sp3nd is not connected yet' };
  const target = new URL(SP3ND_BASE + '/' + fn);
  if (opts.query) {
    for (const k of Object.keys(opts.query)) {
      if (opts.query[k] !== undefined && opts.query[k] !== null) target.searchParams.set(k, opts.query[k]);
    }
  }
  const headers = {
    'Content-Type': 'application/json',
    'X-API-Key': env.SP3ND_API_KEY,
    'X-API-Secret': env.SP3ND_API_SECRET
  };
  // One checkout attempt, one key: the same key with the same request returns
  // the original order instead of making a second one.
  if (opts.idempotencyKey) headers['Idempotency-Key'] = opts.idempotencyKey;
  let res, data;
  try {
    res = await fetch(target.toString(), {
      method: opts.method || 'GET',
      headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    data = await res.json().catch(function () { return null; });
  } catch (e) {
    await logError(env, 'sp3nd.' + fn, (e && e.message) || e);
    return { ok: false, error: 'sp3nd could not be reached' };
  }
  if (!res.ok) {
    await logError(env, 'sp3nd.' + fn, res.status + ' ' + JSON.stringify(data || '').slice(0, 300));
    return {
      ok: false,
      status: res.status,
      code: (data && (data.code || data.error_code)) || null,
      error: (data && (data.error || data.message)) || ('sp3nd returned ' + res.status),
      data: data
    };
  }
  return { ok: true, data: data || {} };
}

/// USDC has six decimals and a cent is two, so money is carried as an integer
/// number of cents and only widened at the last moment. SP3ND's own guidance
/// is not to multiply a JavaScript number by 1e6, so nothing here does: the
/// decimal string is split on the point and padded.
function centsFrom(value) {
  if (typeof value === 'number' && Number.isFinite(value)) value = value.toFixed(2);
  if (typeof value !== 'string') return null;
  const m = value.trim().match(/^(\d{1,12})(?:\.(\d{1,6}))?$/);
  if (!m) return null;
  const frac = (m[2] || '').padEnd(2, '0').slice(0, 2);
  const cents = Number(m[1]) * 100 + Number(frac);
  return Number.isSafeInteger(cents) ? cents : null;
}

/// Cents to USDC's smallest unit, as a decimal string so no float is involved.
function usdcBaseUnits(cents) {
  return String(cents) + '0000';
}

/// This site's cut of a wishlist purchase. One percent, the same figure the
/// rest of the site charges, rounded down so the fee can never exceed it.
const WISHLIST_FEE_BPS = 100;
function wishlistFeeCents(totalCents) {
  return Math.floor((totalCents * WISHLIST_FEE_BPS) / 10000);
}

/// The storefronts SP3ND can actually buy from. A link anywhere else is refused
/// at the point it is posted rather than failing later, when somebody has
/// already tried to buy it. Share links are included because SP3ND expands and
/// re-checks them itself.
const WISHLIST_HOSTS = new RegExp('^(www\\.)?(' + [
  'amazon\\.(com|co\\.uk|de|fr|it|es|ca|com\\.au|co\\.jp|in|nl|se|pl|com\\.br|com\\.mx|ae|sa|sg|com\\.tr|eg|cl|com\\.be)',
  'a\\.co', 'amzn\\.to', 'amzn\\.eu', 'amzn\\.asia',
  'ebay\\.(com|co\\.uk|de|fr|it|es|ie|nl|be|ch|pl|at|com\\.au|com\\.hk|com\\.my|ph|com\\.sg|in|cn|com\\.tw|vn|co\\.th)',
  'ebay\\.io'
].join('|') + ')$');

/// A product link, or null with the reason it is not one.
function cleanItemUrl(value) {
  if (typeof value !== 'string' || value.length > 2000) return null;
  let u;
  try {
    u = new URL(value.trim());
  } catch (e) {
    return null;
  }
  if (u.protocol !== 'https:') return null;
  if (!WISHLIST_HOSTS.test(u.hostname.toLowerCase())) return null;
  // Tracking parameters are somebody's affiliate tag or session, not part of
  // the product, and they are a quiet way to carry an identifier around.
  u.hash = '';
  u.search = '';
  return u.toString();
}

/// Two letters, as SP3ND wants them for pricing and deliverability. A postal
/// code is not a home, which is the whole reason only this much is kept.
function cleanPostal(country, postal) {
  const c = typeof country === 'string' ? country.trim().toUpperCase() : '';
  const p = typeof postal === 'string' ? postal.trim().toUpperCase() : '';
  if (!/^[A-Z]{2}$/.test(c)) return null;
  if (!/^[A-Z0-9][A-Z0-9 -]{1,11}$/.test(p)) return null;
  return { country: c, postal: p };
}

/// A paid-for thing that holds a slot, a run or credits now needs a signed-in
/// wallet (security fix 2026-10-29). Before, anyone could hold every free hour
/// and the whole ad calendar without one, and a booking with no owner could be
/// steered by whoever had its reference. The page signs in and retries on this.
function signInFirst(request, env) {
  return json(request, env, {
    error: 'Connect your wallet first — it keeps this booking tied to you.',
    signIn: true
  }, 401);
}

/// How many unpaid, unexpired holds one wallet may sit on at once. Enough for
/// a full basket; not enough to empty the calendar.
const MAX_OPEN_HOLDS = { bookings: 12, banner_bookings: 1, bundles: 2 };

async function tooManyHolds(env, table, wallet) {
  const r = await env.DB.prepare(
    'SELECT COUNT(*) AS n FROM ' + table + " WHERE wallet = ? AND status = 'held' AND hold_until > ?"
  ).bind(wallet, Date.now()).first();
  return !!r && r.n >= MAX_OPEN_HOLDS[table];
}

/// Owner-bound actions on a reference: when the row has an owner, only that
/// wallet may act. A row with no owner (an enquiry, or a hold made before
/// sign-in was required) still works by reference alone.
async function ownsRow(request, env, row) {
  if (!row || !row.wallet) return true;
  const who = await getSession(request, env).catch(function () { return null; });
  return who === row.wallet;
}

async function ensurePlayer(env, wallet) {
  const now = Date.now();
  await env.DB.prepare(
    'INSERT INTO players (wallet, points, created_at, updated_at) VALUES (?, 0, ?, ?) ON CONFLICT(wallet) DO NOTHING'
  ).bind(wallet, now, now).run();
}

/// `bought` is how many of them were paid for with USDC. Those can buy things
/// in the game but cannot be wagered in the flip.
async function addPoints(env, wallet, type, points, bought) {
  if (points <= 0) return;
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare('UPDATE players SET points = points + ?, bought = bought + ?, updated_at = ? WHERE wallet = ?')
      .bind(points, bought || 0, now, wallet),
    env.DB.prepare('INSERT INTO events (wallet, type, points, ts) VALUES (?, ?, ?, ?)').bind(wallet, type, points, now)
  ]);
}


const IPFS_GATEWAYS = [
  'https://nftstorage.link/ipfs/',
  'https://ipfs.io/ipfs/',
  'https://dweb.link/ipfs/',
  'https://w3s.link/ipfs/'
];

/// Race the metadata's own URL against the same CID on other gateways and take
/// whichever answers first. Racing rather than trying in turn matters: a stalled
/// gateway would otherwise add its whole timeout to the wait, and a genuinely
/// missing file would cost the sum of them all before falling back.
// Arweave has the same problem IPFS does: one gateway can be slow or busy, and
// arweave.net in particular lags on freshly uploaded data. Race several.
const ARWEAVE_GATEWAYS = [
  'https://arweave.net/',
  'https://vilenarios.com/',
  'https://frostor.xyz/',
  'https://permagate.io/'
];

async function fetchFirstAvailable(src) {
  const candidates = [src];
  const m = src.match(/\/ipfs\/(.+)$/);
  if (m) {
    for (const gw of IPFS_GATEWAYS) {
      const alt = gw + m[1];
      if (!candidates.includes(alt)) candidates.push(alt);
    }
  }
  // arweave.net and www.arweave.net both appear in this collection
  const ar = src.match(/^https?:\/\/(?:www\.)?arweave\.net\/(.+)$/);
  if (ar) {
    for (const gw of ARWEAVE_GATEWAYS) {
      const alt = gw + ar[1];
      if (!candidates.includes(alt)) candidates.push(alt);
    }
  }
  const attempts = candidates.map(function (url) {
    return fetch(url, {
      headers: { Accept: 'image/*' },
      redirect: 'follow',
      signal: AbortSignal.timeout(11000)
    }).then(function (res) {
      const type = res.headers.get('Content-Type') || '';
      // Gateways mislabel image bytes as octet-stream often enough that
      // requiring image/* loses real artwork. Reject only what is obviously an
      // error page.
      if (res.ok && !type.startsWith('text/')) return res;
      throw new Error('not an image');
    });
  });
  // AbortSignal is not reliably honoured for subrequests here, so cap the whole
  // race with an explicit deadline: a missing file must not stall the page.
  const deadline = new Promise(function (resolve) { setTimeout(function () { resolve(null); }, 12000); });
  return Promise.race([
    Promise.any(attempts).catch(function () { return null; }),
    deadline
  ]);
}

async function listRangers(env, wallet) {
  if (!env.HELIUS_API_KEY) return null;
  const res = await fetch('https://mainnet.helius-rpc.com/?api-key=' + env.HELIUS_API_KEY, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0', id: 'r', method: 'searchAssets',
      params: {
        ownerAddress: wallet,
        grouping: ['collection', env.MOON_RANGERS_COLLECTION],
        // Without this DAS still reports burned NFTs as owned — a wallet that
        // burned its Rangers was being offered them to stake.
        burnt: false,
        page: 1, limit: 1000
      }
    })
  });
  if (!res.ok) throw new Error('rpc ' + res.status);
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || 'rpc error');
  const items = (data.result && data.result.items) || [];
  return items.map(function (it) {
    const c = it.content || {};
    const files = c.files || [];
    const meta = c.metadata || {};
    return {
      mint: it.id,
      name: meta.name || ('Ranger ' + String(it.id).slice(0, 4)),
      // CDN copy is resized but rate-limited; keep the original as a fallback
      image: (files[0] && files[0].cdn_uri) || (files[0] && files[0].uri) || (c.links && c.links.image) || null,
      imageAlt: (files[0] && files[0].uri) || (c.links && c.links.image) || null
    };
  });
}

async function countRangers(env, wallet) {
  const list = await listRangers(env, wallet);
  return list === null ? -2 : list.length;
}

async function stakedMints(env, wallet) {
  const r = await env.DB.prepare('SELECT mint FROM staked_nfts WHERE wallet = ?').bind(wallet).all();
  return (r.results || []).map(function (x) { return x.mint; });
}

// The RPC reads that settle money (Solana STRIDE I5.2/I5.3): finding a
// payment by its reference and reading the transaction. Helius first; a second
// provider only when Helius fails outright (network error, non-2xx, JSON-RPC
// error). A successful "not found" from Helius is an answer, not a failure, so
// it never sends the question elsewhere. BACKUP_RPC_URL can name a keyed
// provider (it is a secret because the URL holds the key); unset, the public
// Solana Foundation endpoint is the backup.
const PUBLIC_MAINNET_RPC = 'https://api.mainnet-beta.solana.com';
async function paymentRpc(env, method, params) {
  const urls = [];
  if (env.HELIUS_API_KEY) urls.push('https://mainnet.helius-rpc.com/?api-key=' + env.HELIUS_API_KEY);
  urls.push(env.BACKUP_RPC_URL || PUBLIC_MAINNET_RPC);
  let lastError = null;
  for (let i = 0; i < urls.length; i++) {
    try {
      const res = await fetch(urls[i], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 'pay', method: method, params: params })
      });
      if (!res.ok) throw new Error('rpc ' + res.status);
      const data = await res.json();
      if (data.error) throw new Error(data.error.message || 'rpc error');
      if (i > 0) await logError(env, 'paymentRpc', method + ' answered by the backup: ' + (lastError && lastError.message));
      return data.result === undefined ? null : data.result;
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError || new Error('no rpc');
}

// ── the money pause switch (Solana STRIDE M3.4) ──
// One switch that stops every route which starts a payment, a swap or a
// transaction for a wallet to sign, without a redeploy:
//   POST /api/admin/pause  {"paused": true}   (Bearer ADMIN_TOKEN)
// It lives in D1, so it takes effect within seconds and survives deploys.
// PAUSE_MONEY = "true" in wrangler.toml does the same from a deploy, for when
// the database itself is the problem. Settling payments already made
// (confirm, watch, the cron reconcile) and reads keep working on purpose:
// pausing must never strand money someone has already sent.
const MONEY_ROUTES = new Set([
  '/api/swap/quote', '/api/swap/build',
  '/api/booking/hold', '/api/bundle/hold', '/api/banner/hold',
  '/api/cart/checkout', '/api/points/buy', '/api/launch/create',
  '/api/onramp/moonpay', '/api/stake', '/api/cleanup/scan',
  '/api/wishlist/claim', '/api/wishlist/pay',
  '/api/reflect/deposit', '/api/reflect/withdraw'
]);
const PAUSED_MESSAGE = 'Payments and swaps are paused for a safety check. Nothing in your wallet is affected. Please try again later.';
async function moneyPaused(env) {
  if (env.PAUSE_MONEY === 'true') return true;
  const row = await env.DB.prepare("SELECT n FROM kv_cache WHERE k = 'pause:money'")
    .first().catch(function () { return null; });
  return !!(row && row.n === 1);
}

// Verify a SOL payment on-chain before it unlocks anything.
//
// Fails closed (security fix 2026-10-29): a fee that is due but cannot be
// checked because the treasury is not configured is a refusal, never a pass.
// A fee of zero is a free action and needs no payment at all.
async function verifyPayment(env, wallet, signature, minLamports, purpose) {
  if (!minLamports) return { ok: true, skipped: true };
  if (!env.TREASURY_WALLET || !env.HELIUS_API_KEY) return { ok: false, error: 'payments are not switched on yet' };
  if (!signature) return { ok: false, error: 'payment required' };

  const seen = await env.DB.prepare('SELECT signature FROM payments WHERE signature = ?').bind(signature).first();
  if (seen) return { ok: false, error: 'this payment was already used' };

  let tx;
  try {
    tx = await paymentRpc(env, 'getTransaction',
      [signature, { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0, commitment: 'confirmed' }]);
  } catch (e) {
    return { ok: false, error: 'could not check the payment right now — try again in a moment' };
  }
  if (!tx) return { ok: false, error: 'payment not found yet — try again in a moment' };
  if (tx.meta && tx.meta.err) return { ok: false, error: 'that payment failed on-chain' };

  const keys = tx.transaction.message.accountKeys.map(function (k) { return k.pubkey || k; });
  const treasuryIdx = keys.indexOf(env.TREASURY_WALLET);
  if (treasuryIdx < 0) return { ok: false, error: 'payment did not go to the right wallet' };
  // `wallet` null means the caller already proved which booking this is (via an
  // unguessable Solana Pay reference), so any payer is fine — that is what lets
  // someone pay by QR from a phone that never connected to the site.
  if (wallet !== null) {
    if (keys.indexOf(wallet) !== 0) return { ok: false, error: 'payment was not sent by your wallet' };
  }
  const payer = keys[0];
  if (payer === env.TREASURY_WALLET) return { ok: false, error: 'payment did not come from your wallet' };

  const delta = (tx.meta.postBalances[treasuryIdx] || 0) - (tx.meta.preBalances[treasuryIdx] || 0);
  if (delta < minLamports) return { ok: false, error: 'payment was too small' };

  // The check above and this insert are separate calls, so two requests racing
  // one signature can both get here. The primary key lets only one win.
  const rec = await env.DB.prepare(
    'INSERT INTO payments (signature, wallet, lamports, purpose, ts) VALUES (?, ?, ?, ?, ?) ' +
    'ON CONFLICT(signature) DO NOTHING'
  ).bind(signature, wallet || payer, delta, purpose, Date.now()).run();
  if (rec && rec.meta && rec.meta.changes === 0) return { ok: false, error: 'this payment was already used' };
  return { ok: true, lamports: delta, payer: payer };
}

async function loadStake(env, wallet) {
  const row = await env.DB.prepare('SELECT staked, since, count, banked FROM stakes WHERE wallet = ?').bind(wallet).first();
  return row || { staked: 0, since: 0, count: 0, banked: 0 };
}

function stakeAccrued(s) {
  const banked = s.banked || 0;
  if (!s.staked || !s.since) return banked;
  return banked + Math.max(0, Math.floor(stakePointsPerRanger(s.since, Date.now()) * (s.count || 0)));
}

async function saveStake(env, wallet, s) {
  await env.DB.prepare(
    'INSERT INTO stakes (wallet, staked, since, count, banked) VALUES (?, ?, ?, ?, ?) ' +
    'ON CONFLICT(wallet) DO UPDATE SET staked=excluded.staked, since=excluded.since, count=excluded.count, banked=excluded.banked'
  ).bind(wallet, s.staked ? 1 : 0, s.since, s.count, s.banked).run();
}

/// Drops Rangers from a wallet's stake and banks what the wallet has earned.
///
/// Security fix 2026-10-29 (H1): a Ranger that has left the wallet earns only
/// up to the last time the worker actually saw it there (verified_at), not up
/// to now — otherwise selling a Ranger kept it earning until the next check.
/// The Rangers that stay earn up to now, and their clock restarts.
async function dropStakedMints(env, wallet, drop) {
  const rows = ((await env.DB.prepare(
    'SELECT mint, verified_at FROM staked_nfts WHERE wallet = ?'
  ).bind(wallet).all()).results) || [];
  const s = await loadStake(env, wallet);
  const now = Date.now();
  const gone = rows.filter(function (r) { return drop.indexOf(r.mint) >= 0; });
  const kept = rows.length - gone.length;
  let banked = s.banked || 0;
  if (s.staked && s.since) {
    banked += Math.max(0, Math.floor(stakePointsPerRanger(s.since, now) * kept));
    for (const g of gone) {
      const until = Math.min(now, g.verified_at || 0);
      if (until > s.since) banked += Math.floor(stakePointsPerRanger(s.since, until));
    }
  }
  if (gone.length) {
    await env.DB.batch(gone.map(function (g) {
      return env.DB.prepare('DELETE FROM staked_nfts WHERE wallet = ? AND mint = ?').bind(wallet, g.mint);
    }));
  }
  await saveStake(env, wallet, { staked: kept > 0 ? 1 : 0, since: kept > 0 ? now : 0, count: kept, banked: banked });
  return { kept: kept, banked: banked };
}

/// Re-checks a wallet's stake against what it holds on-chain right now:
/// Rangers no longer there stop earning (and are dropped), the ones still
/// there are stamped as verified. `owned` is listRangers' answer and must not
/// be null — an unavailable check is the caller's to refuse, never a pass.
async function reconcileStake(env, wallet, owned) {
  const ownedMints = owned.map(function (r) { return r.mint; });
  const staked = await stakedMints(env, wallet);
  const stale = staked.filter(function (m) { return ownedMints.indexOf(m) < 0; });
  if (stale.length) await dropStakedMints(env, wallet, stale);
  const still = staked.filter(function (m) { return ownedMints.indexOf(m) >= 0; });
  if (still.length) {
    const now = Date.now();
    await env.DB.batch(still.map(function (m) {
      return env.DB.prepare('UPDATE staked_nfts SET verified_at = ? WHERE wallet = ? AND mint = ?').bind(now, wallet, m);
    }));
  }
  return { stale: stale, still: still };
}

async function playerState(env, wallet) {
  const p = await env.DB.prepare('SELECT points, bought, last_visit FROM players WHERE wallet = ?').bind(wallet).first();
  const log = await env.DB.prepare('SELECT type, points, ts FROM events WHERE wallet = ? ORDER BY ts DESC LIMIT 50').bind(wallet).all();
  const s = await loadStake(env, wallet);
  const staked = await env.DB.prepare('SELECT mint FROM staked_nfts WHERE wallet = ?').bind(wallet).all();
  const claimed = p ? p.points : 0;
  const pending = stakeAccrued(s);
  const today = new Date().toISOString().slice(0, 10);
  return {
    wallet,
    stakedMints: (staked.results || []).map(function (x) { return x.mint; }),
    points: claimed,
    bought: p ? p.bought : 0,
    pending: pending,
    total: claimed + pending,
    lastVisit: p ? p.last_visit : null,
    dailyAvailable: !p || p.last_visit !== today,
    dailyAmount: AWARDS.visit,
    log: (log.results || []).map(r => ({ e: r.type, p: r.points, t: r.ts })),
    stake: { staked: !!s.staked, since: s.since, count: s.count, accrued: stakeAccrued(s) }
  };
}


// ── RATE LIMITING ──
// Two counters. Cloudflare's own rate-limit binding is approximate (it let 16
// calls through a limit of 10 in testing) but costs the database nothing, so
// it guards the front door and the plain public reads. Everything guarding
// money, points, a secret or a paid upstream is counted exactly, in D1. Keyed by wallet when the caller is signed in (so one wallet cannot
// spread abuse across IPs) and by IP otherwise. The window is folded into the
// key, which makes each window self-contained and cheap to expire.
//
// The scarce resource is Helius credits — the free tier allows only 2 DAS
// requests per second — so chain-reading routes are held well below that.
const RATE_RULES = [
  { match: ['/api/nonce', '/api/session'], name: 'auth', by: 'ip', limit: 10, windowMs: 60000 },
  { match: ['/api/onramp/moonpay'], name: 'onramp', by: 'ip', limit: 20, windowMs: 60000 },
  { match: ['/api/rangers', '/api/stake', '/api/img'], name: 'chain', by: 'wallet', limit: 20, windowMs: 60000 },
  { match: ['/api/visit', '/api/claim', '/api/unstake'], name: 'write', by: 'wallet', limit: 30, windowMs: 60000 },
  { match: ['/api/flip'], name: 'flip', by: 'wallet', limit: 30, windowMs: 60000 },
  { match: ['/api/mission', '/api/mission/claim'], name: 'mission', by: 'wallet', limit: 40, windowMs: 60000 },
  { match: ['/api/mission/draw'], name: 'draw', by: 'ip', limit: 30, windowMs: 60000 },
  { match: ['/api/analytics'], name: 'analytics', by: 'ip', limit: 60, windowMs: 60000 },
  { match: ['/api/collection', '/api/collection/sales'], name: 'collection', by: 'ip', limit: 30, windowMs: 60000 },
  { match: ['/api/store'], name: 'store', by: 'ip', limit: 60, windowMs: 60000 },
  { match: ['/api/analytics/wallet'], name: 'lookup', by: 'ip', limit: 30, windowMs: 60000 },
  { match: ['/api/booking/types', '/api/booking/slots', '/api/booking/lookup'], name: 'bookread', by: 'ip', limit: 60, windowMs: 60000 },
  { match: ['/api/booking/hold', '/api/booking/confirm'], name: 'bookwrite', by: 'ip', limit: 12, windowMs: 60000 },
  { match: ['/api/bundle/types', '/api/bundle/lookup'], name: 'bundleread', by: 'ip', limit: 60, windowMs: 60000 },
  { match: ['/api/bundle/hold', '/api/bundle/confirm'], name: 'bundlewrite', by: 'ip', limit: 12, windowMs: 60000 },
  { match: ['/api/points/packs'], name: 'pointsread', by: 'ip', limit: 60, windowMs: 60000 },
  { match: ['/api/points/buy', '/api/points/confirm'], name: 'pointsbuy', by: 'ip', limit: 12, windowMs: 60000 },
  // Spending a credit costs the caller nothing, so a reference worth guessing
  // at is the risk here rather than the money — kept deliberately tight.
  { match: ['/api/bundle/redeem'], name: 'bundleredeem', by: 'ip', limit: 10, windowMs: 60000 },
  { match: ['/api/booking/brief'], name: 'bookbrief', by: 'ip', limit: 20, windowMs: 60000 },
  { match: ['/api/cart/checkout', '/api/cart/confirm'], name: 'cartwrite', by: 'ip', limit: 12, windowMs: 60000 },
  // A hold takes a place at a price without paying, so it is kept to a few an
  // hour for each address.
  { match: ['/api/checkout/hold'], name: 'planhold', by: 'ip', limit: 10, windowMs: 3600000 },
  { match: ['checkout:code'], name: 'plancode', by: 'wallet', limit: 10, windowMs: 3600000 },
  { match: ['/api/checkout/cancel', '/api/checkout/refund'], name: 'planwrite', by: 'ip', limit: 12, windowMs: 60000 },
  { match: ['/api/checkout/codes', '/api/checkout/codes/disable'], name: 'plancodes', by: 'ip', limit: 20, windowMs: 60000 },
  { match: ['/api/checkout/plans', '/api/checkout/order', '/api/checkout/mine'], name: 'planread', by: 'ip', limit: 60, windowMs: 60000 },
  // Each search asks the registrar, so it is held down for one address and for
  // everybody together.
  // Reading a vote is several calls to the chain.
  { match: ['/api/takeover'], name: 'takeoverread', by: 'ip', limit: 40, windowMs: 60000 },
  { match: ['/api/takeover/check', '/api/takeover/token'], name: 'takeoverwrite', by: 'ip', limit: 10, windowMs: 60000 },
  { match: ['/api/domains/search'], name: 'domainsearch', by: 'ip', limit: 20, windowMs: 60000 },
  { match: ['domains:all'], name: 'domainall', by: 'global', limit: 600, windowMs: 3600000 },
  { match: ['/api/domains/buy'], name: 'domainbuy', by: 'ip', limit: 10, windowMs: 3600000 },
  { match: ['/api/domains/mine', '/api/domains/form', '/api/domains/admin', '/api/domains/admin/approve',
    '/api/domains/admin/check', '/api/domains/admin/close', '/api/domains/admin/return',
    '/api/domains/admin/released', '/api/domains/admin/ledger', '/api/domains/return'], name: 'domainread', by: 'ip', limit: 30, windowMs: 60000 },
  { match: ['/api/cart/watch'], name: 'cartwatch', by: 'ip', limit: 60, windowMs: 60000 },
  { match: ['/api/banner/rates', '/api/banner/live'], name: 'adread', by: 'ip', limit: 60, windowMs: 60000 },
  { match: ['/api/market/tokens', '/api/market/trending', '/api/market/movers'], name: 'marketread', by: 'ip', limit: 60, windowMs: 60000 },
  // Live GeckoTerminal calls from a route, site-wide: its free tier counts per
  // IP, and a Worker's IPs are shared, so the cron is meant to do the fetching.
  { match: ['market:refresh'], name: 'marketrefresh', by: 'global', limit: 4, windowMs: 60000 },
  // The key allows 10,000 calls a month and the cron spends about 6,700 of them.
  // Everything a page view can set off shares what is left, and a token nobody
  // has heard of can only use half of it.
  { match: ['market:daily'], name: 'marketdaily', by: 'global', limit: 100, windowMs: 86400000 },
  { match: ['market:stranger'], name: 'marketstranger', by: 'global', limit: 50, windowMs: 86400000 },
  { match: ['/api/market/chart'], name: 'chartread', by: 'ip', limit: 40, windowMs: 60000 },
  { match: ['/api/booking/watch', '/api/banner/watch', '/api/bundle/watch'], name: 'paywatch', by: 'ip', limit: 90, windowMs: 60000 },
  { match: ['/api/swap/quote'], name: 'swapquote', by: 'ip', limit: 90, windowMs: 60000 },
  { match: ['/api/swap/build'], name: 'swapbuild', by: 'ip', limit: 20, windowMs: 60000 },
  // One row per swap somebody actually made, so this only needs to be generous
  // enough for a person swapping quickly, not for anything automated.
  { match: ['/api/swap/pending'], name: 'swappending', by: 'ip', limit: 20, windowMs: 60000 },
  { match: ['/api/swap/tokens', '/api/swap/earned', '/api/swap/top', '/api/swap/traded'], name: 'swapread', by: 'ip', limit: 60, windowMs: 60000 },
  { match: ['/api/swap/search', '/api/swap/prices', '/api/swap/token'], name: 'swaplookup', by: 'ip', limit: 90, windowMs: 60000 },
  { match: ['/api/swap/failed'], name: 'swapfail', by: 'ip', limit: 20, windowMs: 60000 },
  // and all callers together, so rotating addresses cannot fill error_log (L4)
  { match: ['swapfail:all'], name: 'swapfailall', by: 'global', limit: 500, windowMs: 3600000 },
  { match: ['/api/swap/holdings'], name: 'swapholdings', by: 'ip', limit: 30, windowMs: 60000 },
  { match: ['/api/swap/record'], name: 'swaprecord', by: 'ip', limit: 20, windowMs: 60000 },
  { match: ['/api/swap/history'], name: 'swaphistory', by: 'ip', limit: 30, windowMs: 60000 },
  { match: ['/api/swap/leaderboard'], name: 'swapboard', by: 'ip', limit: 30, windowMs: 60000 },
  { match: ['/api/cleanup/scan'], name: 'cleanscan', by: 'ip', limit: 20, windowMs: 60000 },
  // Signing up by email. Sending mail costs money and lands in somebody's
  // inbox, so the per-address cap in MAX_CODES_PER_HOUR matters more than this
  // one - but this stops a single caller working through a list of addresses.
  { match: ['/api/profile/email/start'], name: 'emailstart', by: 'ip', limit: 10, windowMs: 600000 },
  { match: ['/api/profile/email/verify'], name: 'emailverify', by: 'ip', limit: 20, windowMs: 600000 },
  { match: ['/api/wishlist'], name: 'wishlist', by: 'ip', limit: 60, windowMs: 60000 },
  { match: ['/api/wishlist/claim'], name: 'wishclaim', by: 'wallet', limit: 10, windowMs: 60000 },
  // The address form is reached from a link in an email, so it is capped by
  // IP: a guessed claim id should not be worth grinding at.
  { match: ['/api/profile', '/api/profile/avatar', '/api/wishlist/remove', '/api/wishlist/edit'], name: 'profile', by: 'ip', limit: 40, windowMs: 60000 },
  // Each call is a Helius lookup.
  { match: ['/api/profile/nfts'], name: 'profilenfts', by: 'ip', limit: 10, windowMs: 60000 },
  // Every sign-in email together. Rotating IPs gets round the per-IP limit, and
  // mail to strangers costs the domain its reputation.
  { match: ['email:global'], name: 'emailbudget', by: 'global', limit: 100, windowMs: 3600000 },
  { match: ['/api/wishlist/address'], name: 'wishaddr', by: 'ip', limit: 15, windowMs: 600000 },
  { match: ['/api/wishlist/pay'], name: 'wishpay', by: 'wallet', limit: 20, windowMs: 60000 },
  { match: ['/api/wishlist/paid'], name: 'wishpaid', by: 'wallet', limit: 30, windowMs: 60000 },
  { match: ['/api/cleanup/award'], name: 'cleanaward', by: 'wallet', limit: 20, windowMs: 60000 },
  { match: ['/api/swap/award'], name: 'swapaward', by: 'wallet', limit: 30, windowMs: 60000 },
  { match: ['/api/invite'], name: 'inviteread', by: 'wallet', limit: 60, windowMs: 60000 },
  // Launchpad. The name and domain checks are typed into, so they run often;
  // creating a site is once in a creator's life.
  { match: ['/api/launch/slug', '/api/launch/domain'], name: 'launchcheck', by: 'ip', limit: 40, windowMs: 60000 },
  // An invite code is short enough to be worth guessing at, so this is the
  // thing standing between a stranger and somebody else's code.
  { match: ['/api/launch/invite'], name: 'launchinvite', by: 'ip', limit: 8, windowMs: 60000 },
  { match: ['/api/launch/create'], name: 'launchcreate', by: 'ip', limit: 5, windowMs: 3600000 },
  { match: ['/api/launch/features', '/api/site'], name: 'launchread', by: 'ip', limit: 60, windowMs: 60000 },
  // A creator reading and changing their own site. Reading happens on every
  // visit to the dashboard; changing is a deliberate act and far rarer.
  { match: ['/api/site/mine', '/api/site/attention', '/api/site/earnings'], name: 'siteread', by: 'ip', limit: 60, windowMs: 60000 },
  { match: ['/api/site/attention/done', '/api/site/attention/confirm'], name: 'siteattention', by: 'ip', limit: 30, windowMs: 60000 },
  { match: ['/api/site/edit'], name: 'siteedit', by: 'ip', limit: 20, windowMs: 60000 },
  { match: ['/api/site/services', '/api/site/services/remove', '/api/site/products', '/api/site/products/remove', '/api/site/hours'], name: 'siteservices', by: 'ip', limit: 30, windowMs: 60000 },
  // Tighter than the rest of the dashboard: this one moves where money goes.
  { match: ['/api/site/payout', '/api/site/payout/start', '/api/site/payee', '/api/site/payee/start', '/api/site/payee/cancel', '/api/site/pause'], name: 'sitepayout', by: 'ip', limit: 10, windowMs: 60000 },
  // Each check is a DNS lookup out to a resolver, and the button invites
  // impatient clicking while a record propagates.
  { match: ['/api/site/domain', '/api/site/domain/check'], name: 'sitedomain', by: 'ip', limit: 20, windowMs: 60000 },
  // Public: anyone can read a site's announcements without signing in.
  { match: ['/api/announcements'], name: 'announce', by: 'ip', limit: 60, windowMs: 60000 },
  // Reflect. The rate is read on every visit to the tab; building a deposit
  // transaction is a deliberate act and far rarer.
  { match: ['/api/reflect/apy', '/api/reflect/rates', '/api/reflect/quote'], name: 'reflectread', by: 'ip', limit: 60, windowMs: 60000 },
  { match: ['/api/reflect/deposit', '/api/reflect/withdraw'], name: 'reflectwrite', by: 'ip', limit: 20, windowMs: 60000 },
  { match: ['/api/reflect/record', '/api/reflect/history'], name: 'reflectlog', by: 'ip', limit: 30, windowMs: 60000 },
  // A code is 31^4, and guessing one only ever gives a stranger a referee —
  // there is nothing on the other side of this worth brute-forcing. The limit
  // is here so nobody can hammer it anyway.
  { match: ['/api/invite/bind', '/api/invite/claim'], name: 'invitewrite', by: 'wallet', limit: 10, windowMs: 60000 },
  { match: ['/api/banner/hold', '/api/banner/confirm', '/api/banner/creative'], name: 'adwrite', by: 'ip', limit: 12, windowMs: 60000 },
  // A scanned QR: one GET for the label, one POST for the transaction, and a
  // retry or two if the phone's first attempt times out. Counted exactly in
  // D1 rather than at the edge, because it builds a transaction that moves
  // money and a near-enough count is not good enough for that.
  // Per order, not per address: 20 a minute for one order is plenty, while a
  // flat per-IP cap punished everybody behind one address -- an event, a
  // mobile carrier -- for each other's scans, at two requests a scan.
  { match: ['pay:request'], name: 'payrequest', by: 'ip', limit: 20, windowMs: 60000 },
  // And a looser cap on the address itself, so one address still cannot grind
  // through orders without limit.
  { match: ['pay:any'], name: 'payany', by: 'ip', limit: 120, windowMs: 60000 },
  { match: ['/api/leaderboard', '/api/banner/stats'], name: 'read', by: 'ip', limit: 60, windowMs: 60000 },
  { match: ['/api/game/leaderboard', '/api/game/ranked/leaderboard'], name: 'gameboard', by: 'ip', limit: 60, windowMs: 60000 },
  // Each claim is once per period anyway; this only stops anyone hammering it.
  { match: ['/api/game/points', '/api/game/challenge-complete', '/api/game/share-reward', '/api/game/ticket', '/api/game/ranked/me', '/api/game/shop/owned', '/api/game/shop/purchase'], name: 'gameplayer', by: 'wallet', limit: 30, windowMs: 60000 },
  { match: ['/api/banner/event'], name: 'event', by: 'ip', limit: 40, windowMs: 60000 },
  // One view and one click per address per slot per ten minutes count; the
  // rest are answered but not recorded, so a script cannot inflate the stats.
  { match: ['banner:dedupe'], name: 'eventdedupe', by: 'ip', limit: 1, windowMs: 600000 },
  // Fox Points earned in the game wait here to be claimed and approved.
  { match: ['/api/game/pending', '/api/game/pending/claim'], name: 'gamepending', by: 'wallet', limit: 30, windowMs: 60000 },
  { match: ['/api/logout'], name: 'logout', by: 'ip', limit: 20, windowMs: 60000 },
  { match: ['/api/health'], name: 'health', by: 'ip', limit: 30, windowMs: 60000 },
  // Guessing a code is infeasible (32^10), so this is not the thing standing
  // between an attacker and the points — it just stops anyone hammering it.
  { match: ['/api/plushie/redeem'], name: 'plushie', by: 'ip', limit: 10, windowMs: 60000 },
  // The admin surface can settle missions, approve creative and export the whole
  // database. It had no limit at all, so a token could be guessed at unlimited
  // speed. Matched by the synthetic path 'admin:*' below, not by exact route.
  { match: ['admin:*'], name: 'admin', by: 'ip', limit: 5, windowMs: 60000 },
  // A global ceiling on wallet scans. Per-IP limits do nothing against a proxy
  // pool, and each scan costs real Helius credits — if those run out, holder
  // analytics and the Ranger grid stop working for everyone.
  { match: ['scan:global'], name: 'scanbudget', by: 'global', limit: 600, windowMs: 3600000 },
  { match: ['holdings:global'], name: 'holdingsbudget', by: 'global', limit: 1200, windowMs: 3600000 },
  { match: ['/api/collectible'], name: 'collectible', by: 'ip', limit: 30, windowMs: 60000 },
  { match: ['/api/finance/stocks', '/api/finance/stocks/history', '/api/finance/yields'], name: 'finread', by: 'ip', limit: 60, windowMs: 60000 },
  // three Jupiter quotes or a mint read each, so fewer than a plain read
  { match: ['/api/finance/stocks/cost', '/api/finance/token'], name: 'finlookup', by: 'ip', limit: 30, windowMs: 60000 },
  // a Helius parsed-history page is the most expensive read on the site
  { match: ['/api/finance/history'], name: 'finhistory', by: 'ip', limit: 20, windowMs: 60000 },
  { match: ['/api/finance/revenue'], name: 'finrevenue', by: 'ip', limit: 20, windowMs: 60000 },
  { match: ['/api/collectible/claim'], name: 'collectibleclaim', by: 'ip', limit: 10, windowMs: 60000 },
  // Checking whether a stranger holds one costs a DAS call. The answer is
  // remembered per wallet, so this only bites on a flood of fresh addresses —
  // which is exactly the way to burn the Helius credits everything else needs.
  { match: ['collectible:global'], name: 'collectiblebudget', by: 'global', limit: 600, windowMs: 3600000 }
];

/// Compares without leaking where two strings first differ. A plain !== returns
/// as soon as it finds a mismatch, which in principle times differently for a
/// token that shares a prefix with the real one.
function tokenMatches(header, secret) {
  if (!secret) return false;
  const given = String(header || '');
  const want = 'Bearer ' + secret;
  if (given.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= given.charCodeAt(i) ^ want.charCodeAt(i);
  return diff === 0;
}

/// The part of an address that identifies one subscriber. An IPv6 user is
/// handed a whole /64 and can rotate through it freely, so keying on the full
/// address let one person count as billions (security fix 2026-10-29).
function ipKey(ip) {
  const raw = String(ip || 'unknown');
  if (raw.indexOf(':') < 0) return raw;
  // expand a "::" so the first four groups are the real ones
  const halves = raw.toLowerCase().split('::');
  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length > 1 && halves[1] ? halves[1].split(':') : [];
  const groups = halves.length > 1
    ? head.concat(new Array(Math.max(0, 8 - head.length - tail.length)).fill('0'), tail)
    : head;
  return groups.slice(0, 4).map(function (g) { return g.replace(/^0+(?=.)/, ''); }).join(':') + '::/64';
}

/// Limits that guard money, points or a secret refuse when the counter cannot
/// be read, rather than waving everyone through (security fix 2026-10-29).
/// Read-only routes still fail open so a D1 hiccup does not take the site down.
const FAIL_CLOSED = ['marketdaily', 'auth', 'admin', 'flip', 'write', 'mission', 'bookwrite', 'bundlewrite',
  'payrequest', 'payany',
  'pointsbuy', 'bundleredeem', 'bookbrief', 'cartwrite', 'adwrite', 'cleanaward', 'swapaward',
  'swapfail', 'launchinvite', 'launchcreate', 'invitewrite', 'gameplayer', 'plushie',
  'collectibleclaim', 'eventdedupe', 'swapfailall', 'emailstart', 'emailverify', 'emailbudget',
  'wishclaim', 'wishaddr', 'wishpay', 'wishpaid', 'planhold', 'plancode', 'planwrite', 'plancodes',
  'domainsearch', 'domainall', 'domainbuy', 'domainread'];

/// Public reads that cost nothing upstream. These use Cloudflare's counter, so
/// a flood of them writes nothing to D1.
const EDGE_LIMITED = ['read', 'gameboard', 'announce', 'bookread', 'bundleread', 'pointsread',
  'adread', 'marketread', 'launchread', 'wishlist', 'store', 'analytics', 'collection', 'draw',
  'finread', 'swapread', 'swapboard', 'swaphistory', 'health'];

/// Matches the limits declared in wrangler.toml.
function edgeLimiter(env, rule) {
  if (EDGE_LIMITED.indexOf(rule.name) < 0 || rule.windowMs !== 60000) return null;
  return (rule.limit === 60 && env.RL_READ_60) || (rule.limit === 30 && env.RL_READ_30) || null;
}

/// true = over the limit, false = under it, null = no answer, so count in D1.
async function edgeRefused(limiter, key) {
  if (!limiter) return null;
  try { return !(await limiter.limit({ key: key })).success; } catch (e) { return null; }
}

/// Callers already refused in this window, remembered so that carrying on
/// costs them nothing but a 429: no D1 write. Held per database binding.
const refusedKeys = new WeakMap();
const REFUSED_MAX = 5000;

function alreadyRefused(env, key, now) {
  const map = refusedKeys.get(env.DB);
  return !!map && map.get(key) > now;
}

function rememberRefused(env, key, expires, now) {
  let map = refusedKeys.get(env.DB);
  if (!map) { map = new Map(); refusedKeys.set(env.DB, map); }
  if (map.size >= REFUSED_MAX) {
    for (const [k, until] of map) if (until <= now) map.delete(k);
    if (map.size >= REFUSED_MAX) map.clear();
  }
  map.set(key, expires);
}

/// `extra` narrows the key further, for "once per thing per caller" limits.
async function rateLimited(request, env, path, wallet, extra) {
  const rule = RATE_RULES.find(function (r) { return r.match.indexOf(path) >= 0; });
  if (!rule) return false;

  // A global budget has no IP to key on and can be spent from deep inside a
  // request, where the Request object is not to hand.
  const ip = ipKey((request && request.headers.get('CF-Connecting-IP')) || 'unknown');
  const who = rule.by === 'global'
    ? 'all'
    : (rule.by === 'wallet' && wallet) ? 'w:' + wallet : 'i:' + ip;
  const edge = await edgeRefused(edgeLimiter(env, rule), rule.name + ':' + who);
  if (edge !== null) return edge;

  const now = Date.now();
  const window = Math.floor(now / rule.windowMs);
  const key = rule.name + ':' + who + (extra ? ':' + String(extra).slice(0, 80) : '') + ':' + window;
  const expires = (window + 1) * rule.windowMs;
  if (alreadyRefused(env, key, now)) return true;

  try {
    // RETURNING gives the post-increment count from the write itself; a
    // separate SELECT reads a replica and can lag behind, which silently
    // defeated the limit.
    const row = await env.DB.prepare(
      'INSERT INTO rate_limits (k, n, expires) VALUES (?, 1, ?) ' +
      'ON CONFLICT(k) DO UPDATE SET n = n + 1 ' +
      'RETURNING n'
    ).bind(key, expires).first();
    const over = !!row && row.n > rule.limit;
    if (over) rememberRefused(env, key, expires, now);
    return over;
  } catch (e) {
    return FAIL_CLOSED.indexOf(rule.name) >= 0;
  }
}

function tooMany(request, env) {
  // the swap routes also carry a stable code (see swapError); the rest of the
  // site's answers are left exactly as they were
  const body = { error: 'Slow down a moment and try again.' };
  if (isSwapApiPath(request)) body.code = 'RATE_LIMITED';
  return new Response(
    JSON.stringify(body),
    { status: 429, headers: Object.assign({ 'Retry-After': '60' }, corsHeaders(request, env)) }
  );
}

// Expired nonces, sessions and rate-limit windows would otherwise accumulate
// forever. Swept by the half-hourly cron, never by a visitor's request.
async function sweepExpired(env) {
  const now = Date.now();
  try {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM nonces WHERE expires < ?').bind(now),
      env.DB.prepare('DELETE FROM sessions WHERE expires < ?').bind(now),
      env.DB.prepare('DELETE FROM rate_limits WHERE expires < ?').bind(now),
      env.DB.prepare('DELETE FROM profile_sessions WHERE expires < ?').bind(now),
      env.DB.prepare("DELETE FROM market_cache WHERE k >= 'chart:' AND k < 'chart;' AND fetched_at < ?").bind(now - 86400000),
      env.DB.prepare("DELETE FROM market_cache WHERE k >= 'pool:' AND k < 'pool;' AND fetched_at < ?").bind(now - 30 * 86400000),
      // Kept an hour past sending, because the hourly cap per address counts them.
      env.DB.prepare('DELETE FROM email_codes WHERE created_at < ?').bind(now - 2 * 3600000)
    ]);
  } catch (e) { /* housekeeping only */ }
}


// An abandoned checkout must not hold a slot hostage. For the ad slot this
// matters even more: the next campaign starts when the last held or paid one
// ends, so one abandoned four-week hold would push every later advertiser back
// four weeks, for good. Baskets and bundles are retired with their lines.
const HOLD_TABLES = ['bookings', 'banner_bookings', 'cart_groups', 'bundles', 'point_purchases'];
const HOLD_SWEEP_MS = 30000;
const HOLD_PATHS = /^\/api\/(booking|banner|bundle|cart|points|admin|pay)\//;
const lastHoldSweep = new WeakMap();

async function expireHolds(env) {
  const now = Date.now();
  lastHoldSweep.set(env.DB, now);
  await Promise.all(HOLD_TABLES.map(function (table) {
    return env.DB.prepare(
      'UPDATE ' + table + " SET status = 'expired' WHERE status = 'held' AND hold_until < ?"
    ).bind(now).run().catch(function () {});
  }));
}

/// Only the routes that read holds need them current, and twice a minute is
/// plenty. The cron covers the rest. This used to run on every request.
async function expireHoldsIfDue(env, path) {
  if (!HOLD_PATHS.test(path)) return;
  if (Date.now() - (lastHoldSweep.get(env.DB) || 0) < HOLD_SWEEP_MS) return;
  await expireHolds(env);
}

// ── OPERATIONS ──
// Errors were previously swallowed into a 500 with no record, so a fault only
// surfaced if someone happened to mention it. They are now recorded, and a
// scheduled check reports failures rather than waiting to be noticed.
async function logError(env, route, message) {
  try {
    await env.DB.prepare('INSERT INTO error_log (ts, route, message) VALUES (?, ?, ?)')
      .bind(Date.now(), String(route).slice(0, 120), String(message).slice(0, 500)).run();
  } catch (e) { /* logging must never itself break a request */ }
}

/// The customer's line in an alert, or a note that they are not mine to pass on.
///
/// Every alert goes to one Telegram chat -- this site's -- so a row booked on
/// a creator's site must never carry the name, the contact or anything the
/// customer wrote. Knowing a sale happened on the platform is a different
/// thing from being handed somebody else's customer.
///
/// It is one function on purpose. Six alerts built this line by hand and
/// three of them leaked; written out again, a seventh would have leaked too.
/// Anything with a site_slug goes through here.
function customerLine(row) {
  if (!row) return '';
  if (row.site_slug) return '\non ' + row.site_slug + ' — their customer, so no details here';
  // The column was not selected, so whose customer this is cannot be known.
  // Fail closed: a query that forgets site_slug must not become a leak, which
  // is exactly how /api/booking/brief leaked.
  if (row.site_slug === undefined) return '\n(cannot tell whose customer this is — details withheld)';
  return '\n' + (row.name || 'no name given') + ' · ' + (row.contact || 'no contact given');
}

/// Optional: set TELEGRAM_ALERT_TOKEN and TELEGRAM_ALERT_CHAT and failures get
/// pushed to Telegram. Without them everything still records, just silently.
/// Returns whether the message actually went out. Nothing is thrown either
/// way -- an alert failing must not take a payment down with it -- but
/// alertOnce needs to tell "said already" from "never said at all".
async function alert(env, text) {
  if (!env.TELEGRAM_ALERT_TOKEN || !env.TELEGRAM_ALERT_CHAT) return false;
  try {
    const res = await fetch('https://api.telegram.org/bot' + env.TELEGRAM_ALERT_TOKEN + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TELEGRAM_ALERT_CHAT, text: text.slice(0, 3500) })
    });
    return !!(res && res.ok);
  } catch (e) { /* an alert failing must not cascade */ }
  return false;
}

/// The same alert, said once per subject however many times it happens.
///
/// For things a poll or a half-hourly sweep reaches over and over: without
/// this, one order that cannot be finished sent an identical message every few
/// seconds and buried everything worth reading.
///
/// The marker lives in the database, so it holds across requests and deploys,
/// and the insert is the lock -- only the request that writes the row sends
/// anything. It does not expire: the point is to say it once.
async function alertOnce(env, key, text) {
  let claimed = false;
  try {
    const first = await env.DB.prepare(
      "INSERT INTO kv_cache (k, n, ts) VALUES ('alert:' || ?, 1, ?) ON CONFLICT(k) DO NOTHING"
    ).bind(key, Date.now()).run();
    if (first && first.meta && first.meta.changes === 0) return;
    claimed = true;
  } catch (e) {
    // If the marker cannot be written, say it anyway. A repeated alert is a
    // nuisance; a silent one is the thing this is for.
  }
  const sent = await alert(env, text);
  // The marker is written FIRST, so that two requests arriving together do not
  // both send -- which means a send that then fails would have been marked as
  // said and never tried again. Taking the marker back makes the next attempt
  // say it. Worst case it is said twice; the alternative is never.
  if (claimed && !sent) {
    try {
      await env.DB.prepare("DELETE FROM kv_cache WHERE k = 'alert:' || ?").bind(key).run();
    } catch (e) { /* nothing more to do: the next attempt simply stays quiet */ }
  }
}

const REQUIRED_SETTINGS = ['HELIUS_API_KEY', 'JUPITER_API_KEY', 'ADMIN_TOKEN', 'TREASURY_WALLET', 'ALLOWED_ORIGINS'];

let publicHealth = null;   // { at, ok, env } — see /api/health
async function healthCheck(env) {
  const detail = {};
  let ok = true;

  // A missing secret used to be skipped here, so health said ok while every
  // Helius-backed route quietly returned nothing. Names only, never values.
  const missing = REQUIRED_SETTINGS.filter((k) => !env[k]);
  if (missing.length) { ok = false; detail.missing = missing; }

  try {
    const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM players').first();
    detail.players = r ? r.n : 0;
  } catch (e) { ok = false; detail.db = 'FAIL: ' + e.message; }

  if (env.HELIUS_API_KEY) {
    try {
      const res = await fetch('https://mainnet.helius-rpc.com/?api-key=' + env.HELIUS_API_KEY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 'h', method: 'getHealth' })
      });
      detail.helius = res.status;
      if (!res.ok) ok = false;
    } catch (e) { ok = false; detail.helius = 'FAIL: ' + e.message; }
  }

  try {
    const since = Date.now() - 3600000;
    // Client-reported swap failures are anyone's to send, so they do not count
    // towards an outage (security fix 2026-10-29, L4): a flood of them used to
    // trip the threshold and page the owner for nothing. Nor does the shop feed:
    // store.fun only answers its own website, so the page runs on kept numbers
    // and nothing is down. It has its own line in the detail below.
    const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM error_log WHERE ts > ? " +
      "AND route IS NOT 'swap.client' AND route IS NOT 'store.feed'").bind(since).first();
    detail.errorsLastHour = r ? r.n : 0;
    if (detail.errorsLastHour > 25) ok = false;
    const shop = await env.DB.prepare("SELECT 1 FROM error_log WHERE ts > ? AND route = 'store.feed' LIMIT 1")
      .bind(Date.now() - 86400000).first();
    detail.shopFeed = shop ? 'refused, using kept numbers' : 'ok';
  } catch (e) { /* already covered by the db check */ }

  // Reported but never fails the check: bookings work perfectly well without a
  // calendar, they just do not appear on one. Worth seeing at a glance, because
  // "the booking never reached my calendar" and "the calendar is not set up"
  // look identical from outside.
  detail.calendar = gcalConfigured(env) ? 'configured' : 'off';

  return { ok, detail };
}


// ── MISSIONS ──
// A mission runs for a fiscal quarter. Holders join whenever they like; weight
// is earned per Ranger per day locked inside the quarter, so joining late costs
// you tickets rather than locking you out. Longer and more Rangers both raise
// weight, which is what decides both the guaranteed reward and the draw odds.
// Bumped on every deploy so /api/health says which build is actually live.
const BUILD = 'a-session-knows-where-it-was-made-2026-12-25';

// The routes that sit behind the session gate (see I11 in the router).
const SESSION_ROUTES = new Set([
  '/api/logout', '/api/me', '/api/claim', '/api/visit', '/api/mission', '/api/mission/claim',
  '/api/flip', '/api/flip/stats', '/api/swap/points', '/api/swap/award', '/api/cleanup/award',
  '/api/invite', '/api/invite/bind', '/api/invite/claim', '/api/rangers', '/api/stake',
  '/api/unstake', '/api/plushie/redeem',
]);

const TICKETS_PER_RANGER_DAY = 1;
// Missions launch with Season 1 on 1 April 2027. Until then the card shows the
// rules and a countdown rather than a quarter nobody could have entered from
// the start. Staking stays open throughout; only the draw waits.
const FIRST_MISSION_ID = '2027-Q2';

// A mission is still a calendar quarter underneath — that is what the ids,
// the streaks and the previous-quarter maths all run on. The name is only
// what it is called on the page, because "Season 1" means something to a
// member and "Q2 2027" is an accounting period.
const MISSION_NAMES = { '2027-Q2': 'Season 1' };

function missionLabel(id, fallback) {
  return MISSION_NAMES[id] || fallback;
}
const STREAK_MULTIPLIERS = [1, 1.5, 2];   // 1st, 2nd, 3rd+ consecutive quarter

/// Calendar quarters. If the fiscal year ever differs from the calendar year,
/// this is the single place to change it.
function quarterFor(ts) {
  const d = new Date(ts);
  const y = d.getUTCFullYear();
  const q = Math.floor(d.getUTCMonth() / 3);
  const id = y + '-Q' + (q + 1);
  return {
    id: id,
    label: missionLabel(id, 'Q' + (q + 1) + ' ' + y),
    starts: Date.UTC(y, q * 3, 1),
    ends: Date.UTC(y, q * 3 + 3, 1) - 1
  };
}

function quarterById(id) {
  const [y, q] = id.split('-Q').map(Number);
  return {
    id: id,
    label: missionLabel(id, 'Q' + q + ' ' + y),
    starts: Date.UTC(y, (q - 1) * 3, 1),
    ends: Date.UTC(y, q * 3, 1) - 1
  };
}

function previousQuarterId(id) {
  const [y, q] = id.split('-Q').map(Number);
  return q === 1 ? (y - 1) + '-Q4' : y + '-Q' + (q - 1);
}

async function currentMission(env) {
  const first = quarterById(FIRST_MISSION_ID);
  const q = Date.now() < first.starts ? first : quarterFor(Date.now());
  let row = await env.DB.prepare('SELECT * FROM missions WHERE id = ?').bind(q.id).first();
  if (!row) {
    await env.DB.prepare(
      'INSERT INTO missions (id, label, starts, ends, status) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING'
    ).bind(q.id, q.label, q.starts, q.ends, Date.now() < q.starts ? 'upcoming' : 'open').run();
    row = await env.DB.prepare('SELECT * FROM missions WHERE id = ?').bind(q.id).first();
  }
  // a mission that has not started yet reports as upcoming whatever the row says
  if (Date.now() < row.starts) row.status = 'upcoming';
  return row;
}

/// How many consecutive quarters this wallet has completed, ending with the one
/// before the mission given. Used to pick the streak multiplier.
async function streakFor(env, wallet, missionId) {
  let streak = 0;
  let id = previousQuarterId(missionId);
  for (let i = 0; i < 12; i++) { // three years is plenty of lookback
    const row = await env.DB.prepare(
      'SELECT tickets FROM mission_results WHERE mission_id = ? AND wallet = ?'
    ).bind(id, wallet).first();
    if (!row || row.tickets <= 0) break;
    streak++;
    id = previousQuarterId(id);
  }
  return streak;
}

function multiplierFor(streak) {
  return STREAK_MULTIPLIERS[Math.min(streak, STREAK_MULTIPLIERS.length - 1)];
}

/// Live standing, computed from the stake records rather than stored, so it is
/// always current and cannot drift out of sync with what is actually locked.
async function missionStanding(env, wallet, mission) {
  const now = Date.now();
  const windowEnd = Math.min(now, mission.ends);
  const rows = await env.DB.prepare(
    'SELECT mint, since FROM staked_nfts WHERE wallet = ?'
  ).bind(wallet).all();
  const staked = rows.results || [];

  let rangerDays = 0;
  for (const nft of staked) {
    const from = Math.max(nft.since, mission.starts);
    if (windowEnd <= from) continue;
    rangerDays += (windowEnd - from) / DAY_MS;
  }

  const streak = await streakFor(env, wallet, mission.id);
  const multiplier = multiplierFor(streak);
  const tickets = Math.floor(rangerDays * TICKETS_PER_RANGER_DAY * multiplier);

  // what the same lock would be worth if held to the end of the quarter
  let projectedDays = 0;
  for (const nft of staked) {
    const from = Math.max(nft.since, mission.starts);
    if (mission.ends <= from) continue;
    projectedDays += (mission.ends - from) / DAY_MS;
  }

  return {
    missionId: mission.id,
    label: mission.label,
    starts: mission.starts,
    ends: mission.ends,
    status: mission.status,
    sponsor: mission.sponsor || null,
    prize: mission.prize || null,
    rangers: staked.length,
    rangerDays: Math.floor(rangerDays),
    streak: streak,
    multiplier: multiplier,
    tickets: tickets,
    projectedTickets: Math.round(projectedDays * TICKETS_PER_RANGER_DAY * multiplier),
    missionDays: Math.round((mission.ends - mission.starts) / DAY_MS),
    daysLeft: Math.max(0, Math.ceil((mission.ends - now) / DAY_MS)),
    opensIn: now < mission.starts ? Math.ceil((mission.starts - now) / DAY_MS) : 0
  };
}


// ── THE DRAW ────────────────────────────────────────────────────────────────
// Split between chain and server so it stays cheap without becoming a
// "trust me". The entry list is hashed and committed on-chain before any
// randomness exists; the randomness is written on-chain exactly once; the
// selection below is pure arithmetic over those two published values. Anyone
// can re-run it and get the same winners.

const DRAW_PROGRAM_ID = '8BqrCR3hdX6o1P3tnEjX5xuV9FbTJLU2F8aNBNF5XvCp';

function hex(bytes) {
  return Array.from(new Uint8Array(bytes)).map(function (b) {
    return b.toString(16).padStart(2, '0');
  }).join('');
}

function unhex(s) {
  const clean = String(s || '').replace(/^0x/, '');
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.substr(i * 2, 2), 16);
  return out;
}

async function sha256(bytes) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
}

/// One line per entrant, `wallet:entries`, ordered by wallet. Deterministic
/// and diffable — the published file and the hashed bytes are the same thing.
function canonicalSnapshot(entries) {
  return entries
    .slice()
    .sort(function (a, b) { return a.wallet < b.wallet ? -1 : a.wallet > b.wallet ? 1 : 0; })
    .map(function (e) { return e.wallet + ':' + e.tickets; })
    .join('\n');
}

/// Winners, without replacement. Draw n hashes randomness with the draw index;
/// the result picks a point in the cumulative entry range. A wallet already
/// drawn is skipped and the next index tried, so more entries means more
/// chances but never two prizes for the same wallet.
function selectWinners(randomnessHex, snapshotText, winnerCount) {
  const entries = snapshotText.split('\n').filter(Boolean).map(function (line) {
    const at = line.lastIndexOf(':');
    return { wallet: line.slice(0, at), tickets: Number(line.slice(at + 1)) };
  });

  let total = 0;
  const cumulative = entries.map(function (e) { return (total += e.tickets); });
  if (total <= 0) return [];

  const rnd = unhex(randomnessHex);
  const winners = [];
  const taken = new Set();
  const maxDraws = Math.min(4096, entries.length * 64 + winnerCount * 64);

  for (let draw = 0; draw < maxDraws && winners.length < winnerCount && taken.size < entries.length; draw++) {
    const seed = new Uint8Array(rnd.length + 4);
    seed.set(rnd, 0);
    new DataView(seed.buffer).setUint32(rnd.length, draw, false);
    // synchronous hash so the whole selection stays a pure function
    const pick = fnvPick(seed, total);

    let lo = 0, hi = cumulative.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (pick < cumulative[mid]) hi = mid; else lo = mid + 1;
    }
    const chosen = entries[lo];
    if (taken.has(chosen.wallet)) continue;
    taken.add(chosen.wallet);
    winners.push({ rank: winners.length + 1, wallet: chosen.wallet, tickets: chosen.tickets, draw: draw });
  }
  return winners;
}

/// 128-bit FNV-1a over the seed, reduced into the entry range. Chosen over
/// SHA-256 here only because it is synchronous and trivial to reimplement in
/// any language — the unpredictability comes from the VRF, not from this.
function fnvPick(seed, total) {
  let h = 0x6c62272e07bb0142n;
  const prime = 0x100000001b3n;
  const mask = 0xffffffffffffffffn;
  for (let i = 0; i < seed.length; i++) {
    h ^= BigInt(seed[i]);
    h = (h * prime) & mask;
  }
  // fold once more so single-byte changes propagate across the whole word
  h ^= h >> 33n;
  h = (h * prime) & mask;
  return Number(h % BigInt(total));
}

/// Build the entry list for a mission from the settled results.
async function drawSnapshot(env, missionId) {
  const rows = await env.DB.prepare(
    'SELECT wallet, tickets FROM mission_results WHERE mission_id = ? AND tickets > 0'
  ).bind(missionId).all();
  const entries = (rows.results || []).map(function (r) {
    return { wallet: r.wallet, tickets: r.tickets };
  });
  const text = canonicalSnapshot(entries);
  const hash = hex(await sha256(new TextEncoder().encode(text)));
  const total = entries.reduce(function (s, e) { return s + e.tickets; }, 0);
  return { entries: entries, text: text, hash: hash, total: total };
}


// ── HOLDER ANALYTICS ────────────────────────────────────────────────────────
// Snapshotted on a cron rather than computed per request: a hundred visitors
// then cost the same one DAS call as a single visitor, which matters on a
// free tier capped at 2 DAS requests a second.

const ME_SYMBOL = 'moonrangers';
// The plushie's numbers used to be typed into the page by hand, so the first sale
// made them wrong. store.fun renders its shop in the browser; this is the feed it
// reads, and it needs no key.
const STORE_FEED = 'https://api.store.fun/api/v1/public/collections/quicks/full';
const STORE_PRODUCT = 'quicks-plushie';

// What to say about the plushie when store.fun will not answer.
//
// On 2026-10-17 their API began refusing anything that is not a browser —
// "This API only accepts requests from the website", 403 — and a Worker calls
// it server to server with no browser headers, so the whole card went to
// "stock unavailable" while the plushie was plainly in stock. Sending an
// Origin, a Referer and a browser User-Agent all still get 403.
//
// Checked again on 2026-12-24, and the earlier note was too hopeful about why.
// The same 403 comes back from a laptop on a home connection sending full
// browser headers, so it is neither our server headers nor a Worker IP being
// blocked: they are gating on something the site's own page holds that we
// cannot send. There is nothing to satisfy from here, and no header worth
// trying next.
//
// The numbers below were read off store.fun's own product page on 2026-12-24
// and are MAINTAINED BY HAND. `saleEnded` is the one that matters: the run is
// CLOSED with 92 of 100 unsold, so a page that offers it for sale is wrong
// about the only fact a shopper acts on. The old note here said the worst this
// could do was show a count a little behind; that was not the worst, and this
// is what it looked like. Re-read the page when you touch this, and delete the
// whole fallback the moment the feed works again.
const STORE_FALLBACK = {
  name: 'quicks Plushie',
  priceUsdc: 40,
  quantity: 100,
  sold: 8,
  saleEnded: true
};

function shapeProduct(name, priceUsdc, quantity, sold, saleEnded) {
  quantity = Number(quantity) || 0;
  sold = Number(sold) || 0;
  return {
    name: name || null,
    priceUsdc: Number(priceUsdc) || null,
    quantity: quantity,
    sold: sold,
    available: Math.max(0, quantity - sold),
    // Two different facts that a page has to word differently. Sold out means
    // there is nothing left. A closed sale can have most of the run still
    // sitting there and simply cannot be bought — calling that "Sold out"
    // tells a shopper the opposite of what is true about the stock, and
    // calling it available tells them the opposite of what is true about
    // buying. soldOut keeps its old meaning for callers that only ask "can
    // this be bought", which is why a closed sale still sets it.
    saleEnded: !!saleEnded,
    soldOut: !!saleEnded || (quantity > 0 && sold >= quantity)
  };
}

/// The plushie, from store.fun when it will answer and from the hand-kept
/// numbers above when it will not. Never throws and never returns null: a feed
/// this site does not control must not be able to empty the shop.
///
/// `live` says which it was, so the caller can log a feed that is still down
/// without the page having to care.
async function storeProduct() {
  try {
    const res = await fetch(STORE_FEED, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error('store ' + res.status);
    const body = await res.json();
    const list = (body && body.data && body.data.products) || [];
    const p = list.find(function (x) { return x.slug === STORE_PRODUCT; }) || list[0];
    if (!p) throw new Error('store feed has no products');
    const out = shapeProduct(p.name, p.price, p.quantity, p.sales_count, p.sale_ended);
    out.live = true;
    return out;
  } catch (e) {
    const out = shapeProduct(STORE_FALLBACK.name, STORE_FALLBACK.priceUsdc,
      STORE_FALLBACK.quantity, STORE_FALLBACK.sold, STORE_FALLBACK.saleEnded);
    out.live = false;
    out.why = (e && e.message) || 'store feed unavailable';
    return out;
  }
}
/// A creator's own shop.
///
/// This site's shop is one product from store.fun's feed; a creator's is the
/// rows they have listed. There is no fallback to mine, deliberately: a
/// creator who has listed nothing has an empty shop, rather than a shop full
/// of my plushies pointing at my checkout.
async function siteProducts(env, site) {
  if (!site) return [];
  const got = await env.DB.prepare(
    'SELECT ref, name, price_usdc, url, image, quantity, sold FROM site_products ' +
    'WHERE site_slug = ? AND active = 1 ORDER BY sort, created_at'
  ).bind(site).all();
  return (got.results || []).map(function (r) {
    const q = r.quantity === null || r.quantity === undefined ? null : Number(r.quantity);
    // No count is published, and this is why: buying happens on the creator's
    // own linked site, so nothing here ever learns that something sold. A
    // number we cannot maintain would say "3 left" forever, including after
    // the last one went -- a shopper would be reading a promise nobody is
    // keeping. The creator marks a thing gone by setting its quantity to 0,
    // which is the only stock fact this side actually knows.
    //
    // When a real checkout exists, sold becomes a count of what happened here
    // and the number can come back.
    return {
      ref: r.ref, name: r.name, priceUsdc: r.price_usdc,
      url: r.url || null, image: r.image || null,
      soldOut: q !== null && q <= 0,
      // Where the money actually changes hands, so a page never implies we
      // take it.
      paidOn: 'the linked site'
    };
  });
}

/// What a creator may call a product. Same rule as a service's short name, so
/// a link made from one reads like a link made from the other.
function productProblem(body) {
  const ref = String((body && body.ref) || '').trim().toLowerCase();
  const bad = serviceRefProblem(ref);
  if (bad) return bad;
  if (!String((body && body.name) || '').trim()) return 'give it a name people will read';
  const price = Number(body && body.price);
  if (!isFinite(price) || price <= 0) return 'give it a price';
  if (price > 100000) return 'that price is too high to list here';
  if (body.url !== undefined && body.url !== null && body.url !== '' &&
      !/^https:\/\/[^\s]+$/i.test(String(body.url))) {
    return 'the link where it is bought must be https';
  }
  // Same rule as an avatar: an https picture or one sent directly, never SVG.
  const badImage = avatarProblem(String((body && body.image) || '').trim());
  if (badImage) return badImage;
  if (body.quantity !== undefined && body.quantity !== null && body.quantity !== '') {
    const q = Number(body.quantity);
    if (!isFinite(q) || q < 0 || q > 1000000) return 'that is not a number of items';
  }
  return null;
}

const PRODUCT_MAX_PER_SITE = 60;

// Bucket edges for a 436-piece collection. Whale is deliberately reachable —
// the point is to show the shape of the holder base, not to flatter anyone.
const WHALE_MIN = 10;
const MID_MIN = 3;

async function fetchAllOwners(env) {
  if (!env.HELIUS_API_KEY) return null;
  const owners = [];
  for (let page = 1; page <= 10; page++) {
    const res = await fetch('https://mainnet.helius-rpc.com/?api-key=' + env.HELIUS_API_KEY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0', id: 'a', method: 'searchAssets',
        params: {
          grouping: ['collection', env.MOON_RANGERS_COLLECTION],
          burnt: false,
          page: page, limit: 1000
        }
      })
    });
    if (!res.ok) throw new Error('das ' + res.status);
    const data = await res.json();
    if (data.error) throw new Error(data.error.message || 'das error');
    const items = (data.result && data.result.items) || [];
    for (const it of items) {
      const o = it.ownership && it.ownership.owner;
      if (o) owners.push(o);
    }
    if (items.length < 1000) break;
  }
  return owners;
}

/// Every living Ranger with its art, traits and rarity rank. Rarity is the usual
/// sum of 1/frequency across traits: the fewer Rangers share a trait, the more it
/// is worth. Read once and cached, because it is one heavy call for 219 pieces.
async function collectionData(env) {
  const res = await fetch('https://mainnet.helius-rpc.com/?api-key=' + env.HELIUS_API_KEY, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0', id: 'c', method: 'searchAssets',
      params: { grouping: ['collection', env.MOON_RANGERS_COLLECTION], burnt: false, page: 1, limit: 1000 }
    })
  });
  if (!res.ok) throw new Error('das ' + res.status);
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || 'das error');
  const items = (data.result && data.result.items) || [];

  const counts = {};       // trait type → value → how many Rangers have it
  const rangers = items.map(function (it) {
    const meta = (it.content && it.content.metadata) || {};
    const traits = {};
    for (const a of meta.attributes || []) {
      if (!a || !a.trait_type || a.value === undefined || a.value === null || a.value === '') continue;
      const type = String(a.trait_type), value = String(a.value);
      traits[type] = value;
      counts[type] = counts[type] || {};
      counts[type][value] = (counts[type][value] || 0) + 1;
    }
    const files = (it.content && it.content.files) || [];
    const links = (it.content && it.content.links) || {};
    return {
      mint: it.id,
      name: meta.name || '',
      image: (files[0] && files[0].cdn_uri) || links.image || (files[0] && files[0].uri) || null,
      // the CDN copy 404s for a few pieces, so the original comes along too
      imageAlt: links.image || (files[0] && files[0].uri) || null,
      traits: traits
    };
  });

  const total = rangers.length;
  for (const r of rangers) {
    let score = 0;
    for (const type of Object.keys(r.traits)) {
      const n = counts[type][r.traits[type]] || 1;
      score += total / n;
    }
    r.score = Math.round(score * 100) / 100;
  }
  const ranked = rangers.slice().sort(function (a, b) { return b.score - a.score; });
  ranked.forEach(function (r, i) { r.rank = i + 1; });

  return { total: total, traits: counts, rangers: rangers };
}

/// How many were ever minted, burned ones included. DAS reports `total` as the
/// size of the page it just returned, not the size of the collection — asking for
/// one asset and reading `total` said the collection had one piece in it, which
/// is exactly what went out on the page.
async function countMinted(env) {
  let n = 0;
  for (let page = 1; page <= 10; page++) {
    const res = await rpcCall(env, 'searchAssets', {
      grouping: ['collection', env.MOON_RANGERS_COLLECTION], page: page, limit: 1000
    });
    const items = (res && res.items) || [];
    n += items.length;
    if (items.length < 1000) break;
  }
  return n;
}

async function fetchFloor() {
  let res = await fetch('https://api-mainnet.magiceden.dev/v2/collections/' + ME_SYMBOL + '/stats', {
    headers: { 'Accept': 'application/json' }
  });
  if (res.status === 429) {
    await new Promise(function (r) { setTimeout(r, 2000); });
    res = await fetch('https://api-mainnet.magiceden.dev/v2/collections/' + ME_SYMBOL + '/stats', {
      headers: { 'Accept': 'application/json' }
    });
  }
  if (!res.ok) throw new Error('me ' + res.status);
  const s = await res.json();
  if (!s || typeof s.floorPrice !== 'number') return null;
  return { floor: s.floorPrice, listed: s.listedCount || 0, volume7d: s.volume7d || 0 };
}

/// The last sales, as the marketplace reports them. Bids and listings are left
/// out: a sale is the only number that says what someone actually paid.
async function recentSales(env, limit) {
  const res = await fetch('https://api-mainnet.magiceden.dev/v2/collections/' + ME_SYMBOL +
    '/activities?offset=0&limit=100', { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error('me ' + res.status);
  const rows = await res.json();
  if (!Array.isArray(rows)) return [];
  const names = {};
  try {
    const col = await collectionData(env);
    for (const r of col.rangers) names[r.mint] = r.name;
  } catch (e) { /* a sale without a name is still a sale */ }
  return rows
    .filter(function (a) { return a.type === 'buyNow' && a.price > 0; })
    .slice(0, limit)
    .map(function (a) {
      return {
        mint: a.tokenMint,
        name: names[a.tokenMint] || null,
        sol: Math.round(a.price * 1000) / 1000,
        ts: (a.blockTime || 0) * 1000,
        buyer: a.buyer || null,
        seller: a.seller || null
      };
    });
}

/// One pass: who holds what, and what the market says. Either half can fail
/// without taking the other down — a missing floor is better than a blank tab.
async function refreshAnalytics(env) {
  const now = Date.now();
  const out = { holders: null, floor: null };

  try {
    const owners = await fetchAllOwners(env);
    if (owners && owners.length) {
      const counts = new Map();
      for (const o of owners) counts.set(o, (counts.get(o) || 0) + 1);

      let whales = 0, mid = 0, small = 0;
      for (const n of counts.values()) {
        if (n >= WHALE_MIN) whales++;
        else if (n >= MID_MIN) mid++;
        else small++;
      }
      const sorted = Array.from(counts.values()).sort(function (a, b) { return b - a; });
      const top10 = sorted.slice(0, 10).reduce(function (s, n) { return s + n; }, 0);
      const top10Pct = Math.round((top10 / owners.length) * 1000) / 10;

      await env.DB.prepare(
        'INSERT INTO holder_snapshots (taken_at, holders, supply, whales, mid, small, top10_pct) ' +
        'VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).bind(now, counts.size, owners.length, whales, mid, small, top10Pct).run();

      // positions are a replace-in-place mirror, kept for wallet lookup and rank
      const entries = Array.from(counts.entries());
      const batch = [];
      for (const [wallet, count] of entries) {
        batch.push(env.DB.prepare(
          'INSERT INTO holder_positions (wallet, count, first_seen, updated_at) VALUES (?, ?, ?, ?) ' +
          'ON CONFLICT(wallet) DO UPDATE SET count = excluded.count, updated_at = excluded.updated_at'
        ).bind(wallet, count, now, now));
      }
      for (let i = 0; i < batch.length; i += 50) await env.DB.batch(batch.slice(i, i + 50));
      // wallets that sold out entirely since the last run
      await env.DB.prepare('DELETE FROM holder_positions WHERE updated_at < ?').bind(now).run();

      out.holders = { holders: counts.size, supply: owners.length };

      // what the collection has been through: minted once, some burned since
      try {
        const col = await collectionData(env);
        const named = col.rangers.filter(function (r) { return r.name; }).length;
        const minted = await countMinted(env);
        const put = env.DB.prepare(
          'INSERT INTO kv_cache (k, n, ts) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET n = excluded.n, ts = excluded.ts'
        );
        await env.DB.batch([
          put.bind('minted', minted, now),
          put.bind('named', named, now)
        ]);
      } catch (e) {
        await logError(env, 'analytics.collection', (e && e.message) || e);
      }
    }
  } catch (e) {
    await logError(env, 'analytics.holders', (e && e.message) || e);
  }

  try {
    const f = await fetchFloor();
    if (f) {
      await env.DB.prepare(
        'INSERT INTO floor_snapshots (taken_at, source, floor_lamports, listed, volume_7d) VALUES (?, ?, ?, ?, ?)'
      ).bind(now, 'magiceden', f.floor, f.listed, f.volume7d).run();
      out.floor = f;
    }
  } catch (e) {
    await logError(env, 'analytics.floor', (e && e.message) || e);
  }

  // a year of history is plenty and keeps the table small
  await env.DB.prepare('DELETE FROM holder_snapshots WHERE taken_at < ?').bind(now - 365 * 86400000).run();
  await env.DB.prepare('DELETE FROM floor_snapshots WHERE taken_at < ?').bind(now - 365 * 86400000).run();
  return out;
}

/// Nearest reading at or before a moment, for the change figures.
async function floorAt(env, ts) {
  const row = await env.DB.prepare(
    'SELECT floor_lamports FROM floor_snapshots WHERE taken_at <= ? ORDER BY taken_at DESC LIMIT 1'
  ).bind(ts).first();
  return row ? row.floor_lamports : null;
}

async function analyticsPayload(env) {
  const now = Date.now();

  const hs = await env.DB.prepare(
    'SELECT * FROM holder_snapshots ORDER BY taken_at DESC LIMIT 1'
  ).first();
  const fs = await env.DB.prepare(
    'SELECT * FROM floor_snapshots ORDER BY taken_at DESC LIMIT 1'
  ).first();

  const day = await floorAt(env, now - 86400000);
  const week = await floorAt(env, now - 7 * 86400000);
  const pct = function (from, to) {
    if (!from || !to) return null;
    return Math.round(((to - from) / from) * 1000) / 10;
  };

  // one point a day keeps the chart honest without shipping every snapshot
  const series = await env.DB.prepare(
    'SELECT MIN(taken_at) AS t, floor_lamports AS floor FROM floor_snapshots ' +
    'WHERE taken_at > ? GROUP BY date(taken_at / 1000, \'unixepoch\') ORDER BY t'
  ).bind(now - 90 * 86400000).all();

  const firstFloor = await env.DB.prepare('SELECT MIN(taken_at) AS t FROM floor_snapshots').first();

  // the same one-a-day treatment for the holder count, which was being stored
  // for a year and never shown
  const holderSeries = await env.DB.prepare(
    'SELECT MIN(taken_at) AS t, holders FROM holder_snapshots ' +
    'WHERE taken_at > ? GROUP BY date(taken_at / 1000, \'unixepoch\') ORDER BY t'
  ).bind(now - 90 * 86400000).all();
  const firstHolders = await env.DB.prepare('SELECT MIN(taken_at) AS t FROM holder_snapshots').first();
  const countOf = async function (k) {
    const row = await env.DB.prepare('SELECT n FROM kv_cache WHERE k = ?').bind(k).first();
    return row ? row.n : null;
  };
  const minted = await countOf('minted');
  const named = await countOf('named');

  // who is actually taking part, rather than just holding
  const staking = await env.DB.prepare(
    'SELECT COUNT(DISTINCT wallet) AS wallets, COUNT(*) AS rangers FROM staked_nfts'
  ).first();
  const top = await env.DB.prepare(
    'SELECT wallet, COUNT(*) AS rangers, MIN(since) AS since FROM staked_nfts ' +
    'GROUP BY wallet ORDER BY rangers DESC, since ASC LIMIT 10'
  ).all();

  const holders = hs ? hs.holders : 0;
  const stakingWallets = (staking && staking.wallets) || 0;

  return {
    holders: hs ? {
      total: hs.holders,
      supply: hs.supply,
      whales: hs.whales,
      mid: hs.mid,
      small: hs.small,
      top10Pct: hs.top10_pct,
      avg: hs.holders ? Math.round((hs.supply / hs.holders) * 100) / 100 : 0,
      updatedAt: hs.taken_at,
      collectingSince: firstHolders ? firstHolders.t : null,
      history: (holderSeries.results || []).map(function (r) { return { t: r.t, n: r.holders }; })
    } : null,
    collection: hs ? {
      minted: minted,
      burned: minted ? minted - hs.supply : null,
      alive: hs.supply,
      named: named
    } : null,
    floor: fs ? {
      lamports: fs.floor_lamports,
      sol: Math.round((fs.floor_lamports / 1e9) * 1000) / 1000,
      listed: fs.listed,
      volume7d: fs.volume_7d,
      change24h: pct(day, fs.floor_lamports),
      change7d: pct(week, fs.floor_lamports),
      source: fs.source,
      updatedAt: fs.taken_at,
      collectingSince: firstFloor ? firstFloor.t : null,
      history: (series.results || []).map(function (r) {
        return { t: r.t, sol: Math.round((r.floor / 1e9) * 1000) / 1000 };
      })
    } : null,
    participation: {
      stakingWallets: stakingWallets,
      rangersStaked: (staking && staking.rangers) || 0,
      shareOfHolders: holders ? Math.round((stakingWallets / holders) * 1000) / 10 : null,
      top: (top.results || []).map(function (r) {
        return { wallet: r.wallet, rangers: r.rangers, since: r.since };
      })
    }
  };
}



/// Every successful transaction tagged with this booking's reference. This is
/// what makes the flow survive a closed tab: the money is on chain either way,
/// and the reference is how we find it again.
///
/// All of them, not just the newest (security fix 2026-10-29): anyone can tag
/// a dust transaction with a reference they have seen on chain, and taking only
/// the newest let that "shadow" the real payment. Callers try each in turn and
/// settle on the first one that really pays the invoice.
async function findPaymentsByReference(env, reference) {
  if (!env.HELIUS_API_KEY || !reference) return [];
  let list;
  try {
    list = (await paymentRpc(env, 'getSignaturesForAddress', [reference, { limit: 10 }])) || [];
  } catch (e) {
    return [];
  }
  return list.filter(function (s) { return !s.err && s.signature; }).map(function (s) { return s.signature; });
}



// ── SWAP ────────────────────────────────────────────────────────────────────
// Routed through Jupiter's keyless endpoint, proxied here so the browser never
// talks to a third party and the CSP stays as tight as it is. Built on the
// Swap API rather than the Plugin because the Plugin runs on Ultra, whose
// integrator fee starts at 50bps — two and a half times what we charge.

/// lite-api.jup.ag is being phased out, its rate limit cut progressively until
/// it is retired. api.jup.ag serves the same paths but allows keyless callers
/// only about one request every two seconds — shared by every visitor, since
/// all calls leave from this worker. So calls move there only once a key is set
/// (`wrangler secret put JUPITER_API_KEY`), and stay on lite-api until then.
///
/// A key Jupiter rejects must never take the swap down with it — that happened
/// on 2026-09-15, when a key pasted into the secret was refused with 401 and
/// every quote failed until it was removed. So a 401 or 403 is logged and the
/// call is retried on lite-api.
async function jupOnce(env, path, init) {
  const key = env && env.JUPITER_API_KEY;
  if (key) {
    const opts = Object.assign({}, init || {});
    opts.headers = Object.assign({}, opts.headers || {}, { 'x-api-key': key });
    const res = await fetch('https://api.jup.ag' + path, opts);
    if (res.status !== 401 && res.status !== 403) return res;
    await logError(env, 'jupiter.key', res.status + ' from api.jup.ag — JUPITER_API_KEY rejected, fell back to lite-api');
  }
  return fetch('https://lite-api.jup.ag' + path, init);
}

// Answers that mean "not now" rather than "no". A 429 is by far the most
// common failure here, and it was being shown to people as "no route for that
// pair right now" — which reads as "this swap is impossible" for something
// that works on the next attempt. Hence the retry, and hence the error the
// quote route now returns for it.
const JUP_RETRY_STATUS = [429, 500, 502, 503, 504];
// ── Reflect ─────────────────────────────────────────────────────────────────
// USDC+ is index 0. Fixed here rather than taken from the page: the index
// chooses which product somebody's money goes into, and that is not a decision
// to accept from a query string.
const REFLECT_INDEX = 0;
const REFLECT_BASE = 'https://prod.api.reflect.money';
// A hard ceiling on a single deposit. Not a protocol rule — a guard against a
// typo or a bad decimal conversion turning $10 into $10,000,000.
const REFLECT_MAX = 1000000 * 1000000;   // $1,000,000 in USDC's 6 decimals

/// Amounts are in USDC's smallest unit, so they are whole numbers. A float, a
/// negative, or something past the ceiling is refused rather than passed on
/// for somebody else's API to interpret.
function reflectAmount(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || !Number.isInteger(n)) return null;
  if (n <= 0 || n > REFLECT_MAX) return null;
  return n;
}

/// Did this wallet actually sign this transaction? Without asking, the savings
/// log takes both on trust from whoever posts them — which let anybody write
/// any amount into any wallet's history, for a signature that need not exist.
/// Nothing there moves money, but it is read back as somebody's own record and
/// feeds what they are told they have earned.
async function signedBy(env, signature, wallet) {
  if (!env.HELIUS_API_KEY) return false;
  let data;
  try {
    const res = await fetch('https://mainnet.helius-rpc.com/?api-key=' + env.HELIUS_API_KEY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0', id: 'tx', method: 'getTransaction',
        params: [signature, { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0, commitment: 'confirmed' }]
      })
    });
    data = await res.json();
  } catch (e) {
    return false;
  }
  const tx = data && data.result;
  if (!tx || (tx.meta && tx.meta.err)) return false;
  const keys = (tx.transaction.message.accountKeys || []).map(function (k) { return k.pubkey || k; });
  // The fee payer is the first key and always signed. Anything else could be a
  // wallet that merely appears in somebody else's transaction.
  return keys[0] === wallet ? tx : false;
}

// How much USDC (in whole USDC) a wallet gained in a transaction, negative for
// spent, read from the token balances the chain recorded before and after.
function usdcMovedFor(tx, wallet) {
  const sum = function (list) {
    let n = 0;
    for (const b of list || []) {
      if (b && b.mint === USDC_MINT && b.owner === wallet) {
        n += Number((b.uiTokenAmount && b.uiTokenAmount.amount) || 0);
      }
    }
    return n;
  };
  const meta = tx.meta || {};
  return (sum(meta.postTokenBalances) - sum(meta.preTokenBalances)) / Math.pow(10, USDC_DECIMALS);
}

async function reflect(env, method, path, body) {
  const init = { method: method, headers: { Accept: 'application/json' } };
  // Reads work without it and are simply rate-limited harder; writes need it.
  if (env.REFLECT_API_KEY) init.headers['X-API-Key'] = env.REFLECT_API_KEY;
  if (body !== undefined) {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(REFLECT_BASE + path, init);
  } catch (e) {
    return { ok: false, status: 502, error: 'could not reach the yield provider' };
  }

  let parsed = null;
  try { parsed = await res.json(); } catch (e) { /* handled below */ }

  if (!res.ok || !parsed || parsed.success === false) {
    // Their message where there is one, because "deposit must be positive"
    // tells somebody what to change and "502" does not. Two shapes, because
    // their docs describe { success, message } and their API also answers
    // { error, statusCode } — reading only the documented one turned a clear
    // "no yield data found" into a blank refusal.
    const said = parsed && typeof parsed.message === 'string' ? parsed.message
      : (parsed && typeof parsed.error === 'string' ? parsed.error : null);
    const status = res.status === 429 ? 429 : (res.status >= 400 && res.status < 500 ? res.status : 502);
    return { ok: false, status: status, error: said || 'the yield provider refused that' };
  }
  return { ok: true, body: parsed };
}

/// One USDC+, in USDC. Above 1 by however much has accrued, which is what makes
/// it worth recording: Reflect publishes no rate, but this is the rate.
async function readSavingsRate(env) {
  const r = await reflect(env, 'POST', '/stablecoin/quote/redeem',
    { stablecoinIndex: REFLECT_INDEX, depositAmount: 1000000 });
  if (!r.ok || typeof r.body.data !== 'number') return null;
  const rate = r.body.data / 1000000;
  // A rate below par or wildly above it is not a rate, it is a bad read, and
  // one of those averaged into the series would show somebody a number that
  // never happened.
  if (!(rate >= 1 && rate < 2)) return null;
  return rate;
}

async function recordSavingsRate(env) {
  const rate = await readSavingsRate(env);
  if (rate === null) return;
  await env.DB.prepare('INSERT INTO savings_rate (ts, rate) VALUES (?, ?) ON CONFLICT DO NOTHING')
    .bind(Date.now(), rate).run();
  // A month is plenty to derive a rate from and keeps the table small.
  await env.DB.prepare('DELETE FROM savings_rate WHERE ts < ?').bind(Date.now() - 31 * 86400000).run();
}

/// What the rate has actually done, annualised. Needs two readings far enough
/// apart to mean anything — over a few hours the difference is mostly noise,
/// and a number built from noise is worse than no number.
const SAVINGS_MIN_SPAN_MS = 6 * 3600000;

// ── MoonPay, for people who arrive with a card and no crypto ─────────────
//
// The widget is MoonPay's own page: the card details, the identity checks and
// the money never touch this site. What this Worker does is fill in where the
// coins go, which MoonPay only accepts in a link signed with our secret key, so
// nobody can hand a visitor a link that pays somebody else's wallet in our name.
// A live key sends people to the real thing; any other key to the sandbox.
const MOONPAY_CURRENCIES = ['usdc_sol', 'sol'];
const MOONPAY_RETURNS = ['swap', 'book'];
const MOONPAY_MIN_USD = 20;
const MOONPAY_MAX_USD = 10000;

async function moonpaySign(secret, search) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(search)));
  let bin = '';
  for (const b of sig) bin += String.fromCharCode(b);
  return btoa(bin);
}

/// The signed widget link, or the reason there is none.
async function moonpayLink(env, q) {
  const pk = env.MOONPAY_PUBLISHABLE_KEY, sk = env.MOONPAY_SECRET_KEY;
  if (!pk || !sk) return { status: 503, body: { error: 'card purchases are not switched on yet', configured: false } };
  if (!isWallet(q.wallet)) return { status: 400, body: { error: 'that is not a Solana wallet address' } };
  const currency = q.currency || 'usdc_sol';
  if (MOONPAY_CURRENCIES.indexOf(currency) < 0) return { status: 400, body: { error: 'that coin cannot be bought here' } };
  const back = q.back || 'swap';
  if (MOONPAY_RETURNS.indexOf(back) < 0) return { status: 400, body: { error: 'unknown page to come back to' } };
  let amount = null;
  if (q.amount) {
    amount = Number(q.amount);
    if (!Number.isInteger(amount) || amount < MOONPAY_MIN_USD || amount > MOONPAY_MAX_USD) {
      return { status: 400, body: { error: 'pick a whole amount from $' + MOONPAY_MIN_USD + ' to $' + MOONPAY_MAX_USD } };
    }
  }
  const live = pk.startsWith('pk_live_');
  const site = 'https://' + (env.LAUNCH_ROOT || 'solquicks.com');
  const params = new URLSearchParams({ apiKey: pk, currencyCode: currency, walletAddress: q.wallet });
  if (amount !== null) { params.set('baseCurrencyCode', 'usd'); params.set('baseCurrencyAmount', String(amount)); }
  params.set('colorCode', '#F0821E');
  params.set('redirectURL', site + '/?onramp=' + back);
  const search = '?' + params.toString();
  const signature = await moonpaySign(sk, search);
  const host = live ? 'https://buy.moonpay.com' : 'https://buy-sandbox.moonpay.com';
  return { status: 200, body: { url: host + '/' + search + '&signature=' + encodeURIComponent(signature), sandbox: !live } };
}

const SAVINGS_APY_DAYS = 7;
// Past this a savings rate is a units mistake or a broken feed, not a rate,
// and showing it to somebody about to deposit would be a false promise.
const SAVINGS_APY_MAX = 50;

/// The average of Reflect's daily rates (basis points) as a percentage, or
/// null when the history is missing, malformed or implausible.
function savingsApyFromHistory(data) {
  const rows = data && Array.isArray(data.data) ? data.data : [];
  const rates = rows.map(function (d) { return d && d.daily_rate_bps; })
    .filter(function (v) { return typeof v === 'number' && Number.isFinite(v); });
  if (!rates.length) return null;
  const avg = rates.reduce(function (a, b) { return a + b; }, 0) / rates.length / 100;
  if (!(avg > 0) || avg > SAVINGS_APY_MAX) return null;
  const last = rows[rows.length - 1];
  return { apy: Math.round(avg * 100) / 100, at: last && last.timestamp ? last.timestamp : null };
}

const SAVINGS_CHART_DAYS = 30;

/// Reflect's daily rates as [{ at, rate }] for the chart, as published, bad
/// days included. Today is left off: it is not over, and half a day can read as
/// a dip that never happened.
function savingsRatesFromHistory(data, now) {
  const rows = data && Array.isArray(data.data) ? data.data : [];
  const today = new Date(now).toISOString().slice(0, 10);
  return rows.filter(function (d) {
    return d && typeof d.daily_rate_bps === 'number' && d.daily_rate_bps >= 0 &&
      d.daily_rate_bps / 100 <= SAVINGS_APY_MAX && isFinite(Date.parse(d.timestamp)) &&
      String(d.timestamp).slice(0, 10) < today;
  }).map(function (d) {
    return { at: Date.parse(d.timestamp), rate: Math.round(d.daily_rate_bps) / 100 };
  });
}

async function derivedSavingsApy(env) {
  const rows = await env.DB.prepare(
    'SELECT ts, rate FROM savings_rate ORDER BY ts ASC').all();
  const list = rows.results || [];
  if (list.length < 2) return null;
  const first = list[0], last = list[list.length - 1];
  const span = last.ts - first.ts;
  if (span < SAVINGS_MIN_SPAN_MS) return null;
  if (!(first.rate > 0) || !(last.rate > first.rate)) return null;
  const growth = last.rate / first.rate;
  const apy = (Math.pow(growth, (365 * 86400000) / span) - 1) * 100;
  // Compounding a few hours of movement out to a year can produce something
  // absurd. Anything past this is a sign the window is too short, not a rate.
  if (!Number.isFinite(apy) || apy <= 0 || apy > SAVINGS_APY_MAX) return null;
  return { apy: Math.round(apy * 100) / 100, from: first.ts, to: last.ts, readings: list.length };
}

const JUP_ATTEMPTS = 3;
// Kept small on purpose: this is inside a request somebody is waiting on, and
// a quote that takes two seconds to arrive is its own kind of broken.
const JUP_BACKOFF_MS = [250, 600];

function waitMs(ms) {
  return new Promise(function (r) { setTimeout(r, ms); });
}

/// Jupiter, retried when the answer is temporary. Bodies here are always
/// strings, so re-sending one is safe; nothing Jupiter is asked for in this
/// worker changes state, so a repeated call cannot double anything.
async function jupFetch(env, path, init) {
  let res = null;
  for (let attempt = 0; attempt < JUP_ATTEMPTS; attempt++) {
    res = await jupOnce(env, path, init);
    if (res.ok || JUP_RETRY_STATUS.indexOf(res.status) < 0) return res;
    if (attempt === JUP_ATTEMPTS - 1) break;
    // Jupiter says how long to wait when it knows. Anything longer than the
    // backoff is not worth holding a request open for.
    const after = Number(res.headers.get('Retry-After'));
    const wait = after > 0 && after <= 1 ? after * 1000 : JUP_BACKOFF_MS[attempt];
    await waitMs(wait);
  }
  return res;
}

const SWAP_FEE_BPS = 20;

// Fees can only be collected in a token that is one side of the swap, so the
// account is chosen per quote. A pair touching neither simply pays no fee.
// Dollar stablecoins, valued at $1 wherever fees are totted up.
const DOLLAR_MINTS = [
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', // USDC
  '2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo', // PYUSD
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB'  // USDT
];

const SWAP_FEE_ACCOUNTS = {
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v': '3w3oJv6xjbUTEJKfLcoijjAtAEUJkZ64po6nBBCjSijn',
  'So11111111111111111111111111111111111111112': 'AcNQzKfefKjSCEDBbMXxEQrJgW29UVbQhjmm88k84Mqp',
  // created 2026-09-15; fee taken from USDT received and from USDT sold both
  // simulated on mainnet before it was added
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB': '7y4zjYuiFw7eHDUYWByqMSmu3SebpzvvBJSQz8BVbmXL',
  // Token-2022, so its referral account lives under that program — which is
  // exactly the mismatch that broke this pair before it existed.
  '2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo': '6aypgwsaHJmrVA6gS2EH5d67EmQyoSR2CRtoX33iZ9Yh'
};

const SWAP_TOKENS = [
  { mint: 'So11111111111111111111111111111111111111112', symbol: 'SOL', name: 'Solana', decimals: 9 },
  { mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', symbol: 'USDC', name: 'USD Coin', decimals: 6 },
  { mint: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', symbol: 'USDT', name: 'Tether', decimals: 6 },
  { mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN', symbol: 'JUP', name: 'Jupiter', decimals: 6 },
  { mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', symbol: 'BONK', name: 'Bonk', decimals: 5 },
  { mint: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm', symbol: 'WIF', name: 'dogwifhat', decimals: 6 },
  { mint: '2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo', symbol: 'PYUSD', name: 'PayPal USD', decimals: 6 }
];

// The fee can also be taken from the token being SOLD. Proven by simulating
// swaps on mainnet (2026-09-14): with the SOL or USDC fee account passed for
// the input side, exactly 0.2% of the input reached the fee account and the
// wallet received 99.8% of the no-fee amount — charged once, not twice. Without
// this, SOL into any token other than USDC or PYUSD — the most common trade —
// earned nothing. PYUSD stays output-only: taking a fee from a Token-2022 input
// has not been tested.
const INPUT_FEE_MINTS = [
  'So11111111111111111111111111111111111111112',
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB'   // USDT
];

// ── FINDING A FEE ACCOUNT BY ITSELF ─────────────────────────────────────────
// Fee accounts used to be a hand-written list: create one on Jupiter's site, then
// edit this file. Instead the worker derives the address Jupiter would use for a
// mint and asks the chain whether it exists. Create an account and swaps in that
// token start earning by themselves.
const REFERRAL_PROGRAM = 'REFER4ZgmyYx9c6He5XfaTMiGfdLwRnkV4RPp9t9iF3';
const REFERRAL_ACCOUNT = '5Vrx9Gi4E1dqe4hJine1Whds8LLqayJEN2ZSqFYko9uU';
const PDA_MARKER = 'ProgramDerivedAddress';

const B58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
function b58ToBytes(s) {
  let n = 0n;
  for (const c of s) {
    const i = B58_ALPHABET.indexOf(c);
    if (i < 0) throw new Error('not base58');
    n = n * 58n + BigInt(i);
  }
  const out = [];
  while (n > 0n) { out.unshift(Number(n & 255n)); n >>= 8n; }
  for (const c of s) { if (c !== '1') break; out.unshift(0); }
  while (out.length < 32) out.unshift(0);
  return Uint8Array.from(out);
}
function bytesToB58(bytes) {
  let n = 0n;
  for (const b of bytes) n = (n << 8n) + BigInt(b);
  let out = '';
  while (n > 0n) { out = B58_ALPHABET[Number(n % 58n)] + out; n /= 58n; }
  for (const b of bytes) { if (b !== 0) break; out = '1' + out; }
  return out;
}

// Whether 32 bytes decompress to a point on ed25519. A program address is
// precisely an address that does not, which is why it has no private key.
const ED_P = (1n << 255n) - 19n;
const ED_D = 37095705934669439343138083508754565189542113879843219016388785533085940283555n;
function powMod(base, exp, mod) {
  let r = 1n, b = base % mod;
  while (exp > 0n) {
    if (exp & 1n) r = (r * b) % mod;
    b = (b * b) % mod;
    exp >>= 1n;
  }
  return r;
}
function isOnCurve(bytes) {
  let y = 0n;
  for (let i = 31; i >= 0; i--) y = (y << 8n) + BigInt(bytes[i]);
  y &= (1n << 255n) - 1n;                 // drop the sign bit
  if (y >= ED_P) return false;
  const y2 = (y * y) % ED_P;
  const u = (y2 - 1n + ED_P) % ED_P;
  const v = (ED_D * y2 + 1n) % ED_P;
  // x = u v^3 (u v^7)^((p-5)/8), the standard decompression
  const v3 = (v * v % ED_P) * v % ED_P;
  const v7 = (v3 * v3 % ED_P) * v % ED_P;
  let x = (u * v3 % ED_P) * powMod(u * v7 % ED_P, (ED_P - 5n) / 8n, ED_P) % ED_P;
  const vx2 = (v * x % ED_P) * x % ED_P;
  if (vx2 === u % ED_P) return true;
  if (vx2 === (ED_P - u % ED_P) % ED_P) return true;   // the other square root
  return false;
}

async function programAddress(seeds, programId) {
  const marker = new TextEncoder().encode(PDA_MARKER);
  const program = b58ToBytes(programId);
  for (let bump = 255; bump >= 0; bump--) {
    const parts = seeds.concat([Uint8Array.from([bump]), program, marker]);
    let len = 0;
    for (const p of parts) len += p.length;
    const buf = new Uint8Array(len);
    let o = 0;
    for (const p of parts) { buf.set(p, o); o += p.length; }
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
    if (!isOnCurve(hash)) return bytesToB58(hash);
  }
  throw new Error('no program address for those seeds');
}

/// The fee account Jupiter would use for a mint — the same address its dashboard
/// creates, derived rather than looked up.
async function derivedFeeAccount(mint) {
  return programAddress(
    [new TextEncoder().encode('referral_ata'), b58ToBytes(REFERRAL_ACCOUNT), b58ToBytes(mint)],
    REFERRAL_PROGRAM);
}

/// Does that account exist, and under which token program? Cached: an answer
/// only changes when an account is created, and a miss costs one RPC call.
async function feeAccountFor(env, mint) {
  const cache = caches.default;
  const key = new Request('https://fee-account.cache/' + mint);
  const hit = await cache.match(key);
  if (hit) {
    const cached = await hit.json();
    return cached.account ? cached : null;
  }
  let answer = { account: null, program: null };
  try {
    const account = await derivedFeeAccount(mint);
    const info = await rpcCall(env, 'getAccountInfo', [account, { encoding: 'jsonParsed' }]);
    const value = info && info.value;
    const parsed = value && value.data && value.data.parsed;
    if (parsed && parsed.type === 'account' && parsed.info && parsed.info.mint === mint) {
      answer = { account: account, program: value.owner };
    }
  } catch (e) {
    await logError(env, 'fee.derive', (e && e.message) || e);
    return null;                                    // do not cache a failure
  }
  // a missing account is worth remembering too, but for less time
  await cache.put(key, new Response(JSON.stringify(answer), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=' + (answer.account ? 86400 : 900) }
  }));
  return answer.account ? answer : null;
}

/// Which fee account a swap pays into, and in which token. The output side is
/// preferred so pairs that already earned keep earning exactly as before; the
/// input side is the fallback. The account must also sit under its mint's own
/// token program — the wrong one fails the whole swap with
/// IncorrectTokenProgramID (6014), which is how a Token-2022 output like PYUSD
/// once broke. No match on either side means no fee; the swap still goes through.
function swapFee(inputMint, outputMint) {
  if (SWAP_FEE_ACCOUNTS[outputMint]) return { account: SWAP_FEE_ACCOUNTS[outputMint], mint: outputMint };
  if (INPUT_FEE_MINTS.indexOf(inputMint) >= 0) return { account: SWAP_FEE_ACCOUNTS[inputMint], mint: inputMint };
  return null;
}

/// The same question, but also asking the chain about accounts created since this
/// file was written. The output side is preferred, as before. The input side is
/// only used for a classic SPL mint: taking a fee from a Token-2022 input has
/// never been proven here, and a wrong guess fails the whole swap.
// The fee-account page spends real rent, so it should be able to ask for
// more than one idea of "worth it". Volume says what is busy today, market
// cap what is established, liquidity what a swap will actually route through,
// and Jupiter's organic score what is being traded by people rather than by
// wash bots. Each is a different bet and none of them is obviously right.
const SWAP_RANKS = {
  volume: { label: 'Busiest — 24h volume', unit: 'usd', of: function (t) { return t.volume24h || 0; } },
  mcap: { label: 'Biggest — market cap', unit: 'usd', of: function (t) { return t.mcap || 0; } },
  liquidity: { label: 'Deepest liquidity', unit: 'usd', of: function (t) { return t.liquidity || 0; } },
  organic: { label: 'Most organic — real trading', unit: 'score', of: function (t) { return t.organicScore || 0; } },
  holders: { label: 'Most holders', unit: 'count', of: function (t) { return t.holders || 0; } },
  // Newest of the ones already trending. A fee account earns on everything
  // swapped after it exists and nothing before, so the moment to add one is
  // while a token is on the way up rather than after the run.
  newest: { label: 'Newest', unit: 'date', of: function (t) { return t.createdAt || 0; } }
};

function rankMenu() {
  return Object.keys(SWAP_RANKS).map(function (k) {
    return { id: k, label: SWAP_RANKS[k].label, unit: SWAP_RANKS[k].unit };
  });
}

/// One pool for every ranking, built from Jupiter's three lists and deduped.
/// Sorting the busiest list by market cap would only say which of today's
/// busiest is biggest, which is not the question being asked.
async function topTokenPool(env) {
  const cache = caches.default;
  const key = new Request('https://swap-pool.cache/toptokens');
  const hit = await cache.match(key);
  if (hit) return await hit.json();

  const seen = {};
  const pool = [];
  for (const list of ['toptraded', 'toptrending', 'toporganicscore']) {
    const res = await jupFetch(env, '/tokens/v2/' + list + '/24h?limit=100');
    if (!res.ok) continue;
    const rows = await res.json().catch(function () { return []; });
    for (const t of Array.isArray(rows) ? rows : []) {
      if (!t.id || seen[t.id]) continue;
      seen[t.id] = true;
      const s24 = t.stats24h || {};
      pool.push({
        mint: t.id, symbol: t.symbol || null, name: t.name || null, decimals: t.decimals,
        verified: !!t.isVerified, tokenProgram: t.tokenProgram || null,
        volume24h: Math.round((Number(s24.buyVolume) || 0) + (Number(s24.sellVolume) || 0)),
        mcap: Math.round(Number(t.mcap) || 0),
        liquidity: Math.round(Number(t.liquidity) || 0),
        holders: Number(t.holderCount) || 0,
        organicScore: Math.round((Number(t.organicScore) || 0) * 10) / 10,
        createdAt: t.createdAt ? Date.parse(t.createdAt) || 0 : 0
      });
    }
  }
  if (pool.length) {
    await cache.put(key, new Response(JSON.stringify(pool), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=1800' }
    }));
  }
  return pool;
}

async function swapFeeFor(env, inputMint, outputMint) {
  const known = swapFee(inputMint, outputMint);
  if (known) return known;
  const out = await feeAccountFor(env, outputMint);
  if (out) return { account: out.account, mint: outputMint };
  const inp = await feeAccountFor(env, inputMint);
  if (inp && inp.program === TOKEN_PROGRAM_ID) return { account: inp.account, mint: inputMint };
  return null;
}

// A pair with no fee account on either side (BONK → WIF, say) would otherwise
// earn nothing. Those pay the same rate as a plain SOL transfer to the treasury,
// which the page adds to the swap transaction before the wallet signs it. The
// amount comes from Jupiter's dollar value for the swap and the SOL price, and
// anything too small to matter is skipped.
const SOL_MINT = 'So11111111111111111111111111111111111111112';
const SOL_FEE_MIN_LAMPORTS = 1000;
async function solFeeLamports(env, quote, bps) {
  const usd = Number(quote && quote.swapUsdValue);
  if (!env.TREASURY_WALLET || !bps || !(usd > 0)) return 0;
  const sol = await solUsd(env);
  if (!sol) return 0;
  const lamports = Math.floor(usd * bps / 10000 / sol * 1e9);
  return lamports >= SOL_FEE_MIN_LAMPORTS ? lamports : 0;
}

// Moon Ranger holders pay half. A wallet that holds or has staked a Ranger is
// quoted and charged 10 bps instead of 20. A soulbound collectible earns a
// smaller cut of the same fee — Rangers are meant to stay the better thing to
// hold, so a wallet with both is charged the Ranger rate.
const HOLDER_SWAP_FEE_BPS = 10;
// The collectible carries no fee or price perk. Moon Rangers are the only
// holders who get one, so there is one thing to explain rather than two that
// have to be ranked against each other.
const COLLECTIBLE_PRICE_SOL = 0.1;
const COLLECTIBLE_POINTS = 250;
// What the candy machine was created to hold, and the real ceiling — the chain
// stops selling at this number whatever the page says. Kept in step with
// collectible/config.json by collection.test.mjs, which reads both.
const COLLECTIBLE_CAP = 100000;

function swapFeeBpsFor(tier) {
  // `true` is the old Ranger-or-not flag, still passed by older callers.
  if (tier === 'ranger' || tier === true) return HOLDER_SWAP_FEE_BPS;
  return SWAP_FEE_BPS;
}

/// Any rate meaningfully under the standard one means a perk was applied.
/// Exact comparison would be wrong: the rate is recovered from amounts on
/// chain and rounds.
function discountedRate(feeBps) {
  return feeBps !== null && feeBps < SWAP_FEE_BPS * 0.9;
}

/// What the discount was worth, in dollars. A Ranger pays 10 bps where the
/// standard is 20, so the saving equals the fee; a collectible pays 15, so it
/// is a third of it. Derive it rather than assuming either.
function savedOn(paidUsd, feeBps) {
  if (!discountedRate(feeBps) || !feeBps) return 0;
  return Math.round(paidUsd * (SWAP_FEE_BPS - feeBps) / feeBps * 10000) / 10000;
}

// Speed choices map to Jupiter's priority levels, each with a ceiling so a busy
// network can never make one swap cost more than a sliver of SOL in fees.
const SWAP_SPEEDS = {
  normal: { priorityLevel: 'medium', maxLamports: 200000 },   // at most 0.0002 SOL
  fast: { priorityLevel: 'high', maxLamports: 500000 },       // at most 0.0005 SOL
  turbo: { priorityLevel: 'veryHigh', maxLamports: 1000000 }  // at most 0.001 SOL
};
function swapPriority(speed) {
  return { priorityLevelWithMaxLamports: SWAP_SPEEDS[speed] || SWAP_SPEEDS.normal };
}

// ── the swap API, for the page and for bots ─────────────────────────────────
// Every swap route answers a failure with the same two fields: `error`, the
// sentence the page has always shown, and `code`, a stable name a program can
// branch on without parsing English. The sentences can be reworded; the codes
// must not be. HTTP statuses are unchanged from before the codes existed.
function isSwapApiPath(request) {
  try { return new URL(request.url).pathname.startsWith('/api/swap/'); } catch (e) { return false; }
}
function swapError(request, env, status, code, error, extra) {
  return json(request, env, Object.assign({ error: error, code: code }, extra || {}), status);
}

// What inspectSwap, recordSwap and swapValueUsd say, mapped to codes. Anything
// not listed falls back to whatever the route passes in.
const SWAP_ERROR_CODES = {
  'swap not found yet': 'NOT_FOUND',
  'that swap failed': 'SWAP_FAILED',
  'no swap found in that transaction': 'NOT_A_SWAP',
  'that swap was not signed by your wallet': 'WRONG_WALLET',
  'could not value that swap': 'UNPRICED'
};
function swapErrorCode(message, fallback) {
  return SWAP_ERROR_CODES[message] || fallback;
}

// Jupiter route options a caller may pass through on /api/swap/quote. None is
// sent unless asked for, so the page's quotes are exactly what they were.
// maxAccounts is bounded: Jupiter's own default and ceiling is 64, and much
// below 16 nothing routes at all — a smaller number is a typo, not a choice.
const MAX_ACCOUNTS_MIN = 16;
const MAX_ACCOUNTS_MAX = 64;
function parseBoolParam(v) {
  if (v === 'true' || v === '1') return true;
  if (v === 'false' || v === '0') return false;
  return undefined;
}
/// Reads the optional route options from a query string. Absent means "do
/// not send it"; present but malformed is an error, never quietly ignored.
function swapRouteOptions(params) {
  const options = {};
  for (const name of ['onlyDirectRoutes', 'restrictIntermediateTokens']) {
    if (!params.has(name)) continue;
    const b = parseBoolParam(params.get(name));
    if (b === undefined) return { error: name + ' must be true or false' };
    options[name] = b;
  }
  if (params.has('maxAccounts')) {
    const raw = params.get('maxAccounts');
    const n = /^[0-9]{1,3}$/.test(raw) ? Number(raw) : NaN;
    if (!(n >= MAX_ACCOUNTS_MIN && n <= MAX_ACCOUNTS_MAX)) {
      return { error: 'maxAccounts must be a whole number from ' + MAX_ACCOUNTS_MIN + ' to ' + MAX_ACCOUNTS_MAX };
    }
    options.maxAccounts = n;
  }
  return { options: options };
}

// ── what a swap costs in rent ───────────────────────────────────────────────
// Jupiter's quote and swap answers say nothing about accounts the transaction
// will create. The one a swap routinely creates is the wallet's own account for
// the token it receives, when the wallet has never held that token: Jupiter
// adds an idempotent create for it, and the wallet pays its rent. Everything
// else nets to nothing — wrapped SOL is opened and closed inside the same
// transaction, intermediate hops use Jupiter's shared accounts, and the input
// account already exists because the wallet is spending from it.
//
// One RPC call answers it: the mint (whose owner says which token program the
// account will live under) and both possible associated addresses. Cached per
// wallet and mint so a page re-quoting on every keystroke asks once — an
// account that exists rarely stops existing, one that does not may appear the
// moment the first swap lands, so the miss is kept for less time.
const ATA_PROGRAM_ID = 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL';
const ATA_RENT_LAMPORTS = 2039280;        // 165 bytes, classic SPL token account
const ATA_2022_RENT_LAMPORTS = 2074080;   // 170 bytes, Token-2022 with ImmutableOwner — more if the mint adds extensions
const RENT_HIT_TTL_S = 600;
const RENT_MISS_TTL_S = 30;

async function associatedTokenAccount(owner, mint, tokenProgram) {
  return programAddress([b58ToBytes(owner), b58ToBytes(tokenProgram), b58ToBytes(mint)], ATA_PROGRAM_ID);
}

function rentAnswer(fields) {
  return Object.assign({
    checked: false, needsNewTokenAccount: null, newTokenAccounts: null,
    rentLamports: null, rentSol: null, tokenProgram: null, account: null, note: null
  }, fields);
}

/// Will swapping into `mint` make `owner` pay for a new token account? Never
/// throws and never fails a quote: an answer it cannot get is `checked: false`.
async function outputAccountRent(env, owner, mint) {
  if (!isWallet(owner)) return rentAnswer({ note: 'pass wallet to check whether a new token account is needed' });
  if (!isWallet(mint)) return rentAnswer({ note: 'could not read that token' });
  if (mint === SOL_MINT) {
    return rentAnswer({
      checked: true, needsNewTokenAccount: false, newTokenAccounts: 0, rentLamports: 0, rentSol: 0,
      note: 'SOL arrives as native SOL; any wrapped-SOL account is opened and closed in the same transaction'
    });
  }
  if (!env.HELIUS_API_KEY) return rentAnswer({ note: 'could not check right now' });
  const cache = caches.default;
  const key = new Request('https://swap-rent.cache/' + owner + '/' + mint);
  try {
    const hit = await cache.match(key);
    if (hit) return await hit.json();
    const classic = await associatedTokenAccount(owner, mint, TOKEN_PROGRAM_ID);
    const t22 = await associatedTokenAccount(owner, mint, TOKEN_2022_PROGRAM_ID);
    const got = await rpcCall(env, 'getMultipleAccounts',
      [[mint, classic, t22], { encoding: 'base64', dataSlice: { offset: 0, length: 0 } }]);
    const v = (got && got.value) || [];
    const mintAcc = v[0];
    const program = mintAcc && mintAcc.owner;
    if (program !== TOKEN_PROGRAM_ID && program !== TOKEN_2022_PROGRAM_ID) {
      return rentAnswer({ note: 'could not read that token' });      // not cached
    }
    const is2022 = program === TOKEN_2022_PROGRAM_ID;
    const account = is2022 ? t22 : classic;
    const exists = !!(is2022 ? v[2] : v[1]);
    const lamports = exists ? 0 : (is2022 ? ATA_2022_RENT_LAMPORTS : ATA_RENT_LAMPORTS);
    const answer = rentAnswer({
      checked: true, needsNewTokenAccount: !exists, newTokenAccounts: exists ? 0 : 1,
      rentLamports: lamports, rentSol: lamports / 1e9, tokenProgram: program, account: account,
      note: exists ? null : (is2022
        ? 'a new Token-2022 account is created for you; rent shown is the minimum and can be higher if the token uses extensions'
        : 'a new token account is created for you; the rent comes back if you close it once empty')
    });
    await cache.put(key, new Response(JSON.stringify(answer), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=' + (exists ? RENT_HIT_TTL_S : RENT_MISS_TTL_S) }
    }));
    return answer;
  } catch (e) {
    return rentAnswer({ note: 'could not check right now' });
  }
}

// Dollar stablecoins, for choosing a tight slippage when both sides hold their peg.
const STABLE_MINTS = DOLLAR_MINTS.concat([
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', // USDT
  '2u1tszSeqZ3qBWF3uNGPFc8TzMk2tdiwknnRMWGWjGWH', // USDG
  'USD1ttGY1N17NEEHLmELoaybftRBUSErhqYiQzvEmuB'  // USD1
]);

/// Jupiter's token metadata for a set of mints, each cached for ten minutes —
/// liquidity and holder counts do not need to be fresher than that to pick a
/// slippage or describe a token.
async function tokenInfo(env, mints) {
  const cache = caches.default;
  const out = {}, missing = [];
  for (const mint of mints) {
    const hit = await cache.match(new Request('https://token-info.cache/' + mint));
    if (hit) out[mint] = await hit.json();
    else missing.push(mint);
  }
  if (missing.length) {
    const res = await jupFetch(env, '/tokens/v2/search?query=' + missing.join(','));
    const found = res.ok ? await res.json().catch(function () { return []; }) : [];
    for (const t of Array.isArray(found) ? found : []) {
      if (missing.indexOf(t.id) < 0) continue;
      out[t.id] = t;
      await cache.put(new Request('https://token-info.cache/' + t.id),
        new Response(JSON.stringify(t), { headers: { 'Cache-Control': 'public, max-age=600' } }));
    }
  }
  return out;
}

/// Plain-English warnings for a token, shared by search and the token panel.
function tokenWarnings(t) {
  const a = t.audit || {};
  const warnings = [];
  if (!t.isVerified) warnings.push('Not on Jupiter’s verified list');
  if (a.mintAuthorityDisabled === false) warnings.push('The team can still mint more');
  if (a.freezeAuthorityDisabled === false) warnings.push('The team can freeze your tokens');
  if (Number(a.topHoldersPercentage) > 50) warnings.push('Top 10 wallets hold ' + Math.round(a.topHoldersPercentage) + '%');
  if (Number(t.liquidity) < 25000) warnings.push('Thin liquidity — expect slippage');
  return warnings;
}

/// How a token's powers should be read, rather than just listed.
///
/// A regulated dollar and an anonymous memecoin both have a live freeze
/// authority, and saying the same sentence about both is what made USDC look
/// dangerous: the warning was true, it was just the scariest true version.
/// Three tiers instead. `issuer` explains why the power exists, `clean` says
/// plainly that nobody holds any, and `caution` keeps the loud list.
///
/// A stablecoin's other warnings are NOT swallowed: thin liquidity or a
/// concentrated holder list is still worth saying about anything.
function tokenSafety(t) {
  const all = tokenWarnings(t);
  const issuer = STABLE_MINTS.indexOf(t.id) >= 0 && !!t.isVerified;

  if (issuer) {
    // The two the issuer is expected to hold. Anything else survives.
    const expected = ['The team can still mint more', 'The team can freeze your tokens'];
    const rest = all.filter(function (w) { return expected.indexOf(w) < 0; });
    return {
      tier: 'issuer',
      label: 'Issuer-controlled',
      note: 'The issuer can freeze or mint ' + (t.symbol || 'this token') +
        '. That is how a regulated dollar works — the same power that lets them ' +
        'return stolen funds. Normal for a stablecoin.',
      warnings: rest
    };
  }
  if (!all.length) {
    return {
      tier: 'clean',
      label: 'Locked down',
      note: 'Nobody can mint more, freeze your tokens, or take them back.',
      warnings: []
    };
  }
  return { tier: 'caution', label: 'Be careful', note: null, warnings: all };
}

function tokenCard(t) {
  const day = t.stats24h || {};
  return {
    mint: t.id, symbol: t.symbol, name: t.name, decimals: t.decimals, icon: t.icon || null,
    verified: !!t.isVerified, score: t.organicScoreLabel || null,
    price: t.usdPrice || null,
    change24h: day.priceChange === undefined ? null : Number(day.priceChange),
    mcap: t.mcap || null, liquidity: t.liquidity || null, holders: t.holderCount || null,
    createdAt: t.createdAt || null,
    warnings: tokenWarnings(t),
    // The tiered read. `warnings` stays as it was so nothing that already
    // reads it changes behaviour.
    safety: tokenSafety(t)
  };
}

/// Slippage chosen from the pair instead of guessed by the person swapping:
/// tight when both sides are dollar stablecoins, looser as liquidity thins.
async function autoSlippageBps(env, inputMint, outputMint) {
  if (STABLE_MINTS.indexOf(inputMint) >= 0 && STABLE_MINTS.indexOf(outputMint) >= 0) return 20;
  const info = await tokenInfo(env, [inputMint, outputMint]).catch(function () { return {}; });
  const sides = [info[inputMint], info[outputMint]];
  if (sides.some(function (t) { return !t || !t.isVerified; })) return 300;
  const thinnest = Math.min(Number(sides[0].liquidity) || 0, Number(sides[1].liquidity) || 0);
  if (thinnest >= 5000000) return 50;
  if (thinnest >= 250000) return 100;
  return 300;
}

// ── invites ─────────────────────────────────────────────────────────────────
// A referrer earns a share of the fee this site collected on swaps by wallets
// they brought in. Holding a Ranger more than doubles the rate — that is the
// perk. The share comes out of this site's cut; nobody referred pays more.
//
// Nothing is ever paid for a signup. A bounty for arriving is free money for a
// script with a hundred wallets; a share of fees costs a farmer more than it
// returns at every rate below 100%. Wash-trading $10k through your own code
// pays $40 in fees to get $20 back. That one rule is why none of this needs
// identity checks. See docs/ranger-referrals-design.md.
const INVITE_RANGER_PCT = 50;
const INVITE_BASE_PCT = 20;
// What the referrer earns in points, as a share of what the referee's swap is
// worth in points. Minted fresh — the referee's own award is untouched.
const INVITE_POINTS_PCT = 10;
// Bounded per day for the same reason a wallet's own swap points are: points
// feed missions and draws, and an unbounded number is worth bounding before it
// matters rather than after.
const INVITE_POINTS_DAILY_CAP = 500;
// The referee's one-off bonus, earned by swapping rather than by arriving.
const INVITE_REFEREE_POINTS = 250;
const INVITE_REFEREE_MIN_USD = 50;
// Below this a payout costs more in attention than it is worth.
const INVITE_CLAIM_MIN_USD = 10;

// ── creator launchpad ────────────────────────────────────────────────────────
// A creator comes out of the flow with a working site at <slug>.solquicks.com.
// Bookings and the ad slot pay straight to their own wallet from the moment it
// exists; the swap needs a Jupiter referral account of its own, which is a
// separate job.
//
// What every site's revenue splits into. Until domain tokens exist there is
// nothing to put a token share into, so every site launches cash-only: all of
// it to the creator in USDC except the platform fee (decided 2026-12-11). Once
// they exist a creator may choose to move up to LAUNCH_TOKEN_MAX_PCT into their
// token. Stored per site at launch so a later change of policy cannot quietly
// rewrite what somebody signed up to.
const LAUNCH_TOKENS_LIVE = false;
const LAUNCH_TOKEN_MAX_PCT = 49;
const LAUNCH_DOMAIN_RE = /^[a-z0-9-]{2,63}\.[a-z]{2,24}$/;
// A host a creator can point here, which is not the same thing. You register
// an apex domain, so the check above stays apex-only; but you CONNECT any host
// you control, and keeping the apex for an existing site while pointing
// shop.example.com here is the ordinary case, not the exception.
const SITE_HOST_RE = /^(?=.{4,253}$)([a-z0-9-]{1,63}\.)+[a-z]{2,24}$/;

/// One spelling of a host, so a claim and a lookup can never disagree about
/// what the same name is. A trailing dot is the root-anchored form of the very
/// same host, and a port is not part of one at all.
///
/// It deliberately does NOT strip a scheme or a path. Quietly turning
/// "https://evil.com/x" into "evil.com" would undo the check that stops a site
/// carrying a "domain" that is really a URL (M4), and somebody who pastes a
/// link is better told than silently corrected.
function siteHost(raw) {
  return String(raw || '').trim().toLowerCase()
    .replace(/:\d+$/, '')
    .replace(/\.$/, '')
    .replace(/^www\./, '');
}

/// Our own hosts are not a creator's to claim. Nobody could prove one, since
/// proving it means writing to our DNS -- but a claim alone would park the
/// name on their site and keep anybody else from connecting it, so the right
/// place to stop it is before it is written.
function ourOwnHost(name) {
  const root = 'solquicks.com';
  return name === root || name.endsWith('.' + root) ||
    name === 'localhost' || name.endsWith('.localhost');
}
const LAUNCH_PLATFORM_PCT = 1;
// Names that must never become somebody's subdomain: they are either already
// something here, or they are the kind of thing used to impersonate it.
const LAUNCH_RESERVED = [
  'www', 'api', 'app', 'admin', 'mail', 'ftp', 'cdn', 'assets', 'img', 'static',
  'launch', 'launchpad', 'dashboard', 'account', 'login', 'signin', 'signup',
  'support', 'help', 'docs', 'blog', 'status', 'test', 'dev', 'staging',
  'solquicks', 'quicks', 'fox', 'moonrangers', 'rangers', 'wallet', 'pay',
  'swap', 'store', 'book', 'shop', 'checkout', 'billing', 'invoice', 'security'
];
// 200 means the registry knows it, 404 means nobody has it. rdap.org bootstraps
// most of them; .io needs its registry named directly.
// Which registry answers for a TLD comes from IANA's own bootstrap, below.
// .io is not in that file at all, so it is named here directly.
const RDAP_HOSTS = { io: 'https://rdap.identitydigital.services/rdap/' };

// What a creator can put on their site. Three go in the top bar and any others
// they want fall into the dropdown; the contact page and the advertising slot
// are fixed furniture on every site and are not in here.
//
// Moon Rangers and Fox Points are deliberately absent: both need a collection
// and a points backend the creator does not have.
// The links a creator can put on their contact page. Each is a platform plus
// whatever they type — a handle, a URL, an invite. What is typed is turned
// into a link by the template, so nobody has to paste a full URL for the
// obvious ones.
const LAUNCH_SOCIALS = [
  { id: 'x',        name: 'X (Twitter)', hint: 'yourhandle',        url: 'https://x.com/' },
  { id: 'youtube',  name: 'YouTube',     hint: '@yourchannel',      url: 'https://youtube.com/' },
  { id: 'tiktok',   name: 'TikTok',      hint: '@yourhandle',       url: 'https://tiktok.com/' },
  { id: 'twitch',   name: 'Twitch',      hint: 'yourchannel',       url: 'https://twitch.tv/' },
  { id: 'kick',     name: 'Kick',        hint: 'yourchannel',       url: 'https://kick.com/' },
  { id: 'instagram',name: 'Instagram',   hint: 'yourhandle',        url: 'https://instagram.com/' },
  { id: 'discord',  name: 'Discord',     hint: 'invite code',       url: 'https://discord.gg/' },
  { id: 'telegram', name: 'Telegram',    hint: 'yourhandle',        url: 'https://t.me/' },
  { id: 'github',   name: 'GitHub',      hint: 'yourhandle',        url: 'https://github.com/' },
  { id: 'storefun', name: 'Store.fun shop', hint: 'yourshop',       url: 'https://store.fun/' },
  { id: 'website',  name: 'Website',     hint: 'https://…',         url: '' },
  { id: 'email',    name: 'Email',       hint: 'you@example.com',   url: 'mailto:' }
];

const LAUNCH_FEATURES = [
  { id: 'swap',      name: 'Token Swap', earns: true, live: true,  blurb: 'Every Solana token, routed by Jupiter. You keep your plan\'s share of the fee on every swap, paid to your wallet as the swap lands.' },
  { id: 'store',     name: 'Merch',     earns: true,  live: true,  blurb: 'Links to your Store.fun shop, which takes the payment and ships the order.' },
  { id: 'book',      name: 'Bookings',  earns: true,  live: true,  blurb: 'Sell your time — spaces, streams, consulting. Paid in USDC.' },
  { id: 'cleanup',   name: 'Wallet Manager', earns: false, live: true,  blurb: 'Your audience reclaims rent from dead token accounts.' },
  { id: 'gacha',     name: 'Gacha',     earns: true,  live: false, blurb: 'Pulls for something from your collection.' },
  { id: 'wishlist',  name: 'Wishlist',  earns: true,  live: true,  blurb: 'Your wishlist, paid straight from a wallet.' },
  { id: 'defi',      name: 'Savings',   earns: true,  live: true,  blurb: 'Deposit USDC and earn on it.' },
  { id: 'mine',      name: 'Mine Bitcoin', earns: true, live: false, blurb: 'Your audience deposits USDC and earns Bitcoin, powered by Sat Rush.' },
  { id: 'travel',    name: 'Travel',    earns: true,  live: false, blurb: 'Flights and stays booked from a wallet, powered by Nomadz.' },
  { id: 'games',     name: 'Games',     earns: true,  live: false, blurb: 'Games worth playing, with something real to win.' },
  { id: 'referrals', name: 'Referrals', earns: true,  live: false, blurb: 'Platforms you use, and what your audience gets for joining.' }
];
/// The features a site may actually carry. The ones marked `live: false` are
/// published to the setup page so it can show what is coming, but a site that
/// listed one would render a tab leading nowhere -- so they are not accepted.
function liveFeatureIds() {
  return LAUNCH_FEATURES.filter(function (f) { return f.live; }).map(function (f) { return f.id; });
}

// IANA's RDAP bootstrap: every TLD mapped to its registry, republished daily.
// rdap.org was used for this and only ever answered with a 302 to the real
// registry, which the lookup read as "the registry did not answer" — so every
// .com came back unknown, which is most of what anybody would type.
const RDAP_BOOTSTRAP = 'https://data.iana.org/rdap/dns.json';

// An avatar is either a link to a picture or a picture itself. The picture is
// resized in the browser before it is sent, so this cap is generous for a
// 256px square and far too small for anything anyone would upload untouched.
const AVATAR_MAX_BYTES = 400000;

/// What may be used as a picture. A link has to be https; a picture sent
/// directly has to be a raster image the browser produced — never SVG, which
/// is a document that can carry script, and never anything else dressed as one.
function avatarProblem(avatar) {
  if (!avatar) return null;
  if (avatar.length > AVATAR_MAX_BYTES) return 'that picture is too big';
  if (/^https:\/\//i.test(avatar)) return null;
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(avatar)) return null;
  return 'that is not a picture';
}

// ── a creator's brand ─────────────────────────────────────────────────────
//
// Four colours, one heading typeface, and whether their picture is pixel art.
// The site is written against CSS variables, so the page turns these into the
// dozen it needs (src/lib/brand.ts). Only the four are stored: a creator
// should not have to pick nine shades, and a derived one cannot be wrong.
//
// A typeface is an id from this list, never a name that was typed: these are
// all on Google Fonts, which we may serve.
const BRAND_FONTS = [
  { id: 'baloo', name: 'Baloo 2' },
  { id: 'nunito', name: 'Nunito' },
  { id: 'inter', name: 'Inter' },
  { id: 'space', name: 'Space Grotesk' },
  { id: 'dm', name: 'DM Sans' },
  { id: 'fraunces', name: 'Fraunces' },
  { id: 'jet', name: 'JetBrains Mono' }
];
const BRAND_ROLES = ['bg', 'card', 'ink', 'accent'];
const BRAND_FIELDS = BRAND_ROLES.concat(['font', 'pixel']);
const HEX_RE = /^#[0-9a-f]{6}$/i;

/// Relative luminance, as WCAG defines it.
function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const parts = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (v) {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2];
}

function contrast(a, b) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/// What is wrong with a brand, as a sentence, or null. Text is held to 7:1
/// rather than the usual 4.5:1 because the softer text on the page is mixed
/// from it, and the mix has to be readable too.
function brandProblem(brand) {
  if (!brand || typeof brand !== 'object' || Array.isArray(brand)) return 'that is not a set of colours';
  for (const key of Object.keys(brand)) {
    if (BRAND_FIELDS.indexOf(key) < 0) return 'there is a setting in there we do not know';
  }
  for (const role of BRAND_ROLES) {
    // Strings only: a one-item array passes a regex test once it is turned into text.
    if (typeof brand[role] !== 'string' || !HEX_RE.test(brand[role])) {
      return 'every colour needs to be a code like #2E2440 (' + role + ')';
    }
  }
  if (brand.font !== undefined && !BRAND_FONTS.some(function (f) { return f.id === brand.font; })) {
    return 'pick one of the typefaces on the list';
  }
  if (brand.pixel !== undefined && typeof brand.pixel !== 'boolean') return 'pixel art is a yes or a no';
  for (const [on, what] of [['bg', 'the page background'], ['card', 'a card']]) {
    if (contrast(brand.ink, brand[on]) < 7) return 'your text would be too faint to read on ' + what;
  }
  return null;
}

/// What gets stored, and what is sent out again. Built field by field, so
/// nothing extra can ride along into the page. Null for anything not right.
// A wishlist picture. Stricter than an avatar on purpose: an avatar may be an
// https link because an NFT's art lives on somebody else's CDN, but a wishlist
// item has no such case, so only a data URL is taken. That removes the whole
// question of what is behind a link -- we never fetch it, it cannot rot, and
// it cannot quietly become something else after it was approved.
//
// Checked here as well as in the browser, because the browser is where a
// member is helped and the server is where they are stopped. Never SVG: that
// is a document that can carry script, and it would be rendered on a page that
// strangers read.
// Measured, not guessed. What the browser actually produces at 256px webp
// q0.85: a flat graphic ~1 KB, a realistic product shot ~7 KB, and pure
// incompressible noise ~67 KB. 96 KB is therefore ample headroom over the
// worst honest case, and a tenth of what the first version let through.
// The cap is the real control, because the browser's resizing can be skipped
// by anyone posting to the endpoint directly.
const WISHLIST_IMAGE_MAX_BYTES = 96000;
const WISHLIST_IMAGE_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/;

/// The cache key for a picture: whatever the database can cheaply tell us
/// about it, reduced to characters that are safe in a URL and an ETag.
function photoTag(fingerprint) {
  return String(fingerprint).replace(/[^A-Za-z0-9]/g, '').slice(0, 24);
}

function wishlistImageProblem(image) {
  if (image === null || image === undefined || image === '') return null;
  if (typeof image !== 'string') return 'that is not a picture';
  if (image.length > WISHLIST_IMAGE_MAX_BYTES) return 'that picture is too big — try a smaller one';
  if (!WISHLIST_IMAGE_RE.test(image)) return 'that is not a picture we can show — use a PNG, JPEG or WebP';
  return null;
}

/// The member's own rough figure. Null when they leave it out, which is fine:
/// the row simply shows no number rather than showing a wrong one.
function cleanWishPrice(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  const n = Number(raw);
  if (!isFinite(n) || n <= 0) return null;
  // Above this it is a typo or a joke, and either way not something anybody is
  // buying a stranger off a wishlist.
  if (n > 100000) return null;
  return Math.round(n * 100) / 100;
}

function cleanBrand(raw) {
  if (brandProblem(raw)) return null;
  const out = {};
  for (const role of BRAND_ROLES) out[role] = raw[role].toLowerCase();
  out.font = raw.font || 'baloo';
  out.pixel = raw.pixel === true;
  return out;
}

/// The stored brand, checked again on the way out: a row written before a
/// typeface left the list, or edited by hand, gives the house colours rather
/// than a broken page.
function storedBrand(text) {
  if (!text) return null;
  try { return cleanBrand(JSON.parse(text)); } catch (e) { return null; }
}

/// The links a creator typed, turned into what the page will show. Anything
/// not on the list is dropped rather than trusted.
function cleanSocials(raw) {
  const out = [];
  if (!Array.isArray(raw)) return out;
  for (const item of raw.slice(0, LAUNCH_SOCIALS.length)) {
    const def = LAUNCH_SOCIALS.find(function (x) { return x.id === (item && item.id); });
    if (!def) continue;
    // `value` is what a creator typed; `label` is what was stored from it.
    // Both are read so a stored row can be put back through this on the way
    // out, which is the only way a platform removed from the list stops
    // rendering on sites that already chose it.
    const value = String((item && (item.value !== undefined ? item.value : item.label)) || '').trim().slice(0, 200);
    if (!value) continue;
    if (out.some(function (o) { return o.id === def.id; })) continue;   // one each
    let href;
    if (def.id === 'website') {
      // Typed by hand, so it is the one that has to be checked hardest.
      if (!/^https:\/\/[^\s]+$/i.test(value)) continue;
      href = value;
    } else if (def.id === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) continue;
      href = 'mailto:' + value;
    } else {
      // A handle, however they typed it. Anything that is not one is dropped
      // rather than pasted into a URL.
      let handle = value.replace(/^@/, '');
      // A shop is a page, not a handle, so people paste its whole address.
      // Only store.fun's own is unwrapped; anything else still fails below.
      if (def.id === 'storefun') handle = handle.replace(/^(https:\/\/)?(www\.)?store\.fun\//i, '').replace(/\/+$/, '');
      if (!/^[A-Za-z0-9._-]{1,100}$/.test(handle)) continue;
      href = def.url + handle;
    }
    out.push({ id: def.id, name: def.name, label: value, href: href });
  }
  return out;
}

/// A subdomain that can be typed, said aloud and put in a URL bar without
/// surprises: lower case, no leading or trailing dash, nothing reserved.
function slugProblem(slug) {
  if (!slug) return 'pick a name';
  if (slug.length < 3) return 'that is too short — three characters or more';
  if (slug.length > 32) return 'that is too long — 32 characters or fewer';
  if (!/^[a-z0-9-]+$/.test(slug)) return 'letters, numbers and dashes only';
  if (/^-|-$/.test(slug)) return 'it cannot start or end with a dash';
  if (/--/.test(slug)) return 'no double dashes';
  if (LAUNCH_RESERVED.indexOf(slug) >= 0) return 'that one is spoken for';
  return null;
}

/// Whether a real domain is already registered, asked of the registry itself.
/// Returns null when the question could not be answered, which is different
/// from "it is free" and must never be shown as though it were.
/// Which RDAP service answers for a TLD. Cached for a day: the bootstrap is a
/// sizeable file covering twelve hundred TLDs and it changes about that often.
async function rdapBase(env, tld) {
  if (RDAP_HOSTS[tld]) return RDAP_HOSTS[tld];
  const cache = caches.default;
  const key = new Request('https://rdap-bootstrap.cache/dns.json');
  let doc = null;
  const hit = await cache.match(key);
  if (hit) doc = await hit.json().catch(function () { return null; });
  if (!doc) {
    const res = await fetch(RDAP_BOOTSTRAP);
    if (!res.ok) return null;
    doc = await res.json().catch(function () { return null; });
    if (!doc) return null;
    await cache.put(key, new Response(JSON.stringify(doc), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=86400' }
    }));
  }
  for (const svc of doc.services || []) {
    if ((svc[0] || []).indexOf(tld) >= 0) {
      const base = (svc[1] || [])[0];
      return base ? (base.slice(-1) === '/' ? base : base + '/') : null;
    }
  }
  return null;
}

/// One registry, asked once. 404 means nobody owns it, a 200 means somebody
/// does, and anything else is null — unknown, which is never shown as free.
async function rdapAsk(url) {
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/rdap+json' },
      redirect: 'follow'
    });
    if (res.status === 404) return false;
    if (res.ok) return true;
    return null;
  } catch (e) {
    return null;
  }
}

async function domainTaken(env, name) {
  const tld = String(name).split('.').pop().toLowerCase();
  const base = await rdapBase(env, tld);
  // A TLD nobody publishes a registry for cannot be checked at all. That is
  // not the same as free, and must never be shown as though it were — and the
  // fallback below cannot tell those apart either, since it answers 404 both
  // for a name nobody owns and for a TLD it has never heard of. So an unknown
  // TLD stops here rather than borrowing an answer that means something else.
  if (!base) return null;

  const direct = await rdapAsk(base + 'domain/' + encodeURIComponent(name));
  if (direct !== null) return direct;

  // Some registries answer from a laptop and not from here — .xyz's does
  // exactly that, which left every .xyz unknown however long somebody waited.
  // rdap.org forwards to whichever registry owns the name, from a host this
  // can reach. Only reached when a registry we know of did not answer, so a
  // working direct route is never replaced by a slower indirect one.
  return await rdapAsk('https://rdap.org/domain/' + encodeURIComponent(name));
}

// ── a creator's own domain ────────────────────────────────────────────────
//
// Three ways a site gets an address, and only the first is built:
//
//   1. <slug>.solquicks.com, which every site gets and which needs nothing.
//   2. A domain the creator already owns, pointed here and proved by a TXT
//      record. Built below.
//   3. A domain bought through us, with our markup. NOT built: it means a
//      registrar account, money leaving our account before theirs arrives,
//      and a renewal date per creator. Designed in docs/plans, switched off
//      until there is a reseller account behind it.
//
// The proof is a token the creator puts in DNS. Until it checks out the claim
// routes nothing and reserves nothing, because a claim is not ownership and
// the old unique index let an unproven claim block the real owner.
const DOMAIN_PROOF_PREFIX = 'solquicks-site-verification=';
const DOMAIN_PROOF_HOST = '_solquicks';

/// A fresh proof token. Long enough that nobody guesses it, and tied to
/// nothing else we sign so it cannot stand in for another permission.
function newDomainProof() {
  return crypto.randomUUID().replace(/-/g, '');
}

/// The TXT records at _solquicks.<domain>, over DNS-over-HTTPS.
///
/// Returns null when the lookup itself failed, which is NOT the same as "no
/// record": a creator whose DNS is slow must be told to try again, never told
/// their domain is not theirs.
async function domainTxt(name) {
  const url = 'https://cloudflare-dns.com/dns-query?type=TXT&name=' +
    encodeURIComponent(DOMAIN_PROOF_HOST + '.' + name);
  try {
    const res = await fetch(url, { headers: { Accept: 'application/dns-json' } });
    if (!res.ok) return null;
    const body = await res.json();
    if (!body || typeof body.Status !== 'number') return null;
    // NXDOMAIN is a real answer meaning no record, not a failed lookup.
    if (body.Status === 3) return [];
    if (body.Status !== 0) return null;
    return (body.Answer || [])
      .map(function (a) { return String(a.data || '').replace(/^"|"$/g, ''); });
  } catch (e) {
    return null;
  }
}

/// How long a proof stands before it is looked at again. A domain that changes
/// hands, or whose record is taken out, would otherwise keep serving the old
/// creator's site for good: proved once would mean proved for ever.
const DOMAIN_RECHECK_MS = 7 * 24 * 60 * 60 * 1000;
/// Two looks in a row with no record before a live domain is taken down. One
/// is not enough: a single bad answer should never cost somebody their address.
const DOMAIN_MISSES_ALLOWED = 2;
/// How soon to look again once a look has already come back empty. A week
/// between the two means a record taken out on day 1 goes on serving until
/// day 16, which is far too long -- and longer still if proof ever grants
/// sign-in as well as routing.
const DOMAIN_MISS_RECHECK_MS = 24 * 60 * 60 * 1000;
/// How long a domain may go on being unanswerable before we stop serving it.
/// Dead nameservers answer "could not tell" for ever, so without a limit such a
/// domain is proved for good by never replying. Warned about well before.
const DOMAIN_UNKNOWN_WARN_MS = 14 * 24 * 60 * 60 * 1000;
const DOMAIN_UNKNOWN_MAX_MS = 30 * 24 * 60 * 60 * 1000;

/// Looks again at the proofs that have gone longest unlooked-at, a few a run.
///
/// Every write here is bound to the slug AND the domain AND the proof it was
/// checking, because the lookup is awaited and a creator can claim a different
/// domain while it is in flight. Binding the slug alone marks whatever is in
/// the row by then as proved -- which is somebody else's domain if they timed
/// it, and timing it is easy when the attacker runs the nameserver that is
/// holding our lookup open.
///
/// Ordered by when each was last LOOKED AT, not when it was last confirmed. A
/// failed lookup leaves the confirmation alone, so ordering by that picks the
/// same unanswerable rows every run and never reaches the rest.
async function recheckDomains(env) {
  const now = Date.now();
  const rows = await env.DB.prepare(
    'SELECT slug, domain, domain_proof, domain_misses, domain_unknown_since FROM sites ' +
    'WHERE domain IS NOT NULL AND domain_verified_at IS NOT NULL ' +
    'AND COALESCE(domain_checked_at, domain_verified_at) < ' +
    'CASE WHEN domain_misses > 0 THEN ? ELSE ? END ' +
    'ORDER BY COALESCE(domain_checked_at, domain_verified_at) ASC LIMIT 5'
  ).bind(now - DOMAIN_MISS_RECHECK_MS, now - DOMAIN_RECHECK_MS).all();

  let dropped = 0;
  for (const row of (rows.results || [])) {
    const proved = await domainProved(row.domain, row.domain_proof);
    // The attempt is recorded whatever came back, so this row goes to the back
    // of the queue even when nothing could be learned from it.
    const touch = async (sets, args) => {
      // When the write un-proves the domain, the sessions it minted go in the
      // same batch (section 6). Batched rather than run after, so there is no
      // moment where the proof is gone and the tokens still work.
      //
      // The delete is NOT conditioned on the update's WHERE, and the comment
      // here used to claim it was -- caught in review. It deletes this site's
      // sessions by slug even when the claim moved underneath us and the
      // update therefore changed nothing. That is deliberate now I have
      // looked at it properly: if the claim moved, those sessions were minted
      // against a domain this site no longer holds, so they should go either
      // way. The failure it could cause is somebody being signed out of a
      // shop they can sign back into; the failure the other way round is a
      // token outliving the proof it was granted under.
      const ends = / domain_verified_at = NULL/.test(sets);
      const update = env.DB.prepare(
        'UPDATE sites SET domain_checked_at = ?' + sets +
        ' WHERE slug = ? AND domain = ? AND domain_proof IS ?'
      ).bind(now, ...args, row.slug, row.domain, row.domain_proof);
      if (!ends) {
        const only = await update.run();
        return (only.meta && only.meta.changes) === 1;
      }
      const [r] = await env.DB.batch([
        update,
        env.DB.prepare('DELETE FROM sessions WHERE site_slug = ?').bind(row.slug),
      ]);
      // Zero rows means the claim moved while we were waiting on DNS. That is
      // not an error; it means this answer is about a domain the site no
      // longer claims, so it must not be written anywhere.
      return (r.meta && r.meta.changes) === 1;
    };

    if (proved === null) {
      const since = row.domain_unknown_since || now;
      const forHowLong = now - since;
      if (forHowLong >= DOMAIN_UNKNOWN_MAX_MS) {
        if (await touch(', domain_verified_at = NULL, domain_unknown_since = NULL', [])) {
          dropped += 1;
          // The join already refuses these hosts; this only shortens the
          // window in this isolate from a minute to nothing.
          forgetOrigin(row.domain);
          forgetOrigin('www.' + row.domain);
          await alert(env, '🔌 ' + row.domain + ' has not answered a lookup in ' +
            Math.round(forHowLong / 86400000) + ' days, so it has stopped serving ' + row.slug +
            '. Its nameservers look dead. Tell the creator before they notice themselves.');
        }
        continue;
      }
      await touch(', domain_unknown_since = ?', [since]);
      if (row.domain_unknown_since && forHowLong >= DOMAIN_UNKNOWN_WARN_MS) {
        await alertOnce(env, 'domain-quiet-' + row.slug + '-' + row.domain,
          '🤔 ' + row.domain + ' has not answered a lookup in ' +
          Math.round(forHowLong / 86400000) + ' days, and serves ' + row.slug +
          '. It still works, but it stops in ' +
          Math.round((DOMAIN_UNKNOWN_MAX_MS - forHowLong) / 86400000) + ' days if nothing changes.');
      }
      continue;
    }

    if (proved) {
      await touch(', domain_verified_at = ?, domain_misses = 0, domain_unknown_since = NULL', [now]);
      continue;
    }

    // Found nothing. One missing answer is not enough to take a domain down.
    const misses = (row.domain_misses || 0) + 1;
    if (misses < DOMAIN_MISSES_ALLOWED) {
      await touch(', domain_misses = ?, domain_unknown_since = NULL', [misses]);
      continue;
    }
    if (await touch(', domain_verified_at = NULL, domain_misses = ?, domain_unknown_since = NULL', [misses])) {
      forgetOrigin(row.domain);
      forgetOrigin('www.' + row.domain);
      dropped += 1;
      await alert(env, '🔌 A domain stopped proving itself — ' + row.domain +
        ' no longer carries the record for ' + row.slug + ', on two looks in a row, so it has ' +
        'stopped serving that site. Tell the creator: the record can be added again and re-checked.');
    }
  }
  return dropped;
}

/// Does this domain carry the proof we issued? null means we could not tell.
async function domainProved(name, proof) {
  if (!name || !proof) return false;
  const txt = await domainTxt(name);
  if (txt === null) return null;
  return txt.some(function (t) { return t.trim() === DOMAIN_PROOF_PREFIX + proof; });
}

const SWAP_POINTS_PER_USD = 1;
const SWAP_POINTS_DAILY_CAP = 500;
const SWAP_POINTS_MIN_USD = 5;

/// USD prices for up to 50 mints per call. Unreliable prices come back missing,
/// which callers treat as "unpriced", never as zero.
async function jupPrices(env, mints) {
  const ids = mints.filter(Boolean).join(',');
  if (!ids) return {};
  const res = await jupFetch(env, '/price/v3?ids=' + ids);
  if (!res.ok) return {};
  return await res.json().catch(function () { return {}; });
}

/// Reads a finished swap off the chain: who signed it, what they gave up and
/// got back, and whether this site's fee was paid. Everything is taken from the
/// transaction itself rather than the client, which could claim any number.
async function inspectSwap(env, signature) {
  const res = await fetch('https://mainnet.helius-rpc.com/?api-key=' + env.HELIUS_API_KEY, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0', id: 's', method: 'getTransaction',
      params: [signature, { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0, commitment: 'confirmed' }]
    })
  });
  const data = await res.json();
  const tx = data && data.result;
  if (!tx) return { ok: false, error: 'swap not found yet' };
  if (tx.meta && tx.meta.err) return { ok: false, error: 'that swap failed' };

  const keys = tx.transaction.message.accountKeys.map(function (k) { return k.pubkey || k; });
  const wallet = keys[0];

  // Whole base units, not the floating uiAmount: 5.001 - 5 in floating point is
  // 0.001000000000000334, and that is what would be stored as the fee.
  const decimals = {};
  const owned = function (rows, who) {
    const out = {};
    for (const r of rows || []) {
      if (who ? r.owner !== who : false) continue;
      const key = who ? r.mint : r.accountIndex;
      decimals[r.mint] = r.uiTokenAmount.decimals;
      out[key] = (out[key] || 0n) + BigInt(r.uiTokenAmount.amount || '0');
    }
    return out;
  };
  const ui = function (raw, mint) { return Number(raw) / Math.pow(10, decimals[mint] || 0); };
  const pre = owned(tx.meta.preTokenBalances, wallet);
  const post = owned(tx.meta.postTokenBalances, wallet);
  const spent = {}, received = {};
  for (const mint of new Set(Object.keys(pre).concat(Object.keys(post)))) {
    const delta = (post[mint] || 0n) - (pre[mint] || 0n);
    if (delta < 0n) spent[mint] = ui(-delta, mint);
    if (delta > 0n) received[mint] = ui(delta, mint);
  }
  // the fee shows as a balance increase on one of this site's fee accounts
  let feePaid = null;
  const feeAccounts = Object.values(SWAP_FEE_ACCOUNTS);
  const preIdx = owned(tx.meta.preTokenBalances, null), postIdx = owned(tx.meta.postTokenBalances, null);
  for (const r of tx.meta.postTokenBalances || []) {
    if (feeAccounts.indexOf(keys[r.accountIndex]) < 0) continue;
    const delta = postIdx[r.accountIndex] - (preIdx[r.accountIndex] || 0n);
    if (delta > 0n) feePaid = { mint: r.mint, amount: ui(delta, r.mint) };
  }
  // or, on a pair with no fee account, as SOL arriving at the treasury
  let solFee = 0;
  const treasuryIdx = env.TREASURY_WALLET ? keys.indexOf(env.TREASURY_WALLET) : -1;
  if (!feePaid && treasuryIdx > 0) {
    solFee = Math.max(0, (tx.meta.postBalances[treasuryIdx] || 0) - (tx.meta.preBalances[treasuryIdx] || 0));
    if (solFee) feePaid = { mint: SOL_MINT, amount: solFee / 1e9, native: true };
  }

  // native SOL, with the network fee and a SOL-paid swap fee excluded so
  // neither is counted as volume
  const solDelta = ((tx.meta.postBalances[0] || 0) - (tx.meta.preBalances[0] || 0) + (tx.meta.fee || 0) + solFee) / 1e9;
  if (solDelta < 0) spent[SOL_MINT] = (spent[SOL_MINT] || 0) - solDelta;
  if (solDelta > 0) received[SOL_MINT] = (received[SOL_MINT] || 0) + solDelta;

  return { ok: true, wallet: wallet, spent: spent, received: received, feePaid: feePaid, ts: (tx.blockTime || 0) * 1000 };
}

/// What the wallet gave up in a swap, in dollars — the largest priced leg.
/// Awards swap points for one signature. Lifted out of the request handler so
/// the scheduled sweep can run the identical rules — the page used to be the
/// only thing that could award, which meant closing the tab lost the points.
///
/// The wallet is NOT taken on trust: `swapValueUsd` refuses a signature the
/// wallet did not sign, and the sweep reads the wallet off the chain anyway.
async function awardSwapPointsFor(env, signature, wallet) {
  const seen = await env.DB.prepare('SELECT points FROM swap_awards WHERE signature = ?')
    .bind(signature).first();
  if (seen) return { ok: true, awarded: 0, already: true };

  const v = await swapValueUsd(env, signature, wallet);
  if (!v.ok) return { ok: false, error: v.error };
  if (v.usd < SWAP_POINTS_MIN_USD) {
    return { ok: true, awarded: 0, tooSmall: true, usd: v.usd };
  }

  const dayStart = Date.now() - (Date.now() % 86400000);
  const want = Math.round(v.usd * SWAP_POINTS_PER_USD);

  // The insert is the lock: two awards for one signature cannot both land, so
  // the page and the sweep racing each other is harmless. The daily cap is
  // worked out inside the same statement (security fix 2026-10-29, M1), so
  // parallel awards for different swaps cannot each see the same room.
  const wrote = await env.DB.prepare(
    'INSERT INTO swap_awards (signature, wallet, usd, points, ts) ' +
    'SELECT ?, ?, ?, MIN(?, MAX(0, ? - (SELECT COALESCE(SUM(points), 0) FROM swap_awards WHERE wallet = ? AND ts >= ?))), ? WHERE 1 ' +
    'ON CONFLICT(signature) DO NOTHING'
  ).bind(signature, wallet, v.usd, want, SWAP_POINTS_DAILY_CAP, wallet, dayStart, Date.now()).run();
  if (wrote.meta.changes !== 1) return { ok: true, awarded: 0, already: true };
  const got = await env.DB.prepare('SELECT points FROM swap_awards WHERE signature = ?').bind(signature).first();
  const points = (got && got.points) || 0;
  const room = points < want ? points : SWAP_POINTS_DAILY_CAP;
  if (points > 0) await addPoints(env, wallet, 'swap', points);
  return { ok: true, awarded: points, usd: v.usd, cappedOut: points === 0 && room === 0, room: room };
}

async function swapValueUsd(env, signature, wallet) {
  const s = await inspectSwap(env, signature);
  if (!s.ok) return s;
  if (s.wallet !== wallet) return { ok: false, error: 'that swap was not signed by your wallet' };
  const mints = Object.keys(s.spent);
  if (!mints.length) return { ok: false, error: 'no swap found in that transaction' };

  const prices = await jupPrices(env, mints);
  let best = 0;
  for (const mint of mints) {
    const p = prices[mint] && Number(prices[mint].usdPrice);
    if (!p) continue;
    best = Math.max(best, s.spent[mint] * p);
  }
  if (!best) return { ok: false, error: 'could not value that swap' };
  return { ok: true, usd: best };
}


// ── WALLET CLEANUP ──────────────────────────────────────────────────────────
// Two very different jobs behind one screen. Closing an EMPTY token account
// destroys nothing and hands back the rent Solana was holding. Burning a token
// that still has a balance destroys it forever. The scan below exists mainly to
// keep those two apart, and to make sure nothing valuable is ever mistaken for
// junk — an unpriced token is suspicious, not worthless.

const TOKEN_PROGRAM_ID = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
const TOKEN_2022_PROGRAM_ID = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';
const CLEANUP_FEE_PCT = 10;
// Closing an empty account is the behaviour worth encouraging — it costs the
// holder nothing and tidies the chain. Burning earns more because it is a
// bigger commitment, but not so much more that it tempts anyone to burn.
const CLOSE_POINTS_PER_ACCOUNT = 2;
const BURN_POINTS_PER_ACCOUNT = 5;
const BURN_POINTS_DAILY_CAP = 250;

async function rpcCall(env, method, params) {
  const res = await fetch('https://mainnet.helius-rpc.com/?api-key=' + env.HELIUS_API_KEY, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 'c', method: method, params: params })
  });
  if (!res.ok) throw new Error('rpc ' + res.status);
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || 'rpc error');
  return data.result;
}

/// The helpers finance.js borrows from this file.
function checkoutDeps(ctx) {
  return {
    json, getSession, signInFirst, rateLimited, tooMany, tokenMatches, alert, logError,
    verifyInvoice, retryableLookup, paymentRpc, alertOnce, newReference, newId, refCode, usdcMint: USDC_MINT,
    siteHost, ourOwnHost, sendEmail, newDomainProof, domainProved, setSiteHosts,
    waitUntil: function (p) { if (ctx) ctx.waitUntil(p); },
    isAdmin: function (request, env) { return checkoutAdmin(checkoutDeps(), request, env); }
  };
}

function takeoverDeps() {
  return {
    json, getSession, signInFirst, alert, alertOnce, logError, rpcCall, programAddress, b58ToBytes, b58encode,
    ownsSite, isWallet, tokenInfo
  };
}

function financeDeps() {
  return { json, jupFetch, rpcCall, tokenInfo, tokenCard, getSession, rateLimited, tooMany, logError, isWallet };
}

/// Every fungible token a wallet holds, with a dollar value, largest first — so
/// the swap can start from what someone owns rather than a search box. Reads
/// both token programs: the balance line used to look only under the classic
/// one, so a Token-2022 token like PYUSD never showed a balance at all.
async function walletHoldings(env, wallet) {
  const SOL = 'So11111111111111111111111111111111111111112';
  const byMint = {};
  for (const programId of [TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID]) {
    const res = await rpcCall(env, 'getTokenAccountsByOwner',
      [wallet, { programId: programId }, { encoding: 'jsonParsed' }]);
    for (const item of (res && res.value) || []) {
      const info = item.account.data.parsed.info;
      const t = info.tokenAmount;
      if (t.amount === '0') continue;
      if (t.amount === '1' && t.decimals === 0) continue; // the shape of an NFT
      // wrapped SOL is left out: swaps spend native SOL, and showing both would
      // count the same money twice
      if (info.mint === SOL) continue;
      const cur = byMint[info.mint] || { mint: info.mint, decimals: t.decimals, raw: 0n, programId: programId };
      cur.raw += BigInt(t.amount);
      byMint[info.mint] = cur;
    }
  }
  const lamports = await rpcCall(env, 'getBalance', [wallet]);
  const native = (lamports && lamports.value) || 0;

  const list = Object.values(byMint);
  if (native > 0) list.unshift({ mint: SOL, decimals: 9, raw: BigInt(native), programId: null });
  for (const t of list) t.amount = Number(t.raw) / Math.pow(10, t.decimals);

  // prices in batches of 50; a wallet full of airdropped spam is capped rather
  // than allowed to cost dozens of calls
  const priced = list.slice(0, 200);
  const prices = {};
  for (let i = 0; i < priced.length; i += 50) {
    Object.assign(prices, await jupPrices(env, priced.slice(i, i + 50).map(function (t) { return t.mint; })));
  }
  for (const t of priced) {
    const info = prices[t.mint] || {};
    const p = Number(info.usdPrice);
    // Tokens with the scaled-UI-amount extension (xStocks) are priced per
    // scaled unit; `amount` here is unscaled, so it needs the prescaled price.
    const scaled = info.scaledUiConfig || null;
    const multiplier = (scaled && Number(scaled.multiplier)) || 1;
    t.price = p || null;
    t.uiAmount = t.amount * multiplier;
    t.usd = p ? t.uiAmount * p : null;
    t.change24h = info.priceChange24h === undefined ? null : Number(info.priceChange24h);
  }
  priced.sort(function (a, b) { return (b.usd || 0) - (a.usd || 0); });

  // names and icons for the first 100, which is the most the lookup takes
  const top = priced.slice(0, 100);
  const meta = {};
  if (top.length) {
    const res = await jupFetch(env, '/tokens/v2/search?query=' + top.map(function (t) { return t.mint; }).join(','));
    const found = res.ok ? await res.json().catch(function () { return []; }) : [];
    for (const m of Array.isArray(found) ? found : []) meta[m.id] = m;
  }

  let totalUsd = 0;
  const tokens = top.map(function (t) {
    const m = meta[t.mint] || {};
    if (t.usd) totalUsd += t.usd;
    return {
      mint: t.mint,
      symbol: m.symbol || (t.mint === SOL ? 'SOL' : t.mint.slice(0, 4) + '…'),
      // this entry is native SOL; Jupiter's metadata names the mint "Wrapped SOL"
      name: t.mint === SOL ? 'Solana' : (m.name || ''),
      icon: m.icon || null,
      decimals: t.decimals,
      verified: !!m.isVerified,
      amount: t.amount,
      uiAmount: t.uiAmount,
      price: t.price,
      change24h: t.change24h,
      stock: isXStock(t.mint),
      usd: t.usd === null ? null : Math.round(t.usd * 100) / 100
    };
  });
  return { wallet: wallet, tokens: tokens, totalUsd: Math.round(totalUsd * 100) / 100, more: Math.max(0, list.length - tokens.length) };
}

/// Stores one swap for the wallet's history, valued and named at the time it
/// happened. Anyone may report a signature, because nothing about it is taken
/// on trust: the wallet, the tokens, the amounts and whether the fee was paid
/// all come from the chain.
async function recordSwap(env, signature) {
  const s = await inspectSwap(env, signature);
  if (!s.ok) return s;
  const spent = Object.keys(s.spent), received = Object.keys(s.received);
  if (!spent.length || !received.length) return { ok: false, error: 'no swap found in that transaction' };

  const prices = await jupPrices(env, spent.concat(received, s.feePaid && s.feePaid.native ? [SOL_MINT] : []));
  const price = function (m) { return (prices[m] && Number(prices[m].usdPrice)) || 0; };
  const biggest = function (legs) {
    return Object.keys(legs).sort(function (a, b) { return legs[b] * price(b) - legs[a] * price(a); })[0];
  };
  const inMint = biggest(s.spent), outMint = biggest(s.received);
  const usd = s.spent[inMint] * price(inMint) || s.received[outMint] * price(outMint) || null;

  // The fee rate actually charged, read back from the chain: taken from what was
  // spent, or out of what would have been received. A Moon Ranger holder pays
  // half, so on a discounted swap the saving equals the fee that was paid.
  let feeBps = null, savedUsd = 0;
  let feePaid = s.feePaid;
  if (feePaid && feePaid.native) {
    // paid in SOL on the side, so the rate is the fee's dollar value over the swap's
    if (usd) feeBps = Math.round(feePaid.amount * price(SOL_MINT) / usd * 10000);
    // Anyone can send the treasury a few lamports alongside a swap made elsewhere.
    // Well short of the holder rate is not this site's fee, and does not count.
    if (feeBps === null || feeBps < HOLDER_SWAP_FEE_BPS * 0.8) {
      feePaid = null;
      feeBps = null;
    } else {
      savedUsd = savedOn(feePaid.amount * price(SOL_MINT), feeBps);
    }
  } else if (feePaid) {
    const base = s.feePaid.mint === inMint ? s.spent[inMint]
      : s.feePaid.mint === outMint ? s.received[outMint] + s.feePaid.amount : 0;
    if (base > 0) feeBps = Math.round(s.feePaid.amount / base * 10000);
    savedUsd = savedOn(s.feePaid.amount * price(s.feePaid.mint), feeBps);
  }

  const symbols = {};
  try {
    const res = await jupFetch(env, '/tokens/v2/search?query=' + inMint + ',' + outMint);
    for (const m of (res.ok ? await res.json() : []) || []) symbols[m.id] = m.symbol;
  } catch (e) { /* the mint is still stored; a symbol is only a label */ }

  const row = {
    signature: signature, wallet: s.wallet,
    in_mint: inMint, in_symbol: symbols[inMint] || null, in_amount: s.spent[inMint],
    out_mint: outMint, out_symbol: symbols[outMint] || null, out_amount: s.received[outMint],
    usd: usd === null ? null : Math.round(usd * 100) / 100,
    fee_mint: feePaid ? feePaid.mint : null, fee_amount: feePaid ? feePaid.amount : null,
    fee_bps: feeBps, saved_usd: savedUsd,
    ts: s.ts || Date.now()
  };
  await env.DB.prepare(
    'INSERT INTO swaps (signature, wallet, in_mint, in_symbol, in_amount, out_mint, out_symbol, out_amount, usd, fee_mint, fee_amount, fee_bps, saved_usd, ts) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(signature) DO NOTHING'
  ).bind(row.signature, row.wallet, row.in_mint, row.in_symbol, row.in_amount, row.out_mint, row.out_symbol,
    row.out_amount, row.usd, row.fee_mint, row.fee_amount, row.fee_bps, row.saved_usd, row.ts).run();

  // Every swap passes through here exactly once — from the page, from the
  // reconciler, and from the history backfill — which makes it the one place
  // an invite can be paid without counting a swap twice. A failure here must
  // not lose the swap itself, which is the record everything else is built on.
  try {
    await accrueInvite(env, row);
  } catch (e) {
    await logError(env, 'invite.accrue', (e && e.message) || e);
  }
  return { ok: true, swap: row };
}

// ── WEEKLY SWAP LEADERBOARD ──
// Volume counts only swaps that paid this site's fee, so a wallet cannot pad its
// total with swaps made anywhere else. Weeks run Monday 00:00 UTC to Monday.
const WEEKLY_SWAP_PRIZES = [500, 250, 100];   // Fox Points for 1st, 2nd, 3rd
const WEEKLY_SWAP_MIN_USD = 25;               // the least a wallet must swap in a week to place

function weekStart(ts) {
  const d = new Date(ts);
  const monday = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - ((d.getUTCDay() + 6) % 7) * 86400000;
  return monday;
}

async function weeklySwapTop(env, start, limit) {
  const rows = await env.DB.prepare(
    'SELECT wallet, ROUND(SUM(usd), 2) AS usd, COUNT(*) AS swaps FROM swaps ' +
    'WHERE fee_mint IS NOT NULL AND usd IS NOT NULL AND ts >= ? AND ts < ? ' +
    'GROUP BY wallet ORDER BY SUM(usd) DESC LIMIT ?'
  ).bind(start, start + WEEK_MS, limit).all();
  return rows.results || [];
}

/// Records every swap that paid a fee in the last stretch, read from the fee
/// accounts themselves. The page records its own swaps as they happen, but a
/// closed tab would otherwise leave a swap off the leaderboard.
// How long a signature stays worth chasing. A swap that has not landed inside
// this has expired — a blockhash is good for about a minute — so anything still
// pending by now is never going to land.
const PENDING_SWAP_TTL_MS = 2 * 3600000;
const PENDING_SWAP_TRIES = 12;

/// Finishes swaps the browser started and could not finish.
///
/// Recording used to happen only in the page, after confirmation: close the tab,
/// lose signal, or hit a wallet that never answers, and a swap that really
/// happened was invisible to this site forever — no points, missing from your
/// history and off the leaderboard. One did exactly that on 2026-10-09.
///
/// The page now hands over the signature the moment it has one, before
/// confirming, so this can finish the job on its own. Nothing here is taken on
/// trust: the signature is just a lookup key, and the chain decides whether it
/// is a swap at all and whose it is.
async function settlePendingSwaps(env) {
  if (!env.HELIUS_API_KEY) return;
  const rows = await env.DB.prepare(
    'SELECT signature, created_at, tries FROM pending_swaps ORDER BY created_at LIMIT 25'
  ).all().catch(function () { return { results: [] }; });

  for (const r of rows.results || []) {
    const tooOld = Date.now() - r.created_at > PENDING_SWAP_TTL_MS;
    const tooMany = (r.tries || 0) >= PENDING_SWAP_TRIES;

    const done = await env.DB.prepare('SELECT signature FROM swaps WHERE signature = ?')
      .bind(r.signature).first();
    if (done) {
      // the page got there first, or an earlier run did
      await env.DB.prepare('DELETE FROM pending_swaps WHERE signature = ?').bind(r.signature).run();
      continue;
    }

    if (tooOld || tooMany) {
      await env.DB.prepare('DELETE FROM pending_swaps WHERE signature = ?').bind(r.signature).run();
      continue;
    }

    await env.DB.prepare('UPDATE pending_swaps SET tries = tries + 1, last_try = ? WHERE signature = ?')
      .bind(Date.now(), r.signature).run();

    const rec = await recordSwap(env, r.signature).catch(function (e) {
      return { ok: false, error: (e && e.message) || 'record failed' };
    });
    if (!rec || !rec.ok) continue;      // not landed yet; another run will try

    // Recorded, so the points are owed too. The wallet comes off the chain,
    // never from whoever posted the signature.
    const s = await inspectSwap(env, r.signature).catch(function () { return null; });
    if (s && s.ok && s.wallet) {
      await awardSwapPointsFor(env, r.signature, s.wallet).catch(function (e) {
        return logError(env, 'pending.award', (e && e.message) || e);
      });
    }
    await env.DB.prepare('DELETE FROM pending_swaps WHERE signature = ?').bind(r.signature).run();
  }
}

async function recordFeeAccountSwaps(env) {
  if (!env.HELIUS_API_KEY) return;
  // the treasury is where SOL-paid fees land, alongside booking and ad payments
  const watched = Object.values(SWAP_FEE_ACCOUNTS).concat(env.TREASURY_WALLET ? [env.TREASURY_WALLET] : []);
  for (const account of watched) {
    const list = await rpcCall(env, 'getSignaturesForAddress', [account, { limit: 25 }]).catch(function () { return []; });
    const sigs = (list || []).filter(function (x) { return !x.err; }).map(function (x) { return x.signature; });
    if (!sigs.length) continue;
    const marks = sigs.map(function () { return '?'; }).join(',');
    const known = await env.DB.prepare(
      'SELECT signature FROM swaps WHERE signature IN (' + marks + ') ' +
      "UNION SELECT substr(k, 9) FROM kv_cache WHERE k IN (" + marks + ')'
    ).bind(...sigs, ...sigs.map(function (s) { return 'notswap:' + s; })).all();
    const seen = new Set((known.results || []).map(function (r) { return r.signature; }));
    for (const sig of sigs) {
      if (seen.has(sig)) continue;
      const r = await recordSwap(env, sig).catch(function () { return null; });
      // a payment that is not a swap is remembered, so it is not fetched again every run
      if (r && !r.ok && r.error !== 'swap not found yet') {
        await env.DB.prepare("INSERT OR IGNORE INTO kv_cache (k, n, ts) VALUES (?, 0, ?)")
          .bind('notswap:' + sig, Date.now()).run().catch(function () {});
      }
    }
  }
}

/// Pays last week's top three once the week has closed. Each place is a row
/// keyed by week and rank, so a second run pays nothing twice. Two hours of grace
/// lets swaps from the final minutes be recorded first.
async function awardWeeklySwapPrizes(env) {
  const start = weekStart(Date.now()) - WEEK_MS;
  if (Date.now() < start + WEEK_MS + 2 * 3600000) return;
  const top = (await weeklySwapTop(env, start, WEEKLY_SWAP_PRIZES.length))
    .filter(function (r) { return r.usd >= WEEKLY_SWAP_MIN_USD; });
  const week = new Date(start).toISOString().slice(0, 10);
  for (let i = 0; i < top.length; i++) {
    const points = WEEKLY_SWAP_PRIZES[i];
    const res = await env.DB.prepare(
      'INSERT INTO swap_weekly_awards (week, rank, wallet, usd, points, ts) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(week, rank) DO NOTHING'
    ).bind(week, i + 1, top[i].wallet, top[i].usd, points, Date.now()).run();
    if (res.meta.changes !== 1) continue;
    await ensurePlayer(env, top[i].wallet);
    await addPoints(env, top[i].wallet, 'swap_weekly', points);
  }
}

/// `siteSlug` decides who the cleanup fee belongs to. On a creator's storefront
/// the rent they help their own audience reclaim earns them, not us — the same
/// rule every other paid thing on a site follows (payeeFor). A site that is
/// not live resolves to no treasury, and no treasury means no fee is added at
/// all, so the holder simply keeps the whole of their rent.
/// Things that look like junk and are not.
///
/// A liquidity position on Orca, Raydium or Meteora is held as an NFT: one
/// unit, no decimals, usually no price anywhere. To this scanner that is the
/// exact shape of a spam airdrop - and burning it destroys the position and
/// everything deposited in it, with no way back. The same goes for the receipt
/// a vault or lending market hands you for a deposit.
///
/// So these are recognised by what their metadata says they are and taken off
/// the table entirely: shown, named, never offered for burning. The test is
/// deliberately broad, because the cost of wrongly keeping a worthless token
/// is that it stays in the wallet, and the cost of wrongly burning a position
/// is somebody's money.
const KEEP_WORDS = [
  'whirlpool', 'position', 'liquidity', 'concentrated',
  'vault', 'receipt', 'deposit', 'staked', 'stake account',
  'kamino', 'marginfi', 'solend', 'meteora', 'orca', 'raydium', 'drift', 'lifinity'
];
const KEEP_SYMBOLS = ['owp', 'rcl', 'lp', 'mlp', 'kt'];

function looksLikePosition(meta) {
  const name = String((meta && meta.name) || '').toLowerCase();
  const symbol = String((meta && meta.symbol) || '').toLowerCase();
  if (!name && !symbol) return null;
  if (KEEP_SYMBOLS.indexOf(symbol) >= 0) return 'symbol';
  // "…-LP" and "LP-…" are the usual shape of a pool token's symbol.
  if (/(^|[^a-z])lp([^a-z]|$)/.test(symbol) || /(^|[^a-z])lp([^a-z]|$)/.test(name)) return 'lp';
  for (const w of KEEP_WORDS) if (name.indexOf(w) >= 0 || symbol.indexOf(w) >= 0) return w;
  return null;
}

/// Every mint priced, not just the first fifty, and an honest answer about
/// whether the lookup worked at all.
///
/// Before this, a wallet holding more than fifty kinds of token had the rest
/// reported as unpriced, which reads on the page as "worth nothing". A lookup
/// that failed outright read the same way. Both are now told apart from a
/// token that genuinely has no market.
async function pricesForMints(env, mints) {
  const out = {};
  let ok = true;
  for (let i = 0; i < mints.length; i += 50) {
    const page = mints.slice(i, i + 50);
    try {
      const got = await jupPrices(env, page);
      // jupPrices answers {} both for "nothing here has a price" and for a
      // failed request. A page of mints that returns nothing at all is treated
      // as a failure, because that is the reading that keeps money safe.
      if (!got || (Object.keys(got).length === 0 && page.length > 0)) ok = false;
      else Object.assign(out, got);
    } catch (e) {
      ok = false;
      await logError(env, 'cleanup.prices', (e && e.message) || e);
    }
  }
  return { prices: out, ok: ok };
}

async function scanWallet(env, wallet, siteSlug) {
  const rows = [];
  for (const programId of [TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID]) {
    // "confirmed", not the RPC default "finalized": a close the page has just
    // watched confirm would otherwise still be listed for several seconds
    const res = await rpcCall(env, 'getTokenAccountsByOwner',
      [wallet, { programId: programId }, { encoding: 'jsonParsed', commitment: 'confirmed' }]);
    for (const item of (res && res.value) || []) {
      const info = item.account.data.parsed.info;
      const amountRaw = info.tokenAmount.amount;
      const decimals = info.tokenAmount.decimals;
      rows.push({
        account: item.pubkey,
        mint: info.mint,
        programId: programId,
        amountRaw: amountRaw,
        amount: Number(info.tokenAmount.uiAmount || 0),
        decimals: decimals,
        frozen: info.state === 'frozen',
        rent: item.account.lamports,
        // one unit with no decimal places is the shape of an NFT
        nftShaped: amountRaw === '1' && decimals === 0
      });
    }
  }

  // metadata and prices for anything that still holds something — the whole
  // point is to know what you would be destroying
  const held = rows.filter(function (r) { return r.amountRaw !== '0'; });
  const mints = Array.from(new Set(held.map(function (r) { return r.mint; }))).slice(0, 200);

  let assets = {};
  if (mints.length) {
    try {
      const batch = await rpcCall(env, 'getAssetBatch', { ids: mints });
      for (const a of batch || []) {
        if (!a || !a.id) continue;
        const c = a.content || {};
        const file = (c.files || [])[0] || {};
        assets[a.id] = {
          name: (c.metadata && c.metadata.name) || null,
          symbol: (c.metadata && c.metadata.symbol) || null,
          image: file.cdn_uri || file.uri || (c.links && c.links.image) || null,
          collection: ((a.grouping || []).find(function (g) { return g.group_key === 'collection'; }) || {}).group_value || null
        };
      }
    } catch (e) { await logError(env, 'cleanup.assets', (e && e.message) || e); }
  }

  let prices = {};
  let pricesOk = true;
  if (mints.length) {
    const got = await pricesForMints(env, mints);
    prices = got.prices;
    pricesOk = got.ok;
  }

  let emptyRent = 0;
  const out = rows.map(function (r) {
    const meta = assets[r.mint] || {};
    const price = prices[r.mint] && Number(prices[r.mint].usdPrice);
    const usd = price ? r.amount * price : null;
    if (r.amountRaw === '0' && !r.frozen) emptyRent += r.rent;
    // An empty account holds nothing, so there is nothing to destroy by
    // closing it - the check only matters where something is still in there.
    const keep = r.amountRaw === '0' ? null : looksLikePosition(meta);
    return {
      account: r.account,
      mint: r.mint,
      programId: r.programId,
      amountRaw: r.amountRaw,
      amount: r.amount,
      decimals: r.decimals,
      frozen: r.frozen,
      rent: r.rent,
      empty: r.amountRaw === '0',
      nft: r.nftShaped,
      name: meta.name || null,
      symbol: meta.symbol || null,
      image: meta.image || null,
      collection: meta.collection || null,
      usd: usd === null ? null : Math.round(usd * 100) / 100,
      priced: price ? true : false,
      // Never offered for burning, whatever the page does with the rest.
      keep: !!keep,
      keepWhy: keep ? 'This looks like a liquidity position or a deposit receipt. Burning it would ' +
        'destroy what is in it. Close or withdraw it where you opened it.' : null
    };
  });

  const cleanupPayee = await payeeState(env, siteSlug);
  return {
    accounts: out,
    // False means a price lookup failed, not that these tokens are worthless.
    // The page refuses to burn anything while it is false, because the two
    // look identical on screen and only one of them is safe.
    pricesOk: pricesOk,
    rentPerAccount: 2039280,
    emptyRentLamports: emptyRent,
    // The whole cleanup fee is the storefront's, so a paused site charges
    // none of it rather than letting us keep a cut the creator stopped.
    feePct: cleanupPayee.paused ? 0 : CLEANUP_FEE_PCT,
    treasury: cleanupPayee.wallet,
    // Our one per cent comes out of the STOREFRONT'S cleanup fee, not off the
    // rent: the wallet reclaims exactly as much either way. A percentage
    // rather than an amount, because how much rent a batch actually reclaims
    // is only known once the page has built it. Null while the site is
    // paused: the fee is already zero there, and saying so outright beats
    // relying on a percentage of nothing coming out as nothing.
    ourFee: cleanupPayee.paused ? null : await (async function () {
      const ours = await platformCutFor(env, siteSlug, 100, wallet);
      return ours ? { to: ours.to, pct: ours.pct } : null;
    })(),
    pointsPerBurn: BURN_POINTS_PER_ACCOUNT,
    // so the page can show what the reclaimed rent is actually worth
    solUsd: await solUsd(env)
  };
}

// ── USDC ────────────────────────────────────────────────────────────────────
// Priced in dollars, so USDC is the honest default: what the invoice says is
// what lands, with no exchange-rate risk between quote and payment. SOL stays
// available and is re-quoted at the live rate.
const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const USDC_DECIMALS = 6;

function usdcUnits(usd) {
  return Math.round(usd * Math.pow(10, USDC_DECIMALS));
}

/// Reads a transaction once and reports what actually reached the treasury,
/// in both currencies. Callers decide which one they were expecting.
/// Whose wallet this booking's money goes to. A creator's site pays its own
/// owner; everything else pays this site's treasury.
///
/// Used both to quote the address and to check the payment against it, so the
/// two can never disagree — asking for money at one address and verifying it
/// at another is the whole of how a payment gets lost.
/// Which creator's site a request is for, from the query or the body. Null is
/// this site's own, which is what every existing caller sends.
function siteOf(url, body) {
  const raw = (body && body.site) || url.searchParams.get('site') || '';
  const slug = String(raw).trim().toLowerCase();
  return /^[a-z0-9-]{3,32}$/.test(slug) ? slug : null;
}

/// The page a storefront lives at, for a link in an email. Built from the
/// slug and never from the request's Origin header, which the caller
/// controls: a link we put in somebody's inbox must point at our own site.
///
/// NOT an origin, despite what this used to be called. It returns a path on
/// solquicks.com, so joining a file onto it gives solquicks.com/c/<slug>/...,
/// which 404s. That is exactly what happened to the wallet icon below. For a
/// file, use assetOrigin().
function sitePageUrl(siteSlug) {
  return siteSlug ? 'https://' + siteAddress(siteSlug) : 'https://solquicks.com';
}

/// Where our static files are served from, for any URL that is a file rather
/// than a page. Always the bare origin: a creator's site is a path on it, not
/// a host of its own, so no slug belongs here.
function assetOrigin() {
  return 'https://solquicks.com';
}

/// Where a site actually answers, which is not where we would like it to.
/// <slug>.solquicks.com has no DNS record -- the wildcard is on the hosting
/// project, but nothing resolves, and this Worker would refuse the origin
/// even if it did. So every address we print or link is the path form, which
/// solquicks.com serves today. One function, so when wildcard DNS and its
/// certificate exist this changes in a single place.
function siteAddress(slug, root) {
  return (root || 'solquicks.com') + '/c/' + slug;
}

/// Whether this wallet owns this site. One place, so an endpoint added later
/// cannot get the check subtly wrong.
async function ownsSite(env, siteSlug, wallet) {
  if (!siteSlug || !wallet) return false;
  const row = await env.DB.prepare(
    'SELECT 1 AS yes FROM sites WHERE slug = ? AND wallet = ?'
  ).bind(siteSlug, wallet).first();
  return !!row;
}

/// Who OWNS a site: signs in, edits it, moderates its lists.
///
/// Split from payeeFor deliberately. These were one function, which was safe
/// only while a site's owner and its payee were the same wallet by definition.
/// They are not any more -- a creator can be paid somewhere else -- and one
/// function answering both questions would have handed owner and moderator
/// powers to a wallet whose only job is to receive money, or taken them from
/// an owner who moved where they are paid.
///
/// A storefront that is not live resolves to the main site, same as before, so
/// the two answers still cannot disagree about whose storefront this is.
async function ownerOf(env, siteSlug) {
  if (!siteSlug) return env.TREASURY_WALLET || null;
  const row = await env.DB.prepare("SELECT wallet FROM sites WHERE slug = ? AND status = 'live'")
    .bind(siteSlug).first();
  return row ? row.wallet : null;
}

/// Who GETS PAID for a site. The owner, unless they have named somewhere else.
///
/// Receives money and nothing more: this answer must never decide whether
/// somebody may sign in, edit a site or moderate it. See ownerOf.
async function payeeFor(env, siteSlug) {
  if (!siteSlug) return env.TREASURY_WALLET || null;
  const row = await env.DB.prepare(
    "SELECT wallet, payout_wallet FROM sites WHERE slug = ? AND status = 'live'"
  ).bind(siteSlug).first();
  if (!row) return null;
  // Null payout_wallet is the ordinary case: the owner is paid.
  return row.payout_wallet || row.wallet;
}

/// Who gets paid AND whether the owner has stopped their till, in one read.
///
/// Pausing has to reach every fee a site earns, not only the ones that quote a
/// price through a hold. A creator who pauses because they are unsure where
/// their money is going should not keep earning into that same wallet from
/// swaps, wallet cleanups and wishlist buys in the meantime.
async function payeeState(env, siteSlug) {
  if (!siteSlug) return { wallet: env.TREASURY_WALLET || null, paused: false };
  const row = await env.DB.prepare(
    "SELECT wallet, payout_wallet, payments_paused_at FROM sites WHERE slug = ? AND status = 'live'"
  ).bind(siteSlug).first();
  if (!row) return { wallet: null, paused: false };
  return { wallet: row.payout_wallet || row.wallet, paused: !!row.payments_paused_at };
}

/// A swap on a creator's storefront earns both of us.
///
/// Jupiter takes exactly one fee account per swap, and it must be a token
/// account of a Jupiter referral account for that one mint, so Jupiter itself
/// can never split a fee between two parties. Paying the creator in the
/// swapped token is worse: it would mean creating a token account for every
/// creator against every token anybody ever swaps, at about a third of a
/// dollar of rent each, for ever.
///
/// So on a creator's storefront the fee does not go through Jupiter at all.
/// It is charged in SOL instead — the same path this worker already takes for
/// any pair Jupiter has no fee account for — and appended to the swapper's own
/// transaction as two plain transfers: the creator's part to the wallet the
/// storefront is already paid at, ours to us (a quarter, unless their plan
/// says otherwise). One signature, both paid
/// the moment the swap lands, and nothing of the creator's is ever held here.
///
/// The swapper pays the same rate as on solquicks.com itself. A Moon Ranger
/// still pays half.
/// Our share of a creator's sale: 1% on a paid plan, half on Scout.
///
/// Decided 2026-12-23: a cut of whatever is on its way to the creator,
/// on every income type EXCEPT swaps -- those have their own split
/// above, and charging both would take twice. It is a cut of the creator's
/// money, not a surcharge: the customer pays the same price either way, and
/// the order's total never changes shape because of it.
///
/// Worked out when the price is quoted and written onto the order, never
/// recomputed at settlement. The rate could change, our wallet could change,
/// and the customer must be checked against the terms they were actually
/// shown.
///
/// The rate is the site's own, fixed by the plan it was opened on (siteRates in
/// checkout.js). It is read when an order is quoted and written onto that order;
/// settling and refunding read the order, so a plan bought later never reprices
/// what was already quoted.
async function siteRatesFor(env, siteSlug) {
  const row = await env.DB.prepare('SELECT plan, platform_pct, swap_pct FROM sites WHERE slug = ?').bind(siteSlug).first();
  const rates = siteRates(row);
  if (row && (rates.cut === null || rates.swap === null)) {
    await alertOnce(env, 'siterate:' + siteSlug, '⚠️ ' + siteSlug + ' has a rate no plan gives it — plan ' + row.plan +
      ', ours ' + row.platform_pct + '%, swaps ' + row.swap_pct + '%. We are taking nothing where it is wrong.');
  }
  return rates;
}

/// Integer micro-USDC throughout, and our side floors, so the two parts
/// always add back to exactly the total and the rounding falls to the
/// creator rather than to us. On $0.50 our penny rounds to 0.005, which
/// floors to 5000 micro-USDC; on a total small enough that it floors to
/// nothing we take nothing rather than a dust transfer.
function platformCutUnits(totalUnits, pct) {
  const total = Math.floor(Number(totalUnits) || 0);
  if (total <= 0) return 0;
  return Math.floor((total * pct) / 100);
}

/// The terms to write onto an order, or null for no split at all.
///
/// Null is the safe answer everywhere, because null means the order behaves
/// exactly as it did before any of this existed: one recipient, the full
/// total, verified the way it always was. Every reason to return null is a
/// reason a split would be wrong rather than merely unnecessary:
///
///   no site            solquicks.com's own sale -- we are already the payee
///   no payee           nothing to split FROM; such an order is refused
///                      elsewhere, and must never fall back to our wallet
///   payee is us        one owner would receive both halves, and the two
///                      exact checks could not tell them apart
///   nothing to take    a total so small our share floors to zero
///   unknown rate       the site's stored rate is not its plan's
///
/// Paused is deliberately NOT a reason: a paused site takes no orders at all,
/// so there is no order here to split. The pause check belongs where money
/// arrives without an order -- swaps, cleanups, wishlist buys.
/// Which storefronts the share is actually taken from.
///
/// Off unless PLATFORM_CUT_SITES says otherwise, because merging this would
/// otherwise switch it on for every creator at once -- and the agreement is
/// that nothing is charged until a split payment has been proved on real
/// phones. Unset means off; a comma-separated list of slugs means only those;
/// 'all' means everyone.
function platformCutOn(env, siteSlug) {
  const setting = String(env.PLATFORM_CUT_SITES || '').trim();
  if (!setting) return false;
  if (setting === 'all') return true;
  return setting.split(',').map(function (s) { return s.trim(); }).indexOf(siteSlug) >= 0;
}

async function platformCutFor(env, siteSlug, totalUnits, buyer) {
  if (!siteSlug) return null;
  if (!platformCutOn(env, siteSlug)) return null;
  const ours = env.TREASURY_WALLET;
  if (!ours || !isWallet(ours)) return null;
  const payee = await payeeFor(env, siteSlug);
  if (!payee || payee === ours) return null;
  // We are the one buying. Our balance would fall by the price and rise by
  // our own cut, so "our share arrived" could never be told apart from the
  // money going out. We pay the creator in full, like anyone else.
  if (buyer && buyer === ours) return null;
  const pct = (await siteRatesFor(env, siteSlug)).cut;
  if (!pct) return null;
  const units = platformCutUnits(totalUnits, pct);
  if (units <= 0) return null;
  return { units: units, to: ours, pct: pct };
}

/// Floor our side, so the rounding of an odd total falls to the creator rather
/// than to us.
function splitLamports(lamports, ourPct) {
  const total = Number(lamports) || 0;
  if (total <= 0) return { ours: 0, creator: 0 };
  const ours = Math.floor((total * ourPct) / 100);
  return { ours: ours, creator: total - ours };
}

/// The wallet a storefront's share of a swap fee is paid to, or null when
/// there is nobody to pay — solquicks.com itself, a slug with no row, a
/// storefront that is not live, or one with no wallet on it.
///
/// Returning null is what keeps the fee whole: everywhere this is null the
/// swap keeps its ordinary single fee, all of it ours. A half-answer here —
/// a creator share with nobody to send it to — would take Jupiter's cut away
/// and pay the difference to no one, which is a discount we never agreed to.
async function swapCreatorWallet(env, siteSlug) {
  if (!siteSlug) return null;
  const st = await payeeState(env, siteSlug).catch(function () { return { wallet: null }; });
  const wallet = st.wallet;
  if (!wallet || wallet === env.TREASURY_WALLET || !isWallet(wallet)) return null;
  // Still a creator storefront while paused, so the fee stays in SOL and the
  // swapper's price does not change shape. Only the creator's share stops.
  // Our part of the fee. If it cannot be read or is not the plan's, we take
  // nothing and the creator is paid the whole of it. Said out loud, because a
  // lasting fault would cost us our part of every swap with nobody the wiser.
  const rates = await siteRatesFor(env, siteSlug).catch(async function (e) {
    await logError(env, 'siteRates', siteSlug + ': ' + (e && e.message));
    await alertOnce(env, 'siterateread:' + siteSlug, '⚠️ Could not read the swap rate for ' + siteSlug +
      '. Its swaps still work, and we are taking nothing from them until it can be read.');
    return { swap: null };
  });
  return { wallet: wallet, paused: !!st.paused, ourPct: rates.swap || 0 };
}

/// The text of every memo in a parsed transaction.
function memosIn(tx) {
  return ((tx.transaction && tx.transaction.message && tx.transaction.message.instructions) || [])
    .filter(function (i) { return i && i.program === 'spl-memo' && typeof i.parsed === 'string'; })
    .map(function (i) { return i.parsed; });
}

async function inspectPayment(env, signature, treasury, also) {
  let tx;
  try {
    tx = await paymentRpc(env, 'getTransaction',
      [signature, { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0, commitment: 'confirmed' }]);
  } catch (e) {
    return { found: false, error: 'could not check the payment right now — try again in a moment' };
  }
  if (!tx) return { found: false, error: 'payment not found yet — try again in a moment' };
  if (tx.meta && tx.meta.err) return { found: true, error: 'that payment failed on-chain' };

  const keys = tx.transaction.message.accountKeys.map(function (k) { return k.pubkey || k; });
  const payer = keys[0];

  let sol = 0;
  const idx = keys.indexOf(treasury);
  if (idx >= 0) sol = (tx.meta.postBalances[idx] || 0) - (tx.meta.preBalances[idx] || 0);

  // Every USDC account an owner holds, summed by account index — not just
  // the first row found (security fix 2026-10-29). Moving USDC between two of
  // one owner's own accounts then nets to zero instead of looking like a
  // payment. The "before" row is absent when this very transaction created
  // the account, which reads as zero.
  const usdcFor = function (owner) {
    const byIndex = function (rows) {
      const out = {};
      for (const r of rows || []) {
        if (r.mint === USDC_MINT && r.owner === owner) {
          out[r.accountIndex] = Number((r.uiTokenAmount && r.uiTokenAmount.amount) || 0);
        }
      }
      return out;
    };
    const pre = byIndex(tx.meta.preTokenBalances);
    const post = byIndex(tx.meta.postTokenBalances);
    let sum = 0;
    const seen = {};
    for (const k of Object.keys(pre).concat(Object.keys(post))) {
      if (seen[k]) continue;
      seen[k] = true;
      sum += (post[k] || 0) - (pre[k] || 0);
    }
    return sum;
  };

  // `also` is read from the SAME fetched transaction, so a split payment is
  // never two RPC calls that could see different states, and never two
  // verifyInvoice calls (the second would say the signature was already used).
  const extra = {};
  for (const owner of also || []) {
    if (owner && owner !== treasury) extra[owner] = usdcFor(owner);
  }

  // Who actually parted with the USDC, which is not always who signed. `payer`
  // is the first account -- the fee payer -- and with a relayer paying fees
  // that is the relayer, not the customer. A refund has to go back to the
  // wallet the money LEFT, so that owner is reported separately: the one whose
  // USDC balance fell, and only when exactly one did.
  const fell = {};
  for (const rows of [tx.meta.preTokenBalances, tx.meta.postTokenBalances]) {
    for (const r of rows || []) if (r.mint === USDC_MINT && r.owner) fell[r.owner] = true;
  }
  let usdcPayer = null;
  let payers = 0;
  for (const owner of Object.keys(fell)) {
    if (usdcFor(owner) < 0) { payers++; usdcPayer = owner; }
  }
  if (payers !== 1) usdcPayer = null;

  return {
    found: true, payer: payer, usdcPayer: usdcPayer, sol: sol,
    usdc: usdcFor(treasury), to: extra,
    keys: keys, memos: memosIn(tx),
    blockTime: typeof tx.blockTime === 'number' ? tx.blockTime * 1000 : null
  };
}

// How far a transaction's block time may sit before the invoice was written,
// allowing for clocks that disagree. Anything older is a payment for
// something else.
const INVOICE_CLOCK_SKEW_MS = 5 * 60000;

/// One gate for every invoice. `wallet` null means the caller already proved
/// which invoice this is with a Solana Pay reference.
///
/// `invoice` ties the payment to this one invoice (security fix 2026-10-29):
///   reference  — the Solana Pay reference key, which must be in the tx;
///   createdAt  — when the invoice was written; an older tx cannot pay it.
/// The amount must be exact: the treasury's USDC must rise by precisely what
/// was invoiced. An overpayment is flagged for a refund rather than silently
/// accepted, so a transfer for something else can never be reused here.
/// `cut` is the split this order was quoted, read off its row; null for an
/// order from before the split existed.
///
/// `resuming` is for a payment this order has ALREADY claimed: every check
/// below still runs, but the claim at the end is skipped, because the row in
/// `payments` is this order's own and claiming it again would read as "already
/// used" and refuse forever. See claimedByUsAndStuck.
async function verifyInvoice(env, wallet, signature, minUsdc, purpose, treasury, invoice, cut, resuming) {
  // Defaulted rather than assumed: a caller that forgets to say whose booking
  // this is gets this site's treasury, which is the old behaviour.
  const payTo = treasury || env.TREASURY_WALLET;
  if (!payTo) return { ok: false, error: 'payments are not switched on yet' };
  if (!signature) return { ok: false, error: 'payment required' };
  const inv = invoice || {};

  // Skipped when resuming, because the row this finds is this order's OWN
  // claim. Refusing on it is precisely what left a paid order stuck: the
  // caller has already checked that the claim belongs to this order and that
  // nothing is coming back to finish it.
  if (!resuming) {
    const seen = await env.DB.prepare('SELECT signature FROM payments WHERE signature = ?').bind(signature).first();
    if (seen) return { ok: false, error: 'this payment was already used' };
  }

  // Our side of a split, if this order was quoted with one. Both amounts come
  // out of a single fetched transaction.
  const quoted = cut && cut.units > 0 && cut.to && cut.to !== payTo ? cut : null;
  const p = await inspectPayment(env, signature, payTo, quoted ? [quoted.to] : null);
  if (!p.found || p.error) return { ok: false, error: p.error || 'payment not found yet' };
  if (wallet !== null && wallet !== undefined && p.payer !== wallet) {
    return { ok: false, error: 'payment was not sent by your wallet' };
  }
  if (p.payer === payTo) return { ok: false, error: 'payment did not come from your wallet' };

  // Our own wallet paying a creator's order. Our balance falls by the price
  // and rises by our cut, so the split's two exact checks cannot read it.
  // The order is then an ordinary one: the full total to the creator.
  const split = quoted && p.payer !== quoted.to ? quoted : null;
  if (inv.reference && p.keys.indexOf(inv.reference) < 0) {
    return { ok: false, error: 'that payment is not for this order' };
  }
  if (inv.createdAt && p.blockTime !== null && p.blockTime < inv.createdAt - INVOICE_CLOCK_SKEW_MS) {
    return { ok: false, error: 'that payment was made before this order existed' };
  }

  // A split order: the creator's share and ours, checked together, before
  // anything is recorded. `minUsdc` stays the FULL total throughout, which is
  // what an older page still pays in one transfer and what a refund returns.
  // Claims the payment for this order, unless this IS that order coming back
  // to finish a settlement it already claimed -- then there is nothing to
  // claim and saying "already used" would refuse it for ever. Every exit that
  // settles goes through here, so a new one cannot quietly skip the guard: a
  // split order used to claim inside the branch below and was never resumable.
  // The USDC owner first, then the caller's wallet: a basket paid by scanning
  // the code owes its refund to the phone that paid, and the repair sweep has
  // nothing but this row to learn that from.
  const claim = async () => resuming ||
    await recordPayment(env, signature, p.usdcPayer || wallet || p.payer, purpose);

  if (split) {
    const theirs = minUsdc - split.units;
    const got = (p.to && p.to[split.to]) || 0;

    // Paid in full to the creator, nothing to us. The buyer paid the whole
    // price and the creator has all of it, so the order is good; our cut is
    // simply not taken. This is what every page built before the split does,
    // and refusing it would punish a customer for our deployment order.
    if (p.usdc === minUsdc && got === 0) {
      if (!await claim()) return { ok: false, error: 'this payment was already used' };
      await alert(env, '🔸 Our share not taken — ' + purpose + ' — the creator was paid the full ' +
        minUsdc + ' micro-USDC and our ' + split.units + ' did not arrive. signature ' + signature);
      return { ok: true, currency: 'usdc', amount: p.usdc, payer: p.payer, paidFrom: p.usdcPayer, blockTime: p.blockTime, cutTaken: 0 };
    }

    if (p.usdc !== theirs || got !== split.units) {
      if (p.usdc === 0 && p.sol > 0) {
        return { ok: false, error: 'this was paid in SOL — bookings are USDC only. Get in touch with your reference for a refund' };
      }
      if (p.usdc > theirs || got > split.units) {
        await alert(env, '⚠️ Overpayment not settled — ' + purpose + ' expected ' + theirs +
          ' + ' + split.units + ' micro-USDC, got ' + p.usdc + ' + ' + got +
          ' from ' + p.payer + '. signature ' + signature);
        return { ok: false, error: 'that payment is more than this order costs — get in touch with your reference for a refund' };
      }
      return { ok: false, error: p.usdc > 0 || got > 0 ? 'payment was too small' : 'payment did not go to the right wallet' };
    }

    if (!await claim()) return { ok: false, error: 'this payment was already used' };
    return { ok: true, currency: 'usdc', amount: minUsdc, payer: p.payer, paidFrom: p.usdcPayer, blockTime: p.blockTime, cutTaken: split.units };
  }

  // USDC only. SOL is deliberately not accepted, even if someone sends the
  // right value by hand — bookings are priced and settled in dollars.
  if (p.usdc !== minUsdc) {
    // What did reach us, for a caller that writes down what it has to return.
    const arrived = { usdc: p.usdc, sol: p.sol, payer: p.payer, paidFrom: p.usdcPayer };
    if (p.usdc === 0 && p.sol > 0) {
      return { ok: false, error: 'this was paid in SOL — bookings are USDC only. Get in touch with your reference for a refund', arrived: arrived };
    }
    if (p.usdc > minUsdc) {
      await alert(env, '⚠️ Overpayment not settled — ' + purpose + ' expected ' + minUsdc +
        ' micro-USDC, got ' + p.usdc + ' from ' + p.payer + '. signature ' + signature);
      return { ok: false, error: 'that payment is more than this order costs — get in touch with your reference for a refund', arrived: arrived };
    }
    return { ok: false, error: p.usdc > 0 ? 'payment was too small' : 'payment did not go to the right wallet', arrived: arrived };
  }

  if (!await claim()) return { ok: false, error: 'this payment was already used' };
  return { ok: true, currency: 'usdc', amount: p.usdc, payer: p.payer, paidFrom: p.usdcPayer, blockTime: p.blockTime, cutTaken: 0 };
}

/// Claims a signature for one purpose, exactly once.
///
/// The "already used" read and this insert are separate calls, so two requests
/// racing with one signature can both reach it. The primary key lets only one
/// win; the loser is told plainly instead of hitting a constraint error.
/// `purpose` keeps its ':usdc' suffix, which settlePayment matches on to spot
/// a settlement already part-way through.
async function recordPayment(env, signature, wallet, purpose) {
  const rec = await env.DB.prepare(
    'INSERT INTO payments (signature, wallet, lamports, purpose, ts) VALUES (?, ?, ?, ?, ?) ' +
    'ON CONFLICT(signature) DO NOTHING'
  ).bind(signature, wallet, 0, purpose + ':usdc', Date.now()).run();
  return !(rec && rec.meta && rec.meta.changes === 0);
}

// ── BOOK THE FOX ────────────────────────────────────────────────────────────
// Three booking modes, because they are genuinely different transactions:
//   slot    — pick a time, pay now (Space, podcast, stream)
//   async   — no calendar, pay now, delivered on a turnaround (custom content)
//   enquiry — in-person work, travel paid separately. Date and venue get agreed first, so
//             nobody pays before there is something to pay for.

// An MC booking is a flat fee for an appearance of up to this many days, and
// it takes those days off the calendar whole. Longer than this is a different
// job priced differently, not a multiple of this one.
const MC_MAX_DAYS = 2;

const RUSH_HOURS = 48;
const RUSH_PCT = 50;
const HOLDER_DISCOUNT_PCT = 30;


/// What comes off a booking for this wallet. Rangers first, as everywhere else.
function discountPctFor(tier) {
  if (tier === 'ranger' || tier === true) return HOLDER_DISCOUNT_PCT;
  return 0;
}
const MIN_LEAD_HOURS = 24;
const HOLD_MINUTES = 20;

/// How near an hour has to be before it is something to act on rather than
/// something in the diary. Two days: long enough to rearrange a morning,
/// short enough that a booking three weeks out is not nagging anybody.
const ATTENTION_SOON_MS = 2 * 24 * 60 * 60 * 1000;
const BOOKING_HORIZON_DAYS = 30;

// Working hours in the fox's own timezone. Stored as local hours and resolved
// against the real zone each day, so this keeps working across daylight saving
// instead of drifting by an hour twice a year.
const BOOKING_TZ = 'America/New_York';
const DAY_OPEN_HOUR = 7;
const DAY_CLOSE_HOUR = 23;
const SLOT_STEP_MIN = 30;

/// Minutes east of UTC for `ts` in BOOKING_TZ. One call per day is enough —
/// doing it per slot would mean a thousand Intl lookups per request.
function tzOffsetMinutes(ts, tz) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz || BOOKING_TZ, hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  }).formatToParts(new Date(ts));
  const g = {};
  for (const p of parts) g[p.type] = p.value;
  const hour = g.hour === '24' ? 0 : Number(g.hour);
  const asUtc = Date.UTC(Number(g.year), Number(g.month) - 1, Number(g.day), hour, Number(g.minute), Number(g.second));
  return Math.round((asUtc - ts) / 60000);
}

/// The calendar month `ts` falls in, where the creator is, as "YYYY-MM".
function monthIn(tz, ts) {
  const g = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz || BOOKING_TZ, year: 'numeric', month: '2-digit'
  }).format(new Date(ts));
  return g.slice(0, 7);
}

/// The UTC instants a creator's month starts and ends at: [from, to).
///
/// Done by correcting a guess rather than by arithmetic on an offset, because
/// the offset at the start of a month is not always the offset in the middle
/// of it. A month that begins the weekend the clocks go forward is an hour
/// shorter, and a booking paid in that hour belongs to one month or the other,
/// not to neither.
function monthSpan(month, tz) {
  const m = /^(\d{4})-(\d{2})$/.exec(month);
  if (!m) return null;
  const year = Number(m[1]);
  const mon = Number(m[2]);
  if (mon < 1 || mon > 12) return null;
  const edge = function (y, mo) {
    const guess = Date.UTC(y, mo - 1, 1, 0, 0, 0);
    // Two passes: the first lands within an hour, the second on the instant.
    let at = guess - tzOffsetMinutes(guess, tz) * 60000;
    at = guess - tzOffsetMinutes(at, tz) * 60000;
    return at;
  };
  return {
    from: edge(year, mon),
    to: mon === 12 ? edge(year + 1, 1) : edge(year, mon + 1),
  };
}

/// Which days and hours a site takes bookings in, and in which timezone.
///
/// No site means this one, whose hours are the constants above. A creator has
/// their own, and until they set them this returns null -- which the slot
/// generator reads as "offer nothing". Offering somebody else's working day,
/// in somebody else's timezone, is worse than offering none.
async function siteHours(env, site) {
  if (!site) {
    return { tz: BOOKING_TZ, open: DAY_OPEN_HOUR, close: DAY_CLOSE_HOUR, days: [0, 1, 2, 3, 4, 5, 6] };
  }
  const row = await env.DB.prepare(
    'SELECT hours_tz, hours_open, hours_close, hours_days FROM sites WHERE slug = ?'
  ).bind(site).first();
  if (!row || !row.hours_tz) return null;
  let days = [0, 1, 2, 3, 4, 5, 6];
  try {
    const j = JSON.parse(row.hours_days || '[]');
    if (Array.isArray(j) && j.length) days = j.map(Number).filter(function (d) { return d >= 0 && d <= 6; });
  } catch (e) { /* a broken row means every day, not a broken page */ }
  if (!days.length) return null;
  return {
    tz: row.hours_tz,
    open: Number(row.hours_open),
    close: Number(row.hours_close),
    days: days
  };
}

/// What is wrong with a set of opening hours, as a sentence, or null.
function hoursProblem(body) {
  const tz = String((body && body.tz) || '').trim();
  if (!tz) return 'which timezone are you in?';
  try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); }
  catch (e) { return 'that is not a timezone we know'; }
  const open = Number(body && body.open);
  const close = Number(body && body.close);
  if (!isFinite(open) || open < 0 || open > 23) return 'an opening hour is 0 to 23';
  if (!isFinite(close) || close < 1 || close > 24) return 'a closing hour is 1 to 24';
  if (close <= open) return 'you cannot close before you open';
  if (!Array.isArray(body.days) || !body.days.length) return 'pick at least one day';
  if (body.days.some(function (d) { return !isFinite(Number(d)) || Number(d) < 0 || Number(d) > 6; })) {
    return 'a day is 0 (Sunday) to 6 (Saturday)';
  }
  return null;
}

const BOOKING_TYPES = [
  {
    // Paid here, scheduled on Calendly: the hour is picked there rather than
    // duplicating a calendar this site would have to keep in step. The link
    // comes from config, so changing the event never needs a deploy.
    id: 'consult', name: 'Project consulting', mode: 'async', minutes: 60, price: 150,
    // Its own wording, because the defaults for an async booking ("no calendar
    // needed", "Order this") are written for something made and delivered, not
    // for an hour spent on a call together.
    meta: '60 minutes · one to one · we agree a time after you book',
    cta: 'Book an hour',
    blurb: 'An hour, one to one, on whatever you are building — growth, revenue, and what to do next.',
    includes: [
      'Consulting and advisory for your project',
      'An idea session focused on growth and revenue',
      'Go-to-market strategy',
      'Marketing advisory',
      'Community building strategy',
      'Solana networking',
      'Events planning'
    ]
  },
  {
    id: 'space', name: 'Hosted X Space', mode: 'slot', minutes: 60, price: 200,
    blurb: 'I host the Space, schedule the guests, drive the conversation and bring the foxy energy.',
    includes: [
      'Schedule compatible guests',
      'Schedule the agenda for topics of conversation and questions',
      'High foxy energy throughout the Space',
      'Promote your CTAs during the Space',
      'Assist with marketing efforts for the Space',
      'Post-Space stats provided'
    ]
  },
  {
    id: 'podcast', name: 'Hosted Podcast', mode: 'slot', minutes: 60, price: 500,
    // edited afterwards, so it is recorded rather than live
    format: 'recorded',
    blurb: 'I host your podcast, build the agenda, drive the conversation and deliver the finished edit.',
    includes: [
      'Schedule the agenda for topics of conversation and questions',
      'Host the full episode',
      'Post-production edit of the long-form video'
    ]
  },
  {
    id: 'stream', name: 'Hosted Stream', mode: 'slot', minutes: 60, price: 400,
    blurb: 'I host your stream live, build the agenda, drive the conversation and set up the visuals.',
    includes: [
      'Schedule the agenda for topics of conversation and questions',
      'Host the full stream',
      'Visual templates for the stream',
      'Goes out live — no post-production edit'
    ]
  },
  {
    id: 'custom', name: 'Custom content', mode: 'async', minutes: 0, price: 250,
    blurb: 'A content drop made for your project and posted from my account.',
    includes: [
      'Create 1× video for your project',
      'Write and publish 1× post',
      'Repost your content 3× from my account'
    ]
  },
  {
    // A flat fee for the appearance. Flights and hotel are not part of it, and
    // the card says so in two places, so nobody finds out after booking.
    id: 'mc', name: 'MC or speaking', mode: 'enquiry', minutes: 0, price: 1500,
    // Blocks whole days rather than an hour: an appearance owns the day it is
    // on, and anything else booked around it would be a double commitment.
    allDay: true, days: MC_MAX_DAYS,
    meta: 'In person · up to ' + MC_MAX_DAYS + ' days · flights and hotel paid separately',
    blurb: 'I MC your event, speak on stage, or host a fireside chat.',
    includes: [
      'MCing, speaking slots and fireside chats',
      'Every service I offer, for the whole appearance',
      'Date and venue agreed before anything is paid'
    ],
    // Rendered under the card, because it is a limit rather than an inclusion
    // and reading it as a tick next to what you get would be misleading.
    note: 'Flights and hotel are not included and are paid for separately. ' +
      'Covers an appearance of up to ' + MC_MAX_DAYS + ' days. Anything longer needs its ' +
      'own package — get in touch and we will put one together.'
  }
];

const BOOKING_POLICY = {
  rush: 'Booked less than ' + RUSH_HOURS + ' hours ahead? That adds ' + RUSH_PCT + '%.',
  holder: 'Hold any Moon Ranger and ' + HOLDER_DISCOUNT_PCT + '% comes off.',
  cancellation: 'Cancel more than 48 hours ahead for a full refund. Inside 48 hours ' +
    'the booking is non-refundable, because the slot is gone. If I have to cancel, you ' +
    'get everything back and first pick of a new date.',
  refunds: 'Refunds are sent back to the wallet that paid within 3 business days.',
  currency: 'Prices are in USD and paid in USDC. Your slot is held for ' +
    HOLD_MINUTES + ' minutes while you pay.'
};

/// A creator's stored service, in the shape the rest of the booking code
/// already expects from BOOKING_TYPES. Built field by field so a column added
/// later cannot ride along into a page.
function serviceShape(r) {
  let includes = [];
  try { const j = JSON.parse(r.includes || '[]'); if (Array.isArray(j)) includes = j; } catch (e) { includes = []; }
  return {
    id: r.ref, name: r.name, mode: r.mode,
    minutes: r.minutes, price: r.price_usd,
    blurb: r.blurb || '', includes: includes
  };
}

/// The rate card a request is about.
///
/// No site means this one, whose card is the constant above. A site means that
/// creator's own rows and nothing else: a creator who has set nothing up sells
/// nothing, rather than selling my services at my prices into their wallet.
/// That fallback is the whole reason this function exists, so it must never be
/// added back as a convenience.
async function serviceCard(env, site, includeRetired) {
  if (!site) return BOOKING_TYPES;
  const got = await env.DB.prepare(
    'SELECT ref, name, mode, minutes, price_usd, blurb, includes FROM site_services ' +
    'WHERE site_slug = ?' + (includeRetired ? '' : ' AND active = 1') +
    ' ORDER BY sort, created_at'
  ).bind(site).all();
  return (got.results || []).map(serviceShape);
}

/// One service from whichever card applies, for SELLING: only what is
/// switched on. Every price the server charges is read through here, so a
/// price on a page can never become a price we take.
async function bookingTypeFor(env, site, id) {
  const card = await serviceCard(env, site);
  return card.find(function (t) { return t.id === id; }) || null;
}

/// The same lookup for something ALREADY SOLD, which reads switched-off
/// services too.
///
/// Taking a service off the card must not reach backwards into what has been
/// bought. Without this, a refund names the short code instead of the
/// service, and somebody holding paid bundle credits is told "unknown booking
/// type" and cannot spend them -- their money, refused because the seller
/// tidied their shop.
async function soldTypeFor(env, site, id) {
  const card = await serviceCard(env, site, true);
  return card.find(function (t) { return t.id === id; }) || null;
}

/// What a creator may call a service. Short, typeable, and its own namespace
/// per site, so two creators may both have a "space".
function serviceRefProblem(ref) {
  if (!ref) return 'give it a short name for the link';
  if (ref.length > 32) return 'that short name is too long — 32 characters or fewer';
  if (!/^[a-z0-9-]+$/.test(ref)) return 'lower case letters, numbers and dashes only';
  if (/^-|-$/.test(ref)) return 'it cannot start or end with a dash';
  return null;
}

const SERVICE_MODES = ['slot', 'async', 'enquiry'];
const SERVICE_MAX_PER_SITE = 24;

/// What is wrong with a service a creator typed, as a sentence, or null.
function serviceProblem(body) {
  const bad = serviceRefProblem(String((body && body.ref) || '').trim().toLowerCase());
  if (bad) return bad;
  if (!String((body && body.name) || '').trim()) return 'give it a name people will read';
  if (SERVICE_MODES.indexOf(body && body.mode) < 0) return 'say whether people pick a time, or you agree one after';
  const price = Number(body && body.price);
  // An enquiry takes no money, so zero is the only price it may have.
  if (body.mode === 'enquiry') {
    if (price) return 'an enquiry cannot have a price';
  } else {
    if (!isFinite(price) || price <= 0) return 'give it a price';
    if (price > 100000) return 'that price is too high to take here';
  }
  const minutes = Number(body && body.minutes);
  if (body.mode === 'slot' && (!isFinite(minutes) || minutes <= 0 || minutes > 1440)) {
    return 'say how long it takes, in minutes';
  }
  if (body.includes !== undefined && !Array.isArray(body.includes)) return 'what it includes is a list';
  return null;
}

/// SOL/USD, cached for five minutes. Bookings are quoted, not streamed, so a
/// slightly stale rate is fine — the quote is locked at hold time anyway.
// All sources are asked at once. CoinGecko answers a browser fine but blocks
// Cloudflare's egress, which is exactly the kind of thing that only shows up
// in production — hence more than one.
const SOL_PRICE_SOURCES = [
  {
    name: 'coinbase',
    url: 'https://api.coinbase.com/v2/prices/SOL-USD/spot',
    read: function (d) { return d && d.data && Number(d.data.amount); }
  },
  {
    name: 'coingecko',
    url: 'https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd',
    read: function (d) { return d && d.solana && Number(d.solana.usd); }
  },
  {
    name: 'kraken',
    url: 'https://api.kraken.com/0/public/Ticker?pair=SOLUSD',
    read: function (d) {
      const r = d && d.result && Object.values(d.result)[0];
      return r && r.c && Number(r.c[0]);
    }
  }
];

// This price sets the SOL fee a wallet signs for, so one source is never
// enough (Solana STRIDE E2.1/E2.3/E3.1). A price is trusted only when at least
// two sources agree within SOL_PRICE_MAX_SPREAD of their median, and a cached
// price is never used past SOL_PRICE_MAX_AGE_MS. With no trusted price the
// answer is null and solFeeLamports charges nothing: undercharging is safe,
// overcharging someone who signs is not.
const SOL_PRICE_FRESH_MS = 5 * 60000;
const SOL_PRICE_MAX_AGE_MS = 15 * 60000;
const SOL_PRICE_MAX_SPREAD = 0.02;
function agreedSolPrice(values) {
  // a feed returning something absurd is worse than a feed returning nothing
  const v = values.filter(function (x) { return x && isFinite(x) && x > 1 && x < 100000; })
    .sort(function (a, b) { return a - b; });
  if (v.length < 2) return null;
  const mid = Math.floor(v.length / 2);
  const median = v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
  const agree = v.filter(function (x) { return Math.abs(x - median) / median <= SOL_PRICE_MAX_SPREAD; });
  if (agree.length < 2) return null;
  return agree.reduce(function (s, x) { return s + x; }, 0) / agree.length;
}

async function solUsd(env) {
  const row = await env.DB.prepare(
    "SELECT n, ts FROM kv_cache WHERE k = 'solusd'"
  ).first().catch(function () { return null; });
  if (row && Date.now() - row.ts < SOL_PRICE_FRESH_MS && row.n > 0) return row.n / 10000;

  const answers = await Promise.all(SOL_PRICE_SOURCES.map(async function (src) {
    try {
      const res = await fetch(src.url, { headers: { 'Accept': 'application/json' } });
      return res.ok ? Number(src.read(await res.json())) : null;
    } catch (e) { return null; }
  }));
  const price = agreedSolPrice(answers);

  if (price === null) {
    await logError(env, 'solUsd', 'no two price sources agreed: ' + JSON.stringify(answers));
    return row && row.n > 0 && Date.now() - row.ts < SOL_PRICE_MAX_AGE_MS ? row.n / 10000 : null;
  }

  await env.DB.prepare(
    "INSERT INTO kv_cache (k, n, ts) VALUES ('solusd', ?, ?) " +
    'ON CONFLICT(k) DO UPDATE SET n = excluded.n, ts = excluded.ts'
  ).bind(Math.round(price * 10000), Date.now()).run().catch(function () {});
  return price;
}

/// Candidate slots, minus anything already held or paid for. Generated from a
/// rule rather than stored, so changing the working week is a one-line edit.
async function openSlots(env, type, site) {
  if (!type || type.mode !== 'slot') return [];
  // Their hours, or none at all until they set them.
  const hours = await siteHours(env, site || null);
  if (!hours) return [];
  const now = Date.now();
  const from = now + MIN_LEAD_HOURS * 3600000;
  const until = now + BOOKING_HORIZON_DAYS * 86400000;

  // Only this site's own bookings block this site's hours. Without the site
  // clause a booking on one creator's page took that hour off every other
  // creator's page and off mine.
  const taken = await env.DB.prepare(
    "SELECT starts_at, minutes FROM bookings WHERE status IN ('held','paid','confirmed') AND starts_at > ? " +
    'AND ((? IS NULL AND site_slug IS NULL) OR site_slug = ?)'
  ).bind(now, site || null, site || null).all();
  const busy = (taken.results || []).map(function (b) {
    return [b.starts_at, b.starts_at + (b.minutes || 60) * 60000];
  });

  const slots = [];
  for (let d = 0; d <= BOOKING_HORIZON_DAYS && slots.length < 400; d++) {
    // anchor on local noon so the offset is unambiguous even on a DST boundary
    const noonish = now + d * 86400000;
    const offset = tzOffsetMinutes(noonish, hours.tz);
    const localDayStart = Math.floor((noonish + offset * 60000) / 86400000) * 86400000;
    // Which weekday that local day is, so a site that does not work Sundays
    // offers none. Day 4 of the epoch was a Thursday.
    const weekday = (Math.floor(localDayStart / 86400000) + 4) % 7;
    if (hours.days.indexOf(weekday) < 0) continue;
    const open = localDayStart - offset * 60000 + hours.open * 3600000;
    const close = localDayStart - offset * 60000 + hours.close * 3600000;

    for (let t = open; t + type.minutes * 60000 <= close; t += SLOT_STEP_MIN * 60000) {
      if (t < from || t > until) continue;
      const ends = t + type.minutes * 60000;
      if (busy.some(function (b) { return t < b[1] && ends > b[0]; })) continue;
      slots.push({ starts: t, ends: ends, rush: t - now < RUSH_HOURS * 3600000 });
      if (slots.length >= 400) break;
    }
  }
  slots.sort(function (a, b) { return a.starts - b.starts; });
  return slots;
}

// -- Calendly: a hint about the calendar, and never a gate -------------------
//
// The user's rule decides the shape of all of this: a calendar clash must
// never stop someone booking or paying. "worst case is i reimburse them but
// 90% of the time i will move things around for the paid service." So nothing
// here can refuse a booking, and none of it is called from the hold or the
// confirm path. A missing token, an expired one, a changed plan or an outage
// at Calendly must not be able to stop a sale; the most it can cost is a slot
// shown without a note on it.
//
// Nothing about the account is written down here either -- not its name, not
// its slug, not its URI. The event type is looked up every time, because on
// the live account the name and the slug disagree: the slug is left over from
// when the session was a different length, so code recognising the event by
// either string would be code built on something untrue. The two together are
// the scheduling link, which is private while this repository is public, so
// neither appears here, in the tests, or in the list.
const CALENDLY_API = 'https://api.calendly.com';
const CALENDLY_TYPE_TTL_MS = 60 * 60000;
const CALENDLY_TIMES_TTL_MS = 5 * 60000;
// Calendly refuses a range longer than this, counted from the range's start.
const CALENDLY_MAX_RANGE_DAYS = 31;

/// One GET against Calendly. Returns null for every kind of failure, because
/// every caller treats "we could not ask" the same way: as no hint at all.
async function calendlyGet(env, path, params) {
  if (!env.CALENDLY_TOKEN) return null;
  const u = new URL(CALENDLY_API + path);
  const keys = Object.keys(params || {});
  for (const k of keys) u.searchParams.set(k, String(params[k]));
  let res;
  try {
    res = await fetch(u.toString(), {
      headers: { Authorization: 'Bearer ' + env.CALENDLY_TOKEN, Accept: 'application/json' }
    });
  } catch (e) {
    await logError(env, 'calendly.fetch', path + ': ' + ((e && e.message) || e));
    return null;
  }
  if (!res.ok) {
    // A token's scopes are chosen once, when it is created, and a token short
    // of one fails as a flat 403 with nothing to say which. Logging the path
    // is what makes that diagnosable at all.
    await logError(env, 'calendly.' + res.status, path);
    return null;
  }
  return await res.json().catch(function () { return null; });
}

/// The event type every timed service is booked through, looked up live.
///
/// Cached on `env`, which a Worker reuses for the life of an isolate -- so
/// this is at most one lookup an hour per isolate, and a test gets a clean
/// slate with each fresh environment.
async function calendlyEventType(env) {
  if (!env.CALENDLY_TOKEN) return null;
  const now = Date.now();
  const cached = env.__calType;
  if (cached && now - cached.at < CALENDLY_TYPE_TTL_MS) return cached.value;

  const me = await calendlyGet(env, '/users/me');
  const host = me && me.resource && me.resource.uri;
  if (!host) return null;

  const list = await calendlyGet(env, '/event_types', { user: host, active: 'true', count: 100 });
  const all = (list && list.collection) || [];
  // A hidden event type is one deliberately kept off the public page, and an
  // admin-managed one belongs to an organisation rather than to this account.
  const usable = all.filter(function (t) {
    return t && t.uri && t.secret !== true && !t.admin_managed && t.type === 'StandardEventType';
  });
  const named = env.CALENDLY_EVENT_SLUG
    ? usable.find(function (t) { return t.slug === env.CALENDLY_EVENT_SLUG; })
    : null;
  const pick = named || usable.slice().sort(function (a, b) {
    return (a.position || 0) - (b.position || 0);
  })[0];
  if (!pick) {
    await logError(env, 'calendly.eventType', 'no usable active event type among ' + all.length);
    return null;
  }

  // Deliberately not carried over: scheduling_url, which is the private link,
  // along with anything else the page has no business seeing.
  const value = {
    uri: pick.uri,
    name: pick.name || null,
    slug: pick.slug || null,
    minutes: Number(pick.duration) || null,
    stepMinutes: Number(pick.start_time_increment) || null,
    host: host,
    timezone: (me.resource && me.resource.timezone) || null
  };
  env.__calType = { at: now, value: value };
  return value;
}

/// The instants Calendly says are open, as a Set of epoch milliseconds.
///
/// null is not an empty set. null means the question could not be asked, and
/// every caller has to keep the two apart: treating null as "nothing is free"
/// would tell every visitor the calendar is full whenever it is merely
/// unreachable.
async function calendlyOpenTimes(env, fromMs, untilMs) {
  const type = await calendlyEventType(env);
  if (!type) return null;

  // Calendly rejects a range beginning in the past outright, and one longer
  // than 31 days from wherever it begins.
  const from = Math.max(Number(fromMs) || 0, Date.now() + 60000);
  const until = Math.min(Number(untilMs) || 0, from + CALENDLY_MAX_RANGE_DAYS * 86400000);
  if (!(until > from)) return null;

  const now = Date.now();
  const cached = env.__calTimes;
  if (cached && now - cached.at < CALENDLY_TIMES_TTL_MS &&
      cached.from <= from && cached.until >= until) {
    return cached.value;
  }

  const data = await calendlyGet(env, '/event_type_available_times', {
    event_type: type.uri,
    start_time: new Date(from).toISOString(),
    end_time: new Date(until).toISOString()
  });
  if (!data || !Array.isArray(data.collection)) return null;

  const open = new Set();
  for (const slot of data.collection) {
    // Only what Calendly itself calls available. `unavailability_reasons` is
    // never read and never passed on: why the user is busy at a given hour is
    // their business, and this answer is served to strangers.
    if (!slot || slot.status !== 'available') continue;
    const t = Date.parse(slot.start_time);
    if (!isFinite(t)) continue;
    open.add(t);
  }
  env.__calTimes = { at: now, from: from, until: until, value: open };
  return open;
}

/// Rush and holder discount are both multipliers, so the order they are applied
/// in does not change the total. What must stay in step is the breakdown the
/// payment screen draws in index.html, which is computed separately — see
/// test/booking-quote.test.mjs.
function quoteFor(type, startsAt, tier) {
  const base = type.price;
  const rush = type.mode === 'slot' && startsAt &&
    (startsAt - Date.now()) < RUSH_HOURS * 3600000;
  const afterRush = rush ? base * (1 + RUSH_PCT / 100) : base;
  const discount = discountPctFor(tier);
  const total = Math.round(afterRush * (1 - discount / 100) * 100) / 100;
  return { base: base, rush: rush, rushPct: rush ? RUSH_PCT : 0, discountPct: discount, total: total };
}

async function isRangerHolder(env, wallet) {
  if (!wallet) return false;
  const row = await env.DB.prepare(
    'SELECT count FROM holder_positions WHERE wallet = ?'
  ).bind(wallet).first();
  if (row && row.count > 0) return true;
  // a Ranger locked in the vault is still held, even if the snapshot lags
  // Only a stake the worker has seen on-chain in the last day counts (H1):
  // an off-chain stake row says nothing about who holds the Ranger today.
  const staked = await env.DB.prepare(
    'SELECT COUNT(*) AS n FROM staked_nfts WHERE wallet = ? AND verified_at > ?'
  ).bind(wallet, Date.now() - DAY_MS).first();
  return !!(staked && staked.n > 0);
}

/// Whether this wallet holds a soulbound collectible. The mint is recorded in
/// D1 when it happens, which answers most calls without leaving the worker;
/// anything not in that table is checked against the chain once and then
/// recorded, so a collectible minted from somewhere else still earns its perks.
async function isCollectibleHolder(env, wallet) {
  if (!wallet || !env.COLLECTIBLE_COLLECTION) return false;
  const row = await env.DB.prepare(
    'SELECT wallet FROM collectibles WHERE wallet = ?'
  ).bind(wallet).first();
  if (row) return true;
  if (!env.HELIUS_API_KEY) return false;

  const cached = await env.DB.prepare(
    "SELECT n, ts FROM kv_cache WHERE k = ?"
  ).bind('nocollectible:' + wallet).first();
  // A wallet without one is the common case and would otherwise cost a DAS
  // call on every quote, so remember the absence for an hour.
  if (cached && Date.now() - cached.ts < 3600000) return false;

  // Spend from the shared budget before the call, not after it.
  if (await rateLimited(null, env, 'collectible:global', null)) {
    await logError(env, 'collectible.holder', 'hourly lookup budget spent');
    return false;
  }

  let owned = null;
  try {
    owned = await searchAssets(env, {
      ownerAddress: wallet,
      grouping: ['collection', env.COLLECTIBLE_COLLECTION],
      burnt: false, page: 1, limit: 10
    });
  } catch (e) {
    await logError(env, 'collectible.holder', (e && e.message) || e);
    return false;   // a failed lookup must not hand out a discount
  }
  const asset = (owned && owned[0]) || null;
  if (!asset) {
    await env.DB.prepare(
      'INSERT INTO kv_cache (k, n, ts) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET ts = excluded.ts'
    ).bind('nocollectible:' + wallet, Date.now()).run();
    return false;
  }
  // Recorded so the next lookup is a single row read. points stays 0: this
  // wallet has not been paid yet, and claiming later must still work.
  await env.DB.prepare(
    'INSERT INTO collectibles (wallet, asset, signature, minted_at, points) VALUES (?, ?, ?, ?, 0) ' +
    'ON CONFLICT(wallet) DO NOTHING'
  ).bind(wallet, asset.id, 'chain:' + asset.id, Date.now()).run();
  return true;
}

/// Which badge each of these wallets wears, from what is already in D1.
/// Rangers outrank collectibles here too, so one wallet never shows two.
async function badgesFor(env, wallets) {
  const out = {};
  if (!wallets.length) return out;
  const marks = wallets.map(function () { return '?'; }).join(',');
  // Spread, not bind.apply: D1's bind needs its own statement as `this`, and
  // apply(null, …) hands it none. That threw on every leaderboard with a row
  // in it, and the box quietly vanished from the page.
  const rangers = await env.DB.prepare(
    'SELECT wallet FROM holder_positions WHERE count > 0 AND wallet IN (' + marks + ') ' +
    'UNION SELECT wallet FROM staked_nfts WHERE verified_at > ? AND wallet IN (' + marks + ')'
  ).bind(...wallets, Date.now() - DAY_MS, ...wallets).all();
  for (const r of rangers.results || []) out[r.wallet] = 'ranger';
  const collectors = await env.DB.prepare(
    'SELECT wallet FROM collectibles WHERE wallet IN (' + marks + ')'
  ).bind(...wallets).all();
  for (const r of collectors.results || []) if (!out[r.wallet]) out[r.wallet] = 'collectible';
  return out;
}

/// What this wallet is entitled to, as one word. Rangers are checked first and
/// win, so holding both never costs someone the better rate.
// ── invites ─────────────────────────────────────────────────────────────────

/// A code that survives being read aloud and typed back in: no O/0, no I/1, and
/// the same alphabet booking references use. 4 characters from 31 is about a
/// million codes, which is plenty and still short enough to say on a stream.
function inviteCode() {
  const s = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  let out = 'FOX-';
  for (const b of bytes) out += s[b % s.length];
  return out;
}

/// This wallet's code, made the first time it is wanted. The unique index on
/// code is what decides a collision, so a clash retries rather than overwriting
/// somebody else's.
async function inviteCodeFor(env, wallet) {
  const row = await env.DB.prepare('SELECT code FROM invite_codes WHERE wallet = ?').bind(wallet).first();
  if (row) return row.code;
  for (let i = 0; i < 5; i++) {
    const code = inviteCode();
    const wrote = await env.DB.prepare(
      'INSERT INTO invite_codes (wallet, code, created_at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING'
    ).bind(wallet, code, Date.now()).run();
    if (wrote.meta.changes === 1) return code;
    // Either this wallet was given one by a request that raced this, or the
    // code was taken. Re-read before trying again.
    const now = await env.DB.prepare('SELECT code FROM invite_codes WHERE wallet = ?').bind(wallet).first();
    if (now) return now.code;
  }
  return null;
}

/// What this referrer earns per dollar of fee, as a percentage. Read at the
/// moment of the swap rather than stored on the invite: selling the Ranger
/// drops the rate from then on, and does not claw back what was already earned.
async function inviteSharePct(env, referrer) {
  return (await isRangerHolder(env, referrer)) ? INVITE_RANGER_PCT : INVITE_BASE_PCT;
}

/// Everything owed to a wallet and everything already asked for. The balance is
/// what has been earned minus what has been claimed, including claims still
/// queued — otherwise the same dollar could be claimed twice while the first
/// payment was being made by hand.
async function inviteBalance(env, wallet) {
  const earned = await env.DB.prepare(
    'SELECT COALESCE(SUM(usd), 0) AS usd, COALESCE(SUM(points), 0) AS points, COUNT(*) AS swaps ' +
    'FROM invite_earnings WHERE referrer = ?'
  ).bind(wallet).first();
  const claimed = await env.DB.prepare(
    "SELECT COALESCE(SUM(usd), 0) AS usd FROM invite_claims WHERE wallet = ? AND status IN ('queued', 'paid')"
  ).bind(wallet).first();
  const round = function (n) { return Math.round(n * 100) / 100; };
  return {
    earnedUsd: round((earned && earned.usd) || 0),
    claimedUsd: round((claimed && claimed.usd) || 0),
    available: round(Math.max(0, ((earned && earned.usd) || 0) - ((claimed && claimed.usd) || 0))),
    points: (earned && earned.points) || 0,
    swaps: (earned && earned.swaps) || 0
  };
}

/// Pays a referrer for one swap by someone they brought in, and pays the
/// referee their one-off bonus once they have actually traded.
///
/// Keyed on the swap's signature, so the reconciler walking the same
/// transaction a second time cannot pay for it twice. Called after the swap has
/// been written, and never fatal: a swap is recorded whether or not anyone
/// earns from it.
async function accrueInvite(env, row) {
  if (!row || !row.wallet || !row.usd || !row.fee_bps) return;

  const link = await env.DB.prepare(
    'SELECT referrer, bonus_paid FROM invites WHERE wallet = ?'
  ).bind(row.wallet).first();
  if (!link || link.referrer === row.wallet) return;

  // What this site actually collected on the swap, which is what is being
  // shared. Not the volume, and not what the referee saved.
  const feeUsd = row.usd * row.fee_bps / 10000;
  const pct = await inviteSharePct(env, link.referrer);
  const usd = Math.round(feeUsd * pct / 100 * 1000000) / 1000000;

  const dayStart = Date.now() - (Date.now() % 86400000);
  const want = Math.round(row.usd * SWAP_POINTS_PER_USD * INVITE_POINTS_PCT / 100);

  // The cap is applied inside the insert (M1), so racing accruals for one
  // referrer cannot each see the same room.
  const wrote = await env.DB.prepare(
    'INSERT INTO invite_earnings (signature, referrer, referee, usd, points, share_pct, fee_usd, ts) ' +
    'SELECT ?, ?, ?, ?, MIN(?, MAX(0, ? - (SELECT COALESCE(SUM(points), 0) FROM invite_earnings WHERE referrer = ? AND ts >= ?))), ?, ?, ? WHERE 1 ' +
    'ON CONFLICT(signature) DO NOTHING'
  ).bind(row.signature, link.referrer, row.wallet, usd, want, INVITE_POINTS_DAILY_CAP, link.referrer, dayStart,
    pct, Math.round(feeUsd * 1000000) / 1000000, Date.now()).run();
  // Already paid for. Nothing below this line may run twice.
  if (wrote.meta.changes !== 1) return;
  const got = await env.DB.prepare('SELECT points FROM invite_earnings WHERE signature = ?').bind(row.signature).first();
  const points = (got && got.points) || 0;

  // addPoints only adds to a row that exists: without this a wallet with no
  // player row would have the award written to its event log and nothing added
  // to its balance. Both of these have signed in to get here, but this function
  // is reached from a public route and should not depend on that.
  if (points > 0) {
    await ensurePlayer(env, link.referrer);
    await addPoints(env, link.referrer, 'invite', points);
  }

  // The referee's side, once they have traded rather than merely arrived.
  if (!link.bonus_paid && row.usd >= INVITE_REFEREE_MIN_USD) {
    const marked = await env.DB.prepare(
      'UPDATE invites SET bonus_paid = 1 WHERE wallet = ? AND bonus_paid = 0'
    ).bind(row.wallet).run();
    if (marked.meta.changes === 1) {
      await ensurePlayer(env, row.wallet);
      await addPoints(env, row.wallet, 'invite', INVITE_REFEREE_POINTS);
    }
  }
}

async function perkTier(env, wallet) {
  if (!wallet) return null;
  if (await isRangerHolder(env, wallet)) return 'ranger';
  if (await isCollectibleHolder(env, wallet)) return 'collectible';
  return null;
}

/// A number worth keeping for a while, stored in D1 so every edge shares it.
/// Used for counts that cost several RPC calls to work out.
async function cachedCount(env, key, ttl, compute) {
  const row = await env.DB.prepare('SELECT n, ts FROM kv_cache WHERE k = ?').bind(key).first();
  if (row && Date.now() - row.ts < ttl) return row.n;
  let value;
  try {
    value = await compute();
  } catch (e) {
    await logError(env, 'cache.' + key, (e && e.message) || e);
    return row ? row.n : 0;   // a stale number beats a wrong one
  }
  await env.DB.prepare(
    'INSERT INTO kv_cache (k, n, ts) VALUES (?, ?, ?) ' +
    'ON CONFLICT(k) DO UPDATE SET n = excluded.n, ts = excluded.ts'
  ).bind(key, value, Date.now()).run();
  return value;
}

/// Who owns one asset, and which collection it belongs to. Straight from DAS,
/// so it reflects the chain rather than anything the browser said.
async function assetOwnedBy(env, asset) {
  const res = await fetch('https://mainnet.helius-rpc.com/?api-key=' + env.HELIUS_API_KEY, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 'a', method: 'getAsset', params: { id: asset } })
  });
  if (!res.ok) throw new Error('rpc ' + res.status);
  const data = await res.json();
  if (data.error || !data.result) return null;
  const r = data.result;
  const group = (r.grouping || []).find(function (g) { return g.group_key === 'collection'; });
  return {
    owner: r.ownership && r.ownership.owner,
    collection: group ? group.group_value : null,
    burnt: !!r.burnt
  };
}

/// One DAS searchAssets call, returning the items or throwing.
async function searchAssets(env, params) {
  const res = await fetch('https://mainnet.helius-rpc.com/?api-key=' + env.HELIUS_API_KEY, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 'c', method: 'searchAssets', params: params })
  });
  if (!res.ok) throw new Error('rpc ' + res.status);
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || 'rpc error');
  return (data.result && data.result.items) || [];
}

/// How many collectibles exist. DAS reports `total` as the size of the page it
/// returned, not the size of the collection, so the pages have to be walked —
/// the Rangers page once showed "1 minted" for exactly this reason.
async function collectiblesMinted(env) {
  if (!env.COLLECTIBLE_COLLECTION || !env.HELIUS_API_KEY) return 0;
  let page = 1, total = 0;
  for (;;) {
    const items = await searchAssets(env, {
      grouping: ['collection', env.COLLECTIBLE_COLLECTION],
      burnt: false, page: page, limit: 1000
    });
    total += items.length;
    if (items.length < 1000 || page > 50) break;
    page += 1;
  }
  return total;
}

function publicBooking(b) {
  return {
    ref: b.ref,
    type: b.type_id,
    mode: b.mode,
    startsAt: b.starts_at,
    minutes: b.minutes,
    baseUsd: b.base_usd,
    rushPct: b.rush_pct,
    discountPct: b.discount_pct,
    totalUsd: b.total_usd,
    lamports: b.lamports,
    status: b.status,
    signature: b.signature,
    name: b.name,
    createdAt: b.created_at,
    paidAt: b.paid_at
  };
}

// What "taken" means, written once so the calendar, a hold and settlement
// cannot disagree. Each is a subquery bound as (?end, ?start) for the time a
// candidate would occupy. A booking holds its hour, and an ad campaign its run,
// while held or paid.
// An hour is only taken on the site it was booked on. Without the last line
// a booking on one creator's page made that hour unbookable everywhere.
const OVERLAPS_LIVE_BOOKING =
  "SELECT 1 FROM bookings o WHERE o.status IN ('held','paid','confirmed') " +
  'AND o.starts_at IS NOT NULL AND o.starts_at < ? AND o.starts_at + COALESCE(o.minutes, 60) * 60000 > ? ' +
  'AND ((? IS NULL AND o.site_slug IS NULL) OR o.site_slug = ?)';
const OVERLAPS_LIVE_BANNER =
  "SELECT 1 FROM banner_bookings o WHERE o.status IN ('held','paid') AND o.starts_at < ? AND o.ends_at > ?";

// How far back the scheduled sweep looks for payments nobody was watching for.
const RECONCILE_HOURS = 48;

/// How long a half-finished settlement is left alone before another attempt
/// finishes it. Long enough that a request genuinely in flight is not raced,
/// short enough that a customer is not left paid-with-nothing for long.
const SETTLE_RESUME_MS = 60 * 1000;

/// Is this failure one that asking again might fix?
///
/// A transaction that cannot be looked up right now -- the node is down, the
/// payment is not visible yet -- is not a payment that will never work. Said
/// out loud it became five identical "stuck" alerts over five polls, and then
/// the sixth poll settled it perfectly.
function retryableLookup(error) {
  return !error || /could not check|not found yet/.test(error);
}

/// Did THIS order already claim this payment, long enough ago that nothing is
/// coming back to finish the job?
///
/// The claim and the order's own update are two writes. If the second one
/// never happens -- a request that dies, a database hiccup -- the money is
/// recorded and the order still says held, so every later attempt is told the
/// payment was already used and the customer has paid for nothing. After a
/// minute, whoever asks next finishes it.
async function claimedByUsAndStuck(env, signature, purpose) {
  const rec = await env.DB.prepare(
    'SELECT purpose, ts FROM payments WHERE signature = ?'
  ).bind(signature).first();
  if (!rec || rec.purpose !== purpose + ':usdc') return false;
  return !(rec.ts > Date.now() - SETTLE_RESUME_MS);
}

// ── PAYING BY QR ───────────────────────────────────────────────────────────
//
// A phone scanning the QR used to be handed a `solana:<address>?amount=` link,
// which can only ever pay ONE address. An order whose price is split with us
// needs two transfers in one signature, so the QR points at this worker
// instead and the worker builds the transaction: a Solana Pay transaction
// request.
//
// The wallet does two things with it: GET for a name to show, then POST with
// the address it will pay from, and we hand back a transaction to approve.
// One scan, one approval, both sides paid.
//
// Nothing in the posted body decides what is paid or to whom. Amounts and
// addresses come from the stored order and nowhere else: a request that let
// its caller name a recipient would be a way to get somebody else's phone to
// sign a payment to the attacker.

const SYSTEM_PROGRAM_ID = '11111111111111111111111111111111';

/// Solana's compact-u16: a length, seven bits at a time.
function shortVec(n) {
  const out = [];
  let v = n;
  for (;;) {
    if (v < 0x80) { out.push(v); break; }
    out.push((v & 0x7f) | 0x80);
    v >>= 7;
  }
  return out;
}

/// A legacy transaction with no signature on it yet, base64, as a wallet
/// expects back from a transaction request. Legacy rather than versioned:
/// every wallet reads it, and nothing here needs a lookup table.
///
/// The account table is derived from the instructions rather than written out
/// by hand, because the order of it is load-bearing — a message says how many
/// of its accounts are read-only by COUNTING from the end, so one account in
/// the wrong place silently makes another writable, or unsigned. Each account
/// takes the strongest role any instruction gives it.
function unsignedTransaction(payer, blockhash, instructions) {
  const role = new Map();
  const note = function (key, writable, signer) {
    const had = role.get(key) || { writable: false, signer: false };
    role.set(key, { writable: had.writable || writable, signer: had.signer || signer });
  };
  // The payer signs and pays the fee, so it is always a writable signer.
  note(payer, true, true);
  for (const ix of instructions) {
    for (const a of ix.accounts) note(a.key, !!a.writable, !!a.signer);
    // A program is only ever read.
    note(ix.program, false, false);
  }

  const pick = function (signer, writable) {
    const out = [];
    for (const [key, r] of role) if (r.signer === signer && r.writable === writable) out.push(key);
    return out;
  };
  const signedWritable = pick(true, true);
  const signedReadonly = pick(true, false);
  const unsignedWritable = pick(false, true);
  const unsignedReadonly = pick(false, false);
  const keys = signedWritable.concat(signedReadonly, unsignedWritable, unsignedReadonly);

  const bytes = [];
  // One signature per signer, left as zeroes for the wallet to fill in.
  const signers = signedWritable.length + signedReadonly.length;
  bytes.push(...shortVec(signers));
  for (let i = 0; i < 64 * signers; i++) bytes.push(0);

  bytes.push(signers, signedReadonly.length, unsignedReadonly.length);
  bytes.push(...shortVec(keys.length));
  for (const k of keys) bytes.push(...b58ToBytes(k));
  bytes.push(...b58ToBytes(blockhash));

  bytes.push(...shortVec(instructions.length));
  for (const ix of instructions) {
    bytes.push(keys.indexOf(ix.program));
    bytes.push(...shortVec(ix.accounts.length));
    for (const a of ix.accounts) bytes.push(keys.indexOf(a.key));
    bytes.push(...shortVec(ix.data.length));
    bytes.push(...ix.data);
  }

  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

/// TransferChecked: the amount AND the decimals, so a wallet can show the
/// payer what they are actually sending rather than a raw integer.
function transferCheckedData(units) {
  const data = new Uint8Array(10);
  data[0] = 12;
  new DataView(data.buffer).setBigUint64(1, BigInt(units), true);
  data[9] = USDC_DECIMALS;
  return Array.from(data);
}

/// Builds the payment for one order: one transfer, or two when the price is
/// split with us. Every address and amount comes from `order`.
async function buildOrderPayment(env, order, payer) {
  const total = usdcUnits(order.total_usd);
  const ours = order.fee_usdc > 0 && order.fee_to && order.fee_to !== order.pay_to
    ? { to: order.fee_to, units: order.fee_usdc } : null;
  const theirs = ours ? total - ours.units : total;
  if (theirs <= 0) throw new Error('that order has no price to pay');

  const mint = USDC_MINT;
  const from = await associatedTokenAccount(payer, mint, TOKEN_PROGRAM_ID);
  const toPayee = await associatedTokenAccount(order.pay_to, mint, TOKEN_PROGRAM_ID);
  const toOurs = ours ? await associatedTokenAccount(ours.to, mint, TOKEN_PROGRAM_ID) : null;

  // A transfer to an address with no USDC account fails, and takes the whole
  // transaction with it. The idempotent create is a no-op when the account is
  // already there, so it is only added for one genuinely missing — and the
  // payer covers its rent, exactly as they would from any wallet.
  const seen = await paymentRpc(env, 'getMultipleAccounts',
    [[from, toPayee].concat(toOurs ? [toOurs] : []), { encoding: 'base64' }]);
  const have = (seen && seen.value) || [];
  if (!have[0]) throw new Error('that wallet holds no USDC');

  const instructions = [];
  const missing = [[toPayee, order.pay_to, have[1]]];
  if (toOurs) missing.push([toOurs, ours.to, have[2]]);
  for (const [account, owner, found] of missing) {
    if (found) continue;
    instructions.push({
      program: ATA_PROGRAM_ID,
      accounts: [
        { key: payer, writable: true, signer: true },
        { key: account, writable: true },
        { key: owner },
        { key: mint },
        { key: SYSTEM_PROGRAM_ID },
        { key: TOKEN_PROGRAM_ID },
      ],
      data: [1],
    });
  }

  // The reference rides on the first transfer only: it is there so this
  // worker can find the transaction from the order, and finding it twice
  // helps nobody. Nothing else of the customer's goes near the transaction.
  instructions.push({
    program: TOKEN_PROGRAM_ID,
    accounts: [
      { key: from, writable: true },
      { key: mint },
      { key: toPayee, writable: true },
      { key: payer, writable: true, signer: true },
      { key: order.reference },
    ],
    data: transferCheckedData(theirs),
  });
  if (ours) {
    instructions.push({
      program: TOKEN_PROGRAM_ID,
      accounts: [
        { key: from, writable: true },
        { key: mint },
        { key: toOurs, writable: true },
        { key: payer, writable: true, signer: true },
      ],
      data: transferCheckedData(ours.units),
    });
  }

  const latest = await paymentRpc(env, 'getLatestBlockhash', [{ commitment: 'confirmed' }]);
  const blockhash = latest && latest.value && latest.value.blockhash;
  if (!blockhash) throw new Error('could not reach the network');

  return unsignedTransaction(payer, blockhash, instructions);
}

// Bookings and ad campaigns are paid for and settled identically. They differ
// only in where they are stored, what time they occupy, and what you are told.
const CHECKOUTS = {
  booking: {
    table: 'bookings',
    purpose: 'booking:',
    overlap: OVERLAPS_LIVE_BOOKING,
    // Four, because the guard is scoped to the site as well as the hour.
    overlapBinds: function (b) {
      const end = b.starts_at ? b.starts_at + (b.minutes || 60) * 60000 : null;
      return [end, b.starts_at, b.site_slug || null, b.site_slug || null];
    },
    endOf: function (b) { return b.starts_at ? b.starts_at + (b.minutes || 60) * 60000 : null; },
    bookedAlert: function (b) {
      return '📅 New booking ' + b.ref + ' — ' + b.type_id + ' — $' + b.total_usd +
        (b.starts_at ? ' on ' + new Date(b.starts_at).toISOString() : '') + customerLine(b);
    }
  },
  // A basket of the two above, settled by one payment. It holds no slot of
  // its own — every member reserved its own the moment it was added — so it
  // can never overlap anything, and it has no time that can pass.
  cart: {
    table: 'cart_groups',
    purpose: 'cart:',
    // Never matches — a basket reserves nothing of its own. The two
    // placeholders are here because the settle statement always binds them
    // for the overlap check, and a mismatched bind count is an error even
    // when the clause can never be reached.
    overlap: 'SELECT 1 WHERE 0 AND ? IS NOT NULL AND ? IS NOT NULL',
    overlapBinds: function (g) { return [null, g.starts_at]; },
    endOf: function () { return null; },
    bookedAlert: function (g) {
      return '🧺 Basket paid ' + g.ref + ' — $' + g.total_usd + customerLine(g);
    }
  },
  // Credits, not an hour. Sessions scheduled up front each hold their own
  // time the moment they are written, so the bundle itself reserves nothing
  // and can never overlap anything — same shape as a basket.
  bundle: {
    table: 'bundles',
    purpose: 'bundle:',
    overlap: 'SELECT 1 WHERE 0 AND ? IS NOT NULL AND ? IS NOT NULL',
    overlapBinds: function (b) { return [null, b.starts_at]; },
    endOf: function () { return null; },
    bookedAlert: function (b) {
      return '🎟️ Bundle paid ' + b.ref + ' — ' + b.qty + '× ' + b.type_id +
        ' — $' + b.total_usd + customerLine(b);
    }
  },
  banner: {
    table: 'banner_bookings',
    purpose: 'banner:',
    overlap: OVERLAPS_LIVE_BANNER,
    overlapBinds: function (b) { return [b.ends_at, b.starts_at]; },
    endOf: function (b) { return b.ends_at; },
    bookedAlert: function (b) {
      return '🪧 Ad slot booked ' + b.ref + ' — ' + b.weeks + ' week(s), $' + b.total_usd +
        ' from ' + new Date(b.starts_at).toISOString().slice(0, 10) +
        customerLine(b) + '\nAwaiting creative, then your approval.';
    }
  }
};

/// Settles money found for a booking or an ad campaign — from the page polling,
/// the wallet confirming, or the scheduled sweep. The payment is recorded first,
/// so it can never go missing whatever happens to the booking.
///
/// A hold that expired before the money was noticed is honoured if its time is
/// still ahead and nobody else has taken it. Otherwise it is marked `refund`
/// and flagged, because the customer paid and did not get what they paid for.
async function settlePayment(env, kind, b, signature, wallet) {
  const purpose = kind.purpose + b.ref;
  // The address this row was quoted to, written when the price was locked.
  //
  // Not payeeFor again: that resolves where the site is paid NOW. Once a creator
  // can change where they are paid, a customer who was shown one address, paid
  // it, and arrived here a moment later would have their payment checked
  // against a different address and refused -- money gone, no booking. The
  // fallback is for rows quoted before the column existed, which is safe for
  // exactly those rows because their site's wallet has never changed; a payout
  // change is refused while any of them is unpaid.
  const treasury = b.pay_to || await payeeFor(env, b.site_slug);
  // Read off the row, never recomputed. The rate and our wallet could both
  // have changed since the quote, and the customer has to be checked against
  // the terms they were actually shown. A row from before the split has
  // fee_usdc NULL and is verified exactly as it always was.
  const cut = b.fee_usdc > 0 && b.fee_to ? { units: b.fee_usdc, to: b.fee_to } : null;
  let v = await verifyInvoice(env, wallet, signature, usdcUnits(b.total_usd), purpose, treasury,
    { reference: b.reference, createdAt: b.created_at }, cut);
  if (!v.ok) {
    // a concurrent request may have settled this exact payment a moment ago
    const cur = await env.DB.prepare('SELECT status, signature FROM ' + kind.table + ' WHERE ref = ?').bind(b.ref).first();
    // 'confirmed' as well as 'paid': a booking the creator has since confirmed
    // is just as settled, and leaving it out sent the request on to the resume
    // path for an order that was finished long ago.
    if (cur && (cur.status === 'paid' || cur.status === 'confirmed' || cur.status === 'refund') &&
        cur.signature === signature) {
      return { status: cur.status };
    }
    // ...or be part-way through doing so: the payment is recorded against this
    // booking but the booking is not updated yet. That is not a failure.
    const rec = await env.DB.prepare(
      'SELECT purpose FROM payments WHERE signature = ?'
    ).bind(signature).first();
    if (rec && rec.purpose === purpose + ':usdc') {
      // Claimed by this order, and the order still has not moved. Either
      // another request is in the middle of it right now, or one died between
      // the two writes and nothing was ever going to finish the job: the
      // customer has paid and has nothing, and every later attempt is told
      // "settling" for ever.
      //
      // After a minute, assume nobody is coming and finish it here.
      if (await claimedByUsAndStuck(env, signature, purpose)) {
        // `null` for the wallet, not the one that asked. This order has already
        // claimed this payment, so who sent it is settled -- and an order paid
        // by scanning the code on another phone is the ordinary case, which
        // would otherwise be reported as a mismatch every time the person who
        // made it came back to the page. The poll passes null for this reason.
        v = await verifyInvoice(env, null, signature, usdcUnits(b.total_usd), purpose, treasury,
          { reference: b.reference, createdAt: b.created_at }, cut, true);
        if (!v.ok) {
          // The money is recorded against this order but the order cannot be
          // honoured on the terms it was quoted. Nothing automatic can fix
          // that, so it is said out loud rather than left reading 'settling'.
          //
          // Only for a real mismatch, and only once. A transaction that cannot
          // be read at this moment says nothing: that is a reason to ask
          // again, and saying it on every poll buried the real ones.
          if (!retryableLookup(v.error)) await alertOnce(env, 'stuck:' + b.ref,
            '⚠️ Stuck payment — ' + b.ref + ' — recorded against this order ' +
            'but it cannot be finished: ' + v.error + '\nsignature ' + signature);
          return { status: 'settling' };
        }
        // and fall through to the same updates a first settlement does: each
        // is conditional on the status, so finishing twice is impossible.
      } else {
        return { status: 'settling' };
      }
    } else {
      return { status: 'unpaid', error: v.error };
    }
  }

  const now = Date.now();
  const late = b.status !== 'held';
  // The statement is held in a variable: .bind.apply(null, ...) would call
  // bind with the wrong `this` and the statement would not be the one bound.
  const honourStmt = env.DB.prepare(
    'UPDATE ' + kind.table + " SET status = 'paid', signature = ?, paid_at = ?, fee_taken = ?, " +
    'wallet = COALESCE(wallet, ?) ' +
    "WHERE ref = ? AND (status = 'held' OR (status = 'expired' AND " +
    '(starts_at IS NULL OR (starts_at > ? AND NOT EXISTS (' + kind.overlap + ')))))'
  );
  const honoured = await honourStmt.bind.apply(
    honourStmt, [signature, now, v.cutTaken || 0, v.payer, b.ref, now].concat(kind.overlapBinds(b))
  ).run();

  if (honoured.meta.changes === 1) {
    await alert(env, kind.bookedAlert(b) +
      (late ? '\nPaid after its hold ended — the time was still free, so it is booked.' : ''));
    return { status: 'paid', late: late };
  }

  // The debt goes in the SAME batch as the status change. Written afterwards
  // and swallowed, a failed insert left the order saying 'refund' with our
  // share recorded as taken, nothing owing, and nothing that ever repaired it.
  const owedTo = v.paidFrom || v.payer;
  const writes = [
    env.DB.prepare(
      'UPDATE ' + kind.table + " SET status = 'refund', signature = ?, paid_at = ?, fee_taken = ?, " +
      'wallet = COALESCE(wallet, ?) ' +
      "WHERE ref = ? AND status = 'expired'"
    ).bind(signature, now, v.cutTaken || 0, v.payer, b.ref),
  ];
  if (v.cutTaken > 0) {
    // Our share of a refunded order is money we are holding that is not ours.
    // Written down rather than only mentioned in an alert, because an alert is
    // read once and a debt lasts until it is paid. The worker holds no key and
    // sends nothing: this is the list to send from by hand.
    writes.push(env.DB.prepare(
      'INSERT OR IGNORE INTO refunds_owed ' +
      '(ref, kind, site_slug, buyer, reference, usdc, fee_to, signature, created_at) ' +
      'SELECT ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (' +
      'SELECT 1 FROM ' + kind.table + " WHERE ref = ? AND status = 'refund' AND paid_at = ?)"
    ).bind(b.ref, kind.purpose.replace(':', ''), b.site_slug || null, owedTo,
      b.reference || null, v.cutTaken, b.fee_to || null, signature, now, b.ref, now));
  }
  const batched = await env.DB.batch(writes);
  const refunded = batched[0];
  if (refunded.meta.changes !== 1) {
    const cur = await env.DB.prepare(
      'SELECT status, signature FROM ' + kind.table + ' WHERE ref = ?'
    ).bind(b.ref).first();
    // Settled already, on THIS payment: somebody else got here first and did
    // the right thing. Said quietly, because telling anyone to consider
    // refunding a perfectly good order is how a good order gets refunded.
    //
    // Before resuming existed only one request could reach this point, since
    // the rest lost the race to claim the payment and stopped at 'settling'.
    // A resume has no claim to lose, so several can arrive together.
    if (cur && cur.signature === signature &&
        (cur.status === 'paid' || cur.status === 'confirmed' || cur.status === 'refund')) {
      return { status: cur.status };
    }
    await alert(env, '⚠️ Payment recorded for ' + b.ref + ' but it was already ' +
      (cur ? cur.status : 'gone') + ' — check whether a refund is owed. signature ' + signature);
    return { status: cur ? cur.status : 'unpaid' };
  }
  await alert(env, '💸 Refund needed — ' + b.ref + ' — $' + b.total_usd + ' USDC to ' + owedTo +
    '\nPaid after the hold ended, and that time had been taken or had passed.' +
    (v.cutTaken > 0
      ? '\nTwo wallets hold it. The storefront owes ' +
        ((usdcUnits(b.total_usd) - v.cutTaken) / 1e6).toFixed(6) + ' USDC from ' + treasury +
        ', and we owe ' + (v.cutTaken / 1e6).toFixed(6) + ' — ours is on the refunds-owed list.'
      : '') +
    customerLine(b) + '\nsignature ' + signature);
  return { status: 'refund' };
}

const CART_MAX = 12;   // more than anyone books at once, and a cap on the damage

/// Everything a basket is paying for, in the order it was added.
async function cartItems(env, ref) {
  const out = [];
  const b = await env.DB.prepare('SELECT * FROM bookings WHERE group_ref = ? ORDER BY created_at').bind(ref).all();
  for (const r of b.results || []) out.push({ kind: 'booking', booking: publicBooking(r) });
  const a = await env.DB.prepare('SELECT * FROM banner_bookings WHERE group_ref = ? ORDER BY created_at').bind(ref).all();
  for (const r of a.results || []) {
    out.push({ kind: 'banner', ref: r.ref, weeks: r.weeks, startsAt: r.starts_at, endsAt: r.ends_at, total: r.total_usd, status: r.status });
  }
  return out;
}

/// One payment settled the basket, so every line in it is paid. Done after
/// the group row is marked, never before: if this fails halfway the money is
/// already recorded against the basket and the sweep can finish the job.
/// "This expired line's time is still free", as SQL, correlated on the row
/// being updated. Used by both passes below: testing it only in the first left
/// a window in which a hold taken between the two statements was overwritten.
/// Takes one bind, the current time.
// Whether a late payment can still be honoured. Scoped to the site like the
// guard above: without the last line a creator's booking at the same hour
// sent a basket line of mine to refund, and mine sent theirs.
//
// IS, not =, because both sides are null for this site's own bookings and
// null = null is not true in SQL.
const STILL_FREE_BOOKING =
  "(status = 'expired' AND (starts_at IS NULL OR (starts_at > ? AND NOT EXISTS (" +
  "SELECT 1 FROM bookings o WHERE o.status IN ('held','paid','confirmed') " +
  'AND o.starts_at IS NOT NULL AND o.ref <> bookings.ref ' +
  'AND o.starts_at < bookings.starts_at + COALESCE(bookings.minutes, 60) * 60000 ' +
  'AND o.starts_at + COALESCE(o.minutes, 60) * 60000 > bookings.starts_at ' +
  'AND o.site_slug IS bookings.site_slug))))';
const STILL_FREE_BANNER =
  "(status = 'expired' AND (starts_at > ? AND NOT EXISTS (" +
  "SELECT 1 FROM banner_bookings o WHERE o.status IN ('held','paid') " +
  'AND o.ref <> banner_bookings.ref ' +
  'AND o.starts_at < banner_bookings.ends_at AND o.ends_at > banner_bookings.starts_at)))';

/// An expired line can only be honoured if its time is still free — the same
/// test settlePayment applies to a single late payment. Marking a basket paid
/// used to flip every 'expired' line straight to 'paid' with no such test, so
/// a slot resold while the basket sat unpaid ended up owned by two customers.
/// A line that cannot be honoured becomes a refund, as it would on its own.
async function refundUnhonourableLines(env, column, ref, signature) {
  const now = Date.now();
  const stuck = [];

  // The subquery is correlated on the row being updated, so each line is
  // tested against its own window. `o.ref <> ...` keeps a line from colliding
  // with itself.
  // A bundle session is different from a basket line. The bundle was paid for
  // as a whole, so there is no separate payment to send back: the right remedy
  // is the credit returning, so 'refund' is wrong twice over — it promises
  // money nobody owes, and bundleCredits counts it as spent.
  //
  // 'returned' is its own final state rather than a leftover 'expired'. An
  // expired line is unfinished business: repairPaidGroups selects paid bundles
  // that still have one, so every half-hourly sweep re-sent this alert, and if
  // the clash later cleared the line could be confirmed after its credit had
  // already been spent again — more sessions than the customer bought. It is
  // not 'refund' either, because bundleSessions shows this status to the
  // customer and nothing here is being refunded.
  if (column === 'bundle_ref') {
    const back = await env.DB.prepare(
      "UPDATE bookings SET status = 'returned' WHERE bundle_ref = ? AND status = 'expired' " +
      'AND starts_at IS NOT NULL AND NOT ' + STILL_FREE_BOOKING
    ).bind(ref, now).run();
    // Only when this pass is the one that closed them, so the alert is sent
    // once however many times the sweep comes round.
    const n = (back && back.meta && back.meta.changes) || 0;
    if (n) {
      await alert(env, '↩️ Credit returned — ' + ref + ' — ' + n + ' session(s) could not be ' +
        'confirmed: that time had been taken or had passed.\nThe credit is back on the bundle, ' +
        'so it can be booked again. No money is owed.\nsignature ' + signature);
    }
    // Nothing is being refunded here: the credit went back on the bundle.
    return [];
  }

  const bookings = await env.DB.prepare(
    "UPDATE bookings SET status = 'refund', signature = ?, paid_at = ? " +
    'WHERE ' + column + " = ? AND status = 'expired' AND starts_at IS NOT NULL " +
    'AND NOT ' + STILL_FREE_BOOKING
  ).bind(signature, now, ref, now).run();
  // Which lines, not how many. A basket can hold several, and "2 booking(s)"
  // tells neither the customer which of their slots fell through nor whoever
  // has to send the money back which rows to look at.
  const lines = [];
  if (bookings.meta.changes) {
    stuck.push(bookings.meta.changes + ' booking(s)');
    const rows = await env.DB.prepare(
      'SELECT ref, type_id, starts_at, site_slug FROM bookings WHERE ' + column + " = ? AND status = 'refund' AND paid_at = ?"
    ).bind(ref, now).all();
    for (const r of (rows && rows.results) || []) {
      // Named from the card it was sold off, so a creator's refund says the
      // creator's service rather than whatever ours happens to call that id --
      // and still says it after the service comes off the card.
      const t = await soldTypeFor(env, r.site_slug || null, r.type_id);
      lines.push({ kind: 'booking', ref: r.ref, what: (t && t.name) || r.type_id || 'a booking', startsAt: r.starts_at || null });
    }
  }

  // Ad slots sit in a basket too, and have their own window.
  if (column === 'group_ref') {
    const banner = await env.DB.prepare(
      "UPDATE banner_bookings SET status = 'refund', signature = ?, paid_at = ? " +
      "WHERE group_ref = ? AND status = 'expired' " +
      'AND NOT ' + STILL_FREE_BANNER
    ).bind(signature, now, ref, now).run();
    if (banner.meta.changes) {
      stuck.push(banner.meta.changes + ' ad slot(s)');
      const rows = await env.DB.prepare(
        "SELECT ref, starts_at FROM banner_bookings WHERE group_ref = ? AND status = 'refund' AND paid_at = ?"
      ).bind(ref, now).all();
      for (const r of (rows && rows.results) || []) {
        lines.push({ kind: 'banner', ref: r.ref, what: 'an ad slot', startsAt: r.starts_at || null });
      }
    }
  }

  // Our share of the lines being sent back. A basket settles as 'paid' even
  // when some of its lines could not be honoured, so without this the cart
  // row kept the whole fee_taken, the creator's dashboard counted it, and
  // nothing anywhere said we were holding money for a refunded line.
  let owedBack = 0;
  if (column === 'group_ref' && lines.length) {
    owedBack = await oweShareOfLines(env, ref, lines, signature, now);
  }

  if (stuck.length) {
    await alert(env, '💸 Refund needed — ' + ref + ' — ' + stuck.join(' and ') +
      ' paid for but no longer available.\n' +
      lines.map(function (l) { return '· ' + l.ref + ' — ' + l.what; }).join('\n') +
      '\nPaid after the hold ended, and that time had been ' +
      'taken or had passed.' +
      (owedBack > 0
        ? '\nOur share of those lines, ' + (owedBack / 1e6).toFixed(6) +
          ' USDC, is on the refunds-owed list and comes off what the storefront reads.'
        : '') +
      '\nsignature ' + signature);
  }
  return lines;
}

/// What we owe back on refunded basket lines, written down and taken off the
/// basket's fee_taken in the same batch.
///
/// Apportioned by each line's share of the basket, floored, and never more
/// than is left in the pot -- so repeated passes (repairPaidGroups runs every
/// half hour) can only ever hand back what we actually took, and a basket
/// whose every line is refunded gives all of it back rather than losing the
/// remainder to rounding.
async function oweShareOfLines(env, ref, lines, signature, now) {
  const cart = await env.DB.prepare(
    'SELECT ref, wallet, total_usd, fee_taken, fee_to, site_slug, reference FROM cart_groups WHERE ref = ?'
  ).bind(ref).first();
  const pot = (cart && cart.fee_taken) || 0;
  if (!cart || pot <= 0) return 0;

  const cartUnits = usdcUnits(cart.total_usd);
  if (!(cartUnits > 0)) return 0;

  // Who the money actually came from. The basket may have been made on a
  // laptop and paid by scanning the code with a phone, which is the whole
  // point of the code -- so the wallet that signed in is not necessarily the
  // one owed a refund. Recorded against the payment itself; the basket's own
  // wallet is the fallback for a row from before that was written down.
  const paidBy = await env.DB.prepare(
    'SELECT wallet FROM payments WHERE signature = ?'
  ).bind(signature).first();
  const owedTo = (paidBy && paidBy.wallet) || cart.wallet;

  // What each refunded line cost, from its own table.
  const priced = [];
  for (const l of lines) {
    const table = l.kind === 'banner' ? 'banner_bookings' : 'bookings';
    const row = await env.DB.prepare(
      'SELECT total_usd FROM ' + table + ' WHERE ref = ?'
    ).bind(l.ref).first();
    if (row) priced.push({ ref: l.ref, kind: l.kind, units: usdcUnits(row.total_usd) });
  }
  if (!priced.length) return 0;

  // Is anything in this basket still standing? Counted as "not refunded",
  // NOT as "paid": the refund pass runs BEFORE the good lines are marked
  // paid, so a line that is perfectly fine still reads 'expired' here. Read
  // as paid-or-nothing, a basket of two with one good line looked empty and
  // the refunded line was handed the creator's entire cut.
  const left = await env.DB.prepare(
    "SELECT (SELECT COUNT(*) FROM bookings WHERE group_ref = ? AND status != 'refund') + " +
    "(SELECT COUNT(*) FROM banner_bookings WHERE group_ref = ? AND status != 'refund') AS n"
  ).bind(ref, ref).first();
  const nothingLeft = !left || left.n === 0;

  // What this basket is already down for. A pass that started its tally at
  // zero handed the rest of the pot to whatever it was looking at, so lines
  // dealt with in two passes could total more than we ever took.
  const already = await env.DB.prepare(
    'SELECT COALESCE(SUM(usdc), 0) AS n FROM refunds_owed WHERE group_ref = ?'
  ).bind(ref).first();

  const writes = [];
  let handedBack = (already && already.n) || 0;
  const before = handedBack;
  for (let i = 0; i < priced.length; i++) {
    const line = priced[i];
    let share = Math.floor((pot * line.units) / cartUnits);
    if (nothingLeft && i === priced.length - 1) share = pot - handedBack;
    if (share > pot - handedBack) share = pot - handedBack;
    // A line too small to be worth a millionth of a dollar, or one that
    // arrived after the pot was spent, is written down as owing nothing
    // rather than skipped. Skipped, it had no row, so the sweep looking for
    // lines without one would have found it again every half hour for ever.
    if (share < 0) share = 0;
    handedBack += share;
    writes.push(env.DB.prepare(
      'INSERT OR IGNORE INTO refunds_owed ' +
      '(ref, kind, group_ref, site_slug, buyer, reference, usdc, fee_to, signature, created_at) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).bind(line.ref, line.kind, ref, cart.site_slug || null, owedTo,
      cart.reference || null, share, cart.fee_to || null, signature, now));
  }
  if (!writes.length) return 0;


  // fee_taken is deliberately NOT reduced. It records what actually arrived,
  // which is a fact about a transaction on chain and does not stop being true
  // because we now owe some of it back. Subtracting here would have to happen
  // exactly once, while these INSERTs are deliberately repeatable: a second
  // pass would have taken the figure down twice and quietly understated it.
  //
  // So one place says what we owe -- this ledger -- and the figure a creator
  // reads subtracts it from there. Repeating this whole function changes
  // nothing, because every INSERT above is ignored the second time.
  await env.DB.batch(writes);
  return handedBack - before;
}

/// Debts for lines already sent back, which never got written.
///
/// The lines are set to 'refund' first and the ledger written after, so a
/// failed write left a line refunded with nothing recorded -- and the retry
/// only ever looked at 'expired' lines, so nothing saw it again. This finds a
/// paid basket's refunded lines that have no debt and writes them, which is
/// also why the apportioning above counts what is already there.
async function oweMissingLineDebts(env, ref, signature) {
  const rows = await env.DB.prepare(
    "SELECT ref, 'booking' AS kind FROM bookings " +
    "WHERE group_ref = ? AND status = 'refund' " +
    'AND ref NOT IN (SELECT ref FROM refunds_owed) ' +
    'UNION ALL ' +
    "SELECT ref, 'banner' AS kind FROM banner_bookings " +
    "WHERE group_ref = ? AND status = 'refund' " +
    'AND ref NOT IN (SELECT ref FROM refunds_owed)'
  ).bind(ref, ref).all();
  const missing = (rows && rows.results) || [];
  if (!missing.length) return 0;
  const owed = await oweShareOfLines(env, ref, missing, signature, Date.now());
  if (owed <= 0) return 0;

  // Say it. The alert at refund time comes after the write that failed, so in
  // the very case this repairs nobody was ever told -- the debt sat on the
  // list correctly and the creator's own 99% went unmentioned too.
  const cart = await env.DB.prepare(
    'SELECT wallet, site_slug, total_usd FROM cart_groups WHERE ref = ?'
  ).bind(ref).first();
  const owedTo = await env.DB.prepare(
    'SELECT buyer FROM refunds_owed WHERE group_ref = ? AND usdc > 0 ORDER BY created_at LIMIT 1'
  ).bind(ref).first();
  const theirs = (cart && cart.total_usd) || 0;
  await alert(env, '💸 Refund needed — ' + ref + ' — written down late, after the first ' +
    'attempt failed to record it.\n' +
    missing.map(function (m) { return '· ' + m.ref + ' — ' + m.kind; }).join('\n') +
    '\nOurs to send back: ' + (owed / 1e6).toFixed(6) + ' USDC' +
    '\nTo: ' + ((owedTo && owedTo.buyer) || (cart && cart.wallet) || 'unknown') +
    '\nThe rest of those lines is the storefront\'s to return' +
    (theirs ? ' (basket total $' + theirs + ')' : '') + '.' +
    '\nsignature ' + signature);
  return owed;
}

async function markCartPaid(env, ref, signature) {
  const now = Date.now();
  // Before anything is marked paid: a line whose time has gone is refunded, so
  // the update below cannot hand out an hour somebody else already owns.
  const refunded = await refundUnhonourableLines(env, 'group_ref', ref, signature);
  for (const table of ['bookings', 'banner_bookings']) {
    const stillFree = table === 'bookings' ? STILL_FREE_BOOKING : STILL_FREE_BANNER;
    // The same test again, not just in the refund pass above: a hold taken
    // between the two statements would otherwise be overwritten here.
    await env.DB.prepare(
      'UPDATE ' + table + " SET status = 'paid', signature = ?, paid_at = ? " +
      'WHERE group_ref = ? AND ' + "(status = 'held' OR " + stillFree + ')'
    ).bind(signature, now, ref, now).run();
  }
  for (const it of await cartItems(env, ref)) {
    const kind = it.kind === 'banner' ? CHECKOUTS.banner : CHECKOUTS.booking;
    const row = await env.DB.prepare('SELECT * FROM ' + kind.table + ' WHERE ref = ?')
      .bind(it.kind === 'banner' ? it.ref : it.booking.ref).first();
    // Only a line that is actually paid is a new booking. Testing for 'not
    // refund' also announced a line left 'expired' because a hold landed
    // between the two passes above — the next sweep refunds that one. It used
    // to send "📅 New booking" straight after "💸 Refund needed" for the same slot.
    if (row && row.status === 'paid') {
      await alert(env, kind.bookedAlert(row));
      // A booking bought in a basket never reached the calendar, unlike the
      // same booking bought on its own or through a bundle.
      if (it.kind !== 'banner' && row.starts_at) await calendarSync(env, 'booking', row.ref);
    }
  }
  // Which lines could not be honoured, so the page can name them.
  return refunded;
}

/// Ten points a day for wearing a Moon Ranger as your picture, on top of the
/// hundred a staked Ranger already earns.
///
/// Re-checked against the chain every day rather than trusted from the moment
/// it was set: an NFT can be sold the minute after, and a bonus that kept
/// paying afterwards would be paying for a Ranger somebody else now owns.
///
/// One row per profile per day, with the day in the primary key, so a sweep
/// that runs twice — or a retry after a half-finished pass — cannot pay twice.
const AVATAR_RANGER_POINTS = 10;

async function payAvatarBonus(env) {
  const day = new Date().toISOString().slice(0, 10);
  const wearers = await env.DB.prepare(
    "SELECT id, wallet, avatar_mint FROM profiles " +
    "WHERE avatar_kind = 'nft' AND avatar_mint IS NOT NULL AND wallet IS NOT NULL LIMIT 500"
  ).all().catch(function () { return null; });
  if (!wearers || !wearers.results) return { paid: 0, checked: 0 };

  let paid = 0, checked = 0;
  for (const p of wearers.results) {
    const already = await env.DB.prepare(
      'SELECT 1 FROM avatar_bonus_days WHERE profile_id = ? AND day = ?'
    ).bind(p.id, day).first();
    if (already) continue;
    checked++;
    // A lookup that fails is not a holding that failed: skip, and the next
    // pass pays it. Paying on a failed read would pay for a sold Ranger.
    const held = await heldNft(env, p.wallet, p.avatar_mint).catch(function () { return null; });
    if (!held || !held.ranger) continue;
    // The record of payment goes in first. If awarding then fails, the day is
    // marked and nobody is paid twice; a missed ten points is recoverable,
    // paying it repeatedly every five minutes is not.
    try {
      await env.DB.prepare(
        'INSERT INTO avatar_bonus_days (profile_id, day, mint, points, at) VALUES (?, ?, ?, ?, ?)'
      ).bind(p.id, day, p.avatar_mint, AVATAR_RANGER_POINTS, Date.now()).run();
    } catch (e) {
      continue; // the primary key did its job: another pass got there first
    }
    try {
      await ensurePlayer(env, p.wallet);
      await addPoints(env, p.wallet, 'ranger-pfp', AVATAR_RANGER_POINTS);
    } catch (e) {
      await logError(env, 'avatarBonus.award', (e && e.message) || e);
      continue;
    }
    paid++;
  }
  return { paid: paid, checked: checked };
}

/// A paid bundle turns its held sessions into confirmed ones — they have
/// nothing left to pay. Done after the bundle row is marked, never before: if
/// this fails halfway the money is already recorded against the bundle and the
/// sweep finishes the job.
async function markBundlePaid(env, ref, signature) {
  const now = Date.now();
  // Same guard as a basket: a credit redeemed into a session whose hour was
  // taken while the bundle sat unpaid must not confirm over the top of it.
  await refundUnhonourableLines(env, 'bundle_ref', ref, signature);
  await env.DB.prepare(
    "UPDATE bookings SET status = 'confirmed', paid_at = ?, hold_until = NULL " +
    'WHERE bundle_ref = ? AND ' + "(status = 'held' OR " + STILL_FREE_BOOKING + ')'
  ).bind(now, ref, now).run();
  await env.DB.prepare(
    'UPDATE bundles SET expires_at = ? WHERE ref = ? AND expires_at IS NULL'
  ).bind(now + BUNDLE_VALID_DAYS * 86400000, ref).run();
  for (const b of await bundleSessions(env, ref)) {
    if (b.startsAt) await calendarSync(env, 'booking', b.ref);
  }
}

/// A settled payment has to reach what was bought. This used to be written out
/// at each settling site, and watchPayment — the page's own poll, which settles
/// most payments — was missing it. A basket then sat 'paid' with its lines
/// 'held': the sweep skipped it (it only looks at unpaid groups), a later
/// confirm answered alreadyPaid without repairing, and an hour later the lines
/// expired and the hour went back on sale, bought and paid for.
async function passPaymentOn(env, kind, ref, signature) {
  if (kind === CHECKOUTS.cart) return markCartPaid(env, ref, signature);
  if (kind === CHECKOUTS.bundle) return markBundlePaid(env, ref, signature);
  if (kind === CHECKOUTS.booking) return calendarSync(env, 'booking', ref);
}

/// Baskets and bundles that are paid but whose lines are not. Repairing is for
/// the sweep rather than the 2s poll: the check costs reads, and marking again
/// re-sends the booked alerts.
async function repairPaidGroups(env) {
  const stuck = [
    [CHECKOUTS.cart, "SELECT c.ref AS ref, c.signature AS signature FROM cart_groups c WHERE c.status = 'paid' AND (" +
      "EXISTS (SELECT 1 FROM bookings WHERE group_ref = c.ref AND status IN ('held','expired')) OR " +
      "EXISTS (SELECT 1 FROM banner_bookings WHERE group_ref = c.ref AND status IN ('held','expired'))) LIMIT 25"],
    [CHECKOUTS.bundle, "SELECT b.ref AS ref, b.signature AS signature FROM bundles b WHERE b.status = 'paid' AND " +
      "EXISTS (SELECT 1 FROM bookings WHERE bundle_ref = b.ref AND status IN ('held','expired')) LIMIT 25"],
  ];
  for (const [kind, sql] of stuck) {
    let rows;
    try { rows = await env.DB.prepare(sql).all(); } catch (e) { continue; }
    for (const r of rows.results || []) await passPaymentOn(env, kind, r.ref, r.signature);
  }

  // Missing debts are a pass of their own, and it never calls passPaymentOn.
  // Sharing the query above meant a basket could be selected only to have its
  // paid lines announced all over again, every half hour. Only baskets we
  // actually took a share of: with nothing taken there is nothing to owe.
  let owing;
  try {
    owing = await env.DB.prepare(
      "SELECT c.ref AS ref, c.signature AS signature FROM cart_groups c WHERE c.status = 'paid' " +
      'AND c.fee_taken > 0 AND (' +
      "EXISTS (SELECT 1 FROM bookings WHERE group_ref = c.ref AND status = 'refund' " +
      'AND ref NOT IN (SELECT ref FROM refunds_owed)) OR ' +
      "EXISTS (SELECT 1 FROM banner_bookings WHERE group_ref = c.ref AND status = 'refund' " +
      'AND ref NOT IN (SELECT ref FROM refunds_owed))) LIMIT 25'
    ).all();
  } catch (e) { owing = null; }
  for (const r of ((owing && owing.results) || [])) {
    await oweMissingLineDebts(env, r.ref, r.signature);
  }
}

/// The payment page only watches while it is open. This finds payments made
/// after it closed — or after it stopped looking — so "the payment is still
/// found" is true. Runs from the scheduled handler.
async function reconcilePayments(env) {
  if (!env.TREASURY_WALLET || !env.HELIUS_API_KEY) return;
  for (const kind of [CHECKOUTS.booking, CHECKOUTS.banner, CHECKOUTS.cart, CHECKOUTS.bundle]) {
    const rows = await env.DB.prepare(
      'SELECT * FROM ' + kind.table + " WHERE status IN ('held','expired') AND reference IS NOT NULL " +
      'AND created_at > ? ORDER BY created_at DESC LIMIT 50'
    ).bind(Date.now() - RECONCILE_HOURS * 3600000).all();
    for (const b of rows.results || []) {
      const sigs = await findPaymentsByReference(env, b.reference);
      let settled = null, sig = null;
      for (const cand of sigs) {
        settled = await settlePayment(env, kind, b, cand, null);
        sig = cand;
        if (settled.status !== 'unpaid') break;
      }
      if (!settled) continue;
      // A basket found this way has to pass the payment on to its lines, the
      // same as when the page confirms it.
      if (settled.status === 'paid') await passPaymentOn(env, kind, b.ref, sig);
    }
  }
  // And anything an earlier settling left half-done.
  await repairPaidGroups(env);
  await reconcilePointPurchases(env);
}

/// Crediting a paid purchase. The UPDATE is the lock: only the caller that
/// flips it off 'held' credits anything, so the page's confirm and the sweep
/// arriving together cannot credit twice.
/// One batch, or the buyer loses the points.
///
/// This used to mark the purchase paid, then credit the points as a separate
/// write. A failure in between left a purchase saying 'paid' for thousands of
/// points and a balance of nothing -- permanently, because every repair path
/// skips a row that already says paid.
///
/// So the credit, the event and the status change go together, and each of the
/// first two is conditional on the purchase being one this call is actually
/// settling. The player row is made first: it has to exist before anything
/// adds to it, and creating it twice does nothing.
async function creditPointPurchase(env, row, signature) {
  await ensurePlayer(env, row.wallet);
  const now = Date.now();

  // In one batch, so either all of it lands or none of it does -- and each
  // write conditional on the purchase still being unsettled, so when two
  // requests reach here at once only the one that flips the status credits
  // anything.
  const unsettled = "(SELECT 1 FROM point_purchases WHERE ref = ? AND status IN ('held','expired'))";
  const done = await env.DB.batch([
    env.DB.prepare(
      'UPDATE players SET points = points + ?, bought = bought + ?, updated_at = ? ' +
      'WHERE wallet = ? AND EXISTS ' + unsettled
    ).bind(row.points, row.points, now, row.wallet, row.ref),
    env.DB.prepare(
      'INSERT INTO events (wallet, type, points, ts) SELECT ?, ?, ?, ? WHERE EXISTS ' + unsettled
    ).bind(row.wallet, 'purchase', row.points, now, row.ref),
    env.DB.prepare(
      "UPDATE point_purchases SET status = 'paid', signature = ?, paid_at = ? " +
      "WHERE ref = ? AND status IN ('held','expired')"
    ).bind(signature, now, row.ref),
  ]);
  // The status change is the one that says whether this call is the one that
  // settled it.
  if (done[2].meta.changes !== 1) return false;
  await alert(env, '🪙 Points bought — ' + row.ref + ' — $' + row.usd + ' for ' +
    row.points + ' points\n' + row.wallet);
  return true;
}

/// A points purchase had no safety net: the page confirms it and that was all.
/// If the browser died between the payment landing and the confirm, or the
/// confirm itself failed, the buyer had paid and held nothing — the hold just
/// expired. Bookings and baskets have had this sweep all along; points never
/// did, because CHECKOUTS has no points kind for reconcilePayments to walk.
async function reconcilePointPurchases(env) {
  let rows;
  try {
    rows = await env.DB.prepare(
      "SELECT * FROM point_purchases WHERE status IN ('held','expired') AND reference IS NOT NULL " +
      'AND created_at > ? ORDER BY created_at DESC LIMIT 50'
    ).bind(Date.now() - RECONCILE_HOURS * 3600000).all();
  } catch (e) { return; }
  for (const row of rows.results || []) {
    for (const sig of await findPaymentsByReference(env, row.reference)) {
      // Checked against the chain exactly as the page's confirm checks it: the
      // right payer, the exact amount, tagged with this purchase. Nothing here
      // trusts the fact that a payment merely mentions the reference.
      let v = await verifyInvoice(env, row.wallet, sig, usdcUnits(row.usd),
        'points:' + row.ref, env.TREASURY_WALLET, { reference: row.reference, createdAt: row.created_at });
      // A purchase this sweep itself claimed on an earlier run, and never
      // finished crediting, would otherwise be refused here for ever.
      if (!v.ok && await claimedByUsAndStuck(env, sig, 'points:' + row.ref)) {
        v = await verifyInvoice(env, row.wallet, sig, usdcUnits(row.usd),
          'points:' + row.ref, env.TREASURY_WALLET,
          { reference: row.reference, createdAt: row.created_at }, null, true);
        // Said here too. Nobody is watching a sweep, so a purchase that can
        // never be finished would otherwise be silent for ever.
        if (!v.ok && !retryableLookup(v.error)) {
          await alertOnce(env, 'stuck:' + row.ref,
            '⚠️ Stuck points purchase — ' + row.ref + ' — paid for but it ' +
            'cannot be finished: ' + v.error + '\nsignature ' + sig);
        }
      }
      if (v.ok) { await creditPointPurchase(env, row, sig); break; }
    }
  }
}

/// Answers the payment page's poll. The payer may never have touched this site,
/// so the chain is checked by the booking's reference.
async function watchPayment(request, env, kind, ref) {
  const b = await env.DB.prepare('SELECT * FROM ' + kind.table + ' WHERE ref = ?').bind(ref).first();
  if (!b) return json(request, env, { error: 'no booking with that reference' }, 404);
  if (b.status === 'paid' || b.status === 'refund') {
    return json(request, env, { status: b.status, signature: b.signature });
  }
  // an expired hold is still looked at for a while: the money may have left
  // the customer's wallet just as the hold ran out
  const recent = b.created_at > Date.now() - RECONCILE_HOURS * 3600000;
  if (b.status !== 'held' && !(b.status === 'expired' && recent)) {
    return json(request, env, { status: b.status });
  }
  const unpaid = b.status === 'held' ? 'waiting' : 'expired';

  const sigs = await findPaymentsByReference(env, b.reference);
  if (!sigs.length) return json(request, env, { status: unpaid });

  // try each tagged payment: a dust transfer carrying the same reference must
  // not hide the real one
  let s = null, sig = null;
  for (const cand of sigs) {
    s = await settlePayment(env, kind, b, cand, null);
    sig = cand;
    if (s.status !== 'unpaid') break;
  }
  if (s.status === 'unpaid') return json(request, env, { status: unpaid, note: s.error });
  if (s.status === 'settling') return json(request, env, { status: unpaid });
  // The poll settles most payments, so this is where a basket's lines get
  // paid. Leaving it out is what let a paid basket lose its booking.
  if (s.status === 'paid') await passPaymentOn(env, kind, b.ref, sig);
  return json(request, env, { status: s.status, signature: sig });
}

/// A reference that is hard to guess. Ten characters from 31 is about 8×10^14
/// (it was six, about 9×10^8, which a patient script could walk), drawn without
/// modulo bias (security fix 2026-10-29). Old six- and five-character
/// references stay valid; only new ones are longer.
const REF_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const REF_LENGTH = 10;
function refCode(prefix, n) {
  let out = prefix;
  while (out.length < prefix.length + n) {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    for (const b of bytes) {
      // 248 is the largest multiple of 31 below 256; above it would skew
      if (b < 248 && out.length < prefix.length + n) out += REF_ALPHABET[b % 31];
    }
  }
  return out;
}

function bookingRef() {
  return refCode('FOX-', REF_LENGTH);
}


// ── GOOGLE CALENDAR ─────────────────────────────────────────────────────────
// Every confirmed booking is written to the fox's own Google Calendar, which is
// the calendar Calendly checks for conflicts — so a session sold here takes
// itself off the Calendly availability without anything syncing the two
// directly. One calendar, two writers.
//
// Authentication is a SERVICE ACCOUNT, not OAuth. There is no consent screen,
// no refresh token to go stale, and nothing to re-authorise six months from
// now: the Worker signs a JWT with the service account's key and exchanges it
// for a one-hour access token. The calendar is shared with the service
// account's address, the same way a calendar is shared with a colleague.
//
// Writing to the calendar must NEVER fail a payment. A booking that is paid for
// and missing from the calendar is a scheduling problem somebody can fix in a
// minute; a payment refused because Google was slow is money turned away. So
// every failure here is logged and swallowed.

const GCAL_SCOPE = 'https://www.googleapis.com/auth/calendar';
const GCAL_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GCAL_API = 'https://www.googleapis.com/calendar/v3';

function gcalConfigured(env) {
  return !!(env.GCAL_CLIENT_EMAIL && env.GCAL_PRIVATE_KEY && env.GCAL_CALENDAR_ID);
}

function b64url(bytes) {
  let bin = '';
  for (const b of new Uint8Array(bytes)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/// A service-account key arrives as PEM. Secrets set from a shell routinely
/// carry the newlines as a literal backslash-n, so both forms are accepted —
/// getting this wrong produces an "invalid key" that looks like a wrong key.
function pemToPkcs8(pem) {
  // Strips any PEM armour rather than one named marker: it handles every
  // header variant, and it keeps the literal text of a private-key header out
  // of a public repository — which the secret scan in CI refuses outright, and
  // was right to.
  const body = String(pem)
    .replace(/\\n/g, '\n')
    .replace(/-----[A-Z0-9 ]+-----/g, '')
    .replace(/\s+/g, '');
  const raw = atob(body);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

/// A one-hour access token, fetched fresh each time it is needed.
///
/// Deliberately NOT cached. Confirmed bookings happen a handful of times a day,
/// so caching would save one request and in exchange would keep a live bearer
/// token sitting in the database between uses. Signing a JWT is local work; the
/// only cost is a single round trip to Google on a path that is already waiting
/// on Google anyway.
async function gcalToken(env) {
  const iat = Math.floor(Date.now() / 1000);
  const claims = {
    iss: env.GCAL_CLIENT_EMAIL,
    scope: GCAL_SCOPE,
    aud: GCAL_TOKEN_URL,
    iat: iat,
    exp: iat + 3600
  };
  const enc = new TextEncoder();
  const unsigned = b64url(enc.encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))) +
    '.' + b64url(enc.encode(JSON.stringify(claims)));

  const key = await crypto.subtle.importKey(
    'pkcs8', pemToPkcs8(env.GCAL_PRIVATE_KEY),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(unsigned));
  const jwt = unsigned + '.' + b64url(sig);

  const res = await fetch(GCAL_TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=' + encodeURIComponent(jwt)
  });
  const d = await res.json().catch(function () { return null; });
  if (!res.ok || !d || !d.access_token) {
    throw new Error('calendar auth failed: ' + ((d && (d.error_description || d.error)) || res.status));
  }
  return d.access_token;
}

/// The date in the fox's own timezone, as Google wants it for an all-day
/// event: YYYY-MM-DD with no time and no zone.
function gcalDate(ts) {
  const off = tzOffsetMinutes(ts);
  return new Date(ts + off * 60000).toISOString().slice(0, 10);
}

/// What a booking looks like on the calendar. An MC appearance owns whole days
/// rather than an hour — it is an all-day event spanning its cap, because
/// anything else accepted on those days would be a double commitment.
function gcalEvent(row, type) {
  const title = (type ? type.name : row.type_id) + ' — ' + (row.name || 'booked on solquicks.com');
  const lines = [
    'Booked through solquicks.com',
    'Reference: ' + row.ref,
    'Contact: ' + (row.contact || 'not given')
  ];
  if (row.bundle_ref) lines.push('Part of bundle ' + row.bundle_ref);
  lines.push(row.total_usd > 0 ? 'Paid: $' + row.total_usd : 'Paid for inside a bundle');
  if (row.brief) lines.push('', 'Brief:', row.brief);

  const ev = {
    summary: title,
    description: lines.join('\n'),
    // So an event this Worker wrote can always be told from one added by hand
    source: { title: 'solquicks.com', url: 'https://solquicks.com/#book' }
  };

  if (type && type.allDay) {
    // end is exclusive in Google's all-day format, so a two-day appearance
    // ends on the third date.
    const days = type.days || 1;
    ev.start = { date: gcalDate(row.starts_at) };
    ev.end = { date: gcalDate(row.starts_at + days * 86400000) };
    ev.transparency = 'opaque';
    ev.description += '\n\nUp to ' + days + ' days. Longer needs its own package.';
  } else {
    const mins = row.minutes || 60;
    ev.start = { dateTime: new Date(row.starts_at).toISOString(), timeZone: BOOKING_TZ };
    ev.end = { dateTime: new Date(row.starts_at + mins * 60000).toISOString(), timeZone: BOOKING_TZ };
  }
  return ev;
}

/// Puts a booking on the calendar, or updates the event already there. Keyed by
/// the booking's reference so running twice cannot produce two events — which
/// matters, because the payment page, the wallet and the scheduled sweep can
/// each settle the same booking.
///
/// Returns a short status rather than throwing: callers are payment paths, and
/// none of them should care whether Google answered.
async function calendarSync(env, kindName, ref) {
  if (!gcalConfigured(env)) return { ok: false, skipped: 'not configured' };
  try {
    const row = await env.DB.prepare('SELECT * FROM bookings WHERE ref = ?').bind(ref).first();
    if (!row || !row.starts_at) return { ok: false, skipped: 'nothing to schedule' };
    if (row.status !== 'paid' && row.status !== 'confirmed') return { ok: false, skipped: row.status };
    // This is my own Google Calendar. A creator's customer -- their name,
    // their contact, what they wrote in the brief -- has no business on it,
    // and the creator has not asked me to keep their diary.
    if (row.site_slug) return { ok: false, skipped: 'a creator site keeps its own diary' };

    const type = await soldTypeFor(env, row.site_slug || null, row.type_id);
    const body = gcalEvent(row, type);
    const token = await gcalToken(env);
    const cal = encodeURIComponent(env.GCAL_CALENDAR_ID);

    const existing = await env.DB.prepare(
      'SELECT event_id FROM calendar_events WHERE booking_ref = ?'
    ).bind(ref).first();

    const url = existing && existing.event_id
      ? GCAL_API + '/calendars/' + cal + '/events/' + encodeURIComponent(existing.event_id)
      : GCAL_API + '/calendars/' + cal + '/events';
    const res = await fetch(url, {
      method: existing && existing.event_id ? 'PATCH' : 'POST',
      headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
      body: JSON.stringify(body)
    });
    const d = await res.json().catch(function () { return null; });
    if (!res.ok || !d || !d.id) {
      throw new Error('calendar write failed: ' + (d && d.error && d.error.message || res.status));
    }
    await env.DB.prepare(
      'INSERT INTO calendar_events (booking_ref, event_id, synced_at) VALUES (?, ?, ?) ' +
      'ON CONFLICT(booking_ref) DO UPDATE SET event_id = excluded.event_id, synced_at = excluded.synced_at'
    ).bind(ref, d.id, Date.now()).run();
    return { ok: true, eventId: d.id, link: d.htmlLink || null };
  } catch (e) {
    // Logged, never raised. See the note at the top of this section.
    await logError(env, 'calendar.sync', (e && e.message) || String(e));
    return { ok: false, error: (e && e.message) || 'calendar write failed' };
  }
}

/// Takes a booking off the calendar — a cancellation or a refund. Same
/// swallow-everything contract as the write.
async function calendarRemove(env, ref) {
  if (!gcalConfigured(env)) return { ok: false, skipped: 'not configured' };
  try {
    const existing = await env.DB.prepare(
      'SELECT event_id FROM calendar_events WHERE booking_ref = ?'
    ).bind(ref).first();
    if (!existing || !existing.event_id) return { ok: false, skipped: 'never scheduled' };
    const token = await gcalToken(env);
    const res = await fetch(
      GCAL_API + '/calendars/' + encodeURIComponent(env.GCAL_CALENDAR_ID) +
      '/events/' + encodeURIComponent(existing.event_id),
      { method: 'DELETE', headers: { authorization: 'Bearer ' + token } });
    // 410 means it is already gone, which is the outcome being asked for.
    if (!res.ok && res.status !== 404 && res.status !== 410) {
      throw new Error('calendar delete failed: ' + res.status);
    }
    await env.DB.prepare('DELETE FROM calendar_events WHERE booking_ref = ?').bind(ref).run();
    return { ok: true };
  } catch (e) {
    await logError(env, 'calendar.remove', (e && e.message) || String(e));
    return { ok: false, error: (e && e.message) || 'calendar delete failed' };
  }
}


// ── BUYING FOX POINTS ───────────────────────────────────────────────────────
// Points bought with USDC, paid and verified exactly like a booking: the money
// has to be on chain before a single point is credited.
//
// THE RATE IS THE WHOLE DECISION, and it is one number. Lowered by the owner
// from 10,000 to 1,000 on 2026-12-22: points now buy Moon Rangers guns,
// traits and skins, and at the old rate about $2 bought every one of them.
//
// Worth knowing rather than discovering: swapping earns 1 point per dollar and
// caps at 500 a day, so $5 here is around 10 days of maxed-out swapping. The
// leaderboard therefore ranks spending far above activity. That is a choice, not
// an accident, and `swap_awards` still records what was earned separately if the
// two are ever worth telling apart.
const POINTS_PER_USD = 1000;

// A floor, so the chain fee is never a large share of the purchase, and a
// ceiling, because a single enormous purchase is far more likely to be a
// mistake than an intention.
const POINTS_BUY_MIN_USD = 5;
const POINTS_BUY_MAX_USD = 500;

// Buying more at once earns a better rate. Written as a percentage on top
// rather than a separate price, so the ladder cannot drift out of step with
// POINTS_PER_USD the way the first bundle rate card did.
const POINTS_PACKS = [
  { usd: 5, bonusPct: 0 },
  { usd: 20, bonusPct: 10 },
  { usd: 50, bonusPct: 20 },
  { usd: 100, bonusPct: 30 }
];
// $5 → 5,000 · $20 → 22,000 · $50 → 60,000 · $100 → 130,000

const POINTS_HOLD_MINUTES = HOLD_MINUTES;

function pointsFor(usd, bonusPct) {
  return Math.round(usd * POINTS_PER_USD * (1 + (bonusPct || 0) / 100));
}

function pointsPackList() {
  return POINTS_PACKS.map(function (p) {
    return {
      usd: p.usd,
      bonusPct: p.bonusPct,
      points: pointsFor(p.usd, p.bonusPct),
      perDollar: Math.round(pointsFor(p.usd, p.bonusPct) / p.usd * 10) / 10
    };
  });
}

/// The bonus that applies to an arbitrary amount: the best pack it reaches.
function bonusForUsd(usd) {
  let best = 0;
  for (const p of POINTS_PACKS) if (usd >= p.usd) best = Math.max(best, p.bonusPct);
  return best;
}

function pointsRef() {
  const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let out = 'PTS-';
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  for (const b of bytes) out += a[b % a.length];
  return out;
}


// ── BUNDLES ─────────────────────────────────────────────────────────────────
// Buying several of the same session at once, cheaper per session. A bundle is
// bought like any other item on the rate card; what it buys is credits, and a
// credit is redeemed into an ordinary booking that holds its own hour.
//
// Prices are DERIVED, never written down twice. The first cut of this had the
// four-pack at $1,500 ($375 each) and the ten-pack at $4,000 ($400 each) — the
// bigger commitment carrying the smaller discount, which reads as a mistake to
// anybody who divides. Generating both from one ladder makes that arithmetic
// impossible to get wrong, and test/bundle.test.mjs asserts it stays that way.
const BUNDLE_TIERS = [
  { qty: 4, pct: 25 },
  { qty: 10, pct: 35 }
];

// Credits are not a deposit and they are not a season ticket — they expire, so
// the obligation they create does not sit open forever.
const BUNDLE_VALID_DAYS = 365;

// A bundle reserves no hour of its own, so this is only how long the buyer has
// to pay once they have committed. Sessions scheduled up front hold their own
// hours for the same window.
const BUNDLE_HOLD_MINUTES = HOLD_MINUTES;

/// Which sessions can be bought several at a time. An enquiry is priced per
/// engagement and agreed before anything is paid, so there is nothing to
/// pre-buy — which is also why MC is not in here, by construction rather than
/// by a flag somebody has to remember to set.
function bundleableTypes() {
  return BOOKING_TYPES.filter(function (t) { return t.mode !== 'enquiry'; });
}

/// Every bundle on offer: each bundleable session at each tier.
function bundleList() {
  const out = [];
  for (const t of bundleableTypes()) {
    for (const tier of BUNDLE_TIERS) {
      const full = t.price * tier.qty;
      const price = Math.round(full * (1 - tier.pct / 100));
      out.push({
        id: t.id + '-' + tier.qty,
        typeId: t.id,
        name: tier.qty + '× ' + t.name,
        qty: tier.qty,
        minutes: t.minutes,
        mode: t.mode,
        unitPrice: t.price,
        // what the same sessions cost bought one at a time
        fullPrice: full,
        price: price,
        bundlePct: tier.pct,
        perSession: price / tier.qty,
        saves: full - price,
        validDays: BUNDLE_VALID_DAYS
      });
    }
  }
  return out;
}

const BUNDLE_POLICY = {
  credits: 'A bundle buys credits, not fixed dates. Book them all now if you want the ' +
    'times locked in, or keep them and book as you go.',
  expiry: 'Credits last ' + BUNDLE_VALID_DAYS + ' days from the day the bundle is paid for.',
  holder: 'Hold any Moon Ranger and ' + HOLDER_DISCOUNT_PCT + '% comes off the bundle too.',
  rush: 'No rush fee on a bundle credit, whenever you book it.',
  transfer: 'Credits are tied to the reference, not to a wallet — pass the reference on and ' +
    'whoever has it can book.',
  cancellation: 'Cancel a booked session more than 48 hours ahead and the credit goes back on ' +
    'the bundle. Inside 48 hours the credit is spent, same as a single booking.',
  currency: 'Prices are in USD and paid in USDC. The price is held for ' +
    BUNDLE_HOLD_MINUTES + ' minutes while you pay.'
};

function bundleById(id) {
  return bundleList().find(function (b) { return b.id === id; }) || null;
}

/// What a bundle costs this wallet. The Ranger discount comes off the bundle
/// price, not the full price — the site promises "hold any Moon Ranger and 30%
/// comes off" without exceptions, and carving bundles out of that promise
/// would be worse than the discount being generous.
function bundleQuote(bundle, tier) {
  const discount = discountPctFor(tier);
  const total = Math.round(bundle.price * (1 - discount / 100) * 100) / 100;
  return {
    base: bundle.price,
    fullPrice: bundle.fullPrice,
    bundlePct: bundle.bundlePct,
    discountPct: discount,
    total: total,
    perSession: Math.round((total / bundle.qty) * 100) / 100
  };
}

/// How many credits a paid bundle still has, and when they run out. Counted
/// from the sessions booked against it rather than a stored tally, so a
/// counter cannot drift away from the bookings it is supposed to describe.
async function bundleCredits(env, row) {
  // 'returned' is a session that could not be honoured, so its credit comes
  // back. 'refund' is listed too: nothing sets it on a bundle session, but a
  // credit must never be eaten by a status this did not expect.
  const used = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM bookings WHERE bundle_ref = ? AND status NOT IN ('expired','refund','returned')"
  ).bind(row.ref).first();
  const spent = (used && used.n) || 0;
  return {
    qty: row.qty,
    used: spent,
    left: Math.max(0, row.qty - spent),
    expiresAt: row.expires_at,
    expired: !!(row.expires_at && Date.now() > row.expires_at)
  };
}

/// The sessions booked against a bundle, soonest first.
async function bundleSessions(env, ref) {
  const r = await env.DB.prepare(
    'SELECT * FROM bookings WHERE bundle_ref = ? ORDER BY COALESCE(starts_at, created_at)'
  ).bind(ref).all();
  return (r.results || []).map(publicBooking);
}

/// Writes one session against a bundle, holding its hour in the same statement
/// that checks the hour is free — the same atomic guard a paid booking uses, so
/// a credit cannot be spent on an hour somebody else already has.
///
/// `status` is 'held' while the bundle itself is still being paid for and
/// 'confirmed' once it is, because a confirmed session has nothing left to pay.
async function redeemCredit(env, row, type, startsAt, status, holdUntil) {
  const ref = bookingRef();
  const now = Date.now();
  const slot = type.mode === 'slot' ? startsAt : null;
  const guard = slot ? ' WHERE NOT EXISTS (' + OVERLAPS_LIVE_BOOKING + ')' : '';
  const inserted = await env.DB.prepare(
    'INSERT INTO bookings (ref, wallet, type_id, mode, starts_at, minutes, base_usd, rush_pct, ' +
    'discount_pct, total_usd, status, hold_until, name, contact, brief, created_at, reference, ' +
    'site_slug, bundle_ref, pay_to) ' +
    'SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?' + guard
  ).bind(...[
    ref, row.wallet, type.id, type.mode, slot, type.minutes,
    // Already paid for inside the bundle. Carrying the per-session price here
    // would make the money look like it is owed twice when the two are added
    // up, which is exactly what a revenue report does.
    0, 0, 0, 0,
    status, holdUntil,
    // Nothing is owed on a redeemed credit, but it is carried anyway so every
    // row answers the same question the same way.
    row.name, row.contact, row.brief, now, newReference(), row.site_slug, row.ref, row.pay_to || null
    // No fee columns on purpose: a redeemed credit costs nothing, so there is
    // nothing to take one per cent of. The bundle it came from paid ours.
  ].concat(slot ? [slot + type.minutes * 60000, slot, row.site_slug || null, row.site_slug || null] : [])).run();
  if (inserted.meta.changes !== 1) return null;
  return ref;
}

function bundleRef() {
  return refCode('PACK-', REF_LENGTH);
}

/// What a reference shows to someone who is not its owner: when and what, not
/// who or with which transaction (security fix 2026-10-29).
function redactForStranger(o) {
  if (!o) return o;
  const c = Object.assign({}, o);
  delete c.name; delete c.signature;
  return c;
}

function publicBundle(row, credits) {
  return {
    ref: row.ref,
    bundleId: row.bundle_id,
    type: row.type_id,
    qty: row.qty,
    baseUsd: row.base_usd,
    discountPct: row.discount_pct,
    totalUsd: row.total_usd,
    status: row.status,
    signature: row.signature,
    name: row.name,
    createdAt: row.created_at,
    paidAt: row.paid_at,
    credits: credits || null
  };
}


// ── ADVERTISING SLOT ────────────────────────────────────────────────────────
// Paying does not put an ad live. A stranger's creative would publish under
// the fox's name and next to his wallet connect, so every booking waits on
// approval — and is refundable until it runs.

// One length, one price: $500 for a month. The old ladder of weeks, months and
// a year — and the volume discount that fell to a $215 floor — is gone. The
// slot is sold by the month and by nothing else, so there is no per-week curve
// left to hold up, and no length to compare against another.
//
// The one reduction that still applies is the Moon Ranger holder discount,
// which covers the ad slot exactly as it covers every other service.
//
// `weeks` stays the unit the booking rows and the run arithmetic are written
// in, so a month is stored as the four weeks it is; it is simply the only
// value on sale.
const BANNER_RATES = [
  { weeks: 4, price: 500, label: '1 month' }
];

function bannerRate(weeks) {
  return BANNER_RATES.find(function (r) { return r.weeks === Number(weeks); }) || null;
}

const BANNER_LEAD_MS = 86400000; // a day, so creative can be reviewed before it runs
const WEEK_MS = 7 * 86400000;

/// The earliest start, at least a day out, where a run of `weeks` fits without
/// overlapping a held or paid run. It used to be "when the last run ends",
/// which left the banner empty wherever an abandoned hold dropped out of the
/// queue. A run can only start at the lead-time boundary or where another run
/// ends, so those are the only starts worth trying.
///
/// A gap left by an expired hold is always a little shorter than the run that
/// left it — anyone booking later also starts later — so it is filled by a
/// shorter run, not a same-length one. Queued runs are never moved earlier:
/// those are dates people have already been given.
function earliestBannerStart(runs, soonest, weeks) {
  const len = weeks * WEEK_MS;
  const starts = [soonest].concat(runs.map(function (r) { return r.ends_at; })
    .filter(function (e) { return e > soonest; })).sort(function (a, b) { return a - b; });
  for (const s of starts) {
    if (!runs.some(function (r) { return s < r.ends_at && s + len > r.starts_at; })) return s;
  }
  return starts[starts.length - 1]; // not reached: nothing overlaps after the last run ends
}

async function bannerRuns(env, soonest) {
  const rows = await env.DB.prepare(
    "SELECT starts_at, ends_at FROM banner_bookings WHERE status IN ('held','paid') AND ends_at > ?"
  ).bind(soonest).all();
  return rows.results || [];
}

async function bannerNextFree(env, weeks) {
  const soonest = Date.now() + BANNER_LEAD_MS;
  return earliestBannerStart(await bannerRuns(env, soonest), soonest, weeks);
}

/// Fingerprint of one run's artwork, so an approval is of exactly what was
/// reviewed. Hex SHA-256 of the four fields, joined by a separator none of
/// them can contain unescaped.
async function creativeHash(b) {
  const text = JSON.stringify([b.sponsor || '', b.headline || '', b.url || '', b.image_url || '']);
  const h = await sha256(new TextEncoder().encode(text));
  return Array.from(h).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('');
}

async function bannerLive(env) {
  const now = Date.now();
  return await env.DB.prepare(
    // No ref: it is the only key to the booking's page and its creative, and
    // this answer is public (security fix 2026-10-29).
    "SELECT sponsor, headline, url, image_url, starts_at, ends_at FROM banner_bookings " +
    "WHERE status = 'paid' AND approved = 1 AND starts_at <= ? AND ends_at > ? " +
    'ORDER BY starts_at ASC LIMIT 1'
  ).bind(now, now).first();
}

// exposed for the tests: address derivation is maths that must be checked
// against addresses Jupiter itself created
// ── MARKET DATA ──
// Prices for the Swap tab's popular tokens and the "Trending on Solana" list,
// both from GeckoTerminal (CoinGecko's on-chain side). Its free API needs no
// key but is rate-limited per IP, and a Worker shares its IPs with every other
// site on Cloudflare — so pages never trigger a call. The half-hourly cron
// writes a snapshot to D1 and the routes read that. A route only fetches live
// when the snapshot is missing or stale, under one global budget.
const GT_BASE = 'https://api.geckoterminal.com/api/v2';
// Same data and response shape as GeckoTerminal, under our own key's quota.
// Keyless GeckoTerminal limits per IP, and Workers share IPs, so it 429s there.
const CG_ONCHAIN_BASE = 'https://api.coingecko.com/api/v3/onchain';
const MARKET_WINDOWS = { '1h': 'h1', '6h': 'h6', '24h': 'h24' };
const MARKET_FRESH_MS = 40 * 60000;            // the cron runs every 30 minutes
// Most trending pools are hours old with a few thousand dollars behind them.
// Under this much liquidity a "trending" token is mostly a way to lose money.
const TRENDING_MIN_LIQUIDITY = 50000;
const TRENDING_MAX = 10;

function marketNum(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return isFinite(n) ? n : null;
}

async function gtFetch(env, path) {
  const key = env.COINGECKO_DEMO_KEY;
  const headers = { Accept: 'application/json' };
  if (key) headers['x-cg-demo-api-key'] = key;
  const res = await fetch((key ? CG_ONCHAIN_BASE : GT_BASE) + path, { headers: headers });
  if (!res.ok) throw new Error((key ? 'coingecko ' : 'geckoterminal ') + res.status);
  return res.json();
}

function marketTokensFrom(body) {
  const a = (body && body.data && body.data.attributes) || {};
  const price = a.token_prices || {};
  const change = a.h24_price_change_percentage || {};
  const volume = a.h24_volume_usd || {};
  const mcap = a.market_cap_usd || {};
  return SWAP_TOKENS.map(function (t) {
    return {
      mint: t.mint, symbol: t.symbol, name: t.name,
      price: marketNum(price[t.mint]), change24h: marketNum(change[t.mint]),
      volume24h: marketNum(volume[t.mint]), mcap: marketNum(mcap[t.mint])
    };
  }).filter(function (t) { return t.price !== null; });
}

function trendingFrom(body, window) {
  const key = MARKET_WINDOWS[window];
  const tokens = {};
  for (const inc of (body && body.included) || []) {
    if (inc && inc.type === 'token' && inc.attributes) tokens[inc.id] = inc.attributes;
  }
  const rel = function (p, name) {
    return p.relationships && p.relationships[name] && p.relationships[name].data
      ? p.relationships[name].data.id : null;
  };
  const seen = new Set();
  const out = [];
  for (const p of (body && body.data) || []) {
    const a = p.attributes || {};
    const base = tokens[rel(p, 'base_token')];
    const quote = tokens[rel(p, 'quote_token')];
    if (!base || !isWallet(base.address) || seen.has(base.address)) continue;
    const liquidity = marketNum(a.reserve_in_usd);
    if (!(liquidity >= TRENDING_MIN_LIQUIDITY)) continue;
    seen.add(base.address);
    const created = Date.parse(a.pool_created_at || '');
    out.push({
      mint: base.address,
      symbol: String(base.symbol || '').slice(0, 16),
      name: String(base.name || '').slice(0, 40),
      icon: /^https:\/\//.test(base.image_url || '') && !/missing/.test(base.image_url) ? base.image_url : null,
      quote: quote ? String(quote.symbol || '').slice(0, 16) : null,
      dex: rel(p, 'dex'),
      price: marketNum(a.base_token_price_usd),
      change: marketNum(a.price_change_percentage && a.price_change_percentage[key]),
      volume: marketNum(a.volume_usd && a.volume_usd[key]),
      liquidity: liquidity,
      createdAt: isFinite(created) ? created : null
    });
    if (out.length >= TRENDING_MAX) break;
  }
  return out;
}

// "What's moving" on the Swap tab. Its filters are only honest over a wide
// list: the ten trending pools re-sorted would not be the top gainers.
// Three pages of the busiest pools plus the trending page, once per run, and
// every window comes from the same answer, so it costs what trending did.
const MOVERS_PATHS = [1, 2, 3].map(function (n) {
  return '/networks/solana/pools?sort=h24_volume_usd_desc&page=' + n + '&include=base_token';
}).concat('/networks/solana/trending_pools?duration=24h&include=base_token');
// Twice the trending floor: a thin pool can be walked to the top of a list
// of gainers for very little money.
const MOVERS_MIN_LIQUIDITY = 100000;

/// The other side of a pool from `mint`, when that side is SOL or a dollar.
/// Depth against anything else means nothing: worthless tokens are paired with
/// each other, or with SOL at a made-up price, and claim billion-dollar pools.
function poolAnchored(p, mint) {
  const sides = ['base_token', 'quote_token'].map(function (name) {
    const link = p.relationships && p.relationships[name] && p.relationships[name].data;
    return String((link && link.id) || '').replace('solana_', '');
  });
  return sides.indexOf(mint) >= 0 && sides.some(function (s) {
    return s !== mint && (DOLLAR_MINTS.indexOf(s) >= 0 || (s === SOL_MINT && mint !== SOL_MINT));
  });
}

/// One row per token across every page, keeping its deepest pool.
function moversFrom(bodies) {
  const best = {};
  for (const body of bodies) {
    const tokens = {};
    for (const inc of (body && body.included) || []) {
      if (inc && inc.type === 'token' && inc.attributes) tokens[inc.id] = inc.attributes;
    }
    for (const p of (body && body.data) || []) {
      const a = p.attributes || {};
      const link = p.relationships && p.relationships.base_token && p.relationships.base_token.data;
      const base = link && tokens[link.id];
      if (!base || !isWallet(base.address) || base.address === SOL_MINT || !poolAnchored(p, base.address)) continue;
      const liquidity = marketNum(a.reserve_in_usd);
      const price = marketNum(a.base_token_price_usd);
      if (!(liquidity >= MOVERS_MIN_LIQUIDITY) || !(price > 0)) continue;
      const windows = function (from) {
        const out = {};
        for (const w of Object.keys(MARKET_WINDOWS)) out[w] = marketNum(from && from[MARKET_WINDOWS[w]]);
        return out;
      };
      const change = windows(a.price_change_percentage);
      // Dollar coins are always among the busiest and never move.
      if (Math.abs(price - 1) < 0.02 && Math.abs(change['24h'] || 0) < 1) continue;
      const opened = Date.parse(a.pool_created_at || '');
      const createdAt = isFinite(opened) ? opened : null;
      const have = best[base.address];
      // A token that moved to a new pool is not a new token.
      const oldest = have && have.createdAt !== null && (createdAt === null || have.createdAt < createdAt)
        ? have.createdAt : createdAt;
      if (have && have.liquidity >= liquidity) { have.createdAt = oldest; continue; }
      best[base.address] = {
        mint: base.address,
        symbol: String(base.symbol || '').slice(0, 16),
        name: String(base.name || '').slice(0, 40),
        icon: /^https:\/\//.test(base.image_url || '') && !/missing/.test(base.image_url) ? base.image_url : null,
        pool: isWallet(a.address) ? a.address : null,
        price: price, change: change, volume: windows(a.volume_usd),
        liquidity: liquidity, createdAt: oldest
      };
    }
  }
  return Object.values(best);
}

async function fetchMovers(env) {
  const bodies = [];
  for (const path of MOVERS_PATHS) bodies.push(await gtFetch(env, path));
  const list = moversFrom(bodies);
  if (!list.length) throw new Error('no movers');
  return list;
}

async function marketGet(env, key) {
  const row = await env.DB.prepare('SELECT body, fetched_at FROM market_cache WHERE k = ?').bind(key).first();
  return row ? { value: JSON.parse(row.body), at: row.fetched_at } : null;
}

async function marketPut(env, key, value) {
  const at = Date.now();
  await env.DB.prepare(
    'INSERT INTO market_cache (k, body, fetched_at) VALUES (?, ?, ?) ' +
    'ON CONFLICT(k) DO UPDATE SET body = excluded.body, fetched_at = excluded.fetched_at'
  ).bind(key, JSON.stringify(value), at).run();
  return { value: value, at: at };
}

const CHART_FRESH_MS = 60 * 60000;
const CHART_CRON_MS = 45 * 60000;               // so the cron renews SOL before a visitor has to
const CHART_STALE_MS = 6 * 3600000;
const NO_POOL_MS = 86400000;                    // how long "this token has no pool" is believed

/// Hourly closing prices as [seconds, price], oldest first. A candle is stamped
/// with its opening and priced at its close, so it is moved on to its close.
function chartFrom(body, now) {
  const list = body && body.data && body.data.attributes && body.data.attributes.ohlcv_list;
  const sec = Math.floor(now / 1000);
  return (Array.isArray(list) ? list : []).filter(function (c) {
    return Array.isArray(c) && isFinite(c[0]) && c[0] <= sec && c[0] >= sec - 30 * 86400 && isFinite(c[4]) && c[4] > 0;
  }).map(function (c) {
    return [Math.min(c[0] + 3600, sec), Number(Number(c[4]).toPrecision(6))];
  }).sort(function (a, b) { return a[0] - b[0]; });
}

/// A month of prices for one token, shared by everybody who looks at it. One
/// call answers the day, the week and the month, at most once an hour. When
/// the day's calls are spent the last copy is served, and then none.
async function chartRead(env, mint, cron) {
  let have = null;
  try { have = await marketGet(env, 'chart:' + mint); } catch (e) { return null; }
  if (have && Date.now() - have.at < (cron ? CHART_CRON_MS : CHART_FRESH_MS)) return have;
  const kept = have && Date.now() - have.at < CHART_STALE_MS ? have : null;
  // An answer with no prices leaves the old chart up; do not ask again for every visitor.
  const tried = kept && await marketGet(env, 'chart:tried:' + mint);
  if (tried && Date.now() - tried.at < (cron ? CHART_CRON_MS : CHART_FRESH_MS)) return kept;
  const movers = await marketGet(env, 'movers');
  const row = ((movers && movers.value) || []).find(function (t) { return t.mint === mint; });
  const known = row || SWAP_TOKENS.some(function (t) { return t.mint === mint; });
  const spent = async function () {
    if (cron) return false;
    return (!known && await rateLimited(null, env, 'market:stranger', null)) ||
      await rateLimited(null, env, 'market:daily', null);
  };
  try {
    let pool = row && row.pool;
    if (!pool) {
      let saved = await marketGet(env, 'pool:' + mint);
      // A token we list has a pool, so an answer that says otherwise is asked again.
      if (saved && !saved.value && Date.now() - saved.at >= (known ? CHART_CRON_MS : NO_POOL_MS)) saved = null;
      pool = saved && saved.value;
      if (!saved) {
        if (await spent()) return kept;
        const found = await gtFetch(env, '/networks/solana/tokens/' + mint + '/pools?page=1');
        const best = ((found && found.data) || []).filter(function (p) { return poolAnchored(p, mint); })
          .map(function (p) { return p.attributes || {}; })
          .sort(function (a, b) { return Number(b.reserve_in_usd || 0) - Number(a.reserve_in_usd || 0); })[0];
        pool = best && isWallet(best.address) ? best.address : null;
        await marketPut(env, 'pool:' + mint, pool);
      }
    }
    // An empty answer does not wipe a chart that is still recent enough to show.
    const drawn = kept && kept.value.length ? kept : null;
    if (!pool) return drawn || await marketPut(env, 'chart:' + mint, []);
    if (await spent()) return kept;
    const body = await gtFetch(env, '/networks/solana/pools/' + pool +
      '/ohlcv/hour?aggregate=1&limit=720&currency=usd&token=' + mint);
    const points = chartFrom(body, Date.now());
    if (points.length || !drawn) return await marketPut(env, 'chart:' + mint, points);
    await marketPut(env, 'chart:tried:' + mint, 1);
    return drawn;
  } catch (e) {
    await logError(env, 'market', 'chart: ' + (e && e.message));
    return kept;
  }
}

async function refreshMarketKey(env, key) {
  let value;
  if (key === 'tokens') {
    const mints = SWAP_TOKENS.map(function (t) { return t.mint; }).join(',');
    value = marketTokensFrom(await gtFetch(env, '/simple/networks/solana/token_price/' + mints +
      '?include_24hr_price_change=true&include_24hr_vol=true&include_market_cap=true'));
    // an empty price list is a broken answer, not a market with no prices
    if (!value.length) throw new Error('no token prices');
  } else if (key === 'movers') {
    value = await fetchMovers(env);
  } else {
    const window = key.slice('trending:'.length);
    if (!MARKET_WINDOWS[window]) throw new Error('unknown window');
    value = trendingFrom(await gtFetch(env, '/networks/solana/trending_pools?duration=' + window +
      '&include=base_token,quote_token,dex'), window);
  }
  return marketPut(env, key, value);
}

/// The snapshots the site reads, four small calls every half hour and SOL's
/// chart every hour. The token
/// and trending snapshots are only for pages opened before "What's moving"
/// replaced them, so they are refreshed when one of those asks.
async function refreshMarket(env) {
  try { await refreshMarketKey(env, 'movers'); }
  catch (e) { await logError(env, 'market', 'movers: ' + (e && e.message)); }
  // The pair the page opens on, so its chart never depends on the day's budget.
  await chartRead(env, SOL_MINT, true);
}

/// "What's moving", from the cron alone: four calls a time is too many to let a
/// page view retry while the provider is half down. Hours-old moves are not
/// what is moving, so an old list is not served.
async function moversRead(env) {
  try {
    const have = await marketGet(env, 'movers');
    return have && Date.now() - have.at < CHART_STALE_MS ? have : null;
  } catch (e) { return null; }
}

/// The snapshot, refreshed live only when it is missing or stale and the
/// global budget allows. A stale snapshot beats no answer.
async function marketRead(env, key) {
  let have = null;
  try { have = await marketGet(env, key); } catch (e) { /* table missing or D1 down */ }
  if (have && Date.now() - have.at < MARKET_FRESH_MS) return have;
  if (await rateLimited(null, env, 'market:refresh', null)) return have;
  if (await rateLimited(null, env, 'market:daily', null)) return have;
  try { return await refreshMarketKey(env, key); }
  catch (e) {
    await logError(env, 'market', key + ': ' + (e && e.message));
    return have;
  }
}

export const _internals = { setSiteHosts, getSession, ownsSite, agreedSolPrice, trendingFrom, moversFrom, chartFrom, marketTokensFrom, savingsRatesFromHistory, derivedFeeAccount, programAddress, isOnCurve, b58ToBytes, bytesToB58, splitLamports };

export default {
  /// Runs on a schedule so an outage is reported rather than stumbled upon.
  /// Alerts only on a change of state, so a long outage does not spam.
  async scheduled(event, env, ctx) {
    // analytics first: a failure here is logged, never fatal, and must not
    // stop the health check from running
    ctx.waitUntil(refreshAnalytics(env).catch(function () {}));
    ctx.waitUntil(expireHolds(env));
    ctx.waitUntil(applyDuePayoutChanges(env));
    ctx.waitUntil(sweepExpired(env));
    // record site swaps first, then pay out a closed week from complete numbers
    // Swaps the browser could not finish come first: the fee-account scan below
    // only ever sees swaps that paid a fee into a watched account, so a swap
    // whose fee fell through touches nothing it looks at.
    ctx.waitUntil(settlePendingSwaps(env).catch(function (e) {
      return logError(env, 'pendingSwaps', e && e.message);
    }));
    ctx.waitUntil(recordFeeAccountSwaps(env).then(function () { return awardWeeklySwapPrizes(env); }).catch(function (e) {
      return logError(env, 'swapWeekly', e && e.message);
    }));
    ctx.waitUntil(reconcilePayments(env).catch(function (e) {
      return logError(env, 'reconcilePayments', e && e.message);
    }));
    ctx.waitUntil(sweepDomains(checkoutDeps(), env).catch(function (e) {
      return logError(env, 'domains', e && e.message);
    }));
    ctx.waitUntil(sweepTakeovers(takeoverDeps(), env).catch(function (e) {
      return logError(env, 'takeover', e && e.message);
    }));
    ctx.waitUntil(sweepPlanOrders(checkoutDeps(), env).catch(function (e) {
      return logError(env, 'planOrders', e && e.message);
    }));
    ctx.waitUntil(recheckDomains(env).catch(function (e) {
      return logError(env, 'recheckDomains', e && e.message);
    }));
    // One reading of the savings rate, every half hour. Cheap, and it is the
    // only way this site gets a yield number at all while Reflect publishes
    // none of its own.
    ctx.waitUntil(recordSavingsRate(env).catch(function (e) {
      return logError(env, 'savingsRate', e && e.message);
    }));
    // Swap-tab prices and the trending list, so no page view calls GeckoTerminal.
    ctx.waitUntil(refreshMarket(env).catch(function (e) {
      return logError(env, 'market', e && e.message);
    }));
    // One gap reading per xStock, so the Stocks view can say what is normal.
    ctx.waitUntil(recordStockGaps(financeDeps(), env).catch(function (e) {
      return logError(env, 'stockGaps', e && e.message);
    }));
    // Ten points a day for wearing a Moon Ranger, re-checked against the chain
    // each pass so a sold Ranger stops earning.
    ctx.waitUntil(payAvatarBonus(env).catch(function (e) {
      return logError(env, 'avatarBonus', e && e.message);
    }));

    const h = await healthCheck(env);
    let previous = null;
    try {
      const row = await env.DB.prepare('SELECT ok FROM health_log ORDER BY ts DESC LIMIT 1').first();
      previous = row ? !!row.ok : null;
    } catch (e) { /* first run */ }

    try {
      await env.DB.prepare('INSERT INTO health_log (ts, ok, detail) VALUES (?, ?, ?)')
        .bind(Date.now(), h.ok ? 1 : 0, JSON.stringify(h.detail)).run();
      // keep a week
      await env.DB.prepare('DELETE FROM health_log WHERE ts < ?').bind(Date.now() - 7 * 86400000).run();
    } catch (e) { /* nothing useful to do here */ }

    if (previous !== null && previous !== h.ok) {
      await alert(env, h.ok
        ? '✅ solquicks points API recovered.\n' + JSON.stringify(h.detail)
        : '🔴 solquicks points API is unhealthy.\n' + JSON.stringify(h.detail));
    }
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '');

    try {
      // The front door: refuse a flood before it touches the database.
      const ip = ipKey(request.headers.get('CF-Connecting-IP'));
      if (await edgeRefused(env.RL_GATE, 'gate:' + ip)) return tooMany(request, env);

      // A creator's own domain, on the handful of public reads a shopfront
      // needs. After the flood gate and only for listed routes, so an
      // invented Origin cannot buy a database read; before the preflight is
      // answered, because an OPTIONS that says yes while the GET says no is
      // still a broken shop, and that is the half that gets forgotten.
      if (creatorRouteAllowed(path)) {
        const origin = request.headers.get('Origin');
        if (origin && !originAllowed(origin, env)) {
          const onSite = await creatorOriginAllowed(env, origin);
          if (onSite) {
            CREATOR_ORIGIN.set(request, origin);
            // Hold the request to that shop before any handler runs. Done
            // here, not in the handlers, because the site arrives in three
            // different ways -- the query, the body, and a reference naming a
            // row -- and a rule spread across forty-six call sites is a rule
            // that gets missed.
            const auth = request.headers.get('Authorization') || '';
            if (auth.startsWith('Bearer ')) {
              const refused = await creatorShopGate(request, env, path, onSite);
              if (refused) return refused;
            }
          }
        }
      }

      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: corsHeaders(request, env) });
      }

      // public routes are limited by IP before any work is done
      if (path === '/api/img' || path === '/api/leaderboard' ||
          path === '/api/mission/draw' || path === '/api/analytics' ||
          path === '/api/analytics/wallet' || path === '/api/collection' ||
          path === '/api/collection/sales' || path === '/api/store' ||
          path === '/api/booking/types' ||
          path === '/api/booking/slots' || path === '/api/booking/hold' ||
          path === '/api/booking/confirm' || path === '/api/booking/lookup' ||
          path === '/api/booking/brief' ||
          path === '/api/bundle/types' || path === '/api/bundle/hold' ||
          path === '/api/bundle/confirm' || path === '/api/bundle/redeem' ||
          path === '/api/bundle/lookup' || path === '/api/bundle/watch' ||
          path === '/api/points/packs' || path === '/api/points/buy' ||
          path === '/api/points/confirm' ||
          path === '/api/cart/checkout' || path === '/api/cart/confirm' ||
          path === '/api/cart/watch' ||
          path === '/api/banner/rates' || path === '/api/banner/live' ||
          path === '/api/banner/hold' || path === '/api/banner/confirm' ||
          path === '/api/banner/creative' || path === '/api/booking/watch' ||
          path === '/api/banner/watch' || path === '/api/swap/tokens' ||
          path === '/api/swap/quote' || path === '/api/swap/build' ||
          path === '/api/swap/pending' ||
          path === '/api/swap/earned' || path === '/api/swap/search' ||
          path === '/api/swap/top' || path === '/api/swap/traded' ||
          path === '/api/swap/prices' || path === '/api/swap/failed' ||
          path === '/api/cleanup/scan' ||
          path === '/api/swap/holdings' || path === '/api/swap/record' ||
          path === '/api/swap/history' || path === '/api/swap/token' ||
          path === '/api/swap/leaderboard' ||
          path === '/api/market/tokens' || path === '/api/market/trending' ||
          path === '/api/market/movers' || path === '/api/market/chart' ||
          path.startsWith('/api/launch/') || path === '/api/site' ||
          path.startsWith('/api/checkout/') || path.startsWith('/api/domains/') ||
          path === '/api/takeover' || path.startsWith('/api/takeover/') ||
          // The prefix is deliberate: a new site route cannot be added
          // without a limit by forgetting a line here.
          path.startsWith('/api/site/') ||
          // Covers record and history too; the prefix is deliberate so a new
          // Reflect route cannot be added without a limit by forgetting a line.
          path.startsWith('/api/reflect/') ||
          path === '/api/collectible' || path === '/api/collectible/claim' ||
          path === '/api/nonce' || path === '/api/session' ||
          path === '/api/banner/event' || path === '/api/banner/stats' ||
          path === '/api/game/leaderboard' || path === '/api/game/ranked/leaderboard' ||
          // Announcements are public, so the read is open to anyone. The rule
          // is keyed on the exact path, which is why it is named here rather
          // than only declared above.
          path === '/api/announcements' ||
          path === '/api/health' ||
          path === '/api/profile' || path.startsWith('/api/profile/') ||
          path === '/api/wishlist' || path.startsWith('/api/wishlist/')) {
        if (await rateLimited(request, env, path, null)) return tooMany(request, env);
      }
      // The prefix is deliberate: every /api/pay/ route builds a payment
      // transaction, and one added later cannot slip past this by not being
      // named. Counted under one rule, since a scan is a GET then a POST.
      if (path.startsWith('/api/pay/')) {
        // Counted against the order being paid, so a crowd on one address does
        // not lock each other out, and against the address as well so it still
        // cannot work through orders without limit.
        const payRef = path.split('/').slice(4, 5)[0] || '';
        if (await rateLimited(request, env, 'pay:request', payRef.slice(0, 40))) {
          return tooMany(request, env);
        }
        if (await rateLimited(request, env, 'pay:any', null)) return tooMany(request, env);
      }
      // One announcement, or the "seen" mark: counted with the list itself.
      if (path.startsWith('/api/announcements/')) {
        if (await rateLimited(request, env, '/api/announcements', null)) return tooMany(request, env);
      }

      // Every admin route, throttled before the token is even looked at, so the
      // secret cannot be guessed at speed.
      if (path.startsWith('/api/admin/')) {
        if (await rateLimited(request, env, 'admin:*', null)) return tooMany(request, env);
      }

      await expireHoldsIfDue(env, path);

      // ── the money pause switch: flip it, read it, and enforce it ──
      if (path === '/api/admin/pause') {
        if (!tokenMatches(request.headers.get('Authorization') || '', env.ADMIN_TOKEN)) {
          return json(request, env, { error: 'not authorised' }, 401);
        }
        if (request.method === 'POST') {
          const body = await request.json().catch(function () { return null; });
          if (!body || typeof body.paused !== 'boolean') {
            return json(request, env, { error: 'send {"paused": true} or {"paused": false}' }, 400);
          }
          await env.DB.prepare(
            "INSERT INTO kv_cache (k, n, ts) VALUES ('pause:money', ?, ?) " +
            'ON CONFLICT(k) DO UPDATE SET n = excluded.n, ts = excluded.ts'
          ).bind(body.paused ? 1 : 0, Date.now()).run();
          await alert(env, body.paused
            ? '⏸ Money routes PAUSED on solquicks.com. Swaps, checkouts and payments are refused until resumed.'
            : '▶️ Money routes resumed on solquicks.com.');
        }
        const row = await env.DB.prepare("SELECT n, ts FROM kv_cache WHERE k = 'pause:money'").first();
        return json(request, env, {
          paused: await moneyPaused(env),
          switch: !!(row && row.n === 1),
          byDeploy: env.PAUSE_MONEY === 'true',
          since: row ? new Date(row.ts).toISOString() : null
        });
      }
      // The prefix as well as the exact names: /api/pay/<kind>/<ref> never
      // matches a Set of fixed paths, so with the pause ON a hold was refused
      // while a scanned QR still handed back a transaction to sign.
      if ((MONEY_ROUTES.has(path) || path.startsWith('/api/pay/')) && await moneyPaused(env)) {
        return json(request, env, { error: PAUSED_MESSAGE, code: 'paused' }, 503);
      }

      // ── public: Ranger artwork ──
      // IPFS gateways serve a 403 challenge to browser User-Agents, so the
      // image has to be fetched server-side. Deliberately keyed by MINT, not
      // by URL: the source is read from on-chain metadata and must belong to
      // the configured collection, so this can never be used to proxy
      // arbitrary content.
      if (path === '/api/img' && request.method === 'GET') {
        const mint = url.searchParams.get('mint');
        if (!isWallet(mint)) return new Response('bad mint', { status: 400 });
        if (!env.HELIUS_API_KEY) return new Response('unavailable', { status: 503 });

        const cache = caches.default;
        const cacheKey = new Request(new URL('/api/img?v=' + BUILD + '&mint=' + mint, url.origin).toString(), request);
        const hit = await cache.match(cacheKey);
        if (hit) return hit;

        const assetRes = await fetch('https://mainnet.helius-rpc.com/?api-key=' + env.HELIUS_API_KEY, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', id: 'a', method: 'getAsset', params: { id: mint } })
        });
        const asset = await assetRes.json();
        const result = asset && asset.result;
        if (!result) return new Response('not found', { status: 404 });

        const inCollection = (result.grouping || []).some(function (g) {
          return g.group_key === 'collection' && g.group_value === env.MOON_RANGERS_COLLECTION;
        });
        if (!inCollection) return new Response('not a Moon Ranger', { status: 403 });

        const files = (result.content && result.content.files) || [];
        const src = (files[0] && files[0].uri) ||
          (result.content && result.content.links && result.content.links.image);
        if (!src || !/^https:\/\//.test(src)) return new Response('no image', { status: 404 });

        // Individual files are not always well pinned, so try several gateways
        // rather than trusting whichever one the metadata happens to name.
        // No browser User-Agent here, so gateways serve the real bytes.
        const imgRes = await fetchFirstAvailable(src);
        if (!imgRes) {
          // cache the miss briefly so a missing file is not re-fetched on every view
          const miss = new Response('artwork unavailable', {
            status: 502,
            headers: { 'Cache-Control': 'public, max-age=60', 'Access-Control-Allow-Origin': '*' }
          });
          ctx.waitUntil(cache.put(cacheKey, miss.clone()));
          return miss;
        }

        const out = new Response(imgRes.body, {
          status: 200,
          headers: {
            'Content-Type': imgRes.headers.get('Content-Type') || 'image/jpeg',
            'Cache-Control': 'public, max-age=31536000, immutable',
            'Access-Control-Allow-Origin': '*'
          }
        });
        ctx.waitUntil(cache.put(cacheKey, out.clone()));
        return out;
      }

      // ── banner delivery stats ──
      // Counts only. No IPs, no cookies, no third party — just enough to tell
      // an advertiser what they got, and to know what the slot is worth.
      if (path === '/api/banner/event' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const slot = String(body.slot || '').slice(0, 64);
        const kind = body.kind === 'click' ? 'clicks' : 'views';
        if (!slot) return json(request, env, { ok: false }, 400);
        // Only the campaign actually running can be counted (security fix
        // 2026-10-29): any string used to be accepted, so stats could be
        // written for slots that never ran, or inflated at will. A run sold
        // off-platform through banner.json is not counted here.
        const live = await bannerLive(env);
        if (!live || slot !== 'ad:' + live.sponsor) return json(request, env, { ok: false, counted: false }, 400);
        if (await rateLimited(request, env, 'banner:dedupe', null, slot + ':' + kind)) {
          return json(request, env, { ok: true, counted: false });
        }
        const day = new Date().toISOString().slice(0, 10);
        await env.DB.prepare(
          'INSERT INTO banner_stats (slot, day, ' + kind + ') VALUES (?, ?, 1) ' +
          'ON CONFLICT(slot, day) DO UPDATE SET ' + kind + ' = ' + kind + ' + 1'
        ).bind(slot, day).run();
        return json(request, env, { ok: true });
      }

      // what a booking actually delivered, for reporting back to a sponsor
      if (path === '/api/banner/stats' && request.method === 'GET') {
        const slot = url.searchParams.get('slot');
        const rows = slot
          ? await env.DB.prepare(
              'SELECT slot, day, views, clicks FROM banner_stats WHERE slot = ? ORDER BY day DESC LIMIT 60'
            ).bind(slot).all()
          : await env.DB.prepare(
              'SELECT slot, SUM(views) AS views, SUM(clicks) AS clicks, MIN(day) AS first_day, MAX(day) AS last_day ' +
              'FROM banner_stats GROUP BY slot ORDER BY last_day DESC LIMIT 50'
            ).all();
        const out = rows.results || [];
        const totals = out.reduce(function (a, r) {
          a.views += r.views || 0; a.clicks += r.clicks || 0; return a;
        }, { views: 0, clicks: 0 });
        totals.ctr = totals.views ? +(100 * totals.clicks / totals.views).toFixed(2) : 0;
        return json(request, env, { rows: out, totals: totals });
      }

      // ── admin: mission configuration and settlement ──
      if (path.startsWith('/api/admin/mission') && request.method === 'POST') {
        const auth = request.headers.get('Authorization') || '';
        if (!tokenMatches(auth, env.ADMIN_TOKEN)) {
          return json(request, env, { error: 'not authorised' }, 401);
        }
        const body = await request.json().catch(function () { return {}; });
        const mission = await currentMission(env);

        if (path === '/api/admin/mission/configure') {
          await env.DB.prepare('UPDATE missions SET sponsor = ?, prize = ? WHERE id = ?')
            .bind(body.sponsor || null, body.prize || null, body.missionId || mission.id).run();
          return json(request, env, { ok: true });
        }

        // Settlement: snapshot everyone's weight, then issue the guaranteed
        // rewards. The draw for headline prizes is a separate step so the
        // randomness can be published with a proof.
        if (path === '/api/admin/mission/settle') {
          const target = body.missionId || mission.id;
          const m = await env.DB.prepare('SELECT * FROM missions WHERE id = ?').bind(target).first();
          if (!m) return json(request, env, { error: 'no such mission' }, 404);

          const wallets = await env.DB.prepare(
            'SELECT DISTINCT wallet FROM staked_nfts'
          ).all();

          const pointsPool = Math.max(0, Math.floor(Number(body.pointsPool) || 0));
          const rows = [];
          let totalTickets = 0;
          for (const w of (wallets.results || [])) {
            const s = await missionStanding(env, w.wallet, m);
            if (s.tickets <= 0) continue;
            rows.push({ wallet: w.wallet, s: s });
            totalTickets += s.tickets;
          }

          for (const r of rows) {
            await env.DB.prepare(
              'INSERT INTO mission_results (mission_id, wallet, tickets, rangers, ranger_days, streak) ' +
              'VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(mission_id, wallet) DO UPDATE SET ' +
              'tickets=excluded.tickets, rangers=excluded.rangers, ranger_days=excluded.ranger_days, streak=excluded.streak'
            ).bind(target, r.wallet, r.s.tickets, r.s.rangers, r.s.rangerDays, r.s.streak).run();

            // guaranteed share of the points pool, proportional to weight
            if (pointsPool > 0 && totalTickets > 0) {
              const share = Math.floor(pointsPool * (r.s.tickets / totalTickets));
              if (share > 0) {
                await env.DB.prepare(
                  'INSERT INTO mission_rewards (mission_id, wallet, kind, amount, detail) VALUES (?, ?, ?, ?, ?)'
                ).bind(target, r.wallet, 'points', share, m.label + ' — guaranteed share').run();
              }
            }
          }

          await env.DB.prepare("UPDATE missions SET status = 'settled' WHERE id = ?").bind(target).run();
          return json(request, env, { mission: target, entrants: rows.length, totalTickets: totalTickets });
        }

        // Freeze the entry list. Runs before any randomness exists; the hash
        // it returns is what gets committed on-chain.
        if (path === '/api/admin/mission/snapshot') {
          const missionId = body.missionId || mission.id;
          const winnerCount = Math.max(1, Math.min(64, Number(body.winnerCount) || 3));
          const existing = await env.DB.prepare(
            'SELECT snapshot_hash FROM mission_draws WHERE mission_id = ?'
          ).bind(missionId).first();
          if (existing) {
            return json(request, env, { error: 'already snapshotted', snapshotHash: existing.snapshot_hash }, 409);
          }
          const snap = await drawSnapshot(env, missionId);
          if (snap.total <= 0) return json(request, env, { error: 'no entries to draw from' }, 400);

          await env.DB.prepare(
            'INSERT INTO mission_draws (mission_id, snapshot, snapshot_hash, total_tickets, winner_count, created_at) ' +
            'VALUES (?, ?, ?, ?, ?, ?)'
          ).bind(missionId, snap.text, snap.hash, snap.total, winnerCount, Date.now()).run();

          return json(request, env, {
            mission: missionId,
            snapshotHash: snap.hash,
            totalTickets: snap.total,
            entrants: snap.entries.length,
            winnerCount: winnerCount,
            commitWith: { programId: DRAW_PROGRAM_ID, mission: missionId }
          });
        }

        // Record the on-chain accounts once the commit lands.
        if (path === '/api/admin/mission/draw-account') {
          await env.DB.prepare(
            'UPDATE mission_draws SET draw_account = ?, commit_signature = ? WHERE mission_id = ?'
          ).bind(body.drawAccount || null, body.signature || null, body.missionId || mission.id).run();
          return json(request, env, { ok: true });
        }

        // Randomness has landed on-chain: reproduce the winners from it and
        // hand each one a claimable reward.
        if (path === '/api/admin/mission/winners') {
          const missionId = body.missionId || mission.id;
          const row = await env.DB.prepare(
            'SELECT * FROM mission_draws WHERE mission_id = ?'
          ).bind(missionId).first();
          if (!row) return json(request, env, { error: 'snapshot the mission first' }, 404);
          if (row.winners) return json(request, env, { error: 'winners already drawn', winners: JSON.parse(row.winners) }, 409);

          const randomness = String(body.randomness || '').replace(/^0x/, '').toLowerCase();
          if (!/^[0-9a-f]{64}$/.test(randomness)) {
            return json(request, env, { error: 'randomness must be 32 bytes of hex from the on-chain draw account' }, 400);
          }
          if (/^0+$/.test(randomness)) {
            return json(request, env, { error: 'randomness is still unset on-chain' }, 400);
          }

          const winners = selectWinners(randomness, row.snapshot, row.winner_count);
          const prizes = Array.isArray(body.prizes) ? body.prizes : [];

          await env.DB.prepare(
            'UPDATE mission_draws SET randomness = ?, winners = ?, fulfill_signature = ?, drawn_at = ? WHERE mission_id = ?'
          ).bind(randomness, JSON.stringify(winners), body.signature || null, Date.now(), missionId).run();

          for (const w of winners) {
            const prize = prizes[w.rank - 1] || {};
            await env.DB.prepare(
              'INSERT INTO mission_rewards (mission_id, wallet, kind, amount, detail) VALUES (?, ?, ?, ?, ?)'
            ).bind(
              missionId,
              w.wallet,
              prize.kind || 'prize',
              Math.max(0, Math.floor(Number(prize.amount) || 0)),
              prize.detail || (missionId + ' \u2014 draw winner #' + w.rank)
            ).run();
          }

          return json(request, env, { mission: missionId, randomness: randomness, winners: winners });
        }

        return json(request, env, { error: 'unknown admin action' }, 404);
      }

      // ── health ──
      if (path === '/api/health' && request.method === 'GET') {
        // Security fix 2026-10-29 (L3): the public answer is up/down and the
        // build, from a check run at most once a minute per isolate, so the
        // endpoint cannot be used to burn the Helius quota or read which
        // settings are missing and how many players and errors there are.
        // The full detail is for the admin token.
        if (tokenMatches(request.headers.get('Authorization') || '', env.ADMIN_TOKEN)) {
          const h = await healthCheck(env);
          h.build = BUILD;
          return json(request, env, h, h.ok ? 200 : 503);
        }
        const now = Date.now();
        if (!publicHealth || now - publicHealth.at > 60000 || publicHealth.env !== env) {
          const h = await healthCheck(env);
          publicHealth = { at: now, ok: !!h.ok, env: env };
        }
        return json(request, env, { ok: publicHealth.ok, build: BUILD }, publicHealth.ok ? 200 : 503);
      }

      // What is owed, so a payout run is one page rather than a query. Paying
      // happens in a wallet; this only records that it happened.
      // Proves the whole chain in one call: the key parses, Google accepts the
      // JWT, and the calendar is actually shared with the service account.
      // Each of those fails differently and all three look like "it is broken".
      // ── admin: game points review queue (security fix 2026-10-29, H3) ──
      if (path === '/api/admin/game/pending' || path === '/api/admin/game/pending/decide') {
        if (!tokenMatches(request.headers.get('Authorization') || '', env.ADMIN_TOKEN)) {
          return json(request, env, { error: 'not authorised' }, 401);
        }
        if (path === '/api/admin/game/pending' && request.method === 'GET') {
          return json(request, env, await adminListPending(env, { listRangers }, url.searchParams.get('status') || 'claimed'));
        }
        if (path === '/api/admin/game/pending/decide' && request.method === 'POST') {
          const body = await request.json().catch(function () { return null; });
          if (!body || typeof body !== 'object') return json(request, env, { error: 'bad request' }, 400);
          const r = await adminDecidePending(env, { listRangers, ensurePlayer, addPoints }, body);
          return json(request, env, r.body, r.status);
        }
        return json(request, env, { error: 'method not allowed' }, 405);
      }

      if (path === '/api/admin/calendar/test' && request.method === 'GET') {
        // Admin only (security fix 2026-10-29): it used to answer anyone, and
        // each call signs a JWT and writes a test event to the calendar.
        if (!tokenMatches(request.headers.get('Authorization') || '', env.ADMIN_TOKEN)) {
          return json(request, env, { error: 'not authorised' }, 401);
        }
        if (!gcalConfigured(env)) {
          return json(request, env, {
            ok: false,
            step: 'settings',
            missing: ['GCAL_CLIENT_EMAIL', 'GCAL_PRIVATE_KEY', 'GCAL_CALENDAR_ID'].filter(function (k) { return !env[k]; })
          });
        }
        let token;
        try {
          token = await gcalToken(env);
        } catch (e) {
          return json(request, env, {
            ok: false, step: 'auth', error: (e && e.message) || 'could not sign in',
            hint: 'Check GCAL_PRIVATE_KEY was pasted whole, including the BEGIN and END lines, ' +
              'and that the Google Calendar API is enabled on the project.'
          });
        }
        const res = await fetch(
          GCAL_API + '/calendars/' + encodeURIComponent(env.GCAL_CALENDAR_ID),
          { headers: { authorization: 'Bearer ' + token } });
        const d = await res.json().catch(function () { return null; });
        if (!res.ok) {
          return json(request, env, {
            ok: false, step: 'calendar', status: res.status,
            error: (d && d.error && d.error.message) || 'could not read that calendar',
            hint: 'Share the calendar with ' + env.GCAL_CLIENT_EMAIL +
              ' and give it "Make changes to events".'
          });
        }
        return json(request, env, {
          ok: true,
          calendar: d && (d.summary || env.GCAL_CALENDAR_ID),
          timeZone: d && d.timeZone,
          writesAs: env.GCAL_CLIENT_EMAIL,
          note: 'Connect this same calendar in Calendly with conflict checking on, and a ' +
            'session sold here takes itself out of your Calendly availability.'
        });
      }

      if (path === '/api/admin/invite/claims' && request.method === 'GET') {
        const auth = request.headers.get('Authorization') || '';
        if (!tokenMatches(auth, env.ADMIN_TOKEN)) {
          return json(request, env, { error: 'not authorised' }, 401);
        }
        const rows = await env.DB.prepare(
          "SELECT * FROM invite_claims WHERE status = 'queued' ORDER BY requested_at"
        ).all();
        const owed = (rows.results || []).reduce(function (n, r) { return n + r.usd; }, 0);
        return json(request, env, {
          claims: rows.results || [],
          owedUsd: Math.round(owed * 100) / 100,
          payIn: 'USDC'
        });
      }

      if (path === '/api/admin/invite/paid' && request.method === 'POST') {
        const auth = request.headers.get('Authorization') || '';
        if (!tokenMatches(auth, env.ADMIN_TOKEN)) {
          return json(request, env, { error: 'not authorised' }, 401);
        }
        const body = await request.json().catch(function () { return {}; });
        const id = Number(body.id);
        const signature = String(body.signature || '').trim();
        if (!id || !signature) return json(request, env, { error: 'id and signature are both needed' }, 400);
        // Only a queued claim can be settled, so marking the same one twice
        // cannot rewrite the signature of a payment already made.
        const r = await env.DB.prepare(
          "UPDATE invite_claims SET status = 'paid', paid_at = ?, signature = ? WHERE id = ? AND status = 'queued'"
        ).bind(Date.now(), signature, id).run();
        if (r.meta.changes !== 1) return json(request, env, { error: 'no queued claim with that id' }, 404);
        return json(request, env, { ok: true });
      }

      // ── what we owe buyers back ──
      //
      // A split payment refunded leaves our share in the treasury. Nothing
      // here sends it: the worker holds no key. This is the list to send from
      // by hand, and a debt is closed only against a transaction that really
      // happened.
      if (path === '/api/admin/refunds' && request.method === 'GET') {
        if (!await checkoutAdmin(checkoutDeps(), request, env)) {
          return json(request, env, { error: 'not authorised' }, 401);
        }
        const rows = await env.DB.prepare(
          // usdc > 0: a line whose share floored to nothing is recorded so the
          // repair sweep stops looking for it, not because anybody is owed it.
          'SELECT * FROM refunds_owed WHERE returned_at IS NULL AND usdc > 0 ORDER BY created_at'
        ).all();
        const list = (rows.results || []).map(function (r) {
          return {
            ref: r.ref, kind: r.kind, site: r.site_slug, buyer: r.buyer,
            reference: r.reference, usdc: r.usdc,
            usd: Math.round(r.usdc / 10000) / 100,
            paidSignature: r.signature, since: r.created_at,
          };
        });
        const owed = list.reduce(function (n, r) { return n + r.usdc; }, 0);
        return json(request, env, {
          refunds: list,
          owedUsdc: owed,
          owedUsd: Math.round(owed / 10000) / 100,
          from: env.TREASURY_WALLET || null,
          payIn: 'USDC',
        });
      }

      if (path === '/api/admin/refunds/returned' && request.method === 'POST') {
        if (!await checkoutAdmin(checkoutDeps(), request, env)) {
          return json(request, env, { error: 'not authorised' }, 401);
        }
        const body = await request.json().catch(function () { return {}; });
        const ref = String(body.ref || '').trim().slice(0, 40);
        const signature = String(body.signature || '').trim();
        if (!ref || !signature) return json(request, env, { error: 'ref and signature are both needed' }, 400);

        const owed = await env.DB.prepare('SELECT * FROM refunds_owed WHERE ref = ?').bind(ref).first();
        if (!owed) return json(request, env, { error: 'nothing owed on that ref' }, 404);
        if (owed.returned_at) {
          return json(request, env, {
            error: 'that one was already marked returned',
            returnedAt: owed.returned_at, signature: owed.returned_signature,
          }, 409);
        }

        // Checked on chain, not taken on trust: a debt marked paid is a debt
        // nobody looks at again, so the only thing that may close one is a
        // transaction that really sent OUR share back to the buyer.
        //
        // Read with our wallet as the second owner, so the same fetch shows
        // both sides: what the buyer received, and what left us.
        const ours = owed.fee_to || env.TREASURY_WALLET || null;
        const seen = await inspectPayment(env, signature, owed.buyer, ours ? [ours] : null);
        if (!seen.found) return json(request, env, { error: 'that transaction is not on chain' }, 409);
        // A FAILED transaction is still "found", with an error on it and no
        // amounts. Without this, `undefined < owed.usdc` is false and a
        // transaction that moved nothing closed the debt.
        if (seen.error) {
          return json(request, env, { error: 'that transaction failed on chain' }, 409);
        }
        // Exactly, not at least. More than the debt is somebody else's money
        // riding along, and this is the record of what WE returned.
        if (seen.usdc !== owed.usdc) {
          return json(request, env, {
            error: 'that transaction sent ' + seen.usdc + ' micro-USDC to the buyer, not ' + owed.usdc,
          }, 409);
        }
        // And it came from us. Any transfer to the buyer counted before, so a
        // single payment from the CREATOR -- the 99% they owe, which this does
        // not cover -- closed our debt as well.
        if (ours && !(seen.to && seen.to[ours] <= -owed.usdc)) {
          return json(request, env, { error: 'that transaction did not come from our wallet' }, 409);
        }
        // Later than the debt, allowing for clocks that disagree. A payment
        // made before the debt existed cannot be the one that settled it.
        if (seen.blockTime !== null && seen.blockTime < owed.created_at - INVOICE_CLOCK_SKEW_MS) {
          return json(request, env, { error: 'that transaction is older than the debt' }, 409);
        }

        // Once, and once across every debt. The conditions are the record's
        // own state and the signature being unspent, both inside the one
        // UPDATE, so two requests racing cannot both close it -- and one
        // transaction cannot close two debts to the same buyer, which it did.
        const closed = await env.DB.prepare(
          'UPDATE refunds_owed SET returned_at = ?, returned_signature = ? ' +
          'WHERE ref = ? AND returned_at IS NULL ' +
          'AND NOT EXISTS (SELECT 1 FROM refunds_owed WHERE returned_signature = ?)'
        ).bind(Date.now(), signature, ref, signature).run();
        if (closed.meta.changes !== 1) {
          const used = await env.DB.prepare(
            'SELECT ref FROM refunds_owed WHERE returned_signature = ?'
          ).bind(signature).first();
          return json(request, env, {
            error: used && used.ref !== ref
              ? 'that transaction has already closed another refund'
              : 'that one has already been marked returned',
          }, 409);
        }
        // Nothing to undo in the earnings figures: a refunded order's status
        // is 'refund', and those totals only ever count rows that are paid or
        // confirmed -- so neither its price nor our share of it was ever
        // counted as income in the first place.
        await alert(env, '↩️ Refund returned — ' + ref + ' — ' +
          (owed.usdc / 1e6).toFixed(6) + ' USDC to ' + owed.buyer + '\nsignature ' + signature);
        return json(request, env, { ok: true, returned: owed.usdc });
      }

      if (path === '/api/admin/banner' && request.method === 'GET') {
        const auth = request.headers.get('Authorization') || '';
        if (!tokenMatches(auth, env.ADMIN_TOKEN)) {
          return json(request, env, { error: 'not authorised' }, 401);
        }
        const rows = await env.DB.prepare(
          "SELECT * FROM banner_bookings WHERE status IN ('paid','refund') ORDER BY starts_at ASC"
        ).all();
        const list = [];
        for (const r of rows.results || []) {
          list.push(Object.assign({}, r, { creativeHash: await creativeHash(r) }));
        }
        return json(request, env, { bookings: list });
      }

      if (path === '/api/admin/banner/approve' && request.method === 'POST') {
        const auth = request.headers.get('Authorization') || '';
        if (!tokenMatches(auth, env.ADMIN_TOKEN)) {
          return json(request, env, { error: 'not authorised' }, 401);
        }
        const body = await request.json().catch(function () { return {}; });
        const ref = String(body.ref || '').trim();
        const ok = body.approved ? 1 : 0;
        const cur = await env.DB.prepare('SELECT * FROM banner_bookings WHERE ref = ?').bind(ref).first();
        if (!cur) return json(request, env, { error: 'no such booking' }, 404);
        // Approval is of the exact artwork reviewed (security fix 2026-10-29).
        // The reviewer sends back the hash shown in the admin list; if the
        // creative changed in between, nothing goes live unseen.
        if (ok) {
          if (cur.status !== 'paid') return json(request, env, { error: 'only a paid run can be approved' }, 409);
          if (!cur.sponsor || !cur.headline || !cur.url) {
            return json(request, env, { error: 'no artwork has been sent for this run yet' }, 409);
          }
          const want = await creativeHash(cur);
          if (String(body.creativeHash || '') !== want) {
            return json(request, env, { error: 'the artwork changed since you looked — reload and review it again', creativeHash: want }, 409);
          }
        }
        const r = await env.DB.prepare(
          'UPDATE banner_bookings SET approved = ? WHERE ref = ?' + (ok ? ' AND sponsor IS ? AND headline IS ? AND url IS ? AND image_url IS ?' : '')
        ).bind(...[ok, ref].concat(ok ? [cur.sponsor, cur.headline, cur.url, cur.image_url] : [])).run();
        if (!r.meta || r.meta.changes === 0) return json(request, env, { error: 'the artwork changed — review it again' }, 409);
        return json(request, env, { ok: true, ref: ref, approved: !!ok });
      }

      // ── admin: plushie codes ──
      // One code per real order. Generated here rather than derived from the
      // order number so that knowing someone's order number is not enough to
      // claim their points.
      if (path === '/api/admin/plushie/codes' && request.method === 'POST') {
        const auth = request.headers.get('Authorization') || '';
        if (!tokenMatches(auth, env.ADMIN_TOKEN)) {
          return json(request, env, { error: 'not authorised' }, 401);
        }
        const body = await request.json().catch(function () { return {}; });
        const count = Math.min(Math.max(parseInt(body.count, 10) || 1, 1), 50);
        const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no I/O/0/1
        const made = [];
        for (let i = 0; i < count; i++) {
          const bytes = crypto.getRandomValues(new Uint8Array(10));
          let code = 'FOX-';
          for (let j = 0; j < 10; j++) {
            if (j === 5) code += '-';
            code += alphabet[bytes[j] % alphabet.length];
          }
          await env.DB.prepare(
            'INSERT INTO plushie_codes (code, note, created_at) VALUES (?, ?, ?)'
          ).bind(code, body.note || null, Date.now()).run();
          made.push(code);
        }
        return json(request, env, { codes: made });
      }

      if (path === '/api/admin/plushie/codes' && request.method === 'GET') {
        const auth = request.headers.get('Authorization') || '';
        if (!tokenMatches(auth, env.ADMIN_TOKEN)) {
          return json(request, env, { error: 'not authorised' }, 401);
        }
        const rows = await env.DB.prepare(
          'SELECT code, note, created_at, redeemed_by, redeemed_at FROM plushie_codes ORDER BY created_at DESC LIMIT 200'
        ).all();
        return json(request, env, { codes: rows.results || [] });
      }

      if (path === '/api/admin/bookings' && request.method === 'GET') {
        const auth = request.headers.get('Authorization') || '';
        if (!tokenMatches(auth, env.ADMIN_TOKEN)) {
          return json(request, env, { error: 'not authorised' }, 401);
        }
        const rows = await env.DB.prepare(
          "SELECT * FROM bookings WHERE status IN ('paid','enquiry','refund') ORDER BY " +
          'COALESCE(starts_at, created_at) ASC LIMIT 200'
        ).all();
        return json(request, env, { bookings: rows.results || [] });
      }

      // ── admin: full export ──
      // Cloudflare keeps 30 days of point-in-time recovery, so this is for
      // holding a copy outside the account entirely.
      if (path === '/api/admin/export' && request.method === 'GET') {
        const auth = request.headers.get('Authorization') || '';
        if (!tokenMatches(auth, env.ADMIN_TOKEN)) {
          return json(request, env, { error: 'not authorised' }, 401);
        }
        const dump = {};
        for (const t of ['players', 'events', 'stakes', 'staked_nfts', 'banner_stats', 'payments', 'flips']) {
          const r = await env.DB.prepare('SELECT * FROM ' + t).all();
          dump[t] = r.results || [];
        }
        dump._exportedAt = new Date().toISOString();
        return new Response(JSON.stringify(dump, null, 2), {
          headers: {
            'Content-Type': 'application/json',
            'Content-Disposition': 'attachment; filename="solquicks-points-' +
              new Date().toISOString().slice(0, 10) + '.json"'
          }
        });
      }

      // ── public: holder analytics ──
      if (path === '/api/analytics' && request.method === 'GET') {
        const cache = caches.default;
        const key = new Request(new URL('/api/analytics', url.origin).toString(), request);
        const hit = await cache.match(key);
        if (hit) return hit;

        const payload = await analyticsPayload(env);
        const res = json(request, env, payload);
        // the snapshot only moves on the cron, so a minute of edge cache is free
        const cached = new Response(res.body, res);
        cached.headers.set('Cache-Control', 'public, max-age=60');
        ctx.waitUntil(cache.put(key, cached.clone()));
        return cached;
      }

      // One wallet's standing. Rank is dense over holdings, so ties share it.
      // The whole collection with traits and rarity, for browsing. One heavy read
      // behind six hours of cache: the traits only change if the metadata does.
      if (path === '/api/collection' && request.method === 'GET') {
        if (!env.HELIUS_API_KEY || !env.MOON_RANGERS_COLLECTION) {
          return json(request, env, { error: 'collection lookups are not switched on' }, 503);
        }
        const cache = caches.default;
        const key = new Request(new URL('/api/collection?v=' + BUILD, url.origin).toString(), request);
        const hit = await cache.match(key);
        if (hit) return hit;

        let col;
        try {
          col = await collectionData(env);
        } catch (e) {
          await logError(env, 'collection', (e && e.message) || e);
          return json(request, env, { error: 'could not read the collection just now' }, 502);
        }
        const res = json(request, env, {
          total: col.total,
          traits: col.traits,
          rangers: col.rangers.map(function (r) {
            return { mint: r.mint, name: r.name, image: r.image, imageAlt: r.imageAlt, rank: r.rank, traits: r.traits };
          })
        });
        const cached = new Response(res.body, res);
        cached.headers.set('Cache-Control', 'public, max-age=21600');
        ctx.waitUntil(cache.put(key, cached.clone()));
        return cached;
      }

      // How many plushies are left, from the shop rather than from memory.
      // ── the soulbound collectible ──
      // How many exist, and whether the asking wallet has one. The count is a
      // paged DAS walk, so it is cached; the holder flag is per wallet and is
      // not, because someone who has just minted should see it immediately.
      if (path === '/api/collectible' && request.method === 'GET') {
        const who = url.searchParams.get('wallet');
        if (!env.COLLECTIBLE_COLLECTION) {
          return json(request, env, { open: false, minted: 0, cap: COLLECTIBLE_CAP, holder: false });
        }
        const minted = await cachedCount(env, 'collectible:minted', 300000, function () {
          return collectiblesMinted(env);
        });
        return json(request, env, {
          open: true,
          minted: minted,
          cap: COLLECTIBLE_CAP,
          priceSol: COLLECTIBLE_PRICE_SOL,
          points: COLLECTIBLE_POINTS,
          holder: isWallet(who) ? await isCollectibleHolder(env, who) : false
        });
      }

      // Records a mint and pays the one-off points for it. The signature is
      // checked against the chain: the asset has to exist, belong to our
      // collection and be owned by the wallet asking. Nothing here trusts the
      // browser, so a made-up signature earns nothing.
      if (path === '/api/collectible/claim' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const who = body.wallet;
        const asset = body.asset;
        const signature = body.signature;
        if (!isWallet(who) || !isWallet(asset) || typeof signature !== 'string' || signature.length < 64) {
          return json(request, env, { error: 'missing wallet, asset or signature' }, 400);
        }
        if (!env.COLLECTIBLE_COLLECTION || !env.HELIUS_API_KEY) {
          return json(request, env, { error: 'the collectible is not open yet' }, 503);
        }

        let owned;
        try {
          owned = await assetOwnedBy(env, asset);
        } catch (e) {
          await logError(env, 'collectible.claim', (e && e.message) || e);
          return json(request, env, { error: 'could not read that mint' }, 502);
        }
        if (!owned) return json(request, env, { error: 'no such collectible' }, 404);
        if (owned.owner !== who) return json(request, env, { error: 'that collectible belongs to another wallet' }, 403);
        if (owned.collection !== env.COLLECTIBLE_COLLECTION) {
          return json(request, env, { error: 'that is not a solquicks collectible' }, 400);
        }

        // Holding one and having been paid for it are separate facts. A row
        // can already exist because a perk check found the collectible on
        // chain first — that must not cost the person their points. The
        // payment is claimed by the UPDATE, which only one caller can win, so
        // a retry or two tabs at once still pay exactly once.
        await env.DB.prepare(
          'INSERT INTO collectibles (wallet, asset, signature, minted_at, points) VALUES (?, ?, ?, ?, 0) ' +
          'ON CONFLICT DO NOTHING'
        ).bind(who, asset, signature, Date.now()).run();
        // The asset is unique too. One that was claimed by a wallet and then
        // passed on used to hit that constraint and answer 500 (security fix
        // 2026-10-29, I5); it is a plain "already claimed" now.
        const mine = await env.DB.prepare('SELECT asset FROM collectibles WHERE wallet = ?').bind(who).first();
        if (!mine) {
          return json(request, env, { error: 'that collectible was already claimed by another wallet', already: true }, 409);
        }
        const paid = await env.DB.prepare(
          'UPDATE collectibles SET points = ? WHERE wallet = ? AND points = 0'
        ).bind(COLLECTIBLE_POINTS, who).run();
        if (paid.meta.changes !== 1) {
          return json(request, env, { already: true, points: 0, player: await playerState(env, who) });
        }
        await addPoints(env, who, 'collectible', COLLECTIBLE_POINTS);
        return json(request, env, {
          points: COLLECTIBLE_POINTS,
          player: await playerState(env, who)
        });
      }

      if (path === '/api/store' && request.method === 'GET') {
        const site = siteOf(url, null);
        if (site) {
          // Not cached at the edge. The cache key below is built from a fixed
          // path, so a cached creator shop would be served to every other
          // site -- and this read is one cheap query, not an outside feed.
          const products = await siteProducts(env, site);
          return json(request, env, {
            // Null, never mine: a creator who has listed nothing has an empty
            // shop. `products` is the list the page draws.
            product: null, products: products, empty: products.length === 0
          });
        }
        const cache = caches.default;
        const key = new Request(new URL('/api/store', url.origin).toString(), request);
        const hit = await cache.match(key);
        if (hit) return hit;

        const product = await storeProduct();
        // Worth a line in the log while the feed is still refusing us, so "the
        // numbers are hand-kept" does not quietly become permanent. Once an
        // hour says that as well as once a look.
        if (!product.live) {
          const said = await env.DB.prepare("SELECT 1 FROM error_log WHERE route = 'store.feed' AND ts > ? LIMIT 1")
            .bind(Date.now() - 3600000).first().catch(function () { return null; });
          if (!said) await logError(env, 'store.feed', product.why || 'using fallback');
        }
        // `products` as well as `product`, so a page can read the same shape
        // whichever shop it is drawing. `product` stays for what already
        // reads it.
        const res = json(request, env, { product: product, products: [product], empty: false });
        const cached = new Response(res.body, res);
        cached.headers.set('Cache-Control', 'public, max-age=600');
        ctx.waitUntil(cache.put(key, cached.clone()));
        return cached;
      }

      // What Rangers have actually sold for lately, from the marketplace.
      if (path === '/api/collection/sales' && request.method === 'GET') {
        const cache = caches.default;
        const key = new Request(new URL('/api/collection/sales', url.origin).toString(), request);
        const hit = await cache.match(key);
        if (hit) return hit;

        let sales = [];
        try {
          sales = await recentSales(env, 8);
        } catch (e) {
          await logError(env, 'collection.sales', (e && e.message) || e);
          return json(request, env, { sales: [], unavailable: true });
        }
        const res = json(request, env, { sales: sales });
        const cached = new Response(res.body, res);
        cached.headers.set('Cache-Control', 'public, max-age=600');
        ctx.waitUntil(cache.put(key, cached.clone()));
        return cached;
      }

      if (path === '/api/analytics/wallet' && request.method === 'GET') {
        const who = url.searchParams.get('address');
        if (!isWallet(who)) return json(request, env, { error: 'not a wallet address' }, 400);

        const pos = await env.DB.prepare(
          'SELECT count, first_seen FROM holder_positions WHERE wallet = ?'
        ).bind(who).first();
        if (!pos) return json(request, env, { wallet: who, holds: 0, rank: null, staked: 0 });

        const ahead = await env.DB.prepare(
          'SELECT COUNT(DISTINCT count) AS n FROM holder_positions WHERE count > ?'
        ).bind(pos.count).first();
        const staked = await env.DB.prepare(
          'SELECT COUNT(*) AS n FROM staked_nfts WHERE wallet = ?'
        ).bind(who).first();
        const total = await env.DB.prepare('SELECT COUNT(*) AS n FROM holder_positions').first();

        return json(request, env, {
          wallet: who,
          holds: pos.count,
          rank: ((ahead && ahead.n) || 0) + 1,
          ofHolders: (total && total.n) || 0,
          staked: (staked && staked.n) || 0,
          firstSeen: pos.first_seen
        });
      }

      // Wallets report failures in their own words, and some of those words are
      // useless ("Internal error"). Recording them is the only way to find out
      // what actually went wrong for someone else.
      if (path === '/api/swap/failed' && request.method === 'POST') {
        if (await rateLimited(request, env, 'swapfail:all', null)) return json(request, env, { ok: true, logged: false });
        const body = (await request.json().catch(function () { return null; })) || {};
        await logError(env, 'swap.client', JSON.stringify({
          message: String(body.message || '').slice(0, 240),
          in: String(body.inMint || '').slice(0, 44),
          out: String(body.outMint || '').slice(0, 44),
          wallet: String(body.wallet || '').slice(0, 44)
        }));
        return json(request, env, { ok: true });
      }

      if (path === '/api/swap/search' && request.method === 'GET') {
        const q = String(url.searchParams.get('q') || '').trim().slice(0, 80);
        if (q.length < 2) return json(request, env, { tokens: [] });
        const res = await jupFetch(env, '/tokens/v2/search?query=' + encodeURIComponent(q));
        if (!res.ok) return json(request, env, { tokens: [] });
        const list = await res.json().catch(function () { return []; });

        // Trimmed to what a person needs to judge a token before swapping into
        // it. The warnings are the point of this endpoint, not a footnote.
        return json(request, env, {
          tokens: (Array.isArray(list) ? list : []).slice(0, 20).map(function (t) {
            const safety = tokenSafety(t);
            return {
              mint: t.id, symbol: t.symbol, name: t.name, decimals: t.decimals,
              icon: t.icon || null, verified: !!t.isVerified,
              score: t.organicScoreLabel || null,
              usdPrice: t.usdPrice || null,
              liquidity: t.liquidity || 0,
              // The flat list stays for anything already reading it; the tier
              // is what the search rows colour themselves by.
              warnings: tokenWarnings(t),
              safety: safety
            };
          })
        });
      }

      // Only ever the rough "≈ $503" under the amount box — the quote is the
      // number anyone acts on. The page asks on load, on every token picked
      // and on every flip, and each of those was its own call to Jupiter,
      // which is most of what was using up the rate limit that then took the
      // quotes down with it. Fifteen seconds is invisible on an estimate.
      // ── public: market data (GeckoTerminal snapshots, see MARKET DATA) ──
      if ((path === '/api/market/tokens' || path === '/api/market/trending' || path === '/api/market/movers') &&
          request.method === 'GET') {
        let key = path === '/api/market/movers' ? 'movers' : 'tokens';
        let window = null;
        if (path === '/api/market/trending') {
          window = String(url.searchParams.get('window') || '24h');
          if (!MARKET_WINDOWS[window]) return json(request, env, { error: 'window must be 1h, 6h or 24h' }, 400);
          key = 'trending:' + window;
        }
        const cache = caches.default;
        const cacheKey = new Request('https://market.cache/' + BUILD + '/' + key);
        const hit = await cache.match(cacheKey);
        if (hit) return json(request, env, await hit.json());

        const snap = key === 'movers' ? await moversRead(env) : await marketRead(env, key);
        if (!snap) return json(request, env, { error: 'market data is unavailable right now' }, 503);
        const body = window
          ? { window: window, pools: snap.value, at: snap.at, source: 'GeckoTerminal' }
          : key === 'movers'
            ? { movers: snap.value, at: snap.at, source: 'GeckoTerminal' }
            : { tokens: snap.value, at: snap.at, source: 'GeckoTerminal' };
        ctx.waitUntil(cache.put(cacheKey, new Response(JSON.stringify(body), {
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' }
        })));
        return json(request, env, body);
      }

      if (path === '/api/market/chart' && request.method === 'GET') {
        const mint = String(url.searchParams.get('mint') || '');
        if (!isWallet(mint)) return json(request, env, { error: 'unknown token' }, 400);
        const cache = caches.default;
        const cacheKey = new Request('https://chart.cache/' + BUILD + '/' + mint);
        const hit = await cache.match(cacheKey);
        if (hit) return json(request, env, await hit.json());
        const snap = await chartRead(env, mint);
        // No chart is an answer too, held as long, so a token without one is
        // not asked about again by every visitor.
        const body = { points: snap ? snap.value : [], at: snap ? snap.at : null, source: 'GeckoTerminal' };
        ctx.waitUntil(cache.put(cacheKey, new Response(JSON.stringify(body), {
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' }
        })));
        return json(request, env, body);
      }

      if (path === '/api/swap/prices' && request.method === 'GET') {
        const ids = String(url.searchParams.get('ids') || '').split(',')
          .filter(isWallet).slice(0, 10);
        if (!ids.length) return json(request, env, { prices: {} });

        const cache = caches.default;
        // sorted, so SOL,USDC and USDC,SOL are the same question
        const key = new Request('https://swap-prices.cache/' + ids.slice().sort().join(','));
        const hit = await cache.match(key);
        if (hit) {
          const body = await hit.json();
          return json(request, env, body);
        }

        const out = await jupPrices(env, ids);
        const prices = {};
        for (const [mint, v] of Object.entries(out || {})) {
          if (v && v.usdPrice) prices[mint] = Number(v.usdPrice);
        }
        // A blank answer means Jupiter refused, and caching that would keep
        // the dollar values empty for everyone for the next fifteen seconds.
        if (Object.keys(prices).length) {
          ctx.waitUntil(cache.put(key, new Response(JSON.stringify({ prices: prices }), {
            headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=15' }
          })));
        }
        return json(request, env, { prices: prices });
      }

      // Each scan costs several Helius calls, and the route is public because
      // the feature is worth trying before connecting anything. Two guards keep
      // that from becoming a way to burn the credit balance: a short cache, so
      // re-scanning the same wallet is free, and a global hourly ceiling, which
      // a rotating proxy pool cannot sidestep the way it sidesteps a per-IP
      // limit. Running out of credits would break holder analytics and the
      // Ranger grid for everyone, so the ceiling fails closed with a clear
      // message rather than quietly draining.
      // --- Profiles and the community wishlist ----------------------------

      // Step one of signing up with an email: a code is sent to it. The reply
      // never says whether the address is already a member, so this cannot be
      // used to find out who has signed up.
      if (path === '/api/profile/email/start' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const email = cleanEmail(body && body.email);
        if (!email) return json(request, env, { error: "That does not look like an email address." }, 400);

        const since = Date.now() - 3600000;
        const recent = await env.DB.prepare(
          'SELECT COUNT(*) AS n FROM email_codes WHERE email = ? AND created_at > ?'
        ).bind(email, since).first();
        if (recent && recent.n >= MAX_CODES_PER_HOUR) {
          return json(request, env, {
            error: 'That address has been sent several codes already. Try again in an hour.'
          }, 429);
        }

        if (await rateLimited(request, env, 'email:global', null)) return tooMany(request, env);

        const code = newCode();
        const codeId = newId('c');
        const now = Date.now();
        await env.DB.prepare(
          'INSERT INTO email_codes (id, email, code_hash, expires, created_at) VALUES (?, ?, ?, ?, ?)'
        ).bind(codeId, email, await hashCode(code), now + CODE_TTL_MS, now).run();

        const out = await sendEmail(env, {
          to: email,
          subject: 'Your solquicks code: ' + code,
          text: 'Your code is ' + code + '\n\nIt works for the next 15 minutes.\n\n' +
            'If you did not ask to join solquicks, you can ignore this - nothing has been created.'
        });
        // A code that cannot be delivered is worse than no code: the member
        // would wait for mail that is never coming. Said plainly, so this reads
        // as "not switched on yet" rather than "something went wrong".
        if (!out.sent) {
          // Nobody received it, so nobody should be able to guess it.
          await env.DB.prepare('DELETE FROM email_codes WHERE id = ?').bind(codeId).run();
          return json(request, env, {
            error: out.reason === 'no-sender'
              ? 'Signing up by email is not switched on yet. Connect a wallet for now.'
              : 'That code could not be sent. Try again in a moment.',
            emailDown: true
          }, 503);
        }
        return json(request, env, { sent: true, email: email });
      }

      // Step two: the code proves the address. If a wallet is signed in, the
      // address joins that profile instead of making a second one - the same
      // person should not end up as two members with two allowances.
      if (path === '/api/profile/email/verify' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const email = cleanEmail(body && body.email);
        const code = typeof (body && body.code) === 'string' ? body.code.trim() : '';
        if (!email || !/^[0-9]{6}$/.test(code)) {
          return json(request, env, { error: 'Enter the six-digit code from the email.' }, 400);
        }
        const row = await env.DB.prepare(
          'SELECT * FROM email_codes WHERE email = ? AND used = 0 AND expires > ? ' +
          'ORDER BY created_at DESC LIMIT 1'
        ).bind(email, Date.now()).first();
        if (!row) return json(request, env, { error: 'That code has expired. Ask for a new one.' }, 400);
        // The try is spent in the same statement that checks one is left, so
        // guesses sent together cannot all read the count before any raises it.
        const counted = await env.DB.prepare(
          'UPDATE email_codes SET tries = tries + 1 WHERE id = ? AND used = 0 AND tries < ?'
        ).bind(row.id, MAX_CODE_TRIES).run();
        if (!counted.meta || counted.meta.changes !== 1) {
          return json(request, env, { error: 'Too many tries on that code. Ask for a new one.' }, 429);
        }
        if (row.code_hash !== await hashCode(code)) {
          return json(request, env, { error: 'That code is not right.' }, 400);
        }
        // Spent whatever happens next, so one code can never be replayed.
        const spent = await env.DB.prepare(
          'UPDATE email_codes SET used = 1 WHERE id = ? AND used = 0'
        ).bind(row.id).run();
        if (!spent.meta || spent.meta.changes !== 1) {
          return json(request, env, { error: 'That code has expired. Ask for a new one.' }, 400);
        }

        const now = Date.now();
        const site = siteOf(url, body);
        const signedIn = await getSession(request, env);
        let profile = null;

        if (signedIn) {
          profile = await profileForWallet(env, signedIn, site);
          const taken = await env.DB.prepare(
            'SELECT id FROM profiles WHERE email = ? AND id != ?'
          ).bind(email, profile.id).first();
          if (taken) {
            return json(request, env, {
              error: 'That address already belongs to another profile here.'
            }, 409);
          }
          await env.DB.prepare(
            'UPDATE profiles SET email = ?, email_ok = 1, updated_at = ? WHERE id = ?'
          ).bind(email, now, profile.id).run();
        } else {
          profile = await env.DB.prepare('SELECT * FROM profiles WHERE email = ?').bind(email).first();
          if (!profile) {
            const id = newId('p');
            await env.DB.prepare(
              'INSERT INTO profiles (id, email, email_ok, site_slug, created_at, updated_at) ' +
              'VALUES (?, ?, 1, ?, ?, ?) ON CONFLICT(email) WHERE email IS NOT NULL DO NOTHING'
            ).bind(id, email, site || null, now, now).run();
            profile = await env.DB.prepare('SELECT * FROM profiles WHERE email = ?').bind(email).first();
          } else if (!profile.email_ok) {
            await env.DB.prepare(
              'UPDATE profiles SET email_ok = 1, updated_at = ? WHERE id = ?'
            ).bind(now, profile.id).run();
          }
        }
        if (!profile) return json(request, env, { error: 'Could not make that profile.' }, 500);

        // An email session, never a wallet one. It proves an inbox, so it can
        // read and change a profile and keep a wishlist, and it can do nothing
        // that moves money.
        const token = randomToken();
        await env.DB.prepare(
          'INSERT INTO profile_sessions (token, profile_id, expires) VALUES (?, ?, ?)'
        ).bind(token, profile.id, now + PROFILE_SESSION_TTL_MS).run();
        return json(request, env, {
          token: token,
          expires: now + PROFILE_SESSION_TTL_MS,
          profile: Object.assign(publicProfile(profile), { email: profile.email, emailOk: true })
        });
      }

      // The profile of whoever is asking, with their own email on it. Nobody
      // else's email is ever in a reply.
      if (path === '/api/profile' && request.method === 'GET') {
        const site = siteOf(url, null);
        const profile = await getProfile(request, env, site);
        if (!profile) return json(request, env, { profile: null });
        const used = await wishlistUsed(env, profile.id, site);
        const allowed = await wishlistAllowance(env, profile);
        return json(request, env, {
          profile: Object.assign(publicProfile(profile), {
            email: profile.email || null,
            emailOk: !!profile.email_ok,
            newsletter: !!profile.newsletter,
            // Reported from the allowance rather than checked twice, so the
            // badge and what the member may actually post cannot disagree.
            ranger: allowed >= WISHLIST_LIMIT.ranger
          }),
          wishlist: {
            used: used,
            allowed: allowed
          }
        });
      }

      // A picture is set here rather than through /api/profile, because the
      // two sources need different checks: a photo is validated as bytes, an
      // NFT is validated against the chain.
      // ── the owner's line to their community ──────────────────────────
      //
      // News, deals and promos, posted by whoever owns a site and read by its
      // members in their profile. A creator's post is scoped to their slug, so
      // it can only ever appear on their own storefront.

      if (path === '/api/announcements' && request.method === 'GET') {
        const site = siteOf(url, null) || '';
        const rows = await env.DB.prepare(
          'SELECT id, kind, title, body, created_at FROM announcements ' +
          // `id` breaks the tie: two posts written in the same millisecond
          // would otherwise come back in whatever order the table felt like.
          'WHERE site = ? ORDER BY created_at DESC, id DESC LIMIT 50'
        ).bind(site).all();
        const items = (rows && rows.results) || [];

        // The unread count needs to know who is asking, but the list itself
        // does not: announcements are public, and a signed-out visitor seeing
        // them is the point.
        const profile = await getProfile(request, env, site).catch(function () { return null; });
        const seen = (profile && profile.announcements_seen_at) || 0;
        return json(request, env, {
          announcements: items.map(function (a) {
            return {
              id: a.id, kind: a.kind, title: a.title, body: a.body,
              at: a.created_at, unread: profile ? a.created_at > seen : false
            };
          }),
          unread: profile ? items.filter(function (a) { return a.created_at > seen; }).length : 0,
          signedIn: !!profile,
          // Whether to show the compose box. The server decides, and checks
          // again on the way in: this only governs what is drawn.
          owner: await ownsAnnouncements(request, env, site)
        });
      }

      if (path === '/api/announcements/seen' && request.method === 'POST') {
        const profile = await getProfile(request, env, siteOf(url, null));
        if (!profile) return json(request, env, { error: 'Sign in first.', signIn: true }, 401);
        await env.DB.prepare('UPDATE profiles SET announcements_seen_at = ? WHERE id = ?')
          .bind(Date.now(), profile.id).run();
        return json(request, env, { ok: true, unread: 0 });
      }

      if (path === '/api/announcements' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body) || '';

        // Who may post. The main site's own announcements need the admin
        // token; a creator's need the wallet that site pays into, which is
        // the only wallet that can prove it owns the storefront.
        if (!(await ownsAnnouncements(request, env, site))) {
          return json(request, env, { error: 'Only the owner of this site can post here.' }, 403);
        }

        const title = String(body.title || '').trim().slice(0, 120);
        const text = String(body.body || '').trim().slice(0, 2000);
        const kind = ['news', 'deal', 'promo'].indexOf(String(body.kind)) >= 0 ? String(body.kind) : 'news';
        if (!title) return json(request, env, { error: 'Give it a headline.' }, 400);
        if (!text) return json(request, env, { error: 'Say something in it.' }, 400);

        const id = crypto.randomUUID();
        const now = Date.now();
        const wantsEmail = body.email === true;

        // Mail only ever goes to members who ticked the box, and only to
        // confirmed addresses. An unconfirmed one is somebody else's inbox
        // until it is proven otherwise.
        let sent = 0;
        if (wantsEmail) {
          const to = await env.DB.prepare(
            'SELECT email FROM profiles WHERE newsletter = 1 AND email IS NOT NULL ' +
            'AND email_ok = 1 LIMIT 500'
          ).all().catch(function () { return null; });
          for (const r of (to && to.results) || []) {
            const res = await sendEmail(env, {
              to: r.email,
              subject: title,
              text: text + '\n\n—\nYou are getting this because you asked for news from this site. ' +
                'Turn it off on your profile.'
            }).catch(function () { return { sent: false }; });
            if (res && res.sent) sent++;
          }
        }

        await env.DB.prepare(
          'INSERT INTO announcements (id, site, kind, title, body, emailed, email_sent, created_at) ' +
          'VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(id, site, kind, title, text, wantsEmail ? 1 : 0, sent, now).run();

        return json(request, env, {
          announcement: { id: id, kind: kind, title: title, body: text, at: now, unread: true },
          // Reported rather than assumed: with no mail sender configured this
          // is 0, and the owner should see that instead of believing it went.
          emailed: sent
        });
      }

      if (path.startsWith('/api/announcements/') && request.method === 'DELETE') {
        const id = path.slice('/api/announcements/'.length);
        const row = await env.DB.prepare('SELECT site FROM announcements WHERE id = ?').bind(id).first();
        if (!row) return json(request, env, { error: 'No such announcement.' }, 404);

        if (!(await ownsAnnouncements(request, env, row.site))) {
          return json(request, env, { error: 'Only the owner of this site can take this down.' }, 403);
        }

        await env.DB.prepare('DELETE FROM announcements WHERE id = ?').bind(id).run();
        // An email already sent cannot be recalled, and saying so is better
        // than letting the owner think deleting it undid that.
        return json(request, env, { ok: true, emailRecalled: false });
      }

      if (path === '/api/profile/avatar' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body);
        const profile = await getProfile(request, env, site);
        if (!profile) return json(request, env, { error: 'Sign in first.', signIn: true }, 401);

        let avatar = null, kind = null, mint = null, ranger = false;
        if (body.clear === true) {
          // Nothing more to do: all three columns go back to null together, so
          // a cleared picture can never leave a stale mint earning the bonus.
        } else if (typeof body.mint === 'string' && body.mint) {
          if (!profile.wallet) {
            return json(request, env, { error: 'Connect a wallet to use an NFT as your picture.' }, 400);
          }
          const held = await heldNft(env, profile.wallet, body.mint.trim());
          if (!held) return json(request, env, { error: 'That NFT is not in your wallet.' }, 403);
          avatar = held.image; kind = 'nft'; mint = body.mint.trim(); ranger = held.ranger;
        } else if (typeof body.photo === 'string' && body.photo) {
          const problem = avatarProblem(body.photo);
          if (problem) return json(request, env, { error: problem }, 400);
          avatar = body.photo; kind = 'upload';
        } else {
          return json(request, env, { error: 'Send a photo or an NFT.' }, 400);
        }

        await env.DB.prepare(
          'UPDATE profiles SET avatar = ?, avatar_kind = ?, avatar_mint = ?, updated_at = ? WHERE id = ?'
        ).bind(avatar, kind, mint, Date.now(), profile.id).run();
        // A picture that is no longer a Ranger stops earning the moment it
        // changes, rather than waiting for the next nightly pass.
        if (!ranger) {
          await env.DB.prepare("DELETE FROM avatar_bonus_days WHERE profile_id = ? AND day = ?")
            .bind(profile.id, new Date().toISOString().slice(0, 10)).run().catch(function () {});
        }
        const fresh = await env.DB.prepare('SELECT * FROM profiles WHERE id = ?').bind(profile.id).first();
        return json(request, env, {
          profile: Object.assign(publicProfile(fresh), {
            email: fresh.email || null, emailOk: !!fresh.email_ok, newsletter: !!fresh.newsletter
          }),
          rangerPfp: ranger
        });
      }

      // The NFTs this member could use. Read from the chain each time rather
      // than remembered: a picture list that outlives the holding is how
      // somebody ends up choosing a token they have already sold.
      if (path === '/api/profile/nfts' && request.method === 'GET') {
        const profile = await getProfile(request, env, siteOf(url, null));
        if (!profile) return json(request, env, { error: 'Sign in first.', signIn: true }, 401);
        if (!profile.wallet) return json(request, env, { nfts: [] });
        const owned = await searchAssets(env, {
          ownerAddress: profile.wallet, burnt: false, page: 1, limit: 60
        }).catch(function () { return null; });
        if (!owned) return json(request, env, { nfts: [], unavailable: true });
        const list = [];
        for (const a of (owned.items || owned || [])) {
          const c = (a && a.content) || {};
          const image = (c.links && c.links.image) || ((c.files || [])[0] || {}).cdn_uri || null;
          if (!a.id || !image || !/^https:\/\//i.test(String(image))) continue;
          list.push({
            mint: a.id,
            image: String(image).slice(0, 400),
            name: (c.metadata && c.metadata.name) || null,
            ranger: (a.grouping || []).some(function (g) {
              return g && g.group_key === 'collection' && g.group_value === env.MOON_RANGERS_COLLECTION;
            })
          });
        }
        // Rangers first: they are the ones worth 10 points a day.
        list.sort(function (x, y) { return (y.ranger ? 1 : 0) - (x.ranger ? 1 : 0); });
        return json(request, env, { nfts: list.slice(0, 48) });
      }

      if (path === '/api/profile' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body);
        const profile = await getProfile(request, env, site);
        if (!profile) return json(request, env, { error: 'Sign in first.', signIn: true }, 401);

        const fields = [];
        const values = [];
        if (typeof body.handle === 'string') {
          const handle = body.handle.trim().toLowerCase();
          if (!/^[a-z0-9_]{3,20}$/.test(handle)) {
            return json(request, env, {
              error: 'A handle is 3 to 20 characters: letters, numbers and underscores.'
            }, 400);
          }
          const taken = await env.DB.prepare(
            'SELECT id FROM profiles WHERE handle = ? AND id != ?'
          ).bind(handle, profile.id).first();
          if (taken) return json(request, env, { error: 'That handle is taken.' }, 409);
          fields.push('handle = ?');
          values.push(handle);
        }
        // `display` is no longer accepted. A member needs one name, and the
        // handle above is it — two fields for the same thing was the first
        // thing anybody asked about the old page.
        if (typeof body.bio === 'string') {
          fields.push('bio = ?');
          values.push(body.bio.trim().slice(0, 280) || null);
        }
        if (typeof body.x === 'string') {
          // Stored as the handle, never as a URL built from it: what somebody
          // types here is as likely to be "@me", "x.com/me" or a full link, and
          // the page decides how to render one handle rather than storing three
          // shapes of the same thing.
          const x = body.x.trim().replace(/^https?:\/\/(www\.)?(x|twitter)\.com\//i, '').replace(/^@/, '').replace(/\/.*$/, '');
          if (x && !/^[A-Za-z0-9_]{1,15}$/.test(x)) {
            return json(request, env, { error: 'An X handle is up to 15 letters, numbers or underscores.' }, 400);
          }
          fields.push('x_handle = ?');
          values.push(x || null);
        }
        if (typeof body.website === 'string') {
          const raw = body.website.trim();
          let site = null;
          if (raw) {
            // Only http(s), and only something that parses. A `javascript:`
            // href saved here would run in every visitor's page the moment the
            // profile was shown.
            let u = null;
            try { u = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw); } catch (e) { u = null; }
            if (!u || (u.protocol !== 'http:' && u.protocol !== 'https:') || !u.hostname.includes('.')) {
              return json(request, env, { error: 'That does not look like a web address.' }, 400);
            }
            site = u.toString().slice(0, 200);
          }
          fields.push('website = ?');
          values.push(site);
        }
        if (typeof body.newsletter === 'boolean') {
          fields.push('newsletter = ?', 'newsletter_at = ?');
          values.push(body.newsletter ? 1 : 0, body.newsletter ? Date.now() : null);
        }
        if (!fields.length) return json(request, env, { error: 'Nothing to change.' }, 400);

        fields.push('updated_at = ?');
        values.push(Date.now(), profile.id);
        await env.DB.prepare('UPDATE profiles SET ' + fields.join(', ') + ' WHERE id = ?')
          .bind(...values).run();
        const fresh = await env.DB.prepare('SELECT * FROM profiles WHERE id = ?').bind(profile.id).first();
        return json(request, env, {
          profile: Object.assign(publicProfile(fresh), {
            email: fresh.email || null,
            emailOk: !!fresh.email_ok
          })
        });
      }

      // The community's list, and the storefront owner's own list beside it.
      // Two lists on purpose: the community's comes first, and the owner's sits
      // behind a smaller tab.
      if (path === '/api/wishlist' && request.method === 'GET') {
        const site = siteOf(url, null);
        const rows = await env.DB.prepare(
          // The picture itself is deliberately NOT selected. At the old cap a
          // full list could have run to tens of megabytes in one response,
          // and every byte of it was read out of D1 on every page load. Each
          // picture now has its own cacheable address instead, so the browser
          // fetches it once and never again.
          // photo_v is a fingerprint of the picture: its length and its last
          // few characters. Cheap to select, and it changes when the picture
          // changes and at no other time. Deliberately not updated_at, which
          // changes when the price does -- throwing away a good cached copy --
          // and does not change when two edits land in the same millisecond.
          'SELECT w.id, w.kind, w.url, w.title, w.note, w.summary, w.price_usd, ' +
          "       CASE WHEN w.image IS NULL THEN NULL " +
          "            ELSE length(w.image) || substr(w.image, -6) END AS photo_v, " +
          '       w.country, w.created_at, p.handle, p.display, p.avatar ' +
          'FROM wishlist_items w JOIN profiles p ON p.id = w.profile_id ' +
          'WHERE w.status = ? AND ((? IS NULL AND w.site_slug IS NULL) OR w.site_slug = ?) ' +
          'ORDER BY w.created_at DESC LIMIT 200'
        ).bind('open', site || null, site || null).all();
        const list = (rows && rows.results) || [];
        const shape = function (r) {
          return {
            id: r.id,
            url: r.url,
            title: r.title || null,
            note: r.note || null,
            // The country, never the postal code. A postal code narrows a
            // stranger down to a few streets and the page has no use for it;
            // only the worker needs it, to price the thing.
            country: r.country,
            // What the thing is, and roughly what it costs. The price is the
            // member's own figure and the page says so: SP3ND's reply at
            // checkout is still the only number anybody is charged.
            summary: r.summary || null,
            // An address, not the bytes. `v` is the row's own updated_at, so
            // the address changes whenever the picture does and the answer
            // can be cached forever without ever going stale.
            photo: r.photo_v
              ? '/api/wishlist/photo/' + r.id + '?v=' + photoTag(r.photo_v)
              : null,
            price: r.price_usd === null || r.price_usd === undefined ? null : r.price_usd,
            by: r.display || r.handle || 'a member',
            handle: r.handle || null,
            // Their picture, so a row shows who is asking rather than a name
            // on its own. Same field the profile already serves.
            avatar: r.avatar || null,
            added: r.created_at
          };
        };
        // Signed out is the normal case for this list, so a missing profile is
        // not an error -- it just means nobody is moderating today.
        let moderator = false;
        try {
          const who = await getProfile(request, env, site);
          const ownerWallet = who ? await ownerOf(env, site) : null;
          moderator = !!(who && who.wallet && ownerWallet && who.wallet === ownerWallet);
        } catch (e) {
          moderator = false;
        }

        return json(request, env, {
          community: list.filter(function (r) { return r.kind !== 'owner'; }).map(shape),
          owner: list.filter(function (r) { return r.kind === 'owner'; }).map(shape),
          // Whether a Buy button can do anything at all. False until SP3ND is
          // fully connected, so the page shows the list and says plainly that
          // buying is not open rather than offering a button that cannot work.
          buying: sp3ndReady(env),
          // Whether the person reading this owns the page. Only decides
          // whether a Take down button is drawn; the endpoint checks again,
          // because a flag in a response is a hint and never a permission.
          moderator: moderator
        });
      }

      // One picture, by itself, cached hard. Public on purpose: it is already
      // on a public list, and requiring a session would make it uncacheable
      // for exactly no gain.
      if (path.startsWith('/api/wishlist/photo/') && request.method === 'GET') {
        const id = path.slice('/api/wishlist/photo/'.length);
        const row = await env.DB.prepare(
          "SELECT image, length(image) || substr(image, -6) AS photo_v " +
          "FROM wishlist_items WHERE id = ? AND status = 'open'"
        ).bind(id).first();
        if (!row || !row.image) return new Response(null, { status: 404 });

        // Parsed rather than trusted: the column is only ever written through
        // wishlistImageProblem(), but a reader that assumes its input is
        // well-formed is a reader that will one day be wrong.
        const m = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(row.image);
        if (!m) return new Response(null, { status: 404 });
        let bytes;
        try {
          const raw = atob(m[2]);
          bytes = new Uint8Array(raw.length);
          for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
        } catch (e) {
          return new Response(null, { status: 404 });
        }

        const tag = '"' + photoTag(row.photo_v) + '"';
        // 304 carries no body at all -- constructing a Response with one, even
        // an empty string, throws rather than returning anything.
        if (request.headers.get('If-None-Match') === tag) {
          return new Response(null, {
            status: 304,
            headers: { ETag: tag, 'Cache-Control': 'private, max-age=31536000, immutable' }
          });
        }
        return new Response(bytes, {
          headers: {
            'Content-Type': m[1],
            // `private`, and that word is the whole point of this line.
            //
            // A long life is safe on its own, because the address carries a
            // fingerprint of the picture: a changed picture is a different
            // address. What a long life is NOT safe for is removal. Under
            // `public` a shared cache in front of this worker would go on
            // handing a taken-down picture to people who had never seen it,
            // and the 404 below would never get a chance to run. Shortening
            // the life would only narrow that window; `private` closes it.
            //
            // The cost is nothing that matters: the only cache left is the
            // viewer's own browser, which is the one place the picture
            // already is. Someone who has seen it keeps their copy either
            // way -- that is true of every picture ever served -- but nobody
            // new is served one after it comes down.
            'Cache-Control': 'private, max-age=31536000, immutable',
            ETag: tag,
            'Access-Control-Allow-Origin': '*',
            // It is a picture and nothing else, whatever the bytes claim.
            'X-Content-Type-Options': 'nosniff',
            'Content-Security-Policy': "default-src 'none'; sandbox"
          }
        });
      }

      if (path === '/api/wishlist' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body);
        const profile = await getProfile(request, env, site);
        if (!profile) return json(request, env, { error: 'Sign in first.', signIn: true }, 401);

        // A confirmed email is wanted, not demanded. It is only needed at the
        // moment somebody actually buys - that is when we have to ask where the
        // parcel goes - and a claim on an item we cannot follow up is refused
        // then, with the buyer told and nobody charged. Asking at posting time
        // instead would shut out every member who has not got round to it, to
        // guard against something that may never happen.

        const itemUrl = cleanItemUrl(body && body.url);
        if (!itemUrl) {
          return json(request, env, {
            error: 'Paste an Amazon or eBay link to the item you would like.'
          }, 400);
        }
        const where = cleanPostal(body && body.country, body && body.postal);
        if (!where) {
          return json(request, env, {
            error: 'Add the two-letter country and the postal code it would ship to.'
          }, 400);
        }

        // The storefront's own owner keeps a separate list with no limit on it.
        // Everybody else is on the community list.
        // ownerOf, not payeeFor: a wallet that only receives money has no say
        // over somebody else's wishlist. A storefront that is not live resolves
        // to the main site, so one answer cannot disagree with the other about
        // whose storefront this is.
        const ownerWallet = await ownerOf(env, site);
        const isOwner = !!(profile.wallet && ownerWallet && profile.wallet === ownerWallet);
        const kind = isOwner ? 'owner' : 'community';

        if (!isOwner) {
          const allowed = await wishlistAllowance(env, profile);
          const used = await wishlistUsed(env, profile.id, site);
          if (used >= allowed) {
            return json(request, env, {
              error: allowed === WISHLIST_LIMIT.base
                ? 'One item each on the community wishlist. Hold a Moon Ranger for three.'
                : 'Three items is the most a Moon Ranger holder can have listed.',
              allowed: allowed,
              used: used
            }, 409);
          }
        }

        // The same link twice is the same wish, and it would let one member
        // quietly take two of their own slots.
        const already = await env.DB.prepare(
          'SELECT id FROM wishlist_items WHERE profile_id = ? AND url = ? AND status = ?'
        ).bind(profile.id, itemUrl, 'open').first();
        if (already) return json(request, env, { error: 'That one is already on your list.' }, 409);

        // Checked on the way in, not only in the browser. A member is helped
        // there; they are stopped here.
        const badImage = wishlistImageProblem(body && body.image);
        if (badImage) return json(request, env, { error: badImage }, 400);

        const now = Date.now();
        const id = newId('w');
        await env.DB.prepare(
          'INSERT INTO wishlist_items ' +
          '(id, profile_id, site_slug, kind, url, title, note, summary, image, price_usd, ' +
          ' country, postal_code, status, created_at, updated_at) ' +
          "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?)"
        ).bind(
          id, profile.id, site || null, kind, itemUrl,
          typeof body.title === 'string' ? body.title.trim().slice(0, 120) || null : null,
          typeof body.note === 'string' ? body.note.trim().slice(0, 200) || null : null,
          typeof body.summary === 'string' ? body.summary.trim().slice(0, 160) || null : null,
          (body && body.image) || null,
          cleanWishPrice(body && body.price),
          where.country, where.postal, now, now
        ).run();
        return json(request, env, { id: id, kind: kind });
      }

      // Changing an item already on the list. Scoped exactly as remove is:
      // matched on the asker's own profile_id, so somebody else's id simply
      // does not match, and on status 'open', so an item that has been claimed
      // or bought cannot be edited underneath the person who paid for it.
      // Both conditions live in the statement rather than in a check before
      // it, because a check and a write can disagree and a single statement
      // cannot.
      //
      // The link and the shipping address are deliberately not editable: both
      // decide what is actually bought and where it goes, and changing either
      // after somebody has read the row makes the row a lie. Taking it down
      // and adding it again is the honest way to change those.
      if (path === '/api/wishlist/edit' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const profile = await getProfile(request, env, siteOf(url, body));
        if (!profile) return json(request, env, { error: 'Sign in first.', signIn: true }, 401);
        const id = typeof (body && body.id) === 'string' ? body.id : '';
        if (!id) return json(request, env, { error: 'Which item?' }, 400);

        const badImage = wishlistImageProblem(body && body.image);
        if (badImage) return json(request, env, { error: badImage }, 400);

        // An absent field is left alone; an empty one is cleared. That
        // difference is what lets somebody remove a picture they regret
        // without having to retype everything else.
        const keep = function (v, max) {
          if (v === undefined) return undefined;
          if (v === null) return null;
          if (typeof v !== 'string') return undefined;
          return v.trim().slice(0, max) || null;
        };
        const sets = [];
        const binds = [];
        const fields = [
          ['title', keep(body.title, 120)],
          ['note', keep(body.note, 200)],
          ['summary', keep(body.summary, 160)],
          ['image', body.image === undefined ? undefined : (body.image || null)],
          ['price_usd', body.price === undefined ? undefined : cleanWishPrice(body.price)]
        ];
        for (const [col, val] of fields) {
          if (val === undefined) continue;
          sets.push(col + ' = ?');
          binds.push(val);
        }
        if (!sets.length) return json(request, env, { error: 'Nothing to change.' }, 400);

        sets.push('updated_at = ?');
        binds.push(Date.now(), id, profile.id);
        const stmt = env.DB.prepare(
          'UPDATE wishlist_items SET ' + sets.join(', ') +
          " WHERE id = ? AND profile_id = ? AND status = 'open'"
        );
        const done = await stmt.bind.apply(stmt, binds).run();
        const changed = (done && done.meta && done.meta.changes) || 0;
        if (!changed) {
          // One message for both cases on purpose. Telling a stranger apart
          // "that is not yours" from "that one is already bought" would answer
          // a question they have no business asking.
          return json(request, env, { error: 'That item is not one you can change.' }, 404);
        }
        return json(request, env, { saved: true });
      }

      // Taking an item down. Two people may do it: the member whose item it
      // is, and the person whose page it is sitting on.
      //
      // The second was missing, and it mattered the moment members could post
      // pictures: anyone could put an image on somebody else's public page and
      // be the only person able to take it back off. An owner who cannot
      // moderate their own shopfront does not really own it.
      //
      // Scoped to this site, not to all of them. A creator moderates their own
      // page and nobody else's, and the main site's owner is not a global
      // moderator of every storefront.
      if (path === '/api/wishlist/remove' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body);
        const profile = await getProfile(request, env, site);
        if (!profile) return json(request, env, { error: 'Sign in first.', signIn: true }, 401);
        const id = typeof (body && body.id) === 'string' ? body.id : '';

        // ownerOf, not payeeFor: moderating a list is an owner's power and
        // never a payee's.
        const ownerWallet = await ownerOf(env, site);
        const isOwner = !!(profile.wallet && ownerWallet && profile.wallet === ownerWallet);

        // Only 'open' either way. A claimed item is already off the public
        // list, and pulling it out from under somebody who is mid-purchase is
        // not moderation.
        const gone = isOwner
          ? await env.DB.prepare(
              "UPDATE wishlist_items SET status = 'removed', updated_at = ? " +
              'WHERE id = ? AND ((? IS NULL AND site_slug IS NULL) OR site_slug = ?) ' +
              "AND status = 'open'"
            ).bind(Date.now(), id, site || null, site || null).run()
          : await env.DB.prepare(
              "UPDATE wishlist_items SET status = 'removed', updated_at = ? WHERE id = ? AND profile_id = ? AND status = 'open'"
            ).bind(Date.now(), id, profile.id).run();

        const n = (gone && gone.meta && gone.meta.changes) || 0;
        if (!n) {
          return json(request, env, {
            error: isOwner ? 'That item is not on this page.' : 'That item is not on your list.'
          }, 404);
        }
        return json(request, env, { removed: true, asOwner: isOwner });
      }

      // --- Buying something off the wishlist ------------------------------
      //
      // The order of events is the product decision, not an implementation
      // detail. A buyer claims an item; the member it belongs to is asked by
      // email for a delivery address; SP3ND prices it for real against that
      // address; only then is the buyer asked to pay. So nobody is ever out of
      // pocket for a parcel that turns out to be undeliverable, and this site
      // never holds money it might have to hand back.

      if (path === '/api/wishlist/claim' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body);
        // Buying is a money path, so it asks for a wallet. getSession() reads
        // only the wallet table, so an email login cannot reach this.
        const buyerWallet = await getSession(request, env);
        if (!buyerWallet) return signInFirst(request, env);
        const buyer = await profileForWallet(env, buyerWallet, site);
        if (!buyer.email || !buyer.email_ok) {
          return json(request, env, {
            error: 'Confirm an email first — it is how we tell you the final price before you pay.',
            needsEmail: true
          }, 400);
        }
        if (!sp3ndReady(env)) {
          return json(request, env, { error: 'Buying is not switched on yet.', buying: false }, 503);
        }

        const item = await env.DB.prepare(
          "SELECT * FROM wishlist_items WHERE id = ? AND status = 'open'"
        ).bind(typeof body.id === 'string' ? body.id : '').first();
        if (!item) return json(request, env, { error: 'That item is no longer on the list.' }, 404);
        if (item.profile_id === buyer.id) {
          return json(request, env, { error: 'That one is yours.' }, 400);
        }

        const owner = await env.DB.prepare('SELECT * FROM profiles WHERE id = ?').bind(item.profile_id).first();
        if (!owner || !owner.email || !owner.email_ok) {
          return json(request, env, {
            error: 'We cannot reach whoever listed this, so it cannot be bought.'
          }, 409);
        }

        const now = Date.now();
        const claimId = newId('wc');
        const askToken = randomToken();
        // A week. Long enough that somebody on holiday is not punished for it,
        // short enough that an item does not sit claimed for ever.
        const askExpires = now + 7 * 24 * 60 * 60 * 1000;
        try {
          await env.DB.prepare(
            'INSERT INTO wishlist_claims (id, item_id, site_slug, buyer_profile, buyer_wallet, ' +
            "status, ask_hash, ask_expires, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'asking', ?, ?, ?, ?)"
          ).bind(claimId, item.id, item.site_slug, buyer.id, buyerWallet, await hashCode(askToken), askExpires, now, now).run();
        } catch (e) {
          // The unique index over the live states is what makes this safe:
          // two buyers cannot both be told an item is theirs.
          return json(request, env, { error: 'Somebody is already buying that one.' }, 409);
        }
        await env.DB.prepare(
          "UPDATE wishlist_items SET status = 'claimed', updated_at = ? WHERE id = ?"
        ).bind(now, item.id).run();

        const where = sitePageUrl(item.site_slug);
        const ask = where + '/#wishlist?claim=' + claimId + '&t=' + askToken;
        const sent = await sendEmail(env, {
          to: owner.email,
          subject: 'Somebody wants to buy something from your wishlist',
          text: 'Good news — somebody would like to buy this for you:\n\n' +
            (item.title || item.url) + '\n' + item.url + '\n\n' +
            'We need a delivery address before they pay. Add it here:\n' + ask + '\n\n' +
            'The person buying never sees your address. We pass it straight to the shop and ' +
            'do not keep it.\n\nThis link works for the next seven days.'
        });
        if (!sent.sent) {
          // Nothing has been charged, so the cleanest thing is to put the item
          // back rather than leave it claimed for a message nobody received.
          await env.DB.prepare("UPDATE wishlist_claims SET status = 'failed', failure = ?, updated_at = ? WHERE id = ?")
            .bind('could not email the recipient', Date.now(), claimId).run();
          await env.DB.prepare("UPDATE wishlist_items SET status = 'open', updated_at = ? WHERE id = ?")
            .bind(Date.now(), item.id).run();
          return json(request, env, { error: 'We could not reach them just now. Try again shortly.' }, 503);
        }
        return json(request, env, { claim: claimId, status: 'asking' });
      }

      // The member fills in where it should go. This is the only moment a
      // street address exists here: it is passed straight to SP3ND in this
      // same request and never written to the database.
      if (path === '/api/wishlist/address' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const token = typeof body.token === 'string' ? body.token : '';
        const claim = await env.DB.prepare(
          "SELECT * FROM wishlist_claims WHERE id = ? AND status = 'asking'"
        ).bind(typeof body.claim === 'string' ? body.claim : '').first();
        if (!claim || !token || claim.ask_hash !== await hashCode(token)) {
          return json(request, env, { error: 'That link is not valid.' }, 404);
        }
        if (claim.ask_expires < Date.now()) {
          return json(request, env, { error: 'That link has expired.' }, 410);
        }
        if (!sp3ndReady(env)) {
          return json(request, env, { error: 'Buying is not switched on yet.', buying: false }, 503);
        }

        const need = ['name', 'address1', 'city', 'country', 'postalCode'];
        for (const f of need) {
          if (typeof body[f] !== 'string' || !body[f].trim()) {
            return json(request, env, { error: 'Fill in ' + f + '.' }, 400);
          }
        }
        const address = {
          name: body.name.trim().slice(0, 100),
          recipient: body.name.trim().slice(0, 100),
          address1: body.address1.trim().slice(0, 200),
          address2: typeof body.address2 === 'string' ? body.address2.trim().slice(0, 200) : '',
          city: body.city.trim().slice(0, 100),
          state: typeof body.state === 'string' ? body.state.trim().slice(0, 100) : '',
          postalCode: body.postalCode.trim().slice(0, 20),
          country: body.country.trim().slice(0, 60),
          phone: typeof body.phone === 'string' ? body.phone.trim().slice(0, 30) : ''
        };

        const item = await env.DB.prepare('SELECT * FROM wishlist_items WHERE id = ?').bind(claim.item_id).first();
        const buyer = await env.DB.prepare('SELECT * FROM profiles WHERE id = ?').bind(claim.buyer_profile).first();
        if (!item || !buyer) return json(request, env, { error: 'That order has gone.' }, 404);

        const giveUp = async function (why) {
          await env.DB.prepare(
            "UPDATE wishlist_claims SET status = 'failed', failure = ?, updated_at = ? WHERE id = ?"
          ).bind(String(why).slice(0, 200), Date.now(), claim.id).run();
          await env.DB.prepare("UPDATE wishlist_items SET status = 'open', updated_at = ? WHERE id = ?")
            .bind(Date.now(), item.id).run();
        };

        const cart = await sp3nd(env, 'createPartnerCart', {
          method: 'POST',
          body: {
            items: [{ product_url: item.url, quantity: 1 }],
            ship_to_country: address.country,
            ship_to_postal_code: address.postalCode
          }
        });
        if (!cart.ok || !cart.data.cart_id) {
          await giveUp(cart.error || 'cart refused');
          return json(request, env, {
            error: 'That shop will not ship this to that address. Nobody has been charged.'
          }, 409);
        }

        const order = await sp3nd(env, 'createPartnerOrder', {
          method: 'POST',
          idempotencyKey: claim.id,
          body: { cart_id: cart.data.cart_id, customer_email: buyer.email, shipping_address: address }
        });
        if (!order.ok || !order.data.order_id) {
          await giveUp(order.error || 'order refused');
          return json(request, env, {
            error: 'That could not be ordered. Nobody has been charged.'
          }, 409);
        }

        // `payment_ready` is the only thing that authorises asking for money.
        // Anything else is a normal, resumable state - SP3ND's team quoting by
        // hand, or a shipping option still to be picked - not a failure.
        const d = order.data;
        const ready = d.payment_ready === true;
        const cents = ready ? centsFrom(d.total != null ? d.total : d.amount) : null;
        if (ready && cents === null) {
          await giveUp('a total we could not read: ' + JSON.stringify(d.total));
          return json(request, env, { error: 'That price could not be read. Nobody has been charged.' }, 502);
        }
        const now = Date.now();
        // The whole wishlist fee is the storefront's, so a paused site charges
        // none of it. The buyer pays the shop's price and nothing on top.
        const quoting = await payeeState(env, claim.site_slug);
        const feeCents = cents === null ? null : (quoting.paused ? 0 : wishlistFeeCents(cents));
        await env.DB.prepare(
          'UPDATE wishlist_claims SET status = ?, cart_id = ?, order_id = ?, order_number = ?, ' +
          'total_cents = ?, fee_cents = ?, currency = ?, updated_at = ? WHERE id = ?'
        ).bind(
          ready ? 'quoted' : 'reviewing', cart.data.cart_id, d.order_id, d.order_number || null,
          cents, feeCents, d.currency || 'USDC', now, claim.id
        ).run();

        if (ready) {
          await sendEmail(env, {
            to: buyer.email,
            subject: 'Your wishlist order is ready to pay',
            text: 'The delivery address is confirmed, so this can go ahead:\n\n' +
              (item.title || item.url) + '\n\n' +
              'Total: ' + (cents / 100).toFixed(2) + ' ' + (d.currency || 'USDC') + '\n\n' +
              'Pay it here: ' + sitePageUrl(item.site_slug) + '/#wishlist\n\n' +
              'Nothing has been taken yet. You pay when you are ready.'
          });
        }
        return json(request, env, { status: ready ? 'quoted' : 'reviewing' });
      }

      // What the buyer sees while they wait, and after.
      if (path === '/api/wishlist/claim' && request.method === 'GET') {
        const buyerWallet = await getSession(request, env);
        if (!buyerWallet) return signInFirst(request, env);
        const buyer = await profileForWallet(env, buyerWallet, siteOf(url, null));
        const rows = await env.DB.prepare(
          'SELECT c.id, c.status, c.total_cents, c.fee_cents, c.currency, c.order_number, c.failure, ' +
          '       i.title, i.url FROM wishlist_claims c JOIN wishlist_items i ON i.id = c.item_id ' +
          'WHERE c.buyer_profile = ? ORDER BY c.created_at DESC LIMIT 20'
        ).bind(buyer.id).all();
        return json(request, env, {
          claims: ((rows && rows.results) || []).map(function (r) {
            return {
              id: r.id, status: r.status, title: r.title || r.url, url: r.url,
              // Shown to the penny, from SP3ND's own figure. The fee is ours
              // and is named rather than folded into the total.
              total: r.total_cents === null ? null : (r.total_cents / 100).toFixed(2),
              fee: r.fee_cents === null ? null : (r.fee_cents / 100).toFixed(2),
              currency: r.currency || 'USDC',
              order: r.order_number || null,
              why: r.failure || null
            };
          })
        });
      }

      // What to pay and where. Two transfers in one transaction: SP3ND's exact
      // amount to SP3ND, and this site's one percent to whoever's storefront
      // the item was listed on. SP3ND owns its own total, so the cut cannot be
      // folded into it - "values you send are never payment authority".
      if (path === '/api/wishlist/pay' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const buyerWallet = await getSession(request, env);
        if (!buyerWallet) return signInFirst(request, env);
        const buyer = await profileForWallet(env, buyerWallet, siteOf(url, body));
        const claim = await env.DB.prepare(
          "SELECT * FROM wishlist_claims WHERE id = ? AND buyer_profile = ? AND status = 'quoted'"
        ).bind(typeof body.claim === 'string' ? body.claim : '', buyer.id).first();
        if (!claim) return json(request, env, { error: 'That order is not ready to pay.' }, 404);
        if (!sp3ndReady(env)) {
          return json(request, env, { error: 'Buying is not switched on yet.', buying: false }, 503);
        }

        const tx = await sp3nd(env, 'createPartnerTransaction', {
          method: 'POST',
          idempotencyKey: claim.id + '-pay',
          body: { order_id: claim.order_id }
        });
        if (!tx.ok || !tx.data.recipient_address) {
          return json(request, env, { error: tx.error || 'That payment could not be prepared.' }, 502);
        }
        // SP3ND's figure, not the one stored when it was quoted. If the price
        // moved, the buyer is asked for what is owed now, and the record is
        // brought in line before they are shown it.
        const cents = centsFrom(tx.data.amount);
        if (cents === null) return json(request, env, { error: 'That price could not be read.' }, 502);
        const payee = await payeeState(env, claim.site_slug);
        const fee = payee.paused ? 0 : wishlistFeeCents(cents);
        const treasury = payee.wallet;
        // Our one per cent of a wishlist buy comes out of the STOREFRONT'S
        // fee, not off the item: the shop is paid its price in full and the
        // buyer pays nothing extra. On a $40 gift the storefront's fee is 40
        // cents and ours is four tenths of one.
        const ourFee = await platformCutFor(env, claim.site_slug, usdcBaseUnits(fee), buyerWallet);
        await env.DB.prepare(
          'UPDATE wishlist_claims SET total_cents = ?, fee_cents = ?, pay_to = ?, memo = ?, ' +
          'currency = ?, updated_at = ? WHERE id = ?'
        ).bind(cents, fee, tx.data.recipient_address, tx.data.memo || null,
          tx.data.currency || 'USDC', Date.now(), claim.id).run();

        return json(request, env, {
          claim: claim.id,
          payTo: tx.data.recipient_address,
          amount: usdcBaseUnits(cents),
          total: (cents / 100).toFixed(2),
          memo: tx.data.memo || null,
          currency: tx.data.currency || 'USDC',
          // No treasury means no fee instruction at all, rather than a cut
          // quietly going to the main site off a creator's storefront.
          fee: treasury && fee > 0
            ? {
              to: treasury,
              // The storefront's own share of their fee. `shown` stays the
              // whole fee, because that is what the buyer is charged and
              // what the page tells them -- our slice comes out of it, not
              // on top of it.
              //
              // usdcBaseUnits returns a STRING on purpose: a cent figure with
              // four zeroes after it, so a large price never passes through a
              // float. BigInt keeps that promise, where plain arithmetic
              // would quietly hand the page a number instead.
              amount: String(BigInt(usdcBaseUnits(fee)) - BigInt(ourFee ? ourFee.units : 0)),
              shown: (fee / 100).toFixed(2),
            }
            : null,
          // Absent unless there is really a share to take, so a page reading
          // it never sends a transfer of nothing.
          ourFee: treasury && fee > 0 && ourFee
            ? { to: ourFee.to, amount: ourFee.units }
            : null,
        });
      }

      // The buyer has sent it. Checked on chain before SP3ND is told anything:
      // the amount SP3ND asked for must have reached SP3ND's own address.
      if (path === '/api/wishlist/paid' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const buyerWallet = await getSession(request, env);
        if (!buyerWallet) return signInFirst(request, env);
        const buyer = await profileForWallet(env, buyerWallet, siteOf(url, body));
        const signature = typeof body.signature === 'string' ? body.signature : '';
        if (!signature) return json(request, env, { error: 'Which payment?' }, 400);
        const claim = await env.DB.prepare(
          "SELECT * FROM wishlist_claims WHERE id = ? AND buyer_profile = ? AND status IN ('quoted', 'paid')"
        ).bind(typeof body.claim === 'string' ? body.claim : '', buyer.id).first();
        if (!claim) return json(request, env, { error: 'That order is not waiting on a payment.' }, 404);
        if (claim.status === 'paid') return json(request, env, { status: 'paid', order: claim.order_number });
        if (!claim.pay_to) return json(request, env, { error: 'Ask for the payment details first.' }, 409);

        const seen = await inspectPayment(env, signature, claim.pay_to);
        if (!seen.found || seen.error) {
          return json(request, env, { error: seen.error || 'That payment has not arrived yet.' }, 409);
        }
        // SP3ND is paid at one wallet by everybody, so money arriving there says
        // nothing about whose it was or which order it was for.
        if (seen.payer !== buyerWallet) {
          return json(request, env, { error: 'That payment was not sent by your wallet.' }, 409);
        }
        if (claim.memo && seen.memos.indexOf(claim.memo) < 0) {
          return json(request, env, { error: 'That payment is not for this order.' }, 409);
        }
        if (seen.blockTime !== null && seen.blockTime < claim.created_at - INVOICE_CLOCK_SKEW_MS) {
          return json(request, env, { error: 'That payment was made before this order existed.' }, 409);
        }
        // Exactly what was asked for, or more. Less is not a payment for this.
        const wanted = claim.total_cents * 10000;
        if (seen.usdc < wanted) {
          return json(request, env, {
            error: 'That payment is short. Nothing has been sent to the shop.'
          }, 409);
        }

        // All three together, or none. `payments` allows a signature once across
        // the whole site, so a reused one undoes the batch.
        const now = Date.now();
        try {
          await env.DB.batch([
            env.DB.prepare('INSERT INTO payments (signature, wallet, lamports, purpose, ts) VALUES (?, ?, 0, ?, ?)')
              .bind(signature, buyerWallet, 'wishlist:' + claim.id + ':usdc', now),
            env.DB.prepare("UPDATE wishlist_claims SET status = 'paid', signature = ?, updated_at = ? WHERE id = ?")
              .bind(signature, now, claim.id),
            env.DB.prepare("UPDATE wishlist_items SET status = 'bought', updated_at = ? WHERE id = ?")
              .bind(now, claim.item_id)
          ]);
        } catch (e) {
          const used = await env.DB.prepare('SELECT purpose FROM payments WHERE signature = ?').bind(signature).first();
          if (!used) throw e;
          // The same request sent twice at once: the other one settled it.
          if (used.purpose === 'wishlist:' + claim.id + ':usdc') {
            return json(request, env, { status: 'paid', order: claim.order_number });
          }
          return json(request, env, { error: 'That payment was already used.' }, 409);
        }

        const told = await sp3nd(env, 'getPartnerOrder', { query: { order_id: claim.order_id } });

        const item = await env.DB.prepare('SELECT * FROM wishlist_items WHERE id = ?').bind(claim.item_id).first();
        const owner = item && await env.DB.prepare('SELECT email FROM profiles WHERE id = ?').bind(item.profile_id).first();
        if (owner && owner.email) {
          await sendEmail(env, {
            to: owner.email,
            subject: 'Somebody bought this for you',
            text: 'It is paid for and on its way:\n\n' + ((item && (item.title || item.url)) || '') +
              '\n\nIt will arrive at the address you gave. Nothing else is needed from you.'
          });
        }
        await alert(env, '🎁 Wishlist bought — ' + (claim.order_number || claim.order_id) +
          ' — ' + (claim.total_cents / 100).toFixed(2) + ' ' + (claim.currency || 'USDC') +
          ', fee ' + ((claim.fee_cents || 0) / 100).toFixed(2) + '\nsignature ' + signature);
        return json(request, env, {
          status: 'paid',
          order: claim.order_number || null,
          // Reported rather than trusted: the order read is only for showing
          // where SP3ND has got to, and the payment stands either way.
          sp3nd: told.ok ? (told.data.status || null) : null
        });
      }

      if (path === '/api/cleanup/scan' && request.method === 'GET') {
        const who = url.searchParams.get('wallet');
        if (!isWallet(who)) return json(request, env, { error: 'not a wallet address' }, 400);
        if (!env.HELIUS_API_KEY) return json(request, env, { error: 'unavailable' }, 503);

        // The site is part of the key, not just the wallet. The body carries that
        // site's treasury, so sharing one entry between sites would hand one
        // creator's storefront another's payout address.
        const site = siteOf(url, null);
        const cache = caches.default;
        const cacheKey = new Request(
          new URL('/api/cleanup/scan?v=' + BUILD + '&wallet=' + who + '&site=' + (site || ''), url.origin).toString(),
          request
        );
        // Rebuild the response from the cached body so the CORS header is always
        // computed for this caller. Replaying a stored response would hand back
        // whichever origin populated the cache - a miss from a foreign origin
        // would then be served, header-less, to the real site.
        // After closing or burning, the page asks for a fresh read. Serving the
        // cached one showed the accounts it had just closed as still there.
        if (url.searchParams.get('fresh') !== '1') {
          const hit = await cache.match(cacheKey);
          if (hit) return json(request, env, await hit.json());
        }

        if (await rateLimited(request, env, 'scan:global', null)) {
          return json(request, env, {
            error: 'wallet scanning is busy right now — try again in a few minutes'
          }, 503);
        }

        try {
          const result = await scanWallet(env, who, site);
          const res = json(request, env, result);
          const cached = new Response(res.body, res);
          cached.headers.set('Cache-Control', 'public, max-age=60');
          ctx.waitUntil(cache.put(cacheKey, cached.clone()));
          return cached;
        } catch (e) {
          await logError(env, 'cleanup.scan', (e && e.message) || e);
          return json(request, env, { error: 'could not read that wallet just now' }, 502);
        }
      }

      // ── public: swap ──
      // Each call costs a few Helius and Jupiter requests, so the same guards
      // as the cleanup scan: a short per-wallet cache and a global hourly ceiling.
      if (path === '/api/swap/holdings' && request.method === 'GET') {
        const who = url.searchParams.get('wallet');
        if (!isWallet(who)) return json(request, env, { error: 'not a wallet address' }, 400);
        if (!env.HELIUS_API_KEY) return json(request, env, { error: 'unavailable' }, 503);

        const cache = caches.default;
        const cacheKey = new Request(
          new URL('/api/swap/holdings?v=' + BUILD + '&wallet=' + who, url.origin).toString(), request);
        // after a swap the page asks for fresh numbers; the per-IP limit still applies
        if (url.searchParams.get('fresh') !== '1') {
          const hit = await cache.match(cacheKey);
          if (hit) return json(request, env, await hit.json());
        }
        if (await rateLimited(request, env, 'holdings:global', null)) {
          return json(request, env, { error: 'balances are busy right now — try again in a moment' }, 503);
        }
        try {
          const res = json(request, env, await walletHoldings(env, who));
          const cached = new Response(res.body, res);
          cached.headers.set('Cache-Control', 'public, max-age=30');
          ctx.waitUntil(cache.put(cacheKey, cached.clone()));
          return cached;
        } catch (e) {
          await logError(env, 'swap.holdings', (e && e.message) || e);
          return json(request, env, { error: 'could not read that wallet just now' }, 502);
        }
      }

      // Hands a signature over the moment the page has one, so the scheduled
      // sweep can finish recording it whatever happens to the browser next.
      //
      // Nothing is trusted here and nothing is granted: the signature is only a
      // lookup key, and the chain decides whether it is a swap and whose it is.
      // The worst a stranger can do is make the worker look up a transaction.
      if (path === '/api/swap/pending' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const signature = String(body.signature || '').trim();
        // base58, and the length a real signature is — enough to keep nonsense
        // out of the table without pretending this is a check on authenticity.
        if (!/^[1-9A-HJ-NP-Za-km-z]{64,96}$/.test(signature)) {
          return swapError(request, env, 400, 'BAD_SIGNATURE', 'that is not a signature');
        }
        const already = await env.DB.prepare('SELECT signature FROM swaps WHERE signature = ?')
          .bind(signature).first();
        if (already) return json(request, env, { ok: true, already: true });
        await env.DB.prepare(
          'INSERT INTO pending_swaps (signature, created_at, tries) VALUES (?, ?, 0) ON CONFLICT DO NOTHING'
        ).bind(signature, Date.now()).run();
        return json(request, env, { ok: true });
      }

      if (path === '/api/swap/record' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const signature = String(body.signature || '').trim();
        if (!/^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(signature)) return swapError(request, env, 400, 'BAD_SIGNATURE', 'which swap?');
        const seen = await env.DB.prepare('SELECT signature FROM swaps WHERE signature = ?').bind(signature).first();
        if (seen) return json(request, env, { ok: true, already: true });
        if (!env.HELIUS_API_KEY) return swapError(request, env, 503, 'UNAVAILABLE', 'unavailable');
        const r = await recordSwap(env, signature);
        if (!r.ok) {
          const notYet = /not found yet/.test(r.error);
          return swapError(request, env, notYet ? 404 : 400, swapErrorCode(r.error, notYet ? 'NOT_FOUND' : 'NOT_A_SWAP'), r.error);
        }
        return json(request, env, { ok: true, swap: r.swap });
      }

      if (path === '/api/swap/history' && request.method === 'GET') {
        const who = url.searchParams.get('wallet');
        if (!isWallet(who)) return json(request, env, { error: 'not a wallet address' }, 400);
        // swaps that earned points before history existed are filled in a few
        // at a time, so nobody's first look at it comes back empty
        if (env.HELIUS_API_KEY) {
          const missing = await env.DB.prepare(
            'SELECT a.signature FROM swap_awards a LEFT JOIN swaps s ON s.signature = a.signature ' +
            'WHERE a.wallet = ? AND s.signature IS NULL ORDER BY a.ts DESC LIMIT 5'
          ).bind(who).all();
          for (const m of missing.results || []) {
            await recordSwap(env, m.signature).catch(function () {});
          }
        }
        const rows = await env.DB.prepare(
          'SELECT s.signature, s.in_mint, s.in_symbol, s.in_amount, s.out_mint, s.out_symbol, s.out_amount, ' +
          's.usd, s.fee_bps, s.saved_usd, s.ts, a.points FROM swaps s LEFT JOIN swap_awards a ON a.signature = s.signature ' +
          'WHERE s.wallet = ? ORDER BY s.ts DESC LIMIT 25'
        ).bind(who).all();
        const saved = await env.DB.prepare(
          'SELECT COALESCE(SUM(saved_usd), 0) AS usd, COUNT(*) AS n FROM swaps WHERE wallet = ? AND saved_usd > 0'
        ).bind(who).first();
        return json(request, env, {
          swaps: rows.results || [],
          savedUsd: Math.round(((saved && saved.usd) || 0) * 100) / 100,
          discountedSwaps: (saved && saved.n) || 0
        });
      }

      if (path === '/api/swap/leaderboard' && request.method === 'GET') {
        const now = Date.now();
        const start = weekStart(now);
        const top = await weeklySwapTop(env, start, 10);
        const last = await env.DB.prepare(
          'SELECT rank, wallet, usd, points FROM swap_weekly_awards WHERE week = ? ORDER BY rank'
        ).bind(new Date(start - WEEK_MS).toISOString().slice(0, 10)).all();
        // Badges for the ten rows on show. Both tables are local, so this is
        // two reads rather than ten chain lookups — a leaderboard is not worth
        // spending Helius credits on.
        const tiers = await badgesFor(env, top.map(function (r) { return r.wallet; }));
        return json(request, env, {
          weekStart: start, weekEnd: start + WEEK_MS,
          prizes: WEEKLY_SWAP_PRIZES, minUsd: WEEKLY_SWAP_MIN_USD,
          top: top.map(function (r, i) {
            return { rank: i + 1, wallet: r.wallet, usd: r.usd, swaps: r.swaps, tier: tiers[r.wallet] || null };
          }),
          lastWeek: last.results || []
        });
      }

      // Which mints this site's own swappers actually trade. Rent is real
      // money and each fee account costs some, so the page that creates them
      // should point at the tokens that will earn it back rather than at
      // Jupiter's global top fifty, which may be nothing like this crowd.
      // Counts only: what the site turns over is nobody else's business.
      if (path === '/api/swap/traded' && request.method === 'GET') {
        const since = Date.now() - 90 * 86400000;
        const rows = await env.DB.prepare(
          'SELECT mint, MAX(symbol) AS symbol, COUNT(*) AS swaps FROM (' +
          'SELECT in_mint AS mint, in_symbol AS symbol FROM swaps WHERE ts >= ? ' +
          'UNION ALL SELECT out_mint AS mint, out_symbol AS symbol FROM swaps WHERE ts >= ?' +
          ') GROUP BY mint ORDER BY swaps DESC, mint LIMIT 50'
        ).bind(since, since).all();
        return json(request, env, {
          days: 90,
          tokens: (rows.results || []).map(function (r) {
            return { mint: r.mint, symbol: r.symbol || null, swaps: r.swaps };
          })
        });
      }

      // The busiest tokens on Solana right now, so the fee-account page can offer
      // them rather than making anyone hunt for mint addresses.
      if (path === '/api/swap/top' && request.method === 'GET') {
        const asked = url.searchParams.get('rank');
        const rank = SWAP_RANKS[asked] ? asked : 'volume';
        const cache = caches.default;
        const key = new Request(new URL('/api/swap/top?rank=' + rank, url.origin).toString(), request);
        const hit = await cache.match(key);
        if (hit) return hit;

        let pool = [];
        try {
          pool = await topTokenPool(env);
        } catch (e) {
          await logError(env, 'swap.top', (e && e.message) || e);
        }
        if (!pool.length) return json(request, env, { error: 'could not read the top tokens' }, 502);

        const by = SWAP_RANKS[rank].of;
        const tokens = pool.slice().sort(function (a, b) { return by(b) - by(a); }).slice(0, 100);
        const out = json(request, env, { rank: rank, ranks: rankMenu(), tokens: tokens });
        const cached = new Response(out.body, out);
        cached.headers.set('Cache-Control', 'public, max-age=1800');
        ctx.waitUntil(cache.put(key, cached.clone()));
        return cached;
      }

      // ── creator launchpad ──
      // Everything here is public: a creator has no account until they have a
      // site, and the invite code is what stands in for one.

      if (path === '/api/launch/invite' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const code = String(body.code || '').trim().toUpperCase();
        if (!code) return json(request, env, { error: 'put your invite code in' }, 400);
        const row = await env.DB.prepare('SELECT code, used_by FROM launch_invites WHERE code = ?').bind(code).first();
        // Same answer for a code that never existed and one already spent, so
        // this cannot be used to work out which codes are real.
        if (!row || row.used_by) return json(request, env, { error: 'that code is not valid' }, 404);
        return json(request, env, { ok: true, code: code });
      }

      // Is this name free, and is it a name at all. Both answers come back
      // together so the page never says "taken" when it means "not allowed".
      if (path === '/api/launch/slug' && request.method === 'GET') {
        const slug = String(url.searchParams.get('s') || '').trim().toLowerCase();
        const problem = slugProblem(slug);
        if (problem) return json(request, env, { slug: slug, free: false, reason: problem });
        const taken = await env.DB.prepare('SELECT slug FROM sites WHERE slug = ?').bind(slug).first();
        return json(request, env, {
          slug: slug,
          free: !taken,
          reason: taken ? 'somebody already has that one' : null,
          host: siteAddress(slug, env.LAUNCH_ROOT)
        });
      }

      // Asked of the domain's own registry rather than guessed at. A registry
      // that will not answer is reported as unknown, never as available.
      if (path === '/api/launch/domain' && request.method === 'GET') {
        const name = String(url.searchParams.get('name') || '').trim().toLowerCase();
        if (!LAUNCH_DOMAIN_RE.test(name)) {
          return json(request, env, { name: name, status: 'invalid', reason: 'that is not a domain name' });
        }
        // `own` means the creator says this domain is already theirs, which is
        // the ordinary case now that a site can bring one. Registered is then
        // the GOOD answer, and the old wording -- "somebody already owns that
        // one" -- was telling a creator their own domain was a problem.
        const own = url.searchParams.get('own') === '1';
        const mine = await env.DB.prepare(
          'SELECT slug FROM sites WHERE domain = ? AND domain_verified_at IS NOT NULL'
        ).bind(name).first();
        if (mine) return json(request, env, { name: name, status: 'taken', reason: 'already connected to a site here' });
        const taken = await domainTaken(env, name);
        if (taken === null) {
          return json(request, env, { name: name, status: 'unknown',
            reason: 'the registry did not answer — try again in a moment' });
        }
        if (own) {
          // Not proof of anything: the registry only says the name exists.
          // Ownership is settled by the TXT record, later.
          return json(request, env, { name: name, status: taken ? 'registered' : 'unregistered',
            reason: taken ? null : 'nobody owns that yet, so it cannot be yours to connect' });
        }
        return json(request, env, { name: name, status: taken ? 'taken' : 'free', reason: null });
      }

      if (path === '/api/launch/create' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const code = String(body.code || '').trim().toUpperCase();
        const slug = String(body.slug || '').trim().toLowerCase();
        // Security fix 2026-10-29 (M4): the wallet a site pays into is the
        // one that signed in, not whatever the form sent. Otherwise anyone
        // holding an invite could launch a site paying a wallet they do not
        // control, or claim to be somebody else's site.
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in with the wallet that will be paid first', signIn: true }, 401);
        if (body.wallet && String(body.wallet).trim() !== wallet) {
          return json(request, env, { error: 'that is not the wallet you signed in with' }, 403);
        }
        const name = String(body.name || '').trim().slice(0, 60);
        // Not sliced to length before being checked: truncating four choices
        // to three would silently drop one of them and launch a site the
        // creator did not ask for.
        const top = Array.isArray(body.topTabs) ? body.topTabs : [];
        const more = Array.isArray(body.moreTabs) ? body.moreTabs : [];

        if (!isWallet(wallet)) return json(request, env, { error: 'connect a wallet first' }, 400);
        if (!name) return json(request, env, { error: 'your site needs a name' }, 400);
        const problem = slugProblem(slug);
        if (problem) return json(request, env, { error: problem }, 400);
        if (top.length !== 3) return json(request, env, { error: 'pick exactly three for the top bar' }, 400);
        if (more.length > 12) return json(request, env, { error: 'that is more pages than a site can hold' }, 400);
        // Counting is not enough: three of the same page is one page listed
        // three times, and it would render a top bar with one button on it.
        if (new Set(top).size !== top.length || new Set(more).size !== more.length) {
          return json(request, env, { error: 'the same page twice is still one page' }, 400);
        }

        const offered = liveFeatureIds();
        const unknown = top.concat(more).filter(function (t) { return offered.indexOf(t) < 0; });
        if (unknown.length) return json(request, env, { error: 'not something you can put on a site' }, 400);
        if (more.some(function (t) { return top.indexOf(t) >= 0; })) {
          return json(request, env, { error: 'the same page cannot be in both places' }, 400);
        }

        // No token share before there are tokens, whatever was asked for.
        const asked = Math.floor(Number(body.tokenPct) || 0);
        const token = LAUNCH_TOKENS_LIVE ? Math.max(0, Math.min(LAUNCH_TOKEN_MAX_PCT, asked)) : 0;
        const usdc = 100 - LAUNCH_PLATFORM_PCT - token;

        const avatar = String(body.avatar || '').trim();
        const badAvatar = avatarProblem(avatar);
        if (badAvatar) return json(request, env, { error: badAvatar }, 400);
        const socials = cleanSocials(body.socials);

        // A brand is optional: a site with none gets the house colours.
        let brand = null;
        if (body.brand) {
          const badBrand = brandProblem(body.brand);
          if (badBrand) return json(request, env, { error: badBrand }, 400);
          brand = cleanBrand(body.brand);
        }

        const domain = body.domain ? siteHost(body.domain) : null;
        // The same shape the connect route takes, not the apex-only one the
        // registry is asked about: yourname.co.uk and shop.example.com are
        // real things to bring, and this used to call them "not a domain name"
        // while /api/site/domain accepted them happily.
        if (domain !== null && !SITE_HOST_RE.test(domain)) {
          return json(request, env, { error: 'that is not a domain name' }, 400);
        }
        if (domain !== null && ourOwnHost(domain)) {
          return json(request, env, { error: 'that is one of ours — your solquicks.com address is already yours' }, 400);
        }
        // A domain named at setup needs its proof token here. Without one the
        // check route had nothing to compare against and told the creator to
        // publish the word "null", so a domain typed at setup could never be
        // proved at all.
        const domainProof = domain ? newDomainProof() : null;

        // The invite is spent in the same statement that checks it, so two
        // people holding the same code cannot both get through.
        const spent = await env.DB.prepare(
          'UPDATE launch_invites SET used_by = ?, used_at = ? WHERE code = ? AND used_by IS NULL'
        ).bind(wallet, Date.now(), code).run();
        if (spent.meta.changes !== 1) return json(request, env, { error: 'that code is not valid' }, 403);

        const made = await env.DB.prepare(
          'INSERT INTO sites (slug, wallet, name, handle, tagline, avatar, top_tabs, more_tabs, socials, domain, ' +
          'domain_proof, brand, invite_code, usdc_pct, token_pct, platform_pct, created_at) ' +
          'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING'
        ).bind(
          slug, wallet, name,
          String(body.handle || '').trim().slice(0, 40) || null,
          // The bio. Longer than a tagline because it is the only prose on
          // their contact page.
          String(body.tagline || '').trim().slice(0, 300) || null,
          avatar || null,
          JSON.stringify(top), JSON.stringify(more), JSON.stringify(socials), domain,
          domainProof, brand ? JSON.stringify(brand) : null, code,
          usdc, token, LAUNCH_PLATFORM_PCT, Date.now()
        ).run();
        if (made.meta.changes !== 1) {
          // Hand the code back: the name went in the moment between checking
          // it and using it, and that is not the creator's fault.
          await env.DB.prepare('UPDATE launch_invites SET used_by = NULL, used_at = NULL WHERE code = ?').bind(code).run();
          return json(request, env, { error: 'somebody took that name a moment ago — pick another' }, 409);
        }

        await alert(env, '🚀 New site launched — ' + slug + ' by ' + name + '\n' + wallet);
        return json(request, env, {
          ok: true, slug: slug,
          host: siteAddress(slug, env.LAUNCH_ROOT),
          path: '/c/' + slug,
          split: { usdc: usdc, token: token, platform: LAUNCH_PLATFORM_PCT }
        });
      }

      // What a creator's own site loads to render as theirs. Served to the
      // site itself, so it carries nothing the public should not see.
      if (path === '/api/site' && request.method === 'GET') {
        const slug = String(url.searchParams.get('slug') || '').trim().toLowerCase();
        // A creator's own domain resolves here too. Only a PROVED domain does:
        // an unverified claim must never serve somebody else's site at a name
        // they typed into a form.
        const host = siteHost(url.searchParams.get('host'));
        if (!slug && !host) return json(request, env, { site: null });
        // Belt and braces: a row written before the claim guard existed must
        // not be able to serve one of our own hosts either.
        if (!slug && ourOwnHost(host)) return json(request, env, { site: null });
        const row = slug
          ? await env.DB.prepare(
              "SELECT slug, wallet, name, handle, tagline, avatar, top_tabs, more_tabs, socials, domain, domain_verified_at, brand FROM sites " +
              "WHERE slug = ? AND status = 'live'"
            ).bind(slug).first()
          : await env.DB.prepare(
              "SELECT slug, wallet, name, handle, tagline, avatar, top_tabs, more_tabs, socials, domain, domain_verified_at, brand FROM sites " +
              "WHERE domain = ? AND domain_verified_at IS NOT NULL AND status = 'live'"
            ).bind(host).first();
        if (!row) return json(request, env, { site: null });
        const community = takeoverLive(env) && !!(await env.DB.prepare('SELECT 1 AS y FROM site_tokens WHERE site_slug = ?').bind(row.slug).first());
        return json(request, env, {
          site: {
            slug: row.slug, name: row.name, handle: row.handle, tagline: row.tagline, community: community,
            avatar: row.avatar,
            // Only a proved domain is this site's address. An unproved claim is
            // a name somebody typed: it serves nothing, and showing it as the
            // address tells the creator to hand out a link that does not work.
            domain: row.domain_verified_at ? row.domain : null,
            // Where this site's money goes. Public because it is the address
            // customers are about to be asked to pay.
            treasury: row.wallet,
            topTabs: JSON.parse(row.top_tabs), moreTabs: JSON.parse(row.more_tabs),
            // Re-cleaned on the way out as well as in. A row written before a
            // platform was removed from the list should not still render one.
            socials: cleanSocials(JSON.parse(row.socials || '[]')),
            brand: storedBrand(row.brand)
          }
        });
      }

      // ── a creator's own site, and changing it ───────────────────────────
      //
      // GET /api/site above is what a storefront loads to render itself: it is
      // public, and carries only what a visitor may see. These two are the
      // creator's side of the same row. The wallet that signed in is the only
      // thing that decides which sites come back and which may change -- a
      // slug in the request says which of their sites, never whose.
      //
      // Three columns are deliberately not editable here. The slug is the
      // address people have already saved and linked to. The wallet is where
      // the money goes, so changing it needs the old wallet and the new one
      // both to sign, which is its own flow. The domain waits on how
      // registrations are going to work.

      if (path === '/api/site/mine' && request.method === 'GET') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const got = await env.DB.prepare(
          'SELECT slug, name, handle, tagline, avatar, top_tabs, more_tabs, socials, brand, ' +
          'domain, status, usdc_pct, token_pct, platform_pct, created_at, ' +
          'hours_tz, hours_open, hours_close, hours_days, payout_wallet, ' +
          'payments_paused_at, payee_refused_at ' +
          'FROM sites WHERE wallet = ? ORDER BY created_at'
        ).bind(wallet).all();
        const waiting = {};
        for (const r of (got.results || [])) {
          const p = await pendingPayoutChange(env, r.slug);
          if (p) {
            waiting[r.slug] = {
              to: p.new_wallet || null,
              effectiveAt: p.held_at ? null : p.effective_at,
              held: !!p.held_at
            };
          }
        }
        return json(request, env, {
          sites: (got.results || []).map(function (r) {
            return {
              slug: r.slug, name: r.name, handle: r.handle, tagline: r.tagline,
              avatar: r.avatar,
              topTabs: JSON.parse(r.top_tabs), moreTabs: JSON.parse(r.more_tabs),
              // Put back through the same cleaners as the public read, so a
              // row written before a platform or a typeface left the list
              // shows the creator what a visitor would actually see.
              socials: cleanSocials(JSON.parse(r.socials || '[]')),
              brand: storedBrand(r.brand),
              // Shown so the dashboard can say what is true, not so it can be
              // typed over: none of these three is editable here.
              domain: r.domain, status: r.status,
              split: { usdc: r.usdc_pct, token: r.token_pct, platform: r.platform_pct },
              // Null until they set them, which is also when a timed service
              // starts offering any times at all.
              hours: r.hours_tz ? {
                tz: r.hours_tz, open: r.hours_open, close: r.hours_close,
                days: (function () { try { return JSON.parse(r.hours_days || '[]'); } catch (e) { return []; } })()
              } : null,
              // The wallet signed in right now, always. Said plainly so the
              // screen never has to guess which of the two it is looking at.
              ownerWallet: wallet,
              // Null means the owner is paid, which is the ordinary case.
              payoutWallet: r.payout_wallet || null,
              // A change that has been asked for and is waiting out its day,
              // so the screen can show it and offer to stop it.
              payoutChange: waiting[r.slug] || null,
              // The owner's own stop button, and whether a payout change is
              // sitting waiting for one of us rather than for the clock.
              paymentsPaused: !!r.payments_paused_at,
              payoutDisputed: !!r.payee_refused_at,
              createdAt: r.created_at
            };
          })
        });
      }

      if (path === '/api/site/edit' && request.method === 'POST') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const body = await request.json().catch(function () { return {}; });
        const slug = String(body.slug || '').trim().toLowerCase();
        if (!slug) return json(request, env, { error: 'which site?' }, 400);

        // Ownership is part of the read, so there is no moment where we hold a
        // row we have not already proved is theirs. The tab lists come back
        // because the two of them are one decision (see below).
        const row = await env.DB.prepare(
          'SELECT top_tabs, more_tabs FROM sites WHERE slug = ? AND wallet = ?'
        ).bind(slug, wallet).first();
        // Deliberately the same answer for a site that is not theirs and a
        // site that does not exist: otherwise this tells a stranger which
        // names are taken by whom.
        if (!row) return json(request, env, { error: 'no site of yours by that name' }, 404);

        const given = function (k) { return Object.prototype.hasOwnProperty.call(body, k); };
        const sets = [];
        const binds = [];

        // Absent means leave it alone; empty means clear it. That distinction
        // is what lets the dashboard send one field without having to resend
        // the whole site and risk overwriting an edit made in another tab.
        if (given('name')) {
          const name = String(body.name || '').trim().slice(0, 60);
          if (!name) return json(request, env, { error: 'your site needs a name' }, 400);
          sets.push('name = ?'); binds.push(name);
        }
        if (given('handle')) {
          sets.push('handle = ?');
          binds.push(String(body.handle || '').trim().slice(0, 40) || null);
        }
        if (given('tagline')) {
          sets.push('tagline = ?');
          binds.push(String(body.tagline || '').trim().slice(0, 300) || null);
        }
        if (given('avatar')) {
          const avatar = String(body.avatar || '').trim();
          const badAvatar = avatarProblem(avatar);
          if (badAvatar) return json(request, env, { error: badAvatar }, 400);
          sets.push('avatar = ?'); binds.push(avatar || null);
        }
        if (given('socials')) {
          sets.push('socials = ?'); binds.push(JSON.stringify(cleanSocials(body.socials)));
        }
        if (given('brand')) {
          // Null here is a choice rather than an omission: it puts the site
          // back on the house look.
          if (body.brand === null) {
            sets.push('brand = ?'); binds.push(null);
          } else {
            const badBrand = brandProblem(body.brand);
            if (badBrand) return json(request, env, { error: badBrand }, 400);
            sets.push('brand = ?'); binds.push(JSON.stringify(cleanBrand(body.brand)));
          }
        }

        // The two tab lists are one decision, not two: "exactly three on top"
        // and "not in both places" span them both. So whichever was sent is
        // checked against what is already stored for the other, and both are
        // written. Sending only one of them cannot leave the pair invalid.
        if (given('topTabs') || given('moreTabs')) {
          const top = given('topTabs') ? body.topTabs : JSON.parse(row.top_tabs);
          const more = given('moreTabs') ? body.moreTabs : JSON.parse(row.more_tabs);
          if (!Array.isArray(top) || !Array.isArray(more)) {
            return json(request, env, { error: 'that is not a list of pages' }, 400);
          }
          if (top.length !== 3) return json(request, env, { error: 'pick exactly three for the top bar' }, 400);
          if (more.length > 12) return json(request, env, { error: 'that is more pages than a site can hold' }, 400);
          const offered = liveFeatureIds();
          if (top.concat(more).some(function (t) { return offered.indexOf(t) < 0; })) {
            return json(request, env, { error: 'not something you can put on a site' }, 400);
          }
          if (more.some(function (t) { return top.indexOf(t) >= 0; })) {
            return json(request, env, { error: 'the same page cannot be in both places' }, 400);
          }
          if (new Set(top).size !== top.length || new Set(more).size !== more.length) {
            return json(request, env, { error: 'the same page twice is still one page' }, 400);
          }
          sets.push('top_tabs = ?'); binds.push(JSON.stringify(top));
          sets.push('more_tabs = ?'); binds.push(JSON.stringify(more));
        }

        if (!sets.length) return json(request, env, { error: 'nothing to change' }, 400);

        binds.push(slug, wallet);
        // The owner check is repeated in the write itself rather than trusted
        // from the read above, so the statement that changes the row is the
        // same one that proves it may be changed.
        const stmt = env.DB.prepare(
          'UPDATE sites SET ' + sets.join(', ') + ' WHERE slug = ? AND wallet = ?'
        );
        const done = await stmt.bind.apply(stmt, binds).run();
        if (done.meta.changes !== 1) {
          return json(request, env, { error: 'no site of yours by that name' }, 404);
        }
        return json(request, env, { ok: true });
      }

      // Naming a separate wallet to be paid at, or going back to being paid
      // at the owner wallet.
      //
      // This is NOT the owner change below it. Ownership -- signing in,
      // editing the site, moderating its lists -- stays exactly where it is.
      // The two sign different words so neither signature can be presented as
      // the other.
      if (path === '/api/site/payee/start' && request.method === 'POST') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body);
        if (!site) return json(request, env, { error: 'which site?' }, 400);
        const row = await env.DB.prepare(
          'SELECT wallet, payout_wallet, owner_changed_at, payee_refused_at FROM sites WHERE slug = ? AND wallet = ?'
        ).bind(site, wallet).first();
        if (!row) return json(request, env, { error: 'no site of yours by that name' }, 404);

        const raw = String((body.payoutWallet === null || body.payoutWallet === undefined) ? '' : body.payoutWallet).trim();
        const next = raw === '' ? null : raw;
        if (next !== null && !canSign(next)) {
          return json(request, env, { error: 'that is not a wallet address that can sign for itself' }, 400);
        }
        if (next !== null && next === row.wallet) {
          return json(request, env, {
            error: 'that is the wallet you already sign in with — leave this blank to be paid there'
          }, 400);
        }
        if ((row.payout_wallet || null) === next) {
          return json(request, env, { error: 'that is already where this site is paid' }, 400);
        }
        if (await pendingPayoutChange(env, site)) {
          return json(request, env, { error: 'a change to this is already waiting — cancel it first' }, 409);
        }

        const nonce = randomToken();
        const expires = Date.now() + PAYOUT_NONCE_TTL_MS;
        await env.DB.prepare(
          'INSERT INTO payee_nonces (nonce, site_slug, owner, new_wallet, expires) VALUES (?, ?, ?, ?, ?)'
        ).bind(nonce, site, wallet, next, expires).run();
        // Says now, before anything is signed, whether this takes effect at
        // once or waits -- so nobody signs expecting one and gets the other.
        const waits = !!row.payout_wallet ||
          !!(row.owner_changed_at && Date.now() - row.owner_changed_at < PAYOUT_HOLD_MS);
        return json(request, env, {
          nonce: nonce,
          expires: expires,
          waitsHours: waits ? PAYOUT_HOLD_MS / 3600000 : 0,
          needsPayoutSignature: next !== null,
          message: payeeChangeMessage(site, wallet, next, nonce, expires)
        });
      }

      // A creator connects a domain they already own. Two steps, because DNS
      // is not instant: claim it and get a token, then come back once the TXT
      // record is up. Nothing routes until the second step passes.
      if (path === '/api/site/domain' && request.method === 'POST') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const body = await request.json().catch(function () { return {}; });
        const site = String(body.site || '').trim().toLowerCase();
        const name = siteHost(body.domain);
        if (!(await ownsSite(env, site, wallet))) {
          return json(request, env, { error: 'that is not your site' }, 403);
        }
        if (await addressIsHeld(env, site)) {
          return json(request, env, { error: 'this site has a community token, so the address bought for it can’t be removed or changed' }, 409);
        }
        // Otherwise disconnecting is always allowed: a creator who has lost a
        // domain must not be stuck pointing at it.
        if (!name) {
          const had = await env.DB.prepare('SELECT host FROM site_hosts WHERE slug = ?').bind(site).all();
          await env.DB.batch([
            env.DB.prepare(
              'UPDATE sites SET domain = NULL, domain_proof = NULL, domain_verified_at = NULL, ' +
              'domain_checked_at = NULL, domain_misses = 0, domain_unknown_since = NULL WHERE slug = ?'
            ).bind(site),
            env.DB.prepare('DELETE FROM site_hosts WHERE slug = ?').bind(site),
            // Section 6: the sessions go in the same write as the proof, so
            // there is no window in which the domain is disconnected and the
            // tokens it minted still open its shop.
            env.DB.prepare('DELETE FROM sessions WHERE site_slug = ?').bind(site),
          ]);
          // After the write, never inside it: a database batch cannot clear
          // an in-memory cache. Elsewhere the 60-second life of an entry is
          // the bound; here, where somebody has just disconnected a domain,
          // it stops now.
          for (const r of (had && had.results) || []) forgetOrigin(r.host);
          return json(request, env, { ok: true, domain: null });
        }
        if (!SITE_HOST_RE.test(name)) return json(request, env, { error: 'that is not a domain name' }, 400);
        if (ourOwnHost(name)) {
          return json(request, env, { error: 'that is one of ours — your solquicks.com address is already yours' }, 400);
        }
        const held = await env.DB.prepare(
          'SELECT slug FROM sites WHERE domain = ? AND domain_verified_at IS NOT NULL AND slug != ?'
        ).bind(name, site).first();
        if (held) return json(request, env, { error: 'another site here has already proved that domain' }, 409);

        // A new token every time it is claimed, so an old record left in DNS
        // from a previous owner of the name cannot prove it for the new one.
        const proof = newDomainProof();
        const previous = await env.DB.prepare('SELECT host FROM site_hosts WHERE slug = ?').bind(site).all();
        await env.DB.batch([
          env.DB.prepare(
            'UPDATE sites SET domain = ?, domain_proof = ?, domain_verified_at = NULL, ' +
            'domain_checked_at = NULL, domain_misses = 0, domain_unknown_since = NULL WHERE slug = ?'
          ).bind(name, proof, site),
          // The old hosts were ticked against the old name. The allowlist
          // join already ignores them, so this is tidying rather than the
          // safeguard -- but a row that outlives its meaning is the kind of
          // thing somebody later reads as permission.
          env.DB.prepare('DELETE FROM site_hosts WHERE slug = ?').bind(site),
          // A re-claim issues a fresh token, so the old proof is over and
          // its sessions end with it.
          env.DB.prepare('DELETE FROM sessions WHERE site_slug = ?').bind(site),
        ]);
        for (const r of (previous && previous.results) || []) forgetOrigin(r.host);
        return json(request, env, {
          ok: true, domain: name, verified: false,
          record: { type: 'TXT', host: DOMAIN_PROOF_HOST + '.' + name, value: DOMAIN_PROOF_PREFIX + proof },
          then: 'add that record at your registrar, then come back and check it'
        });
      }

      if (path === '/api/site/domain/check' && request.method === 'POST') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const body = await request.json().catch(function () { return {}; });
        const site = String(body.site || '').trim().toLowerCase();
        if (!(await ownsSite(env, site, wallet))) {
          return json(request, env, { error: 'that is not your site' }, 403);
        }
        const row = await env.DB.prepare(
          'SELECT domain, domain_proof, domain_verified_at FROM sites WHERE slug = ?'
        ).bind(site).first();
        if (!row || !row.domain) return json(request, env, { error: 'no domain to check' }, 400);
        if (row.domain_verified_at) {
          // Already proved, so nothing to check -- but this is also the only
          // way back for a domain proved before the allowlist existed, or one
          // whose host write failed. Pressing Check again repairs it rather
          // than leaving a proved domain that silently will not load.
          await setSiteHosts(env, site, row.domain, [row.domain]);
          return json(request, env, { ok: true, domain: row.domain, verified: true });
        }

        // A domain stored before proofs existed has none, and this route would
        // otherwise tell its creator to publish the word "null". Issue one now
        // rather than making them disconnect and claim the same name again.
        if (!row.domain_proof) {
          const fresh = newDomainProof();
          const got = await env.DB.prepare(
            'UPDATE sites SET domain_proof = ? WHERE slug = ? AND domain = ? AND domain_proof IS NULL'
          ).bind(fresh, site, row.domain).run();
          if ((got.meta && got.meta.changes) !== 1) {
            return json(request, env, { ok: false, verified: false, status: 'changed',
              reason: 'that domain changed while we were checking it — try again' });
          }
          row.domain_proof = fresh;
          return json(request, env, { ok: false, verified: false, status: 'missing',
            reason: 'here is the record to add — DNS can take a while',
            record: { type: 'TXT', host: DOMAIN_PROOF_HOST + '.' + row.domain,
              value: DOMAIN_PROOF_PREFIX + fresh } });
        }

        const proved = await domainProved(row.domain, row.domain_proof);
        // Could not tell is its own answer. Telling a creator their domain is
        // not theirs because a resolver was slow is the one mistake here that
        // would make somebody think they had lost it.
        if (proved === null) {
          return json(request, env, { ok: false, verified: false, status: 'unknown',
            reason: 'could not read that domain just now — try again in a moment' });
        }
        if (!proved) {
          return json(request, env, { ok: false, verified: false, status: 'missing',
            reason: 'that record is not there yet. DNS can take a while',
            record: { type: 'TXT', host: DOMAIN_PROOF_HOST + '.' + row.domain,
              value: DOMAIN_PROOF_PREFIX + row.domain_proof } });
        }
        // Last guard at the moment of writing: another site may have proved
        // the same name while this one was waiting for DNS.
        const taken = await env.DB.prepare(
          'SELECT slug FROM sites WHERE domain = ? AND domain_verified_at IS NOT NULL AND slug != ?'
        ).bind(row.domain, site).first();
        if (taken) return json(request, env, { error: 'another site here has already proved that domain' }, 409);
        // Bound to the domain AND the proof this answer is about. The lookup
        // above was awaited, and in that time the creator may have claimed a
        // different domain or re-claimed this one for a fresh token; writing on
        // the slug alone would mark whatever is in the row by then as proved.
        let wrote;
        try {
          wrote = await env.DB.prepare(
            'UPDATE sites SET domain_verified_at = ?, domain_checked_at = ?, domain_misses = 0, ' +
            'domain_unknown_since = NULL WHERE slug = ? AND domain = ? AND domain_proof IS ?'
          ).bind(Date.now(), Date.now(), site, row.domain, row.domain_proof).run();
        } catch (e) {
          // The partial unique index is the last word on who holds a name, and
          // two sites finishing together land here. It means the same thing as
          // the check above, so it gets the same answer rather than a bare 500.
          return json(request, env, { error: 'another site here has already proved that domain' }, 409);
        }
        if ((wrote.meta && wrote.meta.changes) !== 1) {
          return json(request, env, { ok: false, verified: false, status: 'changed',
            reason: 'that domain changed while we were checking it — try again' });
        }
        // Proving the domain is what makes the origin real, so the allowlist
        // row is written here. Without this the creator proves their domain,
        // points it at us, and the browser still refuses every call the page
        // makes -- which is the exact fault this was all meant to fix.
        await setSiteHosts(env, site, row.domain, [row.domain]);
        return json(request, env, { ok: true, domain: row.domain, verified: true });
      }

      if (path === '/api/site/payee' && request.method === 'POST') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const body = await request.json().catch(function () { return {}; });
        const nonce = String(body.nonce || '').trim();
        const ownerSig = String(body.ownerSignature || '').trim();
        const payeeSig = String(body.payoutSignature || '').trim();
        if (!nonce || !ownerSig) return json(request, env, { error: 'the owner wallet has to sign' }, 400);
        // Its own table, so a request raised to hand the whole site over is
        // simply not here to be found.
        const pending = await env.DB.prepare('SELECT * FROM payee_nonces WHERE nonce = ?').bind(nonce).first();
        if (!pending || pending.used_at || pending.expires < Date.now()) {
          return json(request, env, { error: 'that request has expired — start again' }, 401);
        }
        const row = await env.DB.prepare(
          'SELECT wallet, payout_wallet, owner_changed_at, payee_refused_at FROM sites WHERE slug = ? AND wallet = ?'
        ).bind(pending.site_slug, wallet).first();
        if (!row || pending.owner !== wallet) {
          return json(request, env, { error: 'no site of yours by that name' }, 404);
        }

        const next = pending.new_wallet || null;
        const msg = payeeChangeMessage(pending.site_slug, pending.owner, next, nonce, pending.expires);
        let ownerOk = false;
        try { ownerOk = await verifySignature(pending.owner, msg, ownerSig); } catch (e) { ownerOk = false; }
        if (!ownerOk) return json(request, env, { error: 'the owner wallet did not sign this' }, 401);
        // A wallet being newly named signs too, which is what proves somebody
        // holds it. Going back to the owner names nobody new, so there is
        // nothing to prove and nothing to sign.
        if (next !== null) {
          let payeeOk = false;
          try { payeeOk = await verifySignature(next, msg, payeeSig); } catch (e) { payeeOk = false; }
          if (!payeeOk) return json(request, env, { error: 'the wallet being paid did not sign this' }, 401);
        }

        const spent = await env.DB.prepare(
          'UPDATE payee_nonces SET used_at = ? WHERE nonce = ? AND used_at IS NULL'
        ).bind(Date.now(), nonce).run();
        if (spent.meta.changes !== 1) {
          return json(request, env, { error: 'that request has already been used' }, 409);
        }

        // Waits when there is something to lose: a payout wallet already in
        // place whose holder deserves a chance to object, or an ownership
        // change recent enough that this could be a thief's second step.
        const waits = !!row.payout_wallet ||
          !!(row.owner_changed_at && Date.now() - row.owner_changed_at < PAYOUT_HOLD_MS);
        if (!waits) {
          await env.DB.prepare('UPDATE sites SET payout_wallet = ? WHERE slug = ? AND wallet = ?')
            .bind(next, pending.site_slug, wallet).run();
          await alert(env, '💸 Payout address set — ' + pending.site_slug + '\n' +
            (next ? 'paid to ' + next : 'back to the owner wallet'));
          return json(request, env, { ok: true, payoutWallet: next, effectiveAt: null });
        }
        const effectiveAt = Date.now() + PAYOUT_HOLD_MS;
        // Held back when the wallet being paid has already stopped a change
        // this owner asked for. One of the two is not who they say they are
        // and nothing here can tell which, so it waits for a person rather
        // than letting either of them win by repeating themselves: an owner
        // who keeps asking, or a thief on the payout wallet who keeps
        // cancelling. Meanwhile the owner can pause payments, so nothing more
        // arrives anywhere they do not trust.
        const held = row.payee_refused_at ? Date.now() : null;
        try {
          await env.DB.prepare(
            'INSERT INTO payout_changes (id, site_slug, new_wallet, requested_by, effective_at, created_at, held_at) ' +
            'VALUES (?, ?, ?, ?, ?, ?, ?)'
          ).bind(newId('pc'), pending.site_slug, next, wallet, effectiveAt, Date.now(), held).run();
        } catch (e) {
          // The partial unique index. Two requests signed at the same instant
          // both got past the read above; only one may wait at a time, or
          // cancelling the one you can see leaves the other running.
          return json(request, env, {
            error: 'a change to this is already waiting — cancel it first'
          }, 409);
        }
        if (held) {
          await alert(env, '🖐 Payout change HELD — ' + pending.site_slug + '\n' +
            'the payout wallet cancelled an earlier one; somebody has to decide this');
          return json(request, env, {
            ok: true, payoutWallet: row.payout_wallet || null, effectiveAt: null, held: true,
            message: 'The wallet you are paid at stopped your last request. We will not move this ' +
              'automatically — somebody here has to check it with you first. You can pause payments ' +
              'in the meantime so nothing more arrives there.'
          });
        }
        await alert(env, '⏳ Payout change requested — ' + pending.site_slug + '\n' +
          (next ? 'to ' + next : 'back to the owner wallet') + ', takes effect in 24 hours');
        return json(request, env, { ok: true, payoutWallet: row.payout_wallet || null, effectiveAt: effectiveAt });
      }

      // An owner's stop button for their own site's income.
      //
      // A session is enough, and deliberately so: this is the one control that
      // matters while a creator is arguing about where their money goes, and
      // making them sign for it would be making them wait. It cannot send
      // anybody's money anywhere -- the worst it can do is turn the shop off,
      // which the owner may do at any time for any reason.
      //
      // Only the owner, not the payout wallet: a wallet that exists to receive
      // money has no business closing the shop.
      // What is waiting on the creator, and nothing else.
      //
      // The rule the design sets is that only a deadline or a person waiting
      // belongs here, because a list that cries wolf stops being read. So
      // this counts three things and refuses to pad: somebody who asked a
      // question and has had no answer, somebody who has paid for work and
      // is waiting for it, and an hour that is nearly here. Everything else a
      // creator might like to know is Earnings, not attention.
      //
      // Two things the approved design shows are deliberately absent rather
      // than faked: orders to ship, which cannot exist until the merch
      // checkout does, and the domain renewal, which needs domains we do not
      // register yet. They are named as missing by the page instead.
      // What a creator actually earned, and what we actually took.
      //
      // The rule here is the same one that governs Needs attention: a number
      // shown is a claim. So this counts only money we can prove arrived --
      // a payment verified on chain against the address the buyer was shown
      // -- and names everything else as uncounted rather than printing a zero.
      //
      // Merch is not named at all: Store.fun sells it and takes the payment.
      // Two things the approved design shows are deliberately absent:
      //
      //   The swap share, because the creator's cut is paid to their wallet
      //   inside the swap transaction itself and nothing here records which
      //   storefront it came from. They were paid; we just cannot total it.
      //   That distinction matters enough to say in words, which the page does.
      //
      //   Our 1%, because we do not take it. Bookings and ad runs are verified
      //   for the full amount against the creator's own address, so every cent
      //   goes to them. Reporting a deduction that never happened would be the
      //   same lie in the other direction, so the real figure is reported --
      //   which today is nothing.
      if (path === '/api/site/earnings' && request.method === 'GET') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const site = siteOf(url, null);
        if (!site) return json(request, env, { error: 'which site?' }, 400);
        // ownsSite, not payeeFor: a wallet that only receives the money has no
        // business reading the books.
        if (!await ownsSite(env, site, wallet)) {
          return json(request, env, { error: 'no site of yours by that name' }, 404);
        }

        // A calendar month in the creator's own opening-hours timezone, so a
        // booking paid late on the 31st does not land in the wrong month for
        // the person reading it. Default: the month we are in there now.
        const siteRow = await env.DB.prepare(
          'SELECT hours_tz, owner_changed_at FROM sites WHERE slug = ?'
        ).bind(site).first();
        const tz = (siteRow && siteRow.hours_tz) || BOOKING_TZ;
        // monthSpan is the only thing that decides whether a month is a month:
        // a second check here would be one more place for the two to disagree.
        const month = url.searchParams.get('month') || monthIn(tz, Date.now());
        const span = monthSpan(month, tz);
        if (!span) return json(request, env, { error: 'which month?' }, 400);

        // A site that has changed hands does not hand over its takings with
        // it. Money paid before the handover went to the previous owner's
        // wallet, so showing it to this one under "paid to your wallet" would
        // be false. The window starts at the handover, and the page says so
        // rather than quietly showing a smaller number.
        const ownedSince = (siteRow && siteRow.owner_changed_at) || null;
        const from = ownedSince && ownedSince > span.from ? ownedSince : span.from;
        const partial = from > span.from;

        // paid_at, not created_at: when the money arrived is what a month of
        // earnings means. Every table here only sets it on a verified payment.
        const money = async function (table) {
          const row = await env.DB.prepare(
            'SELECT COUNT(*) AS n, COALESCE(SUM(total_usd), 0) AS usd, ' +
            'COALESCE(SUM(fee_taken), 0) AS fee FROM ' + table +
            " WHERE site_slug = ? AND status IN ('paid', 'confirmed') " +
            'AND paid_at IS NOT NULL AND paid_at >= ? AND paid_at < ?'
          ).bind(site, from, span.to).first();
          return {
            count: (row && row.n) || 0,
            usd: Math.round(((row && row.usd) || 0) * 100) / 100,
            // What we ACTUALLY took, in micro-USDC, not what the rate says we
            // were owed: an order the creator was paid in full records zero,
            // and a refunded one is not counted here at all.
            fee: (row && row.fee) || 0,
          };
        };

        // A bundle's money sits on its own row, and the sessions redeemed out
        // of it are written at zero so the same sale is not counted twice --
        // which is also why leaving bundles out here loses a creator's largest
        // sales entirely rather than merely understating them. Redeemed rows
        // never get a paid_at, so they cannot be counted a second time.
        const wishlist = async function () {
          const row = await env.DB.prepare(
            'SELECT COUNT(*) AS n, COALESCE(SUM(fee_cents), 0) AS cents FROM wishlist_claims ' +
            "WHERE site_slug = ? AND status = 'paid' AND updated_at >= ? AND updated_at < ?"
          ).bind(site, from, span.to).first();
          // The goods are SP3ND's money, not the creator's. Only the fee is
          // theirs, so only the fee is income.
          return { count: (row && row.n) || 0, usd: Math.round((row && row.cents) || 0) / 100 };
        };

        const [bookings, bundles, ads, gifts] = await Promise.all([
          money('bookings'), money('bundles'), money('banner_bookings'), wishlist(),
        ]);

        const total = Math.round(
          (bookings.usd + bundles.usd + ads.usd + gifts.usd) * 100) / 100;
        // A basket is paid by one transaction and its share is written on the
        // basket row, while the lines it paid for are what the figures above
        // count. Read it from cart_groups so it is counted once and only once.
        const cartFee = await env.DB.prepare(
          'SELECT COALESCE(SUM(fee_taken), 0) AS fee FROM cart_groups ' +
          "WHERE site_slug = ? AND status IN ('paid', 'confirmed') " +
          'AND paid_at IS NOT NULL AND paid_at >= ? AND paid_at < ?'
        ).bind(site, from, span.to).first();
        // What we have written down as owed back on this storefront's refunded
        // basket lines. A basket settles as 'paid' even when one of its lines
        // could not be honoured, so its fee_taken still counts the whole
        // basket -- our share of the refunded lines has to come off, or this
        // figure claims money that is on its way back to the buyer.
        // Only basket lines, and only baskets that still count as paid above.
        // A single order that ends as 'refund' never entered the sums at all
        // -- its fee_taken is not in them -- so taking its debt off as well
        // charged the refund to the creator a second time.
        //
        // Dated by the BASKET's payment, not by when the debt was written: a
        // basket paid at the end of one month and repaired in the next had its
        // charge in one month and its credit in the other.
        const givenBack = await env.DB.prepare(
          'SELECT COALESCE(SUM(r.usdc), 0) AS n FROM refunds_owed r ' +
          'JOIN cart_groups g ON g.ref = r.group_ref ' +
          "WHERE r.group_ref IS NOT NULL AND g.site_slug = ? AND g.status IN ('paid', 'confirmed') " +
          'AND g.paid_at IS NOT NULL AND g.paid_at >= ? AND g.paid_at < ?'
        ).bind(site, from, span.to).first();
        // Shown in dollars, floored at the cent the same way the charge is.
        // Never below zero: a debt recorded just after a month's edge would
        // otherwise read as us owing the creator money.
        const tookUnits = Math.max(0, bookings.fee + bundles.fee + ads.fee +
          ((cartFee && cartFee.fee) || 0) - ((givenBack && givenBack.n) || 0));
        const lines = [
          { id: 'bookings', name: 'Bookings', usd: bookings.usd, count: bookings.count,
            unit: bookings.count === 1 ? 'booking' : 'bookings' },
          { id: 'bundles', name: 'Bundles', usd: bundles.usd, count: bundles.count,
            unit: bundles.count === 1 ? 'bundle' : 'bundles' },
          { id: 'ads', name: 'Ad slot', usd: ads.usd, count: ads.count,
            unit: ads.count === 1 ? 'run' : 'runs' },
          { id: 'gifts', name: 'Wishlist fees', usd: gifts.usd, count: gifts.count,
            unit: gifts.count === 1 ? 'gift' : 'gifts' },
        ];

        return json(request, env, {
          month: month, tz: tz, total: total,
          payments: bookings.count + bundles.count + ads.count + gifts.count,
          lines: lines,
          // Set only when this month is cut short by a handover, so the page
          // can say whose the rest of it was instead of looking wrong.
          ownedSince: partial ? ownedSince : null,
          // The real figure, summed from what each settled order recorded,
          // not from the rate: an order whose split did not arrive records
          // nothing, and a refunded one is not counted at all.
          ourCut: Math.round(tookUnits / 10000) / 100,
          // Each one says why, because "not shown" and "nothing earned" look
          // identical on a page and mean opposite things.
          notCounted: [
            { id: 'swaps', why: 'already in your wallet' },
            // Taken inside the cleanup transaction and never written down, so
            // the creator has it and nothing here can total it -- the same
            // shape of gap as the swap share.
            { id: 'cleanup', why: 'already in your wallet' },
          ],
        });
      }

      if (path === '/api/site/attention' && request.method === 'GET') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const site = siteOf(url, null);
        if (!site) return json(request, env, { error: 'which site?' }, 400);
        // ownsSite, not payeeFor: a wallet that only receives money has no
        // business reading who asked this creator what.
        if (!await ownsSite(env, site, wallet)) {
          return json(request, env, { error: 'no site of yours by that name' }, 404);
        }
        const now = Date.now();
        const rows = await env.DB.prepare(
          'SELECT ref, type_id, mode, status, starts_at, total_usd, name, contact, brief, ' +
          'created_at, time_confirmed_at ' +
          'FROM bookings WHERE site_slug = ? AND handled_at IS NULL ' +
          // Names and messages given to the last owner are not handed to
          // somebody who took the site over.
          'AND created_at >= COALESCE((SELECT taken_over_at FROM sites WHERE slug = ?), 0) AND (' +
          // asked a question, no answer yet
          "  status = 'enquiry'" +
          // paid for work and waiting for it
          "  OR (mode = 'async' AND status IN ('paid', 'confirmed'))" +
          // a time somebody has paid for that nobody has agreed to yet. A
          // booking is never refused for clashing with another, so the time is
          // the customer's choice until the creator says it stands -- which
          // makes every unconfirmed one a person waiting, however far off.
          "  OR (mode = 'slot' AND status IN ('paid', 'confirmed') AND starts_at > ? " +
          '      AND time_confirmed_at IS NULL)' +
          // an hour that is nearly here
          "  OR (mode = 'slot' AND status IN ('paid', 'confirmed') AND starts_at > ? AND starts_at < ?)" +
          ') ORDER BY COALESCE(starts_at, created_at) LIMIT 50'
        ).bind(site, site, now, now, now + ATTENTION_SOON_MS).all();

        const names = {};
        for (const t of await serviceCard(env, site, true)) names[t.id] = t.name;
        const items = ((rows && rows.results) || []).map(function (r) {
          // One row, one job. A time that is both unconfirmed and two days
          // away is listed as the confirming, because that is what has to
          // happen first; the reminder is what is left once it is agreed.
          let kind = 'soon';
          if (r.status === 'enquiry') kind = 'enquiry';
          else if (r.mode === 'async') kind = 'work';
          else if (!r.time_confirmed_at) kind = 'confirm';
          return {
            ref: r.ref, kind: kind,
            service: names[r.type_id] || r.type_id,
            who: r.name || null,
            // How to actually answer them. Owner-only, like everything here:
            // a creator who can see that somebody is waiting but cannot reach
            // them has been told about a problem and handed no way to fix it.
            contact: r.contact || null,
            brief: r.brief || null,
            startsAt: r.starts_at || null,
            waitingSince: r.created_at,
            paid: r.status === 'enquiry' ? null : r.total_usd,
          };
        });

        // Their own till being off is the one piece of site state that belongs
        // here: it has no deadline, but every hour it stays on is an hour they
        // are not being paid, and it is the easiest thing to set and forget.
        const row = await env.DB.prepare(
          'SELECT payments_paused_at, payee_refused_at FROM sites WHERE slug = ?'
        ).bind(site).first();
        const change = await env.DB.prepare(
          'SELECT new_wallet, effective_at, held_at FROM payout_changes WHERE site_slug = ? ' +
          'AND applied_at IS NULL AND cancelled_at IS NULL LIMIT 1'
        ).bind(site).first();

        return json(request, env, {
          items: items,
          paymentsPaused: !!(row && row.payments_paused_at),
          payoutDisputed: !!(row && row.payee_refused_at),
          payoutChange: change
            ? { to: change.new_wallet, effectiveAt: change.held_at ? null : change.effective_at,
                held: !!change.held_at }
            : null,
          // Named so the page can say what it is not showing rather than
          // leaving a creator to assume nothing is waiting.
        });
      }

      // Marking one dealt with. The only way anything leaves the list above.
      // Agreeing the time with the customer.
      //
      // Separate from marking a thing dealt with, because they happen months
      // apart and mean different things: this says the hour is going ahead,
      // and the reminder two days before it is still to come.
      //
      // It sends nothing to anybody. Nothing here can email a customer yet, so
      // this records that the creator has agreed the time by their own means,
      // and the page says so rather than letting a button imply a message was
      // sent that never was.
      if (path === '/api/site/attention/confirm' && request.method === 'POST') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body);
        if (!site) return json(request, env, { error: 'which site?' }, 400);
        if (!await ownsSite(env, site, wallet)) {
          return json(request, env, { error: 'no site of yours by that name' }, 404);
        }
        const ref = typeof body.ref === 'string' ? body.ref : '';
        if (!ref) return json(request, env, { error: 'which one?' }, 400);
        const undo = body.undo === true;
        const stmt = env.DB.prepare(
          undo
            ? 'UPDATE bookings SET time_confirmed_at = NULL WHERE ref = ? AND site_slug = ? ' +
              "AND mode = 'slot' AND time_confirmed_at IS NOT NULL"
            : 'UPDATE bookings SET time_confirmed_at = ? WHERE ref = ? AND site_slug = ? ' +
              "AND mode = 'slot' AND time_confirmed_at IS NULL"
        );
        const args = undo ? [ref, site] : [Date.now(), ref, site];
        const hit = await stmt.bind.apply(stmt, args).run();
        if (hit.meta.changes !== 1) {
          return json(request, env, { error: 'nothing of yours by that reference' }, 404);
        }
        return json(request, env, { ok: true });
      }

      if (path === '/api/site/attention/done' && request.method === 'POST') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body);
        if (!site) return json(request, env, { error: 'which site?' }, 400);
        if (!await ownsSite(env, site, wallet)) {
          return json(request, env, { error: 'no site of yours by that name' }, 404);
        }
        const ref = typeof body.ref === 'string' ? body.ref : '';
        if (!ref) return json(request, env, { error: 'which one?' }, 400);
        // Scoped to the site as well as the ref: a ref from somebody else's
        // storefront must not be markable from this one.
        // Reversible, and reversible by an endpoint rather than by a comment
        // claiming so. This marks a creator's own note to themselves, not the
        // booking's state, and nobody is paid or refunded either way, so
        // getting it wrong should cost a click and not a support message.
        //
        // The statement is held in a variable: .bind.apply(null, ...) would
        // call bind with the wrong `this` and bind a different statement.
        const undo = body.undo === true;
        const stmt = env.DB.prepare(
          undo
            ? 'UPDATE bookings SET handled_at = NULL WHERE ref = ? AND site_slug = ? ' +
              'AND handled_at IS NOT NULL'
            : 'UPDATE bookings SET handled_at = ? WHERE ref = ? AND site_slug = ? ' +
              'AND handled_at IS NULL'
        );
        const args = undo ? [ref, site] : [Date.now(), ref, site];
        const hit = await stmt.bind.apply(stmt, args).run();
        if (hit.meta.changes !== 1) {
          return json(request, env, { error: 'nothing of yours by that reference' }, 404);
        }
        return json(request, env, { ok: true });
      }

      if (path === '/api/site/pause' && request.method === 'POST') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body);
        if (!site) return json(request, env, { error: 'which site?' }, 400);
        if (!await ownsSite(env, site, wallet)) {
          return json(request, env, { error: 'no site of yours by that name' }, 404);
        }
        const paused = body.paused === true;
        const at = paused ? Date.now() : null;
        await env.DB.prepare('UPDATE sites SET payments_paused_at = ? WHERE slug = ? AND wallet = ?')
          .bind(at, site, wallet).run();
        await alert(env, (paused ? '⏸ Payments paused — ' : '▶️ Payments resumed — ') + site);
        // Orders already quoted are untouched on purpose: each one settles to
        // the address it was shown, and refusing them now would take money
        // somebody has already sent and give them nothing for it.
        return json(request, env, { ok: true, paused: paused });
      }

      // Stopping a waiting change. A session is enough on purpose: somebody
      // racing to stop their income being redirected should not be made to
      // find a signing flow first, and cancelling can only ever leave things
      // as they already are.
      if (path === '/api/site/payee/cancel' && request.method === 'POST') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body);
        if (!site) return json(request, env, { error: 'which site?' }, 400);
        const row = await env.DB.prepare('SELECT wallet, payout_wallet FROM sites WHERE slug = ?')
          .bind(site).first();
        // The owner, or whoever is being paid today and stands to lose it.
        if (!row || (wallet !== row.wallet && wallet !== row.payout_wallet)) {
          return json(request, env, { error: 'not yours to cancel' }, 403);
        }
        const change = await pendingPayoutChange(env, site);
        if (!change) return json(request, env, { error: 'nothing is waiting' }, 404);
        // Every waiting change, not the one this read happened to return.
        // The index allows only one, but cancelling by id would silently
        // leave a second running if that ever stopped being true, and this
        // is the button somebody presses to stop their income moving.
        const stopped = await env.DB.prepare(
          'UPDATE payout_changes SET cancelled_at = ? WHERE site_slug = ? ' +
          'AND applied_at IS NULL AND cancelled_at IS NULL'
        ).bind(Date.now(), site).run();
        if (stopped.meta.changes < 1) {
          return json(request, env, { error: 'it already went through' }, 409);
        }
        // Remember a payout wallet stopping its own replacement. If the owner
        // asks again, that next request is held for a person rather than
        // applied, because repeating yourself should not decide who is honest.
        if (wallet === row.payout_wallet && change.requested_by === row.wallet) {
          await env.DB.prepare('UPDATE sites SET payee_refused_at = ? WHERE slug = ?')
            .bind(Date.now(), site).run();
        }
        await alert(env, '🛑 Payout change cancelled — ' + site + '\nby ' + wallet);
        return json(request, env, { ok: true });
      }

      // Moving where a creator is paid. Two steps, because two different
      // wallets have to sign the same words.
      //
      // A live session is deliberately not enough on its own: a stolen login
      // would otherwise redirect every future payment a site takes. The old
      // wallet authorises the move; the new one proves it exists and somebody
      // holds it, which also catches a mistyped address before a creator's
      // whole income goes somewhere nobody can open.
      if (path === '/api/site/payout/start' && request.method === 'POST') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body);
        if (!site) return json(request, env, { error: 'which site?' }, 400);
        const row = await env.DB.prepare('SELECT wallet FROM sites WHERE slug = ? AND wallet = ?')
          .bind(site, wallet).first();
        if (!row) return json(request, env, { error: 'no site of yours by that name' }, 404);

        const next = String(body.newWallet || '').trim();
        if (!canSign(next)) {
          return json(request, env, { error: 'that is not a wallet address that can sign for itself' }, 400);
        }
        if (next === wallet) {
          return json(request, env, { error: 'that is already where this site is paid' }, 400);
        }
        const outstanding = await unpricedRowsFor(env, site);
        if (outstanding > 0) {
          return json(request, env, {
            error: 'somebody is part-way through paying this site. ' + outstanding +
              (outstanding === 1 ? ' order is' : ' orders are') + ' still on a payment screen — they finish or ' +
              'lapse within ' + HOLD_MINUTES + ' minutes, then this can go ahead.',
            outstanding: outstanding
          }, 409);
        }

        const nonce = randomToken();
        const expires = Date.now() + PAYOUT_NONCE_TTL_MS;
        await env.DB.prepare(
          'INSERT INTO payout_nonces (nonce, site_slug, old_wallet, new_wallet, expires) VALUES (?, ?, ?, ?, ?)'
        ).bind(nonce, site, wallet, next, expires).run();
        return json(request, env, {
          nonce: nonce,
          expires: expires,
          // Both wallets sign this exact text.
          message: payoutChangeMessage(site, wallet, next, nonce, expires)
        });
      }

      if (path === '/api/site/payout' && request.method === 'POST') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const body = await request.json().catch(function () { return {}; });
        const nonce = String(body.nonce || '').trim();
        const fromSig = String(body.oldSignature || '').trim();
        const toSig = String(body.newSignature || '').trim();
        if (!nonce || !fromSig || !toSig) {
          return json(request, env, { error: 'both wallets have to sign' }, 400);
        }
        // Its own table, so a request raised to move the money is not here to
        // be found either. The two cannot be confused without a schema change.
        const pending = await env.DB.prepare('SELECT * FROM payout_nonces WHERE nonce = ?').bind(nonce).first();
        if (!pending || pending.used_at || pending.expires < Date.now()) {
          return json(request, env, { error: 'that request has expired — start again' }, 401);
        }
        // Not the boundary -- the signature below is, and the ownership query
        // under it binds the session's own wallet. This turns "did not sign
        // this" into a sentence that says what actually went wrong when
        // somebody finishes a request started from another wallet.
        if (pending.old_wallet !== wallet) {
          return json(request, env, { error: 'that request was started by a different wallet' }, 403);
        }
        const site = await env.DB.prepare('SELECT wallet FROM sites WHERE slug = ? AND wallet = ?')
          .bind(pending.site_slug, wallet).first();
        if (!site) return json(request, env, { error: 'no site of yours by that name' }, 404);

        const msg = payoutChangeMessage(pending.site_slug, pending.old_wallet, pending.new_wallet,
          nonce, pending.expires);
        let fromOk = false, toOk = false;
        try { fromOk = await verifySignature(pending.old_wallet, msg, fromSig); } catch (e) { fromOk = false; }
        try { toOk = await verifySignature(pending.new_wallet, msg, toSig); } catch (e) { toOk = false; }
        if (!fromOk) return json(request, env, { error: 'the wallet being paid today did not sign this' }, 401);
        if (!toOk) return json(request, env, { error: 'the new wallet did not sign this' }, 401);

        // Checked again here, not just at the start: a customer can have begun
        // paying in the minutes between.
        const outstanding = await unpricedRowsFor(env, pending.site_slug);
        if (outstanding > 0) {
          return json(request, env, {
            error: 'somebody started paying while you were signing. Try again shortly.',
            outstanding: outstanding
          }, 409);
        }

        // Spend the nonce in the same statement that moves the wallet, so a
        // replay cannot land twice even if two arrive together.
        const spent = await env.DB.prepare(
          'UPDATE payout_nonces SET used_at = ? WHERE nonce = ? AND used_at IS NULL'
        ).bind(Date.now(), nonce).run();
        if (spent.meta.changes !== 1) {
          return json(request, env, { error: 'that request has already been used' }, 409);
        }
        // Bound to the wallet this request was signed against, so it moves the
        // site only if it is still where it was when the words were signed.
        // Checking the result is not belt-and-braces: two requests signed from
        // the same wallet spend different nonces, so both get this far, and the
        // loser would otherwise be told its address won and I would be sent an
        // alert naming a wallet the site is not paid at.
        // payout_wallet is deliberately untouched: handing the site over does
        // not move where it is paid, and a creator who has named a separate
        // payout wallet keeps it. owner_changed_at is written so a payout
        // change cannot follow this within the day -- a stolen owner wallet
        // must not be able to redirect the money as its next step.
        const moved = await env.DB.prepare(
          'UPDATE sites SET wallet = ?, owner_changed_at = ? WHERE slug = ? AND wallet = ?'
        ).bind(pending.new_wallet, Date.now(), pending.site_slug, pending.old_wallet).run();
        if (moved.meta.changes !== 1) {
          return json(request, env, {
            error: 'where this site is paid changed while you were signing — check it, then start again'
          }, 409);
        }
        // Any other request for this site was signed against a wallet that has
        // just stopped being the one being paid, so it could never succeed now.
        // Spending them says so immediately, instead of leaving a signature
        // lying around that reads as live until somebody tries it.
        await env.DB.prepare(
          'UPDATE payout_nonces SET used_at = ? WHERE site_slug = ? AND used_at IS NULL'
        ).bind(Date.now(), pending.site_slug).run();
        // And anything in flight about where the money goes. A change the old
        // owner signed would otherwise come into effect a day after the sale
        // and send the new owner's income to the seller.
        await clearPayoutRequests(env, pending.site_slug);
        await alert(env, '🔑 Payout wallet changed — ' + pending.site_slug +
          '\n' + pending.old_wallet + ' → ' + pending.new_wallet);
        return json(request, env, { ok: true, wallet: pending.new_wallet });
      }

      // When a creator is open. Until this is set, a service that needs a
      // time offers none -- see siteHours.
      if (path === '/api/site/hours' && request.method === 'POST') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body);
        if (!site) return json(request, env, { error: 'which site?' }, 400);
        if (!await ownsSite(env, site, wallet)) {
          return json(request, env, { error: 'no site of yours by that name' }, 404);
        }
        const bad = hoursProblem(body);
        if (bad) return json(request, env, { error: bad }, 400);
        const days = body.days.map(Number).filter(function (d, i, a) { return a.indexOf(d) === i; }).sort();
        await env.DB.prepare(
          'UPDATE sites SET hours_tz = ?, hours_open = ?, hours_close = ?, hours_days = ? ' +
          'WHERE slug = ? AND wallet = ?'
        ).bind(String(body.tz).trim(), Math.round(Number(body.open)), Math.round(Number(body.close)),
          JSON.stringify(days), site, wallet).run();
        return json(request, env, { ok: true });
      }

      // A creator's rate card, as the creator sees it. The public read at
      // /api/booking/types shows only what is switched on; this shows
      // everything they have, so the dashboard can switch one back on.
      if (path === '/api/site/services' && request.method === 'GET') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const site = siteOf(url, null);
        if (!site) return json(request, env, { error: 'which site?' }, 400);
        if (!await ownsSite(env, site, wallet)) {
          return json(request, env, { error: 'no site of yours by that name' }, 404);
        }
        const got = await env.DB.prepare(
          'SELECT ref, name, mode, minutes, price_usd, blurb, includes, active, sort ' +
          'FROM site_services WHERE site_slug = ? ORDER BY sort, created_at'
        ).bind(site).all();
        return json(request, env, {
          services: (got.results || []).map(function (r) {
            return Object.assign(serviceShape(r), { active: !!r.active, sort: r.sort });
          })
        });
      }

      // Add a service or change one, by its short name. One endpoint rather
      // than two: to the creator it is the same form either way, and a
      // separate "add" would be a second place for the same rules to drift.
      if (path === '/api/site/services' && request.method === 'POST') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body);
        if (!site) return json(request, env, { error: 'which site?' }, 400);
        if (!await ownsSite(env, site, wallet)) {
          return json(request, env, { error: 'no site of yours by that name' }, 404);
        }

        const bad = serviceProblem(body);
        if (bad) return json(request, env, { error: bad }, 400);

        const ref = String(body.ref).trim().toLowerCase();
        const existing = await env.DB.prepare(
          'SELECT id FROM site_services WHERE site_slug = ? AND ref = ?'
        ).bind(site, ref).first();
        if (!existing) {
          const count = await env.DB.prepare(
            'SELECT COUNT(*) AS n FROM site_services WHERE site_slug = ?'
          ).bind(site).first();
          if (count && count.n >= SERVICE_MAX_PER_SITE) {
            return json(request, env, { error: 'that is as many services as one site can list' }, 400);
          }
        }

        const now = Date.now();
        const price = body.mode === 'enquiry' ? 0 : Number(body.price);
        const minutes = body.mode === 'slot' ? Math.round(Number(body.minutes)) : 60;
        const includes = JSON.stringify(
          (Array.isArray(body.includes) ? body.includes : [])
            .slice(0, 20)
            .map(function (x) { return String(x).trim().slice(0, 120); })
            .filter(Boolean)
        );
        const row = [
          site, ref,
          String(body.name).trim().slice(0, 80),
          body.mode, minutes, price,
          String(body.blurb || '').trim().slice(0, 600) || null,
          includes,
          body.active === false ? 0 : 1,
          Math.max(0, Math.min(999, Math.round(Number(body.sort) || 0)))
        ];

        if (existing) {
          await env.DB.prepare(
            'UPDATE site_services SET name = ?, mode = ?, minutes = ?, price_usd = ?, blurb = ?, ' +
            'includes = ?, active = ?, sort = ?, updated_at = ? WHERE site_slug = ? AND ref = ?'
          ).bind(row[2], row[3], row[4], row[5], row[6], row[7], row[8], row[9], now, site, ref).run();
        } else {
          await env.DB.prepare(
            'INSERT INTO site_services (id, site_slug, ref, name, mode, minutes, price_usd, blurb, ' +
            'includes, active, sort, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
          ).bind(newId('svc'), row[0], row[1], row[2], row[3], row[4], row[5], row[6], row[7], row[8], row[9], now, now).run();
        }
        return json(request, env, { ok: true, ref: ref, added: !existing });
      }

      // Taking a service off the card does not delete it: bookings already
      // sold refer to it by name, and a refund or a calendar entry still has
      // to be able to say what was bought.
      if (path === '/api/site/services/remove' && request.method === 'POST') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body);
        const ref = String(body.ref || '').trim().toLowerCase();
        if (!site || !ref) return json(request, env, { error: 'which service?' }, 400);
        if (!await ownsSite(env, site, wallet)) {
          return json(request, env, { error: 'no site of yours by that name' }, 404);
        }
        const done = await env.DB.prepare(
          'UPDATE site_services SET active = 0, updated_at = ? WHERE site_slug = ? AND ref = ? AND active = 1'
        ).bind(Date.now(), site, ref).run();
        if (done.meta.changes !== 1) return json(request, env, { error: 'no service of yours by that name' }, 404);
        return json(request, env, { ok: true });
      }

      // A creator's shop, as the creator sees it: everything, including what
      // they have taken down.
      if (path === '/api/site/products' && request.method === 'GET') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const site = siteOf(url, null);
        if (!site) return json(request, env, { error: 'which site?' }, 400);
        if (!await ownsSite(env, site, wallet)) {
          return json(request, env, { error: 'no site of yours by that name' }, 404);
        }
        const got = await env.DB.prepare(
          'SELECT ref, name, price_usdc, url, image, quantity, sold, active, sort ' +
          'FROM site_products WHERE site_slug = ? ORDER BY sort, created_at'
        ).bind(site).all();
        return json(request, env, {
          products: (got.results || []).map(function (r) {
            return {
              ref: r.ref, name: r.name, priceUsdc: r.price_usdc,
              url: r.url || null, image: r.image || null,
              quantity: r.quantity === null || r.quantity === undefined ? null : Number(r.quantity),
              sold: Number(r.sold) || 0,
              active: !!r.active, sort: r.sort
            };
          })
        });
      }

      if (path === '/api/site/products' && request.method === 'POST') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body);
        if (!site) return json(request, env, { error: 'which site?' }, 400);
        if (!await ownsSite(env, site, wallet)) {
          return json(request, env, { error: 'no site of yours by that name' }, 404);
        }

        const bad = productProblem(body);
        if (bad) return json(request, env, { error: bad }, 400);

        const ref = String(body.ref).trim().toLowerCase();
        const existing = await env.DB.prepare(
          'SELECT id FROM site_products WHERE site_slug = ? AND ref = ?'
        ).bind(site, ref).first();
        if (!existing) {
          const count = await env.DB.prepare(
            'SELECT COUNT(*) AS n FROM site_products WHERE site_slug = ?'
          ).bind(site).first();
          if (count && count.n >= PRODUCT_MAX_PER_SITE) {
            return json(request, env, { error: 'that is as many things as one shop can list' }, 400);
          }
        }

        const now = Date.now();
        const name = String(body.name).trim().slice(0, 80);
        const price = Math.round(Number(body.price) * 100) / 100;
        const link = body.url ? String(body.url).trim().slice(0, 400) : null;
        const image = String(body.image || '').trim() || null;
        const qty = (body.quantity === undefined || body.quantity === null || body.quantity === '')
          ? null : Math.round(Number(body.quantity));
        const active = body.active === false ? 0 : 1;
        const sort = Math.max(0, Math.min(999, Math.round(Number(body.sort) || 0)));

        if (existing) {
          // `sold` is deliberately not settable: it is a count of what has
          // happened, not a field.
          await env.DB.prepare(
            'UPDATE site_products SET name = ?, price_usdc = ?, url = ?, image = ?, quantity = ?, ' +
            'active = ?, sort = ?, updated_at = ? WHERE site_slug = ? AND ref = ?'
          ).bind(name, price, link, image, qty, active, sort, now, site, ref).run();
        } else {
          await env.DB.prepare(
            'INSERT INTO site_products (id, site_slug, ref, name, price_usdc, url, image, quantity, ' +
            'sold, active, sort, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)'
          ).bind(newId('prd'), site, ref, name, price, link, image, qty, active, sort, now, now).run();
        }
        return json(request, env, { ok: true, ref: ref, added: !existing });
      }

      if (path === '/api/site/products/remove' && request.method === 'POST') {
        const wallet = await getSession(request, env);
        if (!wallet) return json(request, env, { error: 'sign in first', signIn: true }, 401);
        const body = await request.json().catch(function () { return {}; });
        const site = siteOf(url, body);
        const ref = String(body.ref || '').trim().toLowerCase();
        if (!site || !ref) return json(request, env, { error: 'which thing?' }, 400);
        if (!await ownsSite(env, site, wallet)) {
          return json(request, env, { error: 'no site of yours by that name' }, 404);
        }
        const done = await env.DB.prepare(
          'UPDATE site_products SET active = 0, updated_at = ? WHERE site_slug = ? AND ref = ? AND active = 1'
        ).bind(Date.now(), site, ref).run();
        if (done.meta.changes !== 1) return json(request, env, { error: 'nothing of yours by that name' }, 404);
        return json(request, env, { ok: true });
      }

      // ── Reflect: USDC in, yield-bearing USDC+ back ──────────────────────
      //
      // Their REST API builds the transaction and we hand it to the wallet to
      // sign — the same shape the swap uses with Jupiter. The SDK was not an
      // option: it will not bundle for a browser, and it arrives with three
      // lending-protocol SDKs and 27 high-severity advisories.
      //
      // The key lives here and only here. Writes need it, and a key in the
      // page would be readable by anyone who opened the source.
      if (path === '/api/onramp/moonpay' && request.method === 'GET') {
        if (await rateLimited(request, env, path, null)) return tooMany(request, env);
        const p = url.searchParams;
        const r = await moonpayLink(env, { wallet: p.get('wallet'), currency: p.get('currency'), amount: p.get('amount'), back: p.get('back') });
        return json(request, env, r.body, r.status);
      }

      if (path === '/api/reflect/apy' && request.method === 'GET') {
        // Reflect's history says its units ("_bps"); their live /stablecoin/apy
        // does not, and on 2026-12-11 it answered 737.48 for a 7.37% rate
        // while its docs promise a percentage, so the page showed 737.48%.
        // A week's average, because the daily rate swings (3.5% to 11% that
        // same week) and a saver deciding should not see one day's spike.
        const r = await reflect(env, 'GET',
          '/stablecoin/' + REFLECT_INDEX + '/apy/historical?days=' + SAVINGS_APY_DAYS);
        const week = r.ok ? savingsApyFromHistory(r.body.data) : null;
        if (week) {
          return json(request, env, { apy: week.apy, at: week.at, days: SAVINGS_APY_DAYS });
        }
        // Theirs is absent. Ours is derived from what the token has actually
        // redeemed for over time, which is the same thing measured directly
        // rather than taken on trust — so it is said to be ours.
        const own = await derivedSavingsApy(env).catch(function () { return null; });
        if (own) {
          return json(request, env,
            { apy: own.apy, at: new Date(own.to).toISOString(), measured: true,
              since: own.from, readings: own.readings });
        }
        // Nobody has published a rate is an answer, not a failure: a 200
        // with no number, so the page says so and the browser does not log
        // an error on every visit. Only a real fault upstream is an error.
        if (r.ok || r.status === 404) return json(request, env, { apy: null, published: false });
        return json(request, env, { error: r.error }, r.status);
      }

      if (path === '/api/reflect/rates' && request.method === 'GET') {
        const cache = caches.default;
        const key = new Request('https://reflect-rates.cache/' + BUILD);
        const hit = await cache.match(key);
        if (hit) return json(request, env, await hit.json());
        const r = await reflect(env, 'GET',
          '/stablecoin/' + REFLECT_INDEX + '/apy/historical?days=' + SAVINGS_CHART_DAYS);
        if (!r.ok) return json(request, env, { error: r.error }, r.status);
        const body = { points: savingsRatesFromHistory(r.body.data, Date.now()) };
        ctx.waitUntil(cache.put(key, new Response(JSON.stringify(body), {
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' }
        })));
        return json(request, env, body);
      }

      if (path === '/api/reflect/quote' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const side = body.side === 'redeem' ? 'redeem' : 'mint';
        const amount = reflectAmount(body.amount);
        if (amount === null) return json(request, env, { error: 'that is not an amount' }, 400);

        const r = await reflect(env, 'POST', '/stablecoin/quote/' + side,
          { stablecoinIndex: REFLECT_INDEX, depositAmount: amount });
        if (!r.ok) return json(request, env, { error: r.error }, r.status);
        return json(request, env, { side: side, inAmount: amount, outAmount: r.body.data });
      }

      if ((path === '/api/reflect/deposit' || path === '/api/reflect/withdraw') &&
          request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const wallet = String(body.wallet || '').trim();
        const amount = reflectAmount(body.amount);
        if (!isWallet(wallet)) return json(request, env, { error: 'connect a wallet first' }, 400);
        if (amount === null) return json(request, env, { error: 'that is not an amount' }, 400);

        // The least they will accept. Absent, the protocol decides, and the
        // person signing has no floor at all.
        const floor = body.minReceived === undefined || body.minReceived === null
          ? null : reflectAmount(body.minReceived);
        if (body.minReceived !== undefined && body.minReceived !== null && floor === null) {
          return json(request, env, { error: 'that is not an amount' }, 400);
        }

        const out = { stablecoinIndex: REFLECT_INDEX, depositAmount: amount, signer: wallet };
        if (floor !== null) out.minimumReceived = floor;

        const r = await reflect(env, 'POST',
          path.endsWith('deposit') ? '/stablecoin/mint' : '/stablecoin/burn', out);
        if (!r.ok) return json(request, env, { error: r.error }, r.status);

        const tx = r.body.data && r.body.data.transaction;
        if (typeof tx !== 'string' || !tx) {
          return json(request, env, { error: 'no transaction came back' }, 502);
        }
        return json(request, env, { transaction: tx, wallet: wallet, amount: amount });
      }

      // What somebody did, so they can look back at it. Never the source of a
      // balance — that is read from the chain, where it cannot be wrong.
      if (path === '/api/reflect/record' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const wallet = String(body.wallet || '').trim();
        const signature = String(body.signature || '').trim();
        const side = body.side === 'out' ? 'out' : 'in';
        const amount = Number(body.amount);
        if (!isWallet(wallet)) return json(request, env, { error: 'connect a wallet first' }, 400);
        // A signature is base58 and about this long. Anything else is not one,
        // and this row is read back to a person as a link to an explorer.
        if (!/^[1-9A-HJ-NP-Za-km-z]{64,96}$/.test(signature)) {
          return json(request, env, { error: 'that is not a signature' }, 400);
        }
        // The same ceiling a deposit has. Without one, 1e99 went in happily and
        // came back out as somebody's history.
        if (!Number.isFinite(amount) || amount <= 0 || amount > REFLECT_MAX / 1000000) {
          return json(request, env, { error: 'that is not an amount' }, 400);
        }
        // And the transaction has to be theirs. The wallet and the signature
        // both arrive from whoever is posting, so taking them on trust let
        // anyone write rows into anyone's history.
        const tx = await signedBy(env, signature, wallet);
        if (!tx) {
          return json(request, env, { error: 'that transaction is not yours' }, 403);
        }
        // Security fix 2026-10-29 (L11): any transaction of theirs used to do,
        // with any amount and either direction. The USDC their wallet actually
        // paid in (or got back) has to match what is being written down. A
        // withdrawal returns a little more than went in, so it may be larger.
        const moved = usdcMovedFor(tx, wallet);
        const fits = side === 'in'
          ? (-moved >= amount * 0.99 && -moved <= amount * 1.01)
          : (moved >= amount * 0.99 && moved <= amount * 2);
        if (!fits) {
          return json(request, env, { error: 'that transaction did not move that much USDC' }, 400);
        }
        // The signature is the key, so a page that retries cannot write twice.
        await env.DB.prepare(
          'INSERT INTO savings (signature, wallet, side, amount, ts) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING'
        ).bind(signature, wallet, side, amount, Date.now()).run();
        return json(request, env, { ok: true });
      }

      if (path === '/api/reflect/history' && request.method === 'GET') {
        const wallet = String(url.searchParams.get('wallet') || '').trim();
        if (!isWallet(wallet)) return json(request, env, { rows: [] });
        const rows = await env.DB.prepare(
          'SELECT signature, side, amount, ts FROM savings WHERE wallet = ? ORDER BY ts DESC LIMIT 20'
        ).bind(wallet).all();
        return json(request, env, { rows: rows.results || [] });
      }

      if (path === '/api/launch/features' && request.method === 'GET') {
        return json(request, env, {
          features: LAUNCH_FEATURES,
          socials: LAUNCH_SOCIALS,
          fonts: BRAND_FONTS,
          avatarMaxBytes: AVATAR_MAX_BYTES,
          tokensLive: LAUNCH_TOKENS_LIVE,
          tokenMaxPct: LAUNCH_TOKEN_MAX_PCT,
          platformPct: LAUNCH_PLATFORM_PCT,
          root: env.LAUNCH_ROOT || 'solquicks.com'
        });
      }

      if (path === '/api/swap/tokens' && request.method === 'GET') {
        return json(request, env, { tokens: SWAP_TOKENS, feeBps: SWAP_FEE_BPS });
      }

      if (path === '/api/swap/quote' && request.method === 'GET') {
        const inputMint = url.searchParams.get('in');
        const outputMint = url.searchParams.get('out');
        const amount = url.searchParams.get('amount');
        const slippageParam = url.searchParams.get('slippage');
        const who = url.searchParams.get('wallet');
        if (!isWallet(inputMint) || !isWallet(outputMint)) {
          return swapError(request, env, 400, 'BAD_MINT', 'pick two tokens');
        }
        if (inputMint === outputMint) return swapError(request, env, 400, 'SAME_MINT', 'those are the same token');
        if (!/^[0-9]+$/.test(String(amount)) || Number(amount) <= 0) {
          return swapError(request, env, 400, 'BAD_AMOUNT', 'enter an amount');
        }
        const route = swapRouteOptions(url.searchParams);
        if (route.error) return swapError(request, env, 400, 'BAD_OPTION', route.error);
        // Started now so the account lookup runs alongside everything below
        // rather than after it. It cannot throw, so leaving early is harmless.
        const rentCheck = outputAccountRent(env, who, outputMint);

        // Slippage, the fee account and the holder check ask three different
        // services nothing to do with each other. Waiting for each in turn added
        // a third of a second to every keystroke.
        const auto = slippageParam === 'auto';
        // The fee account and the holder discount are decorations on a price.
        // Neither used to be caught, so when D1 was out of read quota on
        // 18-12-2026 perkTier rejected, Promise.all rejected with it, and a
        // connected wallet got no price at all — while a signed-out visitor,
        // who skips that lookup, still got one. A quote is the one thing this
        // page exists to show: these may degrade it, never deny it.
        // autoSlippageBps already catches its own.
        const UNKNOWN = Symbol('holder unknown');
        const [slippageBps, feeAccount, holderOrUnknown] = await Promise.all([
          auto ? autoSlippageBps(env, inputMint, outputMint)
               : Promise.resolve(Math.max(1, Math.min(5000, Number(slippageParam) || 50))),
          swapFeeFor(env, inputMint, outputMint).catch(function () { return null; }),
          isWallet(who) ? perkTier(env, who).catch(function () { return UNKNOWN; }) : Promise.resolve(null)
        ]);
        // A holder pays less, so charging the standard rate because the lookup
        // failed would overcharge the very people owed the discount. Take no
        // platform fee at all rather than the wrong one.
        const holder = holderOrUnknown === UNKNOWN ? null : holderOrUnknown;
        // On a creator's storefront the fee skips Jupiter and is charged in SOL
        // instead, so it can be split between the creator and us inside the
        // swapper's own transaction. Deliberately before `fee` is settled: a
        // fee account here would send the whole cut to us in the output token,
        // where it cannot be divided.
        const creator = await swapCreatorWallet(env, siteOf(url, null))
          .catch(function () { return null; });
        const creatorPayTo = creator ? creator.wallet : null;
        const creatorPaused = !!(creator && creator.paused);
        const creatorOurPct = creator ? creator.ourPct : 0;
        const fee = holderOrUnknown === UNKNOWN || creatorPayTo ? null : feeAccount;
        const feeBps = fee ? swapFeeBpsFor(holder) : 0;
        const q = new URLSearchParams({
          inputMint: inputMint, outputMint: outputMint,
          amount: String(amount), slippageBps: String(slippageBps)
        });
        if (fee) q.set('platformFeeBps', String(feeBps));
        for (const name in route.options) q.set(name, String(route.options[name]));

        const res = await jupFetch(env, '/swap/v1/quote?' + q.toString());
        if (!res.ok) {
          const body = await res.text();
          // the pair and size come too: "Invalid input" on its own says nothing
          // about which quote Jupiter refused
          await logError(env, 'swap.quote', res.status + ' ' + body.slice(0, 120) +
            ' [' + inputMint.slice(0, 6) + '→' + outputMint.slice(0, 6) + ' ' + amount + ' slip ' + slippageBps + ']');
          // Still rate limited after the retries. That is not the same thing as
          // there being no way to make this swap, and saying so sends people
          // off to find another site for a trade that would work in a second.
          // The code tells a refusal (Jupiter found no route: a 4xx) apart from
          // Jupiter itself failing (a 5xx), which the sentence never did.
          const busy = res.status === 429;
          return swapError(request, env, busy ? 429 : 502,
            busy ? 'UPSTREAM_BUSY' : res.status >= 500 ? 'UPSTREAM_ERROR' : 'NO_ROUTE',
            busy ? 'too many quotes at once — trying again in a moment' : 'no route for that pair right now',
            { retry: busy });
        }
        const quote = await res.json();
        if (quote.error) return swapError(request, env, 400, 'NO_ROUTE', String(quote.error));
        // Where the pair has no fee account the fee is taken in SOL instead,
        // and that rate depends on holder status too — so an unknown holder
        // waives this just as it waives the token fee, rather than quietly
        // charging a Moon Ranger the full rate.
        const fullFee = fee || holderOrUnknown === UNKNOWN
          ? 0
          : await solFeeLamports(env, quote, swapFeeBpsFor(holder));
        // What the creator's storefront earns of that, shown so the page can
        // say so rather than leaving it as an unexplained SOL charge.
        //
        // While the storefront is paused their share is not charged at all,
        // rather than charged and kept by us: the swapper pays our part and
        // no more. Pausing is a creator saying stop paying me, not a windfall.
        const cut = creatorPayTo ? splitLamports(fullFee, creatorOurPct) : { ours: fullFee, creator: 0 };
        const creatorCut = creatorPaused ? 0 : cut.creator;
        const feeLamports = cut.ours + creatorCut;
        const charged = fee || feeLamports > 0;
        // feeMint says which token the fee is really taken in: the quote always
        // prices it in the output token, even when it comes out of the input
        return json(request, env, {
          quote: quote,
          feeBps: charged ? swapFeeBpsFor(holder) : 0,
          fullFeeBps: charged ? SWAP_FEE_BPS : 0,
          feeLamports: feeLamports,
          holder: !!holder,
          tier: holder,
          feeMint: fee ? fee.mint : feeLamports ? SOL_MINT : null,
          creatorLamports: creatorCut,
          creatorSharePct: creatorCut ? 100 - creatorOurPct : 0,
          slippageBps: slippageBps,
          autoSlippage: auto,
          routeOptions: route.options,
          rent: await rentCheck
        });
      }

      if (path === '/api/swap/build' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const quote = body.quote;
        const user = body.user;
        if (!quote || typeof quote !== 'object' || !quote.inputMint) {
          return swapError(request, env, 400, 'BAD_QUOTE', 'missing quote or wallet');
        }
        if (!isWallet(user)) return swapError(request, env, 400, 'BAD_WALLET', 'missing quote or wallet');
        // Rebuild the fee account here rather than trusting the client with it.
        // Neither lookup used to be caught, so with D1 out of read quota the
        // quote now succeeds (see above) and this returned a 500: a price on
        // screen and a failure on Swap.
        const UNKNOWN_TIER = Symbol('holder unknown');
        const [feeAccount, tierOrUnknown, creator] = await Promise.all([
          swapFeeFor(env, quote.inputMint, quote.outputMint).catch(function () { return null; }),
          perkTier(env, user).catch(function () { return UNKNOWN_TIER; }),
          // Resolved here and not taken from the body: the client naming its
          // own payout wallet would be the client choosing where our fee goes.
          swapCreatorWallet(env, siteOf(url, body)).catch(function () { return null; })
        ]);
        const creatorPayTo = creator ? creator.wallet : null;
        const creatorPaused = !!(creator && creator.paused);
        const creatorOurPct = creator ? creator.ourPct : 0;
        const tierUnknown = tierOrUnknown === UNKNOWN_TIER;

        // The quote arrives from the browser, so its fee rate is checked against
        // what this wallet is actually entitled to. The wallet is the one that
        // signs, so quoting as a holder's address and swapping from another
        // wallet does not carry the discount across.
        const entitled = tierUnknown ? 0 : swapFeeBpsFor(tierOrUnknown);
        // Same rule as the quote: a creator's storefront takes no Jupiter fee,
        // because a cut in the output token cannot be divided.
        const fee = tierUnknown || creatorPayTo ? null : feeAccount;
        const quoted = quote.platformFee ? Number(quote.platformFee.feeBps) : 0;
        if (tierUnknown) {
          // Our own lookup failed, so which rate is owed is unknown and must
          // not be guessed at the customer's expense: no platform fee at all
          // on this build. A quote still carrying one was priced before the
          // fault, so ask for a fresh one — that one will carry none, and the
          // second attempt cannot land here again and loop.
          if (quoted) {
            return swapError(request, env, 409, 'QUOTE_EXPIRED', 'that price is out of date — getting a fresh one', { requote: true });
          }
        } else if (fee) {
          // A quote claiming no fee is never taken at its word here; only the
          // branch above, where this worker's own lookup failed, waives it.
          if (quoted !== entitled) {
            return swapError(request, env, 409, 'QUOTE_EXPIRED', 'that price is out of date — getting a fresh one', { requote: true });
          }
        }
        const fullFee = tierUnknown || fee ? 0 : await solFeeLamports(env, quote, entitled);
        // Their part to the storefront, ours to the treasury. With
        // no creator the whole thing stays ours, exactly as before. Paused, the
        // creator's part is not charged -- see the quote.
        const split = creatorPayTo ? splitLamports(fullFee, creatorOurPct) : { ours: fullFee, creator: 0 };
        const cut = { ours: split.ours, creator: creatorPaused ? 0 : split.creator };
        const ourLamports = cut.ours;

        const payload = {
          quoteResponse: quote,
          userPublicKey: user,
          wrapAndUnwrapSol: true,
          dynamicComputeUnitLimit: true,
          dynamicSlippage: false,
          prioritizationFeeLamports: swapPriority(body.speed)
        };
        if (fee) payload.feeAccount = fee.account;
        // Usually a cache hit: the quote for this wallet and token just asked.
        const rentCheck = outputAccountRent(env, user, quote.outputMint);

        const res = await jupFetch(env, '/swap/v1/swap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const out = await res.json().catch(function () { return null; });
        if (!res.ok || !out || !out.swapTransaction) {
          await logError(env, 'swap.build', res.status + ' ' + JSON.stringify(out).slice(0, 200));
          // Same distinction as the quote: being throttled is worth trying
          // again, and this one happens with a quote already on screen and
          // somebody's finger on the button.
          const busy = res.status === 429;
          return swapError(request, env, busy ? 429 : 502, busy ? 'UPSTREAM_BUSY' : 'UPSTREAM_ERROR',
            busy ? 'too many requests at once — try that again in a moment'
                 : String((out && out.error) || 'could not build that swap'),
            { retry: busy });
        }
        return json(request, env, {
          swapTransaction: out.swapTransaction,
          lastValidBlockHeight: out.lastValidBlockHeight,
          prioritizationFeeLamports: out.prioritizationFeeLamports,
          feeTransfer: ourLamports ? { to: env.TREASURY_WALLET, lamports: ourLamports } : null,
          // Appended to the same transaction as the swap, so the storefront is
          // paid on the swapper's one signature and we never hold their share.
          creatorTransfer: cut.creator ? { to: creatorPayTo, lamports: cut.creator } : null,
          rent: await rentCheck
        });
      }

      // What someone is about to buy, in numbers: price, market cap, liquidity,
      // holders and the day's move, alongside the same warnings the search shows.
      if (path === '/api/swap/token' && request.method === 'GET') {
        const mint = url.searchParams.get('mint');
        if (!isWallet(mint)) return json(request, env, { error: 'not a token address' }, 400);
        const info = (await tokenInfo(env, [mint]))[mint];
        if (!info) return json(request, env, { error: 'no details for that token' }, 404);
        return json(request, env, { token: tokenCard(info) });
      }

      // What the slot has actually earned, read straight off the fee accounts.
      if (path === '/api/swap/earned' && request.method === 'GET') {
        const cache = caches.default;
        const key = new Request(new URL('/api/swap/earned', url.origin).toString(), request);
        const hit = await cache.match(key);
        if (hit) return hit;

        let usd = 0;
        const parts = [];
        for (const [mint, account] of Object.entries(SWAP_FEE_ACCOUNTS)) {
          try {
            const res = await fetch('https://mainnet.helius-rpc.com/?api-key=' + env.HELIUS_API_KEY, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ jsonrpc: '2.0', id: 'b', method: 'getTokenAccountBalance', params: [account] })
            });
            const d = await res.json();
            const ui = d && d.result && d.result.value && Number(d.result.value.uiAmount);
            if (!ui) continue;
            // PYUSD is a dollar too. It was priced at SOL's rate, which reported
            // $31 of earnings when the real figure was under a dollar.
            const isUsd = DOLLAR_MINTS.indexOf(mint) >= 0;
            const price = isUsd ? 1 : (await solUsd(env)) || 0;
            usd += ui * price;
            parts.push({ mint: mint, amount: ui });
          } catch (e) { /* one missing balance should not blank the figure */ }
        }
        const res = json(request, env, { usd: Math.round(usd * 100) / 100, parts: parts, feeBps: SWAP_FEE_BPS });
        const cached = new Response(res.body, res);
        cached.headers.set('Cache-Control', 'public, max-age=300');
        ctx.waitUntil(cache.put(key, cached.clone()));
        return cached;
      }

      // ── public: the advertising slot ──
      if (path === '/api/banner/rates' && request.method === 'GET') {
        const live = await bannerLive(env);
        const soonest = Date.now() + BANNER_LEAD_MS;
        const runs = await bannerRuns(env, soonest);
        // a shorter run may fit a gap a longer one cannot, so each has its own date
        const rates = BANNER_RATES.map(function (r) {
          return { weeks: r.weeks, price: r.price, label: r.label, startsAt: earliestBannerStart(runs, soonest, r.weeks) };
        });
        // Same shape as /api/booking/types: the page should not have to work out
        // which perk applies, and a holder needs to see the holder price before
        // they commit, not discover it at the hold.
        const adWallet = await getSession(request, env).catch(function () { return null; });
        const adTier = adWallet ? await perkTier(env, adWallet) : null;
        return json(request, env, {
          rates: rates,
          nextFree: rates[0].startsAt,
          taken: !!live,
          holderDiscountPct: HOLDER_DISCOUNT_PCT,
          holder: !!adTier,
          discountPct: discountPctFor(adTier),
          payTo: await payeeFor(env, siteOf(url, null)),
          rules: 'Your creative is reviewed before it runs — no adult content, ' +
            'no unaudited token launches, nothing that impersonates anyone. If I ' +
            'turn it down you get a full refund, no argument.'
        });
      }

      if (path === '/api/banner/live' && request.method === 'GET') {
        const live = await bannerLive(env);
        return json(request, env, { slot: live || null });
      }

      if (path === '/api/banner/hold' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const rate = bannerRate(body.weeks);
        if (!rate) return json(request, env, { error: 'pick one of the offered durations' }, 400);

        const name = String(body.name || '').trim().slice(0, 120);
        const contact = String(body.contact || '').trim().slice(0, 200);
        if (!name || !contact) return json(request, env, { error: 'name and a way to reach you are both needed' }, 400);

        const wallet = await getSession(request, env).catch(function () { return null; });
        if (!wallet) return signInFirst(request, env);
        if (await tooManyHolds(env, 'banner_bookings', wallet)) {
          return json(request, env, { error: 'you already have an ad run waiting for payment — pay for it or let it lapse first' }, 409);
        }
        // Moon Rangers get their 30% here too. The site has always promised it
        // ("30% off Book The Fox — every service, and the advertising space"),
        // but the slot used to charge rate.price flat, so a holder was quoted
        // full price and paid it. Now that the ladder is gone this is the only
        // reduction there is, so it has to be the one that works.
        const adTier = await perkTier(env, wallet);
        const adDiscountPct = discountPctFor(adTier);
        const adTotal = Math.round(rate.price * (1 - adDiscountPct / 100) * 100) / 100;

        const ref = refCode('AD-', REF_LENGTH);
        const reference = newReference();
        const now = Date.now();

        // Two advertisers arriving together would both be handed the same next
        // free date. The insert re-checks for an overlapping run inside one
        // statement, so only one lands on it; the other is moved to the next
        // free run rather than refused.
        // Whose slot this is, fixed at hold time for the same reason a booking's
        // is: it decides the wallet the money is checked against.
        const adSite = siteOf(url, body);
        const adPayTo = await payeeFor(env, adSite);
        if (adSite && !adPayTo) return json(request, env, { error: 'this site cannot take payments yet' }, 503);
        if (adSite && await paymentsPaused(env, adSite)) {
          return json(request, env, { error: 'this site has paused new orders' }, 503);
        }

        const adCut = await platformCutFor(env, adSite, usdcUnits(adTotal), wallet);

        let starts = 0, ends = 0, placed = false;
        for (let attempt = 0; attempt < 3 && !placed; attempt++) {
          starts = await bannerNextFree(env, rate.weeks);
          ends = starts + rate.weeks * WEEK_MS;
          const r = await env.DB.prepare(
            'INSERT INTO banner_bookings (ref, wallet, weeks, starts_at, ends_at, total_usd, sol_price, ' +
            'lamports, status, hold_until, name, contact, created_at, reference, site_slug, pay_to, ' +
            'fee_usdc, fee_to) ' +
            "SELECT ?, ?, ?, ?, ?, ?, ?, ?, 'held', ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (" + OVERLAPS_LIVE_BANNER + ')'
          ).bind(
            ref, wallet, rate.weeks, starts, ends, adTotal, null, null,
            now + HOLD_MINUTES * 60000, name, contact, now, reference, adSite, adPayTo,
            adCut ? adCut.units : null, adCut ? adCut.to : null, ends, starts
          ).run();
          placed = r.meta.changes === 1;
        }
        if (!placed) return json(request, env, { error: 'the slot is being booked right now — try again in a moment' }, 409);

        return json(request, env, {
          ref: ref, reference: reference, weeks: rate.weeks, startsAt: starts, endsAt: ends,
          totalUsd: adTotal,
          baseUsd: rate.price,
          discountPct: adDiscountPct,
          usdc: usdcUnits(adTotal), usdcMint: USDC_MINT,
          payTo: adPayTo,
          feeTo: adCut ? adCut.to : null,
          feeUsdc: adCut ? adCut.units : 0,
          payeeUsdc: adCut ? usdcUnits(adTotal) - adCut.units : usdcUnits(adTotal),
          holdUntil: now + HOLD_MINUTES * 60000,
          serverNow: now
        });
      }

      if (path === '/api/banner/confirm' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const ref = String(body.ref || '').trim();
        const signature = String(body.signature || '').trim();
        if (!ref || !signature) return json(request, env, { error: 'reference and signature are both needed' }, 400);

        const b = await env.DB.prepare('SELECT * FROM banner_bookings WHERE ref = ?').bind(ref).first();
        if (!b) return json(request, env, { error: 'no booking with that reference' }, 404);
        if (b.status === 'paid') return json(request, env, { ok: true, alreadyPaid: true, ref: ref });
        // called only after the customer signed, so an expired hold is settled
        // rather than refused — see /api/booking/confirm
        if (b.status !== 'held' && b.status !== 'expired') {
          return json(request, env, { error: 'that booking is not awaiting payment' }, 409);
        }
        if (!env.TREASURY_WALLET) {
          await logError(env, 'banner.confirm', 'TREASURY_WALLET unset — refusing to confirm');
          return json(request, env, { error: 'payments are not switched on yet' }, 503);
        }

        const payer = b.wallet || (await getSession(request, env).catch(function () { return null; }));
        if (!payer) return json(request, env, { error: 'connect the wallet that paid' }, 400);

        const s = await settlePayment(env, CHECKOUTS.banner, b, signature, payer);
        if (s.status === 'unpaid') return json(request, env, { error: s.error }, 402);
        if (s.status === 'settling') return json(request, env, { pending: true }, 202);
        if (s.status === 'refund') {
          return json(request, env, {
            error: 'your payment arrived after the hold ended, and that run had been taken. ' +
              'It is recorded against ' + ref + ' and will be refunded.',
            refund: true, ref: ref
          }, 409);
        }
        return json(request, env, { ok: true, ref: ref, needsCreative: true });
      }

      // Creative arrives after payment, and sits unapproved until reviewed.
      if (path === '/api/banner/creative' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const ref = String(body.ref || '').trim();
        const b = await env.DB.prepare('SELECT * FROM banner_bookings WHERE ref = ?').bind(ref).first();
        if (!b) return json(request, env, { error: 'no booking with that reference' }, 404);
        // The reference alone used to be enough to rewrite a live, approved
        // banner (security fix 2026-10-29). Now only the wallet that booked the
        // run may send its creative, and once approved it is locked: a change
        // after that is a new review, arranged with me directly.
        const who = await getSession(request, env).catch(function () { return null; });
        if (!who) return signInFirst(request, env);
        if (b.wallet && who !== b.wallet) {
          return json(request, env, { error: 'only the wallet that booked this run can send its artwork' }, 403);
        }
        if (b.status !== 'paid') return json(request, env, { error: 'that booking is not paid yet' }, 409);
        if (b.approved) {
          return json(request, env, { error: 'this banner is approved and locked — get in touch to change it', locked: true }, 409);
        }

        const sponsor = String(body.sponsor || '').trim().slice(0, 60);
        const headline = String(body.headline || '').trim().slice(0, 90);
        const link = String(body.url || '').trim().slice(0, 300);
        const image = String(body.image || '').trim().slice(0, 400);
        if (!sponsor || !headline || !link) {
          return json(request, env, { error: 'name, headline and a link are all needed' }, 400);
        }
        if (!/^https:\/\//.test(link)) return json(request, env, { error: 'the link must be https' }, 400);
        if (image && !/^https:\/\//.test(image)) return json(request, env, { error: 'the image must be https' }, 400);

        await env.DB.prepare(
          'UPDATE banner_bookings SET sponsor = ?, headline = ?, url = ?, image_url = ?, approved = 0 ' +
          "WHERE ref = ? AND status = 'paid' AND (approved IS NULL OR approved = 0)"
        ).bind(sponsor, headline, link, image || null, ref).run();
        await alert(env, '🖼 Creative submitted for ' + ref + '\n' + sponsor + ' — ' + headline +
          '\n' + link + '\nApprove it before it runs.');

        return json(request, env, { ok: true, ref: ref, pendingApproval: true });
      }

      // Poll after showing a QR: the payer may never have touched this site.
      if (path === '/api/booking/watch' && request.method === 'GET') {
        return watchPayment(request, env, CHECKOUTS.booking, String(url.searchParams.get('ref') || '').trim());
      }

      if (path === '/api/banner/watch' && request.method === 'GET') {
        return watchPayment(request, env, CHECKOUTS.banner, String(url.searchParams.get('ref') || '').trim());
      }

      // ── public: paying an order by QR ──
      //
      // /api/pay/<kind>/<ref>. A wallet GETs it for a name to show, then POSTs
      // the address it will pay from and gets a transaction back. Everything
      // paid is read from the order: the body is only ever asked who is
      // paying, and even that must match the order when the order names one.
      if (path.startsWith('/api/pay/') && (request.method === 'GET' || request.method === 'POST')) {
        const parts = path.split('/').slice(3);
        const kind = CHECKOUTS[parts[0]];
        const ref = String(parts[1] || '').trim().slice(0, 40);
        if (!kind || !ref) return json(request, env, { error: 'no such order' }, 404);
        const site = siteOf(url, null);

        // A name for the wallet to show, and nothing of the customer's: a
        // label is printed on a stranger's phone, and the brief, the name and
        // the contact on an order are none of its business.
        // The order says whose storefront it is. Reading the host instead got
        // the name wrong every time, because the wallet fetches this itself
        // from the address in the QR, which is ours and not the creator's.
        const forLabel = await env.DB.prepare(
          'SELECT site_slug FROM ' + kind.table + ' WHERE ref = ?'
        ).bind(ref).first();
        const shop = (forLabel && forLabel.site_slug) || site || null;
        if (request.method === 'GET') {
          return json(request, env, {
            label: shop || 'solquicks',
            // A file that exists. /favicon.png does not, so every wallet that
            // showed this got a broken picture. The origin, not the site's
            // page: /c/<slug>/icons/icon-192.png is a 404, which broke the
            // picture a second time.
            icon: assetOrigin() + '/icons/icon-192.png',
          });
        }

        const body = await request.json().catch(function () { return {}; });
        // Only `account`, and only if it is really an address. Nothing else
        // in the body is read at all.
        const payer = String((body && body.account) || '').trim();
        if (!isWallet(payer)) return json(request, env, { error: 'which wallet?' }, 400);

        const order = await env.DB.prepare(
          'SELECT ref, wallet, status, hold_until, total_usd, reference, pay_to, fee_usdc, fee_to' +
          (kind.table === 'cart_groups' ? '' : ', group_ref') +
          ' FROM ' + kind.table + ' WHERE ref = ?'
        ).bind(ref).first();
        if (!order || !order.reference) return json(request, env, { error: 'no such order' }, 404);
        // A line inside a basket is paid for by paying the basket. Building a
        // payment for the line as well would let the same slot be paid twice.
        if (order.group_ref) {
          return json(request, env, { error: 'that order is part of a basket' }, 409);
        }
        // Status AND the clock: a sweep that has not run yet leaves an order
        // reading 'held' minutes after its hold ended, and building a payment
        // for one would charge somebody for a slot already given away.
        if (order.status !== 'held') {
          return json(request, env, { error: order.status === 'paid' || order.status === 'confirmed'
            ? 'that order is already paid' : 'that order has expired' }, 409);
        }
        if (!(order.hold_until > Date.now())) {
          return json(request, env, { error: 'that order has expired' }, 409);
        }
        if (!order.pay_to) return json(request, env, { error: 'that order cannot be paid yet' }, 503);
        // Whichever phone scans it pays, and the order's own wallet is NOT
        // required to match. Every priced hold needs a sign-in, so the order
        // always names the laptop that made it -- demanding that wallet would
        // have refused the whole point of a QR code, which is paying from the
        // phone in your hand. watchPayment settles a payment from any wallet
        // for this reason, and the plain link never asked either.
        //
        // What is refused is paying yourself: a payment where the payer is
        // also a recipient cannot be told apart from money merely moving
        // about, so it would never settle and the money would be gone.
        if (payer === order.pay_to) {
          return json(request, env, { error: 'that wallet is the one being paid' }, 409);
        }
        if (order.fee_to && payer === order.fee_to) {
          return json(request, env, { error: 'that wallet is one of the ones being paid' }, 409);
        }

        try {
          const transaction = await buildOrderPayment(env, order, payer);
          return json(request, env, { transaction: transaction, message: 'solquicks ' + order.ref });
        } catch (e) {
          await logError(env, 'pay-request', e, { ref: order.ref });
          // Fixed text, never the error's own. The detail is logged, where it
          // belongs: the RPC address this talks to carries a key in it, and an
          // error that quoted a URL would hand that key to whoever asked.
          const known = e && e.message === 'that wallet holds no USDC'
            ? 'that wallet holds no USDC' : 'could not build that payment';
          return json(request, env, { error: known }, 502);
        }
      }

      // ── public: the rate card ──
      if (path === '/api/booking/types' && request.method === 'GET') {
        const site = siteOf(url, null);
        const wallet = await getSession(request, env).catch(function () { return null; });
        // A Moon Rangers perk is mine to give. Letting it come off a creator's
        // price would be spending their money on my marketing, so on their
        // site nobody is a holder.
        const holder = (!site && wallet) ? await perkTier(env, wallet) : null;
        const card = await serviceCard(env, site);
        return json(request, env, {
          // Empty on a creator's site until they add their own. Never mine.
          types: card.map(function (t) {
            // The hour is arranged by hand. If a scheduling link is ever
            // configured it is carried on the type and the page offers it the
            // moment the hour is paid for, instead of asking for availability.
            return !site && t.id === 'consult' && env.CONSULT_CALENDLY
              ? Object.assign({}, t, { calendly: env.CONSULT_CALENDLY }) : t;
          }),
          // True only where the creator has not set anything up yet, so the
          // page can say so instead of drawing an empty rate card.
          empty: card.length === 0,
          policy: BOOKING_POLICY,
          rushHours: RUSH_HOURS,
          rushPct: RUSH_PCT,
          holderDiscountPct: site ? 0 : HOLDER_DISCOUNT_PCT,
          holder: !!holder,
          tier: holder,
          // What comes off for this wallet in particular, so the page does not
          // have to know which perk beats which.
          discountPct: discountPctFor(holder),
          // A creator's own site quotes their wallet, not mine.
          payTo: await payeeFor(env, site)
        });
      }

      if (path === '/api/booking/slots' && request.method === 'GET') {
        const slotSite = siteOf(url, null);
        const type = await bookingTypeFor(env, slotSite, url.searchParams.get('type'));
        if (!type) return json(request, env, { error: 'unknown booking type' }, 400);
        const slots = await openSlots(env, type, slotSite);
        // The site's own hours still decide which slots exist at all; Calendly
        // only says which of those the user is genuinely free for. A slot it
        // does not list stays bookable and payable, and comes back marked as a
        // time to be confirmed rather than withheld.
        //
        // Only ever asked about this site. The Calendly account is the user's
        // own, so asking it on a creator's page would show that creator's
        // visitors when the user personally is free -- and would quietly make
        // the user's diary the limit on somebody else's business.
        const open = (!slotSite && slots.length)
          ? await calendlyOpenTimes(env, slots[0].starts, slots[slots.length - 1].starts + 60000)
          : null;
        return json(request, env, {
          type: type.id,
          minutes: type.minutes,
          slots: open
            ? slots.map(function (s) { return Object.assign({}, s, { confirm: !open.has(s.starts) }); })
            : slots,
          // Whether `confirm` means anything. Without this an unreachable
          // calendar and a completely free one look identical to the page.
          calendar: open ? 'live' : 'unchecked'
        });
      }

      // Holds the slot and locks the quote. Nothing is charged here — this
      // exists so the price cannot move between choosing and paying.
      if (path === '/api/booking/hold' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        // Read before the type, because which card the price comes off is part
        // of what makes it the right price.
        const site = siteOf(url, body);
        // Written now and never changed: it decides the wallet this is settled
        // against, and a booking whose treasury could move after the fact is a
        // booking that could be paid to the wrong person.
        //
        // Checked before the service, because "this site cannot be paid" is
        // both truer and more useful than "no such service" -- it is the same
        // answer whatever was asked for.
        //
        // A named site with no wallet is a site that cannot be paid, and
        // holding a slot on it would waste somebody's time. This site with no
        // treasury configured is a different thing: the hold still works and
        // it is the confirm that refuses, which is how it behaved before any
        // of this and what an enquiry -- which needs no payment at all --
        // relies on.
        const payTo = await payeeFor(env, site);
        if (site && !payTo) return json(request, env, { error: 'this site cannot take payments yet' }, 503);
        if (site && await paymentsPaused(env, site)) {
          return json(request, env, { error: 'this site has paused new orders' }, 503);
        }
        const type = await bookingTypeFor(env, site, body.type);
        if (!type) return json(request, env, { error: 'unknown booking type' }, 400);

        const name = String(body.name || '').trim().slice(0, 120);
        const contact = String(body.contact || '').trim().slice(0, 200);
        const brief = String(body.brief || '').trim().slice(0, 2000);
        if (!name || !contact) return json(request, env, { error: 'name and a way to reach you are both needed' }, 400);

        let startsAt = null;
        if (type.mode === 'slot') {
          startsAt = Number(body.startsAt);
          if (!startsAt) return json(request, env, { error: 'pick a time' }, 400);
          if (startsAt - Date.now() < MIN_LEAD_HOURS * 3600000) {
            return json(request, env, { error: 'that time is too soon — pick one at least a day out' }, 400);
          }
          // The site's own slots: a time that is free on my calendar is not
          // free on theirs, and the other way round.
          const open = await openSlots(env, type, site);
          if (!open.some(function (s) { return s.starts === startsAt; })) {
            return json(request, env, { error: 'that slot just went — pick another' }, 409);
          }
        }

        const wallet = await getSession(request, env).catch(function () { return null; });
        // An enquiry holds nothing and takes no money, so it still works
        // signed out. Anything that holds an hour needs a wallet.
        if (type.mode !== 'enquiry') {
          if (!wallet) return signInFirst(request, env);
          if (await tooManyHolds(env, 'bookings', wallet)) {
            return json(request, env, { error: 'you are holding as many times as anyone can at once — pay for those or let them lapse first' }, 409);
          }
        }
        // As above: my perk never comes off a creator's price.
        const holder = (!site && wallet) ? await perkTier(env, wallet) : null;
        const q = quoteFor(type, startsAt, holder);
        // Paid in USDC, so no exchange rate is needed — and a SOL price feed
        // being down can no longer refuse someone paying in dollars.
        const usdc = type.mode === 'enquiry' ? null : usdcUnits(q.total);
        // An enquiry quotes no price, so there is nothing to take a share of
        // until it turns into a real booking with one.
        const cut = usdc === null ? null : await platformCutFor(env, site, usdc, wallet);

        const ref = bookingRef();
        const reference = newReference();
        const now = Date.now();
        // The free-slot check above reads, and this writes; two holds for the
        // same hour arriving together would both pass the read. So the insert
        // re-checks inside a single statement, which the database runs
        // atomically, and only one of them can land.
        const guard = type.mode === 'slot' ? ' WHERE NOT EXISTS (' + OVERLAPS_LIVE_BOOKING + ')' : '';
        const inserted = await env.DB.prepare(
          'INSERT INTO bookings (ref, wallet, type_id, mode, starts_at, minutes, base_usd, rush_pct, ' +
          'discount_pct, total_usd, sol_price, lamports, status, hold_until, name, contact, brief, created_at, reference, site_slug, pay_to, ' +
          'fee_usdc, fee_to) ' +
          'SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?' + guard
        ).bind(...[
          ref, wallet, type.id, type.mode, startsAt, type.minutes,
          q.base, q.rushPct, q.discountPct, q.total, null, null,
          type.mode === 'enquiry' ? 'enquiry' : 'held',
          type.mode === 'enquiry' ? null : now + HOLD_MINUTES * 60000,
          name, contact, brief, now, reference, site, payTo,
          cut ? cut.units : null, cut ? cut.to : null
        ].concat(type.mode === 'slot' ? [startsAt + type.minutes * 60000, startsAt, site, site] : [])).run();
        if (inserted.meta.changes !== 1) {
          return json(request, env, { error: 'that slot just went — pick another' }, 409);
        }

        return json(request, env, {
          ref: ref,
          reference: reference,
          type: type.id,
          mode: type.mode,
          calendly: (!site && type.id === 'consult') ? (env.CONSULT_CALENDLY || null) : null,
          startsAt: startsAt,
          minutes: type.minutes,
          quote: q,
          usdc: usdc,
          usdcMint: USDC_MINT,
          // The same wallet the settle will check against, because both come
          // from the row this booking was just written into.
          // payTo and usdc keep exactly the meaning they always had -- the
          // creator's address and the FULL total -- so a page loaded before
          // the split still pays correctly, and that payment settles. The
          // split is three new fields a newer page reads instead.
          payTo: payTo,
          feeTo: cut ? cut.to : null,
          feeUsdc: cut ? cut.units : 0,
          payeeUsdc: usdcUnits(q.total) - (cut ? cut.units : 0),
          holdUntil: type.mode === 'enquiry' ? null : now + HOLD_MINUTES * 60000,
          // lets the page count down the hold without trusting the visitor's clock
          serverNow: now,
          policy: BOOKING_POLICY
        });
      }

      // ── the basket ──
      // Each line already holds its slot: adding to the basket calls the same
      // hold the single-item flow always used. This only gathers them behind
      // one payment, so somebody booking three things signs once.
      if (path === '/api/cart/checkout' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const items = Array.isArray(body.items) ? body.items.slice(0, CART_MAX) : [];
        const name = String(body.name || '').trim().slice(0, 120);
        const contact = String(body.contact || '').trim().slice(0, 200);
        if (!items.length) return json(request, env, { error: 'the basket is empty' }, 400);
        if (!name || !contact) return json(request, env, { error: 'name and a way to reach you are both needed' }, 400);

        const cartWallet = await getSession(request, env).catch(function () { return null; });
        if (!cartWallet) return signInFirst(request, env);
        const now = Date.now();
        const rows = [];
        for (const it of items) {
          const kind = it && it.kind === 'banner' ? CHECKOUTS.banner : CHECKOUTS.booking;
          const ref = String((it && it.ref) || '').trim();
          if (!ref) return json(request, env, { error: 'a line in the basket has no reference' }, 400);
          const row = await env.DB.prepare('SELECT * FROM ' + kind.table + ' WHERE ref = ?').bind(ref).first();
          if (!row) return json(request, env, { error: 'one of these is no longer there: ' + ref, ref: ref, gone: true }, 409);
          if (row.status === 'paid') return json(request, env, { error: ref + ' is already paid for', ref: ref, gone: true }, 409);
          if (row.status !== 'held') return json(request, env, { error: ref + ' is no longer held', ref: ref, gone: true }, 409);
          if (row.group_ref) return json(request, env, { error: ref + ' is already in a basket', ref: ref, gone: true }, 409);
          // Only your own holds go in your basket (security fix 2026-10-29);
          // a seen reference used to be enough to take somebody else's.
          if (row.wallet && row.wallet !== cartWallet) {
            return json(request, env, { error: ref + ' is not one of yours', ref: ref, gone: true }, 403);
          }
          rows.push({ kind: kind, row: row });
        }

        // One payment settles the whole basket, so every line in it has to be
        // owed to the same wallet. A basket mixing two creators' sites is one
        // payment owing two people, which cannot be settled correctly at any
        // price — so it is refused rather than half-paid.
        const sites = [...new Set(rows.map(function (r) { return r.row.site_slug || ''; }))];
        if (sites.length > 1) {
          return json(request, env, { error: 'those are from different sites — check out one at a time' }, 409);
        }
        const cartSite = sites[0] || null;
        const cartPayTo = await payeeFor(env, cartSite);
        if (cartSite && !cartPayTo) return json(request, env, { error: 'this site cannot take payments yet' }, 503);
        if (cartSite && await paymentsPaused(env, cartSite)) {
          return json(request, env, { error: 'this site has paused new orders' }, 503);
        }

        const total = Math.round(rows.reduce(function (sum, r) { return sum + Number(r.row.total_usd || 0); }, 0) * 100) / 100;
        const wallet = cartWallet;
        const ref = bookingRef();
        const reference = newReference();
        const holdUntil = now + HOLD_MINUTES * 60000;
        // Split once on the basket's total, not per line: flooring each line
        // can add up to a different number than flooring the whole, and the
        // basket is paid by one transaction. Earnings counts the lines and
        // never the basket row, so nothing is counted twice.
        const cartCut = await platformCutFor(env, cartSite, usdcUnits(total), wallet);

        await env.DB.prepare(
          'INSERT INTO cart_groups (ref, wallet, total_usd, status, hold_until, name, contact, created_at, reference, site_slug, pay_to, ' +
          'fee_usdc, fee_to) ' +
          "VALUES (?, ?, ?, 'held', ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        ).bind(ref, wallet, total, holdUntil, name, contact, now, reference, cartSite, cartPayTo,
          cartCut ? cartCut.units : null, cartCut ? cartCut.to : null).run();

        // Claim each line for this basket, and push its hold out to match, so
        // the first thing added does not expire while the last is chosen.
        for (const r of rows) {
          const claimed = await env.DB.prepare(
            'UPDATE ' + r.kind.table + ' SET group_ref = ?, hold_until = ?, name = ?, contact = ?, wallet = COALESCE(wallet, ?) ' +
            "WHERE ref = ? AND status = 'held' AND group_ref IS NULL AND (wallet IS NULL OR wallet = ?)"
          ).bind(ref, holdUntil, name, contact, wallet, r.row.ref, wallet).run();
          if (claimed.meta.changes !== 1) {
            // someone else took it in the last moment: undo and say which
            await env.DB.prepare('UPDATE bookings SET group_ref = NULL WHERE group_ref = ?').bind(ref).run();
            await env.DB.prepare('UPDATE banner_bookings SET group_ref = NULL WHERE group_ref = ?').bind(ref).run();
            await env.DB.prepare('DELETE FROM cart_groups WHERE ref = ?').bind(ref).run();
            return json(request, env, { error: r.row.ref + ' went while you were checking out', ref: r.row.ref, gone: true }, 409);
          }
        }

        return json(request, env, {
          ref: ref,
          reference: reference,
          total: total,
          usdc: usdcUnits(total),
          usdcMint: USDC_MINT,
          // payTo and usdc keep exactly the meaning they always had -- the
          // creator's address and the FULL total -- so a page loaded before
          // the split still pays correctly, and that payment settles. The
          // split is three new fields a newer page reads instead.
          payTo: cartPayTo,
          feeTo: cartCut ? cartCut.to : null,
          feeUsdc: cartCut ? cartCut.units : 0,
          payeeUsdc: usdcUnits(total) - (cartCut ? cartCut.units : 0),
          holdUntil: holdUntil,
          serverNow: now,
          items: rows.map(function (r) {
            return { kind: r.kind === CHECKOUTS.banner ? 'banner' : 'booking', ref: r.row.ref, total: r.row.total_usd };
          }),
          policy: BOOKING_POLICY
        });
      }

      if (path === '/api/cart/confirm' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const ref = String(body.ref || '').trim();
        const signature = String(body.signature || '').trim();
        if (!ref || !signature) return json(request, env, { error: 'reference and signature are both needed' }, 400);

        const g = await env.DB.prepare('SELECT * FROM cart_groups WHERE ref = ?').bind(ref).first();
        if (!g) return json(request, env, { error: 'no basket with that reference' }, 404);
        if (g.status === 'paid') {
          return json(request, env, { ok: true, alreadyPaid: true, items: await cartItems(env, ref) });
        }
        if (!env.TREASURY_WALLET) return json(request, env, { error: 'payments are not switched on yet' }, 503);

        const payer = g.wallet || (await getSession(request, env).catch(function () { return null; }));
        if (!payer) return json(request, env, { error: 'connect the wallet that paid' }, 400);

        const settled = await settlePayment(env, CHECKOUTS.cart, g, signature, payer);
        if (settled.status === 'unpaid') return json(request, env, { error: settled.error }, 402);
        if (settled.status === 'settling') return json(request, env, { pending: true }, 202);
        // A basket can part-succeed: most lines booked, one slot gone while the
        // payment was in flight. Naming the lines that fell through is the
        // difference between "a refund is owed" and knowing which of your own
        // bookings to stop planning around.
        let refunded = [];
        if (settled.status === 'paid') refunded = (await markCartPaid(env, ref, signature)) || [];
        return json(request, env, { ok: true, items: await cartItems(env, ref), refunded: refunded });
      }

      if (path === '/api/cart/watch' && request.method === 'GET') {
        return await watchPayment(request, env, CHECKOUTS.cart, String(url.searchParams.get('ref') || '').trim());
      }

      if (path === '/api/booking/confirm' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const ref = String(body.ref || '').trim();
        const signature = String(body.signature || '').trim();
        if (!ref || !signature) return json(request, env, { error: 'reference and signature are both needed' }, 400);

        const b = await env.DB.prepare('SELECT * FROM bookings WHERE ref = ?').bind(ref).first();
        if (!b) return json(request, env, { error: 'no booking with that reference' }, 404);
        if (b.status === 'paid') return json(request, env, { ok: true, alreadyPaid: true, booking: publicBooking(b) });
        // Confirm is only ever called after the customer has signed, so by now
        // the money has left their wallet. An expired hold is therefore settled
        // like any other rather than refused — refusing it used to tell a paying
        // customer to "book again" while keeping their payment.
        if (b.status !== 'held' && b.status !== 'expired') {
          return json(request, env, { error: 'that booking is not awaiting payment' }, 409);
        }

        if (!env.TREASURY_WALLET) {
          await logError(env, 'booking.confirm', 'TREASURY_WALLET unset — refusing to confirm');
          return json(request, env, { error: 'payments are not switched on yet' }, 503);
        }
        const payer = b.wallet || (await getSession(request, env).catch(function () { return null; }));
        if (!payer) return json(request, env, { error: 'connect the wallet that paid' }, 400);

        // USDC only, expected in full; verifyInvoice refuses SOL outright.
        const s = await settlePayment(env, CHECKOUTS.booking, b, signature, payer);
        if (s.status === 'unpaid') return json(request, env, { error: s.error }, 402);
        if (s.status === 'settling') return json(request, env, { pending: true }, 202);

        const fresh = await env.DB.prepare('SELECT * FROM bookings WHERE ref = ?').bind(ref).first();
        if (s.status === 'refund') {
          return json(request, env, {
            error: 'your payment arrived after the hold ended, and that time had been taken. ' +
              'It is recorded against ' + ref + ' and will be refunded.',
            refund: true, booking: publicBooking(fresh)
          }, 409);
        }
        // On the calendar now it is really paid for, which is also what takes
        // the hour out of Calendly's availability. Never blocks the reply: a
        // booking that is paid and not yet on the calendar is a minute's work
        // to fix, and refusing the confirm would be refusing the money.
        const cal = await calendarSync(env, 'booking', ref);
        return json(request, env, { ok: true, booking: publicBooking(fresh), calendar: cal.ok });
      }

      // What is needed to actually do the work, asked once the booking is
      // paid for. It cannot cost a sale — the money has already moved — and
      // it saves chasing the same questions through DMs afterwards.
      if (path === '/api/booking/brief' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const ref = String(body.ref || '').trim();
        const details = String(body.details || '').trim().slice(0, 4000);
        if (!ref || !details) return json(request, env, { error: 'reference and details are both needed' }, 400);

        const b = await env.DB.prepare(
          'SELECT ref, wallet, type_id, status, name, contact, site_slug FROM bookings WHERE ref = ?'
        ).bind(ref).first();
        if (!b) return json(request, env, { error: 'no booking with that reference' }, 404);
        if (!(await ownsRow(request, env, b))) {
          return json(request, env, { error: 'sign in with the wallet that booked this to add details', signIn: true }, 403);
        }
        if (b.status !== 'paid' && b.status !== 'enquiry') {
          return json(request, env, { error: 'that booking is not paid for yet' }, 409);
        }
        await env.DB.prepare('UPDATE bookings SET details = ? WHERE ref = ?').bind(details, ref).run();
        // The brief is the customer's own words, so on a creator's site it
        // stays with the creator and never reaches this chat.
        await alert(env, '📝 Details for ' + ref + ' — ' + b.type_id + customerLine(b) +
          (b.site_slug ? '' : '\n' + details));
        return json(request, env, { ok: true });
      }

      // ── buying points ──
      if (path === '/api/points/packs' && request.method === 'GET') {
        return json(request, env, {
          packs: pointsPackList(),
          perDollar: POINTS_PER_USD,
          minUsd: POINTS_BUY_MIN_USD,
          maxUsd: POINTS_BUY_MAX_USD,
          // Said plainly, because it is the thing a buyer most needs to know
          // and the thing a page like this is most tempted to leave out.
          note: 'Points are a score. They are not money and they cannot be cashed out. ' +
            'They unlock guns, traits and skins in the Moon Rangers game. ' +
            'Points you buy cannot be wagered in the points flip.',
          payTo: await payeeFor(env, siteOf(url, null))
        });
      }

      // Points are credited to the wallet that is SIGNED IN, not to whoever
      // sends the money, so the purchase has to start from a session.
      if (path === '/api/points/buy' && request.method === 'POST') {
        const wallet = await getSession(request, env).catch(function () { return null; });
        if (!wallet) return json(request, env, { error: 'sign in first, so the points have somewhere to go' }, 401);

        const body = await request.json().catch(function () { return {}; });
        const usd = Math.round(Number(body.usd) * 100) / 100;
        if (!(usd >= POINTS_BUY_MIN_USD) || !(usd <= POINTS_BUY_MAX_USD)) {
          return json(request, env, {
            error: 'pick an amount between $' + POINTS_BUY_MIN_USD + ' and $' + POINTS_BUY_MAX_USD
          }, 400);
        }
        if (!env.TREASURY_WALLET) {
          return json(request, env, { error: 'payments are not switched on yet' }, 503);
        }

        const bonusPct = bonusForUsd(usd);
        const points = pointsFor(usd, bonusPct);
        const ref = pointsRef();
        const reference = newReference();
        const now = Date.now();
        await env.DB.prepare(
          'INSERT INTO point_purchases (ref, wallet, usd, bonus_pct, points, status, hold_until, ' +
          "created_at, reference) VALUES (?, ?, ?, ?, ?, 'held', ?, ?, ?)"
        ).bind(ref, wallet, usd, bonusPct, points, now + POINTS_HOLD_MINUTES * 60000, now, reference).run();

        return json(request, env, {
          ref: ref, reference: reference, usd: usd, bonusPct: bonusPct, points: points,
          usdc: usdcUnits(usd), usdcMint: USDC_MINT,
          payTo: env.TREASURY_WALLET,
          holdUntil: now + POINTS_HOLD_MINUTES * 60000, serverNow: now
        });
      }

      if (path === '/api/points/confirm' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const ref = String(body.ref || '').trim();
        const signature = String(body.signature || '').trim();
        if (!ref || !signature) return json(request, env, { error: 'reference and signature are both needed' }, 400);

        const row = await env.DB.prepare('SELECT * FROM point_purchases WHERE ref = ?').bind(ref).first();
        if (!row) return json(request, env, { error: 'no purchase with that reference' }, 404);
        if (row.status === 'paid') {
          return json(request, env, { ok: true, alreadyPaid: true, points: row.points,
            player: await playerState(env, row.wallet) });
        }

        // The money is checked against the chain, for the exact amount, tagged
        // with this purchase. Nothing here trusts the page.
        let v = await verifyInvoice(env, row.wallet, signature, usdcUnits(row.usd),
          'points:' + row.ref, env.TREASURY_WALLET, { reference: row.reference, createdAt: row.created_at });
        // Same shape as a booking, same way of going wrong: the payment is
        // claimed first and the points are credited second, so a failure in
        // between left the purchase held with the money taken, and every retry
        // after that was told the payment had already been used.
        if (!v.ok && await claimedByUsAndStuck(env, signature, 'points:' + row.ref)) {
          v = await verifyInvoice(env, row.wallet, signature, usdcUnits(row.usd),
            'points:' + row.ref, env.TREASURY_WALLET,
            { reference: row.reference, createdAt: row.created_at }, null, true);
          if (!v.ok && !retryableLookup(v.error)) {
            await alertOnce(env, 'stuck:' + row.ref,
              '⚠️ Stuck points purchase — ' + row.ref + ' — paid for but it ' +
              'cannot be finished: ' + v.error + '\nsignature ' + signature);
          }
        }
        // Deliberately NOT the 'still going' answer the other kinds give. The
        // payment page polls for a booking, an ad, a basket and a bundle, but
        // not for a points purchase -- so "finishing up" would disable the
        // button with nothing on its way to re-enable it, and the buyer would
        // sit on a dead screen until they reloaded. The refusal at least
        // offers "Try again", which works a minute later once the resume runs.
        // Giving points a poll of its own is worth doing; it is not worth
        // holding up a fix for money going missing.
        if (!v.ok) return json(request, env, { error: v.error }, 402);

        // The update is the lock: only the request that flips it off 'held'
        // credits anything, so two confirms cannot pay twice.
        const credited = await creditPointPurchase(env, row, signature);
        if (!credited) {
          const cur = await env.DB.prepare('SELECT status, points FROM point_purchases WHERE ref = ?').bind(ref).first();
          return json(request, env, { ok: cur && cur.status === 'paid', alreadyPaid: true,
            points: cur && cur.points, player: await playerState(env, row.wallet) });
        }

        return json(request, env, { ok: true, points: row.points, usd: row.usd,
          player: await playerState(env, row.wallet) });
      }

      // ── bundles ──
      // Bought like any other item: a rate card, a hold that locks the price,
      // a payment. What it buys is credits, redeemed into ordinary bookings.
      if (path === '/api/bundle/types' && request.method === 'GET') {
        const wallet = await getSession(request, env).catch(function () { return null; });
        const holder = wallet ? await perkTier(env, wallet) : null;
        return json(request, env, {
          bundles: bundleList().map(function (b) {
            return Object.assign({}, b, { yours: bundleQuote(b, holder) });
          }),
          tiers: BUNDLE_TIERS,
          validDays: BUNDLE_VALID_DAYS,
          holder: !!holder,
          tier: holder,
          discountPct: discountPctFor(holder),
          policy: BUNDLE_POLICY,
          payTo: await payeeFor(env, siteOf(url, null))
        });
      }

      if (path === '/api/bundle/watch' && request.method === 'GET') {
        return watchPayment(request, env, CHECKOUTS.bundle, String(url.searchParams.get('ref') || '').trim());
      }

      // Holds a bundle and locks its price. `slots` is optional: give it the
      // times now and every session is scheduled before paying, leave it out
      // and the credits are booked whenever suits. Both end up in the same
      // place — a credit is a credit — so this is a timing choice, not two
      // different products.
      if (path === '/api/bundle/hold' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const bundle = bundleById(String(body.bundle || '').trim());
        if (!bundle) return json(request, env, { error: 'unknown bundle' }, 400);
        // Bundles are this site's own product. Going through the card rather
        // than the constant means a creator's site asking for one finds no
        // such service and is refused, instead of selling mine.
        const type = await bookingTypeFor(env, siteOf(url, body), bundle.typeId);
        if (!type) return json(request, env, { error: 'unknown booking type' }, 400);

        const name = String(body.name || '').trim().slice(0, 120);
        const contact = String(body.contact || '').trim().slice(0, 200);
        const brief = String(body.brief || '').trim().slice(0, 2000);
        if (!name || !contact) return json(request, env, { error: 'name and a way to reach you are both needed' }, 400);

        // Scheduling up front is all-or-nothing on purpose. A partly scheduled
        // bundle would have to explain which sessions are held and which are
        // credits, and the buyer would have to keep track of both.
        const slots = Array.isArray(body.slots) ? body.slots.map(Number).filter(Boolean) : [];
        if (slots.length && slots.length !== bundle.qty) {
          return json(request, env, { error: 'pick all ' + bundle.qty + ' times, or none and book them later' }, 400);
        }
        if (slots.length !== new Set(slots).size) {
          return json(request, env, { error: 'two of those times are the same — pick ' + bundle.qty + ' different ones' }, 400);
        }
        for (const t of slots) {
          if (t - Date.now() < MIN_LEAD_HOURS * 3600000) {
            return json(request, env, { error: 'one of those times is too soon — pick times at least a day out' }, 400);
          }
        }

        const wallet = await getSession(request, env).catch(function () { return null; });
        if (!wallet) return signInFirst(request, env);
        if (await tooManyHolds(env, 'bundles', wallet)) {
          return json(request, env, { error: 'you already have bundles waiting for payment — pay for those or let them lapse first' }, 409);
        }
        const holder = wallet ? await perkTier(env, wallet) : null;
        const q = bundleQuote(bundle, holder);

        const site = siteOf(url, body);
        const payTo = await payeeFor(env, site);
        if (site && !payTo) return json(request, env, { error: 'this site cannot take payments yet' }, 503);
        if (site && await paymentsPaused(env, site)) {
          return json(request, env, { error: 'this site has paused new orders' }, 503);
        }
        const cut = await platformCutFor(env, site, usdcUnits(q.total), wallet);

        const ref = bundleRef();
        const reference = newReference();
        const now = Date.now();
        const holdUntil = now + BUNDLE_HOLD_MINUTES * 60000;
        await env.DB.prepare(
          'INSERT INTO bundles (ref, wallet, bundle_id, type_id, qty, base_usd, discount_pct, ' +
          "total_usd, status, hold_until, name, contact, brief, created_at, reference, site_slug, pay_to, " +
          'fee_usdc, fee_to) ' +
          "VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'held', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        ).bind(ref, wallet, bundle.id, type.id, bundle.qty, q.base, q.discountPct,
          q.total, holdUntil, name, contact, brief, now, reference, site, payTo,
          cut ? cut.units : null, cut ? cut.to : null).run();

        // Each session holds its own hour through the same atomic guard a paid
        // booking uses. If one of them loses a race the whole bundle is rolled
        // back rather than sold short — somebody who picked four times and got
        // three has not bought what they chose.
        const row = { ref: ref, wallet: wallet, name: name, contact: contact, brief: brief, site_slug: site, pay_to: payTo };
        const scheduled = [];
        for (const t of slots) {
          const got = await redeemCredit(env, row, type, t, 'held', holdUntil);
          if (!got) {
            await env.DB.prepare("DELETE FROM bookings WHERE bundle_ref = ? AND status = 'held'").bind(ref).run();
            await env.DB.prepare('DELETE FROM bundles WHERE ref = ?').bind(ref).run();
            return json(request, env, { error: 'one of those times just went — pick your times again' }, 409);
          }
          scheduled.push({ ref: got, startsAt: t });
        }

        return json(request, env, {
          ref: ref,
          reference: reference,
          bundle: bundle.id,
          type: type.id,
          qty: bundle.qty,
          quote: q,
          usdc: usdcUnits(q.total),
          usdcMint: USDC_MINT,
          // payTo and usdc keep exactly the meaning they always had -- the
          // creator's address and the FULL total -- so a page loaded before
          // the split still pays correctly, and that payment settles. The
          // split is three new fields a newer page reads instead.
          payTo: payTo,
          feeTo: cut ? cut.to : null,
          feeUsdc: cut ? cut.units : 0,
          payeeUsdc: usdcUnits(q.total) - (cut ? cut.units : 0),
          scheduled: scheduled,
          // nothing scheduled yet means the credits are booked later
          bookLater: !slots.length,
          holdUntil: holdUntil,
          serverNow: now,
          policy: BUNDLE_POLICY
        });
      }

      if (path === '/api/bundle/confirm' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const ref = String(body.ref || '').trim();
        const signature = String(body.signature || '').trim();
        if (!ref || !signature) return json(request, env, { error: 'reference and signature are both needed' }, 400);

        const b = await env.DB.prepare('SELECT * FROM bundles WHERE ref = ?').bind(ref).first();
        if (!b) return json(request, env, { error: 'no bundle with that reference' }, 404);
        if (b.status === 'paid') {
          return json(request, env, {
            ok: true, alreadyPaid: true,
            bundle: publicBundle(b, await bundleCredits(env, b)),
            sessions: await bundleSessions(env, ref)
          });
        }
        if (b.status !== 'held' && b.status !== 'expired') {
          return json(request, env, { error: 'that bundle is not awaiting payment' }, 409);
        }
        if (!env.TREASURY_WALLET) {
          await logError(env, 'bundle.confirm', 'TREASURY_WALLET unset — refusing to confirm');
          return json(request, env, { error: 'payments are not switched on yet' }, 503);
        }
        const payer = b.wallet || (await getSession(request, env).catch(function () { return null; }));
        if (!payer) return json(request, env, { error: 'connect the wallet that paid' }, 400);

        const st = await settlePayment(env, CHECKOUTS.bundle, b, signature, payer);
        if (st.status === 'unpaid') return json(request, env, { error: st.error }, 402);
        if (st.status === 'settling') return json(request, env, { pending: true }, 202);
        if (st.status === 'paid') await markBundlePaid(env, ref, signature);

        const fresh = await env.DB.prepare('SELECT * FROM bundles WHERE ref = ?').bind(ref).first();
        return json(request, env, {
          ok: st.status === 'paid',
          bundle: publicBundle(fresh, await bundleCredits(env, fresh)),
          sessions: await bundleSessions(env, ref)
        });
      }

      // Spends one credit on an hour. The only thing the buyer was asked to
      // keep is the reference, so the reference is all this asks for.
      if (path === '/api/bundle/redeem' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const ref = String(body.ref || '').trim().toUpperCase();
        const startsAt = Number(body.startsAt);
        if (!ref) return json(request, env, { error: 'which bundle?' }, 400);

        const b = await env.DB.prepare('SELECT * FROM bundles WHERE ref = ?').bind(ref).first();
        if (!b) return json(request, env, { error: 'no bundle with that reference' }, 404);
        // A seen reference used to be enough to spend somebody's credits
        // (security fix 2026-10-29). Owned bundles now need their wallet.
        if (!(await ownsRow(request, env, b))) {
          return json(request, env, { error: 'sign in with the wallet that bought this bundle to use it', signIn: true }, 403);
        }
        if (b.status !== 'paid') return json(request, env, { error: 'that bundle is not paid for yet' }, 409);

        const credits = await bundleCredits(env, b);
        if (credits.expired) {
          return json(request, env, { error: 'those credits expired on ' + new Date(b.expires_at).toISOString().slice(0, 10) }, 409);
        }
        if (credits.left < 1) return json(request, env, { error: 'every session in that bundle is booked' }, 409);

        // Already paid for, so it is read off the full card: a service taken
        // down after the bundle was sold must not strand the credits.
        const type = await soldTypeFor(env, b.site_slug || null, b.type_id);
        if (!type) return json(request, env, { error: 'unknown booking type' }, 400);

        if (type.mode === 'slot') {
          if (!startsAt) return json(request, env, { error: 'pick a time' }, 400);
          if (startsAt - Date.now() < MIN_LEAD_HOURS * 3600000) {
            return json(request, env, { error: 'that time is too soon — pick one at least a day out' }, 400);
          }
          const open = await openSlots(env, type, b.site_slug || null);
          if (!open.some(function (sl) { return sl.starts === startsAt; })) {
            return json(request, env, { error: 'that slot just went — pick another' }, 409);
          }
        }

        // Confirmed, not held: the bundle it comes out of is already paid, so
        // there is nothing for this session to wait on.
        const got = await redeemCredit(env, b, type, startsAt, 'confirmed', null);
        if (!got) return json(request, env, { error: 'that slot just went — pick another' }, 409);

        const cal = await calendarSync(env, 'booking', got);
        await alert(env, '🎟️ Bundle credit used — ' + b.ref + ' → ' + got + ' — ' + type.name +
          (startsAt ? ' on ' + new Date(startsAt).toISOString() : '') +
          customerLine(b) +
          '\n' + (credits.left - 1) + ' of ' + b.qty + ' left' +
          (cal.ok ? '' : '\n⚠️ not on the calendar: ' + (cal.error || cal.skipped)));

        const fresh = await env.DB.prepare('SELECT * FROM bundles WHERE ref = ?').bind(ref).first();
        return json(request, env, {
          ok: true,
          booking: publicBooking(await env.DB.prepare('SELECT * FROM bookings WHERE ref = ?').bind(got).first()),
          bundle: publicBundle(fresh, await bundleCredits(env, fresh)),
          sessions: await bundleSessions(env, ref)
        });
      }

      if (path === '/api/bundle/lookup' && request.method === 'GET') {
        const ref = String(url.searchParams.get('ref') || '').trim().toUpperCase();
        if (!ref) return json(request, env, { error: 'which bundle?' }, 400);
        const b = await env.DB.prepare('SELECT * FROM bundles WHERE ref = ?').bind(ref).first();
        if (!b) return json(request, env, { error: 'no bundle with that reference' }, 404);
        const credits = await bundleCredits(env, b);
        const type = await soldTypeFor(env, b.site_slug || null, b.type_id);
        const mine = b.wallet ? await ownsRow(request, env, b) : false;
        const sess = await bundleSessions(env, ref);
        return json(request, env, {
          kind: 'bundle',
          bundle: mine ? publicBundle(b, credits) : redactForStranger(publicBundle(b, credits)),
          sessions: mine ? sess : sess.map(redactForStranger),
          typeName: type ? type.name : b.type_id,
          minutes: type ? type.minutes : null,
          mode: type ? type.mode : null
        });
      }

      if (path === '/api/booking/lookup' && request.method === 'GET') {
        const ref = String(url.searchParams.get('ref') || '').trim();
        if (!ref) return json(request, env, { error: 'which booking?' }, 400);
        const b = await env.DB.prepare('SELECT * FROM bookings WHERE ref = ?').bind(ref).first();
        if (b) {
          // The brief can hold private detail; the owner sees it, a stranger
          // holding the reference sees only the booking itself.
          const mine = b.wallet ? await ownsRow(request, env, b) : false;
          return json(request, env, mine
            ? { kind: 'booking', booking: publicBooking(b), details: b.details || null }
            : { kind: 'booking', booking: redactForStranger(publicBooking(b)), details: null, hasDetails: !!b.details });
        }
        // An advertiser looking for the run they paid for, most likely to
        // finish the artwork they left behind.
        const a = await env.DB.prepare('SELECT * FROM banner_bookings WHERE ref = ?').bind(ref).first();
        if (a) {
          return json(request, env, {
            kind: 'banner',
            banner: {
              ref: a.ref, weeks: a.weeks, startsAt: a.starts_at, endsAt: a.ends_at,
              total: a.total_usd, status: a.status, approved: !!a.approved,
              hasCreative: !!(a.headline || a.image_url)
            }
          });
        }
        // A bundle reference is still just a reference to whoever typed it,
        // so the one box on the page finds either.
        const p = await env.DB.prepare('SELECT * FROM bundles WHERE ref = ?').bind(ref).first();
        if (p) {
          const type = await soldTypeFor(env, p.site_slug || null, p.type_id);
          const mineP = p.wallet ? await ownsRow(request, env, p) : false;
          const sessP = await bundleSessions(env, p.ref);
          return json(request, env, {
            kind: 'bundle',
            bundle: mineP ? publicBundle(p, await bundleCredits(env, p)) : redactForStranger(publicBundle(p, await bundleCredits(env, p))),
            sessions: mineP ? sessP : sessP.map(redactForStranger),
            typeName: type ? type.name : p.type_id,
            minutes: type ? type.minutes : null,
            mode: type ? type.mode : null
          });
        }
        return json(request, env, { error: 'no booking with that reference' }, 404);
      }

      // ── public: leaderboard ──
      // ── the draw, published so it can be checked ──
      if (path === '/api/mission/draw' && request.method === 'GET') {
        const missionId = url.searchParams.get('mission');
        if (!missionId) return json(request, env, { error: 'which mission?' }, 400);
        const row = await env.DB.prepare(
          'SELECT * FROM mission_draws WHERE mission_id = ?'
        ).bind(missionId).first();
        if (!row) return json(request, env, { error: 'no draw for that mission' }, 404);
        return json(request, env, {
          mission: row.mission_id,
          snapshotHash: row.snapshot_hash,
          totalTickets: row.total_tickets,
          winnerCount: row.winner_count,
          entries: row.snapshot.split('\n').filter(Boolean).map(function (l) {
            const at = l.lastIndexOf(':');
            return { wallet: l.slice(0, at), tickets: Number(l.slice(at + 1)) };
          }),
          randomness: row.randomness || null,
          winners: row.winners ? JSON.parse(row.winners) : null,
          onChain: {
            programId: DRAW_PROGRAM_ID,
            drawAccount: row.draw_account || null,
            commitSignature: row.commit_signature || null,
            fulfillSignature: row.fulfill_signature || null
          },
          committedAt: row.created_at,
          drawnAt: row.drawn_at || null,
          howToVerify: 'sha256 of the entry lines joined by newline must equal snapshotHash, which is stored on-chain in drawAccount before randomness existed. Re-run the published selection over randomness to reproduce winners.'
        });
      }

      if (path === '/api/leaderboard' && request.method === 'GET') {
        const rows = await env.DB.prepare(
          'SELECT p.wallet AS wallet, ' +
          '  p.points + COALESCE(s.banked, 0) + ' +
          '  CASE WHEN s.staked = 1 AND s.since > 0 ' +
          // The same split as stakePointsPerRanger, in SQL, so the board and
          // the balance cannot drift apart across the cutover.
          '    THEN CAST((' +
          '      (MAX(0, MIN(?, ?) - s.since) / 86400000.0) * ? + ' +
          '      (MAX(0, ? - MAX(s.since, ?)) / 86400000.0) * ?' +
          '    ) * s.count AS INTEGER) ' +
          '    ELSE 0 END AS points ' +
          'FROM players p LEFT JOIN stakes s ON s.wallet = p.wallet ' +
          'WHERE p.points > 0 OR s.staked = 1 ' +
          'ORDER BY points DESC, p.wallet ASC LIMIT 100'
        ).bind(
          Date.now(), STAKE_RATE_CHANGED_AT, STAKE_OLD_RATE_PER_DAY,
          Date.now(), STAKE_RATE_CHANGED_AT, STAKE_RATE_PER_DAY
        ).all();
        return json(request, env, { players: (rows.results || []).filter(function (r) { return r.points > 0; }) });
      }

      // ── step 1: request a nonce ──
      if (path === '/api/nonce' && request.method === 'POST') {
        // Malformed or empty JSON is a 400, not a 500 (I10).
        const { wallet } = (await request.json().catch(function () { return null; })) || {};
        if (!isWallet(wallet)) return json(request, env, { error: 'bad wallet' }, 400);
        const nonce = randomToken();
        const nonceExpires = Date.now() + NONCE_TTL_MS;
        // Which origin asked settles the scope BEFORE the user signs. Decide
        // it at redemption instead and the choice of what the signature is
        // worth is made after they have already signed it.
        const asked = request.headers.get('Origin');
        const elsewhere = asked && !originAllowed(asked, env);
        const fromSite = elsewhere ? await creatorOriginAllowed(env, asked) : null;
        if (elsewhere && !fromSite) return json(request, env, { error: 'not found' }, 404);
        // Off by default: no creator-domain sign-in is minted until somebody
        // turns the switch on, which waits on knowing which wallets warn.
        if (fromSite && !creatorSignInLive(env)) {
          return json(request, env, { error: 'signing in here is not switched on yet' }, 403);
        }
        await env.DB.prepare(
          'INSERT INTO nonces (nonce, wallet, expires, origin, site_slug) VALUES (?, ?, ?, ?, ?)'
        ).bind(nonce, wallet, nonceExpires, fromSite ? asked : null, fromSite).run();
        // The host, not the origin: what a person recognises is the name they
        // typed, and the scheme is noise in a wallet dialog.
        const forHost = fromSite ? new URL(asked).hostname : null;
        return json(request, env, { nonce, message: signInMessage(wallet, nonce, nonceExpires, forHost) });
      }

      // ── step 2: exchange a signature for a session ──
      if (path === '/api/session' && request.method === 'POST') {
        const { wallet, nonce, signature } = (await request.json().catch(function () { return null; })) || {};
        if (!isWallet(wallet) || typeof nonce !== 'string' || !nonce || typeof signature !== 'string' || !signature) {
          return json(request, env, { error: 'missing fields' }, 400);
        }
        const row = await env.DB.prepare(
          'SELECT wallet, expires, origin, site_slug FROM nonces WHERE nonce = ?'
        ).bind(nonce).first();
        if (!row || row.wallet !== wallet || row.expires < Date.now()) {
          return json(request, env, { error: 'nonce invalid or expired' }, 401);
        }
        // Spendable only where it was issued. Otherwise a sign-in begun on
        // solquicks.com could be finished from a creator's domain, or the
        // reverse, and the scope would be whatever the redeemer preferred.
        //
        // Compared as the SCOPE, not as the raw header: our own origins are
        // stored as NULL, so comparing headers made every ordinary sign-in on
        // solquicks.com fail against its own nonce. Derive it the same way
        // both times or the two ends do not meet.
        const presented = request.headers.get('Origin');
        const presentedSite = presented && !originAllowed(presented, env) ? presented : null;
        if (presentedSite !== (row.origin || null)) {
          return json(request, env, { error: 'nonce invalid or expired' }, 401);
        }
        // one-shot: burn the nonce whatever happens next
        await env.DB.prepare('DELETE FROM nonces WHERE nonce = ?').bind(nonce).run();

        let ok = false;
        // Verified against the message for the origin the nonce was ISSUED
        // for, not for the one redeeming it. They are already required to
        // match above, and taking it from the row means the signature is
        // checked against exactly what the person was shown.
        const signedFor = row.origin ? new URL(row.origin).hostname : null;
        try {
          ok = await verifySignature(wallet, signInMessage(wallet, nonce, row.expires, signedFor), signature);
        } catch (e) { ok = false; }
        if (!ok) return json(request, env, { error: 'signature did not verify' }, 401);

        const token = randomToken();
        // The nonce carried the scope here, so the session inherits it rather
        // than reading a header a second time.
        const onSite = row.site_slug || null;
        const expires = Date.now() + (onSite ? CREATOR_SESSION_TTL_MS : SESSION_TTL_MS);
        await ensurePlayer(env, wallet);
        await env.DB.prepare(
          'INSERT INTO sessions (token, wallet, expires, origin, site_slug) VALUES (?, ?, ?, ?, ?)'
        ).bind(token, wallet, expires, onSite ? row.origin : null, onSite).run();
        // A creator's domain is told who signed in and nothing else. The full
        // answer carries Fox Points, the last fifty events, stake and staked
        // mints -- an account summary that a shop has no business reading and
        // a stolen domain even less. Found in review; I had returned the same
        // body to both, which is the kind of thing that is invisible until
        // somebody reads the response rather than the route list.
        if (onSite) return json(request, env, { token, expires, wallet });
        return json(request, env, { token, expires, player: await playerState(env, wallet) });
      }

      // ── creator plans (checkout.js) ──
      if (path.startsWith('/api/checkout/')) {
        const planRes = await handleCheckoutRequest(path, request, env, checkoutDeps());
        return planRes || json(request, env, { error: 'not found' }, 404);
      }

      // ── buying a domain (domains.js) ──
      if (path.startsWith('/api/domains/')) {
        if (path === '/api/domains/search' && await rateLimited(request, env, 'domains:all', null)) return tooMany(request, env);
        const domainRes = await handleDomainRequest(path, request, env, checkoutDeps(ctx));
        return domainRes || json(request, env, { error: 'not found' }, 404);
      }

      // ── community takeover (takeover.js) ──
      if (path === '/api/takeover' || path.startsWith('/api/takeover/')) {
        const sent = request.method === 'POST' ? await request.json().catch(function () { return null; }) : null;
        const body = sent && typeof sent === 'object' ? sent : {};
        const takeoverRes = await handleTakeoverRequest(path, request, env, takeoverDeps(), siteOf(url, body), body);
        return takeoverRes || json(request, env, { error: 'not found' }, 404);
      }

      // ── finance tools (finance.js) ──
      // Public reads, plus the admin revenue view, which checks the session
      // and the admin list itself.
      if (path.startsWith('/api/finance/')) {
        const finRes = await handleFinanceRequest(path, request, env, ctx, financeDeps(), BUILD);
        return finRes || json(request, env, { error: 'not found' }, 404);
      }

      // ── the game ──
      // Ahead of the session gate on purpose: the leaderboard is public, and
      // match/start and match/end authenticate the game server with its own
      // secret. Each game route enforces its own auth (see game/routes.js); the
      // ones that touch a player's points still require a session.
      if (path.startsWith('/api/game/')) {
        const gameRes = await handleGameRequest(path, request, env, {
          json, getSession, ensurePlayer, addPoints, isWallet, badgesFor, rateLimited, tooMany, alert
        });
        return gameRes || json(request, env, { error: 'not found' }, 404);
      }

      // Every route past the session gate, by name. A path that is none of
      // them is a 404 rather than "not signed in", which sent people and
      // scanners the wrong way (I11). test/hardening.test.mjs reads the
      // routes below the gate out of this file and fails if this list drifts.
      if (!SESSION_ROUTES.has(path)) return json(request, env, { error: 'not found' }, 404);

      // ── everything below needs a session ──
      const wallet = await getSession(request, env);
      if (!wallet) {
        return isSwapApiPath(request)
          ? swapError(request, env, 401, 'NOT_SIGNED_IN', 'not signed in')
          : json(request, env, { error: 'not signed in' }, 401);
      }

      if (await rateLimited(request, env, path, wallet)) return tooMany(request, env);

      // ── sign out (L6) ── ends this session on the server, not just in the
      // browser that held it.
      if (path === '/api/logout' && request.method === 'POST') {
        const auth = request.headers.get('Authorization') || '';
        await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(auth.slice(7)).run();
        return json(request, env, { ok: true });
      }

      // ── coin flip (points only) ──
      // No money in or out — points are staked against points. The outcome is
      // decided here, with cryptographic randomness, and the wager is deducted
      // before the coin is flipped so a dropped connection cannot mean a free
      // win. Rejection sampling keeps heads and tails exactly even.
      if (path === '/api/flip' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const wager = Math.floor(Number(body.wager) || 0);
        const call = body.call === 'tails' ? 'tails' : 'heads';

        if (wager < FLIP_MIN) return json(request, env, { error: 'Minimum wager is ' + FLIP_MIN + ' points.' }, 400);
        if (wager > FLIP_MAX) return json(request, env, { error: 'Maximum wager is ' + FLIP_MAX + ' points.' }, 400);

        // Earned points only (owner's decision, 2026-12-22): points bought with
        // USDC now buy things in the game, so they never go on a coin toss.
        const p = await env.DB.prepare('SELECT points, bought FROM players WHERE wallet = ?').bind(wallet).first();
        const earned = p ? p.points - p.bought : 0;
        if (earned < wager) {
          return json(request, env, { error: p && p.bought
            ? 'Only earned points can be wagered. You have ' + earned + ' of those.'
            : 'Not enough points. You have ' + earned + '.' }, 400);
        }

        // take the wager first, so a crash mid-flip can never pay out for free.
        // The balance check is part of the write (security fix 2026-10-29,
        // M1): two flips racing past the SELECT above used to both deduct and
        // drive the balance negative. Only a write that changed a row may flip.
        const took = await env.DB.prepare('UPDATE players SET points = points - ?, updated_at = ? WHERE wallet = ? AND points - bought >= ?')
          .bind(wager, Date.now(), wallet, wager).run();
        if (!took.meta || took.meta.changes !== 1) {
          return json(request, env, { error: 'Not enough points for that wager.' }, 400);
        }

        const buf = new Uint32Array(1);
        let v;
        do { crypto.getRandomValues(buf); v = buf[0]; } while (v >= 0xFFFFFFFE); // keep it exactly even
        const result = (v % 2 === 0) ? 'heads' : 'tails';
        const won = result === call;

        if (won) {
          await addPoints(env, wallet, 'flip_win', wager * 2);
        } else {
          await env.DB.prepare('INSERT INTO events (wallet, type, points, ts) VALUES (?, ?, ?, ?)')
            .bind(wallet, 'flip_loss', -wager, Date.now()).run();
        }
        await env.DB.prepare('INSERT INTO flips (wallet, wager, won, ts) VALUES (?, ?, ?, ?)')
          .bind(wallet, wager, won ? 1 : 0, Date.now()).run();

        return json(request, env, {
          call: call, result: result, won: won,
          delta: won ? wager : -wager,
          player: await playerState(env, wallet)
        });
      }

      // how the coin has actually landed, so the odds are checkable
      if (path === '/api/flip/stats' && request.method === 'GET') {
        const r = await env.DB.prepare(
          'SELECT COUNT(*) AS total, SUM(won) AS wins FROM flips'
        ).first();
        const mine = await env.DB.prepare(
          'SELECT COUNT(*) AS total, SUM(won) AS wins FROM flips WHERE wallet = ?'
        ).bind(wallet).first();
        return json(request, env, {
          all: { total: (r && r.total) || 0, wins: (r && r.wins) || 0 },
          mine: { total: (mine && mine.total) || 0, wins: (mine && mine.wins) || 0 }
        });
      }

      // ── missions ──
      if (path === '/api/mission' && request.method === 'GET') {
        const mission = await currentMission(env);
        const standing = await missionStanding(env, wallet, mission);
        const rewards = await env.DB.prepare(
          'SELECT id, mission_id, kind, amount, detail, claimed FROM mission_rewards ' +
          'WHERE wallet = ? ORDER BY claimed ASC, id DESC LIMIT 50'
        ).bind(wallet).all();
        // how much of the field this wallet represents, for a sense of the odds
        const totals = await env.DB.prepare(
          'SELECT COUNT(DISTINCT wallet) AS holders, COUNT(*) AS rangers FROM staked_nfts'
        ).first();
        return json(request, env, {
          standing: standing,
          rewards: rewards.results || [],
          field: { holders: (totals && totals.holders) || 0, rangers: (totals && totals.rangers) || 0 }
        });
      }

      // Rewards sit against the wallet until claimed — nothing is pushed out,
      // so a quiet wallet never loses anything and claiming brings people back.
      if (path === '/api/mission/claim' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const id = Number(body.id);
        if (!id) return json(request, env, { error: 'which reward?' }, 400);

        const reward = await env.DB.prepare(
          'SELECT * FROM mission_rewards WHERE id = ? AND wallet = ?'
        ).bind(id, wallet).first();
        if (!reward) return json(request, env, { error: 'reward not found' }, 404);
        if (reward.claimed) return json(request, env, { error: 'already claimed' }, 409);

        // mark first, then credit — a double-click cannot pay twice
        const marked = await env.DB.prepare(
          'UPDATE mission_rewards SET claimed = 1, claimed_at = ? WHERE id = ? AND claimed = 0'
        ).bind(Date.now(), id).run();
        if (!marked.meta || marked.meta.changes === 0) {
          return json(request, env, { error: 'already claimed' }, 409);
        }

        if (reward.kind === 'points' && reward.amount > 0) {
          await addPoints(env, wallet, 'mission', reward.amount);
        }

        return json(request, env, {
          claimed: { kind: reward.kind, amount: reward.amount, detail: reward.detail },
          player: await playerState(env, wallet)
        });
      }

      // What a swap of this size would be worth, so the page can say it up front
      // rather than after the fact.
      // Points for burning, paid per account actually closed — verified from
      // the transaction, not from what the page claims.
      if (path === '/api/cleanup/award' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const signature = String(body.signature || '').trim();
        if (!signature) return json(request, env, { error: 'which transaction?' }, 400);

        const seen = await env.DB.prepare('SELECT points FROM swap_awards WHERE signature = ?')
          .bind(signature).first();
        if (seen) return json(request, env, { awarded: 0, already: true, player: await playerState(env, wallet) });

        let burns = 0, closes = 0;
        try {
          const tx = await rpcCall(env, 'getTransaction',
            [signature, { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0, commitment: 'confirmed' }]);
          if (!tx) return json(request, env, { error: 'not found yet' }, 400);
          if (tx.meta && tx.meta.err) return json(request, env, { error: 'that transaction failed' }, 400);
          const keys = tx.transaction.message.accountKeys.map(function (k) { return k.pubkey || k; });
          if (keys[0] !== wallet) return json(request, env, { error: 'that was not signed by your wallet' }, 400);
          // Security fix 2026-10-29 (L1): only real cleanup is paid. An
          // account opened in this same transaction and closed again costs
          // nothing once the rent comes back, and burning zero tokens burns
          // nothing, so both used to be free points up to the daily cap.
          const all = (tx.transaction.message.instructions || []).slice();
          for (const inner of (tx.meta && tx.meta.innerInstructions) || []) {
            for (const ix of inner.instructions || []) all.push(ix);
          }
          const openedHere = new Set();
          for (const ix of all) {
            const t = ix.parsed && ix.parsed.type, info = (ix.parsed && ix.parsed.info) || {};
            if (t === 'createAccount' || t === 'createAccountWithSeed') { if (info.newAccount) openedHere.add(info.newAccount); }
            else if (t === 'initializeAccount' || t === 'initializeAccount2' || t === 'initializeAccount3' ||
                     t === 'create' || t === 'createIdempotent') { if (info.account) openedHere.add(info.account); }
          }
          for (const ix of tx.transaction.message.instructions || []) {
            const t = ix.parsed && ix.parsed.type, info = (ix.parsed && ix.parsed.info) || {};
            if (info.account && openedHere.has(info.account)) continue;
            if (t === 'burn' || t === 'burnChecked') {
              const amt = String(info.amount != null ? info.amount : (info.tokenAmount && info.tokenAmount.amount) || '0');
              if (/^[0-9]+$/.test(amt) && /[1-9]/.test(amt)) burns++;
            } else if (t === 'closeAccount') closes++;
          }
        } catch (e) {
          await logError(env, 'cleanup.award', (e && e.message) || e);
          return json(request, env, { error: 'could not read that transaction' }, 502);
        }
        // a burn is always paired with a close, so only the surplus closes are
        // counted at the lower rate — nobody is paid twice for one account
        const bareCloses = Math.max(0, closes - burns);
        const earned = burns * BURN_POINTS_PER_ACCOUNT + bareCloses * CLOSE_POINTS_PER_ACCOUNT;
        if (earned === 0) return json(request, env, { awarded: 0, player: await playerState(env, wallet) });

        const dayStart = Date.now() - (Date.now() % 86400000);

        // A page that retries, or two tabs at once, used to hit the primary key and
        // hand the person a 500 for a cleanup that had already been paid.
        // The daily cap is applied inside the insert (security fix 2026-10-29,
        // M1). Cleanup rows are the usd = 0 rows of swap_awards, one per paid
        // cleanup, so they are what the cap counts.
        const wrote = await env.DB.prepare(
          'INSERT INTO swap_awards (signature, wallet, usd, points, ts) ' +
          'SELECT ?, ?, 0, MIN(?, MAX(0, ? - (SELECT COALESCE(SUM(points), 0) FROM swap_awards WHERE wallet = ? AND usd = 0 AND ts >= ?))), ? WHERE 1 ' +
          'ON CONFLICT(signature) DO NOTHING'
        ).bind(signature, wallet, earned, BURN_POINTS_DAILY_CAP, wallet, dayStart, Date.now()).run();
        if (wrote.meta.changes !== 1) {
          return json(request, env, { awarded: 0, already: true, player: await playerState(env, wallet) });
        }
        const got = await env.DB.prepare('SELECT points FROM swap_awards WHERE signature = ?').bind(signature).first();
        const points = (got && got.points) || 0;
        const room = points < earned ? points : BURN_POINTS_DAILY_CAP;
        if (points > 0) await addPoints(env, wallet, 'cleanup', points);

        return json(request, env, {
          awarded: points, burned: burns, closed: bareCloses,
          cappedOut: points === 0 && room === 0,
          dailyCap: BURN_POINTS_DAILY_CAP,
          player: await playerState(env, wallet)
        });
      }

      if (path === '/api/swap/points' && request.method === 'GET') {
        const dayStart = Date.now() - (Date.now() % 86400000);
        const today = await env.DB.prepare(
          'SELECT COALESCE(SUM(points), 0) AS n FROM swap_awards WHERE wallet = ? AND ts >= ?'
        ).bind(wallet, dayStart).first();
        const used = (today && today.n) || 0;
        return json(request, env, {
          perUsd: SWAP_POINTS_PER_USD,
          minUsd: SWAP_POINTS_MIN_USD,
          dailyCap: SWAP_POINTS_DAILY_CAP,
          usedToday: used,
          remaining: Math.max(0, SWAP_POINTS_DAILY_CAP - used)
        });
      }

      if (path === '/api/swap/award' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const signature = String(body.signature || '').trim();
        if (!signature) return swapError(request, env, 400, 'BAD_SIGNATURE', 'which swap?');

        const a = await awardSwapPointsFor(env, signature, wallet);
        // always 400 here, "not found yet" included: the page retries on the
        // sentence, and changing the status would change what it does
        if (!a.ok) return swapError(request, env, 400, swapErrorCode(a.error, 'AWARD_FAILED'), a.error);
        if (a.tooSmall) {
          return json(request, env, {
            awarded: 0,
            note: 'Swaps under $' + SWAP_POINTS_MIN_USD + ' do not earn points.',
            player: await playerState(env, wallet)
          });
        }
        if (a.already) return json(request, env, { awarded: 0, already: true, player: await playerState(env, wallet) });

        return json(request, env, {
          awarded: a.awarded,
          usd: Math.round(a.usd * 100) / 100,
          cappedOut: !!a.cappedOut,
          dailyCap: SWAP_POINTS_DAILY_CAP,
          player: await playerState(env, wallet)
        });
      }

      // ── invites ──
      // Everything a wallet needs to share a link and see what it has earned.
      if (path === '/api/invite' && request.method === 'GET') {
        const code = await inviteCodeFor(env, wallet);
        const balance = await inviteBalance(env, wallet);
        const invited = await env.DB.prepare(
          'SELECT COUNT(*) AS n, COALESCE(SUM(bonus_paid), 0) AS traded FROM invites WHERE referrer = ?'
        ).bind(wallet).first();
        const mine = await env.DB.prepare(
          'SELECT code, bound_at FROM invites WHERE wallet = ?'
        ).bind(wallet).first();
        const queued = await env.DB.prepare(
          "SELECT id, usd, requested_at FROM invite_claims WHERE wallet = ? AND status = 'queued' ORDER BY id"
        ).bind(wallet).all();

        return json(request, env, {
          code: code,
          // The rate is read now, not stored: it is whatever the wallet is when
          // the swap happens.
          sharePct: await inviteSharePct(env, wallet),
          rangerPct: INVITE_RANGER_PCT,
          basePct: INVITE_BASE_PCT,
          pointsPct: INVITE_POINTS_PCT,
          refereePoints: INVITE_REFEREE_POINTS,
          refereeMinUsd: INVITE_REFEREE_MIN_USD,
          claimMinUsd: INVITE_CLAIM_MIN_USD,
          invited: (invited && invited.n) || 0,
          // How many of them actually traded. The difference between this and
          // the count above is the honest measure of whether it is working.
          traded: (invited && invited.traded) || 0,
          earnedUsd: balance.earnedUsd,
          availableUsd: balance.available,
          claimedUsd: balance.claimedUsd,
          pointsEarned: balance.points,
          paidSwaps: balance.swaps,
          claimable: balance.available >= INVITE_CLAIM_MIN_USD,
          queuedClaims: (queued.results || []),
          invitedBy: mine ? mine.code : null
        });
      }

      // Ties this wallet to whoever owns the code. First touch wins and it is
      // never reassigned, so the checks below are the only chance to get it
      // right.
      if (path === '/api/invite/bind' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const code = String(body.code || '').trim().toUpperCase();
        if (!code) return json(request, env, { error: 'which code?' }, 400);

        const owner = await env.DB.prepare('SELECT wallet FROM invite_codes WHERE code = ?').bind(code).first();
        if (!owner) return json(request, env, { error: 'no such code' }, 404);
        if (owner.wallet === wallet) return json(request, env, { error: 'that is your own code' }, 400);

        const already = await env.DB.prepare('SELECT code FROM invites WHERE wallet = ?').bind(wallet).first();
        if (already) {
          return json(request, env, {
            error: already.code === code ? 'you already used that code' : 'this wallet already used a code'
          }, 409);
        }

        // A wallet that has already traded here was never referred: without
        // this, the first move is to DM existing users and get paid on volume
        // that was always coming.
        const traded = await env.DB.prepare('SELECT signature FROM swaps WHERE wallet = ? LIMIT 1').bind(wallet).first();
        if (traded) {
          return json(request, env, { error: 'this wallet has already swapped here, so a code cannot be added now' }, 409);
        }

        const wrote = await env.DB.prepare(
          'INSERT INTO invites (wallet, referrer, code, bound_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING'
        ).bind(wallet, owner.wallet, code, Date.now()).run();
        if (wrote.meta.changes !== 1) return json(request, env, { error: 'this wallet already used a code' }, 409);

        return json(request, env, {
          ok: true, code: code,
          // Said here so the page never has to promise points for arriving.
          note: 'Swap $' + INVITE_REFEREE_MIN_USD + ' or more and you earn ' + INVITE_REFEREE_POINTS + ' Fox Points.'
        });
      }

      // Asks to be paid. Queues what is owed — nothing here signs or sends
      // anything; the USDC goes out by hand.
      if (path === '/api/invite/claim' && request.method === 'POST') {
        const balance = await inviteBalance(env, wallet);
        if (balance.available < INVITE_CLAIM_MIN_USD) {
          return json(request, env, {
            error: 'there is $' + balance.available.toFixed(2) + ' to claim, and the minimum is $' + INVITE_CLAIM_MIN_USD
          }, 400);
        }
        // Claims the amount that was read a line ago. Anything earned between
        // then and now stays on the balance for the next claim rather than
        // being swept into this one.
        //
        // The read above and this write are two round trips, and two claims
        // fired at once would both pass the check and both be queued — owing
        // twice what was earned. So the balance is re-checked inside the
        // insert, which the database runs as one statement, and only one of
        // them can land. Same guard the booking holds use.
        const wrote = await env.DB.prepare(
          "INSERT INTO invite_claims (wallet, usd, status, requested_at) " +
          "SELECT ?, ?, 'queued', ? WHERE (" +
          "  (SELECT COALESCE(SUM(usd), 0) FROM invite_earnings WHERE referrer = ?)" +
          "  - (SELECT COALESCE(SUM(usd), 0) FROM invite_claims WHERE wallet = ? AND status IN ('queued', 'paid'))" +
          ") >= ?"
        ).bind(wallet, balance.available, Date.now(), wallet, wallet, balance.available).run();
        if (wrote.meta.changes !== 1) {
          return json(request, env, { error: 'that balance has already been claimed' }, 409);
        }
        await alert(env, '💸 Invite payout requested — ' + wallet + ' · $' + balance.available.toFixed(2) +
          '\nPay in USDC, then mark it paid with /api/admin/invite/paid');
        return json(request, env, { ok: true, claimed: balance.available, balance: await inviteBalance(env, wallet) });
      }

      if (path === '/api/me' && request.method === 'GET') {
        return json(request, env, { player: await playerState(env, wallet) });
      }

      if (path === '/api/visit' && request.method === 'POST') {
        const today = new Date().toISOString().slice(0, 10);
        const p = await env.DB.prepare('SELECT last_visit FROM players WHERE wallet = ?').bind(wallet).first();
        if (p && p.last_visit === today) {
          return json(request, env, { awarded: 0, player: await playerState(env, wallet) });
        }
        // The update is the lock (L7): two racing visits both pass the SELECT,
        // but only the one that changed last_visit is paid.
        await ensurePlayer(env, wallet);
        const mark = await env.DB.prepare('UPDATE players SET last_visit = ? WHERE wallet = ? AND last_visit IS NOT ?').bind(today, wallet, today).run();
        if (!mark.meta || mark.meta.changes !== 1) {
          return json(request, env, { awarded: 0, player: await playerState(env, wallet) });
        }
        await addPoints(env, wallet, 'visit', AWARDS.visit);
        return json(request, env, { awarded: AWARDS.visit, player: await playerState(env, wallet) });
      }

      // Once the escrow program is live on mainnet, off-chain staking must stop
      // accepting new positions or the two records diverge. Existing stakers can
      // still read and unstake; they simply cannot add more.
      if (path === '/api/stake' && request.method === 'POST' && env.STAKING_ONCHAIN === 'true') {
        return json(request, env, {
          error: 'Staking has moved on-chain. Unstake here, then stake again to lock your Ranger in the vault.',
          onchain: true
        }, 409);
      }

      // which Rangers this wallet holds, and which are already staked
      if (path === '/api/rangers' && request.method === 'GET') {
        const owned = await listRangers(env, wallet);
        if (owned === null) return json(request, env, { rangers: [], staked: [], verified: false });
        // drop anything that has since left the wallet, and stamp the rest
        await reconcileStake(env, wallet, owned);
        // when each one was locked, so the page can show days staked and what
        // that Ranger has earned so far
        const sinceRows = await env.DB.prepare(
          'SELECT mint, since FROM staked_nfts WHERE wallet = ?'
        ).bind(wallet).all();
        const stakedAt = {};
        for (const r of sinceRows.results || []) stakedAt[r.mint] = r.since;
        return json(request, env, {
          rangers: owned,
          staked: await stakedMints(env, wallet),
          stakedAt: stakedAt,
          verified: true,
          feeLamports: Number(env.STAKE_FEE_LAMPORTS || 0),
          treasury: env.TREASURY_WALLET || null
        });
      }

      if (path === '/api/stake' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const owned = await listRangers(env, wallet);
        if (owned === null) return json(request, env, { error: 'ownership checks unavailable' }, 503);
        const ownedMints = owned.map(function (r) { return r.mint; });
        if (!ownedMints.length) return json(request, env, { error: 'no Moon Ranger in this wallet' }, 403);

        let want = Array.isArray(body.mints) && body.mints.length ? body.mints : ownedMints;
        want = want.filter(function (m) { return ownedMints.indexOf(m) >= 0; });
        if (!want.length) return json(request, env, { error: 'those Rangers are not in this wallet' }, 403);

        await reconcileStake(env, wallet, owned);
        const already = await stakedMints(env, wallet);
        const toAdd = want.filter(function (m) { return already.indexOf(m) < 0; });
        if (!toAdd.length) return json(request, env, { player: await playerState(env, wallet), added: 0 });

        // fee is charged per Ranger newly staked
        const fee = Number(env.STAKE_FEE_LAMPORTS || 0) * toAdd.length;
        const pay = await verifyPayment(env, wallet, body.paymentSignature, fee, 'stake');
        if (!pay.ok) return json(request, env, { error: pay.error, feeLamports: fee }, 402);

        // One active stake per Ranger (H1). A Ranger still staked under some
        // other wallet is one that wallet no longer holds — this one does, the
        // chain says so a few lines up. That stake ends now: the old wallet
        // keeps what it earned up to its last verified check, and no more.
        const marks = toAdd.map(function () { return '?'; }).join(',');
        const others = ((await env.DB.prepare(
          'SELECT wallet, mint FROM staked_nfts WHERE wallet != ? AND mint IN (' + marks + ')'
        ).bind(wallet, ...toAdd).all()).results) || [];
        const byWallet = {};
        for (const o of others) (byWallet[o.wallet] = byWallet[o.wallet] || []).push(o.mint);
        for (const w of Object.keys(byWallet)) await dropStakedMints(env, w, byWallet[w]);

        // Bank this wallet's earnings at the old count before the count grows.
        await dropStakedMints(env, wallet, []);
        const now = Date.now();
        await env.DB.batch(toAdd.map(function (m) {
          return env.DB.prepare('INSERT INTO staked_nfts (wallet, mint, since, verified_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING').bind(wallet, m, now, now);
        }));
        // The count is what is actually in the table, not arithmetic on what
        // was asked for: a racing stake of the same Ranger elsewhere loses at
        // the unique index and must not be counted here.
        const s = await loadStake(env, wallet);
        const total = (await stakedMints(env, wallet)).length;
        await saveStake(env, wallet, { staked: total > 0 ? 1 : 0, since: total > 0 ? now : 0, count: total, banked: s.banked || 0 });
        return json(request, env, { player: await playerState(env, wallet), added: total - already.length, staked: await stakedMints(env, wallet) });
      }

      if (path === '/api/unstake' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const already = await stakedMints(env, wallet);
        const drop = Array.isArray(body.mints) && body.mints.length
          ? body.mints.filter(function (m) { return already.indexOf(m) >= 0; })
          : already;
        if (!drop.length) return json(request, env, { player: await playerState(env, wallet), removed: 0 });

        // Unstaking always works, even when the chain cannot be asked. With a
        // fresh check, Rangers still here are stamped as seen now and earn up
        // to now; without one, each earns only to its last verified sighting.
        const ownedU = await listRangers(env, wallet).catch(function () { return null; });
        if (ownedU) await reconcileStake(env, wallet, ownedU);
        await dropStakedMints(env, wallet, drop);
        return json(request, env, { player: await playerState(env, wallet), removed: drop.length, staked: await stakedMints(env, wallet) });
      }

      if (path === '/api/claim' && request.method === 'POST') {
        // Ownership is re-checked at claim (H1): staking points are paid only
        // for Rangers still in this wallet, and an unavailable check is a
        // refusal, not a pass.
        if (await stakedMints(env, wallet).then(function (m) { return m.length; })) {
          const owned = await listRangers(env, wallet).catch(function () { return null; });
          if (owned === null) return json(request, env, { error: 'Could not check your Rangers just now — try again in a minute.' }, 503);
          await reconcileStake(env, wallet, owned);
        }
        const s = await loadStake(env, wallet);
        const pending = stakeAccrued(s);
        if (pending <= 0) return json(request, env, { awarded: 0, player: await playerState(env, wallet) });
        await saveStake(env, wallet, { staked: s.staked, since: s.staked ? Date.now() : 0, count: s.count, banked: 0 });
        await addPoints(env, wallet, 'stake', pending);
        return json(request, env, { awarded: pending, player: await playerState(env, wallet) });
      }

      // Redeeming a plushie code. The code is the proof of purchase: it is
      // issued by hand against a real store.fun order, and burned on first use,
      // so a code cannot be shared around to farm points across wallets.
      if (path === '/api/plushie/redeem' && request.method === 'POST') {
        const body = await request.json().catch(function () { return {}; });
        const code = String(body.code || '').trim().toUpperCase();
        if (!code) return json(request, env, { error: 'Enter the code from your order.' }, 400);

        const row = await env.DB.prepare('SELECT * FROM plushie_codes WHERE code = ?').bind(code).first();
        // Same message whether the code is unknown or already used: telling the
        // difference apart would let someone probe for valid codes.
        if (!row || row.redeemed_at) {
          return json(request, env, { error: 'That code is not valid, or it has already been used.' }, 400);
        }

        // Claim it with a conditional write. Two requests racing the same code
        // both see redeemed_at IS NULL above; only one can win here.
        const claim = await env.DB.prepare(
          'UPDATE plushie_codes SET redeemed_by = ?, redeemed_at = ? WHERE code = ? AND redeemed_at IS NULL'
        ).bind(wallet, Date.now(), code).run();
        if (!claim.meta || claim.meta.changes !== 1) {
          return json(request, env, { error: 'That code is not valid, or it has already been used.' }, 400);
        }

        await addPoints(env, wallet, 'plushie', AWARDS.plushie);
        return json(request, env, { awarded: AWARDS.plushie, player: await playerState(env, wallet) });
      }

      return json(request, env, { error: 'not found' }, 404);
    } catch (err) {
      const message = String((err && err.message) || err);
      ctx.waitUntil(logError(env, path, message));
      // The detail is logged above, not returned. It used to be sent to the
      // caller, which handed an attacker table names, upstream providers and
      // which code path failed — the reconnaissance step before a real attempt.
      return isSwapApiPath(request)
        ? swapError(request, env, 500, 'SERVER_ERROR', 'server error')
        : json(request, env, { error: 'server error' }, 500);
    }
  }
};
