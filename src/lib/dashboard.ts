import { POINTS_API } from './config';

// Everything the creator dashboard reads and writes, in one place.
//
// Its own module rather than calls scattered through the components, because
// these are the endpoints that change a creator's site and the two that move
// their income: it should be possible to read the whole surface at once and
// see what the dashboard is able to do.

export interface Brand {
  bg: string; card: string; ink: string; accent: string; font: string; pixel: boolean;
}
export interface Social { id: string; value?: string; label?: string }
export interface Hours { tz: string; open: number; close: number; days: number[] }
export interface PayoutChange { to: string | null; effectiveAt: number | null; held: boolean }

export interface Site {
  slug: string;
  name: string;
  handle: string | null;
  tagline: string | null;
  avatar: string | null;
  socials: Social[];
  topTabs: string[];
  moreTabs: string[];
  brand: Brand | null;
  domain: string | null;
  status: string;
  split: { usdc: number; token: number; platform: number };
  hours: Hours | null;
  ownerWallet: string;
  payoutWallet: string | null;
  payoutChange: PayoutChange | null;
  paymentsPaused: boolean;
  payoutDisputed: boolean;
  createdAt: number;
}

export interface Service {
  id: string; name: string; mode: 'slot' | 'async' | 'enquiry';
  minutes: number; price: number; blurb: string; includes: string[];
  active: boolean; sort: number;
}
export interface Feature { id: string; name: string; earns: boolean; live: boolean; blurb: string }
export interface Font { id: string; name: string }

const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DAY_NAMES = DAY;

