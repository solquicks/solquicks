// A community takeover hands a site to somebody else for good, so these are
// mostly about when it must not: votes from before the owner agreed, answers
// that are incomplete or forged, and the same vote applied twice.

import { MIN, HOUR, clock, advance, setClock, chain, freshEnv, call, runScheduled as sweepAll, wallet, signIn, eq, ok, section, finish, worker } from './harness.mjs';
import { _internals as i } from '../src/index.js';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';

// Other half-hourly jobs wait between tries at services that are not here.
async function sweep(env) {
  const real = globalThis.setTimeout;
  globalThis.setTimeout = (f, ms, ...rest) => real(f, (ms || 0) / 20, ...rest);
  try { await sweepAll(env); } finally { globalThis.setTimeout = real; }
}

const PROGRAM = wallet(90), MINT = wallet(91), CLASSIC = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', T22 = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';
const FOUNDER = wallet(1), EVE = wallet(2), FAN = wallet(3), PAYEE = wallet(4);
const ON = { TAKEOVER_LIVE: 'true', TAKEOVER_PROGRAM: PROGRAM, TAKEOVER_RULES_VERSION: 'v1' };
const RULES = 'v1';

// ── the chain, laid out as the program lays it out ──────────────────────────
const accounts = new Map(), asked = [];
const enc = (s) => new TextEncoder().encode(s);
const le = (n) => { const b = Buffer.alloc(8); b.writeBigInt64LE(BigInt(n)); return b; };
const key = (k) => Buffer.from(i.b58ToBytes(k));
const id = (n) => createHash('sha256').update('account:' + n).digest().subarray(0, 8);
const put = (at, bytes, owner = PROGRAM) => accounts.set(at, { owner, data: [Buffer.from(bytes).toString('base64'), 'base64'], lamports: 1 });
const poolAt = (mint = MINT) => i.programAddress([enc('pool'), i.b58ToBytes(mint)], PROGRAM);
const voteAt = async (n, mint = MINT) => i.programAddress([enc('proposal'), i.b58ToBytes(await poolAt(mint)), le(n)], PROGRAM);
const sec = () => Math.floor(clock / 1000);
async function pool({ staked = 100, count = 0, passed = 0, mint = MINT, says = mint, kind = 'Pool', owner } = {}) {
  put(await poolAt(mint), Buffer.concat([id(kind), key(says), le(staked), le(count), le(passed), Buffer.from([255, 254])]), owner);
}
async function vote(n, { by = FAN, yes = 0, opened = sec(), ends = sec() + 3 * 86400, passed = null, number = 0, kind = 'Proposal', owner, index = n, inPool } = {}) {
  put(await voteAt(n), Buffer.concat([id(kind), key(inPool || await poolAt()), key(by), le(index), le(yes), le(1), le(opened), le(ends),
    passed === null ? Buffer.from([0]) : Buffer.concat([Buffer.from([1]), le(passed)]), le(number), Buffer.from([253])]), owner);
}
let mintInfo, mintOwner, down = false;
const goodMint = () => { mintOwner = CLASSIC; mintInfo = { decimals: 6, supply: '99000000000000', freezeAuthority: null, mintAuthority: null }; };
chain.rpc.getAccountInfo = ([at, how]) => {
  asked.push(how.commitment);
  if (down) throw new Error('rpc down');
  if (how.encoding === 'jsonParsed') return { value: at === MINT && mintInfo ? { owner: mintOwner, data: { parsed: { type: 'mint', info: mintInfo } } } : null };
  return { value: accounts.get(at) || null };
};
chain.rpc.getMultipleAccounts = ([list, how]) => { asked.push(how.commitment); return { value: list.map((a) => accounts.get(a) || null) }; };
chain.jup = () => [{ id: MINT, symbol: 'NOVA' }];

