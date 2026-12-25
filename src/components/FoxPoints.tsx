'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { api, pointsTotal } from '@/lib/api';
import { BOARD_OPENS_AT, POINTS_API } from '@/lib/config';
import { clearPendingInvite, inviteLinkFor, pendingInvite } from '@/lib/invite';
import { getState, setState, useSiteState, type Player } from '@/lib/store';

// The Fox Points tab: balance, Moon Rangers game points, invite, "Got a code?",
// Top Foxes, how to earn, recent activity. Port of FoxPoints.render,
// renderLeaderboard, loadInvite and loadGamePoints from the old page, with the
// same ids and class names.

const FOX_EVENTS: Record<string, string> = {
  visit: 'Daily points 👋',
  plushie: 'Plushie purchase 🧸',
  game: 'Game played 🎮',
  gacha: 'Gacha pull 🎰',
  stake: 'Moon Ranger staking 🌕',
  swap: 'Token swap ⇅',
  cleanup: 'Wallet cleanup ♻',
  burn: 'Wallet cleanup ♻',
  mission: 'Mission reward 🎯',
  migrated: 'Points carried over 📦',
  spin: 'Giveaway wheel spin 🎡', // retired; kept so past entries still render
};

const EARN: { icon: string; name: string; sub: string; pts: string; href?: string; soon?: boolean }[] = [
  { icon: '👋', name: 'Daily points', sub: 'Claim once a day, just for showing up', pts: '+10' },
  { icon: '🧸', name: 'Buy a quicks Plushie', sub: 'Redeem the code that comes with your order', pts: '+500' },
  { icon: '🌕', name: 'Stake your Moon Rangers', sub: 'Every day, for each Ranger you stake', pts: '+1,000 ea' },
  { icon: '♻️', name: 'Clean up your wallet', sub: '2 per account closed · 5 per burn · 250 a day', pts: '+2 ea' },
  { icon: '💱', name: 'Swap tokens', sub: '1 point per dollar swapped · $5 minimum · 500 a day', pts: '+1 / $' },
  { icon: '🪙', name: 'Win a coin flip', sub: 'Double your wager — or lose it', pts: '×2' },
  { icon: '🎮', name: 'Play Moon Rangers FPS', sub: 'Free 5v5 hero shooter — live now', pts: '+25', href: '/games/moon-rangers/' },
  { icon: '🎰', name: 'Gacha machine', sub: 'Pull for prizes', pts: '+50', soon: true },
];

type Note = { text: string; kind: string } | null;

/** The old note(): replaces the class, so a message element looks the same as before. */
function noteClass(n: Note): string {
  return n ? 'plushie-note' + (n.kind ? ' ' + n.kind : '') : 'bk-msg';
}

function shortWallet(w: string): string {
  return w ? w.slice(0, 4) + '…' + w.slice(-4) : '';
}

// ── Top Foxes ─────────────────────────────────────────────────────────

interface BoardRow {
  name: string;
  wallet: string;
  points: number;
  me: boolean;
}

let rosterCache: { name: string; wallet?: string; points?: number }[] | null = null;

async function loadRoster() {
  if (rosterCache) return rosterCache;
  try {
    const res = await fetch('/leaderboard.json', { cache: 'no-store' });
    const data = await res.json();
    rosterCache = Array.isArray(data.players) ? data.players : [];
  } catch {
    rosterCache = [];
  }
  return rosterCache!;
}

type Board = { kind: 'loading' } | { kind: 'empty'; text: string } | { kind: 'rows'; rows: BoardRow[] };

