'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  hoursLine, myProducts, myServices, mySites,
  type Product, type Service, type Site,
} from '@/lib/dashboard';
import { useSiteState } from '@/lib/store';
import { signIn } from '@/lib/wallet/signin';
import {
  BrandEditor, HoursEditor, IdentityEditor, MerchEditor, PagesEditor, ServicesEditor,
  type EditorProps,
} from './DashboardEditors';
import DashboardAttention from './DashboardAttention';
import DashboardEarnings from './DashboardEarnings';
import DashboardWallets from './DashboardWallets';

// A creator's own dashboard. Not in the menu: reached at #dashboard, and
// deliberately not linked anywhere until the earnings half exists and a
// creator can be emailed about their own bookings. The Worker checks the
// signed-in wallet owns the site, so hiding the page is convenience and never
// the lock.
//
// Part 3 of the approved design, "Edit my site", because it is the part with
// nothing behind it and the part a creator notices the absence of fastest.

const FONT_NAMES: Record<string, string> = {
  baloo: 'Baloo 2', nunito: 'Nunito', inter: 'Inter', space: 'Space Grotesk',
  dm: 'DM Sans', fraunces: 'Fraunces', jet: 'JetBrains Mono',
};
const TAB_NAMES: Record<string, string> = {
  swap: 'Token Swap', store: 'Merch', book: 'Book', cleanup: 'Wallet Manager',
  wishlist: 'Wishlist', defi: 'Savings', gacha: 'Gacha', mine: 'Mining',
  travel: 'Travel', games: 'Games', referrals: 'Referrals',
};

type Panel = 'identity' | 'services' | 'merch' | 'hours' | 'brand' | 'pages';
const EDITORS: Record<Panel, (p: EditorProps) => React.JSX.Element> = {
  identity: IdentityEditor, services: ServicesEditor, merch: MerchEditor,
  hours: HoursEditor, brand: BrandEditor, pages: PagesEditor,
};

function identityLine(s: Site): string {
  const bits = [s.handle || s.name];
  const n = (s.socials || []).length;
  bits.push(n ? n + (n === 1 ? ' link' : ' links') : 'no links yet');
  if (!s.avatar) bits.push('no picture');
  return bits.join(' · ');
}

function servicesLine(list: Service[] | null): string {
  if (!list) return 'Loading…';
  const live = list.filter((s) => s.active);
  if (!live.length) return 'None yet — your Book page is empty';
  const prices = live.map((s) => Number(s.price || 0)).filter((p) => p > 0);
  return live.length + ' on sale' + (prices.length ? ' · from $' + Math.min(...prices).toLocaleString('en-US') : '');
}

function merchLine(list: Product[] | null): string {
  if (!list) return 'Loading…';
  const live = list.filter((p) => p.active);
  if (!live.length) return 'None yet — your Merch page is empty';
  const gone = live.filter((p) => p.quantity !== null && p.quantity <= 0).length;
  return live.length + (live.length === 1 ? ' product' : ' products') + (gone ? ' · ' + gone + ' marked gone' : '');
}

function Row({ title, note, open, onEdit }:
  { title: string; note: string; open: boolean; onEdit: () => void }) {
  return (
    <div className="cd-row">
      <div className="cd-t"><b>{title}</b><span>{note}</span></div>
      <button type="button" className={'cd-small' + (open ? ' cd-on' : '')} onClick={onEdit}>
        {open ? 'Close' : 'Edit'}
      </button>
    </div>
  );
}

