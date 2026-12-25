'use client';

import { useEffect, useState, type MouseEvent } from 'react';
import { LAUNCHPAD, POINTS_API } from '@/lib/config';
import type { Partner } from '@/lib/tabs';

// Small pieces of the page frame: footer, the "Powered by" corner badge,
// the sponsored slot's frame, and the "coming soon" page.

export function Footer() {
  return (
    <div className="footer">
      <span className="footer-line">
        SOLQUICKS LLC &nbsp;·&nbsp; <a href="https://x.com/solquicks" target="_blank" rel="noopener noreferrer">@solquicks</a>
      </span>
    </div>
  );
}

/** The top of every tab but the front page: the tab's name, the fox, and who the page runs on. */
export function TabHead({ name, partners = [] }: { name: string; partners?: Partner[] }) {
  return (
    <header className={'tab-head' + (partners.length ? ' credited' : '')}>
      <div className="tab-fox"><img src="/img/home/fox.webp" alt="" width={1394} height={1418} /></div>
      <h1>{name}</h1>
      {partners.length > 0 && (
        <p className="tab-by">
          <span>Powered By:</span>
          {partners.map((p) => (
            <a key={p.name} href={p.url} target="_blank" rel="noopener noreferrer">
              <img src={p.logo} alt="" width={400} height={400} />
              <b>{p.name}</b>
            </a>
          ))}
        </p>
      )}
    </header>
  );
}

/** On every page of every site built from this template: it is how the next creator finds it. */
export function PoweredBadge() {
  return (
    <a className="powered" id="powered" href="/launch.html">
      <span className="powered-top">
        <img className="powered-mark" src="/avatar.png" alt="" width={28} height={28} />
        <span className="powered-text">
          <span className="powered-by">Powered by</span>
          <span className="powered-name" id="powered-name">{LAUNCHPAD.name}</span>
        </span>
      </span>
      <span className="powered-cta" id="powered-cta" hidden={!LAUNCHPAD.cta}>{LAUNCHPAD.cta || ''}</span>
    </a>
  );
}

interface Slot { sponsor?: string; headline?: string; url?: string; image?: string; emoji?: string }

/** Live ads come from the booking system; banner.json `active` is the manual override for anything sold off-platform. */
async function loadSlot(): Promise<Slot | null> {
  try {
    const d = await (await fetch(POINTS_API + '/api/banner/live')).json();
    if (d && d.slot) return { sponsor: d.slot.sponsor, headline: d.slot.headline, url: d.slot.url, image: d.slot.image_url };
  } catch { /* fall through to the manual override */ }
  try {
    const cfg = await (await fetch('/banner.json', { cache: 'no-store' })).json();
    const today = new Date().toISOString().slice(0, 10);
    if (cfg.active && (!cfg.active.until || cfg.active.until >= today)) return cfg.active as Slot;
  } catch { /* nothing booked */ }
  return null;
}

function countBanner(slot: string, kind: 'view' | 'click'): void {
  fetch(POINTS_API + '/api/banner/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slot, kind }),
  }).catch(() => { /* stats are not worth an error */ });
}

/**
 * The sponsored slot. Hidden until it knows what to show; an unsold slot
 * advertises itself and is one click from booking it.
 */
export function SponsorSlot({ onBook, own = false }: { onBook: () => void; own?: boolean }) {
  const [state, setSlotState] = useState<{ slot: Slot | null } | null>(null);

  useEffect(() => {
    let live = true;
    void loadSlot().then((slot) => {
      if (!live) return;
      setSlotState({ slot });
      if (slot) countBanner('ad:' + (slot.sponsor || 'unknown'), 'view');
    });
    return () => { live = false; };
  }, []);

  if (!state) return <a className="banner" id="banner" />;

  const { slot } = state;
  if (!slot) {
    const book = (ev: MouseEvent) => {
      ev.preventDefault();
      onBook();
      setTimeout(() => {
        const card = document.querySelector('.bk-ad');
        if (!card) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('bk-ad-flash');
        setTimeout(() => card.classList.remove('bk-ad-flash'), 1600);
      }, 300);
    };
    if (own) {
      return (
        <a className="banner visible open" id="banner" href="#" onClick={book}>
          <span className="ad-open">
            <span id="banner-art"><span className="long">This space is open for an ad</span><span className="short">Open for an ad</span></span>
            <b className="banner-go">Book it</b>
          </span>
        </a>
      );
    }
    return (
      <a className="banner visible for-sale" id="banner" href="#" onClick={book}>
        <span className="banner-canvas">
          <span className="banner-tag house" id="banner-tag">Available</span>
          <span className="banner-art banner-pitch-text" id="banner-art">Your advertising space here</span>
        </span>
        <span className="banner-foot">
          <span className="banner-body">
            <span className="banner-headline" id="banner-headline">Book this space</span>
            <span className="banner-sponsor" id="banner-sponsor"></span>
          </span>
          <span className="banner-go">Book it →</span>
        </span>
      </a>
    );
  }

  // Only ever an https page: anything else in a reviewed slot is a mistake, not a destination.
  const href = /^https:\/\//i.test(slot.url || '') ? slot.url : '#';
  if (own) {
    return (
      <a className="banner visible sold" id="banner" href={href} target="_blank" rel="noopener sponsored"
        onClick={() => countBanner('ad:' + (slot.sponsor || 'unknown'), 'click')}>
        <span className="ad-sold">
          <span className="art" id="banner-art">{slot.image ? <img src={slot.image} alt="" /> : slot.emoji || '🦊'}</span>
          <span className="info">
            <span>
              <b className="by" id="banner-sponsor">{slot.sponsor || ''}</b>
              <span className="line" id="banner-headline">{slot.headline || ''}</span>
            </span>
            <span className="go"><b className="banner-go">Visit</b><span id="banner-tag">Paid ad</span></span>
          </span>
        </span>
      </a>
    );
  }
  return (
    <a className="banner visible" id="banner" href={href} target="_blank" rel="noopener sponsored"
      onClick={() => countBanner('ad:' + (slot.sponsor || 'unknown'), 'click')}>
      <span className="banner-canvas">
        <span className="banner-tag" id="banner-tag">Sponsored</span>
        <span className="banner-art" id="banner-art">
          {slot.image ? <img src={slot.image} alt="" loading="lazy" /> : slot.emoji || '🦊'}
        </span>
      </span>
      <span className="banner-foot">
        <span className="banner-body">
          <span className="banner-headline" id="banner-headline">{slot.headline || ''}</span>
          <span className="banner-sponsor" id="banner-sponsor">{slot.sponsor || ''}</span>
        </span>
        <span className="banner-go">Visit →</span>
      </span>
    </a>
  );
}

/** A page that is not open yet: says so plainly, and credits who it is being built with. */
export function Soon({ lead, what, partners, tag = 'Coming soon' }: { lead: string; what: string; partners?: Partner[]; tag?: string }) {
  const withList = partners || [];
  return (
    <div className="soon">
      <div className="soon-tag">{tag}</div>
      <div className="soon-lead">{lead}</div>
      <p className="soon-what">{what}</p>
      {withList.length > 0 && (
        <div className="soon-with">
          <div className="soon-with-head">Powered by</div>
          <div className={'soon-with-list' + (withList.length === 1 ? ' one' : '')}>
            {withList.map((p) => (
              <div className="soon-partner" key={p.name}>
                <div className="soon-partner-top">
                  <img className="soon-logo" src={p.logo} alt="" loading="lazy" />
                  <b>{p.name}</b>
                </div>
                {p.what && <span>{p.what}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