const site = (env, slug = 'nova', who = FOUNDER, more = {}) => {
  env._db.prepare("INSERT INTO sites (slug, wallet, name, top_tabs, more_tabs, invite_code, usdc_pct, token_pct, platform_pct, created_at) VALUES (?, ?, ?, '[]', '[]', ?, 99, 0, 1, ?)").run(slug, who, slug, 'c' + slug, clock);
  for (const k of Object.keys(more)) env._db.prepare('UPDATE sites SET ' + k + ' = ? WHERE slug = ?').run(more[k], slug);
};
const row = (env, slug = 'nova') => env._db.prepare('SELECT * FROM sites WHERE slug = ?').get(slug);
const attach = (env, who = FOUNDER, body = {}) => call(env, 'POST', '/api/takeover/token', { token: signIn(env, who), body: Object.assign({ site: 'nova', mint: MINT, rules: RULES }, body) });
const check = (env) => call(env, 'POST', '/api/takeover/check', { body: { site: 'nova' } });
const usedOn = (env, ref, slug) => env._db.prepare("INSERT INTO entitlements (id, wallet, plan, source, source_ref, created_at, spent_by_site) VALUES (?, ?, 'fox', 'order', ?, 1, ?)").run('e' + ref, FOUNDER, ref, slug);
const read = (env) => call(env, 'GET', '/api/takeover?site=nova');
async function ready(more) {
  accounts.clear(); goodMint(); down = false;
  const env = freshEnv(ON);
  site(env, 'nova', FOUNDER, more);
  const r = await attach(env);
  if (r.status !== 200) throw new Error('setup: ' + JSON.stringify(r.body));
  advance(MIN);
  return env;
}

section('switched off');
{
  accounts.clear(); goodMint();
  for (const off of [{ TAKEOVER_LIVE: 'false' }, { TAKEOVER_PROGRAM: '' }, { TAKEOVER_RULES_VERSION: '' }]) {
    const env = freshEnv(Object.assign({}, ON, off)); site(env);
    const name = Object.keys(off)[0];
    eq(name + ' missing: no token can be added', (await attach(env, FOUNDER, { rules: '' })).status, 503);
    eq(name + ' missing: the page is told so', (await read(env)).body.live, false);
    env._db.prepare("INSERT INTO site_tokens VALUES ('nova', ?, 'NOVA', 6, 'v1', ?, ?, 0)").run(MINT, FOUNDER, clock - HOUR);
    await pool({ count: 1, passed: 1 }); await vote(0, { yes: 90, passed: sec(), number: 1 });
    await sweep(env); await check(env);
    eq(name + ' missing: a passed vote moves nothing', row(env).wallet, FOUNDER);
  }
}

section('adding a token');
{
  accounts.clear(); goodMint();
  const env = freshEnv(ON); site(env);
  eq('needs a sign-in', (await call(env, 'POST', '/api/takeover/token', { body: { site: 'nova', mint: MINT, rules: RULES } })).status, 401);
  eq('and the site’s owner', (await attach(env, EVE)).status, 404);
  eq('who has accepted these rules', (await attach(env, FOUNDER, { rules: 'v0' })).status, 400);
  eq('not nothing', (await attach(env, FOUNDER, { rules: undefined })).status, 400);
  eq('a real address', (await attach(env, FOUNDER, { mint: 'nope' })).status, 400);
  for (const [why, bad] of [['frozen', { freezeAuthority: EVE }], ['printed', { mintAuthority: EVE }], ['empty', { supply: '0' }],
    ['with a permanent delegate', { extensions: [{ extension: 'tokenMetadata' }, { extension: 'permanentDelegate' }] }]]) {
    goodMint(); Object.assign(mintInfo, bad);
    eq('a token that can be ' + why + ' is refused', (await attach(env)).status, 400);
  }
  goodMint(); mintOwner = EVE;
  eq('so is one of a made-up program', (await attach(env)).status, 400);
  goodMint(); down = true;
  eq('no answer from the chain is not a yes', (await attach(env)).status, 503);
  down = false; mintOwner = T22; mintInfo.extensions = [{ extension: 'metadataPointer' }, { extension: 'tokenMetadata' }];
  eq('nothing was saved by any of those', env._db.prepare('SELECT COUNT(*) AS n FROM site_tokens').get().n, 0);
  eq('a good one is taken', (await attach(env)).status, 200);
  eq('and cannot be swapped afterwards', (await attach(env, FOUNDER, { mint: MINT })).status, 409);
  const t = env._db.prepare('SELECT * FROM site_tokens').get();
  eq('who agreed is kept', t.accepted_by + t.rules_version + t.symbol, FOUNDER + 'v1NOVA');
}

