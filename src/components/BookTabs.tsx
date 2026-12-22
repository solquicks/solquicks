'use client';

/**
 * Book The Fox has two halves: Services (what can be booked, and paid for) and
 * Contact (where to find me). Each half keeps its own tab id, so `#book` and
 * the bare address still land where they always did.
 */
export default function BookTabs({ side, onSwitch }: { side: 'book' | 'links'; onSwitch: (tab: string) => void }) {
  return (
    <div className="df-sides bk-switch" role="group" aria-label="Book The Fox">
      <button type="button" className={'df-side' + (side === 'book' ? ' on' : '')} aria-pressed={side === 'book'} onClick={() => onSwitch('book')}>
        Services
      </button>
      <button type="button" className={'df-side' + (side === 'links' ? ' on' : '')} aria-pressed={side === 'links'} onClick={() => onSwitch('links')}>
        Contact
      </button>
    </div>
  );
}
