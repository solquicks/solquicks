// When a community takeover moves a site, orders the last owner was paid for
// and had not finished are cancelled, and the customers are owed their money.
//
// The last owner was paid directly, so the last owner owes it. We hold no key
// and can't take it back: this writes down who owes what, shows it to them on
// their dashboard, and closes a debt only against a payment seen on chain. Our
// own share goes on refunds_owed, with every other share we return by hand.

const DAY = 86400000;
// Payments can turn up two days after a hold ends (RECONCILE_HOURS), so a
// takeover is looked at again for a week.
const LOOK_BACK_MS = 7 * DAY;
const PER_RUN = 8;

/// Paid orders made on this site between `from` and `until` that were not
/// finished `at` the moment it moved. One that could not be worked out before
/// goes to the back, so it is tried again without holding up the rest.
async function unfinished(env, slug, from, until, at) {
  const paid = "o.site_slug = ? AND o.created_at >= ? AND o.created_at < ? AND o.status IN ('paid', 'confirmed')";
  // An order bought in a basket was paid for by the basket, which is also
  // where our share of it is written.
  const cols = 'SELECT o.ref, o.wallet, o.total_usd, o.pay_to, o.reference, o.group_ref, ' +
    'COALESCE(o.signature, c.signature) AS signature, ' +
    "COALESCE((SELECT k.ts FROM kv_cache k WHERE k.k = 'refundstuck:' || o.ref), 0) AS tried, " +
    'COALESCE(c.fee_taken, o.fee_taken, 0) AS fee, ' +
    'COALESCE(c.fee_to, o.fee_to) AS fee_to, COALESCE(c.total_usd, o.total_usd) AS fee_of, p.wallet AS payer, ';
  const from2 = ' o LEFT JOIN cart_groups c ON c.ref = o.group_ref ' +
    'LEFT JOIN payments p ON p.signature = COALESCE(o.signature, c.signature) WHERE ' + paid;
  const next = ' ORDER BY tried LIMIT ' + PER_RUN;
  const got = await Promise.all([
    // Work with no time is finished when its owner said so. A time that had
    // not come yet can't have been, whatever was ticked.
    env.DB.prepare(cols + "'booking' AS kind, 1 AS part, 1 AS whole FROM bookings" + from2 +
      ' AND o.bundle_ref IS NULL AND ((o.starts_at IS NULL AND o.handled_at IS NULL) OR o.starts_at > ?)' + next)
      .bind(slug, from, until, at).all(),
    env.DB.prepare('SELECT * FROM (' + cols + "'bundle' AS kind, o.qty - (SELECT COUNT(*) FROM bookings s WHERE s.bundle_ref = o.ref " +
      "AND s.status IN ('paid', 'confirmed') AND (s.starts_at <= ? OR (s.starts_at IS NULL AND s.handled_at IS NOT NULL))) AS part, " +
      'o.qty AS whole FROM bundles' + from2 + ' AND (o.expires_at IS NULL OR o.expires_at > ?)) WHERE part > 0' + next)
      .bind(at, slug, from, until, at).all(),
    // An ad that is running is owed the days it has left.
    env.DB.prepare(cols + "'banner' AS kind, o.ends_at - MAX(o.starts_at, ?) AS part, o.ends_at - o.starts_at AS whole FROM banner_bookings" +
      from2 + ' AND o.ends_at > ?' + next).bind(at, slug, from, until, at).all(),
  ]);
  return got.flatMap(function (r) { return r.results || []; })
    .sort(function (a, b) { return a.tried - b.tried; }).slice(0, PER_RUN);
}

const TABLES = { booking: 'bookings', bundle: 'bundles', banner: 'banner_bookings' };

/// Cancels one order and writes down both halves of what its customer is owed,
/// together or not at all. Returns the two amounts, or null if it had already
/// been dealt with.
async function cancelOne(d, env, move, o, now) {
  const back = Math.round(d.usdcUnits(o.total_usd) * o.part / o.whole);
  const all = d.usdcUnits(o.fee_of);
  const ours = all > 0 ? Math.min(back, Math.floor(o.fee * back / all)) : 0;
  const theirs = back - ours;
  const buyer = o.payer || o.wallet, paidTo = o.pay_to || move.old_wallet;
  if (back > 0 && !buyer) throw new Error(o.ref + ' was paid by nobody we know of');
  const table = TABLES[o.kind];
  const still = " WHERE EXISTS (SELECT 1 FROM " + table + " WHERE ref = ? AND status IN ('paid', 'confirmed'))";
  // Money sent to yourself never shows as sent, so that debt could not close.
  const owes = theirs > 0 && buyer !== paidTo && buyer !== move.old_wallet;
  const writes = [];
  if (owes) {
    writes.push(env.DB.prepare('INSERT INTO takeover_refunds (ref, kind, site_slug, owner_wallet, paid_to, buyer, usdc, created_at) ' +
      'SELECT ?, ?, ?, ?, ?, ?, ?, ?' + still).bind(o.ref, o.kind, move.site_slug, move.old_wallet, paidTo, buyer, theirs, now, o.ref));
  }
  // Written even when it rounds to nothing: a basket line sent back with no row
  // here is one the repair sweep goes on looking for.
  if (o.fee > 0 && buyer) {
    writes.push(env.DB.prepare('INSERT INTO refunds_owed (ref, kind, group_ref, site_slug, buyer, reference, usdc, fee_to, signature, created_at) ' +
      'SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?' + still)
      .bind(o.ref, o.kind, o.group_ref || null, move.site_slug, buyer, o.reference || null, ours, o.fee_to || null, o.signature || null, now, o.ref));
  }
  if (o.kind === 'bundle') {
    writes.push(env.DB.prepare("UPDATE bookings SET status = 'returned' WHERE bundle_ref = ? AND status IN ('held', 'paid', 'confirmed') " +
      'AND (starts_at > ? OR (starts_at IS NULL AND handled_at IS NULL)) ' + still.replace(' WHERE', 'AND'))
      .bind(o.ref, move.applied_at, o.ref));
  }
  // Last, because it is what the others ask.
  writes.push(env.DB.prepare('UPDATE ' + table + " SET status = 'refund' WHERE ref = ? AND status IN ('paid', 'confirmed')").bind(o.ref));
  const done = await env.DB.batch(writes);
  if (done[done.length - 1].meta.changes !== 1) return null;
  return { theirs: owes ? theirs : 0, ours: ours };
}

