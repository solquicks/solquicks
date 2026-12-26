// Creator plans: orders, discount codes, and the entitlement a paid order buys.
//
// Nothing here creates a site. A settled order leaves one row in
// `entitlements`, and opening a site spends it.
//
// CHECKOUT_LIVE stops NEW orders and new codes. It never stops an order that
// already exists from being settled, refunded or looked at: turning a switch
// off while somebody is paying must not cost them their money.

import { quoteFor, openPurchaseStmt, domainsLive, RENEWAL_FEE_CENTS } from './domains.js';

const MINUTE = 60000;
export const PLAN_HOLD_MS = 30 * MINUTE;
// A payment made just before the hold ended can land just after it. The place
// and the code stay reserved for this long too, so they cannot be sold again
// while the first payment would still be honoured.
export const PLAN_GRACE_MS = 5 * MINUTE;
const WATCH_MS = 72 * 60 * MINUTE;
const MAX_RESERVED_PER_WALLET = 3;
const SIG_PAGE = 1000;
const SIG_PAGES = 5;
const INSPECT_LIMIT = 20;
// A Worker on Cloudflare's free plan may make 50 outside calls per run, and the
// scheduled run is shared with every other job.
const SWEEP_CALLS = 16;
// One order's part of that, so an order somebody has filled with junk cannot
// make everybody behind it wait.
const ORDER_CALLS = 5;
// Still not read to the end after this long: somebody should look.
const BEHIND_MS = 3 * 60 * MINUTE;
// An order not read to the end is watched past the 72 hours, or whoever buried
// it would only have to outlast them. This is where even that stops.
const BEHIND_WATCH_MS = 30 * 24 * 60 * MINUTE;
// Nodes can disagree about the last few moments, so nothing newer than this is
// ever marked as read.
const READ_LAG_MS = 2 * MINUTE;
// One that still cannot be read this long after we FIRST tried is reported and
// passed, or a single bad one would stop everything behind it for ever. Counted
// from our first try and not from the payment, which may already be old the
// first time anybody looks.
const UNREADABLE_MS = 60 * MINUTE;
// Less than this is junk, not a buyer who got the amount wrong.
const WRONG_MIN_UNITS = 1000000;
const WRONG_MIN_LAMPORTS = 5000000;

const usd = function (n) { return n * 1000000; };

/// How many sales each price covers. Counted per plan, because the launch page
/// says "for the first 100" on each one.
/// Infinity is the price from then on.
export const PLAN_BATCHES = [100, 300, Infinity];

/// The only place a price, a share or an allowance is written down. The page
/// reads these from the server and nothing it sends can change them.
export const PLANS = {
  scout: {
    name: 'Scout', prices: null, features: 'all',
    platformPct: 50, swapPct: 50, ownDomain: false, renewalYears: 0
  },
  pro: {
    name: 'Pro', prices: [100, 150, 200], features: 'swap+3',
    platformPct: 1, swapPct: 25, ownDomain: true, renewalYears: 0
  },
  fox: {
    name: 'Fox', prices: [200, 400, 500], features: 'all',
    platformPct: 1, swapPct: 25, ownDomain: true, renewalYears: 0
  },
  founder: {
    name: 'Founder', prices: [500, 1000, 1200], features: 'all',
    platformPct: 1, swapPct: 25, ownDomain: true, renewalYears: 3
  }
};

/// A site opened before there were plans, on the terms its owner agreed to.
const BEFORE_PLANS = { platformPct: 1, swapPct: 25 };

/// What we may take from a site: { cut, swap } in per cent.
///
/// A stored rate counts only if it is the one this file gives that plan. Any
/// other comes back null, and the caller takes nothing and says so: guessing
/// the nearest would be charging somebody a rate they never agreed to. So
/// whatever opens a site on a plan must write both of that plan's rates: the
/// column's default of 25 for swaps is wrong for Scout.
export function siteRates(site) {
  const has = site && site.plan && Object.prototype.hasOwnProperty.call(PLANS, site.plan);
  const terms = !site ? null : has ? PLANS[site.plan] : site.plan ? null : BEFORE_PLANS;
  if (!terms) return { cut: null, swap: null };
  return {
    cut: site.platform_pct === terms.platformPct ? terms.platformPct : null,
    swap: site.swap_pct === terms.swapPct ? terms.swapPct : null
  };
}

const forSale = function (id) {
  return Object.prototype.hasOwnProperty.call(PLANS, id) && PLANS[id].prices ? PLANS[id] : null;
};

export function checkoutLive(env) { return env.CHECKOUT_LIVE === 'true'; }

