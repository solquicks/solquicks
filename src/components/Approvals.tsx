'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { POINTS_API } from '@/lib/config';
import { useSiteState } from '@/lib/store';
import { signIn } from '@/lib/wallet/signin';

// Domain purchases and refunds that need the owner. Not in the menu: reached
// at #approvals. The Worker checks the signed-in wallet against
// TREASURY_WALLET, so this page hiding itself is convenience, not the lock.

interface Purchase {
  id: string; name: string; state: string; price_cents: number; renewal_cents: number;
  account_wallet: string; error_code: string | null; bought_at: number | null; created_at: number;
}
interface Waiting extends Purchase {
  need: 'approve' | 'stuck' | 'not_bought' | 'confirm' | 'connect';
  confirm_by: number | null;
  plan: string | null; paid_units: number | null; site_name: string | null;
}
interface Refund { ref: string; buyer: string; usdc: number; domain: string | null }
interface Answer {
  live: boolean;
  limits: { perDay: number; monthCents: number };
  used: { today: number; monthCents: number };
  count: number;
  needs: { domains: Waiting[]; refunds: Refund[] };
  domains: Purchase[];
}

// Creators pay the registrar's renewal plus this (RENEWAL_FEE_CENTS in the Worker).
const RENEWAL_FEE_CENTS = 1000;
const REFUSED = 'not authorised';

const money = (cents: number) => '$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Exact, because the Worker only accepts the exact amount: 24800001 → 24.800001 */
const usdc = (units: number) => (units / 1e6).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 });
const short = (w: string) => w.slice(0, 4) + '…' + w.slice(-4);
const day = (ts: number) => new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const STATES: Record<string, string> = {
  waiting: 'Waiting for you', approved: 'Approved', buying: 'Being bought', bought: 'Bought', refused: 'Not bought',
  failed: 'Not bought', unknown: 'Stuck', returned: 'Not bought, refunded', cancelled: 'Cancelled',
};
/** The signature out of a Solscan, Orb or Explorer link, or typed by itself. */
const signatureIn = (s: string) => (s.match(/(?:^|[^1-9A-HJ-NP-Za-km-z])([1-9A-HJ-NP-Za-km-z]{80,90})(?![1-9A-HJ-NP-Za-km-z])/) || [])[1] || '';

async function ask<T>(path: string, token: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(POINTS_API + path, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: 'Bearer ' + token, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and refresh.');
  }
  const out = await res.json().catch(() => null);
  if (!res.ok) throw new Error((out && out.error) || 'Something went wrong. Refresh to see where it stands.');
  return out as T;
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="ap-row"><dt>{label}</dt><dd>{children}</dd></div>
);