async function buildBoard(mine: string | null, player: Player | null): Promise<Board> {
  let server: { wallet: string; points: number }[] = [];
  try {
    const res = await fetch(POINTS_API + '/api/leaderboard', { cache: 'no-store' });
    const data = await res.json();
    server = data && data.players ? data.players : [];
  } catch {
    server = [];
  }
  const roster = await loadRoster();

  const rows: BoardRow[] = server.map((p) => ({ name: shortWallet(p.wallet), wallet: p.wallet, points: p.points, me: mine === p.wallet }));
  // Curated names for wallets that haven't signed in.
  roster.forEach((p) => {
    if (p.wallet && rows.some((r) => r.wallet === p.wallet)) return;
    rows.push({ name: p.name, wallet: p.wallet || '', points: p.points || 0, me: false });
  });
  // Only add the viewer if the server list does not already contain them.
  if (!rows.some((r) => r.me) && (player || rows.length === 0)) {
    rows.push({ name: mine ? shortWallet(mine) : 'You', wallet: mine || '', points: pointsTotal(player), me: true });
  }
  rows.sort((a, b) => b.points - a.points);

  const others = rows.filter((r) => !r.me).length;
  if (rows.length && rows.length < BOARD_OPENS_AT) {
    return {
      kind: 'empty',
      text:
        others === 0
          ? 'Be the first fox on the board — connect a wallet and start earning.'
          : others + ' fox' + (others === 1 ? '' : 'es') + ' earning so far. The board opens up as soon as somebody else joins.',
    };
  }
  if (!rows.length) return { kind: 'empty', text: 'Be the first fox on the board — connect a wallet and start earning.' };
  return { kind: 'rows', rows };
}

function TopFoxes({ mine, player }: { mine: string | null; player: Player | null }) {
  const [board, setBoard] = useState<Board>({ kind: 'loading' });
  useEffect(() => {
    let live = true;
    void buildBoard(mine, player).then((b) => live && setBoard(b));
    return () => {
      live = false;
    };
  }, [mine, player]);

  const medals = ['🥇', '🥈', '🥉'];
  return (
    <div className="lb-card">
      <div className="lb-title">🏆 Top Foxes</div>
      <div id="lb-table">
        {board.kind === 'loading' && <div className="lb-log-empty">Loading leaderboard…</div>}
        {board.kind === 'empty' && <div className="lb-log-empty">{board.text}</div>}
        {board.kind === 'rows' &&
          board.rows.map((r, i) => (
            <div key={i} className={'lb-table-row' + (r.me ? ' me' : '')}>
              <div className="lb-rank">{medals[i] || '#' + (i + 1)}</div>
              <div className="lb-who">
                <div className="lb-who-name">
                  {r.name}
                  {r.me ? ' ← you' : ''}
                </div>
                {r.wallet && r.name !== shortWallet(r.wallet) && <div className="lb-who-wallet">{shortWallet(r.wallet)}</div>}
              </div>
              <div className="lb-score">{r.points.toLocaleString()}</div>
            </div>
          ))}
      </div>
    </div>
  );
}

// ── Moon Rangers game points: earned → claimed → approved ─────────────

interface GameTotals {
  earned?: number;
  claimed?: number;
  approved?: number;
  rejected?: number;
}
interface GameData {
  totals?: GameTotals;
  holderBoost?: number;
  claimed?: number;
  error?: string;
}

