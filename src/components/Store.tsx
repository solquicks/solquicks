'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { refreshPlayer } from '@/lib/api';
import { POINTS_API, mintConfigured } from '@/lib/config';
import { mintCollectible, mintError } from '@/lib/mint';
import { getState, useSiteState } from '@/lib/store';
import { loadShopProduct } from '@/lib/shop';

// The Store tab: the plushie (stock from the shop that holds it), the soulbound
// collectible (count from the Worker, and the mint) and the
// Fox Points top-up card (Feature 10). Same ids and classes as the old page.

const SLIDES = [
  { src: '/img/plushie-1.jpg', alt: 'quicks plushie front' },
  { src: '/img/plushie-2.jpg', alt: 'quicks plushie side' },
  { src: '/img/plushie-3.jpg', alt: 'quicks plushie back' },
];

type Stock = { stock: string; progress: string; fill: string; ended?: boolean };
const PLACEHOLDER: Stock = {
  // Shown for the moment before the shop answers. It says nothing about
  // whether one can be bought, because that is the fact it would most likely
  // be wrong about -- it used to read "93 available" for a run that has been
  // closed since before this was written.
  stock: '',
  progress: '—',
  fill: '',
};
// Not a fallback: leaving the typed-in numbers up when the shop can't be
// reached would claim stock nobody checked.
const UNKNOWN: Stock = { stock: 'stock unavailable', progress: '—', fill: '0' };

let stockCache: Stock | null = null;

async function loadStock(): Promise<Stock> {
  if (stockCache) return stockCache;
  // Shared with the front page, which wants the price from the same reply.
  const p = await loadShopProduct();
  if (!p || !p.quantity) return UNKNOWN;
  stockCache = {
    // A closed run is not a sold-out one: most of this run is still unsold.
    // "Sold out" would be wrong about the stock and "92 available" wrong about
    // whether anybody can have one, so each case gets its own words.
    stock: p.saleEnded ? 'Sale ended' : p.soldOut ? 'Sold out' : p.available + ' available',
    ended: p.saleEnded === true || p.soldOut === true,
    progress: p.sold + ' / ' + p.quantity,
    fill: Math.min(100, ((p.sold || 0) / p.quantity) * 100) + '%',
  };
  return stockCache;
}

