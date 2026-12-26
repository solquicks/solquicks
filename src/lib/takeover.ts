import { PublicKey, TransactionInstruction } from '@solana/web3.js';
import { Buffer } from 'buffer';
import { POINTS_API } from './config';
import { sendInstructions } from './send';
import { rpc } from './solana';
import { anchorDiscriminator } from './stake';
import { getState } from './store';

// Community takeover votes: what the Worker says about a site's vote, what a
// wallet has staked, and the transactions for program/programs/takeover.
// Account order and layouts must match that program.

/** The rules in DashboardTakeover.tsx. Change this whenever their wording changes. */
export const RULES_VERSION = '2026-12-26';

export interface Vote { address: string; index: number; proposer: string; yes: string; endsAt: number; won: boolean }
export interface TakeoverToken { mint: string; symbol: string | null; decimals: number; supply: string | null; program: string | null }
export interface Takeover {
  live: boolean;
  program?: string;
  startFrom?: number;
  token?: TakeoverToken | null;
  pool?: { staked: string; proposals: number } | null;
  votes?: Vote[];
  past?: { address: string; wallet: string; passedAt: number }[];
}
export interface Mine { staked: bigint; backing: string | null; hasStake: boolean; wallet: bigint; best: { address: string; amount: bigint } | null }

const ATA_PROGRAM = 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL';
const SYSTEM_PROGRAM = '11111111111111111111111111111111';
const enc = (s: string) => new TextEncoder().encode(s);
const key = (k: string) => new PublicKey(k);
function u64(n: bigint | number): Uint8Array {
  const b = new Uint8Array(8);
  new DataView(b.buffer).setBigUint64(0, BigInt(n), true);
  return b;
}
const pda = (seeds: Uint8Array[], program: string) => PublicKey.findProgramAddressSync(seeds, key(program))[0];
const poolOf = (program: string, mint: string) => pda([enc('pool'), key(mint).toBytes()], program);
const vaultOf = (program: string, mint: string) => pda([enc('vault'), key(mint).toBytes()], program);
const stakeOf = (program: string, mint: string, owner: string) =>
  pda([enc('stake'), poolOf(program, mint).toBytes(), key(owner).toBytes()], program);
const proposalOf = (program: string, mint: string, index: bigint) =>
  pda([enc('proposal'), poolOf(program, mint).toBytes(), u64(index)], program);

async function ask<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try { res = await fetch(POINTS_API + path, init); }
  catch { throw new Error('Could not reach the server. Check your connection and try again.'); }
  const out = await res.json().catch(() => null);
  if (!res.ok) throw new Error((out && out.error) || 'Something went wrong. Try again in a minute.');
  return out as T;
}
const post = (body: unknown, token?: string): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
  body: JSON.stringify(body),
});

export const readTakeover = (site: string) => ask<Takeover>('/api/takeover?site=' + encodeURIComponent(site));
/** Asks the Worker to look at the settled chain now rather than at its next half hour. It decides for itself. */
export const checkTakeover = (site: string) => ask<{ moved: number }>('/api/takeover/check', post({ site }));
export const addToken = (session: string, site: string, mint: string) =>
  ask<{ ok: boolean }>('/api/takeover/token', post({ site, mint, rules: RULES_VERSION }, session));

export interface OwedRefund { ref: string; kind: string; site: string; owner: string; paidTo: string; buyer: string; usdc: number; since: number; name: string | null; contact: string | null }
export const readRefunds = (session: string) => ask<{ refunds: OwedRefund[] }>('/api/takeover/refunds', { headers: { Authorization: 'Bearer ' + session } });
export const refundPaid = (session: string, ref: string, signature: string) =>
  ask<{ ok: boolean }>('/api/takeover/refunds/returned', post({ ref, signature }, session));

/** An account of our program, past its 8-byte type, or null if there is none. */
async function accountData(address: PublicKey, program: string): Promise<DataView | null> {
  const a = await rpc().getAccountInfo(address);
  if (!a || a.owner.toBase58() !== program) return null;
  const d = Uint8Array.from(a.data);
  return new DataView(d.buffer, 8);
}

