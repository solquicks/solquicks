import { AddressLookupTableAccount, PublicKey, TransactionInstruction, TransactionMessage, VersionedTransaction } from '@solana/web3.js';
import { Buffer } from 'buffer';
import { HELIUS_RPC } from './config';
import { registerPendingSwap, sendVersionedTx, SWAP_SIGN_TIMEOUT_MS } from './send';
import { b58encode, confirmSignature, rpc } from './solana';
import { getState, type WalletOption } from './store';
import { privyProvider } from './wallet/privy';
import { walletAccount } from './wallet/wallet';

// The swap's own transaction work, ported unchanged from the old page: the SOL
// fee a pair without a fee account pays, the Sender tip for bot protection, and
// re-packing Jupiter's transaction with those appended.

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;

/** A plain SOL transfer: u32 instruction index 2, then u64 lamports, little-endian. */
export function systemTransferIx(from: string, to: string, lamports: number): TransactionInstruction {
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

const SENDER_URL = 'https://sender.helius-rpc.com/fast?swqos_only=true&mev-protect=true';
const SENDER_TIP_LAMPORTS = 5000;
const SENDER_TIP_ACCOUNTS = [
  '4ACfpUFoaSD9bfPdeu6DBt89gB6ENTeHBXCAi87NhDEE',
  'D2L6yPZ2FmmmTKPgzaMKdhu6EWZcTpLy1Vhx8uvZe7NZ',
  '9bnz4RShgq1hAnLnZbP8kbgBg1kEmcJBYQq3gQbmnSta',
  '5VY91ws6B2hMmBFRsXkoAAdsPHBJwRfBht4DXox3xkwn',
  '2nyhqdwKcJZR2vcqCyrYsaPVdAnFoJjiksCXJ7hfEYgD',
  '2q5pghRs6arqVjRvT5gfgWfWcHWmw1ZuCzphgd5KfWGJ',
  'wyvPkWjVZz1M8fHQnMMCDTQDbkManefNNhweYk5WkcF',
  '3KCKozbAaF75qEU33jtzozcJ29yJuaLJTy2jFdzUY8bT',
  '4vieeGHPYPG2MmyPRcYjdiDmmhN3ww7hsFNap8pVN3Ey',
  '4TQLFNWK8AovT1gFvda5jfw2oJeRMKEmw7aH6MGBJ3or',
];

/** A way to sign without sending, which bot protection needs; null when the wallet has none. */
function signOnlyFor(provider: WalletOption): ((tx: VersionedTransaction) => Promise<Uint8Array>) | null {
  if (provider.kind === 'privy') {
    return async (tx) => {
      const out = await privyProvider.request({ method: 'signTransaction', params: { transaction: tx } });
      return out.signedTransaction.serialize();
    };
  }
  const w = provider.w as Any;
  if (provider.kind === 'injected' && w.signTransaction) return async (tx) => (await w.signTransaction(tx)).serialize();
  const feat = provider.kind === 'standard' && w.features['solana:signTransaction'];
  if (feat) {
    return async (tx) => {
      const out = await feat.signTransaction({ account: walletAccount(provider), chain: 'solana:mainnet', transaction: tx.serialize() });
      return out[0].signedTransaction;
    };
  }
  return null;
}

/** Address lookup tables, decoded by hand (a 56-byte header, then 32-byte addresses). Null if any is not one. */
async function lookupTables(keys: PublicKey[]): Promise<AddressLookupTableAccount[] | null> {
  if (!keys.length) return [];
  const res = await fetch(HELIUS_RPC, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 'alt', method: 'getMultipleAccounts', params: [keys.map((k) => k.toBase58()), { encoding: 'base64' }] }),
  });
  const data = await res.json();
  if (!data.result) return null;
  const tables = data.result.value.map((acct: Any, i: number) => {
    if (!acct || acct.owner !== 'AddressLookupTab1e1111111111111111111111111') return null;
    const bytes = Uint8Array.from(atob(acct.data[0]), (c) => c.charCodeAt(0));
    if (bytes.length < 56 || (bytes.length - 56) % 32 !== 0) return null;
    const addresses: PublicKey[] = [];
    for (let o = 56; o < bytes.length; o += 32) addresses.push(new PublicKey(bytes.slice(o, o + 32)));
    return new AddressLookupTableAccount({ key: keys[i], state: { addresses } as Any });
  });
  return tables.some((t: Any) => !t) ? null : tables;
}

