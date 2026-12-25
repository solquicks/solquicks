'use client';

import { useState } from 'react';
import {
  cancelPayeeChange, pausePayments, shortWallet, startOwnerChange, startPayeeChange,
  submitOwnerChange, submitPayeeChange, type Site,
} from '@/lib/dashboard';
import { useSiteState } from '@/lib/store';
import { signMessage } from '@/lib/wallet/sign';

// The three wallets, and the two flows that move them.
//
// Apart from the rest of the dashboard on purpose: everything in "Edit my
// site" changes how a site looks, and one control here changes where its
// money goes. They should not read as the same kind of decision.
//
// Both flows are start-then-submit. The first call returns the exact words to
// sign, which are shown in full before anything is signed: somebody about to
// hand over a site or redirect their income should be able to read what they
// are agreeing to, not trust that a button does what its label says.

interface Props {
  token: string;
  site: Site;
  onSaved: () => void;
  onConnect: () => Promise<void>;
}

type Flow = null | 'payee' | 'owner';

function Pending({ site, token, onSaved }: { site: Site; token: string; onSaved: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const change = site.payoutChange;
  if (!change) return null;

  const stop = async () => {
    setBusy(true); setError('');
    try { await cancelPayeeChange(token, site.slug); onSaved(); }
    catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  return (
    <div className="cd-waiting">
      {change.held ? (
        <>
          <b>This one is waiting on us.</b> The wallet you are paid at stopped your last request,
          so we will not move it automatically — somebody here has to check it with you first.
          You can pause payments in the meantime, so nothing more arrives there.
        </>
      ) : (
        <>
          <b>A change is waiting.</b> From{' '}
          {change.effectiveAt ? new Date(change.effectiveAt).toLocaleString() : 'soon'} you will be
          paid at <code>{change.to ? shortWallet(change.to) : 'the wallet you sign in with'}</code>.
          Either wallet can stop it before then.
        </>
      )}
      {error && <p className="cd-err">{error}</p>}
      <div className="cd-item-acts">
        <button type="button" className="cd-small" disabled={busy} onClick={() => void stop()}>
          {busy ? 'Stopping…' : 'Stop this change'}
        </button>
      </div>
    </div>
  );
}

export default function DashboardWallets({ token, site, onSaved, onConnect }: Props) {
  const { wallet } = useSiteState();
  const [flow, setFlow] = useState<Flow>(null);
  const [next, setNext] = useState('');
  const [words, setWords] = useState('');
  const [nonce, setNonce] = useState('');
  const [needsPayee, setNeedsPayee] = useState(false);
  const [waits, setWaits] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const reset = () => {
    setFlow(null); setNext(''); setWords(''); setNonce('');
    setNeedsPayee(false); setWaits(0); setError(''); setDone('');
  };

  // Signing needs the wallet itself, not the session: being signed in proves
  // somebody logged in once, which is exactly what must not be enough here.
  const signer = async () => {
    if (!wallet.active || !wallet.pubkey) { await onConnect(); throw new Error('connect the wallet first'); }
    return { provider: wallet.active, pubkey: wallet.pubkey };
  };

  const begin = async (which: 'payee' | 'owner') => {
    setBusy(true); setError(''); setDone('');
    try {
      const started = which === 'payee'
        ? await startPayeeChange(token, site.slug, next.trim() || null)
        : await startOwnerChange(token, site.slug, next.trim());
      setWords(started.message);
      setNonce(started.nonce);
      setNeedsPayee(started.needsPayoutSignature !== false);
      setWaits(started.waitsHours || 0);
      setFlow(which);
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  const finish = async () => {
    setBusy(true); setError('');
    try {
      const { provider, pubkey } = await signer();
      const mine = await signMessage(provider, pubkey, words);
      if (flow === 'payee') {
        // The new wallet signs too, which is what proves somebody holds it --
        // and catches a mistyped address before an income goes somewhere
        // nobody can open. Removing one names nobody new, so it signs nothing.
        let theirs: string | undefined;
        if (needsPayee) {
          theirs = await signMessage(provider, next.trim(), words);
        }
        const out = await submitPayeeChange(token, nonce, mine, theirs);
        setDone(out.held
          ? 'Held for us to check with you.'
          : out.effectiveAt
            ? 'Asked for. It takes effect in ' + waits + ' hours unless either wallet stops it.'
            : 'Done — this is where you are paid now.');
      } else {
        const theirs = await signMessage(provider, next.trim(), words);
        await submitOwnerChange(token, nonce, mine, theirs);
        setDone('Handed over. Only the new wallet can open this dashboard now.');
      }
      onSaved();
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  const pause = async (paused: boolean) => {
    setBusy(true); setError('');
    try { await pausePayments(token, site.slug, paused); onSaved(); }
    catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  const panels = (
    <>
      {flow && !words && (
        <div className="cd-edit">
          <div className="cd-edit-hd">
            <b>{flow === 'owner' ? 'Hand this site over' : 'Change where you are paid'}</b>
            <button type="button" className="cd-x" onClick={reset}>Cancel</button>
          </div>
          {flow === 'owner' ? (
            <p className="cd-warn">
              <b>This wallet also signs you in.</b> After the change, only the new wallet can open
              this dashboard. Where you are paid does not move with it.
            </p>
          ) : (
            <p className="cd-quiet">
              A wallet that only receives money. It cannot open this page, edit the site or
              moderate anything. Leave it empty to go back to being paid where you sign in.
            </p>
          )}
          <label className="cd-field">
            <span>{flow === 'owner' ? 'The wallet taking it over' : 'Where to pay you'}</span>
            <input value={next} onChange={(e) => setNext(e.target.value)} placeholder="Wallet address" />
          </label>
          {error && <p className="cd-err">{error}</p>}
          <button type="button" className="cd-go" disabled={busy || (flow === 'owner' && !next.trim())}
            onClick={() => void begin(flow)}>
            {busy ? 'Checking…' : 'Continue'}
          </button>
        </div>
      )}

      {flow && words && (
        <div className="cd-edit">
          <div className="cd-edit-hd">
            <b>Read this, then sign it</b>
            <button type="button" className="cd-x" onClick={reset}>Cancel</button>
          </div>
          <pre className="cd-words">{words}</pre>
          <p className="cd-quiet">
            {needsPayee || flow === 'owner'
              ? 'Your wallet signs this, then the other one does. Two prompts.'
              : 'Your wallet signs this. One prompt.'}
            {waits > 0 && ' It then waits ' + waits + ' hours, and either wallet can stop it in that time.'}
          </p>
          {error && <p className="cd-err">{error}</p>}
          {done && <p className="cd-ok">{done}</p>}
          {!done && (
            <button type="button" className="cd-go" disabled={busy} onClick={() => void finish()}>
              {busy ? 'Waiting for the wallet…' : 'Sign it'}
            </button>
          )}
          {done && <button type="button" className="cd-small" onClick={reset}>Close</button>}
        </div>
      )}
    </>
  );

  return (
    <div className="sw-card cd-card cd-wallets">
      <div className="cd-hd">
        <h3>Wallets for {site.name}</h3>
        <span className="cd-mini">each does one job</span>
      </div>

      <div className="cd-rows">
        <div className="cd-row">
          <div className="cd-t">
            <b>Signs in</b>
            <span>Opens this page, edits the site, moderates your lists</span>
            <code>{shortWallet(site.ownerWallet)}</code>
          </div>
          <button type="button" className={'cd-small' + (flow === 'owner' ? ' cd-on' : '')}
            onClick={() => (flow === 'owner' ? reset() : (reset(), setFlow('owner')))}>
            {flow === 'owner' ? 'Close' : 'Hand over'}
          </button>
        </div>
        {flow === 'owner' && panels}

        <div className="cd-row">
          <div className="cd-t">
            <b>Gets paid</b>
            <span>
              {site.payoutWallet
                ? 'Receives money only — it cannot open this page or change anything'
                : 'Not set, so you are paid at the wallet you sign in with'}
            </span>
            <code>{shortWallet(site.payoutWallet || site.ownerWallet)}</code>
          </div>
          <button type="button" className={'cd-small' + (flow === 'payee' ? ' cd-on' : '')}
            onClick={() => (flow === 'payee' ? reset() : (reset(), setFlow('payee')))}>
            {flow === 'payee' ? 'Close' : 'Change'}
          </button>
        </div>
        {flow === 'payee' && panels}

        <div className="cd-row">
          <div className="cd-t">
            <b>Backup</b>
            <span>Not set up yet. Gets your site back if the signing-in wallet is ever lost</span>
          </div>
          <span className="cd-soon">Soon</span>
        </div>
      </div>

      <Pending site={site} token={token} onSaved={onSaved} />

      {site.paymentsPaused ? (
        <div className="cd-warn">
          <b>Your site is not taking new orders.</b> Anything already being paid for still goes
          through, to the address it was shown.
          <div className="cd-item-acts">
            <button type="button" className="cd-small" disabled={busy} onClick={() => void pause(false)}>
              Take orders again
            </button>
          </div>
        </div>
      ) : (
        <div className="cd-item-acts cd-pause">
          <button type="button" className="cd-small" disabled={busy} onClick={() => void pause(true)}>
            Stop taking new orders
          </button>
          <span className="cd-quiet">Use this if you are not sure where your money is going.</span>
        </div>
      )}

      <p className="cd-warn">
        Changing where you are paid needs a signature from the new wallet as well as this one.
        Being signed in is not proof you still hold a wallet, so a stolen login can never move
        your income on its own.
      </p>
    </div>
  );
}