/// Which price applies after `sold` paid plans, and where that batch ends.
export function batchAt(sold) {
  let from = 0;
  for (let i = 0; i < PLAN_BATCHES.length; i++) {
    const to = from + PLAN_BATCHES[i];
    if (sold < to) return { index: i, from: from, to: to };
    from = to;
  }
}

// An order that holds a place: paid for with money, or still able to be.
// A waived plan never uses up a place at a price, even when a domain was paid for
// with it.
const RESERVED = "(status = 'held' AND hold_until + " + PLAN_GRACE_MS + ' > ?)';
const SOLD = "(status = 'paid' AND list_units > discount_units)";

async function soldCount(env, plan) {
  const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM plan_orders WHERE plan = ? AND ' + SOLD).bind(plan).first();
  return (r && r.n) || 0;
}

// ── codes ───────────────────────────────────────────────────────────────────

const cleanCode = function (v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20); };

/// One answer for wrong, expired, used up, switched off and not-for-this-plan,
/// so trying codes teaches nobody anything.
const BAD_CODE = 'that code cannot be used here';

// The conditions a code must meet, written once because the preview and the
// insert that spends it must never disagree. Binds: codeBinds().
const CODE_USABLE =
  'SELECT 1 FROM checkout_codes c WHERE c.code = ? AND c.disabled_at IS NULL AND c.expires_at > ? ' +
  "AND instr(c.plans, ',' || ? || ',') > 0 " +
  'AND (SELECT COUNT(*) FROM plan_orders WHERE code = c.code AND ' +
  "(status = 'paid' OR " + RESERVED + ')) < c.max_uses ' +
  'AND NOT EXISTS (SELECT 1 FROM plan_orders WHERE code = c.code AND account_wallet = ? AND ' +
  "(status = 'paid' OR " + RESERVED + '))';
const codeBinds = function (code, plan, wallet, now) { return [code, now, plan, now, wallet, now]; };

async function usableCode(env, code, plan, wallet, now) {
  const stmt = env.DB.prepare('SELECT * FROM checkout_codes WHERE code = ? AND EXISTS (' + CODE_USABLE + ')');
  return await stmt.bind(code, ...codeBinds(code, plan, wallet, now)).first();
}

function discountFor(row, list) {
  if (!row) return 0;
  return row.kind === 'waive' ? list : Math.min(list, row.off_units || 0);
}

// ── settling ────────────────────────────────────────────────────────────────

// The second write of every pair depends on the first having happened. A D1
// batch rolls back on an error, not on an UPDATE that matched nothing.
function grantStmt(d, env, ref, signature, now) {
  return env.DB.prepare(
    'INSERT INTO entitlements (id, wallet, plan, source, source_ref, created_at) ' +
    "SELECT ?, o.account_wallet, o.plan, CASE WHEN o.total_units = 0 THEN 'code' ELSE 'order' END, o.ref, ? " +
    "FROM plan_orders o WHERE o.ref = ? AND o.status = 'paid' AND o.signature IS ? " +
    'AND NOT EXISTS (SELECT 1 FROM entitlements e WHERE e.source_ref = o.ref)'
  ).bind(d.newId('ent'), now, ref, signature);
}

const purposeOf = function (ref) { return 'plan:' + ref; };

/// Money that reached us and bought nothing: written down as owed in full, in
/// the same batch that claims the payment. Once a signature is claimed here
/// the debt exists, and the claim's primary key means it exists once.
async function oweBack(env, order, signature, v, closeOrder, now) {
  const buyer = v.paidFrom || v.payer;
  const writes = [
    env.DB.prepare('INSERT INTO payments (signature, wallet, lamports, purpose, ts) VALUES (?, ?, 0, ?, ?)')
      .bind(signature, buyer, purposeOf(order.ref) + ':usdc', now),
    env.DB.prepare(
      'INSERT INTO refunds_owed (ref, kind, site_slug, buyer, reference, usdc, fee_to, signature, created_at) ' +
      "VALUES (?, 'plan', NULL, ?, ?, ?, ?, ?, ?)"
    ).bind(order.ref + '-' + signature.slice(-12), buyer, order.reference, v.amount, order.pay_to, signature, now)
  ];
  if (closeOrder) {
    writes.push(env.DB.prepare(
      "UPDATE plan_orders SET status = 'refunded', signature = ?, paid_from = ? " +
      "WHERE ref = ? AND status IN ('held','lapsed')"
    ).bind(signature, buyer, order.ref));
  }
  await env.DB.batch(writes);
}