export async function readMine(t: Takeover, owner: string): Promise<Mine> {
  const { mint } = t.token!;
  const [stake, held] = await Promise.all([
    accountData(stakeOf(t.program!, mint, owner), t.program!),
    rpc().getParsedTokenAccountsByOwner(key(owner), { mint: key(mint) }),
  ]);
  // One transaction moves tokens from one account, so the fullest is what can be used.
  let best: Mine['best'] = null;
  for (const a of held.value) {
    const amount = BigInt(a.account.data.parsed.info.tokenAmount.amount);
    if (!best || amount > best.amount) best = { address: a.pubkey.toBase58(), amount };
  }
  const backs = stake && stake.getUint8(72) === 1;
  return {
    staked: stake ? stake.getBigUint64(64, true) : 0n,
    backing: backs ? new PublicKey(new Uint8Array(stake.buffer, 8 + 73, 32)).toBase58() : null,
    hasStake: !!stake,
    wallet: best ? best.amount : 0n,
    best,
  };
}

type Key = [PublicKey, ('w' | 's' | 'sw')?];
async function ix(program: string, name: string, keys: Key[], ...data: Uint8Array[]): Promise<TransactionInstruction> {
  return new TransactionInstruction({
    programId: key(program),
    keys: keys.map(([pubkey, how = '']) => ({ pubkey, isSigner: how.includes('s'), isWritable: how.includes('w') })),
    data: Buffer.concat([await anchorDiscriminator(name), ...data]),
  });
}
const me = () => {
  const w = getState().wallet.pubkey;
  if (!w) throw new Error('Connect a wallet first.');
  return w;
};

/** The pool, unless somebody has opened it already. Whoever acts first pays its small deposit. */
async function openPool(t: Takeover, who: string): Promise<{ ixs: TransactionInstruction[]; next: bigint }> {
  const program = t.program!, { mint, program: tokenProgram } = t.token!;
  const pool = await accountData(poolOf(program, mint), program);
  if (pool) return { ixs: [], next: pool.getBigUint64(40, true) };
  return {
    next: 0n,
    ixs: [await ix(program, 'open_pool', [
      [key(who), 'sw'], [key(mint)], [poolOf(program, mint), 'w'], [vaultOf(program, mint), 'w'], [key(tokenProgram!)], [key(SYSTEM_PROGRAM)],
    ])],
  };
}

const move = (t: Takeover, who: string, mine: Mine, account: PublicKey, name: 'stake' | 'unstake', amount: bigint) => {
  const program = t.program!, { mint, program: tokenProgram } = t.token!;
  return ix(program, name, [
    [key(who), 's'], [poolOf(program, mint), 'w'], [stakeOf(program, mint, who), 'w'], [key(mint)], [vaultOf(program, mint), 'w'],
    [account, 'w'],
    // The vote this stake is behind moves with it. The program's own address means "none".
    mine.backing ? [key(mine.backing), 'w'] : [key(program)],
    [key(tokenProgram!)],
  ], u64(amount));
};

export async function stakeTokens(t: Takeover, amount: bigint): Promise<string> {
  const who = me(), program = t.program!, { mint } = t.token!;
  // Read again: what was on screen may be old, and a wrong account list fails in the wallet.
  const mine = await readMine(t, who);
  if (!mine.best || mine.best.amount < amount) throw new Error('Your wallet does not hold that much.');
  const { ixs } = await openPool(t, who);
  if (!mine.hasStake) {
    ixs.push(await ix(program, 'open_stake', [[key(who), 'sw'], [poolOf(program, mint)], [stakeOf(program, mint, who), 'w'], [key(SYSTEM_PROGRAM)]]));
  }
  ixs.push(await move(t, who, mine, key(mine.best.address), 'stake', amount));
  return sendInstructions(ixs);
}

