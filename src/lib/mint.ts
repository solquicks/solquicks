import { ComputeBudgetProgram, Keypair, PublicKey, TransactionInstruction, TransactionMessage, VersionedTransaction } from '@solana/web3.js';
import { Buffer } from 'buffer';
import { MINT, POINTS_API } from './config';
import { sendVersionedTx } from './send';
import { rpc } from './solana';
import { anchorDiscriminator } from './stake';
import { getState } from './store';

// The soulbound collectible mint, ported unchanged from the old page. One
// Candy Guard mint_v1, encoded by hand: thirteen fixed accounts and two derived
// ones. test/browser/site.test.mjs checks the old page's encoder against bytes
// from Metaplex's own SDK (mint-ix.fixture.json); the new page is checked
// byte for byte against the old one.

export interface MintInput {
  candyMachine: string;
  candyGuard: string;
  collection: string;
  treasury: string;
  minter: string;
  asset: string;
  mintLimitId: number;
}

export async function collectibleMintIx(o: MintInput): Promise<TransactionInstruction> {
  const enc = new TextEncoder();
  const cmProgram = new PublicKey(MINT.candyMachineProgram);
  const guardProgram = new PublicKey(MINT.candyGuardProgram);
  const candyMachine = new PublicKey(o.candyMachine);
  const candyGuard = new PublicKey(o.candyGuard);
  const minter = new PublicKey(o.minter);
  const asset = new PublicKey(o.asset);

  const authorityPda = PublicKey.findProgramAddressSync([enc.encode('candy_machine'), candyMachine.toBuffer()], cmProgram)[0];
  const mintCounter = PublicKey.findProgramAddressSync(
    [enc.encode('mint_limit'), Uint8Array.of(o.mintLimitId), minter.toBuffer(), candyGuard.toBuffer(), candyMachine.toBuffer()],
    guardProgram,
  )[0];

  const keys = [
    { pubkey: candyGuard, isSigner: false, isWritable: false },
    { pubkey: cmProgram, isSigner: false, isWritable: false },
    { pubkey: candyMachine, isSigner: false, isWritable: true },
    { pubkey: authorityPda, isSigner: false, isWritable: true },
    { pubkey: minter, isSigner: true, isWritable: true },
    { pubkey: minter, isSigner: true, isWritable: true },
    // The owner slot, left unset: an omitted optional account is written as the program's own address.
    { pubkey: guardProgram, isSigner: false, isWritable: false },
    { pubkey: asset, isSigner: true, isWritable: true },
    { pubkey: new PublicKey(o.collection), isSigner: false, isWritable: true },
    { pubkey: new PublicKey(MINT.coreProgram), isSigner: false, isWritable: false },
    { pubkey: new PublicKey(MINT.systemProgram), isSigner: false, isWritable: false },
    { pubkey: new PublicKey(MINT.sysvarInstructions), isSigner: false, isWritable: false },
    { pubkey: new PublicKey(MINT.recentSlothashes), isSigner: false, isWritable: false },
    { pubkey: new PublicKey(o.treasury), isSigner: false, isWritable: true },
    { pubkey: mintCounter, isSigner: false, isWritable: true },
  ];

  // mint_v1(mintArgs: bytes, group: Option<String>): an empty vector and no group label.
  const disc = await anchorDiscriminator('mint_v1');
  const data = new Uint8Array(disc.length + 4 + 1);
  data.set(disc, 0);
  return new TransactionInstruction({ programId: guardProgram, keys, data: Buffer.from(data) });
}

/** Guard refusals come back as raw program errors. Say what happened. */
export function mintError(e: unknown): string {
  const text = String((e as Error)?.message || e);
  if (/0x178c|MintLimit|allowed mints/i.test(text)) return 'This wallet already has one.';
  if (/insufficient|0x1\b/i.test(text)) return 'Not enough SOL — you need 0.1 plus a little for fees.';
  if (/User rejected|rejected the request|declined/i.test(text)) return 'Cancelled.';
  return text;
}

/**
 * Mints one collectible. The asset keypair is generated and signs here: it only
 * names the account and is never stored. The 0.1 SOL goes from the buyer to the
 * treasury inside the same instruction. Returns the claim's points, if any.
 */
export async function mintCollectible(onMinted: () => void = () => {}): Promise<{ signature: string; points: number }> {
  const pubkey = getState().wallet.pubkey as string;
  const asset = Keypair.generate();
  const ix = await collectibleMintIx({
    candyMachine: MINT.candyMachine,
    candyGuard: MINT.candyGuard,
    collection: MINT.collection,
    treasury: MINT.treasury,
    minter: pubkey,
    asset: asset.publicKey.toBase58(),
    mintLimitId: MINT.mintLimitId,
  });
  const latest = await rpc().getLatestBlockhash('confirmed');
  const message = new TransactionMessage({
    payerKey: new PublicKey(pubkey),
    recentBlockhash: latest.blockhash,
    // A mint through the guards costs more than the default allowance.
    instructions: [ComputeBudgetProgram.setComputeUnitLimit({ units: 400000 }), ix],
  }).compileToV0Message();
  const tx = new VersionedTransaction(message);
  tx.sign([asset]);
  let binary = '';
  for (const b of tx.serialize()) binary += String.fromCharCode(b);
  const signature = await sendVersionedTx(btoa(binary), latest.lastValidBlockHeight);

  // A confirmed signature is not proof: a guard can refuse inside a transaction that still succeeds.
  const created = await rpc().getAccountInfo(asset.publicKey);
  if (!created) throw new Error('The mint was refused — nothing was created and nothing was charged beyond the fee.');

  onMinted();

  // Points are granted by the Worker after it checks the chain itself.
  let points = 0;
  try {
    const res = await fetch(POINTS_API + '/api/collectible/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wallet: getState().wallet.pubkey, signature, asset: asset.publicKey.toBase58() }),
    });
    const d = await res.json();
    if (d && d.points) points = d.points;
  } catch {
    /* the collectible is minted either way */
  }
  return { signature, points };
}
