// Buying a domain for a creator: the price, the approval, the limits, and one
// row for each purchase that says what really happened to it.
//
// The key that can spend money is not here. It lives in the registrar Worker
// (worker-registrar/), which this one reaches through a service binding, and
// which only knows how to do a short list of things.
//
// DOMAINS_LIVE stops new names being quoted and new purchases being started. A
// purchase that has started is always followed to its end, switch on or off.

const MINUTE = 60000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const APPROVAL_MS = 24 * HOUR;
// The reply carries the order number. No number by now means the Worker may
// have stopped between the call and the reply.
const LOST_REPLY_MS = 5 * MINUTE;
export const RENEWAL_FEE_CENTS = 1000;
/// Founder's included renewals cover a domain up to this much a year.
export const INCLUDED_MAX_CENTS = 3000;
const SEARCH_URL = 'https://api.vercel.com/v1/registrar/domains/search';
/// Tried when somebody types a word with no ending.
const ENDINGS = ['com', 'xyz', 'fun', 'app', 'me', 'site', 'org', 'net'];
/// The endings we sell. None of these asks a buyer for more than a name and an
/// address; one that does (.us, .ca, .fr) would be paid for and then stuck.
const SOLD = ENDINGS.concat(['co', 'io', 'dev', 'art', 'club', 'shop', 'store', 'online', 'live', 'world', 'studio', 'games', 'info']);
const NAME_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.[a-z]{2,24}$/;

export function domainsLive(env) { return env.DOMAINS_LIVE === 'true'; }

/// Anything missing or unreadable is zero, and zero buys nothing.
export function limits(env) {
  const n = function (v) { const x = Number(v); return Number.isFinite(x) && x > 0 ? Math.floor(x) : 0; };
  return {
    perDay: n(env.DOMAIN_MAX_PER_DAY),
    monthCents: n(env.DOMAIN_MAX_USD_MONTH) * 100,
    eachCents: n(env.DOMAIN_MAX_USD_EACH) * 100,
    perCreator: n(env.DOMAIN_MAX_PER_CREATOR)
  };
}

const say = function (d, request, env, body, status) { return d.json(request, env, body, status); };
const bodyOf = async function (request) {
  const b = await request.json().catch(function () { return null; });
  return b && typeof b === 'object' ? b : {};
};
// Only something shaped like a code is kept. Anything else might be a sentence
// with an address in it.
const codeOf = function (v) { return typeof v === 'string' && /^[a-z0-9_]{1,40}$/.test(v) ? v : 'unclear'; };

/// Our own name in any spelling, so nobody can be sold a site that passes for us.
export function looksLikeUs(name) {
  const flat = name.replace(/[^a-z0-9]/g, '').replace(/0/g, 'o').replace(/[1i]/g, 'l').replace(/5/g, 's')
    .replace(/kw/g, 'q').replace(/x/g, 'cks');
  return flat.includes('solqulck');
}

/// A name we would sell, or null. Plain letters, numbers and hyphens only: an
/// accent or another alphabet can be drawn to look like somebody else's name.
export function cleanName(d, raw) {
  const name = d.siteHost(raw);
  if (!NAME_RE.test(name) || /^..--/.test(name)) return null;
  if (d.ourOwnHost(name) || looksLikeUs(name)) return null;
  return name;
}

const toCents = function (v) {
  const n = Number(v);
  return typeof v === 'number' && Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
};

/// What each name costs right now. Null when it could not be asked, which is
/// never the same as "taken". Needs no key.
export async function askPrices(d, env, names) {
  let body;
  try {
    const res = await fetch(SEARCH_URL, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domains: names }), signal: AbortSignal.timeout(8000)
    });
    if (!res.ok) throw new Error('registrar search ' + res.status);
    body = await res.json();
  } catch (e) {
    await d.logError(env, 'domainSearch', String((e && e.message) || e).slice(0, 80));
    return null;
  }
  const most = limits(env).eachCents;
  const got = new Map();
  for (const r of (body && Array.isArray(body.results) && body.results) || []) if (r && r.domain) got.set(String(r.domain).toLowerCase(), r);
  return names.map(function (name) {
    const r = got.get(name);
    if (!r || typeof r.available !== 'boolean') return { name: name, available: null };
    if (!r.available) return { name: name, available: false };
    const buy = toCents(r.price), renew = toCents(r.renewalPrice);
    // A name sold two years at a time, or at a collector's price, has terms
    // this does not handle yet. Better said than guessed.
    if (SOLD.indexOf(name.split('.')[1]) < 0 || r.years !== 1 || r.premium !== false || !buy || !renew || Math.max(buy, renew) > most) {
      return { name: name, available: true, sellable: false };
    }
    return {
      name: name, available: true, sellable: true, buyCents: buy, renewCents: renew + RENEWAL_FEE_CENTS,
      founderCovers: Math.max(buy, renew) <= INCLUDED_MAX_CENTS, _renew: renew
    };
  });
}

const publicPrice = function (p) {
  const out = Object.assign({}, p);
  delete out._renew;
  return out;
};

