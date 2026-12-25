// The site in a real browser: Chromium loads the build (out/) from a local
// server and is clicked through the way a visitor would. The worker, the RPC proxy and
// Helius Sender are stood in for at the network layer, and a Wallet Standard
// wallet is registered that signs nothing real. web3.js still loads from the
// CDN with its integrity hash, and the page's own Content-Security-Policy is in
// force, so a blocked connection fails here the way it would for a visitor.
//
// Needs npm run build:static first.
// Run: cd test/browser && npm ci && npx playwright install chromium && npm test

import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { createServer as serveOut } from '../../tools/serve-out.mjs';

// The page is ready to drive once it has hydrated (its chips and tab buttons exist).
// Tabs are hash routes.
const nextShim = () => { window.switchTab = (t) => { location.hash = t; }; };
const READY = () => { const t = document.getElementById('nav-trigger'); return !!t && Object.keys(t).some((k) => k.startsWith('__reactFiber')); };

const ROOT = path.resolve(new URL('../../', import.meta.url).pathname);

const siteFile = (rel) => path.join(ROOT, 'public', rel);
const WORKER = 'https://solquicks-points.solquicks-45c.workers.dev';
const RPC = 'https://solquicks-rpc-proxy.solquicks-45c.workers.dev';
const SENDER = 'https://sender.helius-rpc.com/';
const WALLET = '6N1NhZc8CAk3eZYyRWMkKXAqZrV8LSycURz2aMhmUhAd';
const SOL = 'So11111111111111111111111111111111111111112';
const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
const WIF = 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm';
const TREASURY = 'uPMPPQ3tEXWbAVaESSbERMHG9Yb2VvAq3XU6R5J8LUc';
const TOKEN_PROGRAM = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
const RAY = '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R';

// ── assertions ───────────────────────────────────────────────────────────────
let pass = 0, fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (detail ? '  — ' + detail : '')); }
};
const eq = (name, got, want) => ok(name, got === want, `got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`);
const section = (s) => {
  console.log('\n── ' + s + ' ──');
};
const sectionError = (e) => {
  ok('section finished without an exception', false, e.message.split('\n')[0]);
};

// ── the site, served as files ────────────────────────────────────────────────
// The clean URLs (/fees, /launch) are plain rewrites in vercel.json. They are
// read from there rather than copied here, so the test serves exactly what
// Vercel is told to serve.
const VERCEL = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
const server = serveOut();
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const SITE = 'http://127.0.0.1:' + server.address().port + '/';

// ── stand-ins ────────────────────────────────────────────────────────────────
const net = { worker: [], rpc: [], sender: [], built: null, lamports: 2e9, lastQuote: null, emptyAccounts: 3, accounts: {}, simFail: false,
  // How many wallets the swap board is told about. The old switch was a
  // boolean giving 1 or 3, so two — the threshold itself — was untestable.
  quoteFail: 0, siteDelay: 0, boardSize: 1, players: 2, bundlesDown: false,
  reflectQuotes: [], reflectBuilds: [], reflectDown: false, reflectUnpublished: false,
  reflectMeasured: false, savings: [],
  // what the connected wallet holds, by mint
  tokens: { 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v': 500,
            'USdC6kZ8DaGgoiDYB12d1VtxvJeEXEvfSi8EFZMoVdT': 0,
            // the fee-routing tests sell these, and the button now checks you
            // actually hold what you are selling
            'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263': 5000000,
            'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm': 1000 },
  // a real-shaped versioned transaction, so the page has to deserialize it
  reflectTx: null,
  invite: { ranger: false, invited: 6, traded: 2, earned: 2.4, available: 2.4, claimed: 0, claimable: false, invitedBy: null } };

// a wallet with some dead token accounts holding rent, and one holding a token
const cleanupScan = () => ({
  accounts: Array.from({ length: net.emptyAccounts }, (_, i) => ({
    // real addresses: the page builds instructions from these, so they must decode
    account: ['3w3oJv6xjbUTEJKfLcoijjAtAEUJkZ64po6nBBCjSijn', 'AcNQzKfefKjSCEDBbMXxEQrJgW29UVbQhjmm88k84Mqp',
      '7y4zjYuiFw7eHDUYWByqMSmu3SebpzvvBJSQz8BVbmXL'][i], mint: USDC, programId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
    amountRaw: '0', amount: 0, decimals: 6, frozen: false, rent: 2039280, empty: true, nft: false,
    name: 'USD Coin', symbol: 'USDC', image: null, collection: null, usd: null, priced: false
  })).concat([{
    account: '6aypgwsaHJmrVA6gS2EH5d67EmQyoSR2CRtoX33iZ9Yh', mint: BONK, programId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
    amountRaw: '1000', amount: 1000, decimals: 5, frozen: false, rent: 2039280, empty: false, nft: false,
    name: 'Bonk', symbol: 'BONK', image: null, collection: null, usd: 0.02, priced: true
  }]),
  rentPerAccount: 2039280, emptyRentLamports: 2039280 * net.emptyAccounts, feePct: 10,
  treasury: TREASURY, pointsPerBurn: 5, solUsd: 100
});

const HOLDINGS = [
  { mint: SOL, symbol: 'SOL', name: 'Solana', decimals: 9, verified: true, amount: 2, price: 100, usd: 200 },
  { mint: USDC, symbol: 'USDC', name: 'USD Coin', decimals: 6, verified: true, amount: 50, price: 1, usd: 50 },
  // unverified, but it trades: must stay visible
  { mint: 'HYPEaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', symbol: 'HYPE', name: 'Unverified with a price', decimals: 6, verified: false, amount: 3, price: 4, usd: 12 },
  // airdropped junk: no price at all, and a price worth a fraction of a cent
  { mint: 'SPAMaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', symbol: 'CLAIMNOW', name: 'Visit claim-site', decimals: 6, verified: false, amount: 1000, price: null, usd: null },
  { mint: 'DUSTaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', symbol: 'DUST', name: 'Worth almost nothing', decimals: 6, verified: false, amount: 5, price: 0.0001, usd: 0.0005 }
];

// What the invite endpoint would say, given what the test has done to it so far.
function inviteState() {
  return {
    code: 'FOX-MINE', sharePct: net.invite.ranger ? 50 : 20, rangerPct: 50, basePct: 20,
    pointsPct: 10, refereePoints: 250, refereeMinUsd: 50, claimMinUsd: 10,
    invited: net.invite.invited, traded: net.invite.traded,
    earnedUsd: net.invite.earned, availableUsd: net.invite.available, claimedUsd: net.invite.claimed,
    pointsEarned: 120, paidSwaps: 4, claimable: net.invite.claimable,
    queuedClaims: net.invite.claimed ? [{ id: 1, usd: net.invite.claimed, requested_at: Date.now() }] : [],
    invitedBy: net.invite.invitedBy
  };
}