function GamePoints({ token }: { token: string | null }) {
  const [d, setD] = useState<GameData | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    if (!token) {
      setD(null);
      return;
    }
    api<GameData>('/api/game/pending')
      .catch(() => null)
      .then((r) => live && getState().session.token === token && setD(r));
    return () => {
      live = false;
    };
  }, [token]);

  const t = token && d && d.totals ? d.totals : null;
  const any = !!t && (t.earned || 0) + (t.claimed || 0) + (t.approved || 0) + (t.rejected || 0) > 0;
  const boost = Math.round(((d?.holderBoost || 1.25) - 1) * 100);

  const claim = async () => {
    setBusy(true);
    try {
      const r = await api<GameData>('/api/game/pending/claim', { method: 'POST', body: {} });
      if (!r || r.error) throw new Error((r && r.error) || 'Could not claim just now');
      setMsg(r.claimed! > 0 ? 'Claimed — your points are in review and will be added once approved.' : 'Nothing new to claim.');
      setD(r);
    } catch (e) {
      setMsg((e as Error).message || 'Could not claim just now');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="lb-card gp-card" id="gp-card" hidden={!any}>
      <div className="lb-title">🎮 Moon Rangers points</div>
      <p className="iv-lead" id="gp-lead">
        {t &&
          ((t.earned || 0) > 0 ? (
            <>
              You have <strong>{t.earned!.toLocaleString()}</strong> points from the game ready to claim. Claimed points are checked, then added
              to your balance — Moon Rangers holders get <strong>+{boost}%</strong>.
            </>
          ) : (
            <>
              Points from the game are checked before they reach your balance. Moon Rangers holders get <strong>+{boost}%</strong>.
            </>
          ))}
      </p>
      <div className="iv-stats" id="gp-stats">
        {t && (
          <>
            <span>
              <b>{(t.earned || 0).toLocaleString()}</b> ready to claim
            </span>
            {' · '}
            <span>
              <b>{(t.claimed || 0).toLocaleString()}</b> in review
            </span>
            {' · '}
            <span>
              <b>{(t.approved || 0).toLocaleString()}</b> added
            </span>
          </>
        )}
      </div>
      <button className="iv-copy gp-claim" id="gp-claim" onClick={claim} disabled={busy} hidden={!(t && (t.earned || 0) > 0)}>
        Claim for review
      </button>
      <div className="bk-msg" id="gp-msg">
        {msg}
      </div>
    </div>
  );
}

// ── Invite + "Got a code?" ───────────────────────────────────────────

interface InviteData {
  code?: string;
  error?: string;
  invitedBy?: string | null;
  sharePct: number;
  rangerPct: number;
  invited: number;
  traded: number;
  earnedUsd: number;
  availableUsd: number;
  claimable: boolean;
  claimMinUsd: number;
  queuedClaims: { usd: number }[];
  refereePoints: number;
  refereeMinUsd: number;
}

