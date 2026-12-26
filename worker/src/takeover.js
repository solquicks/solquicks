// Community takeover, the website's side. The program (program/programs/takeover)
// holds the tokens and counts the votes. This reads a vote that has passed and
// moves the site to whoever proposed it.
//
// TAKEOVER_LIVE stops tokens being added and votes being acted on. The program
// address is a setting because the program is not on mainnet yet.

import { handleTakeoverRefunds, sweepTakeoverRefunds } from './takeover-refunds.js';

const HOUR = 3600000;
const CLASSIC = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
const TOKEN_2022 = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';
const PASS_PERCENT = 69n;
/// Proposals looked at for one token. Each costs 1% of the supply, so getting
/// here would take burning most of a token.
const MAX_PROPOSALS = 200;
const SETTLE_IN_MS = 10 * 60000;

/// Working out where a proposal lives is most of the cost of reading a pool, and
/// the answer never changes.
const proposalAt = new Map();
const PROPOSALS_KEPT = 2000;

const utf8 = function (s) { return new TextEncoder().encode(s); };
const u64le = function (n) {
  const b = new Uint8Array(8);
  new DataView(b.buffer).setBigUint64(0, BigInt(n), true);
  return b;
};

/// Off unless there is a switch, a program and a version of the rules to accept.
export function takeoverLive(env) {
  return env.TAKEOVER_LIVE === 'true' && !!env.TAKEOVER_PROGRAM && !!env.TAKEOVER_RULES_VERSION;
}

async function idOf(name) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', utf8('account:' + name))).slice(0, 8);
}

/// The bytes of one of our program's accounts, or null for anything else. An
/// account at the right address is still checked for who owns it and what it is.
async function bytesOf(env, account, kind) {
  if (!account || account.owner !== env.TAKEOVER_PROGRAM || !Array.isArray(account.data)) return null;
  const bytes = Uint8Array.from(atob(account.data[0]), function (c) { return c.charCodeAt(0); });
  const id = await idOf(kind);
  return id.every(function (b, i) { return bytes[i] === b; }) ? bytes : null;
}

function reader(d, bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = 8;
  return {
    key: function () { const k = d.b58encode(bytes.slice(at, at + 32)); at += 32; return k; },
    u64: function () { const n = view.getBigUint64(at, true); at += 8; return n; },
    time: function () { const n = Number(view.getBigInt64(at, true)); at += 8; return n; },
    flag: function () { return view.getUint8(at++) === 1; }
  };
}

/// The pool and its proposals. `level` is how settled the chain has to be:
/// 'finalized' for anything acted on.
export async function readPool(d, env, mint, level) {
  const program = env.TAKEOVER_PROGRAM;
  const address = await d.programAddress([utf8('pool'), d.b58ToBytes(mint)], program);
  const how = { encoding: 'base64', commitment: level };
  const got = await d.rpcCall(env, 'getAccountInfo', [address, how]);
  const bytes = await bytesOf(env, got && got.value, 'Pool');
  if (!bytes) return null;
  const r = reader(d, bytes);
  const pool = { address: address, mint: r.key(), staked: r.u64(), count: Number(r.u64()), passed: Number(r.u64()), proposals: [] };
  if (pool.mint !== mint) return null;
  if (pool.count > MAX_PROPOSALS) throw new Error('too many proposals for ' + mint);

  const addresses = [];
  for (let i = 0; i < pool.count; i++) {
    const key = program + ':' + address + ':' + i;
    if (!proposalAt.has(key)) {
      if (proposalAt.size >= PROPOSALS_KEPT) proposalAt.clear();
      proposalAt.set(key, await d.programAddress([utf8('proposal'), d.b58ToBytes(address), u64le(i)], program));
    }
    addresses.push(proposalAt.get(key));
  }
  for (let from = 0; from < addresses.length; from += 100) {
    const some = addresses.slice(from, from + 100);
    const res = await d.rpcCall(env, 'getMultipleAccounts', [some, how]);
    for (let i = 0; i < some.length; i++) {
      const b = await bytesOf(env, res && res.value && res.value[i], 'Proposal');
      // Every one below the count exists. One missing is a bad answer, and a
      // bad answer must not look like "no such vote".
      if (!b) throw new Error('proposal ' + (from + i) + ' could not be read');
      const p = reader(d, b);
      const x = { address: some[i], pool: p.key(), proposer: p.key(), index: Number(p.u64()), yes: p.u64() };
      p.u64(); // burned
      x.openedAt = p.time(); x.endsAt = p.time();
      x.passedAt = p.flag() ? p.time() : null;
      x.passNumber = Number(p.u64());
      if (x.pool !== address || x.index !== from + i) throw new Error('proposal ' + (from + i) + ' is not where it says');
      pool.proposals.push(x);
    }
  }
  return pool;
}

