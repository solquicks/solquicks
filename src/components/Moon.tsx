'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { BOARD_OPENS_AT, HELIUS_RPC, MOON_RANGERS_COLLECTION, POINTS_API, devnetMode } from '@/lib/config';
import { chainStake, chainUnstake } from '@/lib/stake';
import { getState, setState, useSiteState, type Player } from '@/lib/store';
import { short } from '@/lib/wallet/wallet';

// The Moon Rangers tab, ported from the old page with the same ids and classes:
// staking (picker + stake card; on mainnet the Worker records it, on ?devnet=1
// the on-chain program does), perks, quarterly missions, and the public
// collection analytics (stats, holders, market, sales, charts, taking part,
// explore with trait filters, wallet lookup).

const STAKE_RATE_PER_DAY = 1000;
// Mirrors the worker: time staked before the rate rose is still worth 100 a
// day, so the figure on the page matches the balance the server will pay.
const STAKE_OLD_RATE_PER_DAY = 100;
const STAKE_RATE_CHANGED_AT = Date.UTC(2026, 11, 23, 0, 0, 0);   // 2026-12-23T00:00:00Z

function stakePointsPerRanger(since: number, now: number): number {
  if (!since || now <= since) return 0;
  const cut = STAKE_RATE_CHANGED_AT;
  const before = Math.max(0, Math.min(now, cut) - since);
  const after = Math.max(0, now - Math.max(since, cut));
  return (before / DAY_MS) * STAKE_OLD_RATE_PER_DAY + (after / DAY_MS) * STAKE_RATE_PER_DAY;
}
const DAY_MS = 86400000;

function shortWallet(w: string): string {
  return w ? w.slice(0, 4) + '…' + w.slice(-4) : '';
}

function ago(ts: number): string {
  const mins = Math.round((Date.now() - ts) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return mins + ' min ago';
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return hrs + 'h ago';
  return Math.round(hrs / 24) + 'd ago';
}

/** Tries each image source in turn, then shows `fallback`. */
function ChainImg({ chain, className, fallback }: { chain: string[]; className?: string; fallback: React.ReactNode }) {
  const [i, setI] = useState(0);
  if (i >= chain.length || !chain[i]) return <>{fallback}</>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} src={chain[i]} alt="" loading="lazy" onError={() => setI(i + 1)} />;
}

const imgChain = (r: { image?: string; imageAlt?: string; mint: string }) =>
  [r.image, r.imageAlt, POINTS_API + '/api/img?mint=' + encodeURIComponent(r.mint)].filter(Boolean) as string[];

// ── staking state kept in the browser for a wallet that has not signed in ──

interface LocalStake {
  staked: boolean;
  since: number;
  count: number;
  banked: number;
  _serverAccrued?: number;
}
const EMPTY_STAKE: LocalStake = { staked: false, since: 0, count: 0, banked: 0 };
const stakeKey = (pubkey: string | null) => 'moonstake_' + (pubkey || 'anon');

function loadStake(pubkey: string | null): LocalStake {
  let s;
  try {
    s = JSON.parse(localStorage.getItem(stakeKey(pubkey)) || 'null');
  } catch {
    s = null;
  }
  if (!s) return { ...EMPTY_STAKE };
  if (s.claimed !== undefined && s.banked === undefined) {
    const earned = s.staked && s.since ? Math.max(0, Math.floor(stakePointsPerRanger(s.since, Date.now())) - s.claimed) : 0;
    s = { staked: !!s.staked, since: s.staked ? Date.now() : 0, count: 1, banked: earned };
  }
  if (s.count === undefined) s.count = 1;
  if (s.banked === undefined) s.banked = 0;
  return s;
}
function saveStake(pubkey: string | null, s: LocalStake) {
  try {
    localStorage.setItem(stakeKey(pubkey), JSON.stringify(s));
  } catch {
    /* ignore */
  }
}
const stakeRate = (s: LocalStake) => STAKE_RATE_PER_DAY * (s.count || 0);
function stakeAccrued(s: LocalStake): number {
  if (!s.staked) return s.banked || 0;
  return (s.banked || 0) +
    Math.max(0, Math.floor(stakePointsPerRanger(s.since || Date.now(), Date.now()) * (s.count || 0)));
}

/** How many Moon Rangers a wallet holds (DAS searchAssets through the RPC proxy). */
async function checkRangers(owner: string): Promise<number> {
  const res = await fetch(HELIUS_RPC, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 'rangers',
      method: 'searchAssets',
      params: { ownerAddress: owner, grouping: ['collection', MOON_RANGERS_COLLECTION], page: 1, limit: 1000 },
    }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || 'das-error');
  return data.result.total || 0;
}

interface Ranger {
  mint: string;
  name: string;
  image?: string;
  imageAlt?: string;
}
interface RangersData {
  rangers: Ranger[];
  staked: string[];
  stakedAt: Record<string, number>;
  feeLamports: number;
}
const NO_RANGERS: RangersData = { rangers: [], staked: [], stakedAt: {}, feeLamports: 0 };

// ── analytics ─────────────────────────────────────────────────────────

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;

