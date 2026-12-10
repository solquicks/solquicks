import { createD3Middleware } from '@d3-inc/d3-dna-vercel-middleware';
import { NextResponse } from 'next/server';
import type { NextFetchEvent, NextRequest } from 'next/server';

// D3 DNA routing, in front of every page as on main (d3-node-middleware.ts there).
// Settings come from the DNA_* environment variables in Vercel; with none set it
// passes everything through. Next.js supplies continue/rewrite/waitUntil, so the
// package does not depend on Vercel's own routing-middleware internals. Built per
// request so each background report stays tied to its own request.

export async function proxy(request: NextRequest, event: NextFetchEvent): Promise<Response> {
  try {
    const dna = createD3Middleware(undefined, {
      next: (init) => NextResponse.next(init),
      rewrite: (destination, init) => NextResponse.rewrite(destination, init),
      waitUntil: (promise) => event.waitUntil(promise),
    });
    return await dna(request);
  } catch (err) {
    console.error('DNA middleware failed open', err);
    return NextResponse.next({ headers: { 'x-d3-edge': 'fail-open' } });
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|img/|icons/|css/|js/|vendor/|games/moon-rangers/assets/).*)',
  ],
};
