// Calendly, read side: the booking picker's hint about the calendar.
//
// The one rule every test here exists to protect, in the user's words: a
// calendar clash must never stop someone booking or paying. So the questions
// that matter are not "does the hint appear" but "can the hint ever refuse",
// and "can an outage at Calendly ever look like a full calendar". Both answers
// have to stay no.

import {
  HOUR, chain, freshEnv, call as rawCall, wallet, signIn, ok, eq, section, finish
} from './harness.mjs';

const BUYER = wallet(81);
async function call(env, method, path, opts = {}) {
  if (path === '/api/booking/hold' && opts.token === undefined) {
    opts = Object.assign({}, opts, { token: signIn(env, BUYER) });
  }
  return rawCall(env, method, path, opts);
}

const HOST = 'https://api.calendly.com/users/00000000-0000-4000-8000-00000000host';
const TYPE = 'https://api.calendly.com/event_types/00000000-0000-4000-8000-00000000type';

// Shaped on the live account, but every value here is invented: the real name,
// slug and URIs are deliberately absent, because the account's page name and
// the event's slug together are the private scheduling link.
//
// What the fixture does keep is the shape that matters -- a name and a slug
// that disagree, as they do on the live account, where the slug is left from
// when the session was a different length. Code recognising the event by
// either string would be wrong, so the disagreement has to be testable.
const liveType = {
  uri: TYPE, name: 'Ninety Minute Session', slug: 'half-hour', active: true,
  admin_managed: false, type: 'StandardEventType', duration: 60,
  start_time_increment: 30, position: 0,
  scheduling_url: 'https://calendly.com/not-a-real-account/not-a-real-slug'
};

function stub({ times = [], types = [liveType], me = { resource: { uri: HOST, timezone: 'America/New_York' } } }) {
  return (u) => {
    if (u.pathname === '/users/me') return me;
    if (u.pathname === '/event_types') return { collection: types, pagination: { count: types.length } };
    if (u.pathname === '/event_type_available_times') {
      return {
        collection: times.map((t) => ({
          status: 'available', invitees_remaining: 1,
          start_time: new Date(t).toISOString(),
          // Carried in the fixture precisely because the worker must drop it.
          scheduling_url: 'https://calendly.com/not-a-real-account/not-a-real-slug/x',
          unavailability_reasons: null
        }))
      };
    }
    return null;
  };
}

const slotsOf = async (env, type = 'space') =>
  (await call(env, 'GET', '/api/booking/slots?type=' + type)).body;

const guest = { name: 'Test Guest', contact: '@guest' };

// ── with no token at all ─────────────────────────────────────────────────────
section('with no token, the picker behaves exactly as it always did');
{
  const env = freshEnv();
  chain.calendlyCalls.length = 0;
  const body = await slotsOf(env);
  ok('there are still slots', body.slots.length > 0, String(body.slots.length));
  eq('and the page is told the calendar was not checked', body.calendar, 'unchecked');
  ok('no slot claims anything about the calendar',
    body.slots.every((s) => s.confirm === undefined), JSON.stringify(body.slots[0]));
  eq('and Calendly was never called', chain.calendlyCalls.length, 0);
}

// ── looking the event type up ────────────────────────────────────────────────
section('the event type is looked up, never assumed');
{
  const env = freshEnv({ CALENDLY_TOKEN: 'cal-test-token' });
  chain.calendly = stub({ times: [] });
  chain.calendlyCalls.length = 0;
  await slotsOf(env);

  const paths = chain.calendlyCalls.map((c) => new URL(c.url).pathname);
  ok('the account is asked who it is', paths.includes('/users/me'), paths.join(' '));
  ok('then for its event types', paths.includes('/event_types'), paths.join(' '));
  ok('then for open times', paths.includes('/event_type_available_times'), paths.join(' '));
  ok('every call carries the token',
    chain.calendlyCalls.every((c) => c.token === 'cal-test-token'),
    JSON.stringify(chain.calendlyCalls.map((c) => c.token)));

  const asked = chain.calendlyCalls.find((c) => /available_times/.test(c.url));
  eq('and asks about the event type it found', new URL(asked.url).searchParams.get('event_type'), TYPE);
}

