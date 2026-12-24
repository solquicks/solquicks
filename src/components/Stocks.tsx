'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  bpsText, compactUsd, getJson, pctText, sparkPath, usd,
  type CostAnswer, type GapPoint, type StockRow, type StocksAnswer,
} from '@/lib/finance';

// xStocks under the swap card: each token's price against the stock it tracks,
// whether that gap is unusual, what a buy actually costs, and a button that
// puts the stock in the swap. Reports numbers; recommends nothing.

const SHOW_FIRST = 12;

function GapChart({ mint }: { mint: string }) {
  const [points, setPoints] = useState<GapPoint[] | null>(null);
  useEffect(() => {
    let live = true;
    getJson<{ points: GapPoint[] }>('/api/finance/stocks/history?mint=' + mint)
      .then((r) => live && setPoints(r.points))
      .catch(() => live && setPoints([]));
    return () => {
      live = false;
    };
  }, [mint]);
  if (!points) return <div className="fi-note">Loading the gap history…</div>;
  if (points.length < 2) return <div className="fi-note">Gap history starts building once this page has been live a few hours.</div>;
  const W = 300, H = 60;
  const { d, zeroY } = sparkPath(points.map((p) => p.gap), W, H);
  const lo = Math.min(...points.map((p) => p.gap)), hi = Math.max(...points.map((p) => p.gap));
  return (
    <div className="fi-chart">
      <div className="fi-chart-top">
        <span>Gap over the last {Math.max(1, Math.round((points[points.length - 1].ts - points[0].ts) / 86400000))} days</span>
        <span>
          {bpsText(lo)} to {bpsText(hi)}
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Gap between the token and the stock over time">
        {zeroY !== null && <line x1="0" x2={W} y1={zeroY} y2={zeroY} className="fi-zero" />}
        <path d={d} className="fi-line" />
      </svg>
    </div>
  );
}

