'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import BuyWithCard from '@/components/BuyWithCard';
import { clearSession, refreshPlayer } from '@/lib/api';
import { POINTS_API } from '@/lib/config';
import { errorText, payOrder, USDC_MINT } from '@/lib/send';
import { siteKnown, siteParam, withSite } from '@/lib/site';
import { rpc, signatureOutcome } from '@/lib/solana';
import { getState, useSiteState } from '@/lib/store';

// Book The Fox, ported from the old page with the same ids and classes: the
// rate card (services, the ad space, reference lookup), slot picking, the
// booking form, the basket, bundles (book now or as you go, redeeming a
// credit), the ad slot and its artwork, and the Solana Pay screen (QR or the
// connected wallet, USDC only). Usable signed out until something is held.

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;

// Signatures this page has sent, outside the component so a re-render cannot
// drop one. Backs up sessionStorage, which throws when storage is off.
const sentHere: Record<string, { sig: string; validUntil?: number }> = {};

const CART_KEY = 'sq.book.cart';
const PAY_GRACE_MS = 5 * 60000;
const SIGN_IN_FIRST = 'Connect your wallet first — it keeps this booking tied to you. Then press the button again.';

const BRIEF_PROMPTS: Record<string, string> = {
  space: 'Guest handles, the account to co-host from, the topic, and anything to steer clear of.',
  podcast: 'Guest handles, the topic, links I should read first, and anything to steer clear of.',
  stream: 'What we are streaming, which account it runs from, and anything to steer clear of.',
  custom: 'What you want made, any references, and when you need it.',
  consult: 'Your timezone and a few times that suit you, plus what you are building, ' + 'where you are stuck, and links I should look at before we talk.',
};

const DAY_LONG: Intl.DateTimeFormatOptions = {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
};
const TIME: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit' };
const WHEN_LONG: Intl.DateTimeFormatOptions = {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  hour: 'numeric',
  minute: '2-digit',
};
const WHEN_SHORT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
};
const WHEN_WEEKDAY: Intl.DateTimeFormatOptions = {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
};
const DAY_SHORT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
};

const when = (ts: number, o: Intl.DateTimeFormatOptions) => new Date(ts).toLocaleString(undefined, o);
const day = (ts: number, o: Intl.DateTimeFormatOptions) => new Date(ts).toLocaleDateString(undefined, o);
const val = (id: string) => (((document.getElementById(id) as HTMLInputElement | null)?.value as string) || '').trim();

/** Whole dollars read as whole dollars; anything with cents keeps both. */
function money(n: Any): string {
  const v = Number(n) || 0;
  return v % 1 === 0 ? v.toLocaleString() : v.toFixed(2);
}

function scrollTo(id: string) {
  setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
}

function authInit(): RequestInit {
  const token = getState().session.token;
  return token ? { headers: { Authorization: 'Bearer ' + token } } : {};
}

class SignInError extends Error {
  signIn = true;
}

/**
 * Holding a time, a run or a bundle, and acting on one you own, needs a
 * signed-in wallet. On "sign in first" this opens the wallet sheet and says what to do.
 */
async function bookingApi(path: string, body: unknown, onConnect: () => void): Promise<Any> {
  const token = getState().session.token;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) headers.Authorization = 'Bearer ' + token;
  const init: RequestInit = body === undefined ? { headers } : { method: 'POST', headers, body: JSON.stringify(body) };
  const res = await fetch(POINTS_API + path, init);
  let d: Any;
  try {
    d = await res.json();
  } catch {
    d = { error: 'Something went wrong — try again.' };
  }
  if ((res.status === 401 || res.status === 403) && d && d.signIn) {
    if (res.status === 401) clearSession();
    try {
      onConnect();
    } catch {
      /* no sheet */
    }
    throw new SignInError(res.status === 401 ? SIGN_IN_FIRST : d.error);
  }
  return d;
}

function friendlyTxError(e: unknown): string {
  const m = errorText(e);
  if (/reject|denied|cancell?ed|User rejected/i.test(m)) return 'You cancelled that in your wallet — nothing was charged.';
  if (/insufficient|0x1\b/i.test(m)) return 'Not enough SOL in that wallet to cover the booking plus network fees.';
  if (/blockhash|expired/i.test(m)) return 'That took too long and the transaction expired, so nothing was charged — try again.';
  if (/timed out|timeout/i.test(m)) return 'That took too long to confirm. If the payment did land, pressing try again confirms that one rather than sending another.';
  if (/already used|already/i.test(m)) return m;
  if (/not found yet/i.test(m)) return 'Payment sent, but the network has not caught up. Give it a moment and press try again — that confirms the payment you already sent, it does not send another.';
  return m || 'The payment did not go through.';
}

// ── the basket ──

interface CartItem {
  kind: 'booking' | 'banner';
  ref: string;
  total: number;
  holdUntil?: number;
  label: string;
}

function cartRead(): CartItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw.filter((i) => i && i.ref && (!i.holdUntil || i.holdUntil > Date.now()));
  } catch {
    return [];
  }
}
function cartSave(items: CartItem[]) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items.slice(0, 12)));
  } catch {
    /* ignore */
  }
}
const cartTotal = (items: CartItem[]) => Math.round(items.reduce((s, i) => s + Number(i.total || 0), 0) * 100) / 100;
function lastDetails(): { name?: string; contact?: string } {
  try {
    return JSON.parse(localStorage.getItem('sq.book.who') || '{}') || {};
  } catch {
    return {};
  }
}
function rememberDetails(name: string, contact: string) {
  try {
    localStorage.setItem('sq.book.who', JSON.stringify({ name, contact }));
  } catch {
    /* ignore */
  }
}

// ── small pieces ──

interface Msg {
  cls: string;
  text: React.ReactNode;
}
const NO_MSG: Msg = { cls: 'bk-msg', text: '' };
const bad = (text: React.ReactNode): Msg => ({ cls: 'bk-msg bad', text });

function Back({ onClick, label = '← All services' }: { onClick: () => void; label?: string }) {
  return (
    <button className="bk-back" onClick={onClick}>
      {label}
    </button>
  );
}

type Slot = { starts: number; rush?: boolean; confirm?: boolean };

function groupByDay(slots: Slot[]) {
  const days: { when: number; items: Slot[] }[] = [];
  const seen: Record<string, Slot[]> = {};
  for (const s of slots) {
    const key = new Date(s.starts).toDateString();
    if (!seen[key]) {
      seen[key] = [];
      days.push({ when: s.starts, items: seen[key] });
    }
    seen[key].push(s);
  }
  return days;
}

function BriefBox({ refId, prompt, onConnect }: { refId: string; prompt: string; onConnect: () => void }) {
  const [msg, setMsg] = useState<Msg>(NO_MSG);
  const [state, setStateB] = useState<'idle' | 'sending' | 'sent'>('idle');
  const send = async () => {
    setMsg(NO_MSG);
    const details = val('bk-brief-after');
    if (!details) {
      setMsg(bad('Nothing to send yet.'));
      return;
    }
    setStateB('sending');
    try {
      const d = await bookingApi('/api/booking/brief', { ref: refId, details }, onConnect);
      if (d.error) throw new Error(d.error);
      setMsg({ cls: 'bk-msg good', text: 'Got it — thank you.' });
      setStateB('sent');
    } catch (e) {
      setMsg(bad(((e as Error).message || 'That did not send.') + ' Your booking is safe either way.'));
      setStateB('idle');
    }
  };
  return (
    <div className="bk-brief-box">
      <label htmlFor="bk-brief-after">One more thing, while you are here</label>
      <div className="bk-hint">{prompt}</div>
      <textarea id="bk-brief-after" rows={4}></textarea>
      <button className="bk-go" id="bk-brief-send" onClick={send} disabled={state !== 'idle'}>
        {state === 'sending' ? 'Sending…' : state === 'sent' ? 'Sent ✓' : 'Send these details'}
      </button>
      <div className={msg.cls} id="bk-brief-msg">
        {msg.text}
      </div>
    </div>
  );
}

function Receipt({ sig, label = 'View receipt' }: { sig?: string; label?: string }) {
  if (!sig) return null;
  return (
    <>
      {' '}
      <a href={'https://solscan.io/tx/' + encodeURIComponent(sig)} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    </>
  );
}

// ── Solana Pay ──

/** A basket line that was paid for but could not be honoured. */
interface RefundedLine {
  kind: string;
  ref: string;
  what: string;
  startsAt?: number | null;
}

interface PayCtx {
  d: Any;
  kind: 'booking' | 'ad' | 'cart' | 'bundle' | 'points';
  title: string;
  /** `extra.refunded` lists basket lines the payment could not be honoured for. */
  onPaid: (sig?: string, extra?: { refunded?: RefundedLine[] }) => void;
}

let qrLoading: Promise<void> | null = null;
function loadQrLib(): Promise<void> {
  if ((window as Any).qrcode) return Promise.resolve();
  if (qrLoading) return qrLoading;
  qrLoading = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    // Same origin, with the hash kept: a QR that encodes a different address is a stolen payment.
    s.src = '/vendor/qrcode-generator-1.4.4.js';
    s.integrity = 'sha384-8FWZA6BGMXhsfO+BLtrJK0We6gg5o1JyO8xQm6peWDEUs17ACA5ziE/NIAkl9z2k';
    s.onload = () => resolve();
    s.onerror = () => {
      qrLoading = null;
      reject(new Error('qr'));
    };
    document.head.appendChild(s);
  });
  return qrLoading;
}

