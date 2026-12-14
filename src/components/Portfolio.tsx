'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  amountText, downloadText, getJson, historyCsv, MINT_RE, pctText, shortAddr, usd,
  type Holding, type HoldingsAnswer, type HistoryAnswer, type HistoryTx,
} from '@/lib/finance';
import { useSiteState } from '@/lib/store';

// A wallet's holdings with today's move, and its transaction history with a
// CSV export for taxes. Works for the connected wallet or any address pasted
// in: everything here is public on chain anyway.

// 10 pages × 100 transactions. Past that the export is better done with a
// proper tax tool, and each page costs the site real Helius credits.
const EXPORT_PAGES = 10;
const HISTORY_SHOWN = 25;

function HoldingRow({ t, total }: { t: Holding; total: number }) {
  const share = t.usd && total ? (t.usd / total) * 100 : 0;
  const amount = t.uiAmount ?? t.amount;
  return (
    <div className="fi-hold">
      <div className="fi-hold-id">
        {t.icon ? <img src={t.icon} alt="" width={28} height={28} loading="lazy" /> : <span className="fi-hold-dot" />}
        <span>
          <b>{t.symbol}</b>
          {t.stock && <span className="fi-badge fi-badge-muted">stock</span>}
          <span className="fi-hold-amt">{amountText(amount)}</span>
        </span>
      </div>
      <div className="fi-hold-val">
        <b>{usd(t.usd)}</b>
        <span className={(t.change24h || 0) >= 0 ? 'fi-up' : 'fi-down'}>{pctText(t.change24h)}</span>
      </div>
      <div className="fi-hold-bar" aria-hidden="true">
        <span style={{ width: Math.max(share, 0.5) + '%' }} />
      </div>
    </div>
  );
}

function TxRow({ tx }: { tx: HistoryTx }) {
  return (
    <div className={'fi-tx' + (tx.failed ? ' failed' : '')}>
      <div className="fi-tx-top">
        <b>{tx.type.replace(/_/g, ' ').toLowerCase()}</b>
        <span className="fi-muted">
          {tx.source ? tx.source.replace(/_/g, ' ').toLowerCase() + ' · ' : ''}
          {new Date(tx.ts).toLocaleString()}
        </span>
      </div>
      <div className="fi-tx-legs">
        {tx.changes.map((c) => (
          <span key={c.mint} className={c.amount >= 0 ? 'fi-up' : 'fi-down'}>
            {(c.amount >= 0 ? '+' : '−') + amountText(Math.abs(c.amount)) + ' ' + (c.symbol || shortAddr(c.mint))}
          </span>
        ))}
        {tx.failed && <span className="fi-down">failed</span>}
        <a href={'https://solscan.io/tx/' + tx.signature} target="_blank" rel="noopener noreferrer">
          View
        </a>
      </div>
    </div>
  );
}