function Plushie({ active }: { active: boolean }) {
  const [slide, setSlide] = useState(0);
  const idx = useRef(0);
  const [stock, setStock] = useState<Stock>(PLACEHOLDER);

  // As before: the carousel steps every 3.5 s; a dot jumps without resetting the step.
  useEffect(() => {
    const t = setInterval(() => {
      idx.current = (idx.current + 1) % 3;
      setSlide(idx.current);
    }, 3500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (active) void loadStock().then(setStock);
  }, [active]);

  return (
    <div className="product-card">
      <div className="product-img-wrap">
        {/* Nothing is ready to ship from a run that cannot be ordered from. */}
        {!stock.ended && <div className="product-badge">READY TO SHIP ✓</div>}
        {SLIDES.map((s, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={s.src} className={'carousel-img' + (i === slide ? ' active' : '')} src={s.src} alt={s.alt} loading="lazy" width={675} height={900} />
        ))}
        <div className="carousel-dots">
          {SLIDES.map((s, i) => (
            <span key={s.src} className={'cdot' + (i === slide ? ' active' : '')} onClick={() => setSlide(i)}></span>
          ))}
        </div>
      </div>
      <div className="product-info">
        <div className="product-name">quicks Plushie</div>
        <div className="product-desc">&quot;Handmade quicks plushie. extremely foxy. extremely popular.&quot;</div>
        <div className="product-meta">
          <div className="product-price">40 USDC</div>
          <div className="product-stock" id="product-stock">
            {stock.stock}
          </div>
        </div>
        <div className="bonding-bar-wrap">
          <div className="bonding-label">
            <span>Orders</span>
            <span id="store-progress">{stock.progress}</span>
          </div>
          <div className="bonding-bar">
            <div className="bonding-fill" id="store-fill" style={stock.fill ? { width: stock.fill } : undefined}></div>
          </div>
        </div>
        <a href="https://store.fun/quicks/quicks-plushie" target="_blank" rel="noopener" className="buy-btn">
          {stock.ended ? 'See on store.fun →' : 'Buy Now →'}
        </a>
        <div className="run-by">
          <span className="run-by-mark">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/partners/store-fun.jpg" alt="" loading="lazy" />
            store.fun
          </span>
          <span className="run-by-mark later">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/partners/nomu.jpg" alt="" loading="lazy" />
            Nomu<span className="run-by-tag">Soon</span>
          </span>
        </div>
        <p className="sw-foot" style={{ marginTop: 10 }}>
          Fulfilled by <b>store.fun</b>, with <b>Nomu</b> to come. Paid in crypto, shipped to your door.
        </p>
      </div>
    </div>
  );
}

// ── The soulbound collectible ─────────────────────────────────────────

interface MintState {
  minted: number | null;
  cap: number;
  holder: boolean;
}

/** How far through the run: never rounds a fraction of a percent up to one. */
function progressLabel(minted: number, cap: number): { count: string; label: string; pct: number } {
  const count = cap ? minted.toLocaleString() + ' of ' + cap.toLocaleString() : minted.toLocaleString() + ' minted';
  if (!cap) return { count, label: '', pct: 0 };
  const pct = Math.min(100, (minted / cap) * 100);
  const label = minted === 0 ? 'none yet' : pct >= 1 ? Math.round(pct) + '%' : pct >= 0.1 ? pct.toFixed(1) + '%' : 'under 0.1%';
  return { count, label, pct };
}

export interface CollectibleProps {
  active: boolean;
  /** The mint action. */
  onMint?: () => void;
  /** Bumped after a mint so the count and holder state are read again. */
  refreshKey?: number;
  note?: { text: string; kind: string } | null;
  button?: { text: string; disabled: boolean } | null;
}

export function Collectible({ active, onMint, refreshKey = 0, note = null, button = null }: CollectibleProps) {
  const { wallet } = useSiteState();
  const [s, setS] = useState<MintState>({
    minted: null,
    cap: 0,
    holder: false,
  });
  const loaded = useRef(false);
  // Read after hydration: it depends on the address (?mint=preview).
  const [configured, setConfigured] = useState(false);
  useEffect(() => setConfigured(mintConfigured()), []);

  useEffect(() => {
    if (!active || !configured) return;
    // As before: read once, and again whenever there is a wallet to ask about.
    if (loaded.current && !wallet.pubkey && !refreshKey) return;
    let live = true;
    const url = POINTS_API + '/api/collectible' + (wallet.pubkey ? '?wallet=' + encodeURIComponent(wallet.pubkey) : '');
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        if (!live) return;
        loaded.current = true;
        setS({ minted: d.minted || 0, cap: d.cap || 0, holder: !!d.holder });
      })
      .catch(() => {
        /* the card still says what it costs */
      });
    return () => {
      live = false;
    };
  }, [active, configured, wallet.pubkey, refreshKey]);

  const p = s.minted === null ? null : progressLabel(s.minted, s.cap);
  // A shut mint says so rather than showing a price it will not honour, as the old page does.
  const btn = s.holder
    ? { text: 'You have one ✓', disabled: true }
    : !configured
      ? { text: 'Opening soon', disabled: true }
      : button || { text: 'Mint — 0.1 SOL', disabled: false };
  const shownNote = s.holder ? { text: 'One per wallet, and yours is already in there.', kind: 'ok' } : note;

  return (
    <div className="product-card" id="collectible-card" hidden={!configured}>
      <div className="product-img-wrap">
        <div className="product-badge" id="collectible-badge">
          {configured ? 'SOULBOUND' : 'OPENING SOON'}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="product-photo" id="collectible-art" src="/img/soulbound.jpg" alt="solquicks.com soulbound NFT" width={687} height={687} />
      </div>
      <div className="product-info">
        <div className="product-name">solquicks.com</div>
        <div className="product-meta">
          <div className="product-price">0.1 SOL</div>
          <div className="product-stock" id="collectible-minted">
            {configured ? (p ? p.count : '—') : 'not open yet'}
          </div>
        </div>
        <div className="bonding-bar-wrap">
          <div className="bonding-label">
            <span>Minted</span>
            <span id="collectible-progress">{p ? p.label : '—'}</span>
          </div>
          <div className="bonding-bar">
            <div className={'bonding-fill' + (s.minted && s.cap ? ' started' : '')} id="collectible-fill" style={{ width: p ? p.pct + '%' : 0 }}></div>
          </div>
        </div>
        <ul className="mint-perks">
          <li>
            <strong>250 Fox Points</strong>, once, when you mint
          </li>
          <li>
            <strong>A rocket</strong> beside your wallet on the swap leaderboard
          </li>
        </ul>
        <p className="mint-warning">
          Soulbound means soulbound. It cannot be sold, sent or burned, by you or by us — there is no key anywhere that can unlock it. One per wallet. Already
          hold a Moon Ranger? You keep the better Ranger rates.
        </p>
        <button className="buy-btn" id="collectible-mint" onClick={onMint} disabled={btn.disabled}>
          {btn.text}
        </button>
        <div id="collectible-note" className={'plushie-note' + (shownNote && shownNote.kind ? ' ' + shownNote.kind : '')}>
          {shownNote?.text}
        </div>
      </div>
    </div>
  );
}

