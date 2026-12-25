// Shared test harness: the real worker, a real SQLite database behind a
// D1-shaped adapter, a controllable clock, and a fake network standing in for
// the Solana RPC, Jupiter and Telegram.
//
// Every D1 call yields to the event loop before it executes, the way a network
// round-trip does. Without that, two requests could never interleave and the
// concurrency tests would pass by construction. A test can also hold one
// statement at the door (pauseBefore) to force an exact interleaving.
//
// Needs Node 22.13+ for node:sqlite. No dependencies, no network.

import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

// ── a controllable clock ─────────────────────────────────────────────────────
const realNow = Date.now;
export const START = Date.UTC(2026, 8, 14, 15, 0, 0); // a Monday, 11:00 in New York
export let clock = START;
Date.now = () => clock;
export const MIN = 60000, HOUR = 60 * MIN;
export const advance = (ms) => { clock += ms; };
export const setClock = (t) => { clock = t; };

// ── D1 over node:sqlite ──────────────────────────────────────────────────────
function d1(db) {
  const pauses = [];
  const tick = async (sql) => {
    await new Promise((r) => setImmediate(r));
    const p = pauses.find((x) => !x.hit && x.re.test(sql));
    if (p) { p.hit = true; p.arrived(); await p.gate; }
  };
  // Statements set to blow up, for testing what happens when a write fails
  // half way through something. Each fires once and then stands aside, so the
  // retry under test reaches a working database.
  const breaks = [];
  const maybeBreak = (sql) => {
    const i = breaks.findIndex((b) => !b.used && b.re.test(sql));
    if (i < 0) return;
    breaks[i].used = true;
    throw new Error('database write failed on purpose: ' + sql.slice(0, 60));
  };
  const norm = (v) => (v === undefined ? null : typeof v === 'boolean' ? Number(v) : v);
  const statement = (sql, args = []) => ({
    _sql: sql,
    // A method, not an arrow closing over sql, because real D1 reads the
    // statement off `this`. An arrow here made `.bind.apply(null, …)` work in
    // tests and fail in production, which is the worst of both.
    bind(...a) {
      if (!this || this._sql === undefined) {
        throw new TypeError("Cannot read properties of null (reading 'dbSession')");
      }
      return statement(this._sql, a.map(norm));
    },
    async first() { await tick(sql); maybeBreak(sql); return db.prepare(sql).get(...args) ?? null; },
    async all() { await tick(sql); maybeBreak(sql); return { results: db.prepare(sql).all(...args), success: true }; },
    async run() { await tick(sql); maybeBreak(sql); const r = db.prepare(sql).run(...args); return { success: true, meta: { changes: r.changes } }; },
    _exec() {
      maybeBreak(sql);
      // The same shape as run(), because that is what real D1's batch returns.
      // Handing back SQLite's raw result made `r.meta.changes` throw here and
      // work in production, which is the worst way for a test to be wrong.
      const r = db.prepare(sql).run(...args);
      return { success: true, meta: { changes: r.changes } };
    }
  });
  return {
    pauseBefore(re) {
      const p = { re, hit: false };
      p.reached = new Promise((r) => { p.arrived = r; });
      p.gate = new Promise((r) => { p.release = r; });
      pauses.push(p);
      return p;
    },
    /// Make the next statement matching `re` throw, once. For proving what
    /// happens when a write fails half way through a settlement.
    failBefore(re) { breaks.push({ re, used: false }); },
    prepare: (sql) => statement(sql),
    async batch(list) {
      // Each statement's own SQL, not '': a pause set on a write that has since
      // moved into a batch has to still find it, or the test quietly stops
      // covering the race it was written for.
      for (const s of list) await tick(s._sql);
      db.exec('BEGIN');
      try { const out = list.map((s) => s._exec()); db.exec('COMMIT'); return out; }
      catch (e) { db.exec('ROLLBACK'); throw e; }
    }
  };
}