export default function Portfolio({ active, onConnect }: { active: boolean; onConnect: () => Promise<void> }) {
  const { wallet } = useSiteState();
  const [typed, setTyped] = useState('');
  const [who, setWho] = useState<string | null>(null);
  const [holdings, setHoldings] = useState<HoldingsAnswer | null>(null);
  const [holdErr, setHoldErr] = useState('');
  const [txs, setTxs] = useState<HistoryTx[] | null>(null);
  const [next, setNext] = useState<string | null>(null);
  const [histErr, setHistErr] = useState('');
  const [busy, setBusy] = useState('');
  const [showAll, setShowAll] = useState(false);

  // the connected wallet, unless someone pasted another address
  useEffect(() => {
    if (wallet.pubkey && !typed) setWho(wallet.pubkey);
  }, [wallet.pubkey, typed]);

  const loadHoldings = useCallback((addr: string, fresh = false) => {
    setHoldErr('');
    getJson<HoldingsAnswer>('/api/swap/holdings?wallet=' + addr + (fresh ? '&fresh=1' : ''))
      .then(setHoldings)
      .catch((e) => setHoldErr(e.message));
  }, []);

  const loadHistory = useCallback(async (addr: string, before: string | null) => {
    setHistErr('');
    try {
      const page = await getJson<HistoryAnswer>('/api/finance/history?wallet=' + addr + (before ? '&before=' + before : ''));
      setTxs((cur) => (before && cur ? cur.concat(page.transactions) : page.transactions));
      setNext(page.next);
    } catch (e) {
      setHistErr((e as Error).message);
    }
  }, []);

  useEffect(() => {
    if (!active || !who) return;
    setHoldings(null);
    setTxs(null);
    setShowAll(false);
    loadHoldings(who);
    void loadHistory(who, null);
  }, [active, who, loadHoldings, loadHistory]);

  const lookUp = (e: React.FormEvent) => {
    e.preventDefault();
    const a = typed.trim();
    if (!MINT_RE.test(a)) {
      setHoldErr('That is not a Solana address.');
      return;
    }
    setWho(a);
  };

  const exportCsv = async () => {
    if (!who) return;
    setBusy('Reading history…');
    try {
      let all: HistoryTx[] = [];
      let before: string | null = null;
      for (let i = 0; i < EXPORT_PAGES; i++) {
        setBusy('Reading history… ' + all.length + ' transactions so far');
        const page: HistoryAnswer = await getJson<HistoryAnswer>('/api/finance/history?wallet=' + who + (before ? '&before=' + before : ''));
        all = all.concat(page.transactions);
        before = page.next;
        if (!before) break;
      }
      downloadText('solana-history-' + who.slice(0, 6) + '-' + new Date().toISOString().slice(0, 10) + '.csv', historyCsv(all));
      setBusy(before ? 'Saved the latest ' + all.length + ' transactions. Older ones need a tax tool that reads the full history.' : 'Saved ' + all.length + ' transactions.');
    } catch (e) {
      setBusy((e as Error).message);
    }
  };

  const total = holdings?.totalUsd || 0;
  const dayMove = (holdings?.tokens || []).reduce((sum, t) => {
    if (!t.usd || t.change24h === null || t.change24h === undefined) return sum;
    return sum + t.usd - t.usd / (1 + t.change24h / 100);
  }, 0);
  const shownTxs = txs ? (showAll ? txs : txs.slice(0, HISTORY_SHOWN)) : [];

  return (
    <>
      <div className="bk-intro">
        <div className="bk-lead">Portfolio</div>
        <p className="bk-sub">What a wallet holds, what it’s worth today, and everything it has done — with a CSV for your taxes.</p>
      </div>

      <div className="sw-card fi-card">
        <form className="fi-lookup" onSubmit={lookUp}>
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={wallet.pubkey ? 'Your wallet, or paste any address' : 'Paste any Solana address'}
            aria-label="Wallet address"
            spellCheck={false}
            autoComplete="off"
          />
          <button type="submit">Look up</button>
        </form>
        {!who && (
          <button type="button" className="fi-buy" onClick={() => void onConnect()}>
            Connect a wallet
          </button>
        )}
        {who && (
          <div className="fi-who">
            {who === wallet.pubkey ? 'Your wallet' : 'Wallet'} <b>{shortAddr(who)}</b>
            {typed && wallet.pubkey && (
              <button type="button" className="fi-link" onClick={() => (setTyped(''), setWho(wallet.pubkey))}>
                back to mine
              </button>
            )}
          </div>
        )}

        {holdErr && <div className="fi-note">{holdErr}</div>}
        {who && !holdings && !holdErr && <div className="fi-note">Reading balances…</div>}
        {holdings && (
          <>
            <div className="fi-total">
              <span>Total value</span>
              <b>{usd(total)}</b>
              <span className={dayMove >= 0 ? 'fi-up' : 'fi-down'}>
                {(dayMove >= 0 ? '+' : '−') + usd(Math.abs(dayMove)) + ' today'}
              </span>
            </div>
            <div className="fi-holds">
              {holdings.tokens.filter((t) => (t.usd || 0) >= 0.01 || t.verified).map((t) => (
                <HoldingRow key={t.mint} t={t} total={total} />
              ))}
            </div>
            <div className="fi-row-actions">
              <button type="button" className="fi-link" onClick={() => loadHoldings(who as string, true)}>
                Refresh
              </button>
              {holdings.more > 0 && <span className="fi-muted">{holdings.more} more small tokens not shown</span>}
            </div>
          </>
        )}
      </div>

      {who && (
        <div className="sw-card fi-card">
          <div className="fi-head">
            <h3>History</h3>
            <button type="button" className="fi-buy fi-small" onClick={() => void exportCsv()} disabled={!!busy && busy.startsWith('Reading')}>
              Download CSV
            </button>
          </div>
          {busy && <div className="fi-note">{busy}</div>}
          {histErr && <div className="fi-note">{histErr}</div>}
          {!txs && !histErr && <div className="fi-note">Reading history…</div>}
          {txs && !txs.length && <div className="fi-note">No transactions yet.</div>}
          {shownTxs.map((tx) => (
            <TxRow key={tx.signature} tx={tx} />
          ))}
          {txs && txs.length > HISTORY_SHOWN && !showAll && (
            <button type="button" className="fi-more" onClick={() => setShowAll(true)}>
              Show all {txs.length}
            </button>
          )}
          {txs && showAll && next && (
            <button type="button" className="fi-more" onClick={() => void loadHistory(who, next)}>
              Load older
            </button>
          )}
          <p className="fi-foot">
            Amounts are what moved in or out of this wallet; network fees are listed on their own. The CSV covers the latest {EXPORT_PAGES * 100} transactions — check
            it against a tax tool before filing.
          </p>
        </div>
      )}
    </>
  );
}
