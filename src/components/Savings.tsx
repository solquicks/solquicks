'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { USDC_PLUS_MINTS } from '@/lib/config';
import { POINTS_API } from '@/lib/config';
import { sendBuiltTransaction, tokenBalance, USDC_DECIMALS, USDC_MINT } from '@/lib/send';
import { getState, useSiteState } from '@/lib/store';
import YieldCompare from './YieldCompare';

// Savings (Reflect): USDC in, USDC+ back, yield out. Ported from the old page
// with the same ids and classes. Every amount is in USDC's smallest unit; floats
// only exist in the box somebody types into. The transaction is built by the
// Worker (Reflect) and sent unchanged.

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;

const SOL_MINT = 'So11111111111111111111111111111111111111112';
const DEFI_SOL_RESERVE = 0.003;
const ONE = Math.pow(10, USDC_DECIMALS);

/** Text to millionths. Refuses anything that is not a plain number, or that has more decimals than USDC. */
export function usdcUnits(text: string): number | null {
  const t = String(text || '')
    .trim()
    .replace(/,/g, '');
  if (!/^\d*\.?\d*$/.test(t) || t === '' || t === '.') return null;
  const [whole, frac = ''] = t.split('.');
  if (frac.length > USDC_DECIMALS) return null;
  const units = Number(whole || '0') * ONE + Number((frac + '000000').slice(0, USDC_DECIMALS) || '0');
  if (!Number.isSafeInteger(units) || units <= 0) return null;
  return units;
}
const usdcText = (units: number) => (units / ONE).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const two = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const sinceText = (ts: number) => {
  const days = Math.floor((Date.now() - ts) / 86400000);
  if (days >= 2) return days + ' days';
  const hours = Math.max(1, Math.round((Date.now() - ts) / 3600000));
  return hours + (hours === 1 ? ' hour' : ' hours');
};
function trouble(e: unknown): string {
  const raw = ((e as Error)?.message || '') + '';
  const low = raw.toLowerCase();
  if (low.indexOf('user rejected') >= 0 || low.indexOf('rejected the request') >= 0) return 'You turned that down — nothing was sent.';
  if (low.indexOf('insufficient') >= 0) return 'Not enough USDC in that wallet.';
  return raw || 'That did not work.';
}

interface Bal {
  usdc: number | null;
  /** Every USDC+ mint added up: what the position is actually worth. */
  held: number | null;
  /**
   * What can be taken out through this site. Reflect's burn is asked for a
   * stablecoin index rather than a mint, and it redeems the current one, so a
   * balance under the older mint is real but not redeemable by this route.
   * Offering the combined total as withdrawable would build a transaction
   * that fails on chain.
   */
  redeemable: number | null;
  sol: number | null;
  /** Per mint, aligned to USDC_PLUS_MINTS; null where the read failed. */
  plus: (number | null)[];
}
const NO_PLUS = USDC_PLUS_MINTS.map(() => null);
const NO_BAL: Bal = { usdc: null, held: null, redeemable: null, sol: null, plus: NO_PLUS };

// held/redeemable are only ever derived from the per-mint figures, so the two
// cannot drift apart.
function withTotals(usdc: number | null, sol: number | null, plus: (number | null)[]): Bal {
  const read = plus.filter((v): v is number => v !== null);
  return {
    usdc,
    sol,
    plus,
    held: read.length ? read.reduce((a, v) => a + v, 0) : null,
    redeemable: plus[0],
  };
}