/// For the checkout: this one name, priced now, against what the page showed.
export async function quoteFor(d, env, body) {
  if (!domainsLive(env)) return { error: 'domains are not open yet', status: 503 };
  const name = cleanName(d, body.domain);
  if (!name) return { error: 'that name cannot be used', status: 400 };
  const got = await askPrices(d, env, [name]);
  const p = got && got[0];
  if (!p || p.available === null) return { error: 'could not check that name just now. Try again in a minute.', status: 503 };
  if (!p.available) return { error: 'that name is taken', status: 409 };
  if (!p.sellable) return { error: 'that name cannot be bought here', status: 409 };
  if (Number(body.domainCents) !== p.buyCents || Number(body.domainRenewCents) !== p.renewCents) {
    return { error: 'the price of that name has changed', status: 409, domain: publicPrice(p) };
  }
  // Somebody else's paid order for the same name is ahead of this one.
  const taken = await env.DB.prepare(
    "SELECT 1 FROM domain_purchases WHERE name = ? AND state NOT IN ('returned', 'cancelled') LIMIT 1").bind(name).first();
  if (taken) return { error: 'that name is taken', status: 409 };
  return { name: name, units: p.buyCents * 10000, renewalCents: p._renew };
}

/// In the same batch that marks an order paid. `signature` ties it to that
/// payment, exactly as the entitlement is.
export function openPurchaseStmt(d, env, ref, signature, now) {
  return env.DB.prepare(
    'INSERT INTO domain_purchases (id, plan_ref, account_wallet, name, price_cents, renewal_cents, state, created_at) ' +
    "SELECT ?, o.ref, o.account_wallet, o.domain_name, o.domain_units / 10000, o.domain_renewal_cents, 'waiting', ? " +
    "FROM plan_orders o WHERE o.ref = ? AND o.status = 'paid' AND o.signature IS ? AND o.domain_name IS NOT NULL " +
    'AND NOT EXISTS (SELECT 1 FROM domain_purchases p WHERE p.plan_ref = o.ref)'
  ).bind(d.newId('dom'), now, ref, signature);
}

const usd = function (cents) { return '$' + (cents / 100).toFixed(2); };

/// Tells the owner there is a name to approve. Once for each day it waits.
async function askApproval(d, env, p) {
  await d.alertOnce(env, 'domainok:' + p.id + ':' + Math.floor(Date.now() / DAY),
    '🌐 Domain to approve — ' + p.name + ' — ' + usd(p.price_cents) + ' now, ' + usd(p.renewal_cents) + ' a year after');
}

/// One question to the registrar Worker. `sent` false means it certainly never
/// left here; anything else that is not a clear answer is unknown.
async function registrar(env, path, body) {
  if (!env.REGISTRAR) return { sent: false, code: 'not_connected' };
  try {
    const res = await env.REGISTRAR.fetch('https://registrar' + path, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    const out = await res.json();
    return out && typeof out === 'object' ? out : { code: 'unclear' };
  } catch (e) { return { code: 'no_reply' }; }
}

const FIELDS = ['firstName', 'lastName', 'email', 'phone', 'address1', 'address2', 'city', 'state', 'zip', 'country', 'companyName'];
const NEEDED = ['firstName', 'lastName', 'email', 'phone', 'address1', 'city', 'state', 'zip', 'country'];

/// Only the fields we know, only text, only so long. `additional` is what a few
/// endings ask for on top.
function contactOf(raw) {
  const c = raw && typeof raw === 'object' ? raw : {};
  const out = {};
  for (const k of FIELDS) {
    if (c[k] === undefined || c[k] === null || c[k] === '') continue;
    if (typeof c[k] !== 'string' || c[k].length > 200) return { missing: k };
    out[k] = c[k].trim();
  }
  for (const k of NEEDED) if (!out[k]) return { missing: k };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email)) return { missing: 'email' };
  if (!/^[A-Z]{2}$/.test(out.country)) return { missing: 'country' };
  if (!/^\+\d[\d.]{6,18}$/.test(out.phone)) return { missing: 'phone' };
  if (c.additional && typeof c.additional === 'object' && !Array.isArray(c.additional)) {
    const keys = Object.keys(c.additional);
    if (keys.length > 20) return { missing: 'additional' };
    const more = {};
    for (const k of keys) {
      const v = c.additional[k];
      if (!/^[A-Za-z0-9_]{1,40}$/.test(k) || (typeof v !== 'boolean' && (typeof v !== 'string' || v.length > 200))) return { missing: 'additional' };
      more[k] = v;
    }
    if (keys.length) out.additional = more;
  }
  return { contact: out };
}

/// Nothing was spent and nothing is wrong with the order: they can type again.
const TYPE_AGAIN = ['invalid_contact_info', 'invalid_additional_contact_info', 'additional_contact_info_required'];

// Whatever became of it since: a purchase that failed may still have cost us,
// until a person has seen the money come back. A clear no clears buying_at.

/// Starts a purchase, or says why not. Everything that could stop it is in the
/// one statement that marks it as started, so two at once cannot both pass.
async function claim(env, id, wallet, now) {
  const L = limits(env);
  try {
    const r = await env.DB.prepare(
      "UPDATE domain_purchases SET state = 'buying', buying_at = ?1, order_id = NULL, error_code = NULL " +
      "WHERE id = ?2 AND account_wallet = ?3 AND state = 'approved' AND approved_until > ?1 AND price_cents <= ?4 " +
      "AND EXISTS (SELECT 1 FROM plan_orders o WHERE o.ref = plan_ref AND o.status = 'paid') " +
      'AND EXISTS (SELECT 1 FROM entitlements e WHERE e.source_ref = plan_ref AND e.voided_at IS NULL) ' +
      'AND (SELECT COUNT(*) FROM domain_purchases x WHERE x.buying_at > ?5) < ?6 ' +
      'AND (SELECT COALESCE(SUM(x.price_cents), 0) FROM domain_purchases x WHERE x.buying_at > ?7) + price_cents <= ?8 ' +
      'AND (SELECT COUNT(*) FROM domain_purchases x WHERE x.buying_at IS NOT NULL AND x.account_wallet = ?3) < ?9'
    ).bind(now, id, wallet, L.eachCents, now - DAY, L.perDay, now - 30 * DAY, L.monthCents, L.perCreator).run();
    return r.meta.changes === 1;
  } catch (e) {
    // The unique index: this name is already being bought, or has been.
    if (/UNIQUE/i.test(String(e && e.message))) return false;
    throw e;
  }
}

