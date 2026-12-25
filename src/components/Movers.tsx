'use client';

import { useEffect, useState } from 'react';
import { getJson, MINT_RE } from '@/lib/finance';
import { linePath, moverPoints, pickMovers, type Mover, type Sort, type Win } from '@/lib/market';

const SORTS: [Sort, string][] = [['top', 'Top traded'], ['up', 'Gainers'], ['down', 'Down bad'], ['new', 'New']];
const WINS: Win[] = ['1h', '6h', '24h'];
const money = (n: number | null) => (n === null ? '–' : '$' + n.toLocaleString(undefined, { notation: 'compact', maximumFractionDigits: 1 }));

export default function Movers({ active, format, onPick }: { active: boolean; format: (n: number) => string; onPick: (mint: string) => void }) {
  const [list, setList] = useState<{ movers: Mover[]; at: number } | null>(null);
  const [sort, setSort] = useState<Sort>('top');
  const [win, setWin] = useState<Win>('24h');
  const [noIcon, setNoIcon] = useState<Record<string, true>>({});

  useEffect(() => {
    if (!active) return;
    let live = true;
    const load = async () => {
      try {
        const r = await getJson<{ movers: Mover[]; at: number }>('/api/market/movers');
        if (live && Array.isArray(r.movers)) setList({ movers: r.movers.filter((t) => MINT_RE.test(t.mint)), at: r.at });
      } catch {
        /* the last list, or none */
      }
    };
    void load();
    const id = setInterval(() => void load(), 5 * 60000);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, [active]);

  if (!list) return null;
  const rows = pickMovers(list.movers, sort, win, Date.now());
  return (
    <section className="gr-card gr-movers" id="mk-trend" data-added="movers" aria-labelledby="mk-trend-title">
      <div className="gr-head">
        <h3 id="mk-trend-title">What’s moving</h3>
        <span className="gr-seg">
          {WINS.map((w) => (
            <button type="button" key={w} data-win={w} className={w === win ? 'on' : undefined} aria-pressed={w === win} onClick={() => setWin(w)}>
              {w}
            </button>
          ))}
        </span>
      </div>
      <div className="gr-seg gr-main">
        {SORTS.map(([s, label]) => (
          <button type="button" key={s} data-sort={s} className={s === sort ? 'on' : undefined} aria-pressed={s === sort} onClick={() => setSort(s)}>
            {label}
          </button>
        ))}
      </div>
      <div className="gr-rows" id="mk-trend-list">
        {rows.map((t) => {
          const ch = t.change[win] as number;
          return (
            <div className="gr-row" key={t.mint}>
              {t.icon && !noIcon[t.mint] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={t.icon} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setNoIcon((n) => ({ ...n, [t.mint]: true }))} />
              ) : (
                <span className="gr-blank" aria-hidden="true">{(t.symbol || '?').slice(0, 1)}</span>
              )}
              <div className="gr-name">
                <b title={t.name}>{t.symbol}</b>
                <small>
                  {money(t.volume[win])}
                  <span> traded</span>
                </small>
              </div>
              <svg className={'gr-spark ' + (ch >= 0 ? 'up' : 'down')} viewBox="0 0 110 34" preserveAspectRatio="none" aria-hidden="true">
                <path className="gr-line" d={linePath(moverPoints(t, win), 110, 34, 3)} />
              </svg>
              <div className="gr-num">
                {format(t.price)}
                <span className={ch >= 0 ? 'fi-up' : 'fi-down'}>{(ch >= 0 ? '+' : '−') + Math.abs(ch).toFixed(1) + '%'}</span>
              </div>
              <button className="gr-go mk-buy" type="button" data-mint={t.mint} aria-label={'Swap to ' + t.symbol} onClick={() => onPick(t.mint)}>
                Swap
              </button>
            </div>
          );
        })}
      </div>
      {rows.length ? null : <p className="gr-foot">Nothing fits this filter right now.</p>}
      <details className="gr-foot">
        <summary>
          Busy doesn’t mean safe. Many of these go to zero. <u>How we pick</u>
        </summary>
        <p>
          From about 80 of the busiest and most searched token pools on Solana. We leave out dollar coins and any token with under $100k to trade against. Tokens
          less than 3 days old only show under New. The small lines join a few prices to show direction. Updated{' '}
          {new Date(list.at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}. Data from GeckoTerminal.
        </p>
      </details>
    </section>
  );
}
