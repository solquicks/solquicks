import { POINTS_API, SITE_ROOT } from './config';
import { applyBrand } from './brand';
import { setState, type CreatorSite } from './store';

// Whose site is this? One build serves every creator: <slug>.solquicks.com,
// or /c/<slug> where a wildcard subdomain is not available. Port of the old
// siteSlugFromLocation + whoseSite + siteParam/withSite/siteKnown.

/// The address a creator can actually hand out. `<name>.SITE_ROOT` has no DNS
/// behind it, so printing it promises an address that does not answer. Matches
/// `siteAddress` in the Worker and `publicAddress` on the launch page; all
/// three change together when wildcard DNS exists.
export function publicAddress(slug: string): string {
  return SITE_ROOT + '/c/' + slug;
}

export function siteSlugFromLocation(): string | null {
  const path = window.location.pathname.match(/^\/c\/([a-z0-9-]{3,32})\/?$/);
  if (path) return path[1];
  const host = window.location.hostname.toLowerCase();
  if (host === SITE_ROOT || host === 'www.' + SITE_ROOT) return null;
  if (!host.endsWith('.' + SITE_ROOT)) return null; // localhost, previews, own domains
  const label = host.slice(0, -(SITE_ROOT.length + 1));
  return /^[a-z0-9-]{3,32}$/.test(label) ? label : null;
}

/** A host that is not ours and not localhost: possibly a creator's own domain. */
export function ownDomainFromLocation(): string | null {
  const host = window.location.hostname.toLowerCase().replace(/^www\./, '');
  if (!host || host === SITE_ROOT || host.endsWith('.' + SITE_ROOT)) return null;
  // Not a domain anybody connects: a preview build and a laptop both land here.
  if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') return null;
  if (host.endsWith('.vercel.app') || host.endsWith('.localhost')) return null;
  return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(host) ? host : null;
}

/**
 * Is this page being served from a creator's own domain right now?
 *
 * Used to hide the ways in that cannot work there. Email and the social
 * sign-ins run through Privy, whose cookies are per parent domain and whose
 * allowed origins are a list somebody maintains by hand -- so on a creator's
 * own domain they are an offer we cannot keep. A wallet works anywhere.
 *
 * Hiding a control is presentation, never the lock. What a session from such
 * a domain may do is decided in the Worker, and a control hidden here with a
 * route still open would not be fixed.
 *
 * Safe before hydration: a static export renders with no window, and
 * answering "no" there would flash the wrong controls, so callers read it in
 * an effect rather than during render.
 */
export function onOwnDomain(): boolean {
  return typeof window !== 'undefined' && ownDomainFromLocation() !== null;
}

let creator: CreatorSite | null = null;
let known: Promise<CreatorSite | null> | null = null;

/** Looks up the creator once; resolves to their site, or null on the main site. */
export function loadCreator(): Promise<CreatorSite | null> {
  if (known) return known;
  known = (async () => {
    const slug = siteSlugFromLocation();
    // A creator's own domain, once they have proved it, serves their site the
    // same way their subdomain does. The Worker only answers for a domain that
    // has been proved, so an unverified claim shows nothing here.
    const own = slug ? null : ownDomainFromLocation();
    if (!slug && !own) {
      setState({ creator: null });
      return null;
    }
    try {
      const res = await fetch(POINTS_API + '/api/site?' +
        (slug ? 'slug=' + encodeURIComponent(slug) : 'host=' + encodeURIComponent(own as string)));
      // A 500 or a 429 still carries a JSON body, so without this the error
      // parsed cleanly, found no `site`, and fell through to "nobody has
      // claimed this name" -- told to a working creator's customers while
      // their shop was merely unreachable. Only a 200 can mean unclaimed.
      if (!res.ok) {
        setState({ creator: null, noSite: true, siteFailed: true });
        return null;
      }
      const d = await res.json();
      if (d && d.site) {
        creator = d.site as CreatorSite;
        // Same marker as the old page: whose site this is, readable from the outside.
        if (creator.slug) document.documentElement.dataset.creator = creator.slug;
        applyBrand(creator.brand);
        setState({ creator });
        return creator;
      }
      // A subdomain nobody has claimed: say so plainly rather than render solquicks at their address.
      setState({ creator: null, noSite: true });
      return null;
    } catch {
      // Never the main site here. We only reach this when a slug or somebody
      // else's host asked for a creator, so falling back would show our own
      // shop at their address -- our prices, our wallet, their domain. Worse
      // than an error, because nothing looks wrong.
      setState({ creator: null, noSite: true, siteFailed: true });
      return null;
    } finally {
      document.documentElement.classList.remove('site-loading');
    }
  })();
  return known;
}

/** Anything that quotes or takes money waits for this first. */
export function siteKnown(): Promise<CreatorSite | null> {
  return known || Promise.resolve(null);
}

/** Query param added to every call that quotes or takes money (routes payment to the creator). */
export function siteParam(prefix: string): string {
  return creator ? prefix + 'site=' + encodeURIComponent(creator.slug) : '';
}

export function withSite<T extends object>(body: T): T & { site?: string } {
  return creator ? Object.assign({ site: creator.slug }, body) : body;
}
