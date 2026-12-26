'use client';

import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { errorText } from '@/lib/send';
import { useSiteState } from '@/lib/store';
import {
  backVote, burnCost, checkTakeover, fromUnits, propose, readMine, readTakeover, settle, stakeTokens, takeBack, toUnits, unstakeTokens,
  type Mine, type Takeover, type Vote,
} from '@/lib/takeover';

// A creator's community page: stake their token, back a takeover, start one.
// Only on a site whose owner has added a token and accepted the rules.

const LINE = 69;
const short = (w: string) => w.slice(0, 4) + '…' + w.slice(-4);
const plural = (n: number, word: string) => n + ' ' + word + (n === 1 ? '' : 's');

function left(ms: number): string {
  const min = Math.floor(ms / 60000), h = Math.floor(min / 60), d = Math.floor(h / 24);
  if (d) return plural(d, 'day') + (h % 24 ? ' and ' + plural(h % 24, 'hour') : '') + ' left';
  if (h) return plural(h, 'hour') + (min % 60 ? ' and ' + plural(min % 60, 'minute') : '') + ' left';
  return min > 0 ? plural(min, 'minute') + ' left' : 'Less than a minute left';
}

/** What went wrong in words, for the program's own refusals and the wallet's. */
function plain(e: unknown): string {
  const t = errorText(e);
  if (/reject|denied|cancel/i.test(t)) return 'You cancelled it in your wallet. Nothing was sent.';
  if (/memo/i.test(t)) return 'Your token account asks for a note on every transfer. Turn that off in your wallet, then unstake.';
  if (/insufficient|0x1\b/i.test(t)) return 'There isn’t enough SOL in this wallet for the network fee.';
  if ((e as { sentSignature?: string }).sentSignature) return 'It was sent, but we couldn’t confirm it. Check your wallet before trying again.';
  return e instanceof Error && e.message.length < 160 ? e.message : 'That didn’t go through. Try again.';
}

