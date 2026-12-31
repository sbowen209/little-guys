/**
 * @file rules/match.js
 * @description Which runewords our runes make, what is missing, and what a row of runes is or can become. `owned` is { El: 1, ... }.
 */
import { RUNEWORDS, WORD } from '../data/runewords.js';

/** { Jah: 3, ... } from a list of runes. */
export const countOf = (runes) => runes.reduce((all, rune) => ({ ...all, [rune]: (all[rune] ?? 0) + 1 }), {});

/** For each rune in the row, whether we have it. With one Um, the second Um of Bone is not ours. */
export function haveEach(runes, owned) {
  const left = { ...owned };
  return runes.map((rune) => { const has = (left[rune] ?? 0) > 0; if (has) left[rune] -= 1; return has; });
}

/** The runes we lack for this row, one entry for each. */
export const missing = (runes, owned) => { const has = haveEach(runes, owned); return runes.filter((_, i) => !has[i]); };

/** What all targets need together, so that a rune two of them use counts twice. */
export const needed = (targets) => countOf(targets.flatMap((name) => WORD[name]?.runes ?? []));

/** The targets that could no longer be made from what we own now, if this runeword took its runes: [{ rune, targets }]. */
export function takesFrom(word, owned, targets) {
  if (targets.includes(word.name)) return [];
  const need = needed(targets);
  return Object.entries(countOf(word.runes))
    .filter(([rune, n]) => need[rune] && owned[rune] && owned[rune] - n < need[rune])
    .map(([rune]) => ({ rune, targets: targets.filter((name) => WORD[name].runes.includes(rune)) }));
}

const starts = (long, short) => short.every((rune, i) => long[i] === rune);
const sorted = (runes) => [...runes].sort().join(' ');

/**
 * What a row of runes is: `made`, runewords it is exactly. `next`, longer ones that start like it. `mixed`, those with the same runes in another order.
 * Two runewords can have the same runes: Hysteria in armor is Mania in a weapon.
 */
export function readRow(row) {
  if (!row.length) return { made: [], next: [], mixed: [] };
  const same = RUNEWORDS.filter((word) => sorted(word.runes) === sorted(row));
  return {
    made: same.filter((word) => starts(word.runes, row)),
    mixed: same.filter((word) => !starts(word.runes, row)),
    next: RUNEWORDS.filter((word) => word.runes.length > row.length && starts(word.runes, row)),
  };
}