function Invite({ token }: { token: string | null }) {
  const [d, setD] = useState<InviteData | null>(null);
  const [msg, setMsg] = useState<Note>(null);
  const [enterMsg, setEnterMsg] = useState<Note>(null);
  const [code, setCode] = useState('');
  const [claiming, setClaiming] = useState(false);

  const gen = useRef(0);
  const load = useCallback(async (): Promise<void> => {
    const mine = ++gen.current;
    if (!token) {
      setD(null);
      return;
    }
    const r = await api<InviteData>('/api/invite');
    // Signed out (or another load started) while asking: this answer is nobody's now.
    if (mine !== gen.current || getState().session.token !== token) return;
    if (!r || r.error || !r.code) {
      setD(null);
      return;
    }
    // Arrived on somebody's link: binding needs a wallet, which only exists now.
    const waiting = pendingInvite();
    if (waiting && !r.invitedBy) {
      const b = await api<{ ok?: boolean }>('/api/invite/bind', { method: 'POST', body: { code: waiting } });
      clearPendingInvite();
      if (b && b.ok) return load();
    } else if (waiting && r.invitedBy) {
      clearPendingInvite();
    }
    if (waiting && !r.invitedBy) setCode(waiting);
    setD(r);
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  const link = d && d.code ? inviteLinkFor(d.code) : '';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setMsg({ text: 'Link copied.', kind: 'ok' });
    } catch {
      (document.getElementById('iv-link') as HTMLInputElement | null)?.select();
      setMsg({ text: 'Press copy — the link is selected.', kind: '' });
    }
  };

  const useCode = async () => {
    const c = (code || '').trim().toUpperCase();
    if (!c) {
      setEnterMsg({ text: 'Put a code in first.', kind: 'bad' });
      return;
    }
    setEnterMsg({ text: 'Checking…', kind: '' });
    const r = await api<{ error?: string; note?: string }>('/api/invite/bind', { method: 'POST', body: { code: c } });
    if (!r || r.error) {
      setEnterMsg({ text: (r && r.error) || 'That did not work.', kind: 'bad' });
      return;
    }
    clearPendingInvite();
    setEnterMsg({ text: r.note || 'Code accepted.', kind: 'ok' });
    void load();
  };

  const claim = async () => {
    setClaiming(true);
    setMsg({ text: 'Asking…', kind: '' });
    const r = await api<{ error?: string; claimed?: number }>('/api/invite/claim', { method: 'POST' });
    if (!r || r.error) {
      setMsg({ text: (r && r.error) || 'Could not claim right now.', kind: 'bad' });
      setClaiming(false);
      return;
    }
    setMsg({ text: '$' + Number(r.claimed).toFixed(2) + ' queued — it is paid in USDC by hand, so give it a day or two.', kind: 'ok' });
    await load();
    setClaiming(false);
  };

  const queued = d ? d.queuedClaims.reduce((n, c) => n + c.usd, 0) : 0;

  return (
    <>
      <div className="lb-card iv-card" id="iv-card" hidden={!d}>
        <div className="lb-title">📣 Invite</div>
        <p className="iv-lead" id="iv-lead">
          {d && (
            <>
              Share this and you earn <strong>{d.sharePct}% of the swap fee</strong> from every wallet that arrives through it — for as long as they
              keep swapping. {d.sharePct === d.rangerPct ? 'That is the Moon Ranger rate.' : 'Hold a Moon Ranger and it goes up to ' + d.rangerPct + '%.'}
            </>
          )}
        </p>
        <div className="iv-link-row">
          <input id="iv-link" readOnly spellCheck={false} value={link} onClick={(e) => e.currentTarget.select()} />
          <button className="iv-copy" id="iv-copy" onClick={copy}>
            Copy
          </button>
        </div>
        <div className="iv-stats" id="iv-stats">
          {d && (
            <>
              <div className="iv-stat">
                <b>{d.invited}</b>
                <span>Invited</span>
              </div>
              <div className="iv-stat">
                <b>{d.traded}</b>
                <span>Swapped</span>
              </div>
              <div className="iv-stat">
                <b>${d.earnedUsd.toFixed(2)}</b>
                <span>Earned</span>
              </div>
            </>
          )}
        </div>
        <div className="iv-claim" id="iv-claim">
          {d && (
            <>
              <button id="iv-claim-btn" onClick={claim} disabled={!d.claimable || claiming}>
                {d.claimable ? 'Claim $' + d.availableUsd.toFixed(2) : '$' + d.availableUsd.toFixed(2) + ' so far'}
              </button>
              <p className="iv-note">
                Paid in USDC once you have ${d.claimMinUsd}. Nothing is paid for a signup — only for swaps the people you invite actually make.
                {d.queuedClaims.length > 0 && (
                  <>
                    {' '}
                    <strong>${queued.toFixed(2)} is queued for payment.</strong>
                  </>
                )}
              </p>
            </>
          )}
        </div>
        <div className={noteClass(msg)} id="iv-msg">
          {msg?.text}
        </div>
      </div>

      {/* Only shown while it can still be used: a code can never be changed. */}
      <div className="lb-card iv-card" id="iv-enter-card" hidden={!d || !!d.invitedBy}>
        <div className="lb-title">🎟️ Got a code?</div>
        <p className="iv-lead" id="iv-enter-lead">
          {d && !d.invitedBy
            ? 'Someone send you here? Put their code in and you earn ' +
              d.refereePoints +
              ' Fox Points on your first swap of $' +
              d.refereeMinUsd +
              ' or more.'
            : ''}
        </p>
        <div className="iv-link-row">
          <input id="iv-code" placeholder="FOX-XXXX" spellCheck={false} maxLength={8} value={code} onChange={(e) => setCode(e.target.value)} />
          <button className="iv-copy" onClick={useCode}>
            Use it
          </button>
        </div>
        <div className={noteClass(enterMsg)} id="iv-enter-msg">
          {enterMsg?.text}
        </div>
      </div>
    </>
  );
}

// ── Daily points ─────────────────────────────────────────────────────
// Claimed on a button rather than automatically: an automatic claim ran before
// the session finished restoring and the points went nowhere.

