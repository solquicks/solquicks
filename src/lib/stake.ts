import { Connection, PublicKey, Transaction, TransactionInstruction } from '@solana/web3.js';
import { Buffer } from 'buffer';
import { confirmSignature, signatureOf } from './solana';
import { getState } from './store';
import { privyProvider } from './wallet/privy';
import { walletAccount } from './wallet/wallet';

// Moon Rangers on-chain staking — the ?devnet=1 path only. On mainnet staking is
// recorded by the Worker (/api/stake) and no transaction is built. Ported
// unchanged from the old page: same program, accounts, order and data.

export const CHAIN = {
  // Must match declare_id! in program/programs/moon-stake/src/lib.rs.
  programId: 'DSWFRcF4Ky9Nw7RQUUa2M9nnXD4kRrbYGjegF7dyJ9B5',
  rpc: 'https://api.devnet.solana.com',
  tokenProgram: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
  ataProgram: 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL',
  metadataProgram: 'metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s',
  systemProgram: '11111111111111111111111111111111',
};

const enc = (s: string) => new TextEncoder().encode(s);

/** Anchor's instruction id: the first 8 bytes of sha256("global:<name>"). */
export async function anchorDiscriminator(name: string): Promise<Uint8Array> {
  const hash = await crypto.subtle.digest('SHA-256', enc('global:' + name));
  return new Uint8Array(hash).slice(0, 8);
}

function pda(seeds: Uint8Array[], programId: string): PublicKey {
  return PublicKey.findProgramAddressSync(seeds, new PublicKey(programId))[0];
}

export function ataFor(owner: PublicKey | string, mint: PublicKey | string): PublicKey {
  return PublicKey.findProgramAddressSync(
    [new PublicKey(owner).toBytes(), new PublicKey(CHAIN.tokenProgram).toBytes(), new PublicKey(mint).toBytes()],
    new PublicKey(CHAIN.ataProgram),
  )[0];
}

function chainAccounts(ownerStr: string, mintStr: string) {
  const owner = new PublicKey(ownerStr);
  const mint = new PublicKey(mintStr);
  return {
    owner,
    mint,
    config: pda([enc('config')], CHAIN.programId),
    record: pda([enc('stake'), mint.toBuffer()], CHAIN.programId),
    metadata: pda([enc('metadata'), new PublicKey(CHAIN.metadataProgram).toBuffer(), mint.toBuffer()], CHAIN.metadataProgram),
    ownerToken: ataFor(owner, mint),
    // A PDA of the staking program, not an ATA: nobody else can create it.
    vaultToken: pda([enc('vault'), mint.toBuffer()], CHAIN.programId),
  };
}

/** The treasury from the on-chain config (after discriminator + admin), not hardcoded. */
async function readTreasury(connection: Connection, config: PublicKey): Promise<PublicKey> {
  const info = await connection.getAccountInfo(config);
  if (!info) throw new Error('The staking program has not been set up on this network.');
  return new PublicKey(info.data.subarray(8 + 32, 8 + 64));
}

export async function buildStakeTx(connection: Connection, ownerStr: string, mintStr: string): Promise<Transaction> {
  const a = chainAccounts(ownerStr, mintStr);
  const treasury = await readTreasury(connection, a.config);
  const keys = [
    { pubkey: a.owner, isSigner: true, isWritable: true },
    { pubkey: a.config, isSigner: false, isWritable: true },
    { pubkey: treasury, isSigner: false, isWritable: true },
    { pubkey: a.mint, isSigner: false, isWritable: false },
    { pubkey: a.ownerToken, isSigner: false, isWritable: true },
    { pubkey: a.record, isSigner: false, isWritable: true },
    { pubkey: a.vaultToken, isSigner: false, isWritable: true },
    { pubkey: a.metadata, isSigner: false, isWritable: false },
    { pubkey: new PublicKey(CHAIN.tokenProgram), isSigner: false, isWritable: false },
    { pubkey: new PublicKey(CHAIN.systemProgram), isSigner: false, isWritable: false },
  ];
  const ix = new TransactionInstruction({ programId: new PublicKey(CHAIN.programId), keys, data: Buffer.from(await anchorDiscriminator('stake')) });
  return new Transaction().add(ix);
}

export async function buildUnstakeTx(connection: Connection, ownerStr: string, mintStr: string): Promise<Transaction> {
  const a = chainAccounts(ownerStr, mintStr);
  const keys = [
    { pubkey: a.owner, isSigner: true, isWritable: true },
    { pubkey: a.config, isSigner: false, isWritable: true },
    { pubkey: a.record, isSigner: false, isWritable: true },
    { pubkey: a.vaultToken, isSigner: false, isWritable: true },
    { pubkey: a.ownerToken, isSigner: false, isWritable: true },
    { pubkey: new PublicKey(CHAIN.tokenProgram), isSigner: false, isWritable: false },
  ];
  const ix = new TransactionInstruction({ programId: new PublicKey(CHAIN.programId), keys, data: Buffer.from(await anchorDiscriminator('unstake')) });
  return new Transaction().add(ix);
}

/** Sign and send on devnet through whichever wallet is connected, then wait for confirmation. */
export async function sendChainTx(tx: Transaction): Promise<string> {
  const connection = new Connection(CHAIN.rpc, 'confirmed');
  const { active: provider, pubkey } = getState().wallet;
  if (!provider || !pubkey) throw new Error('Connect a wallet first.');

  tx.feePayer = new PublicKey(pubkey);
  tx.recentBlockhash = (await connection.getLatestBlockhash('confirmed')).blockhash;

  let signature: string;
  if (provider.kind === 'privy') {
    const out = await privyProvider.request({ method: 'signAndSendTransaction', params: { transaction: tx, connection } });
    signature = signatureOf(out.signature);
  } else if (provider.kind === 'injected' && provider.w.signAndSendTransaction) {
    const res = await provider.w.signAndSendTransaction(tx);
    signature = signatureOf(res.signature || res);
  } else if (provider.kind === 'injected' && provider.w.signTransaction) {
    const signed = await provider.w.signTransaction(tx);
    signature = await connection.sendRawTransaction(signed.serialize());
  } else if (provider.kind === 'standard') {
    const feat = provider.w.features['solana:signAndSendTransaction'];
    if (!feat) throw new Error('This wallet cannot send transactions.');
    const out = await feat.signAndSendTransaction({
      account: walletAccount(provider),
      chain: 'solana:devnet',
      transaction: tx.serialize({ requireAllSignatures: false, verifySignatures: false }),
    });
    signature = signatureOf(out[0].signature);
  } else {
    throw new Error('This wallet cannot send transactions.');
  }
  await confirmSignature(connection, signature);
  return signature;
}

export async function chainStake(mint: string): Promise<string> {
  const connection = new Connection(CHAIN.rpc, 'confirmed');
  return sendChainTx(await buildStakeTx(connection, getState().wallet.pubkey!, mint));
}

export async function chainUnstake(mint: string): Promise<string> {
  const connection = new Connection(CHAIN.rpc, 'confirmed');
  return sendChainTx(await buildUnstakeTx(connection, getState().wallet.pubkey!, mint));
}