section('a vote that passed');
{
  const env = await ready({ payout_wallet: PAYEE, payments_paused_at: 1, payee_refused_at: 1, domain: 'nova.com', domain_verified_at: 1, plan: 'pro' });
  const other = (name, who) => env._db.prepare("INSERT INTO domain_purchases (id, plan_ref, account_wallet, name, price_cents, renewal_cents, state, created_at) VALUES (?, ?, ?, ?, 1, 1, 'bought', 1)").run(name, 'p' + name, who, name);
  other('nova.com', FOUNDER); other('mine.com', FOUNDER); usedOn(env, 'pnova.com', 'nova'); usedOn(env, 'pmine.com', 'second'); usedOn(env, 'pold', 'nova');
  env._db.prepare("INSERT INTO domain_purchases (id, plan_ref, account_wallet, name, price_cents, renewal_cents, state, created_at) VALUES ('old', 'pold', ?, 'nova.com', 1, 1, 'refused', 1)").run(EVE);
  site(env, 'second', FOUNDER);
  env._db.prepare("INSERT INTO payout_changes (id, site_slug, new_wallet, requested_by, effective_at, created_at) VALUES ('c', 'nova', ?, ?, ?, ?)").run(FOUNDER, FOUNDER, clock + 90 * MIN, clock);
  const booked = (ref, at) => env._db.prepare("INSERT INTO bookings (ref, wallet, type_id, mode, status, base_usd, total_usd, name, contact, brief, created_at, site_slug) VALUES (?, '" + EVE + "', 'x', 'async', 'paid', 5, 5, 'Zed', 'zed@example.test', 'private', ?, 'nova')").run(ref, at);
  booked('OLD', clock);
  advance(MIN);
  await pool({ count: 2, passed: 1 }); await vote(0, { by: EVE, yes: 10 }); await vote(1, { yes: 69, passed: sec(), number: 1 });
  asked.length = 0;
  await sweep(env);
  ok('it is read only once the chain has settled', asked.length > 0 && asked.every((c) => c === 'finalized'), asked.join());
  const s = row(env);
  eq('the site goes to the proposer', s.wallet, FAN);
  eq('with nothing of where the founder was paid', s.payout_wallet, null);
  eq('and the till open', s.payments_paused_at, null);
  eq('plan and domain stay with the site', s.plan + s.domain, 'pronova.com');
  eq('somebody else’s old record of that name is left alone', env._db.prepare("SELECT account_wallet FROM domain_purchases WHERE id = 'old'").get().account_wallet, EVE);
  const owner = (n) => env._db.prepare('SELECT account_wallet FROM domain_purchases WHERE id = ?').get(n).account_wallet;
  eq('an order the founder had not finished is cancelled straight away', env._db.prepare("SELECT b.status || r.usdc AS x FROM bookings b JOIN takeover_refunds r ON r.ref = b.ref WHERE b.ref = 'OLD'").get()?.x, 'refund5000000');
  eq('the site’s domain goes along', owner('nova.com'), FAN);
  eq('the founder’s other domain does not', owner('mine.com'), FOUNDER);
  eq('nor their other site', row(env, 'second').wallet, FOUNDER);
  ok('a payout change the founder had waiting is stopped', env._db.prepare("SELECT cancelled_at FROM payout_changes WHERE id = 'c'").get().cancelled_at > 0);
  advance(2 * HOUR); await sweep(env);
  eq('and does not come back later', row(env).payout_wallet, null);
  eq('the founder can no longer edit it', (await call(env, 'POST', '/api/site/edit', { token: signIn(env, FOUNDER), body: { site: 'nova', slug: 'nova', name: 'x' } })).status !== 200, true);
  booked('NEW', clock);
  const list = await call(env, 'GET', '/api/site/attention?site=nova', { token: signIn(env, FAN) });
  eq('the new owner sees new customers', (list.body.items || []).map((x) => x.ref).join(), 'NEW');
  ok('and none of the old ones’ details', !JSON.stringify(list.body).includes('OLD'));
  eq('it is written down once', env._db.prepare('SELECT COUNT(*) AS n FROM site_takeovers').get().n, 1);
  const pub = (await read(env)).body;
  eq('and the page says who runs it', pub.past[0].wallet, FAN);
  ok('the page gives away no customer or founder', !/zed|private/i.test(JSON.stringify(pub)) && !JSON.stringify(pub).includes(FOUNDER));

  const kept = () => env._db.prepare('SELECT owned_since, opened_at, passed_at FROM site_takeovers ORDER BY pass_number DESC').get();
  ok('it was the founder’s from the start', kept().owned_since === null && kept().opened_at > 0 && kept().opened_at % 1000 === 0 && kept().opened_at <= kept().passed_at, JSON.stringify(kept()));

  // The new owner sells it on; the old vote must not take it back.
  const soldAt = clock - 5;
  env._db.prepare("UPDATE sites SET wallet = ?, owner_changed_at = ? WHERE slug = 'nova'").run(EVE, soldAt);
  await check(env); await sweep(env);
  eq('a vote is applied once, ever', row(env).wallet, EVE);
  eq('and seeing it again is not an error', env._db.prepare("SELECT COUNT(*) AS n FROM error_log WHERE route = 'takeover'").get().n, 0);
  await pool({ count: 3, passed: 2 }); await vote(2, { by: FAN, yes: 99, opened: sec(), passed: sec(), number: 2 });
  await check(env);
  eq('taken again, it is kept when the last owner bought it', row(env).wallet + kept().owned_since, FAN + soldAt);
}

