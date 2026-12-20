'use client';

import { useCallback, useEffect, useState } from 'react';
import { siteParam, withSite } from '@/lib/site';
import {
  clearProfileSession, loadProfileSession, profileApi, saveProfileSession, type Profile,
} from '@/lib/profile';
import { useSiteState } from '@/lib/store';

// The community wishlist. Members put up something they would like, and anyone
// can buy it for them.
//
// Two things shape this screen. The first is that you can join with an email
// and no wallet at all — most people do not have one and should not have to
// make one to take part. The second is that an address is only ever asked for
// at the moment somebody buys: posting an item takes a country and a postal
// code, which is all SP3ND needs to price the thing and say whether it can be
// delivered, and a postal code is not a home.
//
// Buying is not wired up yet. It needs the second SP3ND credential, which we
// do not have, so the worker says `buying: false` and this screen is honest
// about it rather than offering a button that cannot work.

interface Item {
  id: string;
  url: string;
  title: string | null;
  note: string | null;
  country: string;
  by: string;
  handle: string | null;
  added: number;
}

interface Lists {
  community: Item[];
  owner: Item[];
  buying: boolean;
}

const COUNTRIES = ['US', 'GB', 'CA', 'AU', 'DE', 'FR', 'IT', 'ES', 'NL', 'IE', 'SE', 'PL', 'JP', 'IN'];

function shopOf(url: string): string {
  try {
    const h = new URL(url).hostname.replace(/^www\./, '');
    if (/amazon|^a\.co$|^amzn\./.test(h)) return 'Amazon';
    if (/ebay/.test(h)) return 'eBay';
    return h;
  } catch {
    return 'shop';
  }
}

