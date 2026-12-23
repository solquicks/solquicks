import { walletAccount } from './wallet';
import { privyProvider } from './privy';
import type { WalletOption } from '../store';

// Asking a wallet to sign some words, for whichever kind of wallet it is.
//
// Lifted out of signIn so the dashboard's two-signature flows use exactly the
// same three paths. They are the same job -- prove somebody holds this wallet
// by having it sign a message we chose -- and a second copy of it would be a
// second place for a wallet that returns its signature in an unusual shape to
// have to be handled.

/** Base64 of the signature, which is the shape every endpoint here takes. */
export async function signMessage(
  provider: WalletOption,
  wallet: string,
  message: string
): Promise<string> {
  const encoded = new TextEncoder().encode(message);
  let sigBytes: ArrayLike<number>;
  if (provider.kind === 'privy') {
    // Privy takes the message as text and gives back base64 already.
    const out = await privyProvider.request({ method: 'signMessage', params: { message } });
    sigBytes = Uint8Array.from(atob(out.signature), (ch) => ch.charCodeAt(0));
  } else if (provider.kind === 'standard') {
    const feat = provider.w.features['solana:signMessage'];
    if (!feat) throw new Error('this wallet cannot sign messages');
    const out = await feat.signMessage({ account: walletAccount(provider, wallet), message: encoded });
    sigBytes = out[0].signature;
  } else {
    const out = await provider.w.signMessage(encoded, 'utf8');
    sigBytes = out.signature || out;
  }
  let bin = '';
  const arr = new Uint8Array(sigBytes);
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
  return btoa(bin);
}
