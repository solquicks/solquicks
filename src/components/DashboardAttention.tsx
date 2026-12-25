'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  attentionFor, markHandled, markTimeAgreed, pausePayments, reachLinks, shortWallet,
  waitedFor, whenLine,
  type Attention, type AttentionItem, type Site,
} from '@/lib/dashboard';

// What is waiting on the creator, and a way to act on each of it.
//
// The approved design sets the rule this card lives or dies by: only a
// deadline or a person waiting belongs here, because a list that cries wolf
// stops being read. The second rule is what makes the first useful -- every
// row carries the thing to do about it and the way to reach whoever is
// waiting. Telling a creator that somebody needs them and handing them no way
// to answer is worse than telling them nothing.

const ICONS: Record<AttentionItem['kind'], string> = {
  enquiry: '💬', work: '📬', soon: '📅', confirm: '🕑',
};

function title(i: AttentionItem): string {
  if (i.kind === 'enquiry') return 'Unanswered — ' + i.service;
  if (i.kind === 'work') return 'Waiting on you — ' + i.service;
  if (i.kind === 'confirm') return 'Time to confirm — ' + i.service;
  return 'Soon — ' + i.service;
}

function detail(i: AttentionItem): string {
  const bits: string[] = [];
  if (i.who) bits.push(i.who);
  if (i.startsAt) bits.push(whenLine(i.startsAt));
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
  const [open, setOpen] = useState('');
  // The last mark made, kept only so it can be taken back. A row that has
  // left the list cannot carry its own Undo, so the card holds one.
  const [undoable, setUndoable] = useState<{ ref: string; what: string; time: boolean } | null>(null);

  const load = useCallback(async () => {
    try { setData(await attentionFor(token, site.slug)); }
    catch (e) { setError((e as Error).message); }
  }, [token, site.slug]);

  useEffect(() => { void load(); }, [load]);

  const act = async (
    ref: string, run: () => Promise<unknown>,
    undoAs?: { what: string; time: boolean },
  ) => {
    setBusy(ref); setError('');
    try {
      await run();
      await load();
      onChanged();
      setUndoable(undoAs ? { ref, ...undoAs } : null);
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(''); }
  };

  if (!data) return null;

  const warnings = [
    data.paymentsPaused && (
      <div className="cd-warn" key="paused">
        <p>
          <b>Your site is not taking new orders.</b> Nothing new can be bought from you until you
          start again, and no fees are charged on your swaps, wallet cleanups or wishlist buys
          while it is off.
        </p>
        <button type="button" className="cd-small" disabled={busy === 'pause'}
          onClick={() => void act('pause', () => pausePayments(token, site.slug, false))}>
          {busy === 'pause' ? 'Saving…' : 'Take orders again'}
        </button>
      </div>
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

      {undoable && (
        <p className="cd-undo">
          <span>{undoable.what}</span>
          <button type="button" className="cd-small" disabled={busy === undoable.ref}
            onClick={() => void act(undoable.ref, () => (
              undoable.time
                ? markTimeAgreed(token, site.slug, undoable.ref, true)
                : markHandled(token, site.slug, undoable.ref, true)
            ))}>
            Undo
          </button>
        </p>
      )}

      {count === 0 && !warnings.length && (
        <p className="cd-quiet">
          Nobody is waiting on you. Only things with a deadline or a person behind them show
          here, so an empty card means exactly that.
        </p>
      )}

      {data.items.map((i) => {
        const links = i.contact ? reachLinks(i.contact) : [];
        return (
          <div className="cd-task" key={i.ref}>
            <div className="cd-task-top">
              <span className="cd-task-ic" aria-hidden="true">{ICONS[i.kind]}</span>
              <div className="cd-t">
                <b>{title(i)}</b>
                <span>{detail(i)}</span>
              </div>
              <div className="cd-task-do">
                {(i.contact || i.brief) && (
                  <button type="button" className={'cd-small' + (open === i.ref ? ' cd-on' : '')}
                    onClick={() => setOpen(open === i.ref ? '' : i.ref)}>
                    {open === i.ref ? 'Close' : 'View'}
                  </button>
                )}
                {i.kind === 'confirm' ? (
                  <button type="button" className="cd-small" disabled={busy === i.ref}
                    onClick={() => void act(i.ref, () => markTimeAgreed(token, site.slug, i.ref),
                      { what: 'Time marked as agreed. We haven\'t messaged them.', time: true })}>
                    {busy === i.ref ? 'Saving…' : 'Confirm'}
                  </button>
                ) : (
                  <button type="button" className="cd-small" disabled={busy === i.ref}
                    onClick={() => void act(i.ref, () => markHandled(token, site.slug, i.ref),
                      { what: 'Marked as done.', time: false })}>
                    {busy === i.ref ? 'Saving…' : 'Done'}
                  </button>
                )}
              </div>
            </div>

            {open === i.ref && (
              <div className="cd-reach">
                {i.contact && <p><b>Reach them:</b> {i.contact}</p>}
                {/* On their own line, not trailing the address: on a phone a
                    lone "X" pill wrapped to the next line reads as a close
                    button. */}
                {links.length > 0 && (
                  <p className="cd-gos">
                    Open in
                    {links.map((l) => (
                      <a className="cd-go" key={l.label} href={l.href}
                        rel="noreferrer noopener" target="_blank">{l.label}</a>
                    ))}
                  </p>
                )}
                {/* Two links mean we could not tell which service it is, not
                    that they are on both. Said plainly, because opening the
                    wrong one shows a stranger somebody's booking. */}
                {links.length > 1 && (
                  <p className="cd-quiet">
                    A handle on its own could be either — ask them which before you write.
                  </p>
                )}
                {i.brief && <p className="cd-brief">{i.brief}</p>}
                {/* Said beside the button rather than left to be discovered:
                    nothing here can write to a customer yet, so Confirm only
                    records that the creator agreed the time by their own
                    means. A button that looks like it sent a message and did
                    not is how somebody misses a meeting. */}
                {i.kind === 'confirm' && (
                  <p className="cd-quiet">
                    Confirm records that you have agreed this time. It does not message them —
                    write to them yourself first.
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}

      <p className="cd-quiet cd-not-counted">
        Domain renewals will show here later. Store.fun handles merch orders.
      </p>
    </div>
  );
}
