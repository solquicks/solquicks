import { clearSession } from './api';
import { POINTS_API } from './config';
import { getState } from './store';

// Buying a plan: what the page asks the Worker. Every price comes from there.

export type PlanId = 'scout' | 'pro' | 'fox' | 'founder';
export interface Plan {
  id: PlanId; name: string; features: string; usd: number; nextUsd: number | null;
  platformPct: number; swapPct: number; ownDomain: boolean; renewalYears: number;
}
export interface Plans { agreement: string | null; agreementUrl: string | null; domains: boolean; plans: Plan[] }
export interface Name {
  name: string; available: boolean | null; sellable?: boolean;
  buyCents?: number; renewCents?: number; founderCovers?: boolean;
}
export interface Order {
  ref: string; plan: PlanId; status: 'held' | 'paid' | 'refunded' | 'lapsed'; code: string | null;
  listUsdc: number; discountUsdc: number; usdc: number;
  payTo: string | null; reference: string | null; holdUntil: number; serverNow: number;
  entitlement: { id: string; usedBy: string | null } | null;
  domain: { name: string; usdc: number; renewCents: number } | null;
  refundable: boolean; refundUsdc: number; note?: string;
}

/** Carries what the Worker sent with a refusal: the open order, or a new price. */
export class Refused extends Error {
  status: number;
  order?: Order;
  domain?: Name;
  constructor(status: number, body: { error?: string; order?: Order; domain?: Name } | null) {
    super((body && body.error) || 'Something went wrong. Try again in a moment.');
    this.status = status;
    this.order = body?.order;
    this.domain = body?.domain;
  }
}

async function ask<T>(path: string, body?: unknown): Promise<T> {
  const token = getState().session.token;
  let res: Response;
  try {
    res = await fetch(POINTS_API + path, {
      method: body ? 'POST' : 'GET',
      headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }
  const out = await res.json().catch(() => null);
  if (res.status === 401 && token) clearSession();
  if (!res.ok) throw new Refused(res.status, out);
  return out as T;
}

/** Null while plans are not on sale. */
export async function readPlans(): Promise<Plans | null> {
  try {
    const got = await ask<Plans>('/api/checkout/plans');
    return got.agreement && got.agreementUrl ? got : null;
  } catch (e) {
    if (e instanceof Refused && e.status === 404) return null;
    throw e;
  }
}
export const searchNames = (name: string) => ask<{ results: Name[] }>('/api/domains/search?name=' + encodeURIComponent(name));
export const myOrders = () => ask<{ orders: Order[] }>('/api/checkout/mine');
export const readOrder = (ref: string, signature?: string | null) =>
  ask<Order>('/api/checkout/order?ref=' + encodeURIComponent(ref) + (signature ? '&signature=' + signature : ''));
export const holdPlan = (plan: PlanId, agreement: string, code: string, domain: Name | null) => ask<Order>('/api/checkout/hold', {
  plan, agreement, ...(code ? { code } : {}),
  ...(domain ? { domain: domain.name, domainCents: domain.buyCents, domainRenewCents: domain.renewCents } : {}),
});
export const cancelOrder = (ref: string) => ask<Order>('/api/checkout/cancel', { ref });
export const refundOrder = (ref: string) => ask<Order>('/api/checkout/refund', { ref });

// A payment the wallet has sent. Kept until the order is settled, so closing
// the page can't lose it or lead to paying twice.
const KEY = 'plan-payment:';
export const sentFor = (ref: string): string | null => {
  try { return localStorage.getItem(KEY + ref); } catch { return null; }
};
export const keepSent = (ref: string, signature: string | null): void => {
  try {
    if (signature) localStorage.setItem(KEY + ref, signature); else localStorage.removeItem(KEY + ref);
  } catch { /* private window: the page still holds it */ }
};
