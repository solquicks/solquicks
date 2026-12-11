import type { NextConfig } from 'next';

// Every page is still pre-built as plain HTML. On Vercel the build keeps
// Next.js's server side so proxy.ts (D3 DNA routing) can run in front of it;
// STATIC_EXPORT=1 writes the same pages to out/ for the browser tests, which
// serve them from disk with the vercel.json headers and rewrites.
const config: NextConfig = {
  ...(process.env.STATIC_EXPORT === '1' ? { output: 'export' as const } : {}),
  images: { unoptimized: true },
  reactStrictMode: true,
  // The games pages live at /games/…/ (links, sitemap, canonical tags); without
  // this Next.js 308s every one of them to the no-slash address.
  skipTrailingSlashRedirect: true,
};

export default config;
