// Prices over time, for the Swap and Savings charts. Pure functions;
// test/browser/next-graphs.test.mjs reads what they draw.

export interface Point { at: number; value: number }
export type Win = '1h' | '6h' | '24h';
export type Sort = 'top' | 'up' | 'down' | 'new';
export interface Mover {
  mint: string; symbol: string; name: string; icon: string | null; pool: string | null; price: number;
  change: Record<Win, number | null>; volume: Record<Win, number | null>; liquidity: number; createdAt: number | null;
}

export const MOVERS_SHOWN = 6;
/** Younger than this only shows under New: day-old tokens up 13,000% would be the whole Gainers list. */
export const NEW_MS = 3 * 86400000;

/** The rows for one filter and window, best first. */
export function pickMovers(all: Mover[], sort: Sort, win: Win, now: number): Mover[] {
  const isNew = (t: Mover) => t.createdAt !== null && now - t.createdAt < NEW_MS;
  const ch = (t: Mover) => t.change[win] as number;
  const vol = (t: Mover) => t.volume[win] || 0;
  const list = all.filter((t) => t.change[win] !== null && (sort === 'new' ? isNew(t) : !isNew(t)));
  if (sort === 'up') return list.filter((t) => ch(t) > 0).sort((a, b) => ch(b) - ch(a)).slice(0, MOVERS_SHOWN);
  if (sort === 'down') return list.filter((t) => ch(t) < 0).sort((a, b) => ch(a) - ch(b)).slice(0, MOVERS_SHOWN);
  return list.sort((a, b) => vol(b) - vol(a)).slice(0, MOVERS_SHOWN);
}

/** The few prices a row's line is drawn from, worked back from its changes. */
export function moverPoints(t: Mover, win: Win): Point[] {
  const out: Point[] = [];
  for (const w of ['24h', '6h', '1h'] as Win[]) {
    const c = t.change[w];
    if (parseInt(w, 10) <= parseInt(win, 10) && c !== null && c > -100) out.push({ at: -parseInt(w, 10), value: t.price / (1 + c / 100) });
  }
  return [...out, { at: 0, value: t.price }];
}

/** An SVG path across a w by h box, placed by time so a quiet spell is not squeezed out. */
export function linePath(points: Point[], w: number, h: number, pad = 0): string {
  if (points.length < 2) return '';
  const at = points.map((p) => p.at), v = points.map((p) => p.value);
  const t0 = Math.min(...at), t1 = Math.max(...at), lo = Math.min(...v), hi = Math.max(...v);
  return points
    .map((p, i) => {
      const x = ((p.at - t0) / (t1 - t0 || 1)) * w;
      const y = hi === lo ? h / 2 : pad + (1 - (p.value - lo) / (hi - lo)) * (h - 2 * pad);
      return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    })
    .join('');
}

export type Range = '1D' | '1W' | '1M';
export const RANGES: Record<Range, number> = { '1D': 86400000, '1W': 7 * 86400000, '1M': 30 * 86400000 };

export function agoText(ms: number): string {
  const h = Math.round(ms / 3600000);
  if (h < 1) return 'Under an hour ago';
  if (h <= 24) return h === 1 ? '1 hour ago' : h + ' hours ago';
  const d = Math.round(h / 24);
  return d === 1 ? '1 day ago' : d + ' days ago';
}
