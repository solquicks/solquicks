'use client';

import { useEffect, useState } from 'react';
import { compactUsd, getJson, type YieldPool } from '@/lib/finance';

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
    ...(reflectApy !== null ? [{ protocol: 'Reflect (this tab)', asset: 'USDC', mint: '', apy: reflectApy, tvlUsd: 0, url: '', here: true }] : []),
    ...(pools || []).slice(0, SHOWN),
  ].sort((a, b) => b.apy - a.apy);

  return (
    <div className="sw-card fi-card" data-added="yields">
      <div className="fi-head">
        <h3>Compare rates</h3>
      </div>
      <p className="fi-sub">Variable rates for lending stablecoins on Solana right now.</p>
      {error && <div className="fi-note">{error}</div>}
      {!pools && !error && <div className="fi-note">Loading rates…</div>}
      {pools && (
        <table className="fi-table">
          <thead>
            <tr>
              <th>Where</th>
              <th>Coin</th>
              <th>Rate</th>
              <th>Deposited</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.protocol + p.asset} className={p.here ? 'fi-here' : ''}>
                <td>
                  {p.url ? (
                    <a href={p.url} target="_blank" rel="noopener noreferrer">
                      {p.protocol}
                    </a>
                  ) : (
                    <b>{p.protocol}</b>
                  )}
                </td>
                <td>{p.asset}</td>
                <td>
                  <b>{p.apy.toFixed(2)}%</b>
                </td>
                <td>{p.tvlUsd ? compactUsd(p.tvlUsd) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="fi-foot">
        Rates change daily and include any rewards a protocol pays on top. Different coins carry different risks, and a higher rate usually means more of them. Not
        advice. Sources: Kamino, Jupiter Lend, Reflect.
      </p>
    </div>
  );
}
