// The owner's approvals page (#approvals): domain purchases and refunds that
// need a person. The stub keeps state and refuses what the Worker refuses, so
// a button that sends the wrong thing fails here.
//
//   npm run build:static && node test/browser/next-approvals.test.mjs

import { start, open, connect, ok, eq, done } from './next-harness.mjs';

const NOW = Date.now();
const BUYER = '7xKpAbCdEfGhJkLmNpQrStUvWxYz123456789ABC9dQm';
const SIG = '5'.repeat(44) + 'xYz'.repeat(14) + 'Ab';
const buy = (id, name, state, more = {}) => ({
  id, name, state, plan_ref: 'P' + id, account_wallet: BUYER, price_cents: 1190, renewal_cents: 1190,
  approved_until: null, buying_at: null, order_id: null, error_code: null, bought_at: null, created_at: NOW - 3600e3, ...more,
});
const who = { plan: 'fox', paid_units: 211_900_000, site_name: 'Ripple Art' };
const NEED = { waiting: 'approve', unknown: 'stuck', refused: 'not_bought', failed: 'not_bought', late: 'confirm', off: 'connect' };

function fake({ live = true, domains = [], refunds = [], refuse = false } = {}) {
  const s = { domains, refunds, refuse, down: false };
  s.worker = (p, url, b, method) => {
    if (!p.startsWith('/api/domains/admin') && !p.startsWith('/api/admin/refunds')) return undefined;
    if (s.refuse) return { status: 401, body: { error: 'not authorised' } };
    if (s.down) return { status: 503, body: { error: 'try again in a minute' } };
    if (p === '/api/domains/admin' && method === 'GET') {
      const needs = s.domains.filter((d) => NEED[d.state]).map((d) => ({ ...d, ...who, ...d.who, need: NEED[d.state] }));
      return {
        live, connected: true, limits: { perDay: 5, monthCents: 30000, eachCents: 6000, perCreator: 3 },
        used: { today: 1, monthCents: 4670 }, count: needs.length + s.refunds.length, needs: { domains: needs, refunds: s.refunds }, domains: s.domains,
      };
    }
    if (p === '/api/admin/refunds/returned') {
      if (b.signature !== SIG) return { status: 409, body: { error: 'that transaction is not on chain' } };
      s.refunds = s.refunds.filter((r) => r.ref !== b.ref);
      return { ok: true };
    }
    const d = s.domains.find((x) => x.id === b.id);
    if (p.endsWith('/approve')) {
      if (b.name !== d.name || b.priceCents !== d.price_cents) return { status: 409, body: { error: 'the name and price have to match' } };
      d.state = 'approved';
    } else if (p.endsWith('/close')) d.state = b.as;
    else if (p.endsWith('/return')) {
      d.state = 'returned';
      s.refunds.push({ ref: d.plan_ref + '-domain', buyer: BUYER, usdc: d.price_cents * 10000, created_at: NOW, domain: d.name });
    }
    return { domain: d };
  };
  return s;
}
const env = await start();
const phone = { width: 390, height: 844 };
const page = async (s, opts = {}) => open(env, env.NEW, '/#approvals', { wallet: true, signedIn: true, viewport: phone, worker: s.worker, ...opts });
const title = (b, t) => b.page.locator('.ap h1', { hasText: t }).waitFor();
const card = (b, t) => b.page.locator('.ap-list > li', { hasText: t });
const posts = (b) => b.calls.filter((c) => c.method === 'POST' && /admin/.test(c.path));
const fits = (b) => b.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);