function workerAnswer(p, url, body) {
  if (p === '/api/swap/tokens') return { tokens: [
    { mint: SOL, symbol: 'SOL', name: 'Solana', decimals: 9 },
    { mint: USDC, symbol: 'USDC', name: 'USD Coin', decimals: 6 }
  ] };
  if (p === '/api/leaderboard') return {
    players: Array.from({ length: net.players }, (_, i) => ({
      wallet: ['6N1NhZc8CAk3eZYyRWMkKXAqZrV8LSycURz2aMhmUhAd',
        'AcNQzKfefKjSCEDBbMXxEQrJgW29UVbQhjmm88k84Mqp',
        '7y4zjYuiFw7eHDUYWByqMSmu3SebpzvvBJSQz8BVbmXL',
        '3w3oJv6xjbUTEJKfLcoijjAtAEUJkZ64po6nBBCjSijn'][i],
      points: 1000 - i * 100
    }))
  };
  if (p === '/api/swap/holdings') return { wallet: WALLET, tokens: HOLDINGS, totalUsd: 262, more: 0 };
  if (p === '/api/swap/leaderboard') {
    const many = [
      { rank: 1, wallet: WALLET, usd: 328.53, swaps: 2, tier: 'ranger' },
      { rank: 2, wallet: 'AcNQzKfefKjSCEDBbMXxEQrJgW29UVbQhjmm88k84Mqp', usd: 210, swaps: 4, tier: null },
      { rank: 3, wallet: '7y4zjYuiFw7eHDUYWByqMSmu3SebpzvvBJSQz8BVbmXL', usd: 90, swaps: 1, tier: 'collectible' }
    ];
    return {
      weekStart: Date.now() - 3 * 86400000, weekEnd: Date.now() + 4 * 86400000,
      prizes: [500, 250, 100], minUsd: 25,
      top: many.slice(0, net.boardSize),
      lastWeek: many.slice(0, net.boardSize).map((r) => ({ rank: r.rank, wallet: r.wallet }))
    };
  }
  // a pair with no fee account on either side: the fee is a SOL payment
  if (p === '/api/swap/quote' && url.searchParams.get('in') === BONK) return {
    quote: {
      inputMint: BONK, outputMint: WIF, inAmount: '100000000000', outAmount: '74850000', otherAmountThreshold: '74000000',
      priceImpactPct: '0.0001', swapUsdValue: '150', platformFee: null,
      routePlan: [{ percent: 100, swapInfo: { label: 'Raydium' } }]
    },
    feeBps: 20, fullFeeBps: 20, feeLamports: 2000000, holder: false, feeMint: SOL, slippageBps: 50, autoSlippage: true
  };
  if (p === '/api/swap/build' && net.lastQuote === BONK) {
    return { swapTransaction: net.built, lastValidBlockHeight: 1e12, feeTransfer: { to: TREASURY, lamports: 2000000 } };
  }
  if (p === '/api/swap/quote') return {
    quote: {
      inputMint: SOL, outputMint: USDC, inAmount: '1000000000', outAmount: '99800000', otherAmountThreshold: '99300000',
      priceImpactPct: '0.0001', swapUsdValue: '100',
      platformFee: { amount: '200000', feeBps: 20 },
      routePlan: [{ percent: 100, swapInfo: { label: 'Meteora DLMM' } }]
    },
    feeBps: 20, fullFeeBps: 20, holder: false, feeMint: SOL, slippageBps: 50, autoSlippage: true
  };
  if (p === '/api/swap/build') return { swapTransaction: net.built, lastValidBlockHeight: 1e12 };
  if (p === '/api/swap/history') return {
    swaps: Array.from({ length: 9 }, (_, i) => ({
      signature: 'h'.repeat(80) + i, in_symbol: 'SOL', in_mint: SOL, in_amount: 1, out_symbol: 'USDC', out_mint: USDC,
      out_amount: 100 + i, usd: 100 + i, points: 100, ts: Date.now() - i * 3600000
    })),
    savedUsd: 0, discountedSwaps: 0
  };
  // prices drive the instant estimate: 1 SOL is 100 USDC here
  if (p === '/api/swap/prices') return { prices: { [SOL]: 100, [USDC]: 1, [BONK]: 0.00002, [WIF]: 2 } };
  if (p === '/api/analytics') return {
    holders: { total: 133, supply: 219, whales: 1, mid: 19, small: 113, top10Pct: 27.4, avg: 1.65, updatedAt: Date.now() - 60000,
      collectingSince: Date.now() - 9 * 86400000,
      history: Array.from({ length: 9 }, (_, i) => ({ t: Date.now() - (9 - i) * 86400000, n: 125 + i })) },
    floor: { lamports: 724870000, sol: 0.725, listed: 24, volume7d: 500000000, change24h: 0, change7d: 45,
      source: 'magiceden', updatedAt: Date.now() - 60000, collectingSince: Date.now() - 9 * 86400000,
      history: Array.from({ length: 9 }, (_, i) => ({ t: Date.now() - (9 - i) * 86400000, sol: i < 3 ? 0.5 : 0.725 })) },
    participation: { stakingWallets: 1, rangersStaked: 5, shareOfHolders: 0.8, top: [{ wallet: WALLET, rangers: 5, since: Date.now() }] },
    collection: { minted: 256, burned: 37, alive: 219, named: 217 }
  };
  if (p === '/api/collection') return {
    total: 4,
    // "Rarity Rank" is one value per Ranger: it must not become a filter
    traits: { Background: { Turtle: 2, Nebula: 2 }, Fur: { Green: 3, Gold: 1 },
      'Rarity Rank': Object.fromEntries(Array.from({ length: 41 }, (_, i) => ['#' + i, 1])) },
    rangers: [
      { mint: 'm1', name: 'Ranger #1', image: 'https://cdn.test/1', rank: 1, traits: { Background: 'Turtle', Fur: 'Gold' } },
      { mint: 'm2', name: 'Ranger #2', image: 'https://cdn.test/2', rank: 2, traits: { Background: 'Turtle', Fur: 'Green' } },
      { mint: 'm3', name: 'Ranger #3', image: 'https://cdn.test/3', rank: 3, traits: { Background: 'Nebula', Fur: 'Green' } },
      // the one whose artwork was lost: every source 404s
      { mint: 'm4', name: 'Ranger #4', image: 'https://gone.test/4', imageAlt: null, rank: 4, traits: { Background: 'Nebula', Fur: 'Green' } }
    ]
  };
  if (p === '/api/site') {
    const slug = url.searchParams.get('slug');
    return slug === 'ripple' ? { site: {
      slug: 'ripple', name: 'Ripple', handle: '@ripple', tagline: 'Making waves',
      avatar: 'https://img.test/ripple.png', domain: 'ripple.io',
      socials: [
        { id: 'x', name: 'X (Twitter)', label: '@ripple', href: 'https://x.com/ripple' },
        { id: 'email', name: 'Email', label: 'hi@ripple.io', href: 'mailto:hi@ripple.io' }
      ],
      treasury: '4vieeGHPYPG2MmyPRcYjdiDmmhN3ww7hsFNap8pVN3Ey',
      topTabs: ['swap', 'store', 'book'], moreTabs: ['cleanup']
    } } : { site: null };
  }
  if (p === '/api/game/pending' || p === '/api/game/pending/claim') {
    const g = net.game || (net.game = { earned: 80, claimed: 0, approved: 50 });
    if (p === '/api/game/pending/claim') { net.gameClaims = (net.gameClaims || 0) + 1; const n = g.earned ? 1 : 0; g.claimed += g.earned; g.earned = 0;
      return { ok: true, claimed: n, items: [], totals: Object.assign({ rejected: 0 }, g), holderBoost: 1.25 }; }
    return { items: [], totals: Object.assign({ rejected: 0 }, g), holderBoost: 1.25 };
  }
  if (p === '/api/invite') return inviteState();
  if (p === '/api/invite/bind') {
    const code = (net.lastBody && net.lastBody.code) || '';
    if (code === 'FOX-MINE') return { error: 'that is your own code' };
    if (code !== 'FOX-GOOD') return { error: 'no such code' };
    net.invite.invitedBy = code;
    return { ok: true, code: code, note: 'Swap $50 or more and you earn 250 Fox Points.' };
  }
  if (p === '/api/invite/claim') {
    if (!net.invite.claimable) return { error: 'there is $2.40 to claim, and the minimum is $10' };
    net.invite.claimed = net.invite.available;
    net.invite.available = 0;
    net.invite.claimable = false;
    return { ok: true, claimed: net.invite.claimed };
  }
  if (p === '/api/cleanup/scan') return cleanupScan();
  if (p === '/api/cleanup/award') return { awarded: 6, burned: 0, closed: 3, player: { points: 6 } };
  if (p === '/api/store') return { product: { name: 'quicks Plushie', priceUsdc: 40, quantity: 100, sold: 12, available: 88, soldOut: false } };
  // ── the booking tab, enough of it to walk the basket through ──
  if (p === '/api/booking/types') return {
    types: [
      { id: 'space', name: 'Hosted X Space', mode: 'slot', minutes: 60, price: 200,
        blurb: 'I host the Space.', includes: ['Guests', 'Agenda'], format: 'live' },
      { id: 'custom', name: 'Custom content', mode: 'async', minutes: null, price: 250,
        blurb: 'Made for you.', includes: ['A video'] },
      { id: 'consult', name: 'Project consulting', mode: 'async', minutes: 60, price: 150,
        blurb: 'An hour on your project.',
        // As many lines as the real one has: the page has to render every one
        // it is given, not the first few.
        includes: ['Consulting and advisory for your project', 'An idea session focused on growth and revenue',
          'Go-to-market strategy', 'Marketing advisory', 'Community building strategy',
          'Solana networking', 'Events planning'],
        meta: '60 minutes · one to one · we agree a time after you book',
        cta: 'Book an hour' },
      { id: 'mc', name: 'MC or speaking', mode: 'enquiry', minutes: 0, price: 1500,
        allDay: true, days: 2,
        meta: 'In person · up to 2 days · flights and hotel paid separately',
        blurb: 'I MC your event.',
        includes: ['MCing, speaking slots and fireside chats',
          'Every service I offer, for the whole appearance',
          'Date and venue agreed before anything is paid'],
        note: 'Flights and hotel are not included and are paid for separately. ' +
          'Covers an appearance of up to 2 days. Anything longer needs its own package \u2014 ' +
          'get in touch and we will put one together.' }
    ],
    policy: { cancellation: 'Cancel any time.', refunds: 'Full refund.', currency: 'Paid in USDC.',
      rush: 'Booked inside 48 hours costs more.', holder: 'Hold any Moon Ranger and 30% comes off.' },
    rushHours: 48, rushPct: 50, holderDiscountPct: 30,
    holder: false, tier: null, discountPct: 0,
    // A creator's site is quoted their wallet, the same way the worker does it.
    payTo: url.searchParams.get('site') === 'ripple'
      ? '4vieeGHPYPG2MmyPRcYjdiDmmhN3ww7hsFNap8pVN3Ey' : TREASURY
  };
  if (p === '/api/booking/slots') return { slots: [
    { starts: Date.now() + 5 * 86400000, rush: false },
    { starts: Date.now() + 6 * 86400000, rush: false }
  ] };
  if (p === '/api/booking/hold') {
    net.holds = (net.holds || 0) + 1;
    return { ref: 'BK-' + net.holds, reference: 'REF' + net.holds, type: 'space', mode: 'slot',
      startsAt: Date.now() + 5 * 86400000, minutes: 60,
      quote: { base: 200, rush: false, rushPct: 0, discountPct: 0, total: 200 },
      usdc: 200000000, usdcMint: USDC, payTo: TREASURY,
      holdUntil: Date.now() + 20 * 60000, serverNow: Date.now(), policy: {} };
  }
  // ── bundles ──
  // Two tiers of the same session, so the page's own "is the bigger one
  // cheaper each" rendering can be read off the screen.
  // What an un-migrated database answers: the table does not exist, so the
  // route 500s. The page has to cope, because that is the state between
  // deploying and migrating.
  if (p === '/api/bundle/types' && net.bundlesDown) return { error: 'server error' };
  if (p === '/api/bundle/types') return {
    bundles: [
      { id: 'space-4', typeId: 'space', name: '4\u00d7 Hosted X Space', qty: 4, minutes: 60,
        mode: 'slot', unitPrice: 200, fullPrice: 800, price: 600, bundlePct: 25,
        perSession: 150, saves: 200, validDays: 365,
        yours: { base: 600, fullPrice: 800, bundlePct: 25, discountPct: 0, total: 600, perSession: 150 } },
      { id: 'space-10', typeId: 'space', name: '10\u00d7 Hosted X Space', qty: 10, minutes: 60,
        mode: 'slot', unitPrice: 200, fullPrice: 2000, price: 1300, bundlePct: 35,
        perSession: 130, saves: 700, validDays: 365,
        yours: { base: 1300, fullPrice: 2000, bundlePct: 35, discountPct: 0, total: 1300, perSession: 130 } },
      { id: 'custom-4', typeId: 'custom', name: '4\u00d7 Custom content', qty: 4, minutes: 0,
        mode: 'async', unitPrice: 250, fullPrice: 1000, price: 750, bundlePct: 25,
        perSession: 187.5, saves: 250, validDays: 365,
        yours: { base: 750, fullPrice: 1000, bundlePct: 25, discountPct: 0, total: 750, perSession: 187.5 } }
    ],
    tiers: [{ qty: 4, pct: 25 }, { qty: 10, pct: 35 }],
    validDays: 365, holder: false, tier: null, discountPct: 0,
    policy: {
      credits: 'A bundle buys credits, not fixed dates.',
      expiry: 'Credits last 365 days from the day the bundle is paid for.',
      holder: 'Hold any Moon Ranger and 30% comes off the bundle too.',
      rush: 'No rush fee on a bundle credit.',
      transfer: 'Credits are tied to the reference.',
      cancellation: 'Cancel more than 48 hours ahead and the credit goes back.',
      currency: 'Paid in USDC. The price is held for 20 minutes.'
    },
    payTo: TREASURY
  };
  if (p === '/api/bundle/hold') {
    net.bundleHold = body;
    return {
      ref: 'PACK-AB12C', reference: 'REFPACK', bundle: body.bundle, type: 'space',
      qty: body.bundle === 'space-10' ? 10 : 4,
      quote: body.bundle === 'space-10'
        ? { base: 1300, fullPrice: 2000, bundlePct: 35, discountPct: 0, total: 1300, perSession: 130 }
        : { base: 600, fullPrice: 800, bundlePct: 25, discountPct: 0, total: 600, perSession: 150 },
      usdc: (body.bundle === 'space-10' ? 1300 : 600) * 1000000, usdcMint: USDC, payTo: TREASURY,
      scheduled: (body.slots || []).map((t, i) => ({ ref: 'BK-P' + i, startsAt: t })),
      bookLater: !(body.slots && body.slots.length),
      holdUntil: Date.now() + 20 * 60000, serverNow: Date.now(), policy: {}
    };
  }
  if (p === '/api/bundle/watch') return { status: 'paid', signature: 'sigpack' };
  if (p === '/api/bundle/lookup') {
    const used = net.bundleUsed || 0;
    return {
      kind: 'bundle', typeName: 'Hosted X Space', minutes: 60, mode: 'slot',
      bundle: {
        ref: 'PACK-AB12C', bundleId: 'space-4', type: 'space', qty: 4,
        baseUsd: 600, discountPct: 0, totalUsd: 600, status: 'paid',
        credits: { qty: 4, used: used, left: 4 - used, expiresAt: Date.now() + 365 * 86400000, expired: false }
      },
      sessions: Array.from({ length: used }, (_, i) => ({
        ref: 'BK-U' + i, type: 'space', mode: 'slot',
        startsAt: Date.now() + (5 + i) * 86400000, minutes: 60, totalUsd: 0, status: 'confirmed'
      }))
    };
  }
  if (p === '/api/bundle/redeem') {
    net.bundleUsed = (net.bundleUsed || 0) + 1;
    const used = net.bundleUsed;
    return {
      ok: true,
      booking: { ref: 'BK-NEW', type: 'space', mode: 'slot',
        startsAt: body.startsAt, minutes: 60, totalUsd: 0, status: 'confirmed' },
      bundle: { ref: 'PACK-AB12C', qty: 4, status: 'paid',
        credits: { qty: 4, used: used, left: 4 - used, expiresAt: Date.now() + 365 * 86400000, expired: false } },
      sessions: []
    };
  }
  if (p === '/api/points/packs') return {
    packs: [
      { usd: 5,   bonusPct: 0,  points: 5000,   perDollar: 1000 },
      { usd: 20,  bonusPct: 10, points: 22000,  perDollar: 1100 },
      { usd: 50,  bonusPct: 20, points: 60000,  perDollar: 1200 },
      { usd: 100, bonusPct: 30, points: 130000, perDollar: 1300 }
    ],
    perDollar: 1000, minUsd: 5, maxUsd: 500,
    note: 'Points are a score. They are not money and they cannot be cashed out. ' +
      'They unlock guns, traits and skins in the Moon Rangers game. ' +
      'Points you buy cannot be wagered in the points flip.',
    payTo: TREASURY
  };
  if (p === '/api/points/buy') {
    const usd = body.usd;
    const pack = [{ usd: 5, pts: 50000 }, { usd: 20, pts: 220000 }, { usd: 50, pts: 600000 }, { usd: 100, pts: 1300000 }]
      .find((x) => x.usd === usd) || { usd, pts: usd * 10000 };
    net.pointsBuy = body;
    return { ref: 'PTS-AB12C', reference: 'REFPTS', usd, bonusPct: 0, points: pack.pts,
      usdc: usd * 1000000, usdcMint: USDC, payTo: TREASURY,
      holdUntil: Date.now() + 20 * 60000, serverNow: Date.now() };
  }
  if (p === '/api/banner/rates') return {
    rates: [
      { weeks: 4, price: 500, label: '1 month', startsAt: Date.now() + 86400000 }
    ],
    nextFree: Date.now() + 86400000, taken: false, payTo: TREASURY, rules: 'Reviewed before it runs.',
    holderDiscountPct: 30, holder: false, discountPct: 0
  };
  if (p === '/api/banner/hold') return {
    ref: 'AD-1', reference: 'REFAD', weeks: 4, startsAt: Date.now() + 86400000,
    endsAt: Date.now() + 29 * 86400000, totalUsd: 500, baseUsd: 500, discountPct: 0,
    usdc: 500000000, usdcMint: USDC,
    payTo: TREASURY, holdUntil: Date.now() + 20 * 60000, serverNow: Date.now()
  };
  if (p === '/api/cart/checkout') {
    net.cartPosts = (net.cartPosts || 0) + 1;
    return { ref: 'CART-1', reference: 'REFCART', total: 450, usdc: 450000000, usdcMint: USDC,
      payTo: TREASURY, holdUntil: Date.now() + 20 * 60000, serverNow: Date.now(),
      items: [{ kind: 'booking', ref: 'BK-1', total: 200 }, { kind: 'banner', ref: 'AD-1', total: 250 }],
      policy: {} };
  }
  if (p === '/api/cart/watch') return { status: 'held' };
  if (p === '/api/booking/brief') { net.briefs = (net.briefs || 0) + 1; return { ok: true }; }
  if (p === '/api/booking/lookup') {
    const ref = url.searchParams.get('ref');
    if (ref === 'FOX-AD0001') return { kind: 'banner', banner: { ref, weeks: 1,
      startsAt: Date.now() + 86400000, endsAt: Date.now() + 8 * 86400000,
      total: 250, status: 'paid', approved: false, hasCreative: false } };
    if (ref === 'FOX-BK0001') return { kind: 'booking', details: 'guests: @a',
      booking: { ref, type: 'space', status: 'paid', totalUsd: 200, startsAt: Date.now() + 5 * 86400000 } };
    if (String(ref).startsWith('PACK-')) return workerAnswer('/api/bundle/lookup', url, body);
    return { error: 'no booking with that reference' };
  }

  if (p === '/api/swap/top') {
    // Deliberately disagreeing metrics, so a test can tell which one the page
    // is actually ranking by: USDC is the busiest, BONK the biggest.
    const pool = [
      { mint: USDC, symbol: 'USDC', decimals: 6, verified: true, tokenProgram: TOKEN_PROGRAM, volume24h: 900000000, mcap: 1000, liquidity: 5000, holders: 10, organicScore: 1 },
      { mint: WIF, symbol: 'WIF', decimals: 6, verified: true, tokenProgram: TOKEN_PROGRAM, volume24h: 20000000, mcap: 50000, liquidity: 90000, holders: 500, organicScore: 50 },
      { mint: BONK, symbol: 'BONK', decimals: 5, verified: true, tokenProgram: TOKEN_PROGRAM, volume24h: 5000000, mcap: 9000000, liquidity: 1000, holders: 90, organicScore: 99 },
      // Neither of these is swapped on the site, and their metrics are
      // inverted, so the order they come out in says which ranking is live.
      { mint: RAY, symbol: 'RAY', decimals: 6, verified: true, tokenProgram: TOKEN_PROGRAM, volume24h: 1, mcap: 5000000, liquidity: 700000, holders: 3000, organicScore: 80 }
    ];
    const rank = url.searchParams.get('rank') || 'volume';
    const of = { volume: 'volume24h', mcap: 'mcap', liquidity: 'liquidity', organic: 'organicScore', holders: 'holders' }[rank] || 'volume24h';
    return {
      rank,
      ranks: [
        { id: 'volume', label: 'Busiest — 24h volume', unit: 'usd' },
        { id: 'mcap', label: 'Biggest — market cap', unit: 'usd' },
        { id: 'liquidity', label: 'Deepest liquidity', unit: 'usd' },
        { id: 'organic', label: 'Most organic — real trading', unit: 'score' },
        { id: 'holders', label: 'Most holders', unit: 'count' }
      ],
      tokens: pool.slice().sort((a, b) => b[of] - a[of])
    };
  }
  if (p === '/api/swap/traded') return { days: 90, tokens: [
    { mint: BONK, symbol: 'BONK', swaps: 9 },
    { mint: WIF, symbol: 'WIF', swaps: 2 }
  ] };
  if (p === '/api/collectible') return { open: true, minted: 37, cap: 100000, priceSol: 0.1, points: 250, holder: false };
  if (p === '/api/collectible/claim') return { points: 250, player: { points: 250 } };
  if (p === '/api/collection/sales') return { sales: [
    { mint: 'm1', name: 'Ranger #1', sol: 0.5, ts: Date.now() - 3600000, buyer: WALLET, seller: 'x' },
    { mint: 'm3', name: 'Ranger #3', sol: 0.41, ts: Date.now() - 86400000, buyer: WALLET, seller: 'y' }
  ] };
  return {};
}

