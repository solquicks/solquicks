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
  return { status: res.status, body: await res.json().catch(() => null) };
}

async function buy(env, b) {
  const max = Number(env.MAX_CENTS);
  if (env.REGISTRAR_LIVE !== 'true') return { sent: false, code: 'switched_off' };
  if (!Number.isInteger(b.priceCents) || b.priceCents < 1 || !(b.priceCents <= max)) return { sent: false, code: 'over_limit' };
  if (!b.contact || typeof b.contact !== 'object') return { sent: false, code: 'no_contact' };
  const r = await ask(env, 'POST', '/v1/registrar/domains/' + b.name + '/buy', {
    // Off, so a domain is only ever renewed after the creator has paid for it.
    autoRenew: false, years: 1, expectedPrice: b.priceCents / 100, contactInformation: b.contact
  });
  if (r.status === 200 && r.body && ORDER_RE.test(r.body.orderId || '')) return { orderId: r.body.orderId };
  const code = codeOf(r.body && r.body.code);
  // Only an answer that says no in words we know is a no. A 429 or a 5xx could
  // have come from after the purchase began.
  if ([400, 401, 403].includes(r.status) && code !== 'unclear') return { refused: true, code };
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
    const r = await ask(env, 'GET', '/v5/domains/' + b.name);
    if (r.status === 200) return { owned: true };
    return r.status === 404 ? { owned: false } : { code: 'unclear' };
  },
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
    if (!b || typeof b.name !== 'string' || !NAME_RE.test(b.name)) return reply({ sent: false, code: 'bad_name' });
    // A timeout or a dropped connection says nothing about what happened.
    try { return reply(await action(env, b)); } catch (e) { return reply({ code: 'no_reply' }); }
  }
};
