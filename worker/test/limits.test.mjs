// Rate limits: that every one written down is applied, and that a flood costs
// the database next to nothing.

import fs from 'node:fs';
import { freshEnv, call, wallet, signIn, ok, eq, section, finish, advance, setClock, START, MIN, HOUR, runScheduled } from './harness.mjs';

const src = fs.readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
const checkout = fs.readFileSync(new URL('../src/checkout.js', import.meta.url), 'utf8');
const toml = fs.readFileSync(new URL('../wrangler.toml', import.meta.url), 'utf8');
const rules = [...src.match(/const RATE_RULES = \[([\s\S]*?)\n\];/)[1]
  .matchAll(/\{ match: \[([^\]]+)\], name: '(\w+)', by: '(\w+)', limit: (\d+), windowMs: (\d+) \}/g)]
  .map((m) => ({ paths: [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]), name: m[2], by: m[3], limit: +m[4], windowMs: +m[5] }));

// Counts every statement that writes, which is what D1 charges for.
function countWrites(env) {
  const prepare = env.DB.prepare;
  env._writes = 0;
  env.DB.prepare = (sql) => { if (/^\s*(INSERT|UPDATE|DELETE)/i.test(sql)) env._writes++; return prepare(sql); };
  return env;
}
const limiter = (limit) => {
  const seen = {};
  return { seen, limit: async ({ key }) => ({ success: (seen[key] = (seen[key] || 0) + 1) <= limit }) };
};
const native = () => ({ RL_GATE: limiter(300), RL_READ_30: limiter(30), RL_READ_60: limiter(60) });

