'use client';

import { LAUNCHPAD } from '@/lib/config';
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

/**
 * The sponsored slot. Hidden until its data loads; the loading, the "book this
 * space" state and click/impression counting are migrated in Step 3 (feature 1).
 */
export function SponsorSlot() {
  return (
    <a className="banner" id="banner" target="_blank" rel="noopener sponsored">
      <span className="banner-canvas">
        <span className="banner-tag" id="banner-tag">Sponsored</span>
        <span className="banner-art" id="banner-art"></span>
      </span>
      <span className="banner-foot">
        <span className="banner-body">
          <span className="banner-headline" id="banner-headline"></span>
          <span className="banner-sponsor" id="banner-sponsor"></span>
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
                  {p.logo && <img className="soon-logo" src={p.logo} alt="" loading="lazy" />}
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
