import { PublicKey, TransactionInstruction, TransactionMessage, VersionedTransaction } from '@solana/web3.js';
import { Buffer } from 'buffer';
import { POINTS_API } from './config';
import { confirmSignature, rpc, signatureOf } from './solana';
import { ataFor } from './stake';
import { getState } from './store';
import { privyProvider } from './wallet/privy';
import { walletAccount } from './wallet/wallet';

// Mainnet sending, ported unchanged from the old page: sendUsdc →
// sendInstructions → sendVersionedTx. Bookings, the ad slot, bundles and
// point top-ups pay through sendUsdc; cleanup and swaps share sendVersionedTx.

export const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
export const USDC_DECIMALS = 6;
export const TOKEN_PROGRAM = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
const ATA_PROGRAM = 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL';
const SYSTEM_PROGRAM = '11111111111111111111111111111111';
export const SWAP_SIGN_TIMEOUT_MS = 45000;

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;

/** Everything an error says, nested causes included (wallets wrap them). */
export function errorText(e: Any, depth = 0): string {
  if (e == null) return '';
  if (typeof e !== 'object') return String(e);
  const parts: string[] = [];
  if (typeof e.name === 'string' && e.name && e.name !== 'Error') parts.push(e.name);
  if (e.code != null && typeof e.code !== 'object') parts.push('code ' + e.code);
  const msg = typeof e.message === 'string' ? e.message : '';
  if (msg) parts.push(msg);
  const inner = e.error || e.cause || e.data;
  if (inner && inner !== e && depth < 3) {
    const t = errorText(inner, depth + 1);
    if (t && t !== msg) parts.push(t);
  }
  if (!msg && !inner) {
    let json = '';
    try {
      json = JSON.stringify(e);
    } catch {
      /* circular or BigInt */
    }
    if (!json || json === '{}') {
      try {
        json = JSON.stringify(e, Object.getOwnPropertyNames(e));
      } catch {
        json = '';
      }
    }
    if (json && json !== '{}') parts.push(json.slice(0, 200));
  }
  return parts.join(': ') || Object.prototype.toString.call(e);
}

/** Hands a signature to the worker the moment it exists; never awaited, never visible. */
export function registerPendingSwap(signature: string): void {
  try {
    fetch(POINTS_API + '/api/swap/pending', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ signature }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* a safety net, never a dependency */
  }
}

/** Signs and sends a ready-made versioned transaction, then waits for the chain. */
export async function sendVersionedTx(base64: string, lastValidBlockHeight?: number, step: (s: string) => void = () => {}, onSent?: (signature: string) => void): Promise<string> {
  const provider = getState().wallet.active;
  if (!provider) throw new Error('Connect a wallet first.');
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const tx = VersionedTransaction.deserialize(bytes);
  const connection = rpc();

  let signature: string;
  if (provider.kind === 'privy') {
    const out = await privyProvider.request({ method: 'signAndSendTransaction', params: { transaction: tx, connection } });
    signature = signatureOf(out.signature);
  } else if (provider.kind === 'injected' && provider.w.signAndSendTransaction) {
    const res = await provider.w.signAndSendTransaction(tx);
    signature = signatureOf(res.signature || res);
  } else if (provider.kind === 'injected' && provider.w.signTransaction) {
    // Sign-only: nothing is submitted while waiting, so giving up is safe.
    const signed = await Promise.race([
      provider.w.signTransaction(tx),
      new Promise((_, reject) => {
        setTimeout(() => {
          const e = new Error('Your wallet did not send the signed swap back, so nothing was submitted and nothing was taken. Try again.') as Any;
          e.signTimedOut = true;
          reject(e);
        }, SWAP_SIGN_TIMEOUT_MS);
      }),
    ]);
    step('Sending…');
    signature = await connection.sendRawTransaction((signed as Any).serialize(), { maxRetries: 3 });
  } else if (provider.kind === 'standard') {
    const feat = provider.w.features['solana:signAndSendTransaction'];
    if (!feat) throw new Error('This wallet cannot send transactions.');
    const out = await feat.signAndSendTransaction({ account: walletAccount(provider), chain: 'solana:mainnet', transaction: tx.serialize() });
    signature = signatureOf(out[0].signature);
  } else {
    throw new Error('This wallet cannot send transactions.');
  }

  step('Confirming…');
  onSent?.(signature);
  registerPendingSwap(signature);
  try {
    await confirmSignature(connection, signature, lastValidBlockHeight);
  } catch (e) {
    (e as Any).sentSignature = signature;
    throw e;
  }
  return signature;
}