/// A payment that is not the price. One of real size is written down, so it can
/// be sent back; the order stays open for the right amount.
async function wrongPayment(d, env, order, signature, v) {
  const got = v.arrived || { usdc: 0, sol: 0 };
  const dollars = got.usdc >= WRONG_MIN_UNITS;
  if (!dollars && !(got.usdc === 0 && got.sol >= WRONG_MIN_LAMPORTS)) return { status: 'skip', error: v.error };
  try {
    if (dollars) {
      await oweBack(env, order, signature, { amount: got.usdc, payer: got.payer, paidFrom: got.paidFrom }, false, Date.now());
    } else {
      // Debts are kept in USDC, so this one is recorded as a payment received
      // and said out loud.
      await env.DB.prepare('INSERT INTO payments (signature, wallet, lamports, purpose, ts) VALUES (?, ?, ?, ?, ?)')
        .bind(signature, got.payer, got.sol, purposeOf(order.ref) + ':sol', Date.now()).run();
      await d.logError(env, 'planPaidInSol', order.ref + ' ' + got.sol + ' lamports from ' + got.payer + ' ' + signature);
    }
  } catch (e) {
    const used = await env.DB.prepare('SELECT 1 FROM payments WHERE signature = ?').bind(signature).first();
    if (!used) throw e;
    return { status: 'skip', error: v.error };
  }
  // Too much has already been reported by the check that refused it.
  if (got.usdc <= order.total_units) await d.alert(env, '⚠️ Plan payment to send back — ' + order.ref + ' — ' +
    (dollars ? got.usdc / 1000000 + ' USDC' : got.sol / 1e9 + ' SOL') + ' is not the price. signature ' + signature);
  return {
    status: 'owed',
    error: dollars
      ? 'we received $' + (got.usdc / 1000000).toFixed(2) + ', which is not the exact price. It will be sent back. Pay the exact amount to get this plan'
      : 'that was paid in SOL. It will be sent back. Pay the exact amount in USDC to get this plan'
  };
}

/// One payment against one order. Returns 'paid', 'owed' (recorded as a
/// refund), 'skip' (not a payment for this) or 'retry' (could not be read).
async function settleOne(d, env, order, signature, unsure) {
  const v = await d.verifyInvoice(env, null, signature, order.total_units, purposeOf(order.ref), order.pay_to,
    // `resuming`: every check runs, the claim is left to the batch below, so a
    // claim and what it paid for are never two separate writes.
    { reference: order.reference, createdAt: order.created_at }, null, true);
  if (!v.ok) return d.retryableLookup(v.error) ? { status: 'retry', error: v.error } : wrongPayment(d, env, order, signature, v);
  // No time on it means late or not cannot be told apart. Ask again.
  if (v.blockTime === null || v.blockTime === undefined) return { status: 'retry' };

  const now = Date.now();
  const late = v.blockTime > order.hold_until + PLAN_GRACE_MS;
  // Late closes the order. An earlier payment that cannot be read yet may have
  // been in time, so nothing is closed until that one is known.
  if (late && unsure) return { status: 'retry' };
  try {
    if (!late) {
      const done = await env.DB.batch([
        // No ON CONFLICT: a payment already used for anything else must undo
        // the whole batch.
        env.DB.prepare(
          'INSERT INTO payments (signature, wallet, lamports, purpose, ts) SELECT ?, ?, 0, ?, ? ' +
          "WHERE EXISTS (SELECT 1 FROM plan_orders WHERE ref = ? AND status IN ('held','lapsed'))"
        ).bind(signature, v.paidFrom || v.payer, purposeOf(order.ref) + ':usdc', now, order.ref),
        env.DB.prepare(
          "UPDATE plan_orders SET status = 'paid', signature = ?, paid_at = ?, paid_from = ? " +
          "WHERE ref = ? AND status IN ('held','lapsed')"
        ).bind(signature, now, v.paidFrom || v.payer, order.ref),
        grantStmt(d, env, order.ref, signature, now),
        openPurchaseStmt(d, env, order.ref, signature, now)
      ]);
      if (done[1].meta.changes === 1) return { status: 'paid' };
      const cur = await env.DB.prepare('SELECT status, signature FROM plan_orders WHERE ref = ?').bind(order.ref).first();
      if (cur && cur.signature === signature) return { status: 'paid' };
    }
    await oweBack(env, order, signature, v, late, now);
    await d.alert(env, '⚠️ Plan payment to send back — ' + order.ref + ' — ' +
      (late ? 'paid after its hold ended' : 'a second payment on one order') + '. signature ' + signature);
    return { status: 'owed' };
  } catch (e) {
    // The claim's primary key refused it: another request got here first, or
    // this payment already paid for something else. Anything different is a
    // real failure and must be seen.
    const used = await env.DB.prepare('SELECT purpose FROM payments WHERE signature = ?').bind(signature).first();
    if (!used) throw e;
    return { status: used.purpose === purposeOf(order.ref) + ':usdc' ? 'paid' : 'skip', error: 'this payment was already used' };
  }
}

