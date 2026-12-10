'use client';

import type { CreatorSite } from '@/lib/store';

// Avatar, handle, tagline and contact buttons. Collapsed on every tab except
// Contact. On a creator's site their name, tagline and avatar replace mine and
// my Telegram/email are hidden.

function safeAvatar(src?: string): string | null {
  if (!src) return null;
  return /^https:\/\//i.test(src) || /^data:image\/(png|jpeg|webp);base64,/.test(src) ? src : null;
}

export default function Profile({ collapsed, creator }: { collapsed: boolean; creator: CreatorSite | null | undefined }) {
  const handle = creator ? (creator.handle || '').replace(/^@/, '') : 'solquicks';
  const avatar = (creator && safeAvatar(creator.avatar)) || '/avatar.png';
  return (
    <div className={'profile-band' + (collapsed ? ' collapsed' : '')}>
      <div className="profile">
        <div className="avatar-wrap">
          <img className="avatar" id="site-avatar" src={avatar} alt={creator ? creator.name : 'solquicks'} />
          <div className="avatar-ring"></div>
        </div>
        <div className="handle" id="site-handle">
          {handle ? <><span>@</span>{handle}</> : creator?.name}
        </div>
        <div className="bio-tags" id="site-tagline">{creator ? creator.tagline || '' : 'The Most Famous Fox'}</div>
        <div className="contact-row" id="site-contact" hidden={!!creator}>
          <a href="https://t.me/solquicks" className="contact-btn" target="_blank" rel="noopener noreferrer">
            <svg width="16" height="16" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="12" fill="#29A9EB" />
              <path d="M5.5 11.5l10-4c.5-.2.9.1.7.7l-1.7 8c-.1.5-.5.7-.9.4l-2.8-2.1-1.3 1.3c-.2.2-.4.2-.5 0l-.5-2.7-3-.9c-.5-.2-.5-.6.1-.8z" fill="white" />
            </svg>
            Telegram
          </a>
          {/* Address assembled on click, as before, so it isn't sitting in the page for scrapers. */}
          <a href="#" onClick={(e) => { e.preventDefault(); window.location.href = 'mai' + 'lto:sol' + 'quicks@gma' + 'il.com'; }} className="contact-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <rect width="24" height="24" rx="3" fill="white" />
              <path d="M2 6.5L12 13l10-6.5V18a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6.5z" fill="#EA4335" />
              <path d="M2 6.5L12 13l10-6.5" fill="none" stroke="#34A853" strokeWidth="0" />
              <path d="M2 5a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1v1.5L12 13 2 6.5V5z" fill="#4285F4" />
              <path d="M2 6.5v.1L12 13l10-6.4V6.5L12 13 2 6.5z" fill="#FBBC05" />
            </svg>
            Email
          </a>
        </div>
      </div>
    </div>
  );
}
