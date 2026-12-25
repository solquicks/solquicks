'use client';

import { useCallback, useEffect, useState } from 'react';
import { getJson, usd, type RevenueAnswer } from '@/lib/finance';
import { publicAddress } from '@/lib/site';
import { useSiteState } from '@/lib/store';
import { signIn } from '@/lib/wallet/signin';

// The site's income by source and by day, for the admin wallet only. Not in
// the menu: reached at #revenue. The Worker checks the signed-in wallet against
// ADMIN_WALLETS, so this page hiding itself is convenience, not the lock.

const SOURCES: { key: string; color: string }[] = [
  { key: 'swaps', color: 'var(--orange)' },
  { key: 'bookings', color: 'var(--blue)' },
  { key: 'bundles', color: 'var(--green)' },
  { key: 'ads', color: 'var(--pink)' },
  { key: 'points', color: 'var(--ink-soft)' },
];
const RANGES = [7, 30, 90, 365];

function Bars({ data }: { data: RevenueAnswer }) {
  const W = 600, H = 140;
  const days = data.series;
  const totals = days.map((d) => SOURCES.reduce((s, src) => s + Number(d[src.key] || 0), 0));
  const max = Math.max(1, ...totals);
  const bw = W / days.length;
  return (
    <svg className="fi-bars" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Revenue per day">
      {days.map((d, i) => {
        let y = H;
        return (
          <g key={String(d.day)}>
            <title>{d.day + ': ' + usd(totals[i])}</title>
            {SOURCES.map((src) => {
              const v = Number(d[src.key] || 0);
              if (!v) return null;
              const h = (v / max) * (H - 4);
              y -= h;
              return <rect key={src.key} x={i * bw + bw * 0.12} y={y} width={bw * 0.76} height={h} fill={src.color} />;
            })}
          </g>
        );
      })}
    </svg>
  );
}

export default function Revenue({ active, onConnect }: { active: boolean; onConnect: () => Promise<void> }) {
  const { wallet, session } = useSiteState();
  const [days, setDays] = useState(30);
  const [data, setData] = useState<RevenueAnswer | null>(null);
  const [error, setError] = useState('');
  const [earned, setEarned] = useState<number | null>(null);

  const load = useCallback(() => {
    if (!session.token) return;
    setError('');
    getJson<RevenueAnswer>('/api/finance/revenue?days=' + days, session.token)
      .then(setData)
      .catch((e) => setError(e.message === 'admin only' ? 'This wallet is not on the admin list.' : e.message));
    getJson<{ usd: number }>('/api/swap/earned')
      .then((r) => setEarned(r.usd))
      .catch(() => setEarned(null));
  }, [days, session.token]);

  useEffect(() => {
    if (active) load();
  }, [active, load]);

  const signInNow = async () => {
    if (!wallet.active || !wallet.pubkey) return onConnect();
    try {
      await signIn(wallet.active, wallet.pubkey);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const totals = data ? Object.entries(data.totals) : [];
  const sum = (k: 'allTime' | 'last7' | 'range') => totals.reduce((s, [, t]) => s + t[k], 0);

  return (
    <>
      <div className="bk-intro">
        <div className="bk-lead">Revenue</div>
        <p className="bk-sub">Everything the site has earned, by source. Only the admin wallet can see this.</p>
      </div>

      <div className="sw-card fi-card">
        {!session.token && (
          <>
            <div className="fi-note">{wallet.pubkey ? 'Sign in with the admin wallet to see revenue.' : 'Connect the admin wallet to see revenue.'}</div>
            <button type="button" className="fi-buy" onClick={() => void signInNow()}>
              {wallet.pubkey ? 'Sign in' : 'Connect a wallet'}
            </button>
          </>
        )}
        {error && <div className="fi-note">{error}</div>}

        {data && (
          <>
            <div className="fi-ranges" role="group" aria-label="Range">
              {RANGES.map((r) => (
                <button key={r} type="button" className={r === days ? 'on' : ''} onClick={() => setDays(r)}>
                  {r === 365 ? '1 year' : r + ' days'}
                </button>
              ))}
            </div>
            <div className="fi-kpis">
              <div>
                <span>Last {days} days</span>
                <b>{usd(sum('range'))}</b>
              </div>
              <div>
                <span>Last 7 days</span>
                <b>{usd(sum('last7'))}</b>
              </div>
              <div>
                <span>All time</span>
                <b>{usd(sum('allTime'))}</b>
              </div>
            </div>
            <Bars data={data} />
            <div className="fi-legend">
              {SOURCES.map((s) => (
                <span key={s.key}>
                  <i style={{ background: s.color }} /> {data.totals[s.key]?.label || s.key}
                </span>
              ))}
            </div>
            <table className="fi-table">
              <thead>
                <tr>
                  <th>Source</th>
                  <th>{days} days</th>
                  <th>7 days</th>
                  <th>All time</th>
                  <th>Count</th>
                </tr>
              </thead>
              <tbody>
                {totals.map(([k, t]) => (
                  <tr key={k}>
                    <td>{t.label}</td>
                    <td>{usd(t.range)}</td>
                    <td>{usd(t.last7)}</td>
                    <td>{usd(t.allTime)}</td>
                    <td>{t.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="fi-facts">
              <dt>Swap fees waiting to claim</dt>
              <dd>{earned === null ? '—' : usd(earned)}</dd>
              <dt>Paid out to referrers</dt>
              <dd>{usd(data.referralPayouts)}</dd>
              {data.bySite.length > 1 &&
                data.bySite.map((s) => (
                  <span key={s.site} style={{ display: 'contents' }}>
                    <dt>{s.site === 'solquicks' ? 'solquicks.com' : publicAddress(s.site)}</dt>
                    <dd>{usd(s.usd)}</dd>
                  </span>
                ))}
            </dl>
            <p className="fi-foot">
              Swap fees are valued at the time of each swap. Not included: {data.notTracked.join(', ')}.
            </p>
          </>
        )}
      </div>
    </>
  );
}
