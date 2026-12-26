'use client';

import { useCallback, useEffect, useState } from 'react';
import { profileApi, signedIn } from '@/lib/profile';
import { onOwnDomain, siteParam, withSite } from '@/lib/site';
import { useSiteState } from '@/lib/store';
import { short } from '@/lib/wallet/wallet';
import FoxPoints from './FoxPoints';
import Wishlist from './Wishlist';

interface Me {
  id: string;
  handle: string | null;
  display: string | null;
  bio: string | null;
  wallet: string | null;
  email: string | null;
  emailOk: boolean;
  newsletter: boolean;
  ranger: boolean;
  avatar: string | null;
  avatarKind: string | null;
  avatarMint: string | null;
  x: string | null;
  website: string | null;
}

interface Allowance {
  used: number;
  allowed: number;
}

interface Nft {
  mint: string;
  image: string;
  name: string | null;
  ranger: boolean;
}

export interface AccountProps {
  active: boolean;
  onConnect: () => void;
  onSwitch: (tab: string) => void;
}

type Pane = 'profile' | 'points' | 'wishlist' | 'inbox';

const PANES: { id: Pane; name: string }[] = [
  { id: 'profile', name: 'Profile' },
  { id: 'points', name: 'Fox Points' },
  { id: 'wishlist', name: 'Wishlist' },
  { id: 'inbox', name: 'Inbox' },
];

interface Note {
  id: string;
  kind: string;
  title: string;
  body: string;
  at: number;
  unread: boolean;
}

const KIND_LABEL: Record<string, string> = { news: 'News', deal: 'Deal', promo: 'Promo' };

/// "today", "2 days ago". Precise enough for an announcement, and it never
/// shows a time somebody has to convert out of a timezone that is not theirs.
function ago(at: number): string {
  const days = Math.floor((Date.now() - at) / 86400000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 14) return days + ' days ago';
  if (days < 60) return Math.floor(days / 7) + ' weeks ago';
  return new Date(at).toLocaleDateString();
}

/**
 * A photo, shrunk to a 256px square in the browser before it is sent. The
 * worker only accepts a data URL of a raster image, and only a small one, so
 * resizing here is what makes an ordinary phone photo acceptable at all.
 * Never SVG: that is a document that can carry script.
 */
async function squarePhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('no canvas');
  // Cover, not stretch: take the middle square of whatever shape they gave us.
  const edge = Math.min(bitmap.width, bitmap.height);
  g.drawImage(bitmap, (bitmap.width - edge) / 2, (bitmap.height - edge) / 2, edge, edge, 0, 0, size, size);
  return canvas.toDataURL('image/webp', 0.85);
}