/** The Worker's own words on failure, which are written for the person reading them. */
async function send<T>(path: string, token: string | null, method: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(POINTS_API + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const out = await res.json().catch(() => null);
  // `field` says which box to look at, where the Worker knows.
  if (!res.ok) throw Object.assign(new Error((out && out.error) || 'Something went wrong — try again in a moment.'), { field: out && out.field });
  return out as T;
}

/** A domain paid for through us. See view() in worker/src/domains.js. */
export interface MyDomain {
  id: string; name: string; priceCents: number; renewCents: number;
  state: 'waiting' | 'details' | 'buying' | 'bought' | 'refused' | 'failed' | 'returned' | 'cancelled';
  problem: string | null; refundable: boolean; boughtAt: number | null;
  site: string | null; connected: boolean; confirmBy: number | null; expiresAt: number | null;
}
export interface Contact {
  firstName: string; lastName: string; companyName: string; email: string; phone: string;
  address1: string; address2: string; city: string; state: string; zip: string; country: string;
}
export const myDomains = (t: string) => send<{ domains: MyDomain[] }>('/api/domains/mine', t, 'GET');
export const domainForm = (t: string, id: string) =>
  send<{ additional: { properties?: Record<string, unknown> } | null }>('/api/domains/form', t, 'POST', { id });
export const buyDomain = (t: string, id: string, contact: Partial<Contact>) =>
  send<{ domain: MyDomain }>('/api/domains/buy', t, 'POST', { id, contact });
export const returnDomain = (t: string, id: string) => send<{ domain: MyDomain }>('/api/domains/return', t, 'POST', { id });
export const claimDomain = (t: string, site: string, domain: string) =>
  send<{ ok: true }>('/api/site/domain', t, 'POST', { site, domain });

export const mySites = (t: string) => send<{ sites: Site[] }>('/api/site/mine', t, 'GET');
export const myServices = (t: string, site: string) =>
  send<{ services: Service[] }>('/api/site/services?site=' + encodeURIComponent(site), t, 'GET');
export const siteOptions = () =>
  send<{ features: Feature[]; socials: { id: string; name: string }[]; fonts: Font[] }>(
    '/api/launch/features', null, 'GET');

export const editSite = (t: string, body: Record<string, unknown>) =>
  send<{ ok: true }>('/api/site/edit', t, 'POST', body);
export const saveService = (t: string, body: Record<string, unknown>) =>
  send<{ ok: true }>('/api/site/services', t, 'POST', body);
export const removeService = (t: string, site: string, ref: string) =>
  send<{ ok: true }>('/api/site/services/remove', t, 'POST', { site, ref });
export const saveHours = (t: string, body: Record<string, unknown>) =>
  send<{ ok: true }>('/api/site/hours', t, 'POST', body);
export const pausePayments = (t: string, site: string, paused: boolean) =>
  send<{ ok: true; paused: boolean }>('/api/site/pause', t, 'POST', { site, paused });

// The two that move money. Each is start-then-submit: the first call returns
// the exact words to sign, the second carries the signatures back.
export interface StartedChange {
  nonce: string; expires: number; message: string;
  waitsHours?: number; needsPayoutSignature?: boolean;
}
export const startPayeeChange = (t: string, site: string, payoutWallet: string | null) =>
  send<StartedChange>('/api/site/payee/start', t, 'POST', { site, payoutWallet });
export const submitPayeeChange = (
  t: string, nonce: string, ownerSignature: string, payoutSignature?: string
) => send<{ ok: true; payoutWallet: string | null; effectiveAt: number | null; held?: boolean; message?: string }>(
  '/api/site/payee', t, 'POST', { nonce, ownerSignature, payoutSignature });
export const cancelPayeeChange = (t: string, site: string) =>
  send<{ ok: true }>('/api/site/payee/cancel', t, 'POST', { site });

export const startOwnerChange = (t: string, site: string, newWallet: string) =>
  send<StartedChange>('/api/site/payout/start', t, 'POST', { site, newWallet });
export const submitOwnerChange = (t: string, nonce: string, oldSignature: string, newSignature: string) =>
  send<{ ok: true }>('/api/site/payout', t, 'POST', { nonce, oldSignature, newSignature });

/** Enough of both ends that a creator can actually check it against their wallet. */
export function shortWallet(w: string): string {
  return w.length > 12 ? w.slice(0, 6) + '…' + w.slice(-4) : w;
}

export function hoursLine(h: Hours | null): string {
  if (!h) return 'Not set — timed services offer no times until you do';
  const two = (n: number) => String(n).padStart(2, '0') + ':00';
  return [...h.days].sort().map((d) => DAY[d]).join(' ') + ' · ' + two(h.open) + '–' + two(h.close) + ' · ' + h.tz;
}

export interface AttentionItem {
  ref: string;
  kind: 'enquiry' | 'work' | 'soon' | 'confirm';
  service: string;
  who: string | null;
  contact: string | null;
  brief: string | null;
  startsAt: number | null;
  waitingSince: number;
  paid: number | null;
}

export interface Attention {
  items: AttentionItem[];
  paymentsPaused: boolean;
  payoutDisputed: boolean;
  payoutChange: PayoutChange | null;
}

export const attentionFor = (t: string, site: string) =>
  send<Attention>('/api/site/attention?site=' + encodeURIComponent(site), t, 'GET');
export const markHandled = (t: string, site: string, ref: string, undo = false) =>
  send<{ ok: true }>('/api/site/attention/done', t, 'POST', { site, ref, undo });
export const markTimeAgreed = (t: string, site: string, ref: string, undo = false) =>
  send<{ ok: true }>('/api/site/attention/confirm', t, 'POST', { site, ref, undo });

export interface Reach {
  label: string;
  href: string;
}

/**
 * Where a contact can be opened — sometimes more than one place.
 *
 * The booking form asks for "@handle, email, or Telegram", so a bare @handle
 * could be either, and nothing in it says which. Guessing would open a
 * stranger's Telegram and hand them somebody's booking, so an ambiguous
 * handle offers both and the creator picks.
 */
export function reachLinks(contact: string): Reach[] {
  const c = contact.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return [{ label: 'Email', href: 'mailto:' + c }];
  // Before the general https: rule, so a full Telegram address is named as one.
  if (/^(https?:\/\/)?t\.me\/[A-Za-z0-9_]+$/i.test(c)) {
    return [{ label: 'Telegram', href: 'https://' + c.replace(/^https?:\/\//i, '') }];
  }
  if (/^https?:\/\//i.test(c)) return [{ label: 'Open', href: c }];
  if (/^@[A-Za-z0-9_]{4,}$/.test(c)) {
    return [
      { label: 'Telegram', href: 'https://t.me/' + c.slice(1) },
      { label: 'X', href: 'https://x.com/' + c.slice(1) },
    ];
  }
  return [];
}

/** "3 days" / "4 hours" / "just now" — how long somebody has been waiting. */
export function waitedFor(since: number): string {
  const ms = Date.now() - since;
  const days = Math.floor(ms / 86400000);
  if (days >= 1) return days === 1 ? '1 day' : days + ' days';
  const hours = Math.floor(ms / 3600000);
  if (hours >= 1) return hours === 1 ? '1 hour' : hours + ' hours';
  return 'just now';
}

/** "Friday 2 Jan, 7:00pm", in the reader's own timezone. */
export function whenLine(at: number): string {
  return new Date(at).toLocaleString(undefined, {
    weekday: 'long', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
  });
}

export interface EarningsLine {
  id: string; name: string; usd: number; count: number; unit: string;
}

export interface Earnings {
  month: string;
  tz: string;
  total: number;
  payments: number;
  lines: EarningsLine[];
  ownedSince: number | null;
  ourCut: number;
  notCounted: { id: string; why: string }[];
}

export const earningsFor = (t: string, site: string, month?: string) =>
  send<Earnings>('/api/site/earnings?site=' + encodeURIComponent(site) +
    (month ? '&month=' + encodeURIComponent(month) : ''), t, 'GET');

/** "December 2026" from "2026-12". */
export function monthName(month: string): string {
  const [y, m] = month.split('-').map(Number);
  if (!y || !m) return month;
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleString(undefined, {
    month: 'long', year: 'numeric', timeZone: 'UTC',
  });
}

/** The month before "2026-01" is "2025-12". */
export function monthStep(month: string, by: number): string {
  const [y, m] = month.split('-').map(Number);
  const at = new Date(Date.UTC(y, m - 1 + by, 1));
  return at.toISOString().slice(0, 7);
}

/** "$1,920" — whole dollars, because cents are noise at this size. */
export function money(usd: number): string {
  return '$' + usd.toLocaleString('en-US', { maximumFractionDigits: usd < 100 ? 2 : 0 });
}