/// Only votes that began after the owner accepted the rules count. Anybody can
/// open a pool and pass a vote in it beforehand, for a site that never agreed.
function counts(token, p) {
  return p.index >= token.first_index && p.openedAt * 1000 > token.accepted_at;
}

/// Everything about running the site goes to the proposer. The founder keeps
/// their own account and whatever has already been paid.
function moveStmts(env, slug, p, now) {
  // Each statement asks for itself whether this pass is still to be applied, so
  // two runs at once move the site once. The site's own row goes last, because
  // it is what the others ask.
  const DUE = 'COALESCE(s.takeover_pass, 0) < ?';
  return [
    env.DB.prepare('INSERT INTO site_takeovers (site_slug, proposal, pass_number, old_wallet, new_wallet, owned_since, opened_at, passed_at, applied_at) ' +
      'SELECT s.slug, ?, ?, s.wallet, ?, s.owner_changed_at, ?, ?, ? FROM sites s WHERE s.slug = ? AND ' + DUE)
      .bind(p.address, p.passNumber, p.proposer, p.openedAt * 1000, p.passedAt * 1000, now, slug, p.passNumber),
    // A domain bought through us belongs to the site its plan was used on.
    // Found by that and nothing the founder can change once a vote is coming:
    // not what the site points at, which wallet holds it, or whether it is
    // proved just now. One we never bought stays: any refund for it is theirs.
    env.DB.prepare('UPDATE domain_purchases SET account_wallet = ? ' +
      "WHERE state NOT IN ('refused', 'failed', 'returned', 'cancelled') " +
      'AND plan_ref IN (SELECT source_ref FROM entitlements WHERE spent_by_site = ?) ' +
      'AND EXISTS (SELECT 1 FROM sites s WHERE s.slug = ? AND ' + DUE + ')').bind(p.proposer, slug, slug, p.passNumber),
    // Anything the founder signed about where money goes, or who owns the site.
    env.DB.prepare('UPDATE payout_changes SET cancelled_at = ? WHERE site_slug = ? AND applied_at IS NULL AND cancelled_at IS NULL ' +
      'AND EXISTS (SELECT 1 FROM sites s WHERE s.slug = ? AND ' + DUE + ')').bind(now, slug, slug, p.passNumber),
    env.DB.prepare('UPDATE payee_nonces SET used_at = ? WHERE site_slug = ? AND used_at IS NULL ' +
      'AND EXISTS (SELECT 1 FROM sites s WHERE s.slug = ? AND ' + DUE + ')').bind(now, slug, slug, p.passNumber),
    env.DB.prepare('UPDATE payout_nonces SET used_at = ? WHERE site_slug = ? AND used_at IS NULL ' +
      'AND EXISTS (SELECT 1 FROM sites s WHERE s.slug = ? AND ' + DUE + ')').bind(now, slug, slug, p.passNumber),
    env.DB.prepare('UPDATE sites AS s SET wallet = ?, payout_wallet = NULL, payee_refused_at = NULL, payments_paused_at = NULL, ' +
      'owner_changed_at = ?, taken_over_at = ?, takeover_pass = ? WHERE s.slug = ? AND ' + DUE)
      .bind(p.proposer, now, now, p.passNumber, slug, p.passNumber)
  ];
}

/// Applies whatever has passed for one site. Returns how many times it moved.
export async function applyPassed(d, env, token) {
  const pool = await readPool(d, env, token.mint, 'finalized');
  if (!pool) return 0;
  const passes = pool.proposals.filter(function (p) { return p.passedAt !== null; })
    .sort(function (a, b) { return a.passNumber - b.passNumber; });
  let moved = 0;
  for (let i = 0; i < passes.length; i++) {
    const p = passes[i];
    // Passes are numbered 1, 2, 3 with none left out. A gap means one of them
    // was not in this reading, and going past it would skip it for good.
    if (p.passNumber !== i + 1) break;
    if (!counts(token, p)) continue;
    const now = Date.now();
    const done = await env.DB.batch(moveStmts(env, token.site_slug, p, now));
    if (done[done.length - 1].meta.changes !== 1) continue;
    moved++;
    await d.alert(env, '🗳️ Community takeover — ' + token.site_slug + ' now belongs to ' + p.proposer);
  }
  // The site has moved whatever happens here, and the sweep tries again.
  if (moved) {
    try { await sweepTakeoverRefunds(d, env, token.site_slug); }
    catch (e) { await d.logError(env, 'takeover refunds', token.site_slug + ': ' + (e && e.message)); }
  }
  // Others leaving can carry a vote over the line with nothing on chain to say
  // so. Anybody can record it on the site's page, but only until it ends.
  for (const p of pool.proposals) {
    if (p.passedAt === null && counts(token, p) && p.endsAt * 1000 > Date.now() && won(p, pool)) {
      // Every six hours, then every hour of its last six: said once, it is
      // easy to miss, and once the time is up nobody can record it.
      const left = p.endsAt * 1000 - Date.now(), every = left > 6 * HOUR ? 6 * HOUR : HOUR;
      await d.alertOnce(env, 'takeover:' + p.address + ':' + every / HOUR + ':' + Math.floor(Date.now() / every), '🗳️ A takeover of ' + token.site_slug +
        ' has reached 69% and nobody has recorded it. Open its community page and press Finish before ' +
        new Date(p.endsAt * 1000).toUTCString());
    }
  }
  return moved;
}