async function buy(d, request, env, wallet) {
  if (!domainsLive(env)) return say(d, request, env, { error: 'domains are not open yet' }, 503);
  const body = await bodyOf(request);
  const id = String(body.id || '').slice(0, 60);
  const p = await env.DB.prepare('SELECT * FROM domain_purchases WHERE id = ? AND account_wallet = ?').bind(id, wallet).first();
  if (!p) return say(d, request, env, { error: 'no domain with that reference' }, 404);
  const c = contactOf(body.contact);
  if (!c.contact) return say(d, request, env, { error: 'check this field', field: c.missing }, 400);

  // One promise from the claim to the last write, and the runtime is asked to
  // finish it. Somebody closing the page must not cost us the order number.
  const work = purchase(d, env, p, wallet, c.contact);
  d.waitUntil(work.catch(function () { /* reported to the request below */ }));
  const done = await work;
  return say(d, request, env, done.body, done.status);
}

const reread = function (env, id) { return env.DB.prepare('SELECT * FROM domain_purchases WHERE id = ?').bind(id).first(); };

async function purchase(d, env, p, wallet, contact) {
  const id = p.id;
  if (!env.REGISTRAR || !await claim(env, id, wallet, Date.now())) return notStarted(d, env, p);

  const r = await registrar(env, '/buy', { name: p.name, priceCents: p.price_cents, contact: contact });
  if (typeof r.orderId === 'string' && r.orderId) await keepOrder(d, env, p, r.orderId.slice(0, 120));
  else if (r.sent === false) {
    // Our own buying Worker said no: a limit, a switch or a missing setting.
    // Typing an address again cannot help, so it waits for a person to put
    // that right and approve it again.
    const code = codeOf(r.code);
    await endAs(d, env, id, "state = 'waiting', error_code = ?, approved_until = NULL, buying_at = NULL", [code]);
    await d.alertOnce(env, 'domainheld:' + id + ':' + code + ':' + Math.floor(Date.now() / DAY),
      '⚠️ ' + p.name + ' was not bought: our buying Worker said ' + code + '. Nothing was spent. Put that right, then approve it again.');
    return waitingOnUs(await reread(env, id));
  } else if (r.refused === true) {
    const code = codeOf(r.code);
    const again = TYPE_AGAIN.indexOf(code) >= 0;
    // No buying_at, because nothing was spent.
    const done = await endAs(d, env, id, "state = ?, error_code = ?, buying_at = NULL", [again ? 'approved' : 'refused', code]);
    if (done && !again) await d.alert(env, '⚠️ Domain refused — ' + p.name + ' — ' + code + '. Nothing was bought. New name, or send that part back.');
  } else await lost(d, env, p, codeOf(r.code));
  return { body: { domain: view(await reread(env, id)) }, status: 200 };
}

const waitingOnUs = function (p) {
  return { body: { error: 'this is waiting on us. Nothing is lost, and we have been told.', domain: view(p) }, status: 409 };
};

/// Why an approved purchase did not start, and who has to do something about it.
async function notStarted(d, env, p) {
  const other = await env.DB.prepare(
    "SELECT 1 FROM domain_purchases WHERE name = ? AND id <> ? AND state IN ('buying', 'unknown', 'bought')").bind(p.name, p.id).first();
  if (other) {
    await env.DB.prepare("UPDATE domain_purchases SET state = 'refused', error_code = 'name_taken' WHERE id = ? AND state = 'approved'")
      .bind(p.id).run();
    return { body: { error: 'that name went to somebody else', domain: view(await reread(env, p.id)) }, status: 409 };
  }
  const now = await reread(env, p.id);
  if (now.state === 'approved' && now.approved_until > Date.now()) {
    await d.alertOnce(env, 'domainlimit:' + p.id + ':' + Math.floor(Date.now() / DAY),
      '⚠️ ' + p.name + ' was approved but a spending limit, or a missing connection, stopped it.');
  } else if (now.state === 'approved') await askApproval(d, env, now);
  return waitingOnUs(now);
}

/// The order number is the only thing that can ever find a purchase again, so
/// it is written first, on its own, and more than once if it has to be.
async function keepOrder(d, env, p, orderId) {
  for (let i = 0; i < 4; i++) {
    try {
      // Unknown is allowed because the sweep may have given up waiting.
      await env.DB.prepare(
        "UPDATE domain_purchases SET order_id = ?, state = 'buying' WHERE id = ? AND state IN ('buying', 'unknown') AND order_id IS NULL"
      ).bind(orderId, p.id).run();
      return;
    } catch (e) { await new Promise(function (r) { setTimeout(r, 100 * Math.pow(3, i)); }); }
  }
  // Three places, since the first has just failed. The number and our own
  // reference only.
  console.error('domainOrder ' + p.id + ' ' + orderId);
  await d.alert(env, '🚨 Write this down: ' + p.name + ' was ordered as ' + orderId + ' and it could not be saved. Reference ' + p.id);
  await d.logError(env, 'domainOrder', p.id + ' ' + orderId);
}

