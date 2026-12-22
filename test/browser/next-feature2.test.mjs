// Features 2, 3 and 4 (Fox Points tab, daily claim, Points Flip: balance, activity, how to earn, Top Foxes, invite,
// "Got a code?", Moon Rangers game points) on the Next.js build (out/).
// Each case loads the OLD page (index.html) and the NEW build with the same
// stubbed Worker, then checks the two say the same thing. The Worker is
// stubbed; nothing leaves the machine.
//
//   npm run build:static && node test/browser/next-feature2.test.mjs

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';
import { createServer } from '../../tools/serve-out.mjs';

let passed = 0;
let failed = 0;
function ok(name, cond, detail) {
  if (cond) { passed++; console.log('  ✓ ' + name); return; }
  failed++;
  console.log('  ✗ ' + name + (detail !== undefined ? ' — got ' + JSON.stringify(detail) : ''));
}
const eq = (name, got, want) => ok(name, got === want, got);

// ── the old page, served as files ─────────────────────────────────────
const ROOT = path.resolve(new URL('../../', import.meta.url).pathname);
const siteFile = (rel) => {
  const atRoot = path.join(ROOT, rel);
  return fs.existsSync(atRoot) ? atRoot : path.join(ROOT, 'public', rel);
};
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const oldServer = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = siteFile(rel === '/' ? 'index.html' : rel);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(0, '127.0.0.1');
const newServer = createServer().listen(0, '127.0.0.1');
await Promise.all([oldServer, newServer].map((s) => new Promise((r) => s.listening ? r() : s.once('listening', r))));
const OLD = 'http://127.0.0.1:' + oldServer.address().port;
const NEW = 'http://127.0.0.1:' + newServer.address().port;

const ME = 'Fox1111111111111111111111111111111111111111';
const PLAYER = {
  points: 1234, total: 1534, pending: 300,
  log: [
    { e: 'visit', t: Date.UTC(2026, 11, 3), p: 10 },
    { e: 'swap', t: Date.UTC(2026, 11, 2), p: 42 },
    { e: '<b>odd</b>', t: Date.UTC(2026, 11, 1), p: 7 },
  ],
};
const BOARD = [
  { wallet: 'Abcd2222222222222222222222222222222222222222', points: 9000 },
  { wallet: 'Wxyz3333333333333333333333333333333333333333', points: 20 },
];
const INVITE = {
  code: 'FOX-AB12', invitedBy: null, sharePct: 10, rangerPct: 20, invited: 6, traded: 2,
  earnedUsd: 2.4, availableUsd: 2.4, claimable: false, claimMinUsd: 5, queuedClaims: [{ usd: 1.5 }],
  refereePoints: 250, refereeMinUsd: 5,
};

/**
 * Opens a page with a stubbed Worker. `signedIn` seeds the same fox_session
 * both versions read. Records every Worker call in `calls`.
 */
async function open(base, path, { signedIn = false, player = PLAYER, board = BOARD, invite = INVITE, game = null, pending = null, bindReply = null, claimReply = null, visitReply = null, visitDelay = 0, flipReplies = [] } = {}) {
  const ctx = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  const errors = [];
  const calls = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(([signed, pend]) => {
    if (signed) localStorage.setItem('fox_session', JSON.stringify({ token: 'tok', expires: Date.now() + 3600e3, wallet: 'Fox1111111111111111111111111111111111111111' }));
    if (pend) localStorage.setItem('fox_invite_code', pend);
  }, [signedIn, pending]);
  await page.route((url) => !/^http:\/\/127\.0\.0\.1/.test(url.href), (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (!/workers\.dev$/.test(url.hostname)) return route.abort();
    calls.push({ path: url.pathname, method: req.method(), body: req.postData() ? JSON.parse(req.postData()) : null, auth: req.headers()['authorization'] || '' });
    let body = {};
    let status = 200;
    const p = url.pathname;
    if (p === '/api/me') body = signedIn ? { player } : { error: 'no' };
    if (p === '/api/leaderboard') body = { players: board };
    if (p === '/api/invite') body = invite || { error: 'none' };
    if (p === '/api/invite/bind') body = bindReply || { ok: true, note: 'Code accepted — welcome.' };
    if (p === '/api/invite/claim') body = claimReply || { claimed: 5 };
    if (p === '/api/game/pending') body = game || { totals: {} };
    if (p === '/api/visit') {
      body = visitReply || { player: { ...player, points: player.points + 10, total: (player.total ?? player.points) + 10, dailyAvailable: false,
        log: [{ e: 'visit', t: Date.UTC(2026, 11, 9), p: 10 }, ...(player.log || [])] } };
      if (visitDelay) return new Promise((r) => setTimeout(r, visitDelay)).then(() => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) }));
    }
    if (p === '/api/flip') body = flipReplies.shift() || { error: 'no reply set' };
    if (p === '/api/game/pending/claim') body = { claimed: 40, holderBoost: 1.25, totals: { earned: 0, claimed: 40, approved: 0 } };
    if (p === '/api/site') body = { site: null };
    if (p === '/api/banner/live') body = { slot: null };
    return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  });
  await page.goto(base + path);
  return { page, errors, calls, close: () => ctx.close() };
}

