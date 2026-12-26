'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Refused, cancelOrder, holdPlan, keepSent, myOrders, readOrder, readPlans, refundOrder, searchNames, sentFor,
  type Name, type Order, type Plan, type PlanId, type Plans,
} from '@/lib/checkout';
import { USDC_DECIMALS, USDC_MINT, errorText, sendUsdc, tokenBalance } from '@/lib/send';
import { useSiteState } from '@/lib/store';
import { signIn } from '@/lib/wallet/signin';

// Buying a plan, and a domain with it: choose, reserve, pay. The Worker sets
// every price, and what is reserved is what the second screen shows.

const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const cents = (n: number) => money(n / 100);
/** Exact, because only the exact amount buys the plan. */
const units = (n: number) => '$' + (n / 1e6).toLocaleString('en-US', { minimumFractionDigits: n % 1e6 ? 2 : 0, maximumFractionDigits: USDC_DECIMALS });
const clock = (ms: number) => Math.floor(ms / 60000) + ':' + String(Math.floor(ms / 1000) % 60).padStart(2, '0');

/** What a plan gives, in the words the launch page uses. */
const gives = (p: Plan): string[] => [
  p.features === 'all' ? 'Every feature' : 'Token swap, plus any 3 features',
  `You keep ${100 - p.platformPct}% of your sales and ${100 - p.swapPct}% of your swap fees`,
  ...(p.renewalYears ? [`${p.renewalYears} years of domain renewals, for domains up to $30 a year`] : []),
];

function plain(e: unknown): string {
  const t = errorText(e);
  if (/reject|denied|cancel/i.test(t)) return 'You cancelled it in your wallet. Nothing was sent.';
  if (/insufficient|0x1\b/i.test(t)) return 'That wallet does not have enough USDC, or enough SOL for the network fee.';
  return e instanceof Error && e.message.length < 200 ? e.message : 'That didn’t go through. Try again.';
}

/** A code from a link or an event's QR, ready in the box. */
function codeFromUrl(): string {
  try { return (new URLSearchParams(window.location.search).get('code') || '').toUpperCase().slice(0, 20); } catch { return ''; }
}

