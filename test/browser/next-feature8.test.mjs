// Feature 8 (Moon Rangers tab): collection stats and charts, recent sales,
// taking part, explore with trait filters, wallet lookup, quarterly missions,
// the Ranger picker and the stake card. Checked against the answers saved in reference/, same stubs.
//
//   npm run build:static && node test/browser/next-feature8.test.mjs

import { start, open, connect, compare, text, ok, eq, done, WALLET } from './next-harness.mjs';
import { reference } from './reference.mjs';

const env = await start();
const NOW = Date.now();
const DAY = 86400000;

const MINTS = ['Mint1111111111111111111111111111111111111111', 'Mint2222222222222222222222222222222222222222', 'Mint3333333333333333333333333333333333333333'];

const ANALYTICS = {
  holders: {
    // Read per request, mid-way through minute 5: a fixed time drifted into "6 min ago" between
    // the old page and the new one once the suite had been running for a while.
    total: 1234, supply: 2500, avg: 2.0261, get updatedAt() { return Date.now() - 5.5 * 60000; },
    whales: 12, mid: 80, small: 900, top10Pct: 18.4,
    history: Array.from({ length: 12 }, (_, i) => ({ n: 1200 + i * 3 - (i % 3) })),
  },
  floor: {
    sol: 0.42, change24h: -3.5, change7d: 12, listed: 140, volume7d: 23.456e9, collectingSince: NOW - 20 * DAY,
    history: Array.from({ length: 9 }, (_, i) => ({ sol: 0.3 + (i % 4) * 0.05 })),
  },
  collection: { minted: 3000, burned: 500, alive: 2500, named: 77 },
  participation: { rangersStaked: 321, shareOfHolders: 9, stakingWallets: 40, top: [
    { wallet: 'AAAAbbbbccccddddeeeeffffgggghhhhiiiijjjjkkkk', rangers: 40 },
    { wallet: 'ZZZZyyyyxxxxwwwwvvvvuuuuttttssssrrrrqqqqpppp', rangers: 12 },
    { wallet: '<b>x</b>yyxxxxwwwwvvvvuuuuttttssssrrrrqqqqpppp', rangers: 3 },
  ] },
};

const COLORS = ['Red', 'Blue', 'Gold'];
const COLLECTION = {
  total: 60,
  traits: {
    Background: { Red: 30, Blue: 25, Gold: 5 },
    Hat: { Cap: 40, '<i>Crown</i>': 20 },
    Rank: Object.fromEntries(Array.from({ length: 60 }, (_, i) => ['r' + i, 1])),
  },
  rangers: Array.from({ length: 60 }, (_, i) => ({
    mint: 'R' + String(i).padStart(43, '0'),
    name: i === 55 ? '' : 'Ranger #' + i,
    rank: 60 - i,
    image: i === 3 ? '' : 'http://127.0.0.1:1/missing-' + i + '.png',
    traits: { Background: i < 5 ? 'Gold' : COLORS[i % 2], Hat: i % 3 ? 'Cap' : '<i>Crown</i>', Rank: 'r' + i },
  })),
};

const SALES = { sales: [
  { name: 'Ranger #1', mint: MINTS[0], sol: 0.5, ts: NOW - 3 * 3600000 },
  { mint: MINTS[1], sol: 1.25, ts: NOW - 2 * DAY },
] };

const publicWorker = (over = {}) => (p, url) => {
  if (p in over) return over[p];
  if (p === '/api/analytics') return ANALYTICS;
  if (p === '/api/collection') return COLLECTION;
  if (p === '/api/collection/sales') return SALES;
  if (p === '/api/analytics/wallet') {
    const a = url.searchParams.get('address');
    if (a === 'none') return { holds: 0 };
    if (a === 'bad') return { error: 'Not a valid address.' };
    if (a === 'one') return { holds: 1, rank: 900, ofHolders: 1234, staked: 0 };
    return { holds: 5, rank: 12, ofHolders: 1234, staked: 3 };
  }
};

const SEL = ['#moon-sub', '#moon-connect-btn', '#moon-picker', '#rg-selall', '#rg-cost', '#moon-stake-card', '#moon-stake-status', '#moon-stake-earned',
  '#moon-stake-rate', '#moon-stake-btn', '#moon-claim-wrap', '.moon-perks', '#moon-teaser', '#mission-card', '#an-wrap', '#an-stamp', '#an-holders', '#an-supply',
  '#an-floor', '#an-floor-delta', '#an-avg', '#an-story', '#an-legend', '#an-market', '#an-sales-panel', '#an-spark-title', '#an-spark-note', '#an-hold-panel',
  '#an-hold-title', '#an-hold-note', '#an-part-sub', '#an-stakers', '#an-explore-panel', '#an-explore-count', '#an-explore-more', '#an-detail', '#an-result',
  '#moon-note', '#moon-devnet'];