section('a founder who sees it coming');
{
  const DOM = { domain: 'nova.com', domain_proof: 'a'.repeat(32), domain_verified_at: 1 };
  const buy = (env, name, state, slug = 'nova', more = {}) => {
    env._db.prepare("INSERT INTO domain_purchases (id, plan_ref, account_wallet, name, price_cents, renewal_cents, state, created_at, expires_at) VALUES (?, ?, ?, ?, 1, 1, ?, 1, ?)").run(name, 'p' + name, FOUNDER, name, state, more.expires || null);
    usedOn(env, 'p' + name, slug);
  };
  const holder = (env, name) => env._db.prepare('SELECT account_wallet FROM domain_purchases WHERE id = ?').get(name).account_wallet;
  const passes = async (env) => { await pool({ count: 1, passed: 1 }); await vote(0, { yes: 69, passed: sec(), number: 1 }); await check(env); };
  const point = (env, domain, who = FOUNDER) => call(env, 'POST', '/api/site/domain', { token: signIn(env, who), body: { site: 'nova', domain } });

  let env = await ready(DOM); buy(env, 'nova.com', 'bought');
  const off = await point(env, '');
  ok('can’t take the bought address off', off.status === 409 && row(env).domain === 'nova.com' && row(env).domain_verified_at === 1, JSON.stringify(off.body));
  eq('nor point the site at another', (await point(env, 'else.com')).status + row(env).domain, '409nova.com');
  eq('nor claim it again, which would unprove it', (await point(env, 'nova.com')).status + ':' + row(env).domain_verified_at, '409:1');
  env._db.prepare("UPDATE domain_purchases SET expires_at = ?").run(clock - 1);
  eq('one that has run out can go', (await point(env, '')).status, 200);
  await passes(env);
  eq('taken off by any means, it still moves', row(env).wallet + holder(env, 'nova.com'), FAN + FAN);

  env = await ready(DOM); buy(env, 'nova.com', 'bought');
  env._db.prepare("UPDATE sites SET wallet = ? WHERE slug = 'nova'").run(PAYEE);
  await passes(env);
  eq('it moves when the site sat in another wallet', holder(env, 'nova.com'), FAN);

  env = await ready({ ...DOM, domain_verified_at: null }); buy(env, 'nova.com', 'bought');
  await passes(env);
  eq('and when its proof was missing just then', holder(env, 'nova.com'), FAN);

  env = await ready(); site(env, 'second', FOUNDER);
  for (const s of ['waiting', 'approved', 'buying', 'unknown']) buy(env, s + '.com', s);
  for (const s of ['refused', 'failed', 'returned', 'cancelled']) buy(env, s + '.com', s);
  buy(env, 'second.com', 'bought', 'second');
  await passes(env);
  eq('one still being bought goes along', ['waiting', 'approved', 'buying', 'unknown'].map((s) => holder(env, s + '.com') === FAN).join(), 'true,true,true,true');
  eq('one never bought stays, with any refund', ['refused', 'failed', 'returned', 'cancelled'].map((s) => holder(env, s + '.com') === FOUNDER).join(), 'true,true,true,true');
  eq('so does one bought for another site of theirs', holder(env, 'second.com'), FOUNDER);

  env = await ready({ ...DOM, domain: 'own.com' }); buy(env, 'nova.com', 'bought');
  eq('an address of their own can be taken off', (await point(env, '')).status, 200);
  // One site's token says nothing about another's address.
  const second = (env) => { site(env, 'second', FOUNDER, { ...DOM, domain: 'second.com' }); buy(env, 'second.com', 'bought', 'second'); };
  env = await ready({ ...DOM, domain: 'own.com' }); second(env);
  eq('nor does a bought one elsewhere hold it', (await point(env, '')).status, 200);
  env = await ready(DOM); buy(env, 'nova.com', 'bought'); second(env);
  eq('and a site with no token is free beside one that has', (await call(env, 'POST', '/api/site/domain', { token: signIn(env, FOUNDER), body: { site: 'second', domain: '' } })).status, 200);
  env = freshEnv(ON); site(env, 'nova', FOUNDER, DOM); buy(env, 'nova.com', 'bought');
  eq('and so can a bought one while there is no token', (await point(env, '')).status, 200);
}

