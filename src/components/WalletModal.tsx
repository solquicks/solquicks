'use client';

import { useEffect, useRef, useState } from 'react';
import type { WalletOption } from '@/lib/store';
import { connect, discover, finishPrivyConnect } from '@/lib/wallet/wallet';
import { signIn } from '@/lib/wallet/signin';
import * as Privy from '@/lib/wallet/privy';
import { onOwnDomain } from '@/lib/site';

// The "Connect a wallet" sheet and the "No wallet? Sign in instead" form that
// replaces its body. Same text, class names and ids as the old page (the
// browser tests click these ids). Escape or a click on the backdrop closes it.

function WalletIcon({ icon }: { icon: string | null }) {
  return (
    <div className="wm-icon">
      {icon && /^data:image\//.test(icon) ? <img src={icon} alt="" /> : '👛'}
    </div>
  );
}

function WalletList({ wallets, onDone }: { wallets: WalletOption[]; onDone: () => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [step, setStep] = useState<'Connecting…' | 'Sign in…'>('Connecting…');
  const [err, setErr] = useState('');

  const choose = async (w: WalletOption) => {
    setBusy(w.name);
    setStep('Connecting…');
    setErr('');
    try {
      const key = await connect(w);
      setStep('Sign in…');
      try {
        await signIn(w, key);
      } catch (e) {
        console.warn('sign-in skipped:', (e as Error)?.message);
      }
      onDone();
    } catch (e) {
      setBusy(null);
      setErr(/reject|denied|cancel/i.test((e as Error)?.message || '') ? 'Connection cancelled in your wallet.' : 'Could not connect. Try again.');
    }
  };

  return (
    <>
      <div className="wm-list">
        {wallets.map((w) => (
          <button key={w.name} className="wm-option" type="button" disabled={busy !== null} onClick={() => choose(w)}>
            <WalletIcon icon={w.icon} />
            <div className="wm-name">{busy === w.name ? step : w.name}</div>
            <div className="wm-go">→</div>
          </button>
        ))}
      </div>
      {err && <div className="wm-err">{err}</div>}
    </>
  );
}

function SigninSheet({ onDone }: { onDone: () => void }) {
  const [on, setOn] = useState<Privy.SignInMethods | null>(null);
  const [way, setWay] = useState<Privy.SignInWay>('email');
  // Privy's cookies are per parent domain and its allowed origins are a list
  // kept by hand, so email and the social sign-ins cannot work on a
  // creator's own domain. Offering them there would be an offer we cannot
  // keep. A wallet works anywhere, so that is what is left.
  const [ownDomain, setOwnDomain] = useState(false);
  useEffect(() => { setOwnDomain(onOwnDomain()); }, []);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [value, setValue] = useState('');
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let live = true;
    Privy.methods().then((m) => {
      if (!live) return;
      setOn(m);
      setWay(m.email ? 'email' : 'phone');
      if (!m.email && !m.phone && !m.google && !m.apple) setMsg('Making a wallet here is switched off right now.');
    });
    return () => { live = false; };
  }, []);

  useEffect(() => { if (sentTo) codeRef.current?.focus(); }, [sentTo]);

  const fail = (e: unknown) => setMsg(Privy.signinTrouble(e));

  const oauth = async (id: 'google' | 'apple', label: string) => {
    setMsg('Taking you to ' + label.replace('Continue with ', '') + '…');
    try {
      const url = await Privy.oauthUrl(id, window.location.origin + window.location.pathname);
      try { localStorage.setItem('wm_oauth', id); } catch { /* ignore */ }
      window.location.assign(url);
    } catch (e) { fail(e); }
  };

  const send = async () => {
    const to = value.trim();
    if (!to) { fail(new Error(way === 'email' ? 'Put your email in first.' : 'Put your number in first.')); return; }
    setBusy(true);
    setMsg('Sending you a code…');
    try {
      await Privy.sendCode(way, to);
      setMsg('');
      setSentTo(to);
    } catch (e) { fail(e); }
    setBusy(false);
  };

  const verify = async () => {
    const c = code.trim();
    if (!c) { fail(new Error('Put the code in first.')); return; }
    setBusy(true);
    setMsg('Checking the code, then making your wallet…');
    try {
      const address = await Privy.verify(c);
      await finishPrivyConnect(address);
      onDone();
    } catch (e) { fail(e); setBusy(false); }
  };

  return (
    <>
      <div className="wm-sub">We make you a Solana wallet. The keys are yours — we never see them.</div>
      <div className="wm-signin-box">
        {!on ? 'Loading…' : (
          <>
            {!ownDomain && ([['google', 'Continue with Google'], ['apple', 'Continue with Apple']] as const).map(([id, label]) => on[id] && (
              <button key={id} className="wm-option" type="button" id={'wm-oauth-' + id} onClick={() => oauth(id, label)}>
                <div className="wm-icon">◎</div>
                <div className="wm-name">{label}</div>
              </button>
            ))}
            {!ownDomain && (on.email || on.phone) && !sentTo && (
              <div className="wm-form">
                <div className="wm-ways" hidden={!(on.email && on.phone)}>
                  {([['email', 'Email'], ['phone', 'Phone (US/CA)']] as const).map(([w, label]) => on[w] && (
                    <button key={w} type="button" data-way={w} className={'wm-way' + (way === w ? ' on' : '')} onClick={() => setWay(w)}>{label}</button>
                  ))}
                </div>
                <input
                  className="wm-input" id="wm-id" value={value} onChange={(e) => setValue(e.target.value)}
                  type={way === 'email' ? 'email' : 'tel'}
                  placeholder={way === 'email' ? 'you@example.com' : '+1 555 000 1234'}
                  aria-label={way === 'email' ? 'Your email' : 'Your phone number (US and Canada)'}
                />
                <button className="wm-go-btn" type="button" id="wm-send" disabled={busy} onClick={send}>Send me a code</button>
              </div>
            )}
            {sentTo && (
              <div className="wm-form">
                <div className="wm-sub">Enter the code we sent to {sentTo}</div>
                <input
                  className="wm-input wm-code" id="wm-code" ref={codeRef} value={code} onChange={(e) => setCode(e.target.value)}
                  type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={8} placeholder="000000"
                />
                <button className="wm-go-btn" type="button" id="wm-verify" disabled={busy} onClick={verify}>Make my wallet</button>
              </div>
            )}
          </>
        )}
      </div>
      <div className="wm-err" hidden={!msg}>{msg}</div>
    </>
  );
}