/// Sends back what was paid for a domain that will not be bought. Written as
/// owed in the same batch, and once: the reference is the debt's primary key.
/// `when` narrows it further.
function giveBackStmts(env, id, states, when) {
  const inStates = "('" + states.join("', '") + "')";
  return [
    env.DB.prepare(
      'INSERT INTO refunds_owed (ref, kind, site_slug, buyer, reference, usdc, fee_to, signature, created_at) ' +
      "SELECT o.ref || '-domain', 'plan', NULL, o.paid_from, o.reference, o.domain_units, o.pay_to, o.signature, ? " +
      'FROM plan_orders o JOIN domain_purchases x ON x.plan_ref = o.ref ' +
      'WHERE x.id = ? AND x.state IN ' + inStates + ' AND o.domain_units > 0 AND o.paid_from IS NOT NULL ' + (when || '')
    ).bind(Date.now(), id),
    env.DB.prepare(
      "UPDATE domain_purchases SET state = 'returned' WHERE id = ? AND state IN " + inStates +
      " AND EXISTS (SELECT 1 FROM refunds_owed WHERE ref = plan_ref || '-domain')"
    ).bind(id)
  ];
}

/// Ends a purchase that was under way without a domain. If the plan was
/// refunded meanwhile, that refund kept this part back, so it is owed now.
async function endAs(d, env, id, set, binds, from, fromBinds) {
  const done = await env.DB.batch([
    env.DB.prepare('UPDATE domain_purchases SET ' + set + ' WHERE id = ? AND ' + (from || "state = 'buying'")).bind(...binds, id, ...(fromBinds || [])),
    ...giveBackStmts(env, id, ['waiting', 'approved', 'refused', 'failed'], "AND o.status = 'refunded'")
  ]);
  if (done[2].meta.changes === 1) {
    const p = await reread(env, id);
    await d.alert(env, '↩️ Domain refund to send — ' + p.plan_ref + '-domain — ' + usd(p.price_cents) + '. Their plan was already refunded.');
  }
  return done[0].meta.changes === 1;
}

/// Nobody knows whether it was bought. Never tried again by code.
async function lost(d, env, p, code) {
  const r = await env.DB.prepare(
    "UPDATE domain_purchases SET state = 'unknown', error_code = ? WHERE id = ? AND state = 'buying' AND order_id IS NULL"
  ).bind(code, p.id).run();
  if (r.meta.changes !== 1) return;
  await d.alert(env, '🚨 Domain purchase with no clear answer — ' + p.name + ' — ' + usd(p.price_cents) +
    '. It may or may not have been bought. Do not buy it again. Check Vercel, then close it by hand.');
}

/// Reads one order and writes down how it ended, if it has.
async function follow(d, env, p) {
  await env.DB.prepare('UPDATE domain_purchases SET checked_at = ? WHERE id = ?').bind(Date.now(), p.id).run();
  const r = await registrar(env, '/order', { orderId: p.order_id, name: p.name });
  if (r.status === 'completed') {
    await env.DB.prepare("UPDATE domain_purchases SET state = 'bought', bought_at = ?, error_code = NULL WHERE id = ? AND state = 'buying'")
      .bind(Date.now(), p.id).run();
  } else if (r.status === 'failed') {
    if (await endAs(d, env, p.id, "state = 'failed', error_code = ?", [codeOf(r.code)])) {
      await d.alert(env, '⚠️ Domain purchase failed — ' + p.name + ' — ' + codeOf(r.code) + '. Check Vercel gave the ' +
        usd(p.price_cents) + ' back, then send the creator theirs.');
    }
  } else if (Date.now() - p.buying_at > HOUR) {
    await d.alertOnce(env, 'domainslow:' + p.id, '⚠️ ' + p.name + ' has been "buying" for over an hour. Check the order in Vercel.');
  }
}

/// Everything only a person can move on, oldest first. The page and the email
/// both read this, so neither can know about something the other does not.
async function needsYou(env, now) {
  const [domains, refunds] = await Promise.all([
    env.DB.prepare(
      // Who it is for and what they paid, so nobody approves a bare name.
      'SELECT p.*, o.plan, o.total_units AS paid_units, s.name AS site_name FROM domain_purchases p ' +
      'LEFT JOIN plan_orders o ON o.ref = p.plan_ref ' +
      'LEFT JOIN entitlements e ON e.source_ref = p.plan_ref LEFT JOIN sites s ON s.slug = e.spent_by_site ' +
      "WHERE p.state IN ('waiting', 'unknown', 'refused', 'failed') " +
      "OR (p.state = 'approved' AND p.approved_until <= ?1) " +
      "OR (p.state = 'buying' AND p.order_id IS NOT NULL AND p.buying_at < ?2) " +
      "OR (p.state = 'bought' AND p.confirmed_at IS NULL AND p.confirm_by < ?3) " +
      "OR (p.state = 'bought' AND p.attached_at IS NULL AND p.bought_at < ?4 AND (s.domain IS NULL AND s.slug IS NOT NULL OR s.domain = p.name)) " +
      'ORDER BY p.created_at LIMIT 100'
    ).bind(now, now - HOUR, now + 5 * DAY, now - DAY).all(),
    // Plans and the domains bought with them. Other sales have their own list.
    env.DB.prepare(
      // A domain's own debt is its order's ref with -domain on the end.
      'SELECT r.ref, r.buyer, r.usdc, r.created_at, p.name AS domain FROM refunds_owed r ' +
      "LEFT JOIN domain_purchases p ON p.plan_ref = replace(r.ref, '-domain', '') AND p.plan_ref <> r.ref " +
      "WHERE r.kind = 'plan' AND r.returned_at IS NULL AND r.usdc > 0 ORDER BY r.created_at LIMIT 100").all()
  ]);
  const why = { waiting: 'approve', approved: 'approve', unknown: 'stuck', buying: 'stuck', refused: 'not_bought', failed: 'not_bought' };
  return {
    domains: (domains.results || []).map(function (p) {
      return Object.assign({ need: why[p.state] || (!p.confirmed_at && p.confirm_by && p.confirm_by < now + 5 * DAY ? 'confirm' : 'connect') }, p);
    }),
    refunds: refunds.results || []
  };
}

