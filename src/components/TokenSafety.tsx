'use client';

import { useEffect, useState } from 'react';
import { getJson, MINT_RE, type SafetyAnswer, type SafetyCheck } from '@/lib/finance';

/**
 * What a token's owners can still do to the people holding it: mint more,
 * freeze, take tokens back, charge on every transfer.
 *
 * This used to be a tab of its own that you had to know about, go to, and
 * paste an address into — which meant the people most likely to need it were
 * the least likely to run it. It now runs itself against the token you are
 * about to receive, inside the swap, where the decision is actually made. The
 * tab still exists at #check for looking up a token you are not swapping into.
 */

export const SUMMARY: Record<SafetyAnswer['summary'], { title: string; cls: string; text: string }> = {
  standard: { title: 'Looks standard', cls: 'ok', text: 'Nothing on this list stands out. That says nothing about whether the price will hold.' },
  minor: { title: 'One thing to know', cls: 'minor', text: 'One point below is worth understanding before you buy.' },
  caution: { title: 'Be careful', cls: 'caution', text: 'Several of the team’s powers below are still switched on.' },
  high: { title: 'High risk', cls: 'high', text: 'Someone other than you can take, block or tax these tokens.' },
  issuer: {
    title: 'Issuer-controlled',
    cls: 'issuer',
    text: 'A tokenized stock. Backed Finance, the issuer, can freeze, pause, recover and mint these tokens to follow securities rules. That is normal for this kind of token, and it means you rely on the issuer.',
  },
};

/**
 * A regulated dollar is issuer-controlled for a different reason than a
 * tokenized stock, so it gets its own sentence rather than being told it is a
 * stock. Both are still "normal for this kind of token, and you rely on the
 * issuer" — that is the point of the tier.
 */
const STABLECOIN_TEXT =
  'A regulated dollar. The issuer can freeze and mint these tokens to follow the rules it operates under — the same power that lets them return stolen funds. That is normal for a stablecoin, and it means you rely on the issuer.';

export const ICON: Record<string, string> = { ok: '✓', low: '•', medium: '!', high: '✕' };

export function order(level: string): number {
  return level === 'high' ? 3 : level === 'medium' ? 2 : level === 'low' ? 1 : 0;
}

export default function TokenSafety({ mint, symbol }: { mint?: string | null; symbol?: string | null }) {
  const [result, setResult] = useState<SafetyAnswer | null>(null);

  useEffect(() => {
    if (!mint || !MINT_RE.test(mint)) {
      setResult(null);
      return;
    }
    let live = true;
    setResult(null);
    // A check that cannot be read is not a verdict of "safe", so nothing is
    // shown at all rather than something reassuring. It must never be able to
    // block a swap either, which is why the failure is silent.
    getJson<SafetyAnswer>('/api/finance/token?mint=' + mint)
      .then((r) => {
        if (live) setResult(r);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [mint]);

  if (!result) return null;
  const base = SUMMARY[result.summary];
  if (!base) return null;
  const s = result.summary === 'issuer' && result.issuerKind === 'stablecoin'
    ? { ...base, text: STABLECOIN_TEXT }
    : base;
  // Only the powers that are still switched on. The clean ones are the point
  // of the full tab, not of a line you read on the way to a swap.
  const risky = [...result.checks].filter((c) => c.level !== 'ok').sort((a, b) => order(b.level) - order(a.level));

  // A clean token, or the powers any regulated issuer holds, is said in a line
  // with the rest one tap away. Every other warning shows without one.
  const calm = result.summary === 'issuer' || result.summary === 'standard';
  const folds = (c: SafetyCheck) => (result.summary === 'issuer' ? !!c.issuer : result.summary === 'standard' && c.level === 'low');
  const list = (checks: SafetyCheck[]) =>
    checks.length ? (
      <ul className="fi-checks">
        {checks.map((c) => (
          <li key={c.text} className={'fi-check ' + c.level}>
            <span aria-hidden="true">{ICON[c.level]}</span> {c.text}
          </li>
        ))}
      </ul>
    ) : null;
  const short =
    result.summary === 'standard'
      ? 'Looks standard. That says nothing about the price.'
      : result.issuerKind !== 'stablecoin'
        ? 'Its issuer can freeze or take back these tokens. Normal for a tokenized stock.'
        : result.extensions?.includes('permanentDelegate')
          ? 'Run by a regulated company that can freeze or take back tokens. Normal for a digital dollar.'
          : 'Run by a regulated company that can freeze tokens. Normal for a digital dollar.';

  return (
    <div className={'sw-safety fi-verdict ' + s.cls} id="sw-safety" role="status">
      <b>{'Safety check' + (symbol ? ': ' + symbol : '')}</b>
      {calm ? (
        <>
        <details key={mint}>
          <summary>
            {short} <u>Details</u>
          </summary>
          <p>{s.text}</p>
          {list(risky.filter(folds))}
        </details>
        {list(risky.filter((c) => !folds(c)))}
        </>
      ) : (
        <>
          <span>
            <strong>{s.title}.</strong> {s.text}
          </span>
          {list(risky)}
        </>
      )}
    </div>
  );
}