// What a visitor reads in each part of the tab ('' when it is hidden).
const READ = ['#lb-total', '#lb-rank-note', '#daily-claim', '#gp-card', '#iv-card', '#iv-enter-card', '#lb-table', '#lb-log', '.lb-chain-note', '#cf-card'];
async function readTab(page) {
  await page.waitForFunction(() => !document.querySelector('#lb-table')?.textContent.includes('Loading'));
  await page.waitForTimeout(300); // invite and game cards arrive a moment after
  const out = {};
  for (const sel of READ) {
    // innerText of a hidden element is its raw text, so hidden reads as ''.
    out[sel] = await page.$eval(sel, (el) => el.checkVisibility() ? el.innerText.replace(/\s+/g, ' ').trim() : '');
  }
  // "How to earn" is the card whose title says so.
  out.earn = await page.$$eval('#panel-leaderboard .lb-card', (els) => {
    const c = els.find((e) => e.querySelector('.lb-title')?.textContent.trim() === 'How to earn');
    return c ? c.innerText.replace(/\s+/g, ' ').trim() : '';
  });
  out.inviteLink = await page.$eval('#iv-link', (el) => el.value.replace(/^https?:\/\/[^/]+/, ''));
  return out;
}

async function compare(label, opts) {
  const a = await open(OLD, '/#leaderboard', opts);
  const b = await open(NEW, '/#leaderboard', opts);
  await b.page.waitForSelector('#panel-leaderboard.active');
  const oldTab = await readTab(a.page);
  const newTab = await readTab(b.page);
  // Decided 2026-12-11: signed out, the new page shows no balance at all where
  // the old one showed a 0 (checked on its own below).
  const differs = opts.signedIn ? [] : ['#lb-total'];
  for (const k of Object.keys(oldTab)) {
    if (differs.includes(k)) continue;
    eq(label + ': ' + k + ' reads the same as the old page', newTab[k], oldTab[k]);
  }
  eq(label + ': no page errors', b.errors.join(' | '), '');
  await a.close();
  return b;
}

