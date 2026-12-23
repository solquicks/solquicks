'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  attentionFor, markHandled, shortWallet, waitedFor, whenLine,
  type Attention, type AttentionItem, type Site,
} from '@/lib/dashboard';

// What is waiting on the creator, and deliberately nothing else.
//
// The approved design sets the rule this card lives or dies by: only a
// deadline or a person waiting belongs here, because a list that cries wolf
// stops being read. So an empty card is a real answer and is shown as one,
// rather than being padded out with things a creator might merely like to
// know. Those belong in Earnings.

const ICONS: Record<AttentionItem['kind'], string> = {
  enquiry: '💬', work: '📬', soon: '📅',
};

function title(i: AttentionItem): string {
  if (i.kind === 'enquiry') return 'Unanswered — ' + i.service;
  if (i.kind === 'work') return 'Waiting on you — ' + i.service;
  return 'Soon — ' + i.service;
}

function detail(i: AttentionItem): string {
  const bits: string[] = [];
  if (i.who) bits.push(i.who);
  if (i.kind === 'soon' && i.startsAt) bits.push(whenLine(i.startsAt));
  else bits.push('waiting ' + waitedFor(i.waitingSince));
  if (i.paid) bits.push('paid $' + i.paid.toLocaleString('en-US'));
  return bits.join(' · ');
}

export default function DashboardAttention(
  { token, site, onChanged }: { token: string; site: Site; onChanged: () => void },
) {
  const [data, setData] = useState<Attention | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    try { setData(await attentionFor(token, site.slug)); }
    catch (e) { setError((e as Error).message); }
  }, [token, site.slug]);

  useEffect(() => { void load(); }, [load]);

  const clear = async (ref: string) => {
    setBusy(ref); setError('');
    try { await markHandled(token, site.slug, ref); await load(); onChanged(); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(''); }
  };

  if (!data) return null;

  // The till being off and a payout change in flight are not "tasks" with a
  // person behind them, but both cost a creator money for as long as they are
  // forgotten, so they sit above the list where they cannot be scrolled past.
  const warnings = [
    data.paymentsPaused && (
      <p className="cd-warn" key="paused">
        <b>Your site is not taking new orders.</b> Nothing new can be bought from you until you
        start again, and no fees are charged on your swaps, wallet cleanups or wishlist buys
        while it is off.
      </p>
    ),
    data.payoutDisputed && (
      <p className="cd-warn" key="disputed">
        <b>A change to where you are paid was stopped by the wallet being paid.</b> Another
        request for the same change is held for a person to look at rather than going through.
      </p>
    ),
    data.payoutChange && (
      <p className="cd-warn" key="change">
        {/* A null wallet is a removal, not a missing value: the creator asked
            to go back to being paid where they sign in. */}
        <b>Where you are paid is about to change</b>
        {data.payoutChange.to
          ? ' to ' + shortWallet(data.payoutChange.to)
          : ' back to the wallet you sign in with'}
        {data.payoutChange.held
          ? ' — held for a person to look at, so it is not counting down.'
          : data.payoutChange.effectiveAt
            ? ' on ' + whenLine(data.payoutChange.effectiveAt) + '. Either wallet can still stop it.'
            : '.'}
      </p>
    ),
  ].filter(Boolean);

  const count = data.items.length;

  return (
    <div className="sw-card cd-card">
      <div className="cd-hd">
        <h3>Needs attention</h3>
        <span className="cd-mini">
          {count === 0 ? 'nothing waiting' : count === 1 ? '1 thing' : count + ' things'}
        </span>
      </div>

      {warnings}
      {error && <p className="cd-err">{error}</p>}

      {count === 0 && !warnings.length && (
        <p className="cd-quiet">
          Nobody is waiting on you. Only things with a deadline or a person behind them show
          here, so an empty card means exactly that.
        </p>
      )}

      {data.items.map((i) => (
        <div className="cd-task" key={i.ref}>
          <span className="cd-task-ic" aria-hidden="true">{ICONS[i.kind]}</span>
          <div className="cd-t">
            <b>{title(i)}</b>
            <span>{detail(i)}</span>
          </div>
          <button type="button" className="cd-small" disabled={busy === i.ref}
            onClick={() => void clear(i.ref)}>
            {busy === i.ref ? 'Saving…' : 'Done'}
          </button>
        </div>
      ))}

      {/* Said out loud rather than left for a creator to discover: an empty
          card has to be trustworthy, and it cannot be while two of the things
          the design promises are not counted at all. */}
      <p className="cd-quiet cd-not-counted">
        Not counted yet: {data.notCounted.join(' and ')}. Merch orders need the checkout we are
        building, and renewals need domains we do not register for you yet.
      </p>
    </div>
  );
}
