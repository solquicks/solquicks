'use client';

import { Fragment, useEffect, useReducer, useRef, type ReactNode } from 'react';
import BuyWithCard from '@/components/BuyWithCard';
import { api } from '@/lib/api';
import { BOARD_OPENS_AT, POINTS_API } from '@/lib/config';
import { errorText, sendVersionedTx, tokenBalance } from '@/lib/send';
import { getState, setState, useSiteState } from '@/lib/store';
import { sendProtectedSwap, swapWithFee, systemTransferIx } from '@/lib/swaptx';
import { siteParam, withSite } from '@/lib/site';
import TokenSafety from './TokenSafety';
import Stocks from './Stocks';

// The Swap tab (Jupiter through the Worker): market strip, token picker, quote,
// balances, building and sending the swap, points, history, the weekly board and
// trending. Ported from the old page with the same ids and classes. The page's
// state lives in one mutable model, exactly as the old globals did, and every
// change repaints.

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;

interface Token {
  mint: string;
  symbol: string;
  name?: string;
  decimals: number;
  icon?: string | null;
  verified?: boolean;
  warnings?: string[];
  /** The tiered read of a token's powers. See tokenSafety in the worker. */
  safety?: Safety;
  usd?: number;
  amount?: number;
}

/**
 * Why a token is or is not worth worrying about.
 *
 * `issuer` is a regulated stablecoin whose issuer can freeze and mint, which
 * is normal and gets explained rather than alarmed about. `clean` holds no
 * such powers at all. `caution` keeps the list.
 */
interface Safety {
  tier: 'issuer' | 'clean' | 'caution';
  label: string;
  note?: string | null;
  warnings?: string[];
}
type Section = { title: string | null; tokens: Token[] | null; hidden?: number; empty?: string };
type Msg = { cls: string; kind: string; nodes: ReactNode[] };

const SOL_MINT = 'So11111111111111111111111111111111111111112';
const QUOTE_REFRESH_MS = 15000;
const PRICE_MOVED_PCT = 0.5;
const SWAP_SOL_RESERVE = 0.01;
const SWAP_SOL_RESERVE_LAMPORTS = 5000000;
const QUOTE_RETRY_MS = [1200, 3000];
const SWAP_HISTORY_SHOWN = 5;
const SLIPPAGE_STEPS = [50, 100, 300];
const MINT_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const TICK = 'On Jupiter’s verified list';

function storedList(key: string): Any[] {
  try {
    const v = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function storeList(key: string, list: Any[]) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    /* private mode */
  }
}
const tokenRecord = (t: Token): Token => ({
  mint: t.mint,
  symbol: t.symbol,
  name: t.name || '',
  decimals: t.decimals,
  icon: t.icon || null,
  verified: !!t.verified,
  warnings: t.warnings || [],
  safety: t.safety,
});
function fmtAmount(n: number | null | undefined): string {
  if (n === null || n === undefined || !isFinite(n)) return '–';
  if (Math.abs(n) >= 1e6) return n.toLocaleString(undefined, { notation: 'compact', maximumFractionDigits: 2 });
  return n.toLocaleString(undefined, { maximumFractionDigits: Math.abs(n) >= 1000 ? 2 : Math.abs(n) >= 1 ? 4 : 6 });
}
const fmtUsd = (n: number) => '$' + Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtCompactUsd = (n: number | null | undefined) =>
  n === null || n === undefined || !isFinite(n) ? '–' : '$' + Number(n).toLocaleString(undefined, { notation: 'compact', maximumFractionDigits: 1 });
const fmtMarketPrice = (n: number) =>
  !(n > 0) ? '–' : '$' + Number(n).toLocaleString(undefined, n >= 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumSignificantDigits: 3 });
