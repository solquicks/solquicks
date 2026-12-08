// node worker/rpc-proxy/test/proxy.test.mjs
import assert from 'node:assert/strict';
import proxy, { ALLOWED_METHODS } from '../src/index.js';

const SITE = 'https://solquicks.com';
const calls = [];
globalThis.fetch = async function (url, init) {
  calls.push({ url: String(url), init });
  return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: 'ok' }), { status: 200 });
};

function limiter(allow) {
  return { limit: async function () { return { success: allow }; } };
}
function env(over) {
  return Object.assign({
    HELIUS_API_KEY: 'test-key',
    ALLOWED_ORIGINS: 'https://solquicks.com,https://www.solquicks.com',
    RL_IP: limiter(true), RL_ALL: limiter(true)
  }, over);
}
function req(opts) {
  const headers = { 'Content-Type': 'application/json' };
  if (opts.origin !== null) headers.Origin = opts.origin || SITE;
  return new Request('https://proxy.test' + (opts.path || '/'), {
    method: opts.method || 'POST',
    headers,
    body: opts.body === undefined ? JSON.stringify({ jsonrpc: '2.0', id: 1, method: opts.rpc || 'getBalance', params: ['x'] }) : opts.body
  });
}
let n = 0;
async function check(name, fn) { await fn(); n++; console.log('ok', name); }

await check('allowed method from the site is forwarded with CORS', async function () {
  calls.length = 0;
  const res = await proxy.fetch(req({}), env());
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), SITE);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://mainnet.helius-rpc.com/?api-key=test-key');
  assert.deepEqual(JSON.parse(calls[0].init.body), { jsonrpc: '2.0', id: 1, method: 'getBalance', params: ['x'] });
});

await check('every method the site uses is allowed', async function () {
  for (const m of ['getAccountInfo', 'getBalance', 'getBlockHeight', 'getLatestBlockhash',
    'getMinimumBalanceForRentExemption', 'getMultipleAccounts', 'getSignatureStatuses',
    'getTokenAccountsByOwner', 'searchAssets', 'sendTransaction', 'simulateTransaction']) {
    assert.ok(ALLOWED_METHODS.has(m), m);
    assert.equal((await proxy.fetch(req({ rpc: m }), env())).status, 200, m);
  }
});

await check('a foreign website is refused before anything is forwarded', async function () {
  calls.length = 0;
  const res = await proxy.fetch(req({ origin: 'https://evil.example' }), env());
  assert.equal(res.status, 403);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), null);
  assert.equal(calls.length, 0);
});

await check('a script with no Origin is served, without CORS headers', async function () {
  const res = await proxy.fetch(req({ origin: null }), env());
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), null);
});

await check('Helius account API paths are gone', async function () {
  calls.length = 0;
  for (const p of ['/v0/webhooks', '/v0/webhooks/abc', '/v0/addresses/x/transactions', '/x']) {
    for (const method of ['GET', 'POST', 'PUT', 'DELETE']) {
      const res = await proxy.fetch(req({ path: p, method, body: method === 'GET' ? null : '{}' }), env());
      assert.equal(res.status, 404, method + ' ' + p);
    }
  }
  assert.equal(calls.length, 0);
});

await check('methods off the list are refused', async function () {
  calls.length = 0;
  for (const m of ['requestAirdrop', 'getProgramAccounts', 'getAssetsByOwner', 'getSignaturesForAddress', 'getTransaction', '__proto__', 'constructor']) {
    assert.equal((await proxy.fetch(req({ rpc: m }), env())).status, 403, m);
  }
  assert.equal(calls.length, 0);
});

await check('batches, junk and oversized bodies are refused', async function () {
  calls.length = 0;
  assert.equal((await proxy.fetch(req({ body: JSON.stringify([{ jsonrpc: '2.0', id: 1, method: 'getBalance' }]) }), env())).status, 400);
  assert.equal((await proxy.fetch(req({ body: 'not json' }), env())).status, 400);
  assert.equal((await proxy.fetch(req({ body: 'null' }), env())).status, 400);
  const big = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getBalance', params: ['x'.repeat(70000)] });
  assert.equal((await proxy.fetch(req({ body: big }), env())).status, 413);
  assert.equal(calls.length, 0);
});

await check('GET and WebSocket upgrades are refused', async function () {
  assert.equal((await proxy.fetch(req({ method: 'GET', body: null }), env())).status, 405);
  const ws = new Request('https://proxy.test/', { headers: { Upgrade: 'websocket', Origin: SITE } });
  assert.equal((await proxy.fetch(ws, env())).status, 405);
});

await check('preflight from the site is answered', async function () {
  const res = await proxy.fetch(req({ method: 'OPTIONS', body: null }), env());
  assert.equal(res.status, 204);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), SITE);
  assert.match(res.headers.get('Access-Control-Allow-Methods'), /POST/);
});

await check('per-IP and global limits return 429 without forwarding', async function () {
  calls.length = 0;
  assert.equal((await proxy.fetch(req({}), env({ RL_IP: limiter(false) }))).status, 429);
  assert.equal((await proxy.fetch(req({}), env({ RL_ALL: limiter(false) }))).status, 429);
  assert.equal(calls.length, 0);
});

await check('health names the build and makes no upstream call', async function () {
  calls.length = 0;
  const res = await proxy.fetch(req({ path: '/health', method: 'GET', body: null }), env());
  assert.equal(res.status, 200);
  assert.ok((await res.json()).build);
  assert.equal(calls.length, 0);
});

await check('the key never appears in a response', async function () {
  globalThis.fetch = async function () { throw new Error('down'); };
  const res = await proxy.fetch(req({}), env());
  assert.equal(res.status, 502);
  assert.ok(!(await res.text()).includes('test-key'));
});

console.log(n + ' checks passed');