/// Every transaction carrying the reference since the last one read, oldest
/// first, so an earlier payment is always settled before a later one.
///
/// `whole` is false when there are more than we are willing to list. The oldest
/// of those are out of sight, so nothing may be marked as read.
async function paymentsSince(d, env, order, budget) {
  let all = [], before, whole = false;
  for (let i = 0; i < SIG_PAGES && budget.calls > 0; i++) {
    const opts = { limit: SIG_PAGE };
    if (before) opts.before = before;
    if (order.read_to) opts.until = order.read_to;
    budget.calls--;
    const page = (await d.paymentRpc(env, 'getSignaturesForAddress', [order.reference, opts])) || [];
    all = all.concat(page);
    if (page.length < SIG_PAGE) { whole = true; break; }
    before = page[page.length - 1].signature;
  }
  return { list: all.filter(function (s) { return s && s.signature; }).reverse(), whole: whole };
}

/// When this transaction first could not be read. Kept, so every look counts
/// from the same moment.
async function firstUnread(env, signature, now) {
  const r = await env.DB.prepare(
    'INSERT INTO kv_cache (k, n, ts) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET ts = kv_cache.ts RETURNING ts'
  ).bind('planunseen:' + signature, now).first();
  return r ? r.ts : now;
}

/// Looks for payments on an order and does whatever each one calls for. Safe
/// to run at any time, any number of times, in any state, switch on or off.
///
/// A reference is public from the buyer's first transaction, including one that
/// FAILED, so anybody can bury the real payment under junk sent before it. Two
/// things answer that: `hint`, the signature the buyer's own page was given, is
/// read before anything else; and `read_to` remembers how far we got, so every
/// look starts where the last one stopped instead of reading the same junk.
async function settleOrder(d, env, order, budget, hint) {
  if (!order.total_units) return null;
  let note = null;
  if (hint && budget.calls > 0) {
    budget.calls--;
    const r = await settleOne(d, env, order, hint, true);
    if (r.status === 'paid') return null;
    note = r.error || null;
  }
  let found;
  try { found = await paymentsSince(d, env, order, budget); } catch (e) {
    // Could not look, which is not the same as nothing there.
    budget.failed = true;
    return note;
  }
  // More than could be listed is more than was read, whatever the listed ones are.
  if (!found.whole) budget.behind = true;
  if (!found.list.length) return note;
  if (!found.whole) {
    await d.alertOnce(env, 'planflood:' + order.ref, '⚠️ Plan order ' + order.ref +
      ' has too many transactions on it to read. If a buyer says they paid, ask them for the signature.');
  }
  const known = await env.DB.prepare('SELECT signature FROM payments WHERE purpose IN (?, ?)')
    .bind(purposeOf(order.ref) + ':usdc', purposeOf(order.ref) + ':sol').all();
  const seen = new Set((known.results || []).map(function (r) { return r.signature; }));
  const now = Date.now();
  let readTo = null, marking = found.whole, looked = 0, unsure = !found.whole;
  for (const s of found.list) {
    const age = s.blockTime ? now - s.blockTime * 1000 : 0;
    if (!s.err && !seen.has(s.signature)) {
      if (looked >= INSPECT_LIMIT || budget.calls <= 0) { budget.behind = true; break; }
      looked++;
      budget.calls--;
      const r = await settleOne(d, env, order, s.signature, unsure);
      if (r.error && r.status !== 'retry') note = r.error;
      if (r.status === 'retry') {
        // Keep going, so one that cannot be read never hides the next, but do
        // not mark past it until it has had an hour of chances.
        if (now - await firstUnread(env, s.signature, now) < UNREADABLE_MS) { marking = false; unsure = true; }
        else {
          await d.logError(env, 'planUnreadable', order.ref + ' ' + s.signature);
          await d.alertOnce(env, 'planunread:' + order.ref, '⚠️ Plan order ' + order.ref +
            ' has a transaction nobody can read. Check it by hand: ' + s.signature);
        }
      }
    }
    if (age < READ_LAG_MS) marking = false;
    if (marking) readTo = s.signature;
  }
  if (readTo) {
    // Only from where this look began: a slower one must not move it back.
    await env.DB.prepare('UPDATE plan_orders SET read_to = ? WHERE ref = ? AND read_to IS ?')
      .bind(readTo, order.ref, order.read_to || null).run();
  }
  return note;
}

