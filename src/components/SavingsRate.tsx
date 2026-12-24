'use client';

import { useEffect, useState } from 'react';
import { getJson } from '@/lib/finance';
import { agoText, type Point } from '@/lib/market';
import AreaChart from './AreaChart';

const SPANS = { '1W': 7, '1M': 30 } as const;
type Span = keyof typeof SPANS;
const EXAMPLES = [100, 1000, 5000];
const usd2 = (n: number) => '$' + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** The rate somebody would earn, how it has moved, and what that comes to. */
export default function SavingsRate({ active, apy, note, shown }: { active: boolean; apy: number | null; note: string; shown: boolean }) {
  const [points, setPoints] = useState<Point[]>([]);
  const [span, setSpan] = useState<Span>('1M');

  useEffect(() => {
    if (!active) return;
    let live = true;
    const load = async () => {
      try {
        const r = await getJson<{ points: { at: number; rate: number }[] }>('/api/reflect/rates');
        if (live && Array.isArray(r.points)) setPoints(r.points.map((p) => ({ at: p.at, value: p.rate })));
      } catch {
        /* the rate stands without its chart */
      }
    };
    void load();
    return () => {
      live = false;
    };
  }, [active]);

  const line = points.slice(-SPANS[span]);
  const drawn = line.length > 2;
  const values = line.map((p) => p.value);
  const lo = Math.min(...values).toFixed(1) + '%', hi = Math.max(...values).toFixed(1) + '%';
  return (
    <section className="gr-card" id="df-rate" data-added="rate" aria-labelledby="df-apy-label">
      <div className="gr-head">
        <h3 id="df-apy-label">Savings rate</h3>
        {drawn ? (
          <span className="gr-seg">
            {(Object.keys(SPANS) as Span[]).map((s) => (
              <button type="button" key={s} data-span={s} className={s === span ? 'on' : undefined} aria-pressed={s === span} onClick={() => setSpan(s)}>
                {s}
              </button>
            ))}
          </span>
        ) : null}
      </div>
      <div className="gr-price" hidden={!shown || apy === null}>
        <b className="fi-up" id="df-apy">
          {apy === null ? '' : apy.toFixed(2) + '%'}
        </b>
      </div>
      <p className="gr-foot" id="df-apy-note">
        {note}
      </p>
      {drawn ? (
        <>
          <AreaChart points={line} tone="rate" label={'Daily savings rate, between ' + lo + ' and ' + hi} />
          <div className="gr-axis">
            <span>{agoText(Date.now() - line[0].at)}</span>
            <span>{'Low ' + lo + ' · High ' + hi}</span>
            <span>Yesterday</span>
          </div>
        </>
      ) : null}
      {apy !== null ? (
        <>
          <div className="gr-earn">
            {EXAMPLES.map((v) => (
              <div key={v}>
                <small>{'$' + v.toLocaleString() + ' for a year'}</small>
                <b className="fi-up">{'+' + usd2((v * apy) / 100)}</b>
              </div>
            ))}
          </div>
          <p className="gr-foot">If the rate stayed at {apy.toFixed(2)}%. It will move.</p>
        </>
      ) : null}
    </section>
  );
}
