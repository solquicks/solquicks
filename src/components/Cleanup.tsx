'use client';

import { useState } from 'react';
import { USDC_PLUS_MINTS } from '@/lib/config';
import { PublicKey, TransactionInstruction } from '@solana/web3.js';
import { Buffer } from 'buffer';
import { api } from '@/lib/api';
import { POINTS_API } from '@/lib/config';
import { errorText, sendInstructions } from '@/lib/send';
import { siteKnown, siteParam } from '@/lib/site';
import { getState, setState, useSiteState } from '@/lib/store';

// Wallet cleanup, ported from the old page with the same ids and classes.
// Closing an empty account is free money. Burning a token that still has a
// balance is permanent. The two are kept apart at every step, and nothing that
// still holds anything is ever selected on the user's behalf. Rules kept:
// no price does not mean worthless, wrapped SOL is never burned (closing it
// unwraps), frozen accounts are left out of everything — and a Savings
// deposit is never offered for burning. USDC+ is a fungible token with a
// balance and usually no listed price, so it looked exactly like a dead
// airdrop here; burning it would destroy a real deposit for good. Withdrawing
// is what empties it, and that belongs in Savings.

const WSOL_MINT = 'So11111111111111111111111111111111111111112';
const CLOSE_PER_TX = 18;
const BURN_PER_TX = 8;

interface Account {
  account: string;
  mint: string;
  programId: string;
  amount: number;
  amountRaw: string | number;
  decimals: number;
  rent: number;
  empty?: boolean;
  frozen?: boolean;
  nft?: boolean;
  priced?: boolean;
  usd?: number;
  /** A liquidity position or a deposit receipt: shown, never burnable. */
  keep?: boolean;
  keepWhy?: string | null;
  name?: string;
  symbol?: string;
  image?: string;
}
interface Scan {
  accounts: Account[];
  /** False when a price lookup failed, so "no price" cannot be trusted. */
  pricesOk?: boolean;
  emptyRentLamports: number;
  feePct: number;
  treasury?: string;
  /** Our share of the storefront's fee. Absent from an older worker. */
  ourFee?: { to: string; pct: number } | null;
  solUsd?: number;
  pointsPerBurn?: number;
}
type Cat = 'rent' | 'tok' | 'nft' | 'locked';
interface Msg {
  cls: string;
  text: string;
  tail?: React.ReactNode;
}

const emptyAccounts = (s: Scan) => s.accounts.filter((a) => a.empty && !a.frozen);
// Everything that may be selected and burned. A position or receipt is kept
// out here rather than only in the markup, so no later change can make one
// selectable by accident: the burn loop reads this same list.
const heldAccounts = (s: Scan) => s.accounts.filter((a) => !a.empty && !a.frozen && !a.keep && a.mint !== WSOL_MINT && !USDC_PLUS_MINTS.includes(a.mint));
const wrappedSol = (s: Scan) => s.accounts.filter((a) => a.mint === WSOL_MINT && !a.empty && !a.frozen);
const nftsOf = (s: Scan) => s.accounts.filter((a) => !a.empty && !a.frozen && a.nft && a.mint !== WSOL_MINT && !USDC_PLUS_MINTS.includes(a.mint));
const tokensOf = (s: Scan) => s.accounts.filter((a) => !a.empty && !a.frozen && !a.nft && a.mint !== WSOL_MINT && !USDC_PLUS_MINTS.includes(a.mint));
const labelOf = (a: Account) => a.name || a.symbol || a.mint.slice(0, 6) + '…' + a.mint.slice(-4);
const amt = (n: number, d = 6) => n.toLocaleString(undefined, { maximumFractionDigits: d });

// ── instructions (same bytes as the old page) ──

function closeAccountIx(account: string, owner: string, programId: string) {
  return new TransactionInstruction({
    programId: new PublicKey(programId),
    keys: [
      { pubkey: new PublicKey(account), isSigner: false, isWritable: true },
      { pubkey: new PublicKey(owner), isSigner: false, isWritable: true },
      { pubkey: new PublicKey(owner), isSigner: true, isWritable: false },
    ],
    data: Buffer.from([9]), // CloseAccount
  });
}