/** The page's own instructions, as one versioned transaction, through sendVersionedTx. */
export async function sendInstructions(instructions: TransactionInstruction[], onSent?: (signature: string) => void): Promise<string> {
  const { active, pubkey } = getState().wallet;
  if (!active || !pubkey) throw new Error('Connect a wallet first.');
  const latest = await rpc().getLatestBlockhash('confirmed');
  const message = new TransactionMessage({ payerKey: new PublicKey(pubkey), recentBlockhash: latest.blockhash, instructions }).compileToV0Message();
  const bytes = new VersionedTransaction(message).serialize();
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return sendVersionedTx(btoa(binary), latest.lastValidBlockHeight, undefined, onSent);
}

/** The USDC TransferChecked instruction a payment sends (reference key appended for Solana Pay). */
export async function usdcTransferIx(to: string, units: number | bigint, reference?: string): Promise<TransactionInstruction> {
  const pubkey = getState().wallet.pubkey;
  if (!getState().wallet.active || !pubkey) throw new Error('Connect a wallet first.');
  const source = ataFor(pubkey, USDC_MINT);
  const dest = ataFor(to, USDC_MINT);
  const src = await rpc().getAccountInfo(source);
  if (!src) throw new Error('That wallet holds no USDC.');

  const data = new Uint8Array(10);
  data[0] = 12; // TransferChecked
  new DataView(data.buffer).setBigUint64(1, BigInt(units), true);
  data[9] = USDC_DECIMALS;
  const keys = [
    { pubkey: source, isSigner: false, isWritable: true },
    { pubkey: new PublicKey(USDC_MINT), isSigner: false, isWritable: false },
    { pubkey: dest, isSigner: false, isWritable: true },
    { pubkey: new PublicKey(pubkey), isSigner: true, isWritable: false },
  ];
  if (reference) keys.push({ pubkey: new PublicKey(reference), isSigner: false, isWritable: false });
  return new TransactionInstruction({ programId: new PublicKey(TOKEN_PROGRAM), keys, data: Buffer.from(data) });
}

/**
 * Sends USDC — bookings, ads, bundles and top-ups are paid in it. `onSent` gets
 * the signature the moment the wallet hands it over, before it is confirmed.
 */
export async function sendUsdc(to: string, units: number | bigint, reference?: string, onSent?: (signature: string) => void): Promise<string> {
  return sendInstructions([await usdcTransferIx(to, units, reference)], onSent);
}

/** What the worker quotes for an order whose price is split with us. */
export interface SplitQuote {
  payTo: string;
  usdc: number;
  reference?: string;
  feeTo?: string | null;
  feeUsdc?: number;
  payeeUsdc?: number;
}

/**
 * An instruction that makes a USDC account for `to` if it has none, or null
 * if it already has one.
 *
 * A TransferChecked to an address with no USDC account fails, and the whole
 * transaction with it. The ATA program's idempotent create (instruction 1)
 * costs the sender about 0.002 SOL of rent, so it is only ever added when the
 * account is genuinely absent — for our own treasury it never is.
 */
async function ensureUsdcAccount(to: string): Promise<TransactionInstruction | null> {
  const pubkey = getState().wallet.pubkey;
  if (!pubkey) throw new Error('Connect a wallet first.');
  const dest = ataFor(to, USDC_MINT);
  if (await rpc().getAccountInfo(dest)) return null;
  return new TransactionInstruction({
    programId: new PublicKey(ATA_PROGRAM),
    keys: [
      { pubkey: new PublicKey(pubkey), isSigner: true, isWritable: true },
      { pubkey: dest, isSigner: false, isWritable: true },
      { pubkey: new PublicKey(to), isSigner: false, isWritable: false },
      { pubkey: new PublicKey(USDC_MINT), isSigner: false, isWritable: false },
      { pubkey: new PublicKey(SYSTEM_PROGRAM), isSigner: false, isWritable: false },
      { pubkey: new PublicKey(TOKEN_PROGRAM), isSigner: false, isWritable: false },
    ],
    data: Buffer.from([1]),
  });
}

/** Sends a customer their money back, to a wallet that may have closed its USDC account since. */
export async function refundUsdc(to: string, units: number): Promise<string> {
  const make = await ensureUsdcAccount(to);
  const send = await usdcTransferIx(to, units);
  return sendInstructions(make ? [make, send] : [send]);
}

