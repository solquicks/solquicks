'use client';

import Cleanup from './Cleanup';
import Portfolio from './Portfolio';

/**
 * Portfolio and Cleanup are two halves of one job: seeing what a wallet holds,
 * and clearing out what it should not. They used to be two menu entries, which
 * meant going back to the menu to get from one to the other. Now they are one
 * entry with a switch.
 *
 * Each half keeps its own tab id, so `#portfolio` and `#cleanup` both still
 * land where they always did, and switching sides moves the address bar with
 * it rather than hiding which half is open.
 */
export default function WalletManager({
  side,
  both,
  active,
  onConnect,
  onSwitch,
}: {
  side: 'portfolio' | 'cleanup';
  /** Whether this site has both halves; a creator's site only has cleanup. */
  both: boolean;
  active: boolean;
  onConnect: () => Promise<void>;
  onSwitch: (tab: string) => void;
}) {
  return (
    <>
      {both ? (
        <div className="df-sides wm-switch">
          <button type="button" className={'df-side wm-portfolio' + (side === 'portfolio' ? ' on' : '')} onClick={() => onSwitch('portfolio')}>
            Portfolio
          </button>
          <button type="button" className={'df-side wm-cleanup' + (side === 'cleanup' ? ' on' : '')} onClick={() => onSwitch('cleanup')}>
            Cleanup
          </button>
        </div>
      ) : null}
      {side === 'portfolio' ? <Portfolio active={active} onConnect={onConnect} /> : <Cleanup onConnect={onConnect} />}
    </>
  );
}
