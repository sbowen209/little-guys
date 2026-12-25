/**
 * @file codex/recording.js
 * @description A fight's beats, packed small enough to keep: about 9 KB of text instead of
 * 200. The beats themselves are kept, not just the seed, so an old fight still plays the way
 * it went after pets are rebalanced.
 */

import { SHAPES } from '../rules/grid.js';
import { unitDef } from '../rules/simulate.js';
import { STATUSES } from '../data/statuses.js';

const through = (data, stream) => new Response(new Blob([data]).stream().pipeThrough(stream));

export const pack = async (beats) => {
  const bytes = new Uint8Array(await through(JSON.stringify(beats), new CompressionStream('gzip')).arrayBuffer());
  let text = '';
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text);
};

/** The screen can only draw pets, statuses and shapes that are still in the game. */
const isPlayable = (beats) => Array.isArray(beats) && beats.length > 0 && beats.every(({ units, hits, move }) =>
  Array.isArray(hits) && units.every((u) => unitDef(u.id) && Object.keys(u.status).every((key) => Object.hasOwn(STATUSES, key)))
  && (!move || Object.hasOwn(SHAPES, move.shape)));

/** The beats again, or null when they cannot be read or no longer be shown. */
export const unpack = async (text) => {
  try {
    const bytes = Uint8Array.from(atob(text), (char) => char.charCodeAt(0));
    const beats = await through(bytes, new DecompressionStream('gzip')).json();
    return isPlayable(beats) ? beats : null;
  } catch {
    return null;
  }
};
