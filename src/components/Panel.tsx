'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';

/**
 * One tab's page. Every panel stays mounted (so what somebody typed survives
 * a tab switch, as on the old page) and the open one gets `active`. The
 * entrance animation is replayed on every switch.
 */
export default function Panel({ id, active, children }: { id: string; active: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    el.style.animation = 'none';
    void el.offsetHeight; // force reflow so the animation restarts
    el.style.animation = '';
  }, [active]);
  return (
    <div id={'panel-' + id} className={'panel' + (active ? ' active' : '')} ref={ref}>
      {children}
    </div>
  );
}
