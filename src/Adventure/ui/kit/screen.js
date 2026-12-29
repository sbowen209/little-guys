import { useSyncExternalStore } from 'react';
import { isNarrowAt } from '../stage/layout.js';

const watch = (tell) => { window.addEventListener('resize', tell); return () => window.removeEventListener('resize', tell); };
let size = { width: 0, height: 0 };
const measure = () => {
  const [width, height] = [window.innerWidth, window.innerHeight];
  if (width !== size.width || height !== size.height) size = { width, height };
  return size;
};
/** { width, height, isNarrow, isLow } of the window. */
export function useScreen() {
  const { width, height } = useSyncExternalStore(watch, measure, measure);
  return { width, height, isNarrow: isNarrowAt(width, height), isLow: height < 480 };
}