const browser = await chromium.launch();
try {
  console.log('signed out');
  {
    const b = await compare('signed out', {});
    const t = await readTab(b.page);
    eq('no balance is shown before signing in, not even a 0', t['#lb-total'], '');
    eq('the number is hidden, label and all',
      await b.page.evaluate(() => document.getElementById('lb-total').hidden && document.querySelector('.lb-points-label').hidden), true);
    ok('asks to connect a wallet', /Connect a wallet to start earning Fox Points/.test(t['#lb-rank-note']), t['#lb-rank-note']);
    eq('invite and code cards hidden', t['#iv-card'] + t['#iv-enter-card'] + t['#gp-card'], '');
    ok('the board lists both foxes', (await b.page.locator('#lb-table .lb-table-row').count()) === 2);
    ok('the earn list has 8 rows, Gacha marked SOON', (await b.page.locator('.lb-earn-row').count()) === 8 &&
      (await b.page.textContent('.lb-earn-row.soon .lb-soon-chip')) === 'SOON');
    eq('the game row links to the game', await b.page.getAttribute('a.lb-earn-row--link', 'href'), '/games/moon-rangers/');
    ok('no signed-in calls are made', !b.calls.some((c) => /^\/api\/(me|invite|game)/.test(c.path)), b.calls.map((c) => c.path));
    await b.close();
  }

  console.log('signed in');
  {
    const game = { holderBoost: 1.25, totals: { earned: 120, claimed: 30, approved: 500, rejected: 0 } };
    const b = await compare('signed in', { signedIn: true, game });
    const t = await readTab(b.page);
    eq('balance includes accruing points', t['#lb-total'], (1534).toLocaleString());
    ok('says how much is still accruing', /Includes 300 still accruing/.test(t['#lb-rank-note']), t['#lb-rank-note']);
    ok('an unknown event type is shown as text, not markup', t['#lb-log'].includes('<b>odd</b>'), t['#lb-log']);
    ok('the viewer is on the board as "You"', /You ← you/.test(t['#lb-table']), t['#lb-table']);
    ok('the session token is sent', b.calls.filter((c) => c.path === '/api/invite').every((c) => c.auth === 'Bearer tok'));
    ok('invite link carries the code', (await b.page.inputValue('#iv-link')).endsWith('/?r=FOX-AB12'));
    ok('claim is disabled under the minimum', await b.page.isDisabled('#iv-claim-btn'));

    await b.page.click('#iv-copy');
    await b.page.waitForFunction(() => document.querySelector('#iv-msg')?.textContent);
    eq('copy says so', await b.page.textContent('#iv-msg'), 'Link copied.');
    ok('the clipboard has the link', (await b.page.evaluate(() => navigator.clipboard.readText())).endsWith('/?r=FOX-AB12'));

    await b.page.click('#gp-claim');
    await b.page.waitForFunction(() => document.querySelector('#gp-msg')?.textContent);
    eq('game claim reports review', await b.page.textContent('#gp-msg'), 'Claimed — your points are in review and will be added once approved.');
    ok('game claim posted once', b.calls.filter((c) => c.path === '/api/game/pending/claim' && c.method === 'POST').length === 1);
    ok('the claim button goes once nothing is left', await b.page.isHidden('#gp-claim'));
    await b.close();
  }

  console.log('game points card hidden when there is nothing');
  {
    await compare('nothing from the game', { signedIn: true, game: { totals: { earned: 0, claimed: 0, approved: 0 } } }).then((b) => b.close());
  }

  console.log('claimable invite earnings');
  {
    const invite = { ...INVITE, claimable: true, availableUsd: 6.25, queuedClaims: [] };
    const b = await compare('claimable', { signedIn: true, invite, claimReply: { claimed: 6.25 } });
    eq('button offers the amount', (await b.page.textContent('#iv-claim-btn')).trim(), 'Claim $6.25');
    await b.page.click('#iv-claim-btn');
    await b.page.waitForFunction(() => /queued/.test(document.querySelector('#iv-msg')?.textContent || ''));
    eq('says it is queued', await b.page.textContent('#iv-msg'), '$6.25 queued — it is paid in USDC by hand, so give it a day or two.');
    ok('claim posted once', b.calls.filter((c) => c.path === '/api/invite/claim' && c.method === 'POST').length === 1);
    await b.close();
  }

  console.log('a refused claim');
  {
    const invite = { ...INVITE, claimable: true, availableUsd: 6.25, queuedClaims: [] };
    const b = await open(NEW, '/#leaderboard', { signedIn: true, invite, claimReply: { error: 'Not yet.' } });
    await b.page.waitForSelector('#iv-claim-btn:not([disabled])');
    await b.page.click('#iv-claim-btn');
    await b.page.waitForFunction(() => document.querySelector('#iv-msg')?.textContent === 'Not yet.');
    eq('the message is marked bad', await b.page.getAttribute('#iv-msg', 'class'), 'plushie-note bad');
    ok('the button works again', !(await b.page.isDisabled('#iv-claim-btn')));
    await b.close();
  }

  console.log('"Got a code?"');
  {
    const b = await open(NEW, '/#leaderboard', { signedIn: true });
    await b.page.waitForSelector('#iv-enter-card:not([hidden])');
    await b.page.click('#iv-enter-card .iv-copy');
    eq('an empty code is refused here', await b.page.textContent('#iv-enter-msg'), 'Put a code in first.');
    ok('…without asking the Worker', !b.calls.some((c) => c.path === '/api/invite/bind'));
    await b.page.fill('#iv-code', 'fox-zz99');
    await b.page.click('#iv-enter-card .iv-copy');
    await b.page.waitForFunction(() => /welcome/.test(document.querySelector('#iv-enter-msg')?.textContent || ''));
    const bind = b.calls.find((c) => c.path === '/api/invite/bind');
    eq('the code is sent upper-cased', bind && bind.body.code, 'FOX-ZZ99');
    eq('the Worker\'s note is shown', await b.page.textContent('#iv-enter-msg'), 'Code accepted — welcome.');
    ok('invite reloaded after', b.calls.filter((c) => c.path === '/api/invite').length >= 2);
    await b.close();
  }
  {
    const b = await open(NEW, '/#leaderboard', { signedIn: true, bindReply: { error: 'That is your own code.' } });
    await b.page.waitForSelector('#iv-enter-card:not([hidden])');
    await b.page.fill('#iv-code', 'FOX-AB12');
    await b.page.click('#iv-enter-card .iv-copy');
    await b.page.waitForFunction(() => document.querySelector('#iv-enter-msg')?.textContent === 'That is your own code.');
    eq('a refused code is shown as bad', await b.page.getAttribute('#iv-enter-msg', 'class'), 'plushie-note bad');
    await b.close();
  }

  console.log('already invited');
  {
    await compare('invited', { signedIn: true, invite: { ...INVITE, invitedBy: 'Someone' } }).then((b) => b.close());
  }

  console.log('arriving on a shared link (?r=)');
  {
    const b = await open(NEW, '/?r=fox-q7w8', {});
    await b.page.waitForSelector('#panel-links.active');
    eq('the code is kept for later', await b.page.evaluate(() => localStorage.getItem('fox_invite_code')), 'FOX-Q7W8');
    eq('and taken out of the address bar', new URL(b.page.url()).search, '');
    await b.close();
  }
  {
    // Signed in with a code waiting: it is bound once, then forgotten.
    const b = await open(NEW, '/#leaderboard', { signedIn: true, pending: 'FOX-Q7W8' });
    await b.page.waitForSelector('#iv-card:not([hidden])');
    const binds = b.calls.filter((c) => c.path === '/api/invite/bind');
    eq('bound once with the waiting code', binds.map((c) => c.body.code).join(','), 'FOX-Q7W8');
    eq('then forgotten', await b.page.evaluate(() => localStorage.getItem('fox_invite_code')), null);
    await b.close();
  }

  console.log('a board too small to open');
  {
    await compare('one fox', { board: [BOARD[0]] }).then((b) => b.close());
    await compare('empty board, signed out', { board: [] }).then((b) => b.close());
    await compare('empty board, signed in', { signedIn: true, board: [] }).then((b) => b.close());
  }

  console.log('a session the Worker no longer accepts');
  {
    const b = await open(NEW, '/#leaderboard', { signedIn: true });
    await b.page.route(/workers\.dev\/api\/me/, (r) => r.fulfill({ status: 401, contentType: 'application/json', body: '{}' }));
    await b.page.reload();
    await b.page.waitForFunction(() => !localStorage.getItem('fox_session'));
    await b.page.waitForTimeout(300);
    eq('back to signed out', (await b.page.innerText('#lb-rank-note')).trim(), 'Connect a wallet to start earning Fox Points.');
    ok('invite card hidden', await b.page.isHidden('#iv-card'));
    await b.close();
  }

  console.log('daily claim (feature 3)');
  {
    // Already claimed today, and a custom amount: both versions say the same.
    await compare('claimed today', { signedIn: true, player: { ...PLAYER, dailyAvailable: false } }).then((b) => b.close());
    await compare('custom amount', { signedIn: true, player: { ...PLAYER, dailyAmount: 25 } }).then((b) => b.close());

    // Click it on both, slowly, and compare each step.
    const read = async (page) => ({
      text: (await page.textContent('#daily-claim')).trim(), disabled: await page.isDisabled('#daily-claim'),
      total: (await page.textContent('#lb-total')).trim(), log: (await page.innerText('#lb-log')).replace(/\s+/g, ' ').trim(),
      board: (await page.innerText('#lb-table')).replace(/\s+/g, ' ').trim(),
    });
    const seen = {};
    for (const [who, base] of [['old', OLD], ['new', NEW]]) {
      const b = await open(base, '/#leaderboard', { signedIn: true, visitDelay: 600 });
      await b.page.waitForFunction(() => /Claim 10 daily points/.test(document.querySelector('#daily-claim')?.textContent || ''));
      seen[who] = { before: await read(b.page) };
      await b.page.click('#daily-claim');
      await b.page.waitForFunction(() => /Claiming/.test(document.querySelector('#daily-claim')?.textContent || ''));
      seen[who].during = await read(b.page);
      await b.page.waitForFunction(() => /back tomorrow/.test(document.querySelector('#daily-claim')?.textContent || ''));
      await b.page.waitForTimeout(300);
      seen[who].after = await read(b.page);
      seen[who].posts = b.calls.filter((c) => c.path === '/api/visit').map((c) => c.method + ' ' + c.auth);
      seen[who].errors = b.errors.join(' | ');
      await b.close();
    }
    for (const step of ['before', 'during', 'after']) {
      for (const k of Object.keys(seen.old[step])) eq('claim ' + step + ': ' + k + ' same as old', JSON.stringify(seen.new[step][k]), JSON.stringify(seen.old[step][k]));
    }
    eq('before: offers the claim', seen.new.before.text, 'Claim 10 daily points');
    ok('during: disabled while asking', seen.new.during.disabled);
    eq('after: balance went up by 10', seen.new.after.total, (1544).toLocaleString());
    ok('after: the claim is in the activity list', seen.new.after.log.startsWith('Daily points 👋'), seen.new.after.log);
    ok('after: disabled until tomorrow', seen.new.after.disabled);
    eq('one POST with the session', seen.new.posts.join(','), 'POST Bearer tok');
    eq('same request as the old page', seen.new.posts.join(','), seen.old.posts.join(','));
    eq('no page errors', seen.new.errors, '');
  }
  {
    // The Worker refuses: the button comes back, nothing changes.
    const b = await open(NEW, '/#leaderboard', { signedIn: true, visitReply: { error: 'Too many requests' } });
    await b.page.waitForFunction(() => /Claim 10/.test(document.querySelector('#daily-claim')?.textContent || ''));
    await b.page.click('#daily-claim');
    await b.page.waitForTimeout(400);
    eq('a refused claim leaves the button ready', (await b.page.textContent('#daily-claim')).trim(), 'Claim 10 daily points');
    eq('…and the balance unchanged', (await b.page.textContent('#lb-total')).trim(), (1534).toLocaleString());
    await b.close();
  }
  {
    const b = await open(NEW, '/#leaderboard', {});
    await b.page.waitForSelector('#panel-leaderboard.active');
    ok('signed out: the button cannot be pressed', await b.page.isDisabled('#daily-claim'));
    await b.page.click('#daily-claim', { force: true });
    await b.page.waitForTimeout(200);
    ok('…and pressing it asks nothing', !b.calls.some((c) => c.path === '/api/visit'));
    await b.close();
  }

  console.log('points flip (feature 4)');
  {
    const win = (pl, n) => ({ won: true, result: 'tails', player: { ...pl, total: pl.total + n, points: pl.points + n } });
    const lose = (pl, n) => ({ won: false, result: 'heads', player: { ...pl, total: pl.total - n, points: pl.points - n } });
    const p1 = { ...PLAYER, total: 120, points: 120, pending: 0 };
    const replies = () => [win(p1, 50), lose({ ...p1, total: 170, points: 170 }, 50), { error: 'Slow down a little.' }, lose({ ...p1, total: 120, points: 120 }, 100)];
    const read = async (page) => ({
      coin: (await page.textContent('#cf-coin')).trim(),
      out: (await page.textContent('#cf-outcome')).trim(), outCls: await page.getAttribute('#cf-outcome', 'class'),
      go: (await page.textContent('#cf-go')).trim(), goOff: await page.isDisabled('#cf-go'),
      wagers: await page.$$eval('#cf-wagers .cf-wager', (els) => els.map((e) => e.textContent + (e.disabled ? '-' : '') + (e.classList.contains('on') ? '*' : '')).join(' ')),
      sides: await page.$$eval('.cf-side', (els) => els.map((e) => e.textContent + (e.classList.contains('on') ? '*' : '')).join(' ')),
      total: (await page.textContent('#lb-total')).trim(),
    });
    const seen = {};
    for (const [who, base] of [['old', OLD], ['new', NEW]]) {
      const b = await open(base, '/#leaderboard', { signedIn: true, player: p1, flipReplies: replies() });
      await b.page.waitForSelector('#cf-card:not([hidden]) .cf-wager');
      const steps = [await read(b.page)];
      await b.page.click('#cf-tails');
      await b.page.click('#cf-wagers .cf-wager:nth-child(2)');
      steps.push(await read(b.page));
      await b.page.click('#cf-go');
      await b.page.waitForFunction(() => /Flipping/.test(document.querySelector('#cf-go').textContent));
      steps.push(await read(b.page));
      await b.page.waitForFunction(() => /won/.test(document.querySelector('#cf-outcome').textContent));
      await b.page.waitForTimeout(200);
      steps.push(await read(b.page));
      await b.page.click('#cf-go');
      await b.page.waitForFunction(() => /lost/.test(document.querySelector('#cf-outcome').textContent));
      await b.page.waitForTimeout(200);
      steps.push(await read(b.page));
      await b.page.click('#cf-wagers .cf-wager:nth-child(1)');
      await b.page.click('#cf-go');
      await b.page.waitForFunction(() => /Slow down/.test(document.querySelector('#cf-outcome').textContent));
      steps.push(await read(b.page));
      // A loss that leaves too little for the same wager: the old page replaces
      // "you lost" with the not-enough note at once. Kept as it was.
      await b.page.click('#cf-wagers .cf-wager:nth-child(3)');
      await b.page.click('#cf-go');
      await b.page.waitForFunction(() => /Flipping/.test(document.querySelector('#cf-go').textContent));
      await b.page.waitForFunction(() => !/Flipping/.test(document.querySelector('#cf-go').textContent));
      await b.page.waitForTimeout(200);
      steps.push(await read(b.page));
      seen[who] = { steps, posts: b.calls.filter((c) => c.path === '/api/flip').map((c) => JSON.stringify(c.body)), errors: b.errors.join(' | ') };
      await b.close();
    }
    const names = ['first look', 'tails + 50 picked', 'while flipping', 'after a win', 'after a loss', 'after a refusal', 'after a loss below the wager'];
    seen.old.steps.forEach((st, i) => {
      for (const k of Object.keys(st)) {
        // Fixed on purpose: the old page left the button saying "Flip 10" after
        // 50 was picked, while the flip it sent was for 50.
        if (i === 1 && k === 'go') {
          eq('old bug kept out: the button names the wager picked', seen.new.steps[i][k], 'Flip 50');
          eq('(the old page said)', st[k], 'Flip 10');
          continue;
        }
        eq('flip ' + names[i] + ': ' + k + ' same as old', seen.new.steps[i][k], st[k]);
      }
    });
    eq('the flips sent the same requests', seen.new.posts.join(' '), seen.old.posts.join(' '));
    eq('…which were', seen.new.posts.join(' '), '{"wager":50,"call":"tails"} {"wager":50,"call":"tails"} {"wager":10,"call":"tails"} {"wager":100,"call":"tails"}');
    ok('wagers over the balance cannot be picked', seen.new.steps[0].wagers === '10* 50 100 500- 1,000-', seen.new.steps[0].wagers);
    eq('a win reads', seen.new.steps[3].out, 'It was tails — you won 50!');
    eq('a loss reads', seen.new.steps[4].out, 'It was heads — you lost 50.');
    eq('no page errors', seen.new.errors, '');
  }
  {
    // Too poor for the smallest wager.
    await compare('flip, 5 points', { signedIn: true, player: { ...PLAYER, total: 5, points: 5, pending: 0 } }).then(async (b) => {
      ok('flip is disabled', await b.page.isDisabled('#cf-go'));
      eq('and says why', (await b.page.textContent('#cf-outcome')).trim(), 'Not enough points for that wager.');
      await b.close();
    });
    // Plenty of points, but nearly all of them bought.
    await compare('flip, 5,000 bought and 60 earned', { signedIn: true, player: { ...PLAYER, total: 5060, points: 5060, bought: 5000, pending: 0 } }).then(async (b) => {
      const w = await b.page.$$eval('#cf-wagers .cf-wager', (els) => els.map((e) => e.textContent + (e.disabled ? '-' : '')).join(' '));
      eq('only the earned points can be picked', w, '10 50 100- 500- 1,000-');
      await b.close();
    });
    await compare('flip, bought points only', { signedIn: true, player: { ...PLAYER, total: 5000, points: 5000, bought: 5000, pending: 0 } }).then(async (b) => {
      ok('flip is disabled', await b.page.isDisabled('#cf-go'));
      eq('and says it needs earned points', (await b.page.textContent('#cf-outcome')).trim(), 'Not enough earned points for that wager.');
      await b.close();
    });
  }
} finally {
  await browser.close();
  oldServer.close();
  newServer.close();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
