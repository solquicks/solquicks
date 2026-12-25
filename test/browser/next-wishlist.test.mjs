// The wishlist redesign: one row per item, as approved (option A). A row has
// to carry a picture, what the thing is, and the member's own reason for
// wanting it — the reason is what makes a stranger buy it, and the old row
// showed none of the three.
//
// There was no browser test for this page at all before this file, so the
// whole redesign was previously unverified in a browser.
//
//   npm run build:static && node test/browser/next-wishlist.test.mjs

import { start, open, ok, eq, done } from './next-harness.mjs';

const env = await start();

// A 1x1 PNG and a 1x1 WebP. Real data URLs, because the page is asked to put
// them in an <img> and a broken one would still pass a string comparison.
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const FACE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

const ME = {
  profile: { id: 'p_1', handle: 'foxfan', display: 'Fox Fan', wallet: null,
    email: 'fan@example.com', emailOk: true, ranger: true, avatar: FACE },
  wishlist: { used: 1, allowed: 3 },
};

// Mine is the full row; the stranger's is the bare one, so the same test sees
// both the complete design and what it degrades to.
const MINE = {
  id: 'w_1', url: 'https://www.amazon.com/dp/B0ABCDEFGH',
  title: 'Noise-cancelling headphones',
  summary: 'Over-ear, wired, for long train journeys',
  note: 'I work from trains three days a week and cannot hear myself think.',
  photo: '/api/wishlist/photo/w_1?v=abc123', price: 328, country: 'US',
  by: 'Fox Fan', handle: 'foxfan', avatar: FACE, added: Date.now(),
};
const THEIRS = {
  id: 'w_2', url: 'https://www.ebay.com/itm/123456789012',
  title: null, summary: null, note: null, photo: null, price: null,
  country: 'GB', by: 'Ria', handle: 'ria', avatar: null, added: Date.now(),
};

const LIST = { community: [MINE, THEIRS], owner: [], buying: true };

const load = async (over = {}) => {
  const posted = [];
  const b = await open(env, env.NEW, '/#wishlist', {
    signedIn: true,
    worker: (p, _u, body, method) => {
      if (p === '/api/profile') return ME;
      if (p === '/api/wishlist' && method === 'GET') return over.list || LIST;
      if (p === '/api/wishlist/edit') { posted.push(body); return { saved: true }; }
      return undefined;
    },
  });
  await b.page.waitForTimeout(1200);
  b.posted = posted;
  return b;
};

