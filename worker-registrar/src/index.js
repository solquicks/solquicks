// The only thing that can spend money on a domain, and the only holder of the
// key that does it.
//
// That key could also delete domains or hand out the codes that move them to
// another company. So this answers a short list of questions, each built here
// from checked parts, and there is no way to pass a path or a method through.
//
// It never logs, and never repeats what the registrar said beyond a short code:
// an error can quote the name and address it was sent.

const API = 'https://api.vercel.com';
const NAME_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.[a-z]{2,24}$/;
const PROOF_RE = /^[0-9a-f]{32}$/;
const ORDER_RE = /^[A-Za-z0-9_-]{1,120}$/;

const reply = (body) => new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });
const codeOf = (v) => (typeof v === 'string' && /^[a-z0-9_]{1,40}$/.test(v) ? v : 'unclear');

// The main Worker gets 30 seconds once a buyer has closed the page, so the wait
// here ends well before that.
async function ask(env, method, path, body) {
  const res = await fetch(API + path + '?teamId=' + encodeURIComponent(env.VERCEL_TEAM_ID), {
    method, redirect: 'manual', signal: AbortSignal.timeout(20000),
    headers: Object.assign({ Authorization: 'Bearer ' + env.VERCEL_REGISTRAR_TOKEN },
      body ? { 'Content-Type': 'application/json' } : {}),
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: res.status, body: await res.json().catch(() => null), wait: Number(res.headers.get('Retry-After')) || 0 };
}

/// For everything but buying, where being told to slow down is simply "later".
async function askLater(env, method, path, body) {
  const r = await ask(env, method, path, body);
  if (r.status === 429) throw Object.assign(new Error('busy'), { wait: Math.min(Math.max(r.wait, 60), 86400) });
  return r;
}

const DAY = 86400000;

/// What has been spent, counted where the main Worker cannot reach. There is
/// one of these, and it takes one question at a time.
export class Ledger {
  constructor(state, env) { this.state = state; this.env = env; }

  async fetch(request) {
    const b = await request.json();
    const now = Date.now();
    return this.state.blockConcurrencyWhile(async () => {
      const forget = String(this.env.LEDGER_FORGET || '').split(',').map((s) => s.trim());
      const spent = ((await this.state.storage.get('spent')) || [])
        .filter((s) => s.at > now - 30 * DAY && !forget.includes(s.id));
      if (b.list) return reply({ spent });
      // Every name ever ordered from here, which is every name this may touch.
      const names = (await this.state.storage.get('names')) || [];
      if (b.ours) return reply({ ours: names.includes(b.ours) });
      if (b.giveBack) {
        await this.state.storage.put('spent', spent.filter((s) => s.id !== b.giveBack));
        return reply({ ok: true });
      }
      const perDay = Number(this.env.MAX_PER_DAY), month = Number(this.env.MAX_CENTS_MONTH);
      // Written so that a missing or misspelt limit is a no.
      const ok = spent.filter((s) => s.at > now - DAY).length < perDay &&
        spent.reduce((t, s) => t + s.cents, 0) + b.cents <= month;
      if (ok) await this.state.storage.put('spent', spent.concat({ id: b.id, at: now, cents: b.cents, name: b.name }));
      if (ok && !names.includes(b.name)) await this.state.storage.put('names', names.concat(b.name));
      return reply({ ok });
    });
  }
}

const ledger = async (env, body) => {
  const stub = env.LEDGER.get(env.LEDGER.idFromName('spent'));
  return (await stub.fetch('https://ledger/', { method: 'POST', body: JSON.stringify(body) })).json();
};

const ours = async (env, name) => (await ledger(env, { ours: name })).ours === true;

async function buy(env, b) {
  const max = Number(env.MAX_CENTS);
  if (env.REGISTRAR_LIVE !== 'true') return { sent: false, code: 'switched_off' };
  if (!Number.isInteger(b.priceCents) || b.priceCents < 1 || !(b.priceCents <= max)) return { sent: false, code: 'over_limit' };
  if (!b.contact || typeof b.contact !== 'object') return { sent: false, code: 'no_contact' };
  // Counted before the purchase. If counting fails, nothing is bought.
  const id = crypto.randomUUID();
  let room = false;
  try { room = (await ledger(env, { id, cents: b.priceCents, name: b.name })).ok === true; } catch (e) { return { sent: false, code: 'no_ledger' }; }
  if (!room) return { sent: false, code: 'over_budget' };
  const r = await ask(env, 'POST', '/v1/registrar/domains/' + b.name + '/buy', {
    // Off, so a domain is only ever renewed after the creator has paid for it.
    autoRenew: false, years: 1, expectedPrice: b.priceCents / 100, contactInformation: b.contact
  });
  if (r.status === 200 && r.body && ORDER_RE.test(r.body.orderId || '')) return { orderId: r.body.orderId };
  const code = codeOf(r.body && r.body.code);
  // Only an answer that says no in words we know is a no. A 429 or a 5xx could
  // have come from after the purchase began.
  if ([400, 401, 403].includes(r.status) && code !== 'unclear') {
    // Nothing was spent. Left counted if this fails, which errs the safe way.
    try { await ledger(env, { giveBack: id }); } catch (e) { /* still counted */ }
    return { refused: true, code };
  }
  return { code };
}

const ACTIONS = {
  '/buy': buy,
  '/order': async (env, b) => {
    if (!ORDER_RE.test(b.orderId || '')) return { code: 'bad_order' };
    const r = await ask(env, 'GET', '/v1/registrar/orders/' + b.orderId);
    const line = r.status === 200 && r.body && Array.isArray(r.body.domains)
      ? r.body.domains.find((d) => d && String(d.domainName).toLowerCase() === b.name) : null;
    if (!line) return { status: 'unclear' };
    // The order and the name on it have to agree. Anything else stays open, and
    // a person is told when it stays open too long.
    if (r.body.status === 'completed' && line.status === 'completed') return { status: 'completed' };
    if (r.body.status === 'failed' && /fail|refund/.test(String(line.status))) {
      const why = line.error || r.body.error;
      return { status: 'failed', code: codeOf(why && why.code) };
    }
    return { status: 'open' };
  },
  '/owned': async (env, b) => {
    const r = await askLater(env, 'GET', '/v5/domains/' + b.name);
    if (r.status === 200) return { owned: true, expiresAt: Number((r.body && r.body.domain && r.body.domain.expiresAt) || 0) || null };
    return r.status === 404 ? { owned: false } : { code: 'unclear' };
  },
  // Our own proof and nothing else, on a name ordered from here: the record is
  // built here from 32 characters. There is no way to change or remove one.
  '/prove': async (env, b) => {
    if (typeof b.proof !== 'string' || !PROOF_RE.test(b.proof)) return { code: 'bad_proof' };
    if (!await ours(env, b.name)) return { code: 'not_ours' };
    const r = await askLater(env, 'POST', '/v2/domains/' + b.name + '/records',
      { type: 'TXT', name: '_solquicks', value: 'solquicks-site-verification=' + b.proof, ttl: 60, comment: 'solquicks site' });
    // 409 is one already there. Either way the public lookup is what decides.
    return r.status === 200 || r.status === 409 ? { added: true } : { code: 'unclear' };
  },
  // Points the name, and www in front of it, at the website's one project.
  '/attach': async (env, b) => {
    if (!env.VERCEL_PROJECT_ID) return { sent: false, code: 'not_set_up' };
    if (!await ours(env, b.name)) return { code: 'not_ours' };
    const at = '/projects/' + encodeURIComponent(env.VERCEL_PROJECT_ID) + '/domains';
    const on = async (name, more) => {
      let r = await askLater(env, 'GET', '/v9' + at + '/' + name);
      if (r.status === 404) r = await askLater(env, 'POST', '/v10' + at, Object.assign({ name }, more));
      return r.status === 200 && !!r.body && r.body.verified === true;
    };
    if (!await on(b.name)) return { attached: false };
    return { attached: await on('www.' + b.name, { redirect: b.name, redirectStatusCode: 308 }) };
  },
  // Whether its owner has answered the registrar's email. The reply has the
  // address in it, which stays here.
  '/confirmed': async (env, b) => {
    const r = await askLater(env, 'GET', '/v1/registrar/domains/' + b.name + '/contact-verification');
    if (r.status !== 200 || !r.body || typeof r.body.verified !== 'boolean') return { code: 'unclear' };
    return r.body.verified ? { confirmed: true } : { confirmed: false, by: Date.parse(r.body.verifyBy) || null };
  },
  '/spent': async (env) => ({ spent: (await ledger(env, { list: true })).spent }),
  '/form': async (env, b) => {
    const r = await ask(env, 'GET', '/v1/registrar/domains/' + b.name + '/contact-info/schema');
    return r.status === 200 && r.body && typeof r.body === 'object' ? { schema: r.body } : { code: 'unclear' };
  }
};

export default {
  async fetch(request, env) {
    const action = request.method === 'POST' && Object.prototype.hasOwnProperty.call(ACTIONS, new URL(request.url).pathname)
      ? ACTIONS[new URL(request.url).pathname] : null;
    if (!action) return new Response('not found', { status: 404 });
    if (!env.VERCEL_REGISTRAR_TOKEN || !env.VERCEL_TEAM_ID) return reply({ sent: false, code: 'not_set_up' });
    const b = await request.json().catch(() => null);
    if (!b || (action !== ACTIONS['/spent'] && (typeof b.name !== 'string' || !NAME_RE.test(b.name)))) return reply({ sent: false, code: 'bad_name' });
    // A timeout or a dropped connection says nothing about what happened.
    try { return reply(await action(env, b)); } catch (e) { return reply(e && e.wait ? { code: 'busy', wait: e.wait } : { code: 'no_reply' }); }
  }
};
