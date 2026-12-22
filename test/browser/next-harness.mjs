// Shared set-up for the feature tests: the build (out/) served locally, the
// Worker and RPC stubbed, an optional fake wallet, and small check helpers.
// Nothing leaves the machine. What the site must show and send is in
// reference/*.json; see reference.mjs.

import fs from 'node:fs';
import path from 'node:path';
import * as engines from 'playwright';
import { clockShim, reference, SHIFT, ZONE } from './reference.mjs';

// BROWSER=firefox or BROWSER=webkit runs the same suites in those engines (default chromium).
const ENGINE = process.env.BROWSER || 'chromium';
import { createServer } from '../../tools/serve-out.mjs';

export const ROOT = path.resolve(new URL('../../', import.meta.url).pathname);
export const WALLET = '6N1NhZc8CAk3eZYyRWMkKXAqZrV8LSycURz2aMhmUhAd';

let passed = 0;
let failed = 0;
export function ok(name, cond, detail) {
  if (cond) { passed++; console.log('  ✓ ' + name); return true; }
  failed++;
  console.log('  ✗ ' + name + (detail !== undefined ? ' — got ' + JSON.stringify(detail) : ''));
  return false;
}
export const eq = (name, got, want) => ok(name, got === want, got);
export function done() {
  console.log(`\n${passed} passed, ${failed} failed`);
  // Set here as well as returned: a suite that ends with a bare done() would
  // otherwise exit 0 with failures on the screen, and CI would call it a pass.
  process.exitCode = failed ? 1 : 0;
  return process.exitCode;
}

export const engine = ENGINE;

export async function start() {
  const server = createServer().listen(0, '127.0.0.1');
  await new Promise((r) => (server.listening ? r() : server.once('listening', r)));
  const browser = await engines[ENGINE].launch();
  return {
    NEW: 'http://127.0.0.1:' + server.address().port,
    browser,
    async stop() { await browser.close(); server.close(); },
  };
}

// A Wallet Standard wallet that answers like a real one and signs nothing real
// (same as site.test.mjs). Records what it was asked to sign in window.__wallet.
function testWallet(address) {
  window.__wallet = { signAndSend: 0, signOnly: 0, signed: [], listeners: [] };
  const account = {
    address, publicKey: new Uint8Array(32), chains: ['solana:mainnet'], label: 'Test',
    features: ['solana:signAndSendTransaction', 'solana:signTransaction', 'solana:signMessage'],
  };
  const wallet = {
    version: '1.0.0', name: 'Test Wallet', chains: ['solana:mainnet'], accounts: [account],
    icon: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciLz4=',
    features: {
      'standard:connect': { version: '1.0.0', connect: async () => ({ accounts: [account] }) },
      'standard:disconnect': { version: '1.0.0', disconnect: async () => {} },
      // Listeners are kept so a test can play the wallet locking or switching account.
      'standard:events': { version: '1.0.0', on: (ev, fn) => { window.__wallet.listeners.push([ev, fn]); return () => {}; } },
      'solana:signAndSendTransaction': {
        version: '1.0.0', supportedTransactionVersions: ['legacy', 0],
        signAndSendTransaction: async (...inputs) => {
          window.__wallet.signAndSend++;
          window.__wallet.signed.push(Array.from(inputs[0].transaction));
          return inputs.map(() => ({ signature: new Uint8Array(64).fill(1) }));
        },
      },
      'solana:signTransaction': {
        version: '1.0.0', supportedTransactionVersions: ['legacy', 0],
        signTransaction: async (...inputs) => {
          window.__wallet.signOnly++;
          window.__wallet.signed.push(Array.from(inputs[0].transaction));
          return inputs.map((i) => {
            const signed = new Uint8Array(i.transaction);
            signed.set(new Uint8Array(64).fill(2), 1);
            return { signedTransaction: signed };
          });
        },
      },
      'solana:signMessage': {
        version: '1.0.0',
        signMessage: async (...inputs) => inputs.map((i) => ({ signedMessage: i.message, signature: new Uint8Array(64).fill(3) })),
      },
    },
  };
  window.__wallet.wallet = wallet;
  window.addEventListener('wallet-standard:app-ready', (e) => e.detail.register(wallet));
}