function won(p, pool) { return p.yes > 0n && p.yes * 100n >= pool.staked * PASS_PERCENT; }

/// Whether this site's address was bought through us and it has a token. Its
/// owner agreed the address goes with the site, so it can't be taken off first.
/// One that has run out can: nobody should be stuck pointing at a lost name.
export async function addressIsHeld(env, slug) {
  return !!await env.DB.prepare('SELECT 1 AS y FROM site_tokens t JOIN sites s ON s.slug = t.site_slug ' +
    'JOIN entitlements e ON e.spent_by_site = s.slug JOIN domain_purchases p ON p.plan_ref = e.source_ref AND p.name = s.domain ' +
    "WHERE t.site_slug = ? AND p.state = 'bought' AND (p.expires_at IS NULL OR p.expires_at > ?)").bind(slug, Date.now()).first();
}

/// Whether a vote over this site is open, or has passed and not been applied.
/// Its owner can't hand it on until then: the orders they were paid for would
/// look like a seller's, and nobody would owe the refunds. Asked whether or not
/// takeovers are switched on, because a vote runs on chain either way. Throws
/// when the vote can't be read, which must not look like "no vote".
export async function voteIsOpen(d, env, slug) {
  if (!env.TAKEOVER_PROGRAM) return false;
  const token = await env.DB.prepare('SELECT t.*, s.takeover_pass FROM site_tokens t JOIN sites s ON s.slug = t.site_slug WHERE t.site_slug = ?')
    .bind(slug).first();
  if (!token) return false;
  const pool = await readPool(d, env, token.mint, 'confirmed');
  return !!pool && pool.proposals.some(function (p) {
    return counts(token, p) && (p.passedAt === null ? p.endsAt * 1000 > Date.now() : p.passNumber > (token.takeover_pass || 0));
  });
}

export async function sweepTakeovers(d, env) {
  try { await sweepTakeoverRefunds(d, env); }
  catch (e) { await d.logError(env, 'takeover refunds', e && e.message); }
  if (!takeoverLive(env)) return;
  // Ten a run, a different ten each time, so no site waits behind the rest.
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM site_tokens').first();
  const pages = Math.max(1, Math.ceil(((n && n.n) || 0) / 10));
  const page = Math.floor(Date.now() / (HOUR / 2)) % pages;
  const rows = await env.DB.prepare('SELECT * FROM site_tokens ORDER BY site_slug LIMIT 10 OFFSET ?').bind(page * 10).all();
  for (const token of rows.results || []) {
    try { await applyPassed(d, env, token); }
    catch (e) { await d.logError(env, 'takeover', token.site_slug + ': ' + (e && e.message)); }
  }
}

/// What the program would refuse, said before anybody pays to find out.
async function tokenProblem(d, env, mint) {
  const got = await d.rpcCall(env, 'getAccountInfo', [mint, { encoding: 'jsonParsed', commitment: 'confirmed' }]);
  const a = got && got.value;
  const parsed = a && a.data && a.data.parsed;
  if (!parsed || parsed.type !== 'mint' || (a.owner !== CLASSIC && a.owner !== TOKEN_2022)) return { error: 'that is not a token' };
  const i = parsed.info;
  if (i.freezeAuthority) return { error: 'somebody can still freeze this token, so it cannot be used for votes' };
  if (i.mintAuthority) return { error: 'more of this token can still be made, so it cannot be used for votes' };
  if (!(Number(i.supply) > 0)) return { error: 'this token has no supply' };
  const odd = (i.extensions || []).some(function (e) { return e.extension !== 'metadataPointer' && e.extension !== 'tokenMetadata'; });
  if (odd) return { error: 'this kind of token cannot be used for votes' };
  return { decimals: i.decimals, supply: String(i.supply), tokenProgram: a.owner };
}

