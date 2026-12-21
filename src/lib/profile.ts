import { POINTS_API } from './config';
import { getState } from './store';

// Signing in with an email instead of a wallet, and the session that comes of
// it. Kept apart from lib/api.ts on purpose: that client carries the wallet
// session every money path depends on, and an email proves an inbox, not a
// key. Mixing the two would make it easy to hand an email token to something
// that should only ever accept a signature.

const PROFILE_KEY = 'fox_profile';

export interface ProfileSession {
  token: string;
  expires: number;
}

export interface Profile {
  id: string;
  handle: string | null;
  display: string | null;
  bio: string | null;
  wallet: string | null;
  email?: string | null;
  emailOk?: boolean;
}

export function loadProfileSession(): ProfileSession | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || !s.token || s.expires < Date.now()) return null;
    return s;
  } catch {
    return null;
  }
}

export function saveProfileSession(token: string, expires: number): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify({ token, expires }));
  } catch {
    /* storage off; the session lasts this page instead */
  }
}

export function clearProfileSession(): void {
  try {
    localStorage.removeItem(PROFILE_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * Calls the Worker as whoever is signed in. A connected wallet wins, because
 * it can do strictly more than an email; the email session is the fallback for
 * the many people who have no wallet and do not want one.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function profileApi<T = any>(
  path: string,
  opts: { method?: string; body?: unknown } = {},
): Promise<T | null> {
  const walletToken = getState().session.token;
  const token = walletToken || (loadProfileSession() || { token: '' }).token;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = 'Bearer ' + token;
  // A dead network is a normal thing for a page to meet, so it comes back as
  // "no answer" rather than an exception nobody caught. Without this the first
  // failed read threw straight out of the effect that made it.
  let res: Response;
  try {
    res = await fetch(POINTS_API + path, {
      method: opts.method || 'GET',
      headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    return null;
  }
  // Only an email session is dropped here. Clearing the wallet one is
  // lib/api.ts's business, and doing it from here would sign somebody out of
  // their bookings because a wishlist call came back 401.
  if (res.status === 401 && !walletToken) clearProfileSession();
  return res.json().catch(() => null);
}

export function signedIn(): boolean {
  return !!(getState().session.token || loadProfileSession());
}
