// solquicks-rpc-proxy: lets the browser read Solana and send transactions
// through Helius without the Helius key ever reaching the page.
//
// Replaces the stock helius-labs/helius-rpc-proxy (audit 2026-12-08,
// INFRA-16). That one forwarded any path to api.helius.xyz with the key
// attached — which is Helius's account API, webhooks included — and relayed
// any method, for any origin, with no limit.

export const BUILD = 'rpc-lockdown-2026-12-08';

const HELIUS_RPC = 'https://mainnet.helius-rpc.com/';
const MAX_BODY = 64 * 1024;

// Everything js/app.js, fees.html, stake-init.html and the program/migration
// scripts send. web3.js names differ from the wire names in two places:
// getMultipleAccountsInfo → getMultipleAccounts and
// getParsedTokenAccountsByOwner → getTokenAccountsByOwner.
export const ALLOWED_METHODS = new Set([
  'getAccountInfo',
  'getBalance',
  'getBlockHeight',
  'getLatestBlockhash',
  'getMinimumBalanceForRentExemption',
  'getMultipleAccounts',
  'getSignatureStatuses',
  'getTokenAccountsByOwner',
  'searchAssets',
  'sendTransaction',
  'simulateTransaction'
]);

function allowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
}

// A browser always sends Origin on a cross-origin POST, so a foreign one is
// another website using this proxy from its visitors' browsers: refused.
// No Origin at all is a script (the migration tools run from Node). A script
// can claim any Origin it likes, so refusing those would stop nobody — the
// method list and the rate limits below are what bound it.
function corsHeaders(request, env) {
  const h = { 'Content-Type': 'application/json', 'Vary': 'Origin' };
  const origin = request.headers.get('Origin');
  if (origin && allowedOrigins(env).indexOf(origin) >= 0) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}

function rpcError(request, env, status, code, message, id) {
  return new Response(
    JSON.stringify({ jsonrpc: '2.0', id: id === undefined ? null : id, error: { code: code, message: message } }),
    { status: status, headers: corsHeaders(request, env) }
  );
}

async function limited(env, request) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  try {
    if (env.RL_IP && !(await env.RL_IP.limit({ key: ip })).success) return true;
    if (env.RL_ALL && !(await env.RL_ALL.limit({ key: 'all' })).success) return true;
  } catch (e) {
    // a broken limiter must not take the site's wallet reads down with it
  }
  return false;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    if (origin && allowedOrigins(env).indexOf(origin) < 0) {
      return rpcError(request, env, 403, -32003, 'origin not allowed');
    }

    if (url.pathname === '/health' && request.method === 'GET') {
      return new Response(JSON.stringify({ ok: true, build: BUILD }), { headers: corsHeaders(request, env) });
    }
    if (url.pathname !== '/') return rpcError(request, env, 404, -32601, 'not found');
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    if (request.method !== 'POST') return rpcError(request, env, 405, -32600, 'POST only');
    if (!env.HELIUS_API_KEY) return rpcError(request, env, 500, -32603, 'proxy not configured');

    const length = Number(request.headers.get('Content-Length') || 0);
    if (length > MAX_BODY) return rpcError(request, env, 413, -32600, 'request too large');
    const text = await request.text();
    if (text.length > MAX_BODY) return rpcError(request, env, 413, -32600, 'request too large');

    let body;
    try { body = JSON.parse(text); } catch (e) { return rpcError(request, env, 400, -32700, 'parse error'); }
    // Nothing on the site batches, and a batch would multiply what one
    // request is allowed to cost.
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return rpcError(request, env, 400, -32600, 'single requests only');
    }
    if (!ALLOWED_METHODS.has(body.method)) {
      return rpcError(request, env, 403, -32601, 'method not allowed', body.id);
    }

    if (await limited(env, request)) {
      const res = rpcError(request, env, 429, -32005, 'too many requests', body.id);
      res.headers.set('Retry-After', '60');
      return res;
    }

    try {
      const upstream = await fetch(HELIUS_RPC + '?api-key=' + env.HELIUS_API_KEY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // re-serialised, so only the parsed request goes upstream
        body: JSON.stringify({ jsonrpc: '2.0', id: body.id === undefined ? null : body.id, method: body.method, params: body.params })
      });
      return new Response(upstream.body, { status: upstream.status, headers: corsHeaders(request, env) });
    } catch (e) {
      return rpcError(request, env, 502, -32603, 'upstream unavailable', body.id);
    }
  }
};
