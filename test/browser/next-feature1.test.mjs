// Feature 1 (Contact tab + sponsored slot) on the Next.js build (out/), served as Vercel will serve it.
// The Worker is stubbed; nothing leaves the machine.
//
//   npm run build:static && node test/browser/next-contact.test.mjs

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

const RIPPLE = {
  slug: 'ripple', name: 'Ripple', handle: '@ripple', tagline: 'Making waves',
  avatar: 'https://img.test/ripple.png',
  socials: [
    { id: 'x', name: 'X (Twitter)', label: '@ripple', href: 'https://x.com/ripple' },
    { id: 'email', name: 'Email', label: 'hi@ripple.io', href: 'mailto:hi@ripple.io' },
    // Never stored by the Worker, but if it ever were, it must not become a link.
    { id: 'bad', name: 'Bad', label: 'x', href: 'javascript:alert(1)' },
  ],
  topTabs: ['swap', 'store', 'book'], moreTabs: ['cleanup'],
};
const EMPTY = { ...RIPPLE, slug: 'quiet', name: 'Quiet', tagline: 'Nothing yet', socials: [] };

const server = createServer().listen(0);
await new Promise((r) => server.once('listening', r));
const base = 'http://localhost:' + server.address().port;
const browser = await chromium.launch();

async function open(path, { live = null, override = null, siteFail = 0 } = {}) {
  const page = await browser.newPage();
  const errors = [];
  const events = [];
  page.on('pageerror', (e) => errors.push(e.message));
  if (override) {
    await page.route('**/banner.json', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ active: override }) }));
  }
  await page.route(/workers\.dev/, (route) => {
    const url = new URL(route.request().url());
    let body = {};
    if (url.pathname === '/api/banner/live') body = { slot: live };
    if (url.pathname === '/api/wishlist') body = { community: [], owner: [], buying: false };
    if (url.pathname === '/api/banner/event') events.push(JSON.parse(route.request().postData() || '{}'));
    if (url.pathname === '/api/site') {
      // With a JSON body, deliberately: an error that parses cleanly, carries
      // no `site`, and so read as "nobody has claimed this name" was the bug.
      if (siteFail) {
        return route.fulfill({ status: siteFail, contentType: 'application/json',
          body: JSON.stringify({ error: 'nope' }) });
      }
      const slug = url.searchParams.get('slug');
      body = { site: slug === 'ripple' ? RIPPLE : slug === 'quiet' ? EMPTY : null };
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
  await page.goto(base + path);
  return { page, errors, events };
}

const cards = (page) => page.$$eval('#panel-links .link-card', (els) => els.map((e) => ({
  href: e.getAttribute('href'),
  name: e.querySelector('.link-name').textContent.trim(),
  label: e.querySelector('.link-handle').textContent.trim(),
  target: e.getAttribute('target') || '',
  rel: e.getAttribute('rel') || '',
})));

try {
  console.log('main site');
  {
    const { page, errors } = await open('/');
    await page.waitForSelector('#panel-links.active .hm-page');
    const mine = await page.$$eval('.hm-social a', (els) => els.map((e) => ({
      name: e.getAttribute('aria-label'), href: e.getAttribute('href'), target: e.target, rel: e.rel, icon: !!e.querySelector('svg path'),
    })));
    eq('seven links on the business card', mine.map((c) => c.name).join(','),
      'X (Twitter),YouTube,TikTok,Twitch,Kick,Discord,GitHub');
    eq('same addresses', mine.map((c) => c.href).join(' '),
      'https://x.com/solquicks https://youtube.com/@solquicks https://tiktok.com/@solquicks https://twitch.tv/solquicks ' +
      'https://kick.com/solquicks https://discord.gg/Zt7WDvcaxA https://github.com/solquicks');
    ok('all open in a new tab without the referrer', mine.every((c) => c.target === '_blank' && /noopener/.test(c.rel) && /noreferrer/.test(c.rel)));
    ok('every link has its icon', mine.every((c) => c.icon));
    ok('the email address is not in the page', !/mailto:|gmail/i.test(await page.content()));

    const back = () => page.$eval('.hm-back', (e) => !e.inert);
    ok('the card starts on its front', !(await back()));
    await page.focus('.hm-flip');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => !document.querySelector('.hm-back').inert);
    ok('Contact me turns it over, from the keyboard too', await back());
    await page.waitForFunction(() => document.activeElement?.textContent === 'Back').then(() => ok('and focus follows it', true), () => ok('and focus follows it', false));
    ok('my Telegram and Email are shown', await page.locator('#site-contact').isVisible());
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('.hm-back').inert);
    ok('Back turns it back', !(await back()));

    eq('the sections in the agreed order', await page.$$eval('.hm-page section h2', (h) => h.map((x) => x.textContent).join(' | ')),
      'Launch your own website | Book the Fox | Earn on your USDC | Swap any token on Solana | Take the fox home | Clean up your wallet | Stake a Moon Ranger | Community wishlist | Referrals | Games');
    eq('Launch goes to the launch page', await page.getAttribute('.hm-launch a', 'href'), '/launch');
    ok('services are listed without prices', /Hosted X Space/.test(await page.textContent('.hm-book')) && !/\$/.test(await page.textContent('.hm-book')));
    eq('each with an arrow', await page.locator('.hm-row .hm-arrow').count(), 6);
    eq('both games side by side', await page.$$eval('.hm-play a', (els) => els.map((e) => e.getAttribute('href')).join() + ' ' + (els[0].offsetTop === els[1].offsetTop)), '/games/moon-rangers/,/games/going-postal/ true');
    for (const [sel, panel] of [['.hm-book .hm-act', 'book'], ['.hm-row', 'book'], ['.hm-save button', 'defi'], ['.hm-swap button', 'swap'], ['.hm-merch button', 'store'],
      ['.hm-wallet button', 'cleanup'], ['.hm-moon button', 'moon'], ['.hm-wish button', 'wishlist'], ['.hm-refer button', 'referrals'], ['.hm-games button', 'games']]) {
      await page.click(sel);
      const opened = await page.waitForSelector(`#panel-${panel}.active`, { timeout: 3000 }).then(() => true, () => false);
      ok(sel + ' opens ' + panel, opened && (await page.evaluate(() => scrollY)) === 0);
      await page.click('#nav-trigger');
      await page.click('.nav-item[data-tab="links"]');
      await page.waitForSelector('#panel-links.active .hm-page');
    }
    for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok('nothing runs off the side at ' + width, over <= 0, over);
    }
    await page.setViewportSize({ width: 1280, height: 800 });

    eq('the front page is in the menu as Home', (await page.textContent('.nav-item[data-tab="links"] .nav-item-name')).trim(), 'Home');
    // Wallet Manager is back out of the Profile: it takes a cut of the rent it
    // reclaims, so it has to be findable by someone who has never signed in.
    eq('Wallet Manager is a menu row again', await page.locator('.nav-item[data-tab="portfolio"]').count(), 1);
    eq('named in full', (await page.textContent('.nav-item[data-tab="portfolio"] .nav-item-name')).trim(), 'Wallet Manager');
    // The Wishlist is in BOTH: the menu row is how a browser finds something
    // to buy, the Profile copy is where a member edits their own listings.
    eq('the Wishlist is a menu row too', await page.locator('.nav-item[data-tab="wishlist"]').count(), 1);
    await page.evaluate(() => { location.hash = '#book'; });
    await page.waitForSelector('#panel-book.active');
    const sides = () => page.$$eval('.panel.active .bk-switch button', (b) => b.map((x) => x.textContent.trim() + (x.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(' | '));
    eq('Services opens the rate card', await sides(), 'Services* | Contact');
    eq('at the address it always had', await page.evaluate(() => location.hash), '#book');
    await page.click('.panel.active .bk-switch button:has-text("Contact")');
    await page.waitForSelector('#panel-links.active');
    // The panel going active and the card turning are two steps. Reading both
    // the moment the first finishes asks whether the card has turned before it
    // has been told to, which is a race this lost about nine times in ten.
    await page.waitForFunction(() => !document.querySelector('.hm-back')?.inert);
    ok('Contact opens the card on its contact side', await page.locator('#site-contact').isVisible() && (await back()));
    eq('and Contact at the bare address', await page.evaluate(() => location.hash), '');
    await page.waitForTimeout(600); // the switch's own address change settles first
    for (const [hash, panel] of [['#services', 'book'], ['#contact', 'links'], ['#book', 'book'], ['#links', 'links']]) {
      await page.evaluate((h) => { location.hash = h; }, hash);
      await page.waitForSelector(`#panel-${panel}.active`, { timeout: 3000 }).then(() => ok(hash + ' opens it', true), () => ok(hash + ' opens it', false));
    }
    eq('no page errors', errors.join(' | '), '');
    await page.close();
  }

  console.log('creator site');
  {
    const { page, errors } = await open('/c/ripple');
    await page.waitForFunction(() => document.querySelector('#site-handle')?.textContent.includes('ripple'));
    const theirs = await cards(page);
    eq('only the safe links they gave', theirs.length, 2);
    eq('a handle is a link to the platform', theirs[0].href, 'https://x.com/ripple');
    eq('named as the platform', theirs[0].name, 'X (Twitter)');
    eq('showing what they typed', theirs[0].label, '@ripple');
    ok('opened without the referrer', /noopener/.test(theirs[0].rel), theirs[0].rel);
    eq('an email is a mailto', theirs[1].href, 'mailto:hi@ripple.io');
    ok('not opened in a new tab', theirs[1].target === '' && theirs[1].rel === '', theirs[1]);
    ok('my name is nowhere on their contact page', !/solquicks/i.test(await page.textContent('#panel-links')));
    ok('my contact buttons are hidden', !(await page.locator('#site-contact').isVisible()));
    eq('Contact is still in their menu', await page.locator('.nav-item[data-tab="links"]').count(), 1);
    eq('with no switch to services of mine', await page.locator('.bk-switch').count(), 0);
    eq('the cleanup they picked is in their menu', await page.locator('.nav-item[data-tab="cleanup"]').count(), 1);
    await page.goto(base + '/c/ripple#cleanup');
    await page.reload();
    await page.waitForSelector('#panel-cleanup.active');
    eq('with no switch to a portfolio they do not have', await page.locator('.wm-switch').count(), 0);
    eq('no page errors', errors.join(' | '), '');
    await page.close();
  }

  console.log('creator site with no links yet');
  {
    const { page } = await open('/c/quiet');
    await page.waitForSelector('#panel-links .soon');
    eq('no link cards', await page.locator('#panel-links .link-card').count(), 0);
    eq('their name instead', (await page.textContent('#panel-links .soon-lead')).trim(), 'Quiet');
    eq('and their tagline', (await page.textContent('#panel-links .soon-what')).trim(), 'Nothing yet');
    await page.close();
  }

  console.log('sponsored slot, unsold');
  {
    const { page, errors, events } = await open('/');
    await page.waitForSelector('#banner.visible');
    eq('says it is open', await page.locator('#banner-art').innerText(), 'This space is open for an ad');
    eq('one click to book', (await page.textContent('#banner .banner-go')).trim(), 'Book it');
    await page.click('#banner');
    await page.waitForFunction(() => document.querySelector('#panel-book')?.classList.contains('active'));
    eq('clicking it opens Book The Fox', await page.evaluate(() => location.hash), '#book');
    eq('nothing counted for an unsold slot', events.length, 0);
    eq('no page errors', errors.join(' | '), '');
    await page.close();
  }

  console.log('sponsored slot, booked');
  {
    const live = { sponsor: 'Acme', headline: 'Rockets, cheap', url: 'https://acme.test/go', image_url: 'https://img.test/acme.png' };
    const { page, errors, events } = await open('/', { live });
    await page.waitForSelector('#banner.visible');
    eq('marked as an ad', (await page.textContent('#banner-tag')).trim(), 'Paid ad');
    eq('their headline', (await page.textContent('#banner-headline')).trim(), 'Rockets, cheap');
    eq('their name', (await page.textContent('#banner-sponsor')).trim(), 'Acme');
    eq('their art', await page.getAttribute('#banner-art img', 'src'), 'https://img.test/acme.png');
    eq('links to them', await page.getAttribute('#banner', 'href'), 'https://acme.test/go');
    ok('in a new tab, marked sponsored', /sponsored/.test(await page.getAttribute('#banner', 'rel')) &&
      (await page.getAttribute('#banner', 'target')) === '_blank');
    await page.waitForFunction(() => true);
    await page.waitForTimeout(200);
    eq('a view is counted', JSON.stringify(events), JSON.stringify([{ slot: 'ad:Acme', kind: 'view' }]));
    const [popup] = await Promise.all([page.waitForEvent('popup'), page.click('#banner')]);
    await popup.close();
    await page.waitForTimeout(200);
    eq('and the click', JSON.stringify(events[1]), JSON.stringify({ slot: 'ad:Acme', kind: 'click' }));
    eq('no page errors', errors.join(' | '), '');
    await page.close();
  }

  console.log('the header names every tab');
  for (const [hash, name] of [['swap', 'Token Swap'], ['store', 'Merch'], ['book', 'Book The Fox'], ['defi', 'Savings'], ['games', 'Games'], ['moon', 'Moon Rangers'], ['referrals', 'Referrals'], ['portfolio', 'Wallet Manager'], ['check', 'Token Check']]) {
    // Opened by its own address: changing the hash of a page that is still
    // starting up can be undone by the router, on a machine slow enough.
    const { page, errors } = await open('/#' + hash);
    await page.waitForSelector('#panel-' + hash + '.active');
    eq(hash, (await page.textContent('.tab-head h1')).trim(), name);
    eq(hash + ': no page errors', errors.join(' | '), '');
    await page.close();
  }

  console.log('the header credits who a page runs on, and links to them');
  const CREDITS = {
    swap: ['Jupiter https://jup.ag/'], store: ['Store.fun https://store.fun/'], defi: ['Reflect https://reflect.money/'],
    wishlist: ['Sp3nd https://www.sp3nd.shop/'], mine: ['Sat Rush https://satrush.io/'], travel: ['Nomadz https://nomadz.xyz/'],
    gacha: ['Slabz https://slabz.com/', 'Collector Crypt https://collectorcrypt.com/'], book: [], games: [],
  };
  for (const width of [390, 800, 1440]) {
    for (const [hash, want] of Object.entries(CREDITS)) {
      const { page } = await open('/#' + hash);
      await page.setViewportSize({ width, height: 900 });
      await page.waitForSelector('#panel-' + hash + '.active');
      await page.waitForFunction(() => [...document.querySelectorAll('.tab-by img')].every((i) => i.complete));
      const got = await page.evaluate(() => {
        const head = document.querySelector('.tab-head').getBoundingClientRect();
        const h1 = document.querySelector('.tab-head h1');
        const range = document.createRange(); range.selectNodeContents(h1);
        const name = range.getBoundingClientRect();
        const by = document.querySelector('.tab-by');
        const links = [...document.querySelectorAll('.tab-by a')];
        const box = by && by.getBoundingClientRect();
        return {
          links: links.map((a) => a.textContent.trim() + ' ' + a.href),
          says: by ? by.firstElementChild.textContent : '',
          safe: links.every((a) => a.target === '_blank' && /noopener/.test(a.rel)),
          logos: links.every((a) => a.querySelector('img').naturalWidth > 0),
          clear: !box || (box.right <= head.right && box.bottom <= head.bottom + 1 && (box.left >= name.right || box.top >= h1.getBoundingClientRect().bottom)),
          middle: box ? Math.abs((box.left + box.right) / 2 - (head.left + head.right) / 2) : 0,
          fits: document.documentElement.scrollWidth <= innerWidth,
        };
      });
      const at = hash + ' at ' + width + ': ';
      eq(at + 'the right names and links', got.links.join(), want.join());
      if (want.length) eq(at + 'says so', got.says, 'Powered By:');
      eq(at + 'opens safely, logos load, clear of the name, page fits', [got.safe, got.logos, got.clear, got.fits].join(), 'true,true,true,true');
      if (width === 1440) eq(at + 'in the middle', got.middle < 2, true);
      await page.close();
    }
  }

  console.log('the turned-over card names every platform');
  for (const width of [390, 1440]) {
    const { page } = await open('/');
    await page.setViewportSize({ width, height: 844 });
    // A click before React has taken the page over does nothing.
    await page.waitForFunction(() => Object.keys(document.querySelector('.hm-flip')).some((k) => k.startsWith('__react')));
    const small = await page.locator('#contact-card').boundingBox();
    await page.click('.hm-flip');
    await page.waitForTimeout(700);
    const big = await page.locator('#contact-card').boundingBox();
    ok(width + ': it grows', big.width > small.width && big.height > small.height, [small, big]);
    ok(width + ': it stays on the screen', big.x >= 0 && big.x + big.width <= width, big);
    const words = await page.$$eval('.hm-back a', (els) => els.map((e) => e.innerText.trim()));
    eq(width + ': names', words.join(','), 'Telegram,Email,X,YouTube,TikTok,Twitch,Kick,Discord,GitHub');
    eq(width + ': none cut off', await page.$$eval('.hm-back a', (els) => els.filter((e) => e.scrollWidth > e.clientWidth).length), 0);
    ok(width + ': clear of the next section', await page.evaluate(() => document.querySelector('#contact-card').getBoundingClientRect().bottom <= document.querySelector('.hm-launch').getBoundingClientRect().top));
    await page.close();
  }

  console.log('sponsored slot, manual override and a bad link');
  {
    const { page } = await open('/', { override: { sponsor: 'Off-platform', headline: 'Hi', url: 'javascript:alert(1)', emoji: '🚀' } });
    await page.waitForSelector('#banner.visible');
    eq('banner.json is used when nothing is booked', (await page.textContent('#banner-sponsor')).trim(), 'Off-platform');
    eq('its emoji when it has no image', (await page.textContent('#banner-art')).trim(), '🚀');
    eq('a non-https link is never used', await page.getAttribute('#banner', 'href'), '#');
    await page.close();
  }
  {
    const { page } = await open('/', { override: { sponsor: 'Old', headline: 'Over', url: 'https://old.test', until: '2020-01-01' } });
    await page.waitForSelector('#banner.visible');
    ok('an expired override is not shown', /open for an ad/.test(await page.textContent('#banner-art')));
    await page.close();
  }
  console.log('a shop that cannot be reached is not a name nobody took');
  for (const status of [500, 429]) {
    const { page } = await open('/c/ripple', { siteFail: status });
    await page.waitForSelector('#no-site .soon-lead');
    const text = await page.evaluate(() => document.querySelector('#no-site').textContent);
    ok(status + ' says the site cannot load', /can't load right now/.test(text), text.slice(0, 160));
    ok(status + ' never says the name is unclaimed', !/not been claimed/.test(text), text.slice(0, 160));
    ok(status + ' does not claim there is no site at the address',
      !/No site at this address/.test(text), text.slice(0, 160));
    // The dangerous one: our own shop at their address, our prices and our
    // wallet, with nothing on screen looking wrong.
    eq(status + ' does not render my site instead', await page.locator('#site-handle').count(), 0);
    await page.close();
  }

  console.log('and a real empty answer still reads as unclaimed');
  {
    const { page } = await open('/c/nobody');
    await page.waitForSelector('#no-site .soon-lead');
    const text = await page.evaluate(() => document.querySelector('#no-site').textContent);
    ok('a 200 with no site still says the name is unclaimed', /not been claimed/.test(text), text.slice(0, 160));
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