export async function unstakeTokens(t: Takeover, amount: bigint): Promise<string> {
  const who = me(), { mint, program: tokenProgram } = t.token!;
  const mine = await readMine(t, who);
  if (mine.staked < amount) throw new Error('You have not staked that much.');
  const ixs: TransactionInstruction[] = [];
  let to = mine.best && key(mine.best.address);
  if (!to) {
    // They closed the account these came from, so make it again for them.
    to = PublicKey.findProgramAddressSync([key(who).toBytes(), key(tokenProgram!).toBytes(), key(mint).toBytes()], key(ATA_PROGRAM))[0];
    ixs.push(new TransactionInstruction({
      programId: key(ATA_PROGRAM),
      keys: ([[key(who), 'sw'], [to, 'w'], [key(who)], [key(mint)], [key(SYSTEM_PROGRAM)], [key(tokenProgram!)]] as Key[])
        .map(([pubkey, how = '']) => ({ pubkey, isSigner: how.includes('s'), isWritable: how.includes('w') })),
      data: Buffer.from([1]),
    }));
  }
  ixs.push(await move(t, who, mine, to, 'unstake', amount));
  return sendInstructions(ixs);
}

const vote = (t: Takeover, who: string, name: 'back' | 'unback', proposal: string) => ix(t.program!, name, [
  [key(who), 's'], [poolOf(t.program!, t.token!.mint), 'w'], [stakeOf(t.program!, t.token!.mint, who), 'w'], [key(proposal), 'w'],
]);

/** Puts the whole stake behind a vote, taking it from another one if it is there. */
export async function backVote(t: Takeover, proposal: string): Promise<string> {
  const who = me(), mine = await readMine(t, who);
  if (!mine.staked) throw new Error('Stake first, then back a takeover.');
  if (mine.backing === proposal) throw new Error('Your stake is already behind this one.');
  const ixs = mine.backing ? [await vote(t, who, 'unback', mine.backing)] : [];
  ixs.push(await vote(t, who, 'back', proposal));
  return sendInstructions(ixs);
}

export async function takeBack(t: Takeover, proposal: string): Promise<string> {
  return sendInstructions([await vote(t, me(), 'unback', proposal)]);
}

/** 1% of what exists now, rounded up, as the program works it out. */
export const burnCost = (supply: bigint) => (supply + 99n) / 100n;

export async function propose(t: Takeover, days: 3 | 7 | 30): Promise<string> {
  const who = me(), program = t.program!, { mint, program: tokenProgram } = t.token!;
  const mine = await readMine(t, who);
  if (!mine.best || mine.best.amount < burnCost(BigInt(t.token!.supply!))) throw new Error('Your wallet does not hold enough to start a vote.');
  const { ixs, next } = await openPool(t, who);
  ixs.push(await ix(program, 'propose', [
    [key(who), 'sw'], [poolOf(program, mint), 'w'], [key(mint), 'w'], [key(mine.best.address), 'w'], [proposalOf(program, mint, next), 'w'],
    [key(tokenProgram!)], [key(SYSTEM_PROGRAM)],
  ], Uint8Array.of(days)));
  return sendInstructions(ixs);
}

/** Records a vote that others leaving carried over the line. Any wallet can. */
export async function settle(t: Takeover, proposal: string): Promise<string> {
  return sendInstructions([await ix(t.program!, 'settle', [[poolOf(t.program!, t.token!.mint), 'w'], [key(proposal), 'w']])]);
}

/** "1,234.5" as whole units, or null if it is not an amount this token can have. */
export function toUnits(text: string, decimals: number): bigint | null {
  const m = text.trim().replace(/,/g, '').match(/^(\d*)(?:\.(\d*))?$/);
  if (!m || !(m[1] || m[2]) || (m[2] || '').length > decimals) return null;
  const n = BigInt((m[1] || '0') + (m[2] || '').padEnd(decimals, '0'));
  return n > 0n && n < 2n ** 64n ? n : null;
}

/** Exact, never rounded up: 1234500000 at 6 decimals is 1,234.5 */
export function fromUnits(units: bigint, decimals: number, commas = true): string {
  const s = units.toString().padStart(decimals + 1, '0');
  const whole = s.slice(0, s.length - decimals), rest = s.slice(s.length - decimals).replace(/0+$/, '');
  return (commas ? BigInt(whole).toLocaleString('en-US') : whole) + (decimals && rest ? '.' + rest : '');
}