/** BurnChecked rather than Burn: it carries the mint and decimals, so a mismatch fails on chain instead of burning the wrong amount. */
function burnCheckedIx(account: string, mint: string, owner: string, amountRaw: string | number, decimals: number, programId: string) {
  const data = new Uint8Array(10);
  data[0] = 15;
  new DataView(data.buffer).setBigUint64(1, BigInt(amountRaw), true);
  data[9] = decimals;
  return new TransactionInstruction({
    programId: new PublicKey(programId),
    keys: [
      { pubkey: new PublicKey(account), isSigner: false, isWritable: true },
      { pubkey: new PublicKey(mint), isSigner: false, isWritable: true },
      { pubkey: new PublicKey(owner), isSigner: true, isWritable: false },
    ],
    data: Buffer.from(data),
  });
}

/** A plain SOL transfer: u32 instruction index 2, then u64 lamports, little-endian. */
function systemTransferIx(from: string, to: string, lamports: number) {
  const data = new Uint8Array(12);
  const view = new DataView(data.buffer);
  view.setUint32(0, 2, true);
  view.setBigUint64(4, BigInt(lamports), true);
  return new TransactionInstruction({
    programId: new PublicKey('11111111111111111111111111111111'),
    keys: [
      { pubkey: new PublicKey(from), isSigner: true, isWritable: true },
      { pubkey: new PublicKey(to), isSigner: false, isWritable: true },
    ],
    data: Buffer.from(data),
  });
}

/**
 * The fee rides in the same transaction as the closes that fund it, so no cut
 * is ever taken of rent that was not reclaimed.
 *
 * On a creator's storefront the fee is split: theirs, and our one per cent of
 * it. The wallet's total cost does not change by a lamport either way —
 * our share comes out of the fee, not off the rent coming back.
 */
function sendBatch(scan: Scan, instructions: TransactionInstruction[], feeLamports: number) {
  const all = instructions.slice();
  const pubkey = getState().wallet.pubkey as string;
  if (feeLamports > 0 && scan.treasury) {
    // Floored, so the rounding falls to the storefront rather than to us, and
    // a share too small to be a lamport is simply not sent.
    const ours = scan.ourFee && scan.ourFee.to !== scan.treasury
      ? Math.floor((feeLamports * scan.ourFee.pct) / 100) : 0;
    all.push(systemTransferIx(pubkey, scan.treasury, feeLamports - ours));
    if (ours > 0) all.push(systemTransferIx(pubkey, (scan.ourFee as { to: string }).to, ours));
  }
  return sendInstructions(all);
}

function protectDefault(): boolean {
  try {
    const saved = localStorage.getItem('sq.swap.protect');
    if (saved) return saved !== 'off';
  } catch {
    /* storage unavailable */
  }
  try {
    return !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  } catch {
    return true;
  }
}

/** The swap's error wording, which the old cleanup shared (no swap pair here, so "that token"). */
function friendlyError(e: unknown): string {
  const m = errorText(e);
  if (/reject|denied|cancell?ed/i.test(m)) return 'You cancelled that in your wallet — nothing was swapped.';
  if (/0x1771|slippage|SlippageToleranceExceeded/i.test(m))
    return 'The price moved more than your slippage allowed, so the swap was cancelled to protect you. Nothing was taken. Try again, or raise max slippage.';
  if (/insufficient|0x1\b/i.test(m)) return 'Not enough that token, or not enough SOL left for the network fee. Nothing was taken.';
  if (/blockhash|expired|timed out|timeout/i.test(m))
    return 'That took too long and expired before it landed. Nothing was swapped — try again.' + (protectDefault() ? ' If it keeps happening, try with bot protection off.' : '');
  if (/no route/i.test(m)) return 'No route for that pair right now.';
  if (/internal error|unexpected error|unknown/i.test(m))
    return 'Your wallet rejected that without saying why. It is usually a stale price — press Try again to get a fresh quote. If it keeps happening, check you have a little SOL for the network fee.';
  return m || 'The swap did not go through.';
}

/** A cleanup that fails in someone's wallet cannot be reproduced from here, so the error and where it was thrown are logged. */
function reportFailure(e: unknown) {
  const m = errorText(e);
  if (/reject|denied|cancell?ed/i.test(m)) return;
  const at = String((e as Error)?.stack || '')
    .split('\n')
    .slice(1, 3)
    .map((l) => l.trim())
    .join(' < ');
  try {
    void fetch(POINTS_API + '/api/swap/failed', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: ('cleanup: ' + m + (at ? ' @ ' + at : '')).slice(0, 300), wallet: getState().wallet.pubkey || null }),
    });
  } catch {
    /* never let reporting break the page */
  }
}

