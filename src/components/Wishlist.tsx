'use client';

import { useCallback, useEffect, useState } from 'react';
import { PublicKey, TransactionInstruction } from '@solana/web3.js';
import { Buffer } from 'buffer';
import { errorText, sendInstructions, usdcTransferIx } from '@/lib/send';
import { onOwnDomain, siteParam, withSite } from '@/lib/site';
import { POINTS_API } from '@/lib/config';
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
  // `summary` is what the thing is; `note` is why the member wants it. Both,
  // because the reason only lands once you know the object.
  summary: string | null;
  note: string | null;
  // An address on the worker, not the bytes. The list used to carry every
  // picture inline, which made a long list a multi-megabyte response and read
  // all of it out of D1 on every load.
  photo: string | null;
  // The member's own rough figure, shown as "~$99". Never a promise: the real
  // total comes from the shop at checkout.
  price: number | null;
  country: string;
  by: string;
  handle: string | null;
  avatar: string | null;
  added: number;
}

interface Lists {
  community: Item[];
  owner: Item[];
  buying: boolean;
  // True when the person reading this owns the page. Draws a Take down button
  // on other people's rows; the worker checks again before removing anything.
  moderator?: boolean;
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
  /** Our slice of the storefront's fee. Absent from an older worker. */
  ourFee?: { to: string; amount: number } | null;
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

/**
 * A picture of the thing, shrunk to a 256px square in the browser before it is
 * sent. The worker takes only a small data URL of a raster image, so resizing
 * here is what makes an ordinary photo or screenshot acceptable at all.
 *
 * Contained, not cropped: a product shot is usually the whole point of the
 * frame, and taking the middle square out of one is how you lose the product.
 * The gaps are filled with the card colour so it does not read as a hole.
 *
 * Never SVG — that is a document that can carry script, and this is rendered
 * on a page strangers read. The worker refuses it too; this is the helpful
 * half, that is the enforcing half.
 */
async function itemPhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('no canvas');
  g.fillStyle = '#FBF7EF';
  g.fillRect(0, 0, size, size);
  const scale = Math.min(size / bitmap.width, size / bitmap.height);
  const w = bitmap.width * scale;
  const h = bitmap.height * scale;
  g.drawImage(bitmap, (size - w) / 2, (size - h) / 2, w, h);
  return canvas.toDataURL('image/webp', 0.85);
}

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
  // Read in an effect, not during render: a static export has no window, so
  // rendering the solquicks.com version first would flash an offer that does
  // not work here.
  const [ownDomain, setOwnDomain] = useState(false);
  useEffect(() => { setOwnDomain(onOwnDomain()); }, []);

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
  const [summary, setSummary] = useState('');
  const [note, setNote] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');
  const [country, setCountry] = useState('US');
  const [postal, setPostal] = useState('');
  // Which of my own rows is open for editing, and the fields while it is.
  const [editing, setEditing] = useState<string | null>(null);
  const [hadPhoto, setHadPhoto] = useState(false);
  const [dropPhoto, setDropPhoto] = useState(false);
  const [draft, setDraft] = useState({ title: '', summary: '', note: '', price: '', image: '' });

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
      // The storefront's fee, then ours out of it. `fee.amount` already has
      // our slice taken off, so the buyer is charged the same total either
      // way -- an older worker sends no ourFee and the whole fee is theirs.
      if (owed.fee) ix.push(await usdcTransferIx(owed.fee.to, BigInt(owed.fee.amount)));
      if (owed.ourFee && owed.ourFee.amount > 0) {
        ix.push(await usdcTransferIx(owed.ourFee.to, BigInt(owed.ourFee.amount)));
      }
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
      body: withSite({ url, title, summary, note, price, image, country, postal }),
    });
    setBusy(false);
    if (r && r.id) {
      setUrl('');
      setTitle('');
      setSummary('');
      setNote('');
      setPrice('');
      setImage('');
      setPostal('');
      await Promise.all([loadLists(), loadMe()]);
    } else {
      setMsg((r && r.error) || 'Could not add that.');
    }
  }

  function startEdit(it: Item) {
    setEditing(it.id);
    setDraft({
      title: it.title || '',
      summary: it.summary || '',
      note: it.note || '',
      price: it.price === null ? '' : String(it.price),
      // Empty does not mean "no picture" here, it means "not touched". The
      // picture is no longer in the list to copy, and the worker leaves out
      // what an edit does not mention -- so saying nothing keeps it.
      image: '',
    });
    setHadPhoto(!!it.photo);
    setDropPhoto(false);
  }

  async function saveEdit(id: string) {
    setBusy(true);
    setMsg('');
    // image is sent only when there is something to say about it: a new one,
    // or an empty string to take the old one off. Left out otherwise, which
    // is what tells the worker to leave it alone.
    const { image, ...rest } = draft;
    const body: Record<string, unknown> = { id, ...rest };
    if (image) body.image = image;
    else if (dropPhoto) body.image = '';
    const r = await profileApi<{ saved?: boolean; error?: string }>('/api/wishlist/edit', {
      method: 'POST',
      body: withSite(body),
    });
    setBusy(false);
    if (r && r.saved) {
      setEditing(null);
      await loadLists();
    } else {
      setMsg((r && r.error) || 'Could not save that.');
    }
  }

  async function pickPhoto(file: File | null, onReady: (data: string) => void) {
    if (!file) return;
    try {
      onReady(await itemPhoto(file));
    } catch {
      setMsg('That file could not be read as a picture.');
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
          {/* The email half is hidden on a creator's own domain: Privy's
              cookies are per parent domain, so joining by email there cannot
              work, and offering it would strand somebody mid sign-up. The
              wishlist itself stays on solquicks.com for a separate reason --
              two of its routes collect a real delivery address -- which the
              Worker enforces whatever this shows. */}
          {!ownDomain && (
          <p className="wl-or">
            {wallet
              ? 'Add an email and we can tell you when somebody buys your item. You can post without one.'
              : 'Or join with an email — no wallet needed.'}
          </p>
          )}
          {ownDomain ? null : stage === 'idle' ? (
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
                placeholder="Name of the thing (optional)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <input
                id="wl-summary"
                type="text"
                placeholder="What is it, in a line? (optional)"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
              {/* The one that actually makes somebody buy it. Last of the
                  three because it is the one worth thinking about. */}
              <textarea
                id="wl-note"
                rows={2}
                placeholder="Why do you want it? (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <div className="wl-row">
                <input
                  id="wl-price"
                  type="number"
                  min="0"
                  placeholder="Roughly $ (optional)"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
                <label className="wl-file" id="wl-photo">
                  {image ? 'Change picture' : 'Add a picture'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => pickPhoto(e.target.files && e.target.files[0], setImage)}
                  />
                </label>
                {image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="wl-thumb" src={image} alt="" />
                )}
              </div>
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
            <div className="wl-shot">
              {it.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={POINTS_API + it.photo} alt="" loading="lazy" />
              ) : (
                <span className="wl-noshot">{(it.title || shopOf(it.url))[0].toUpperCase()}</span>
              )}
            </div>
            <div className="wl-body">
              <div className="wl-top">
                <a className="wl-name" href={it.url} target="_blank" rel="noopener noreferrer">
                  {it.title || shopOf(it.url) + ' item'}
                </a>
                {it.price !== null && (
                  // Tilde and all: this is the member's own figure, and the
                  // real total comes from the shop at checkout.
                  <span className="wl-price" title="Roughly — the real price is shown at checkout">
                    ~${it.price.toFixed(2).replace(/\.00$/, '')}
                  </span>
                )}
              </div>
              {it.summary && <p className="wl-what">{it.summary}</p>}
              {it.note && <p className="wl-quote">{it.note}</p>}
              <div className="wl-foot">
                <span className="wl-who">
                  <span className="wl-pfp">
                    {it.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={it.avatar} alt="" />
                    ) : (
                      (it.by || '?')[0].toUpperCase()
                    )}
                  </span>
                  {side === 'owner' ? 'mine' : it.by} · {shopOf(it.url)} · ships to {it.country}
                </span>
                <span className="wl-acts">
                  {me && it.handle && me.handle === it.handle ? (
                    <>
                      <button type="button" className="wl-plain" onClick={() => startEdit(it)}>
                        Edit
                      </button>
                      <button type="button" className="wl-plain" onClick={() => removeItem(it.id)}>
                        Take down
                      </button>
                    </>
                  ) : (
                    <>
                      {lists && lists.moderator && (
                        // The page's owner, on somebody else's item. Their
                        // shopfront, their call -- and until this existed a
                        // member could leave a picture on it that only they
                        // could take back off.
                        <button type="button" className="wl-plain" onClick={() => removeItem(it.id)}>
                          Take down
                        </button>
                      )}
                      {lists && lists.buying ? (
                    <button
                      type="button"
                      className="wl-buy"
                      disabled={busy || !wallet}
                      title={wallet ? '' : 'Connect a wallet to buy'}
                      onClick={() => buyIt(it.id)}
                    >
                      Buy this for {it.by}
                    </button>
                      ) : (
                        <span className="wl-soon" title="Waiting on the SP3ND connection">
                          Buying opens soon
                        </span>
                      )}
                    </>
                  )}
                </span>
              </div>

              {editing === it.id && (
                <div className="wl-edit">
                  <input
                    type="text"
                    placeholder="Name of the thing"
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  />
                  <input
                    type="text"
                    placeholder="What is it, in a line?"
                    value={draft.summary}
                    onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                  />
                  <textarea
                    placeholder="Why do you want it?"
                    rows={2}
                    value={draft.note}
                    onChange={(e) => setDraft({ ...draft, note: e.target.value })}
                  />
                  <div className="wl-row">
                    <input
                      type="number"
                      min="0"
                      placeholder="Roughly $"
                      value={draft.price}
                      onChange={(e) => setDraft({ ...draft, price: e.target.value })}
                    />
                    <label className="wl-file">
                      {draft.image || (hadPhoto && !dropPhoto) ? 'Change picture' : 'Add a picture'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) =>
                          pickPhoto(e.target.files && e.target.files[0], (d) =>
                            setDraft({ ...draft, image: d }),
                          )
                        }
                      />
                    </label>
                    {(draft.image || (hadPhoto && !dropPhoto)) && (
                      <button
                        type="button"
                        className="wl-plain"
                        onClick={() => { setDraft({ ...draft, image: '' }); setDropPhoto(true); }}
                      >
                        Remove picture
                      </button>
                    )}
                    {dropPhoto && !draft.image && <span className="wl-meta">Picture will be removed</span>}
                  </div>
                  <div className="wl-row">
                    <button type="button" disabled={busy} onClick={() => saveEdit(it.id)}>
                      Save
                    </button>
                    <button type="button" className="wl-plain" onClick={() => setEditing(null)}>
                      Cancel
                    </button>
                  </div>
                  <p className="wl-why">
                    The link and where it ships cannot be changed here — both decide what is
                    actually bought and where it goes. Take it down and add it again to change
                    those.
                  </p>
                </div>
              )}
            </div>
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