/// One email for whatever is new since the last. Each thing is marked as said
/// only once the mail has gone, so one that fails is said again next time.
async function tellOwner(d, env) {
  if (!env.OWNER_EMAIL) return;
  const now = Date.now();
  const n = await needsYou(env, now);
  const said = { approve: 'to approve', stuck: 'stuck, look for it in Vercel', not_bought: 'not bought, needs a new name or the money sent back',
    confirm: 'its owner has not answered the confirmation email, and it is suspended if they do not', connect: 'bought but not connected to the site yet' };
  const lines = n.domains.map(function (p) {
    return { key: 'owner:' + p.id + ':' + p.need + ':' + (p.error_code || '') + ':' + (p.approved_until || 0),
      text: p.name + ', ' + usd(p.price_cents) + ': ' + said[p.need] };
  }).concat(n.refunds.map(function (r) {
    return { key: 'owner:refund:' + r.ref, text: usd(Math.round(r.usdc / 10000)) + ' to send back, order ' + r.ref };
  }));
  const fresh = [];
  for (const l of lines) {
    if (fresh.length === 20) break;
    if (!await env.DB.prepare('SELECT 1 FROM kv_cache WHERE k = ?').bind(l.key).first()) fresh.push(l);
  }
  if (!fresh.length) return;
  const r = await d.sendEmail(env, {
    to: env.OWNER_EMAIL,
    subject: fresh.length === 1 ? 'One thing needs you' : fresh.length + ' things need you',
    text: fresh.map(function (l) { return l.text; }).join('\n') + '\n\nOpen the approvals page on solquicks.com to deal with ' + (fresh.length === 1 ? 'it.' : 'them.')
  });
  if (!r.sent) return;
  await env.DB.batch(fresh.map(function (l) {
    return env.DB.prepare('INSERT INTO kv_cache (k, n, ts) VALUES (?, 1, ?) ON CONFLICT(k) DO NOTHING').bind(l.key, now);
  }));
}

/// From the scheduled job. Never looks at DOMAINS_LIVE.
/// Everything only a person can move on, oldest first. The page and the email
/// both read this, so neither can know about something the other does not.
async function needsYou(env, now) {
  const [domains, refunds] = await Promise.all([
    env.DB.prepare(
      // Who it is for and what they paid, so nobody approves a bare name.
      'SELECT p.*, o.plan, o.total_units AS paid_units, s.name AS site_name FROM domain_purchases p ' +
      'LEFT JOIN plan_orders o ON o.ref = p.plan_ref ' +
      'LEFT JOIN entitlements e ON e.source_ref = p.plan_ref LEFT JOIN sites s ON s.slug = e.spent_by_site ' +
      "WHERE p.state IN ('waiting', 'unknown', 'refused', 'failed') " +
      "OR (p.state = 'approved' AND p.approved_until <= ?1) " +
      "OR (p.state = 'buying' AND p.order_id IS NOT NULL AND p.buying_at < ?2) ORDER BY p.created_at LIMIT 100"
    ).bind(now, now - HOUR).all(),
    // Plans and the domains bought with them. Other sales have their own list.
    env.DB.prepare(
      // A domain's own debt is its order's ref with -domain on the end.
      'SELECT r.ref, r.buyer, r.usdc, r.created_at, p.name AS domain FROM refunds_owed r ' +
      "LEFT JOIN domain_purchases p ON p.plan_ref = replace(r.ref, '-domain', '') AND p.plan_ref <> r.ref " +
      "WHERE r.kind = 'plan' AND r.returned_at IS NULL AND r.usdc > 0 ORDER BY r.created_at LIMIT 100").all()
  ]);
  const why = { waiting: 'approve', approved: 'approve', unknown: 'stuck', buying: 'stuck', refused: 'not_bought', failed: 'not_bought' };
  return {
    domains: (domains.results || []).map(function (p) { return Object.assign({ need: why[p.state] }, p); }),
    refunds: refunds.results || []
  };
}

