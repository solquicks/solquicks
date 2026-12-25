import { useSyncExternalStore } from 'react';

// One small shared state for the things every part of the site reads: which
// wallet is connected, the Fox Points session, and whose site this is.
// Plain module state (not React context) because the wallet and API code are
// called from event handlers and async flows outside components, exactly as
// the old page's Wallet/FoxPoints objects were.

export type WalletKind = 'standard' | 'injected' | 'privy';

/** A wallet the visitor can pick (or the Privy sign-in wallet). */
export interface WalletOption {
  kind: WalletKind;
  name: string;
  icon: string | null;
  /** The wallet object: a Wallet Standard wallet or an injected provider. Absent for Privy. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  w?: any;
  /** Privy only: the address that came back with the sign-in. */
  address?: string;
  _watched?: boolean;
}

/** The player object returned by /api/me and /api/session. */
export interface Player {
  points: number;
  total?: number;
  /** How many of `points` were bought with USDC and not yet spent. */
  bought?: number;
  pending?: number;
  log?: { e: string; t: number; p: number }[];
  [key: string]: unknown;
}

/** A creator's look, as the Worker's cleanBrand() sends it. */
export interface CreatorBrand {
  bg: string;
  card: string;
  ink: string;
  accent: string;
  font: string;
  pixel: boolean;
}

/** One row from /api/site — a creator's site config. */
export interface CreatorSite {
  slug: string;
  name: string;
  handle?: string;
  tagline?: string;
  avatar?: string;
  socials?: { id?: string; name: string; label: string; href: string }[];
  topTabs: string[];
  moreTabs: string[];
  /** True once the owner has added a token: the site has a Community page. */
  community?: boolean;
  /** Null: the house look. */
  brand?: CreatorBrand | null;
}

export interface SiteState {
  wallet: { active: WalletOption | null; pubkey: string | null };
  session: { token: string | null; player: Player | null };
  /** undefined = still finding out, null = the main solquicks site. */
  creator: CreatorSite | null | undefined;
  /** No site has been claimed at this creator address. */
  noSite: boolean;
  /** The lookup failed, rather than finding nothing. Different words. */
  siteFailed: boolean;
}

let state: SiteState = {
  wallet: { active: null, pubkey: null },
  session: { token: null, player: null },
  creator: undefined,
  noSite: false,
  siteFailed: false,
};

const listeners = new Set<() => void>();

export function getState(): SiteState {
  return state;
}

export function setState(patch: Partial<SiteState>): void {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const SERVER_STATE = state;

/** React hook: re-renders when the shared state changes. */
export function useSiteState(): SiteState {
  return useSyncExternalStore(subscribe, getState, () => SERVER_STATE);
}