export default function Wishlist({ active, onConnect }: { active: boolean; onConnect: () => void }) {
  const state = useSiteState();
  const wallet = state.wallet.pubkey;
  const walletToken = state.session.token;

  const [lists, setLists] = useState<Lists | null>(null);
  const [side, setSide] = useState<'community' | 'owner'>('community');
  const [me, setMe] = useState<Profile | null>(null);
  const [allowance, setAllowance] = useState<{ used: number; allowed: number } | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // Signing up by email: the address, then the code that proves it.
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [stage, setStage] = useState<'idle' | 'code'>('idle');

  // Adding an item.
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [country, setCountry] = useState('US');
  const [postal, setPostal] = useState('');

  const loadLists = useCallback(async () => {
    const r = await profileApi<Lists>('/api/wishlist' + siteParam('?'));
    if (r) setLists(r);
  }, []);

  const loadMe = useCallback(async () => {
    if (!walletToken && !loadProfileSession()) {
      setMe(null);
      setAllowance(null);
      return;
    }
    const r = await profileApi<{ profile: Profile | null; wishlist?: { used: number; allowed: number } }>(
      '/api/profile' + siteParam('?'),
    );
    setMe((r && r.profile) || null);
    setAllowance((r && r.wishlist) || null);
  }, [walletToken]);

  useEffect(() => {
    if (!active) return;
    void loadLists();
    void loadMe();
  }, [active, loadLists, loadMe]);

  async function sendCode() {
    setBusy(true);
    setMsg('');
    const r = await profileApi<{ sent?: boolean; error?: string }>('/api/profile/email/start', {
      method: 'POST',
      body: withSite({ email }),
    });
    setBusy(false);
    if (r && r.sent) {
      setStage('code');
      setMsg('Check your email for a six-digit code.');
    } else {
      setMsg((r && r.error) || 'Could not send that code.');
    }
  }

  async function confirmCode() {
    setBusy(true);
    setMsg('');
    const r = await profileApi<{ token?: string; expires?: number; profile?: Profile; error?: string }>(
      '/api/profile/email/verify',
      { method: 'POST', body: withSite({ email, code }) },
    );
    setBusy(false);
    if (r && r.token && r.expires) {
      saveProfileSession(r.token, r.expires);
      setStage('idle');
      setCode('');
      setMsg('');
      await loadMe();
    } else {
      setMsg((r && r.error) || 'That code did not work.');
    }
  }

  async function addItem() {
    setBusy(true);
    setMsg('');
    const r = await profileApi<{ id?: string; error?: string }>('/api/wishlist', {
      method: 'POST',
      body: withSite({ url, title, country, postal }),
    });
    setBusy(false);
    if (r && r.id) {
      setUrl('');
      setTitle('');
      setPostal('');
      await Promise.all([loadLists(), loadMe()]);
    } else {
      setMsg((r && r.error) || 'Could not add that.');
    }
  }

  async function removeItem(id: string) {
    setBusy(true);
    const r = await profileApi<{ removed?: boolean; error?: string }>('/api/wishlist/remove', {
      method: 'POST',
      body: withSite({ id }),
    });
    setBusy(false);
    if (!(r && r.removed)) setMsg((r && r.error) || 'Could not take that down.');
    await Promise.all([loadLists(), loadMe()]);
  }

  function signOutEmail() {
    clearProfileSession();
    setMe(null);
    setAllowance(null);
    void loadLists();
  }

  const shown = side === 'owner' ? (lists ? lists.owner : []) : lists ? lists.community : [];
  const canPost = !!(me && me.emailOk);
  const full = !!(allowance && allowance.used >= allowance.allowed);

  return (
    <div id="wl" className="wl">
      <p className="wl-lead">
        Put up one thing you would like, and anyone here can buy it for you. Hold a Moon Ranger
        and you can list three.
      </p>

      {/* The community's list comes first; the site's own sits behind a smaller tab. */}
      <div className="wl-sides">
        <button
          type="button"
          id="wl-side-community"
          className={'wl-side' + (side === 'community' ? ' on' : '')}
          onClick={() => setSide('community')}
        >
          Community wishlist
        </button>
        <button
          type="button"
          id="wl-side-owner"
          className={'wl-side wl-side-small' + (side === 'owner' ? ' on' : '')}
          onClick={() => setSide('owner')}
        >
          Mine
        </button>
      </div>

      {!canPost && (
        <div className="wl-join" id="wl-join">
          {/* Two ways in, and neither is the only one. A wallet is quicker for
              anyone who already has one; an email is for everybody else. */}
          {!wallet && (
            <button type="button" className="wl-connect" onClick={onConnect}>
              Connect a wallet
            </button>
          )}
          <p className="wl-or">
            {wallet
              ? 'Confirm an email so we can reach you when somebody buys your item.'
              : 'Or join with an email — no wallet needed.'}
          </p>
          {stage === 'idle' ? (
            <div className="wl-row">
              <input
                id="wl-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="button" id="wl-send-code" disabled={busy || !email} onClick={sendCode}>
                Send me a code
              </button>
            </div>
          ) : (
            <div className="wl-row">
              <input
                id="wl-code"
                inputMode="numeric"
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <button type="button" id="wl-confirm-code" disabled={busy || code.length !== 6} onClick={confirmCode}>
                Confirm
              </button>
              <button type="button" className="wl-plain" onClick={() => setStage('idle')}>
                Use another address
              </button>
            </div>
          )}
        </div>
      )}

      {canPost && (
        <div className="wl-add" id="wl-add">
          <div className="wl-whoami">
            Signed in as <strong>{me && (me.display || me.handle || me.email)}</strong>
            {allowance && (
              <span className="wl-allow">
                {' '}
                — {allowance.used} of {allowance.allowed} listed
              </span>
            )}
            {!walletToken && (
              <button type="button" className="wl-plain" onClick={signOutEmail}>
                Sign out
              </button>
            )}
          </div>
          {full ? (
            <p className="wl-full">
              {allowance && allowance.allowed === 1
                ? 'That is your one item. Take it down to swap it for something else, or hold a Moon Ranger to list three.'
                : 'That is all three. Take one down to make room.'}
            </p>
          ) : (
            <>
              <input
                id="wl-url"
                type="url"
                placeholder="Paste an Amazon or eBay link"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
              <input
                id="wl-title"
                type="text"
                placeholder="What is it? (optional)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <div className="wl-row">
                <select id="wl-country" value={country} onChange={(e) => setCountry(e.target.value)}>
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  id="wl-postal"
                  type="text"
                  placeholder="Postal code"
                  value={postal}
                  onChange={(e) => setPostal(e.target.value)}
                />
                <button type="button" id="wl-add-btn" disabled={busy || !url || !postal} onClick={addItem}>
                  Add it
                </button>
              </div>
              {/* Said plainly, because handing over any part of an address
                  deserves to be explained before it is typed, not after. */}
              <p className="wl-why">
                Only the country and postal code — enough to price it and check it can be
                delivered. Your street address is asked for by email at the moment someone buys,
                used once, and not kept. Nobody buying ever sees it.
              </p>
            </>
          )}
        </div>
      )}

      {msg && (
        <p className="wl-msg" id="wl-msg">
          {msg}
        </p>
      )}

      <ul className="wl-list" id="wl-list">
        {shown.map((it) => (
          <li key={it.id} className="wl-item">
            <a href={it.url} target="_blank" rel="noopener noreferrer">
              {it.title || shopOf(it.url) + ' item'}
            </a>
            <span className="wl-meta">
              {shopOf(it.url)} · ships to {it.country} · {side === 'owner' ? 'mine' : it.by}
            </span>
            {lists && lists.buying ? (
              <button type="button" className="wl-buy">
                Buy this
              </button>
            ) : (
              <span className="wl-soon" title="Waiting on the SP3ND credential">
                Buying opens soon
              </span>
            )}
            {me && it.handle && me.handle === it.handle && (
              <button type="button" className="wl-plain" onClick={() => removeItem(it.id)}>
                Take down
              </button>
            )}
          </li>
        ))}
        {!shown.length && (
          <li className="wl-empty">
            {side === 'owner' ? 'Nothing on my list yet.' : 'Nothing here yet — be the first.'}
          </li>
        )}
      </ul>
    </div>
  );
}