try {
  {
    const b = await load();

    eq('both items are on the page', await b.page.locator('.wl-item').count(), 2);

    // --- the row carries the three things it was missing -----------------
    const mine = b.page.locator('.wl-item').first();

    const shot = mine.locator('.wl-shot img');
    eq('the item has a picture', await shot.count(), 1);

    // The address, not the bytes. The list used to carry every picture
    // inline, which made a long list a multi-megabyte response.
    // Asserted by its tail rather than its whole address: the API base is
    // substituted at build time, and pinning it here would make this test
    // fail on a build that is perfectly correct.
    const src = await shot.getAttribute('src');
    ok('it is fetched from its own address on the worker',
      src.endsWith('/api/wishlist/photo/w_1?v=abc123') && /^https?:\/\//.test(src), src);
    ok('and is not inlined into the page', !/base64/.test(src), src.slice(0, 40));
    eq('pictures below the fold are not fetched until needed',
      await shot.getAttribute('loading'), 'lazy');

    // Contained, not cropped: cropping the middle out of a product shot is
    // how you lose the product.
    eq('the picture is fitted, not cropped',
      await shot.evaluate((e) => getComputedStyle(e).objectFit), 'contain');

    eq('what the thing is', await mine.locator('.wl-what').innerText(),
      'Over-ear, wired, for long train journeys');
    ok('and why they want it',
      /cannot hear myself think/.test(await mine.locator('.wl-quote').innerText()));

    // The two are different things and must not collapse into one line.
    const separate = await mine.evaluate((e) =>
      !!e.querySelector('.wl-what') && !!e.querySelector('.wl-quote'));
    ok('what it is and why they want it are separate', separate);

    // --- the price is theirs, and says so ---------------------------------
    const price = await mine.locator('.wl-price').innerText();
    eq('the price is shown as roughly', price, '~$328');
    ok('and it is marked as approximate, not as a quote',
      /rough/i.test(await mine.locator('.wl-price').getAttribute('title') || ''));

    // --- who is asking ----------------------------------------------------
    eq('the member\'s own picture is on their row',
      await mine.locator('.wl-pfp img').getAttribute('src'), FACE);

    // --- my row vs somebody else's ----------------------------------------
    eq('my own row offers no Buy button', await mine.locator('.wl-buy').count(), 0);
    ok('it offers Edit instead', (await mine.innerText()).includes('Edit'));
    ok('and Take down', (await mine.innerText()).includes('Take down'));

    const theirs = b.page.locator('.wl-item').nth(1);
    eq('somebody else\'s row can be bought', await theirs.locator('.wl-buy').count(), 1);
    ok('and says who it is for', (await theirs.locator('.wl-buy').innerText()).includes('Ria'));
    eq('their row offers no Edit', (await theirs.innerText()).includes('Edit'), false);

    // --- a bare row still reads ------------------------------------------
    eq('an item with no picture falls back to a letter', await theirs.locator('.wl-noshot').count(), 1);
    eq('with no empty picture frame', await theirs.locator('.wl-shot img').count(), 0);
    eq('no price is invented', await theirs.locator('.wl-price').count(), 0);
    eq('and no empty quote box is drawn', await theirs.locator('.wl-quote').count(), 0);

    // --- it is a row, not a card in a grid --------------------------------
    const beside = await mine.evaluate((e) => {
      const s = e.querySelector('.wl-shot').getBoundingClientRect();
      const b2 = e.querySelector('.wl-body').getBoundingClientRect();
      return b2.left >= s.right - 2 && b2.top < s.bottom;
    });
    ok('the text sits beside the picture, not under it', beside);

    const stacked = await b.page.evaluate(() => {
      const [a, c] = document.querySelectorAll('.wl-item');
      return c.getBoundingClientRect().top >= a.getBoundingClientRect().bottom - 2;
    });
    ok('and the items are stacked one per row', stacked);

    await b.close();
  }

  // --- editing ------------------------------------------------------------
  {
    const b = await load();
    const mine = b.page.locator('.wl-item').first();

    eq('the fields are not shown until Edit is pressed', await mine.locator('.wl-edit').count(), 0);
    await mine.getByRole('button', { name: 'Edit' }).click();
    await b.page.waitForTimeout(200);
    eq('pressing Edit opens them', await mine.locator('.wl-edit').count(), 1);

    // Pre-filled, so an edit does not mean retyping everything.
    eq('the reason is already in the box',
      await mine.locator('.wl-edit textarea').inputValue(),
      'I work from trains three days a week and cannot hear myself think.');

    // The two fields that must not be editable here: both decide what is
    // actually bought and where it goes.
    const labels = await mine.locator('.wl-edit').innerText();
    ok('it says the link and the address cannot be changed here',
      /link and where it ships cannot be changed/i.test(labels), labels.slice(0, 120));
    eq('and there is no field for either',
      await mine.locator('.wl-edit input[type=url]').count(), 0);

    await mine.locator('.wl-edit input[type=number]').fill('299');
    await mine.getByRole('button', { name: 'Save' }).click();
    await b.page.waitForTimeout(400);

    eq('saving sends one edit', b.posted.length, 1);
    eq('for the right item', b.posted[0].id, 'w_1');
    eq('with the new price', b.posted[0].price, '299');

    // The picture is no longer in the list to copy, so an edit that does not
    // touch it must say nothing about it at all -- the worker leaves out what
    // an edit does not mention. Sending an empty string here would have
    // deleted a picture the member never asked to remove.
    eq('and says nothing about the picture it did not touch',
      'image' in b.posted[0], false);

    await b.close();
  }

  // --- on a phone ---------------------------------------------------------
  {
    const posted = [];
    const b = await open(env, env.NEW, '/#wishlist', {
      signedIn: true, phone: true, viewport: { width: 375, height: 760 },
      worker: (p, _u, body, method) => {
        if (p === '/api/profile') return ME;
        if (p === '/api/wishlist' && method === 'GET') return LIST;
        if (p === '/api/wishlist/edit') { posted.push(body); return { saved: true }; }
        return undefined;
      },
    });
    await b.page.waitForTimeout(1200);

    const fits = await b.page.evaluate(() => {
      const r = document.querySelector('.wl-item').getBoundingClientRect();
      return r.right <= window.innerWidth + 1;
    });
    ok('a row does not run off the side of a phone', fits);

    const stillBeside = await b.page.evaluate(() => {
      const e = document.querySelector('.wl-item');
      const s = e.querySelector('.wl-shot').getBoundingClientRect();
      const b2 = e.querySelector('.wl-body').getBoundingClientRect();
      return b2.left >= s.right - 2;
    });
    ok('and the picture stays beside the text', stillBeside);

    await b.close();
  }
  // --- the page's owner can take anything off it -------------------------
  {
    const removed = [];
    const b = await open(env, env.NEW, '/#wishlist', {
      signedIn: true,
      worker: (p, _u, body, method) => {
        if (p === '/api/profile') return ME;
        if (p === '/api/wishlist' && method === 'GET') return { ...LIST, moderator: true };
        if (p === '/api/wishlist/remove') { removed.push(body); return { removed: true }; }
        return undefined;
      },
    });
    await b.page.waitForTimeout(1200);

    const theirs = b.page.locator('.wl-item').nth(1);
    ok('the owner gets a Take down on somebody else\'s row',
      (await theirs.innerText()).includes('Take down'));
    eq('and can still buy it', await theirs.locator('.wl-buy').count(), 1);
    eq('but not edit it', (await theirs.innerText()).includes('Edit'), false);

    await theirs.getByRole('button', { name: 'Take down' }).click();
    await b.page.waitForTimeout(400);
    eq('taking it down asks for the right item', removed.length && removed[0].id, 'w_2');

    await b.close();
  }

  // Without the flag, nobody else's row offers it.
  {
    const b = await open(env, env.NEW, '/#wishlist', {
      signedIn: true,
      worker: (p, _u, _b, method) => {
        if (p === '/api/profile') return ME;
        if (p === '/api/wishlist' && method === 'GET') return { ...LIST, moderator: false };
        return undefined;
      },
    });
    await b.page.waitForTimeout(1200);
    const theirs = b.page.locator('.wl-item').nth(1);
    eq('an ordinary member gets no Take down on another row',
      (await theirs.innerText()).includes('Take down'), false);
    await b.close();
  }

} catch (e) {
  ok('the suite ran to the end', false, (e && e.stack) || String(e));
} finally {
  await env.stop();
}

done();
