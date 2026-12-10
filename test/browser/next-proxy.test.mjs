// D3 DNA routing (proxy.ts) on the real production build, against a stand-in decision
// service on this machine. Needs the server build:
//   npm run build && node test/browser/next-proxy.test.mjs
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { ok, eq, done } from './next-harness.mjs';

const ROOT = path.resolve(new URL('../../', import.meta.url).pathname);
const NEXT_BIN = path.join(ROOT, 'node_modules', '.bin', 'next');
const TEST_KEY = 'test-dna-key';   // a test value for the local stand-in only

if (!fs.existsSync(path.join(ROOT, '.next', 'BUILD_ID'))) {
  console.error('No server build: run `npm run build` first.');
  process.exit(1);
}

// The stand-in decision service: blocks a user agent named BadBot, passes the rest.
const decisions = [];
const reports = [];
const policy = createServer((req, res) => {
  let body = '';
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    let payload = {};
    try { payload = JSON.parse(body || '{}'); } catch { /* reports may not be JSON */ }
    if (payload.requestId && payload.mode) { reports.push(payload); res.end('{}'); return; }
    decisions.push({ auth: req.headers.authorization, payload });
    const ua = JSON.stringify(payload).includes('BadBot');
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify(ua ? { action: 'block', ruleId: 'test-rule' } : { action: 'pass' }));
  });
});
await new Promise((r) => policy.listen(0, '127.0.0.1', r));
const POLICY = 'http://127.0.0.1:' + policy.address().port;

async function site(env, port) {
  const child = spawn(NEXT_BIN, ['start', '-p', String(port)], {
    cwd: ROOT,
    env: { ...process.env, DNA_ENDPOINT: '', DNA_API_KEY: '', ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  child.stdout.on('data', (d) => { log += d; });
  child.stderr.on('data', (d) => { log += d; });
  for (let i = 0; i < 100; i++) {
    try { await fetch('http://127.0.0.1:' + port + '/img/none.png'); break; } catch { await new Promise((r) => setTimeout(r, 200)); }
  }
  return { base: 'http://127.0.0.1:' + port, stop: () => child.kill(), log: () => log };
}

const get = (base, p, ua) => fetch(base + p, { headers: ua ? { 'user-agent': ua } : {}, redirect: 'manual' });

console.log('D3 on, decision service answering');
{
  const s = await site({ DNA_ENDPOINT: POLICY, DNA_API_KEY: TEST_KEY }, 4321);
  try {
    const home = await get(s.base, '/');
    eq('a visitor gets the page', home.status, 200);
    eq('marked as passed', home.headers.get('x-d3-edge'), 'pass');
    ok('the page itself is served', (await home.text()).includes('id="nav-trigger"'));
    ok('the decision service was asked, with the key', decisions.some((d) => d.auth === 'Bearer ' + TEST_KEY));

    const asked = decisions.length;
    const blocked = await get(s.base, '/', 'BadBot/1.0');
    eq('a blocked visitor is refused', blocked.status, 403);
    eq('marked as blocked', blocked.headers.get('x-d3-edge'), 'block');
    eq('with the rule that blocked it', (await blocked.json()).ruleId, 'test-rule');
    ok('that was decided by the service', decisions.length > asked);

    const creator = await get(s.base, '/c/solquicks');
    ok('creator paths go through the check too', creator.headers.get('x-d3-edge') === 'pass');

    const before = decisions.length;
    for (const p of ['/img/soulbound.jpg', '/icons/apple-touch-icon.png', '/favicon.ico', '/games/moon-rangers/assets/x.js']) {
      const r = await get(s.base, p);
      ok(p + ' skips the check', r.headers.get('x-d3-edge') === null, r.headers.get('x-d3-edge'));
    }
    eq('assets never reach the decision service', decisions.length, before);
    await new Promise((r) => setTimeout(r, 300));
    ok('outcomes are reported in the background', reports.length > 0, reports.length);
  } finally { s.stop(); }
}

console.log('D3 on, decision service down');
{
  const s = await site({ DNA_ENDPOINT: 'http://127.0.0.1:9', DNA_API_KEY: TEST_KEY, DNA_TIMEOUT_MS: '500' }, 4322);
  try {
    const home = await get(s.base, '/');
    eq('visitors still get the page', home.status, 200);
    eq('marked fail-open', home.headers.get('x-d3-edge'), 'fail-open');
  } finally { s.stop(); }
}

console.log('D3 not configured');
{
  const s = await site({}, 4323);
  try {
    const before = decisions.length;
    const home = await get(s.base, '/');
    eq('the page is served', home.status, 200);
    eq('marked disabled', home.headers.get('x-d3-edge'), 'disabled');
    eq('nothing is sent anywhere', decisions.length, before);
  } finally { s.stop(); }
}

policy.close();
done();
