// The pages Next.js renders run under a policy with no 'unsafe-inline': only
// inline scripts stamped with the visit's nonce run (proxy.ts sets it, Next.js
// and app/layout.tsx stamp them). Checked in a real browser on the production
// build, because a nonce only exists when a page is rendered for a request.
//   npm run build && node test/browser/next-csp.test.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { ok, eq, done, ROOT } from './next-harness.mjs';

const NEXT_BIN = path.join(ROOT, 'node_modules', '.bin', 'next');
if (!fs.existsSync(path.join(ROOT, '.next', 'BUILD_ID'))) {
  console.error('No server build: run `npm run build` first.');
  process.exit(1);
}

const PORT = 4331;
const BASE = 'http://127.0.0.1:' + PORT;
const child = spawn(NEXT_BIN, ['start', '-p', String(PORT)], {
  cwd: ROOT,
  env: { ...process.env, DNA_ENDPOINT: '', DNA_API_KEY: '' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let log = '';
child.stdout.on('data', (d) => { log += d; });
child.stderr.on('data', (d) => { log += d; });
for (let i = 0; i < 100; i++) {
  try { await fetch(BASE + '/img/none.png'); break; } catch { await new Promise((r) => setTimeout(r, 200)); }
}

const scriptSrc = (policy) => (policy.match(/script-src[^;]*/) || [''])[0];
const nonceOf = (policy) => (scriptSrc(policy).match(/'nonce-([^']+)'/) || [])[1];

const browser = await chromium.launch();
try {
  console.log('the policy each page is sent');
  for (const p of ['/', '/c/some-creator', '/no-such-page']) {
    const r = await fetch(BASE + p);
    const policy = r.headers.get('content-security-policy') || '';
    ok(p + ' is sent a policy', policy.length > 0, policy);
    ok(p + ' allows no inline script without the nonce', !/'unsafe-inline'/.test(scriptSrc(policy)), scriptSrc(policy));
    const nonce = nonceOf(policy);
    ok(p + ' carries a nonce', !!nonce, scriptSrc(policy));
    const html = await r.text();
    const inline = [...html.matchAll(/<script(?![^>]*\ssrc=)([^>]*)>/g)]
      .map((m) => m[1]).filter((a) => !/type="application\/(ld\+)?json"/.test(a));
    ok(p + ' has inline scripts to protect', inline.length > 0, inline.length);
    ok(p + ' stamps every one with this visit\'s nonce',
      inline.every((a) => a.includes('nonce="' + nonce + '"')), JSON.stringify(inline));
  }
  const [a, b] = await Promise.all([fetch(BASE + '/'), fetch(BASE + '/')]);
  ok('a fresh nonce on every visit',
    nonceOf(a.headers.get('content-security-policy')) !== nonceOf(b.headers.get('content-security-policy')));
  ok('the rest of the policy is the one vercel.json gives the standalone pages',
    /frame-src https:\/\/auth\.privy\.io/.test(a.headers.get('content-security-policy')) &&
    /object-src 'none'/.test(a.headers.get('content-security-policy')));

  console.log('in a browser');
  // `next start` does not apply vercel.json's /c/:slug rewrite, so locally that
  // address is the 404 page; both are rendered by Next.js under the same policy.
  for (const p of ['/', '/no-such-page']) {
    const page = await browser.newPage();
    const blocked = [];
    await page.exposeFunction('cspBlocked', (v) => blocked.push(v));
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (e) => window.cspBlocked(e.violatedDirective + ' ' + e.blockedURI));
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && /Content Security Policy|Refused to/i.test(m.text())) errors.push(m.text()); });
    await page.goto(BASE + p, { waitUntil: 'load' });
    if (p === '/') await page.waitForSelector('#nav-trigger');
    await page.waitForTimeout(1500);
    ok(p + ': nothing the page needs is blocked', blocked.length === 0, blocked.join(' | '));
    ok(p + ': no policy errors', errors.length === 0, errors.join(' | '));

    if (p === '/') {
      // React handled the click, so the page's own scripts ran.
      await page.click('#nav-trigger');
      const swap = page.locator('button', { hasText: /^Token Swap$/ }).first();
      await swap.click();
      await page.waitForFunction(() => location.hash === '#swap', null, { timeout: 5000 }).catch(() => {});
      eq('the app runs: a menu click opens the swap', await page.evaluate(() => location.hash), '#swap');

      // What the policy is for: markup that slips in cannot run script.
      await page.evaluate(() => {
        const d = document.createElement('div');
        d.innerHTML = '<img src="/no-such.png" onerror="window.__ran = true">';
        document.body.appendChild(d);
        const s = document.createElement('script');
        s.textContent = 'window.__ran2 = true';
        document.body.appendChild(s);
      });
      await page.waitForTimeout(500);
      eq('an injected inline handler does not run', await page.evaluate(() => window.__ran === true), false);
      eq('an injected inline script does not run', await page.evaluate(() => window.__ran2 === true), false);
      ok('and the browser says it blocked them', blocked.some((v) => /script-src/.test(v)), blocked.join(' | '));
    }
    await page.close();
  }
} finally {
  await browser.close();
  child.kill();
}

const code = done();
if (code) console.log(log.slice(-2000));
process.exit(code);