function DailyClaim({ token, player }: { token: string | null; player: Player | null }) {
  const [claiming, setClaiming] = useState(false);
  const amount = (player && (player.dailyAmount as number)) || 10;

  const claim = async () => {
    if (claiming) return;
    setClaiming(true);
    if (token && player) {
      const r = await api<{ player?: Player }>('/api/visit', { method: 'POST' });
      if (r && r.player && getState().session.token === token) setState({ session: { token, player: r.player } });
    }
    setClaiming(false);
  };

  // Signed out there is nowhere to put the points, so the button says so.
  const available = !!player && player.dailyAvailable !== false;
  const text = claiming
    ? 'Claiming…'
    : !player
      ? 'Connect a wallet to claim'
      : available
        ? 'Claim ' + amount + ' daily points'
        : 'Claimed today — back tomorrow';
  return (
    <button className="daily-claim" id="daily-claim" onClick={claim} disabled={claiming || !available}>
      {text}
    </button>
  );
}

// ── Points Flip ──────────────────────────────────────────────────────
// Points only, and the outcome is decided by the server — nothing here
// determines the result, it just shows it. Signed-in only: the balance has to
// be one the server can verify.

const CF_WAGERS = [10, 50, 100, 500, 1000];

function PointsFlip({ token, player }: { token: string | null; player: Player | null }) {
  const [call, setCall] = useState<'heads' | 'tails'>('heads');
  const [wager, setWager] = useState(10);
  const [busy, setBusy] = useState(false);
  const [coin, setCoin] = useState('🪙');
  const [out, setOut] = useState({ cls: 'cf-outcome', text: '' });
  // Bought points can't be wagered; the server enforces it.
  const balance = pointsTotal(player) - (player?.bought ?? 0);
  const canAfford = balance >= wager;

  // As before: once a wager can't be afforded the note stays until the next flip.
  useEffect(() => {
    if (token && player && !canAfford && !busy) setOut((o) => ({ ...o, text: player.bought ? 'Not enough earned points for that wager.' : 'Not enough points for that wager.' }));
  }, [token, player, canAfford, busy]);

  const flip = async () => {
    if (busy) return;
    setBusy(true);
    setOut({ cls: 'cf-outcome', text: '' });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let r: any;
    try {
      r = await api('/api/flip', { method: 'POST', body: { wager, call } });
    } catch {
      r = { error: 'Could not reach the server.' };
    }
    // Let the coin actually spin a moment, otherwise the result feels fake.
    await new Promise((res) => setTimeout(res, 700));
    setBusy(false);
    if (!r || r.error) {
      setOut({ cls: 'cf-outcome', text: (r && r.error) || 'Something went wrong.' });
      return;
    }
    if (r.player && getState().session.token === token) setState({ session: { token, player: r.player } });
    setCoin(r.result === 'heads' ? '🪙' : '🌕');
    setOut({
      cls: 'cf-outcome ' + (r.won ? 'win' : 'lose'),
      text: r.won ? 'It was ' + r.result + ' — you won ' + wager.toLocaleString() + '!' : 'It was ' + r.result + ' — you lost ' + wager.toLocaleString() + '.',
    });
  };

  return (
    <div className="cf-card" id="cf-card" hidden={!(token && player)}>
      <div className="lb-title">🪙 Points Flip</div>
      <div className={'cf-coin' + (busy ? ' spinning' : '')} id="cf-coin">
        {coin}
      </div>
      <div className="cf-sides">
        <button className={'cf-side' + (call === 'heads' ? ' on' : '')} id="cf-heads" onClick={() => setCall('heads')}>
          Heads
        </button>
        <button className={'cf-side' + (call === 'tails' ? ' on' : '')} id="cf-tails" onClick={() => setCall('tails')}>
          Tails
        </button>
      </div>
      <div className="cf-wagers" id="cf-wagers">
        {token &&
          player &&
          CF_WAGERS.map((w) => (
            <button key={w} className={'cf-wager' + (w === wager ? ' on' : '')} disabled={balance < w} onClick={() => setWager(w)}>
              {w.toLocaleString()}
            </button>
          ))}
      </div>
      <button className="cf-go" id="cf-go" onClick={flip} disabled={busy || !canAfford}>
        {busy ? 'Flipping…' : 'Flip ' + wager.toLocaleString()}
      </button>
      <div className={out.cls} id="cf-outcome">
        {out.text}
      </div>
      <div className="cf-fine" id="cf-fine">
        Double your wager or lose it. Earned points only — points you bought can’t be wagered.
      </div>
    </div>
  );
}