function rpcAnswer(method, params) {
  const ctx = { slot: 1 };
  switch (method) {
    // The fee-account page reads a list of mints, then the list of fee
    // accounts derived from them. net.accounts says which addresses exist.
    case 'getMultipleAccounts': return {
      context: ctx,
      value: (params && params[0] ? params[0] : []).map((k) => net.accounts[k] || null)
    };
    case 'getBalance': return { context: ctx, value: net.lamports };
    case 'getParsedTokenAccountsByOwner':
    case 'getTokenAccountsByOwner': {
      // net.tokens says what this wallet holds, by mint, so the DeFi tab has a
      // USDC balance to check a deposit against and a USDC+ balance to show as
      // a position. Everything else holds nothing, as before.
      const mint = params && params[1] && params[1].mint;
      const amount = (net.tokens && net.tokens[mint]) || 0;
      if (!amount) return { context: ctx, value: [] };
      // The full account shape: web3.js validates it and refuses anything
      // missing executable, owner, lamports or rentEpoch.
      return { context: ctx, value: [{
        pubkey: 'AcNQzKfefKjSCEDBbMXxEQrJgW29UVbQhjmm88k84Mqp',
        account: {
          executable: false, lamports: 2039280, rentEpoch: 0, space: 165,
          owner: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
          data: { program: 'spl-token', space: 165, parsed: { type: 'account', info: {
            mint: mint, owner: params[0], state: 'initialized',
            tokenAmount: { uiAmount: amount, uiAmountString: String(amount),
              amount: String(Math.round(amount * 1e6)), decimals: 6 } } } }
        }
      }] };
    }
    case 'getLatestBlockhash': return { context: ctx, value: { blockhash: '11111111111111111111111111111111', lastValidBlockHeight: 1e12 } };
    case 'getSignatureStatuses': return { context: ctx, value: [{ slot: 1, confirmations: null, err: null, confirmationStatus: 'confirmed' }] };
    case 'getBlockHeight': return 1;
    // the real rent-exempt minimum for a token account, which the page reads
    // rather than assuming — it assumed 0.00204 and was a third over
    case 'getMinimumBalanceForRentExemption': return (params && params[0] >= 178) ? 1554480 : 1488440;
    // net.simFail makes the referral program refuse, the way it does for a
    // mint carrying Token-2022 extensions it is too old to read.
    case 'simulateTransaction': return {
      context: ctx,
      value: { err: net.simFail ? { InstructionError: [0, 'InvalidAccountData'] } : null, logs: [], unitsConsumed: 5000 }
    };
    case 'searchAssets': return { total: 0, items: [] };
    default: return null;
  }
}