// ── the hint itself ──────────────────────────────────────────────────────────
section('open times mark slots without removing any');
{
  // Learn the real grid first, from an environment with no token, so the
  // fixture can list times that genuinely exist rather than invented ones.
  const plain = freshEnv();
  const grid = (await slotsOf(plain)).slots;
  const free = grid[0].starts;
  const busy = grid[1].starts;

  const env = freshEnv({ CALENDLY_TOKEN: 'cal-test-token' });
  chain.calendly = stub({ times: [free] });
  const body = await slotsOf(env);

  eq('the page is told the calendar is live', body.calendar, 'live');
  eq('as many slots as before', body.slots.length, grid.length);
  eq('a time Calendly lists needs no confirming', body.slots[0].confirm, false);
  eq('a time it does not list is marked to be confirmed', body.slots[1].confirm, true);
  ok('and that time is still offered',
    body.slots.some((s) => s.starts === busy), 'the clashing slot was dropped');
}

// ── the rule: a clash never stops a booking ──────────────────────────────────
section('a clash does not stop the booking or the payment');
{
  const env = freshEnv({ CALENDLY_TOKEN: 'cal-test-token' });
  // Nothing at all is free, as far as Calendly is concerned.
  chain.calendly = stub({ times: [] });
  const body = await slotsOf(env);
  ok('every slot is marked to be confirmed',
    body.slots.every((s) => s.confirm === true), JSON.stringify(body.slots[0]));

  const held = await call(env, 'POST', '/api/booking/hold', {
    body: Object.assign({ type: 'space', startsAt: body.slots[0].starts }, guest)
  });
  eq('and the hold goes through anyway', held.status, 200);
  ok('with a reference to pay against', !!held.body.ref, JSON.stringify(held.body));
}

// ── an outage is not a full calendar ─────────────────────────────────────────
section('an unreachable Calendly leaves every time unmarked');
{
  const env = freshEnv({ CALENDLY_TOKEN: 'cal-test-token' });
  chain.calendly = () => new Response('', { status: 503 });
  const body = await slotsOf(env);

  eq('the page is told it was not checked', body.calendar, 'unchecked');
  ok('and not one slot is called busy',
    body.slots.every((s) => s.confirm === undefined), JSON.stringify(body.slots[0]));

  const held = await call(env, 'POST', '/api/booking/hold', {
    body: Object.assign({ type: 'space', startsAt: body.slots[0].starts }, guest)
  });
  eq('a booking still works through the outage', held.status, 200);
}

// Not the same outage as the one above. There, the very first call fails and
// the event type never resolves. Here the event type resolves fine and only
// the times call fails -- a different branch, and the one where returning an
// empty set instead of null would quietly tell every visitor the calendar is
// full.
section('times failing on their own is still not a full calendar');
{
  const env = freshEnv({ CALENDLY_TOKEN: 'cal-test-token' });
  const inner = stub({ times: [] });
  chain.calendly = (u) => (u.pathname === '/event_type_available_times'
    ? new Response('', { status: 500 })
    : inner(u));
  const body = await slotsOf(env);

  eq('the page is told it was not checked', body.calendar, 'unchecked');
  ok('and not one slot is called busy',
    body.slots.every((s) => s.confirm === undefined), JSON.stringify(body.slots[0]));
}

// The same again for an answer that arrives but makes no sense: a 200 whose
// body is not the shape Calendly documents.
section('a malformed answer is not a full calendar either');
{
  const env = freshEnv({ CALENDLY_TOKEN: 'cal-test-token' });
  const inner = stub({ times: [] });
  chain.calendly = (u) => (u.pathname === '/event_type_available_times'
    ? { collection: 'not a list' }
    : inner(u));
  const body = await slotsOf(env);

  eq('the page is told it was not checked', body.calendar, 'unchecked');
  ok('and not one slot is called busy',
    body.slots.every((s) => s.confirm === undefined), JSON.stringify(body.slots[0]));
}

