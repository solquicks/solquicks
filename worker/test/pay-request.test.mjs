// The transaction a scanned QR is handed back.
//
// Decoded with the same library a wallet uses, not with assertions about our
// own byte-writing: a message whose account table is one place out still
// serializes cleanly and pays the wrong account, so the only check worth
// making is whether a real decoder reads back what we meant.
import fs from 'node:fs';
import { Transaction, PublicKey } from '@solana/web3.js';
import { eq, ok, section, finish } from './harness.mjs';

const src = fs.readFileSync('src/index.js', 'utf8');
const fn = (name) => {
  const start = src.indexOf((/^build/.test(name) ? 'async function ' : 'function ') + name + '(');
  let i = src.indexOf('{', start), depth = 0, end = -1;
  for (let j = i; j < src.length; j++) {
    if (src[j] === '{') depth++;
    else if (src[j] === '}') { depth--; if (!depth) { end = j + 1; break; } }
  }
  return src.slice(start, end);
};

const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const TOKEN = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
const ATA = 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL';
const SYSTEM = '11111111111111111111111111111111';
const BLOCKHASH = 'EkSnNWid2cvwEVnVx9aBqawnmiCNiDgp3gUdkDPTKN1N';

// Real addresses, so base58 round-trips through the same maths a wallet uses.
const PAYER = 'uPMPPQ3tEXWbAVaESSbERMHG9Yb2VvAq3XU6R5J8LUa';
const CREATOR = 'CRA1gHt7vBCdcLZBZQJZ4rkzuHfAxS3qYq6mWFvFmFdN';
const OURS = 'uPMPPQ3tEXWbAVaESSbERMHG9Yb2VvAq3XU6R5J8LUc';
const REFERENCE = 'ReFP2TtWK8xkZmJ1LoMnpqrstuvwxyzABCDEFGH1234';

// Only the helpers are lifted; everything they need is stood in for here, so
// the test exercises the worker's own byte-writing and nothing else.
const ata = (owner) => PublicKey.findProgramAddressSync(
  [new PublicKey(owner).toBytes(), new PublicKey(TOKEN).toBytes(), new PublicKey(USDC_MINT).toBytes()],
  new PublicKey(ATA),
)[0].toBase58();

let rpcAsked = [];
const made = new Function(
  'b58ToBytes', 'USDC_DECIMALS', 'USDC_MINT', 'TOKEN_PROGRAM_ID', 'ATA_PROGRAM_ID',
  'SYSTEM_PROGRAM_ID', 'associatedTokenAccount', 'paymentRpc', 'usdcUnits', 'btoa',
  fn('shortVec') + '\n' + fn('unsignedTransaction') + '\n' + fn('transferCheckedData') + '\n' +
  fn('buildOrderPayment') + '\nreturn { unsignedTransaction, buildOrderPayment };'
)(
  (a) => new PublicKey(a).toBytes(), 6, USDC_MINT, TOKEN, ATA, SYSTEM,
  async (owner) => ata(owner),
  async (env, method, params) => {
    rpcAsked.push(method);
    if (method === 'getLatestBlockhash') return { value: { blockhash: BLOCKHASH } };
    if (method === 'getMultipleAccounts') {
      return { value: params[0].map((a) => (env._missing || []).indexOf(a) >= 0 ? null : { lamports: 1 }) };
    }
    return null;
  },
  (usd) => Math.round(usd * 1e6),
  globalThis.btoa,
);

const { buildOrderPayment } = made;

const decode = (b64) => Transaction.from(Buffer.from(b64, 'base64'));
const order = (over) => Object.assign({
  ref: 'FOX-1', total_usd: 200, reference: REFERENCE, pay_to: CREATOR,
  fee_usdc: 2_000_000, fee_to: OURS,
}, over);
const amountOf = (ix) => Number(new DataView(
  Uint8Array.from(ix.data).buffer, Uint8Array.from(ix.data).byteOffset).getBigUint64(1, true));

section('a split order: two transfers, one signature');
rpcAsked = [];
let tx = decode(await buildOrderPayment({}, order(), PAYER));
eq('one signature is asked for', tx.signatures.length, 1);
eq('and it is the payer who must give it', tx.signatures[0].publicKey.toBase58(), PAYER);
ok('nothing is signed yet', tx.signatures[0].signature === null);
eq('the blockhash is the one the chain gave', tx.recentBlockhash, BLOCKHASH);
eq('two transfers', tx.instructions.length, 2);