try {
  section('every declared limit is applied');
  {
    ok('the rules were read', rules.length > 50 && rules.length === (src.match(/\{ match: \[/g) || []).length, rules.length + '');
    const who = wallet(5);
    const ip = '7.7.7.7';
    const missing = [];
    for (const r of rules) {
      for (const path of r.paths) {
        const real = path === 'admin:*' ? '/api/admin/export' : path;
        if (!real.startsWith('/api/')) {
          if (!new RegExp("rateLimited\\([^)]*'" + real + "'").test(src + checkout)) missing.push(path);
          continue;
        }
        const env = freshEnv();
        const token = signIn(env, who);
        const w = Math.floor(Date.now() / r.windowMs);
        for (const k of ['i:' + ip, 'w:' + who]) {
          env._db.prepare('INSERT INTO rate_limits (k, n, expires) VALUES (?, 9999, ?)').run(r.name + ':' + k + ':' + w, (w + 1) * r.windowMs);
        }
        const get = await call(env, 'GET', real, { ip, token });
        const post = get.status === 429 ? get : await call(env, 'POST', real, { ip, token, body: {} });
        if (get.status !== 429 && post.status !== 429) missing.push(path);
      }
    }
    eq('no rule is only written down', missing.join(', '), '');
  }

  section('email sign-in');
  {
    const sent = [];
    const env = freshEnv({ EMAIL: { send: async (m) => { sent.push(m); } }, EMAIL_FROM: 'hello@solquicks.com' });
    const start = (email, ip) => call(env, 'POST', '/api/profile/email/start', { ip, body: { email } });
    for (let i = 0; i < 15; i++) await start('one' + i + '@example.com', '9.9.9.9');
    eq('one address sends ten, not fifteen', sent.length, 10);
    for (let i = 0; i < 120; i++) await start('many' + i + '@example.com');
    eq('and everybody together a hundred an hour', sent.length, 100);
  }
  {
    const sent = [];
    const env = freshEnv({ EMAIL: { send: async (m) => { sent.push(m); } }, EMAIL_FROM: 'hello@solquicks.com' });
    await call(env, 'POST', '/api/profile/email/start', { body: { email: 'a@example.com' } });
    const real = sent[0].subject.match(/\d{6}/)[0];
    const guesses = [...Array(40).keys()].map((i) => String(100000 + i)).filter((c) => c !== real);
    // each from its own address, so only the per-code limit is in the way
    const out = await Promise.all(guesses.map((code) =>
      call(env, 'POST', '/api/profile/email/verify', { body: { email: 'a@example.com', code } })));
    eq('guesses sent together still get five tries', out.filter((r) => r.status === 400).length, 5);
    eq('after which even the right code is refused',
      (await call(env, 'POST', '/api/profile/email/verify', { body: { email: 'a@example.com', code: real } })).status, 429);
  }
  {
    const env = freshEnv();
    await call(env, 'POST', '/api/profile/email/start', { body: { email: 'a@example.com' } });
    eq('a code nobody was sent is not left to be guessed', env._db.prepare('SELECT COUNT(*) AS n FROM email_codes').get().n, 0);
  }

  section('a flood costs the database nothing');
  {
    const env = countWrites(freshEnv(native()));
    let refused = 0;
    for (let i = 0; i < 500; i++) if ((await call(env, 'GET', '/api/wishlist', { ip: '8.8.8.8' })).status === 429) refused++;
    eq('a public read is limited', refused, 440);
    eq('without a single write', env._writes, 0);
    eq('and nobody else is affected', (await call(env, 'GET', '/api/wishlist', { ip: '8.8.4.4' })).status, 200);
  }
  {
    const env = countWrites(freshEnv(native()));
    const codes = [];
    for (let i = 0; i < 500; i++) codes.push((await call(env, 'POST', '/api/launch/invite', { ip: '8.8.8.8', body: { code: 'x' } })).status);
    eq('an exact limit is still exact', codes.indexOf(429), 8);
    ok('and stops writing once it has refused', env._writes <= 10, env._writes + ' writes');
    advance(MIN);
    env.RL_GATE = limiter(300);
    eq('the refusal ends with its window', (await call(env, 'POST', '/api/launch/invite', { ip: '8.8.8.8', body: { code: 'x' } })).status, 404);
  }
  {
    const env = freshEnv(native());
    for (let i = 0; i < 300; i++) await call(env, 'GET', '/nope', { ip: '8.8.8.8' });
    eq('the front door closes on any path', (await call(env, 'GET', '/nope', { ip: '8.8.8.8' })).status, 429);
  }
  {
    const broken = { limit: async () => { throw new Error('down'); } };
    const env = freshEnv({ RL_GATE: broken, RL_READ_30: broken, RL_READ_60: broken });
    let refused = 0;
    for (let i = 0; i < 65; i++) if ((await call(env, 'GET', '/api/wishlist', { ip: '8.8.8.8' })).status === 429) refused++;
    eq("if Cloudflare's counter breaks, D1 takes over", refused, 5);
  }
  {
    const named = [...toml.matchAll(/name = "(RL_\w+)"\nnamespace_id = "(\d+)"\n\s+\[ratelimits\.simple\]\n\s+limit = (\d+)/g)];
    eq('the limiters are declared as the code expects', named.map((m) => m[1] + '=' + m[3]).sort().join(), 'RL_GATE=300,RL_READ_30=30,RL_READ_60=60');
  }

  section('abandoned holds still expire');
  {
    const env = freshEnv();
    const hold = (ref) => env._db.prepare(
      "INSERT INTO cart_groups (ref, total_usd, status, hold_until, created_at) VALUES (?, 1, 'held', ?, ?)"
    ).run(ref, Date.now() + 20 * MIN, Date.now());
    const status = (ref) => env._db.prepare('SELECT status FROM cart_groups WHERE ref = ?').get(ref).status;
    hold('a');
    await call(env, 'GET', '/api/booking/types');
    eq('not before their time', status('a'), 'held');
    advance(21 * MIN);
    await call(env, 'GET', '/api/leaderboard');
    eq('an unrelated page does not pay for it', status('a'), 'held');
    await call(env, 'GET', '/api/booking/types');
    eq('the next look at bookings does', status('a'), 'expired');
    hold('b');
    advance(HOUR);
    await runScheduled(env);
    eq('and so does the cron, with nobody visiting', status('b'), 'expired');
  }
} finally { setClock(START); finish(); }