section('a token missing a scope reads the same way, and says so in the log');
{
  const env = freshEnv({ CALENDLY_TOKEN: 'cal-test-token' });
  chain.calendly = () => new Response('{"message":"Permission Denied"}', { status: 403 });
  const body = await slotsOf(env);
  eq('no hint', body.calendar, 'unchecked');

  const logged = env._db.prepare("SELECT route FROM error_log WHERE route LIKE 'calendly%'").all();
  ok('the refusal is logged with its status', logged.some((r) => r.route === 'calendly.403'),
    JSON.stringify(logged.map((r) => r.route)));
}

// ── what must never reach the page ───────────────────────────────────────────
section('nothing private comes back with the slots');
{
  const plain = freshEnv();
  const free = (await slotsOf(plain)).slots[0].starts;

  const env = freshEnv({ CALENDLY_TOKEN: 'cal-test-token' });
  chain.calendly = stub({ times: [free] });
  const raw = JSON.stringify((await slotsOf(env)));

  ok('no scheduling link', !/calendly\.com/.test(raw), raw.slice(0, 200));
  ok('no reason for any clash', !/unavailability_reasons/.test(raw), raw.slice(0, 200));
  ok('no account or event URI', !/api\.calendly\.com/.test(raw), raw.slice(0, 200));
}

// ── choosing between several event types ─────────────────────────────────────
section('with more than one event type, the slug decides');
{
  const other = Object.assign({}, liveType, {
    uri: 'https://api.calendly.com/event_types/other', slug: 'quick-chat', position: 1
  });
  const hidden = Object.assign({}, liveType, {
    uri: 'https://api.calendly.com/event_types/hidden', slug: 'hidden', position: 0, secret: true
  });

  const env = freshEnv({ CALENDLY_TOKEN: 'cal-test-token', CALENDLY_EVENT_SLUG: 'quick-chat' });
  chain.calendly = stub({ times: [], types: [liveType, other] });
  chain.calendlyCalls.length = 0;
  await slotsOf(env);
  let asked = chain.calendlyCalls.find((c) => /available_times/.test(c.url));
  eq('the named one is used', new URL(asked.url).searchParams.get('event_type'), other.uri);

  // A hidden event type is one deliberately kept off the public page, so it is
  // not something a stranger should be able to book into even though it sorts
  // first.
  const env2 = freshEnv({ CALENDLY_TOKEN: 'cal-test-token' });
  chain.calendly = stub({ times: [], types: [hidden, liveType] });
  chain.calendlyCalls.length = 0;
  await slotsOf(env2);
  asked = chain.calendlyCalls.find((c) => /available_times/.test(c.url));
  eq('a hidden one is skipped', new URL(asked.url).searchParams.get('event_type'), TYPE);
}

// ── the range Calendly is asked about ────────────────────────────────────────
section('the range asked for is one Calendly will accept');
{
  const env = freshEnv({ CALENDLY_TOKEN: 'cal-test-token' });
  chain.calendly = stub({ times: [] });
  chain.calendlyCalls.length = 0;
  await slotsOf(env);

  const asked = new URL(chain.calendlyCalls.find((c) => /available_times/.test(c.url)).url);
  const from = Date.parse(asked.searchParams.get('start_time'));
  const until = Date.parse(asked.searchParams.get('end_time'));
  ok('it does not start in the past', from > Date.now(), new Date(from).toISOString());
  ok('and is no longer than 31 days', until - from <= 31 * 86400000,
    String(Math.round((until - from) / 86400000)) + ' days');
}

section('the lookup is cached, not repeated per request');
{
  const env = freshEnv({ CALENDLY_TOKEN: 'cal-test-token' });
  chain.calendly = stub({ times: [] });
  chain.calendlyCalls.length = 0;
  await slotsOf(env);
  const first = chain.calendlyCalls.length;
  await slotsOf(env);
  eq('a second request asks nothing again', chain.calendlyCalls.length, first);
}

// An enquiry has no slots to mark, and asking Calendly about an empty grid
// would be a call made for nothing.
section('a type with no slots asks Calendly nothing');
{
  const env = freshEnv({ CALENDLY_TOKEN: 'cal-test-token' });
  chain.calendly = stub({ times: [] });
  chain.calendlyCalls.length = 0;
  const body = await slotsOf(env, 'mc');
  eq('no slots', body.slots.length, 0);
  eq('and no calls', chain.calendlyCalls.length, 0);
}

chain.calendly = null;
finish();