/// GET /api/takeover, POST /api/takeover/token, POST /api/takeover/check
export async function handleTakeoverRequest(path, request, env, d, slug, body) {
  const say = function (b, status) { return d.json(request, env, b, status); };
  const route = request.method + ' ' + path;
  if (route === 'GET /api/takeover/refunds' || route === 'POST /api/takeover/refunds/returned') return handleTakeoverRefunds(route, request, env, d, body);
  if (['GET /api/takeover', 'POST /api/takeover/token', 'POST /api/takeover/check'].indexOf(route) < 0) return null;
  if (!takeoverLive(env)) return route === 'GET /api/takeover' ? say({ live: false }) : say({ error: 'takeovers are not open yet' }, 503);
  if (!slug) return say({ error: 'which site?' }, 400);

  if (route === 'POST /api/takeover/token') {
    const wallet = await d.getSession(request, env);
    if (!wallet) return d.signInFirst(request, env);
    if (!await d.ownsSite(env, slug, wallet)) return say({ error: 'no site of yours by that name' }, 404);
    if (body.rules !== env.TAKEOVER_RULES_VERSION) return say({ error: 'read and accept the takeover rules first', rules: env.TAKEOVER_RULES_VERSION }, 400);
    const mint = typeof body.mint === 'string' ? body.mint.trim() : '';
    if (!d.isWallet(mint)) return say({ error: 'enter the token’s address' }, 400);
    let found, pool, info;
    try {
      found = await tokenProblem(d, env, mint);
      if (found.error) return say({ error: found.error }, 400);
      pool = await readPool(d, env, mint, 'confirmed');
      info = (await d.tokenInfo(env, [mint]))[mint];
    } catch (e) {
      return say({ error: 'could not check that token just now. Try again in a minute.' }, 503);
    }
    const symbol = info && typeof info.symbol === 'string' ? info.symbol.slice(0, 16) : null;
    // Never changed or removed afterwards: an owner who could swap the token
    // could cancel a vote they were losing.
    const put = await env.DB.prepare('INSERT INTO site_tokens (site_slug, mint, symbol, decimals, rules_version, accepted_by, accepted_at, first_index) ' +
      'SELECT s.slug, ?, ?, ?, ?, ?, ?, ? FROM sites s WHERE s.slug = ? AND s.wallet = ? ON CONFLICT(site_slug) DO NOTHING')
      .bind(mint, symbol, found.decimals, body.rules, wallet, Date.now(), pool ? pool.count : 0, slug, wallet).run();
    if (put.meta.changes !== 1) return say({ error: 'this site already has its token, and it cannot be changed' }, 409);
    await d.alert(env, '🗳️ ' + slug + ' accepted the takeover rules for ' + mint);
    return say({ ok: true });
  }

  const token = await env.DB.prepare('SELECT * FROM site_tokens WHERE site_slug = ?').bind(slug).first();
  if (!token) return say({ live: true, token: null, rules: env.TAKEOVER_RULES_VERSION });
  let moved = 0;
  if (route === 'POST /api/takeover/check') {
    try { moved = await applyPassed(d, env, token); }
    catch (e) {
      await d.logError(env, 'takeover', slug + ': ' + (e && e.message));
      return say({ error: 'could not read the vote just now. Try again in a minute.' }, 503);
    }
    return say({ ok: true, moved: moved });
  }

  const past = await env.DB.prepare('SELECT proposal, new_wallet, passed_at FROM site_takeovers WHERE site_slug = ? ORDER BY pass_number DESC LIMIT 5').bind(slug).all();
  let pool, mint;
  try {
    pool = await readPool(d, env, token.mint, 'confirmed');
    mint = await tokenProblem(d, env, token.mint);
  } catch (e) { return say({ error: 'could not read the vote just now. Try again in a minute.' }, 503); }
  const now = Date.now();
  return say({
    live: true, program: env.TAKEOVER_PROGRAM,
    // The chain's clock and ours can differ by a little. A vote opened too soon
    // after the rules were accepted would burn tokens and not count.
    startFrom: token.accepted_at + SETTLE_IN_MS,
    token: { mint: token.mint, symbol: token.symbol, decimals: token.decimals, supply: mint.supply || null, program: mint.tokenProgram || null },
    // Amounts are strings: a token can have more units than a number holds.
    pool: pool ? { staked: String(pool.staked), proposals: pool.count } : null,
    votes: (pool ? pool.proposals : []).filter(function (p) {
      return counts(token, p) && p.passedAt === null && p.endsAt * 1000 > now;
    }).map(function (p) {
      return { address: p.address, index: p.index, proposer: p.proposer, yes: String(p.yes), endsAt: p.endsAt * 1000, won: won(p, pool) };
    }),
    past: (past.results || []).map(function (t) { return { address: t.proposal, wallet: t.new_wallet, passedAt: t.passed_at }; })
  });
}