/// One email for whatever is new since the last. Each thing is marked as said
/// only once the mail has gone, so one that fails is said again next time.
async function tellOwner(d, env) {
  if (!env.OWNER_EMAIL) return;
  const now = Date.now();
  const n = await needsYou(env, now);
  const said = { approve: 'to approve', stuck: 'stuck, look for it in Vercel', not_bought: 'not bought, needs a new name or the money sent back' };
  const lines = n.domains.map(function (p) {
    return { key: 'owner:' + p.id + ':' + p.need + ':' + (p.error_code || '') + ':' + (p.approved_until || 0),
      text: p.name + ', ' + usd(p.price_cents) + ': ' + said[p.need] };
  }).concat(n.refunds.map(function (r) {
    return { key: 'owner:refund:' + r.ref, text: usd(Math.round(r.usdc / 10000)) + ' to send back, order ' + r.ref };
  }));
  const fresh = [];
  for (const l of lines) {
    if (fresh.length === 20) break;
    if (!await env.DB.prepare('SELECT 1 FROM kv_cache WHERE k = ?').bind(l.key).first()) fresh.push(l);
  }
  if (!fresh.length) return;
  const r = await d.sendEmail(env, {
    to: env.OWNER_EMAIL,
    subject: fresh.length === 1 ? 'One thing needs you' : fresh.length + ' things need you',
    text: fresh.map(function (l) { return l.text; }).join('\n') + '\n\nOpen the approvals page on solquicks.com to deal with ' + (fresh.length === 1 ? 'it.' : 'them.')
  });
  if (!r.sent) return;
  await env.DB.batch(fresh.map(function (l) {
    return env.DB.prepare('INSERT INTO kv_cache (k, n, ts) VALUES (?, 1, ?) ON CONFLICT(k) DO NOTHING').bind(l.key, now);
  }));
}

export async function sweepDomains(d, env) {
  const now = Date.now();
  const stuck = await env.DB.prepare(
    "SELECT * FROM domain_purchases WHERE state = 'buying' AND order_id IS NULL AND buying_at < ? LIMIT 10").bind(now - LOST_REPLY_MS).all();
  for (const p of stuck.results || []) await lost(d, env, p, 'no_reply');
  const open = await env.DB.prepare(
    "SELECT * FROM domain_purchases WHERE state = 'buying' AND order_id IS NOT NULL ORDER BY checked_at LIMIT 4").all();
  for (const p of open.results || []) await follow(d, env, p);
  const waiting = await env.DB.prepare(
    "SELECT * FROM domain_purchases WHERE state = 'waiting' OR (state = 'approved' AND approved_until <= ?) ORDER BY created_at LIMIT 10").bind(now).all();
  for (const p of waiting.results || []) await askApproval(d, env, p);
  await connect(d, env);
  await watch(d, env);
  await tellOwner(d, env);
}

/// Told to slow down: stop for this run, and leave this one until they said.
async function later(env, id, column, seconds) {
  await env.DB.prepare('UPDATE domain_purchases SET ' + (column === 'looked_at' ? 'looked_at' : 'checked_at') + ' = ? WHERE id = ?')
    .bind(Date.now() + (Number(seconds) || 60) * 1000, id).run();
}

/// Puts a bought domain in front of the site its plan was used on: claim it,
/// write the proof into its DNS, see the proof, then point it at the website.
/// Each run takes it as far as it will go and the next carries on, so nothing
/// here has to be waited for.
///
/// Only a site with no domain is given one. A creator who already uses their
/// own chooses this one from the dashboard, which claims it, and from there it
/// is the same.
async function connect(d, env) {
  const now = Date.now();
  const rows = await env.DB.prepare(
    'SELECT p.id, p.name, p.dns_proof, p.attached_at, s.slug, s.domain, s.domain_proof, s.domain_verified_at ' +
    'FROM domain_purchases p JOIN entitlements e ON e.source_ref = p.plan_ref JOIN sites s ON s.slug = e.spent_by_site ' +
    "WHERE p.state = 'bought' AND ((s.domain IS NULL AND p.attached_at IS NULL) " +
    'OR (s.domain = p.name AND (p.attached_at IS NULL OR s.domain_verified_at IS NULL))) ' +
    'AND COALESCE(p.checked_at, 0) <= ?1 ORDER BY COALESCE(p.checked_at, 0) LIMIT 2').bind(now).all();
  for (const r of rows.results || []) {
    await env.DB.prepare('UPDATE domain_purchases SET checked_at = ? WHERE id = ?').bind(now, r.id).run();
    let proof = r.domain_proof;
    if (!r.domain || !proof) {
      proof = d.newDomainProof();
      const got = await env.DB.prepare(
        'UPDATE sites SET domain = ?1, domain_proof = ?2, domain_verified_at = NULL, domain_checked_at = NULL, ' +
        'domain_misses = 0, domain_unknown_since = NULL WHERE slug = ?3 AND (domain IS NULL OR (domain = ?1 AND domain_proof IS NULL))'
      ).bind(r.name, proof, r.slug).run();
      if (got.meta.changes !== 1) continue;
    }
    if (!r.domain_verified_at) {
      if (r.dns_proof !== proof) {
        const w = await registrar(env, '/prove', { name: r.name, proof: proof });
        if (w.code === 'busy') return later(env, r.id, 'checked_at', w.wait);
        if (w.added !== true) continue;
        await env.DB.prepare('UPDATE domain_purchases SET dns_proof = ? WHERE id = ?').bind(proof, r.id).run();
      }
      // The same look at the public record that a domain bought anywhere else
      // gets. Having bought it is not the proof.
      if (await d.domainProved(r.name, proof) !== true) continue;
      try {
        const w = await env.DB.prepare(
          'UPDATE sites SET domain_verified_at = ?1, domain_checked_at = ?1, domain_misses = 0, domain_unknown_since = NULL ' +
          'WHERE slug = ?2 AND domain = ?3 AND domain_proof IS ?4').bind(now, r.slug, r.name, proof).run();
        if (w.meta.changes !== 1) continue;
      } catch (e) {
        if (!/UNIQUE/i.test(String(e && e.message))) throw e;
        await d.alertOnce(env, 'domaintwo:' + r.id, '⚠️ ' + r.name + ' was bought for ' + r.slug + ' but another site here already uses it.');
        continue;
      }
    }
    if (r.attached_at) continue;
    const a = await registrar(env, '/attach', { name: r.name });
    if (a.code === 'busy') return later(env, r.id, 'checked_at', a.wait);
    if (a.attached === true) await env.DB.prepare('UPDATE domain_purchases SET attached_at = ? WHERE id = ?').bind(Date.now(), r.id).run();
  }
}

