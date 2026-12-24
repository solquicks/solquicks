'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { getJson } from '@/lib/finance';
import { agoText, RANGES, type Point, type Range } from '@/lib/market';
import AreaChart from './AreaChart';

// The price of one side of the swap over a day, a week or a month, from one
// answer the server keeps for everybody. A chart that cannot be trusted is not
// drawn, and nothing here can hold up a swap.

const REFRESH_MS = 5 * 60000;

export default function TokenChart({
  active, mint, symbol, verified, price, change24h, format, children,
}: {
  active: boolean;
  mint: string;
  symbol: string;
  verified: boolean;
  /** Jupiter's price now, the one the swap uses. */
  price: number | null;
  change24h: number | null;
  format: (n: number) => string;
  children?: ReactNode;
}) {
  const [range, setRange] = useState<Range>('1D');
  const [got, setGot] = useState<{ mint: string; points: Point[]; at: number } | null>(null);

  useEffect(() => {
    if (!active) return;
    let live = true;
    const run = async () => {
      let points: Point[] | null = null;
      try {
        const r = await getJson<{ points: [number, number][] }>('/api/market/chart?mint=' + mint);
        if (Array.isArray(r.points)) points = r.points.map(([at, value]) => ({ at: at * 1000, value }));
      } catch {
        /* no chart, said below */
      }
      if (live) setGot((g) => (points === null && g?.mint === mint ? g : { mint, points: points || [], at: Date.now() }));
    };
    // Flicking through the picker should not spend a request on every token.
    const t = setTimeout(() => void run(), 250);
    const id = setInterval(() => void run(), REFRESH_MS);
    return () => {
      live = false;
      clearTimeout(t);
      clearInterval(id);
    };
  }, [active, mint]);

  const ready = got && got.mint === mint ? got : null;
  let points = ready ? ready.points.filter((p) => p.at >= ready.at - RANGES[range]) : [];
  const last = points[points.length - 1];
  if (ready && last && price) {
    // Prices nowhere near the one the swap uses are the wrong ones to draw.
    if (last.value > price * 2 || last.value < price / 2) points = [];
    else if (ready.at > last.at) points = [...points, { at: ready.at, value: price }];
  }
  const drawn = points.length > 2;
  const end = points[points.length - 1];
  const now = price || (drawn ? end.value : null);
  const change = drawn ? (end.value / points[0].value - 1) * 100 : range === '1D' ? change24h : null;
  const since = drawn ? agoText(end.at - points[0].at) : '';
  const values = points.map((p) => p.value);

  return (
    <div className="gr-card" id="sw-token">
      <div className="gr-head">
        <h3>
          {symbol}
          {verified ? (
            <span className="sw-tick" title="On Jupiter’s verified list">
              {' '}
              ✓
            </span>
          ) : null}
        </h3>
        <span className="gr-seg">
          {(Object.keys(RANGES) as Range[]).map((r) => (
            <button type="button" key={r} data-range={r} className={r === range ? 'on' : undefined} aria-pressed={r === range} onClick={() => setRange(r)}>
              {r}
            </button>
          ))}
        </span>
      </div>
      <div className="gr-price">
        <b>{now ? format(now) : '–'}</b>
        {change === null ? null : (
          <span className={change >= 0 ? 'fi-up' : 'fi-down'}>{(change >= 0 ? '+' : '−') + Math.abs(change).toFixed(1) + '%'}</span>
        )}
      </div>
      {drawn ? (
        <>
          <AreaChart points={points} tone={(change || 0) >= 0 ? 'up' : 'down'} label={symbol + ' price since ' + since} />
          <div className="gr-axis">
            <span>{since}</span>
            <span>{'Low ' + format(Math.min(...values)) + ' · High ' + format(Math.max(...values))}</span>
            <span>Now</span>
          </div>
        </>
      ) : (
        <div className="gr-none">{ready ? 'No chart for this one right now. Swapping still works.' : 'Loading the chart…'}</div>
      )}
      {children}
    </div>
  );
}