function CostTable({ mint }: { mint: string }) {
  const [cost, setCost] = useState<CostAnswer | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    getJson<CostAnswer>('/api/finance/stocks/cost?mint=' + mint)
      .then((r) => live && setCost(r))
      .catch((e) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [mint]);
  if (error) return <div className="fi-note">{error}</div>;
  if (!cost) return <div className="fi-note">Getting live quotes…</div>;
  return (
    <table className="fi-table fi-cost">
      <caption>Cost to buy, against the stock at {usd(cost.stockPrice)}</caption>
      <thead>
        <tr>
          <th>Spend</th>
          <th>Per share</th>
          <th>Vs stock</th>
          <th>Route</th>
        </tr>
      </thead>
      <tbody>
        {cost.sizes.map((s) => (
          <tr key={s.usd}>
            <td>{compactUsd(s.usd)}</td>
            <td>{s.error ? '—' : usd(s.perShare)}</td>
            <td className={s.premiumBps !== undefined && s.premiumBps > 50 ? 'fi-warn' : ''}>
              {s.error ? 'no route' : bpsText(s.premiumBps as number)}
            </td>
            <td className="fi-route">{s.route?.join(' → ') || ''}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function GapBadge({ s }: { s: StockRow }) {
  if (s.stale) return <span className="fi-badge fi-badge-muted" title="The stock price is out of date">stale</span>;
  if (s.unusual) {
    return (
      <span className="fi-badge fi-badge-hot" title={'Usually ' + bpsText(s.usualBps as number) + ' — this is ' + Math.abs(s.z as number) + '× its normal swing'}>
        unusual
      </span>
    );
  }
  if (s.usualBps === null) return null;
  return (
    <span className="fi-badge fi-badge-muted" title={'Usually ' + bpsText(s.usualBps)}>
      normal
    </span>
  );
}

export default function Stocks({ active, onBuy }: { active: boolean; onBuy: (mint: string) => void }) {
  const [data, setData] = useState<StocksAnswer | null>(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const [onlyUnusual, setOnlyUnusual] = useState(false);
  const [unfolded, setUnfolded] = useState(false);

  const load = useCallback(() => {
    getJson<StocksAnswer>('/api/finance/stocks')
      .then((r) => {
        setData(r);
        setError('');
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!active || !unfolded) return;
    load();
    const id = setInterval(load, 60000);
    return () => clearInterval(id);
  }, [active, unfolded, load]);

  const rows = (data?.stocks || []).filter((s) => !onlyUnusual || s.unusual);
  const shown = all ? rows : rows.slice(0, SHOW_FIRST);
  const unusualCount = (data?.stocks || []).filter((s) => s.unusual).length;

  return (
    <details className="sw-history gr-fold" id="fi-stocks" data-added="stocks" onToggle={(e) => setUnfolded(e.currentTarget.open)}>
      <summary>
        <span className="gr-title">Stocks</span>
        <span className="gr-hint">Tokens that track US stocks</span>
      </summary>
      <div className="fi-head">
        {data && (
          <span className={'fi-market' + (data.marketOpen ? ' on' : '')}>
            {data.marketOpen ? 'US market open' : 'US market closed'}
          </span>
        )}
      </div>
      <p className="fi-sub">
        Tokens that track US stocks and trade around the clock. <b>Gap</b> is how far the token’s price is from the real stock’s.
        {data && !data.marketOpen && ' While the market is closed, the comparison is with the last close.'}
      </p>
      {/* Said plainly where xStocks are not sold, and said to that visitor
          only — the figure comes per request, never from the shared cache.
          The prices stay below it: they are information, and a notice that
          hid them would tell somebody less than the warning does. Buying is
          left alone, because eligibility is the visitor's to confirm and an
          IP is a guess a VPN moves. */}
      {data?.restricted && (
        <p className="fi-restricted" id="fi-restricted">
          <b>xStocks are not sold where you appear to be{data.country ? ' (' + data.country + ')' : ''}.</b>{' '}
          The prices below are information only. If that is wrong — a VPN or a work network can place you in
          another country — check Backed Finance&rsquo;s own terms, which decide who is eligible, not this page.
        </p>
      )}
      <p className="fi-eligibility">
        xStocks are issued by Backed Finance and are not available to US persons or residents of some other countries. Check that you are eligible before buying.
        Prices are information, not advice.
      </p>

      {error && !data && <div className="fi-note">{error}</div>}
      {!data && !error && <div className="fi-note">Loading stock prices…</div>}

      {data && (
        <>
          {unusualCount > 0 && (
            <label className="fi-filter">
              <input type="checkbox" checked={onlyUnusual} onChange={(e) => setOnlyUnusual(e.target.checked)} /> Only unusual gaps ({unusualCount})
            </label>
          )}
          <div className="fi-scroll">
            <table className="fi-table fi-stocks">
              <thead>
                <tr>
                  <th>Stock</th>
                  <th>Token</th>
                  <th>Stock price</th>
                  <th>Gap</th>
                  <th>24h</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((s) => (
                  <StockRowView key={s.mint} s={s} open={open === s.mint} onToggle={() => setOpen(open === s.mint ? null : s.mint)} onBuy={onBuy} />
                ))}
              </tbody>
            </table>
          </div>
          {!all && rows.length > SHOW_FIRST && (
            <button type="button" className="fi-more" onClick={() => setAll(true)}>
              Show all {rows.length}
            </button>
          )}
          <p className="fi-foot">
            “Unusual” means at least two times this stock’s normal swing and 0.25% away from its usual gap, measured over the last week of market hours. Prices from
            Jupiter.
          </p>
        </>
      )}
    </details>
  );
}

function StockRowView({ s, open, onToggle, onBuy }: { s: StockRow; open: boolean; onToggle: () => void; onBuy: (mint: string) => void }) {
  return (
    <>
      <tr className={'fi-row' + (open ? ' open' : '')} onClick={onToggle}>
        <td>
          <button type="button" className="fi-sym" aria-expanded={open} onClick={(e) => (e.stopPropagation(), onToggle())}>
            {s.symbol}
          </button>
        </td>
        <td>{usd(s.tokenPrice)}</td>
        <td className={s.stale ? 'fi-muted' : ''}>{usd(s.stockPrice)}</td>
        <td>
          <span className={s.gapBps > 0 ? 'fi-up' : s.gapBps < 0 ? 'fi-down' : ''}>{bpsText(s.gapBps)}</span> <GapBadge s={s} />
        </td>
        <td className={(s.change24h || 0) >= 0 ? 'fi-up' : 'fi-down'}>{pctText(s.change24h)}</td>
      </tr>
      {open && (
        <tr className="fi-detail">
          <td colSpan={5}>
            <GapChart mint={s.mint} />
            <CostTable mint={s.mint} />
            <div className="fi-actions">
              <button type="button" className="fi-buy" onClick={() => onBuy(s.mint)}>
                Put {s.symbol} in the swap
              </button>
              <a href={'https://solscan.io/token/' + s.mint} target="_blank" rel="noopener noreferrer">
                Token on Solscan →
              </a>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
