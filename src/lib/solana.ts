import { Connection, type Commitment } from '@solana/web3.js';
import { HELIUS_RPC } from './config';

// Shared chain helpers, ported unchanged from the old page (rpc,
// confirmSignature, b58encode, signatureOf). web3.js now comes from npm
// instead of the jsDelivr <script>.

/** A connection through the RPC proxy Worker (which holds the Helius key). */
export function rpc(commitment: Commitment = 'confirmed'): Connection {
  return new Connection(HELIUS_RPC, {
    commitment,
    // The proxy only allows the headers it expects; web3.js adds a
    // `solana-client` header that it would refuse.
    fetchMiddleware: (url, options, next) => {
      const headers = options && (options.headers as Record<string, string> | undefined);
      if (headers) {
        delete headers['solana-client'];
        delete headers['Solana-Client'];
      }
      next(url, options);
    },
  });
}

export class SentError extends Error {
  sentSignature?: string;
  /**
   * True when the payment is known to have gone nowhere — it failed on chain,
   * or expired before it landed. A caller that remembers a signature so a
   * retry can re-confirm it rather than pay again MUST NOT remember one of
   * these: re-confirming a dead signature can never succeed, which would strand
   * the customer on that order for ever. Absent means the outcome is unknown
   * (still confirming), and the signature is worth keeping.
   */
  sentFailed?: boolean;
  /** The block height past which this payment can no longer be accepted. */
  sentValidUntil?: number;
}

/**
 * What became of a payment we have a signature for.
 *
 * 'landed'  — on chain and fine. Confirm it; never send another.
 * 'failed'  — on chain and failed. Safe to send a new one.
 * 'missing' — not on chain, and the blockhash it was built on can no longer be
 *             accepted, read at 'finalized' so a node that is merely behind
 *             cannot make a live payment look dead. Safe to send a new one.
 * 'unknown' — we could not tell. Send NOTHING: this is the case that charges
 *             somebody twice if it is guessed at.
 *
 * searchTransactionHistory, because by the time this is asked the payment may
 * have dropped out of the recent-status window.
 */
export type SentOutcome = 'landed' | 'failed' | 'missing' | 'unknown';

export async function signatureOutcome(
  connection: Connection,
  signature: string,
  validUntilHeight?: number,
): Promise<SentOutcome> {
  let status: { err?: unknown } | null = null;
  try {
    const res = await connection.getSignatureStatuses([signature], { searchTransactionHistory: true });
    status = (res && res.value && res.value[0]) || null;
  } catch {
    return 'unknown';
  }
  if (status) return status.err ? 'failed' : 'landed';
  if (!validUntilHeight) return 'unknown';
  try {
    const height = await connection.getBlockHeight('finalized');
    // A whole blockhash's worth of slack past our own expiry. Some wallets
    // sign with a blockhash of their own that is newer than the one we built
    // with, so the payment can still land after the height we were counting
    // to. Calling it 'missing' there would resend a payment that is about to
    // arrive. The cost is roughly another minute before we say it never came.
    return height > validUntilHeight + 150 ? 'missing' : 'unknown';
  } catch {
    return 'unknown';
  }
}

/**
 * Waits for a signature by polling over HTTP. web3.js's confirmTransaction
 * waits on a WebSocket, which the RPC proxy does not speak, so it would hang
 * until the blockhash expired.
 */
export async function confirmSignature(connection: Connection, signature: string, lastValidBlockHeight?: number): Promise<string> {
  const deadline = Date.now() + 90000;
  let checks = 0;
  while (Date.now() < deadline) {
    const res = await connection.getSignatureStatuses([signature]);
    const status = res && res.value && res.value[0];
    if (status) {
      if (status.err) {
        const e = new SentError('The transaction failed on chain.');
        e.sentSignature = signature;
        e.sentFailed = true;
        e.sentValidUntil = lastValidBlockHeight;
        throw e;
      }
      if (status.confirmationStatus === 'confirmed' || status.confirmationStatus === 'finalized') return signature;
    }
    // every few rounds, check the blockhash has not aged out
    if (lastValidBlockHeight && ++checks % 4 === 0) {
      const height = await connection.getBlockHeight('confirmed').catch(() => 0);
      if (height && height > lastValidBlockHeight) {
        // The height alone is not proof. The status was read before it, so a
        // payment that landed in the last valid block becomes visible only
        // now; nodes behind the proxy sit at different heights; and a wallet
        // that replaces the blockhash makes this height the wrong one
        // entirely. Declaring it dead on the height alone sent a second
        // payment for one that had actually gone through.
        const outcome = await signatureOutcome(connection, signature, lastValidBlockHeight);
        if (outcome === 'landed') return signature;
        if (outcome === 'failed') {
          const e = new SentError('The transaction failed on chain.');
          e.sentSignature = signature;
          e.sentFailed = true;
          e.sentValidUntil = lastValidBlockHeight;
          throw e;
        }
        if (outcome === 'missing') {
          const e = new SentError('That expired before it landed. Nothing was charged — try again.');
          e.sentSignature = signature;
          e.sentFailed = true;
          e.sentValidUntil = lastValidBlockHeight;
          throw e;
        }
        // 'unknown': keep polling rather than guess.
      }
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  const e = new SentError('Still confirming — it may well have gone through.');
  e.sentSignature = signature;
  e.sentValidUntil = lastValidBlockHeight;
  throw e;
}

const B58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

/** Base58 for raw bytes (a 64-byte signature is not a public key, so PublicKey can't encode it). */
export function b58encode(bytes: ArrayLike<number>): string {
  const input = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const digits = [0];
  for (let i = 0; i < input.length; i++) {
    let carry = input[i];
    for (let j = 0; j < digits.length; j++) {
      carry += digits[j] << 8;
      digits[j] = carry % 58;
      carry = (carry / 58) | 0;
    }
    while (carry) { digits.push(carry % 58); carry = (carry / 58) | 0; }
  }
  let out = '';
  for (let i = 0; i < input.length && input[i] === 0; i++) out += '1';
  for (let i = digits.length - 1; i >= 0; i--) out += B58_ALPHABET[digits[i]];
  return out;
}

/** Wallets return a signature as raw bytes, or occasionally already encoded. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function signatureOf(value: any): string {
  if (typeof value === 'string') return value;
  if (value && typeof value.signature === 'string') return value.signature;
  const bytes = (value && value.signature) || value;
  return b58encode(bytes);
}
