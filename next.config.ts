import type { NextConfig } from 'next';

// Built as plain files (out/), served by Vercel exactly like the old site:
// the security headers and the /c/:slug and /games rewrites stay in
// vercel.json, and the browser tests can serve the build from disk.
const config: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default config;