/// What the owner of solquicks.com should look into, said once. Neither is
/// acted on: a sale and a tick can both be honest.
async function lookInto(d, env, move) {
  if (move.noted) return;
  // Paid to whoever sold the site, so the owner who lost it owes nothing on
  // them. Those from before an earlier takeover were settled then.
  const wasSold = move.owned_since > (move.earlier || 0);
  const sold = wasSold
    ? await unfinished(env, move.site_slug, move.earlier || 0, move.owned_since, move.applied_at) : [];
  const ticked = await env.DB.prepare('SELECT ref FROM bookings WHERE site_slug = ? AND created_at < ? ' +
    "AND status IN ('paid', 'confirmed') AND starts_at IS NULL AND handled_at >= ? AND handled_at < ? LIMIT 20")
    .bind(move.site_slug, move.applied_at, move.opened_at, move.applied_at).all();
  const refs = function (list) { return list.map(function (o) { return o.ref; }).join(', '); };
  const said = [];
  if (wasSold) {
    // Whether a sale was honest is for a person to judge, so they get who and
    // when every time. The request that moved it is marked used as it is spent.
    const by = await env.DB.prepare('SELECT old_wallet FROM payout_nonces WHERE site_slug = ? AND new_wallet = ? ' +
      'AND used_at <= ? AND used_at > ? ORDER BY used_at DESC LIMIT 1')
      .bind(move.site_slug, move.old_wallet, move.owned_since, move.owned_since - 60000).first();
    said.push('It was last sold on ' + new Date(move.owned_since).toUTCString() + ' by ' + (by ? by.old_wallet : 'a wallet we have no record of') +
      ' to ' + move.old_wallet + '. The vote opened on ' + new Date(move.opened_at).toUTCString() + '.');
  }
  if (sold.length) {
    said.push('Unfinished orders from before the site was last sold were left alone, because the seller was paid for them: ' + refs(sold) +
      (sold.length === PER_RUN ? ' and maybe more' : '') + '.' + (move.owned_since >= move.opened_at ? ' It was sold after the vote opened.' : ''));
  }
  if ((ticked.results || []).length) said.push('Marked done after the vote opened, so not refunded: ' + refs(ticked.results) + '.');
  if (said.length) await d.alertOnce(env, 'takeovernotes:' + move.proposal, '🔎 Takeover of ' + move.site_slug + ', worth a look.\n' + said.join('\n'));
}

async function cancelFor(d, env, move) {
  const now = Date.now();
  const orders = await unfinished(env, move.site_slug, move.owned_since || 0, move.applied_at, move.applied_at);
  const stuck = [];
  let n = 0, theirs = 0, ours = 0;
  for (const o of orders) {
    // One order that can't be worked out must not hold up the rest.
    try {
      const r = await cancelOne(d, env, move, o, now);
      if (r) { n++; theirs += r.theirs; ours += r.ours; }
    } catch (e) {
      stuck.push(o.ref);
      await d.logError(env, 'takeover refunds', o.ref + ': ' + (e && e.message));
      await env.DB.prepare('INSERT INTO kv_cache (k, n, ts) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET ts = excluded.ts')
        .bind('refundstuck:' + o.ref, now).run();
    }
  }
  if (stuck.length) {
    await d.alertOnce(env, 'refundstuck:' + move.proposal + ':' + Math.floor(now / DAY),
      '⚠️ Takeover of ' + move.site_slug + ': these orders could not be cancelled and need a person: ' + stuck.join(', '));
  }
  if (n) {
    await d.alert(env, '💸 Takeover of ' + move.site_slug + ': ' + n + ' unfinished ' + (n === 1 ? 'order' : 'orders') + ' cancelled.\n' +
      'The last owner, ' + move.old_wallet + ', owes customers ' + (theirs / 1e6).toFixed(6) + ' USDC.' +
      (ours > 0 ? '\nWe owe them ' + (ours / 1e6).toFixed(6) + ' USDC, on the refunds-owed list.' : ''));
  }
  return n;
}

