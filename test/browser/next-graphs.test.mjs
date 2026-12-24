// The charts on Swap and Savings: the price beside the swap, "What's moving"
// and its filters, the savings rate, the bars, and what is folded away. A chart
// that cannot be trusted must not be drawn, and none of it may stop a swap.
//
//   npm run build:static && node test/browser/next-graphs.test.mjs

import { start, open, ok, eq, done } from './next-harness.mjs';

const env = await start();
const NOW = Date.now();
const DAY = 86400000;
const SOL = { mint: 'So11111111111111111111111111111111111111112', symbol: 'SOL', name: 'Solana', decimals: 9, icon: null };
const USDC = { mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', symbol: 'USDC', name: 'USD Coin', decimals: 6, icon: null };
const BONK = { mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', symbol: 'BONK', name: 'Bonk', decimals: 5, icon: null };
const PRICE = { [SOL.mint]: 61, [USDC.mint]: 1, [BONK.mint]: 0.00002 };

const mover = (symbol, h24, vol, o = {}) => ({
  mint: (symbol + '1'.repeat(44)).slice(0, 43), symbol, name: symbol, icon: null, pool: null, price: 0.5,
  change: { '1h': -h24, '6h': 1, '24h': h24 }, volume: { '1h': 10 - vol, '6h': vol, '24h': vol * 1000 },
  liquidity: 2e5, createdAt: NOW - 90 * DAY, ...o,
});
const MOVERS = [
  mover('AAA', 5, 1), mover('BBB', -20, 5, { icon: 'https://broken.test/x.png' }), mover('CCC', 80, 3), mover('DDD', -4, 2),
  mover('NEW', 13000, 9, { createdAt: NOW - DAY }), { ...mover('BONK', 2, 4), mint: BONK.mint },
];

const worker = (o = {}) => (p, url) => {
  const mint = url.searchParams.get('mint');
  if (p === '/api/swap/tokens') return { tokens: [SOL, USDC, BONK] };
  if (p === '/api/swap/prices') return { prices: PRICE };
  if (p === '/api/swap/token') return { token: { ...[SOL, USDC, BONK].find((t) => t.mint === mint), verified: true, warnings: [], price: PRICE[mint], change24h: 1.5, mcap: 1.2e9, liquidity: 4.5e7, holders: 812345 } };
  if (p === '/api/market/movers') return { movers: MOVERS, at: NOW };
  if (p === '/api/market/chart') return o.chart ? o.chart(mint) : chart(mint, PRICE[mint]);
  if (p === '/api/swap/leaderboard') return { top: [], weekEnd: NOW + DAY, prizes: [500, 250, 100], minUsd: 25, lastWeek: [] };
  if (p === '/api/finance/stocks') return { stocks: [], marketOpen: true, at: NOW, minSamples: 1, country: 'US', restricted: true };
  if (p === '/api/reflect/apy') return o.apy || { apy: 4.66, at: NOW, days: 7 };
  if (p === '/api/reflect/rates') return o.rates || { points: Array.from({ length: 29 }, (_, i) => ({ at: NOW - (29 - i) * DAY, rate: 4 + (i % 5) / 2 })) };
  if (p === '/api/finance/yields') return { pools: [{ protocol: 'Kamino', asset: 'USDC', mint: '', apy: 4.56, tvlUsd: 1, url: 'https://kamino.com' }, { protocol: 'Jupiter Lend', asset: 'USDG', mint: '', apy: 6.27, tvlUsd: 1, url: 'https://jup.ag' }] };
};

/** A month of hourly prices ending on the token's own, as the server keeps them. */
const chart = (mint, end) => ({ points: Array.from({ length: 720 }, (_, i) => [Math.floor(NOW / 1000) - (719 - i) * 3600, end * (1 - (719 - i) / 1000)]), at: NOW });

async function swapPage(o = {}) {
  const b = await open(env, env.NEW, '/#swap', { worker: worker(o), ...(o.phone ? { viewport: { width: 390, height: 844 }, phone: true } : {}) });
  await b.page.waitForSelector('#panel-swap.active #mk-trend');
  await b.page.waitForFunction(() => !/Loading the chart/.test(document.querySelector('#sw-token')?.innerText || 'Loading the chart'));
  return b;
}
const names = (page) => page.$$eval('#mk-trend-list .gr-name b', (es) => es.map((e) => e.textContent).join());
const wide = (page) => page.evaluate(() => {
  const out = [...document.querySelectorAll('.gr-card *')].filter((e) => e.getBoundingClientRect().width && e.getBoundingClientRect().right > e.closest('.gr-card').getBoundingClientRect().right + 1);
  return document.documentElement.scrollWidth - innerWidth + out.length;
});

try {
  console.log('the price chart');
  {
    const b = await swapPage();
    const card = () => b.page.$eval('#sw-token', (e) => e.innerText.replace(/\s+/g, ' '));
    ok('buying dollars with SOL charts SOL, the side that moves', /^SOL/.test(await card()) && /\$61\.00/.test(await card()), await card());
    ok('with a line, its low and its high', !!(await b.page.$('#sw-token .gr-big.up')) && /Low \$\d.*High \$61\.00/.test(await card()), await card());
    await b.page.click('[data-range="1W"]');
    await b.page.waitForFunction(() => /7 days ago/.test(document.querySelector('#sw-token').innerText));
    ok('a week falls further back than a day', /Low \$50\./.test(await card()), await card());
    await b.page.click('[data-range="1M"]');
    await b.page.waitForFunction(() => /30 days ago/.test(document.querySelector('#sw-token').innerText));
    const asked = b.calls.filter((c) => c.path === '/api/market/chart');
    eq('all from one answer, asked for by token alone', asked.map((c) => c.search).join(), '?mint=' + SOL.mint);
    await b.page.click('[data-range="1D"]');

    console.log('picking what is moving');
    await b.page.click('.mk-buy[data-mint="' + BONK.mint + '"]');
    await b.page.waitForFunction(() => /^BONK[^]*Holders/.test(document.querySelector('#sw-token').innerText));
    eq('puts it in the swap', await b.page.textContent('#sw-out-token'), 'BONK');
    ok('and the card gives its size too', /Market cap \$1\.2B Liquidity \$45M Holders 812\.3K/.test(await card()), await card());
    eq('no page errors', b.errors.join(), '');
    await b.close();
  }
  {
    const b = await swapPage({ chart: (mint) => chart(mint, PRICE[mint] * 2.5) });
    ok('prices far from the one the swap uses are not drawn', !(await b.page.$('#sw-token svg')) && /No chart for this one/.test(await b.page.textContent('#sw-token')));
    await b.close();
  }
  {
    const b = await swapPage({ chart: () => ({ status: 503, body: { error: 'x' } }) });
    const t = await b.page.textContent('#sw-token');
    ok('no chart still leaves the price', /\$61\.00/.test(t) && /Swapping still works/.test(t), t);
    eq('and no page errors', b.errors.join(), '');
    await b.close();
  }

  console.log('the filters');
  {
    const b = await swapPage();
    eq('top traded, busiest first, nothing new', await names(b.page), 'BBB,BONK,CCC,DDD,AAA');
    await b.page.waitForSelector('.gr-row:first-child .gr-blank');
    ok('an icon that will not load becomes a letter', (await b.page.textContent('.gr-row:first-child .gr-blank')) === 'B');
    await b.page.click('[data-sort="up"]');
    eq('gainers, biggest first, only what is up', await names(b.page), 'CCC,AAA,BONK');
    await b.page.click('[data-sort="down"]');
    eq('down bad, worst first, only what is down', await names(b.page), 'BBB,DDD');
    ok('drawn as falling', (await b.page.$$('#mk-trend-list .gr-spark.down')).length === 2);
    await b.page.click('[data-win="1h"]');
    eq('and by the hour it is the hour\'s own list', await names(b.page), 'CCC,AAA,BONK');
    await b.page.click('[data-win="24h"]');
    await b.page.click('[data-sort="new"]');
    eq('day-old tokens only under New', await names(b.page), 'NEW');
    ok('the warning shows without a tap', /Many of these go to zero/.test(await b.page.$eval('#mk-trend', (e) => e.innerText)));

    console.log('folded away');
    const calls = () => b.calls.filter((c) => c.path === '/api/finance/stocks').length;
    eq('stocks ask for nothing while folded', calls(), 0);
    await b.page.click('#fi-stocks > summary');
    await b.page.waitForSelector('#fi-restricted');
    ok('opened, both eligibility notices are there', await b.page.isVisible('#fi-restricted') && await b.page.isVisible('.fi-eligibility'));
    await b.page.click('#sw-board > summary');
    ok('the board opens', await b.page.isVisible('#sw-board-prizes'));
    await b.close();
  }

  console.log('savings');
  const savings = async (o, phone) => {
    const b = await open(env, env.NEW, '/#savings', { worker: worker(o), ...(phone ? { viewport: { width: 390, height: 844 }, phone: true } : {}) });
    await b.page.waitForSelector('#panel-defi.active #df-rate');
    await b.page.waitForFunction(() => !/Checking/.test(document.querySelector('#df-apy-note').textContent) && document.querySelector('.gr-bar'));
    b.text = await b.page.$eval('#df-rate', (e) => e.innerText.replace(/\s+/g, ' '));
    return b;
  };
  {
    const b = await savings({});
    eq('the rate is the one the server gives', (await b.page.textContent('#df-apy')).trim(), '4.66%');
    ok('and so is every sum made from it', /\$100 for a year \+\$4\.66/.test(b.text) && /\$5,000 for a year \+\$233\.00/.test(b.text) && /stayed at 4\.66%/.test(b.text), b.text);
    ok('with its month drawn', /29 days ago Low 4\.0% · High 6\.0% Yesterday/.test(b.text), b.text);
    await b.page.click('[data-span="1W"]');
    ok('or its week', /7 days ago/.test(await b.page.$eval('#df-rate', (e) => e.innerText)));
    const bars = await b.page.$$eval('.gr-bar', (es) => es.map((e) => e.innerText.replace(/\s+/g, ' ') + ':' + Math.round(e.querySelector('i').getBoundingClientRect().width)));
    ok('rates side by side, best first, ours marked', /Jupiter Lend USDG 6\.27%/.test(bars[0]) && /This page USDC 4\.66%/.test(bars[1]) && !!(await b.page.$('.gr-bar.me')), bars);
    ok('each bar as long as its rate', Math.abs(bars[1].split(':')[1] / bars[0].split(':')[1] - 4.66 / 6.27) < 0.02, bars);
    const risk = () => b.page.$eval('.df-risk', (e) => e.innerText);
    ok('not insured is said without a tap', /Not insured/.test(await risk()) && /lent to borrowers/.test(await risk()));
    await b.page.click('.df-risk summary');
    ok('and the rest with one', /no insurance pool/.test(await risk()) && /Offside Labs/.test(await risk()));
    eq('no page errors', b.errors.join(), '');
    await b.close();
  }
  {
    const b = await savings({ apy: { apy: null, published: false }, rates: { points: [] } });
    ok('no published rate: no figure, no promise, no chart', !/%|for a year/.test(b.text) && !(await b.page.$('#df-rate svg')) && /No rate published yet/.test(b.text), b.text);
    await b.close();
  }
  {
    const b = await savings({ rates: { status: 502, body: { error: 'x' } } });
    ok('the chart failing leaves the rate', /4\.66%/.test(b.text) && !(await b.page.$('#df-rate svg')), b.text);
    await b.close();
  }

  console.log('on a phone');
  {
    const b = await swapPage({ phone: true });
    eq('swap: nothing spills out', await wide(b.page), 0);
    await b.close();
    const s = await savings({}, true);
    eq('savings: nothing spills out', await wide(s.page), 0);
    await s.close();
  }
} finally {
  await env.stop();
}
done();