// ── a fake network ───────────────────────────────────────────────────────────
export const TREASURY = 'uPMPPQ3tEXWbAVaESSbERMHG9Yb2VvAq3XU6R5J8LUc';
export const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
export const chain = {
  rdap: null, rdapCalls: [],
  // The DNS resolver a creator's TXT proof is read from. A test sets
  // chain.dns to (name) => array of TXT strings, null for a lookup that
  // failed, or a Response. Left alone, no record exists.
  dns: null, dnsCalls: [],
  txs: new Map(), byRef: new Map(), n: 0, unexpected: [], lookups: 0, lookupsFor: {}, alerts: [], inScheduled: false,
  rpc: {},        // extra RPC methods a test answers: { method: (params) => result }
  jup: null,      // a test's Jupiter stand-in: (url, init) => body object, or a Response
  reflect: null,  // a test's Reflect stand-in, same shape
  reflectCalls: [],
  me: null,        // a test's Magic Eden stand-in: (url) => body
  store: null,     // a test's store.fun stand-in: (url) => body
  gt: null,        // a test's GeckoTerminal stand-in: (url) => body, or a Response
  calendly: null,  // a test's Calendly stand-in: (url, init) => body, or a Response
  calendlyCalls: [],
  web: null,       // any other host a test answers: (url, init) => body, a Response, or undefined to fall through
  gtCalls: [], gtKeys: [],
  rpcCalls: [], jupCalls: [], meCalls: [],
  heliusDown: false,   // a test sets true and Helius answers 503
  backupCalls: []      // RPC methods the backup provider answered
};

// usdc and sol are in base units: micro-USDC and lamports
// `to` is who was actually paid, which is this site's treasury unless a test
// says otherwise. A creator's site is settled against their wallet, so paying
// the wrong one has to be expressible.
// `also` is a second recipient in the same transaction, for a split payment:
// { to, usdc }. It lands on its own account index, so the two sides are read
// exactly as two real token accounts would be.
export function pay({ from, usdc = 0, sol = 0, reference = null, failed = false, to = TREASURY, memo = null, also = null }) {
  // Only characters a real signature can have, which leaves out zero.
  const sig = 'sig' + String(++chain.n).replace(/0/g, 'A').padStart(84, 'z');
  const keys = [from, to].concat(also ? [also.to] : []).concat(reference ? [reference] : []);
  chain.txs.set(sig, {
    blockTime: Math.floor(clock / 1000),
    transaction: { message: {
      accountKeys: keys.map((k) => ({ pubkey: k })),
      instructions: memo ? [{ program: 'spl-memo', parsed: memo }] : []
    } },
    meta: {
      err: failed ? { InstructionError: [0, 'Custom'] } : null,
      preBalances: [5e9, 1e9],
      postBalances: [5e9 - sol, 1e9 + sol],
      // The payer's own balance falls too. Without this row nothing could tell
      // who actually parted with the money -- the first account is the fee
      // payer, which with a relayer paying fees is not the customer at all.
      preTokenBalances: [{ accountIndex: 1, mint: USDC, owner: to, uiTokenAmount: { amount: '1000000000' } }]
        .concat(also ? [{ accountIndex: 2, mint: USDC, owner: also.to, uiTokenAmount: { amount: '1000000000' } }] : [])
        .concat(from !== to && usdc ? [{ accountIndex: 0, mint: USDC, owner: from, uiTokenAmount: { amount: '1000000000' } }] : []),
      postTokenBalances: [{ accountIndex: 1, mint: USDC, owner: to, uiTokenAmount: { amount: String(1e9 + usdc) } }]
        .concat(also ? [{ accountIndex: 2, mint: USDC, owner: also.to, uiTokenAmount: { amount: String(1e9 + (also.usdc || 0)) } }] : [])
        .concat(from !== to && usdc ? [{ accountIndex: 0, mint: USDC, owner: from, uiTokenAmount: { amount: String(1e9 - usdc - (also ? (also.usdc || 0) : 0)) } }] : [])
    }
  });
  if (reference) chain.byRef.set(reference, [{ signature: sig, err: failed ? {} : null }].concat(chain.byRef.get(reference) || []));
  return sig;
}

