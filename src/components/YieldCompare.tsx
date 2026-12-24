'use client';

import { useEffect, useState } from 'react';
import { getJson, type YieldPool } from '@/lib/finance';

// Stablecoin savings rates elsewhere on Solana, next to the one this tab
// offers, so nobody has to take our word that it is a fair rate. Shown as data:
// rates move daily and each protocol carries its own risks.

const SHOWN = 6;

export default function YieldCompare({ active, reflectApy }: { active: boolean; reflectApy: number | null }) {
  const [pools, setPools] = useState<YieldPool[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!active || pools) return;
    getJson<{ pools: YieldPool[] }>('/api/finance/yields')
      .then((r) => setPools(r.pools))
      .catch((e) => setError(e.message));
  }, [active, pools]);

  const rows: (YieldPool & { here?: boolean })[] = [
    ...(reflectApy !== null ? [{ protocol: 'This page', asset: 'USDC', mint: '', apy: reflectApy, tvlUsd: 0, url: '', here: true }] : []),
    ...(pools || []).slice(0, SHOWN),
  ].sort((a, b) => b.apy - a.apy);

  const most = Math.max(...rows.map((p) => p.apy), 0.01);
  return (
    <section className="gr-card gr-compare" data-added="yields">
      <h3>How it compares</h3>
      {error && <p className="gr-foot">{error}</p>}
      {!pools && !error && <p className="gr-foot">Loading rates…</p>}
      {pools && (
        <div className="gr-bars">
          {rows.map((p) => (
            <div key={p.protocol + p.asset} className={'gr-bar' + (p.here ? ' me' : '')}>
              <div>
                {p.url ? (
                  <a href={p.url} target="_blank" rel="noopener noreferrer">
                    {p.protocol}
                  </a>
                ) : (
                  p.protocol
                )}{' '}
                <span>{p.asset}</span>
              </div>
              <span className="gr-track">
                <i style={{ width: Math.max(1, (p.apy / most) * 100) + '%' }} />
              </span>
              <b>{p.apy.toFixed(2)}%</b>
            </div>
          ))}
        </div>
      )}
      <p className="gr-foot">Rates change daily, and a higher one usually means more risk. Not advice. Sources: Kamino, Jupiter Lend, Reflect.</p>
    </section>
  );
}