section('handing the site on while a vote is open');
{
  const person = () => {
    const { publicKey, privateKey } = generateKeyPairSync('ed25519');
    return { at: i.bytesToB58(new Uint8Array(publicKey.export({ format: 'der', type: 'spki' }).subarray(-32))), sign: (m) => sign(null, Buffer.from(m), privateKey).toString('base64') };
  };
  const A = person(), B = person();
  const start = (env) => call(env, 'POST', '/api/site/payout/start', { token: signIn(env, A.at), body: { site: 'nova', newWallet: B.at } });
  const end = (env, s) => call(env, 'POST', '/api/site/payout', { token: signIn(env, A.at), body: { nonce: s.body.nonce, oldSignature: A.sign(s.body.message), newSignature: B.sign(s.body.message) } });
  const fresh = async () => {
    accounts.clear(); goodMint(); down = false;
    const env = freshEnv(ON); site(env, 'nova', A.at);
    if ((await attach(env, A.at)).status !== 200) throw new Error('setup');
    advance(MIN); return env;
  };

  let env = await fresh();
  let s = await start(env);
  eq('with no vote it can start', s.status, 200);
  await pool({ count: 1 }); await vote(0, { yes: 5 });
  const late = await end(env, s);
  eq('a vote that opens while they sign stops it', late.status + row(env).wallet, '409' + A.at);
  ok('and says why', /community vote/.test(late.body.error), late.body.error);
  eq('and none can start', (await start(env)).status, 409);
  env.TAKEOVER_LIVE = 'false';
  eq('switching takeovers off is no way round it', (await start(env)).status, 409);
  env.TAKEOVER_LIVE = 'true';
  down = true;
  eq('nor is a vote that can’t be read, to start', (await start(env)).status, 503);
  eq('or to finish', (await end(env, s)).status + row(env).wallet, '503' + A.at);
  down = false;
  await vote(0, { yes: 5, ends: sec() - 1 });
  eq('once the vote has ended the same request goes through', (await end(env, s)).status + row(env).wallet, '200' + B.at);

  env = await fresh();
  await pool({ count: 1, passed: 1 }); await vote(0, { yes: 99, passed: sec(), number: 1, ends: sec() - 1 });
  eq('one that passed and is not applied yet stops it', (await start(env)).status, 409);
  env._db.prepare("UPDATE sites SET takeover_pass = 1").run();
  eq('and once applied does not', (await start(env)).status, 200);

  accounts.clear(); goodMint(); env = freshEnv(ON); site(env, 'nova', A.at);
  await pool({ count: 1 }); await vote(0, { yes: 5, opened: sec() - 60 }); down = true;
  eq('a site with no token is not held up, even with the chain down', (await start(env)).status, 200);
  down = false; await attach(env, A.at);
  eq('nor by a vote from before its owner agreed', (await start(env)).status, 200);
}

