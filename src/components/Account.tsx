'use client';

import { useCallback, useEffect, useState } from 'react';
import { profileApi, signedIn } from '@/lib/profile';
import { siteParam, withSite } from '@/lib/site';
import { useSiteState } from '@/lib/store';
import { short } from '@/lib/wallet/wallet';

interface Me {
  id: string;
  handle: string | null;
  display: string | null;
  bio: string | null;
  wallet: string | null;
  email: string | null;
  emailOk: boolean;
  ranger: boolean;
}

interface Allowance {
  used: number;
  allowed: number;
}

export interface AccountProps {
  active: boolean;
  onConnect: () => void;
  onSwitch: (tab: string) => void;
}

// A member's own page. Everyone who signs in gets one, by wallet or by email,
// because a community cannot be built only out of people who already hold a
// Solana wallet.
export default function Account({ active, onConnect, onSwitch }: AccountProps) {
  const state = useSiteState();
  const wallet = state.wallet.pubkey;
  const walletToken = state.session.token;

  const [me, setMe] = useState<Me | null>(null);
  const [allowance, setAllowance] = useState<Allowance | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  // The editable fields, kept apart from `me` so a half-typed handle is never
  // mistaken for what is saved.
  const [draft, setDraft] = useState({ handle: '', display: '', bio: '' });
  const [dirty, setDirty] = useState(false);

  // Adding an email to a wallet account, or signing in with one.
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);

  const load = useCallback(async () => {
    const r = await profileApi<{ profile?: Me | null; wishlist?: Allowance }>('/api/profile' + siteParam('?'));
    setLoaded(true);
    if (r && r.profile) {
      setMe(r.profile);
      setAllowance(r.wishlist || null);
      if (!dirty) {
        setDraft({
          handle: r.profile.handle || '',
          display: r.profile.display || '',
          bio: r.profile.bio || '',
        });
      }
    } else {
      setMe(null);
      setAllowance(null);
    }
  }, [dirty]);

  useEffect(() => {
    if (!active) return;
    void load();
  }, [active, walletToken, load]);

  async function save() {
    setBusy(true);
    setMsg('');
    const r = await profileApi<{ profile?: Me; error?: string }>('/api/profile', {
      method: 'POST',
      body: withSite(draft),
    });
    setBusy(false);
    if (r && r.profile) {
      setDirty(false);
      setMsg('Saved.');
      await load();
    } else {
      setMsg((r && r.error) || 'That could not be saved.');
    }
  }

  async function sendCode() {
    setBusy(true);
    setMsg('');
    const r = await profileApi<{ ok?: boolean; error?: string }>('/api/profile/email/start', {
      method: 'POST',
      body: withSite({ email }),
    });
    setBusy(false);
    if (r && r.ok) {
      setSent(true);
      setMsg('Check your inbox for a six-digit code.');
    } else {
      setMsg((r && r.error) || 'We could not send that just now.');
    }
  }

  async function confirmCode() {
    setBusy(true);
    setMsg('');
    const r = await profileApi<{ ok?: boolean; error?: string }>('/api/profile/email/verify', {
      method: 'POST',
      body: withSite({ email, code }),
    });
    setBusy(false);
    if (r && r.ok) {
      setSent(false);
      setCode('');
      setMsg('Email confirmed.');
      await load();
    } else {
      setMsg((r && r.error) || 'That code did not match.');
    }
  }

  if (!wallet && !signedIn()) {
    return (
      <div className="acct">
        <h2>Your profile</h2>
        <p className="acct-lead">
          Sign in to get a page of your own. A wallet or an email will do — a wallet is not
          required to be part of the community.
        </p>
        <button type="button" className="acct-cta" onClick={onConnect}>Connect a wallet</button>
        <p className="acct-or">Or join with an email, on the Wishlist tab — no wallet needed.</p>
      </div>
    );
  }

  if (!loaded) return <div className="acct"><p className="acct-lead">Loading…</p></div>;

  return (
    <div className="acct">
      <h2>Your profile</h2>

      <div className="acct-card">
        <div className="acct-who">
          <span className="acct-name" id="acct-name">
            {me?.display || me?.handle || (wallet ? short(wallet) : 'Member')}
          </span>
          {me?.ranger && <span className="acct-badge" id="acct-ranger">Moon Ranger</span>}
        </div>
        {wallet && <p className="acct-meta" id="acct-wallet">{short(wallet)}</p>}
        <p className="acct-meta" id="acct-email">
          {me?.email
            ? me.emailOk
              ? me.email + ' · confirmed'
              : me.email + ' · not confirmed yet'
            : 'No email yet'}
        </p>
      </div>

      {/* An email is not required, but almost everything sociable needs a way
          to reach somebody, so it is worth asking for plainly. */}
      {!me?.emailOk && (
        <div className="acct-card">
          <h3>Add an email</h3>
          <p className="acct-why">
            It is how we tell you a wishlist item sold, or ask where a parcel should go. We never
            show it to anyone else.
          </p>
          {!sent ? (
            <>
              <input
                id="acct-email-in" type="email" placeholder="you@example.com"
                value={email} onChange={(e) => setEmail(e.target.value)}
              />
              <button type="button" id="acct-send-code" disabled={busy || !email.includes('@')} onClick={sendCode}>
                Send a code
              </button>
            </>
          ) : (
            <>
              <input
                id="acct-code" type="text" inputMode="numeric" placeholder="Six-digit code"
                value={code} onChange={(e) => setCode(e.target.value)}
              />
              <button type="button" id="acct-confirm-code" disabled={busy || code.length < 6} onClick={confirmCode}>
                Confirm
              </button>
            </>
          )}
        </div>
      )}

      <div className="acct-card">
        <h3>How you appear</h3>
        <label className="acct-label" htmlFor="acct-handle">Handle</label>
        <input
          id="acct-handle" type="text" placeholder="foxfan" maxLength={24}
          value={draft.handle}
          onChange={(e) => { setDraft({ ...draft, handle: e.target.value }); setDirty(true); }}
        />
        <label className="acct-label" htmlFor="acct-display">Display name</label>
        <input
          id="acct-display" type="text" placeholder="Fox Fan" maxLength={48}
          value={draft.display}
          onChange={(e) => { setDraft({ ...draft, display: e.target.value }); setDirty(true); }}
        />
        <label className="acct-label" htmlFor="acct-bio">About you</label>
        <textarea
          id="acct-bio" rows={3} maxLength={280} placeholder="A line or two."
          value={draft.bio}
          onChange={(e) => { setDraft({ ...draft, bio: e.target.value }); setDirty(true); }}
        />
        <button type="button" id="acct-save" disabled={busy || !dirty} onClick={save}>
          {dirty ? 'Save' : 'Saved'}
        </button>
      </div>

      {allowance && (
        <div className="acct-card">
          <h3>Community wishlist</h3>
          <p className="acct-meta" id="acct-allowance">
            {allowance.used} of {allowance.allowed} {allowance.allowed === 1 ? 'item' : 'items'} posted
          </p>
          <p className="acct-why">
            {me?.ranger
              ? 'Holding a Moon Ranger, so you can list three.'
              : 'Hold a Moon Ranger and you can list three instead of one.'}
          </p>
          <button type="button" className="acct-cta" id="acct-to-wishlist" onClick={() => onSwitch('wishlist')}>
            Go to the wishlist
          </button>
        </div>
      )}

      {msg && <p className="acct-msg" id="acct-msg">{msg}</p>}
    </div>
  );
}
