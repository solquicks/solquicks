/**
 * One read of the shop, shared by everything that needs it.
 *
 * The front page wants the price and the store tab wants the stock, out of the
 * same reply — and every tab's panel mounts at once, so two components asking
 * separately meant two requests on every load for one unchanging answer.
 *
 * The promise is cached, not just its result: two callers mounting in the same
 * tick would otherwise each start a request before either finished.
 */
import { POINTS_API } from './config';

export interface ShopProduct {
  priceUsdc?: number;
  soldOut?: boolean;
  saleEnded?: boolean;
  available?: number;
  quantity?: number;
  sold?: number;
}

let pending: Promise<ShopProduct | null> | null = null;

export function loadShopProduct(): Promise<ShopProduct | null> {
  if (!pending) {
    pending = (async () => {
      try {
        const res = await fetch(POINTS_API + '/api/store');
        const d: { product?: ShopProduct } = await res.json();
        return (d && d.product) || null;
      } catch {
        // The failure is not kept: a reload may well work, and each caller
        // decides for itself what to show when the shop cannot be reached.
        pending = null;
        return null;
      }
    })();
  }
  return pending;
}
