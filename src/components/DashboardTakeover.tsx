'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Site } from '@/lib/dashboard';
import { addToken, readTakeover, type Takeover } from '@/lib/takeover';

// Where a creator adds their token, which opens their site to takeover votes.
// It can't be undone, so the rules are on the card and not behind a link.
// Changing what they say means a new RULES_VERSION in lib/takeover.ts.

const RULES = [
  'Anybody holding your token can start a vote to take over this site. It costs them 1% of the supply, which is burned.',
  'A vote passes the moment 69% of the staked tokens are behind it. There is no minimum turnout, so when few tokens are staked, one holder can pass a vote right away.',
  'If a vote passes, the site, its settings and its future income move to the wallet that started it. You can’t block or undo it.',
  'A web address bought through us moves with the site, and you can’t take it off once your token is added. One you registered somewhere else stays yours.',
  'Paid orders you haven’t finished are cancelled, and you must refund those customers from your own wallet.',
  'You keep your wallet, login, profile and everything already paid to you. Past customers’ private details are not shared with the new owner.',
  'While a vote is open, you can’t move the site to another wallet.',
  'You can’t change or remove the token once it’s added.',
];

export default function DashboardTakeover({ token, site }: { token: string; site: Site }) {
  const [t, setT] = useState<Takeover | null>(null);
  const [mint, setMint] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(() => readTakeover(site.slug).then(setT).catch(() => setT(null)), [site.slug]);
  useEffect(() => { void load(); }, [load]);

  if (!t?.live) return null;
  if (t.token) {
    return (
      <div className="sw-card cd-card">
        <div className="cd-hd"><h3>Community takeover</h3></div>
        <p className="cd-note">{t.token.symbol ? '$' + t.token.symbol.replace(/^\$/, '') : 'Your token'} holders can vote on who runs this site. The votes are on its Community page.</p>
      </div>
    );
  }
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed || !mint.trim()) return;
    setBusy(true); setError('');
    try { await addToken(token, site.slug, mint.trim()); await load(); }
    catch (x) { setError((x as Error).message); }
    setBusy(false);
  };
  return (
    <form className="sw-card cd-card cd-take" onSubmit={(e) => void add(e)}>
      <div className="cd-hd"><h3>Add your token</h3></div>
      <p className="cd-note">This gives holders a Community page, and the power to vote somebody else in to run this site.</p>
      <ul>{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
      <label htmlFor={'mint-' + site.slug}>Token address</label>
      <input id={'mint-' + site.slug} value={mint} autoComplete="off" spellCheck={false} onChange={(e) => setMint(e.target.value)} />
      <label className="cd-agree"><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} /> I accept these rules for {site.name}</label>
      {error && <p className="cd-err" role="alert">{error}</p>}
      <button type="submit" className="cd-go" disabled={busy || !agreed || !mint.trim()}>{busy ? 'Checking…' : 'Add token for good'}</button>
    </form>
  );
}
