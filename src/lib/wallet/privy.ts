import { PRIVY_APP_ID } from '../config';

// Email / phone / Google / Apple sign-in that makes the visitor a Solana
// wallet. Port of the old `Privy` object. The SDK (~800 KB) is still only
// loaded when somebody chooses to sign in — now from npm (pinned
// @privy-io/js-sdk-core@0.77.0) instead of the committed vendor/privy.js.
//
// The key lives in a frame on Privy's origin, never in this page.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

type SDK = typeof import('@privy-io/js-sdk-core');

export type SignInWay = 'email' | 'phone';
export interface SignInMethods { email: boolean; phone: boolean; google: boolean; apple: boolean }

let sdkPromise: Promise<SDK> | null = null;
let client: Any = null;
let way: SignInWay = 'email';
let sentTo = '';

/** The signing provider for the adopted wallet (used by sign-in and transaction signing). */
export let privyProvider: Any = null;
export let privyAccount: Any = null;

function load(): Promise<SDK> {
  if (!sdkPromise) {
    sdkPromise = import('@privy-io/js-sdk-core').catch((e) => {
      sdkPromise = null; // let a later press try again
      throw new Error('Sign-in could not load. Reload and try again.', { cause: e });
    });
  }
  return sdkPromise;
}

export async function start(): Promise<Any> {
  if (client) return client;
  const SDK = await load();
  const Privy = SDK.default as Any;
  const c = new Privy({ appId: PRIVY_APP_ID, storage: new SDK.LocalStorage() });
  await c.initialize();

  // Messages are read from this one frame and nowhere else.
  const frame = document.createElement('iframe');
  frame.src = c.embeddedWallet.getURL();
  frame.title = 'Privy wallet';
  frame.style.display = 'none';
  document.body.appendChild(frame);
  c.setMessagePoster(frame.contentWindow);
  window.addEventListener('message', (e) => {
    if (e.source !== frame.contentWindow) return;
    let data = e.data;
    if (typeof data === 'string') {
      try { data = JSON.parse(data); } catch { return; }
    }
    c.embeddedWallet.onMessage(data);
  });

  client = c;
  return c;
}

/** What the Privy dashboard has switched on, so no button is offered that cannot work. */
export async function methods(): Promise<SignInMethods> {
  try {
    const c = await start();
    const a = await c.app.getConfig();
    return {
      email: a.email_auth !== false,
      phone: a.sms_auth !== false,
      google: a.google_oauth !== false,
      apple: a.apple_oauth !== false,
    };
  } catch {
    return { email: true, phone: false, google: false, apple: false };
  }
}

export async function sendCode(w: SignInWay, to: string): Promise<void> {
  const c = await start();
  if (w === 'email') await c.auth.email.sendCode(to);
  else await c.auth.phone.sendCode(to);
  way = w;
  sentTo = to;
}

export async function verify(code: string): Promise<string> {
  const c = await start();
  if (way === 'email') await c.auth.email.loginWithCode(sentTo, code);
  else await c.auth.phone.loginWithCode(sentTo, code);
  return adopt();
}

/** Starts Google/Apple sign-in; returns the URL to send the visitor to. */
export async function oauthUrl(provider: 'google' | 'apple', back: string): Promise<string> {
  const c = await start();
  const out = await c.auth.oauth.generateURL(provider, back);
  const url = (out && out.url) || out;
  if (!url) throw new Error('Sign-in did not come back with anywhere to go.');
  return url;
}

export async function loginWithOauthCode(code: string, state: string, provider?: string): Promise<void> {
  const c = await start();
  await c.auth.oauth.loginWithCode(code, state, provider || undefined);
}

/**
 * Everything after a successful sign-in, however they signed in: use their
 * existing embedded wallet or make one, then open a signing provider for it.
 * Note: the old page called SDK.getEntropyDetailsFromUser, which its vendored
 * bundle did not export, so this step failed on the live site. The npm package
 * exports it.
 */
export async function adopt(): Promise<string> {
  const SDK = await load();
  const c = await start();
  const got = await c.user.get();
  let account = SDK.getUserEmbeddedSolanaWallet(got && got.user);
  if (!account) {
    const made = await c.embeddedWallet.createSolana();
    account = SDK.getUserEmbeddedSolanaWallet(made && made.user);
  }
  if (!account || !account.address) throw new Error('The wallet did not come back. Try again.');

  const user = (await c.user.get()).user;
  const ent = SDK.getEntropyDetailsFromUser(user) as Any;
  privyProvider = await c.embeddedWallet.getSolanaProvider(account, ent.entropyId, ent.entropyIdVerifier);
  privyAccount = account;
  return account.address;
}

/** Privy's messages are written for developers; these are the ones a visitor can act on. */
export function signinTrouble(e: unknown): string {
  const err = e as { message?: string; error?: string } | null;
  const raw = ((err && (err.message || err.error)) || '') + '';
  const low = raw.toLowerCase();
  const off = raw.match(/Login with ([A-Za-z]+) not allowed/i);
  if (off) return off[1] + ' sign-in is not switched on yet. Use a code instead.';
  if (low.indexOf('invalid') >= 0 && low.indexOf('code') >= 0) return 'That code is not right. Check it and try again.';
  if (low.indexOf('expired') >= 0) return 'That code has expired. Send yourself another.';
  if (low.indexOf('too many') >= 0 || low.indexOf('rate') >= 0) return 'Too many tries. Wait a minute and try again.';
  if (low.indexOf('recovery') >= 0) return 'This sign-in needs a recovery step we have not built yet. Use a wallet app for now.';
  if (low.indexOf('failed to fetch') >= 0 || low.indexOf('network') >= 0) return 'Could not reach sign-in. Check your connection.';
  return raw || 'That did not work. Try again.';
}