// A member's own page, and the hub the rest of their things hang off. Everyone
// who signs in gets one, by wallet or by email, because a community cannot be
// built only out of people who already hold a Solana wallet.
export default function Account({ active, onConnect, onSwitch }: AccountProps) {
  const state = useSiteState();
  const wallet = state.wallet.pubkey;
  const walletToken = state.session.token;

  const [me, setMe] = useState<Me | null>(null);
  // Read in an effect, not during render: a static export has no window, so
  // rendering the solquicks.com version first would flash an offer that does
  // not work here.
  const [ownDomain, setOwnDomain] = useState(false);
  useEffect(() => { setOwnDomain(onOwnDomain()); }, []);
  const [allowance, setAllowance] = useState<Allowance | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [pane, setPane] = useState<Pane>('profile');
  const [editing, setEditing] = useState(false);

  // The owner's announcements, and how many this member has not seen.
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [unread, setUnread] = useState(0);
  // Only the owner of this site sees the compose box. The server decides, and
  // checks again when the post arrives.
  const [owner, setOwner] = useState(false);
  const [post, setPost] = useState({ title: '', body: '', kind: 'news', email: false });

  // Choosing a picture.
  const [picking, setPicking] = useState(false);
  const [nfts, setNfts] = useState<Nft[] | null>(null);

  // The editable fields, kept apart from `me` so a half-typed handle is never
  // mistaken for what is saved.
  const [draft, setDraft] = useState({ handle: '', bio: '', x: '', website: '', newsletter: false });
  const [dirty, setDirty] = useState(false);

  // Adding an email to a wallet account, or signing in with one.
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [wantsMail, setWantsMail] = useState(true);

  const load = useCallback(async () => {
    const r = await profileApi<{ profile?: Me | null; wishlist?: Allowance }>('/api/profile' + siteParam('?'));
    setLoaded(true);
    if (r && r.profile) {
      setMe(r.profile);
      setAllowance(r.wishlist || null);
      if (!dirty) {
        setDraft({
          handle: r.profile.handle || '',
          bio: r.profile.bio || '',
          x: r.profile.x || '',
          website: r.profile.website || '',
          newsletter: !!r.profile.newsletter,
        });
      }
    } else {
      setMe(null);
      setAllowance(null);
    }
  }, [dirty]);

  const loadNotes = useCallback(async () => {
    const r = await profileApi<{ announcements?: Note[]; unread?: number; owner?: boolean }>(
      '/api/announcements' + siteParam('?'));
    setNotes((r && r.announcements) || []);
    setUnread((r && r.unread) || 0);
    setOwner(!!(r && r.owner));
  }, []);

  async function publish() {
    setBusy(true);
    setMsg('');
    const r = await profileApi<{ announcement?: Note; emailed?: number; error?: string }>(
      '/api/announcements', { method: 'POST', body: withSite(post) });
    setBusy(false);
    if (r && r.announcement) {
      setPost({ title: '', body: '', kind: 'news', email: false });
      // The count is reported rather than assumed: with no mail sender set up
      // this is 0, and saying "sent to 0" beats implying it went out.
      setMsg(post.email ? 'Posted, and emailed to ' + (r.emailed || 0) + '.' : 'Posted.');
      await loadNotes();
    } else {
      setMsg((r && r.error) || 'That could not be posted.');
    }
  }

  async function takeDown(id: string) {
    setBusy(true);
    await profileApi('/api/announcements/' + id, { method: 'DELETE', body: withSite({}) });
    setBusy(false);
    setMsg('Taken down. An email already sent cannot be recalled.');
    await loadNotes();
  }

  useEffect(() => {
    if (!active) return;
    void load();
    // Fetched with the profile rather than when the tab opens, so the badge
    // is already right the first time they look at it.
    void loadNotes();
  }, [active, walletToken, load, loadNotes]);

  // Opening the tab marks everything read. One write, not one per message.
  useEffect(() => {
    if (pane !== 'inbox' || !unread) return;
    setUnread(0);
    void profileApi('/api/announcements/seen', { method: 'POST', body: withSite({}) });
  }, [pane, unread]);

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
      setEditing(false);
      setMsg('Saved.');
      await load();
    } else {
      setMsg((r && r.error) || 'That could not be saved.');
    }
  }

  async function openPicker() {
    setPicking(true);
    if (nfts !== null) return;
    const r = await profileApi<{ nfts?: Nft[] }>('/api/profile/nfts' + siteParam('?'));
    setNfts((r && r.nfts) || []);
  }

  async function setPicture(body: Record<string, unknown>) {
    setBusy(true);
    setMsg('');
    const r = await profileApi<{ profile?: Me; error?: string; rangerPfp?: boolean }>('/api/profile/avatar', {
      method: 'POST',
      body: withSite(body),
    });
    setBusy(false);
    if (r && r.profile) {
      setPicking(false);
      setMsg(r.rangerPfp ? 'Picture set. That Ranger earns you 10 points a day.' : 'Picture set.');
      await load();
    } else {
      setMsg((r && r.error) || 'That picture could not be set.');
    }
  }

  async function onPhoto(file: File | null | undefined) {
    if (!file) return;
    setMsg('');
    try {
      const photo = await squarePhoto(file);
      await setPicture({ photo });
    } catch {
      setMsg('That file could not be read as a picture.');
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
      // Consent is recorded with the address, not asked for again later.
      if (wantsMail) {
        await profileApi('/api/profile', { method: 'POST', body: withSite({ newsletter: true }) });
      }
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
          {ownDomain
            // On somebody else's site, "get a page of your own" is the wrong
            // offer in the wrong place -- and the email half of it cannot
            // work here anyway, so it would be an invitation to a dead end.
            ? 'Connect a wallet to buy from this shop and to see what you have bought here.'
            : 'Sign in to get a page of your own. A wallet or an email will do — a wallet is not required to be part of the community.'}
        </p>
        <button type="button" className="acct-cta" onClick={onConnect}>Connect a wallet</button>
        <p className="acct-or">Or join with an email, on the Wishlist tab — no wallet needed.</p>
      </div>
    );
  }

  if (!loaded) return <div className="acct"><p className="acct-lead">Loading…</p></div>;

  const name = me?.display || me?.handle || (wallet ? short(wallet) : 'Member');
  const initial = (me?.handle || 'm').slice(0, 1).toUpperCase();

  return (
    <div className="acct">
      {/* The identity banner. It stays put whichever tab is open, because it is
          the answer to "whose page is this". */}
      <div className="acct-hero">
        <button
          type="button" className="acct-pfp" id="acct-pfp" onClick={openPicker}
          aria-label="Change your picture"
        >
          {me?.avatar
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={me.avatar} alt="" />
            : <span className="acct-pfp-letter">{initial}</span>}
          <span className="acct-pfp-edit">Change</span>
        </button>

        <div className="acct-hero-who">
          <div className="acct-who">
            <span className="acct-name" id="acct-name">{name}</span>
            {me?.ranger && <span className="acct-badge" id="acct-ranger">Moon Ranger</span>}
            {me?.avatarKind === 'nft' && me?.ranger && (
              <span className="acct-badge acct-badge-earn" id="acct-pfp-bonus">+10 / day</span>
            )}
          </div>
          {me?.bio && <p className="acct-bio-line">{me.bio}</p>}
          <div className="acct-links">
            {me?.x && (
              <a className="acct-link" href={'https://x.com/' + me.x} target="_blank" rel="noopener noreferrer">
                𝕏 @{me.x}
              </a>
            )}
            {me?.website && (
              <a className="acct-link" href={me.website} target="_blank" rel="noopener noreferrer">
                {me.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
              </a>
            )}
            {wallet && <span className="acct-link" id="acct-wallet">{short(wallet)}</span>}
          </div>
        </div>

        <button type="button" className="acct-edit" id="acct-edit" onClick={() => setEditing((e) => !e)}>
          {editing ? 'Close' : 'Edit'}
        </button>
      </div>

      {/* Picking a picture: what they hold, or a photo. */}
      {picking && (
        <div className="acct-card acct-picker" id="acct-picker">
          <h3>Your picture</h3>
          <div className="acct-pick-row">
            <label className="acct-cta acct-upload">
              Upload a photo
              <input
                type="file" id="acct-photo" accept="image/png,image/jpeg,image/webp"
                onChange={(e) => void onPhoto(e.target.files && e.target.files[0])}
              />
            </label>
            {me?.avatar && (
              <button type="button" className="acct-ghost" id="acct-pfp-clear" onClick={() => void setPicture({ clear: true })}>
                Remove
              </button>
            )}
            <button type="button" className="acct-ghost" onClick={() => setPicking(false)}>Cancel</button>
          </div>
          <p className="acct-why">
            A Moon Ranger as your picture earns 10 points a day, for as long as you hold it.
          </p>
          {nfts === null && <p className="acct-meta">Looking in your wallet…</p>}
          {nfts !== null && nfts.length === 0 && (
            <p className="acct-meta" id="acct-no-nfts">
              {wallet ? 'No NFTs in this wallet yet.' : 'Connect a wallet to use an NFT.'}
            </p>
          )}
          {nfts !== null && nfts.length > 0 && (
            <div className="acct-nfts" id="acct-nfts">
              {nfts.map((n) => (
                <button
                  type="button" key={n.mint} className={'acct-nft' + (n.ranger ? ' is-ranger' : '')}
                  disabled={busy} onClick={() => void setPicture({ mint: n.mint })}
                  title={n.name || n.mint}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={n.image} alt={n.name || ''} loading="lazy" />
                  {n.ranger && <span className="acct-nft-tag">+10</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="acct-tabs" role="tablist" id="acct-tabs">
        {PANES.map((p) => (
          <button
            type="button" key={p.id} role="tab" aria-selected={pane === p.id}
            id={'acct-tab-' + p.id}
            className={'acct-tab' + (pane === p.id ? ' on' : '')}
            onClick={() => setPane(p.id)}
          >
            {p.name}
            {p.id === 'inbox' && unread > 0 && (
              <span className="acct-dot" id="acct-unread">{unread}</span>
            )}
          </button>
        ))}
      </div>

      {pane === 'profile' && (
        <>
          {/* An email is not required, but almost everything sociable needs a
              way to reach somebody, so it is worth asking for plainly. */}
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
                  {/* Consent is taken with the address rather than asked for
                      later, so the list is honest from the first member. */}
                  <label className="acct-check" htmlFor="acct-mail-opt">
                    <input
                      id="acct-mail-opt" type="checkbox" checked={wantsMail}
                      onChange={(e) => setWantsMail(e.target.checked)}
                    />
                    <span>
                      <b>Send me news and deals</b>
                      <em>Announcements by email. Leave it off and you will still see them here.</em>
                    </span>
                  </label>
                  <button type="button" id="acct-confirm-code" disabled={busy || code.length < 6} onClick={confirmCode}>
                    Confirm
                  </button>
                </>
              )}
            </div>
          )}

          <div className="acct-card">
            <h3>Your details</h3>
            <p className="acct-meta" id="acct-email">
              {me?.email
                ? me.emailOk
                  ? me.email + ' · confirmed'
                  : me.email + ' · not confirmed yet'
                : 'No email yet'}
            </p>

            <label className="acct-label" htmlFor="acct-handle">Username</label>
            <input
              id="acct-handle" type="text" placeholder="foxfan" maxLength={24}
              value={draft.handle}
              onChange={(e) => { setDraft({ ...draft, handle: e.target.value }); setDirty(true); }}
            />

            <label className="acct-label" htmlFor="acct-bio">About you</label>
            <textarea
              id="acct-bio" rows={3} maxLength={280} placeholder="A line or two."
              value={draft.bio}
              onChange={(e) => { setDraft({ ...draft, bio: e.target.value }); setDirty(true); }}
            />

            <div className="acct-two">
              <div>
                <label className="acct-label" htmlFor="acct-x">X</label>
                <input
                  id="acct-x" type="text" placeholder="@you" maxLength={40}
                  value={draft.x}
                  onChange={(e) => { setDraft({ ...draft, x: e.target.value }); setDirty(true); }}
                />
              </div>
              <div>
                <label className="acct-label" htmlFor="acct-website">Website</label>
                <input
                  id="acct-website" type="text" placeholder="you.com" maxLength={200}
                  value={draft.website}
                  onChange={(e) => { setDraft({ ...draft, website: e.target.value }); setDirty(true); }}
                />
              </div>
            </div>

            {me?.emailOk && (
              <label className="acct-check" htmlFor="acct-newsletter">
                <input
                  id="acct-newsletter" type="checkbox" checked={draft.newsletter}
                  onChange={(e) => { setDraft({ ...draft, newsletter: e.target.checked }); setDirty(true); }}
                />
                <span>
                  <b>Send me news and deals</b>
                  <em>Announcements by email. Leave it off and you will still see them here.</em>
                </span>
              </label>
            )}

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
              <button type="button" className="acct-cta" id="acct-to-wishlist" onClick={() => setPane('wishlist')}>
                Go to the wishlist
              </button>
            </div>
          )}

          {/* It lived here for a day. Anyone who found it in that time will
              come back here looking for it, so say where it went rather than
              letting them conclude it was taken away. */}
          <div className="acct-card">
            <h3>Wallet Manager</h3>
            <p className="acct-why">
              Your holdings, a tax CSV, and rent to reclaim from dead accounts. It now has its
              own place in the menu.
            </p>
            <button type="button" className="acct-cta" id="acct-to-portfolio" onClick={() => onSwitch('portfolio')}>
              Open Wallet Manager
            </button>
          </div>
        </>
      )}

      {/* Fox Points moved in here to take a tab off the main nav. It is the
          same component, not a copy of it.

          Wallet Manager went the other way: it was here, and it is back in
          the menu at #portfolio, because it earns a share of the rent it
          reclaims and a profile tab is no place to sell something from. */}
      {pane === 'points' && <div className="acct-pane" id="acct-pane-points"><FoxPoints /></div>}
      {pane === 'wishlist' && (
        <div className="acct-pane" id="acct-pane-wishlist">
          <Wishlist active onConnect={onConnect} />
        </div>
      )}

      {pane === 'inbox' && (
        <div className="acct-pane" id="acct-pane-inbox">
          <div className="acct-card">
            <h3>From the owner</h3>
            <p className="acct-why">
              News, deals and anything else worth telling you. Tick the box on your profile to
              get these by email too.
            </p>
            {notes === null && <p className="acct-meta">Loading…</p>}
            {owner && (
              <div className="acct-compose" id="acct-compose">
                <p className="mini acct-label">Post to your community</p>
                <input
                  id="acct-post-title" type="text" placeholder="Headline" maxLength={120}
                  value={post.title} onChange={(e) => setPost({ ...post, title: e.target.value })}
                />
                <textarea
                  id="acct-post-body" rows={3} maxLength={2000} placeholder="What do you want them to know?"
                  value={post.body} onChange={(e) => setPost({ ...post, body: e.target.value })}
                />
                <div className="acct-pick-row">
                  <select
                    id="acct-post-kind" value={post.kind}
                    onChange={(e) => setPost({ ...post, kind: e.target.value })}
                  >
                    <option value="news">News</option>
                    <option value="deal">Deal</option>
                    <option value="promo">Promo</option>
                  </select>
                  <label className="acct-inline" htmlFor="acct-post-email">
                    <input
                      id="acct-post-email" type="checkbox" checked={post.email}
                      onChange={(e) => setPost({ ...post, email: e.target.checked })}
                    />
                    <span>Email it to members who opted in</span>
                  </label>
                  <button
                    type="button" id="acct-post-send"
                    disabled={busy || !post.title.trim() || !post.body.trim()}
                    onClick={publish}
                  >
                    Post
                  </button>
                </div>
              </div>
            )}
            {notes !== null && notes.length === 0 && (
              <p className="acct-meta" id="acct-no-notes">Nothing yet.</p>
            )}
            {(notes || []).map((n) => (
              <div key={n.id} className={'acct-note' + (n.unread ? ' unread' : '')}>
                <span className="acct-note-from">
                  {KIND_LABEL[n.kind] || 'News'} · {ago(n.at)}
                </span>
                <p className="acct-note-title">{n.title}</p>
                <p className="acct-note-body">{n.body}</p>
                {owner && (
                  <button type="button" className="acct-ghost acct-note-down"
                    disabled={busy} onClick={() => takeDown(n.id)}>
                    Take down
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {msg && <p className="acct-msg" id="acct-msg">{msg}</p>}
    </div>
  );
}