// Which stored order a QR is for. Points top-ups are deliberately absent:
// they always pay our own treasury, so there is never a share to split out
// and the plain link does the job.
const PAY_KIND: Record<string, string> = {
  booking: 'booking', ad: 'banner', cart: 'cart', bundle: 'bundle',
};

/**
 * The address a phone is pointed at.
 *
 * A plain `solana:<address>?amount=` link can only ever pay ONE address, so
 * an order whose price is split with us points at the worker instead and the
 * worker builds the transaction — one scan, one approval, both sides paid.
 *
 * An order with no split keeps the plain link. It is understood by every
 * wallet, needs nothing of ours to be reachable at the moment somebody
 * scans it, and an order quoted before any of this existed has to keep
 * working exactly as it did.
 */
export function solanaPayUrl(d: Any, label: string, message: string, kind?: string): string {
  const split = d.feeTo && d.feeUsdc > 0;
  const route = kind && PAY_KIND[kind];
  if (split && route && d.ref) {
    // Not percent-encoded: the Solana Pay spec says to encode the link only
    // when it carries a query string, and ours is a plain path. Encoding it
    // anyway gave wallets that read the spec strictly a different address.
    return 'solana:' + POINTS_API + '/api/pay/' + route + '/' + d.ref;
  }
  return (
    'solana:' +
    d.payTo +
    '?amount=' +
    d.usdc / Math.pow(10, 6) +
    '&spl-token=' +
    USDC_MINT +
    '&reference=' +
    d.reference +
    '&label=' +
    encodeURIComponent(label) +
    '&message=' +
    encodeURIComponent(message)
  );
}

function Payment({ ctx, onBack, onConnect }: { ctx: PayCtx; onBack: () => void; onConnect: () => Promise<void> }) {
  const { d, kind, title } = ctx;
  const deadline = useRef(Date.now() + (d.holdUntil ? d.holdUntil - (d.serverNow || Date.now()) : 20 * 60000));
  const [left, setLeft] = useState(deadline.current - Date.now());
  const [status, setStatus] = useState<{ cls: string; text: string } | null>(null);
  const [ended, setEnded] = useState(false);
  const [btn, setBtn] = useState<{ text: string; disabled: boolean } | null>(null);
  const [msg, setMsg] = useState<Msg>(NO_MSG);
  const [qr, setQr] = useState<{ html?: string; failed?: boolean }>({});
  const paying = useRef(false);
  const stopped = useRef(false);
  const timers = useRef<ReturnType<typeof setInterval>[]>([]);

  const usd = Number(d.totalUsd !== undefined ? d.totalUsd : d.quote && d.quote.total);
  const amount = (d.usdc / Math.pow(10, 6)).toFixed(2) + ' USDC';
  const url = solanaPayUrl(d, 'solquicks', title, kind);

  const stop = useCallback(() => {
    stopped.current = true;
    timers.current.forEach(clearInterval);
    timers.current = [];
  }, []);

  // The hold is over: stop anyone paying for it, unless they already are.
  const endHold = useCallback(
    (withStatus = true) => {
      setEnded(true);
      if (paying.current) return;
      setBtn({ text: 'Hold ended', disabled: true });
      if (withStatus)
        setStatus({
          cls: 'ended',
          text: "This hold has ended, so please don't pay now. If you already paid, it is still matched to " + d.ref + ' on its own.',
        });
    },
    [d.ref],
  );

  useEffect(() => {
    let live = true;
    loadQrLib()
      .then(() => {
        if (!live) return;
        const q = (window as Any).qrcode(0, 'M');
        q.addData(url);
        q.make();
        setQr({ html: q.createImgTag(4, 0) });
      })
      .catch(() => live && setQr({ failed: true }));
    return () => {
      live = false;
    };
  }, [url]);

  useEffect(() => {
    stopped.current = false;
    if (kind === 'points') return;
    const endpoint = kind === 'ad' ? '/api/banner/watch' : kind === 'cart' ? '/api/cart/watch' : kind === 'bundle' ? '/api/bundle/watch' : '/api/booking/watch';
    const tick = () => {
      const l = Math.max(0, deadline.current - Date.now());
      setLeft(l);
      if (l === 0) endHold();
    };
    tick();
    timers.current.push(setInterval(tick, 1000));
    timers.current.push(
      setInterval(async () => {
        if (Date.now() > deadline.current + PAY_GRACE_MS) {
          stop();
          return;
        }
        try {
          const res = await fetch(POINTS_API + endpoint + '?ref=' + encodeURIComponent(d.ref));
          const r = await res.json();
          if (stopped.current) return;
          if (r.status === 'paid') {
            stop();
            setStatus({ cls: 'done', text: 'Payment received' });
            setTimeout(() => ctx.onPaid(r.signature), 700);
          } else if (r.status === 'refund') {
            stop();
            endHold(false);
            setStatus({
              cls: 'ended',
              text: 'Your payment arrived after the hold ended, and that time had been taken. It is recorded against ' + d.ref + ' and will be refunded.',
            });
          }
        } catch {
          /* keep waiting */
        }
      }, 2000),
    );
    return stop;
  }, [ctx, d.ref, endHold, kind, stop]);

  // One payment per reference, however many times "Try again" is pressed.
  // sendUsdc used to run on every click and the first signature was thrown
  // away, so any failure AFTER the money left — a 500 from confirm, a network
  // that had not caught up, the basket's missing confirm route — became a
  // second identical payment, of which only one was ever recorded. The page
  // even promised "you will not be charged twice" while doing exactly that.
  // Kept in sessionStorage so a reload mid-payment cannot lose it either.
  // What was sent, so a retry never pays twice. sessionStorage survives a
  // reload; `sentHere` is the fallback for when it throws, which it does in
  // some private modes and whenever storage is switched off. Losing the
  // signature is not a small failure — the retry would send a second payment
  // — so the in-page copy is written first and read as the authority.
  const sentKey = (ref: string) => 'fox.sent.' + ref;
  const rememberSent = (ref: string, sig: string, validUntil?: number) => {
    sentHere[sentKey(ref)] = { sig, validUntil };
    try { sessionStorage.setItem(sentKey(ref), JSON.stringify({ sig, validUntil })); } catch { /* storage off */ }
  };
  const alreadySent = (ref: string): { sig: string; validUntil?: number } | null => {
    const here = sentHere[sentKey(ref)];
    if (here) return here;
    try {
      const raw = sessionStorage.getItem(sentKey(ref));
      if (!raw) return null;
      const v = JSON.parse(raw);
      return v && typeof v.sig === 'string' ? v : null;
    } catch { return null; }
  };
  const forgetSent = (ref: string) => {
    delete sentHere[sentKey(ref)];
    try { sessionStorage.removeItem(sentKey(ref)); } catch { /* storage off */ }
  };

  const payWithWallet = async () => {
    setMsg(NO_MSG);
    if (Date.now() >= deadline.current) {
      endHold();
      return;
    }
    if (!getState().wallet.pubkey) {
      setMsg({ cls: 'bk-msg', text: 'Connect your wallet…' });
      await onConnect();
      if (!getState().wallet.pubkey) {
        setMsg(bad('No wallet connected. You can still scan the QR with your phone.'));
        return;
      }
    }
    setBtn({ text: 'Check your wallet…', disabled: true });
    paying.current = true;
    try {
      // A payment already sent for this reference is never simply repeated.
      // What became of it decides what happens: guessing is what charges
      // somebody twice, or strands them unable to pay at all.
      const send = async (): Promise<string> => {
        try {
          // One signature either way: payOrder splits the quoted total when
          // the worker gave terms for it, and pays the whole thing to payTo
          // when it did not. The customer is charged the same price.
          const fresh = await payOrder(d);
          rememberSent(d.ref, fresh);
          setBtn({ text: 'Confirming…', disabled: true });
          return fresh;
        } catch (e) {
          // A send that throws after broadcasting still carries its signature,
          // and the height past which it can no longer be accepted.
          const sent = (e as Any)?.sentSignature;
          if (sent) rememberSent(d.ref, sent, (e as Any)?.sentValidUntil);
          else forgetSent(d.ref);
          throw e;
        }
      };

      const kept = alreadySent(d.ref);
      let sig: string;
      if (kept) {
        setBtn({ text: 'Checking the payment you already sent…', disabled: true });
        const outcome = await signatureOutcome(rpc(), kept.sig, kept.validUntil);
        if (outcome === 'landed') {
          sig = kept.sig;
          setBtn({ text: 'Confirming the payment you already sent…', disabled: true });
        } else if (outcome === 'unknown') {
          // Neither on chain nor provably gone. Sending now is how a customer
          // gets charged twice, so nothing is sent.
          throw new Error('Still checking whether your payment went through. Nothing further has been sent — give it a moment and press try again.');
        } else {
          // 'failed' or 'missing': that payment went nowhere and never will,
          // so a new one is safe — and is the only way off this order.
          forgetSent(d.ref);
          sig = await send();
        }
      } else {
        sig = await send();
      }
      const endpoint =
        kind === 'ad' ? '/api/banner/confirm'
          : kind === 'bundle' ? '/api/bundle/confirm'
          : kind === 'points' ? '/api/points/confirm'
          // A basket used to fall through to /api/booking/confirm, which 404s
          // on a cart reference — after the money had gone.
          : kind === 'cart' ? '/api/cart/confirm'
          : '/api/booking/confirm';
      const token = getState().session.token;
      const res = await fetch(POINTS_API + endpoint, {
        method: 'POST',
        headers: token
          ? {
              'Content-Type': 'application/json',
              Authorization: 'Bearer ' + token,
            }
          : { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ref: d.ref, signature: sig }),
      });
      const r = await res.json();
      if (r.refund) {
        forgetSent(d.ref);
        stop();
        endHold(false);
        setStatus({ cls: 'ended', text: r.error });
        return;
      }
      if (r.error) throw new Error(r.error);
      if (r.pending) {
        setBtn({ text: 'Payment received — finishing up…', disabled: true });
        return;
      }
      stop();
      forgetSent(d.ref);
      ctx.onPaid(sig, { refunded: Array.isArray(r.refunded) ? r.refunded : [] });
    } catch (e) {
      setMsg(
        bad(
          <>
            {friendlyTxError(e)}
            <br />
            Reference <strong>{d.ref}</strong>. If the money left your wallet, this page will pick it up on its own — leave it open a moment.
          </>,
        ),
      );
      paying.current = false;
      setBtn({ text: 'Try again', disabled: false });
      if (Date.now() >= deadline.current) endHold();
    }
  };

  const q = d.quote;
  const m = Math.floor(left / 60000);
  const s = Math.floor(left / 1000) % 60;
  return (
    <div className="bk-flow house">
      <Back onClick={onBack} />
      <div className="bk-step">Pay · reference {d.ref}</div>
      {q && (q.rushPct || q.discountPct) ? (
        <div className="bk-quote">
          <div className="bk-line">
            <span>{title}</span>
            <span className="num">${q.base.toLocaleString()}</span>
          </div>
          {q.rushPct ? (
            <div className="bk-line">
              <span className="bk-add">Rush booking (+{q.rushPct}%)</span>
              <span className="num bk-add">+${(Math.round(q.base * q.rushPct) / 100).toFixed(2)}</span>
            </div>
          ) : null}
          {q.discountPct ? (
            <div className="bk-line">
              <span className="bk-save">Moon Ranger holder (−{q.discountPct}%)</span>
              <span className="num bk-save">
                −$
                {((q.base * (1 + q.rushPct / 100) * q.discountPct) / 100).toFixed(2)}
              </span>
            </div>
          ) : null}
          <div className="bk-line total">
            <span>Total</span>
            <span className="num">${usd.toFixed(2)}</span>
          </div>
        </div>
      ) : null}
      <div className="pay-grid">
        {qr.html ? (
          <div className={'pay-qr' + (ended ? ' ended' : '')} id="pay-qr" dangerouslySetInnerHTML={{ __html: qr.html }} />
        ) : (
          <div className={'pay-qr loading' + (ended ? ' ended' : '')} id="pay-qr">
            {qr.failed ? 'QR unavailable — use the button below' : 'Making QR…'}
          </div>
        )}
        <div>
          <div className="pay-amount">{amount}</div>
          <div className="pay-usd">
            ${usd.toFixed(2)} · {title}
          </div>
          <div className="pay-note">Paid in USDC — what the invoice says is what you send. Scan with any Solana wallet, or pay in this browser.</div>
          <div className="pay-link">{d.payTo}</div>
        </div>
      </div>
      <div className={'pay-status' + (status ? ' ' + status.cls : '')} id="pay-status">
        <span className="pay-dot"></span>
        <span id="pay-status-text">{status ? status.text : 'Waiting for payment…'}</span>
        {!status && kind !== 'points' && (
          <span className="pay-clock" id="pay-clock">
            {'held ' + m + ':' + String(s).padStart(2, '0')}
          </span>
        )}
        {!status && kind === 'points' && <span className="pay-clock" id="pay-clock"></span>}
      </div>
      <div className="pay-or">or</div>
      <button className={'bk-go' + (btn && btn.text === 'Hold ended' ? ' ended' : '')} id="pay-wallet" onClick={payWithWallet} disabled={!!btn && btn.disabled}>
        {btn ? btn.text : 'Pay ' + amount + ' with connected wallet'}
      </button>
      <div className={msg.cls} id="pay-msg">
        {msg.text}
      </div>
      {/* Points are not bought with a card here; everything else is paid in USDC. */}
      {kind !== 'points' && !status && !ended && (
        <BuyWithCard back="book" onConnect={onConnect} amountUsd={usd} label="Need USDC? Buy it with a card" />
      )}
      <p className="bk-policy">
        If you pay and this page closes, the payment is still found — keep your reference <strong>{d.ref}</strong>.
      </p>
    </div>
  );
}

