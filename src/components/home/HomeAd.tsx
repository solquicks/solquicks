'use client';

import { useEffect, useState } from 'react';
import { loadSlot, countBanner, type Slot } from '@/components/Chrome';

/**
 * The ad band under the site's bar, on the homepage.
 *
 * Two states, both approved 2026-12-23: the striped strip when nothing is
 * sold, and the booked band -- a 3/1 picture with an ink panel beside it.
 *
 * The slot itself, its review step and its link handling are the site's
 * existing ones, unchanged. Only the drawing is new, and only here: the rest
 * of the site keeps the banner it has.
 */
export default function HomeAd(
  { active, onBook }: { active: boolean; onBook: () => void },
) {
  const [state, setState] = useState<{ slot: Slot | null } | null>(null);
  const [asked, setAsked] = useState(false);

  useEffect(() => {
    if (!active || asked) return;
    let live = true;
    const start = setTimeout(() => {
      if (!live) return;
      setAsked(true);
      void loadSlot().then((slot) => {
        if (!live) return;
        setState({ slot });
        if (slot) countBanner('ad:' + (slot.sponsor || 'unknown'), 'view');
      });
    }, 0);
    return () => { live = false; clearTimeout(start); };
  }, [active, asked]);

  // Before it is known, the strip keeps its height so nothing below it jumps.
  if (!state || !state.slot) {
    return (
      <div className="hm-band">
        <a href="#book" onClick={(e) => { e.preventDefault(); onBook(); }}>
          <span>
            <span className="hm-long">This space is open for an ad</span>
            <span className="hm-short">Ad space open</span>
          </span>
          <u>Book it</u>
        </a>
      </div>
    );
  }

  const slot = state.slot;
  // Only ever an https page: anything else in a reviewed slot is a mistake,
  // not a destination. Same rule as the site's own banner.
  const href = /^https:\/\//i.test(slot.url || '') ? (slot.url as string) : null;
  const inner = (
    <>
      <span className={'hm-ad-pic' + (slot.image ? '' : ' none')}>
        {slot.image
          ? <img src={slot.image} alt="" loading="lazy" />
          : <span>{slot.emoji || '🦊'}</span>}
      </span>
      <span className="hm-ad-panel">
        {slot.sponsor && <span className="hm-ad-name">{slot.sponsor}</span>}
        {slot.headline && <span className="hm-ad-head">{slot.headline}</span>}
        {href && <span className="hm-ad-go">Take a look →</span>}
        <span className="hm-ad-paid">Paid ad</span>
      </span>
    </>
  );

  return (
    <div className="hm-band">
      {href ? (
        <a className="hm-band-in hm-ad" href={href} target="_blank" rel="noopener sponsored"
          onClick={() => countBanner('ad:' + (slot.sponsor || 'unknown'), 'click')}>
          {inner}
        </a>
      ) : (
        <div className="hm-band-in hm-ad">{inner}</div>
      )}
    </div>
  );
}