/// Whether its owner has answered the registrar's email, and when it runs out.
/// The registrar has no answer for the first half hour.
async function watch(d, env) {
  const now = Date.now();
  const rows = await env.DB.prepare(
    "SELECT id, name, confirmed_at FROM domain_purchases WHERE state = 'bought' AND bought_at < ?1 " +
    'AND COALESCE(looked_at, 0) < CASE WHEN confirmed_at IS NULL OR expires_at IS NULL THEN ?2 ELSE ?3 END ' +
    'ORDER BY COALESCE(looked_at, 0) LIMIT 2').bind(now - HOUR, now - 6 * HOUR, now - 7 * DAY).all();
  for (const r of rows.results || []) {
    const mail = r.confirmed_at ? {} : await registrar(env, '/confirmed', { name: r.name });
    const own = await registrar(env, '/owned', { name: r.name });
    if (mail.code === 'busy' || own.code === 'busy') return later(env, r.id, 'looked_at', mail.wait || own.wait);
    await env.DB.prepare(
      'UPDATE domain_purchases SET looked_at = ?, confirmed_at = COALESCE(confirmed_at, ?), confirm_by = COALESCE(?, confirm_by), ' +
      'expires_at = COALESCE(?, expires_at) WHERE id = ?'
    ).bind(now, mail.confirmed === true ? now : null, Number(mail.by) || null, Number(own.expiresAt) || null, r.id).run();
  }
}

/// What the creator sees. "unknown" is ours to sort out, so it reads as buying.
function view(p) {
  const ready = p.state === 'approved' && p.approved_until > Date.now();
  return {
    id: p.id, name: p.name, priceCents: p.price_cents, renewCents: p.renewal_cents + RENEWAL_FEE_CENTS,
    state: ready ? 'details' : p.state === 'approved' ? 'waiting' : p.state === 'unknown' ? 'buying' : p.state,
    problem: p.state === 'refused' && p.error_code === 'name_taken' ? 'that name went to somebody else' : ready && p.error_code && TYPE_AGAIN.indexOf(p.error_code) >= 0 ? 'the registrar did not accept those details' : null,
    refundable: p.state === 'refused', boughtAt: p.bought_at || null,
    site: p.site || null, connected: !!p.attached_at, confirmBy: p.confirmed_at ? null : p.confirm_by || null, expiresAt: p.expires_at || null
  };
}

async function admin(d, request, env, route) {
  const out = function (body, status) { return say(d, request, env, body, status); };
  if (route === 'GET /api/domains/admin') {
    const now = Date.now();
    const rows = await env.DB.prepare('SELECT * FROM domain_purchases ORDER BY created_at DESC LIMIT 200').all();
    // The same two sums claim() makes, so the page shows what it will decide on.
    const used = await env.DB.prepare(
      'SELECT COALESCE(SUM(buying_at > ?1), 0) AS today, COALESCE(SUM(price_cents), 0) AS cents ' +
      'FROM domain_purchases WHERE buying_at > ?2').bind(now - DAY, now - 30 * DAY).first();
    const needs = await needsYou(env, now);
    return out({
      limits: limits(env), used: { today: used.today, monthCents: used.cents }, live: domainsLive(env), connected: !!env.REGISTRAR,
      count: needs.domains.length + needs.refunds.length, needs: needs, domains: rows.results || []
    });
  }
  if (route === 'GET /api/domains/admin/ledger') {
    // What the buying Worker has counted. Read only: it cannot be corrected
    // from here, or its count would be no stronger than ours.
    const r = await registrar(env, '/spent', {});
    return Array.isArray(r.spent) ? out({ spent: r.spent }) : out({ error: 'could not reach the buying Worker' }, 503);
  }
  const b = await bodyOf(request);
  const p = await env.DB.prepare('SELECT * FROM domain_purchases WHERE id = ?').bind(String(b.id || '').slice(0, 60)).first();
  if (!p) return out({ error: 'no domain with that reference' }, 404);
  const now = Date.now();
  const fresh = async function () { return out({ domain: await env.DB.prepare('SELECT * FROM domain_purchases WHERE id = ?').bind(p.id).first() }); };

  if (route === 'POST /api/domains/admin/approve') {
    // Said back in full, so an approval can never be for something the person
    // was not looking at.
    if (b.name !== p.name || b.priceCents !== p.price_cents) return out({ error: 'the name and price have to match' }, 409);
    const r = await env.DB.prepare(
      "UPDATE domain_purchases SET state = 'approved', approved_until = ?, error_code = NULL " +
      // Refused is allowed: nothing was bought, and a person is saying try once more.
      "WHERE id = ? AND name = ? AND price_cents = ? AND state IN ('waiting', 'approved', 'refused')"
    ).bind(now + APPROVAL_MS, p.id, p.name, p.price_cents).run();
    return r.meta.changes === 1 ? fresh() : out({ error: 'it is not waiting for approval', state: p.state }, 409);
  }

  if (route === 'POST /api/domains/admin/check') {
    // A hint for a person, never an answer: how soon a new name shows up in
    // the list is not documented.
    const r = await registrar(env, '/owned', { name: p.name });
    return out({ state: p.state, inOurAccount: typeof r.owned === 'boolean' ? r.owned : null });
  }

  if (route === 'POST /api/domains/admin/close') {
    if (b.as !== 'bought' && b.as !== 'failed') return out({ error: 'as is bought or failed' }, 400);
    const orderId = typeof b.orderId === 'string' && b.orderId ? b.orderId.slice(0, 120) : null;
    // An unknown one, or one whose order has said nothing we can act on for an
    // hour. Before that the code is still following it.
    const closed = await endAs(d, env, p.id, 'state = ?, bought_at = ?, order_id = COALESCE(order_id, ?)',
      [b.as, b.as === 'bought' ? now : null, orderId],
      "(state = 'unknown' OR (state = 'buying' AND order_id IS NOT NULL AND buying_at < ?))", [now - HOUR]);
    return closed ? fresh() : out({ error: 'only an unknown one, or one stuck for over an hour, is closed by hand', state: p.state }, 409);
  }

  if (route === 'POST /api/domains/admin/return') {
    // The domain part goes back and the plan stays.
    const done = await env.DB.batch(giveBackStmts(env, p.id, ['waiting', 'approved', 'refused', 'failed']));
    return done[1].meta.changes === 1 ? fresh() : out({ error: 'there is nothing to send back', state: p.state }, 409);
  }

  if (route === 'POST /api/domains/admin/released') {
    // A person has seen Vercel give the money back, so it stops counting.
    const r = await env.DB.prepare(
      "UPDATE domain_purchases SET buying_at = NULL WHERE id = ? AND buying_at IS NOT NULL AND state IN ('failed', 'returned', 'cancelled')"
    ).bind(p.id).run();
    return r.meta.changes === 1 ? fresh() : out({ error: 'it is not counted, or not finished', state: p.state }, 409);
  }
  return null;
}

