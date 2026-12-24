'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { POINTS_API } from '@/lib/config';
import { loadShopProduct } from '@/lib/shop';
import { MINE } from './Contact';

// The front page of solquicks.com (app/home.css), inside the same frame as
// every other tab. Creator sites do not get this page; theirs still opens on
// their contact links.

// Shown until the live rate card answers, and if it never does.
const SERVICES = [
  { id: 'consult', name: 'Project consulting', price: 150 },
  { id: 'space', name: 'Hosted X Space', price: 300 },
  { id: 'stream', name: 'Hosted Stream', price: 400 },
  { id: 'podcast', name: 'Hosted Podcast', price: 500 },
  { id: 'custom', name: 'Custom content', price: 250 },
  { id: 'mc', name: 'MC or speaking', price: 1500, from: true },
];
const PLUSHIE_USDC = 40;

const MORE = [
  { tab: 'wishlist', name: 'Wishlist', note: 'Buy something for the community' },
  { tab: 'games', name: 'Games', note: 'Play for free, earn Fox Points' },
  { tab: 'referrals', name: 'Referrals', note: 'Platforms I use, and what you get for joining' },
];

const TELEGRAM = 'M23.07 3.28 19.6 19.65c-.26 1.16-.95 1.44-1.92.9l-5.3-3.9-2.56 2.46c-.28.28-.52.52-1.07.52l.38-5.4L18.7 5.37c.43-.38-.09-.6-.66-.22L5.91 12.84.63 11.2c-1.15-.36-1.17-1.15.24-1.7L21.59 1.55c.96-.35 1.8.22 1.48 1.73z';

