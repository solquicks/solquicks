import { api, saveSession } from '../api';
import { setState, type Player, type WalletOption } from '../store';
import { privyProvider } from './privy';
import { walletAccount } from './wallet';

// Prove wallet ownership to Fox Points: /api/nonce -> wallet signs the message
// -> /api/session. Port of the old FoxPoints.signIn, same three signing paths.

export async function signIn(provider: WalletOption, wallet: string): Promise<void> {
  const n = await api<{ message?: string; nonce?: string }>('/api/nonce', { method: 'POST', body: { wallet } });
  if (!n || !n.message) throw new Error('could not start sign-in');

  const encoded = new TextEncoder().encode(n.message);
  let sigBytes: ArrayLike<number>;
  if (provider.kind === 'privy') {
    // Privy takes the message as text and returns base64.
    const out = await privyProvider.request({ method: 'signMessage', params: { message: n.message } });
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

  const s = await api<{ token?: string; expires?: number; player?: Player; error?: string }>('/api/session', {
    method: 'POST',
    body: { wallet, nonce: n.nonce, signature: btoa(bin) },
  });
  if (!s || !s.token) throw new Error((s && s.error) || 'sign-in failed');

  saveSession(s.token, s.expires!, wallet);
  setState({ session: { token: s.token, player: s.player || null } });
}
