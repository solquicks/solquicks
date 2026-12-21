'use client';

import { useCallback, useEffect, useState } from 'react';
import { PublicKey, TransactionInstruction } from '@solana/web3.js';
import { Buffer } from 'buffer';
import { errorText, sendInstructions, usdcTransferIx } from '@/lib/send';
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

interface Claim {
  id: string;
  status: string;
  title: string;
  url: string;
  total: string | null;
  fee: string | null;
  currency: string;
  order: string | null;
  why: string | null;
}

interface Owed {
  claim: string;
  payTo: string;
  amount: string;
  total: string;
  memo: string | null;
  fee: { to: string; amount: string; shown: string } | null;
}

// SP3ND ties a payment to its order with a memo, so the memo has to ride in
// the same transaction as the money.
const MEMO_PROGRAM = 'MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr';
function memoIx(text: string): TransactionInstruction {
  return new TransactionInstruction({
    programId: new PublicKey(MEMO_PROGRAM),
    keys: [],
    data: Buffer.from(new TextEncoder().encode(text)),
  });
}

// Where the member landed from the link in their email.
function askFromUrl(): { claim: string; token: string } | null {
  if (typeof window === 'undefined') return null;
  const q = new URLSearchParams(window.location.search || '');
  const hash = window.location.hash || '';
  const inHash = hash.includes('?') ? new URLSearchParams(hash.slice(hash.indexOf('?') + 1)) : null;
  const claim = q.get('claim') || (inHash && inHash.get('claim')) || '';
  const token = q.get('t') || (inHash && inHash.get('t')) || '';
  return claim && token ? { claim, token } : null;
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

  // Buying, and being bought for.
  const [claims, setClaims] = useState<Claim[]>([]);
  const [ask, setAsk] = useState<{ claim: string; token: string } | null>(null);
  const [addr, setAddr] = useState({
    name: '', address1: '', address2: '', city: '', state: '', postalCode: '', country: '', phone: '',
  });
  const [askDone, setAskDone] = useState('');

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

  const loadClaims = useCallback(async () => {
    if (!walletToken) {
      setClaims([]);
      return;
    }
    const r = await profileApi<{ claims?: Claim[] }>('/api/wishlist/claim' + siteParam('?'));
    setClaims((r && r.claims) || []);
  }, [walletToken]);

  useEffect(() => {
    if (!active) return;
    setAsk(askFromUrl());
    void loadLists();
    void loadMe();
    void loadClaims();
  }, [active, loadLists, loadMe, loadClaims]);

  async function buyIt(id: string) {
    setBusy(true);
    setMsg('');
    const r = await profileApi<{ claim?: string; error?: string }>('/api/wishlist/claim', {
      method: 'POST',
      body: withSite({ id }),
    });
    setBusy(false);
    if (r && r.claim) {
      setMsg('Asked them for a delivery address. We will email you the total once they answer — nothing is taken until then.');
      await Promise.all([loadLists(), loadClaims()]);
    } else {
      setMsg((r && r.error) || 'Could not start that.');
    }
  }

  async function submitAddress() {
    if (!ask) return;
    setBusy(true);
    setMsg('');
    const r = await profileApi<{ status?: string; error?: string }>('/api/wishlist/address', {
      method: 'POST',
      body: { claim: ask.claim, token: ask.token, ...addr },
    });
    setBusy(false);
    if (r && r.status) {
      setAsk(null);
      setAskDone(
        r.status === 'quoted'
          ? 'Thank you — they have been sent the total. Nothing else is needed from you.'
          : 'Thank you — this one is being priced by hand, which is normal. We will take it from here.',
      );
    } else {
      setMsg((r && r.error) || 'That could not be saved.');
    }
  }

  // Two transfers in one transaction: SP3ND's exact amount with its memo, and
  // this site's one percent. They go together so the fee cannot land without
  // the payment that justifies it.
  async function payFor(claim: Claim) {
    setBusy(true);
    setMsg('');
    try {
      const owed = await profileApi<Owed & { error?: string }>('/api/wishlist/pay', {
        method: 'POST',
        body: withSite({ claim: claim.id }),
      });
      if (!owed || !owed.payTo) throw new Error((owed && owed.error) || 'Could not work out what to pay.');
      const ix = [await usdcTransferIx(owed.payTo, BigInt(owed.amount))];
      if (owed.memo) ix.push(memoIx(owed.memo));
      if (owed.fee) ix.push(await usdcTransferIx(owed.fee.to, BigInt(owed.fee.amount)));
      const signature = await sendInstructions(ix);
      const done = await profileApi<{ status?: string; error?: string }>('/api/wishlist/paid', {
        method: 'POST',
        body: withSite({ claim: claim.id, signature }),
      });
      if (done && done.status === 'paid') {
        setMsg('Paid. They have been told it is on its way.');
      } else {
        // The money has gone; only our record of it is behind. Saying so
        // honestly beats implying the payment failed.
        setMsg((done && done.error) || 'Paid, but we could not confirm it yet. It will catch up.');
      }
      await Promise.all([loadLists(), loadClaims()]);
    } catch (e) {
      setMsg(errorText(e));
    } finally {
      setBusy(false);
    }
  }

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
  // Signed in is enough to post. An email is asked for alongside, not as a
  // toll gate: it is needed the day somebody buys, and that day may not come.
  const canPost = !!me;
  const reachable = !!(me && me.emailOk);
  const full = !!(allowance && allowance.used >= allowance.allowed);

  return (
    <div id="wl" className="wl">
      <p className="wl-lead">
        Put up one thing you would like, and anyone here can buy it for you. Hold a Moon Ranger
        and you can list three.
      </p>

      {/* Reached from the link in the email. This is the only screen that asks
          for a street address, and it is only ever shown once somebody has
          actually decided to buy. */}
      {ask && (
        <div className="wl-ask" id="wl-ask">
          <h3>Where should it go?</h3>
          <p className="wl-why">
            Somebody wants to buy this for you. We pass this straight to the shop and do not keep
            it — the person paying never sees it.
          </p>
          {([
            ['name', 'Full name'],
            ['address1', 'Address'],
            ['address2', 'Flat, suite (optional)'],
            ['city', 'City'],
            ['state', 'State or region (optional)'],
            ['postalCode', 'Postal code'],
            ['country', 'Country'],
            ['phone', 'Phone (optional)'],
          ] as [keyof typeof addr, string][]).map(([key, label]) => (
            <input
              key={key}
              id={'wl-addr-' + key}
              type="text"
              placeholder={label}
              value={addr[key]}
              onChange={(e) => setAddr({ ...addr, [key]: e.target.value })}
            />
          ))}
          <button
            type="button"
            id="wl-addr-send"
            disabled={busy || !addr.name || !addr.address1 || !addr.city || !addr.postalCode || !addr.country}
            onClick={submitAddress}
          >
            Send it to the shop
          </button>
        </div>
      )}
      {askDone && <p className="wl-done" id="wl-ask-done">{askDone}</p>}

      {/* What this buyer has in flight. A claim sits here while the member is
          being asked for an address, then becomes something to pay. */}
      {!!claims.length && (
        <div className="wl-orders" id="wl-orders">
          <h3>Things you are buying</h3>
          <ul>
            {claims.map((c) => (
              <li key={c.id} className="wl-order">
                <span className="wl-order-what">{c.title}</span>
                {c.status === 'asking' && <span className="wl-meta">waiting for their address</span>}
                {c.status === 'reviewing' && <span className="wl-meta">being priced by hand</span>}
                {c.status === 'failed' && (
                  <span className="wl-meta">could not be delivered — nothing was charged</span>
                )}
                {c.status === 'paid' && <span className="wl-meta">paid{c.order ? ' · ' + c.order : ''}</span>}
                {c.status === 'quoted' && (
                  <>
                    <span className="wl-meta">
                      {c.total} {c.currency}
                      {c.fee ? ' + ' + c.fee + ' fee' : ''}
                    </span>
                    <button type="button" className="wl-buy" disabled={busy} onClick={() => payFor(c)}>
                      Pay {c.total} {c.currency}
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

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

      {!reachable && (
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
              ? 'Add an email and we can tell you when somebody buys your item. You can post without one.'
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
              <button
                type="button"
                className="wl-buy"
                disabled={busy || !wallet}
                title={wallet ? '' : 'Connect a wallet to buy'}
                onClick={() => buyIt(it.id)}
              >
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