section('votes from before the owner agreed');
{
  accounts.clear(); goodMint();
  const env = freshEnv(ON); site(env);
  await pool({ count: 1, passed: 0 }); await vote(0, { by: EVE, opened: sec() + 600 });
  await attach(env); advance(20 * MIN);
  await pool({ count: 1, passed: 1 }); await vote(0, { by: EVE, yes: 99, opened: sec() - 600, passed: sec(), number: 1 });
  await check(env);
  eq('one that was already there never counts, whatever its clock says', row(env).wallet, FOUNDER);
  eq('and is not shown as a vote', (await read(env)).body.votes.length, 0);
  await pool({ count: 2, passed: 2 }); await vote(1, { by: EVE, yes: 99, opened: sec() - 3600, passed: sec(), number: 2 });
  await check(env);
  eq('nor one the chain had not shown us, opened earlier', row(env).wallet, FOUNDER);
  await pool({ count: 3, passed: 3 }); await vote(2, { yes: 99, opened: sec() - 60, passed: sec(), number: 3 });
  await check(env);
  eq('a later one does', row(env).wallet, FAN);
}

section('several passes');
{
  const env = await ready();
  await pool({ count: 2, passed: 2 });
  await vote(0, { by: EVE, yes: 99, passed: sec(), number: 2 }); await vote(1, { by: FAN, yes: 0, passed: sec(), number: 1 });
  await Promise.all([check(env), check(env), check(env)]);
  eq('the last to pass ends up with it, not the last proposed', row(env).wallet, EVE);
  const log = env._db.prepare('SELECT old_wallet, new_wallet FROM site_takeovers ORDER BY pass_number').all();
  eq('each once, one after the other', log.map((x) => [FOUNDER, FAN, EVE].indexOf(x.old_wallet) + '>' + [FOUNDER, FAN, EVE].indexOf(x.new_wallet)).join(), '0>1,1>2');
}

section('answers that cannot be trusted');
{
  const tries = {
    'a pool owned by another program': async () => { await pool({ count: 1, passed: 1, owner: EVE }); await vote(0, { yes: 99, passed: sec(), number: 1 }); },
    'a pool of another token': async () => { await pool({ count: 1, passed: 1, says: wallet(92) }); await vote(0, { yes: 99, passed: sec(), number: 1 }); },
    'something else at the pool’s address': async () => { await pool({ count: 1, passed: 1, kind: 'Stake' }); await vote(0, { yes: 99, passed: sec(), number: 1 }); },
    'a vote owned by another program': async () => { await pool({ count: 1, passed: 1 }); await vote(0, { yes: 99, passed: sec(), number: 1, owner: EVE }); },
    'a stake posing as a vote': async () => { await pool({ count: 1, passed: 1 }); await vote(0, { yes: 99, passed: sec(), number: 1, kind: 'Stake' }); },
    'a vote of another pool': async () => { await pool({ count: 1, passed: 1 }); await vote(0, { yes: 99, passed: sec(), number: 1, inPool: wallet(93) }); },
    'a vote with another number': async () => { await pool({ count: 1, passed: 1 }); await vote(0, { yes: 99, passed: sec(), number: 1, index: 5 }); },
    'an answer with a vote left out': async () => { await pool({ count: 2, passed: 2 }); await vote(1, { yes: 99, passed: sec(), number: 2 }); },
    'a first pass that has not shown up yet': async () => { await pool({ count: 2, passed: 2 }); await vote(0); await vote(1, { yes: 99, passed: sec(), number: 2 }); },
    'a vote at 69% that is not recorded': async () => { await pool({ count: 1 }); await vote(0, { yes: 69 }); }
  };
  for (const name of Object.keys(tries)) {
    const env = await ready();
    await tries[name]();
    await check(env);
    eq(name + ' moves nothing', row(env).wallet, FOUNDER);
  }
}

