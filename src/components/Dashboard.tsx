'use client';

import { useCallback, useEffect, useState } from 'react';
import { getJson } from '@/lib/finance';
import { useSiteState } from '@/lib/store';
import { signIn } from '@/lib/wallet/signin';

// A creator's own dashboard. Not in the menu: reached at #dashboard, and
// deliberately not linked anywhere until all three parts of it exist and
// creators can be emailed about their own bookings. The Worker checks the
// signed-in wallet owns the site, so hiding the page is convenience and never
// the lock.
//
// Part 3 of the approved design ("Edit my site") is built first, because it is
// the part with nothing at all behind it and the part a creator notices the
// absence of fastest. Earnings and Needs attention come after, and are marked
// here as what they are rather than shown full of zeroes -- a zero is a claim,
// and until the 1% actually moves money and a merch checkout exists we have no
// count to make it with.

interface Site {
  slug: string;
  name: string;
  domain: string | null;
  status: string;
  topTabs: string[];
  moreTabs: string[];
  // The Worker's own shape: the four colour roles sit at the top level
  // alongside font and pixel, so a non-null brand IS a creator's own kit.
  brand?: { bg: string; card: string; ink: string; accent: string; font: string; pixel: boolean } | null;
  hours: { tz: string; open: number; close: number; days: number[] } | null;
  ownerWallet: string;
  payoutWallet: string | null;
  payoutChange: { to: string | null; effectiveAt: number } | null;
}

interface Service { id: string; name: string; price?: number; mode: string; active: boolean }
interface Product { ref: string; name: string; priceUsdc: number; quantity: number | null; active: boolean }

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FONT_NAMES: Record<string, string> = {
  baloo: 'Baloo 2', nunito: 'Nunito', inter: 'Inter', space: 'Space Grotesk',
  dm: 'DM Sans', fraunces: 'Fraunces', jet: 'JetBrains Mono'
};
const TAB_NAMES: Record<string, string> = {
  swap: 'Token Swap', store: 'Merch', book: 'Book', cleanup: 'Wallet Manager',
  wishlist: 'Wishlist', defi: 'Savings', gacha: 'Gacha', mine: 'Mining',
  travel: 'Travel', games: 'Games', referrals: 'Referrals'
};

/** A wallet address as a creator should see it: enough of both ends to check. */
function shortWallet(w: string): string {
  return w.length > 12 ? w.slice(0, 6) + '…' + w.slice(-4) : w;
}

function hoursLine(h: Site['hours']): string {
  if (!h) return 'Not set — timed services offer no times until you do';
  const open = String(h.open).padStart(2, '0') + ':00';
  const close = String(h.close).padStart(2, '0') + ':00';
  const days = [...h.days].sort().map((d) => DAY_NAMES[d]).join(' ');
  return days + ' · ' + open + '–' + close + ' · ' + h.tz;
}

function servicesLine(list: Service[] | null): string {
  if (!list) return 'Loading…';
  const live = list.filter((s) => s.active);
  if (!live.length) return 'None yet — your Book page is empty';
  const prices = live.map((s) => Number(s.price || 0)).filter((p) => p > 0);
  const from = prices.length ? ' · from $' + Math.min(...prices).toLocaleString('en-US') : '';
  return live.length + (live.length === 1 ? ' on sale' : ' on sale') + from;
}

function merchLine(list: Product[] | null): string {
  if (!list) return 'Loading…';
  const live = list.filter((p) => p.active);
  if (!live.length) return 'None yet — your Merch page is empty';
  const gone = live.filter((p) => p.quantity !== null && p.quantity <= 0).length;
  return live.length + (live.length === 1 ? ' product' : ' products') +
    (gone ? ' · ' + gone + ' marked gone' : '');
}

function Row({ title, note, action }: { title: string; note: string; action?: React.ReactNode }) {
  return (
    <div className="cd-row">
      <div className="cd-t">
        <b>{title}</b>
        <span>{note}</span>
      </div>
      {action ?? <span className="cd-soon">Soon</span>}
    </div>
  );
}