const json = (route, body, status = 200) => route.fulfill({
  status, contentType: 'application/json',
  headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' },
  body: JSON.stringify(body)
});

async function standIns(context) {
  await context.route('**/*', async (route) => {
    const req = route.request();
    const url = req.url();
    // Privy, stood in for. Signing in for real means their servers and a code
    // in somebody's inbox; what is worth testing is our wiring — that a wallet
    // made this way signs the same four things an extension signs, and that
    // what comes back is turned into the right bytes.
    if (/\/vendor\/privy\.js$/.test(url)) {
      return route.fulfill({ status: 200, contentType: 'text/javascript', body: PRIVY_STUB });
    }
    if (url.startsWith(SITE) || url.startsWith('https://cdn.jsdelivr.net/')) return route.continue();
    if (req.method() === 'OPTIONS') return json(route, {});
    if (url.startsWith(WORKER)) {
      const u = new URL(url);
      net.worker.push(u.pathname + u.search);
      // A real network does not answer in the order it was asked. Slowing this
      // one down is what lets a test provoke the gap where the page does not
      // yet know whose site it is.
      // Fox Points proves a wallet by having it sign a nonce. Stubbing both
      // ends is what lets the signature the page actually sends be inspected,
      // rather than a signature the test made for itself.
      if (u.pathname === '/api/reflect/apy') {
        if (net.reflectUnpublished) return json(route, { apy: null, published: false });
        if (net.reflectMeasured) {
          return json(route, { apy: 7.4, at: new Date().toISOString(), measured: true,
            since: Date.now() - 3 * 86400000, readings: 144 });
        }
        return net.reflectDown ? json(route, { error: 'could not reach' }, 502)
          : json(route, { apy: 5.25, at: '2026-10-02T10:30:00Z' });
      }
      if (u.pathname === '/api/reflect/quote') {
        const b = JSON.parse(req.postData() || '{}');
        net.reflectQuotes.push(b);
        // Redeeming returns more than the token count, because the token is
        // worth more than one dollar — that is the whole point of it. Depositing
        // returns fewer tokens than dollars for the same reason. A stub that got
        // this backwards made a correct page look wrong.
        return json(route, { side: b.side, inAmount: b.amount,
          outAmount: Math.floor(b.amount * (b.side === 'redeem' ? 1.01 : 0.99)) });
      }
      if (u.pathname === '/api/reflect/record') {
        net.savings.unshift(Object.assign({ ts: Date.now() }, JSON.parse(req.postData() || '{}')));
        return json(route, { ok: true });
      }
      if (u.pathname === '/api/reflect/history') {
        return json(route, { rows: net.savings });
      }
      if (u.pathname === '/api/reflect/deposit' || u.pathname === '/api/reflect/withdraw') {
        const b = JSON.parse(req.postData() || '{}');
        net.reflectBuilds.push({ path: u.pathname, body: b });
        return json(route, { transaction: net.reflectTx, wallet: b.wallet, amount: b.amount });
      }
      if (u.pathname === '/api/logout') {
        net.logouts = (net.logouts || []).concat([req.headers()['authorization'] || null]);
        return json(route, { ok: true });
      }
      if (u.pathname === '/api/nonce') {
        return json(route, { nonce: 'n-1', message: 'prove it' });
      }
      if (u.pathname === '/api/session') {
        let body = null;
        try { body = JSON.parse(req.postData() || 'null'); } catch (e) {}
        net.sessionSig = body && body.signature;
        return json(route, { token: 't-1', player: { wallet: body && body.wallet, points: 0 } });
      }
      if (u.pathname === '/api/site' && net.siteDelay) {
        await new Promise((r) => setTimeout(r, net.siteDelay));
      }
      // POSTed bodies, so a stub can answer differently depending on what was
      // actually sent rather than only on the path.
      if (req.method() === 'POST') {
        try { net.lastBody = JSON.parse(req.postData() || '{}'); } catch (e) { net.lastBody = {}; }
      }
      // Lets a test make the quote route fail the way production does, with a
      // status the page is supposed to treat differently from a real refusal.
      if (u.pathname === '/api/swap/quote' && net.quoteFail) {
        const busy = net.quoteFail === 429;
        return route.fulfill({
          status: net.quoteFail, contentType: 'application/json',
          headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' },
          body: JSON.stringify(busy
            ? { error: 'too many quotes at once — trying again in a moment', retry: true }
            : { error: 'no route for that pair right now' })
        });
      }
      // What the worker now says to a hold with no session (security fix
      // 2026-10-29): sign in first. The page has to say so and open the picker.
      if (net.holdNeedsSignIn && /^\/api\/(booking|banner|bundle)\/hold$/.test(u.pathname)) {
        net.signInAsks = (net.signInAsks || 0) + 1;
        return json(route, { error: 'Connect your wallet first — it keeps this booking tied to you.', signIn: true }, 401);
      }
      if (u.pathname === '/api/swap/quote') {
        net.lastQuote = u.searchParams.get('in');
        net.lastQuoteAmount = u.searchParams.get('amount');
      }
      return json(route, workerAnswer(u.pathname, u, JSON.parse(req.postData() || '{}')));
    }
    if (url.startsWith(RPC)) {
      const body = JSON.parse(req.postData() || '{}');
      const calls = Array.isArray(body) ? body : [body];
      const out = calls.map((c) => { net.rpc.push(c.method); return { jsonrpc: '2.0', id: c.id, result: rpcAnswer(c.method, c.params) }; });
      return json(route, Array.isArray(body) ? out : out[0]);
    }
    if (url.startsWith(SENDER)) {
      net.sender.push({ url, body: JSON.parse(req.postData()) });
      return json(route, { jsonrpc: '2.0', id: '1', result: 'accepted' });
    }
    return route.abort();   // fonts, images, embeds: not what this test is about
  });
}

