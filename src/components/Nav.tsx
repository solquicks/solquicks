'use client';

import { useEffect, useRef, useState } from 'react';
import { sortedMenu, tabDef, tabName, type TabDef } from '@/lib/tabs';
import { short } from '@/lib/wallet/wallet';
import { signedIn } from '@/lib/profile';
import { useSiteState } from '@/lib/store';

// The top bar: the menu trigger (named after the open tab), the quick buttons
// for the three tabs that earn the money, the wallet chip, and the dropdown
// menu. Same markup and class names as the old page so its CSS applies as-is.

function CleanupIcon() {
  return (
    <svg className="nav-svg" viewBox="0 0 24 24">
      <path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5" />
      <path d="M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.784 1.784 0 0 0 0-1.775l-1.226-2.12" />
      <path d="m14 16-3 3 3 3" />
      <path d="M8.293 13.596 7.196 9.5 3.1 10.598" />
      <path d="m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.784 1.784 0 0 1 1.546.888l3.943 6.843" />
      <path d="m13.378 9.633 4.096 1.098 1.097-4.096" />
    </svg>
  );
}

export interface NavProps {
  active: string;
  /** Tabs offered on this site (all of them on solquicks; a creator's chosen set otherwise). */
  menuTabs: TabDef[];
  /** This site's own pages: the header names the tab, so the menu button just says Menu. */
  own?: boolean;
  /** Tabs in the bar. */
  quickTabs: string[];
  onSwitch: (tab: string) => void;
  onWalletClick: () => void;
  /** Open the signed-in member's own page. */
  onProfile: () => void;
  /** Sign out. Asked for by name in the menu, so it needs no second confirmation. */
  onLogout: () => void;
}

export default function Nav({ own, active, menuTabs, quickTabs, onSwitch, onWalletClick, onProfile, onLogout }: NavProps) {
  const [open, setOpen] = useState(false);
  // The wallet chip's own little menu. Connected, the chip opens this rather
  // than disconnecting on the spot: losing your session to a stray click on
  // the thing that shows your address was never the point of that button.
  const [walletOpen, setWalletOpen] = useState(false);
  const [scrolls, setScrolls] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { wallet, session } = useSiteState();
  // Signed in by wallet, or by email with no wallet at all. `session.token` is
  // read from the store so this re-renders when somebody signs in; signedIn()
  // additionally covers a session restored from storage on the first render.
  const member = !!(wallet.pubkey || session.token || signedIn());

  // Click outside or Escape closes the menu (Escape returns focus to the trigger).
  useEffect(() => {
    const onClick = (ev: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(ev.target as Node)) { setOpen(false); setWalletOpen(false); }
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return;
      if (walletOpen) setWalletOpen(false);
      if (open) { setOpen(false); triggerRef.current?.focus(); }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, walletOpen]);

  // Whether the menu scrolls depends on entries and window height, so it is measured on opening.
  useEffect(() => {
    const m = menuRef.current;
    if (open && m) setScrolls(m.scrollHeight > m.clientHeight + 2);
  }, [open]);

  const pick = (tab: string) => { setOpen(false); setWalletOpen(false); onSwitch(tab); };
  // The trigger takes the text of whichever control offers the tab: the bar
  // button's own text ("Book The Fox") or the menu row's name.
  const current = tabDef(active);
  const quickText = (tab: string) => {
    const l = tabDef(tab)?.quickLabel;
    return l ? (l.pre || '') + l.short + (l.long || '') : tabName(tab);
  };
  const currentLabel = own ? 'Menu' : quickTabs.includes(active) ? quickText(active) : current ? current.name : '';

  return (
    <nav className="nav" ref={navRef}>
      <button
        className="nav-trigger" id="nav-trigger" ref={triggerRef}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="true" aria-expanded={open} aria-controls="nav-menu"
      >
        <span className="nav-burger" aria-hidden="true"><i></i><i></i><i></i></span>
        {!own && <span className="sr-only">Menu: </span>}
        <span className="nav-current" id="nav-current">{currentLabel}</span>
        <svg className="nav-caret" width="10" height="6" viewBox="0 0 10 6" aria-hidden="true">
          <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      </button>
      <div className="nav-quick" id="nav-quick">
        {quickTabs.map((tab) => {
          const def = tabDef(tab);
          const label = def?.quickLabel;
          return (
            <button key={tab} className={'nav-quick-btn' + (active === tab ? ' active' : '')} data-tab={tab} onClick={() => pick(tab)}>
              {label?.pre && <span className="nav-long">{label.pre}</span>}
              {label ? label.short : tabName(tab)}
              {label?.long && <span className="nav-long">{label.long}</span>}
            </button>
          );
        })}
      </div>
      <div className="wallet-wrap">
        <button
          className={'wallet-chip' + (member ? ' connected' : '')} id="wallet-chip"
          onClick={() => (member ? setWalletOpen((o) => !o) : onWalletClick())}
          aria-haspopup={member ? 'true' : undefined}
          aria-expanded={member ? walletOpen : undefined}
          aria-controls={member ? 'wallet-menu' : undefined}
          title={wallet.pubkey ? wallet.pubkey : member ? 'Your profile' : 'Log in'}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <rect x="2" y="7" width="20" height="14" rx="2" />
            <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
          </svg>
          {/* "Log in" rather than "Connect": you can join with an email, and a
              wallet is not what most people are being asked for. */}
          <span id="wallet-chip-label">
            {wallet.pubkey ? short(wallet.pubkey) : member ? 'Account' : 'Log in'}
          </span>
        </button>
        <div className="wallet-menu" id="wallet-menu" role="menu" hidden={!walletOpen}>
          {/* A member who joined with an email has no wallet yet. The chip
              opens this menu for them, so adding one has to live here or
              there is no way to do it at all. */}
          {!wallet.pubkey && (
            <button type="button" className="wallet-item" role="menuitem" id="wallet-connect"
              onClick={() => { setWalletOpen(false); onWalletClick(); }}>
              Connect a wallet
            </button>
          )}
          <button type="button" className="wallet-item" role="menuitem" id="wallet-profile"
            onClick={() => { setWalletOpen(false); onProfile(); }}>
            Profile
          </button>
          <button type="button" className="wallet-item danger" role="menuitem" id="wallet-logout"
            onClick={() => { setWalletOpen(false); onLogout(); }}>
            Log out
          </button>
        </div>
      </div>

      <div className={'nav-menu' + (scrolls ? ' scrolls' : '')} id="nav-menu" role="menu" hidden={!open} ref={menuRef}>
        {sortedMenu(menuTabs).map((t) => (
          <button key={t.tab} className={'nav-item' + (active === t.tab ? ' active' : '')} role="menuitem" data-tab={t.tab} id={t.tab === 'referrals' ? 'nav-referrals' : undefined} onClick={() => pick(t.tab)}>
            <span className="nav-item-icon" aria-hidden="true">{t.icon === 'svg:cleanup' ? <CleanupIcon /> : t.icon}</span>
            <span>
              <span className="nav-item-name">{t.name}</span>
              <span className="nav-item-note">{t.note}</span>
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
