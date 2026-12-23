import { createD3Middleware } from '@d3-inc/d3-dna-vercel-middleware';
import { NextResponse } from 'next/server';
import type { NextFetchEvent, NextRequest } from 'next/server';
import vercel from './vercel.json';

// D3 DNA routing, in front of every page as on main (d3-node-middleware.ts there).
// Settings come from the DNA_* environment variables in Vercel; with none set it
// passes everything through. Next.js supplies continue/rewrite/waitUntil, so the
// package does not depend on Vercel's own routing-middleware internals. Built per
// request so each background report stays tied to its own request.
//
// It also sets the Content-Security-Policy for the pages Next.js renders. Those
// carry inline scripts of Next.js's own (the page data changes with every build,
// so no fixed hash can cover it), and instead of allowing every inline script the
// policy allows only ones stamped with this visit's nonce. Next.js reads the
// nonce from the request's policy and stamps its scripts; app/layout.tsx stamps
// the one it writes. The rest of the policy is the one vercel.json gives the
// standalone pages, so the two cannot drift apart.

const STATIC_PAGE_RULE = '/(fees|launch|stake-init|stake-admin)(\\.html)?';
const BASE_POLICY = (vercel.headers.find((r) => r.source === STATIC_PAGE_RULE)?.headers ?? [])
  .find((h) => h.key === 'Content-Security-Policy')?.value;
if (!BASE_POLICY || !BASE_POLICY.includes("script-src 'self';")) {
  throw new Error('vercel.json no longer has the standalone-page policy proxy.ts builds on');
}

// `npm run dev` with NEXT_PUBLIC_POINTS_API pointed at a local `wrangler dev`
// is the documented way to work on anything that talks to the Worker. The
// policy comes from vercel.json, which names the deployed Worker and nothing
// else, so without this that local Worker is blocked and the escape hatch in
// src/lib/config.ts does not actually work.
//
// Guarded twice over: only outside a production build, and only for a
// localhost origin. A deployed build never reads this, so the policy it serves
// is byte-for-byte the one in vercel.json.
const DEV_API = (() => {
  if (process.env.NODE_ENV === 'production') return '';
  const raw = process.env.NEXT_PUBLIC_POINTS_API || '';
  try {
    const u = new URL(raw);
    const local = u.hostname === 'localhost' || u.hostname === '127.0.0.1' || u.hostname === '[::1]';
    return local ? u.origin : '';
  } catch {
    return '';
  }
})();
// `next dev` cannot run under the real policy, and the error badge it puts on
// every page is the symptom: React builds its development stack traces with
// eval(), and the dev client injects inline bootstrap scripts that do not
// carry this request's nonce. Neither happens in a production build -- React
// never uses eval() there, and Next stamps its scripts with the nonce it
// reads from the request.
//
// So development gets a policy that lets its own tooling run, and production
// gets the one in vercel.json untouched. Guarded by NODE_ENV, which a
// deployed build always sets: the relaxed form cannot reach anybody.
const DEV = process.env.NODE_ENV !== 'production';
let POLICY = BASE_POLICY;
if (DEV_API) POLICY = POLICY.replace('connect-src ', `connect-src ${DEV_API} `);
if (DEV) POLICY = POLICY.replace("script-src 'self';", "script-src 'self' 'unsafe-inline' 'unsafe-eval';");

// Plain files (/fees, /launch, /stake-init, /stake-admin, the games, anything with an extension)
// get their policy from vercel.json, and a second one here would be enforced too.
const STATIC_PAGE = new RegExp('^' + STATIC_PAGE_RULE + '$');
function rendersHere(pathname: string): boolean {
  return !STATIC_PAGE.test(pathname) && !pathname.startsWith('/games/') && !/\.[a-z0-9]+$/i.test(pathname);
}

type ContinueInit = { headers?: HeadersInit; request?: { headers?: Headers } };

export async function proxy(request: NextRequest, event: NextFetchEvent): Promise<Response> {
  const page = rendersHere(request.nextUrl.pathname);
  const nonce = page ? btoa(crypto.randomUUID()) : '';
  // No nonce in development: the policy there allows inline scripts outright,
  // and a nonce alongside 'unsafe-inline' would switch the allowance off again
  // in every browser that understands nonces -- which is the whole problem.
  const policy = !page ? ''
    : DEV ? POLICY
    : POLICY.replace("script-src 'self';", `script-src 'self' 'nonce-${nonce}';`);

  // The request Next.js renders from carries the policy, which is where it finds the nonce.
  const withPolicy = (init?: ContinueInit): ContinueInit | undefined => {
    if (!page) return init;
    const headers = new Headers(init?.request?.headers ?? request.headers);
    headers.set('content-security-policy', policy);
    headers.set('x-nonce', nonce);
    return { ...init, request: { headers } };
  };
  const stamp = (res: Response): Response => {
    if (page) res.headers.set('Content-Security-Policy', policy);
    return res;
  };

  try {
    const dna = createD3Middleware(undefined, {
      next: (init) => NextResponse.next(withPolicy(init)),
      rewrite: (destination, init) => NextResponse.rewrite(destination, withPolicy(init)),
      waitUntil: (promise) => event.waitUntil(promise),
    });
    return stamp(await dna(request));
  } catch (err) {
    console.error('DNA middleware failed open', err);
    return stamp(NextResponse.next(withPolicy({ headers: { 'x-d3-edge': 'fail-open' } })));
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|img/|icons/|css/|js/|vendor/|games/moon-rangers/assets/).*)',
  ],
};