const readMoon = async (page) => {
  await page.waitForSelector('#panel-moon.active');
  await page.waitForTimeout(900);
  const out = {};
  // when a broken test image gives up is timing, not behaviour
  for (const s of SEL) out[s] = (await text(page, s)).replace(/art lost ?/g, '');
  Object.assign(out, await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const path = (s) => [...document.querySelectorAll(s + ' path')].map((p) => p.getAttribute('d')).join(' | ');
    return {
      segs: ['#an-seg-w', '#an-seg-m', '#an-seg-s'].map((s) => q(s).style.width + '/' + (q(s).style.minWidth || '')).join(' '),
      delta: q('#an-floor-delta').className,
      spark: path('#an-spark') + ' ' + (q('#an-spark').style.display || ''),
      sparkDot: [...document.querySelectorAll('#an-spark circle, #an-hold-spark circle')].map((c) => c.getAttribute('cx') + ',' + c.getAttribute('cy') + ',' + c.getAttribute('fill')).join(' '),
      hold: path('#an-hold-spark'),
      grid: [...document.querySelectorAll('#an-explore-grid .an-rgr')].map((e) => e.dataset.mint + ':' + e.className).join(' '),
      filters: [...document.querySelectorAll('#an-filters select')].map((s) => s.dataset.trait + '=' + [...s.options].map((o) => o.value + '/' + o.text).join(',')).join(' ; '),
      rg: [...document.querySelectorAll('#rg-grid .rg-card')].map((e) => e.dataset.mint + ':' + e.className + ':' + e.innerText.replace(/\s+/g, ' ').trim()).join(' | '),
      stakeBtn: (() => { const b = q('#moon-stake-btn'); return [b.disabled, b.style.opacity, b.style.cursor].join(','); })(),
      barFill: q('#mission-bar-fill') ? q('#mission-bar-fill').style.width : '',
      missionBar: q('#mission-bar') ? q('#mission-bar').hidden : '',
      rewards: [...document.querySelectorAll('.mission-claim')].map((b) => b.textContent + (b.disabled ? ' (off)' : '')).join(' '),
    };
  }));
  return out;
};