/// Returns null for a path that is not one of ours.
export async function handleDomainRequest(path, request, env, d) {
  const route = request.method + ' ' + path;

  if (route === 'GET /api/domains/search') {
    if (!domainsLive(env)) return null;
    const typed = String(new URL(request.url).searchParams.get('name') || '').slice(0, 260);
    const word = d.siteHost(typed);
    const names = (word.includes('.') ? [word] : ENDINGS.map(function (e) { return word + '.' + e; }))
      .map(function (n) { return cleanName(d, n); }).filter(Boolean);
    if (!names.length) return say(d, request, env, { error: 'use letters, numbers and hyphens only' }, 400);
    const got = await askPrices(d, env, names);
    if (!got) return say(d, request, env, { error: 'could not check names just now. Try again in a minute.' }, 503);
    return say(d, request, env, { results: got.map(publicPrice) });
  }

  if (path === '/api/domains/admin' || path.startsWith('/api/domains/admin/')) {
    if (!await d.isAdmin(request, env)) return say(d, request, env, { error: 'not authorised' }, 401);
    return admin(d, request, env, route);
  }

  if (['GET /api/domains/mine', 'POST /api/domains/form', 'POST /api/domains/buy',
    'POST /api/domains/return'].indexOf(route) < 0) return null;
  const wallet = await d.getSession(request, env);
  if (!wallet) return d.signInFirst(request, env);
  if (route === 'POST /api/domains/buy') return buy(d, request, env, wallet);
  if (route === 'POST /api/domains/return') {
    // Theirs to ask for once it is certain the name will not be bought.
    const id = String((await bodyOf(request)).id || '').slice(0, 60);
    const p = await env.DB.prepare('SELECT * FROM domain_purchases WHERE id = ? AND account_wallet = ?').bind(id, wallet).first();
    if (!p) return say(d, request, env, { error: 'no domain with that reference' }, 404);
    const done = await env.DB.batch(giveBackStmts(env, id, ['refused']));
    if (done[1].meta.changes !== 1) return say(d, request, env, { error: 'there is nothing to send back', domain: view(p) }, 409);
    await d.alert(env, '↩️ Domain refund to send — ' + p.plan_ref + '-domain — ' + usd(p.price_cents));
    return say(d, request, env, { domain: view(await reread(env, id)) });
  }
  if (route === 'POST /api/domains/form') {
    const id = String((await bodyOf(request)).id || '').slice(0, 60);
    const p = await env.DB.prepare('SELECT * FROM domain_purchases WHERE id = ? AND account_wallet = ?').bind(id, wallet).first();
    if (!p) return say(d, request, env, { error: 'no domain with that reference' }, 404);
    const r = await registrar(env, '/form', { name: p.name });
    if (!r.schema) return say(d, request, env, { error: 'could not load the form just now. Try again in a minute.' }, 503);
    return say(d, request, env, { needed: NEEDED, additional: r.schema });
  }
  const rows = await env.DB.prepare('SELECT p.*, e.spent_by_site AS site FROM domain_purchases p LEFT JOIN entitlements e ON e.source_ref = p.plan_ref ' +
    'WHERE p.account_wallet = ? ORDER BY p.created_at DESC LIMIT 20').bind(wallet).all();
  return say(d, request, env, { domains: (rows.results || []).map(view) });
}
