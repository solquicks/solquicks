'use client';

import { useEffect, useState } from 'react';
import { POINTS_API } from '@/lib/config';
import type { TabId } from '@/lib/tabs';
import BusinessCard from './BusinessCard';
import HomeAd from './HomeAd';

/**
 * solquicks.com's homepage: one scrollable page that reaches every feature.
 *
 * Built to the design approved 2026-12-23 (TODO section 3). Every figure on
 * it is read from the live site -- the rate card from /api/booking/types, the
 * plushie's price and stock from /api/store -- so a price changed in the
 * dashboard changes here too and nothing can quietly go stale.
 *
 * It is solquicks.com's own look. A creator's site never renders it.
 */

interface Rate { id: string; name: string; price: number; mode: string }
interface Plush { price: number | null; stock: string | null }

/** "$150", or "from $1,500" for work priced on enquiry. */
function priceLine(r: Rate): string {
  const money = '$' + r.price.toLocaleString('en-US');
  return r.mode === 'enquiry' ? 'from ' + money : money;
}

export default function Home(
  { active, onSwitch }: { active: boolean; onSwitch: (tab: TabId) => void },
) {
  const [rates, setRates] = useState<Rate[] | null>(null);
  const [plush, setPlush] = useState<Plush>({ price: null, stock: null });

  const [asked, setAsked] = useState(false);

  useEffect(() => {
    if (!active || asked) return;
    let live = true;
    const start = setTimeout(() => {
      if (!live) return;
      setAsked(true);
      fetchAll();
    }, 0);

    function fetchAll() {
      // No hard-coded rate card. A section with nothing to show is left out
      // rather than filled with last month's prices.
      void fetch(POINTS_API + '/api/booking/types')
        .then((r) => r.json())
        .then((d) => {
          if (!live || !d || !Array.isArray(d.types)) return;
          setRates(d.types.filter((t: Rate) => typeof t.price === 'number'));
        })
        .catch(() => {});

      void fetch(POINTS_API + '/api/store')
        .then((r) => r.json())
        .then((d) => {
          if (!live) return;
          const p = d && d.product;
          if (!p) return;
          setPlush({
            price: typeof p.priceUsdc === 'number' ? p.priceUsdc : null,
            stock: p.soldOut ? 'Sold out' : p.quantity ? p.available + ' left of ' + p.quantity : null,
          });
        })
        .catch(() => {});

    }

    return () => { live = false; clearTimeout(start); };
  }, [active, asked]);

  const go = (tab: TabId) => (e: React.MouseEvent) => { e.preventDefault(); onSwitch(tab); };

  return (
    <div className="hm">
      <HomeAd active={active} onBook={() => onSwitch('book')} />

      <header className="hm-hero">
        <h1>solquicks</h1>
        <img className="hm-fox" src="/img/home/fox.png"
          alt="The solquicks fox in a suit and striped bandana" />
        <div className="hm-say"><p className="wide">The Most Famous Fox</p></div>
        <BusinessCard />
      </header>

      {/* First, because it is what the business sells. */}
      <section className="hm-launch">
        <div>
          <h2>Launch your own website</h2>
          <p>
            Turn your brand into income. Your site comes with ways to earn already built in,
            and the money goes straight to your wallet.
          </p>
          <a className="act" href="#revenue" onClick={go('revenue')}>Start your site</a>
        </div>
        <div className="hm-rev">
          {/* The names on it are made-up examples, not anybody's site.
              Each of the four is money a creator's site can actually take
              today; see the Earnings card for where each one is counted. */}
          <svg viewBox="0 0 680 580" role="img"
            aria-label="Four ways to earn on your site, all paid into your wallet">
            <path d="M270 170C400 170 380 230 520 230" fill="none" stroke="#2F014C" strokeWidth="52" />
            <path d="M270 170C400 170 380 230 520 230" fill="none" stroke="#FE8F35" strokeWidth="38" />
            <path d="M270 282C400 282 380 272 520 272" fill="none" stroke="#2F014C" strokeWidth="52" />
            <path d="M270 282C400 282 380 272 520 272" fill="none" stroke="#FD8BB1" strokeWidth="38" />
            <path d="M270 394C400 394 380 314 520 314" fill="none" stroke="#2F014C" strokeWidth="52" />
            <path d="M270 394C400 394 380 314 520 314" fill="none" stroke="#D0DFE2" strokeWidth="38" />
            <path d="M270 506C400 506 380 356 520 356" fill="none" stroke="#2F014C" strokeWidth="52" />
            <path d="M270 506C400 506 380 356 520 356" fill="none" stroke="#523A5C" strokeWidth="38" />
            <rect x="13" y="20" width="270" height="540" fill="#2F014C" />
            <text x="36" y="80" className="hm-yn" fill="#FEFEFE">yourname</text>
            <rect x="20" y="114" width="256" height="105" fill="#FE8F35" />
            <text x="38" y="177" className="hm-rv" fill="#2F014C">Swap fees</text>
            <rect x="20" y="226" width="256" height="105" fill="#FD8BB1" />
            <text x="38" y="289" className="hm-rv" fill="#2F014C">Bookings</text>
            <rect x="20" y="338" width="256" height="105" fill="#D0DFE2" />
            <text x="38" y="401" className="hm-rv" fill="#2F014C">Wishlist</text>
            <rect x="20" y="450" width="256" height="103" fill="#523A5C" />
            <text x="38" y="513" className="hm-rv" fill="#FEFEFE">Ad space</text>
            <path d="M486 176h176v26h12v216H486z" fill="#2F014C" />
            <path d="M674 270h-62a27 27 0 0 0 0 54h62z" fill="#FE8F35" />
            <circle cx="614" cy="297" r="9" fill="#2F014C" />
            <text x="504" y="396" className="hm-yw" fill="#FEFEFE">Your wallet</text>
          </svg>
        </div>
      </section>

      {rates && rates.length > 0 && (
        <section className="hm-book">
          <div className="hd">
            <h2>Book the Fox</h2>
            <a className="act" href="#book" onClick={go('book')}>Pick a time</a>
          </div>
          {rates.map((r) => (
            <a className="hm-li" key={r.id} href="#book" onClick={go('book')}>
              <span>{r.name}</span><b>{priceLine(r)}</b>
            </a>
          ))}
        </section>
      )}

      <section className="hm-save">
        <div>
          <h2>Earn on your USDC</h2>
          <p>Put the USDC you already hold to work, straight from your own wallet.</p>
          <a className="act" href="#defi" onClick={go('defi')}>Open savings</a>
        </div>
        <div className="hm-coins" aria-hidden="true">
          {[1, 2, 4, 6, 9].map((n, i) => (
            <i key={i}>{Array.from({ length: n }, (_, j) => <b key={j} />)}</i>
          ))}
        </div>
      </section>

      <section className="hm-swap">
        <div>
          <h2>Swap any token on Solana</h2>
          <p>See what the team behind a token can still do to holders before you buy it.</p>
          <a className="act o" href="#swap" onClick={go('swap')}>Open the swap</a>
        </div>
        <div>
          <div className="hm-tok"><span>You pay</span><span className="wide">SOL</span></div>
          <svg className="hm-turn" viewBox="0 0 84 84" aria-hidden="true">
            <circle cx="42" cy="42" r="42" fill="#FD8BB1" />
            <path d="M31 60V26m0 0-10 11m10-11 10 11M53 24v34m0 0 10-11M53 58 43 47"
              fill="none" stroke="#2F014C" strokeWidth="6" />
          </svg>
          <div className="hm-tok"><span>You get</span><span className="wide to">USDC</span></div>
        </div>
      </section>

      <section className="hm-merch">
        <div className="t">
          <h2>Take the fox home</h2>
          <p>Handmade quicks plushie. Extremely foxy. Extremely popular.</p>
          {plush.price !== null && <p className="wide hm-price">{plush.price} USDC</p>}
          {plush.stock && <p className="hm-stock">{plush.stock}</p>}
          <a className="act" href="#store" onClick={go('store')}>Shop merch</a>
        </div>
        <img className="hm-p2" src="/img/home/plush2.png" alt="" />
        <img className="hm-p1" src="/img/home/plush1.png" alt="The quicks plushie, front" />
      </section>

      <section className="hm-wallet">
        <div>
          <h2>Clean up your wallet</h2>
          <a className="act o" href="#cleanup" onClick={go('cleanup')}>Scan my wallet</a>
        </div>
        <ul>
          <li className="wide">Holdings</li>
          <li className="wide">Tax CSV</li>
          <li className="wide">Rent back</li>
        </ul>
      </section>

      <section className="hm-moon">
        <h2>Stake a Moon Ranger</h2>
        <p>Earn 1,000 Fox Points a day for every Ranger you stake.</p>
        <a className="act o" href="#moon" onClick={go('moon')}>Stake a Ranger</a>
      </section>

      <section className="hm-more">
        <a href="#wishlist" onClick={go('wishlist')}>
          <span className="wide">Wishlist</span><span>Buy something for the community</span>
        </a>
        <a href="#games" onClick={go('games')}>
          <span className="wide">Games</span><span>Play for free, earn Fox Points</span>
        </a>
        <a href="#referrals" onClick={go('referrals')}>
          <span className="wide">Referrals</span><span>Platforms I use, and what you get for joining</span>
        </a>
      </section>
    </div>
  );
}
