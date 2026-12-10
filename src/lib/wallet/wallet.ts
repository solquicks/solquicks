import { clearSession, loadSession } from '../api';
import { POINTS_API } from '../config';
import { getState, setState, type WalletOption } from '../store';
import * as Privy from './privy';
import { signIn } from './signin';

// Port of the old `Wallet` object and its helpers. Dependency-free on purpose:
// Wallet Standard wallets plus injected providers, the same discovery and the
// same localStorage key ('wallet_last') as before, so behaviour and remembered
// connections carry over unchanged.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

const LAST_KEY = 'wallet_last';
let list: WalletOption[] = [];

/** Every Solana wallet this browser offers. */
export function discover(): WalletOption[] {
  const found: WalletOption[] = [];
  const w = window as Any;

  // Wallet Standard: wallets register themselves on app-ready
  const register = (...wallets: Any[]) => {
    for (const wal of wallets) {
      if (wal && wal.features && wal.features['standard:connect'] &&
          (wal.chains || []).some((c: unknown) => String(c).indexOf('solana') === 0)) {
        found.push({ kind: 'standard', name: wal.name, icon: wal.icon, w: wal });
      }
    }
  };
  try {
    window.addEventListener('wallet-standard:register-wallet', (e: Any) => {
      try { e.detail({ register }); } catch { /* a wallet that throws is skipped */ }
    });
    window.dispatchEvent(new CustomEvent('wallet-standard:app-ready', { detail: { register } }));
  } catch { /* no Wallet Standard support */ }

  // Legacy injected providers
  const seen: Record<string, boolean> = {};
  found.forEach((f) => { seen[f.name] = true; });
  const injected = [
    { name: 'Solflare', p: w.solflare },
    { name: 'Backpack', p: w.backpack },
    { name: 'Glow', p: w.glow },
    { name: 'Jupiter', p: w.jupiter },
  ];
  for (const entry of injected) {
    if (entry.p && typeof entry.p.connect === 'function' && !seen[entry.name]) {
      seen[entry.name] = true;
      found.push({ kind: 'injected', name: entry.name, icon: entry.p.icon || null, w: entry.p });
    }
  }

  // window.solana last: most wallets set it as well as registering under their
  // own name, so it is matched on the object (not the name) to avoid listing
  // the same wallet twice.
  const generic = w.solana;
  if (generic && typeof generic.connect === 'function' && !found.some((f) => f.w === generic)) {
    const named = generic.name ||
      (generic.isJupiter && 'Jupiter') || (generic.isBackpack && 'Backpack') ||
      (generic.isGlow && 'Glow') || (generic.isSolflare && 'Solflare') || null;
    if (named || generic.icon) {
      found.push({ kind: 'injected', name: named || 'Browser wallet', icon: generic.icon || null, w: generic });
    }
  }

  list = found;
  return found;
}

export function walletList(): WalletOption[] {
  return list;
}

function setWallet(active: WalletOption | null, pubkey: string | null): void {
  setState({ wallet: { active, pubkey } });
}

export async function connect(choice?: WalletOption): Promise<string> {
  const target = choice || list[0];
  if (!target) throw new Error('no-wallet');
  let key: string | null = null;
  if (target.kind === 'privy') {
    key = target.address || null;
    if (!key) throw new Error('no-account');
  } else if (target.kind === 'standard') {
    const res = await target.w.features['standard:connect'].connect();
    const acct = (res && res.accounts && res.accounts[0]) || target.w.accounts[0];
    if (!acct) throw new Error('no-account');
    key = acct.address;
  } else {
    const res = await target.w.connect();
    const pk = res && res.publicKey ? res.publicKey : target.w.publicKey;
    if (!pk) throw new Error('no-account');
    key = pk.toString();
  }
  rememberWallet(target, key!);
  watchWalletAccount(target);
  setWallet(target, key);
  return key!;
}

/**
 * `forget` = the visitor pressed Disconnect. A wallet locking or switching
 * account is not that, and keeps the remembered wallet so a reload reconnects.
 */
export function disconnect(forget = true): void {
  const active = getState().wallet.active;
  try {
    if (active && active.kind === 'injected' && active.w.disconnect) active.w.disconnect();
    if (active && active.kind === 'standard' && active.w.features['standard:disconnect']) {
      active.w.features['standard:disconnect'].disconnect();
    }
  } catch { /* wallet already gone */ }
  // End the session on the server too (security fix 2026-10-29, L6), not just
  // forget it here. Best effort: a failed call still signs out locally.
  const token = getState().session.token;
  if (token) {
    try {
      fetch(POINTS_API + '/api/logout', { method: 'POST', keepalive: true, headers: { Authorization: 'Bearer ' + token } }).catch(() => {});
    } catch { /* ignore */ }
  }
  clearSession();
  if (forget) {
    try { localStorage.removeItem(LAST_KEY); } catch { /* ignore */ }
  }
  setWallet(null, null);
}

export function short(k?: string | null): string {
  const key = k || getState().wallet.pubkey || '';
  return key ? key.slice(0, 4) + '…' + key.slice(-4) : '';
}

function rememberWallet(target: WalletOption, address: string): void {
  try {
    localStorage.setItem(LAST_KEY, JSON.stringify({ name: target.name, address, kind: target.kind }));
  } catch { /* ignore */ }
}