globalThis.fetch = async (url, init) => {
  const u = String(url);
  const isHelius = u.startsWith('https://mainnet.helius-rpc.com/');
  const isBackup = u === 'https://api.mainnet-beta.solana.com' || u.startsWith('https://backup-rpc.test/');
  if (isHelius && chain.heliusDown) return new Response('down', { status: 503 });
  if (isHelius || isBackup) {
    const { method, params } = JSON.parse(init.body);
    if (isBackup) chain.backupCalls.push(u.replace(/\?.*$/, '') + ' ' + method);
    chain.rpcCalls.push(method);
    let result = null;
    if (method === 'getTransaction') result = chain.txs.get(params[0]) || null;
    else if (method === 'getSignaturesForAddress') {
      chain.lookups++;
      chain.lookupsFor[params[0]] = (chain.lookupsFor[params[0]] || 0) + 1;
      // Newest first, stopping before `until`, starting after `before`, as a node does.
      const o = params[1] || {};
      let list = (chain.byRef.get(params[0]) || []).map((s) => {
        const tx = chain.txs.get(s.signature);
        return s.blockTime === undefined && tx ? { ...s, blockTime: tx.blockTime } : s;
      });
      if (o.before) list = list.slice(list.findIndex((s) => s.signature === o.before) + 1);
      const stop = o.until ? list.findIndex((s) => s.signature === o.until) : -1;
      if (stop >= 0) list = list.slice(0, stop);
      result = list.slice(0, o.limit || 1000);
    }
    else if (chain.rpc[method]) result = chain.rpc[method](params);
    // the scheduled handler also refreshes analytics and checks health; those
    // calls get an empty answer rather than counting as a stray request
    else if (!chain.inScheduled) chain.unexpected.push('rpc ' + method);
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result }), { status: 200 });
  }
  if (u.startsWith('https://lite-api.jup.ag/') || u.startsWith('https://api.jup.ag/')) {
    const headers = (init && init.headers) || {};
    chain.jupCalls.push({ url: u, key: headers['x-api-key'] || null, body: init && init.body ? JSON.parse(init.body) : null });
    if (chain.jup) {
      const out = await chain.jup(new URL(u), init);
      if (out instanceof Response) return out;
      if (out !== undefined) return new Response(JSON.stringify(out), { status: 200 });
    }
    if (chain.inScheduled) return new Response('', { status: 503 });
    chain.unexpected.push(u);
    return new Response('{}', { status: 404 });
  }
  if (u.startsWith('https://api.store.fun/')) {
    const out = chain.store ? chain.store(new URL(u)) : null;
    if (out instanceof Response) return out;
    if (out === null || out === undefined) return new Response('', { status: 503 });
    return new Response(JSON.stringify(out), { status: 200 });
  }
  if (u.startsWith('https://api-mainnet.magiceden.dev/')) {
    chain.meCalls.push(u);
    const out = chain.me ? chain.me(new URL(u)) : null;
    if (out instanceof Response) return out;
    if (out === null || out === undefined) return new Response('', { status: 503 });
    return new Response(JSON.stringify(out), { status: 200 });
  }
  // DNS-over-HTTPS, where a creator's proof of their own domain is read from.
  // Status 0 with answers means the record is there, 3 (NXDOMAIN) means it is
  // genuinely absent, and a non-200 is a lookup that failed -- which the
  // Worker must never report as "not yours".
  if (u.startsWith('https://cloudflare-dns.com/dns-query')) {
    const name = new URL(u).searchParams.get('name') || '';
    chain.dnsCalls.push(name);
    const out = chain.dns ? chain.dns(name) : [];
    if (out instanceof Response) return out;
    if (out === null) return new Response('', { status: 502 });
    if (!out.length) return new Response(JSON.stringify({ Status: 3 }), { status: 200 });
    return new Response(JSON.stringify({
      Status: 0,
      Answer: out.map(function (t) { return { data: '"' + t + '"' }; })
    }), { status: 200 });
  }
  // The domain registries, asked over RDAP. 200 means somebody owns it, 404
  // means nobody does — so which one a test returns is the whole answer.
  if (/rdap/.test(u)) {
    chain.rdapCalls.push(u);
    const out = chain.rdap ? chain.rdap(u) : null;
    if (out instanceof Response) return out;
    return new Response('', { status: 404 });
  }
  // Reflect, which builds the deposit and withdrawal transactions. A test sets
  // chain.reflect to decide what it answers; the calls are recorded so a test
  // can check what was actually asked for, and with which key.
  if (u.startsWith('https://prod.api.reflect.money/') || u.startsWith('https://dev.api.reflect.money/')) {
    const headers = (init && init.headers) || {};
    chain.reflectCalls.push({
      url: u, method: (init && init.method) || 'GET',
      key: headers['X-API-Key'] || null,
      body: init && init.body ? JSON.parse(init.body) : null
    });
    const out = chain.reflect ? chain.reflect(new URL(u), init) : null;
    if (out instanceof Response) return out;
    if (out === null || out === undefined) return new Response('', { status: 503 });
    return new Response(JSON.stringify(out), { status: 200 });
  }
  if (u.startsWith('https://api.geckoterminal.com/') || u.startsWith('https://api.coingecko.com/api/v3/onchain/')) {
    chain.gtCalls.push(u);
    chain.gtKeys.push(((init && init.headers) || {})['x-cg-demo-api-key'] || null);
    const out = chain.gt ? chain.gt(new URL(u)) : null;
    if (out instanceof Response) return out;
    if (out === null || out === undefined) return new Response('', { status: 503 });
    return new Response(JSON.stringify(out), { status: 200 });
  }
  // Calendly. The bearer token is recorded as well as the path, because a
  // token that never reaches Calendly is the failure most easily missed: the
  // picker simply goes quiet and every time looks free.
  if (u.startsWith('https://api.calendly.com/')) {
    const headers = (init && init.headers) || {};
    const auth = headers.Authorization || headers.authorization || null;
    chain.calendlyCalls.push({ url: u, token: auth ? String(auth).replace(/^Bearer /, '') : null });
    const out = chain.calendly ? await chain.calendly(new URL(u), init) : null;
    if (out instanceof Response) return out;
    if (out === null || out === undefined) return new Response('', { status: 503 });
    return new Response(JSON.stringify(out), { status: 200 });
  }
  if (u.startsWith('https://api.telegram.org/')) {
    chain.alerts.push(JSON.parse(init.body).text);
    return new Response('{"ok":true}', { status: 200 });
  }
  if (chain.web) {
    const out = await chain.web(new URL(u), init);
    if (out instanceof Response) return out;
    if (out !== undefined) return new Response(JSON.stringify(out), { status: 200 });
  }
  if (chain.inScheduled) return new Response('', { status: 503 });
  chain.unexpected.push(u);
  throw new Error('unexpected network call in a test: ' + u);
};

