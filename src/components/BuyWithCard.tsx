'use client';

import { useEffect, useState } from 'react';
import { onrampLink, onrampReturn, type OnrampBack } from '@/lib/onramp';
import { useSiteState } from '@/lib/store';

// "Buy with card": opens MoonPay in a new tab with USDC on Solana going to the
// connected wallet. Shown where someone would otherwise be stuck for coins.
export default function BuyWithCard({
  back,
  onConnect,
  amountUsd,
  label = 'No crypto yet? Buy USDC with a card',
}: {
  back: OnrampBack;
  onConnect: () => void | Promise<void>;
  amountUsd?: number;
  label?: string;
}) {
  const { wallet } = useSiteState();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ cls: string; text: string } | null>(null);

  useEffect(() => {
    const r = onrampReturn();
    if (r && r.back === back) {
      setNote(
        r.status === 'failed'
          ? { cls: 'bad', text: 'MoonPay says that purchase did not go through. Nothing was taken by this site.' }
          : { cls: 'ok', text: 'Your card purchase is on its way. It usually reaches your wallet within a few minutes.' },
      );
    }
  }, [back]);

  const go = async () => {
    if (busy) return;
    if (!wallet.pubkey) {
      await onConnect();
      return;
    }
    // Opened now, while the click still counts, or the browser blocks it.
    const tab = window.open('about:blank', '_blank');
    if (tab) tab.opener = null;
    setBusy(true);
    setNote(null);
    const amount = amountUsd ? Math.max(20, Math.ceil(amountUsd)) : undefined;
    const r = await onrampLink(wallet.pubkey, back, amount);
    setBusy(false);
    if ('url' in r) {
      if (tab) tab.location.href = r.url;
      else window.location.href = r.url;
      setNote({ cls: '', text: 'MoonPay opened in a new tab. Coins go straight to your connected wallet.' });
    } else {
      tab?.close();
      const text = r.error.charAt(0).toUpperCase() + r.error.slice(1);
      setNote({ cls: 'bad', text: /[.!?]$/.test(text) ? text : text + '.' });
    }
  };

  return (
    <div className="card-buy">
      <button type="button" className="card-buy-go" onClick={() => void go()} disabled={busy}>
        {busy ? 'Opening MoonPay…' : '💳 ' + label}
      </button>
      {note ? <div className={'card-buy-note ' + note.cls}>{note.text}</div> : null}
    </div>
  );
}
