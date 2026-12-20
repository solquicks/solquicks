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
export async function sendVersionedTx(base64: string, lastValidBlockHeight?: number, step: (s: string) => void = () => {}): Promise<string> {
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
export async function sendInstructions(instructions: TransactionInstruction[]): Promise<string> {
  const { active, pubkey } = getState().wallet;
  if (!active || !pubkey) throw new Error('Connect a wallet first.');
  const latest = await rpc().getLatestBlockhash('confirmed');
  const message = new TransactionMessage({ payerKey: new PublicKey(pubkey), recentBlockhash: latest.blockhash, instructions }).compileToV0Message();
  const bytes = new VersionedTransaction(message).serialize();
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return sendVersionedTx(btoa(binary), latest.lastValidBlockHeight);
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

/** Sends USDC — bookings, ads, bundles and top-ups are paid in it. */
export async function sendUsdc(to: string, units: number | bigint, reference?: string): Promise<string> {
  return sendInstructions([await usdcTransferIx(to, units, reference)]);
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
