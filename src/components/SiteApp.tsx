'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { restoreSession } from '@/lib/api';
import { inviteFromUrl } from '@/lib/invite';
import { loadCreator } from '@/lib/site';
import { useSiteState } from '@/lib/store';
import { TABS, hashFor, tabDef, tabForHash, type TabDef } from '@/lib/tabs';
import { onrampReturn } from '@/lib/onramp';
import { disconnect, restoreWallet, short } from '@/lib/wallet/wallet';
import { Footer, PoweredBadge, Soon, SponsorSlot, TabHead } from './Chrome';
import Checkout from './Checkout';
import Community from './Community';
import Contact from './Contact';
import FoxPoints from './FoxPoints';
import Book from './Book';
import BookTabs from './BookTabs';
import Savings from './Savings';
import Swap from './Swap';
import type { PointsHold } from './Store';
import Games from './Games';
import Home from './Home';
import Account from './Account';
import Wishlist from './Wishlist';
import Moon from './Moon';
import Referrals from './Referrals';
import CreatorShop from './CreatorShop';
import Store from './Store';
import Nav from './Nav';
import Panel from './Panel';
import Particles from './Particles';
import WalletManager from './WalletManager';
import Profile from './Profile';
import Approvals from './Approvals';
import Revenue from './Revenue';
import Dashboard from './Dashboard';
import TokenCheck from './TokenCheck';
import WalletModal from './WalletModal';

// The whole single-page site: nav, sponsor slot, profile, one panel per tab,
// footer and badge. Tabs are chosen by the URL hash exactly as before
// (/#swap, /#savings …), so every link already shared keeps working.

/** Read once at load: a shared swap link (?swap=SOL-BONK&amount=) opens the Swap tab. */
function hasSwapLink(): boolean {
  try {
    const p = new URLSearchParams(window.location.search);
    const parts = String(p.get('swap') || '').split('-');
    return parts.length === 2 && parts.every((x) => /^[A-Za-z0-9]{1,44}$/.test(x));
  } catch {
    return false;
  }
}

let started = false; // session/wallet restore runs once, even under React StrictMode

