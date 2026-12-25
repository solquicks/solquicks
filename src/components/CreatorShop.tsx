'use client';

import type { CreatorSite } from '@/lib/store';
import { Soon } from './Chrome';
import { safeHref } from './Contact';

/**
 * A creator's Merch page. Store.fun sells and ships it, so this is a way there
 * and nothing more. With no shop linked it says so, and never shows my plushie.
 */
export default function CreatorShop({ creator }: { creator: CreatorSite }) {
  const shop = (creator.socials || []).find((s) => s.id === 'storefun');
  const href = shop ? safeHref(String(shop.href || '')) : null;
  if (!href) return <Soon tag="Nothing here yet" lead="Merch" what={creator.name + ' has not opened a shop yet.'} />;
  return (
    <div className="soon">
      <div className="soon-lead">{creator.name} merch</div>
      <p className="soon-what">Sold and shipped by Store.fun. You pay there.</p>
      <a className="buy-btn" href={href} target="_blank" rel="noopener noreferrer">Shop on Store.fun</a>
    </div>
  );
}
