// Feature 7 (Referrals tab), checked against the answers saved in reference/.
//
//   npm run build:static && node test/browser/next-feature7.test.mjs

import { start, open, compare, text, ok, eq, done } from './next-harness.mjs';
import { reference } from './reference.mjs';

const env = await start();

const withFile = (body, status = 200) => ({
  before: (page) => page.route('**/referrals.json', (r) => r.fulfill({ status, contentType: 'application/json', body: typeof body === 'string' ? body : JSON.stringify(body) })),
});

const read = async (page) => {
  await page.waitForSelector('#panel-referrals.active');
  await page.waitForTimeout(600);
  return {
    intro: await text(page, '#ref-intro'),
    list: await text(page, '#ref-list'),
    links: await page.$$eval('#ref-list a', (els) => els.map((e) => [e.getAttribute('href'), e.target, e.rel, e.textContent.trim()].join(' '))),
    logos: await page.$$eval('#ref-list .ref-logo', (els) => els.map((e) => e.tagName + ':' + (e.getAttribute('src') || e.textContent))),
    tab: await page.$eval('.nav-item[data-tab="referrals"]', (e) => !e.hidden),
  };
};

try {
  console.log('the real file');
  await compare(env, 'real file', '/#referrals', {}, read).then(({ b, newR }) => {
    ok('lists the platforms', newR.links.length >= 3, newR.links.length);
    ok('every link is sponsored and opens apart', newR.links.every((l) => / _blank noopener noreferrer sponsored /.test(l)));
    return b.close();
  });

  console.log('an empty file');
  await compare(env, 'empty', '/#referrals', withFile({ items: [] }), read).then(({ b, newR }) => {
    ok('says it is coming', /Coming soon/i.test(newR.list), newR.list);
    return b.close();
  });

  console.log('no file at all');
  await compare(env, 'missing', '/#referrals', withFile('not found', 404), read).then(({ b }) => b.close());

  console.log('awkward entries');
  const items = [
    { name: 'Good', url: 'https://good.example/r/x', tag: 'Tag', what: 'Does a thing.', youGet: 'A thing.', cta: 'Join', logo: '/img/referrals/superteam.jpg' },
    { name: 'NoLogo', url: 'https://nologo.example' },
    { name: 'broken logo', url: 'https://b.example', logo: '/img/referrals/nope.jpg' },
    { name: 'Script', url: 'javascript:alert(1)' },
    { name: '<b>Markup</b>', url: 'https://m.example', what: '<img src=x onerror=alert(1)>' },
    { url: 'https://nameless.example' },
    { name: 'No url' },
  ];
  await compare(env, 'awkward', '/#referrals', withFile({ items }), read).then(async ({ b, newR }) => {
    eq('entries without a name or url are left out', newR.links.length, 5);
    ok('a javascript: link becomes #', newR.links[3].startsWith('# '), newR.links[3]);
    ok('a broken logo falls back to its letter', newR.logos[2] === 'DIV:B', newR.logos);
    ok('markup in the file is shown as text', (await b.page.locator('#ref-list b').count()) === 0 && newR.list.includes('<b>Markup</b>'));
    return b.close();
  });

  console.log('read again on every open');
  const counts = {};
  {
    const b = await open(env, env.NEW, '/#referrals');
    await b.page.waitForTimeout(500);
    let n = 0;
    await b.page.route('**/referrals.json', (r) => { n++; return r.continue(); });
    await b.page.evaluate(() => { location.hash = '#links'; }); // Contact is a half of Book The Fox now, not a menu row
    await b.page.waitForSelector('#panel-links.active');
    await b.page.click('#nav-trigger');
    await b.page.click('.nav-item[data-tab="referrals"]');
    await b.page.waitForTimeout(400);
    counts.new = n;
    await b.close();
  }
  counts.saved = reference('times read again', counts.new);
  ok('fetched again on reopening', counts.new >= 1, counts);
  eq('as many times as saved', counts.new, counts.saved);
} finally {
  await env.stop();
}
process.exit(done());
