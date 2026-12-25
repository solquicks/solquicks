  const API = 'https://solquicks-points.solquicks-45c.workers.dev';

  // Everything the creator has chosen so far. One object so the preview and
  // the launch call can never disagree about what is being built.
  const draft = {
    code: null, name: '', handle: '', tagline: '', avatar: '', socials: {},
    picked: [], wallet: null, slug: '', domain: '', slugOk: false, domainOk: false,
    // Which kind of address: 'none' is a solquicks.com address only, 'own' is
    // a domain the creator already has. Buying one through us is not built.
    domainMode: 'none',
    brand: null
  };
  let FEATURES = [];
  let SOCIALS = [];
  let AVATAR_MAX = 400000;
  let ROOT = 'solquicks.com';

  // The address a creator can actually hand out. <slug>.solquicks.com has no
  // DNS behind it yet, so printing it would be a promise the address cannot
  // keep. One function here and one in the Worker; both change together when
  // wildcard DNS exists.
  function publicAddress(slug) {
    return ROOT + '/c/' + slug;
  }
  let TOKENS_LIVE = false, TOKEN_MAX = 49, PLATFORM = 1;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const note = (id, text, kind) => { const el = $(id); el.textContent = text; el.className = 'msg' + (kind ? ' ' + kind : ''); };

  async function api(path, opts) {
    const res = await fetch(API + path, Object.assign({
      headers: { 'Content-Type': 'application/json' }
    }, opts || {}));
    const body = await res.json().catch(() => ({}));
    return { status: res.status, body: body };
  }

  // ── steps ──────────────────────────────────────────────────────────────
  const STEPS = ['start', 'brand', 'feats', 'wallet', 'domain', 'launch', 'done'];
  let at = 'start';

  function toStep(name) {
    if (name === 'feats' && !draft.name.trim()) {
      note('brand-msg', 'Your site needs a name.', 'bad');
      return;
    }
    if (name === 'feats' && lookTrouble(draft.brand)) {
      note('brand-msg', lookTrouble(draft.brand), 'bad');
      return;
    }
    note('brand-msg', '', '');
    if (name === 'wallet' && draft.picked.length < TOP_SLOTS) {
      note('feats-msg', 'Fill all three slots in your top bar first.', 'bad');
      return;
    }
    at = name;
    for (const s of STEPS) {
      const card = $('s-' + s);
      if (!card) continue;
      const shown = s === name;
      card.hidden = !shown;
      // Earlier steps are done; the start card stays out of the way once the
      // code is accepted.
      card.classList.toggle('done', false);
    }
    if (name === 'launch') paintReview();
    // Not on the last step. The site exists by then and launchSite has just
    // thrown the draft away — saving here wrote it straight back, and offered
    // them a resume of a name they had already taken.
    if (name !== 'done') saveDraft();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ── the pitch ──────────────────────────────────────────────────────────
  function paintFeatures() {
    const live = FEATURES.filter((f) => f.live).map((f) => f.name);
    const soon = FEATURES.filter((f) => !f.live).map((f) => f.name);
    $('feats-all').hidden = !live.length;
    $('feats-live').innerHTML = live.map((n) => '<li>' + esc(n) + '</li>').join('');
    $('feats-soon').textContent = soon.length ? 'On the way: ' + soon.join(', ') + '.' : '';
  }

  async function checkCode() {
    const code = ($('code').value || '').trim();
    if (!code) { note('code-msg', 'Put your test code in.', 'bad'); return; }
    $('code-go').disabled = true;
    note('code-msg', 'Checking…', '');
    const r = await api('/api/launch/invite', { method: 'POST', body: JSON.stringify({ code: code }) });
    $('code-go').disabled = false;
    if (r.status !== 200) { note('code-msg', (r.body && r.body.error) || 'That did not work.', 'bad'); return; }
    draft.code = r.body.code;
    note('code-msg', '', '');
    toStep('brand');
  }

  // ── brand ──────────────────────────────────────────────────────────────
  function bindBrand() {
    const map = { 'f-name': 'name', 'f-handle': 'handle', 'f-tagline': 'tagline', 'f-avatar': 'avatar' };
    for (const [id, key] of Object.entries(map)) {
      $(id).addEventListener('input', function () {
        draft[key] = this.value;
        // A name typed here is the obvious first guess at an address, right up
        // until the creator has said otherwise.
        if (key === 'name' && !draft.slug) $('f-slug').placeholder = slugify(this.value) || 'yourname';
        paintPreview();
        touchDraft();
      });
    }
  }

  // ── the links on their contact page ────────────────────────────────────
  function paintSocials() {
    document.getElementById('socials').innerHTML = SOCIALS.map(function (p) {
      return '<div class="soc-row"><label for="soc-' + esc(p.id) + '">' + esc(p.name) + '</label>' +
        '<input type="text" id="soc-' + esc(p.id) + '" data-soc="' + esc(p.id) + '" ' +
        'maxlength="200" spellcheck="false" placeholder="' + esc(p.hint) + '"/></div>';
    }).join('');
    document.getElementById('socials').addEventListener('input', function (ev) {
      const el = ev.target.closest('[data-soc]');
      if (!el) return;
      const v = el.value.trim();
      if (v) draft.socials[el.dataset.soc] = v; else delete draft.socials[el.dataset.soc];
      touchDraft();
      paintPreview();
    });
  }

  const socialList = () => Object.keys(draft.socials).map((id) => ({ id: id, value: draft.socials[id] }));
  const socialName = (id) => (SOCIALS.find((p) => p.id === id) || { name: id }).name;

  // ── their look ─────────────────────────────────────────────────────────
  // Four colours, a heading typeface, and whether the picture is pixel art.
  // null means the standard look. The worker checks all of it again
  // (brandProblem there), and the site mixes its softer shades from the four.
  const HOUSE = { bg: '#d9e4eb', card: '#ffffff', ink: '#2e2440', accent: '#f0821e', font: 'baloo', pixel: false };
  const ROLES = [['bg', 'Page'], ['card', 'Cards'], ['ink', 'Text'], ['accent', 'Accent']];
  const HEX = /^#[0-9a-f]{6}$/i;
  const READABLE = 7;     // same bar as the worker
  let FONTS = [];

  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const hexOf = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hexOf(x.map((v, i) => v + (y[i] - v) * t)); };
  function lum(hex) {
    const p = rgb(hex).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
    return 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2];
  }
  const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  function hsl(hex) {
    const [r, g, b] = rgb(hex).map((v) => v / 255);
    const hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 2;
    if (!d) return [0, 0, l];
    const h = hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
  }
  function fromHsl(h, s, l) {
    const a = s * Math.min(l, 1 - l);
    return hexOf([0, 8, 4].map((n) => { const k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }));
  }

  function lookTrouble(look) {
    if (!look) return null;
    for (const [role, name] of ROLES) if (!HEX.test(look[role] || '')) return name + ' needs a colour code like #2E2440.';
    if (contrast(look.ink, look.bg) < READABLE) return 'Your text would be too faint to read on the page.';
    if (contrast(look.ink, look.card) < READABLE) return 'Your text would be too faint to read on the cards.';
    return null;
  }

  // Nudges colours only as far as they have to go. A mid-tone page can carry
  // neither dark nor light text, so the page moves first and the text after.
  function readable(look) {
    const out = Object.assign({}, look);
    const end = lum(out.bg) < 0.18 ? '#ffffff' : '#000000';
    const away = end === '#ffffff' ? '#000000' : '#ffffff';
    for (const role of ['bg', 'card']) {
      for (let i = 0; i < 40 && contrast(end, out[role]) < READABLE + 1.5; i++) out[role] = mix(out[role], away, 0.08);
    }
    for (let i = 0; i < 60 && (contrast(out.ink, out.bg) < READABLE || contrast(out.ink, out.card) < READABLE); i++) {
      out.ink = i === 59 ? end : mix(out.ink, end, 0.1);
    }
    return out;
  }

  /// A whole look from one colour.
  function lookFrom(accent, dark) {
    const [h, s] = hsl(accent);
    return Object.assign({}, draft.brand || HOUSE, { accent: accent }, dark
      ? { bg: fromHsl(h, Math.min(s, 0.35), 0.08), card: fromHsl(h, Math.min(s, 0.3), 0.14), ink: fromHsl(h, Math.min(s, 0.3), 0.95) }
      : { bg: fromHsl(h, Math.min(s, 0.5), 0.93), card: '#ffffff', ink: fromHsl(h, Math.min(s, 0.45), 0.14) });
  }

  /// The strongest colour in a picture: common and vivid beats either alone.
  function mainColour(src) {
    return new Promise(function (resolve, reject) {
      const img = new Image();
      img.onerror = function () { reject(new Error('Could not read that picture.')); };
      img.onload = function () {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, size, size);
        const px = ctx.getImageData(0, 0, size, size).data;
        const bins = new Map();
        for (let i = 0; i < px.length; i += 4) {
          if (px[i + 3] < 128) continue;
          const key = (px[i] >> 5) + ',' + (px[i + 1] >> 5) + ',' + (px[i + 2] >> 5);
          const b = bins.get(key) || [0, 0, 0, 0];
          b[0] += px[i]; b[1] += px[i + 1]; b[2] += px[i + 2]; b[3]++;
          bins.set(key, b);
        }
        let best = null, top = 0;
        bins.forEach(function (b) {
          const hex = hexOf([b[0] / b[3], b[1] / b[3], b[2] / b[3]]);
          const [, s, l] = hsl(hex);
          const score = Math.sqrt(b[3]) * (0.02 + s * (1 - Math.abs(2 * l - 1)));
          if (score > top) { top = score; best = hex; }
        });
        if (best) resolve(best); else reject(new Error('That picture is empty.'));
      };
      img.src = src;
    });
  }

  async function lookFromPicture(tone) {
    // Only an uploaded picture: a browser will not let a page read the pixels
    // of a picture that lives on somebody else's site.
    if (!/^data:image\/(png|jpeg|webp);base64,/.test(draft.avatar)) {
      note('look-msg', 'Upload your picture first, with the button above.', 'bad');
      return;
    }
    try {
      const accent = await mainColour(draft.avatar);
      setLook(readable(lookFrom(accent, tone === 'dark')), 'Taken from your picture. Change anything you like.');
    } catch (e) { note('look-msg', (e && e.message) || 'That did not work.', 'bad'); }
  }

  /// Colours, a font and pixel art out of whatever was pasted: a brand kit, a
  /// list of codes, JSON. Named ones go where their name says; the rest are
  /// guessed (the vivid one is the accent, the lightest the page).
  function readKit(text) {
    const NAMES = [['card', /card|surface|panel/i], ['bg', /back\s?ground|\bbg\b|canvas|\bpage\b/i],
      ['accent', /accent|primary|highlight|\bpop\b/i], ['ink', /\btext\b|\bink\b|\bcopy\b/i]];
    const got = {}, loose = [];
    for (const line of String(text).split(/\r?\n/)) {
      const parts = line.split(/(#(?:[0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-z]))/i);
      // "Accent #F00" or "#F00 accent": whichever side the line starts with.
      const before = /[a-z]/i.test(parts[0]);
      for (let i = 1; i < parts.length; i += 2) {
        let hex = parts[i].toLowerCase();
        if (hex.length === 4) hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
        const label = parts[before ? i - 1 : i + 1] || '';
        const role = NAMES.find((n) => n[1].test(label));
        if (role && !got[role[0]]) got[role[0]] = hex; else if (!loose.includes(hex)) loose.push(hex);
      }
    }
    if (!Object.keys(got).length && !loose.length) return null;
    const take = function (role, score) {
      if (got[role] || !loose.length) return;
      loose.sort((a, b) => score(b) - score(a));
      got[role] = loose.shift();
    };
    take('accent', (c) => { const v = hsl(c); return v[1] * (1 - Math.abs(2 * v[2] - 1)); });
    take('bg', lum);
    take('ink', (c) => contrast(c, got.bg || '#ffffff'));
    const dark = got.bg ? lum(got.bg) < 0.18 : false;
    const base = lookFrom(got.accent || (draft.brand || HOUSE).accent, dark);
    if (got.bg && !got.card) got.card = mix(got.bg, '#ffffff', dark ? 0.08 : 0.75);
    const look = Object.assign(base, got);
    const font = FONTS.find((f) => new RegExp('\\b' + f.name + '\\b').test(text));
    if (font) look.font = font.id;
    if (/pixel[ -]?art/i.test(text)) look.pixel = !/(not|no|isn't)\s+pixel|pixel[ -]?art\W{0,4}(no|false)\b/i.test(text);
    return look;
  }

  function lookFromText() {
    const look = readKit($('look-text').value);
    if (!look) { note('look-msg', 'No colour codes in there. They look like #7C3AED.', 'bad'); return; }
    const fixed = readable(look);
    const moved = ROLES.some(([r]) => fixed[r] !== look[r]);
    $('look-paste').hidden = true;
    setLook(fixed, moved ? 'Applied, and adjusted a little so your text is easy to read.' : 'Applied.');
  }

  function togglePaste() {
    $('look-paste').hidden = !$('look-paste').hidden;
    if (!$('look-paste').hidden) $('look-text').focus();
  }
  function fixLook() { if (draft.brand) setLook(readable(draft.brand), 'Adjusted so your text is easy to read.'); }
  function resetLook() { setLook(null, 'Back to the standard look.'); }

  function setLook(look, said) {
    const wasPixel = !!(draft.brand && draft.brand.pixel);
    draft.brand = look;
    touchDraft();
    paintLook();
    if (said && !lookTrouble(look)) note('look-msg', said, 'ok');
    if (wasPixel !== !!(look && look.pixel) && pictureFile) pickPicture(pictureFile);
  }

  function paintLook() {
    const look = draft.brand || HOUSE;
    for (const [role] of ROLES) {
      if (HEX.test(look[role])) $('c-' + role).value = look[role];
      const box = $('x-' + role);
      if (document.activeElement !== box) box.value = look[role];
    }
    $('look-font').value = look.font;
    $('look-pixel').checked = look.pixel;
    $('look-reset').hidden = !draft.brand;
    const wrong = lookTrouble(draft.brand);
    note('look-msg', wrong || '', wrong ? 'bad' : '');
    $('look-fix').hidden = !wrong || ROLES.some(([r]) => !HEX.test(look[r]));
    if (!wrong) wearLook();
  }

  /// The preview, wearing it. A look that cannot be read is not shown.
  function wearLook() {
    const frame = document.querySelector('.pv-frame');
    const b = draft.brand;
    frame.classList.toggle('branded', !!b);
    frame.classList.toggle('pixel', !!(b && b.pixel));
    if (!b) { frame.removeAttribute('style'); return; }
    const white = contrast('#ffffff', b.accent), black = contrast('#15101f', b.accent);
    const vars = {
      '--bg': b.bg, '--card': b.card, '--ink': b.ink, '--orange': b.accent,
      '--cream': mix(b.bg, b.card, 0.55), '--ink-soft': mix(b.card, b.ink, 0.86), '--muted': mix(b.card, b.ink, 0.74),
      '--orange-deep': mix(b.ink, b.accent, 0.45), '--pv-on': white >= black ? '#ffffff' : '#15101f'
    };
    const font = FONTS.find((f) => f.id === b.font);
    if (font) {
      vars['--pv-font'] = "'" + font.name + "'";
      const id = 'font-' + font.id;
      if (!$(id)) {
        const link = document.createElement('link');
        link.id = id; link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=' + font.name.replace(/ /g, '+') + ':wght@600;700&display=swap';
        document.head.appendChild(link);
      }
    }
    for (const k of Object.keys(vars)) frame.style.setProperty(k, vars[k]);
  }

  function bindLook() {
    // Nothing to offer until the worker that stores it is live.
    if (!FONTS.length) return;
    $('look').hidden = false;
    $('swatches').innerHTML = ROLES.map(([role, name]) =>
      '<div class="swatch"><span>' + name + '</span><input type="color" id="c-' + role + '" aria-label="' + name + ' colour"/>' +
      '<input type="text" id="x-' + role + '" maxlength="7" spellcheck="false" aria-label="' + name + ' colour code"/></div>').join('');
    $('look-font').innerHTML = FONTS.map((f) => '<option value="' + esc(f.id) + '">' + esc(f.name) + '</option>').join('');
    const change = (part) => setLook(Object.assign({}, draft.brand || HOUSE, part));
    for (const [role] of ROLES) {
      $('c-' + role).addEventListener('input', function () { change({ [role]: this.value }); });
      $('x-' + role).addEventListener('input', function () {
        const v = this.value.trim();
        change({ [role]: (v[0] === '#' ? v : '#' + v).toLowerCase() });
      });
    }
    $('look-font').addEventListener('change', function () { change({ font: this.value }); });
    $('look-pixel').addEventListener('change', function () { change({ pixel: this.checked }); });
    paintLook();
  }

  // ── a picture they upload ──────────────────────────────────────────────
  // Resized here rather than sent whole. A phone photo is several megabytes
  // and a 256px square is all the page ever shows, so shrinking it first is
  // the difference between this working and timing out on mobile data.
  let pictureFile = null;   // kept so ticking pixel art can redraw it crisp
  function readPicture(file) {
    return new Promise(function (resolve, reject) {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
        reject(new Error('pictures only — PNG, JPEG or WebP'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = function () { reject(new Error('could not read that file')); };
      reader.onload = function () {
        const img = new Image();
        img.onerror = function () { reject(new Error('that file is not a picture')); };
        img.onload = function () {
          const size = 256;
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = size;
          const ctx = canvas.getContext('2d');
          // Cropped square from the middle, which is how it is shown.
          const side = Math.min(img.width, img.height);
          // Pixel art is enlarged square by square; smoothing would blur it.
          ctx.imageSmoothingEnabled = !(draft.brand && draft.brand.pixel);
          ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
          // Re-encoded by the canvas, so whatever was in the original file —
          // metadata, a payload dressed as an image — does not come with it.
          resolve(canvas.toDataURL('image/png'));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function pickPicture(file) {
    note('avatar-msg', 'Reading…', '');
    try {
      const data = await readPicture(file);
      if (data.length > AVATAR_MAX) throw new Error('that picture is too big even once shrunk');
      draft.avatar = data;
      pictureFile = file;
      touchDraft();
      document.getElementById('f-avatar').value = '';
      document.getElementById('f-avatar').placeholder = 'Uploaded ✓';
      note('avatar-msg', 'Picture ready.', 'ok');
      paintPreview();
    } catch (e) {
      note('avatar-msg', (e && e.message) || 'That did not work.', 'bad');
    }
  }

  const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32);

  // ── features ───────────────────────────────────────────────────────────
  // The three slots are the whole model: picks fill them in order, and once
  // they are full everything else goes in the menu. Explicit slots rather
  // than "the first three you pick", which asked people to hold an ordering
  // in their head and gave them no way to see it.
  const TOP_SLOTS = 3;

  function paintFeats() {
    const top = draft.picked.slice(0, TOP_SLOTS);
    const rest = draft.picked.slice(TOP_SLOTS);
    const full = top.length === TOP_SLOTS;

    $('slots').innerHTML = Array.from({ length: TOP_SLOTS }, function (_, i) {
      const id = top[i];
      return id
        ? '<div class="slot filled"><span class="slot-name">' + esc(nameOf(id)) + '</span>' +
          '<button type="button" class="slot-drop" data-drop="' + esc(id) + '" ' +
          'aria-label="Remove ' + esc(nameOf(id)) + ' from the top bar">×</button></div>'
        : '<div class="slot">Slot ' + (i + 1) + '</div>';
    }).join('');

    $('feats-head').textContent = full
      ? 'Anything else goes in the menu'
      : 'Pick ' + (TOP_SLOTS - top.length) + ' more for the top bar';

    $('feats').innerHTML = FEATURES.map(function (f) {
      const i = draft.picked.indexOf(f.id);
      const on = i >= 0;
      const where = !on ? '' : i < TOP_SLOTS ? 'In the top bar' : 'In the menu';
      return '<button type="button" class="feat' + (on ? ' on' : '') + '" data-id="' + esc(f.id) + '">' +
        '<span class="feat-name">' + esc(f.name) + '</span>' +
        '<span class="feat-blurb">' + esc(f.blurb) + '</span>' +
        '<span class="feat-foot">' +
          '<span class="feat-where">' + (on ? '✓ ' + where : '') + '</span>' +
          '<span>' + (f.live ? '' : 'Coming soon') + '</span>' +
        '</span></button>';
    }).join('');

    $('picked').textContent = !top.length
      ? 'Nothing in your top bar yet.'
      : !full
        ? top.map(nameOf).join(', ') + ' in the top bar — ' + (TOP_SLOTS - top.length) + ' slot' +
          (TOP_SLOTS - top.length === 1 ? '' : 's') + ' still free.'
        : 'Top bar: ' + top.map(nameOf).join(', ') +
          (rest.length ? ' · In the menu: ' + rest.map(nameOf).join(', ') : ' · nothing in the menu yet');
    paintPreview();
  }

  const nameOf = (id) => (FEATURES.find((f) => f.id === id) || { name: id }).name;

  function featClick(ev) {
    const card = ev.target.closest('[data-id]');
    if (!card) return;
    const id = card.dataset.id;
    const i = draft.picked.indexOf(id);
    if (i >= 0) draft.picked.splice(i, 1); else draft.picked.push(id);
    touchDraft();
    note('feats-msg', '', '');
    paintFeats();
  }

  /// Taking one out of a slot. Everything after it moves up, so the page a
  /// creator put in the menu first is the one that fills the gap — which is
  /// the order they chose them in.
  function slotClick(ev) {
    const drop = ev.target.closest('[data-drop]');
    if (!drop) return;
    const i = draft.picked.indexOf(drop.dataset.drop);
    if (i >= 0) draft.picked.splice(i, 1);
    touchDraft();
    note('feats-msg', '', '');
    paintFeats();
  }

  // ── wallet ─────────────────────────────────────────────────────────────
  // Several wallets register themselves and the first one to do so is not
  // necessarily the one somebody meant to use. So they are all offered, the
  // choice is remembered, and there is always a way back to it.
  const WALLET_KEY = 'launch_wallet_name';
  let wallets = [];

  function findWallets() {
    const found = [];
    const add = function (entry) {
      if (found.some((x) => x.name === entry.name)) return;
      found.push(entry);
      paintWallets(found);
    };

    // Wallet Standard. The registry is handed to the wallet, which calls
    // register with itself — so what goes into e.detail is an object with a
    // register function on it, not a callback taking a wallet. Getting that
    // shape wrong is silent: the wallet calls into nothing and simply never
    // appears, which is how half of them went missing.
    const register = function () {
      for (let i = 0; i < arguments.length; i++) {
        const w = arguments[i];
        if (!w || !w.features || !w.features['standard:connect']) continue;
        // Solana only. This wallet becomes the address a creator's customers
        // pay into, and an Ethereum wallet cannot hold it.
        if (!(w.chains || []).some(function (c) { return String(c).indexOf('solana') === 0; })) continue;
        add({ kind: 'standard', name: w.name, icon: w.icon, w: w });
      }
    };
    try {
      // Both directions: wallets that register on hearing this page is ready,
      // and wallets that already announced themselves before this ran.
      window.addEventListener('wallet-standard:register-wallet', function (e) {
        try { e.detail({ register: register }); } catch (err) { /* not one of ours */ }
      });
      window.dispatchEvent(new CustomEvent('wallet-standard:app-ready', { detail: { register: register } }));
    } catch (e) { /* no wallets is a state, not an error */ }

    // Wallets that inject a provider instead of registering. Several Solana
    // wallets still only do this, so leaving it out drops them entirely.
    const injected = [
      { name: 'Solflare', p: window.solflare },
      { name: 'Backpack', p: window.backpack },
      { name: 'Glow', p: window.glow }
    ];
    for (const entry of injected) {
      if (entry.p && typeof entry.p.connect === 'function') {
        add({ kind: 'injected', name: entry.name, icon: entry.p.icon || null, w: entry.p });
      }
    }

    // window.solana is the last resort, and almost never its own wallet —
    // most wallets set it as well as their own name, so it was appearing as a
    // nameless "Solana Wallet" beside the same wallet listed properly. Offered
    // only when it is a different object from everything already found, and
    // named from whatever it says about itself rather than generically.
    const generic = window.solana;
    if (generic && typeof generic.connect === 'function' &&
        !found.some(function (f) { return f.w === generic; })) {
      const named = generic.name ||
        (generic.isBackpack && 'Backpack') || (generic.isGlow && 'Glow') ||
        (generic.isSolflare && 'Solflare') || null;
      // No name and no icon means nothing to show somebody except a blank row,
      // and a blank row beside real wallets is worse than one fewer option.
      if (named || generic.icon) {
        add({ kind: 'injected', name: named || 'Browser wallet', icon: generic.icon || null, w: generic });
      }
    }

    wallets = found;
    paintWallets(found);
  }

  function paintWallets(found) {
    wallets = found;
    const box = $('wallets');
    if (draft.wallet) { box.innerHTML = ''; $('signin').hidden = true; return; }
    // Offered either way. Someone can have a wallet and still want one that
    // is only for the money this site makes.
    $('signin').hidden = false;
    if (!found.length) {
      box.innerHTML = '<div class="feat-blurb">No Solana wallet found in this browser. ' +
        'Install one and reload to use it here, or make one below.</div>';
      return;
    }
    box.innerHTML = '';
    for (const w of found) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'wallet-pick';
      const icon = document.createElement('img');
      if (w.icon) icon.src = w.icon;
      icon.alt = '';
      const label = document.createElement('span');
      // Names come from the extensions themselves, so they are set as text and
      // never built into markup.
      label.textContent = w.name;
      b.append(icon, label);
      b.onclick = () => connect(w);
      box.appendChild(b);
    }
    // Whatever was used last time goes first, so the habit is one click.
    let remembered = null;
    try { remembered = localStorage.getItem(WALLET_KEY); } catch (e) { /* fine */ }
    if (remembered) {
      const first = [...box.children].find((el) => el.textContent.trim() === remembered);
      if (first) box.prepend(first);
    }
  }

  async function connect(entry) {
    note('wallet-msg', 'Approve it in your wallet…', '');
    try {
      let address;
      if (entry.kind === 'standard') {
        const out = await entry.w.features['standard:connect'].connect();
        const account = (out && out.accounts && out.accounts[0]) || (entry.w.accounts && entry.w.accounts[0]);
        if (!account) throw new Error('no account came back');
        address = account.address;
        entry.account = account;
      } else {
        const out = await entry.w.connect();
        const key = (out && out.publicKey) || entry.w.publicKey;
        if (!key) throw new Error('no account came back');
        address = key.toString();
      }
      signer = entry;
      useWallet(address, entry.name);
    } catch (e) {
      note('wallet-msg', (e && e.message) || 'That did not connect.', 'bad');
    }
  }

  // The one place a wallet becomes this site's treasury, whether it came from
  // an extension or from signing in. Both paths end here so neither can
  // forget a step — enabling Next without painting the split, say.
  function useWallet(address, remember) {
    draft.wallet = address;
    // Written now, not on a timer. This is the field that decides where their
    // money goes, and it changes on a click rather than a keystroke — there is
    // nothing to debounce and everything to lose if a reload beats the timer.
    saveDraft();
    if (remember) { try { localStorage.setItem(WALLET_KEY, remember); } catch (e) { /* fine */ } }
    $('wallets').innerHTML = '';
    $('signin').hidden = true;
    $('wallet-have').hidden = false;
    $('wallet-addr').textContent = address;
    $('wallet-go').disabled = false;
    note('wallet-msg', '', '');
    note('signin-msg', '', '');
    paintSplit();
  }

  function pickAnotherWallet() {
    draft.wallet = null;
    signer = null;
    saveDraft();
    $('wallet-have').hidden = true;
    $('wallet-go').disabled = true;
    // Back to the closed state, not to a half-filled form still saying a code
    // was sent somewhere. That code is spent, and the address it went to may
    // not be the one they now want.
    resetSignin();
    paintWallets(wallets);
  }

  // ── keeping what they typed ─────────────────────────────────────────────
  // Signing in with Google or Apple leaves this page entirely and comes back,
  // and everything typed so far lives in one object in memory. Without this
  // the redirect would land them on an empty form having already spent their
  // invite code — and there is only one code each.
  const DRAFT_KEY = 'launch_draft';
  const DRAFT_GOOD_FOR = 24 * 60 * 60 * 1000;
  let saveTimer = null;

  function saveDraft() {
    const keep = { at: at, draft: draft, saved: Date.now() };
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(keep));
    } catch (e) {
      // The picture is the only thing here big enough to fill the quota, and
      // a draft without it is worth far more than no draft at all.
      try {
        const lean = { at: at, draft: Object.assign({}, draft, { avatar: '' }), saved: Date.now() };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(lean));
      } catch (err) { /* nothing more to try; the wizard still works */ }
    }
  }

  // Called from every input, so it is debounced — the picture alone can be
  // 400KB and writing that on each keystroke would be felt.
  function touchDraft() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveDraft, 400);
  }

  function readDraft() {
    let raw = null;
    try { raw = localStorage.getItem(DRAFT_KEY); } catch (e) { return null; }
    if (!raw) return null;
    let keep = null;
    try { keep = JSON.parse(raw); } catch (e) { clearDraft(); return null; }
    if (!keep || !keep.draft || !keep.draft.code) { clearDraft(); return null; }
    // A week-old half-site is not something to drop somebody back into.
    if (!(Date.now() - (keep.saved || 0) < DRAFT_GOOD_FOR)) { clearDraft(); return null; }
    return keep;
  }

  function clearDraft() {
    clearTimeout(saveTimer);
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) { /* fine */ }
  }

  // Puts a saved draft back into the page, not just into the object — every
  // field, the picture, the links and the pages they picked, or they would be
  // looking at a preview of work they cannot see or edit.
  function restoreDraft(keep) {
    Object.assign(draft, keep.draft);
    $('f-name').value = draft.name || '';
    $('f-handle').value = draft.handle || '';
    $('f-tagline').value = draft.tagline || '';
    $('f-slug').value = draft.slug || '';
    $('f-domain').value = draft.domain || '';
    for (const p of SOCIALS) {
      const el = $('soc-' + p.id);
      if (el) el.value = (draft.socials && draft.socials[p.id]) || '';
    }
    // Checked before, but not now — a name free last week may be taken, and
    // the step will not let them past until it has asked again.
    draft.slugOk = false;
    draft.domainOk = false;
    // Both ways of giving a domain are switched off, so a draft saved while
    // one was on must not carry it back: the review named a domain the step
    // no longer shows, and the launch request sent it.
    draft.domain = '';
    draft.domainMode = 'none';
    $('f-domain').value = '';
    paintFeats();   // draws the three slots and the picker together
    if (FONTS.length) paintLook(); else draft.brand = null;
    paintPreview();
    if (draft.wallet) useWallet(draft.wallet, null);
    else paintWallets(wallets);
  }

  function offerResume() {
    const keep = readDraft();
    if (!keep) return;
    $('resume-what').textContent = (keep.draft.name || '').trim() || 'A site';
    $('resume').hidden = false;
  }

  function resumeDraft() {
    const keep = readDraft();
    if (!keep) { $('resume').hidden = true; return; }
    $('resume').hidden = true;
    restoreDraft(keep);
    // Never straight back to the last step: the address checks were thrown
    // away on restore, so landing on review would show a launch button that
    // cannot work.
    toStep(keep.at === 'done' || keep.at === 'launch' ? 'domain' : (keep.at || 'brand'));
  }

  function dropDraft() {
    clearDraft();
    $('resume').hidden = true;
  }

  // ── signing in without a wallet ─────────────────────────────────────────
  // Privy's App ID is a public identifier and belongs in this page. It is not
  // a secret: Privy only answers to it from origins allowlisted in their
  // dashboard, which is what stops somebody else's site using our app. The
  // app secret is a different value and never comes near the browser.
  const PRIVY_APP_ID = 'cmumeogp100bs0djspgu988bc';

  let privy = null;           // the client, once the bundle is in
  let signinWay = 'email';
  let signinSentTo = '';      // what the code actually went to, not what the box says now

  // 800KB is a lot to hand somebody who already has a wallet, so the bundle is
  // only fetched once they say they need it. Fetched at most once either way.
  function loadPrivy() {
    if (window.PrivySDK) return Promise.resolve(window.PrivySDK);
    if (!loadPrivy.pending) {
      loadPrivy.pending = new Promise(function (ok, fail) {
        const el = document.createElement('script');
        el.src = 'vendor/privy.js';
        el.onload = function () {
          if (window.PrivySDK) ok(window.PrivySDK);
          else fail(new Error('Sign-in could not load. Reload and try again.'));
        };
        el.onerror = function () {
          // Let a later press try again rather than failing forever.
          loadPrivy.pending = null;
          fail(new Error('Sign-in could not load. Reload and try again.'));
        };
        document.head.appendChild(el);
      });
    }
    return loadPrivy.pending;
  }

  async function privyClient() {
    if (privy) return privy;
    const SDK = await loadPrivy();
    const p = new SDK.Privy({ appId: PRIVY_APP_ID, storage: new SDK.LocalStorage() });
    await p.initialize();

    // The wallet itself lives in a frame on Privy's own origin. That is the
    // point: the key is generated and used over there, so this page cannot
    // read it even if something on this page goes wrong. Messages are read
    // from that one frame and nowhere else — anything else posting to this
    // window is ignored.
    const frame = document.createElement('iframe');
    frame.src = p.embeddedWallet.getURL();
    frame.title = 'Privy wallet';
    frame.style.display = 'none';
    document.body.appendChild(frame);
    p.setMessagePoster(frame.contentWindow);
    window.addEventListener('message', function (e) {
      if (e.source !== frame.contentWindow) return;
      let data = e.data;
      if (typeof data === 'string') { try { data = JSON.parse(data); } catch (err) { return; } }
      p.embeddedWallet.onMessage(data);
    });

    privy = p;
    return p;
  }

  // Google and Apple are OAuth: this page is left for the provider's own
  // sign-in and comes back. Which is why the draft is saved first — see
  // saveDraft above.
  const OAUTH_WAYS = [
    { id: 'google', name: 'Continue with Google', mark:
      '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M45 24c0-1.6-.1-2.7-.4-4H24v8h12c-.2 2-1.6 5-4 7l6.5 5C42.3 36.5 45 31 45 24z"/>' +
      '<path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3L32 35.7c-1.8 1.2-4.3 2-8 2-6 0-11.1-3.9-12.9-9.3l-6.8 5.2C8 40.3 15.4 46 24 46z"/>' +
      '<path fill="#FBBC05" d="M11.1 28.4A13.4 13.4 0 0 1 10.4 24c0-1.5.3-3 .7-4.4l-6.8-5.3A21.9 21.9 0 0 0 2 24c0 3.5.8 6.9 2.3 9.7l6.8-5.3z"/>' +
      '<path fill="#EA4335" d="M24 10.3c3.3 0 6.2 1.1 8.5 3.3l5.7-5.7C34.8 4.5 29.9 2 24 2 15.4 2 8 7.7 4.3 14.3l6.8 5.3C12.9 14.2 18 10.3 24 10.3z"/></svg>' },
    { id: 'apple', name: 'Continue with Apple', mark:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.7c0-2.3 1.9-3.5 2-3.5-1.1-1.6-2.8-1.8-3.4-1.9-1.5-.1-2.8.8-3.5.8-.7 0-1.8-.8-3-.8C6.9 7.4 5 8.8 5 12c0 1.3.3 2.6.8 3.9.7 1.7 1.6 3.4 3 3.4.7 0 1.2-.5 2.3-.5s1.5.5 2.3.5c1.4 0 2.2-1.6 2.9-3.2-1.5-.7-2-2.3-2-3.4zM14.3 5.8c.7-.8 1.1-1.9 1-3-1 0-2.2.7-2.9 1.5-.6.7-1.1 1.8-1 2.9 1.1.1 2.2-.6 2.9-1.4z"/></svg>' }
  ];

  const OAUTH_RETURN = 'launch_oauth';   // which provider we left for

  function paintOauth() {
    const box = $('oauth-ways');
    box.innerHTML = '';
    for (const w of OAUTH_WAYS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'oauth';
      b.id = 'oauth-' + w.id;
      b.innerHTML = w.mark;
      const label = document.createElement('span');
      label.textContent = w.name;
      b.appendChild(label);
      b.onclick = function () { startOauth(w.id, w.name); };
      box.appendChild(b);
    }
  }

  async function startOauth(provider, label) {
    const btn = $('oauth-' + provider);
    btn.disabled = true;
    note('signin-msg', 'Taking you to ' + label.replace('Continue with ', '') + '…', '');
    try {
      // PKCE needs real crypto, which browsers only give a secure context.
      // Saying so is better than a redirect that comes back empty.
      if (!(window.crypto && window.crypto.subtle)) {
        throw new Error('This browser will not allow a secure sign-in here. Use a code instead.');
      }
      const p = await privyClient();
      // Back to this same page. Nothing new to allowlist beyond the page
      // itself, and no second file that has to stay in step with this one.
      const back = window.location.origin + window.location.pathname;
      const out = await p.auth.oauth.generateURL(provider, back);
      const url = (out && out.url) || out;
      if (!url || typeof url !== 'string') throw new Error('Sign-in did not come back with anywhere to go.');

      // Saved last, and only once there is really somewhere to go: a flag
      // written before a failed start would have the page hunting for a
      // redirect that never happened.
      saveDraft();
      try { localStorage.setItem(OAUTH_RETURN, provider); } catch (e) { /* the code route still works */ }
      window.location.assign(url);
    } catch (e) {
      note('signin-msg', signinTrouble(e), 'bad');
      btn.disabled = false;
    }
  }

  // Run once on load. Returning from a provider is the only time the wizard
  // restores itself without asking — they are mid-flow and there is nothing
  // to decide.
  async function finishOauth() {
    const q = new URLSearchParams(window.location.search);
    const code = q.get('privy_oauth_code');
    const state = q.get('privy_oauth_state');
    let provider = null;
    try { provider = localStorage.getItem(OAUTH_RETURN); } catch (e) { /* fine */ }
    if (!code && !state && !provider) return false;

    // The code is one use. Taken out of the URL before anything is done with
    // it, so a reload cannot spend it twice and a shared link carries nothing.
    try { window.history.replaceState({}, '', window.location.origin + window.location.pathname); } catch (e) { /* fine */ }
    try { localStorage.removeItem(OAUTH_RETURN); } catch (e) { /* fine */ }

    const keep = readDraft();
    if (!keep) {
      // Their draft expired or was cleared while they were away. Nothing to
      // come back to, so they start over rather than land in a broken wizard.
      return false;
    }
    restoreDraft(keep);
    toStep('wallet');
    openSignin();

    if (!code || !state) {
      // They cancelled at the provider, or it refused. Everything they typed
      // is still here and the wallet list is still there.
      note('signin-msg', 'That sign-in did not finish. Try again, or use a code.', 'bad');
      return true;
    }

    note('signin-msg', 'Finishing sign-in…', '');
    try {
      const SDK = await loadPrivy();
      const p = await privyClient();
      await p.auth.oauth.loginWithCode(code, state, provider || undefined);
      await adoptPrivyWallet(SDK, p);
    } catch (e) {
      note('signin-msg', signinTrouble(e), 'bad');
    }
    return true;
  }

  function openSignin() {
    // The block itself, not just the form inside it. Coming back from a
    // provider with a wallet already restored had hidden the whole thing,
    // which left "finishing sign-in" and any failure invisible.
    $('signin').hidden = false;
    $('signin-open').hidden = true;
    $('signin-flow').hidden = false;
    setSigninWay('email');
    $('signin-id').focus();
    // Start the download while they are typing, so pressing send is not a wait.
    // A failure here is not reported yet — it is reported when they press send,
    // which is the first moment it is actually in their way.
    loadPrivy().catch(function () { /* reported on send */ });
    trimToWhatWorks();
  }

  // Which ways of signing in are actually switched on lives in Privy's
  // dashboard, not here. Asking means a creator is never handed a button that
  // cannot work — and that turning one on takes effect without us deploying.
  // Asked here because the bundle is already downloading at this point and
  // they have not chosen anything yet.
  async function trimToWhatWorks() {
    let cfg = null;
    try {
      const p = await privyClient();
      cfg = await p.app.getConfig();
    } catch (e) {
      // Could not ask. Everything stays offered: a route that might work is
      // better than hiding sign-in over a failed lookup.
      return;
    }
    if (!cfg) return;

    const on = {
      email: cfg.email_auth !== false,
      phone: cfg.sms_auth !== false,
      google: cfg.google_oauth !== false,
      apple: cfg.apple_oauth !== false
    };

    for (const w of OAUTH_WAYS) {
      const b = $('oauth-' + w.id);
      if (b) b.hidden = !on[w.id];
    }
    const anyOauth = OAUTH_WAYS.some(function (w) { return on[w.id]; });
    $('oauth-ways').hidden = !anyOauth;
    // The "or use a code" rule only means anything with something above it.
    $('signin-flow').querySelector('.or').hidden = !anyOauth;

    $('way-email').hidden = !on.email;
    $('way-phone').hidden = !on.phone;
    // One way left is not a choice, so it is not presented as one.
    $('signin-flow').querySelector('.ways').hidden = !(on.email && on.phone);
    if (!on[signinWay]) setSigninWay(on.email ? 'email' : 'phone');

    if (!on.email && !on.phone) {
      $('signin-id-box').hidden = true;
      $('signin-code-box').hidden = true;
    }
    if (!on.email && !on.phone && !anyOauth) {
      note('signin-msg', 'Making a wallet here is switched off right now. ' +
        'Use a wallet app instead.', 'bad');
    }
  }

  function setSigninWay(way) {
    signinWay = way;
    $('way-email').className = 'way' + (way === 'email' ? ' on' : '');
    $('way-phone').className = 'way' + (way === 'phone' ? ' on' : '');
    const f = $('signin-id');
    const email = way === 'email';
    f.type = email ? 'email' : 'tel';
    f.autocomplete = email ? 'email' : 'tel';
    f.placeholder = email ? 'you@example.com' : '+1 555 000 1234';
    // "US and Canada only" is a limit of the SMS provider, shown in Privy's
    // dashboard and nowhere in the config this page can read — so it is said
    // here instead. Without it somebody in London picks Phone, types their
    // number, and meets a failure with no reason given. If that limit is ever
    // widened in the dashboard, this line has to be widened with it.
    $('signin-id-label').textContent = email ? 'Your email' : 'Your phone number (US and Canada)';
    backToIdentity();
  }

  function backToIdentity() {
    $('signin-code-box').hidden = true;
    $('signin-id-box').hidden = false;
    note('signin-msg', '', '');
  }

  function resetSignin() {
    $('signin-open').hidden = false;
    $('signin-flow').hidden = true;
    $('signin-id').value = '';
    $('signin-code').value = '';
    signinSentTo = '';
    backToIdentity();
  }

  async function sendSigninCode() {
    const to = $('signin-id').value.trim();
    if (!to) {
      note('signin-msg', signinWay === 'email' ? 'Put your email in first.' : 'Put your number in first.', 'bad');
      return;
    }
    const btn = $('signin-send');
    btn.disabled = true;
    note('signin-msg', 'Sending you a code…', '');
    try {
      const p = await privyClient();
      if (signinWay === 'email') await p.auth.email.sendCode(to);
      else await p.auth.phone.sendCode(to);
      // Remembered separately from the box: if they edit the box after the
      // code is sent, the code still belongs to the address it went to.
      signinSentTo = to;
      $('signin-id-box').hidden = true;
      $('signin-code-box').hidden = false;
      $('signin-sent-to').textContent = to;
      $('signin-code').value = '';
      $('signin-code').focus();
      note('signin-msg', '', '');
    } catch (e) {
      note('signin-msg', signinTrouble(e), 'bad');
    }
    btn.disabled = false;
  }

  async function verifySigninCode() {
    const code = $('signin-code').value.trim();
    if (!code) { note('signin-msg', 'Put the code in first.', 'bad'); return; }
    const btn = $('signin-verify');
    btn.disabled = true;
    note('signin-msg', 'Checking the code…', '');
    try {
      const SDK = await loadPrivy();
      const p = await privyClient();
      if (signinWay === 'email') await p.auth.email.loginWithCode(signinSentTo, code);
      else await p.auth.phone.loginWithCode(signinSentTo, code);

      await adoptPrivyWallet(SDK, p);
    } catch (e) {
      note('signin-msg', signinTrouble(e), 'bad');
    }
    btn.disabled = false;
  }

  // Everything after a successful sign-in, however they signed in. One place,
  // so a creator arriving by Google cannot end up on a different wallet from
  // one arriving by email.
  async function adoptPrivyWallet(SDK, p) {
    note('signin-msg', 'Making your wallet…', '');
    // They may already have a wallet from an earlier visit. Making a second
    // one would point this site at an address they are not watching, so the
    // existing one wins.
    const got = await p.user.get();
    let account = SDK.getUserEmbeddedSolanaWallet(got && got.user);
    if (!account) {
      const made = await p.embeddedWallet.createSolana();
      account = SDK.getUserEmbeddedSolanaWallet(made && made.user);
    }
    if (!account || !account.address) throw new Error('The wallet did not come back. Try again.');
    signer = { kind: 'privy', SDK: SDK, p: p, account: account };
    useWallet(account.address, null);
  }

  // Privy's messages are written for developers. These are the ones a creator
  // can actually act on; anything else is passed through rather than hidden,
  // because a vague "something went wrong" on the step that decides where
  // their money goes is worse than an awkward sentence.
  function signinTrouble(e) {
    const raw = ((e && (e.message || e.error)) || '') + '';
    const low = raw.toLowerCase();
    if (low.indexOf('invalid') >= 0 && low.indexOf('code') >= 0) return 'That code is not right. Check it and try again.';
    if (low.indexOf('expired') >= 0) return 'That code has expired. Send yourself another.';
    if (low.indexOf('too many') >= 0 || low.indexOf('rate') >= 0) return 'Too many tries. Wait a minute and try again.';
    // Privy's wording for a login method that is off in the dashboard is
    // "Login with X not allowed", which reads like a refusal of the person
    // rather than of the setting.
    const off = raw.match(/Login with ([A-Za-z]+) not allowed/i);
    if (off) return off[1] + ' sign-in is not switched on yet. Use a code instead.';
    if (low.indexOf('allowed') >= 0 || low.indexOf('origin') >= 0) return 'Sign-in is not set up for this address yet.';
    if (low.indexOf('phone') >= 0 || low.indexOf('email') >= 0) return raw;
    // The wallet is set to user-owned recovery, which can ask for a passcode
    // before it will hand one over. Worth naming, because a creator who sees
    // this has done nothing wrong and the fix is a setting, not a retry.
    if (low.indexOf('recovery') >= 0) {
      return 'This sign-in needs a recovery step we have not built yet. ' +
        'Use a wallet app for now, and tell us you saw this.';
    }
    if (low.indexOf('failed to fetch') >= 0 || low.indexOf('network') >= 0) return 'Could not reach sign-in. Check your connection.';
    return raw || 'That did not work. Try again.';
  }

  // Cash-only until domain tokens exist: everything but the fee, in USDC.
  function shares() {
    const token = 0;
    return { usdc: 100 - PLATFORM - token, token: token };
  }

  function paintSplit() {
    const sh = shares();
    $('split').innerHTML =
      '<div class="split-bar">' +
        '<i style="width:' + sh.usdc + '%;background:var(--green)"></i>' +
        (sh.token ? '<i style="width:' + sh.token + '%;background:var(--orange)"></i>' : '') +
        '<i style="width:' + PLATFORM + '%;background:var(--ink)"></i>' +
      '</div>' +
      '<div class="split-row"><span>Straight to you, in USDC</span><b>' + sh.usdc + '%</b></div>' +
      (sh.token ? '<div class="split-row"><span>Into your domain token</span><b>' + sh.token + '%</b></div>' : '') +
      '<div class="split-row"><span>Platform fee</span><b>' + PLATFORM + '%</b></div>' +
      '<div class="feat-blurb" style="margin-top:6px">' + (TOKENS_LIVE
        ? 'You can move up to ' + TOKEN_MAX + '% of your share into your domain token.'
        : 'Domain tokens are not live yet, so all of it comes to you in cash. Once they are, you can ' +
          'choose to move up to ' + TOKEN_MAX + '% into yours.') + '</div>';
  }

  // ── address ────────────────────────────────────────────────────────────
  let slugTimer = null, domainTimer = null;

  function bindAddress() {
    $('f-slug').addEventListener('input', function () {
      draft.slug = this.value.trim().toLowerCase();
      touchDraft();
      draft.slugOk = false;
      $('domain-go').disabled = true;
      paintPreview();
      clearTimeout(slugTimer);
      if (!draft.slug) { note('slug-msg', '', ''); return; }
      note('slug-msg', 'Checking…', '');
      slugTimer = setTimeout(checkSlug, 350);
    });
    // Shows the chosen state from the first paint rather than after a click.
    // Paint only: domainMode() saves, and saving here wrote an empty draft
    // over a real one 400 ms after load, so a reload lost a half-finished
    // site and "Continue" then did nothing.
    paintDomainMode(draft.domainMode);
    $('f-domain').addEventListener('input', function () {
      draft.domain = this.value.trim().toLowerCase();
      touchDraft();
      draft.domainOk = false;
      paintPreview();
      clearTimeout(domainTimer);
      if (!draft.domain) { note('domain-msg', 'You can add one later from your dashboard.', ''); readyToLaunch(); return; }
      note('domain-msg', 'Asking the registry…', '');
      domainTimer = setTimeout(checkDomain, 500);
    });
  }

  async function checkSlug() {
    const asked = draft.slug;
    const r = await api('/api/launch/slug?s=' + encodeURIComponent(asked));
    if (asked !== draft.slug) return;      // they kept typing
    draft.slugOk = !!r.body.free;
    note('slug-msg', r.body.free ? r.body.host + ' is yours' : (r.body.reason || 'not available'),
      r.body.free ? 'ok' : 'bad');
    readyToLaunch();
  }

  // A domain the creator already owns IS registered, so "registered" is the
  // answer we want here. The old check accepted only an unregistered name and
  // told a creator their own domain belonged to somebody else, which made
  // bringing one impossible.
  async function checkDomain() {
    const asked = draft.domain;
    const r = await api('/api/launch/domain?own=1&name=' + encodeURIComponent(asked));
    if (asked !== draft.domain) return;
    const s = r.body.status;
    draft.domainOk = s === 'registered';
    note('domain-msg',
      s === 'registered' ? asked + ' — we will give you a DNS record for it after you launch'
        : s === 'unregistered' ? 'nobody owns that yet, so it cannot be yours to connect'
        : s === 'taken' ? 'another site here has already proved that domain'
        : s === 'invalid' ? 'that is not a domain name'
        : (r.body.reason || 'could not check that just now'),
      s === 'registered' ? 'ok' : 'bad');
    readyToLaunch();
  }

  /// Which address the creator wants. 'none' is the ordinary case and the one
  /// the free tier ends on; 'own' reveals the field. Buying through us is on
  /// the page but switched off, because it needs a registrar account first.
  // The drawing half, on its own so the first paint can use it. It touches
  // no draft and saves nothing; everything that changes state lives in
  // domainMode() below.
  function paintDomainMode(mode) {
    const own = mode === 'own';
    $('dom-own-box').hidden = !own;
    $('dom-none').classList.toggle('on', !own);
    $('dom-own').classList.toggle('on', own);
  }

  function domainMode(mode) {
    draft.domainMode = mode;
    const own = mode === 'own';
    paintDomainMode(mode);
    if (!own) {
      draft.domain = '';
      draft.domainOk = false;
      $('f-domain').value = '';
      note('domain-msg', '', '');
    } else {
      $('f-domain').focus();
    }
    touchDraft();
    paintPreview();
    readyToLaunch();
  }

  // A domain is optional; an address is not. Choosing "I already own one" and
  // then typing nothing is not ready either -- that is a creator half way
  // through a thought, not a creator who wants no domain.
  function readyToLaunch() {
    const wantsOwn = draft.domainMode === 'own';
    const domainSettled = wantsOwn ? !!(draft.domain && draft.domainOk) : true;
    $('domain-go').disabled = !(draft.slugOk && domainSettled);
  }

  // ── review and launch ──────────────────────────────────────────────────
  function paintReview() {
    const sh = shares();
    $('review').innerHTML =
      '<div class="split-row"><span>Site</span><b>' + esc(draft.name) + '</b></div>' +
      '<div class="split-row"><span>Address</span><b>' + esc(publicAddress(draft.slug)) + '</b></div>' +
      (draft.domain ? '<div class="split-row"><span>Your domain</span><b>' + esc(draft.domain) + '</b></div>' : '') +
      '<div class="split-row"><span>Top bar</span><b>' + esc(draft.picked.slice(0, 3).map(nameOf).join(', ')) + '</b></div>' +
      (draft.picked.length > 3 ? '<div class="split-row"><span>In the menu</span><b>' +
        esc(draft.picked.slice(3).map(nameOf).join(', ')) + '</b></div>' : '') +
      '<div class="split-row"><span>Paid to</span><b class="addr">' + esc((draft.wallet || '').slice(0, 8)) + '…</b></div>' +
      '<div class="split-row"><span>Your split</span><b>' + sh.usdc + '% cash · ' + (sh.token ? sh.token + '% token · ' : '') + PLATFORM + '% fee</b></div>';
  }

  // ── proving the wallet is theirs ───────────────────────────────────────
  // The worker pays a site into the wallet that signed in, not whichever
  // address the form names (security fix 2026-10-29, M4). One signature of
  // a sign-in message — nothing is sent on Solana and nothing is spent. A
  // session from the main site for the same wallet is reused, so somebody
  // already signed in there is not asked twice.
  let signer = null;
  function savedSession(address) {
    try {
      const s = JSON.parse(localStorage.getItem('fox_session') || 'null');
      if (s && s.token && s.wallet === address && s.expires > Date.now() + 60000) return s.token;
    } catch (e) { /* fine */ }
    return null;
  }
  async function signWith(who, message) {
    const bytes = new TextEncoder().encode(message);
    if (who.kind === 'privy') {
      const user = (await who.p.user.get()).user;
      const ent = who.SDK.getEntropyDetailsFromUser(user);
      const prov = await who.p.embeddedWallet.getSolanaProvider(who.account, ent.entropyId, ent.entropyIdVerifier);
      const out = await prov.request({ method: 'signMessage', params: { message: message } });
      return out.signature;   // Privy already answers in base64
    }
    let sig;
    if (who.kind === 'standard') {
      const feat = who.w.features['solana:signMessage'];
      if (!feat) throw new Error('This wallet cannot sign messages — pick another one.');
      const out = await feat.signMessage({ account: who.account || (who.w.accounts || [])[0], message: bytes });
      sig = out[0].signature;
    } else {
      if (typeof who.w.signMessage !== 'function') throw new Error('This wallet cannot sign messages — pick another one.');
      const out = await who.w.signMessage(bytes, 'utf8');
      sig = out.signature || out;
    }
    let bin = '';
    const arr = new Uint8Array(sig);
    for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
    return btoa(bin);
  }
  async function proveWallet() {
    const have = savedSession(draft.wallet);
    if (have) return have;
    if (!signer) throw new Error('Connect your wallet again so it can sign the launch.');
    const n = await api('/api/nonce', { method: 'POST', body: JSON.stringify({ wallet: draft.wallet }) });
    if (n.status !== 200 || !n.body.message) throw new Error((n.body && n.body.error) || 'Could not start signing in.');
    const signature = await signWith(signer, n.body.message);
    const s = await api('/api/session', { method: 'POST',
      body: JSON.stringify({ wallet: draft.wallet, nonce: n.body.nonce, signature: signature }) });
    if (s.status !== 200 || !s.body.token) throw new Error((s.body && s.body.error) || 'Signing in did not work.');
    try { localStorage.setItem('fox_session', JSON.stringify({ token: s.body.token, expires: s.body.expires, wallet: draft.wallet })); } catch (e) { /* fine */ }
    return s.body.token;
  }

  async function launchSite() {
    const btn = $('launch-go');
    btn.disabled = true;
    note('launch-msg', 'Approve the sign-in in your wallet…', '');
    let token;
    try { token = await proveWallet(); } catch (e) {
      btn.disabled = false;
      note('launch-msg', (e && e.message) || 'Signing in did not work.', 'bad');
      return;
    }
    note('launch-msg', 'Building your site…', '');
    const r = await api('/api/launch/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({
        code: draft.code, slug: draft.slug, wallet: draft.wallet, name: draft.name,
        handle: draft.handle, tagline: draft.tagline, avatar: draft.avatar,
        socials: socialList(),
        brand: draft.brand || undefined,
        topTabs: draft.picked.slice(0, 3), moreTabs: draft.picked.slice(3),
        domain: draft.domain || null
      })
    });
    if (r.status !== 200) {
      btn.disabled = false;
      note('launch-msg', (r.body && r.body.error) || 'That did not work.', 'bad');
      return;
    }
    // The site exists, so the draft is spent along with the invite code.
    // Leaving it would offer them a resume of a site they already launched.
    clearDraft();
    const url = 'https://' + r.body.host;
    $('done-url').textContent = r.body.host;
    $('done-url').href = url;
    // No branch on draft.domain any more: both ways of giving one are switched
    // off at the address step, so there is never a domain here to mention.
    $('done-note').textContent =
      'Bookings and your advertising slot are live now and pay straight to your wallet.';
    toStep('done');
  }

  // ── the preview ────────────────────────────────────────────────────────
  function paintPreview() {
    $('pv-name').textContent = draft.name.trim() || 'Your name';
    const handle = draft.handle.trim();
    $('pv-handle').textContent = handle ? (handle[0] === '@' ? handle : '@' + handle) : '@you';
    $('pv-tagline').textContent = draft.tagline.trim() || 'What you do, in a line';

    const img = $('pv-avatar'), fb = $('pv-avatar-fb');
    const src = draft.avatar.trim();
    // Only ever an image over http(s): a data: or javascript: URL typed in here
    // has no business being loaded by this page.
    if (/^https?:\/\//i.test(src) || /^data:image\/(png|jpeg|webp);base64,/.test(src)) {
      img.src = src; img.hidden = false; fb.hidden = true;
      img.onerror = function () { img.hidden = true; fb.hidden = false; };
    } else {
      img.hidden = true; fb.hidden = false;
      fb.textContent = (draft.name.trim()[0] || '?').toUpperCase();
    }

    const socials = socialList();
    $('pv-links').innerHTML = socials.length
      ? socials.map((s) => '<span class="pv-link"><i></i> ' + esc(socialName(s.id)) + '</span>').join('')
      : '<span class="pv-link" style="opacity:.45"><i></i> your links</span>';

    $('pv-tabs').innerHTML = draft.picked.slice(0, 3)
      .map((id, i) => '<span class="pv-tab' + (i === 1 ? ' first' : '') + '">' + esc(nameOf(id)) + '</span>')
      .join('') || '<span class="pv-tab" style="opacity:.45">your pages</span>';

    const slug = draft.slug || slugify(draft.name) || 'yourname';
    $('pv-url').textContent = publicAddress(slug);
  }

  // ── start ──────────────────────────────────────────────────────────────
  // Held onto, because restoring a draft repaints the pages and the links —
  // and both are built from what this fetch returns. Restoring before it
  // lands would put somebody back into a wizard with no pages in it.
  const ready = (async function start() {
    const r = await api('/api/launch/features');
    FEATURES = (r.body && r.body.features) || [];
    SOCIALS = (r.body && r.body.socials) || [];
    FONTS = (r.body && r.body.fonts) || [];
    AVATAR_MAX = (r.body && r.body.avatarMaxBytes) || AVATAR_MAX;
    ROOT = (r.body && r.body.root) || ROOT;
    TOKENS_LIVE = !!(r.body && r.body.tokensLive);
    TOKEN_MAX = (r.body && r.body.tokenMaxPct) || TOKEN_MAX;
    PLATFORM = (r.body && r.body.platformPct) || PLATFORM;
    paintFeatures();
    paintSocials();
    bindLook();
    paintFeats();
    paintSplit();
    paintPreview();
  })();

  bindBrand();
  bindAddress();
  $('feats').addEventListener('click', featClick);
  $('slots').addEventListener('click', slotClick);
  $('code').addEventListener('keydown', (e) => { if (e.key === 'Enter') checkCode(); });
  $('f-file').addEventListener('change', function () { if (this.files[0]) pickPicture(this.files[0]); });
  findWallets();
  paintOauth();
  // Returning from Google or Apple restores the wizard on its own. Only when
  // that is not what this load is does a saved draft get offered as a choice.
  ready.then(finishOauth).then(function (returning) { if (!returning) offerResume(); });

// Buttons say what they do in data-click (a function name, optionally one
// quoted argument) instead of onclick="…", so the page runs under a policy
// that allows no inline script at all.
document.addEventListener('click', function (e) {
  var el = e.target.closest && e.target.closest('[data-click]');
  if (!el) return;
  var m = /^([A-Za-z_$][\w$]*)\((?:'([^']*)')?\)$/.exec(el.getAttribute('data-click'));
  if (m && typeof window[m[1]] === 'function') window[m[1]](m[2]);
});

function pickLogoFile() { document.getElementById('f-file').click(); }