function rememberedWallet(): { name: string | null; address: string; kind?: string } | null {
  try {
    const raw = localStorage.getItem(LAST_KEY);
    if (!raw) return null;
    if (raw.charAt(0) !== '{') return { name: null, address: raw };
    const v = JSON.parse(raw);
    return v && v.address ? v : null;
  } catch {
    return null;
  }
}

/** The account a Wallet Standard wallet should act for: the one this site is connected as. */
export function walletAccount(provider: WalletOption, address?: string): Any {
  const want = address || getState().wallet.pubkey;
  const accounts = (provider && provider.w && provider.w.accounts) || [];
  const match = accounts.find((a: Any) => a.address === want);
  if (!match) throw new Error('Your wallet is on a different account from the one connected here. Reconnect to continue.');
  return match;
}

function watchWalletAccount(target: WalletOption): void {
  if (!target || target._watched) return;
  target._watched = true;
  try {
    const events = target.kind === 'standard' && target.w.features['standard:events'];
    if (events) {
      events.on('change', (props: Any) => {
        if (props && props.accounts) walletAccountsChanged(target, props.accounts.map((a: Any) => a.address));
      });
    } else if (target.kind === 'injected' && typeof target.w.on === 'function') {
      target.w.on('accountChanged', (pk: Any) => walletAccountsChanged(target, pk ? [pk.toString()] : []));
    }
  } catch { /* a wallet without events simply is not followed */ }
}

function walletAccountsChanged(target: WalletOption, addresses: string[]): void {
  const { active, pubkey } = getState().wallet;
  if (active !== target || !pubkey) return;
  if (addresses.indexOf(pubkey) >= 0) return;
  // the Fox Points sign-in was proven for the previous account, not this one
  clearSession();
  if (!addresses.length) { disconnect(false); return; }
  rememberWallet(target, addresses[0]);
  setWallet(target, addresses[0]);
}

/** Connect, then prove ownership to Fox Points (sign-in failure is not fatal, as before). */
export async function connectAndSignIn(choice: WalletOption): Promise<void> {
  await connect(choice);
  try {
    await signIn(choice, getState().wallet.pubkey!);
  } catch (e) {
    console.warn('sign-in skipped:', (e as Error)?.message);
  }
}

/** The shared last step of the email-code and OAuth sign-in routes. */
export async function finishPrivyConnect(address: string): Promise<void> {
  await connectAndSignIn({ kind: 'privy', name: 'Email sign-in', icon: null, address });
}

/**
 * Coming back from Google or Apple. The one-use code is taken out of the URL
 * before anything is done with it. Returns true if this load was a redirect landing.
 */
export async function finishWalletOauth(): Promise<boolean> {
  const q = new URLSearchParams(window.location.search);
  const code = q.get('privy_oauth_code');
  const st = q.get('privy_oauth_state');
  let provider: string | null = null;
  try { provider = localStorage.getItem('wm_oauth'); } catch { /* ignore */ }
  if (!code && !st && !provider) return false;

  try { window.history.replaceState({}, '', window.location.origin + window.location.pathname); } catch { /* ignore */ }
  try { localStorage.removeItem('wm_oauth'); } catch { /* ignore */ }
  if (!code || !st) return false;

  try {
    await Privy.loginWithOauthCode(code, st, provider || undefined);
    const address = await Privy.adopt();
    await finishPrivyConnect(address);
  } catch (e) {
    console.warn('oauth sign-in failed:', (e as Error)?.message);
  }
  return true;
}

/** Silent reconnect on load: only the wallet that was connected, as the same address. */
export async function restoreWallet(): Promise<void> {
  try { if (await finishWalletOauth()) return; } catch { /* falls through */ }
  discover();
  await new Promise((r) => setTimeout(r, 400));
  discover();
  const prior = rememberedWallet();
  if (!prior) return;

  if (prior.kind === 'privy') {
    try {
      const address = await Privy.adopt();
      if (address === prior.address) {
        setWallet({ kind: 'privy', name: prior.name || 'Email sign-in', icon: null, address }, address);
      } else {
        // Signed in as somebody else since: they start again rather than being pointed at another wallet.
        try { localStorage.removeItem(LAST_KEY); } catch { /* ignore */ }
      }
    } catch { /* session gone or expired — they sign in again */ }
    const s1 = loadSession();
    if (s1 && s1.wallet && s1.wallet !== getState().wallet.pubkey) clearSession();
    return;
  }

  const offers = (w: WalletOption) => {
    try {
      if (w.kind === 'injected') return !!(w.w.isConnected && w.w.publicKey && w.w.publicKey.toString() === prior.address);
      return (w.w.accounts || []).some((a: Any) => a.address === prior.address);
    } catch { return false; }
  };
  const candidates = list.filter(offers);
  const pick = candidates.find((w) => w.name === prior.name) || candidates[0];
  if (pick) {
    watchWalletAccount(pick);
    setWallet(pick, prior.address);
  }
  // a saved Fox Points sign-in belongs to one wallet; never show it under another
  const session = loadSession();
  if (session && session.wallet && session.wallet !== getState().wallet.pubkey) clearSession();
}