/// From the scheduled job. Never looks at CHECKOUT_LIVE.
export async function sweepPlanOrders(d, env) {
  const now = Date.now();
  await env.DB.prepare("UPDATE plan_orders SET status = 'lapsed' WHERE status = 'held' AND hold_until + ? <= ?")
    .bind(PLAN_GRACE_MS, now).run();
  // Least recently checked first, so a pile of abandoned orders cannot keep a
  // paid one from ever being looked at. Paid ones stay in for second payments.
  const rows = await env.DB.prepare(
    'SELECT * FROM plan_orders WHERE total_units > 0 AND (created_at > ? OR (behind = 1 AND created_at > ?)) ' +
    'ORDER BY checked_at LIMIT 40'
  ).bind(now - WATCH_MS, now - BEHIND_WATCH_MS).all();
  const budget = { calls: SWEEP_CALLS };
  const again = [];
  for (const o of rows.results || []) {
    // Whoever is left keeps their place in the queue for the next run.
    if (budget.calls <= 1) break;
    if (await sweepOne(d, env, o, budget, ORDER_CALLS, now)) again.push(o.ref);
  }
  // Everybody has had a turn. What is left goes to the ones still not read to
  // the end, or a buried order would crawl along while calls went unused.
  while (again.length && budget.calls > 1) {
    const o = await env.DB.prepare('SELECT * FROM plan_orders WHERE ref = ?').bind(again.shift()).first();
    await sweepOne(d, env, o, budget, budget.calls, now);
  }
}

/// One order's turn. True if there is more on it than this turn could read.
async function sweepOne(d, env, o, budget, most, now) {
  const mine = { calls: Math.min(most, budget.calls) };
  const had = mine.calls;
  await env.DB.prepare('UPDATE plan_orders SET checked_at = ? WHERE ref = ?').bind(now, o.ref).run();
  try { await settleOrder(d, env, o, mine); } catch (e) { mine.failed = true; await d.logError(env, 'planOrder', e && e.message); }
  budget.calls -= had - mine.calls;
  const behind = mine.behind ? 1 : 0;
  // A turn that broke off says nothing about what is left to read.
  if (!mine.failed && behind !== o.behind) {
    await env.DB.prepare('UPDATE plan_orders SET behind = ? WHERE ref = ?').bind(behind, o.ref).run();
  }
  if (behind && now - o.created_at > BEHIND_MS) {
    await d.alertOnce(env, 'planbehind:' + o.ref, '⚠️ Plan order ' + o.ref +
      ' has more transactions on it than we have read yet. If a buyer says they paid, ask them for the signature.');
  }
  return !mine.failed && !!behind;
}

// ── what the page sees ──────────────────────────────────────────────────────

// The part of an order that paid for a domain we have bought, may have bought,
// or have already sent back. None of that is refunded with the plan.
const KEPT = 'COALESCE((SELECT o.domain_units FROM domain_purchases p WHERE p.plan_ref = o.ref ' +
  "AND p.state IN ('buying', 'unknown', 'bought', 'returned')), 0)";

async function orderView(d, env, ref) {
  const o = await env.DB.prepare(
    'SELECT o.*, ' + KEPT + ' AS kept, e.id AS ent, e.spent_by_site, e.voided_at FROM plan_orders o ' +
    'LEFT JOIN entitlements e ON e.source_ref = o.ref WHERE o.ref = ?'
  ).bind(ref).first();
  const payable = o.status === 'held' && Date.now() < o.hold_until;
  const refundable = o.status === 'paid' && o.total_units > o.kept && !!o.ent && !o.spent_by_site && !o.voided_at;
  return {
    ref: o.ref, plan: o.plan, status: o.status, code: o.code,
    listUsdc: o.list_units, discountUsdc: o.discount_units, usdc: o.total_units,
    // Only while it can still be paid: after 72 hours nothing goes looking for
    // a payment, so nobody may be shown how to send one.
    usdcMint: d.usdcMint, payTo: payable ? o.pay_to : null, reference: payable ? o.reference : null,
    holdUntil: o.hold_until, serverNow: Date.now(), paidAt: o.paid_at,
    entitlement: o.ent && !o.voided_at ? { id: o.ent, usedBy: o.spent_by_site || null } : null,
    domain: o.domain_name ? {
      name: o.domain_name, usdc: o.domain_units, renewCents: (o.domain_renewal_cents || 0) + RENEWAL_FEE_CENTS
    } : null,
    refundable: refundable, refundUsdc: refundable ? o.total_units - o.kept : 0
  };
}

export async function isAdmin(d, request, env) {
  if (d.tokenMatches(request.headers.get('Authorization') || '', env.ADMIN_TOKEN)) return true;
  const who = await d.getSession(request, env);
  return !!who && !!env.TREASURY_WALLET && who === env.TREASURY_WALLET;
}

const bodyOf = async function (request) {
  const b = await request.json().catch(function () { return null; });
  return b && typeof b === 'object' ? b : {};
};

