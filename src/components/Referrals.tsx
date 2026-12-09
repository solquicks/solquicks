'use client';

import { useEffect, useState } from 'react';
import { Soon } from './Chrome';

// The Referrals tab: platforms from referrals.json (a data change, not a
// deploy). Read again on every open, as before. Links are paid placement and
// say so (rel="sponsored"); only http(s) ever becomes a link.

interface Referral {
  name: string;
  url: string;
  tag?: string;
  what?: string;
  youGet?: string;
  cta?: string;
  logo?: string;
}

const LEAD =
  'Platforms I actually use. Some of them give you something for joining through my link, and all of them pay me a referral credit — that is the whole arrangement, said plainly.';

function safeHttps(url: string): string {
  const u = String(url || '').trim();
  return /^https?:\/\//i.test(u) ? u : '#';
}

function Logo({ r }: { r: Referral }) {
  const [broken, setBroken] = useState(false);
  // A missing or broken logo falls back to the first letter, not a blank square.
  if (!r.logo || broken) return <div className="ref-logo ref-initial">{(r.name.trim()[0] || '?').toUpperCase()}</div>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="ref-logo" src={r.logo} alt="" loading="lazy" onError={() => setBroken(true)} />;
}

export default function Referrals({ active }: { active: boolean }) {
  const [items, setItems] = useState<Referral[] | null>(null);

  useEffect(() => {
    if (!active) return;
    let live = true;
    fetch('/referrals.json', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => (Array.isArray(d.items) ? d.items.filter((r: Referral) => r && r.name && r.url) : []))
      .catch(() => [])
      .then((list: Referral[]) => live && setItems(list));
    return () => {
      live = false;
    };
  }, [active]);

  return (
    <>
      <div className="bk-intro" id="ref-intro" hidden={!items || !items.length}>
        <div className="bk-lead">Referrals</div>
        <p className="bk-sub">{LEAD}</p>
      </div>
      <div className="ref-list" id="ref-list">
        {items && !items.length && <Soon lead="Referrals" what={LEAD} />}
        {items &&
          items.map((r, i) => (
            <div className="ref-card" key={i}>
              <Logo r={r} />
              <div>
                <div className="ref-head">
                  <span className="ref-name">{r.name}</span>
                  {r.tag && <span className="ref-tag">{r.tag}</span>}
                </div>
                {r.what && <p className="ref-what">{r.what}</p>}
                {r.youGet && <p className="ref-get">You get: {r.youGet}</p>}
                <a className="ref-go" href={safeHttps(r.url)} target="_blank" rel="noopener noreferrer sponsored">
                  {(r.cta || 'Use my link') + ' →'}
                </a>
              </div>
            </div>
          ))}
      </div>
    </>
  );
}