export default function Cleanup({ onConnect }: { onConnect: () => Promise<void> }) {
  useSiteState();
  const [scan, setScan] = useState<Scan | null>(null);
  const [scanning, setScanning] = useState(false);
  const [selected, setSelected] = useState<Record<string, true>>({});
  const [cat, setCat] = useState<Cat>('rent');
  const [msg, setMsg] = useState<Msg>({ cls: 'sw-msg', text: '' });
  const [confirmText, setConfirmText] = useState('');
  const [btns, setBtns] = useState<{ close?: { text: string; disabled: boolean }; wsol?: { text: string; disabled: boolean }; burn?: { text: string; busy: boolean } }>({});

  const doScan = async (fresh?: boolean): Promise<void> => {
    if (!getState().wallet.pubkey) {
      await onConnect();
      if (!getState().wallet.pubkey) return;
    }
    setScanning(true);
    try {
      // The answer says who the fee is paid to, so it has to know whose site this is.
      await siteKnown();
      // fresh after closing or burning, or the result from before the action comes back
      const res = await fetch(POINTS_API + '/api/cleanup/scan?wallet=' + encodeURIComponent(getState().wallet.pubkey as string) + (fresh === true ? '&fresh=1' : '') + siteParam('&'));
      const d = await res.json();
      if (d.error) throw new Error(d.error);
      setScan(d);
      setSelected({});
      setBtns({});
    } catch (e) {
      setMsg({ cls: 'sw-msg bad', text: (e as Error).message || 'Could not read that wallet.' });
    } finally {
      setScanning(false);
    }
  };

  const reset = () => {
    setScan(null);
    setSelected({});
    setMsg({ cls: 'sw-msg', text: '' });
  };

  /** Points are worked out server-side from the confirmed transaction; this only nudges it. */
  const award = async (signature: string, show: boolean) => {
    const muted = { color: 'var(--muted)', fontWeight: 600 };
    if (!getState().session.token) {
      if (show)
        setMsg((m) => ({
          ...m,
          tail: (
            <>
              {' '}
              <span style={muted}>Sign in to earn Fox Points for tidying up.</span>
            </>
          ),
        }));
      return;
    }
    try {
      const r = await api('/api/cleanup/award', { method: 'POST', body: { signature } });
      if (!r || r.error) return;
      if (r.player) setState({ session: { ...getState().session, player: r.player } });
      if (show && r.awarded > 0)
        setMsg((m) => ({
          ...m,
          tail: (
            <>
              {' '}
              <strong>+{r.awarded} Fox Points</strong>
            </>
          ),
        }));
      else if (show && r.cappedOut)
        setMsg((m) => ({
          ...m,
          tail: (
            <>
              {' '}
              <span style={muted}>Daily points cap reached.</span>
            </>
          ),
        }));
    } catch {
      /* the close succeeded; points are a bonus */
    }
  };

  const closeEmpty = async () => {
    if (!scan) return;
    setMsg({ cls: 'sw-msg', text: '' });
    const accounts = emptyAccounts(scan);
    if (!accounts.length) return;
    const owner = getState().wallet.pubkey as string;
    let done = 0;
    let lastSig: string | null = null;
    try {
      for (let i = 0; i < accounts.length; i += CLOSE_PER_TX) {
        const batch = accounts.slice(i, i + CLOSE_PER_TX);
        setBtns((b) => ({ ...b, close: { text: 'Signing ' + (Math.floor(i / CLOSE_PER_TX) + 1) + ' of ' + Math.ceil(accounts.length / CLOSE_PER_TX) + '…', disabled: true } }));
        const ixs = batch.map((a) => closeAccountIx(a.account, owner, a.programId));
        const rent = batch.reduce((s, a) => s + a.rent, 0);
        lastSig = await sendBatch(scan, ixs, Math.floor((rent * scan.feePct) / 100));
        if (lastSig) void award(lastSig, false);
        done += batch.length;
      }
      setMsg({ cls: 'sw-msg good', text: 'Closed ' + done + ' accounts. The rent is back in your wallet.' });
      if (lastSig) void award(lastSig, true);
      await doScan(true);
    } catch (e) {
      setMsg({ cls: 'sw-msg bad', text: (done ? 'Closed ' + done + ' before stopping. ' : '') + friendlyError(e) });
      reportFailure(e);
      setBtns((b) => ({ ...b, close: { text: 'Try again', disabled: false } }));
    }
  };

  /** No burn instruction here: CloseAccount alone unwraps and returns it. */
  const unwrap = async () => {
    if (!scan) return;
    setMsg({ cls: 'sw-msg', text: '' });
    const accounts = wrappedSol(scan);
    if (!accounts.length) return;
    const owner = getState().wallet.pubkey as string;
    setBtns((b) => ({ ...b, wsol: { text: 'Check your wallet…', disabled: true } }));
    try {
      const ixs = accounts.map((a) => closeAccountIx(a.account, owner, a.programId));
      // the fee is on the rent deposit only, never on the unwrapped balance
      const rent = accounts.reduce((s, a) => s + a.rent, 0);
      await sendBatch(scan, ixs, Math.floor((rent * scan.feePct) / 100));
      setMsg({ cls: 'sw-msg good', text: 'Unwrapped. The SOL is back in your wallet.' });
      await doScan(true);
    } catch (e) {
      setMsg({ cls: 'sw-msg bad', text: friendlyError(e) });
      reportFailure(e);
      setBtns((b) => ({ ...b, wsol: { text: 'Check your wallet…', disabled: false } }));
    }
  };

  const burnSelected = async () => {
    if (!scan) return;
    setMsg({ cls: 'sw-msg', text: '' });
    const chosen = heldAccounts(scan).filter((a) => selected[a.account]);
    if (!chosen.length) return;
    const owner = getState().wallet.pubkey as string;
    let done = 0;
    let lastSig: string | null = null;
    try {
      for (let i = 0; i < chosen.length; i += BURN_PER_TX) {
        const batch = chosen.slice(i, i + BURN_PER_TX);
        setBtns((b) => ({ ...b, burn: { text: 'Signing ' + (Math.floor(i / BURN_PER_TX) + 1) + ' of ' + Math.ceil(chosen.length / BURN_PER_TX) + '…', busy: true } }));
        const ixs: TransactionInstruction[] = [];
        batch.forEach((a) => {
          ixs.push(burnCheckedIx(a.account, a.mint, owner, a.amountRaw, a.decimals, a.programId));
          ixs.push(closeAccountIx(a.account, owner, a.programId));
        });
        const rent = batch.reduce((s, a) => s + a.rent, 0);
        lastSig = await sendBatch(scan, ixs, Math.floor((rent * scan.feePct) / 100));
        done += batch.length;
        if (lastSig) void award(lastSig, false);
      }
      setMsg({ cls: 'sw-msg good', text: 'Burned and closed ' + done + '. Rent is back in your wallet.' });
      setConfirmText('');
      await doScan(true);
    } catch (e) {
      setMsg({ cls: 'sw-msg bad', text: (done ? 'Finished ' + done + ' before stopping. ' : '') + friendlyError(e) });
      reportFailure(e);
      setBtns((b) => ({ ...b, burn: { text: 'Burn and close', busy: false } }));
    }
  };

  /** Select-all is per group, and it toggles — as easy to clear a mistaken selection as to make one. */
  const selectGroup = (which: 'nft' | 'tok') => {
    if (!scan) return;
    const list = which === 'nft' ? nftsOf(scan) : tokensOf(scan);
    const allOn = list.every((a) => selected[a.account]);
    setSelected((cur) => {
      const next = { ...cur };
      list.forEach((a) => {
        if (allOn) delete next[a.account];
        else next[a.account] = true;
      });
      return next;
    });
  };
  const toggle = (account: string, on: boolean) =>
    setSelected((cur) => {
      const next = { ...cur };
      if (on) next[account] = true;
      else delete next[account];
      return next;
    });

  const row = (a: Account) => (
    <label className={'cl-row' + (selected[a.account] ? ' on' : '') + (a.keep ? ' cl-kept' : '')} data-acct={a.account} key={a.account}>
      <input
        type="checkbox" checked={!a.keep && !!selected[a.account]} disabled={!!a.keep}
        onChange={(e) => toggle(a.account, e.target.checked)}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {a.image ? <img src={a.image} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.visibility = 'hidden')} /> : <img alt="" />}
      <span className="cl-body">
        <span className="cl-name">{labelOf(a)}</span>
        <span className="cl-sub">
          {amt(a.amount)}
          {a.symbol && !a.nft ? ' ' + a.symbol : ''}
        </span>
        {a.keep ? (
          <span className="cl-tagline">
            <span className="cl-tag-keep">Not burnable</span>
            <span className="cl-keep-why">{a.keepWhy}</span>
          </span>
        ) : a.nft || !a.priced ? (
          <span className="cl-tagline">
            {a.nft ? <span className="cl-tag-nft">Collectible</span> : null}
            {!a.priced ? <span className="cl-tag-unpriced">No price found — that does not mean worthless</span> : null}
          </span>
        ) : null}
      </span>
      <span className="cl-worth">
        {a.priced ? '$' + (a.usd || 0).toFixed(2) : '—'}
        <span className="cl-rent">+{(a.rent / 1e9).toFixed(5)} ◎</span>
      </span>
    </label>
  );

  const results = () => {
    if (!scan) return null;
    const empty = emptyAccounts(scan);
    const nfts = nftsOf(scan);
    const toks = tokensOf(scan);
    const frozen = scan.accounts.filter((a) => a.frozen);
    const wsol = wrappedSol(scan);
    const gross = scan.emptyRentLamports / 1e9;
    const keep = gross * (1 - scan.feePct / 100);
    const counts: Record<Cat, number> = { rent: empty.length + wsol.length, tok: toks.length, nft: nfts.length, locked: frozen.length };
    // open on whatever this wallet actually has something to do in
    const first: Cat = counts.rent ? 'rent' : counts.tok ? 'tok' : counts.nft ? 'nft' : 'locked';
    const shown: Cat = cat && counts[cat] ? cat : first;
    const priced = toks.filter((t) => t.priced).length;
    const txs = Math.ceil(empty.length / CLOSE_PER_TX);
    const wsolTotal = wsol.reduce((s, a) => s + a.amount, 0);

    const chosen = heldAccounts(scan).filter((a) => selected[a.account]);
    const grossSel = chosen.reduce((s, a) => s + a.rent, 0) / 1e9;
    const feeSel = grossSel * (scan.feePct / 100);
    const keepSel = grossSel - feeSel;
    const price = Number(scan.solUsd) || 0;
    const pts = chosen.length * (scan.pointsPerBurn || 0);
    const parts = [chosen.length + ' account' + (chosen.length === 1 ? '' : 's') + ' selected', grossSel.toFixed(4) + ' ◎ rent', '− ' + feeSel.toFixed(4) + ' ◎ fee (' + scan.feePct + '%)'];
    if (pts) parts.push('+' + pts.toLocaleString() + ' Fox Points');
    const inNfts = chosen.filter((a) => a.nft).length;
    const inToks = chosen.length - inNfts;
    const where: string[] = [];
    if (inToks) where.push(inToks + ' from Tokens');
    if (inNfts) where.push(inNfts + ' from NFTs');
    const worth = chosen.reduce((s, a) => s + (a.usd || 0), 0);
    const unpriced = chosen.filter((a) => !a.priced);
    const burnBusy = !!btns.burn?.busy;
    // A failed price lookup and a genuinely worthless token read identically
    // on this page. Rather than let somebody burn on the strength of a dash
    // that only means "we could not ask", burning is held until prices are
    // back. Closing empty accounts is untouched: there is nothing in them.
    const blind = scan.pricesOk === false;

    const tab = (c: Cat, label: string) => (
      <button className={'cl-tab' + (counts[c] === 0 ? ' empty' : '') + (shown === c ? ' on' : '')} data-cat={c} onClick={() => setCat(c)} role="tab">
        <span className="cl-tab-n" id={'cl-n-' + c}>
          {counts[c]}
        </span>
        <span className="cl-tab-l">{label}</span>
      </button>
    );

    return (
      <div id="cl-results">
        <div className="cl-summary" id="cl-summary">
          <div className="cl-cell">
            <div className={'cl-val' + (keep > 0 ? ' good' : '')}>{keep.toFixed(4)}</div>
            <div className="cl-key">SOL to reclaim</div>
          </div>
          <div className="cl-cell">
            <div className="cl-val">{scan.accounts.length}</div>
            <div className="cl-key">Token accounts</div>
          </div>
          <div className="cl-cell">
            <div className="cl-val">{nfts.length + toks.length}</div>
            <div className="cl-key">Holding something</div>
          </div>
        </div>

        <div className="cl-tabs" id="cl-tabs" role="tablist">
          {tab('rent', 'Unclaimed rent')}
          {tab('tok', 'Tokens')}
          {tab('nft', 'NFTs')}
          {tab('locked', 'Locked')}
        </div>

        <div className="cl-pane" id="cl-pane-rent" hidden={shown !== 'rent'}>
          <div className="cl-block">
            <div className="cl-block-title">
              Empty accounts <span className="cl-safe">nothing is destroyed</span>
            </div>
            <p className="cl-block-note" id="cl-empty-note">
              {empty.length ? (
                <>
                  <strong>{empty.length}</strong> account{empty.length === 1 ? '' : 's'} hold nothing at all. Closing them destroys no tokens and returns{' '}
                  <strong>{gross.toFixed(4)} SOL</strong> of rent — you keep <strong>{keep.toFixed(4)} SOL</strong> after the {scan.feePct}% fee.
                </>
              ) : (
                <span className="cl-empty-note-none">
                  No empty accounts in this wallet — nothing to reclaim. Rent builds up as you sell or burn tokens, so try a wallet you have traded from.
                </span>
              )}
            </p>
            <button className="sw-go" id="cl-close-btn" onClick={closeEmpty} hidden={!empty.length} disabled={!!btns.close?.disabled}>
              {btns.close ? btns.close.text : 'Close ' + empty.length + ' and reclaim ' + keep.toFixed(4) + ' ◎' + (txs > 1 ? ' (' + txs + ' signatures)' : '')}
            </button>
          </div>
          <div className="cl-block" id="cl-wsol-block" hidden={!wsol.length}>
            <div className="cl-block-title">
              Wrapped SOL <span className="cl-safe">unwraps, does not burn</span>
            </div>
            <p className="cl-block-note" id="cl-wsol-note">
              {wsol.length ? (
                <>
                  You have <strong>{amt(wsolTotal)} wrapped SOL</strong>. Closing that account unwraps it straight back to ordinary SOL — nothing is burned and nothing
                  is lost.
                </>
              ) : null}
            </p>
            <button className="sw-go" id="cl-wsol-btn" onClick={unwrap} disabled={!!btns.wsol?.disabled}>
              {btns.wsol ? btns.wsol.text : wsol.length ? 'Unwrap ' + amt(wsolTotal, 4) + ' ◎ and close' : 'Unwrap and close'}
            </button>
          </div>
        </div>

        <div className="cl-pane" id="cl-pane-tok" hidden={shown !== 'tok'}>
          <div className="cl-block">
            <div className="cl-block-title">
              Tokens <span className="cl-danger-tag">burning is permanent</span>
            </div>
            <p className="cl-block-note" id="cl-tok-note">
              Fungible balances. Check the value column — a token with no price is usually illiquid rather than worthless.
            </p>
            <div className="cl-bar">
              <button className="cl-selall" onClick={() => selectGroup('tok')}>
                Select all
              </button>
              <span className="cl-count" id="cl-tok-count">
                {toks.length + ' token' + (toks.length === 1 ? '' : 's') + (priced ? ' · ' + priced + ' with a known price' : '')}
              </span>
            </div>
            <div className="cl-list" id="cl-toks">
              {toks.length ? toks.map(row) : <div className="cl-none">No tokens with a balance in this wallet.</div>}
            </div>
          </div>
        </div>

        <div className="cl-pane" id="cl-pane-nft" hidden={shown !== 'nft'}>
          <div className="cl-block">
            <div className="cl-block-title">
              NFTs <span className="cl-danger-tag">burning is permanent</span>
            </div>
            <p className="cl-block-note" id="cl-nft-note">
              Collectibles. Closing one means <strong>destroying it</strong> to reclaim the rent it holds — a fraction of a SOL, shown against each one. Check what it
              is worth first.
            </p>
            <div className="cl-bar">
              <button className="cl-selall" onClick={() => selectGroup('nft')}>
                Select all
              </button>
              <span className="cl-count" id="cl-nft-count">
                {nfts.length + ' collectible' + (nfts.length === 1 ? '' : 's')}
              </span>
            </div>
            <div className="cl-list" id="cl-nfts">
              {nfts.length ? nfts.map(row) : <div className="cl-none">No NFTs holding a balance in this wallet.</div>}
            </div>
          </div>
        </div>

        <div className="cl-pane" id="cl-pane-locked" hidden={shown !== 'locked'}>
          <div className="cl-block">
            <div className="cl-block-title">Locked elsewhere</div>
            <p className="cl-block-note" id="cl-frozen-note">
              {frozen.length ? (
                <>
                  <strong>{frozen.length}</strong> account{frozen.length === 1 ? ' is' : 's are'} frozen — usually staked, listed for sale, or locked by another service.
                  They cannot be closed until released, so they are left out of everything above.
                </>
              ) : (
                <span className="cl-empty-note-none">Nothing in this wallet is locked.</span>
              )}
            </p>
            <div className="cl-list" id="cl-frozen-list">
              {frozen.map((a) => (
                <div className="cl-row cl-locked-row" key={a.account}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {a.image ? <img src={a.image} alt="" loading="lazy" /> : <img alt="" />}
                  <span className="cl-body">
                    <span className="cl-name">{labelOf(a)}</span>
                    <span className="cl-sub">{amt(a.amount)}</span>
                  </span>
                  <span className="cl-worth">locked</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live running total: each account's real rent from the scan, minus the fee. */}
        <div className="cl-tally" id="cl-tally" hidden={!chosen.length}>
          <div className="cl-tally-main">
            <span className="cl-tally-label">You get back</span>
            <span className="cl-tally-sol" id="cl-tally-sol">
              {keepSel.toFixed(4)} <span>SOL</span>
            </span>
            <span className="cl-tally-usd" id="cl-tally-usd">
              {chosen.length && price ? '≈ $' + (keepSel * price).toFixed(2) : ''}
            </span>
          </div>
          <div className="cl-tally-break" id="cl-tally-break">
            {chosen.length ? parts.join('   ·   ') : ''}
          </div>
        </div>

        {/* The confirm step spells out exactly what is about to be destroyed. */}
        <div className="cl-confirm" id="cl-confirm" hidden={!chosen.length}>
          <p className="cl-confirm-note" id="cl-confirm-note">
            {chosen.length ? (
              <>
                <span className="cl-where">Selected: {where.join(' · ')}</span>
                You are about to{' '}
                <strong>
                  permanently destroy {chosen.length} holding{chosen.length === 1 ? '' : 's'}
                </strong>{' '}
                to reclaim {(grossSel * (1 - scan.feePct / 100)).toFixed(4)} SOL.
                {worth > 0 ? (
                  <>
                    {' '}
                    Known value being burned: <strong>${worth.toFixed(2)}</strong>.
                  </>
                ) : null}
                {inNfts ? (
                  <>
                    {' '}
                    <strong>{inNfts} of them look like collectibles.</strong>
                  </>
                ) : null}
                {unpriced.length ? ' ' + unpriced.length + ' have no price — that usually means illiquid, not worthless.' : null}
              </>
            ) : null}
          </p>
          {blind ? (
            <p className="cl-blind" id="cl-blind">
              Prices could not be loaded just now, so we cannot tell you what any of this is worth.
              Burning is off until they are back — a missing price is not the same as no value.
            </p>
          ) : null}
          <input id="cl-confirm-input" placeholder="Type BURN to confirm" autoComplete="off" spellCheck={false} value={confirmText} onChange={(e) => setConfirmText(e.target.value)} disabled={blind} />
          <button className="sw-go cl-danger" id="cl-burn-btn" onClick={burnSelected} disabled={blind || burnBusy || confirmText.trim().toUpperCase() !== 'BURN'}>
            {btns.burn ? btns.burn.text : 'Burn and close'}
          </button>
        </div>

        <div className={msg.cls} id="cl-msg">
          {msg.text}
          {msg.tail}
        </div>
        <button className="bk-back" onClick={reset} style={{ marginTop: 12 }}>
          ← Scan again
        </button>
      </div>
    );
  };

  return (
    <>
      <div className="bk-intro">
        <div className="bk-lead">Wallet Cleanup</div>
        <p className="bk-sub">Every token account in your wallet holds a small SOL deposit. Close the dead ones and it comes back.</p>
      </div>
      <div className="sw-card">
        <div id="cl-start" hidden={!!scan}>
          <button className="sw-go" id="cl-scan" onClick={() => doScan()} disabled={scanning}>
            {scanning ? 'Reading your wallet…' : 'Scan my wallet'}
          </button>
          <p className="sw-foot">Read-only. Nothing is closed until you choose what to close.</p>
          {/* The old page put a failed first scan's message inside the hidden results, so nobody saw it. */}
          {!scan && msg.text ? (
            <div className={msg.cls} id="cl-scan-msg">
              {msg.text}
            </div>
          ) : null}
        </div>
        {results()}
      </div>
    </>
  );
}
