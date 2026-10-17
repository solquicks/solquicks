import { POINTS_API } from './config';
import { getState, setState, type Player } from './store';

// The Worker API client and the Fox Points session — the old FoxPoints.api,
// loadToken/saveToken/clearToken. Same endpoint, same headers, same
// localStorage key ('fox_session'), so anyone signed in on the old site is
// still signed in on this one.

const SESSION_KEY = 'fox_session';

export interface StoredSession {
  token: string;
  expires: number;
  wallet?: string;
}

export function loadSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || !s.token || s.expires < Date.now()) return null;
    return s;
  } catch {
    return null;
  }
}

export function saveSession(token: string, expires: number, wallet: string): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ token, expires, wallet }));
  } catch {
    /* storage blocked: the session just won't survive a reload */
  }
}

/** Forgets the Fox Points session (one wallet's earnings belong to nobody once it's gone). */
export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* nothing to clear */
  }
  setState({ session: { token: null, player: null } });
}

export interface ApiOptions {
  method?: string;
  body?: unknown;
}

/**
 * Calls the Worker. Sends the session token when there is one, clears the
 * session on a 401, and returns the parsed JSON (or null if it wasn't JSON) —
 * exactly what the old FoxPoints.api did.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function api<T = any>(path: string, opts: ApiOptions = {}): Promise<T | null> {
  const token = getState().session.token;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = 'Bearer ' + token;
  const res = await fetch(POINTS_API + path, {
    method: opts.method || 'GET',
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (res.status === 401 && token) clearSession();
  return res.json().catch(() => null);
}

/** Re-reads the signed-in player (/api/me). */
export async function refreshPlayer(): Promise<void> {
  if (!getState().session.token) return;
  const r = await api<{ player?: Player }>('/api/me');
  if (r && r.player) setState({ session: { ...getState().session, player: r.player } });
}

/** Restores a saved session on load. */
export function restoreSession(): void {
  // Retired key from when points accrued in the browser; cleared as the old site does.
  try {
    localStorage.removeItem('foxpoints');
  } catch {
    /* ignore */
  }
  const s = loadSession();
  if (s) {
    setState({ session: { token: s.token, player: null } });
    void refreshPlayer();
  }
}

/** Points shown to the visitor: still-accruing staking points count toward the total. */
export function pointsTotal(player: Player | null): number {
  if (!player) return 0;
  return player.total !== undefined ? player.total : player.points;
}