async function hold(d, request, env, wallet) {
  const say = function (body, status) { return d.json(request, env, body, status); };
  const body = await bodyOf(request);
  const planId = String(body.plan || '');
  const plan = forSale(planId);
  if (!plan) return say({ error: 'pick a plan' }, 400);
  if (!env.TREASURY_WALLET) return say({ error: 'payments are not switched on yet' }, 503);
  // No agreement in place means nothing can be sold, whatever the switch says.
  const agreement = String(env.CREATOR_AGREEMENT_VERSION || '');
  if (!agreement) return say({ error: 'plans are not open yet' }, 503);
  if (String(body.agreement || '') !== agreement) {
    return say({ error: 'read and accept the creator agreement first', agreement: agreement }, 409);
  }

  const now = Date.now();
  const open = await env.DB.prepare(
    "SELECT ref FROM plan_orders WHERE account_wallet = ? AND status = 'held' AND hold_until > ?"
  ).bind(wallet, now).first();
  if (open) return say({ error: 'you already have an order open', order: await orderView(d, env, open.ref) }, 409);

  const code = cleanCode(body.code) || null;
  // Counted by wallet as well as by address, so a list of codes cannot be
  // walked from many connections with one account.
  if (code && await d.rateLimited(request, env, 'checkout:code', wallet)) return d.tooMany(request, env);
  const codeRow = code ? await usableCode(env, code, planId, wallet, now) : null;
  if (code && !codeRow) return say({ error: BAD_CODE }, 400);

  const sold = await soldCount(env, planId);
  const batch = batchAt(sold);
  const list = usd(plan.prices[batch.index]);
  const discount = discountFor(codeRow, list);
  const planUnits = list - discount;
  // A code is for the plan. It never pays for a domain.
  let domain = null;
  if (body.domain) {
    if (!plan.ownDomain) return say({ error: 'that plan does not come with its own domain' }, 400);
    domain = await quoteFor(d, env, body);
    if (domain.error) return say({ error: domain.error, domain: domain.domain }, domain.status);
  }
  const total = planUnits + (domain ? domain.units : 0);
  const free = total === 0;
  const ref = d.refCode('PLAN-', 10);

  // Every limit is inside the insert, so two people cannot both take the last
  // place, or the last use of a code, or open two orders from two tabs.
  let where =
    "NOT EXISTS (SELECT 1 FROM plan_orders WHERE account_wallet = ? AND status = 'held' AND hold_until > ?) " +
    'AND (SELECT COUNT(*) FROM plan_orders WHERE account_wallet = ? AND ' + RESERVED + ') < ?';
  const binds = [wallet, now, wallet, now, MAX_RESERVED_PER_WALLET];
  if (planUnits > 0) {
    where += ' AND (SELECT COUNT(*) FROM plan_orders WHERE plan = ? AND ' + SOLD + ') >= ?';
    binds.push(planId, batch.from);
    if (Number.isFinite(batch.to)) {
      where += ' AND (SELECT COUNT(*) FROM plan_orders WHERE plan = ? AND (' + SOLD + ' OR (list_units > discount_units AND ' + RESERVED + '))) < ?';
      binds.push(planId, now, batch.to);
    }
  }
  if (code) { where += ' AND EXISTS (' + CODE_USABLE + ')'; binds.push(...codeBinds(code, planId, wallet, now)); }

  const writes = [env.DB.prepare(
    'INSERT INTO plan_orders (ref, account_wallet, plan, batch, list_units, discount_units, total_units, code, ' +
    'reference, pay_to, status, hold_until, agreement_version, created_at, paid_at, ' +
    'domain_name, domain_units, domain_renewal_cents) ' +
    'SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE ' + where
  ).bind(ref, wallet, planId, batch.index + 1, list, discount, total, code,
    d.newReference(), env.TREASURY_WALLET, free ? 'paid' : 'held', now + PLAN_HOLD_MS, agreement, now, free ? now : null,
    domain ? domain.name : null, domain ? domain.units : 0, domain ? domain.renewalCents : null, ...binds)];
  // Nothing to pay, so nothing to wait for.
  if (free) writes.push(grantStmt(d, env, ref, null, now));
  const made = await env.DB.batch(writes);

  if (made[0].meta.changes !== 1) {
    // Never quietly the next price up: those places may come free in minutes.
    if (code && !await usableCode(env, code, planId, wallet, now)) return say({ error: BAD_CODE }, 400);
    return say({ error: 'someone is checking out right now. Try again in a few minutes.', retry: true }, 409);
  }
  return say(await orderView(d, env, ref));
}