const json = (route, body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

/**
 * Opens a page. `worker(pathname, url, body, method)` answers Worker calls
 * (return undefined for {}; return {status, body} for another status).
 * `rpc(method, params)` answers RPC calls. `signedIn` seeds fox_session;
 * `wallet` adds the fake wallet. Records Worker calls in `calls`.
 */
export async function open(env, base, urlPath, { worker = () => undefined, rpc = () => null, signedIn = false, wallet = false, viewport, phone = false, init, before } = {}) {
  // Clipboard permissions exist only in Chromium; Firefox has no phone mode (touch only).
  const ctx = await env.browser.newContext({
    permissions: ENGINE === 'chromium' ? ['clipboard-read', 'clipboard-write'] : [],
    timezoneId: ZONE, viewport, hasTouch: phone, ...(ENGINE === 'firefox' ? {} : { isMobile: phone }),
  });
  const page = await ctx.newPage();
  const errors = [];
  const calls = [];
  const rpcCalls = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(clockShim, SHIFT);
  if (wallet) await page.addInitScript(testWallet, WALLET);
  await page.addInitScript(([signed, w]) => {
    if (signed) localStorage.setItem('fox_session', JSON.stringify({ token: 'tok', expires: Date.now() + 3600e3, wallet: w }));
  }, [signedIn, WALLET]);
  if (init) await page.addInitScript(init);
  await page.route((url) => !/^http:\/\/127\.0\.0\.1/.test(url.href), async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    let body = null;
    try { body = req.postData() ? JSON.parse(req.postData()) : null; } catch { body = req.postData(); }
    if (/solquicks-points/.test(url.hostname)) {
      calls.push({ path: url.pathname, search: url.search, method: req.method(), body, auth: req.headers()['authorization'] || '' });
      let out;
      if (url.pathname === '/api/site') out = { site: null };
      else if (url.pathname === '/api/banner/live') out = { slot: null };
      else if (url.pathname === '/api/me') out = signedIn ? { player: { points: 0, total: 0, log: [] } } : { error: 'no' };
      const r = await worker(url.pathname, url, body, req.method(), req.headers()['authorization'] || '');
      if (r && r.status && 'body' in r) return json(route, r.body, r.status);
      return json(route, r === undefined ? out || {} : r);
    }
    if (/solquicks-rpc-proxy|api\.(mainnet-beta|devnet)\.solana\.com/.test(url.hostname)) {
      const calls2 = Array.isArray(body) ? body : [body];
      const outs = await Promise.all(calls2.map(async (c) => {
        rpcCalls.push(c);
        const r = await rpc(c.method, c.params);
        // A test can make one RPC call fail — what the client does when it
        // cannot find out is often the whole point.
        if (r && r.__rpcError) return { jsonrpc: '2.0', id: c.id, error: { code: -32603, message: String(r.__rpcError) } };
        return { jsonrpc: '2.0', id: c.id, result: r };
      }));
      return json(route, Array.isArray(body) ? outs : outs[0]);
    }
    return route.abort();
  });
  if (before) await before(page);
  await page.goto(base + urlPath);
  return { page, errors, calls, rpcCalls, close: () => ctx.close() };
}

/** Connects the fake wallet through the connect sheet. */
export async function connect(page) {
  await page.click('#wallet-chip');
  // Somebody already signed in by email gets their own menu from the chip
  // rather than the wallet sheet, so the way to a wallet is one step further.
  if (await page.isVisible('#wallet-connect')) await page.click('#wallet-connect');
  await page.click('.wm-option:has-text("Test Wallet")');
  // Waits for an actual address. Testing for the absence of "Connect" would
  // pass before anything happened, now that the signed-out label says Log in.
  await page.waitForFunction(() => {
    const t = (document.querySelector('#wallet-chip-label')?.textContent || '').trim();
    return !!t && t !== 'Log in' && t !== 'Account' && t !== 'Connect';
  });
}

/** Visible text of an element ('' if hidden), whitespace collapsed. */
export const text = (page, sel) =>
  page.$eval(sel, (el) => (el.checkVisibility() ? el.innerText.replace(/\s+/g, ' ').trim() : '')).catch(() => '(missing)');

/** Holds what `read(page)` returns to the saved answer, key by key. */
export async function compare(env, label, urlPath, opts, read, { skip = [] } = {}) {
  const b = await open(env, env.NEW, urlPath, opts);
  const newR = await read(b.page, b);
  const saved = reference(label, newR);
  for (const k of Object.keys(saved)) {
    if (skip.includes(k)) continue;
    if (!eq(label + ": " + k + " as saved", JSON.stringify(newR[k]), JSON.stringify(saved[k])) && process.env.SHOW) console.log("     saved:", JSON.stringify(saved[k]));
  }
  eq(label + ': no page errors', b.errors.join(' | '), '');
  return { b, newR };
}
