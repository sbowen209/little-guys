/**
 * @file address.js
 * @description The game lives at darkstalkers.pages.dev since 1 January 2027, and before that on GitHub Pages. A browser keeps saves for each address apart, so
 * whoever played at the old one brings theirs over once, by hand (Move.jsx). This file says where we are, and what may move.
 *
 * The new address shows what is on GitHub Pages (hosting/darkstalkers.pages.dev/_worker.js), so both run the same build. The two can be set to others to try it out.
 */
export const NEW = import.meta.env?.VITE_NEW_ORIGIN ?? 'https://darkstalkers.pages.dev';
export const OLD = import.meta.env?.VITE_OLD_ORIGIN ?? 'https://sbowen209.github.io';
/** The page at the old address that hands the saves over. The same build is there, so this is where it would be. */
export const HANDOVER = '#hand-over';
export const handoverPage = () => `${OLD}${import.meta.env.BASE_URL}${HANDOVER}`;

/** 'new', 'old', or null for anywhere else, such as while building. */
export const whereIs = (origin) => (origin === NEW ? 'new' : origin === OLD ? 'old' : null);

/** What the games keep. The old address has other pages too that are none of our business. */
const OURS = /^(adventure_|squad_battler_|swamp_redux_|racing_|gpb_|gil-sheet-)|^(runes_v1|playerProfiles|raceHistory)$/;
export const isOurs = (key) => OURS.test(key);
/** Kept at the new address once somebody has answered. */
export const MOVED = 'front_moved_v1';
/** A browser that keeps nothing is not asked: it could not take anything in. */
export const hasMoved = () => { try { return localStorage.getItem(MOVED) !== null; } catch { return true; } };

/** Everything of ours in this storage, as { key: text }. */
export const collect = (storage) => Object.fromEntries(Object.keys(storage).filter(isOurs).map((key) => [key, storage.getItem(key)]));

/** Fights to watch again are by far the largest, and the least missed when there is no room. */
const isRecording = (key) => key.startsWith('squad_battler_fight_') && key !== 'squad_battler_fight_view';
/**
 * Puts what came over in this storage. What is here already stays as it is, and so does everything at the old address. Returns how many came, how many were
 * here already, and how many did not fit.
 */
export function takeIn(storage, items) {
  const came = { taken: 0, kept: 0, left: 0 };
  const list = Object.entries(items && typeof items === 'object' ? items : {}).filter(([key, text]) => isOurs(key) && typeof text === 'string');
  for (const [key, text] of list.sort(([a], [b]) => isRecording(a) - isRecording(b))) {
    if (storage.getItem(key) !== null) { came.kept += 1; continue; }
    try { storage.setItem(key, text); came.taken += 1; } catch { came.left += 1; }
  }
  return came;
}

/* ── WITHOUT A SECOND WINDOW ─────────────────────────────────────── */

/**
 * Some browsers open the old address in the same tab, or not at all as a window. Then it all goes along in the address, behind the #, which no server ever sees.
 * There is no room for recorded fights in it, so those are only counted.
 */
const BROUGHT = '#brought=';
export const isBrought = (hash) => hash.startsWith(BROUGHT);
const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

export async function packed(items) {
  const entries = Object.entries(items);
  const small = entries.filter(([key]) => !isRecording(key));
  const bytes = await through(new TextEncoder().encode(JSON.stringify({ items: Object.fromEntries(small), left: entries.length - small.length })), new CompressionStream('gzip'));
  let text = '';
  for (const byte of bytes) text += String.fromCharCode(byte);
  return `${BROUGHT}${btoa(text).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')}`;
}
/** { items, left }, or null when it cannot be read. */
export async function unpacked(hash) {
  try {
    const bytes = Uint8Array.from(atob(hash.slice(BROUGHT.length).replaceAll('-', '+').replaceAll('_', '/')), (char) => char.charCodeAt(0));
    const { items, left } = JSON.parse(new TextDecoder().decode(await through(bytes, new DecompressionStream('gzip'))));
    return { items, left: Number(left) || 0 };
  } catch { return null; }
}