export default function SiteApp() {
  const { creator, noSite, siteFailed, wallet } = useSiteState();
  const [active, setActive] = useState('links');
  // Somebody asked for the contact details, not the front page: it opens with the card turned over.
  const [contact, setContact] = useState(false);
  const [modal, setModal] = useState(false);
  // Anything waiting on the connect sheet (paying with a wallet) carries on once it closes.
  const modalWaiters = useRef<(() => void)[]>([]);
  const connectAndWait = useCallback(
    () =>
      new Promise<void>((resolve) => {
        modalWaiters.current.push(resolve);
        setModal(true);
      }),
    [],
  );
  const closeModal = useCallback(() => {
    setModal(false);
    const waiting = modalWaiters.current.splice(0);
    waiting.forEach((r) => r());
  }, []);

  // Which tabs this site offers: all of them here, the creator's choice on theirs.
  const { quickTabs, menuTabs, available } = useMemo(() => {
    if (!creator) {
      return {
        quickTabs: TABS.filter((t) => t.quick).map((t) => t.tab as string),
        // The front page is this site's own `links` tab, so the menu lists it as Home.
        menuTabs: TABS.filter((t) => !t.quick && (!t.hidden || t.tab === 'links'))
          .map((t) => (t.tab === 'links' ? { ...t, name: 'Home', note: 'Back to the front page' } : t)),
        available: new Set<string>(TABS.filter((t) => t.tab !== 'community').map((t) => t.tab)),
      };
    }
    const keep = [...creator.topTabs, ...creator.moreTabs, ...(creator.community ? ['community'] : [])];
    return {
      quickTabs: creator.topTabs,
      // Cleanup is listed under Wallet Manager here, but a creator can only
      // pick cleanup, so on their site it has to list itself.
      menuTabs: TABS.filter((t) => !t.quick && (!t.hidden || t.tab === 'cleanup' || t.tab === 'links' || t.tab === 'community') && (t.tab === 'links' || keep.includes(t.tab))) as TabDef[],
      available: new Set<string>(['links', ...keep]),
    };
  }, [creator]);

  const switchTab = useCallback((tab: string) => {
    if (tab !== 'links') setContact(false);
    setActive(tab);
    // Remember the tab so a refresh lands where you were, and a tab can be linked to.
    try {
      window.history.replaceState(null, '', tab === 'links' ? window.location.pathname : '#' + hashFor(tab));
    } catch {
      /* ignore */
    }
  }, []);

  // Restore the tab from the address on load, and follow hash changes.
  useEffect(() => {
    const back = onrampReturn();
    if (back) {
      setActive(tabForHash(back.back));
    } else if (hasSwapLink()) {
      setActive('swap');
    } else {
      const name = window.location.hash.replace('#', '');
      const tab = name && tabForHash(name);
      if (tab && tabDef(tab)) setActive(tab);
      setContact(name === 'contact');
    }
    const onHash = () => {
      setContact(window.location.hash === '#contact');
      const tab = tabForHash(window.location.hash.replace('#', '') || 'links');
      if (tabDef(tab)) setActive(tab);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // A page nobody put on this creator's site is not reachable by its address either.
  useEffect(() => {
    // Not judged until we know whose site this is, or a link straight to a
    // page only creators have would lose its place while that loads.
    if (!available.has(active) && creator !== undefined) setActive('links');
  }, [available, active]);

  useEffect(() => {
    if (started) return;
    started = true;
    inviteFromUrl();
    void loadCreator();
    restoreSession();
    void restoreWallet();
  }, []);

  // Not connected, the chip connects. Connected, it opens its own menu in the
  // nav and this is never reached - so there is no confirm here any more: the
  // member picked "Log out" by name, which is the confirmation.
  const onWalletClick = () => {
    if (!wallet.pubkey) setModal(true);
  };

  // A Fox Points top-up is paid on the Book tab's payment screen.
  const [pointsHold, setPointsHold] = useState<PointsHold | null>(null);
  const buyPoints = useCallback(
    (d: PointsHold) => {
      setPointsHold(d);
      switchTab('book');
    },
    [switchTab],
  );

  // solquicks.com's own front page. A creator's site keeps the profile and links.
  const own = !creator;
  const home = active === 'links' && own;
  const openFromHome = (tab: string) => {
    switchTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <>
      <Particles />
      <div className={'container' + (own ? ' fx' : '')}>
        <Nav
          own={own} active={active} menuTabs={menuTabs} quickTabs={quickTabs} onSwitch={switchTab}
          onWalletClick={onWalletClick}
          onProfile={() => switchTab('account')}
          onLogout={disconnect}
        />
        {/* Not on the dashboard. A creator looking at their own takings should
            not be sold our advertising space above them -- and the profile
            header below it belongs to the site, not to the person editing it. */}
        {active !== 'dashboard' && <SponsorSlot own={own} onBook={() => switchTab('book')} />}
        {active !== 'dashboard' && !own && <Profile collapsed={active !== 'links'} creator={creator} />}
        {own && !home && <TabHead name={tabDef(active)?.name || ''} partners={tabDef(active)?.partners} />}
        {!own && <div className="divider"></div>}

        {TABS.filter((t) => available.has(t.tab)).map((t) => (
          <Panel key={t.tab} id={t.tab} active={active === t.tab}>
            {t.tab === 'links' ? (
              creator ? <Contact creator={creator} /> : active === 'links' && <Home onOpen={openFromHome} contact={contact} />
            ) : t.tab === 'leaderboard' ? (
              <FoxPoints />
            ) : t.tab === 'store' ? (
              creator ? <CreatorShop creator={creator} />
                : <Store active={active === 'store'} onConnect={connectAndWait} onBuyPoints={buyPoints} />
            ) : t.tab === 'referrals' ? (
              <Referrals active={active === 'referrals'} />
            ) : t.tab === 'games' ? (
              <Games />
            ) : t.tab === 'book' ? (
              <>
                {!creator && <BookTabs side="book" onSwitch={(tab) => { setContact(tab === 'links'); switchTab(tab); }} />}
                <Book
                  active={active === 'book'}
                  onConnect={connectAndWait}
                  incoming={pointsHold}
                  onIncomingTaken={() => setPointsHold(null)}
                  onSwitch={switchTab}
                />
              </>
            ) : t.tab === 'swap' ? (
              <Swap active={active === 'swap'} onConnect={connectAndWait} />
            ) : t.tab === 'defi' ? (
              <Savings active={active === 'defi'} onConnect={() => setModal(true)} />
            ) : t.tab === 'cleanup' || t.tab === 'portfolio' ? (
              <WalletManager
                side={t.tab}
                both={available.has('portfolio') && available.has('cleanup')}
                active={active === t.tab}
                onConnect={connectAndWait}
                onSwitch={switchTab}
              />
            ) : t.tab === 'check' ? (
              <TokenCheck />
            ) : t.tab === 'revenue' ? (
              <Revenue active={active === 'revenue'} onConnect={connectAndWait} />
            ) : t.tab === 'approvals' ? (
              <Approvals active={active === 'approvals'} onConnect={connectAndWait} />
            ) : t.tab === 'checkout' ? (
              <Checkout active={active === 'checkout'} onConnect={connectAndWait} />
            ) : t.tab === 'community' ? (
              <Community active={active === 'community'} onConnect={connectAndWait} />
            ) : t.tab === 'dashboard' ? (
              <Dashboard active={active === 'dashboard'} onConnect={connectAndWait} />
            ) : t.tab === 'account' ? (
              <Account active={active === 'account'} onConnect={connectAndWait} onSwitch={switchTab} />
            ) : t.tab === 'wishlist' ? (
              <Wishlist active={active === 'wishlist'} onConnect={connectAndWait} />
            ) : t.tab === 'moon' ? (
              <Moon active={active === 'moon'} onConnect={() => setModal(true)} onSwitch={switchTab} />
            ) : t.soon ? (
              <Soon lead={t.soon.lead} what={t.soon.what} partners={t.partners} />
            ) : (
              // Placeholder until this feature is migrated (Step 3). Only on the preview branch.
              <Soon tag="Moving over" lead={t.name} what="This part of the site is being moved to the new version. It works as before on solquicks.com." />
            )}
          </Panel>
        ))}

        <Footer />
        {/* Off the dashboard, like the ad banner above it. The badge is how
            the next creator finds us, and the only person who can open this
            page is a creator who has already found us -- meanwhile it floats
            over the Change button beside "Gets paid" on a phone. On the
            community page it would float over the button that burns tokens,
            and at the checkout over the one that pays. */}
        {active !== 'dashboard' && active !== 'community' && active !== 'checkout' && !home && <PoweredBadge />}
      </div>

      {noSite && (
        <div
          id="no-site"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999,
            background: 'var(--bg)',
            display: 'grid',
            placeItems: 'center',
            padding: 20,
            overflow: 'auto',
          }}
        >
          <div className="soon">
            <div className="soon-tag">{siteFailed ? 'Not loading' : 'Nothing here yet'}</div>
            <div className="soon-lead">
              {siteFailed ? "This site can't load right now" : 'No site at this address'}
            </div>
            <p className="soon-what">
              {siteFailed ? (
                'Something went wrong reaching it. Try again in a moment.'
              ) : (
                <>
                  This name has not been claimed.{' '}
                  <a href="https://solquicks.com/launch.html">Launch your own website</a>.
                </>
              )}
            </p>
          </div>
        </div>
      )}

      {modal && <WalletModal onClose={closeModal} />}
    </>
  );
}
