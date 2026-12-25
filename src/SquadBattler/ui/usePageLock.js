/**
 * @file ui/usePageLock.js
 * @description Keeps the page from scrolling behind a sheet or a fight. A fight also has to
 * cover the navigation, so it marks the page it is in. Classes rather than :has() in the
 * stylesheets, which would have the browser look over the whole page on every beat.
 */

import { useLayoutEffect } from 'react';

let locks = 0;

/** `fight` is a ref to the fight, when it is one that locks. */
export function usePageLock(fight) {
  useLayoutEffect(() => {
    const root = fight?.current.closest('.sq-root');
    const { classList, scrollHeight, clientHeight } = document.documentElement;
    // A page that loses its scroll bar would shift a little behind a sheet, so its place is kept.
    if (!locks && !fight && scrollHeight > clientHeight) classList.add('sq-gutter');
    locks += 1;
    classList.add('sq-locked');
    root?.classList.add('has-fight');
    return () => {
      locks -= 1;
      if (!locks) classList.remove('sq-locked', 'sq-gutter');
      root?.classList.remove('has-fight');
    };
  }, [fight]);
}