/**
 * Pays an order in ONE transaction, split if the quote says so.
 *
 * One signature, both sides paid the moment it lands, and the customer pays
 * exactly the price they were quoted either way — our share comes out of the
 * creator's side, not on top. A quote with no split (an older worker, our own
 * site, a total too small to take a hundredth of a cent from) pays the whole
 * thing to one address, exactly as before.
 *
 * The reference key rides on the FIRST transfer only. It is there so the
 * worker can find the transaction from the order; putting it on both would
 * not help it find it twice.
 */
export async function payOrder(q: SplitQuote): Promise<string> {
  const fee = q.feeTo && q.feeUsdc ? { to: q.feeTo, units: q.feeUsdc } : null;
  if (!fee) return sendUsdc(q.payTo, q.usdc, q.reference);
  const theirs = typeof q.payeeUsdc === 'number' ? q.payeeUsdc : q.usdc - fee.units;
  // Refuse rather than send a wrong total: a split whose two parts do not add
  // back to the quoted price is a bug, and the money would be gone.
  if (theirs + fee.units !== q.usdc || theirs <= 0 || fee.units <= 0) {
    throw new Error('That price does not add up — reload and try again.');
  }
  // Paying yourself never settles. A payment where the payer is also one of
  // the people being paid cannot be told apart from money merely moving
  // between your own accounts, so the money would go and the order would not.
  const me = getState().wallet.pubkey;
  if (me && (me === q.payTo || me === fee.to)) {
    throw new Error('That wallet is one of the ones being paid — use another.');
  }
  const ixs: TransactionInstruction[] = [];
  for (const to of [q.payTo, fee.to]) {
    const make = await ensureUsdcAccount(to);
    if (make) ixs.push(make);
  }
  ixs.push(await usdcTransferIx(q.payTo, theirs, q.reference));
  ixs.push(await usdcTransferIx(fee.to, fee.units));
  return sendInstructions(ixs);
}

/**
 * Signs and sends a transaction somebody else built (Reflect), unchanged, with
 * whatever wallet is connected. Unlike sendVersionedTx it does not wait for
 * confirmation, as on the old page.
 */
/**
 * Sends a transaction somebody else built, and WAITS for it to land. It used
 * to return as soon as the wallet handed back a signature, so the savings
 * page said "Deposited 500 USDC" for a transaction that might still fail —
 * and the balance underneath it would not budge. A signature is a receipt for
 * having broadcast, not for having succeeded.
 */
export async function sendBuiltTransaction(base64: string): Promise<string> {
  const provider = getState().wallet.active;
  if (!provider) throw new Error('Connect a wallet first.');
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const tx = VersionedTransaction.deserialize(bytes);
  const connection = rpc();
  const landed = async (signature: string): Promise<string> => {
    try {
      await confirmSignature(connection, signature);
    } catch (e) {
      (e as Any).sentSignature = signature;
      throw e;
    }
    return signature;
  };
  if (provider.kind === 'privy') {
    const out = await privyProvider.request({ method: 'signAndSendTransaction', params: { transaction: tx, connection } });
    return landed(signatureOf(out.signature));
  }
  if (provider.kind === 'injected' && provider.w.signAndSendTransaction) {
    const res = await provider.w.signAndSendTransaction(tx);
    return landed(signatureOf(res.signature || res));
  }
  if (provider.kind === 'injected' && provider.w.signTransaction) {
    const signed = await provider.w.signTransaction(tx);
    return landed(await connection.sendRawTransaction(signed.serialize(), { maxRetries: 3 }));
  }
  if (provider.kind === 'standard') {
    const feat = provider.w.features['solana:signAndSendTransaction'];
    if (!feat) throw new Error('This wallet cannot send transactions.');
    const out = await feat.signAndSendTransaction({ account: walletAccount(provider), chain: 'solana:mainnet', transaction: tx.serialize() });
    return landed(signatureOf(out[0].signature));
  }
  throw new Error('This wallet cannot send transactions.');
}

/** A wallet's balance of one mint (SOL for the wrapped-SOL mint), as the old page read it. */
export async function tokenBalance(owner: string, mint: string): Promise<number> {
  const conn = rpc();
  if (mint === 'So11111111111111111111111111111111111111112') return (await conn.getBalance(new PublicKey(owner))) / 1e9;
  const res = await conn.getParsedTokenAccountsByOwner(new PublicKey(owner), { mint: new PublicKey(mint) });
  let total = 0;
  for (const a of res.value) total += Number(a.account.data.parsed.info.tokenAmount.uiAmount || 0);
  return total;
}