// ── the worker ───────────────────────────────────────────────────────────────
const schema = fs.readFileSync(new URL('../schema.sql', import.meta.url), 'utf8');
export const { default: worker } = await import('../src/index.js');

// Cloudflare's Cache API, in memory. Each environment gets its own.
function memoryCache() {
  const store = new Map();
  return {
    async match(req) { const hit = store.get(req.url); return hit ? hit.clone() : undefined; },
    async put(req, res) { store.set(req.url, res.clone()); }
  };
}

export function freshEnv(overrides = {}) {
  const db = new DatabaseSync(':memory:');
  db.exec(schema);
  const env = Object.assign({
    DB: d1(db),
    TREASURY_WALLET: TREASURY,
    HELIUS_API_KEY: 'test',
    ALLOWED_ORIGINS: 'https://solquicks.com',
    TELEGRAM_ALERT_TOKEN: 'test',
    TELEGRAM_ALERT_CHAT: 'test',
    _db: db,
    _cache: memoryCache()
  }, overrides);
  globalThis.caches = { default: env._cache };
  return env;
}

let ipSeq = 0;
const newIp = () => '10.0.' + Math.floor(++ipSeq / 250) + '.' + (ipSeq % 250);

// Runs one request through the real handler. waitUntil work is collected and
// finished after the response, which is what the Workers runtime does.
export async function call(env, method, path, { body, ip, token, origin, country, cf, headers: extra } = {}) {
  globalThis.caches = { default: env._cache };
  const pending = [];
  // Every creator's site is a subdomain calling this worker, so which origin
  // asked is now part of the answer and tests have to be able to set it.
  const headers = { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip || newIp() };
  if (country) headers['CF-IPCountry'] = country;
  if (origin !== null) headers.Origin = origin || 'https://solquicks.com';
  if (token) headers.Authorization = 'Bearer ' + token;
  // A test that needs to send its own header, such as If-None-Match when it
  // is checking that a cached answer really is not sent twice.
  if (extra) for (const k of Object.keys(extra)) headers[k] = extra[k];
  const req = new Request('https://api.test' + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  // Cloudflare puts request.cf on the Request; a plain one has no such thing,
  // so a test that needs it says so.
  if (cf) Object.defineProperty(req, 'cf', { value: cf, configurable: true });
  const res = await worker.fetch(
    req,
    env,
    { waitUntil: (p) => pending.push(p), passThroughOnException() {} }
  );
  await Promise.allSettled(pending);
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch (e) { json = { _raw: text }; }
  return {
    status: res.status, body: json, headers: res.headers,
    // What the worker was willing to tell this origin. undefined means it
    // refused, which is the interesting case.
    cors: res.headers.get('Access-Control-Allow-Origin') || undefined
  };
}

// The cron entry point, exactly as Cloudflare invokes it.
export async function runScheduled(env) {
  const pending = [];
  chain.inScheduled = true;
  try {
    await worker.scheduled({ cron: '*/30 * * * *', scheduledTime: clock }, env, { waitUntil: (p) => pending.push(p) });
    await Promise.allSettled(pending);
  } finally { chain.inScheduled = false; }
}

export const payments = (env) => env._db.prepare('SELECT COUNT(*) AS n FROM payments').get().n;
// A distinct, valid-format Solana address per number: 32 bytes, base58. The
// swap routes check addresses properly, so a look-alike string will not do.
const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
function b58(bytes) {
  let n = 0n;
  for (const b of bytes) n = n * 256n + BigInt(b);
  let out = '';
  while (n > 0n) { out = B58[Number(n % 58n)] + out; n /= 58n; }
  for (const b of bytes) { if (b !== 0) break; out = '1' + out; }
  return out;
}
export const wallet = (n) => {
  const bytes = new Uint8Array(32);
  for (let i = 0; i < 32; i++) bytes[i] = (n * 131 + i * 17 + 7) % 251 + 1;
  return b58(bytes);
};

export function signIn(env, who, { holder = false, expired = false } = {}) {
  const token = 'tok-' + who;
  env._db.prepare('INSERT OR REPLACE INTO sessions (token, wallet, expires) VALUES (?, ?, ?)')
    .run(token, who, expired ? clock - MIN : clock + 24 * HOUR);
  if (holder) {
    env._db.prepare('INSERT OR REPLACE INTO holder_positions (wallet, count, first_seen, updated_at) VALUES (?, 1, ?, ?)')
      .run(who, clock, clock);
  }
  return token;
}

// ── assertions ───────────────────────────────────────────────────────────────
let pass = 0, fail = 0;
export const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (detail ? '  — ' + detail : '')); }
};
export const eq = (name, got, want) => ok(name, got === want, `got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`);
export const section = (s) => console.log('\n── ' + s + ' ──');

export function finish() {
  ok('no request tried to reach anything the test did not stand in for', chain.unexpected.length === 0, chain.unexpected.join(', '));
  Date.now = realNow;
  console.log(`\n${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
}