/** The business card. Both faces are always there; the hidden one is inert. */
function Card({ flipped, setFlipped }: { flipped: boolean; setFlipped: (f: boolean) => void }) {
  const front = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const turn = (ev: MouseEvent) => {
    if ((ev.target as Element).closest('a')) return;
    const next = !flipped;
    setFlipped(next);
    // The button just pressed is on the face turning away, so focus follows the card.
    requestAnimationFrame(() => (next ? back : front).current?.focus({ preventScroll: true }));
  };
  return (
    <div className={'hm-card' + (flipped ? ' flipped' : '')} id="contact-card" onClick={turn}>
      <div className="hm-turn">
        <div className="hm-face" inert={flipped}>
          <div className="wide">solquicks</div>
          <small>solquicks.com</small>
          <img src="/img/home/fox.webp" alt="" width={1394} height={1418} />
          <button type="button" className="hm-flip" ref={front}>Contact me</button>
        </div>
        <div className="hm-face hm-back" inert={!flipped}>
          <div className="hm-reach" id="site-contact">
            <a href="https://t.me/solquicks" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={TELEGRAM} /></svg>Telegram
            </a>
            {/* Address assembled on click, so it isn't sitting in the page for scrapers. */}
            <a href="#" onClick={(e) => { e.preventDefault(); window.location.href = 'mai' + 'lto:sol' + 'quicks@gma' + 'il.com'; }}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 4h22v2.2l-11 7-11-7zM1 8.7l11 7 11-7V20H1z" /></svg>Email
            </a>
          </div>
          <div className="hm-social">
            {MINE.map((s) => (
              <a key={s.name} href={s.href} aria-label={s.name} title={s.name} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={s.path} /></svg>{s.name.replace(' (Twitter)', '')}
              </a>
            ))}
            <button type="button" ref={back}>Back</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Name, colour, and where each stream leaves its box and reaches the wallet.
const STREAMS: [string, string, number, number][] = [
  ['Swap fees', '#FE8F35', 48, 105],
  ['Bookings', '#FD8BB1', 106, 127],
  ['Merch', '#D0DFE2', 164, 149],
  ['Ad space', '#8A6A99', 222, 171],
];

/** Four ways a creator's site earns, all running into one wallet. */
function Streams() {
  return (
    <svg className="hm-rev" viewBox="0 0 500 270" role="img" aria-label="Four ways to earn on your site, all paid into your wallet">
      {STREAMS.map(([name, colour, from, to]) => {
        const d = `M190 ${from}C300 ${from} 270 ${to} 390 ${to}`;
        return (
          <g key={name}>
            <path d={d} fill="none" stroke="#2F014C" strokeWidth="25" />
            <path d={d} fill="none" stroke={colour} strokeWidth="20" />
          </g>
        );
      })}
      {STREAMS.map(([name, colour, from]) => (
        <g key={name}>
          <rect x="20" y={from - 24} width="176" height="48" rx="14" fill={colour} stroke="#2F014C" strokeWidth="2.5" />
          <text x="40" y={from + 7} fontSize="20" fill={name === 'Ad space' ? '#fff' : '#2F014C'}>{name}</text>
        </g>
      ))}
      <rect x="372" y="68" width="112" height="140" rx="20" fill="#2F014C" />
      <path d="M484 116h-34a16 16 0 0 0 0 32h34z" fill="#FE8F35" />
      <circle cx="451" cy="132" r="5" fill="#2F014C" />
      <text x="428" y="192" fontSize="16" textAnchor="middle" fill="#fff">Your wallet</text>
    </svg>
  );
}

export default function Home({ onOpen, contact }: { onOpen: (tab: string) => void; contact: boolean }) {
  const [services, setServices] = useState(SERVICES);
  const [plush, setPlush] = useState<{ usdc: number; stock: string | null }>(
    { usdc: PLUSHIE_USDC, stock: null },
  );
  const [flipped, setFlipped] = useState(false);

  // Sent here by a Contact link rather than the bare address: show the contact side.
  useEffect(() => {
    if (!contact) return;
    setFlipped(true);
    document.getElementById('contact-card')?.scrollIntoView({ block: 'center' });
  }, [contact]);

  // Prices are the rate card's, so a change there cannot leave this page behind.
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const d: { types?: { id: string; price: number }[] } = await (await fetch(POINTS_API + '/api/booking/types')).json();
        if (!live || !Array.isArray(d.types)) return;
        const price = new Map(d.types.map((t) => [t.id, t.price]));
        setServices(SERVICES.map((s) => ({ ...s, price: price.get(s.id) || s.price })));
      } catch { /* the prices above stand */ }
    })();

    void (async () => {
      try {
        // The same read the store tab makes, shared. Every tab's panel mounts
        // at once, so asking separately meant the shop was asked twice on
        // every load for one unchanging reply.
        const p = await loadShopProduct();
        if (!live || !p) return;
        setPlush({
          usdc: typeof p.priceUsdc === 'number' ? p.priceUsdc : PLUSHIE_USDC,
          // Only a closed shop is named here, and only when the store says so
          // outright. A count of what is left is not on the page the user
          // approved, and it would be stated with confidence at exactly the
          // moments the store is not answering properly. "Sale ended" and
          // "Sold out" are not the same claim: this run is closed with most of
          // it unsold, so saying sold out would be wrong about the stock.
          stock: p.saleEnded === true ? 'Sale ended' : p.soldOut === true ? 'Sold out' : null,
        });
      } catch { /* the price above stands */ }
    })();

    return () => { live = false; };
  }, []);

  return (
    <div className="hm-page">
      <header className="hm-hero">
        <div className="hm-fox">
          <img src="/img/home/fox.webp" width={1394} height={1418} fetchPriority="high"
            alt="The solquicks fox in a suit and striped bandana" />
        </div>
        <div className="hm-name">
          <h1><span>@</span>solquicks</h1>
          <p className="hm-say wide">The Most Famous Fox</p>
        </div>
        <Card flipped={flipped} setFlipped={setFlipped} />
      </header>

      <div className="hm-grid">
        <section className="hm-launch">
          <div>
            <h2>Launch your own website</h2>
            <p>Turn your brand into income. Your site comes with ways to earn already built in, and the money goes straight to your wallet.</p>
            <a className="hm-act" href="/launch">Start your site</a>
          </div>
          <Streams />
        </section>

        <section className="hm-book">
          <div className="hm-head">
            <h2>Book the Fox</h2>
            <button type="button" className="hm-act" onClick={() => onOpen('book')}>Pick a time</button>
          </div>
          {services.map((s) => (
            <button type="button" className="hm-row" key={s.id} onClick={() => onOpen('book')}>
              <span>{s.name}</span><b>{s.from ? 'from ' : ''}${s.price.toLocaleString('en-US')}</b>
            </button>
          ))}
        </section>

        <section className="hm-save">
          <div>
            <h2>Earn on your USDC</h2>
            <p>Put the USDC you already hold to work, straight from your own wallet.</p>
            <button type="button" className="hm-act" onClick={() => onOpen('defi')}>Open savings</button>
          </div>
          <div className="hm-coins" aria-hidden="true">
            {[1, 2, 4, 5, 7].map((n) => <i key={n}>{Array.from({ length: n }, (_, k) => <b key={k} />)}</i>)}
          </div>
        </section>

        <section className="hm-swap">
          <h2>Swap any token on Solana</h2>
          <p>See what the team behind a token can still do to holders before you buy it.</p>
          <div className="hm-tok"><span>You pay</span><span className="wide">SOL</span></div>
          <div className="hm-tok"><span>You get</span><span className="wide to">USDC</span></div>
          <button type="button" className="hm-act" onClick={() => onOpen('swap')}>Open the swap</button>
        </section>

        <section className="hm-merch">
          <div>
            <h2>Take the fox home</h2>
            <p>Handmade quicks plushie. Extremely foxy. Extremely popular.</p>
            <p className="wide hm-price">{plush.usdc} USDC</p>
            {plush.stock && <p className="hm-stock">{plush.stock}</p>}
            <button type="button" className="hm-act dark" onClick={() => onOpen('store')}>Shop merch</button>
          </div>
          <img src="/img/home/plush-front.webp" alt="The quicks plushie, front" width={389} height={626} loading="lazy" />
        </section>

        <section className="hm-wallet">
          <h2>Clean up your wallet</h2>
          <ul><li>Holdings</li><li>Tax CSV</li><li>Rent back</li></ul>
          <button type="button" className="hm-act" onClick={() => onOpen('cleanup')}>Scan my wallet</button>
        </section>

        <section className="hm-moon">
          <h2>Stake a Moon Ranger</h2>
          <p>Earn 1,000 Fox Points a day for every Ranger you stake.</p>
          <button type="button" className="hm-act" onClick={() => onOpen('moon')}>Stake a Ranger</button>
        </section>
      </div>

      <div className="hm-more">
        {MORE.map((m) => (
          <button type="button" key={m.tab} onClick={() => onOpen(m.tab)}>
            <span className="wide">{m.name}</span><span>{m.note}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