async function refund(d, request, env, wallet) {
  const say = function (body, status) { return d.json(request, env, body, status); };
  const ref = String((await bodyOf(request)).ref || '').slice(0, 40);
  const o = await env.DB.prepare('SELECT * FROM plan_orders WHERE ref = ? AND account_wallet = ?').bind(ref, wallet).first();
  if (!o) return say({ error: 'no order with that reference' }, 404);
  const now = Date.now();
  // This request's own mark, so the debt is written only by the request that
  // really took the plan back.
  const mark = d.newId('void');
  const done = await env.DB.batch([
    env.DB.prepare(
      'UPDATE entitlements SET voided_at = ?, void_mark = ? WHERE source_ref = ? AND wallet = ? ' +
      "AND source = 'order' AND spent_by_site IS NULL AND voided_at IS NULL " +
      "AND EXISTS (SELECT 1 FROM plan_orders o WHERE o.ref = ? AND o.status = 'paid' AND o.total_units > " + KEPT + ')'
    ).bind(now, mark, ref, wallet, ref),
    env.DB.prepare(
      'INSERT INTO refunds_owed (ref, kind, site_slug, buyer, reference, usdc, fee_to, signature, created_at) ' +
      "SELECT o.ref, 'plan', NULL, o.paid_from, o.reference, o.total_units - " + KEPT + ', o.pay_to, o.signature, ? ' +
      'FROM plan_orders o WHERE o.ref = ? AND EXISTS (SELECT 1 FROM entitlements WHERE source_ref = o.ref AND void_mark = ?)'
    ).bind(now, ref, mark),
    // A domain not yet bought must not be bought for somebody who has left.
    env.DB.prepare(
      "UPDATE domain_purchases SET state = 'cancelled' WHERE plan_ref = ? " +
      "AND state IN ('waiting', 'approved', 'refused', 'failed') " +
      'AND EXISTS (SELECT 1 FROM entitlements WHERE source_ref = ? AND void_mark = ?)'
    ).bind(ref, ref, mark),
    env.DB.prepare(
      "UPDATE plan_orders SET status = 'refunded' WHERE ref = ? AND " +
      'EXISTS (SELECT 1 FROM entitlements WHERE source_ref = ? AND void_mark = ?)'
    ).bind(ref, ref, mark)
  ]);
  if (done[0].meta.changes !== 1) {
    const view = await orderView(d, env, ref);
    return say({
      error: view.status === 'refunded' ? 'this order is already being refunded'
        : view.status !== 'paid' || !view.usdc ? 'nothing was paid on this order'
          : 'your site is live, so this order can no longer be refunded',
      order: view
    }, 409);
  }
  const owed = await env.DB.prepare('SELECT usdc FROM refunds_owed WHERE ref = ?').bind(ref).first();
  await d.alert(env, '↩️ Plan refund to send — ' + ref + ' — ' + (owed.usdc / 1000000) + ' USDC to ' + o.paid_from);
  return say(await orderView(d, env, ref));
}

async function makeCode(d, request, env) {
  const say = function (body, status) { return d.json(request, env, body, status); };
  const b = await bodyOf(request);
  const now = Date.now();
  const waive = b.kind === 'waive';
  if (!waive && b.kind !== 'amount_off') return say({ error: 'kind is waive or amount_off' }, 400);
  const off = Number(b.offUsd);
  if (!waive && !(Number.isInteger(off) && off >= 1 && off <= 1000)) return say({ error: 'offUsd is a whole number from 1 to 1000' }, 400);
  const plans = Array.isArray(b.plans) ? b.plans.filter(function (p, i, a) { return forSale(p) && a.indexOf(p) === i; }) : [];
  if (!plans.length || plans.length !== b.plans.length) return say({ error: 'choose which plans it works on' }, 400);
  const uses = Number(b.maxUses);
  if (!(Number.isInteger(uses) && uses >= 1 && uses <= 1000)) return say({ error: 'maxUses is a whole number from 1 to 1000' }, 400);
  const expires = Number(b.expiresAt);
  if (!(Number.isInteger(expires) && expires > now && expires <= now + 366 * 86400000)) {
    return say({ error: 'expiresAt has to be within the next year' }, 400);
  }
  const code = d.refCode('', 10);
  await env.DB.prepare(
    'INSERT INTO checkout_codes (code, kind, off_units, plans, max_uses, expires_at, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(code, b.kind, waive ? null : usd(off), ',' + plans.join(',') + ',', uses, expires,
    String(b.note || '').slice(0, 120) || null, now).run();
  return say({ code: code, kind: b.kind, offUsd: waive ? null : off, plans: plans, maxUses: uses, expiresAt: expires });
}

