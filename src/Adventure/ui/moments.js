/**
 * @file ui/moments.js
 * @description What you see between a choice and its result, as a list of moments with their times. No React, so it can be tested.
 * The rules have decided already: a moment only plays towards what they said.
 *
 *   moment = { kind, ms, commit?, ...what it shows }     with `commit`, the page shows the new run from the start of this moment
 *     throw    { what, quick }            the coin
 *     stalk    { place, enemies, pick }   the light jumps along the three who live here, and one steps forward
 *     plunge   { place }                  the ground cracks, and down into the cave
 *     seek     { what, pick }             six gems round the badge, and one stays lit
 *     scene    { scene }                  a piece of a round, see scenes.js
 *     surface  { }                        back up, onto the map
 *     cross    { place }                  a red X over whoever was beaten
 *     slam     { how }                    CLEAR or FULL CLEAR
 *     paths    { from, options, pick }    where to? The light jumps, and one stays lit
 *     chest    { items }                  the black chest at the top opens
 *     flight   { from, to, options }          the camera pulls back, the hero crosses over, and it dives in again
 */

import { FIGHTS, ZONES } from '../data/swamp.js';
import { TEMPLE } from '../rules/run.js';
import { scenesFor } from './scenes.js';
import { THROW_MS } from './stage/throw.js';

export const TIMES = { stalk: 1000, plunge: 850, seek: 950, surface: 750, cross: 760, slam: 640, paths: 1150, flight: 1450, chest: 3000 };
/** From the third roll in a zone on, the coin goes a third faster. */
const PATIENCE = 2;

export const placeOf = (run) => (!run || run.level === 0 || run.end === 'home' ? 'start' : run.level >= TEMPLE ? 'goal' : `${run.level}${run.zone}`);

export function momentsFor(choice, beats, before, next) {
  const add = (kind, more = {}, ms = TIMES[kind]) => ({ kind, ms, ...more });
  const from = placeOf(before);
  const slam = next.clear && !before.clear ? [add('slam', { how: next.clear, commit: true })] : [];

  if (choice === 'attack') {
    const list = scenesFor(beats, before.fight).map((scene) => add('scene', { scene }, scene.ms));
    if (next.fight) return list;
    list.push(add('surface', { commit: true, lost: next.end === 'lost' }));
    if (next.end !== 'lost') list.push(add('cross', { place: from }), ...slam);
    return list;
  }
  if (choice === 'roll') {
    const { what } = beats.find(({ type }) => type === 'land');
    const quick = before.done.length >= PATIENCE;
    const list = [add('throw', { what, quick }, Math.round(THROW_MS * (quick ? 0.7 : 1)))];
    const met = beats.find(({ type }) => type === 'meet');
    if (met) {
      const enemies = FIGHTS[from].map(({ name }) => name);
      list.push(add('stalk', { place: from, enemies, pick: Math.max(0, enemies.indexOf(met.enemy)) }), add('plunge', { place: from }));
    }
    const found = beats.find(({ type }) => type === 'find');
    if (found) list.push(add('seek', { what, pick: found.pick - 1 }));
    return [...list, ...slam];
  }
  if (choice === 'home') return [add('flight', { from, to: 'start', options: ['start'] }, TIMES.flight * 1.25)];
  const to = placeOf(next);
  const options = next.level === TEMPLE ? ['goal'] : ZONES.map((zone) => `${next.level}${zone}`).filter((id) => !before.seen.includes(id));
  return [...(options.length > 1 ? [add('paths', { from, options, pick: options.indexOf(to) })] : []), add('flight', { from, to, options }), ...(to === 'goal' ? [add('chest', { items: beats.filter(({ type }) => type === 'loot').map(({ item }) => item), commit: true })] : [])];
}