// A Wallet Standard wallet that answers like a real one and signs nothing real.
function testWallet(address) {
  window.__wallet = { signAndSend: 0, signOnly: 0 };
  const account = {
    address, publicKey: new Uint8Array(32), chains: ['solana:mainnet'], label: 'Test',
    features: ['solana:signAndSendTransaction', 'solana:signTransaction', 'solana:signMessage']
  };
  const wallet = {
    version: '1.0.0', name: 'Test Wallet', chains: ['solana:mainnet'], accounts: [account],
    icon: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciLz4=',
    features: {
      'standard:connect': { version: '1.0.0', connect: async () => ({ accounts: [account] }) },
      'standard:disconnect': { version: '1.0.0', disconnect: async () => {} },
      'standard:events': { version: '1.0.0', on: () => () => {} },
      'solana:signAndSendTransaction': {
        version: '1.0.0', supportedTransactionVersions: ['legacy', 0],
        signAndSendTransaction: async (...inputs) => {
          window.__wallet.signAndSend++;
          window.__wallet.lastSent = Array.from(inputs[0].transaction);
          return inputs.map(() => ({ signature: new Uint8Array(64).fill(1) }));
        }
      },
      'solana:signTransaction': {
        version: '1.0.0', supportedTransactionVersions: ['legacy', 0],
        signTransaction: async (...inputs) => {
          window.__wallet.signOnly++;
          // Set by a test to reproduce a wallet that approves and never
          // returns: the promise simply never settles.
          if (window.__wallet.neverAnswer) return new Promise(() => {});
          return inputs.map((i) => {
            const signed = new Uint8Array(i.transaction);
            signed.set(new Uint8Array(64).fill(2), 1);   // one signature, right after its count byte
            return { signedTransaction: signed };
          });
        }
      },
      'solana:signMessage': {
        version: '1.0.0',
        signMessage: async (...inputs) => inputs.map((i) => ({ signedMessage: i.message, signature: new Uint8Array(64).fill(3) }))
      }
    }
  };
  window.addEventListener('wallet-standard:app-ready', (e) => e.detail.register(wallet));

  // Real wallets set window.solana as well as registering under their own
  // name. That is what was producing a second, anonymous "Solana Wallet" row
  // with a purse for a logo — the same wallet listed twice.
  window.solana = {
    isTestWallet: true,
    connect: async () => ({ publicKey: { toString: () => address } }),
    // deliberately the same object the registry was handed, which is how a
    // real wallet behaves and what a name-based check cannot see
    __standard: wallet
  };
  Object.defineProperty(window.solana, 'name', { value: undefined });
}


// ── run ──────────────────────────────────────────────────────────────────────
const PRIVY_EMBEDDED = '7Z3hT8NwNTxX1PeWRWVv8bsSPxkDnV5FgRz5Up6sKcWv';
// what the stub returns for a signature: 64 bytes of 7, base64 the way Privy
// hands them back, so the page has to decode it rather than pass it through
const PRIVY_SIG_B64 = Buffer.from(new Uint8Array(64).fill(7)).toString('base64');

const PRIVY_STUB = `
window.__privy = { created: 0, signed: [], posted: null, onMessage: [], hasWallet: null, code: '424242' };
(function () {
  function user() {
    const accounts = [{ type: 'email', address: 'who@example.com' }];
    if (window.__privy.hasWallet) accounts.push({
      type: 'wallet', chain_type: 'solana', wallet_client_type: 'privy',
      address: window.__privy.hasWallet });
    return { id: 'did:privy:test', linked_accounts: accounts };
  }
  function otp(kind) {
    return {
      sendCode: async (to) => { window.__privy.sentTo = kind + ':' + to; },
      loginWithCode: async (to, code) => {
        if (code !== window.__privy.code) throw new Error('Invalid verification code');
        return { user: user() };
      }
    };
  }
  function Privy(opts) {
    window.__privy.appId = opts.appId;
    this.auth = { email: otp('email'), phone: otp('phone'),
      oauth: { generateURL: async () => ({ url: 'https://provider.test/fake' }), loginWithCode: async () => ({ user: user() }) } };
    this.user = { get: async () => ({ user: user() }) };
    this.app = { getConfig: async () => window.__privyConfig || {
      email_auth: true, sms_auth: true, google_oauth: false, apple_oauth: false } };
    this.embeddedWallet = {
      getURL: () => 'https://auth.privy.io/apps/' + opts.appId + '/embedded-wallets',
      onMessage: (d) => window.__privy.onMessage.push(d),
      createSolana: async () => {
        window.__privy.created++;
        window.__privy.hasWallet = '${PRIVY_EMBEDDED}';
        return { user: user() };
      },
      getSolanaProvider: async () => ({
        request: async (r) => {
          window.__privy.signed.push(r.method);
          if (r.method === 'signMessage') return { signature: '${PRIVY_SIG_B64}' };
          if (r.method === 'signAndSendTransaction') {
            window.__privy.lastSent = Array.from(r.params.transaction.serialize
              ? r.params.transaction.serialize({ requireAllSignatures: false, verifySignatures: false })
              : []);
            return { signature: 'PrivySig111111111111111111111111111111111111' };
          }
          if (r.method === 'signTransaction') return { signedTransaction: r.params.transaction };
          throw new Error('unexpected method ' + r.method);
        }
      })
    };
    this.initialize = async () => {};
    this.setMessagePoster = (w) => { window.__privy.posted = w ? 'frame' : null; };
  }
  window.PrivySDK = {
    Privy: Privy,
    LocalStorage: function () { this.get = async () => null; this.put = async () => {}; },
    getEntropyDetailsFromUser: () => ({ entropyId: 'e1', entropyIdVerifier: 'v1' }),
    getUserEmbeddedSolanaWallet: function (u) {
      const w = ((u && u.linked_accounts) || []).find(
        (a) => a.type === 'wallet' && a.chain_type === 'solana' && a.wallet_client_type === 'privy');
      return w ? { address: w.address } : null;
    }
  };
})();
`;

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 430, height: 900 } });
await standIns(context);
await context.addInitScript(testWallet, WALLET);
await context.addInitScript(nextShim);
const page = await context.newPage();
const pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(e.message));


const cspBlocks = [];
const warnings = [];
page.on('console', (m) => {
  if (/Content Security Policy/i.test(m.text())) cspBlocks.push(m.text());
  if (m.type() === 'warning') warnings.push(m.text());
});