try {
  console.log('collection analytics, signed out');
  {
    const { b } = await compare(env, 'public', '/#moon', { worker: publicWorker() }, readMoon);
    eq('public: holders shown', await text(b.page, '#an-holders'), '1,234');
    eq('public: markup in a wallet is shown as text', (await text(b.page, '#an-stakers')).includes('<b>'), true);
    ok('public: both charts drawn', (await b.page.$$('#an-spark path')).length === 2 && (await b.page.$$('#an-hold-spark path')).length === 2);
    await b.close();
  }

  for (const [label, a] of [
    ['floor without history', { ...ANALYTICS, floor: { ...ANALYTICS.floor, history: [{ sol: 1 }], change24h: null, listed: 0, volume7d: 0 } }],
    ['floor up, big volume, long history', { ...ANALYTICS, holders: { ...ANALYTICS.holders, history: Array.from({ length: 70 }, () => ({ n: 5 })) },
      floor: { ...ANALYTICS.floor, change24h: 4, change7d: null, volume7d: 140e9, history: Array.from({ length: 64 }, (_, i) => ({ sol: i / 10 })) } }],
    ['floor flat, no holders yet', { floor: { ...ANALYTICS.floor, change24h: 0, collectingSince: null, history: [] } }],
    ['holders only, one staker', { holders: { ...ANALYTICS.holders, history: [], whales: 0 }, participation: { rangersStaked: 2, stakingWallets: 1, shareOfHolders: null, top: [{ wallet: 'W'.repeat(44), rangers: 2 }] } }],
    ['nobody staking, story inconsistent', { ...ANALYTICS, collection: { minted: 10, burned: 0, alive: 20 }, participation: {} }],
    ['nothing to show', { holders: null, floor: null }],
  ]) {
    const { b } = await compare(env, label, '/#moon', { worker: publicWorker({ '/api/analytics': a, '/api/collection/sales': { sales: [] } }) }, readMoon);
    await b.close();
  }

  console.log('analytics unreachable, collection empty');
  {
    const { b } = await compare(env, 'down', '/#moon', { worker: publicWorker({ '/api/analytics': { status: 500, body: {} }, '/api/collection': { rangers: [] } }) }, readMoon);
    eq('down: the stats stay hidden', await text(b.page, '#an-wrap'), '');
    await b.close();
  }

  console.log('explore: filters, show more, a Ranger, clear');
  {
    const steps = async (page) => {
      const r = [];
      await page.waitForSelector('#an-explore-panel:not([hidden])');
      await page.waitForTimeout(300);
      const snap = async (tag) => r.push(tag + ' ' + JSON.stringify({
        count: await text(page, '#an-explore-count'),
        more: await text(page, '#an-explore-more'),
        grid: await page.$$eval('#an-explore-grid > *', (els) => els.map((e) => e.className + ':' + e.innerText.replace('art lost', '').replace(/\s+/g, ' ').trim()).join(' | ')),
        detail: await text(page, '#an-detail'),
        link: await page.$eval('#an-detail a', (a) => (a.checkVisibility() ? a.href + ' ' + a.target + ' ' + a.rel : '')).catch(() => ''),
        sel: await page.$$eval('#an-filters select', (s) => s.map((x) => x.value).join(',')),
      }));
      await snap('start');
      await page.click('#an-explore-more');
      await snap('more');
      await page.click('#an-explore-more');
      await snap('all');
      await page.selectOption('#an-filters select[data-trait="Background"]', 'Gold');
      await snap('gold');
      await page.selectOption('#an-filters select[data-trait="Hat"]', '<i>Crown</i>');
      await snap('gold+crown');
      await page.click('#an-explore-grid .an-rgr >> nth=0');
      await page.waitForTimeout(200);
      await snap('picked');
      await page.selectOption('#an-filters select[data-trait="Background"]', 'Red');
      await snap('none match');
      await page.click('#an-explore-reset');
      await snap('cleared');
      await page.click('#an-explore-grid .an-rgr[data-mint="' + COLLECTION.rangers[55].mint + '"]');
      await snap('unnamed');
      return r;
    };
    const seen = {};
    {
      const b = await open(env, env.NEW, '/#moon', { worker: publicWorker() });
      seen.new = await steps(b.page);
      seen.newFetches = b.calls.filter((c) => c.path === '/api/collection').length;
      await b.page.waitForTimeout(500);
      eq('explore: lost art says so', await b.page.$$eval('.an-rgr-missing', (e) => e.length > 0 && e[0].textContent), 'art lost');
      eq('explore: no page errors', b.errors.join(' | '), '');
      await b.close();
    }
    seen.saved = reference('explore', seen.new);
    for (let i = 0; i < seen.saved.length; i++) if (!eq('explore: step ' + seen.saved[i].split(' ')[0] + ' as saved', seen.new[i], seen.saved[i]) && process.env.SHOW) console.log('     saved:', seen.saved[i]);
    // the old page asked twice when opened straight on #moon (two loaders racing)
    eq('explore: fetched once', seen.newFetches, 1);
  }

  console.log('wallet lookup');
  {
    const seen = {};
    {
      const b = await open(env, env.NEW, '/#moon', { worker: publicWorker() });
      await b.page.waitForSelector('#an-wrap:not([hidden])');
      const r = [];
      for (const v of ['', 'none', 'one', 'bad', 'Holder5']) {
        await b.page.fill('#an-addr', v);
        await b.page.click('.an-look button');
        await b.page.waitForTimeout(300);
        r.push(await text(b.page, '#an-result'));
      }
      seen.new = r;
      await b.close();
    }
    seen.saved = reference('wallet lookup', seen.new);
    eq('lookup: every answer as saved', JSON.stringify(seen.new), JSON.stringify(seen.saved));
    eq('lookup: a holder', seen.new[4], 'Holds 5 Rangers · ranked #12 of 1234 holders · 3 staked');
  }

  console.log('wallet connected: ranger check, picker, missions, stake card');
  const das = (n) => (m) => (m === 'searchAssets' ? { total: n, items: [] } : null);
  const signedWorker = (over = {}) => {
    const pub = publicWorker();
    return (p, url, body, method) => {
      if (p in over) return typeof over[p] === 'function' ? over[p](body, method) : over[p];
      if (p === '/api/rangers') return { verified: true, rangers: MINTS.map((m, i) => ({ mint: m, name: 'Ranger ' + (i + 1), image: '' })), staked: [MINTS[2]], stakedAt: { [MINTS[2]]: NOW - 3 * DAY - 1000 }, feeLamports: 0 };
      if (p === '/api/mission') return { standing: { label: 'Season 1', status: 'active', starts: NOW - 30 * DAY, ends: NOW + 60 * DAY, daysLeft: 60, prize: null, tickets: 1234, multiplier: 2, missionDays: 90, rangers: 1, streak: 1, projectedTickets: 180 }, field: { rangers: 321 }, rewards: [{ id: 1, kind: 'points', amount: 5000, mission_id: 'Q4-2026', claimed: false }, { id: 2, kind: 'code', detail: '30% off', mission_id: 'Q4-2026', claimed: true }] };
      if (p === '/api/me') return { player: { points: 500, total: 500, log: [], stake: { staked: true, since: NOW - 2 * DAY, count: 1, accrued: 200 } } };
      return pub(p, url);
    };
  };
  const readConnected = async (page, b) => {
    await page.waitForSelector('#panel-moon.active');
    await connect(page);
    await page.waitForFunction(() => /verified|No Moon|couldn/.test(document.querySelector('#moon-sub').textContent), null, { timeout: 8000 }).catch(() => {});
    return readMoon(page, b);
  };
  for (const [label, n, over] of [
    ['holder, one staked, mission live', 3, {}],
    ['holder, nothing staked, mission upcoming', 2, {
      '/api/me': { player: { points: 0, total: 0, log: [], stake: { staked: false, since: 0, count: 0, accrued: 0 } } },
      '/api/rangers': { verified: true, rangers: MINTS.slice(0, 2).map((m, i) => ({ mint: m, name: 'Ranger ' + (i + 1) })), staked: [], stakedAt: {}, feeLamports: 5000000 },
      '/api/mission': { standing: { label: 'Season 1', status: 'upcoming', starts: NOW + 20 * DAY, ends: NOW + 110 * DAY, daysLeft: 110, prize: 'A Seeker phone', tickets: 0, multiplier: 1, missionDays: 90, rangers: 2, streak: 0, projectedTickets: 180 }, rewards: [] },
    }],
    ['not a holder, no mission', 0, { '/api/me': { player: { points: 0, total: 0, log: [] } }, '/api/rangers': { verified: false }, '/api/mission': { standing: null } }],
  ]) {
    const { b } = await compare(env, label, '/#moon', { signedIn: true, wallet: true, rpc: das(n), worker: signedWorker(over) }, readConnected);
    await b.close();
  }

  console.log('ranger check fails');
  {
    const { b } = await compare(env, 'das error', '/#moon', { wallet: true, rpc: () => null, worker: publicWorker() }, readConnected);
    await b.close();
  }

  console.log('picker clicks, stake, unstake, claims');
  {
    const seen = {};
    {
      const dialogs = [];
      const b = await open(env, env.NEW, '/#moon', { signedIn: true, wallet: true, rpc: das(3), worker: signedWorker({
        '/api/stake': (body) => ({ player: { points: 500, total: 500, log: [], stake: { staked: true, since: NOW, count: 1 + body.mints.length, accrued: 0 } } }),
        '/api/unstake': { player: { points: 500, total: 500, log: [], stake: { staked: false, since: 0, count: 0, accrued: 0 } } },
        '/api/claim': { awarded: 0, player: { points: 500, total: 500, log: [], stake: { staked: true, since: NOW, count: 1, accrued: 0 } } },
        '/api/mission/claim': { error: 'Mission not finished yet.' },
      }) });
      b.page.on('dialog', (d) => { dialogs.push(d.message()); void d.accept(); });
      await b.page.waitForSelector('#panel-moon.active');
      await connect(b.page);
      await b.page.waitForSelector('#moon-picker:not([hidden])');
      await b.page.waitForTimeout(500);
      const r = [];
      const snap = async (tag) => r.push(tag + ' ' + JSON.stringify({ cost: await text(b.page, '#rg-cost'), sel: await text(b.page, '#rg-selall'), btn: await text(b.page, '#moon-stake-btn'),
        cards: await b.page.$$eval('#rg-grid .rg-card', (e) => e.map((x) => x.className).join(',')), status: await text(b.page, '#moon-stake-status'), earned: await text(b.page, '#moon-stake-earned') }));
      await snap('start');
      await b.page.click('#rg-grid .rg-card >> nth=0');
      await snap('one off');
      await b.page.click('#rg-selall');
      await snap('select all');
      await b.page.click('#rg-selall');
      await snap('cleared');
      await b.page.click('#rg-grid .rg-card.locked');
      await snap('locked click ignored');
      await b.page.click('#moon-claim-wrap button');
      await b.page.waitForTimeout(400);
      await snap('claimed');
      await b.page.click('#rg-grid .rg-card >> nth=1');
      await b.page.click('#moon-stake-btn');
      await b.page.waitForTimeout(500);
      await snap('staked');
      await b.page.click('#rg-selall').catch(() => {});
      await b.page.click('#rg-selall').catch(() => {});
      await b.page.click('#moon-stake-btn');
      await b.page.waitForTimeout(500);
      await snap('unstaked');
      await b.page.click('.mission-claim:not([disabled])');
      await b.page.waitForTimeout(400);
      seen.new = { r, dialogs, posts: b.calls.filter((c) => c.method === 'POST').map((c) => c.path + ' ' + JSON.stringify(c.body)) };
      await b.close();
    }
    seen.saved = reference('stake and unstake', seen.new);
    // Deliberate fix: the old button kept its first label ("Stake 2 more") after the
    // selection changed, so with nothing picked it read "Stake" but unstaked
    // everything. The new one says what a click will do; everything else matches.
    const noBtn = (x) => x.replace(/"btn":"[^"]*",/, '');
    for (let i = 0; i < seen.saved.r.length; i++) if (!eq('picker: ' + seen.saved.r[i].split(' ')[0] + ' as saved (but the button)', noBtn(seen.new.r[i]), noBtn(seen.saved.r[i])) && process.env.SHOW) console.log('     saved:', seen.saved.r[i]);
    eq('picker: the button follows the selection', seen.new.r.map((x) => JSON.parse(x.slice(x.indexOf('{'))).btn).join(' / '),
      'Stake 2 more / Stake 1 more / Stake 2 more / Unstake all / Unstake all / Unstake all / Stake 2 more / Stake 2 more');
    eq('picker: alerts as saved', JSON.stringify(seen.new.dialogs), JSON.stringify(seen.saved.dialogs));
    eq('picker: requests sent as saved', JSON.stringify(seen.new.posts), JSON.stringify(seen.saved.posts));
    ok('picker: stake sent the picked Ranger', seen.new.posts.some((p) => p.startsWith('/api/stake') && p.includes(MINTS[1])), seen.new.posts);
  }

  console.log('perk buttons switch tabs');
  {
    const b = await open(env, env.NEW, '/#moon', { worker: publicWorker() });
    await b.page.click('.moon-perk button:has-text("Try the swap")');
    eq('perk: swap', await b.page.$eval('#panel-swap', (e) => e.classList.contains('active')), true);
    await b.page.evaluate(() => { location.hash = '#moon'; });
    await b.page.click('.moon-perk button:has-text("See the rates")');
    eq('perk: book', await b.page.$eval('#panel-book', (e) => e.classList.contains('active')), true);
    await b.close();
  }

  console.log('the staking rate, a day after it rose');
  {
    // Midnight UTC on 24 December, for a Ranger staked on the 19th: three of its
    // four days are at the old rate and one at the new. The tests' own clock
    // stops before the change, so this page's is moved on.
    const b = await open(env, env.NEW, '/#moon', {
      signedIn: true, wallet: true, rpc: das(3), worker: signedWorker(),
      init: () => {
        const real = Date.now, ahead = 31 * 3600e3;
        Date.now = () => real() + ahead;
        const s = JSON.parse(localStorage.getItem('fox_session'));
        localStorage.setItem('fox_session', JSON.stringify({ ...s, expires: Date.now() + 3600e3 }));
      },
    });
    await connect(b.page);
    await b.page.waitForSelector('#rg-grid .rg-stat');
    eq('days before the rate rose stay at the old rate', await text(b.page, '#rg-grid .rg-stat'), '4 days · 1,300 pts');
    await b.page.click('#rg-selall'); // every free one starts picked
    eq('one staked Ranger earns the new rate', await text(b.page, '#rg-cost'), '1 staked · earning 1,000 / day');
    await b.page.click('#rg-grid .rg-card >> nth=0');
    ok('and so would one more', (await text(b.page, '#rg-cost')).includes('+1,000 pts/day'), await text(b.page, '#rg-cost'));
    await b.close();
  }
} finally {
  await env.stop();
}
done();
