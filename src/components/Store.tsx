'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { POINTS_API, mintConfigured } from '@/lib/config';
import { useSiteState } from '@/lib/store';

// The Store tab: the plushie (stock from the shop that holds it), the soulbound
// collectible (count from the Worker; the mint itself is Feature 14) and the
// Fox Points top-up card (Feature 10). Same ids and classes as the old page.

const SLIDES = [
  { src: '/img/plushie-1.jpg', alt: 'quicks plushie front' },
  { src: '/img/plushie-2.jpg', alt: 'quicks plushie side' },
  { src: '/img/plushie-3.jpg', alt: 'quicks plushie back' },
];

type Stock = { stock: string; progress: string; fill: string };
const PLACEHOLDER: Stock = { stock: '93 available', progress: '7 / 100', fill: '' };
// Not a fallback: leaving the typed-in numbers up when the shop can't be
// reached would claim stock nobody checked.
const UNKNOWN: Stock = { stock: 'stock unavailable', progress: '—', fill: '0' };

let stockCache: Stock | null = null;

async function loadStock(): Promise<Stock> {
  if (stockCache) return stockCache;
  try {
    const res = await fetch(POINTS_API + '/api/store');
    const d = await res.json();
    const p = d && d.product;
    if (!p || !p.quantity) return UNKNOWN;
    stockCache = {
      stock: p.soldOut ? 'Sold out' : p.available + ' available',
      progress: p.sold + ' / ' + p.quantity,
      fill: Math.min(100, (p.sold / p.quantity) * 100) + '%',
    };
    return stockCache;
  } catch {
    return UNKNOWN;
  }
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
        <div className="product-badge">READY TO SHIP ✓</div>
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
          Buy Now →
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
  /** The mint action (Feature 14). Until then the button is shown but does nothing. */
  onMint?: () => void;
  /** Bumped after a mint so the count and holder state are read again. */
  refreshKey?: number;
  note?: { text: string; kind: string } | null;
  button?: { text: string; disabled: boolean } | null;
}

export function Collectible({ active, onMint, refreshKey = 0, note = null, button = null }: CollectibleProps) {
  const { wallet } = useSiteState();
  const [s, setS] = useState<MintState>({ minted: null, cap: 0, holder: false });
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
  const btn = s.holder ? { text: 'You have one ✓', disabled: true } : button || { text: 'Mint — 0.1 SOL', disabled: !configured };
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
          Soulbound means soulbound. It cannot be sold, sent or burned, by you or by us — there is no key anywhere that can unlock it. One per wallet.
          Already hold a Moon Ranger? You keep the better Ranger rates.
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

export default function Store({ active, collectible, points }: { active: boolean; collectible?: ReactNode; points?: ReactNode }) {
  return (
    <>
      <p className="section-label">Shop</p>
      <Plushie active={active} />
      {collectible ?? <Collectible active={active} />}
      {points ?? <div className="product-card pts-card" id="pts-card" hidden></div>}
    </>
  );
}
