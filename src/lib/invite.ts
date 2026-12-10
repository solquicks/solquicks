// Somebody arrives on a shared link (?r=CODE) before they have a wallet,
// connects one some minutes later, and only then can be tied to whoever sent
// them. The code is kept in localStorage until a wallet exists to bind it to.
// Same key as the old page, so a code picked up there still binds here.

const INVITE_PENDING_KEY = 'fox_invite_code';

/** Runs once at load on every tab: keeps ?r= and takes it out of the address bar. */
export function inviteFromUrl(): void {
  try {
    const code = new URLSearchParams(window.location.search).get('r');
    if (!code) return;
    localStorage.setItem(INVITE_PENDING_KEY, code.trim().toUpperCase().slice(0, 8));
    // Not carried into anything the visitor shares from here.
    const url = new URL(window.location.href);
    url.searchParams.delete('r');
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  } catch {
    /* a code is a nicety, never a blocker */
  }
}

export function pendingInvite(): string {
  try {
    return localStorage.getItem(INVITE_PENDING_KEY) || '';
  } catch {
    return '';
  }
}

export function clearPendingInvite(): void {
  try {
    localStorage.removeItem(INVITE_PENDING_KEY);
  } catch {
    /* nothing to clear */
  }
}

export function inviteLinkFor(code: string): string {
  return window.location.origin + window.location.pathname + '?r=' + encodeURIComponent(code);
}