/** The collectible card with its mint wired in: the button and note follow the mint as on the old page. */
function MintableCollectible({ active }: { active: boolean }) {
  const [note, setNote] = useState<{ text: string; kind: string } | null>(null);
  const [button, setButton] = useState<{ text: string; disabled: boolean } | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const onMint = async () => {
    if (!mintConfigured()) return;
    if (!getState().wallet.active) {
      setNote({ text: 'Connect a wallet first.', kind: 'bad' });
      return;
    }
    const was = button || { text: 'Mint — 0.1 SOL', disabled: false };
    setButton({ text: 'Minting…', disabled: true });
    setNote({ text: 'Approve it in your wallet.', kind: '' });
    try {
      const { points } = await mintCollectible(() => {
        setNote({ text: 'Minted. It is yours for good.', kind: 'ok' });
        setButton({ text: 'You have one ✓', disabled: true });
      });
      if (points) setNote({ text: 'Minted, and ' + points + ' Fox Points are yours.', kind: 'ok' });
      setRefreshKey((k) => k + 1);
      if (getState().session.token) void refreshPlayer();
    } catch (e) {
      setButton({ text: was.text, disabled: false });
      setNote({ text: mintError(e), kind: 'bad' });
    }
  };
  return <Collectible active={active} onMint={() => void onMint()} refreshKey={refreshKey} note={note} button={button} />;
}

// ── Fox Points, bought rather than earned ──
// Paid the same way a booking is: the Worker quotes it, the wallet pays in
// USDC, and the Worker credits the points only once it has seen the money on
// chain. The page never credits anything. Re-read on every open of the tab.

/* eslint-disable @typescript-eslint/no-explicit-any */
export type PointsHold = any;

function Points({ active, onConnect, onBuy }: { active: boolean; onConnect: () => Promise<void>; onBuy: (d: PointsHold) => void }) {
  const [packs, setPacks] = useState<{
    packs: { usd: number; points: number; bonusPct?: number }[];
    note: string;
  } | null>(null);
  const [msg, setMsg] = useState<{ cls: string; text: string }>({
    cls: 'bk-msg',
    text: '',
  });

  useEffect(() => {
    if (!active) return;
    let live = true;
    const t = setTimeout(async () => {
      const token = getState().session.token;
      try {
        const res = await fetch(POINTS_API + '/api/points/packs', token ? { headers: { Authorization: 'Bearer ' + token } } : {});
        const d = await res.json();
        if (d.error || !d.packs || !d.packs.length) throw new Error(d.error || 'no packs');
        if (live) setPacks(d);
      } catch {
        // An unreachable rate card leaves no empty shell behind.
        if (live) setPacks(null);
      }
    }, 0);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [active]);

  const buy = async (usd: number) => {
    setMsg({ cls: 'bk-msg', text: '' });
    if (!getState().session.token) {
      await onConnect();
      if (!getState().session.token) {
        setMsg({
          cls: 'bk-msg bad',
          text: 'Connect a wallet first, so the points have somewhere to go.',
        });
        return;
      }
    }
    setMsg({ cls: 'bk-msg', text: 'Working…' });
    try {
      const res = await fetch(POINTS_API + '/api/points/buy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + getState().session.token,
        },
        body: JSON.stringify({ usd }),
      });
      const d = await res.json();
      if (d.error) throw new Error(d.error);
      setMsg({ cls: 'bk-msg', text: '' });
      // The same payment screen bookings and bundles use.
      onBuy(d);
    } catch (e) {
      setMsg({
        cls: 'bk-msg bad',
        text: (e as Error).message || 'That did not work. Try again.',
      });
    }
  };

  return (
    <div className="product-card pts-card" id="pts-card" hidden={!packs}>
      <div className="product-info">
        <div className="product-name">🪙 Fox Points</div>
        <div className="product-desc">Top up your score. Paid in USDC, credited the moment the payment lands.</div>
        <div className="pts-packs" id="pts-packs">
          {packs?.packs.map((p) => (
            <button className="pts-pack" key={p.usd} onClick={() => buy(p.usd)}>
              <b>{p.points.toLocaleString()} pts</b>
              {p.bonusPct ? <em className="pts-bonus">+{p.bonusPct}%</em> : null}
              <span>${p.usd}</span>
            </button>
          ))}
        </div>
        <p className="mint-warning" id="pts-note">
          {packs?.note}
        </p>
        <div className={msg.cls} id="pts-msg">
          {msg.text}
        </div>
      </div>
    </div>
  );
}

export default function Store({
  active,
  collectible,
  onConnect,
  onBuyPoints,
}: {
  active: boolean;
  collectible?: ReactNode;
  onConnect: () => Promise<void>;
  onBuyPoints: (d: PointsHold) => void;
}) {
  return (
    <>
      <p className="section-label">Shop</p>
      <Plushie active={active} />
      {collectible ?? <MintableCollectible active={active} />}
      <Points active={active} onConnect={onConnect} onBuy={onBuyPoints} />
    </>
  );
}