/// Returns null for a path that is not one of ours.
export async function handleCheckoutRequest(path, request, env, d) {
  const say = function (body, status) { return d.json(request, env, body, status); };
  const route = request.method + ' ' + path;
  const live = checkoutLive(env);

  if (route === 'GET /api/checkout/plans' && live) {
    const plans = [];
    for (const id of Object.keys(PLANS)) {
      const p = PLANS[id];
      const batch = batchAt(p.prices ? await soldCount(env, id) : 0);
      plans.push({
        id: id, name: p.name, features: p.features, usd: p.prices ? p.prices[batch.index] : 0,
        nextUsd: p.prices && batch.index + 1 < p.prices.length ? p.prices[batch.index + 1] : null,
        platformPct: p.platformPct, swapPct: p.swapPct, ownDomain: p.ownDomain, renewalYears: p.renewalYears
      });
    }
    return say({
      agreement: env.CREATOR_AGREEMENT_VERSION || null, agreementUrl: env.CREATOR_AGREEMENT_URL || null,
      domains: domainsLive(env), plans: plans
    });
  }

  if (path === '/api/checkout/codes' || path === '/api/checkout/codes/disable') {
    if (!live && route === 'POST /api/checkout/codes') return null;
    if (!await isAdmin(d, request, env)) return say({ error: 'not authorised' }, 401);
    if (route === 'POST /api/checkout/codes') return makeCode(d, request, env);
    if (route === 'GET /api/checkout/codes') {
      const now = Date.now();
      const rows = await env.DB.prepare(
        "SELECT c.*, (SELECT COUNT(*) FROM plan_orders WHERE code = c.code AND (status = 'paid' OR " + RESERVED + ')) AS used ' +
        'FROM checkout_codes c ORDER BY c.created_at DESC LIMIT 200'
      ).bind(now).all();
      return say({ codes: (rows.results || []).map(function (c) {
        return {
          code: c.code, kind: c.kind, offUsd: c.off_units ? c.off_units / 1000000 : null,
          plans: c.plans.split(',').filter(Boolean), used: c.used, maxUses: c.max_uses,
          expiresAt: c.expires_at, disabledAt: c.disabled_at, note: c.note
        };
      }) });
    }
    if (route === 'POST /api/checkout/codes/disable') {
      const r = await env.DB.prepare('UPDATE checkout_codes SET disabled_at = ? WHERE code = ? AND disabled_at IS NULL')
        .bind(Date.now(), cleanCode((await bodyOf(request)).code)).run();
      return r.meta.changes === 1 ? say({ ok: true }) : say({ error: 'no working code like that' }, 404);
    }
    return null;
  }

  const mine = ['POST /api/checkout/hold', 'GET /api/checkout/order', 'GET /api/checkout/mine',
    'POST /api/checkout/cancel', 'POST /api/checkout/refund'];
  if (mine.indexOf(route) < 0 || (route === 'POST /api/checkout/hold' && !live)) return null;

  // Whose order it is comes from the session, never from the request.
  const wallet = await d.getSession(request, env);
  if (!wallet) return d.signInFirst(request, env);

  if (route === 'POST /api/checkout/hold') return hold(d, request, env, wallet);
  if (route === 'POST /api/checkout/refund') return refund(d, request, env, wallet);

  if (route === 'GET /api/checkout/mine') {
    const rows = await env.DB.prepare(
      'SELECT ref FROM plan_orders WHERE account_wallet = ? ORDER BY created_at DESC LIMIT 20').bind(wallet).all();
    const orders = [];
    for (const r of rows.results || []) orders.push(await orderView(d, env, r.ref));
    return say({ orders: orders });
  }

  const ref = route === 'GET /api/checkout/order'
    ? String(new URL(request.url).searchParams.get('ref') || '').slice(0, 40)
    : String((await bodyOf(request)).ref || '').slice(0, 40);
  const order = await env.DB.prepare('SELECT * FROM plan_orders WHERE ref = ? AND account_wallet = ?').bind(ref, wallet).first();
  if (!order) return say({ error: 'no order with that reference' }, 404);

  if (route === 'POST /api/checkout/cancel') {
    // Ends the hold now. A payment already on its way still has the grace, so
    // the place stays reserved until that has passed.
    await env.DB.prepare("UPDATE plan_orders SET hold_until = MIN(hold_until, ?) WHERE ref = ? AND status = 'held'")
      .bind(Date.now(), ref).run();
    return say(await orderView(d, env, ref));
  }

  const sent = String(new URL(request.url).searchParams.get('signature') || '');
  const hint = /^[1-9A-HJ-NP-Za-km-z]{80,90}$/.test(sent) ? sent : null;
  const note = await settleOrder(d, env, order, { calls: SIG_PAGES + INSPECT_LIMIT + 1 }, hint);
  const view = await orderView(d, env, ref);
  if (note && (view.status === 'held' || view.status === 'lapsed')) view.note = note;
  return say(view);
}