function fmtMarketChange(n: number | null | undefined): ReactNode {
  if (n === null || n === undefined || !isFinite(n)) return null;
  return <span className={n >= 0 ? 'sw-up' : 'sw-down'}>{(n >= 0 ? '+' : '') + Number(n).toFixed(Math.abs(n) >= 100 ? 0 : 2) + '%'}</span>;
}
function fmtMarketAge(ms: number): string {
  const mins = Math.max(0, Math.round((Date.now() - ms) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return mins + ' min ago';
  const hours = Math.round(mins / 60);
  return hours < 48 ? hours + 'h ago' : Math.round(hours / 24) + ' days ago';
}
const trimNumber = (n: number, decimals?: number) => String(Number(n.toFixed(Math.min(decimals === undefined ? 6 : decimals, 9))));
const isWorthless = (t: Token) => !t.verified && !((t.usd as number) >= 0.01);
const routeText = (plan: Any[]) =>
  (plan || [])
    .map((st) => {
      const label = (st.swapInfo && st.swapInfo.label) || '?';
      return st.percent && st.percent < 100 ? label + ' ' + st.percent + '%' : label;
    })
    .join(' → ');
const hasRealKeyboard = () => !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
function tierBadge(tier: string): ReactNode {
  if (tier === 'ranger')
    return (
      <>
        {' '}
        <span className="sw-badge" title="Moon Ranger holder">
          🦊
        </span>
      </>
    );
  if (tier === 'collectible')
    return (
      <>
        {' '}
        <span className="sw-badge" title="solquicks soulbound holder">
          🚀
        </span>
      </>
    );
  return null;
}

/** A shared link (?swap=SOL-BONK&amount=), read once before anything rewrites the address. */
let linkRead = false;
function readSwapLink(): { in: string; out: string; amount: number | null } | null {
  if (linkRead) return null;
  linkRead = true;
  try {
    const p = new URLSearchParams(window.location.search);
    const parts = String(p.get('swap') || '').split('-');
    if (parts.length !== 2 || !parts.every((x) => /^[A-Za-z0-9]{1,44}$/.test(x))) return null;
    const amount = Number(p.get('amount'));
    return { in: parts[0], out: parts[1], amount: amount > 0 && isFinite(amount) ? amount : null };
  } catch {
    return null;
  }
}

function newModel() {
  let speed = 'normal';
  let protect = true;
  try {
    speed = localStorage.getItem('sq.swap.speed') || 'normal';
  } catch {
    /* ignore */
  }
  try {
    const saved = localStorage.getItem('sq.swap.protect');
    protect = saved ? saved !== 'off' : hasRealKeyboard();
  } catch {
    protect = true;
  }
  return {
    ready: false,
    tokens: null as Token[] | null,
    pair: { in: null as Token | null, out: null as Token | null },
    prices: {} as Record<string, number>,
    usdMode: false,
    slippage: 'auto' as string | number,
    speed,
    protect,
    quote: null as Any,
    quoteAt: 0,
    quoteKey: '',
    shownOut: 0,
    quoting: false,
    busy: false,
    seq: 0,
    abort: null as AbortController | null,
    retries: 0,
    retryTimer: null as ReturnType<typeof setTimeout> | null,
    debounce: null as ReturnType<typeof setTimeout> | null,
    pickerDebounce: null as ReturnType<typeof setTimeout> | null,
    balances: { in: null as number | null, out: null as number | null, inMint: null as string | null, outMint: null as string | null },
    holdings: null as { tokens: Token[]; totalUsd: number; failed?: boolean } | null,
    holdingsFor: undefined as string | null | undefined,
    pickerSide: null as 'in' | 'out' | null,
    query: '',
    picker: { mode: 'home' } as { mode: 'home' } | { mode: 'note'; text: string } | { mode: 'results'; sections: Section[] },
    showWorthless: false,
    tokenSeq: 0,
    tokenPanel: null as Any,
    market: null as Any[] | null,
    trendWindow: '24h',
    marketSeq: 0,
    trend: null as { pools: Any[]; at: number | null } | null,
    history: [] as Any[],
    historyShown: false,
    historyOpen: false,
    savedUsd: 0,
    board: null as Any,
    pointsInfo: null as Any,
    pointsText: '–',
    lastSwap: null as Any,
    link: null as { in: string; out: string; amount: number | null } | null,
    amount: '',
    outText: '',
    outEst: false,
    quotingText: '',
    detailShown: false,
    rate: '–',
    impact: '–',
    impactWarn: false,
    route: '–',
    routeShown: false,
    min: '–',
    fee: '–',
    saving: '',
    slipAuto: 'Auto',
    go: { disabled: true, text: 'Enter an amount' },
    msg: { cls: 'sw-msg', kind: '', nodes: [] } as Msg,
    refresh: '',
    legFocus: false,
  };
}

export default function Swap({ active, onConnect }: { active: boolean; onConnect: () => Promise<void> }) {
  const { wallet, session } = useSiteState();
  const [, paint] = useReducer((x: number) => x + 1, 0);
  const ref = useRef<ReturnType<typeof newModel> | null>(null);
  if (!ref.current) ref.current = newModel();
  const m = ref.current;
  const activeRef = useRef(active);
  activeRef.current = active;
  const searchRef = useRef<HTMLInputElement>(null);

  const pubkey = () => getState().wallet.pubkey;
  const token = () => getState().session.token;
  const setMsg = (cls: string, nodes: ReactNode[] | string, kind?: string) => {
    m.msg = { cls, kind: kind === undefined ? m.msg.kind : kind, nodes: typeof nodes === 'string' ? (nodes ? [nodes] : []) : nodes };
  };
  const appendMsg = (node: ReactNode) => {
    m.msg = { ...m.msg, nodes: [...m.msg.nodes, node] };
    paint();
  };

  /** What the box holds, in tokens, whichever unit it is typed in. */
  const inputTokens = (): number => {
    const raw = parseFloat(String(m.amount).replace(/,/g, ''));
    if (!(raw > 0)) return NaN;
    if (!m.usdMode) return raw;
    const price = m.prices[(m.pair.in as Token).mint];
    return price > 0 ? raw / price : NaN;
  };

  // ── prices, estimate, balances ──
  const refreshPrices = async () => {
    if (!m.pair.in || !m.pair.out) return;
    try {
      const res = await fetch(POINTS_API + '/api/swap/prices?ids=' + m.pair.in.mint + ',' + m.pair.out.mint);
      const d = await res.json();
      m.prices = d.prices || {};
    } catch {
      m.prices = {};
    }
    paint();
  };

  const showEstimate = () => {
    const raw = inputTokens();
    const inPrice = m.prices[(m.pair.in as Token).mint];
    const outPrice = m.prices[(m.pair.out as Token).mint];
    if (!raw || raw <= 0 || !inPrice || !outPrice) {
      if (!m.quote) {
        m.outText = '';
        m.outEst = false;
      }
      paint();
      return;
    }
    const est = (raw * inPrice) / outPrice;
    m.outText = est.toLocaleString(undefined, { maximumFractionDigits: est >= 1000 ? 2 : 6 });
    m.outEst = true;
    m.quotingText = '· finding the best route…';
    paint();
  };

  const affordable = (): string | null => {
    const raw = inputTokens();
    const pin = m.pair.in as Token;
    const bal = m.balances.inMint === pin.mint ? m.balances.in : null;
    if (bal === null || !(raw > 0)) return null;
    if (raw > bal) return 'Not enough ' + pin.symbol + ' — you have ' + fmtAmount(bal);
    if (pin.mint === SOL_MINT && bal - raw < SWAP_SOL_RESERVE) return 'Leave at least ' + SWAP_SOL_RESERVE + ' SOL for network fees';
    return null;
  };

  const loadHoldings = async (fresh?: boolean) => {
    const owner = pubkey() || null;
    m.holdingsFor = owner;
    m.holdings = null;
    if (!owner) return;
    try {
      const res = await fetch(POINTS_API + '/api/swap/holdings?wallet=' + owner + (fresh ? '&fresh=1' : ''));
      const d = await res.json();
      if (owner !== pubkey()) return;
      if (d.error) throw new Error(d.error);
      m.holdings = {
        totalUsd: d.totalUsd,
        tokens: (d.tokens || []).map((t: Token) => ({ ...t, warnings: t.verified ? [] : [TICK.replace('On', 'Not on')] })),
      };
    } catch {
      if (owner === pubkey()) m.holdings = { tokens: [], totalUsd: 0, failed: true };
    }
    paint();
  };

  const loadHistory = async () => {
    const owner = pubkey();
    if (!owner) {
      m.historyShown = false;
      paint();
      return;
    }
    try {
      const res = await fetch(POINTS_API + '/api/swap/history?wallet=' + owner);
      const d = await res.json();
      if (owner !== pubkey()) return;
      const rows = d.swaps || [];
      m.historyShown = !!rows.length;
      m.savedUsd = d.savedUsd > 0 ? d.savedUsd : 0;
      m.history = rows;
      paint();
    } catch {
      /* history is a convenience */
    }
  };

  const refreshBalance = async () => {
    if (!m.pair.in || !m.pair.out) return;
    if ((pubkey() || null) !== m.holdingsFor) {
      void loadHoldings();
      void loadHistory();
    }
    const owner = pubkey();
    if (!owner) {
      m.balances = { in: null, out: null, inMint: null, outMint: null };
      paint();
      return;
    }
    const inMint = m.pair.in.mint;
    const outMint = m.pair.out.mint;
    const both = await Promise.all([tokenBalance(owner, inMint).catch(() => null), tokenBalance(owner, outMint).catch(() => null)]);
    if (owner !== pubkey() || inMint !== m.pair.in.mint || outMint !== m.pair.out.mint) return;
    m.balances = { in: both[0], out: both[1], inMint, outMint };
    // The balance usually lands after the quote, so the button is re-decided here too.
    if (m.quote) {
      const cannot = affordable();
      m.go = { disabled: !!cannot, text: cannot || 'Swap ' + m.pair.in.symbol + ' for ' + m.pair.out.symbol };
    }
    paint();
  };

  const setPct = (pct: number) => {
    const bal = m.balances.in;
    if (!bal) return;
    const pin = m.pair.in as Token;
    let amount = (bal * pct) / 100;
    if (pin.mint === SOL_MINT) amount = Math.min(amount, Math.max(0, bal - SWAP_SOL_RESERVE));
    const d = pin.decimals;
    amount = Math.floor(amount * Math.pow(10, d)) / Math.pow(10, d);
    const price = m.prices[pin.mint];
    m.amount = amount <= 0 ? '' : m.usdMode && price > 0 ? (amount * price).toFixed(2) : amount.toFixed(d).replace(/\.?0+$/, '');
    showEstimate();
    void quote();
  };

  // ── points ──
  const loadPoints = async () => {
    if (!token()) {
      m.pointsInfo = null;
      return;
    }
    try {
      const r = await api('/api/swap/points');
      m.pointsInfo = r && !r.error ? r : null;
    } catch {
      m.pointsInfo = null;
    }
  };
  const paintPoints = () => {
    const price = m.prices[(m.pair.in as Token).mint];
    const raw = inputTokens();
    const usd = price && raw > 0 ? raw * price : 0;
    const info = m.pointsInfo;
    if (!token()) m.pointsText = 'sign in to earn';
    else if (!info || !usd) m.pointsText = '–';
    else if (usd < info.minUsd) m.pointsText = 'none under $' + info.minUsd;
    else {
      const earn = Math.min(info.remaining, Math.round(usd * info.perUsd));
      m.pointsText = earn > 0 ? '+' + earn.toLocaleString() : 'daily cap reached';
    }
    paint();
  };
  const queuePoints = (signature: string) => {
    try {
      const q = JSON.parse(localStorage.getItem('fox.swapPointsQueue') || '[]');
      if (q.indexOf(signature) < 0) q.push(signature);
      localStorage.setItem('fox.swapPointsQueue', JSON.stringify(q.slice(-20)));
    } catch {
      /* private mode */
    }
  };
  const dequeuePoints = (signature: string) => {
    try {
      const q = JSON.parse(localStorage.getItem('fox.swapPointsQueue') || '[]');
      localStorage.setItem('fox.swapPointsQueue', JSON.stringify(q.filter((s: string) => s !== signature)));
    } catch {
      /* private mode */
    }
  };
  const setPlayer = (player: Any) => setState({ session: { ...getState().session, player } });
  const flushPoints = async () => {
    if (!token()) return;
    let q: string[];
    try {
      q = JSON.parse(localStorage.getItem('fox.swapPointsQueue') || '[]');
    } catch {
      return;
    }
    if (!q.length) return;
    const left: string[] = [];
    for (const sig of q) {
      try {
        const r = await api('/api/swap/award', { method: 'POST', body: { signature: sig } });
        if (!r || (r.error && /not found yet/i.test(r.error))) left.push(sig);
        else if (r && r.player) setPlayer(r.player);
      } catch {
        left.push(sig);
      }
    }
    try {
      localStorage.setItem('fox.swapPointsQueue', JSON.stringify(left));
    } catch {
      /* ignore */
    }
    await loadPoints();
    if (m.pair.in) paintPoints();
  };
  const muted = (text: string, key: string) => (
    <Fragment key={key}>
      {' '}
      <span style={{ color: 'var(--muted)', fontWeight: 600 }}>{text}</span>
    </Fragment>
  );
  /** Points are worked out server-side from the chain; this only nudges it. */
  const awardPoints = async (signature: string) => {
    queuePoints(signature);
    if (!token()) {
      appendMsg(muted('Sign in and these points are added automatically.', 'pts'));
      return;
    }
    try {
      const r = await api('/api/swap/award', { method: 'POST', body: { signature } });
      if (!r || r.error) return;
      if (r.player) setPlayer(r.player);
      dequeuePoints(signature);
      await loadPoints();
      paintPoints();
      if (r.awarded > 0) {
        if (m.lastSwap && m.lastSwap.signature === signature) m.lastSwap.points = r.awarded;
        appendMsg(
          <Fragment key="pts">
            {' '}
            <strong>{'+' + r.awarded + ' Fox Points'}</strong>
          </Fragment>,
        );
      } else if (r.cappedOut) appendMsg(muted('Daily points cap reached.', 'pts'));
      else if (r.note) appendMsg(muted(r.note, 'pts'));
    } catch {
      /* the swap succeeded; points are a bonus */
    }
  };

  // ── history and board ──
  const loadBoard = async () => {
    try {
      const res = await fetch(POINTS_API + '/api/swap/leaderboard');
      const d = await res.json();
      if (!d.top) return;
      // Who "You" is, as of when the board was read (the old page painted it then).
      m.board = { ...d, me: pubkey() };
      paint();
    } catch {
      /* the board is a bonus */
    }
  };
  const recordSwap = async (signature: string) => {
    for (const wait of [0, 3000, 8000, 20000]) {
      if (wait) await new Promise((r) => setTimeout(r, wait));
      try {
        const res = await fetch(POINTS_API + '/api/swap/record', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ signature }),
        });
        if (res.status !== 404) {
          const d = await res.json().catch(() => null);
          if (d && d.swap && m.lastSwap && m.lastSwap.signature === signature) {
            m.lastSwap.in.amount = d.swap.in_amount;
            m.lastSwap.out.amount = d.swap.out_amount;
            if (d.swap.usd) m.lastSwap.usd = d.swap.usd;
          }
          break;
        }
      } catch {
        /* try again */
      }
    }
    void loadHistory();
    void loadBoard();
  };

  // ── market and token panel ──
  const loadStrip = async () => {
    try {
      const d = await (await fetch(POINTS_API + '/api/market/tokens')).json();
      const list = (d.tokens || []).filter((t: Any) => MINT_RE.test(t.mint));
      m.market = list.length ? list : null;
    } catch {
      m.market = null;
    }
    paint();
  };
  const loadTrending = async () => {
    const seq = ++m.marketSeq;
    paint();
    try {
      const d = await (await fetch(POINTS_API + '/api/market/trending?window=' + m.trendWindow)).json();
      if (seq !== m.marketSeq) return;
      if (!Array.isArray(d.pools)) {
        m.trend = null;
        paint();
        return;
      }
      m.trend = { pools: d.pools.filter((p: Any) => MINT_RE.test(p.mint)), at: d.at || null };
    } catch {
      if (seq === m.marketSeq) m.trend = null;
    }
    paint();
  };
  const loadTokenPanel = async () => {
    const t = m.pair.out;
    if (!t) return;
    const seq = ++m.tokenSeq;
    try {
      const res = await fetch(POINTS_API + '/api/swap/token?mint=' + t.mint);
      const d = await res.json();
      if (seq !== m.tokenSeq) return;
      m.tokenPanel = d.token ? { ...d.token, fallback: t.symbol } : null;
    } catch {
      if (seq === m.tokenSeq) m.tokenPanel = null;
    }
    paint();
  };

  const pairChanged = () => {
    loadTokenPanel();
    void refreshBalance();
    void refreshPrices();
    void quote();
  };

  const linkToken = async (refStr: string): Promise<Token | null> => {
    const known = (m.tokens || []).find((t) => t.symbol.toUpperCase() === refStr.toUpperCase() || t.mint === refStr);
    if (known) return { verified: true, warnings: [], ...known };
    if (refStr.length < 32) return null;
    const res = await fetch(POINTS_API + '/api/swap/token?mint=' + encodeURIComponent(refStr));
    const d = await res.json().catch(() => ({}));
    if (!d.token) return null;
    const k = d.token;
    return { mint: k.mint, symbol: k.symbol, name: k.name, decimals: k.decimals, icon: k.icon, verified: k.verified, warnings: k.warnings || [] };
  };

  const marketPick = async (mint: string) => {
    if (!MINT_RE.test(mint) || !m.pair.in || !m.pair.out) return;
    let t: Token | null = null;
    try {
      t = await linkToken(mint);
    } catch {
      /* handled below */
    }
    if (!t) {
      setMsg('sw-msg', 'Jupiter has no route for that token yet.');
      paint();
      return;
    }
    if (m.pair.out.mint !== t.mint) {
      if (m.pair.in.mint === t.mint) m.pair.in = m.pair.out;
      m.pair.out = t;
      paint();
      pairChanged();
    }
    document.querySelector('#panel-swap .sw-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const applyLink = async () => {
    const link = m.link as { in: string; out: string; amount: number | null };
    m.link = null;
    try {
      window.history.replaceState(null, '', window.location.pathname + '#swap');
    } catch {
      /* ignore */
    }
    try {
      const both = await Promise.all([linkToken(link.in), linkToken(link.out)]);
      if (!both[0] || !both[1] || both[0].mint === both[1].mint) throw new Error('bad link');
      m.pair.in = both[0];
      m.pair.out = both[1];
      paint();
      loadTokenPanel();
      void refreshBalance();
      void refreshPrices();
      if (link.amount) {
        const p = m.prices[m.pair.in.mint];
        m.amount = m.usdMode && p > 0 ? (link.amount * p).toFixed(2) : String(link.amount);
        void quote();
      }
    } catch {
      setMsg('sw-msg bad', 'That swap link names a token that could not be found.');
      paint();
    }
  };

  // ── the quote ──
  const scheduleRetry = (key: string) => {
    if (m.retryTimer) clearTimeout(m.retryTimer);
    if (m.retries >= QUOTE_RETRY_MS.length) {
      m.retries = 0;
      return;
    }
    const wait = QUOTE_RETRY_MS[m.retries++];
    m.retryTimer = setTimeout(() => {
      const now = (m.pair.in as Token).mint + '>' + (m.pair.out as Token).mint + ':' + inputTokens() + ':' + m.slippage;
      if (now === key && !m.quoting && !m.busy) void quote({ auto: true });
    }, wait);
  };

  const quote = async (opts?: { auto?: boolean }) => {
    const auto = !!(opts && opts.auto);
    const tIn = m.pair.in as Token;
    const tOut = m.pair.out as Token;
    const raw = inputTokens();
    const key = tIn.mint + '>' + tOut.mint + ':' + raw + ':' + m.slippage;
    // a refresh leaves a success message alone; a new amount or pair clears everything
    if (!auto || m.msg.kind) m.msg = { cls: 'sw-msg', kind: '', nodes: [] };

    if (!raw || raw <= 0) {
      m.quote = null;
      m.outEst = false;
      m.outText = '';
      m.detailShown = false;
      m.go = { disabled: true, text: 'Enter an amount' };
      paint();
      return;
    }

    const amount = Math.round(raw * Math.pow(10, tIn.decimals));
    const seq = ++m.seq;
    m.quoting = true;
    if (!auto) {
      m.quotingText = '· finding the best route…';
      m.go = { ...m.go, disabled: true };
    }
    paint();
    if (m.abort) m.abort.abort();
    const abort = typeof AbortController === 'function' ? new AbortController() : null;
    m.abort = abort;

    try {
      const res = await fetch(
        POINTS_API + '/api/swap/quote?in=' + tIn.mint + '&out=' + tOut.mint + '&amount=' + amount + '&slippage=' + m.slippage + (pubkey() ? '&wallet=' + pubkey() : '') + siteParam('&'),
        abort ? { signal: abort.signal } : undefined,
      );
      const d = await res.json();
      if (seq !== m.seq) return;
      m.quotingText = '';
      if (d.error) {
        const err = new Error(d.error) as Any;
        err.retryable = !!d.retry || res.status === 429;
        throw err;
      }
      m.retries = 0;

      const previous = m.quoteKey === key ? m.shownOut : 0;
      m.quote = d.quote;
      m.quoteAt = Date.now();
      m.quoteKey = key;
      m.shownOut = Number(d.quote.outAmount);
      const out = Number(d.quote.outAmount) / Math.pow(10, tOut.decimals);
      const min = Number(d.quote.otherAmountThreshold) / Math.pow(10, tOut.decimals);
      const places = (n: number) => ({ maximumFractionDigits: n >= 1000 ? 2 : 6 });
      m.outText = out.toLocaleString(undefined, places(out));
      m.outEst = false;

      const rate = out / raw;
      m.rate = '1 ' + tIn.symbol + ' ≈ ' + rate.toLocaleString(undefined, places(rate)) + ' ' + tOut.symbol;
      const impact = Number(d.quote.priceImpactPct) * 100;
      m.impact = impact < 0.01 ? '<0.01%' : impact.toFixed(2) + '%';
      m.impactWarn = impact >= 1;
      m.min = min.toLocaleString(undefined, places(min)) + ' ' + tOut.symbol;

      // The fee is priced in the output token but may be taken from either side; the server says which.
      const pf = d.quote.platformFee;
      let feeText = 'none on this pair';
      if (d.feeLamports) feeText = fmtAmount(d.feeLamports / 1e9) + ' SOL (' + d.feeBps / 100 + '%)';
      else if (pf && d.feeMint) {
        feeText =
          (d.feeMint === tIn.mint
            ? fmtAmount((raw * pf.feeBps) / 10000) + ' ' + tIn.symbol
            : fmtAmount(Number(pf.amount) / Math.pow(10, tOut.decimals)) + ' ' + tOut.symbol) +
          ' (' +
          pf.feeBps / 100 +
          '%)';
      }
      m.fee = feeText;
      m.saving = '';
      if (d.holder && d.feeBps < d.fullFeeBps) {
        const savedUsd = (Number(d.quote.swapUsdValue || 0) * (d.fullFeeBps - d.feeBps)) / 10000;
        const off = Math.round((1 - d.feeBps / d.fullFeeBps) * 100);
        const who = d.tier === 'collectible' ? 'Collectible' : 'Moon Ranger';
        m.saving = who + ' ' + off + '% off' + (savedUsd > 0 ? ', saving ' + (savedUsd < 0.01 ? 'under $0.01' : fmtUsd(savedUsd)) : '');
      }
      m.route = routeText(d.quote.routePlan);
      m.routeShown = !!(d.quote.routePlan || []).length;
      if (d.autoSlippage) m.slipAuto = 'Auto · ' + d.slippageBps / 100 + '%';

      paintPoints();
      m.detailShown = true;
      const cannot = affordable();
      m.go = { disabled: !!cannot, text: cannot || 'Swap ' + tIn.symbol + ' for ' + tOut.symbol };

      if (previous && m.shownOut < previous * (1 - PRICE_MOVED_PCT / 100)) {
        const drop = (1 - m.shownOut / previous) * 100;
        m.msg = {
          cls: 'sw-msg sw-moved',
          kind: 'moved',
          nodes: ['The price moved: you would now receive ' + fmtAmount(out) + ' ' + tOut.symbol + ', ' + drop.toFixed(1) + '% less than a moment ago.'],
        };
      } else if (impact >= 3) {
        m.msg = { cls: 'sw-msg bad', kind: 'impact', nodes: ['Price impact is ' + impact.toFixed(1) + '% — that is a lot. Try a smaller amount.'] };
      }
      paint();
    } catch (e) {
      const err = e as Any;
      if (err && (err.name === 'AbortError' || /abort/i.test(err.message || ''))) return;
      if (seq !== m.seq) return;
      m.quotingText = '';
      const temporary = !!(err && err.retryable) || e instanceof TypeError;
      // A refresh that failed for a temporary reason leaves the working quote on screen.
      if (temporary && m.quote && m.quoteKey === key) {
        m.msg = {
          cls: 'sw-msg',
          kind: 'busy',
          nodes: ['Busy for a moment — the price above is from ' + Math.max(1, Math.round((Date.now() - m.quoteAt) / 1000)) + 's ago.'],
        };
        scheduleRetry(key);
        paint();
        return;
      }
      m.quote = null;
      m.detailShown = false;
      m.outText = '';
      m.outEst = false;
      m.go = { disabled: true, text: temporary ? 'Try again' : 'No route' };
      m.msg = { cls: 'sw-msg bad', kind: 'error', nodes: [err.message || 'Could not price that swap.'] };
      if (temporary) scheduleRetry(key);
      paint();
    } finally {
      if (seq === m.seq) m.quoting = false;
    }
  };

  const tick = () => {
    if (!m.quote || m.busy) {
      if (m.refresh) {
        m.refresh = '';
        paint();
      }
      return;
    }
    const left = Math.max(0, Math.ceil((m.quoteAt + QUOTE_REFRESH_MS - Date.now()) / 1000));
    m.refresh = '↻ ' + left + 's';
    paint();
    const watched = document.visibilityState === 'visible' && activeRef.current;
    if (left === 0 && watched && !m.pickerSide && !m.quoting) void quote({ auto: true });
  };

  // ── settings ──
  const setSlippage = (bps: string | number) => {
    m.slippage = bps;
    if (bps !== 'auto') m.slipAuto = 'Auto';
    paint();
    if (m.quote) void quote();
  };
  const setSpeed = (speed: string) => {
    m.speed = ['normal', 'fast', 'turbo'].indexOf(speed) >= 0 ? speed : 'normal';
    try {
      localStorage.setItem('sq.swap.speed', m.speed);
    } catch {
      /* ignore */
    }
    paint();
  };
  const setProtect = (on: boolean) => {
    m.protect = on;
    try {
      localStorage.setItem('sq.swap.protect', on ? 'on' : 'off');
    } catch {
      /* ignore */
    }
    paint();
  };
  const toggleUnit = () => {
    const pin = m.pair.in as Token;
    const price = m.prices[pin.mint];
    if (!m.usdMode && !(price > 0)) {
      setMsg('sw-msg', 'No dollar price for ' + pin.symbol + ' yet — type the amount in ' + pin.symbol + '.');
      paint();
      return;
    }
    const tokens = inputTokens();
    m.usdMode = !m.usdMode;
    if (tokens > 0 && price > 0) m.amount = m.usdMode ? (tokens * price).toFixed(2) : trimNumber(tokens, pin.decimals);
    showEstimate();
    void quote();
  };
  const flip = () => {
    const tmp = m.pair.in;
    m.pair.in = m.pair.out;
    m.pair.out = tmp;
    paint();
    pairChanged();
  };
  const rememberPair = () => {
    const pairs = storedList('sq.swap.pairs').filter((p) => !(p.in.mint === m.pair.in?.mint && p.out.mint === m.pair.out?.mint));
    pairs.unshift({ in: tokenRecord(m.pair.in as Token), out: tokenRecord(m.pair.out as Token) });
    storeList('sq.swap.pairs', pairs.slice(0, 4));
  };
  const pickRecent = (i: number) => {
    const p = storedList('sq.swap.pairs')[i];
    if (!p) return;
    m.pair.in = p.in;
    m.pair.out = p.out;
    paint();
    pairChanged();
  };

  // ── picker ──
  const openPicker = (side: 'in' | 'out') => {
    m.pickerSide = side;
    m.query = '';
    m.showWorthless = false;
    m.picker = { mode: 'home' };
    paint();
    if (hasRealKeyboard()) setTimeout(() => searchRef.current?.focus(), 0);
  };
  const closePicker = () => {
    m.pickerSide = null;
    paint();
  };
  const runSearch = async () => {
    const q = m.query.trim();
    if (q.length < 2) {
      m.picker = { mode: 'home' };
      paint();
      return;
    }
    m.picker = { mode: 'note', text: 'Searching…' };
    paint();
    try {
      const res = await fetch(POINTS_API + '/api/swap/search?q=' + encodeURIComponent(q));
      const d = await res.json();
      m.picker = { mode: 'results', sections: [{ title: null, tokens: d.tokens || [], empty: 'Nothing found. Paste a mint address to look one up directly.' }] };
    } catch {
      m.picker = { mode: 'note', text: 'Could not search just now.' };
    }
    paint();
  };
  const homeSections = (): Section[] => {
    const sections: Section[] = [];
    if (pubkey()) {
      const all = m.holdings ? m.holdings.tokens : null;
      const worthless = all ? all.filter(isWorthless).length : 0;
      sections.push({
        title: 'Your tokens',
        tokens: all && !m.showWorthless ? all.filter((t) => !isWorthless(t)) : all,
        hidden: worthless,
        empty: m.holdings && m.holdings.failed ? 'Could not read your wallet just now.' : 'No tokens in this wallet yet.',
      });
    }
    const favs = storedList('sq.swap.favs');
    if (favs.length) sections.push({ title: 'Favourites', tokens: favs });
    const recent: Token[] = [];
    for (const p of storedList('sq.swap.pairs')) {
      for (const t of [p.in, p.out]) if (t && !recent.some((r) => r.mint === t.mint)) recent.push(t);
    }
    if (recent.length) sections.push({ title: 'Recent', tokens: recent.slice(0, 6) });
    sections.push({ title: 'Popular', tokens: (m.tokens || []).map((t) => ({ verified: true, warnings: [], ...t })) });
    return sections;
  };
  const toggleFavourite = (t: Token) => {
    let favs = storedList('sq.swap.favs');
    favs = favs.some((f) => f.mint === t.mint) ? favs.filter((f) => f.mint !== t.mint) : [tokenRecord(t)].concat(favs).slice(0, 12);
    storeList('sq.swap.favs', favs);
    paint();
  };
  const choose = (t: Token) => {
    const side = m.pickerSide as 'in' | 'out';
    const other = side === 'in' ? 'out' : 'in';
    // choosing the token already on the other side just flips the pair
    if (m.pair[other] && (m.pair[other] as Token).mint === t.mint) m.pair[other] = m.pair[side];
    m.pair[side] = t;
    m.pickerSide = null;
    paint();
    pairChanged();
  };

  // ── links and receipts ──
  const linkFor = (tIn: Token, tOut: Token, amount?: number) => {
    const popular = (t: Token) => (m.tokens || []).some((p) => p.mint === t.mint);
    const part = (t: Token) => (popular(t) ? t.symbol : t.mint);
    return (
      'https://solquicks.com/?swap=' +
      encodeURIComponent(part(tIn)) +
      '-' +
      encodeURIComponent(part(tOut)) +
      ((amount as number) > 0 ? '&amount=' + encodeURIComponent(String(amount)) : '')
    );
  };
  const shareLink = async () => {
    if (!m.pair.in || !m.pair.out) return;
    const link = linkFor(m.pair.in, m.pair.out, inputTokens());
    m.msg.kind = '';
    try {
      await navigator.clipboard.writeText(link);
      setMsg('sw-msg good', 'Link copied: ' + link);
    } catch {
      setMsg('sw-msg', 'Copy this link: ' + link);
    }
    paint();
  };
  const openReceipt = () => openSwapReceipt(m.lastSwap);

  // ── sending ──
  // On a creator's storefront the fee arrives as two transfers — the
  // storefront's three quarters and our quarter. They are weighed against the
  // balance together and included together: paying one and silently dropping
  // the other would either rob the creator or waive our own cut.
  const feeInstructions = async (feeTransfer: Any, creatorTransfer?: Any) => {
    const wanted = [feeTransfer, creatorTransfer].filter(
      (t: Any) => t && t.lamports > 0 && t.to,
    );
    if (!wanted.length) return [];
    const owner = pubkey() as string;
    const total = wanted.reduce((n: number, t: Any) => n + Number(t.lamports), 0);
    const sol = await tokenBalance(owner, SOL_MINT).catch(() => null);
    if (sol === null || sol * 1e9 < total + SWAP_SOL_RESERVE_LAMPORTS) return [];
    return wanted.map((t: Any) => systemTransferIx(owner, t.to, Number(t.lamports)));
  };
  const reportFailure = (e: unknown) => {
    const msg = errorText(e);
    if (/reject|denied|cancell?ed/i.test(msg)) return;
    const at = String((e as Error)?.stack || '')
      .split('\n')
      .slice(1, 3)
      .map((l) => l.trim())
      .join(' < ');
    try {
      void fetch(POINTS_API + '/api/swap/failed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: (msg + (at ? ' @ ' + at : '')).slice(0, 300),
          inMint: m.pair.in && m.pair.in.mint,
          outMint: m.pair.out && m.pair.out.mint,
          wallet: pubkey() || null,
        }),
      });
    } catch {
      /* never let reporting break the page */
    }
  };
  const friendly = (e: unknown): string => {
    const msg = errorText(e);
    if (/reject|denied|cancell?ed/i.test(msg)) return 'You cancelled that in your wallet — nothing was swapped.';
    if (/0x1771|slippage|SlippageToleranceExceeded/i.test(msg))
      return 'The price moved more than your slippage allowed, so the swap was cancelled to protect you. Nothing was taken. Try again, or raise max slippage.';
    if (/insufficient|0x1\b/i.test(msg)) {
      const bal = m.balances.in;
      const sym = m.pair.in ? m.pair.in.symbol : 'that token';
      if (bal !== null && inputTokens() > bal) return 'Not enough ' + sym + ' — you have ' + fmtAmount(bal) + '. Nothing was taken.';
      return 'Not enough ' + sym + ', or not enough SOL left for the network fee. Nothing was taken.';
    }
    if (/blockhash|expired|timed out|timeout/i.test(msg))
      return 'That took too long and expired before it landed. Nothing was swapped — try again.' + (m.protect ? ' If it keeps happening, try with bot protection off.' : '');
    if (/no route/i.test(msg)) return 'No route for that pair right now.';
    if (/internal error|unexpected error|unknown/i.test(msg))
      return 'Your wallet rejected that without saying why. It is usually a stale price — press Try again to get a fresh quote. If it keeps happening, check you have a little SOL for the network fee.';
    return msg || 'The swap did not go through.';
  };
  const slippageFix = (e: unknown): ReactNode[] => {
    const msg = errorText(e);
    if (!/0x1771|slippage|SlippageToleranceExceeded/i.test(msg)) return [];
    const current = m.slippage === 'auto' ? (m.quote && m.quote.slippageBps) || 50 : (m.slippage as number);
    const next = SLIPPAGE_STEPS.find((bps) => bps > current);
    if (!next) return [];
    return [
      <br key="br" />,
      <button
        key="fix"
        className="sw-fixbtn"
        type="button"
        onClick={() => {
          setSlippage(next);
          setMsg('sw-msg', 'Max slippage is now ' + next / 100 + '%. Check the new price, then swap.');
          paint();
        }}
      >
        {'Allow ' + next / 100 + '% and re-price'}
      </button>,
    ];
  };

  const doSwap = async () => {
    if (!m.quote || m.busy) return;
    m.msg = { cls: 'sw-msg', kind: '', nodes: [] };
    paint();
    if (!pubkey()) {
      await onConnect();
      if (!pubkey()) {
        setMsg('sw-msg bad', 'Connect a wallet to swap.');
        paint();
        return;
      }
      void refreshBalance();
    }
    const cannot = affordable();
    if (cannot) {
      setMsg('sw-msg bad', cannot + '.');
      m.go = { disabled: true, text: cannot };
      paint();
      return;
    }

    m.go = { ...m.go, disabled: true };
    m.busy = true;
    paint();
    try {
      // A price looked at a while ago is checked again before signing.
      if (Date.now() - m.quoteAt > QUOTE_REFRESH_MS) {
        m.go = { ...m.go, text: 'Checking the price…' };
        m.busy = false;
        paint();
        await quote({ auto: true });
        m.busy = true;
        if (!m.quote || m.msg.kind === 'moved') return;
        m.go = { ...m.go, disabled: true };
      }
      m.go = { ...m.go, text: 'Building route…' };
      paint();
      const res = await fetch(POINTS_API + '/api/swap/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(withSite({ quote: m.quote, user: pubkey(), speed: m.speed })),
      });
      const d = await res.json();
      if (d.requote) {
        await quote();
        m.msg = { cls: 'sw-msg sw-moved', kind: 'moved', nodes: ['The price was refreshed with your fee rate. Check it and tap swap again.'] };
        paint();
        return;
      }
      if (d.error) throw new Error(d.error);

      const step = (t: string) => {
        m.go = { ...m.go, text: t };
        paint();
      };
      step('Check your wallet…');
      let sig: string;
      try {
        const extras = await feeInstructions(d.feeTransfer, d.creatorTransfer);
        sig = m.protect
          ? await sendProtectedSwap(d.swapTransaction, d.lastValidBlockHeight, extras, step)
          : await sendVersionedTx(await swapWithFee(d.swapTransaction, extras), d.lastValidBlockHeight, step);
      } catch (sendErr) {
        const se = sendErr as Any;
        // A wallet that never answered submitted nothing.
        if (se && se.signTimedOut) {
          setMsg('sw-msg bad', se.message);
          m.go = { ...m.go, text: 'Swap' };
          paint();
          return;
        }
        // It reached the network, so it may well have landed: never say "failed".
        if (se && se.sentSignature) {
          setMsg('sw-msg', [
            'Sent, but confirmation timed out. ',
            <a key="a" href={'https://solscan.io/tx/' + encodeURIComponent(se.sentSignature)} target="_blank" rel="noopener noreferrer">
              Check it here
            </a>,
            ' before trying again.',
          ]);
          paint();
          void awardPoints(se.sentSignature);
          void recordSwap(se.sentSignature);
          m.go = { disabled: false, text: 'Swap' };
          paint();
          return;
        }
        throw sendErr;
      }
      const pin = m.pair.in as Token;
      const pout = m.pair.out as Token;
      m.lastSwap = {
        signature: sig,
        at: Date.now(),
        points: 0,
        in: { symbol: pin.symbol, amount: inputTokens() },
        out: { symbol: pout.symbol, amount: Number(m.quote.outAmount) / Math.pow(10, pout.decimals) },
        usd: Number(m.quote.swapUsdValue) || null,
        link: linkFor(pin, pout),
      };
      setMsg('sw-msg good', [
        'Swapped. ',
        <a key="a" href={'https://solscan.io/tx/' + encodeURIComponent(sig)} target="_blank" rel="noopener noreferrer">
          View it
        </a>,
        ' · ',
        <button key="b" className="sw-inline" type="button" onClick={openReceipt}>
          Share receipt
        </button>,
      ]);
      paint();
      void awardPoints(sig);
      void recordSwap(sig);
      rememberPair();
      m.amount = '';
      m.outText = '';
      m.detailShown = false;
      m.quote = null;
      m.go = { ...m.go, text: 'Swap again' };
      void refreshBalance();
      void loadHoldings(true);
    } catch (e) {
      setMsg('sw-msg bad', [friendly(e), ...slippageFix(e)]);
      m.go = { ...m.go, text: 'Try again' };
      reportFailure(e);
    } finally {
      m.busy = false;
      m.go = { ...m.go, disabled: false };
      paint();
    }
  };

  // ── loading ──
  const loadSwap = async () => {
    void loadStrip();
    void loadTrending();
    if (m.tokens) {
      void loadHistory();
      void loadBoard();
      return;
    }
    try {
      const res = await fetch(POINTS_API + '/api/swap/tokens');
      const d = await res.json();
      if (!Array.isArray(d.tokens) || d.tokens.length < 2) return;
      m.tokens = d.tokens;
    } catch {
      return;
    }
    const tokens = m.tokens as Token[];
    m.pair.in = tokens[0];
    m.pair.out = tokens[1];
    m.ready = true;
    paint();
    loadTokenPanel();
    void refreshBalance();
    void refreshPrices();
    void loadPoints().then(flushPoints);
    if (m.link) void applyLink();
    void loadBoard();
  };

  useEffect(() => {
    if (m.link === null) m.link = readSwapLink();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (active) void loadSwap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  useEffect(() => {
    if (!m.ready) return;
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m.ready]);
  // Connecting or disconnecting changes what the balance lines must say.
  const firstWallet = useRef(true);
  useEffect(() => {
    if (firstWallet.current) {
      firstWallet.current = false;
      if (!wallet.pubkey) return;
    }
    void refreshBalance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wallet.pubkey]);
  // Signing in is when the points a swap earns become knowable (and parked ones can be claimed).
  useEffect(() => {
    if (session.token && m.ready) void loadPoints().then(flushPoints);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.token]);

  // ── render ──
  const pin = m.pair.in;
  const pout = m.pair.out;
  const raw = m.ready ? inputTokens() : NaN;
  const known = !!pin && !!pout && m.balances.inMint === pin.mint && m.balances.outMint === pout.mint;
  const balIn = known ? m.balances.in : null;
  const balOut = known ? m.balances.out : null;
  const usdLine = (mint: string | undefined, text: string) => {
    const price = mint ? m.prices[mint] : 0;
    const amount = parseFloat(String(text).replace(/,/g, ''));
    return price && amount > 0 ? '≈ $' + (amount * price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '';
  };
  const inUsd = !pin ? '' : m.usdMode ? (raw > 0 ? '≈ ' + trimNumber(raw, pin.decimals) + ' ' + pin.symbol : '') : usdLine(pin.mint, m.amount);
  const outUsd = usdLine(pout?.mint, m.outText);
  let after: { shown: boolean; text: string; warn: boolean } = { shown: false, text: '–', warn: false };
  if (m.quote && known && balIn !== null && balOut !== null && raw > 0 && pin && pout) {
    after =
      raw > balIn
        ? { shown: true, text: 'not enough ' + pin.symbol, warn: true }
        : {
            shown: true,
            text: fmtAmount(balIn - raw) + ' ' + pin.symbol + ' · ' + fmtAmount(balOut + Number(m.quote.outAmount) / Math.pow(10, pout.decimals)) + ' ' + pout.symbol,
            warn: false,
          };
  }
  // Only a token whose tier is `caution` gets the loud box. A regulated
  // stablecoin is explained in the panel beside the card instead, which is
  // what stopped USDC reading as dangerous as an anonymous memecoin.
  const warnTokens = [pin, pout].filter(
    (t): t is Token => !!t && (t.safety ? t.safety.tier === 'caution' : !!(t.warnings && t.warnings.length)),
  );
  const recent = m.ready ? storedList('sq.swap.pairs') : [];
  const held: Record<string, Token> = {};
  if (m.holdings) for (const h of m.holdings.tokens) held[h.mint] = h;
  const favMints = m.pickerSide ? storedList('sq.swap.favs').map((f) => f.mint) : [];
  const sections: Section[] | null = !m.pickerSide ? null : m.picker.mode === 'home' ? homeSections() : m.picker.mode === 'results' ? m.picker.sections : null;
  const tp = m.tokenPanel;
  const board = m.board;
  const place = ['1st', '2nd', '3rd'];
  const historyRows = m.historyOpen ? m.history : m.history.slice(0, SWAP_HISTORY_SHOWN);

  const resultRow = (t: Token, key: number) => {
    const warn = (t.warnings || [])[0];
    const h = held[t.mint];
    const fav = favMints.indexOf(t.mint) >= 0;
    return (
      <div className="sw-result" key={key}>
        <button className="sw-result-pick" onClick={() => choose(t)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {t.icon ? <img src={t.icon} alt="" loading="lazy" /> : <img alt="" />}
          <span className="sw-result-body">
            <span className="sw-result-sym">
              {t.symbol || '?'}
              {t.verified ? (
                <span className="sw-tick" title={TICK}>
                  ✓
                </span>
              ) : null}
            </span>
            <span className="sw-result-name">{t.name || ''}</span>
            {warn ? <span className="sw-result-warn">{'⚠ ' + warn}</span> : null}
          </span>
          {h ? (
            <span className="sw-result-bal">
              {fmtAmount(h.amount)}
              {h.usd !== null && h.usd !== undefined ? <small>{fmtUsd(h.usd)}</small> : null}
            </span>
          ) : null}
        </button>
        <button className={'sw-star' + (fav ? ' on' : '')} onClick={() => toggleFavourite(t)} aria-pressed={fav} aria-label={(fav ? 'Remove from' : 'Add to') + ' favourites'}>
          {fav ? '★' : '☆'}
        </button>
      </div>
    );
  };
  let flat = 0;

  return (
    <>
      <div className="bk-intro">
        <div className="bk-lead">Token Swap</div>
      </div>
      <div className="sw-layout">
      <div className="sw-card" style={{ position: 'relative' }}>
        <div className="sw-picker" id="sw-picker" hidden={!m.pickerSide}>
          <div className="sw-picker-top">
            <input
              id="sw-search"
              ref={searchRef}
              placeholder="Search name or paste a mint address"
              autoComplete="off"
              spellCheck={false}
              value={m.query}
              onChange={(e) => {
                m.query = e.target.value;
                paint();
                if (m.pickerDebounce) clearTimeout(m.pickerDebounce);
                m.pickerDebounce = setTimeout(() => void runSearch(), 250);
              }}
            />
            <button className="sw-picker-x" onClick={closePicker} aria-label="Close">
              ×
            </button>
          </div>
          <div className="sw-results" id="sw-results">
            {m.pickerSide && m.picker.mode === 'note' ? <div className="sw-empty">{m.picker.text}</div> : null}
            {sections?.map((s, si) => {
              const toggle = s.hidden ? (
                <button className="sw-hidden-toggle" type="button" onClick={() => ((m.showWorthless = !m.showWorthless), paint())}>
                  {(m.showWorthless ? 'Hide ' : 'Show ') + s.hidden + ' unverified token' + (s.hidden === 1 ? '' : 's') + ' with no value'}
                </button>
              ) : null;
              return (
                <Fragment key={si}>
                  {s.title ? <div className="sw-section">{s.title}</div> : null}
                  {s.tokens === null ? (
                    <div className="sw-empty">Reading your wallet…</div>
                  ) : !s.tokens.length ? (
                    toggle || <div className="sw-empty">{s.empty || 'Nothing here yet.'}</div>
                  ) : (
                    <>
                      {s.tokens.map((t) => resultRow(t, flat++))}
                      {toggle}
                    </>
                  )}
                </Fragment>
              );
            })}
          </div>
        </div>
        <div className="sw-recent" id="sw-recent" hidden={!recent.length}>
          {recent.map((p, i) => (
            <button className="sw-chip" key={i} onClick={() => pickRecent(i)}>
              {p.in.symbol + ' → ' + p.out.symbol}
            </button>
          ))}
        </div>
        <div className={'sw-leg' + (m.legFocus ? ' focus' : '')} id="sw-leg-in">
          <div className="sw-legtop">
            <span className="sw-label">
              You pay
              <button
                className={'sw-unit' + (m.usdMode ? ' on' : '')}
                id="sw-unit"
                type="button"
                onClick={toggleUnit}
                title={!pin ? 'Type a dollar amount instead' : m.usdMode ? 'Type an amount of ' + pin.symbol + ' instead' : 'Type a dollar amount instead'}
              >
                {!pin || m.usdMode ? '$' : pin.symbol}
              </button>
            </span>
            <span
              className="sw-bal"
              id="sw-bal"
              style={{ cursor: balIn ? 'pointer' : undefined }}
              onClick={balIn ? () => setPct(100) : undefined}
            >
              {balIn === null || !pin ? '' : 'Balance ' + fmtAmount(balIn) + ' ' + pin.symbol}
            </span>
          </div>
          <div className="sw-row">
            <input
              className="sw-amount"
              id="sw-in-amount"
              inputMode="decimal"
              placeholder={m.usdMode ? '$0.00' : '0.00'}
              autoComplete="off"
              value={m.amount}
              onFocus={() => ((m.legFocus = true), paint())}
              onBlur={() => ((m.legFocus = false), paint())}
              onChange={(e) => {
                m.amount = e.target.value;
                if (!m.ready) return paint();
                showEstimate();
                if (m.debounce) clearTimeout(m.debounce);
                m.debounce = setTimeout(() => void quote(), 150);
              }}
            />
            <button className="sw-pick" id="sw-in-token" onClick={() => m.ready && openPicker('in')}>
              {pin ? pin.symbol : 'SOL'}
            </button>
          </div>
          <div className="sw-usd" id="sw-in-usd">
            {inUsd}
          </div>
          <div className="sw-pcts" id="sw-pcts" hidden={!balIn}>
            <button onClick={() => setPct(25)}>25%</button>
            <button onClick={() => setPct(50)}>50%</button>
            <button onClick={() => setPct(100)}>Max</button>
          </div>
        </div>

        <div className="sw-flip">
          <button onClick={() => m.ready && flip()} aria-label="Swap direction">
            ⇅
          </button>
        </div>

        <div className="sw-leg">
          <div className="sw-legtop">
            <span className="sw-label">
              You receive
              <span className="sw-quoting" id="sw-quoting">
                {m.quotingText}
              </span>
            </span>
            <span className="sw-bal" id="sw-bal-out">
              {balOut === null || !pout ? '' : 'You have ' + fmtAmount(balOut) + ' ' + pout.symbol}
            </span>
          </div>
          <div className="sw-row">
            <input className={'sw-amount' + (m.outEst ? ' est' : '')} id="sw-out-amount" placeholder="0.00" disabled value={m.outText} readOnly />
            <button className="sw-pick" id="sw-out-token" onClick={() => m.ready && openPicker('out')}>
              {pout ? pout.symbol : 'USDC'}
            </button>
          </div>
          <div className="sw-usd" id="sw-out-usd">
            {outUsd}
          </div>
        </div>

        <div className="sw-detail" id="sw-detail" hidden={!m.detailShown}>
          <div className="sw-line">
            <span>
              Rate
              <button className="sw-refresh" id="sw-refresh" onClick={() => void quote()} title="Refresh the price now">
                {m.refresh}
              </button>
            </span>
            <span id="sw-rate">{m.rate}</span>
          </div>
          <div className="sw-line">
            <span>Price impact</span>
            <span id="sw-impact" className={m.impactWarn ? 'sw-warn' : undefined}>
              {m.impact}
            </span>
          </div>
          <div className="sw-line" id="sw-route-line" hidden={!m.routeShown}>
            <span>Route</span>
            <span className="sw-route" id="sw-route">
              {m.route}
            </span>
          </div>
          <div className="sw-line">
            <span>Minimum received</span>
            <span id="sw-min">{m.min}</span>
          </div>
          <div className="sw-line" id="sw-after-line" hidden={!after.shown}>
            <span>After this swap</span>
            <span id="sw-after" className={after.warn ? 'sw-warn' : undefined}>
              {after.text}
            </span>
          </div>
          <div className="sw-line">
            <span>Fee</span>
            <span id="sw-fee">
              {m.fee}
              {m.saving ? <span className="sw-saving">{m.saving}</span> : null}
            </span>
          </div>
          <div className="sw-line">
            <span>Fox Points</span>
            <span id="sw-points">{m.pointsText}</span>
          </div>
          <div className="sw-line">
            <span>Max slippage</span>
            <span className="sw-slip">
              {(['auto', 50, 100, 300] as const).map((bps) => (
                <button
                  key={bps}
                  data-bps={bps}
                  id={bps === 'auto' ? 'sw-slip-auto' : undefined}
                  className={m.ready && String(m.slippage) === String(bps) ? 'on' : undefined}
                  onClick={() => setSlippage(bps)}
                  title={bps === 'auto' ? 'Set from how liquid the two tokens are' : undefined}
                >
                  {bps === 'auto' ? m.slipAuto : bps / 100 + '%'}
                </button>
              ))}
            </span>
          </div>
          <div className="sw-line">
            <span>Speed</span>
            <span className="sw-slip sw-speed">
              {[
                ['normal', 'Normal', 'Standard priority fee'],
                ['fast', 'Fast', 'Higher priority fee, at most 0.0005 SOL'],
                ['turbo', 'Turbo', 'Highest priority fee, at most 0.001 SOL'],
              ].map(([v, label, title]) => (
                <button key={v} data-speed={v} className={m.ready && m.speed === v ? 'on' : undefined} onClick={() => setSpeed(v)} title={title}>
                  {label}
                </button>
              ))}
            </span>
          </div>
          <div className="sw-line">
            <span>Bot protection</span>
            <span className="sw-slip sw-protect">
              <button data-protect="off" className={m.ready && !m.protect ? 'on' : undefined} onClick={() => setProtect(false)}>
                Off
              </button>
              <button
                data-protect="on"
                className={m.ready && m.protect ? 'on' : undefined}
                onClick={() => setProtect(true)}
                title="Sends the swap privately so sandwich bots cannot see it first. Adds a 0.000005 SOL tip."
              >
                On
              </button>
            </span>
          </div>
        </div>

        <div className="sw-warnbox" id="sw-warnbox" hidden={!warnTokens.length}>
          {warnTokens.map((t, i) => (
            <Fragment key={i}>
              <strong>{'Care with ' + t.symbol}</strong>
              <ul>
                {(t.warnings || []).map((w, j) => (
                  <li key={j}>{w}</li>
                ))}
              </ul>
            </Fragment>
          ))}
        </div>
        <button className="sw-go" id="sw-go" onClick={() => void doSwap()} disabled={m.go.disabled}>
          {m.go.text}
        </button>
        <div className={m.msg.cls} id="sw-msg" data-kind={m.msg.kind}>
          {m.msg.nodes.map((n, i) => (
            <Fragment key={i}>{n}</Fragment>
          ))}
        </div>
        <BuyWithCard back="swap" onConnect={onConnect} />
        <div className="sw-share-row">
          <button className="sw-sharelink" type="button" onClick={() => void shareLink()}>
            Share this swap
          </button>
        </div>
        <div className="run-by">
          <span className="run-by-mark">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/partners/jupiter.jpg" alt="" loading="lazy" />
            Jupiter
          </span>
          <span className="run-by-mark later">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/partners/titan.jpg" alt="" loading="lazy" />
            Titan<span className="run-by-tag">Soon</span>
          </span>
        </div>
        <p className="sw-foot">
          Routed by <b>Jupiter</b> across every Solana DEX, with <b>Titan</b> routing to come. Non-custodial — the swap happens in your own wallet.
        </p>
      </div>

      {/* Beside the card on a laptop, under it on a phone. Keeping the price,
          the numbers and the safety read out of the card is what stops the
          button being pushed below the fold the moment a token is picked. */}
      <aside className="sw-side" id="sw-side" hidden={!tp}>
        <div className="sw-token" id="sw-token">
          {tp ? (
            <>
              <div className="sw-token-head">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {tp.icon ? <img src={tp.icon} alt="" loading="lazy" /> : null}
                <strong>{tp.symbol || tp.fallback}</strong>
                {tp.verified ? (
                  <span className="sw-tick" title={TICK}>
                    ✓
                  </span>
                ) : null}
                <span className="sw-token-price">
                  {(tp.price ? '$' + Number(tp.price).toLocaleString(undefined, { maximumSignificantDigits: 4 }) : '–') + ' '}
                  {tp.change24h === null || tp.change24h === undefined ? null : (
                    <span className={tp.change24h >= 0 ? 'sw-up' : 'sw-down'}>{(tp.change24h >= 0 ? '+' : '') + tp.change24h.toFixed(2) + '% 24h'}</span>
                  )}
                </span>
              </div>
              <div className="sw-token-stats">
                <div>
                  <span>Market cap</span>
                  <b>{fmtCompactUsd(tp.mcap)}</b>
                </div>
                <div>
                  <span>Liquidity</span>
                  <b>{fmtCompactUsd(tp.liquidity)}</b>
                </div>
                <div>
                  <span>Holders</span>
                  <b>{tp.holders ? Number(tp.holders).toLocaleString(undefined, { notation: 'compact', maximumFractionDigits: 1 }) : '–'}</b>
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* One safety box, not two. The card used to carry TokenSafety and the
            panel a thinner copy of the same verdict; #114 made them agree in
            wording, which only made the duplication plainer — the page said
            the same thing twice, in the same amber, a few inches apart.
            TokenSafety is the one kept: it reads the full check list rather
            than the swap's summary. It lives here because everything else
            about the token you are buying is here, and because the card is
            the controls. It also gives the right column something to do:
            against an 845px card the panel ended at 263px, which is what made
            the page look lopsided on a desktop. */}
        <TokenSafety mint={m.pair.out?.mint} symbol={m.pair.out?.symbol} />
      </aside>
      </div>

      {/* Prices read as a grid instead of a strip you have to drag sideways,
          and they sit below the swap because they are for browsing. */}
      <div className="mk-strip" id="mk-strip" hidden={!m.market} aria-label="Popular token prices, tap one to buy it">
        {(m.market || []).map((t) => (
          <button className="mk-chip" type="button" key={t.mint} data-mint={t.mint} onClick={() => void marketPick(t.mint)} title={'Buy ' + t.name}>
            <span className="mk-sym">
              {t.symbol}
              {fmtMarketChange(t.change24h)}
            </span>
            <span className="mk-p">{fmtMarketPrice(t.price)}</span>
            <span className="mk-v">{'24h vol ' + fmtCompactUsd(t.volume24h)}</span>
          </button>
        ))}
      </div>

      <div className="sw-history mk-trend" id="mk-trend" hidden={!m.trend}>
        <div className="mk-trend-top">
          <div className="sw-history-title">Trending on Solana</div>
          <span className="sw-slip mk-win">
            {['1h', '6h', '24h'].map((w) => (
              <button
                type="button"
                key={w}
                data-win={w}
                className={m.marketSeq > 0 && m.trendWindow === w ? 'on' : undefined}
                onClick={() => {
                  m.trendWindow = w;
                  void loadTrending();
                }}
              >
                {w}
              </button>
            ))}
          </span>
        </div>
        <div id="mk-trend-list">
          {m.trend && !m.trend.pools.length ? <div className="sw-hmeta mk-empty">Nothing is trending with enough liquidity right now.</div> : null}
          {m.trend?.pools.map((p, i) => {
            const isNew = p.createdAt && Date.now() - p.createdAt < 48 * 3600000;
            return (
              <div className="sw-hrow mk-row" key={i}>
                <div className="mk-left">
                  {p.icon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="mk-icon" src={p.icon} alt="" loading="lazy" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="mk-icon mk-icon-blank">{(p.symbol || '?').slice(0, 1)}</span>
                  )}
                  <div>
                    <div className="sw-hpair">
                      {p.symbol}
                      {isNew ? (
                        <span className="mk-new" title={'Pool opened ' + fmtMarketAge(p.createdAt)}>
                          New
                        </span>
                      ) : null}
                    </div>
                    <div className="sw-hmeta">{'Liq ' + fmtCompactUsd(p.liquidity) + ' · Vol ' + fmtCompactUsd(p.volume)}</div>
                  </div>
                </div>
                <div className="sw-hright">
                  {fmtMarketPrice(p.price)}
                  {fmtMarketChange(p.change)}
                  <button className="sw-inline mk-buy" type="button" data-mint={p.mint} onClick={() => void marketPick(p.mint)}>
                    Swap
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mk-note">
          <b>Trending means heavily traded, not safe.</b> Most of these tokens are new, and many go to zero. Pools with under $50k of liquidity are hidden.{' '}
          <span id="mk-trend-at">{m.trend?.at ? 'Updated ' + fmtMarketAge(m.trend.at) + '.' : ''}</span> Data from GeckoTerminal.
        </p>
      </div>

      <div className="sw-history" id="sw-history" hidden={!m.historyShown}>
        <div className="sw-history-title">
          Your swaps
          {m.savedUsd > 0 ? <span className="sw-saving">{'Saved ' + fmtUsd(m.savedUsd) + ' with your Moon Ranger discount'}</span> : null}
        </div>
        <div id="sw-history-list">
          {historyRows.map((s, i) => {
            const at = new Date(s.ts);
            const when =
              at.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ', ' + at.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
            const label = (sym: string, mint: string) => sym || mint.slice(0, 4) + '…';
            return (
              <div className="sw-hrow" key={i}>
                <div>
                  <div className="sw-hpair">
                    {fmtAmount(s.in_amount) + ' ' + label(s.in_symbol, s.in_mint) + ' → ' + fmtAmount(s.out_amount) + ' ' + label(s.out_symbol, s.out_mint)}
                  </div>
                  <div className="sw-hmeta">
                    {when + ' · '}
                    <a href={'https://solscan.io/tx/' + encodeURIComponent(s.signature)} target="_blank" rel="noopener noreferrer">
                      view
                    </a>
                  </div>
                </div>
                <div className="sw-hright">
                  {s.usd !== null && s.usd !== undefined ? fmtUsd(s.usd) : ''}
                  {s.points ? <span className="sw-hpts">{'+' + Number(s.points).toLocaleString() + ' pts'}</span> : null}
                </div>
              </div>
            );
          })}
        </div>
        <button className="sw-more-swaps" id="sw-history-more" hidden={m.history.length <= SWAP_HISTORY_SHOWN} onClick={() => ((m.historyOpen = !m.historyOpen), paint())}>
          {m.history.length ? (m.historyOpen ? 'Show fewer' : 'Show all ' + m.history.length + ' swaps') : ''}
        </button>
      </div>

      <Stocks active={active} onBuy={(mint) => void marketPick(mint)} />

      <div className="sw-history" id="sw-board" hidden={!board}>
        <div className="sw-history-title">
          Top swappers this week{' '}
          <span className="sw-board-ends" id="sw-board-ends">
            {board ? boardEnds(board.weekEnd) : ''}
          </span>
        </div>
        <div className="sw-board-prizes" id="sw-board-prizes">
          {board
            ? 'Fox Points: ' + board.prizes.map((p: number, i: number) => place[i] + ' ' + p.toLocaleString()).join(' · ') + ' · at least $' + board.minUsd + ' of swaps to place'
            : ''}
        </div>
        <div id="sw-board-list">
          {!board ? null : board.top.length && board.top.length < BOARD_OPENS_AT ? (
            <div className="sw-empty">
              {board.top.length +
                ' wallet' +
                (board.top.length === 1 ? '' : 's') +
                ' swapping this week. The board opens up as soon as somebody else joins — $' +
                board.minUsd +
                ' is all it takes to place.'}
            </div>
          ) : board.top.length ? (
            board.top.map((r: Any) => {
              const mine = !!board.me && r.wallet === board.me;
              return (
                <div className={'sw-hrow' + (mine ? ' sw-board-me' : '')} key={r.rank + r.wallet}>
                  <div>
                    <div className="sw-hpair">
                      <span className="sw-board-rank">{r.rank}</span>
                      {mine ? 'You' : r.wallet.slice(0, 4) + '…' + r.wallet.slice(-4)}
                      {tierBadge(r.tier)}
                    </div>
                    <div className="sw-hmeta">{r.swaps + ' swap' + (r.swaps === 1 ? '' : 's')}</div>
                  </div>
                  <div className="sw-hright">
                    {fmtUsd(r.usd)}
                    {r.rank <= board.prizes.length && r.usd >= board.minUsd ? <span className="sw-hpts">{'+' + board.prizes[r.rank - 1].toLocaleString() + ' pts'}</span> : null}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="sw-empty">No swaps yet this week. First place is open.</div>
          )}
        </div>
        <div className="sw-board-last" id="sw-board-last">
          {board && board.lastWeek.length >= BOARD_OPENS_AT
            ? 'Last week: ' + board.lastWeek.map((r: Any) => place[r.rank - 1] + ' ' + r.wallet.slice(0, 4) + '…' + r.wallet.slice(-4)).join(', ')
            : ''}
        </div>
      </div>
    </>
  );
}

function boardEnds(weekEnd: number): string {
  const left = Math.max(0, weekEnd - Date.now());
  const days = Math.floor(left / 86400000);
  const hours = Math.floor(left / 3600000) % 24;
  return '· ends in ' + (days ? days + 'd ' : '') + hours + 'h';
}

/** A card to post: what was swapped, its value, and any Fox Points earned. Drawn as on the old page. */
async function openSwapReceipt(r: Any) {
  if (!r) return;
  const W = 1200;
  const H = 630;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d') as CanvasRenderingContext2D;
  const css = getComputedStyle(document.documentElement);
  const color = (name: string, fallback: string) => (css.getPropertyValue(name) || '').trim() || fallback;
  try {
    await document.fonts.ready;
  } catch {
    /* ignore */
  }
  g.fillStyle = color('--cream', '#F7F1E8');
  g.fillRect(0, 0, W, H);
  g.fillStyle = color('--card', '#FFFFFF');
  g.strokeStyle = color('--ink', '#2E2440');
  g.lineWidth = 6;
  const x0 = 50,
    y0 = 50,
    w = W - 100,
    h = H - 100,
    rad = 40;
  g.beginPath();
  g.moveTo(x0 + rad, y0);
  g.arcTo(x0 + w, y0, x0 + w, y0 + h, rad);
  g.arcTo(x0 + w, y0 + h, x0, y0 + h, rad);
  g.arcTo(x0, y0 + h, x0, y0, rad);
  g.arcTo(x0, y0, x0 + w, y0, rad);
  g.closePath();
  g.fill();
  g.stroke();
  const avatar = await new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = '/avatar.png';
  });
  if (avatar) {
    g.save();
    g.beginPath();
    g.arc(200, 225, 90, 0, Math.PI * 2);
    g.clip();
    g.drawImage(avatar, 110, 135, 180, 180);
    g.restore();
  }
  const display = '"Baloo 2", system-ui, sans-serif';
  g.fillStyle = color('--orange', '#E3883A');
  g.font = '800 34px ' + display;
  g.fillText('SWAPPED ON SOLQUICKS.COM', 330, 190);
  g.fillStyle = color('--ink', '#2E2440');
  g.font = '800 64px ' + display;
  const line = fmtAmount(r.in.amount) + ' ' + r.in.symbol + '  →  ' + fmtAmount(r.out.amount) + ' ' + r.out.symbol;
  let size = 64;
  while (g.measureText(line).width > W - 420 && size > 30) {
    size -= 2;
    g.font = '800 ' + size + 'px ' + display;
  }
  g.fillText(line, 330, 275);
  g.fillStyle = color('--ink-soft', '#5B5170');
  g.font = '700 32px system-ui, sans-serif';
  if (r.usd) g.fillText('≈ ' + fmtUsd(r.usd), 330, 330);
  if (r.points > 0) {
    g.fillStyle = color('--green', '#3F9A5A');
    g.font = '800 44px ' + display;
    g.fillText('+' + r.points.toLocaleString() + ' Fox Points', 110, 450);
  }
  g.fillStyle = color('--muted', '#8B819D');
  g.font = '700 28px system-ui, sans-serif';
  g.fillText(new Date(r.at).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) + '  ·  @solquicks', 110, 530);

  const text =
    'Just swapped ' +
    fmtAmount(r.in.amount) +
    ' ' +
    r.in.symbol +
    ' for ' +
    fmtAmount(r.out.amount) +
    ' ' +
    r.out.symbol +
    ' on solquicks.com' +
    (r.points > 0 ? ' and earned ' + r.points.toLocaleString() + ' Fox Points' : '') +
    ' 🦊';
  const backdrop = document.createElement('div');
  backdrop.className = 'rc-backdrop';
  backdrop.onclick = (e) => {
    if (e.target === backdrop) backdrop.remove();
  };
  const sheet = document.createElement('div');
  sheet.className = 'rc-sheet';
  const preview = document.createElement('img');
  preview.src = canvas.toDataURL('image/png');
  preview.alt = text;
  preview.className = 'rc-preview';
  const row = document.createElement('div');
  row.className = 'rc-actions';
  const post = document.createElement('a');
  post.className = 'sw-go rc-btn';
  post.textContent = 'Post on X';
  post.target = '_blank';
  post.rel = 'noopener noreferrer';
  post.href = 'https://x.com/intent/post?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(r.link);
  const save = document.createElement('a');
  save.className = 'sw-go rc-btn rc-ghost';
  save.textContent = 'Save image';
  save.download = 'solquicks-swap.png';
  save.href = preview.src;
  const close = document.createElement('button');
  close.className = 'rc-close';
  close.type = 'button';
  close.textContent = 'Close';
  close.onclick = () => backdrop.remove();
  row.appendChild(post);
  row.appendChild(save);
  sheet.appendChild(preview);
  sheet.appendChild(row);
  sheet.appendChild(close);
  backdrop.appendChild(sheet);
  document.body.appendChild(backdrop);
}