// ── The tab ──────────────────────────────────────────────────────────

export default function FoxPoints() {
  const { session, wallet } = useSiteState();
  const { token, player } = session;
  // The old page asked for these only after /api/me answered, so a session the
  // Worker no longer accepts never shows one wallet's earnings.
  const signedIn = token && player ? token : null;
  const total = pointsTotal(player);
  const pend = player ? player.pending || 0 : 0;
  const log = player && player.log ? player.log : [];

  return (
    <>
      <p className="section-label">Fox Points</p>
      <div className="lb-hero">
        <div className="lb-hero-emoji">🦊</div>
        {/* Signed out there is no balance to show: a 0 would read as points
            the site is holding back, so the line below asks for a wallet. */}
        <div className="lb-points" id="lb-total" hidden={!player}>
          {player ? total.toLocaleString() : ''}
        </div>
        <div className="lb-points-label" hidden={!player}>Your Fox Points</div>
        <p className="lb-rank-note" id="lb-rank-note">
          {player && pend > 0 ? (
            <>
              Includes <strong>{pend.toLocaleString()}</strong> still accruing from staking.
            </>
          ) : player ? (
            'Saved to your wallet — these follow you to any device.'
          ) : (
            <>
              <strong>Connect a wallet</strong> to start earning Fox Points.
            </>
          )}
        </p>
        <DailyClaim token={token} player={player} />
      </div>

      <GamePoints token={signedIn} />
      <Invite token={signedIn} />
      <TopFoxes mine={wallet.pubkey} player={player} />
      <PointsFlip token={signedIn} player={player} />

      <div className="lb-card">
        <div className="lb-title">How to earn</div>
        {EARN.map((r) => {
          const inner = (
            <>
              <div className="lb-earn-icon">{r.icon}</div>
              <div className="lb-earn-info">
                <div className="lb-earn-name">
                  {r.name}
                  {r.soon && <span className="lb-soon-chip">SOON</span>}
                </div>
                <div className="lb-earn-sub">{r.sub}</div>
              </div>
              <div className="lb-earn-pts">{r.pts}</div>
            </>
          );
          return r.href ? (
            <a key={r.name} className="lb-earn-row lb-earn-row--link" href={r.href} style={{ textDecoration: 'none', color: 'inherit' }}>
              {inner}
            </a>
          ) : (
            <div key={r.name} className={'lb-earn-row' + (r.soon ? ' soon' : '')}>
              {inner}
            </div>
          );
        })}
      </div>

      <div className="lb-card">
        <div className="lb-title">Recent activity</div>
        <div className="lb-log" id="lb-log">
          {log.length === 0 ? (
            <div className="lb-log-empty">{player ? 'No points yet — go do something foxy 🦊' : 'Connect a wallet to start earning 🦊'}</div>
          ) : (
            log.map((item, i) => (
              <div key={i} className="lb-log-row">
                <span className="lb-log-what">{FOX_EVENTS[item.e] || String(item.e)}</span>
                <span className="lb-log-when">{new Date(item.t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                <span className="lb-log-pts">+{Number(item.p) || 0}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="lb-chain-note">
        <span>⚡</span>
        <span>
          <strong>Points are saved to your wallet.</strong> They follow you to any device and can&apos;t be edited from the browser — connect the same
          wallet anywhere and they&apos;re there.
        </span>
      </div>
    </>
  );
}
