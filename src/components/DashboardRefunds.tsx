'use client';

import { useCallback, useEffect, useState } from 'react';
import { refundUsdc } from '@/lib/send';
import { useSiteState } from '@/lib/store';
import { readRefunds, refundPaid, type OwedRefund } from '@/lib/takeover';

// What somebody who lost a site in a takeover owes the customers whose orders
// were cancelled. Shown whether or not they own a site, because they may not
// own one any more. Nothing shows when nothing is owed.

const WHAT: Record<string, string> = { booking: 'Booking', bundle: 'Session bundle, unused part', banner: 'Ad, unused part' };
// A payment that was sent but not yet recorded. Kept here so that closing the
// page can't lead to a customer being paid twice.
const KEY = 'takeover-refund:';
const sentFor = (ref: string) => { try { return localStorage.getItem(KEY + ref); } catch { return null; } };
const keep = (ref: string, signature: string | null) => {
  try { if (signature) localStorage.setItem(KEY + ref, signature); else localStorage.removeItem(KEY + ref); } catch { /* private window */ }
};
const usd = (units: number) => '$' + (units / 1e6).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 });

export default function DashboardRefunds({ token, onConnect }: { token: string; onConnect: () => Promise<void> }) {
  const { wallet } = useSiteState();
  const [list, setList] = useState<OwedRefund[]>([]);
  const [busy, setBusy] = useState('');
  const [sent, setSent] = useState<Record<string, string>>({});
  const [said, setSaid] = useState<{ ref: string; text: string } | null>(null);

  const load = useCallback(() => readRefunds(token).then((r) => {
    const owed = Array.isArray(r?.refunds) ? r.refunds : [];
    setList(owed);
    setSent(Object.fromEntries(owed.map((x) => [x.ref, sentFor(x.ref) || '']).filter((x) => x[1])));
  }).catch(() => { /* the rest of the dashboard says when the server is away */ }), [token]);
  useEffect(() => { void load(); }, [load]);

  if (!list.length) return null;

  const record = async (ref: string, signature: string) => {
    await refundPaid(token, ref, signature);
    keep(ref, null);
    await load();
  };
  const run = async (r: OwedRefund) => {
    setBusy(r.ref); setSaid(null);
    let signature = sent[r.ref] || '';
    try {
      if (!signature) {
        signature = await refundUsdc(r.buyer, r.usdc);
        keep(r.ref, signature); setSent((s) => ({ ...s, [r.ref]: signature }));
      }
      await record(r.ref, signature);
    } catch (e) {
      const late = (e as { sentSignature?: string }).sentSignature;
      if (late) { keep(r.ref, late); setSent((s) => ({ ...s, [r.ref]: late })); }
      setSaid({ ref: r.ref, text: late ? 'It was sent, but we couldn’t confirm it yet. Press Check payment in a minute.' : (e as Error).message });
    }
    setBusy('');
  };
  const startOver = (ref: string) => { keep(ref, null); setSent((s) => ({ ...s, [ref]: '' })); setSaid(null); };

  return (
    <div className="sw-card cd-card cd-refunds">
      <div className="cd-hd"><h3>Refunds you owe</h3><span className="cd-mini">{usd(list.reduce((n, r) => n + r.usdc, 0))} USDC</span></div>
      <p className="cd-note">Your site was taken over, so these unfinished orders were cancelled. The customers paid you, so please pay them back. If part of an order was our share, we return that part ourselves.</p>
      <div className="cd-rows">
        {list.map((r) => {
          // The payment has to come from a wallet the customer paid, or it can't be matched.
          const mine = !!wallet.active && (wallet.pubkey === r.owner || wallet.pubkey === r.paidTo);
          return (
            <div key={r.ref} className="cd-row">
              <div className="cd-t">
                <b>{usd(r.usdc)} to {r.name || r.buyer.slice(0, 4) + '…' + r.buyer.slice(-4)}</b>
                <span>{WHAT[r.kind] || 'Order'} {r.ref} on {r.site}{r.contact ? ' · ' + r.contact : ''}</span>
                {wallet.active && !mine && !sent[r.ref] && <span>Switch to the wallet you were paid at to send this.</span>}
                {said?.ref === r.ref && <span className="cd-err" role="alert">{said.text}</span>}
              </div>
              <div className="cd-item-acts">
                {!wallet.active && !sent[r.ref] ? (
                  <button type="button" className="cd-small" onClick={() => void onConnect()}>Connect wallet</button>
                ) : (
                  <button type="button" className="cd-small" disabled={!!busy || (!mine && !sent[r.ref])} onClick={() => void run(r)}>
                    {busy === r.ref ? 'Working…' : sent[r.ref] ? 'Check payment' : 'Send refund'}
                  </button>
                )}
                {sent[r.ref] && said?.ref === r.ref && (
                  <button type="button" className="cd-small" disabled={!!busy} onClick={() => { if (window.confirm('Only do this if your wallet shows the refund was not sent. Otherwise the customer is paid twice.')) startOver(r.ref); }}>It wasn&apos;t sent</button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