const [first, second] = tx.instructions;
eq('both go through the token program', first.programId.toBase58(), TOKEN);
eq('the creator is paid first', first.keys[2].pubkey.toBase58(), ata(CREATOR));
eq('and gets the total less our share', amountOf(first), 198_000_000);
eq('we are paid second', second.keys[2].pubkey.toBase58(), ata(OURS));
eq('exactly our share', amountOf(second), 2_000_000);
eq('the two parts add back to the price', amountOf(first) + amountOf(second), 200_000_000);
eq('both come out of the payer', first.keys[0].pubkey.toBase58(), ata(PAYER));
eq('TransferChecked, with the decimals', first.data[0], 12);
eq('decimals say six', first.data[9], 6);

section('the reference, and nothing else of the customer');
const refKey = first.keys.find((k) => k.pubkey.toBase58() === REFERENCE);
ok('rides on the first transfer, so the order can be found', !!refKey);
ok('read-only, never written', refKey && !refKey.isWritable);
ok('and it does not sign', refKey && !refKey.isSigner);
eq('not on the second as well', second.keys.filter((k) => k.pubkey.toBase58() === REFERENCE).length, 0);

section('who may write, who must sign');
const payerKey = first.keys.find((k) => k.pubkey.toBase58() === PAYER);
ok('the payer signs', payerKey && payerKey.isSigner);
const mintKey = first.keys.find((k) => k.pubkey.toBase58() === USDC_MINT);
ok('the mint is read, not written', mintKey && !mintKey.isWritable);
let allWritable = true;
for (const ix of tx.instructions) {
  for (const k of [ix.keys[0], ix.keys[2]]) if (!k.isWritable) allWritable = false;
}
ok('every token account a transfer touches is writable, in both of them', allWritable);
eq('and the message says so: read-only accounts counted from the end',
  tx.compileMessage().header.numReadonlyUnsignedAccounts,
  tx.compileMessage().accountKeys.length - 1 - 3);
let onlyPayerSigns = true;
for (const ix of tx.instructions) {
  for (const k of ix.keys) if (k.isSigner && k.pubkey.toBase58() !== PAYER) onlyPayerSigns = false;
}
ok('nobody else is asked to sign anything', onlyPayerSigns);

section('an order with no split pays one address');
tx = decode(await buildOrderPayment({}, order({ fee_usdc: null, fee_to: null }), PAYER));
eq('one transfer', tx.instructions.length, 1);
eq('for the whole price', amountOf(tx.instructions[0]), 200_000_000);
eq('to the creator', tx.instructions[0].keys[2].pubkey.toBase58(), ata(CREATOR));

tx = decode(await buildOrderPayment({}, order({ fee_to: CREATOR }), PAYER));
eq('a share pointed at the payee is not a split', tx.instructions.length, 1);
eq('so they are paid in full', amountOf(tx.instructions[0]), 200_000_000);

section('a recipient with no USDC account yet');
tx = decode(await buildOrderPayment({ _missing: [ata(OURS)] }, order(), PAYER));
eq('the account is made first, then both transfers', tx.instructions.length, 3);
eq('by the associated-token program', tx.instructions[0].programId.toBase58(), ATA);
eq('idempotently, so a race cannot fail it', tx.instructions[0].data[0], 1);
eq('for our address', tx.instructions[0].keys[2].pubkey.toBase58(), OURS);
eq('the payer pays its rent', tx.instructions[0].keys[0].pubkey.toBase58(), PAYER);
eq('still only our share afterwards', amountOf(tx.instructions[2]), 2_000_000);

let threw = '';
try { await buildOrderPayment({ _missing: [ata(PAYER)] }, order(), PAYER); }
catch (e) { threw = e.message; }
ok('a payer with no USDC at all is told so, not handed a doomed transaction',
  /holds no USDC/.test(threw), threw);

section('nothing is paid that the order did not say');
threw = '';
try { await buildOrderPayment({}, order({ total_usd: 0 }), PAYER); }
catch (e) { threw = e.message; }
ok('a priceless order builds nothing', /no price/.test(threw), threw);

threw = '';
try { await buildOrderPayment({}, order({ total_usd: 1, fee_usdc: 5_000_000 }), PAYER); }
catch (e) { threw = e.message; }
ok('nor one whose share is bigger than its price', /no price/.test(threw), threw);

finish();