/// Runs after a site moves, and every half hour after that whether or not
/// takeovers are still switched on: customers are owed either way.
export async function sweepTakeoverRefunds(d, env, slug) {
  const rows = await env.DB.prepare('SELECT t.*, (SELECT MAX(b.applied_at) FROM site_takeovers b ' +
    'WHERE b.site_slug = t.site_slug AND b.pass_number < t.pass_number) AS earlier, ' +
    "EXISTS (SELECT 1 FROM kv_cache k WHERE k.k = 'alert:takeovernotes:' || t.proposal) AS noted " +
    'FROM site_takeovers t WHERE t.applied_at > ?' + (slug ? ' AND t.site_slug = ?' : '') + ' ORDER BY t.applied_at')
    .bind(...[Date.now() - LOOK_BACK_MS].concat(slug ? [slug] : [])).all();
  let n = 0;
  for (const move of rows.results || []) {
    if (n >= PER_RUN) break;
    n += await cancelFor(d, env, move);
    try { await lookInto(d, env, move); }
    catch (e) { await d.logError(env, 'takeover refunds', move.site_slug + ': ' + (e && e.message)); }
  }
  return n;
}

/// GET /api/takeover/refunds, POST /api/takeover/refunds/returned
export async function handleTakeoverRefunds(route, request, env, d, body) {
  const say = function (b, status) { return d.json(request, env, b, status); };
  const wallet = await d.getSession(request, env);
  if (!wallet) return d.signInFirst(request, env);

  if (route === 'GET /api/takeover/refunds') {
    // Their own customers, so a name and a way to reach them: somebody has to
    // tell them it is off.
    const rows = await env.DB.prepare('SELECT r.ref, r.kind, r.site_slug, r.paid_to, r.buyer, r.usdc, r.created_at, ' +
      'COALESCE(b.name, p.name, a.name) AS name, COALESCE(b.contact, p.contact, a.contact) AS contact FROM takeover_refunds r ' +
      "LEFT JOIN bookings b ON r.kind = 'booking' AND b.ref = r.ref " +
      "LEFT JOIN bundles p ON r.kind = 'bundle' AND p.ref = r.ref " +
      "LEFT JOIN banner_bookings a ON r.kind = 'banner' AND a.ref = r.ref " +
      'WHERE r.owner_wallet = ? AND r.returned_at IS NULL ORDER BY r.created_at, r.ref LIMIT 50').bind(wallet).all();
    return say({
      refunds: (rows.results || []).map(function (r) {
        return { ref: r.ref, kind: r.kind, site: r.site_slug, owner: wallet, paidTo: r.paid_to, buyer: r.buyer, usdc: r.usdc, since: r.created_at, name: r.name, contact: r.contact };
      })
    });
  }

  const ref = typeof body.ref === 'string' ? body.ref.trim().slice(0, 40) : '';
  const signature = typeof body.signature === 'string' ? body.signature.trim().slice(0, 100) : '';
  if (!ref || !signature) return say({ error: 'which refund, and which payment?' }, 400);
  const owed = await env.DB.prepare('SELECT * FROM takeover_refunds WHERE ref = ? AND owner_wallet = ?').bind(ref, wallet).first();
  if (!owed) return say({ error: 'you owe nothing on that order' }, 404);
  if (owed.returned_at) return say(owed.returned_signature === signature ? { ok: true } : { error: 'that one was already refunded' }, owed.returned_signature === signature ? 200 : 409);

  const seen = await d.inspectPayment(env, signature, owed.buyer, [owed.owner_wallet, owed.paid_to]);
  if (!seen.found) return say({ error: 'that payment is not showing yet. Try again in a minute.', wait: true }, 409);
  if (seen.error) return say({ error: 'that payment failed, so nothing was sent' }, 409);
  if (seen.usdc !== owed.usdc) return say({ error: 'that payment is not the amount owed' }, 409);
  const from = [owed.owner_wallet, owed.paid_to].some(function (w) { return seen.to[w] <= -owed.usdc; });
  if (!from) return say({ error: 'that payment did not come from your wallet' }, 409);
  if (seen.blockTime === null || seen.blockTime < owed.created_at - d.clockSkewMs) return say({ error: 'that payment is older than the refund' }, 409);

  const closed = await env.DB.prepare('UPDATE takeover_refunds SET returned_at = ?, returned_signature = ? WHERE ref = ? AND returned_at IS NULL ' +
    'AND NOT EXISTS (SELECT 1 FROM takeover_refunds WHERE returned_signature = ?)').bind(Date.now(), signature, ref, signature).run();
  if (closed.meta.changes !== 1) return say({ error: 'that payment was already used for another refund' }, 409);
  await d.alert(env, '↩️ Takeover refund paid: ' + ref + ', ' + (owed.usdc / 1e6).toFixed(6) + ' USDC to ' + owed.buyer + '\nsignature ' + signature);
  return say({ ok: true });
}
