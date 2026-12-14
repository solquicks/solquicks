'use client';

import { useState } from 'react';
import { compactUsd, getJson, MINT_RE, shortAddr, usd, type SafetyAnswer } from '@/lib/finance';

// Paste a token address, see what its owners can still do to holders: mint
// more, freeze, take tokens back, charge on every transfer. Read from the mint
// itself on chain, plus Jupiter's verified list and liquidity.

const SUMMARY: Record<SafetyAnswer['summary'], { title: string; cls: string; text: string }> = {
  standard: { title: 'Looks standard', cls: 'ok', text: 'Nothing on this list stands out. That says nothing about whether the price will hold.' },
  minor: { title: 'One thing to know', cls: 'minor', text: 'One point below is worth understanding before you buy.' },
  caution: { title: 'Be careful', cls: 'caution', text: 'Several of the team’s powers below are still switched on.' },
  high: { title: 'High risk', cls: 'high', text: 'Someone other than you can take, block or tax these tokens.' },
  issuer: {
    title: 'Issuer-controlled',
    cls: 'caution',
    text: 'A tokenized stock. Backed Finance, the issuer, can freeze, pause, recover and mint these tokens to follow securities rules. That is normal for this kind of token, and it means you rely on the issuer.',
  },
};

const ICON: Record<string, string> = { ok: '✓', low: '•', medium: '!', high: '✕' };

export default function TokenCheck() {
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState<SafetyAnswer | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    const mint = typed.trim();
    setResult(null);
    if (!MINT_RE.test(mint)) {
      setError('Paste a token’s mint address — the long code on Solscan or in your wallet.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      setResult(await getJson<SafetyAnswer>('/api/finance/token?mint=' + mint));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const s = result ? SUMMARY[result.summary] : null;
  const sorted = result ? [...result.checks].sort((a, b) => order(b.level) - order(a.level)) : [];

  return (
    <>
      <div className="bk-intro">
        <div className="bk-lead">Token check</div>
        <p className="bk-sub">Before you buy a token, see what its team can still do to the people holding it.</p>
      </div>

      <div className="sw-card fi-card">
        <form className="fi-lookup" onSubmit={check}>
          <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Token mint address" aria-label="Token mint address" spellCheck={false} autoComplete="off" />
          <button type="submit" disabled={busy}>
            {busy ? 'Checking…' : 'Check'}
          </button>
        </form>
        {error && <div className="fi-note">{error}</div>}

        {result && s && (
          <>
            <div className="fi-token-id">
              {result.token?.icon ? <img src={result.token.icon} alt="" width={40} height={40} /> : null}
              <span>
                <b>{result.token?.symbol || shortAddr(result.mint)}</b> <span className="fi-muted">{result.token?.name || ''}</span>
                <span className="fi-muted fi-mono">{result.mint}</span>
              </span>
            </div>
            <div className={'fi-verdict ' + s.cls} role="status">
              <b>{s.title}</b>
              <span>{s.text}</span>
            </div>
            <ul className="fi-checks">
              {sorted.map((c, i) => (
                <li key={i} className={'fi-check ' + c.level}>
                  <span aria-hidden="true">{ICON[c.level]}</span> {c.text}
                </li>
              ))}
            </ul>
            <dl className="fi-facts">
              <dt>Program</dt>
              <dd>{result.program}</dd>
              {result.token?.price ? (
                <>
                  <dt>Price</dt>
                  <dd>{usd(result.token.price, result.token.price < 1 ? 6 : 2)}</dd>
                </>
              ) : null}
              {result.token?.liquidity ? (
                <>
                  <dt>Liquidity</dt>
                  <dd>{compactUsd(result.token.liquidity)}</dd>
                </>
              ) : null}
              {result.token?.holders ? (
                <>
                  <dt>Holders</dt>
                  <dd>{result.token.holders.toLocaleString()}</dd>
                </>
              ) : null}
              {result.token?.createdAt ? (
                <>
                  <dt>Created</dt>
                  <dd>{new Date(result.token.createdAt).toLocaleDateString()}</dd>
                </>
              ) : null}
              {result.extensions.length ? (
                <>
                  <dt>Extensions</dt>
                  <dd>{result.extensions.join(', ')}</dd>
                </>
              ) : null}
            </dl>
            <a className="fi-link" href={'https://solscan.io/token/' + result.mint} target="_blank" rel="noopener noreferrer">
              Open on Solscan →
            </a>
          </>
        )}
        <p className="fi-foot">A clean check means the team can’t easily take or block your tokens. It does not mean the token is a good buy.</p>
      </div>
    </>
  );
}

function order(level: string): number {
  return level === 'high' ? 3 : level === 'medium' ? 2 : level === 'low' ? 1 : 0;
}