try {
  section('the landing page');
  await page.goto(SITE, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(READY, null, { timeout: 20000 });
  eq('the tab title', await page.title(), '@solquicks | The Most Famous Fox');
  ok('Calendly is gone', !/calendly/i.test(await page.content()));
  ok('WhatsApp is gone', !/whatsapp/i.test(await page.content()));

} catch (e) { sectionError(e); }
try {
  section('the Moon Rangers page');
  await page.click('#nav-trigger');
  await page.click('.nav-item[data-tab="moon"]');
  await page.waitForSelector('#an-wrap:not([hidden])', { timeout: 10000 });
  var moon = await page.evaluate(() => ({
    perks: [...document.querySelectorAll('.moon-perk')].map((p) => p.textContent.replace(/\s+/g, ' ').trim()),
    market: document.getElementById('an-market').innerText.replace(/\s+/g, ' ').trim(),
    buy: document.querySelector('.an-buy a') && document.querySelector('.an-buy a').href,
    sparkTitle: document.getElementById('an-spark-title').textContent,
    part: document.getElementById('an-part-sub').textContent,
    stakers: document.getElementById('an-stakers').textContent.trim(),
    teaser: !document.getElementById('moon-teaser').hidden
  }));
  eq('the page says what a Ranger gets you', moon.perks.length, 4);
  // Said as a percentage off, which is what someone can actually weigh —
  // "0.1%" alone means nothing without knowing the standard rate.
  ok('including the swap discount, as a percentage',
    /50% off swap fees/.test(moon.perks.join(' ')), moon.perks.join(' | '));
  ok('and the booking discount', /30% off Book The Fox/.test(moon.perks.join(' ')));
  ok('how many are listed, out of the collection', moon.market.includes('24 listed for sale — 11% of the collection'), moon.market);
  ok('and what has traded this week', /0\.50 ◎ traded in the last 7 days/.test(moon.market), moon.market);
  ok('with somewhere to buy one', (moon.buy || '').includes('magiceden.io/marketplace/moonrangers'), moon.buy);
  eq('the chart is honest about how much history it has', moon.sparkTitle, 'Floor since tracking began');
  eq('staking is shown against the whole collection', moon.part, 'Taking part — 5 of 219 Rangers staked, by 0.8% of holders');
  ok('a leaderboard of one is a count instead of a list', /1 wallet staking so far/.test(moon.stakers), moon.stakers);
  ok('missions are explained before one is running', moon.teaser);

  var extras = await page.evaluate(() => ({
    story: document.getElementById('an-story').textContent.replace(/\s+/g, ' ').trim(),
    storyShown: !document.getElementById('an-story').hidden,
    salesShown: !document.getElementById('an-sales-panel').hidden,
    sales: [...document.querySelectorAll('.an-sale')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()),
    holdersShown: !document.getElementById('an-hold-panel').hidden,
    holdersTitle: document.getElementById('an-hold-title').textContent,
    holdersNote: document.getElementById('an-hold-note').textContent
  }));
  ok('the collection\'s story is told in numbers', extras.storyShown && /256 minted · 37 burned · 219 still here · 217 named/.test(extras.story), extras.story);
  ok('recent sales are listed', extras.salesShown && extras.sales.length === 2, JSON.stringify(extras.sales));
  ok('with price and how long ago', extras.sales[0].includes('0.5 ◎') && extras.sales[0].includes('ago'), extras.sales[0]);
  ok('holders over time is drawn', extras.holdersShown && extras.holdersTitle === 'Holders since tracking began', extras.holdersTitle);
  ok('and says how many holders were gained', /9 days recorded · low 125 · high 133 · \+8 holders/.test(extras.holdersNote), extras.holdersNote);

} catch (e) { sectionError(e); }
try {
  section('the Moon Rangers page: explore the collection');
  await page.waitForSelector('#an-explore-panel:not([hidden])', { timeout: 10000 });
  var count = () => page.textContent('#an-explore-count');
  eq('every Ranger is listed, rarest first', (await count()).trim(), 'All 4 Rangers, rarest first');
  eq('a trait with a value per Ranger is not offered as a filter',
    await page.$$eval('#an-filters select', (els) => els.map((e) => e.dataset.trait).join(',')), 'Background,Fur');
  eq('the rarest is first in the grid', (await page.textContent('.an-rgr .an-rgr-name')).trim(), 'Ranger #1');
  await page.selectOption('select[data-trait="Fur"]', 'Green');
  eq('filtering by a trait narrows it down', (await count()).trim(), '3 of 4 match');
  await page.selectOption('select[data-trait="Background"]', 'Turtle');
  eq('two filters together narrow it further', (await count()).trim(), '1 of 4 match');
  eq('and the right one is left', (await page.textContent('.an-rgr .an-rgr-name')).trim(), 'Ranger #2');
  await page.click('.an-rgr');
  var detail = await page.evaluate(() => document.getElementById('an-detail').innerText.replace(/\s+/g, ' '));
  ok('a Ranger opens with its rank', /rarity rank 2 of 4/.test(detail), detail);
  ok('and how rare each trait is', /Green 3 of 4 · 75%/.test(detail), detail);
  ok('with a link to buy it', /View on Magic Eden/.test(detail));
  var missing = await page.evaluate(() => document.querySelectorAll('.an-rgr-missing').length);
  eq('a Ranger with no artwork anywhere says so instead of showing an empty square', missing, 1);
  await page.click('#an-explore-reset');
  eq('clearing the filters brings everyone back', (await count()).trim(), 'All 4 Rangers, rarest first');

} catch (e) { sectionError(e); }
try {
  section('booking: the rate card');
  {
    // The headline has to be the price somebody can actually pay on the day
    // they arrive. It once read "from $180 /week" — the best rate, only reached
    // at three months — so an advertiser clicked expecting $180 and found $250.
    await page.evaluate(() => switchTab('book'));
    await page.waitForSelector('.bk-ad', { timeout: 15000 });
    const ad = (await page.textContent('.bk-ad')).replace(/\s+/g, ' ');
    // One price now, which is the simplest way to keep that true: there is no
    // better rate further down the card to be disappointed by.
    ok('the advertising price is one you can actually pay today', /\$500/.test(ad), ad);
    ok('and it is quoted by the month, the only length sold', /\$500 \/month/.test(ad), ad);
    ok('with no weekly ladder or volume floor left to misread',
      !/per week|\$215|\$300/.test(ad), ad);
    ok('and the one reduction there is gets named rather than hidden',
      /Moon Ranger/.test(ad), ad);

    await page.evaluate(() => switchTab('book'));
    await page.waitForSelector('.bk-card', { timeout: 15000 });

    const consult = page.locator('.bk-card', { hasText: 'Project consulting' });
    eq('the consulting hour is on the card', await consult.count(), 1);
    eq('at its price', (await consult.locator('.bk-price').first().textContent()).replace(/\s+/g, ' ').trim().slice(0, 4), '$150');

    // Seven lines are served and seven have to appear. A card that quietly
    // renders the first few would sell an hour on a shorter promise than the
    // one that was made.
    // Its own wording. The default for an async booking says "no calendar
    // needed · made for you", which is not an hour on a call.
    eq('the hour says how it is scheduled',
      (await consult.locator('.bk-meta').first().textContent()).trim(),
      '60 minutes · one to one · we agree a time after you book');
    eq('and the button asks for an hour',
      (await consult.locator('button.bk-go').first().textContent()).trim(), 'Book an hour');
    eq('while the other async service keeps the default wording',
      (await page.locator('.bk-card', { hasText: 'Custom content' }).locator('.bk-meta').first().textContent()).trim(),
      'No calendar needed · made for you');

    const lines = await consult.locator('.bk-inc li').allTextContents();
    eq('everything the hour covers is listed, not just the first few', lines.length, 7);
    eq('in the order it was written', lines.map((t) => t.trim()).join(' · '),
      'Consulting and advisory for your project · An idea session focused on growth and revenue · ' +
      'Go-to-market strategy · Marketing advisory · Community building strategy · ' +
      'Solana networking · Events planning');
  }

} catch (e) { sectionError(e); }
try {
  section('bundles: the rate card');
  {
    await page.evaluate(() => { switchTab('book'); if (typeof backToRateCard === 'function') backToRateCard(); });
    await page.waitForSelector('.bk-pack', { timeout: 15000 });

    const packs = await page.locator('.bk-pack').allTextContents();
    eq('every bundle on offer is on the page', packs.length, 3);

    const four = page.locator('.bk-pack', { hasText: '4× Hosted X Space' });
    const ten = page.locator('.bk-pack', { hasText: '10× Hosted X Space' });
    eq('the four-pack is there', await four.count(), 1);
    eq('the ten-pack is there', await ten.count(), 1);

    // The whole point of a bundle is the per-session price, so it has to be on
    // the card rather than left for the buyer to divide.
    const each4 = (await four.locator('.bk-pack-each').textContent()).replace(/\s+/g, ' ');
    const each10 = (await ten.locator('.bk-pack-each').textContent()).replace(/\s+/g, ' ');
    ok('the four-pack shows what each session costs', /\$150 each/.test(each4), each4);
    ok('the ten-pack shows what each session costs', /\$130 each/.test(each10), each10);
    ok('and both say what the same sessions cost singly',
      /\$800/.test(each4) && /\$2,000/.test(each10), each4 + ' | ' + each10);

    // This is the bug the whole feature was re-priced over: a bigger bundle
    // that cost more each. If it ever comes back, it comes back on screen.
    const n4 = Number(/\$([\d.]+) each/.exec(each4)[1]);
    const n10 = Number(/\$([\d.]+) each/.exec(each10)[1]);
    ok('buying ten is cheaper per session than buying four, on the page', n10 < n4,
      `10× $${n10}/ea vs 4× $${n4}/ea`);

    const save = (await ten.locator('.bk-pack-save').textContent()).replace(/\s+/g, ' ');
    ok('the saving is stated in money and percent', /\$700/.test(save) && /35% off/.test(save), save);

    // A price with halfpennies has to read as a price.
    const custom = page.locator('.bk-pack', { hasText: '4× Custom content' });
    const eachC = (await custom.locator('.bk-pack-each').textContent()).replace(/\s+/g, ' ');
    ok('a fractional per-session price keeps its cents', /\$187\.50 each/.test(eachC), eachC);
  }

} catch (e) { sectionError(e); }
try {
  section('bundles: lock every time in up front');
  {
    await page.evaluate(() => { switchTab('book'); if (typeof backToRateCard === 'function') backToRateCard(); });
    await page.waitForSelector('.bk-pack', { timeout: 15000 });
    await page.locator('.bk-pack', { hasText: '4× Hosted X Space' }).locator('button.bk-go').click();

    await page.waitForSelector('#pack-now', { timeout: 10000 });
    ok('the rate card is out of the way', await page.evaluate(() =>
      getComputedStyle(document.getElementById('bk-packs')).display === 'none'));
    ok('both timings are offered', await page.locator('#pack-later').count() === 1);

    await page.click('#pack-now');
    await page.waitForSelector('.bk-slot', { timeout: 10000 });
    const counter = () => page.textContent('.bk-picked-n');
    ok('it says how many are still needed', /0 of 4 picked/.test(await counter()));
    ok('and will not continue yet',
      await page.evaluate(() => document.querySelector('.bk-picked .bk-go').disabled));

    // Only two slots are served by the mock, so four cannot be reached — which
    // is exactly the state that must not let somebody through to payment.
    // By index, not .first() twice: the list re-renders after each pick and
    // the first free slot is still the one just chosen, so clicking it again
    // un-picks it and the count goes back to nothing.
    const free = await page.locator('.bk-slot:not([disabled])').count();
    for (let i = 0; i < Math.min(free, 2); i++) {
      await page.locator('.bk-slot:not([disabled])').nth(i).click();
      await page.waitForTimeout(80);
    }
    ok('the count follows what was picked', /2 of 4 picked/.test(await counter()), await counter());
    ok('and payment is still out of reach with times missing',
      await page.evaluate(() => document.querySelector('.bk-picked .bk-go').disabled));
  }

} catch (e) { sectionError(e); }
try {
  section('clean URLs: /fees and /launch, with the .html links forwarding to them');
  {
    const rw = VERCEL.rewrites || [];
    for (const name of ['fees', 'launch']) {
      ok('vercel.json rewrites /' + name + ' to /' + name + '.html',
        rw.some((r) => r.source === '/' + name && r.destination === '/' + name + '.html'));
      // The old address forwards to the clean one, so each page has one
      // address. Redirects only apply to what was asked for, never to the
      // rewrite's internal target, so this cannot loop.
      ok('and forwards the old /' + name + '.html to /' + name + ' for good',
        (VERCEL.redirects || []).some((r) => r.source === '/' + name + '.html' &&
          r.destination === '/' + name && r.permanent === true));
      for (const url of [name, name + '.html']) {
        const res = await fetch(SITE + url);
        const body = await res.text();
        ok('/' + url + ' opens the page', res.status === 200 && /<title>/.test(body), 'status ' + res.status);
      }
    }
    ok('vercel.json does not turn on cleanUrls site-wide', VERCEL.cleanUrls !== true);
    const sitemap = fs.readFileSync(siteFile('sitemap.xml'), 'utf8');
    ok('the sitemap lists the Launchpad by its clean URL', /<loc>https:\/\/solquicks\.com\/launch<\/loc>/.test(sitemap));
    eq('and no .html address at all', (sitemap.match(/<loc>[^<]*\.html<\/loc>/g) || []).join(','), '');
  }

} catch (e) { sectionError(e); }
try {
  section('games page: the line under the title');
  {
    // Read from the file rather than opened in a tab: this section only checks
    // wording, and a page stuck waiting on its fonts must not abort the run.
    const html = fs.readFileSync(siteFile('games/index.html'), 'utf8');
    eq('it reads exactly as approved',
      ((html.match(/<p class="page-sub">([^<]*)<\/p>/) || [])[1] || '').trim(), 'Play for free, earn Fox Points.');
    ok('and the old wording is gone', !/Play free, earn/.test(html));
    ok('and holders are not mentioned anywhere on it', !/holder/i.test(html));
  }

} catch (e) { sectionError(e); }
try {
  section('games: the tab the FPS shipped into');
  {
    // Games was a coming-soon page until Moon Rangers went live. The test that
    // still expected one did not merely fail — it ABORTED the run, so every
    // section after it, the referral cards included, stopped being checked at
    // all: 505 of about 680 assertions, for a week.
    await page.evaluate(() => switchTab('games'));
    const panel = page.locator('#panel-games');
    eq('the games tab opens', await panel.count(), 1);
    eq('it is not a coming-soon page any more', await page.locator('#panel-games .soon-lead').count(), 0);
    ok('it links to the game', await panel.locator('a[href="/games/moon-rangers/"]').count() >= 1);
    const text = (await panel.textContent()).replace(/\s+/g, ' ');
    ok('and names it', /Moon Rangers/.test(text), text.slice(0, 90));
    ok('and says it is live rather than coming', /Live/.test(text) && !/still open/.test(text), text.slice(0, 90));
    eq('its menu note matches the games page',
      await page.locator('.nav-item[data-tab="games"] .nav-item-note').first().textContent(),
      'Play for free, earn Fox Points');

    // Put the tab back: the swap sections that follow expect to find it open,
    // and a section that wanders off breaks whatever runs next.
    await page.evaluate(() => switchTab('swap'));
    await page.waitForSelector('#panel-swap.active', { timeout: 10000 });
  }

} catch (e) { sectionError(e); }
try {
  section('it can be installed on a phone');
  {
    // A Seeker user should be able to keep this on the home screen, and the
    // dapp store listing wants the same things a manifest declares.
    const manifest = await page.evaluate(async () => {
      const link = document.querySelector('link[rel="manifest"]');
      if (!link) return null;
      const res = await fetch(link.href);
      return { type: res.headers.get('content-type'), body: await res.json() };
    });
    ok('the page declares a manifest', !!manifest);
    eq('it stands alone rather than opening in a browser tab', manifest.body.display, 'standalone');
    ok('it names itself', /solquicks/i.test(manifest.body.name));
    const sizes = manifest.body.icons.map((i) => i.sizes);
    ok('with the icon sizes a home screen needs', sizes.includes('192x192') && sizes.includes('512x512'), sizes.join(','));
    ok('and one that can be masked to the phone\'s icon shape',
      manifest.body.icons.some((i) => i.purpose === 'maskable'));

    // An icon that 404s leaves a blank square on the home screen.
    const icons = await page.evaluate(async (list) => {
      const out = {};
      for (const src of list) {
        const r = await fetch(new URL(src, location.href).href);
        out[src] = r.status;
      }
      return out;
    }, manifest.body.icons.map((i) => i.src).concat(['/icons/apple-touch-icon.png']));
    ok('every icon it points at exists', Object.values(icons).every((c) => c === 200), JSON.stringify(icons));
  }

} catch (e) { sectionError(e); }
try {
  section('swap: typing a dollar amount');
  {
    // The box means tokens until asked otherwise — that is the default, and
    // the toggle has to convert rather than reinterpret what is typed.
    eq('it starts in the token, named on the toggle', (await page.textContent('#sw-unit')).trim(), 'SOL');
    await page.fill('#sw-in-amount', '2');
    await page.waitForTimeout(300);
    await page.click('#sw-unit');
    eq('switching to dollars converts what was typed', await page.inputValue('#sw-in-amount'), '200.00');
    eq('and the toggle says so', (await page.textContent('#sw-unit')).trim(), '$');
    await page.waitForFunction(() => /≈ 2 SOL/.test(document.getElementById('sw-in-usd').textContent),
      null, { timeout: 10000 });
    ok('the line below says what that buys', true);

    // $50 of SOL at $100 is half a SOL: the quote must ask for 0.5, not 50.
    await page.fill('#sw-in-amount', '50');
    await page.waitForFunction(() => document.getElementById('sw-detail').hidden === false, null, { timeout: 10000 });
    await page.waitForTimeout(400);
    eq('the quote is priced in tokens, not dollars', net.lastQuoteAmount, '500000000');

    await page.click('#sw-unit');
    eq('switching back shows the token amount', await page.inputValue('#sw-in-amount'), '0.5');
    eq('and the toggle names the token again', (await page.textContent('#sw-unit')).trim(), 'SOL');
    await page.fill('#sw-in-amount', '1');
    await page.waitForTimeout(400);
  }

} catch (e) { sectionError(e); }
try {
  section('a direct link to the Moon Rangers tab');
  // #moon restores the tab before the page has finished setting itself up, which
  // once left the explorer empty for anyone following a link straight to it
  warnings.length = 0;
  // a fresh load, not just a hash change: the query makes it a different URL
  await page.goto(SITE + '?arrive=moon#moon', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#an-explore-panel:not([hidden])', { timeout: 20000 });
  // the tab is restored before the script finishes setting up, and reading an
  // address that does not exist yet threw here once, silently
  ok('nothing failed on the way', !warnings.some((w) => /collection did not load/.test(w)), warnings.join(' | '));
  eq('the explorer loads for someone arriving straight there',
    (await page.textContent('#an-explore-count')).trim(), 'All 4 Rangers, rarest first');
  ok('and the collection numbers come with it', /219 still here/.test(await page.textContent('#an-story')));

} catch (e) { sectionError(e); }
try {
  section('swap on a phone: the keyboard stays down until you ask for it');
  {
    // A touch device with no hover: the picker must show the list, not throw a
    // keyboard over it. The tokens someone already holds are the whole point
    // of that first screen.
    const touch = await browser.newContext({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3
    });
    await standIns(touch);
    await touch.addInitScript(testWallet, WALLET);
    await touch.addInitScript(nextShim);
    const phone = await touch.newPage();
    phone.on('pageerror', (e) => pageErrors.push('[phone] ' + e.message));
    await phone.goto(SITE + '#swap', { waitUntil: 'domcontentloaded' });
    await phone.waitForFunction(READY, null, { timeout: 20000 });
    await phone.waitForSelector('#sw-in-token', { state: 'visible', timeout: 20000 });
    await phone.tap('#sw-in-token');
    await phone.waitForSelector('.sw-result-sym');

    const focused = await phone.evaluate(() => document.activeElement && document.activeElement.id);
    ok('opening the picker does not focus the search box', focused !== 'sw-search', 'focus was on ' + focused);
    ok('the tokens you hold are on screen instead',
      (await phone.$$eval('#sw-results .sw-result-sym', (els) => els.map((e) => e.textContent))).length > 0);

    // Tapping it must still work — this is about not doing it uninvited.
    //
    // Clicked rather than tapped. Playwright's synthetic tap does not move
    // focus to an input in Chromium, where a real touch does: that is the
    // browser's own gesture handling, not anything this page controls. Tapping
    // here only ever proved what Playwright does, and it proved it differently
    // depending on where the element happened to sit on the page.
    await phone.tap('#sw-search');
    await phone.click('#sw-search');
    eq('tapping the box still focuses it',
      await phone.evaluate(() => document.activeElement && document.activeElement.id), 'sw-search');
    // The thing that would actually break: code that blurs the box back after
    // the fix for not focusing it uninvited.
    await phone.waitForTimeout(250);
    eq('and nothing takes the focus back off it',
      await phone.evaluate(() => document.activeElement && document.activeElement.id), 'sw-search');
    await touch.close();
  }

} catch (e) { sectionError(e); }
try {
  section('the fee-account page points the rent at tokens swapped here');
  {
    // Each fee account costs real rent, and the site's own swappers are not
    // Solana's top fifty. The page must show what is traded here first.
    const fees = await context.newPage();
    fees.on('pageerror', (e) => pageErrors.push('[fees] ' + e.message));
    await fees.goto(SITE + 'fees', { waitUntil: 'domcontentloaded' });
    await fees.waitForFunction(() => typeof window.solanaWeb3 !== 'undefined', null, { timeout: 20000 });

    // Every mint is a real token mint; no fee account exists yet except USDC's.
    const derived = await fees.evaluate((mints) => {
      const out = {};
      for (const m of mints) out[m] = feeAccountFor(m).toBase58();
      return out;
    }, [USDC, WIF, BONK]);
    const mintAccount = { lamports: 1e9, owner: TOKEN_PROGRAM, data: ['', 'base64'], executable: false, rentEpoch: 0 };
    net.accounts = {};
    for (const m of [USDC, WIF, BONK, RAY]) net.accounts[m] = mintAccount;
    net.accounts[derived[USDC]] = { lamports: 2039280, owner: TOKEN_PROGRAM, data: ['', 'base64'], executable: false, rentEpoch: 0 };

    await fees.click('#connect');            // connecting runs the check itself
    await fees.waitForSelector('#table-wrap table tbody tr', { timeout: 20000 });

    const table = await fees.$$eval('#table-wrap tbody tr', (trs) => trs.map((tr) => ({
      symbol: tr.children[1].textContent.trim(),
      here: tr.children[4].textContent.trim(),
      done: /collecting/.test(tr.children[3].textContent)
    })));
    eq('the most-swapped token here is listed first', table[0].symbol, 'BONK');
    eq('with how often it was swapped', table[0].here, '9×');
    eq('then the next one swapped here', table[1].symbol, 'WIF');
    eq('and a token nobody here has swapped comes after', table[2].symbol, 'USDC');
    eq('one that already collects is marked, not offered', table[2].done, true);

    // Ticking is what spends the money, so it must have a reason behind it.
    const ticks = await fees.$$eval('#table-wrap tbody tr', (trs) => trs.map((tr) => ({
      symbol: tr.children[1].textContent.trim(),
      ticked: !!tr.querySelector('input.pick:checked'),
      offered: !!tr.querySelector('input.pick')
    })));
    const tickedNow = ticks.filter((t) => t.ticked).map((t) => t.symbol).sort();
    eq('the tokens swapped here are ticked', tickedNow.join(','), 'BONK,WIF');
    ok('and nothing else is', ticks.every((t) => t.ticked === (t.symbol === 'BONK' || t.symbol === 'WIF')));

    // The table is painted before the simulations finish, so the summary
    // line is waited for rather than read the instant the table appears.
    await fees.waitForFunction(() => /pay their rent back/.test(document.getElementById('log').textContent), null, { timeout: 20000 }).catch(() => {});
    const logged = await fees.textContent('#log');
    ok('the page names the ones that would pay their rent back', /BONK/.test(logged) && /pay their rent back/.test(logged), logged);
    ok('and no longer says a human has to be told about it', !/Tell Claude/.test(await fees.content()));
    ok('it says the worker picks them up by itself', /15 minutes/.test(await fees.content()));
    ok('the wallet it connected is named, with a way to change it',
      /Use another wallet/.test(await fees.content()));
    ok('and that the rent cannot be got back', /cannot get it back/.test(await fees.content()));

    // xStocks: the busy ones only, because most of the 101 barely trade and
    // rent spent on a token nobody swaps is gone.
    const xs = JSON.parse(fs.readFileSync(siteFile('xstocks.json'), 'utf8'));
    const busy = xs.tokens.filter((t) => t.busy);
    ok('every xStock in the file is a Backed one', xs.tokens.every((t) => t.mint.startsWith('Xs')));
    // A mint asked for by name is a reason of its own: SOL is in neither list
    // here, so it can only be ticked because it was typed in.
    net.accounts[SOL] = mintAccount;
    await fees.fill('#extra', SOL);
    await fees.click('#check');
    await fees.waitForFunction(() => !document.getElementById('check').disabled, null, { timeout: 20000 });
    const withPasted = await fees.$$eval('#table-wrap tbody tr', (trs) => trs.map((tr) => ({
      symbol: tr.children[1].textContent.trim(), ticked: !!tr.querySelector('input.pick:checked')
    })));
    const pastedRow = withPasted.find((t) => t.symbol.startsWith('So11') || t.symbol === 'SOL');
    ok('a mint typed in by hand is ticked', pastedRow && pastedRow.ticked, JSON.stringify(withPasted));
    await fees.fill('#extra', '');

    await fees.click('#xs-busy');
    await fees.waitForFunction(() => document.getElementById('extra').value.length > 0, null, { timeout: 10000 });
    const pasted = await fees.inputValue('#extra');
    eq('the busy xStocks are filled in, not all 101', pasted.split('\n').filter(Boolean).length, busy.length);
    net.accounts[busy[0].mint] = mintAccount;
    await fees.click('#check');
    await fees.waitForFunction(() => !document.getElementById('check').disabled, null, { timeout: 30000 });
    const symbols = await fees.$$eval('#table-wrap tbody tr', (trs) => trs.map((tr) => tr.children[1].textContent.trim()));
    ok('an xStock is listed by its ticker, not the first four characters of its mint',
      symbols.includes(busy[0].symbol), symbols.join(','));
    ok('and they are the ones that trade', pasted.includes(busy[0].mint));
    await fees.click('#xs-busy');
    eq('pressing it twice does not double them up',
      (await fees.inputValue('#extra')).split('\n').filter(Boolean).length, busy.length);
    // The ranking decides the order the budget is spent in, so it has to be
    // the metric asked for and not whatever the list arrived sorted by.
    eq('the column is named after the ranking',
      (await fees.$$eval('#table-wrap thead th', (th) => th.map((e) => e.textContent.trim()))).pop(),
      'Busiest — 24h volume');
    // Changing the ranking re-runs the whole check, which reads the chain. The
    // header and the rows are written separately and the read takes a while,
    // so both are waited for; and the menu is waited for too, because it is
    // disabled while the read runs and a change made in that window used to be
    // swallowed. CI is slow enough to land in exactly that window.
    const rowsNow = () => fees.$$eval('#table-wrap tbody tr', (trs) => trs.map((tr) => tr.children[1].textContent.trim()));
    const ready = () => fees.waitForFunction(
      () => !document.getElementById('rank').disabled && !document.getElementById('check').disabled,
      null, { timeout: 30000 });
    const rankBy = async (rank, heading, was) => {
      await ready();
      await fees.selectOption('#rank', rank);
      await fees.waitForFunction(([h, w]) =>
        new RegExp(h).test(document.querySelector('#table-wrap thead').textContent) &&
        [...document.querySelectorAll('#table-wrap tbody tr')].map((tr) => tr.children[1].textContent.trim()).join(',') !== w,
        [heading, was], { timeout: 30000 });
      return rowsNow();
    };

    const before = (await rowsNow()).join(',');
    const byMcap = await rankBy('mcap', 'Biggest', before);
    // BONK and WIF are swapped here so they lead whatever the ranking. Of the
    // rest, USDC is the busiest by far and RAY barely trades, but RAY is
    // worth five thousand times more — so by market cap RAY must come first.
    ok('ranking by market cap reorders the rest',
      byMcap.includes('RAY') && byMcap.indexOf('RAY') < byMcap.indexOf('USDC'), byMcap.join(','));
    eq('and the figures shown are market caps',
      (await fees.$$eval('#table-wrap tbody tr', (trs) => trs.map((tr) => tr.children[5].textContent.trim())))[byMcap.indexOf('USDC')],
      '$1,000');
    const byVol = await rankBy('volume', 'Busiest', byMcap.join(','));
    ok('and switching back puts the busiest in front again',
      byVol.includes('RAY') && byVol.indexOf('USDC') < byVol.indexOf('RAY'), byVol.join(','));

    // The menu cannot be changed while the read it started is still running.
    // It used to stay live, and a change made then clicked a disabled button
    // and did nothing — the ranking said one thing and the table showed
    // another, with nothing on screen to say why.
    await ready();
    await fees.selectOption('#rank', 'mcap');
    eq('the ranking is held while it is being applied',
      await fees.evaluate(() => document.getElementById('rank').disabled), true);
    await ready();
    eq('and is offered again once the table has caught up',
      await fees.evaluate(() => document.getElementById('rank').disabled), false);

    // Filling a rent budget: ticks the busiest that can be created, and a
    // token the program refuses must not eat a slot in the budget.
    await fees.click('.ghost#none');
    await fees.fill('#budget', '0.0030');          // exactly two at the real rent
    await fees.click('#fill');
    await fees.waitForFunction(() => /ticked — about/.test(document.getElementById('log').textContent),
      null, { timeout: 30000 });
    const filled = await fees.$$eval('#table-wrap input.pick:checked', (e) => e.length);
    eq('the budget decides how many are ticked', filled, 2);
    ok('costed at the rent the chain charges, not a guess',
      /0\.0030 SOL of rent/.test(await fees.textContent('#log')), (await fees.textContent('#log')).slice(-160));
    await fees.click('.ghost#none');

    // A mint the referral program cannot read — every xStock, today — has to
    // be found by simulation and dropped, not discovered when the wallet is
    // already open. One of them used to fail the whole batch.
    net.simFail = true;
    await fees.click('#check');
    await fees.waitForFunction(() => /refused by the referral program/.test(document.getElementById('log').textContent),
      null, { timeout: 30000 });
    const refusedLog = await fees.textContent('#log');
    ok('a refusal is explained, not just reported', /newer Token-2022 extensions/.test(refusedLog), refusedLog.slice(-200));
    // Two refusals for the same reason are one line, not two: a wall of
    // identical red lines reads as a wall of separate problems.
    eq('identical refusals are grouped',
      (refusedLog.match(/cannot be created — Jupiter/g) || []).length, 1);
    const grouped = refusedLog.match(/(\d+) tokens cannot be created — ([^\n]*?)\s{2,}([^\n]+?)(?:\d|$)/);
    ok('the grouped line says how many, and names them',
      grouped && Number(grouped[1]) === grouped[3].split(',').length,
      JSON.stringify(grouped && grouped.slice(1)));
    eq('nothing is left ticked', await fees.$$eval('#table-wrap input.pick:checked', (e) => e.length), 0);
    eq('and the create button is off', await fees.evaluate(() => document.getElementById('create').disabled), true);
    net.simFail = false;

    await fees.click('#xs-all');
    await fees.waitForFunction((n) => document.getElementById('extra').value.split('\n').filter(Boolean).length === n,
      xs.tokens.length, { timeout: 10000 }).catch(() => {});
    eq('the other button offers the whole set',
      (await fees.inputValue('#extra')).split('\n').filter(Boolean).length, xs.tokens.length);
    await fees.close();
  }

} catch (e) { sectionError(e); }
try {
  section('settings survive a reload');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(READY, null, { timeout: 20000 });
  await page.click('.nav-quick-btn[data-tab="swap"]');
  await page.waitForSelector('.sw-protect button.on', { state: 'attached' });
  eq('bot protection is still on', (await page.textContent('.sw-protect button.on')).trim(), 'On');
} catch (e) {
  sectionError(e);
  await page.screenshot({ path: path.join(ROOT, 'test/browser/failure.png') }).catch(() => {});
}

ok('no uncaught errors in the page', pageErrors.length === 0, pageErrors.join(' | '));
ok('the Content-Security-Policy blocked nothing the site needs', cspBlocks.length === 0, cspBlocks.join(' | '));
await browser.close();
server.close();
console.log(`\n${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