export default function Dashboard({ active, onConnect }: { active: boolean; onConnect: () => Promise<void> }) {
  const { wallet, session } = useSiteState();
  const [sites, setSites] = useState<Site[] | null>(null);
  const [services, setServices] = useState<Record<string, Service[]>>({});
  const [products, setProducts] = useState<Record<string, Product[]>>({});
  const [error, setError] = useState('');

  const load = useCallback(() => {
    if (!session.token) return;
    setError('');
    getJson<{ sites: Site[] }>('/api/site/mine', session.token)
      .then((r) => {
        const list = r.sites || [];
        setSites(list);
        for (const s of list) {
          getJson<{ services: Service[] }>('/api/site/services?site=' + encodeURIComponent(s.slug), session.token)
            .then((x) => setServices((m) => ({ ...m, [s.slug]: x.services || [] })))
            .catch(() => setServices((m) => ({ ...m, [s.slug]: [] })));
          getJson<{ products: Product[] }>('/api/site/products?site=' + encodeURIComponent(s.slug), session.token)
            .then((x) => setProducts((m) => ({ ...m, [s.slug]: x.products || [] })))
            .catch(() => setProducts((m) => ({ ...m, [s.slug]: [] })));
        }
      })
      .catch((e: Error) => setError(e.message));
  }, [session.token]);

  useEffect(() => {
    if (active) load();
  }, [active, load]);

  const signInNow = async () => {
    if (!wallet.active || !wallet.pubkey) return onConnect();
    try {
      await signIn(wallet.active, wallet.pubkey);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <>
      <div className="bk-intro">
        <div className="bk-lead">Your dashboard</div>
        <p className="bk-sub">Everything about your site, in one place. Only the wallet that owns a site can see it.</p>
      </div>

      {!session.token && (
        <div className="sw-card cd-card">
          <div className="cd-note">
            {wallet.pubkey ? 'Sign in with the wallet that owns your site.' : 'Connect the wallet that owns your site.'}
          </div>
          <button type="button" className="cd-go" onClick={() => void signInNow()}>
            {wallet.pubkey ? 'Sign in' : 'Connect a wallet'}
          </button>
        </div>
      )}

      {error && <div className="sw-card cd-card"><div className="cd-note">{error}</div></div>}

      {session.token && sites && !sites.length && (
        <div className="sw-card cd-card cd-empty">
          <h3>No site here yet</h3>
          <p>
            This wallet does not own a site. If you have one, sign in with the wallet that
            owns it — the wallet you are paid at does not open this page.
          </p>
          <a className="cd-go" href="/launch.html">Launch a site</a>
        </div>
      )}

      {session.token && sites?.map((site) => {
        const tabs = [...(site.topTabs || []), ...(site.moreTabs || [])]
          .map((t) => TAB_NAMES[t] || t);
        const font = site.brand ? FONT_NAMES[site.brand.font] || site.brand.font : '';
        return (
          <section key={site.slug} className="cd-site">
            <div className="sw-card cd-card">
              <div className="cd-hd">
                <h3>Edit my site</h3>
                <span className="cd-mini">{site.domain || site.slug + '.solquicks.com'}</span>
              </div>

              <div className="cd-rows">
                <Row title="Services and prices" note={servicesLine(services[site.slug] ?? null)} />
                <Row title="Merch" note={merchLine(products[site.slug] ?? null)} />
                <Row title="Opening hours" note={hoursLine(site.hours)} />
                <Row
                  title="Colours and typeface"
                  note={site.brand
                    ? 'Your own kit · ' + font + (site.brand.pixel ? ' · pixel edges' : '')
                    : 'House colours — your own kit comes from your picture'}
                />
                <Row title="Pages in the menu" note={tabs.length ? tabs.join(', ') : 'None chosen'} />
              </div>
            </div>

            {/* The three wallets, apart from everything else, because only one
                of them can cost a creator their income if it is wrong. Named
                by what each one does rather than by its column, so nobody has
                to work out which is which. */}
            <div className="sw-card cd-card cd-wallets">
              <div className="cd-hd">
                <h3>Wallets</h3>
                <span className="cd-mini">each does one job</span>
              </div>

              <div className="cd-rows">
                <div className="cd-row">
                  <div className="cd-t">
                    <b>Signs in</b>
                    <span>Opens this page, edits the site, moderates your lists</span>
                    <code>{shortWallet(site.ownerWallet)}</code>
                  </div>
                  <span className="cd-soon">Soon</span>
                </div>

                <div className="cd-row">
                  <div className="cd-t">
                    <b>Gets paid</b>
                    <span>
                      {site.payoutWallet
                        ? 'Receives money only — it cannot open this page or change anything'
                        : 'Not set, so you are paid at the wallet you sign in with'}
                    </span>
                    <code>{shortWallet(site.payoutWallet || site.ownerWallet)}</code>
                  </div>
                  <span className="cd-soon">Soon</span>
                </div>

                <div className="cd-row">
                  <div className="cd-t">
                    <b>Backup</b>
                    <span>Not set up yet. Gets your site back if the signing-in wallet is ever lost</span>
                  </div>
                  <span className="cd-soon">Soon</span>
                </div>
              </div>

              {site.payoutChange && (
                <div className="cd-waiting">
                  <b>A change is waiting.</b> From{' '}
                  {new Date(site.payoutChange.effectiveAt).toLocaleString()} you will be paid at{' '}
                  <code>{site.payoutChange.to ? shortWallet(site.payoutChange.to) : 'the wallet you sign in with'}</code>.
                  Either wallet can stop it before then.
                </div>
              )}

              <p className="cd-warn">
                Changing where you are paid needs a signature from the new wallet as well as this
                one. Being signed in is not proof you still hold a wallet, so a stolen login can
                never move your income on its own.
              </p>
            </div>
          </section>
        );
      })}

      {session.token && sites?.length ? (
        <div className="sw-card cd-card cd-pending">
          <div className="cd-hd"><h3>Not here yet</h3></div>
          <p>
            <b>Earnings</b> and <b>Needs attention</b> come next. They are left out rather than
            shown empty, because an empty panel reads as “nothing happened” when the truth is that
            we are not yet counting. Your swap share is paid to you on-chain in the same
            transaction as the swap, so you are getting it — nothing records which site earned it
            yet, which is the piece being built.
          </p>
        </div>
      ) : null}
    </>
  );
}
