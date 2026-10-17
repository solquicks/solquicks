// Site-wide constants, unchanged from the old index.html.

/** The Worker behind every /api call. */
export const POINTS_API = 'https://solquicks-points.solquicks-45c.workers.dev';

/** On-chain reads go through the RPC proxy Worker, which holds the Helius key server-side. */
export const HELIUS_RPC = 'https://solquicks-rpc-proxy.solquicks-45c.workers.dev';

/** Privy App ID — a public identifier; Privy only answers to it from allowlisted origins. */
export const PRIVY_APP_ID = 'cmumeogp100bs0djspgu988bc';

export const SITE_ROOT = 'solquicks.com';

/** What the corner badge says. On a creator's site only the name changes. */
export const LAUNCHPAD = { name: 'solquicks', cta: 'Launch your own website' as string | null };

/** How many names a leaderboard needs before it shows them (one rule for every board). */
export const BOARD_OPENS_AT = 2;

/** Moon Rangers (MNRNG) certified collection. */
export const MOON_RANGERS_COLLECTION = '5QuB6vy8181PG9g9SiQD6U7TfvuF9hcP9tAjj5DH79oz';

/** ?devnet=1 opts into devnet mode (read in the browser only). */
export function devnetMode(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).has('devnet');
}