section('a vote nobody has recorded');
{
  const env = await ready();
  await pool({ staked: 100, count: 3 });
  await vote(0, { yes: 69, ends: sec() + 8 * 3600 }); await vote(1, { yes: 68 }); await vote(2, { yes: 90, ends: sec() - 1 });
  const b = (await read(env)).body;
  eq('the page can offer to finish it, and hides the ended one', b.votes.map((v) => v.index + ':' + v.won).join(), '0:true,1:false');
  eq('a new vote waits until ten minutes after the rules were accepted', b.startFrom - env._db.prepare('SELECT accepted_at FROM site_tokens').get().accepted_at, 10 * MIN);
  eq('amounts are whole numbers in text', b.votes[0].yes + '/' + b.pool.staked, '69/100');
  chain.alerts.length = 0;
  await sweep(env); await sweep(env);
  const told = () => chain.alerts.filter((a) => a.includes('reached 69%')).length;
  eq('I am told once at first', told(), 1);
  ok('and when the time runs out', chain.alerts.find((a) => a.includes('reached 69%')).includes(new Date(clock + 8 * HOUR).toUTCString().slice(0, 16)));
  advance(3 * HOUR); await sweep(env); const third = told();
  ok('again while it is still not recorded', third > 1, String(third));
  advance(HOUR); await sweep(env); advance(HOUR); await sweep(env);
  eq('and every hour near the end', told(), third + 2);
  await vote(0, { yes: 69, ends: sec() + 3600, passed: sec(), number: 1 }); await pool({ staked: 100, count: 3, passed: 1 });
  advance(30 * MIN); await sweep(env); const after = told();
  advance(HOUR); await sweep(env);
  eq('and no more once it is', told(), after);
}

section('what the site itself is told');
{
  const env = await ready();
  const one = async (e) => { const r = await call(e, 'GET', '/api/site?slug=nova'); return r.body.site ? r.body.site.community : JSON.stringify(r) + env._db.prepare('SELECT message FROM error_log ORDER BY id DESC').all().map((x) => x.message).join('|'); };
  env._db.prepare("UPDATE sites SET status = 'live'").run();
  eq('a site with a token has a Community page', await one(env), true);
  env.TAKEOVER_LIVE = 'false';
  eq('not while takeovers are off', await one(env), false);
  env.TAKEOVER_LIVE = 'true'; env._db.prepare('DELETE FROM site_tokens').run();
  eq('nor without a token', await one(env), false);
}

section('the edges of the routes');
{
  const env = await ready();
  eq('a made-up route is nothing', (await call(env, 'POST', '/api/takeover/move', { body: { site: 'nova', to: EVE } })).status, 404);
  eq('no site', (await call(env, 'GET', '/api/takeover')).status, 400);
  let stopped = 0;
  for (let n = 0; n < 12; n++) if ((await call(env, 'POST', '/api/takeover/check', { ip: '9.9.9.9', body: { site: 'nova' } })).status === 429) stopped++;
  ok('asking over and over is stopped', stopped === 2, String(stopped));
  down = true;
  eq('the chain being down is said, not guessed', (await check(env)).status, 503);
  down = false;
  site(env, 'bare');
  eq('a site with no token says so', (await call(env, 'GET', '/api/takeover?site=bare')).body.token, null);
}
finish();
