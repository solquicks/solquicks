'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  earningsFor, money, monthName, monthStep,
  type Earnings, type Site,
} from '@/lib/dashboard';

// What a creator earned, and what we took.
//
// Every number here is money a payment proved arrived. The card's harder job
// is the other half: saying plainly which of their income it cannot see, so
// an honest total is not read as the whole story. Merch and the swap share
// are both real money the creator has; neither is countable from here, and
// printing them as zero would be worse than leaving them out silently.

const COLOURS: Record<string, string> = {
  bookings: 'var(--orange)',
  ads: 'var(--pink)',
};

const NOT_COUNTED: Record<string, string> = {
  merch: 'Merch',
  swaps: 'Swap share',
};

export default function DashboardEarnings({ token, site }: { token: string; site: Site }) {
  const [month, setMonth] = useState<string | null>(null);
  const [data, setData] = useState<Earnings | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try { setData(await earningsFor(token, site.slug, month ?? undefined)); }
    catch (e) { setError((e as Error).message); }
  }, [token, site.slug, month]);

  useEffect(() => { void load(); }, [load]);

  if (!data) return null;

  const now = data.month;
  const earned = data.lines.filter((l) => l.usd > 0);
  // A bar of nothing is a shape that says something untrue, so it only
  // appears once there is something to divide up.
  const bar = data.total > 0 ? earned : [];

  return (
    <div className="sw-card cd-card">
      <div className="cd-hd">
        <h3>Earnings</h3>
        <span className="cd-mini">{monthName(now)}</span>
      </div>

      {error && <p className="cd-err">{error}</p>}

      <div className="cd-big">{money(data.total)}</div>
      <div className="cd-sub">
        {data.total > 0
          ? 'Paid to your wallet · ' + data.payments +
            (data.payments === 1 ? ' payment' : ' payments')
          : 'Nothing arrived this month'}
      </div>

      {bar.length > 0 && (
        <>
          <div className="cd-bar">
            {bar.map((l) => (
              <i key={l.id} style={{
                width: (l.usd / data.total) * 100 + '%',
                background: COLOURS[l.id] ?? 'var(--muted)',
              }} />
            ))}
          </div>
          <div className="cd-key">
            {bar.map((l) => (
              <span key={l.id}>
                <i className="cd-dot" style={{ background: COLOURS[l.id] ?? 'var(--muted)' }} />
                {l.name}
              </span>
            ))}
          </div>
        </>
      )}

      <div className="cd-split">
        {data.lines.map((l) => (
          <div className="cd-pill" key={l.id}>
            <div className="cd-n">{money(l.usd)}</div>
            <div className="cd-l">{l.name} · {l.count} {l.unit}</div>
          </div>
        ))}
      </div>

      {/* Stated even though it is nothing, because a creator who agreed to
          give up 1% should be able to see what it came to rather than take
          our word for it — and today the honest figure is none. */}
      <div className="cd-cut">
        <span>Our 1%, taken from everything except swaps</span>
        <b>{data.ourCut > 0 ? '−' + money(data.ourCut) : 'None taken yet'}</b>
      </div>

      <p className="cd-quiet cd-not-counted">
        Not in this total:{' '}
        {data.notCounted.map((n, i) => (
          <span key={n.id}>
            {i > 0 && '; '}
            <b>{NOT_COUNTED[n.id] ?? n.id}</b> — {n.why}
          </span>
        ))}.
      </p>

      <div className="cd-months">
        <button type="button" className="cd-small" onClick={() => setMonth(monthStep(now, -1))}>
          ← {monthName(monthStep(now, -1)).split(' ')[0]}
        </button>
        <button type="button" className="cd-small" disabled={now >= monthStep(nowUtc(), 0)}
          onClick={() => setMonth(monthStep(now, 1))}>
          {monthName(monthStep(now, 1)).split(' ')[0]} →
        </button>
      </div>
    </div>
  );
}

/** This month where the reader is — the furthest forward there is to look. */
function nowUtc(): string {
  return new Date().toISOString().slice(0, 7);
}