export default function WalletModal({ onClose }: { onClose: () => void }) {
  const [wallets] = useState<WalletOption[]>(() => discover());
  const [signin, setSignin] = useState(false);
  const firstRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const first = firstRef.current?.querySelector<HTMLElement>('.wm-option') || firstRef.current?.querySelector<HTMLElement>('.wm-close');
    first?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="wm-backdrop" id="wm-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="wm-sheet" role="dialog" aria-modal="true" aria-label="Connect a wallet" ref={firstRef}>
        <div className="wm-head">
          <div className="wm-title">Connect a wallet</div>
          <button className="wm-close" type="button" aria-label="Close" onClick={onClose}>✕</button>
        </div>
        {signin ? <SigninSheet onDone={onClose} /> : (
          <>
            <div className="wm-sub">
              {wallets.length ? 'Pick one to stake your Moon Ranger and track Fox Points.' : 'No Solana wallet found in this browser.'}
            </div>
            {wallets.length ? <WalletList wallets={wallets} onDone={onClose} /> : (
              <div className="wm-empty">
                Install a Solana wallet extension, or open solquicks.com inside your wallet app&apos;s built-in browser, then tap Connect again.
              </div>
            )}
            <div className="wm-or"><span>or</span></div>
            <button className="wm-option wm-signin" type="button" id="wm-signin" onClick={() => setSignin(true)}>
              <div className="wm-icon">✉</div>
              <div className="wm-name">No wallet? Sign in instead</div>
              <div className="wm-go">→</div>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
