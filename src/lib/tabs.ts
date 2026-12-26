// Every tab on the site: its id (also its panel and #hash), its name and note
// in the menu, and where it sits. Port of the old menu markup + SOON_TABS +
// TAB_HASHES + TAB_NAMES, kept in one list so the tab, the menu entry and the
// page cannot drift apart.

export type TabId =
  | 'links' | 'leaderboard' | 'store' | 'book' | 'referrals' | 'games' | 'defi'
  | 'cleanup' | 'swap' | 'moon' | 'mine' | 'gacha' | 'travel' | 'wishlist'
  | 'portfolio' | 'check' | 'revenue' | 'approvals' | 'account' | 'dashboard' | 'community' | 'checkout';

/** Somebody else's service that a page runs on, or is being built on. `url` is their own site. */
export interface Partner { name: string; url: string; logo: string; what?: string }

export interface TabDef {
  tab: TabId;
  /** Name in the menu (and in the trigger when this tab is open). */
  name: string;
  /** One line under the name in the menu. */
  note?: string;
  /** Plain-text icon, or 'svg:cleanup' for the drawn one. */
  icon?: string;
  /** In the bar itself rather than the menu (Swap, Store, Book earn the money). */
  quick?: boolean;
  /** Bar label when it differs from the name ("Book The Fox" → "Book" + long part). */
  /**
   * The bar label when it differs from the name. `long` is dropped on a narrow
   * screen, `pre` is dropped the same way but sits in front — which is what a
   * name needs when the word worth keeping is the last one ("Token Swap" has
   * to fall back to "Swap", never to "Token").
   */
  quickLabel?: { pre?: string; short: string; long?: string };
  /** Reachable by its #hash only, never listed in the menu (the admin pages). */
  hidden?: boolean;
  /** A "coming soon" page generated from lead/what/partners. */
  soon?: { lead: string; what: string };
  /** Credited as "Powered By" in the page's header, with a link to them. */
  partners?: Partner[];
}