// ── the screens the flow can show ──

type Screen =
  | { k: 'text'; text: string }
  | { k: 'slots'; type: Any; slots: Any[] | null; failed?: boolean }
  | { k: 'form'; type: Any; startsAt: number | null }
  | { k: 'pay'; ctx: PayCtx }
  | { k: 'booked'; d: Any; enquiry: boolean; sig?: string }
  | { k: 'cart' }
  | { k: 'cart-done'; d: Any; sig?: string; refunded?: RefundedLine[] }
  | { k: 'found'; d: Any; ref: string }
  | {
      k: 'pack';
      bundle: Any;
      mode: 'now' | 'later' | null;
      slots: number[];
      open: Any[] | null;
      failed?: boolean;
      form: boolean;
    }
  | { k: 'pack-done'; d: Any; sig?: string }
  | { k: 'bundle'; d: Any }
  | { k: 'bundle-error'; text: string }
  | { k: 'redeem'; ref: string; slots: Any[] | null; failed?: boolean }
  | { k: 'session-done'; d: Any; ref: string }
  | { k: 'ad' }
  | { k: 'ad-art'; ref: string; sig?: string }
  | { k: 'ad-sent'; ref: string }
  | { k: 'points-done'; d: Any; sig?: string };

export default function Book({
  active,
  onConnect,
  incoming,
  onIncomingTaken,
  onSwitch,
}: {
  active: boolean;
  onConnect: () => Promise<void>;
  incoming?: Any;
  onIncomingTaken?: () => void;
  onSwitch?: (tab: string) => void;
}) {
  const { session } = useSiteState();
  const [types, setTypes] = useState<Any>(null);
  const [typesFailed, setTypesFailed] = useState(false);
  const [packs, setPacks] = useState<Any>(null);
  const [packsFailed, setPacksFailed] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [screen, setScreen] = useState<Screen | null>(null);
  const [findMsg, setFindMsg] = useState<Msg>(NO_MSG);
  const [msg, setMsg] = useState<Msg>(NO_MSG);
  const [busy, setBusy] = useState<string | null>(null);
  const [ad, setAd] = useState<{ data: Any; weeks: number } | null>(null);
  const [pickedSlot, setPickedSlot] = useState<number | null>(null);
  const connect = useCallback(() => void onConnect(), [onConnect]);

  const go = useCallback((s: Screen | null, scroll: string | null = 'bk-flow') => {
    setScreen(s);
    setMsg(NO_MSG);
    setBusy(null);
    if (scroll) scrollTo(scroll);
  }, []);

  const paintCart = useCallback(() => setCart(cartRead()), []);
  const cartWrite = useCallback((items: CartItem[]) => {
    cartSave(items);
    setCart(cartRead());
  }, []);

  // Loads the rate card and bundles the first time the tab opens; the basket every time.
  useEffect(() => {
    if (!active) return;
    paintCart();
    if (!types) {
      void (async () => {
        await siteKnown();
        try {
          const res = await fetch(POINTS_API + '/api/booking/types' + siteParam('?'), authInit());
          if (!res.ok) return;
          const d = await res.json();
          // A rate card that would not draw reads as one that did not load (as on the old page).
          if (!d || !Array.isArray(d.types) || !d.policy || !d.types.every((t: Any) => Array.isArray(t.includes))) throw new Error('bad rate card');
          setTypes(d);
        } catch {
          setTypesFailed(true);
        }
      })();
    }
    if (!packs && !packsFailed) {
      void siteKnown()
        // Bundles are this site's own sessions. The Worker refuses to sell them
        // on a creator's page, so they are not offered there either.
        .then((creator) => (creator ? { bundles: [] } : fetch(POINTS_API + '/api/bundle/types', authInit()).then((r) => r.json())))
        .then((d) => {
          if (d.error) throw new Error(d.error);
          setPacks(d);
        })
        .catch(() => setPacksFailed(true));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const back = useCallback(() => {
    setPickedSlot(null);
    paintCart();
    go(null, 'bk-list');
  }, [go, paintCart]);

  // A Fox Points top-up from the Store, paid on this tab's payment screen.
  useEffect(() => {
    if (!incoming) return;
    const d = incoming;
    onIncomingTaken?.();
    go(
      {
        k: 'pay',
        ctx: {
          d,
          kind: 'points',
          title: d.points.toLocaleString() + ' Fox Points',
          onPaid: (sig) => {
            go({ k: 'points-done', d, sig }, null);
            void refreshPlayer();
          },
        },
      },
      null,
    );
  }, [incoming, onIncomingTaken, go]);

  // ── single services ──

  const startBooking = async (t: Any) => {
    setPickedSlot(null);
    if (t.mode !== 'slot') {
      go({ k: 'form', type: t, startsAt: null });
      return;
    }
    go({ k: 'slots', type: t, slots: null }, null);
    try {
      const res = await fetch(POINTS_API + '/api/booking/slots?type=' + t.id + siteParam('&'));
      const d = await res.json();
      setScreen({ k: 'slots', type: t, slots: d.slots || [] });
    } catch {
      setScreen({ k: 'slots', type: t, slots: null, failed: true });
    }
    scrollTo('bk-flow');
  };

  const submitBooking = async (t: Any, startsAt: number | null, toBasket: boolean) => {
    setMsg(NO_MSG);
    const name = val('bk-name');
    const contact = val('bk-contact');
    const brief = val('bk-brief');
    if (!name || !contact) {
      setMsg(bad('I need a name and a way to reach you.'));
      return;
    }
    setBusy(toBasket ? 'bk-add' : 'bk-submit');
    try {
      const d = await bookingApi('/api/booking/hold', withSite({ type: t.id, startsAt, name, contact, brief }), connect);
      if (d.error) throw new Error(d.error);
      if (t.mode === 'enquiry') {
        go({ k: 'booked', d, enquiry: true }, null);
        return;
      }
      if (toBasket) {
        rememberDetails(name, contact);
        const items = cartRead();
        if (!items.some((i) => i.ref === d.ref))
          cartWrite(
            items.concat({
              kind: 'booking',
              ref: d.ref,
              total: d.quote.total,
              holdUntil: d.holdUntil,
              label: t.name + (d.startsAt ? ' · ' + when(d.startsAt, WHEN_SHORT) : ''),
            }),
          );
        back();
        return;
      }
      go({
        k: 'pay',
        ctx: {
          d,
          kind: 'booking',
          title: t.name,
          onPaid: (sig) => go({ k: 'booked', d, enquiry: false, sig }, null),
        },
      });
    } catch (e) {
      setMsg(bad((e as Error).message || 'Something went wrong. Try again.'));
      setBusy(null);
    }
  };

  // ── reference lookup ──

  const findBooking = async () => {
    const ref = val('bk-find').toUpperCase();
    if (!ref) {
      setFindMsg(bad('Put your reference in first.'));
      return;
    }
    setFindMsg({ cls: 'bk-msg', text: 'Looking…' });
    try {
      const d = await bookingApi('/api/booking/lookup?ref=' + encodeURIComponent(ref), undefined, connect);
      if (d.error) throw new Error(d.error);
      setFindMsg(NO_MSG);
      if (d.kind === 'bundle') go({ k: 'bundle', d });
      else go({ k: 'found', d, ref });
    } catch (e) {
      setFindMsg(bad((e as Error).message || 'Nothing found with that reference.'));
    }
  };

  // ── the basket ──

  const cartDrop = (ref: string) => {
    const items = cartRead().filter((i) => i.ref !== ref);
    cartWrite(items);
    if (!items.length) back();
  };

  const cartPay = async () => {
    setMsg(NO_MSG);
    const name = val('cart-name');
    const contact = val('cart-contact');
    if (!name || !contact) {
      setMsg(bad('I need a name and a way to reach you.'));
      return;
    }
    rememberDetails(name, contact);
    setBusy('cart-go');
    try {
      const items = cartRead().map((i) => ({ kind: i.kind, ref: i.ref }));
      const d = await bookingApi('/api/cart/checkout', withSite({ items, name, contact }), connect);
      if (d.error) {
        // A line that went while they were deciding is dropped by name.
        if (d.gone && d.ref) {
          cartWrite(cartRead().filter((i) => i.ref !== d.ref));
          setScreen({ k: 'cart' });
          setBusy(null);
          setMsg(bad(d.error + '. It has been taken out of your basket — the rest is still here.'));
          scrollTo('bk-flow');
          return;
        }
        throw new Error(d.error);
      }
      go({
        k: 'pay',
        ctx: {
          d,
          kind: 'cart',
          title: 'Your basket',
          onPaid: (sig, extra) => {
            cartWrite([]);
            go({ k: 'cart-done', d, sig, refunded: (extra && extra.refunded) || [] });
          },
        },
      });
    } catch (e) {
      setMsg(bad((e as Error).message || 'Something went wrong. Try again.'));
      setBusy(null);
    }
  };

  // ── bundles ──

  const startBundle = (b: Any) => {
    const canSchedule = b.mode === 'slot';
    go({
      k: 'pack',
      bundle: b,
      mode: canSchedule ? null : 'later',
      slots: [],
      open: null,
      form: !canSchedule,
    });
  };

  // keep: "← Change times" goes back to the picker with the times already chosen.
  const packMode = async (b: Any, mode: 'now' | 'later', keep: number[] = []) => {
    setMsg(NO_MSG);
    if (mode === 'later') {
      setScreen({
        k: 'pack',
        bundle: b,
        mode,
        slots: [],
        open: null,
        form: true,
      });
      scrollTo('bk-flow');
      return;
    }
    setScreen({
      k: 'pack',
      bundle: b,
      mode,
      slots: keep,
      open: null,
      form: false,
    });
    try {
      const res = await fetch(POINTS_API + '/api/booking/slots?type=' + b.typeId);
      const d = await res.json();
      setScreen((s) => (s && s.k === 'pack' ? { ...s, open: d.slots || [] } : s));
    } catch {
      setScreen((s) => (s && s.k === 'pack' ? { ...s, failed: true } : s));
    }
  };

  const submitBundle = async (p: Extract<Screen, { k: 'pack' }>) => {
    setMsg(NO_MSG);
    const name = val('pack-name');
    const contact = val('pack-contact');
    const brief = val('pack-brief');
    if (!name || !contact) {
      setMsg(bad('I need a name and a way to reach you.'));
      return;
    }
    setBusy('pack-submit');
    try {
      const d = await bookingApi(
        '/api/bundle/hold',
        withSite({
          bundle: p.bundle.id,
          name,
          contact,
          brief,
          slots: p.mode === 'now' ? p.slots : undefined,
        }),
        connect,
      );
      if (d.error) throw new Error(d.error);
      go({
        k: 'pay',
        ctx: {
          d,
          kind: 'bundle',
          title: p.bundle.name,
          onPaid: (sig) => go({ k: 'pack-done', d, sig }, null),
        },
      });
    } catch (e) {
      setMsg(bad((e as Error).message || 'Something went wrong. Try again.'));
      setBusy(null);
    }
  };

  const findBundle = async (ref: string) => {
    go({ k: 'text', text: 'Loading…' }, null);
    try {
      const d = await bookingApi('/api/bundle/lookup?ref=' + encodeURIComponent(ref), undefined, connect);
      if (d.error) throw new Error(d.error);
      go({ k: 'bundle', d });
    } catch (e) {
      go(
        {
          k: 'bundle-error',
          text: (e as Error).message || 'Nothing found with that reference.',
        },
        null,
      );
    }
  };

  const redeemPick = async (ref: string) => {
    go({ k: 'redeem', ref, slots: null }, null);
    try {
      const look = await bookingApi('/api/bundle/lookup?ref=' + encodeURIComponent(ref), undefined, connect);
      const res = await fetch(POINTS_API + '/api/booking/slots?type=' + look.bundle.type);
      const d = await res.json();
      setScreen({ k: 'redeem', ref, slots: d.slots || [] });
    } catch {
      setScreen({ k: 'redeem', ref, slots: null, failed: true });
    }
  };

  const redeemNow = async (ref: string, startsAt?: number) => {
    if (startsAt) setPickedSlot(startsAt);
    setBusy('redeem');
    setMsg({ cls: 'bk-msg', text: 'Booking…' });
    try {
      const d = await bookingApi('/api/bundle/redeem', { ref, startsAt: startsAt || undefined }, connect);
      if (d.error) throw new Error(d.error);
      go({ k: 'session-done', d, ref });
    } catch (e) {
      setPickedSlot(null);
      setBusy(null);
      setMsg(bad((e as Error).message || 'That did not book.'));
    }
  };

  // ── the ad slot ──

  const startAd = async () => {
    go({ k: 'text', text: 'Loading rates…' });
    let data: Any;
    try {
      await siteKnown();
      const res = await fetch(POINTS_API + '/api/banner/rates' + siteParam('?'), authInit());
      data = await res.json();
      // A server that answers "server error" has still answered, so the fetch
      // resolves and only reading data.rates[0] throws — outside this try,
      // which left the panel on "Loading rates…" for good. The server being
      // down has to be caught here, where there is something to say about it.
      if (!res.ok || data?.error || !data?.rates?.length) throw new Error('no rates');
    } catch {
      setScreen({
        k: 'text',
        text: 'Could not load advertising rates just now. The space is still for sale — try again in a few minutes, or message me and I will book it by hand.',
      });
      return;
    }
    setAd({ data, weeks: data.rates[0].weeks });
    setScreen({ k: 'ad' });
  };

  // The holder price depends on who is asking, so signing in (or out) with the
  // rates already on screen asks again rather than leaving the old price up.
  const adOpen = screen?.k === 'ad';
  const adToken = useRef(session.token);
  useEffect(() => {
    if (adToken.current === session.token) return;
    adToken.current = session.token;
    if (!adOpen) return;
    let live = true;
    void (async () => {
      try {
        const res = await fetch(POINTS_API + '/api/banner/rates' + siteParam('?'), authInit());
        const data = await res.json();
        if (live && res.ok && data.rates) setAd({ data, weeks: data.rates[0].weeks });
      } catch {
        /* the price on screen stays, and the hold quotes the real one */
      }
    })();
    return () => {
      live = false;
    };
  }, [session.token, adOpen]);

  const submitAd = async (toBasket: boolean) => {
    setMsg(NO_MSG);
    const name = val('ad-name');
    const contact = val('ad-contact');
    if (!name || !contact) {
      setMsg(bad('I need a name and a way to reach you.'));
      return;
    }
    setBusy(toBasket ? 'ad-add' : 'ad-submit');
    try {
      const d = await bookingApi('/api/banner/hold', withSite({ weeks: ad!.weeks, name, contact }), connect);
      if (d.error) throw new Error(d.error);
      const runs = day(d.startsAt, DAY_SHORT) + ' – ' + day(d.endsAt, DAY_SHORT);
      if (toBasket) {
        rememberDetails(name, contact);
        const items = cartRead();
        if (!items.some((i) => i.ref === d.ref))
          cartWrite(
            items.concat({
              kind: 'banner',
              ref: d.ref,
              total: d.totalUsd,
              holdUntil: d.holdUntil,
              label: 'Advertising · ' + runs,
            }),
          );
        back();
        return;
      }
      go({
        k: 'pay',
        ctx: {
          d,
          kind: 'ad',
          title: d.weeks + ' week' + (d.weeks > 1 ? 's' : '') + ' · ' + runs,
          onPaid: (sig) => go({ k: 'ad-art', ref: d.ref, sig }, null),
        },
      });
    } catch (e) {
      setMsg(bad((e as Error).message || 'Something went wrong.'));
      setBusy(null);
    }
  };

  const sendAdArt = async (ref: string) => {
    setMsg(NO_MSG);
    setBusy('ad-send');
    try {
      const d = await bookingApi(
        '/api/banner/creative',
        {
          ref,
          sponsor: val('ad-sponsor'),
          headline: val('ad-headline'),
          url: val('ad-url'),
          image: val('ad-image'),
        },
        connect,
      );
      if (d.error) throw new Error(d.error);
      go({ k: 'ad-sent', ref }, null);
    } catch (e) {
      setMsg(bad((e as Error).message || 'Could not send that.'));
      setBusy(null);
    }
  };

  // ── rendering ──

  const label = (id: string, idle: string, working = 'Working…') => (busy === id ? working : idle);
  const msgBox = (id: string) => (
    <div className={msg.cls} id={id}>
      {msg.text}
    </div>
  );

  const policy = types && types.policy;

  const rateCard = () => {
    if (typesFailed) return <p className="bk-sub">Could not load the rate card just now.</p>;
    if (!types) return null;
    const off = types.discountPct || 0;
    return (
      <>
        <div className="bk-ad">
          <div className="bk-top">
            <div className="bk-name">Advertising space</div>
            <div className="bk-price">
              $500<span style={{ fontSize: '0.7rem' }}> /month</span>
            </div>
          </div>
          <div className="bk-meta">Top of every tab · one advertiser at a time</div>
          <div className="bk-blurb">
            Your banner at the top of solquicks.com, for a month. Nobody else shares the spot. One price, one length — and 30% off it if you hold a Moon
            Ranger.
          </div>
          <button className="bk-go" onClick={startAd}>
            Book the space
          </button>
        </div>
        <div className="bk-lookup">
          <label htmlFor="bk-find">Already booked something?</label>
          <div className="bk-hint">Put your reference in to see it, book a session from a bundle, or finish sending a banner.</div>
          <div className="bk-find-row">
            <input id="bk-find" placeholder="FOX-… or PACK-…" spellCheck={false} />
            <button onClick={findBooking}>Find it</button>
          </div>
          <div className={findMsg.cls} id="bk-find-msg">
            {findMsg.text}
          </div>
        </div>
        {types.types.map((t: Any) => {
          const cta = t.cta || (t.mode === 'enquiry' ? 'Ask about a date' : t.mode === 'async' ? 'Order this' : 'Pick a time');
          const meta =
            t.meta ||
            (t.mode === 'enquiry'
              ? 'In person · agreed before anything is paid'
              : t.mode === 'async'
                ? 'No calendar needed · made for you'
                : t.minutes + ' minutes · ' + (t.format || 'live'));
          const yours = t.price * (1 - off / 100);
          return (
            <div className="bk-card" key={t.id}>
              <div className="bk-top">
                <div className="bk-name">{t.name}</div>
                <div className="bk-price">
                  {off ? (
                    <>
                      <span className="bk-was">${t.price.toLocaleString()}</span> ${yours.toFixed(2).replace(/\.00$/, '')}
                    </>
                  ) : (
                    '$' + t.price.toLocaleString()
                  )}
                </div>
              </div>
              <div className="bk-meta">{meta}</div>
              <div className="bk-blurb">{t.blurb}</div>
              <ul className="bk-inc">
                {t.includes.map((i: string, n: number) => (
                  <li key={n}>{i}</li>
                ))}
              </ul>
              {t.note ? <p className="bk-note">{t.note}</p> : null}
              <button className={'bk-go' + (t.mode === 'enquiry' ? ' ghost' : '')} onClick={() => startBooking(t)}>
                {cta}
              </button>
            </div>
          );
        })}
        <p className="bk-policy" style={{ textAlign: 'center' }}>
          {types.policy.rush + ' ' + types.policy.holder}
          {types.discountPct ? (
            <>
              {' '}
              <strong>You hold a Moon Ranger, so {types.discountPct}% is already off every price below.</strong>
            </>
          ) : null}
        </p>
      </>
    );
  };

  const slotDays = (slots: Any[], n: number, render: (s: Any) => React.ReactNode) =>
    groupByDay(slots)
      .slice(0, n)
      .map((dd) => (
        <div key={dd.when} style={{ display: 'contents' }}>
          <div className="bk-day">{day(dd.when, DAY_LONG)}</div>
          <div className="bk-slots">{dd.items.map(render)}</div>
        </div>
      ));

  const flow = (s: Screen): React.ReactNode => {
    switch (s.k) {
      case 'text':
        return <div className="bk-flow">{s.text}</div>;

      case 'slots':
        return (
          <div className="bk-flow">
            <Back onClick={back} />
            <div className="bk-step">{s.type.name} · pick a time</div>
            <div id="bk-slots">
              {s.failed ? (
                'Could not load available times.'
              ) : !s.slots ? (
                'Loading times…'
              ) : !s.slots.length ? (
                <p className="bk-sub">Nothing open in the next month. Get in touch and we&apos;ll find a time.</p>
              ) : (
                <>
                  {slotDays(s.slots, 10, (sl) => (
                    <button
                      key={sl.starts}
                      className={'bk-slot' + (pickedSlot === sl.starts ? ' on' : '')}
                      data-t={sl.starts}
                      onClick={() => {
                        setPickedSlot(sl.starts);
                        go({ k: 'form', type: s.type, startsAt: sl.starts });
                      }}
                    >
                      {new Date(sl.starts).toLocaleTimeString(undefined, TIME)}
                      {sl.rush ? <em>rush +50%</em> : null}
                      {sl.confirm ? <em className="bk-tbc">to be confirmed</em> : null}
                    </button>
                  ))}
                  <p className="bk-hint" style={{ marginTop: 10 }}>
                    Times shown in your own timezone.
                    {s.slots.some((sl: Any) => sl.confirm) ? (
                      <>
                        {' '}
                        A time marked <em>to be confirmed</em> can still be booked and paid for — solquicks will
                        confirm it with you.
                      </>
                    ) : null}
                  </p>
                  <div className="bk-back-foot">
                    <Back onClick={back} />
                  </div>
                </>
              )}
            </div>
          </div>
        );

      case 'form': {
        const t = s.type;
        const enquiry = t.mode === 'enquiry';
        const w = s.startsAt ? when(s.startsAt, WHEN_LONG) : null;
        return (
          <div className="bk-flow">
            <div className="bk-back-row">
              {t.mode === 'slot' && <Back onClick={() => startBooking(t)} label="← Change time" />}
              <Back onClick={back} label={t.mode === 'slot' ? 'All services' : '← All services'} />
            </div>
            <div className="bk-step">{t.name + (w ? ' · ' + w : '')}</div>
            <div className="bk-field">
              <label htmlFor="bk-name">Your name or project</label>
              <input id="bk-name" autoComplete="organization" />
            </div>
            <div className="bk-field">
              <label htmlFor="bk-contact">How do I reach you?</label>
              <input id="bk-contact" placeholder="@handle, email, or Telegram" autoComplete="email" />
              <div className="bk-hint">I confirm every booking personally before anything goes in the diary.</div>
            </div>
            <div className="bk-field">
              <label htmlFor="bk-brief">What do you need?</label>
              <textarea id="bk-brief" placeholder={enquiry ? 'Event, city, dates you have in mind' : 'Topic, guests, links, anything I should know'}></textarea>
            </div>
            <div id="bk-quote"></div>
            {!enquiry && (
              <button className="bk-add" id="bk-add" onClick={() => submitBooking(t, s.startsAt, true)} disabled={busy === 'bk-add'}>
                {label('bk-add', 'Add to basket')}
              </button>
            )}
            <button className="bk-go" id="bk-submit" onClick={() => submitBooking(t, s.startsAt, false)} disabled={busy === 'bk-submit'}>
              {label('bk-submit', enquiry ? 'Send enquiry' : 'Continue to payment')}
            </button>
            {msgBox('bk-msg')}
            <p className="bk-policy">
              <strong>Cancellations.</strong> {policy.cancellation}
              <br />
              <strong>Refunds.</strong> {policy.refunds}
              {!enquiry && (
                <>
                  <br />
                  <strong>Price.</strong> {policy.currency}
                </>
              )}
            </p>
          </div>
        );
      }

      case 'pay':
        return <Payment key={s.ctx.d.ref} ctx={s.ctx} onBack={back} onConnect={onConnect} />;

      case 'booked': {
        const { d, enquiry, sig } = s;
        const prompt = BRIEF_PROMPTS[d.type];
        return (
          <div className="bk-flow bk-done">
            <div className="bk-tick">{enquiry ? '📬' : '🦊'}</div>
            <div className="bk-lead">{enquiry ? 'Enquiry sent' : 'Booked'}</div>
            <p className="bk-sub">
              {enquiry
                ? "I'll come back to you to agree the date and venue before anything is paid."
                : "Paid and in the diary. I'll be in touch to confirm the details."}
            </p>
            <div className="bk-ref">{d.ref}</div>
            <p className="bk-hint">
              Keep that reference.
              <Receipt sig={sig} />
            </p>
            {d.calendly ? (
              <a
                className="bk-go"
                href={d.calendly}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'block',
                  textAlign: 'center',
                  textDecoration: 'none',
                  marginTop: 12,
                }}
              >
                Pick your hour →
              </a>
            ) : d.type === 'consult' ? (
              <p className="bk-hint">Tell me when you are free below and I&apos;ll come back with a time.</p>
            ) : null}
            {!enquiry && prompt && <BriefBox refId={d.ref} prompt={prompt} onConnect={connect} />}
            <button className="bk-go ghost" style={{ marginTop: 14 }} onClick={back}>
              Book something else
            </button>
          </div>
        );
      }

      case 'cart': {
        const last = lastDetails();
        return (
          <div className="bk-flow">
            <Back onClick={back} />
            <div className="bk-step">Your basket</div>
            <div className="bk-cart-review">
              {cart.map((i) => (
                <div className="bk-cart-line" key={i.ref}>
                  <span>{i.label}</span>
                  <span className="bk-cart-price">${Number(i.total).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <p className="bk-total">
              Total <b>${cartTotal(cart).toLocaleString()}</b>
            </p>
            <div className="bk-field">
              <label htmlFor="cart-name">Your name or project</label>
              <input id="cart-name" autoComplete="organization" defaultValue={last.name || ''} />
            </div>
            <div className="bk-field">
              <label htmlFor="cart-contact">How do I reach you?</label>
              <input id="cart-contact" placeholder="@handle, email, or Telegram" autoComplete="email" defaultValue={last.contact || ''} />
            </div>
            <button className="bk-go" id="cart-go" onClick={cartPay} disabled={busy === 'cart-go'}>
              {label('cart-go', 'Continue to payment')}
            </button>
            {msgBox('cart-msg')}
          </div>
        );
      }

      case 'cart-done': {
        const { d, sig } = s;
        const ads = (d.items || []).filter((i: Any) => i.kind === 'banner');
        // A basket can part-succeed: a slot can go while the payment is in
        // flight. Saying "that is all booked" over the top of that is the
        // thing somebody only finds out about when they turn up.
        const lost = s.refunded || [];
        return (
          <div className="bk-flow">
            <div className="bk-done">
              <div className="bk-done-tick">{lost.length ? '!' : '✓'}</div>
              <div className="bk-step">{lost.length ? 'Booked, with one to sort out' : 'That is all booked'}</div>
              <p className="bk-hint">
                Reference <strong>{d.ref}</strong> — {d.items.length} item
                {d.items.length === 1 ? '' : 's'}, ${Number(d.total).toLocaleString()} paid. I will be in touch to confirm each one.
              </p>
              {lost.length ? (
                <div className="bk-lost" id="cart-refunded">
                  <p>
                    {lost.length === 1 ? 'This one could not be kept' : 'These could not be kept'} — the time
                    went while your payment was on its way. {lost.length === 1 ? 'It is' : 'They are'} being
                    refunded to the wallet that paid; nothing else is affected.
                  </p>
                  <ul>
                    {lost.map((l) => (
                      <li key={l.ref}>
                        <b>{l.ref}</b> {l.what}
                        {l.startsAt ? ' · ' + day(l.startsAt, DAY_SHORT) : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {sig ? <p className="bk-hint">Payment {String(sig).slice(0, 12)}…</p> : null}
              {ads.map((a: Any) => (
                <button className="bk-go" key={a.ref} onClick={() => go({ k: 'ad-art', ref: a.ref }, null)}>
                  Add your banner artwork
                </button>
              ))}
              <button className="bk-go ghost" style={{ marginTop: 10 }} onClick={back}>
                Book something else
              </button>
            </div>
          </div>
        );
      }

      case 'found': {
        const { d, ref } = s;
        if (d.kind === 'banner') {
          const b = d.banner;
          const runs = day(b.startsAt, DAY_SHORT) + ' – ' + day(b.endsAt, DAY_SHORT);
          return (
            <div className="bk-flow">
              <Back onClick={back} />
              <div className="bk-step">{ref} · advertising</div>
              <p className="bk-hint">{runs + ' · $' + Number(b.total).toLocaleString() + ' · ' + b.status + (b.approved ? ' · approved' : '')}</p>
              {b.status === 'paid' && !b.hasCreative ? (
                <>
                  <p className="bk-blurb">Your artwork has not arrived yet — you can send it now.</p>
                  <button className="bk-go" onClick={() => go({ k: 'ad-art', ref }, null)}>
                    Send the artwork
                  </button>
                </>
              ) : b.hasCreative ? (
                <p className="bk-blurb">Artwork received. I review every banner before it runs.</p>
              ) : (
                <p className="bk-blurb">This run is not paid for yet.</p>
              )}
            </div>
          );
        }
        const b = d.booking;
        return (
          <div className="bk-flow">
            <Back onClick={back} />
            <div className="bk-step">{ref + ' · ' + b.type}</div>
            <p className="bk-hint">{(b.startsAt ? when(b.startsAt, WHEN_SHORT) + ' · ' : '') + '$' + Number(b.totalUsd).toLocaleString() + ' · ' + b.status}</p>
            {d.details ? <p className="bk-blurb">You sent: {d.details}</p> : null}
          </div>
        );
      }

      case 'pack': {
        const b = s.bundle;
        const yours = b.yours || { total: b.price, perSession: b.perSession };
        const canSchedule = b.mode === 'slot';
        const left = b.qty - s.slots.length;
        const blocked = (ts: number) => s.slots.some((t) => t !== ts && Math.abs(t - ts) < (b.minutes || 60) * 60000);
        const toggle = (ts: number) =>
          setScreen((cur) => {
            if (!cur || cur.k !== 'pack') return cur;
            const picked = cur.slots.slice();
            const i = picked.indexOf(ts);
            if (i >= 0) picked.splice(i, 1);
            else if (picked.length < b.qty) picked.push(ts);
            picked.sort((x, y) => x - y);
            return { ...cur, slots: picked };
          });
        let next: React.ReactNode = null;
        if (s.mode === 'now' && !s.form) {
          next = s.failed ? (
            <div id="pack-slot-list">Could not load available times.</div>
          ) : !s.open ? (
            <div id="pack-slot-list">Loading times…</div>
          ) : !s.open.length ? (
            <p className="bk-sub">Nothing open in the next month. Get in touch and we&apos;ll find times.</p>
          ) : (
            <>
              <div className="bk-step">Pick {b.qty} times</div>
              {slotDays(s.open, 14, (sl) => {
                const on = s.slots.indexOf(sl.starts) >= 0;
                const off = !on && (blocked(sl.starts) || left === 0);
                return (
                  <button key={sl.starts} className={'bk-slot' + (on ? ' on' : '') + (off ? ' taken' : '')} disabled={off} onClick={() => toggle(sl.starts)}>
                    {new Date(sl.starts).toLocaleTimeString(undefined, TIME)}
                  </button>
                );
              })}
              <p className="bk-hint" style={{ marginTop: 10 }}>
                Times shown in your own timezone. A session runs {b.minutes || 60} minutes, so picking one greys out the ones it overlaps. No rush fee on a
                bundle, whichever times you choose.
              </p>
              <div className="bk-picked">
                <div className="bk-picked-n">
                  {s.slots.length} of {b.qty} picked{left ? '' : ' — all set'}
                </div>
                <button
                  className="bk-go"
                  disabled={!!left}
                  onClick={() => {
                    setScreen({ ...s, form: true });
                    scrollTo('bk-flow');
                  }}
                >
                  {left ? 'Pick ' + left + ' more' : 'Continue'}
                </button>
              </div>
              <div className="bk-back-foot">
                <Back onClick={() => startBundle(b)} label="← Start again" />
              </div>
            </>
          );
        } else if (s.form) {
          next = (
            <>
              {s.mode === 'now' && (
                <>
                  <div className="bk-step">Your {b.qty} times</div>
                  <ul className="bk-sessions">
                    {s.slots.map((t, i) => (
                      <li key={t}>
                        <b>{i + 1}</b>
                        {when(t, WHEN_WEEKDAY)}
                      </li>
                    ))}
                  </ul>
                  <Back onClick={() => packMode(b, 'now', s.slots)} label="← Change times" />
                </>
              )}
              <div className="bk-field">
                <label htmlFor="pack-name">Your name or project</label>
                <input id="pack-name" autoComplete="organization" />
              </div>
              <div className="bk-field">
                <label htmlFor="pack-contact">How do I reach you?</label>
                <input id="pack-contact" placeholder="@handle, email, or Telegram" autoComplete="email" />
              </div>
              <div className="bk-field">
                <label htmlFor="pack-brief">What do you need?</label>
                <textarea id="pack-brief" placeholder="Topic, guests, links, anything I should know"></textarea>
              </div>
              <div className="bk-quote">
                <div className="bk-quote-row">
                  <span>
                    {b.qty} × {b.name.replace(/^\d+×\s*/, '')}
                  </span>
                  <b>${b.fullPrice.toLocaleString()}</b>
                </div>
                <div className="bk-quote-row">
                  <span>Bundle discount</span>
                  <b>−${(b.fullPrice - b.price).toLocaleString()}</b>
                </div>
                {yours.total < b.price && (
                  <div className="bk-quote-row">
                    <span>Moon Ranger discount</span>
                    <b>−${money(b.price - yours.total)}</b>
                  </div>
                )}
                <div className="bk-quote-row total">
                  <span>Total</span>
                  <b>${money(yours.total)}</b>
                </div>
              </div>
              <button className="bk-go" id="pack-submit" onClick={() => submitBundle(s)} disabled={busy === 'pack-submit'}>
                {label('pack-submit', 'Continue to payment')}
              </button>
              {msgBox('pack-msg')}
              <p className="bk-policy">
                <strong>Credits.</strong> {packs.policy.credits}
                <br />
                <strong>Expiry.</strong> {packs.policy.expiry}
                <br />
                <strong>Cancellations.</strong> {packs.policy.cancellation}
                <br />
                <strong>Price.</strong> {packs.policy.currency}
              </p>
            </>
          );
        }
        return (
          <div className="bk-flow">
            <Back onClick={back} />
            <div className="bk-step">
              {b.name} · ${money(yours.total)}
            </div>
            <p className="bk-sub">
              {b.qty} sessions at ${money(yours.perSession)} each, instead of ${b.unitPrice.toLocaleString()}. {packs.policy.expiry}
            </p>
            {canSchedule ? (
              <div className="bk-choice">
                <button id="pack-now" className={s.mode === 'now' ? 'on' : ''} onClick={() => packMode(b, 'now')}>
                  <b>Pick all {b.qty} times now</b>
                  <span>Every session goes in the diary before you pay, and the times are yours. Best if you already know your schedule.</span>
                </button>
                <button id="pack-later" className={s.mode === 'later' ? 'on' : ''} onClick={() => packMode(b, 'later')}>
                  <b>Buy now, book as you go</b>
                  <span>
                    You get {b.qty} credits and book each session whenever suits, any time in the next {b.validDays} days.
                  </span>
                </button>
              </div>
            ) : (
              <p className="bk-hint">
                These are made and delivered rather than booked into an hour, so there is nothing to schedule — you get {b.qty} to use whenever you need them.
              </p>
            )}
            <div id="pack-next">{next}</div>
          </div>
        );
      }

      case 'pack-done': {
        const { d, sig } = s;
        return (
          <div className="bk-flow bk-done">
            <div className="bk-tick">🎟️</div>
            <div className="bk-lead">Bundle bought</div>
            <p className="bk-sub">
              {d.bookLater
                ? d.qty + ' credits are yours. Book them whenever suits — keep the reference below, it is the only thing you need.'
                : d.qty + " sessions are paid for. I'll confirm each one — your bundle page shows where each stands."}
            </p>
            <div className="bk-ref">{d.ref}</div>
            <p className="bk-hint">
              Keep that reference.
              <Receipt sig={sig} />
            </p>
            {d.bookLater && (
              <button className="bk-go" onClick={() => findBundle(d.ref)}>
                Book your first session
              </button>
            )}
            <button className="bk-go ghost" style={{ marginTop: 14 }} onClick={back}>
              Book something else
            </button>
          </div>
        );
      }

      case 'bundle': {
        const d = s.d;
        const c = d.bundle.credits || { qty: d.bundle.qty, used: 0, left: 0 };
        const paid = d.bundle.status === 'paid';
        return (
          <div className="bk-flow">
            <Back onClick={back} />
            <div className="bk-step">{d.typeName + ' bundle · ' + d.bundle.ref}</div>
            {paid ? (
              <p className="bk-sub">
                {c.left} of {c.qty} session{c.qty === 1 ? '' : 's'} left to book
                {c.expiresAt
                  ? ', until ' +
                    day(c.expiresAt, {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })
                  : ''}
                .
              </p>
            ) : (
              <p className="bk-msg bad">This bundle is {d.bundle.status} — it has not been paid for, so there are no credits on it yet.</p>
            )}
            <div className="bk-credits">
              {Array.from({ length: c.qty }, (_, i) => (
                <div key={i} className={'bk-credit' + (i < c.used ? ' spent' : '')}>
                  {i < c.used ? '✓' : i + 1}
                </div>
              ))}
            </div>
            {/* A returned session is one that could not be honoured: its credit
                went back on the bundle. Listing it under "Booked" told people
                an hour was theirs when it was not. */}
            {(() => {
              const all = (d.sessions || []) as Any[];
              const gone = ['returned', 'refund', 'expired'];
              const booked = all.filter((b) => gone.indexOf(b.status) === -1);
              const back = all.filter((b) => gone.indexOf(b.status) >= 0);
              const list = (rows: Any[]) => (
                <ul className="bk-sessions">
                  {rows.map((b) => (
                    <li key={b.ref}>
                      <b>{b.ref}</b>
                      {b.startsAt ? when(b.startsAt, WHEN_WEEKDAY) : 'no time needed'}
                      <em>{b.status}</em>
                    </li>
                  ))}
                </ul>
              );
              return (
                <>
                  {booked.length ? (
                    <>
                      <div className="bk-step">Booked</div>
                      {list(booked)}
                    </>
                  ) : null}
                  {back.length ? (
                    <>
                      <div className="bk-step">Back on your bundle</div>
                      <p className="bk-hint" id="bk-returned-why">
                        {back.length === 1 ? 'This one' : 'These'} could not be confirmed — that time had
                        gone. {back.length === 1 ? 'Its credit is' : 'Their credits are'} back on the bundle
                        to book again. No money is owed.
                      </p>
                      {list(back)}
                    </>
                  ) : null}
                </>
              );
            })()}
            {paid && c.left > 0 && !c.expired ? (
              d.mode === 'slot' ? (
                <button className="bk-go" onClick={() => redeemPick(d.bundle.ref)}>
                  Book a session
                </button>
              ) : (
                <button className="bk-go" onClick={() => redeemNow(d.bundle.ref)}>
                  Use a credit
                </button>
              )
            ) : null}
            {c.expired ? <p className="bk-msg bad">These credits have expired. Get in touch and we will sort something out.</p> : null}
            {msgBox('pack-redeem-msg')}
          </div>
        );
      }

      case 'bundle-error':
        return (
          <div className="bk-flow">
            <Back onClick={back} />
            <p className="bk-msg bad">{s.text}</p>
          </div>
        );

      case 'redeem':
        return (
          <div className="bk-flow">
            <Back onClick={() => findBundle(s.ref)} label="← Back to your bundle" />
            <div className="bk-step">Pick a time</div>
            <div id="redeem-slots">
              {s.failed ? (
                'Could not load available times.'
              ) : !s.slots ? (
                'Loading times…'
              ) : !s.slots.length ? (
                <p className="bk-sub">Nothing open in the next month. Get in touch and we&apos;ll find a time.</p>
              ) : (
                <>
                  {slotDays(s.slots, 14, (sl) => (
                    <button
                      key={sl.starts}
                      className={'bk-slot' + (pickedSlot === sl.starts ? ' on' : '')}
                      disabled={pickedSlot === sl.starts && busy === 'redeem'}
                      onClick={() => redeemNow(s.ref, sl.starts)}
                    >
                      {new Date(sl.starts).toLocaleTimeString(undefined, TIME)}
                    </button>
                  ))}
                  <p className="bk-hint" style={{ marginTop: 10 }}>
                    Times in your own timezone. Already paid for, so no rush fee whichever you pick.
                  </p>
                  {msgBox('pack-redeem-msg')}
                </>
              )}
            </div>
          </div>
        );

      case 'session-done': {
        const { d, ref } = s;
        const left = d.bundle.credits ? d.bundle.credits.left : 0;
        const prompt = BRIEF_PROMPTS[d.booking.type];
        return (
          <div className="bk-flow bk-done">
            <div className="bk-tick">🦊</div>
            <div className="bk-lead">Booked</div>
            <p className="bk-sub">
              {(d.booking.startsAt ? when(d.booking.startsAt, WHEN_LONG) + ' — in the diary, nothing more to pay.' : 'In hand, nothing more to pay.') +
                ' ' +
                left +
                ' credit' +
                (left === 1 ? '' : 's') +
                ' left on ' +
                ref +
                '.'}
            </p>
            <div className="bk-ref">{d.booking.ref}</div>
            {prompt && <BriefBox refId={d.booking.ref} prompt={prompt} onConnect={connect} />}
            {left > 0 && (
              <button className="bk-go" style={{ marginTop: 14 }} onClick={() => findBundle(ref)}>
                Book another
              </button>
            )}
            <button className="bk-go ghost" style={{ marginTop: 10 }} onClick={back}>
              Done
            </button>
          </div>
        );
      }

      case 'ad': {
        const d = ad!.data;
        const picked = d.rates.find((r: Any) => r.weeks === ad!.weeks) || d.rates[0];
        // One length, one price. The holder discount is the only thing that
        // moves it, and the server has already decided whether this wallet gets
        // it, so the page shows what it is told rather than working it out.
        const off = Number(d.discountPct || 0);
        const youPay = Math.round(picked.price * (1 - off / 100) * 100) / 100;
        const starts = day((picked && picked.startsAt) || d.nextFree, {
          day: 'numeric',
          month: 'long',
        });
        return (
          <div className="bk-flow">
            <Back onClick={back} />
            <div className="bk-step">Advertising space · top of every tab</div>
            {d.taken ? <p className="bk-hint">The slot is running someone else&apos;s campaign right now. Yours would start when theirs ends.</p> : null}
            <p className="bk-blurb">
              A 3:1 banner above the fold, on every tab of the site. Yours alone for the month — no rotation, no one else sharing it.
              One length, one price: it is sold by the month and by nothing else.
            </p>
            <div className="bk-weeks">
              <div className="bk-week on">
                <b>${youPay.toLocaleString()}</b>
                <span>{picked.label || 'a month'}</span>
                {off > 0 ? <em>{off}% off, was ${picked.price.toLocaleString()}</em> : <em>{'\u00a0'}</em>}
              </div>
            </div>
            {off === 0 && d.holderDiscountPct ? (
              <p className="bk-hint">
                Hold a Moon Ranger and {d.holderDiscountPct}% comes off this too{session.token ? '.' : ' — connect to see your price.'}
              </p>
            ) : null}
            <p className="bk-hint">
              Runs from <strong>{starts}</strong>.
            </p>
            <div className="bk-field">
              <label htmlFor="ad-name">Your name or project</label>
              <input id="ad-name" />
            </div>
            <div className="bk-field">
              <label htmlFor="ad-contact">How do I reach you?</label>
              <input id="ad-contact" placeholder="@handle, email, or Telegram" />
            </div>
            <div id="ad-quote"></div>
            <button className="bk-add" id="ad-add" onClick={() => submitAd(true)} disabled={busy === 'ad-add'}>
              {label('ad-add', 'Add to basket')}
            </button>
            <button className="bk-go" id="ad-submit" onClick={() => submitAd(false)} disabled={busy === 'ad-submit'}>
              {label('ad-submit', 'Continue to payment')}
            </button>
            {msgBox('ad-msg')}
            <p className="bk-policy">
              <strong>Approval.</strong> {d.rules}
              <br />
              <strong>Artwork.</strong> You send a name, one headline and a link after paying. Nothing goes live until I have approved it.
            </p>
          </div>
        );
      }

      case 'ad-art':
        return (
          <div className="bk-flow">
            <Back onClick={back} />
            <div className="bk-step">Paid · reference {s.ref}</div>
            <p className="bk-blurb">
              Now the artwork. I review every banner before it runs — if I turn yours down you get a full refund. Nothing is lost if you leave this page: the
              slot is paid for and held. Keep the reference above and send the artwork whenever you have it.
            </p>
            <div className="bk-field">
              <label htmlFor="ad-sponsor">Name shown on the banner</label>
              <input id="ad-sponsor" maxLength={60} />
            </div>
            <div className="bk-field">
              <label htmlFor="ad-headline">Headline</label>
              <input id="ad-headline" maxLength={90} placeholder="One line, about 60 characters" />
              <div className="bk-hint">Short and specific beats clever.</div>
            </div>
            <div className="bk-field">
              <label htmlFor="ad-url">Link</label>
              <input id="ad-url" placeholder="https://" />
            </div>
            <div className="bk-field">
              <label htmlFor="ad-image">Image URL (optional)</label>
              <input id="ad-image" placeholder="https://… square works best" />
            </div>
            <button className="bk-go" id="ad-send" onClick={() => sendAdArt(s.ref)} disabled={busy === 'ad-send'}>
              {label('ad-send', 'Send for approval', 'Sending…')}
            </button>
            {msgBox('ad-msg2')}
            {s.sig ? (
              <p className="bk-hint">
                <Receipt sig={s.sig} label="View your receipt" />
              </p>
            ) : null}
          </div>
        );

      case 'points-done':
        return (
          <div className="bk-flow bk-done">
            <div className="bk-tick">🪙</div>
            <div className="bk-lead">{s.d.points.toLocaleString()} Fox Points</div>
            <p className="bk-sub">Added to your balance.</p>
            <div className="bk-ref">{s.d.ref}</div>
            <p className="bk-hint">
              Keep that reference.
              <Receipt sig={s.sig} />
            </p>
            <button className="bk-go ghost" style={{ marginTop: 14 }} onClick={() => onSwitch?.('leaderboard')}>
              See your points
            </button>
          </div>
        );

      case 'ad-sent':
        return (
          <div className="bk-flow bk-done">
            <div className="bk-tick">🪧</div>
            <div className="bk-lead">Sent for approval</div>
            <p className="bk-sub">I&apos;ll review it and get it live on your start date. If anything needs changing I&apos;ll message you first.</p>
            <div className="bk-ref">{s.ref}</div>
            <button className="bk-go ghost" style={{ marginTop: 14 }} onClick={back}>
              Done
            </button>
          </div>
        );
    }
  };

  const bundles = packs && packs.bundles && packs.bundles.length ? packs.bundles : null;

  return (
    <>
      <div className="bk-intro">
        <div className="bk-lead">Book The Fox</div>
      </div>
      <div className="bk-cart" id="bk-cart" hidden={!cart.length}>
        {cart.length ? (
          <>
            <div className="bk-cart-lines">
              {cart.map((i) => (
                <div className="bk-cart-line" key={i.ref}>
                  <span>{i.label}</span>
                  <span className="bk-cart-price">${Number(i.total).toLocaleString()}</span>
                  <button className="bk-cart-x" title="Remove" onClick={() => cartDrop(i.ref)}>
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="bk-cart-foot">
              <span>
                <b>{cart.length}</b> in your basket · <b>${cartTotal(cart).toLocaleString()}</b>
              </span>
              <button className="bk-cart-go" onClick={() => cartRead().length && go({ k: 'cart' })}>
                Checkout
              </button>
            </div>
          </>
        ) : null}
      </div>
      <div className="bk-list" id="bk-list" hidden={!!screen}>
        {rateCard()}
      </div>
      <div className="bk-intro bk-pack-head" id="bk-pack-head" hidden={!bundles}>
        <div className="bk-lead">Bundles</div>
        <p className="bk-sub">Several of the same session, cheaper each. Lock all the times in now, or buy the credits and book as you go.</p>
      </div>
      <div className="bk-packs" id="bk-packs">
        {bundles && (
          <>
            {bundles.map((b: Any) => {
              const yours = b.yours || {
                total: b.price,
                perSession: b.perSession,
              };
              const off = Math.round((1 - yours.total / b.fullPrice) * 100);
              return (
                <div className="bk-pack" key={b.id}>
                  <div className="bk-pack-top">
                    <div className="bk-pack-name">{b.name}</div>
                    <div className="bk-pack-price">
                      {yours.total < b.price ? <span className="bk-was">${b.price.toLocaleString()}</span> : null}${money(yours.total)}
                    </div>
                  </div>
                  <div className="bk-pack-each">
                    ${money(yours.perSession)} each ·{' '}
                    <span
                      style={{
                        textDecoration: 'line-through',
                        color: 'var(--muted)',
                      }}
                    >
                      ${b.fullPrice.toLocaleString()}
                    </span>{' '}
                    bought singly
                  </div>
                  <span className="bk-pack-save">
                    Save ${(b.fullPrice - yours.total).toLocaleString()} · {off}% off
                  </span>
                  <button className="bk-go" onClick={() => startBundle(b)}>
                    Buy {b.qty}
                  </button>
                </div>
              );
            })}
            <p className="bk-policy" style={{ gridColumn: '1/-1', textAlign: 'center' }}>
              {packs.policy.credits + ' ' + packs.policy.expiry}
              {packs.discountPct ? (
                <>
                  {' '}
                  <strong>Your Moon Ranger discount is already in the prices above.</strong>
                </>
              ) : null}
            </p>
          </>
        )}
      </div>
      <div id="bk-flow" hidden={!screen}>
        {screen && flow(screen)}
      </div>
    </>
  );
}