/** Unpacks Jupiter's transaction, appends our instructions and packs it again; null when that cannot be done safely. */
async function withInstructions(base64: string, extras: TransactionInstruction[]): Promise<VersionedTransaction | null> {
  const tx = VersionedTransaction.deserialize(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)));
  const tables = await lookupTables(tx.message.addressTableLookups.map((l) => l.accountKey));
  if (!tables) return null;
  const message = TransactionMessage.decompile(tx.message, { addressLookupTableAccounts: tables });
  if (message.payerKey.toBase58() !== getState().wallet.pubkey) return null;
  for (const ix of extras) message.instructions.push(ix);
  const repacked = new VersionedTransaction(message.compileToV0Message(tables));
  if (repacked.serialize().length > 1232) return null;
  return repacked;
}

function txBase64(tx: VersionedTransaction): string {
  let binary = '';
  for (const b of tx.serialize()) binary += String.fromCharCode(b);
  return btoa(binary);
}

/** The swap as it goes to the wallet: Jupiter's transaction plus the SOL fee, or without it if it cannot be added. */
export async function swapWithFee(base64: string, extras: TransactionInstruction[]): Promise<string> {
  if (!extras.length) return base64;
  const tx = await withInstructions(base64, extras).catch(() => null);
  return tx ? txBase64(tx) : base64;
}

/**
 * Bot protection: a small tip, then Helius Sender with mev-protect. Needs a
 * wallet that signs without sending and an instruction that fits; otherwise the
 * swap goes the normal way.
 */
export async function sendProtectedSwap(base64: string, lastValidBlockHeight: number | undefined, extras: TransactionInstruction[], step: (s: string) => void): Promise<string> {
  const provider = getState().wallet.active;
  const pubkey = getState().wallet.pubkey as string;
  if (!provider) throw new Error('Connect a wallet first.');
  const sign = signOnlyFor(provider);
  let tx: VersionedTransaction | null = null;
  if (sign) {
    const tipTo = SENDER_TIP_ACCOUNTS[Math.floor(Math.random() * SENDER_TIP_ACCOUNTS.length)];
    const tip = systemTransferIx(pubkey, tipTo, SENDER_TIP_LAMPORTS);
    try {
      tx = await withInstructions(base64, extras.concat([tip]));
    } catch {
      tx = null;
    }
  }
  if (!sign || !tx) return sendVersionedTx(await swapWithFee(base64, extras), lastValidBlockHeight);

  // Nothing is sent until the bytes come back, so giving up here is safe.
  const signed = (await Promise.race([
    sign(tx),
    new Promise((_, reject) => {
      setTimeout(() => {
        const e = new Error(
          'Your wallet did not send the signed swap back, so nothing was submitted and nothing was taken. This is what bot protection costs on a phone — it needs the wallet to sign without sending, which mobile wallets often do not return. Turn bot protection off and try again.',
        ) as Any;
        e.signTimedOut = true;
        reject(e);
      }, SWAP_SIGN_TIMEOUT_MS);
    }),
  ])) as Uint8Array;
  step('Sending…');
  const signature = b58encode(VersionedTransaction.deserialize(signed).signatures[0]);
  let binary = '';
  for (const b of signed) binary += String.fromCharCode(b);
  const wire = btoa(binary);
  const toSender = () =>
    fetch(SENDER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: '1', method: 'sendTransaction', params: [wire, { encoding: 'base64', skipPreflight: true, maxRetries: 0 }] }),
    }).then(async (r) => ({ ok: r.ok, body: await r.json() }));

  let accepted: boolean;
  try {
    // Accepted means Sender answered with a signature. `!body.error` counted
    // any other shape as sent — a proxy's 503 page, a rate-limit body, an
    // empty object — so the fallback below was skipped and the page then
    // waited to confirm a transaction nobody had broadcast.
    const { ok, body } = await toSender();
    accepted = ok && typeof body?.result === 'string' && body.result.length > 0;
  } catch {
    accepted = false;
  }
  // Already signed, so the same bytes through the normal route cannot land twice.
  if (!accepted) await rpc().sendRawTransaction(signed, { maxRetries: 3 });
  step('Confirming…');
  registerPendingSwap(signature);

  // Sender does not retry on its own; keep offering it until it lands.
  let settled = false;
  if (accepted) {
    void (async () => {
      for (let i = 0; i < 15 && !settled; i++) {
        await new Promise((r) => setTimeout(r, 2000));
        if (!settled) toSender().catch(() => {});
      }
    })();
  }
  try {
    await confirmSignature(rpc(), signature, lastValidBlockHeight);
  } catch (e) {
    (e as Any).sentSignature = signature;
    throw e;
  } finally {
    settled = true;
  }
  return signature;
}