export const TABS: TabDef[] = [
  // The Contact half of Book The Fox, and still the page the bare address opens.
  // Hidden because the bar lists the pair once, under `book`. A creator's site
  // has no such pair, so it lists Contact in its menu (see SiteApp).
  { tab: 'links', name: 'Contact', note: 'Links, socials, and how to reach me', icon: '⌂', hidden: true },
  { tab: 'swap', name: 'Token Swap', quick: true, quickLabel: { pre: 'Token ', short: 'Swap' },
    partners: [{ name: 'Jupiter', url: 'https://jup.ag', logo: '/img/partners/jupiter.jpg' }] },
  { tab: 'store', name: 'Merch', quick: true, quickLabel: { short: 'Merch' },
    partners: [{ name: 'Store.fun', url: 'https://store.fun', logo: '/img/partners/store-fun.jpg' }] },
  { tab: 'book', name: 'Book The Fox', quick: true, quickLabel: { short: 'Book', long: ' The Fox' } },
  // The cleanup half of Wallet Manager. Hidden because the menu lists the pair
  // once, under `portfolio`; #cleanup still opens it, on the cleanup side.
  { tab: 'cleanup', name: 'Wallet Manager', note: 'Reclaim rent from dead token accounts', icon: 'svg:cleanup', hidden: true },
  // Moved into the Profile, which is where a member's own things now live.
  // Hidden from the nav rather than removed, so #leaderboard still opens what
  // it always did.
  //
  // Wallet Manager is NOT one of them. It earns its own money — a share of
  // the rent reclaimed from dead accounts — so burying it behind a profile
  // tab cost it the visitors who had never heard of it. It is a feature the
  // site sells, not a member's own page, and it belongs in the menu.
  { tab: 'leaderboard', name: 'Fox Points', note: 'Daily claim, the flip, and the leaderboard', icon: '☆', hidden: true },
  { tab: 'moon', name: 'Moon Rangers', note: 'Stake, missions, and collection stats', icon: '◑' },
  { tab: 'referrals', name: 'Referrals', note: 'Platforms I use, and what you get for joining', icon: '◈' },
  { tab: 'defi', name: 'Savings', note: 'Earn on the USDC you already hold', icon: '◉',
    partners: [{ name: 'Reflect', url: 'https://reflect.money', logo: '/img/partners/reflect.jpg' }] },
  { tab: 'portfolio', name: 'Wallet Manager', note: 'Holdings, a tax CSV, and rent to reclaim', icon: '◔' },
  // Runs by itself inside the swap now, against the token you are about to
  // receive. Kept at #check for looking up a token you are not buying.
  { tab: 'check', name: 'Token Check', note: 'What a token’s team can still do to holders', icon: '✓', hidden: true },
  { tab: 'revenue', name: 'Revenue', hidden: true },
  // Domain purchases and refunds waiting on the owner. Reached at #approvals.
  { tab: 'approvals', name: 'Approvals', hidden: true },
  // Buying a plan, and a domain with it. Reached at #checkout, on solquicks.com
  // only, and says it is closed until the Worker lists plans.
  { tab: 'checkout', name: 'Get your site', hidden: true },
  // Stake a creator's token and vote on who runs their site. Never on
  // solquicks.com, and only on a site whose owner added a token (see SiteApp).
  { tab: 'community', name: 'Community', note: 'Stake, and vote on who runs this site', icon: '◎', hidden: true },
  // A creator's own dashboard. Hidden until all three parts of it exist and a
  // creator can be emailed about their own bookings -- showing them a page
  // that cannot tell them about a booking would be worse than no page.
  { tab: 'dashboard', name: 'Your dashboard', hidden: true },
  // Reached from the wallet chip's own menu, not the nav: it is the member's
  // page, not another thing the site sells.
  { tab: 'account', name: 'Profile', note: 'Your name, your email, your wishlist', icon: '☻', hidden: true },
  {
    tab: 'mine', name: 'Mine Bitcoin', icon: '₿', note: 'Deposit USDC, earn Bitcoin',
    soon: {
      lead: 'Mine Bitcoin',
      what: 'Deposit USDC and earn Bitcoin — no rig, no electricity bill and ' +
        'nothing to plug in. The rates and the terms are still being worked out.',
    },
    partners: [{ name: 'Sat Rush', url: 'https://satrush.io', logo: '/img/partners/sat-rush.jpg',
      what: 'Bitcoin mining you take part in by depositing, rather than by running hardware.' }],
  },
  {
    tab: 'gacha', name: 'Gacha', icon: '✹', note: 'Pull the handle, see what comes out',
    soon: {
      lead: 'Gacha',
      what: 'A pull of the handle for something out of the collection. What goes ' +
        'in the machine, what it costs and what the odds are have still to be ' +
        'settled — and the odds will be written down before anyone spends anything.',
    },
    partners: [
      { name: 'Slabz', url: 'https://slabz.com', logo: '/img/partners/slabz.jpg',
        what: 'Graded cards, sealed and held on chain — some of what the machine pulls from.' },
      { name: 'Collector Crypt', url: 'https://collectorcrypt.com', logo: '/img/partners/collector-crypt.jpg',
        what: 'Real trading cards, vaulted and tradeable as tokens, so a pull can be a card you could hold.' },
    ],
  },
  {
    tab: 'travel', name: 'Travel', icon: '✈', note: 'Book trips, powered by Nomadz',
    soon: {
      lead: 'Travel',
      what: 'Flights and stays booked straight from a wallet. What is bookable, ' +
        'and on what terms, is still being worked out.',
    },
    partners: [{ name: 'Nomadz', url: 'https://nomadz.xyz', logo: '/img/partners/nomadz.jpg',
      what: 'Travel booked on chain, for people who already live out of a wallet.' }],
  },
  { tab: 'games', name: 'Games', icon: '◈', note: 'Play for free, earn Fox Points' },
  {
    // In the menu AND in the Profile, which is the right shape for it: the
    // Profile copy is where a member edits their own listings, and the menu
    // row is how someone just browsing finds the wishlist to buy from. It is
    // a shopfront as much as a member's page, so it needs both doors.
    tab: 'wishlist', name: 'Wishlist', icon: '✦', note: 'My Amazon wishlist, paid in crypto',
    soon: {
      lead: 'Wishlist',
      what: 'My Amazon wishlist, so anything on it can be sent straight from a ' +
        'wallet, without a card or a checkout in between.',
    },
    partners: [{ name: 'Sp3nd', url: 'https://www.sp3nd.shop', logo: '/img/partners/sp3nd.jpg',
      what: 'Real-world checkout paid from a wallet, with no card in between.' }],
  },
];

export function tabDef(tab: string): TabDef | undefined {
  return TABS.find((t) => t.tab === tab);
}

/** Bar labels on a creator's site (the old TAB_NAMES). */
const TAB_NAMES: Partial<Record<TabId, string>> = {
  swap: 'Token Swap', store: 'Merch', book: 'Book', cleanup: 'Wallet Manager', gacha: 'Gacha',
  wishlist: 'Wishlist', defi: 'Savings', referrals: 'Referrals', mine: 'Mine Bitcoin',
  travel: 'Travel', games: 'Games', portfolio: 'Wallet Manager', check: 'Token Check',
};
export function tabName(tab: string): string {
  return TAB_NAMES[tab as TabId] || tab;
}

/**
 * The address bar says "savings" while the tab is still `defi` inside, so
 * links shared with either keep working.
 */
const TAB_HASHES: Partial<Record<TabId, string>> = { defi: 'savings' };
export const hashFor = (tab: string): string => TAB_HASHES[tab as TabId] || tab;
/** The names on the two halves of Book The Fox, for links people type or share. */
const HASH_ALIASES: Record<string, TabId> = { contact: 'links', services: 'book' };
export function tabForHash(name: string): string {
  for (const tab in TAB_HASHES) if (TAB_HASHES[tab as TabId] === name) return tab;
  return Object.hasOwn(HASH_ALIASES, name) ? HASH_ALIASES[name] : name;
}

/** Contact first, the rest of the menu alphabetical (a rule, so it is sorted, not typed). */
export function sortedMenu(tabs: TabDef[]): TabDef[] {
  return [...tabs].sort((a, b) => {
    if (a.tab === 'links') return -1;
    if (b.tab === 'links') return 1;
    return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
  });
}