export default function Community({ active, onConnect }: { active: boolean; onConnect: () => Promise<void> }) {
  const { creator, wallet } = useSiteState();
  const slug = creator?.slug || '';
  const who = wallet.pubkey;
  const [t, setT] = useState<Takeover | null>(null);
  const [mine, setMine] = useState<Mine | null>(null);
  const [now, setNow] = useState(0);
  const [error, setError] = useState('');
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const [moving, setMoving] = useState<'stake' | 'unstake' | null>(null);
  const [amount, setAmount] = useState('');
  const [days, setDays] = useState<3 | 7 | 30>(7);

  const load = useCallback(async () => {
    if (!slug) return;
    try {
      const got = await readTakeover(slug);
      setT(got); setNow(Date.now());
      setMine(got.live && got.token && who ? await readMine(got, who) : null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [slug, who]);

  useEffect(() => { setMine(null); setMoving(null); setSaid(''); setError(''); }, [who]);
  useEffect(() => {
    if (!active) return;
    void load();
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, [active, load]);

  if (!t) {
    return (
      <div className="co">
        <p className="co-soft">{error || 'Loading the vote…'}</p>
        {error && <button type="button" className="co-btn" onClick={() => { setError(''); void load(); }}>Try again</button>}
      </div>
    );
  }
  if (!t.live || !t.token) return <div className="co"><p className="co-soft">Community votes are not open here yet.</p></div>;

  const token = t.token;
  const name = token.symbol ? '$' + token.symbol.replace(/^\$/, '') : 'tokens';
  const show = (n: bigint) => fromUnits(n, token.decimals) + ' ' + name;
  const staked = BigInt(t.pool?.staked || 0);
  const cost = token.supply ? burnCost(BigInt(token.supply)) : null;
  const wait = Math.max(0, (t.startFrom || 0) - now);
  const votes = (t.votes || []).filter((v) => v.endsAt > now);
  const last = t.past?.[0];

  const act = async (go: () => Promise<string>, done: string, mayPass = false) => {
    if (!who) return onConnect();
    setBusy(true); setError(''); setSaid('');
    let failed = '';
    try {
      await go();
      setSaid(done); setMoving(null); setAmount('');
    } catch (e) { failed = plain(e); }
    await load();
    if (failed) setError(failed);
    setBusy(false);
    // The site only moves once the chain has settled, which takes a few
    // seconds. If this misses it, the Worker's own half-hourly look will not.
    if (!failed && mayPass) {
      for (let i = 0; i < 3; i++) {
        await new Promise((r) => setTimeout(r, 12000));
        if ((await checkTakeover(slug).catch(() => null))?.moved) { await load(); break; }
      }
    }
  };

  const card = (v: Vote) => {
    const yes = BigInt(v.yes);
    // Rounded down, so it never reads 69% before it is.
    const pc = staked ? Number((yes * 100n) / staked) : 0;
    const behind = mine?.backing === v.address;
    return (
      <section className="co-card" key={v.address}>
        <h2>Takeover by {short(v.proposer)}</h2>
        <p className="co-soft">{left(v.endsAt - now)}</p>
        <div className="co-bar" role="img" aria-label={pc + '% behind it, ' + LINE + '% needed'} style={{ '--pc': pc + '%', '--line': LINE + '%' } as CSSProperties}><i /><b /></div>
        <p><strong>{pc}% of staked {name} is behind it</strong></p>
        {v.won ? (
          <>
            <p className="co-soft">It has the votes, but it hasn’t passed until somebody records it. Any wallet can, before time runs out.</p>
            <button type="button" className="co-btn go" disabled={busy} onClick={() => void act(() => settle(t, v.address), 'Recorded. The site moves in about a minute.', true)}>
              {who ? 'Finish this takeover' : 'Connect a wallet to finish it'}
            </button>
          </>
        ) : <p className="co-soft">At {LINE}% it passes right away.</p>}
        {behind ? (
          <button type="button" className="co-btn" disabled={busy} onClick={() => void act(() => takeBack(t, v.address), 'Your vote is back with you.')}>Take back my vote</button>
        ) : !v.won && (
          <>
            <button type="button" className="co-btn go" disabled={busy || (!!who && !mine?.staked)}
              onClick={() => void act(() => backVote(t, v.address), 'Your stake is behind it.', true)}>
              {who ? 'Back this takeover' : 'Connect a wallet to back it'}
            </button>
            {who && mine && !mine.staked && <p className="co-soft">Stake {name} first. Your stake is your vote.</p>}
            {mine?.backing && mine.staked > 0n && <p className="co-soft">This moves your vote here from the other one.</p>}
          </>
        )}
      </section>
    );
  };

  const units = toUnits(amount, token.decimals);
  const most = moving === 'stake' ? mine?.wallet || 0n : mine?.staked || 0n;
  const open = (what: 'stake' | 'unstake') => { setMoving(moving === what ? null : what); setAmount(''); setError(''); setSaid(''); };

  return (
    <div className="co">
      <h1>{token.symbol ? name + ' community' : 'Community'}</h1>
      <p className="co-soft">Stake {name} to have a say in who runs this site.</p>
      <p className="co-said" role="status">{said}</p>
      {error && <p className="co-err" role="alert">{error}</p>}

      <div className="co-cols">
        <div>
          {votes.map(card)}
          {!votes.length && <section className="co-card"><h2>No takeover right now</h2><p className="co-soft">Votes show up here as soon as somebody starts one.</p></section>}

          <section className="co-card">
            <h2>Your stake</h2>
            {!who ? (
              <>
                <p className="co-soft">Connect a wallet to see what you hold.</p>
                <button type="button" className="co-btn" onClick={() => void onConnect()}>Connect a wallet</button>
              </>
            ) : !mine ? <p className="co-soft">Loading…</p> : (
              <>
                <dl>
                  <div><dt>Staked</dt><dd>{show(mine.staked)}</dd></div>
                  <div><dt>In your wallet</dt><dd>{show(mine.wallet)}</dd></div>
                </dl>
                <div className="co-two">
                  <button type="button" className="co-btn" aria-expanded={moving === 'stake'} disabled={busy || !mine.wallet} onClick={() => open('stake')}>{mine.staked ? 'Stake more' : 'Stake'}</button>
                  <button type="button" className="co-btn" aria-expanded={moving === 'unstake'} disabled={busy || !mine.staked} onClick={() => open('unstake')}>Unstake</button>
                </div>
                {moving && (
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    if (!units || units > most) return;
                    void act(() => (moving === 'stake' ? stakeTokens : unstakeTokens)(t, units),
                      moving === 'stake' ? 'Staked.' : 'Unstaked. The tokens are back in your wallet.', moving === 'stake' && !!mine.backing);
                  }}>
                    <label htmlFor="co-amount">{moving === 'stake' ? 'How much to stake' : 'How much to unstake'}</label>
                    <div className="co-amount">
                      <input id="co-amount" inputMode="decimal" autoComplete="off" value={amount} onChange={(e) => setAmount(e.target.value)} />
                      <button type="button" className="co-btn" onClick={() => setAmount(fromUnits(most, token.decimals, false))}>All</button>
                    </div>
                    {units !== null && units > most && <p className="co-err">That’s more than you have.</p>}
                    <button type="submit" className="co-btn go" disabled={busy || !units || units > most}>{moving === 'stake' ? 'Stake' : 'Unstake'}{units ? ' ' + show(units) : ''}</button>
                  </form>
                )}
              </>
            )}
            <p className="co-soft">Unstake any time. Your vote goes with it. Tokens only ever go back to your wallet.</p>
          </section>
        </div>

        <div>
          <section className="co-card">
            <h2>Start a takeover</h2>
            <p className="co-soft">If it passes, the site moves to your wallet.</p>
            <fieldset>
              <legend>How long should the vote run?</legend>
              <div className="co-days">
                {([3, 7, 30] as const).map((d) => (
                  <label key={d}><input type="radio" name="co-days" checked={days === d} onChange={() => setDays(d)} /><span>{d} days</span></label>
                ))}
              </div>
            </fieldset>
            {cost !== null && <dl><div><dt>Cost, 1% of the supply</dt><dd>{show(cost)}</dd></div></dl>}
            <p className="co-soft">These tokens are burned. You don’t get them back, even if the vote fails.</p>
            {wait > 0 && <p className="co-soft">Votes open in {plural(Math.ceil(wait / 60000), 'minute')}.</p>}
            {who && mine && cost !== null && mine.wallet < cost && <p className="co-soft">Your wallet doesn’t hold enough to start one.</p>}
            <button type="button" className="co-btn go" disabled={busy || cost === null || wait > 0 || (!!who && (!mine || mine.wallet < cost))}
              onClick={() => void act(() => propose(t, days), 'Your takeover is open. Stake and back it to get it going.')}>
              {who ? `Burn and start a ${days}-day vote` : 'Connect a wallet to start one'}
            </button>
          </section>

          {last && (
            <section className="co-card passed">
              <h2>This takeover passed</h2>
              <p>{short(last.wallet)} won the vote on {new Date(last.passedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}.</p>
              <h3>What moved</h3>
              <p>The site, its settings and future income, and any web address bought through solquicks.com.</p>
              <h3>What the founder keeps</h3>
              <p>Their wallet, login, profile and everything already paid to them. Past customers’ private details are not shared.</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
