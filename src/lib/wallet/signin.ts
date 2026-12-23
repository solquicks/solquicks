import { api, saveSession } from '../api';
import { setState, type Player, type WalletOption } from '../store';
import { signMessage } from './sign';

// Prove wallet ownership to Fox Points: /api/nonce -> wallet signs the message
// -> /api/session. Port of the old FoxPoints.signIn, same three signing paths.

export async function signIn(provider: WalletOption, wallet: string): Promise<void> {
  const n = await api<{ message?: string; nonce?: string }>('/api/nonce', { method: 'POST', body: { wallet } });
  if (!n || !n.message) throw new Error('could not start sign-in');

  const signature = await signMessage(provider, wallet, n.message);

  const s = await api<{ token?: string; expires?: number; player?: Player; error?: string }>('/api/session', {
    method: 'POST',
    body: { wallet, nonce: n.nonce, signature },
  });
  if (!s || !s.token) throw new Error((s && s.error) || 'sign-in failed');

  saveSession(s.token, s.expires!, wallet);
  setState({ session: { token: s.token, player: s.player || null } });
}
