// Site-wide constants, unchanged from the old index.html.

/** The Worker behind every /api call. */
/** NEXT_PUBLIC_POINTS_API points a local `next dev` at a local `wrangler dev`; unset in every build. */
export const POINTS_API = process.env.NEXT_PUBLIC_POINTS_API || 'https://solquicks-points.solquicks-45c.workers.dev';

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

/** The soulbound collectible (Candy Machine + Core). Same values as the old page. */
export const MINT = {
  candyMachine: '6wjQnzNY2yiRd2mFdkkjd8KzzHR31PRrdWmdpqi38rsH',
  candyGuard: '4XPdr5vnEMJAKzCuMUQBTsriuACEXxS6DtQ9zutCsEPA',
  collection: 'GHhygKTrAoPzdFABab4SRErtTcZVfrbhxtpNDWJHLJwW',
  live: false,
  // Checked before everything else, because ?mint=preview opens the REAL
  // mainnet mint rather than a mock: live:false alone would still leave a URL
  // that takes 0.1 SOL. Clear this and live together, never one alone.
  onHold: true,
  // Must match the solPayment guard: the program checks it.
  // PAYMENTS ARE ON HOLD. This is where every 0.1 SOL mint payment lands, and
  // the owner cannot identify it: it is neither the Seeker treasury nor the
  // admin wallet, it does not appear anywhere in the candy machine account, and
  // it transacted as recently as 2026-12-14 while holding nothing. Until
  // somebody can say whose key this is, the mint does not take money.
  treasury: 'FndhEjYMXMhihnoUfZbgm7mTWgCpcwoT3NikTABLV37m',
  priceSol: 0.1,
  mintLimitId: 1,
  candyMachineProgram: 'CMACYFENjoBMHzapRXyo1JZkVS6EtaDDzkjMrmQLvr4J',
  candyGuardProgram: 'CMAGAKJ67e9hRZgfC5SFTbZH8MgEmtqazKXjmkaJjWTJ',
  coreProgram: 'CoREENxT6tW1HoK8ypY1SxRMZTcVPm7R94rH4PZNhX7d',
  systemProgram: '11111111111111111111111111111111',
  sysvarInstructions: 'Sysvar1nstructions1111111111111111111111111',
  recentSlothashes: 'SysvarS1otHashes111111111111111111111111111',
} as const;

/** Mint open (or ?mint=preview). A half-configured site cannot take money. */
export function mintConfigured(): boolean {
  if (MINT.onHold) return false;
  if (!(MINT.candyMachine && MINT.candyGuard && MINT.collection)) return false;
  if (MINT.live) return true;
  try {
    return new URLSearchParams(window.location.search).get('mint') === 'preview';
  } catch {
    return false;
  }
}
