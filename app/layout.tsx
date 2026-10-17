import type { ReactNode } from 'react';
import './globals.css';

// Same head as the old index.html. Differences, all deliberate:
//  - web3.js is bundled from npm now, so the CSP no longer allows cdn.jsdelivr.net.
//  - Asset paths are absolute (/avatar.png), so they also resolve on /c/<slug>.

const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  "img-src 'self' data: https:",
  "connect-src 'self' https://solflare.com https://*.solflare.com https://api.mainnet-beta.solana.com " +
    'https://api.devnet.solana.com https://*.workers.dev https://sender.helius-rpc.com https://auth.privy.io',
  'frame-src https://auth.privy.io',
].join('; ') + ';';

// Runs before first paint: on a creator's address the page is held back until
// it knows whose site it is, so nobody sees solquicks briefly wearing their
// name. Never hidden for more than 4 s. (Unchanged from the old site.)
const HOLD_FOR_CREATOR = `(function () {
  var h = location.hostname.toLowerCase();
  var root = 'solquicks.com';
  var creator = /^\\/c\\/[a-z0-9-]{3,32}\\/?$/.test(location.pathname) ||
    (h !== root && h !== 'www.' + root && h.slice(-(root.length + 1)) === '.' + root &&
     /^[a-z0-9-]{3,32}$/.test(h.slice(0, -(root.length + 1))));
  if (creator) document.documentElement.className += ' site-loading';
  setTimeout(function () { document.documentElement.classList.remove('site-loading'); }, 4000);
})();`;

const PERSON = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'solquicks',
  alternateName: '@solquicks',
  url: 'https://solquicks.com',
  image: 'https://solquicks.com/avatar.png',
  sameAs: ['https://x.com/solquicks', 'https://t.me/solquicks'],
  jobTitle: 'Streamer',
  description: 'Streaming, marketing, events and making crypto actually fun to watch.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
        <title>@solquicks | The Most Famous Fox</title>
        <meta name="description" content="Streaming, marketing, events and making crypto actually fun to watch." />
        <meta property="og:title" content="@solquicks | The Most Famous Fox" />
        <meta property="og:description" content="Streaming, marketing, events and making crypto actually fun to watch." />
        <meta name="twitter:card" content="summary_large_image" />
        <meta property="og:image" content="https://solquicks.com/avatar.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:image" content="https://solquicks.com/avatar.png" />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <link rel="icon" type="image/png" sizes="32x32" href="/avatar.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/avatar.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="theme-color" content="#F0821E" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="solquicks" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="preconnect" href="https://solquicks-points.solquicks-45c.workers.dev" crossOrigin="" />
        <link rel="preconnect" href="https://solquicks-rpc-proxy.solquicks-45c.workers.dev" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: HOLD_FOR_CREATOR }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
