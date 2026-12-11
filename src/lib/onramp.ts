import { POINTS_API } from '@/lib/config';

// MoonPay, for people who arrive with a card and no crypto. The Worker signs
// the link (it holds the secret key); MoonPay's own page takes the card and
// the identity checks, so none of that ever passes through this site.

export type OnrampBack = 'swap' | 'book';

export type OnrampReturn = { back: OnrampBack; status: string };

let taken: OnrampReturn | null | undefined;

/**
 * Coming back from MoonPay: it sends people to /?onramp=<tab> with the order's
 * id and status added. Read once, then the address is tidied to the tab so a
 * reload does not announce the same purchase again.
 */
export function onrampReturn(): OnrampReturn | null {
  if (taken !== undefined) return taken;
  taken = null;
  try {
    const q = new URLSearchParams(window.location.search);
    const back = q.get('onramp');
    if (back === 'swap' || back === 'book') {
      taken = { back, status: q.get('transactionStatus') || 'pending' };
      history.replaceState(null, '', window.location.pathname + '#' + back);
    }
  } catch {
    /* no window: nothing to read */
  }
  return taken;
}

/** The signed widget link for this wallet, or the reason there is none. */
export async function onrampLink(
  wallet: string,
  back: OnrampBack,
  amountUsd?: number,
): Promise<{ url: string } | { error: string }> {
  const q = new URLSearchParams({ wallet, back });
  if (amountUsd) q.set('amount', String(amountUsd));
  try {
    const res = await fetch(POINTS_API + '/api/onramp/moonpay?' + q.toString());
    const body = await res.json().catch(() => ({}));
    if (res.ok && body.url) return { url: body.url };
    return { error: body.error || 'Card purchases are not available right now.' };
  } catch {
    return { error: 'Could not reach the card service. Try again.' };
  }
}