export default function Savings({ active, onConnect }: { active: boolean; onConnect: () => void }) {
  const { wallet } = useSiteState();
  const pubkey = wallet.pubkey;
  const [side, setSide] = useState<'in' | 'out'>('in');
  const [rate, setRate] = useState<{ apy: number | null; note: string }>({ apy: null, note: 'Checking the current rate…' });
  const [rateShown, setRateShown] = useState(true);
  const [bal, setBal] = useState<Bal>(NO_BAL);
  const [amount, setAmount] = useState('');
  const [quote, setQuote] = useState<{ in: number; out: number } | null>(null);
  const [msg, setMsg] = useState<{ cls: string; text: string }>({ cls: 'sw-msg', text: '' });
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<{ head: string; sig: string } | null>(null);
  const [receiptShown, setReceiptShown] = useState(false);
  const [position, setPosition] = useState<{ held: number; worth: string; gain: { cls: string; text: string } | null } | null>(null);
  const [history, setHistory] = useState<Any[] | null>(null);
  const amountRef = useRef('');
  const sideRef = useRef<'in' | 'out'>('in');
  const balRef = useRef<Bal>(NO_BAL);
  const balOwner = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Lets the post-deposit settle loop stop when the tab is closed.
  const watching = useRef<'on' | 'off'>('off');

  const note = (text: string, kind: string) => setMsg({ cls: 'plushie-note' + (kind ? ' ' + kind : ''), text });

  const loadRate = useCallback(async () => {
    try {
      const r = await fetch(POINTS_API + '/api/reflect/apy');
      const b = await r.json();
      if (!r.ok || typeof b.apy !== 'number') {
        const err = new Error(b.error || 'no rate') as Any;
        err.notPublished = b.published === false;
        throw err;
      }
      setRateShown(true);
      setRate({
        apy: b.apy,
        note: b.measured
          ? 'Measured here from what the token has actually paid, over the last ' + sinceText(b.since)
          : b.days
            ? 'Variable rate, the average of the last ' + b.days + ' days'
          : b.at
            ? 'Variable rate, published ' + new Date(b.at).toLocaleDateString()
            : 'Variable rate',
      });
    } catch (e) {
      setRateShown(false);
      setRate({
        apy: null,
        note: (e as Any)?.notPublished ? 'No rate published yet. Depositing and withdrawing still work.' : 'Could not reach the rate just now. Depositing still works.',
      });
    }
  }, []);

  const loadHistory = useCallback(async () => {
    const pk = getState().wallet.pubkey;
    if (!pk) {
      setHistory(null);
      return;
    }
    try {
      const r = await fetch(POINTS_API + '/api/reflect/history?wallet=' + encodeURIComponent(pk));
      const b = await r.json();
      const list = (b && b.rows) || [];
      setHistory(list.length ? list : null);
    } catch {
      // A history that cannot be read is not a history of nothing.
      setHistory(null);
    }
  }, []);

  /** What went in, from what this site recorded: deposits less withdrawals. Null when nothing is recorded. */
  const netDeposited = async (): Promise<number | null> => {
    const pk = getState().wallet.pubkey;
    if (!pk) return null;
    try {
      const r = await fetch(POINTS_API + '/api/reflect/history?wallet=' + encodeURIComponent(pk));
      const b = await r.json();
      const rows = (b && b.rows) || [];
      if (!rows.length) return null;
      let net = 0;
      for (const row of rows) net += (row.side === 'out' ? -1 : 1) * Number(row.amount || 0);
      return net;
    } catch {
      return null;
    }
  };

  /** What they hold and what it is worth today, asked of Reflect rather than assumed equal. */
  const paintPosition = useCallback(async (held: number | null) => {
    if (!held || held <= 0) {
      setPosition(null);
      return;
    }
    setPosition({ held, worth: '…', gain: null });
    try {
      const r = await fetch(POINTS_API + '/api/reflect/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ side: 'redeem', amount: Math.round(held * ONE) }),
      });
      const b = await r.json();
      if (!r.ok || typeof b.outAmount !== 'number') throw new Error('no quote');
      const worth = usdcText(b.outAmount) + ' USDC';
      setPosition({ held, worth, gain: null });
      const net = await netDeposited();
      if (net === null || net <= 0) return;
      const gain = b.outAmount - Math.round(net * ONE);
      setPosition({
        held,
        worth,
        gain: {
          cls: 'df-pos-gain' + (gain < 0 ? ' down' : ''),
          text: gain === 0 ? 'Level with what you put in' : gain > 0 ? '+' + usdcText(gain) + ' earned' : usdcText(-gain) + ' below what you put in',
        },
      });
    } catch {
      setPosition({ held, worth: '—', gain: null });
    }
  }, []);

  const loadBalances = useCallback(async (withHistory = true) => {
    const pk = getState().wallet.pubkey;
    if (!pk) {
      balOwner.current = null;
      balRef.current = NO_BAL;
      setBal(NO_BAL);
      setPosition(null);
      return;
    }
    // Read the three independently. Promise.all used to throw all three away
    // when any one of them failed, so a single throttled RPC call emptied a
    // position that was perfectly fine — and a figure that could not be read
    // is not a figure of zero, so each one falls back to what it already was.
    // Figures belong to the wallet they were read for. Falling back to the
    // last ones after switching wallets would show one person's balance under
    // another's address.
    const prev = balOwner.current === pk ? balRef.current : NO_BAL;
    const got = await Promise.allSettled([
      tokenBalance(pk, USDC_MINT),
      tokenBalance(pk, SOL_MINT),
      ...USDC_PLUS_MINTS.map((m) => tokenBalance(pk, m)),
    ]);
    // The wallet may have changed while those were in flight.
    if (getState().wallet.pubkey !== pk) return;
    const at = (i: number) => (got[i].status === 'fulfilled' ? (got[i] as PromiseFulfilledResult<number>).value : null);
    // Each mint keeps its own last figure. Treating a failed read as zero made
    // the total fall, which settleAfter reads as the deposit landing — the bug
    // this loop exists to prevent, one level down.
    const plus = USDC_PLUS_MINTS.map((_, i) => at(2 + i) ?? prev.plus[i]);
    const next = withTotals(at(0) ?? prev.usdc, at(1) ?? prev.sol, plus);
    balOwner.current = pk;
    balRef.current = next;
    setBal(next);
    void paintPosition(next.held);
    if (withHistory) void loadHistory();
  }, [loadHistory, paintPosition]);

  // Sending a transaction returns as soon as the RPC accepts it, which is well
  // before it is confirmed and the new balance exists to be read. Reading once
  // at that moment always reads the old balance, so a deposit used to leave the
  // figure unchanged until the tab was closed and opened again. Keep asking
  // until it moves, then stop.
  const settleAfter = useCallback(
    async (before: number | null) => {
      for (let i = 0; i < 12; i++) {
        await new Promise((r) => setTimeout(r, i === 0 ? 1200 : 2500));
        if (watching.current !== 'on') return;
        await loadBalances(i === 0);
        // Only a figure we actually read counts as the deposit landing. A read
        // that failed leaves null here, and null !== before, so treating any
        // difference as settled stopped the wait on the first hiccup and left
        // the old total on screen — the very bug this loop exists to prevent.
        const now = balRef.current.held;
        if (now !== null && now !== before) return;
      }
    },
    [loadBalances],
  );

  const haveFor = (s: 'in' | 'out', b: Bal) => (s === 'in' ? b.usdc : b.redeemable);

  const quoteFor = async (units: number) => {
    const asked = units;
    try {
      const r = await fetch(POINTS_API + '/api/reflect/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ side: sideRef.current === 'in' ? 'mint' : 'redeem', amount: units }),
      });
      const b = await r.json();
      // They kept typing while this was in the air.
      if (asked !== usdcUnits(amountRef.current)) return;
      if (!r.ok || typeof b.outAmount !== 'number') throw new Error(b.error || 'no quote');
      setQuote({ in: units, out: b.outAmount });
    } catch (e) {
      if (asked !== usdcUnits(amountRef.current)) return;
      setQuote(null);
      note((e as Error)?.message || 'Could not get a quote.', 'bad');
    }
  };

  const amountChanged = (text: string, s: 'in' | 'out' = sideRef.current) => {
    amountRef.current = text;
    setAmount(text);
    setQuote(null);
    // Last time's receipt belongs to last time.
    setReceiptShown(false);
    if (timer.current) clearTimeout(timer.current);
    const units = usdcUnits(text);
    if (units === null) return;
    const have = haveFor(s, balRef.current);
    if (have !== null && have !== undefined && units > Math.round(have * ONE)) return;
    timer.current = setTimeout(() => void quoteFor(units), 350);
  };

  const pickSide = (s: 'in' | 'out') => {
    sideRef.current = s;
    setSide(s);
    amountChanged(amountRef.current, s);
  };

  // Every open of the tab: the rate (it varies) and the balances; the position is re-asked every 30 seconds while open.
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => {
      void loadRate();
      void loadBalances();
    }, 0);
    watching.current = 'on';
    // Re-read the balances, not just repaint the last one: this tick used to
    // paint the cached figure back over itself, so a balance that changed while
    // the tab was open was never picked up. History is left out of the tick.
    const tick = setInterval(() => {
      void loadBalances(false);
    }, 30000);
    return () => {
      watching.current = 'off';
      clearTimeout(t);
      clearInterval(tick);
    };
  }, [active, loadRate, loadBalances, paintPosition]);

  // Connecting is when somebody wants to see what they have; disconnecting is when it must stop showing.
  const firstWallet = useRef(true);
  useEffect(() => {
    if (firstWallet.current) {
      firstWallet.current = false;
      if (!pubkey) return;
    }
    void loadBalances();
  }, [pubkey, loadBalances]);

  const doDefi = async () => {
    if (busy) return;
    const units = usdcUnits(amountRef.current);
    if (units === null) return;
    if (!getState().wallet.pubkey) {
      onConnect();
      return;
    }
    const s = sideRef.current;
    setBusy(true);
    note('Building your transaction…', '');
    try {
      // The quote is what they were shown, so it is the floor (1% of room for a moving rate).
      const floor = quote && quote.in === units ? Math.floor(quote.out * 0.99) : null;
      const body: Any = { wallet: getState().wallet.pubkey, amount: units };
      if (floor !== null) body.minReceived = floor;
      const r = await fetch(POINTS_API + (s === 'in' ? '/api/reflect/deposit' : '/api/reflect/withdraw'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const b = await r.json();
      if (!r.ok || !b.transaction) throw new Error(b.error || 'could not build that');
      note('Approve it in your wallet…', '');
      const signature = await sendBuiltTransaction(b.transaction);
      note('', '');
      amountChanged('');
      setReceipt({ head: (s === 'in' ? 'Deposited ' : 'Withdrew ') + usdcText(units) + ' USDC', sig: signature });
      setReceiptShown(true);
      // Written down so they can look back at it; never allowed to fail the deposit.
      void fetch(POINTS_API + '/api/reflect/record', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet: getState().wallet.pubkey, signature, side: s, amount: units / ONE }),
      })
        .then(() => loadHistory())
        .catch(() => {});
      void loadRate();
      void settleAfter(balRef.current.held);
    } catch (e) {
      note(trouble(e), 'bad');
    } finally {
      setBusy(false);
    }
  };

  // The button says what is actually in the way.
  const units = usdcUnits(amount);
  const have = haveFor(side, bal);
  let btn: { text: string; disabled: boolean };
  if (units === null) btn = { text: 'Enter an amount', disabled: true };
  else if (!pubkey) btn = { text: 'Connect a wallet', disabled: false };
  else if (have !== null && units > Math.round(have * ONE)) btn = { text: side === 'in' ? 'More than you have' : 'More than you deposited', disabled: true };
  else if (bal.sol !== null && bal.sol < DEFI_SOL_RESERVE) btn = { text: 'Not enough SOL for the fee', disabled: true };
  else if (!quote || quote.in !== units) btn = { text: 'Checking…', disabled: true };
  else btn = { text: side === 'in' ? 'Deposit' : 'Withdraw', disabled: false };

  const unit = side === 'in' ? 'USDC' : 'USDC+';
  const chips = have !== null && have > 0 ? [25, 100, 500].filter((r) => r <= have) : [];

  return (
    <>
      <div className="bk-intro">
        <div className="bk-lead">Earn on your USDC</div>
        <p className="bk-sub">Deposit USDC and it earns, in the same wallet you swap with. Withdraw whenever you want.</p>
      </div>

      <div className="sw-card">
        <div className="df-rate">
          <div className="df-rate-label" id="df-apy-label" hidden={!rateShown}>
            Earning now
          </div>
          <div className="df-rate-value" id="df-apy" hidden={rate.apy === null}>
            {rate.apy !== null ? rate.apy.toFixed(2) + '%' : ''}
          </div>
          <div className="df-rate-note" id="df-apy-note">
            {rate.note}
          </div>
        </div>

        <div className="df-sides">
          <button type="button" className={'df-side' + (side === 'in' ? ' on' : '')} id="df-side-in" onClick={() => pickSide('in')}>
            Deposit
          </button>
          <button type="button" className={'df-side' + (side === 'out' ? ' on' : '')} id="df-side-out" onClick={() => pickSide('out')}>
            Withdraw
          </button>
        </div>

        <div className="df-position" id="df-position" hidden={!position}>
          <div className="df-pos-row">
            <span>You have deposited</span>
            <b id="df-pos-held">{position ? two(position.held) + ' USDC+' : '—'}</b>
          </div>
          <div className="df-pos-row df-pos-worth">
            <span>Worth now</span>
            <b id="df-pos-worth">{position ? position.worth : '—'}</b>
          </div>
          <div className={position?.gain ? position.gain.cls : 'df-pos-gain'} id="df-pos-gain" hidden={!position?.gain}>
            {position?.gain?.text}
          </div>
        </div>

        <div className="df-leg" id="df-leg">
          <div className="df-leg-top">
            <span className="sw-label" id="df-amount-label">
              {side === 'in' ? 'You deposit' : 'You withdraw'}
            </span>
            <span className="df-bal" id="df-bal">
              {have !== null ? 'You have ' + two(have) + ' ' + unit : ''}
            </span>
          </div>
          <div className="df-leg-row">
            <input
              className="df-amount"
              type="text"
              inputMode="decimal"
              id="df-amount"
              placeholder="0.00"
              autoComplete="off"
              spellCheck={false}
              value={amount}
              onChange={(e) => amountChanged(e.target.value)}
            />
            <span className="df-unit" id="df-unit">
              {unit}
            </span>
          </div>
        </div>
        <div className="df-chips" id="df-chips">
          {chips.map((r) => (
            <button type="button" key={r} onClick={() => amountChanged(String(r))}>
              {r.toLocaleString()}
            </button>
          ))}
          {have !== null && have > 0 ? (
            <button type="button" id="df-max" onClick={() => amountChanged(String(have))}>
              Max
            </button>
          ) : null}
        </div>

        <div className="df-quote" id="df-quote">
          {quote && quote.in === units ? (side === 'in' ? 'You receive about ' : 'You get back about ') + usdcText(quote.out) : ''}
        </div>

        <button className="sw-go" id="df-go" onClick={doDefi} disabled={busy || btn.disabled}>
          {btn.text}
        </button>
        <div className={msg.cls} id="df-msg">
          {msg.text}
        </div>

        <div className="df-receipt" id="df-receipt" hidden={!receiptShown}>
          <div className="df-receipt-head" id="df-receipt-head">
            {receipt?.head}
          </div>
          <a
            className="df-receipt-link"
            id="df-receipt-link"
            target="_blank"
            rel="noopener noreferrer"
            href={receipt ? 'https://solscan.io/tx/' + encodeURIComponent(receipt.sig) : undefined}
          >
            See it on Solscan →
          </a>
        </div>

        <div className="run-by">
          <span className="run-by-mark">Reflect</span>
        </div>
        <p className="sw-foot">
          Powered by <b>Reflect</b>. Non-custodial — your USDC moves straight from your wallet into the protocol, and we never hold it.
        </p>
        {/* Saying nothing here would cap the withdrawal silently and leave
            somebody certain the rest had vanished. */}
        {bal.held !== null && bal.redeemable !== null && bal.held - bal.redeemable > 0.000001 ? (
          <p className="sw-foot" id="df-legacy-note">
            {two(bal.held - bal.redeemable)} USDC+ of your {two(bal.held)} sits under an earlier Reflect mint.
            It is still yours and still earning, but withdrawing it has to be done at{' '}
            <a href="https://reflect.money" target="_blank" rel="noopener noreferrer">reflect.money</a> — this page can only
            take out the {two(bal.redeemable)} under the current one.
          </p>
        ) : null}

        <div className="df-history" id="df-history" hidden={!history}>
          <div className="df-history-title">Your savings</div>
          <div id="df-history-rows">
            {history?.map((row, i) => (
              <div className="df-row" key={row.signature + i}>
                <span>
                  <b>{(row.side === 'in' ? 'Deposited ' : 'Withdrew ') + two(Number(row.amount)) + ' USDC'}</b>
                  <span className="df-row-when">{' · ' + new Date(row.ts).toLocaleDateString()}</span>
                </span>
                <a href={'https://solscan.io/tx/' + encodeURIComponent(row.signature)} target="_blank" rel="noopener noreferrer">
                  View
                </a>
              </div>
            ))}
          </div>
        </div>

        <div className="df-risk">
          <b>Worth knowing before you deposit.</b> The yield comes from lending your USDC to borrowers who put up more collateral than they take out. That is not
          risk-free: there is no insurance pool, and getting out depends on there being liquidity to get out into, which can tighten when markets are rough. Reflect
          has been audited by Offside Labs and Adevar Labs and publishes both reports. Only deposit what you could stand to be without.
        </div>
      </div>

      <YieldCompare active={active} reflectApy={rate.apy} />
    </>
  );
}