export default function Dashboard({ active, onConnect }: { active: boolean; onConnect: () => Promise<void> }) {
  const { wallet, session } = useSiteState();
  const [sites, setSites] = useState<Site[] | null>(null);
  const [services, setServices] = useState<Record<string, Service[]>>({});
  const [products, setProducts] = useState<Record<string, Product[]>>({});
  // Keyed by slug, so a creator with two sites can only have one form open at
  // a time on each and the pages never argue about which site they belong to.
  const [open, setOpen] = useState<Record<string, Panel | null>>({});
  const [error, setError] = useState('');

  const load = useCallback(() => {
    if (!session.token) return;
    const token = session.token;
    setError('');
    mySites(token)
      .then((r) => {
        const list = r.sites || [];
        setSites(list);
        for (const s of list) {
          myServices(token, s.slug)
            .then((x) => setServices((m) => ({ ...m, [s.slug]: x.services || [] })))
            .catch(() => setServices((m) => ({ ...m, [s.slug]: [] })));
          myProducts(token, s.slug)
            .then((x) => setProducts((m) => ({ ...m, [s.slug]: x.products || [] })))
            .catch(() => setProducts((m) => ({ ...m, [s.slug]: [] })));
        }
      })
      .catch((e: Error) => setError(e.message));
  }, [session.token]);

  useEffect(() => { if (active) load(); }, [active, load]);

  const signInNow = async () => {
    if (!wallet.active || !wallet.pubkey) return onConnect();
    try { await signIn(wallet.active, wallet.pubkey); }
    catch (e) { setError((e as Error).message); }
  };

  const token = session.token;

  return (
    <>
      <div className="bk-intro">
        <div className="bk-lead">Your dashboard</div>
        <p className="bk-sub">Everything about your site, in one place. Only the wallet that owns a site can see it.</p>
      </div>

      {!token && (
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

      {token && sites && !sites.length && (
        <div className="sw-card cd-card cd-empty">
          <h3>No site here yet</h3>
          <p>
            This wallet does not own a site. If you have one, sign in with the wallet that owns
            it — the wallet you are paid at does not open this page.
          </p>
          <a className="cd-go" href="/launch.html">Launch a site</a>
        </div>
      )}

      {token && sites && sites.length > 1 && (
        <p className="cd-many">You own {sites.length} sites. Each one below is its own.</p>
      )}

      {token && sites?.map((site) => {
        const tabs = [...(site.topTabs || []), ...(site.moreTabs || [])].map((t) => TAB_NAMES[t] || t);
        const font = site.brand ? FONT_NAMES[site.brand.font] || site.brand.font : '';
        const panel = open[site.slug] || null;
        const Editor = panel ? EDITORS[panel] : null;
        const show = (p: Panel) => setOpen({ ...open, [site.slug]: p });
        const close = () => setOpen({ ...open, [site.slug]: null });
        const rows: { key: Panel; title: string; note: string }[] = [
          { key: 'identity', title: 'Name and links', note: identityLine(site) },
          { key: 'services', title: 'Services and prices', note: servicesLine(services[site.slug] ?? null) },
          { key: 'merch', title: 'Merch', note: merchLine(products[site.slug] ?? null) },
          { key: 'hours', title: 'Opening hours', note: hoursLine(site.hours) },
          {
            key: 'brand',
            title: 'Colours and typeface',
            note: site.brand
              ? 'Your own kit · ' + font + (site.brand.pixel ? ' · pixel edges' : '')
              : 'House colours — your own kit comes from your picture',
          },
          { key: 'pages', title: 'Pages in the menu', note: tabs.length ? tabs.join(', ') : 'None chosen' },
        ];
        return (
          <section key={site.slug} className="cd-site">
            {/* Above the editors on purpose: what is waiting on a creator
                matters more than what they could change, and a task list
                below six rows of settings is a task list nobody reads. */}
            {/* Earnings first: the question a creator opens this page with
                is how much they made. What is waiting on them comes next. */}
            <DashboardEarnings token={token} site={site} />

            <DashboardAttention token={token} site={site} onChanged={load} />

            <div className="sw-card cd-card">
              <div className="cd-hd">
                {/* The name as well as the address, because a creator with two
                    sites sees this heading twice and the domain alone is not
                    what they call them. */}
                <h3>Edit {site.name}</h3>
                <span className="cd-mini">{site.domain || site.slug + '.solquicks.com'}</span>
              </div>

              {/* Each form opens directly under the row whose button opened it.
                  Collected at the foot of the card instead, a tap near the
                  bottom of a phone screen puts the form off-screen and looks
                  like nothing happened. */}
              <div className="cd-rows">
                {rows.map(({ key, title, note }) => (
                  <div key={key}>
                    <Row
                      title={title}
                      note={note}
                      open={panel === key}
                      onEdit={() => (panel === key ? close() : show(key))}
                    />
                    {panel === key && Editor && (
                      <Editor token={token} site={site} onSaved={load} onClose={close} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <DashboardWallets token={token} site={site} onSaved={load} onConnect={onConnect} />
          </section>
        );
      })}

      {token && sites?.length ? (
        <div className="sw-card cd-card cd-pending">
          <div className="cd-hd"><h3>Not here yet</h3></div>
          <p>
            Earnings and new orders are coming next. Your swap fees are already paid straight to
            your wallet.
          </p>
        </div>
      ) : null}
    </>
  );
}
