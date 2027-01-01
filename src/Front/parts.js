/** When a part of the game cannot be loaded. Each browser says it in its own words, and Vite has some for a stylesheet. */
const SAYS = /dynamically imported module|Importing a module script failed|Unable to preload CSS|ChunkLoadError/i;
export const isMissingPart = (error) => SAYS.test(String(error?.message ?? error));

const KEY = 'front_reloaded_v1';
/** Loading again helps once. If the part is still missing right after that, somebody has to hear about it. */
const AGAIN = 60_000;
export function mayReload(now, storage = globalThis.sessionStorage) {
  try {
    if (now - Number(storage.getItem(KEY) ?? 0) < AGAIN) return false;
    storage.setItem(KEY, String(now));
    return true;
  } catch { return false; }
}