export default function Checkout({ active, onConnect }: { active: boolean; onConnect: () => Promise<void> }) {
  const { wallet, session } = useSiteState();
  const token = session.token;
  const [plans, setPlans] = useState<Plans | null | undefined>(undefined);
  const [planId, setPlanId] = useState<PlanId>('fox');
  const [typed, setTyped] = useState('');
  const [names, setNames] = useState<Name[] | null>(null);
  const [domain, setDomain] = useState<Name | null>(null);
  const [code, setCode] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const [left, setLeft] = useState(0);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [asking, setAsking] = useState(false);
  const skew = useRef(0);
  const looking = useRef(0);

  const show = useCallback((o: Order | null) => {
    if (o) {
      skew.current = o.serverNow - Date.now();
      setLeft(Math.max(0, o.holdUntil - o.serverNow));
      if (o.status === 'paid' || o.status === 'refunded') keepSent(o.ref, null);
      setSent(o.status === 'held' || o.status === 'lapsed' ? sentFor(o.ref) : null);
    }
    setOrder(o); setAsking(false);
  }, []);

  const loadPlans = useCallback(async () => {
    try { setPlans(await readPlans()); setError(''); } catch (e) { setError((e as Error).message); }
  }, []);
  useEffect(() => { if (active) void loadPlans(); }, [active, loadPlans]);
  useEffect(() => { setCode(codeFromUrl()); }, []);

  // Back where they left off: an order still open, one whose payment is on its
  // way, or a plan that has not been used yet.
  useEffect(() => {
    setOrder(null); setSent(null); setError('');
    if (!active || !token) return;
    let gone = false;
    myOrders().then((r) => {
      if (gone) return;
      const open = r.orders.find((o) => o.payTo) || r.orders.find((o) => (o.status === 'held' || o.status === 'lapsed') && sentFor(o.ref))
        || r.orders.find((o) => o.status === 'paid' && o.entitlement && !o.entitlement.usedBy);
      if (open) show(open);
    }).catch((e) => { if (!gone) setError((e as Error).message); });
    return () => { gone = true; };
  }, [active, token, show]);

  const waiting = order?.status === 'held' && !!order.payTo;
  useEffect(() => {
    if (!active || !waiting || !order) return;
    const id = setInterval(() => setLeft(Math.max(0, order.holdUntil - (Date.now() + skew.current))), 1000);
    return () => clearInterval(id);
  }, [active, waiting, order]);

  const check = useCallback(async (ref: string, signature: string | null) => {
    const got = await readOrder(ref, signature);
    show(got);
    return got;
  }, [show]);

  // A payment on its way is looked for by itself for two minutes, then on asking.
  const ref = order?.ref;
  const unsettled = order?.status === 'held' || order?.status === 'lapsed';
  useEffect(() => {
    if (!active || !sent || !ref || !unsettled) return;
    const mine = ++looking.current;
    void (async () => {
      for (let i = 0; i < 24 && mine === looking.current; i++) {
        await new Promise((r) => setTimeout(r, 5000));
        if (mine !== looking.current) return;
        const got = await check(ref, sent).catch(() => null);
        if (got && got.status !== 'held' && got.status !== 'lapsed') return;
      }
    })();
    return () => { looking.current++; };
  }, [active, sent, ref, unsettled, check]);

  const run = async (what: string, go: () => Promise<unknown>) => {
    setBusy(what); setError('');
    try { await go(); } catch (e) {
      if (e instanceof Refused) {
        if (e.order) show(e.order);
        if (e.domain) setDomain(e.domain.sellable ? e.domain : null);
      }
      setError(plain(e));
    }
    setBusy('');
  };

  if (plans === undefined || plans === null) {
    return (
      <div className="co ck">
        <p className="co-soft" role="status">{error || (plans === null ? 'Plans are not on sale yet. Check back soon.' : 'Loading plans…')}</p>
        {error && <button type="button" className="co-btn" onClick={() => void loadPlans()}>Try again</button>}
      </div>
    );
  }

  const problem = <p className="co-err" role="alert">{error}</p>;
  const nameOf = (id: string) => plans.plans.find((p) => p.id === id)?.name || id;

  if (order) {
    const over = !waiting || left <= 0;
    const pay = () => run('pay', async () => {
      if (!wallet.active || !wallet.pubkey) { await onConnect(); return; }
      const have = await tokenBalance(wallet.pubkey, USDC_MINT).catch(() => null);
      if (have !== null && Math.round(have * 1e6) < order.usdc) {
        throw new Error(`This wallet has ${units(Math.round(have * 1e6))} USDC. You need ${units(order.usdc)}.`);
      }
      try {
        await sendUsdc(order.payTo!, order.usdc, order.reference!, (signature) => { keepSent(order.ref, signature); setSent(signature); });
      } catch (e) {
        const s = e as { sentSignature?: string; sentFailed?: boolean };
        if (s.sentFailed) { keepSent(order.ref, null); setSent(null); throw new Error('The payment failed, so nothing was taken. You can try again.'); }
        if (!s.sentSignature) throw e;
        // Sent, not seen yet. The page keeps looking for it.
      }
      await check(order.ref, sentFor(order.ref)).catch(() => null);
    });
    return (
      <div className="co ck">
        <section className={'co-card' + (order.status === 'paid' ? ' passed' : '')}>
          <h2>{order.status === 'paid' ? `Your ${nameOf(order.plan)} plan is ready`
            : order.status === 'refunded' ? 'This order is being refunded'
              : sent ? 'Checking your payment' : over ? 'This order ran out' : `Pay for your ${nameOf(order.plan)} plan`}</h2>
          <dl>
            <div><dt>{nameOf(order.plan)} plan</dt><dd>{units(order.listUsdc)}</dd></div>
            {order.discountUsdc > 0 && <div><dt>Code {order.code}</dt><dd>−{units(order.discountUsdc)}</dd></div>}
            {order.domain && <div><dt>{order.domain.name}, first year</dt><dd>{units(order.domain.usdc)}</dd></div>}
            <div className="ck-total"><dt>Total</dt><dd>{units(order.usdc)} USDC</dd></div>
          </dl>
          {order.note && <p className="co-soft" role="status">{order.note}</p>}

          {order.status === 'paid' && (
            <>
              <p className="co-soft">It is saved to the wallet you signed in with.{order.domain ? ` We check ${order.domain.name} before buying it, then ask for the owner’s details on your dashboard.` : ''}</p>
              {order.refundable && (asking ? (
                <div className="co-two">
                  <button type="button" className="co-btn" disabled={!!busy} onClick={() => void run('refund', async () => show(await refundOrder(order.ref)))}>Yes, refund {units(order.refundUsdc)}</button>
                  <button type="button" className="co-btn" disabled={!!busy} onClick={() => setAsking(false)}>Keep my plan</button>
                </div>
              ) : <button type="button" className="co-btn" onClick={() => setAsking(true)}>Get a refund</button>)}
              {order.refundable && <p className="co-soft">You can get a refund until your site is live. A domain we have already bought can’t be refunded.</p>}
            </>
          )}
          {order.status === 'refunded' && <p className="co-soft">We send it by hand to the wallet that paid, so it can take a little while.</p>}

          {unsettled && sent && (
            <>
              <p className="co-soft">Your wallet sent it. This usually takes a few seconds, and you can close this page without losing it.</p>
              <button type="button" className="co-btn go" disabled={!!busy} onClick={() => void run('check', () => check(order.ref, sent))}>{busy === 'check' ? 'Checking…' : 'Check again'}</button>
              {asking ? (
                <>
                  <p className="co-soft">Only do this if your wallet shows the payment did not go out. Otherwise you would pay twice.</p>
                  <div className="co-two">
                    <button type="button" className="co-btn" onClick={() => { keepSent(order.ref, null); setSent(null); setAsking(false); }}>It didn’t go out</button>
                    <button type="button" className="co-btn" onClick={() => setAsking(false)}>Keep checking</button>
                  </div>
                </>
              ) : <button type="button" className="co-btn" onClick={() => setAsking(true)}>My wallet shows it failed</button>}
            </>
          )}
          {unsettled && !sent && !over && (
            <>
              <p className="co-soft">This price is yours for <strong className="ck-clock">{clock(left)}</strong>.</p>
              <button type="button" className="co-btn go" disabled={!!busy} onClick={() => void pay()}>
                {busy === 'pay' ? 'Waiting for your wallet…' : wallet.active ? `Pay ${units(order.usdc)} USDC` : 'Connect a wallet to pay'}
              </button>
              <button type="button" className="co-btn" disabled={!!busy} onClick={() => void run('cancel', async () => { await cancelOrder(order.ref); show(null); })}>Cancel and choose again</button>
            </>
          )}
          {unsettled && !sent && over && (
            <>
              <p className="co-soft">If you did not pay, nothing was taken. If you did, check for it here.</p>
              <div className="co-two">
                <button type="button" className="co-btn" disabled={!!busy} onClick={() => void run('check', () => check(order.ref, null))}>Check for my payment</button>
                <button type="button" className="co-btn go" disabled={!!busy} onClick={() => { show(null); void loadPlans(); }}>Start again</button>
              </div>
            </>
          )}
          {problem}
        </section>
      </div>
    );
  }

  const forSale = plans.plans.filter((p) => p.usd > 0);
  const plan = forSale.find((p) => p.id === planId) || forSale[0];
  const search = (e: FormEvent) => {
    e.preventDefault();
    if (!typed.trim()) return;
    void run('search', async () => { setNames(null); setDomain(null); setNames((await searchNames(typed.trim())).results); });
  };
  const next = () => run('hold', async () => {
    if (!token) {
      if (!wallet.active || !wallet.pubkey) { await onConnect(); return; }
      await signIn(wallet.active, wallet.pubkey);
      return;
    }
    show(await holdPlan(plan.id, plans.agreement!, code.trim(), plan.ownDomain ? domain : null));
  });
  const total = plan.usd + (domain ? domain.buyCents! / 100 : 0);

  return (
    <div className="co ck">
      <fieldset>
        <legend>Choose your plan</legend>
        <div className="ck-plans">
          {forSale.map((p) => (
            <label key={p.id}>
              <input type="radio" name="ck-plan" checked={p.id === plan.id} onChange={() => setPlanId(p.id)} />
              <span className="ck-plan">
                <b>{p.name}</b>
                <strong>{money(p.usd)}</strong>
                <small>One payment{p.nextUsd ? `. Goes up to ${money(p.nextUsd)} later` : ''}</small>
                {gives(p).map((g) => <em key={g}>{g}</em>)}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <section className="co-card">
        <h2>Your web address</h2>
        <p className="co-soft">Your site gets a free solquicks.com address. {plans.domains ? 'You can add your own domain now, or later.' : 'You can connect a domain you already own once your site is live.'}</p>
        {plans.domains && (
          <>
            <form className="ck-search" onSubmit={search}>
              <label htmlFor="ck-name">Find a domain</label>
              <div>
                <input id="ck-name" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="yourname.com" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={80} />
                <button type="submit" className="co-btn" disabled={!!busy || !typed.trim()}>{busy === 'search' ? 'Looking…' : 'Search'}</button>
              </div>
            </form>
            {names && (
              <ul className="ck-names" aria-label="Domains found">
                {names.map((n) => (
                  <li key={n.name}>
                    {n.sellable ? (
                      <label>
                        <input type="checkbox" checked={domain?.name === n.name} onChange={() => setDomain(domain?.name === n.name ? null : n)} />
                        <b>{n.name}</b>
                        <span>{cents(n.buyCents!)} the first year<br />{plan.renewalYears && n.founderCovers ? `Then ${plan.renewalYears} renewals included` : `Then ${cents(n.renewCents!)} a year`}</span>
                      </label>
                    ) : (
                      <p><b>{n.name}</b><span>{n.available === null ? 'Couldn’t check it' : n.available ? 'Can’t be bought here' : 'Taken'}</span></p>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {domain && (
              <ul className="ck-know">
                <li>{domain.name} belongs to you. We hold it for you, and moving it elsewhere is free.</li>
                <li>Once we buy it, it can’t be refunded.</li>
                <li>We’ll ask for your name, address, phone and email. They go to Vercel and the domain registrar, and we don’t keep them.</li>
                <li>You’ll get an email to confirm. If you don’t answer it, the domain is switched off.</li>
                <li>It may be locked for 60 days before it can move to another company.</li>
              </ul>
            )}
          </>
        )}
      </section>

      <section className="co-card">
        <h2>Finish</h2>
        <form onSubmit={(e) => { e.preventDefault(); void next(); }}>
          <label htmlFor="ck-code">Discount code, if you have one</label>
          <input id="ck-code" className="ck-input" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} autoCapitalize="characters" autoCorrect="off" spellCheck={false} maxLength={20} />
          <dl>
            <div><dt>{plan.name} plan</dt><dd>{money(plan.usd)}</dd></div>
            {domain && <div><dt>{domain.name}, first year</dt><dd>{cents(domain.buyCents!)}</dd></div>}
            <div className="ck-total"><dt>Total</dt><dd>{money(total)}</dd></div>
          </dl>
          {code.trim() && <p className="co-soft">We take your code off the plan on the next screen, before you pay.</p>}
          <label className="ck-agree">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span>I agree to the <a href={plans.agreementUrl!} target="_blank" rel="noopener noreferrer">creator agreement</a></span>
          </label>
          <button type="submit" className="co-btn go" disabled={!!busy || (!!token && !agreed)}>
            {busy === 'hold' ? 'One moment…' : token ? 'Review and pay' : wallet.active ? 'Sign in to continue' : 'Connect a wallet to continue'}
          </button>
          <p className="co-soft">You can get a refund until your site is live.</p>
          {problem}
        </form>
      </section>
    </div>
  );
}
