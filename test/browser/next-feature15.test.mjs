// A creator's own colours, heading font and pixel-art picture on their site:
// what they chose is worn, what guards somebody's money is not repainted, and
// nothing they chose can become a style rule.
import { start, open, ok, eq, done } from './next-harness.mjs';

const env = await start();
const LOOK = { bg: '#0b0b14', card: '#16162a', ink: '#f4f2ff', accent: '#22d3ee', font: 'space', pixel: true };
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const site = (brand) => ({ slug: 'ripple', name: 'Ripple', handle: 'ripple', tagline: 'Waves', avatar: PNG, socials: [], topTabs: ['swap', 'book', 'store'], moreTabs: ['cleanup'], brand });
const visit = (brand, path = '/c/ripple', opts = {}) =>
  open(env, env.NEW, path, { ...opts, worker: (p) => (p === '/api/site' ? { site: brand === undefined ? null : site(brand) } : undefined) });
const style = (page, sel, prop) => page.$eval(sel, (el, p) => getComputedStyle(el).getPropertyValue(p).trim(), prop);
const ready = (page) => page.waitForFunction(() => document.querySelector('#site-handle')?.textContent.includes('ripple') && !document.documentElement.classList.contains('site-loading'));

{
  const { page, errors, close } = await visit(LOOK, '/c/ripple', { wallet: true });
  await ready(page);
  eq('the page is their colour', await style(page, 'body', 'background-color'), 'rgb(11, 11, 20)');
  eq('the text too', await style(page, 'body', 'color'), 'rgb(244, 242, 255)');
  eq('the accent', await style(page, 'html', '--orange'), '#22d3ee');
  ok('headings use their font', /Space Grotesk/.test(await style(page, '#site-handle', 'font-family')), await style(page, '#site-handle', 'font-family'));
  eq('the font comes from Google Fonts and nowhere else', await page.$$eval('link[rel=stylesheet][href*="Space"]', (l) => l.map((x) => new URL(x.href).host).join()), 'fonts.googleapis.com');
  eq('pixel art stays crisp', await style(page, '#site-avatar', 'image-rendering'), 'pixelated');
  eq('dark text on a bright accent', await style(page, 'html', '--on-accent'), '#15101f');
  eq('our badge keeps our colours', await style(page, '.powered', 'background-color'), 'rgb(46, 36, 64)');

  await page.click('#wallet-chip');
  await page.waitForSelector('.wm-sheet');
  eq('the wallet window is the house one', await style(page, '.wm-sheet', '--card'), '#fff');
  eq('with its own text colour', await style(page, '.wm-sheet', 'color'), 'rgb(46, 36, 64)');
  await page.keyboard.press('Escape');

  // The panels that ask for money or warn somebody, put on the page as they
  // are written, must read as the house ones whatever the site looks like.
  const pinned = await page.evaluate(() => ['bk-flow house', 'sw-warnbox', 'sw-safety fi-verdict bad', 'cl-confirm'].map((c) => {
    const el = document.createElement('div'); el.className = c; el.innerHTML = '<p>x</p>';
    document.querySelector('.profile').appendChild(el);
    const s = getComputedStyle(el); const out = [c, s.getPropertyValue('--ink').trim(), s.getPropertyValue('--orange').trim()].join('|').toLowerCase();
    el.remove(); return out;
  }));
  ok('payment, warning and burn panels keep the house colours', pinned.every((p) => p.endsWith('|#2e2440|#f0821e')), pinned);
  eq('no page errors', errors.join(), '');
  await close();
}

// Every coloured or soft piece of text, on the hardest cards the Worker lets
// through: fixed reds and greens once faded to almost nothing on these.
for (const [label, look] of [
  ['mid-blue card, black text', { bg: '#ffffff', card: '#28a0cd', ink: '#000000', accent: '#28a0cd' }],
  ['pink card, black text', { bg: '#e892a8', card: '#ee7f9c', ink: '#000000', accent: '#d64570' }],
  ['green card, white text', { bg: '#0b0b14', card: '#14532d', ink: '#ffffff', accent: '#2fa463' }],
  ['dark red card, white text', { bg: '#7a1f1f', card: '#3b0a1a', ink: '#ffffff', accent: '#000000' }],
]) {
  const { page, close } = await visit({ ...LOOK, ...look });
  await ready(page);
  const worst = await page.evaluate(() => {
    const px = (c) => { const x = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; };
    const lum = ([r, g, b]) => { const f = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const out = [];
    for (const surface of ['var(--bg)', 'var(--card)', 'var(--cream)', 'var(--orange-soft)']) {
      const box = document.createElement('div'); box.style.background = surface; document.body.appendChild(box);
      for (const c of ['sw-result-warn', 'sw-warn', 'sw-msg bad', 'sw-msg good', 'bk-msg bad', 'bk-msg good', 'card-buy-note bad', 'card-buy-note ok', 'plushie-note bad',
        'mint-warning', 'df-risk', 'sw-safe sw-safe-caution', 'sw-safe sw-safe-issuer', 'sw-safe sw-safe-clean', 'cf-outcome win', 'cf-outcome lose', 'sw-foot', 'bk-save', 'cl-rent', 'fi-up', 'fi-down', 'sw-up', 'sw-down']) {
        const el = document.createElement('div'); el.className = c; el.textContent = 'x'; box.appendChild(el);
        const s = getComputedStyle(el);
        const back = px(s.backgroundColor)[3] ? px(s.backgroundColor) : px(getComputedStyle(box).backgroundColor);
        const [hi, lo] = [lum(px(s.color)), lum(back)].sort((a, b) => b - a);
        out.push([(hi + 0.05) / (lo + 0.05), c + ' on ' + surface]);
        el.remove();
      }
      box.remove();
    }
    return out.sort((a, b) => a[0] - b[0])[0];
  });
  ok(label + ': every warning and note reads at 4.5:1 or better', worst[0] >= 4.45, worst);
  await close();
}

for (const [name, brand] of [
  ['no brand', null],
  ['a colour that is a rule', { ...LOOK, bg: 'red;} body{display:none' }],
  ['a colour with a url', { ...LOOK, accent: 'url(https://evil.test/x)' }],
  ['a colour in a list', { ...LOOK, ink: ['#f4f2ff'] }],
]) {
  const { page, errors, close } = await visit(brand);
  await ready(page);
  eq(name + ': the house look', await style(page, 'body', 'background-color'), 'rgb(217, 228, 235)');
  eq(name + ': no page errors', errors.join(), '');
  await close();
}
{
  const { page, close } = await visit({ ...LOOK, font: 'constructor' });
  await ready(page);
  ok('a font not on the list is ignored', /Baloo 2/.test(await style(page, '#site-handle', 'font-family')) && !(await page.$('link[href*="constructor"]')));
  await close();
}
{
  const { page, close } = await open(env, env.NEW, '/#links');
  await page.waitForSelector('#site-handle');
  eq('our own site is untouched', await style(page, 'body', 'background-color'), 'rgb(217, 228, 235)');
  eq('and carries no brand mark', await page.evaluate(() => document.documentElement.dataset.brand), undefined);
  await close();
}

await env.stop();
process.exit(done());