try {
  {
    const s = fake({
      domains: [buy('a', 'ripple-art.com', 'waiting'), buy('b', 'nightowl.club', 'unknown'), buy('d', 'lunafoxes.com', 'bought', { bought_at: NOW })],
      refunds: [{ ref: 'Pz-domain', buyer: BUYER, usdc: 24_800_001, created_at: NOW, domain: 'gone.xyz' }],
    });
    const b = await page(s);
    await title(b, '3 things need you');
    const a = await card(b, 'ripple-art.com').innerText();
    for (const t of ['Approve a name', '$11.90', '$21.90', 'Ripple Art, Fox plan', '$211.90', '24 hours']) ok('the name to approve says ' + t, a.includes(t), a);
    const limits = await b.page.locator('.ap').innerText();
    ok('the limits are shown', limits.includes('1 of 5') && limits.includes('$46.70 of $300.00'), limits);
    ok('a bought one is under recent, one waiting is not', /lunafoxes\.com\s+Bought/.test(limits) && (limits.match(/ripple-art\.com/g) || []).length === 1, limits);
    ok('nothing says buying is off', !limits.includes('switched off'));
    ok('it fits a phone', await fits(b));
    const small = await b.page.locator('.ap button').evaluateAll((l) => l.filter((x) => x.offsetHeight < 44).map((x) => x.textContent));
    eq('every button is big enough to tap', small.join(), '');
    if (process.env.SHOT) await b.page.waitForTimeout(1500), await b.page.screenshot({ path: process.env.SHOT + '-phone.png', fullPage: true });

    await card(b, 'ripple-art.com').getByRole('button', { name: 'Approve $11.90' }).click();
    await title(b, '2 things need you');
    eq('approving says back the name and the price', JSON.stringify(posts(b).pop().body), JSON.stringify({ id: 'a', name: 'ripple-art.com', priceCents: 1190 }));
    ok('and sends the session', posts(b).pop().auth === 'Bearer tok');

    const before = posts(b).length;
    await card(b, 'nightowl').getByRole('button', { name: 'It was bought' }).click();
    eq('one tap closes nothing', posts(b).length, before);
    await card(b, 'nightowl').getByRole('button', { name: 'Go back' }).click();
    await card(b, 'nightowl').getByRole('button', { name: "It wasn't bought" }).click();
    await card(b, 'nightowl').getByRole('button', { name: 'Yes, not bought' }).click();
    await card(b, 'nightowl').getByText('Not bought', { exact: true }).waitFor();
    eq('the second tap does', JSON.stringify(posts(b).pop().body), JSON.stringify({ id: 'b', as: 'failed' }));

    ok('a failed one is not offered again', await card(b, 'nightowl').getByRole('button', { name: 'Try again' }).count() === 0);
    await card(b, 'nightowl').getByRole('button', { name: 'Send $11.90 back' }).click();
    await card(b, 'nightowl').getByRole('button', { name: 'Yes, send it back' }).click();
    await card(b, '$11.90 to').waitFor();
    ok('sending it back lists the money to send', (await card(b, '$11.90 to').innerText()).includes('nightowl.club was not bought'));

    const r = card(b, 'gone.xyz');
    ok('the exact amount is shown', (await r.innerText()).includes('Send exactly 24.800001 USDC'), await r.innerText());
    if (b.page.context().browser().browserType().name() === 'chromium') {
      await r.getByRole('button', { name: 'Copy the wallet' }).click();
      await b.page.getByText('Wallet copied.').waitFor();
      eq('the whole wallet is copied', await b.page.evaluate(() => navigator.clipboard.readText()), BUYER);
    }
    await r.getByRole('button', { name: "I've sent it" }).click();
    const check = r.getByRole('button', { name: 'Check the payment' });
    ok('nothing pasted, nothing to check', await check.isDisabled());
    await r.getByLabel('Paste the transaction link').fill('https://solscan.io/account/' + BUYER);
    ok('a wallet link is not a payment', await check.isDisabled());
    await r.getByLabel('Paste the transaction link').fill('https://solscan.io/tx/' + SIG.replace('5', '4'));
    await check.click();
    await b.page.locator('.ap-err').waitFor();
    ok('the wrong payment is refused in words', (await b.page.locator('.ap-err').innerText()).includes('not on chain'));
    ok('and the money is still listed', await r.count() === 1);
    await r.getByLabel('Paste the transaction link').fill('https://solscan.io/tx/' + SIG + '?cluster=mainnet');
    await check.click();
    await title(b, '1 thing needs you');
    eq('only the signature is sent', JSON.stringify(posts(b).pop().body), JSON.stringify({ ref: 'Pz-domain', signature: SIG }));

    s.down = true;
    await b.page.getByRole('button', { name: 'Refresh' }).click();
    await b.page.locator('.ap-err').waitFor();
    ok('a failed refresh keeps what was there', await card(b, '$11.90 to').count() === 1);
    eq('no page errors', b.errors.join(' | '), '');
    await b.close();
  }
  {
    const b = await page(fake({ live: false, domains: [
      buy('t', 'taken.com', 'refused', { error_code: 'name_taken', who: { site_name: null, plan: null, paid_units: null } }),
      buy('r', 'retry.com', 'refused', { error_code: 'price_changed' }),
      buy('l', 'late.com', 'late', { confirm_by: Date.UTC(2027, 0, 9, 12) }), buy('o', 'off.com', 'off')] }));
    await title(b, '4 things need you');
    ok('an email nobody answered says who and by when', /Ripple Art has until Jan 9/.test(await card(b, 'late.com').innerText()), await card(b, 'late.com').innerText());
    ok('one not connected says so', /doesn't open Ripple Art yet/.test(await card(b, 'off.com').innerText()));
    const t = await card(b, 'taken.com').innerText();
    ok('a taken name says so and is not offered again', t.includes('somebody else') && !t.includes('Try again'), t);
    ok('with no site yet it shows the wallet', t.includes('7xKp…9dQm') && !t.includes('null'), t);
    ok('one that can be tried again is', (await card(b, 'retry.com').innerText()).includes('Try again'));
    ok('it says buying is off', (await b.page.locator('.ap').innerText()).includes('switched off'));
    eq('no page errors', b.errors.join(' | '), '');
    await b.close();
  }
  {
    const b = await page(fake());
    await title(b, 'Nothing needs you');
    eq('nothing waiting, no list', await b.page.locator('.ap-list').count(), 0);
    ok('it is not in the menu', !/Approvals/.test(await b.page.locator('#nav-menu').textContent()));
    await b.close();
  }
  {
    const b = await page(fake({ refuse: true }));
    await b.page.locator('.ap-err').waitFor();
    const t = await b.page.locator('.ap').innerText();
    ok('another wallet is told to switch, and sees nothing', t.includes('Switch to your Seeker wallet') && !t.includes('Spending limits'), t);
    await b.close();
  }
  {
    const b = await page(fake(), { signedIn: false });
    await b.page.locator('.ap').getByRole('button', { name: 'Connect a wallet' }).waitFor();
    await connect(b.page);
    await b.page.locator('.ap').getByRole('button', { name: 'Sign in' }).waitFor();
    eq('signed out, nothing is asked for', b.calls.filter((c) => /admin/.test(c.path)).length, 0);
    await b.close();
  }
} finally { await env.stop(); }
process.exit(done());
