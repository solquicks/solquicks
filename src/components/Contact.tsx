'use client';

import type { CreatorSite } from '@/lib/store';

// The Contact tab: where to find me. On a creator's site, their links instead —
// each one already checked by the Worker (cleanSocials), and rendered as text
// and an href only, so nothing a creator typed can become markup.

interface Social {
  name: string;
  handle: string;
  href: string;
  bg: string;
  border: string;
  fill?: string;
  path: string;
}

export const MINE: Social[] = [
  { name: 'X (Twitter)', handle: '@solquicks', href: 'https://x.com/solquicks', bg: '#000', border: '#222',
    path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.912-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z' },
  { name: 'YouTube', handle: '@solquicks', href: 'https://youtube.com/@solquicks', bg: '#FF0000', border: '#cc0000',
    path: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z' },
  { name: 'TikTok', handle: '@solquicks', href: 'https://tiktok.com/@solquicks', bg: '#010101', border: '#222',
    path: 'M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.15 8.15 0 0 0 4.77 1.52V6.76a4.85 4.85 0 0 1-1-.07z' },
  { name: 'Twitch', handle: 'solquicks', href: 'https://twitch.tv/solquicks', bg: '#9146FF', border: '#7a35e0',
    path: 'M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z' },
  { name: 'Kick', handle: 'solquicks', href: 'https://kick.com/solquicks', bg: '#53FC18', border: '#3fd410', fill: 'black',
    path: 'M2 2h4v8l6-8h5l-7 9 7 11h-5l-6-9v9H2z' },
  { name: 'Discord', handle: 'Moon Rangers', href: 'https://discord.gg/Zt7WDvcaxA', bg: '#5865F2', border: '#4752c4',
    path: 'M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.015.043.033.055a19.91 19.91 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z' },
  { name: 'GitHub', handle: 'solquicks', href: 'https://github.com/solquicks', bg: '#24292e', border: '#444',
    path: 'M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z' },
];

const Arrow = () => (
  <svg className="link-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

/** The Worker only ever stores https, mailto and fixed-platform links; anything else is not rendered. */
export function safeHref(href: string): string | null {
  return /^https:\/\//i.test(href) || /^mailto:[^\s@]+@[^\s@]+$/i.test(href) ? href : null;
}

export default function Contact({ creator }: { creator: CreatorSite | null | undefined }) {
  // Mine until we know otherwise, as the old page's HTML was: the static build
  // carries the links, and a creator's address stays hidden (site-loading) until theirs arrive.
  if (!creator) {
    return (
      <>
        <p className="section-label">Find me on</p>
        <div className="links-list">
          {MINE.map((s) => (
            <a key={s.name} href={s.href} className="link-card" target="_blank" rel="noopener noreferrer">
              <div className="link-icon" style={{ background: s.bg, border: '1px solid ' + s.border }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill={s.fill || 'white'}><path d={s.path} /></svg>
              </div>
              <div className="link-info"><div className="link-name">{s.name}</div><div className="link-handle">{s.handle}</div></div>
              <Arrow />
            </a>
          ))}
        </div>
      </>
    );
  }

  const socials = (creator.socials || [])
    .map((s) => ({ ...s, href: safeHref(String(s.href || '')) }))
    .filter((s): s is typeof s & { href: string } => !!s.href);

  if (!socials.length) {
    return (
      <>
        <p className="section-label">Find me on</p>
        <div className="soon">
          <div className="soon-lead">{creator.name}</div>
          <p className="soon-what">{creator.tagline || 'Links coming soon.'}</p>
        </div>
      </>
    );
  }

  return (
    <>
      <p className="section-label">Find me on</p>
      <div className="links-list">
        {socials.map((s) => {
          const mail = s.href.slice(0, 7).toLowerCase() === 'mailto:';
          return (
            <a key={s.name + s.href} className="link-card" href={s.href}
              {...(mail ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
              <div className="link-icon" style={{ display: 'grid', placeItems: 'center', fontWeight: 800, background: 'var(--cream)' }}>
                {(s.name || '?')[0].toUpperCase()}
              </div>
              <div className="link-info"><div className="link-name">{s.name}</div><div className="link-handle">{s.label}</div></div>
            </a>
          );
        })}
      </div>
    </>
  );
}
