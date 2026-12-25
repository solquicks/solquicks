'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  earningsFor, money, monthName, monthStep, whenLine,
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
  bundles: 'var(--crimson)',
  ads: 'var(--pink)',
  gifts: 'var(--green)',
};

const NOT_COUNTED: Record<string, string> = {
  merch: 'merch',
  swaps: 'your swap share',
  cleanup: 'cleanup fees',
};

export default function DashboardEarnings({ token, site }: { token: string; site: Site }) {
  const [month, setMonth] = useState<string | null>(null);
  const [data, setData] = useState<Earnings | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try { setData(await earningsFor(token, site.slug, month ?? undefined)); }
    catch (e) { setError((e as Error).message); }
  }, [token, site.slug, month]);

  useEffect(() => { void load(); }, [load]);

  // A creator whose first load failed used to get no card at all and no word
  // of why. Say what went wrong, and offer the one thing that might fix it.
  if (!data) {
    if (!error) return null;
    return (
      <section className="cd-card">
        <h3>Earnings</h3>
        <p className="cd-err">We could not read your earnings: {error}</p>
        <button className="cd-small" onClick={() => void load()} type="button">Try again</button>
      </section>
    );
  }

  const now = data.month;
  const earned = data.lines.filter((l) => l.usd > 0);
  // Only the streams that made something get a tile. Four zeroes is a wall of
  // nothing that buries the one line that did earn.
  const tiles = data.total > 0 ? earned : data.lines.slice(0, 2);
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

      {/* A site that changed hands did not hand over its takings. Saying so
          is the difference between a short month and a wrong one. */}
      {data.ownedSince && (
        <p className="cd-quiet">
          You took this site over on {whenLine(data.ownedSince)}. Anything paid before that went
          to the previous owner and is not counted here.
        </p>
      )}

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
        {tiles.map((l) => (
          <div className="cd-pill" key={l.id}>
            <div className="cd-n">{money(l.usd)}</div>
            <div className="cd-l">{l.name} · {l.count} {l.unit}</div>
          </div>
        ))}
      </div>

      {/* Stated even when it is nothing, because a creator should be able to
          see what our share came to rather than take our word for it. Zero on a
          month with sales is the truth too: an order the creator was paid in
          full records nothing taken. No rate beside it: a creator who changes
          plan mid-month has sales at both. */}
      <div className="cd-cut">
        <span>
          Our share of bookings, ads, baskets and bundles
          {/* Wishlist gifts and wallet cleanups are charged too, but their fees
              are not paid through your till, so they are not in this figure.
              Saying "everything except swaps" implied a total this number does
              not actually add up to. */}
          <i> — wishlist and wallet cleanup fees are not counted here</i>
        </span>
        <b>
          {data.ourCut > 0 ? '−' + money(data.ourCut)
            : data.payments > 0 ? 'None this month' : 'Nothing yet'}
        </b>
      </div>

      {/* Grouped by why, not strung together: merch is money paid somewhere
          else, while the swap and cleanup shares are already in the wallet.
          One sentence covering both would be wrong about one of them. */}
      <p className="cd-quiet cd-not-counted">Not included: {missing(data)}</p>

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

/**
 * The uncounted streams, grouped by why.
 *
 * Grouped rather than strung together: merch is money paid somewhere else,
 * while the swap and cleanup shares are already in the wallet. One sentence
 * covering both would be wrong about one of them.
 */
function missing(data: Earnings): string {
  const whys: string[] = [];
  const by: Record<string, string[]> = {};
  for (const n of data.notCounted) {
    if (!by[n.why]) { by[n.why] = []; whys.push(n.why); }
    by[n.why].push(NOT_COUNTED[n.id] ?? n.id);
  }
  return whys.map((w) => listOut(by[w]) + ', ' + w).join('; ') + '.';
}

/** "a, b and c" */
function listOut(xs: string[]): string {
  if (xs.length < 2) return xs[0] ?? '';
  return xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];
}
