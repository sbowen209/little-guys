import { useSyncExternalStore } from 'react';

const watch = (tell) => { window.addEventListener('resize', tell); return () => window.removeEventListener('resize', tell); };
let size = { width: 0, height: 0 };
const measure = () => {
  const [width, height] = [window.innerWidth, window.innerHeight];
  if (width !== size.width || height !== size.height) size = { width, height };
  return size;
};
/** { width, height, isNarrow, isLow } of the window. */
export function useScreen() {
  const { width, height } = useSyncExternalStore(watch, measure);
  return { width, height, isNarrow: width < 700, isLow: height < 480 };
}