function Spark({ id, vals, stroke }: { id: string; vals: number[]; stroke: string }) {
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const span = hi - lo || 1;
  const W = 300,
    H = 64,
    pad = 6;
  const x = (i: number) => (i / (vals.length - 1)) * W;
  const y = (v: number) => H - pad - ((v - lo) / span) * (H - pad * 2);
  const line = vals.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
  const fid = 'fade-' + id;
  return (
    <>
      <defs>
        <linearGradient id={fid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F0821E" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#F0821E" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={line + ' L' + W + ' ' + H + ' L0 ' + H + ' Z'} fill={'url(#' + fid + ')'} />
      <path d={line} fill="none" stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <circle cx={x(vals.length - 1).toFixed(1)} cy={y(vals[vals.length - 1]).toFixed(1)} r="3" fill={stroke} />
    </>
  );
}

function Leg({ color, n, label }: { color: string; n: number; label: string }) {
  return (
    <span className="an-leg">
      <span className="an-dot" style={{ background: color }}></span>
      <strong>{n}</strong>
      {' ' + label}
    </span>
  );
}

function Sales({ tick }: { tick: number }) {
  const [sales, setSales] = useState<Any[] | null>(null);
  useEffect(() => {
    if (!tick) return;
    fetch(POINTS_API + '/api/collection/sales')
      .then((r) => r.json())
      .then((d) => setSales((d && d.sales) || []))
      .catch(() => setSales([]));
  }, [tick]);
  return (
    <div className="an-panel" id="an-sales-panel" hidden={!sales || !sales.length}>
      <div className="an-sub">Recent sales</div>
      <div className="an-sales" id="an-sales">
        {(sales || []).map((s, i) => (
          <div className="an-sale" key={i}>
            <span className="an-sale-name">{s.name || shortWallet(s.mint)}</span>
            <span className="an-sale-price">{s.sol} ◎</span>
            <span className="an-sale-when">{ago(s.ts)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Explore({ active }: { active: boolean }) {
  const [col, setCol] = useState<Any>(null);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [shown, setShown] = useState(24);
  const [detail, setDetail] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active || col) return;
    fetch(POINTS_API + '/api/collection')
      .then((r) => r.json())
      .then((d) => {
        if (!d || !d.rangers || !d.rangers.length) return;
        d.rangers.sort((a: Any, b: Any) => a.rank - b.rank);
        setCol(d);
      })
      .catch((e) => console.warn('collection did not load:', e && e.message));
  }, [active, col]);

  useEffect(() => {
    if (detail) detailRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [detail]);

  const types = useMemo(
    () => (col ? Object.keys(col.traits).sort().filter((t) => Object.keys(col.traits[t]).length <= 40) : []),
    [col],
  );
  const matches = useMemo(() => {
    if (!col) return [];
    const keys = Object.keys(filters);
    return col.rangers.filter((r: Any) => keys.every((t) => r.traits[t] === filters[t]));
  }, [col, filters]);

  const pick = (type: string, value: string) => {
    setFilters((f) => {
      const n = { ...f };
      if (value) n[type] = value;
      else delete n[type];
      return n;
    });
    setShown(24);
  };
  const clear = () => {
    setFilters({});
    setShown(24);
    setDetail(null);
  };

  const r = detail && col ? col.rangers.find((x: Any) => x.mint === detail) : null;
  const total = col ? col.total : 0;

  return (
    <div className="an-panel" id="an-explore-panel" hidden={!col}>
      <div className="an-sub">Explore the collection</div>
      <div className="an-filters" id="an-filters">
        {types.map((type) => {
          const values = Object.keys(col.traits[type]).sort((a, b) => col.traits[type][b] - col.traits[type][a]);
          return (
            <select key={type} data-trait={type} value={filters[type] || ''} onChange={(e) => pick(type, e.target.value)}>
              <option value="">{type} — any</option>
              {values.map((v) => (
                <option key={v} value={v}>
                  {v} ({col.traits[type][v]})
                </option>
              ))}
            </select>
          );
        })}
      </div>
      <div className="an-explore-bar">
        <span id="an-explore-count">
          {col && (matches.length === col.rangers.length ? 'All ' + matches.length + ' Rangers, rarest first' : matches.length + ' of ' + col.rangers.length + ' match')}
        </span>
        <button type="button" id="an-explore-reset" onClick={clear}>
          Clear filters
        </button>
      </div>
      <div className="an-explore-grid" id="an-explore-grid">
        {col && matches.length === 0 && <div className="an-empty">No Ranger has all of those traits.</div>}
        {matches.slice(0, shown).map((x: Any) => (
          <div key={x.mint} className={'an-rgr' + (detail === x.mint ? ' on' : '')} data-mint={x.mint} onClick={() => setDetail(x.mint)}>
            <ChainImg chain={imgChain(x)} fallback={<div className="an-rgr-missing">art lost</div>} />
            <div className="an-rgr-name">{x.name || 'Unnamed'}</div>
            <div className="an-rgr-rank">rank {x.rank}</div>
          </div>
        ))}
      </div>
      <div className="an-detail" id="an-detail" hidden={!r} ref={detailRef}>
        {r && (
          <>
            <div className="an-detail-top">
              <span className="an-detail-name">{r.name || 'Unnamed'}</span>
              <span className="an-detail-rank">
                rarity rank {r.rank} of {total}
              </span>
            </div>
            {Object.keys(r.traits)
              .sort()
              .map((type) => {
                const value = r.traits[type];
                const n = (col.traits[type] || {})[value] || 0;
                const pct = total ? Math.round((n / total) * 1000) / 10 : 0;
                return (
                  <div className="an-trait" key={type}>
                    <span className="an-trait-key">{type}</span>
                    <span className="an-trait-val">
                      {value}{' '}
                      <small>
                        {n} of {total} · {pct}%
                      </small>
                    </span>
                  </div>
                );
              })}
            <a href={'https://magiceden.io/item-details/' + encodeURIComponent(r.mint)} target="_blank" rel="noopener noreferrer">
              View on Magic Eden
            </a>
          </>
        )}
      </div>
      <button className="an-more" id="an-explore-more" hidden={matches.length <= shown} onClick={() => setShown((n) => n + 24)}>
        Show more
      </button>
    </div>
  );
}

function Lookup() {
  const [addr, setAddr] = useState('');
  const [out, setOut] = useState<React.ReactNode>('');
  const check = async () => {
    const who = (addr || '').trim();
    if (!who) {
      setOut('');
      return;
    }
    setOut('Looking…');
    try {
      const res = await fetch(POINTS_API + '/api/analytics/wallet?address=' + encodeURIComponent(who));
      const r = await res.json();
      if (r.error) {
        setOut(r.error);
        return;
      }
      if (!r.holds) {
        setOut(
          <>
            That wallet holds <strong>no</strong> Moon Rangers.
          </>,
        );
        return;
      }
      setOut(
        <>
          Holds <strong>{r.holds}</strong> Ranger{r.holds === 1 ? '' : 's'} · ranked <strong>#{r.rank}</strong> of {r.ofHolders} holders
          {r.staked ? (
            <>
              {' · '}
              <strong>{r.staked}</strong> staked
            </>
          ) : (
            ' · none staked'
          )}
        </>,
      );
    } catch {
      setOut('Could not reach the collection data just now.');
    }
  };
  return (
    <div className="an-panel">
      <div className="an-sub">Look up a wallet</div>
      <div className="an-look">
        <input id="an-addr" placeholder="Wallet address" spellCheck={false} autoComplete="off" value={addr} onChange={(e) => setAddr(e.target.value)} />
        <button onClick={check}>Check</button>
      </div>
      <div className="an-result" id="an-result">
        {out}
      </div>
    </div>
  );
}

function Analytics({ active }: { active: boolean }) {
  const [a, setA] = useState<Any>(null);
  const [tick, setTick] = useState(0);

  // Public: loads on tab open and every 5 minutes while the tab is showing.
  useEffect(() => {
    if (!active) return;
    const load = () =>
      fetch(POINTS_API + '/api/analytics')
        .then((res) => (res.ok ? res.json() : null))
        .then((d) => {
          if (d && (d.holders || d.floor)) {
            setA(d);
            setTick((t) => t + 1);
          }
        })
        .catch(() => {
          /* leave whatever was last rendered */
        });
    void load();
    const t = setInterval(load, 300000);
    return () => clearInterval(t);
  }, [active]);

  const h = a && a.holders;
  const f = a && a.floor;
  const c = a && a.collection;
  const wallets = h ? h.whales + h.mid + h.small : 0;
  const pctOf = (n: number) => (wallets ? (n / wallets) * 100 : 0);
  const seg = (n: number) => ({ width: pctOf(n) + '%', minWidth: n > 0 ? '10px' : '0' });
  const ch = f ? f.change24h : null;
  const vol = f && f.volume7d ? f.volume7d / 1e9 : 0;
  const supply = (h && h.supply) || 0;
  const p = (a && a.participation) || {};
  const top = p.top || [];
  const floorPts = (f && f.history) || [];
  const holdPts = (h && h.history) || [];

  return (
    <div className="an-wrap" id="an-wrap" hidden={!a}>
      <div className="an-head">
        <div className="an-title">The Collection</div>
        <div className="an-stamp" id="an-stamp">
          {h ? 'updated ' + ago(h.updatedAt) : ''}
        </div>
      </div>

      <div className="an-grid">
        <div className="an-cell">
          <div className="an-val" id="an-holders">
            {h ? h.total.toLocaleString() : '–'}
          </div>
          <div className="an-key">Holders</div>
        </div>
        <div className="an-cell">
          <div className="an-val" id="an-supply">
            {h ? h.supply.toLocaleString() : '–'}
          </div>
          <div className="an-key">Rangers</div>
        </div>
        <div className="an-cell">
          <div className="an-val" id="an-floor">
            {f ? f.sol + ' ◎' : '–'}
          </div>
          <div className="an-key">Floor</div>
          <div
            className={'an-delta' + (f ? (ch === null || ch === undefined ? ' an-flat' : ' ' + (ch > 0 ? 'an-up' : ch < 0 ? 'an-down' : 'an-flat')) : '')}
            id="an-floor-delta"
          >
            {f ? (ch === null || ch === undefined ? '24h —' : (ch > 0 ? '▲ ' : ch < 0 ? '▼ ' : '') + Math.abs(ch) + '% 24h') : ''}
          </div>
        </div>
        <div className="an-cell">
          <div className="an-val" id="an-avg">
            {h ? h.avg.toFixed(2) : '–'}
          </div>
          <div className="an-key">Avg held</div>
        </div>
      </div>

      <div className="an-story" id="an-story" hidden={!(c && c.alive && c.minted >= c.alive)}>
        {c && c.alive && c.minted >= c.alive && (
          <>
            <strong>{c.minted}</strong> minted · <strong>{c.burned}</strong> burned · <strong>{c.alive}</strong> still here
            {c.named ? (
              <>
                {' · '}
                <strong>{c.named}</strong> named
              </>
            ) : null}
          </>
        )}
      </div>

      <div className="an-panel">
        <div className="an-sub">Who holds them</div>
        <div className="an-bar">
          <span className="an-seg-w" id="an-seg-w" style={h ? seg(h.whales) : { width: '0%' }}></span>
          <span className="an-seg-m" id="an-seg-m" style={h ? seg(h.mid) : { width: '0%' }}></span>
          <span className="an-seg-s" id="an-seg-s" style={h ? seg(h.small) : { width: '0%' }}></span>
        </div>
        <div className="an-legend" id="an-legend">
          {h && (
            <>
              <Leg color="#F0821E" n={h.whales} label="10+ Rangers" />
              <Leg color="#FFD98A" n={h.mid} label="3–9" />
              <Leg color="#7E6FB0" n={h.small} label="1–2" />
              <span className="an-leg" style={{ color: '#8E85A6' }}>
                Top 10 wallets hold {h.top10Pct}%
              </span>
            </>
          )}
        </div>
      </div>

      <div className="an-panel">
        <div className="an-sub">On the market</div>
        <div className="an-market" id="an-market">
          {!f ? (
            '–'
          ) : (
            <>
              {f.listed ? (
                <>
                  <strong>{f.listed}</strong> listed for sale{supply ? ' — ' + Math.round((f.listed / supply) * 100) + '% of the collection' : ''}
                </>
              ) : (
                'Nothing listed for sale right now'
              )}
              <br />
              {vol ? (
                <>
                  <strong>{(vol < 10 ? vol.toFixed(2) : Math.round(vol)) + ' ◎'}</strong> traded in the last 7 days
                </>
              ) : (
                'Nothing traded in the last 7 days'
              )}
            </>
          )}
        </div>
        <div className="an-buy">
          <a href="https://magiceden.io/marketplace/moonrangers" target="_blank" rel="noopener noreferrer">
            Buy on Magic Eden
          </a>
        </div>
      </div>

      <Sales tick={tick} />

      <div className="an-panel">
        <div className="an-sub" id="an-spark-title">
          {floorPts.length >= 2 ? (floorPts.length >= 60 ? 'Floor, last 90 days' : 'Floor since tracking began') : 'Floor price'}
        </div>
        <svg
          className="an-spark"
          id="an-spark"
          viewBox="0 0 300 64"
          preserveAspectRatio="none"
          role="img"
          aria-label="Floor price history"
          style={f ? { display: floorPts.length >= 2 ? 'block' : 'none' } : undefined}
        >
          {floorPts.length >= 2 && <Spark id="an-spark" vals={floorPts.map((q: Any) => q.sol)} stroke="#FFD98A" />}
        </svg>
        <div className="an-empty" id="an-spark-note">
          {f &&
            (floorPts.length < 2
              ? 'No history yet — nobody was recording this, so the chart starts from ' +
                (f.collectingSince ? new Date(f.collectingSince).toLocaleDateString(undefined, { day: 'numeric', month: 'long' }) : 'today') +
                '. One reading a day from here; a real line in about a week.'
              : floorPts.length +
                ' days recorded · low ' +
                Math.min(...floorPts.map((q: Any) => q.sol)) +
                ' ◎ · high ' +
                Math.max(...floorPts.map((q: Any) => q.sol)) +
                ' ◎' +
                (f.change7d !== null && f.change7d !== undefined ? ' · ' + f.change7d + '% over 7 days' : ''))}
        </div>
      </div>

      <div className="an-panel" id="an-hold-panel" hidden={holdPts.length < 2}>
        <div className="an-sub" id="an-hold-title">
          {holdPts.length >= 2 ? (holdPts.length >= 60 ? 'Holders, last 90 days' : 'Holders since tracking began') : 'Holders'}
        </div>
        <svg className="an-spark" id="an-hold-spark" viewBox="0 0 300 64" preserveAspectRatio="none" role="img" aria-label="Holder count history">
          {holdPts.length >= 2 && <Spark id="an-hold-spark" vals={holdPts.map((q: Any) => q.n)} stroke="#9C8BE0" />}
        </svg>
        <div className="an-empty" id="an-hold-note">
          {holdPts.length >= 2 &&
            (() => {
              const vals = holdPts.map((q: Any) => q.n);
              const change = vals[vals.length - 1] - vals[0];
              return (
                holdPts.length +
                ' days recorded · low ' +
                Math.min(...vals) +
                ' · high ' +
                Math.max(...vals) +
                ' · ' +
                (change === 0 ? 'flat over that stretch' : (change > 0 ? '+' : '') + change + ' holders')
              );
            })()}
        </div>
      </div>

      <div className="an-panel">
        <div className="an-sub" id="an-part-sub">
          {a
            ? 'Taking part' +
              (supply
                ? ' — ' +
                  (p.rangersStaked || 0) +
                  ' of ' +
                  supply +
                  ' Rangers staked' +
                  (p.shareOfHolders !== null && p.shareOfHolders !== undefined ? ', by ' + p.shareOfHolders + '% of holders' : '')
                : '')
            : 'Taking part'}
        </div>
        <div className="an-rank" id="an-stakers">
          {a &&
            (top.length === 0 ? (
              <div className="an-empty">Nobody has locked a Ranger yet. Be first.</div>
            ) : top.length < BOARD_OPENS_AT ? (
              <div className="an-empty">
                {(p.stakingWallets || 0) +
                  ' wallet' +
                  ((p.stakingWallets || 0) === 1 ? '' : 's') +
                  ' staking so far. The list opens up as soon as somebody else joins.'}
              </div>
            ) : (
              top.map((r: Any, i: number) => (
                <div className="an-row" key={i}>
                  <span className="an-pos">{i + 1}</span>
                  <span className="an-who">{shortWallet(r.wallet)}</span>
                  <span className="an-n">{r.rangers}</span>
                </div>
              ))
            ))}
        </div>
      </div>

      <Explore active={active} />
      <Lookup />
    </div>
  );
}

// ── quarterly missions ───────────────────────────────────────────────

function missionDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function Mission({ r, onClaim }: { r: Any; onClaim: (id: number) => void }) {
  const s = r.standing;
  const upcoming = s.status === 'upcoming';
  const span = s.ends - s.starts;
  const done = Math.min(1, Math.max(0, (Date.now() - s.starts) / span));
  const plural = (n: number) => (n === 1 ? '' : 's');
  const bits: React.ReactNode[] = [
    <>
      <strong>{s.rangers}</strong> Ranger{plural(s.rangers)} locked
    </>,
  ];
  if (s.streak > 0)
    bits.push(
      <>
        <strong>{s.streak}</strong> quarter streak
      </>,
    );
  if (r.field && r.field.rangers)
    bits.push(
      <>
        <strong>{r.field.rangers}</strong> Rangers staked site-wide
      </>,
    );
  const sum =
    s.rangers > 0 ? (
      <>
        <strong>{s.rangers}</strong> Ranger{plural(s.rangers)} {'×'} <strong>{s.missionDays}</strong> days
        {s.multiplier > 1 && (
          <>
            {' × '}
            <strong>{s.multiplier}×</strong> streak
          </>
        )}{' '}
        = <strong>{s.projectedTickets.toLocaleString()}</strong> entries if you stay locked the whole quarter.
      </>
    ) : null;
  const tail = upcoming ? (
    s.rangers === 0 ? (
      <>Entries start counting on {missionDate(s.starts)}. One entry per Ranger, per day locked.</>
    ) : (
      <>
        {sum} Counting starts {missionDate(s.starts)} {'—'} nothing to do until then.
      </>
    )
  ) : s.rangers === 0 ? (
    'Lock a Ranger above to start earning entries.'
  ) : (
    sum
  );
  const rewards = r.rewards || [];

  return (
    <div className="mission-card" id="mission-card">
      <div className="mission-head">
        <div className="mission-name" id="mission-name">
          {s.label} Mission
        </div>
        <div className="mission-left" id="mission-left">
          {upcoming ? 'opens ' + missionDate(s.starts) : s.daysLeft > 0 ? s.daysLeft + ' day' + plural(s.daysLeft) + ' left' : 'closing'}
        </div>
      </div>
      <div className="mission-prize" id="mission-prize">
        {s.prize ||
          'Finish the quarter with a Ranger locked and you are guaranteed points and discount codes. Entries also go into the draw for the headline prizes.'}
      </div>
      <div className="mission-stats">
        <div className="mission-stat">
          <div className="mission-stat-val" id="mission-tickets">
            {s.tickets.toLocaleString()}
          </div>
          <div className="mission-stat-key">Your entries</div>
        </div>
        <div className="mission-stat">
          <div className="mission-stat-val" id="mission-mult">
            {s.multiplier}×
          </div>
          <div className="mission-stat-key">Streak bonus</div>
        </div>
        <div className="mission-stat">
          <div className="mission-stat-val" id="mission-days">
            {s.missionDays}
          </div>
          <div className="mission-stat-key">Days in quarter</div>
        </div>
      </div>
      <div className="mission-bar" id="mission-bar" hidden={upcoming}>
        <span id="mission-bar-fill" style={{ width: (done * 100).toFixed(1) + '%' }}></span>
      </div>
      <div className="mission-foot" id="mission-foot">
        {bits.map((b, i) => (
          <span key={i}>
            {i > 0 && ' ·  '}
            {b}
          </span>
        ))}
        <br />
        {tail}
      </div>
      <div id="mission-rewards">
        {rewards.map((w: Any) => (
          <div className="mission-reward" key={w.id}>
            <div>
              <div className="mission-reward-what">{w.kind === 'points' ? w.amount.toLocaleString() + ' Fox Points' : w.detail || w.kind}</div>
              <div className="mission-reward-when">{w.mission_id}</div>
            </div>
            <button className="mission-claim" onClick={() => onClaim(w.id)} disabled={!!w.claimed}>
              {w.claimed ? 'Claimed' : 'Claim'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── the tab ──────────────────────────────────────────────────────────

export default function Moon({ active, onConnect, onSwitch }: { active: boolean; onConnect: () => void; onSwitch: (tab: string) => void }) {
  const { wallet, session } = useSiteState();
  const pubkey = wallet.pubkey;
  const { token, player } = session;
  const signedIn = token && player ? token : null;
  // Read after mount: the static prerender has no URL, and hydration would keep its answer.
  const [devnet, setDevnet] = useState(false);
  useEffect(() => setDevnet(devnetMode()), []);

  // null = checking, -1 = check failed, -2 = checks not configured, 0+ = verified count
  const [rangerCount, setRangerCount] = useState<number | null>(null);
  const [data, setData] = useState<RangersData>(NO_RANGERS);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [mission, setMission] = useState<Any>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [, setNow] = useState(0);
  const [localTick, setLocalTick] = useState(0);
  const hadWallet = useRef(false);
  if (pubkey) hadWallet.current = true;

  // Ranger count for the connected wallet; banks local points if it changed mid-stake.
  useEffect(() => {
    let live = true;
    if (!pubkey) {
      setRangerCount(null);
      return;
    }
    if (!HELIUS_RPC) {
      setRangerCount(-2);
      return;
    }
    setRangerCount(null);
    checkRangers(pubkey)
      .then((n) => {
        if (!live) return;
        const s = loadStake(pubkey);
        if (s.staked && s.count !== n) saveStake(pubkey, { ...s, banked: stakeAccrued(s), since: Date.now(), count: n });
        setRangerCount(n);
      })
      .catch((e) => {
        console.error('Ranger check failed:', e);
        if (live) setRangerCount(-1);
      });
    return () => {
      live = false;
    };
  }, [pubkey]);

  const loadRangers = useCallback(async () => {
    if (!getState().session.token) {
      setData(NO_RANGERS);
      return;
    }
    const r = await api<Any>('/api/rangers');
    if (!r || !r.verified) {
      setData(NO_RANGERS);
      return;
    }
    const d: RangersData = { rangers: r.rangers || [], staked: r.staked || [], stakedAt: r.stakedAt || {}, feeLamports: r.feeLamports || 0 };
    setData(d);
    setPicked(new Set(d.rangers.filter((x) => d.staked.indexOf(x.mint) < 0).map((x) => x.mint)));
  }, []);

  const loadMission = useCallback(async () => {
    if (!getState().session.token || !getState().session.player) {
      setMission(null);
      return;
    }
    const r = await api<Any>('/api/mission');
    setMission(r && r.standing ? r : null);
  }, []);

  useEffect(() => {
    void loadRangers();
    void loadMission();
  }, [signedIn, loadRangers, loadMission]);

  // Days and points earned move on while the tab is open.
  useEffect(() => {
    if (!pubkey || !active) return;
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, [pubkey, active]);

  const setPlayer = (p: Player | undefined) => {
    if (p && getState().session.token === token) setState({ session: { token, player: p } });
  };

  // ── stake card ──
  let s: LocalStake = pubkey ? loadStake(pubkey) : { ...EMPTY_STAKE };
  void localTick;
  if (token && player && player.stake) {
    const ss = player.stake as Any;
    s = { staked: ss.staked, since: ss.since, count: ss.count, banked: 0, _serverAccrued: ss.accrued };
  }
  const pending = s._serverAccrued !== undefined ? s._serverAccrued : stakeAccrued(s);
  // A hidden card's button is left alone until a wallet is there, as before.
  const allowed = !pubkey || s.staked || (rangerCount !== null && (rangerCount > 0 || rangerCount === -2));
  const who = short(pubkey);

  let sub: React.ReactNode;
  if (!pubkey && !hadWallet.current) {
    // The page's own wording, until a wallet has been and gone.
    sub = (
      <>
        Connect your wallet, stake your Moon Ranger, and earn <strong>{STAKE_RATE_PER_DAY.toLocaleString()} Fox Points every day</strong> it stays staked.
      </>
    );
  } else if (!pubkey) {
    sub = (
      <>
        Connect your wallet and stake your Moon Rangers — <strong>{STAKE_RATE_PER_DAY.toLocaleString()} Fox Points a day, for every Ranger you stake</strong>.
      </>
    );
  } else if (rangerCount === -2) {
    sub = (
      <>
        Connected as <strong>{who}</strong>
      </>
    );
  } else if (rangerCount === null) {
    sub = (
      <>
        Checking <strong>{who}</strong> for Moon Rangers…
      </>
    );
  } else if (rangerCount === -1) {
    sub = (
      <>
        Connected as <strong>{who}</strong> — couldn&apos;t verify right now.
      </>
    );
  } else if (rangerCount === 0) {
    sub = (
      <>
        No Moon Ranger in <strong>{who}</strong>. Staking is for holders.
      </>
    );
  } else {
    sub = (
      <>
        <strong>
          {rangerCount} Moon Ranger{rangerCount > 1 ? 's' : ''}
        </strong>{' '}
        verified in {who} ✓
      </>
    );
  }

  let statusText: string;
  let earned: string;
  let rate: string;
  let btnText: string;
  if (s.staked) {
    const days = (Date.now() - s.since) / DAY_MS;
    statusText = s.count + ' Ranger' + (s.count > 1 ? 's' : '') + ' staked · ' + (days < 1 ? Math.floor(days * 24) + 'h' : days.toFixed(1) + ' days');
    earned = pending.toLocaleString();
    rate = 'points earned · ' + stakeRate(s).toLocaleString() + ' / day';
    btnText = picked.size > 0 ? 'Stake ' + picked.size + ' more' : 'Unstake all';
  } else {
    rate = rangerCount !== null && rangerCount > 0
      ? 'would earn ' + (STAKE_RATE_PER_DAY * rangerCount).toLocaleString() + ' / day'
      : STAKE_RATE_PER_DAY.toLocaleString() + ' / day, per Ranger';
    statusText = rangerCount !== null && rangerCount > 0 ? 'Ready to stake' : rangerCount === null ? 'Checking wallet…' : 'Not staked yet';
    earned = '0';
    btnText = picked.size > 1 ? 'Stake ' + picked.size + ' Rangers' : 'Stake Moon Ranger';
  }

  // ── actions ──
  const chainToggle = async () => {
    const staked = data.staked.slice();
    const toStake = [...picked].filter((m) => staked.indexOf(m) < 0);
    const targets = toStake.length ? toStake : staked;
    if (!targets.length) {
      window.alert('Pick a Ranger first.');
      return;
    }
    const unstaking = toStake.length === 0;
    setBusy(true);
    const done: { mint: string; sig: string }[] = [];
    const failed: { mint: string; why: string }[] = [];
    for (const mint of targets) {
      try {
        setStatus((unstaking ? 'Unstaking' : 'Staking') + ' ' + (done.length + failed.length + 1) + ' of ' + targets.length + '…');
        const sig = unstaking ? await chainUnstake(mint) : await chainStake(mint);
        done.push({ mint, sig });
      } catch (e) {
        failed.push({ mint, why: (e as Error)?.message || String(e) });
      }
    }
    setBusy(false);
    setStatus(null);
    if (done.length) {
      setData((d) => ({
        ...d,
        staked: unstaking ? d.staked.filter((m) => !done.some((x) => x.mint === m)) : d.staked.concat(done.map((x) => x.mint)),
      }));
      setPicked(new Set());
    }
    const lines: string[] = [];
    if (done.length) {
      lines.push(done.length + ' ' + (unstaking ? 'unstaked' : 'staked') + ' on devnet.');
      lines.push('View: https://solscan.io/tx/' + done[0].sig + '?cluster=devnet');
    }
    if (failed.length) {
      lines.push('');
      lines.push(failed.length + ' failed:');
      failed.forEach((f) => lines.push('  ' + f.mint.slice(0, 6) + '… — ' + f.why));
    }
    window.alert(lines.join('\n'));
  };

  const toggleStake = async () => {
    if (!pubkey) {
      onConnect();
      return;
    }
    if (devnet) return chainToggle();
    if (token && player) {
      const isStaked = player.stake && (player.stake as Any).staked;
      let r: Any;
      if (isStaked && picked.size === 0) {
        r = await api('/api/unstake', { method: 'POST', body: {} });
      } else {
        if (picked.size === 0) {
          window.alert('Pick at least one Moon Ranger to stake.');
          return;
        }
        r = await api('/api/stake', { method: 'POST', body: { mints: [...picked] } });
      }
      if (r && r.error) {
        window.alert(r.error === 'no Moon Ranger in this wallet' ? 'No Moon Ranger found in this wallet.\n\nStaking is for holders — grab one and reconnect.' : r.error);
        return;
      }
      if (r && r.player) setPlayer(r.player);
      await loadRangers();
      return;
    }
    const ls = loadStake(pubkey);
    if (!ls.staked && rangerCount !== -2 && !(rangerCount !== null && rangerCount > 0)) {
      window.alert(
        rangerCount === -1
          ? 'Could not check your wallet right now. Try again in a moment.'
          : 'No Moon Ranger found in this wallet.\n\nStaking is for holders — grab one and reconnect.',
      );
      return;
    }
    if (ls.staked) {
      const p = stakeAccrued(ls);
      if (p > 0 && !window.confirm('You have ' + p + ' unclaimed points. Unstake anyway?\n\n(Claim them first to keep them.)')) return;
      saveStake(pubkey, { ...EMPTY_STAKE });
    } else {
      const count = rangerCount !== null && rangerCount > 0 ? rangerCount : 1;
      saveStake(pubkey, { staked: true, since: Date.now(), count, banked: 0 });
    }
    setLocalTick((n) => n + 1);
  };

  const claimStakePoints = async () => {
    if (token && player) {
      const r = await api<Any>('/api/claim', { method: 'POST' });
      if (r && r.player) setPlayer(r.player);
      if (r && r.awarded === 0) window.alert('Nothing to claim yet — points accrue at ' + STAKE_RATE_PER_DAY.toLocaleString() + ' per day, per Ranger.');
      return;
    }
    // A wallet that never signed in has nowhere to put points.
    window.alert('Nothing to claim yet — points accrue at ' + STAKE_RATE_PER_DAY.toLocaleString() + ' per day, per Ranger.');
  };

  const claimReward = async (id: number) => {
    const r = await api<Any>('/api/mission/claim', { method: 'POST', body: { id } });
    if (!r || r.error) {
      window.alert(r && r.error ? r.error : 'Could not claim that yet.');
      return;
    }
    if (r.player) setPlayer(r.player);
    void loadMission();
  };

  // ── picker ──
  const unstaked = data.rangers.filter((r) => data.staked.indexOf(r.mint) < 0);
  const togglePick = (mint: string) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(mint)) n.delete(mint);
      else n.add(mint);
      return n;
    });
  const toggleAll = () => setPicked((p) => (p.size === unstaked.length ? new Set() : new Set([...p, ...unstaked.map((r) => r.mint)])));

  let cost: React.ReactNode = '';
  if (picked.size === 0) {
    cost = data.staked.length ? data.staked.length + ' staked · earning ' + (data.staked.length * STAKE_RATE_PER_DAY).toLocaleString() + ' / day' : '';
  } else if (data.feeLamports > 0) {
    cost = (
      <>
        Stake {picked.size} · <strong>{((data.feeLamports * picked.size) / 1e9).toFixed(3)} SOL</strong> · +{(picked.size * STAKE_RATE_PER_DAY).toLocaleString()} pts/day
      </>
    );
  } else {
    cost = (
      <>
        Stake {picked.size} · <strong>+{(picked.size * STAKE_RATE_PER_DAY).toLocaleString()} pts/day</strong>
      </>
    );
  }


  return (
    <div className="moon-hero">
      <div className="moon-emoji">🌕</div>
      <div className="moon-title">Moon Rangers</div>
      <p className="moon-sub" id="moon-sub">
        {sub}
      </p>

      <button className="moon-btn" id="moon-connect-btn" onClick={onConnect} hidden={!!pubkey}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
        </svg>
        Connect Wallet
      </button>

      <div id="moon-picker" hidden={!data.rangers.length}>
        <div className="rg-grid" id="rg-grid">
          {data.rangers.map((r) => {
            const locked = data.staked.indexOf(r.mint) >= 0;
            const on = picked.has(r.mint);
            const since = data.stakedAt[r.mint];
            const days = locked && since ? Math.floor((Date.now() - since) / 86400000) : null;
            return (
              <div
                key={r.mint}
                className={'rg-card' + (locked ? ' locked' : on ? ' picked' : '')}
                data-mint={r.mint}
                onClick={locked ? undefined : () => togglePick(r.mint)}
              >
                <ChainImg className="rg-img" chain={imgChain(r)} fallback={<div className="rg-img rg-fallback">{'🌕'}</div>} />
                <div className="rg-name">{r.name}</div>
                {days !== null && (
                  <div className="rg-stat">
                    {(days === 0 ? 'staked today' : days + ' day' + (days === 1 ? '' : 's')) + ' · ' +
                      Math.floor(stakePointsPerRanger(Date.now() - days * DAY_MS, Date.now())).toLocaleString() + ' pts'}
                  </div>
                )}
                <div className="rg-tick">✓</div>
              </div>
            );
          })}
        </div>
        <div className="rg-bar">
          <button className="rg-selall" id="rg-selall" onClick={toggleAll} hidden={unstaked.length === 0}>
            {picked.size === unstaked.length && unstaked.length > 0 ? 'Clear selection' : 'Select all'}
          </button>
          <span className="rg-cost" id="rg-cost">
            {cost}
          </span>
        </div>
      </div>

      <div className="moon-stake-card" id="moon-stake-card" hidden={!pubkey}>
        <div className="moon-stake-status" id="moon-stake-status">
          {status || statusText}
        </div>
        <div className="moon-stake-earned" id="moon-stake-earned">
          {earned}
        </div>
        <div className="moon-stake-rate" id="moon-stake-rate">
          {rate}
        </div>
        <button
          className="moon-btn"
          id="moon-stake-btn"
          onClick={toggleStake}
          disabled={busy || !allowed}
          style={{ marginTop: 16, opacity: allowed ? undefined : 0.5, cursor: allowed ? undefined : 'not-allowed' }}
        >
          {btnText}
        </button>
        <div id="moon-claim-wrap" hidden={!(s.staked && pending > 0)}>
          <button className="moon-unstake-btn" onClick={claimStakePoints}>
            Claim points
          </button>
        </div>
      </div>

      <div className="moon-perks">
        <div className="moon-perks-title">What a Ranger gets you</div>
        <div className="moon-perk">
          <span className="moon-perk-mark">◆</span>
          <span>
            <b>{STAKE_RATE_PER_DAY.toLocaleString()} Fox Points a day</b>, for every Ranger you stake.
          </span>
        </div>
        <div className="moon-perk">
          <span className="moon-perk-mark">◆</span>
          <span>
            <b>50% off swap fees</b> — 0.1% instead of 0.2%, on every pair.{' '}
            <button type="button" onClick={() => onSwitch('swap')}>
              Try the swap
            </button>
          </span>
        </div>
        <div className="moon-perk">
          <span className="moon-perk-mark">◆</span>
          <span>
            <b>30% off Book The Fox</b> — every service, and the advertising space.{' '}
            <button type="button" onClick={() => onSwitch('book')}>
              See the rates
            </button>
          </span>
        </div>
        <div className="moon-perk">
          <span className="moon-perk-mark">◆</span>
          <span>
            <b>Mission entries</b> — every day a Ranger stays staked builds entries for the quarterly draw.
          </span>
        </div>
      </div>

      <div className="moon-teaser" id="moon-teaser" hidden={!!mission}>
        <div className="moon-teaser-title">Quarterly missions</div>
        <p>
          Staked Rangers collect entries for a prize draw each quarter, and a longer streak counts for more. Season 1 starts on 1 April 2027 —
          days staked before then still count.
        </p>
      </div>

      {mission ? (
        <Mission r={mission} onClaim={claimReward} />
      ) : (
        <div className="mission-card" id="mission-card" hidden>
          <div className="mission-head">
            <div className="mission-name" id="mission-name">
              Quarterly Mission
            </div>
            <div className="mission-left" id="mission-left"></div>
          </div>
          <div className="mission-prize" id="mission-prize"></div>
          <div className="mission-stats">
            <div className="mission-stat">
              <div className="mission-stat-val" id="mission-tickets">
                0
              </div>
              <div className="mission-stat-key">Your entries</div>
            </div>
            <div className="mission-stat">
              <div className="mission-stat-val" id="mission-mult">
                1×
              </div>
              <div className="mission-stat-key">Streak bonus</div>
            </div>
            <div className="mission-stat">
              <div className="mission-stat-val" id="mission-days">
                90
              </div>
              <div className="mission-stat-key">Days in quarter</div>
            </div>
          </div>
          <div className="mission-bar" id="mission-bar">
            <span id="mission-bar-fill" style={{ width: '0%' }}></span>
          </div>
          <div className="mission-foot" id="mission-foot"></div>
          <div id="mission-rewards"></div>
        </div>
      )}

      <Analytics active={active} />

      <p className="moon-note" id="moon-note">
        Ownership is verified live against the Moon Rangers collection on Solana. Points are tracked off-chain until the on-chain staking vault goes
        live.
      </p>
      <p className="moon-note" id="moon-devnet" hidden={!devnet} style={{ color: '#FFD98A' }}>
        ⚠︎ DEVNET MODE — staking runs against the test network. Real Rangers are untouched.
      </p>
    </div>
  );
}