export default function Approvals({ active, onConnect }: { active: boolean; onConnect: () => Promise<void> }) {
  const { wallet, session } = useSiteState();
  const token = session.token;
  const [data, setData] = useState<Answer | null>(null);
  const [error, setError] = useState('');
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  // The one card with an open question, so a stray tap never moves money.
  const [open, setOpen] = useState<{ key: string; what: string } | null>(null);
  const [link, setLink] = useState('');

  const load = useCallback(async () => {
    if (!token) return;
    try {
      setData(await ask<Answer>('/api/domains/admin', token));
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }, [token]);

  useEffect(() => {
    // Whatever one wallet was shown is not left up for the next.
    setData(null); setError(''); setSaid(''); setOpen(null);
  }, [token]);
  useEffect(() => {
    if (active) void load();
  }, [active, load]);

  const act = async (path: string, body: unknown, done: string) => {
    if (!token || busy) return;
    setBusy(true); setError(''); setSaid('');
    let failed = '';
    try {
      await ask(path, token, body);
      setSaid(done); setOpen(null); setLink('');
    } catch (e) {
      failed = (e as Error).message;
    }
    // Read again either way: after an error, what is on screen may be old.
    await load();
    if (failed) setError(failed);
    setBusy(false);
  };

  const signInNow = async () => {
    if (!wallet.active || !wallet.pubkey) return onConnect();
    try {
      await signIn(wallet.active, wallet.pubkey);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setSaid('Wallet copied.');
    } catch {
      setSaid('Could not copy. The full wallet is ' + text);
    }
  };

  const pick = (key: string, what: string) => { setOpen({ key, what }); setLink(''); setError(''); setSaid(''); };
  const isOpen = (key: string, what: string) => open?.key === key && open.what === what;
  const confirm = (question: string, yes: string, go: () => void) => (
    <div className="ap-ask">
      <p>{question}</p>
      <div className="ap-btns">
        <button type="button" className="go" disabled={busy} onClick={go}>{yes}</button>
        <button type="button" disabled={busy} onClick={() => setOpen(null)}>Go back</button>
      </div>
    </div>
  );

  const approve = (p: Waiting, label: string, main = true) => (
    <button type="button" className={main ? 'go' : ''} disabled={busy} onClick={() => void act('/api/domains/admin/approve',
      { id: p.id, name: p.name, priceCents: p.price_cents }, p.name + ' is approved for 24 hours.')}>{label}</button>
  );
  const sendBack = (p: Waiting) => confirm(
    `Cancel ${p.name} and owe the creator ${money(p.price_cents)}? Their plan stays.`, 'Yes, send it back',
    () => void act('/api/domains/admin/return', { id: p.id }, `${p.name} is cancelled. The money to send is listed below.`));

  const domainCard = (p: Waiting) => {
    if (p.need === 'stuck') {
      return (
        <li key={p.id} className="ap-card">
          <span className="ap-tag stuck">Stuck</span>
          <h2>{p.name}</h2>
          <p className="ap-sub">We don&apos;t know if this was bought. Look for it in Vercel, then tell us what you see.</p>
          {isOpen(p.id, 'bought') ? confirm(`You can see ${p.name} in our Vercel account?`, 'Yes, it is there',
            () => void act('/api/domains/admin/close', { id: p.id, as: 'bought' }, p.name + ' is marked as bought.'))
            : isOpen(p.id, 'failed') ? confirm(`${p.name} is not in Vercel, and its order there did not go through?`, 'Yes, not bought',
              () => void act('/api/domains/admin/close', { id: p.id, as: 'failed' }, p.name + ' is marked as not bought.'))
              : (
                <div className="ap-btns">
                  <button type="button" disabled={busy} onClick={() => pick(p.id, 'bought')}>It was bought</button>
                  <button type="button" disabled={busy} onClick={() => pick(p.id, 'failed')}>It wasn&apos;t bought</button>
                </div>
              )}
        </li>
      );
    }
    if (p.need === 'confirm' || p.need === 'connect') {
      return (
        <li key={p.id} className="ap-card">
          <span className="ap-tag stuck">{p.need === 'confirm' ? 'Email not confirmed' : 'Not connected'}</span>
          <h2>{p.name}</h2>
          <p className="ap-sub">
            {p.need === 'confirm'
              ? `${p.site_name || 'The creator'} has until ${p.confirm_by ? day(p.confirm_by) : 'soon'} to answer the registrar's email, or the domain stops working. Ask them to look for it.`
              : `It was bought over a day ago and doesn't open ${p.site_name || 'the site'} yet. Check it in Vercel. We keep trying.`}
          </p>
        </li>
      );
    }
    const not = p.need === 'not_bought';
    return (
      <li key={p.id} className="ap-card">
        <span className={'ap-tag ' + (not ? 'stuck' : 'approve')}>{not ? 'Not bought' : 'Approve a name'}</span>
        <h2>{p.name}</h2>
        {not && <p className="ap-sub">{p.error_code === 'name_taken' ? 'The name went to somebody else before it could be bought.' : 'The purchase did not go through.'}</p>}
        <dl>
          <Row label="Cost now">{money(p.price_cents)}</Row>
          <Row label="Creator pays each year after">{money(p.renewal_cents + RENEWAL_FEE_CENTS)}</Row>
          <Row label="Creator">{p.site_name || short(p.account_wallet)}{p.plan ? `, ${p.plan[0].toUpperCase() + p.plan.slice(1)} plan` : ''}</Row>
          {p.paid_units !== null && <Row label="Already paid you">${usdc(p.paid_units)}</Row>}
        </dl>
        {isOpen(p.id, 'back') ? sendBack(p) : (
          <div className="ap-btns">
            {/* Only a refused one can be tried again: the Worker turns away the rest. */}
            {!not ? approve(p, 'Approve ' + money(p.price_cents)) : p.state === 'refused' && p.error_code !== 'name_taken' ? approve(p, 'Try again', false) : null}
            <button type="button" disabled={busy} onClick={() => pick(p.id, 'back')}>Send {money(p.price_cents)} back</button>
          </div>
        )}
        {!not && <p className="ap-sub">Your approval lasts 24 hours. The creator then enters their contact details and it&apos;s bought.</p>}
      </li>
    );
  };

  const refundCard = (r: Refund) => {
    const sig = signatureIn(link);
    return (
      <li key={r.ref} className="ap-card">
        <span className="ap-tag money">Money to send back</span>
        <h2>${usdc(r.usdc)} to <span title={r.buyer}>{short(r.buyer)}</span></h2>
        <p className="ap-sub">{r.domain ? `${r.domain} was not bought.` : 'Their plan was refunded.'} Send exactly {usdc(r.usdc)} USDC from your Seeker wallet.</p>
        {isOpen(r.ref, 'sent') ? (
          <form className="ap-ask" onSubmit={(e) => {
            e.preventDefault();
            if (sig) void act('/api/admin/refunds/returned', { ref: r.ref, signature: sig }, 'Payment found. That refund is done.');
          }}>
            <label htmlFor={'ap-' + r.ref}>Paste the transaction link</label>
            <input id={'ap-' + r.ref} value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://solscan.io/tx/…" autoComplete="off" autoCapitalize="none" spellCheck={false} />
            {link.trim() && !sig && <p className="ap-sub">That is not a transaction link yet.</p>}
            <div className="ap-btns">
              <button type="submit" className="go" disabled={busy || !sig}>{busy ? 'Checking…' : 'Check the payment'}</button>
              <button type="button" disabled={busy} onClick={() => setOpen(null)}>Go back</button>
            </div>
          </form>
        ) : (
          <div className="ap-btns">
            <button type="button" onClick={() => void copy(r.buyer)}>Copy the wallet</button>
            <button type="button" disabled={busy} onClick={() => pick(r.ref, 'sent')}>I&apos;ve sent it</button>
          </div>
        )}
      </li>
    );
  };

  const n = data?.count ?? 0;
  const recent = data ? data.domains.filter((p) => !data.needs.domains.some((x) => x.id === p.id)).slice(0, 10) : [];

  return (
    <div className="ap">
      <h1>{!data ? 'Approvals' : n === 0 ? 'Nothing needs you' : n === 1 ? '1 thing needs you' : n + ' things need you'}</h1>
      <p className="ap-sub">Only your Seeker wallet can open this page.</p>
      {data && !data.live && <p className="ap-sub">Domain buying is switched off, so nothing can be bought yet.</p>}

      {(!token || error === REFUSED) && (
        <button type="button" className="fi-buy" onClick={() => void signInNow()}>{!wallet.pubkey ? 'Connect a wallet' : token ? 'Sign in again' : 'Sign in'}</button>
      )}
      <p className="ap-said" role="status">{said}</p>
      {error && <p className="ap-err" role="alert">{error === REFUSED ? 'This wallet can’t open this page. Switch to your Seeker wallet.' : error}</p>}
      {token && !data && !error && <p className="ap-sub">Loading…</p>}

      {data && (
        <>
          {n > 0 && <ul className="ap-list">{data.needs.domains.map(domainCard)}{data.needs.refunds.map(refundCard)}</ul>}
          <section className="ap-card">
            <h3>Spending limits</h3>
            <dl>
              <Row label="Bought today">{data.used.today} of {data.limits.perDay}</Row>
              <Row label="Spent in the last 30 days">{money(data.used.monthCents)} of {money(data.limits.monthCents)}</Row>
            </dl>
          </section>
          {recent.length > 0 && (
            <section className="ap-card">
              <h3>Recent</h3>
              <ul className="ap-recent">
                {recent.map((p) => <li key={p.id}><span>{p.name}</span><span>{STATES[p.state] || p.state} {day(p.bought_at || p.created_at)}</span></li>)}
              </ul>
            </section>
          )}
          <button type="button" className="ap-again" disabled={busy} onClick={() => { setSaid(''); void load(); }}>Refresh</button>
        </>
      )}
    </div>
  );
}
