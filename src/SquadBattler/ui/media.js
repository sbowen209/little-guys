/**
 * @file ui/media.js
 * @description Asks the browser about the screen. The stylesheets use the same conditions, so
 * keep them in step.
 */

import { useCallback, useSyncExternalStore } from 'react';

/** No room for a column beside the page: cards open in a sheet from the bottom instead. */
export const ONE_COLUMN = '(max-width: 880px)';
/** The formation board needs more room than that for its unit card. */
export const NO_RAIL = '(max-width: 1180px)';
/** A finger rather than a mouse: a phone or a tablet. Fights leave out what is costly to draw and hard to see there. */
export const TOUCH = '(pointer: coarse)';
/** A phone held upright, where a fight can be turned sideways. */
export const UPRIGHT_PHONE = '(pointer: coarse) and (max-width: 600px) and (max-aspect-ratio: 1/1)';

export const useMedia = (query) => useSyncExternalStore(
  useCallback((changed) => {
    const list = window.matchMedia(query);
    list.addEventListener('change', changed);
    return () => list.removeEventListener('change', changed);
  }, [query]),
  () => window.matchMedia(query).matches,
  // Drawn without a browser, as tools/draws.mjs of the Redux does.
  () => window.matchMedia(query).matches,
);
