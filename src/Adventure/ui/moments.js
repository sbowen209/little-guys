/**
 * @file ui/moments.js
 * @description What you see between a choice and its result, as a list of moments with their times. No React, so it can be tested.
 * The rules have decided already: a moment only plays towards what they said.
 *
 *   moment = { kind, ms, now?, commit?, over?, ...what it shows }
 *            `now` is { hearts, power, place } at this moment. With `commit`, the page shows the new run from its start
 *            `over` is the special badge that lies where the coin came down, from its `claim` until something else needs that spot, or until the end
 *     throw    { slot, slots, quick }     the coin. Its sides are what the three rolls of this zone are
 *     stalk    { place, enemies, pick }   the light jumps along the three who live here, and one steps forward
 *     plunge   { place, bare }            the ground cracks, and down into the cave. `bare` without the badge
 *     seek     { what, pick }             six gems round the badge, and one stays lit
 *     reveal   { find }                   what it is comes out of the badge
 *     event    { beat }                   one thing that happens to you, see EVENTS
 *     stamp    { id }                     the special badge of a zone comes down in its corner
 *     claim    { id, what }               its kind was rolled: it rises from its corner and slams down over the coin
 *     scene    { scene }                  a piece of a round, see scenes.js
 *     surface  { lost }                   back up, onto the map
 *     cross    { place }                  a red X over whoever was beaten
 *     slam     { how }                    CLEAR or FULL CLEAR
 *     paths    { from, options, pick }    where to? The light jumps, and one stays lit
 *     flight   { from, to, options }      the camera pulls back, the hero crosses over, and it dives in again
 *     chest    { items }                  the black chest at the top opens
 */

import { BADGES } from '../data/badges.js';
import { FIGHTS, ZONES } from '../data/swamp.js';
import { BLOWS, SECONDS, TEMPLE } from '../rules/run.js';
import { hasPicture } from './props.js';
import { scenesFor } from './scenes.js';
import { THROW_MS } from './stage/throw.js';

export const TIMES = { stalk: 1000, plunge: 850, seek: 950, reveal: 620, surface: 750, cross: 760, slam: 640, paths: 1150, flight: 1450, chest: 3000, event: 700, stamp: 1250, claim: 1150 };
/** From the third roll in a zone on, the coin goes a third faster. */
const PATIENCE = 2;
/** What gets a moment of its own on the map. Loot does not: it lies there when everything is over. */
export const EVENTS = { chance: 2300, hurt: 760, heal: 760, power: 820, clash: 720, lose: 900, double: 860, void: 1000, tame: 1150, gift: 860, safe: 700, unclear: 760, stuck: 600, foresee: 1500, stash: 900, recover: 900, swap: 620, reroll: 760, bait: 1900, cast: 2500, knack: 1300, felled: 1050, solved: 620 };

/** What shows itself where the coin came down. A special badge that lies there goes back to its corner first. */
const ON_THE_SPOT = ['chance', 'lose', 'double', 'void', 'felled', 'bait', 'cast'];
/** A line that got tangled is thrown twice, and five potions are more to read than one thing. */
const longer = ({ again, what }) => (again ? 1200 : what === 'potion' ? 2600 : 0);

/** What you do in a fight. Everything else is on the map. */
export const isBlow = (choice) => BLOWS.includes(choice);

/** Where the camera is. A run that has gone home is back in the clearing. */
export const placeOf = (run) => (!run || run.level === 0 || run.end === 'home' ? 'start' : run.level >= TEMPLE ? 'goal' : `${run.level}${run.zone}`);
/** The zone whose enemies stand beside this one: another one's, if something is wrong here. Nobody lives in the clearing or at the temple. */
export const enemiesAt = (run, id) => FIGHTS[run.as && id === `${run.level}${run.zone}` ? run.as : id] ?? [];

const placeFrom = ({ level, zone }) => (level >= TEMPLE ? 'goal' : `${level}${zone}`);

export function momentsFor(choice, beats, before, next) {
  if (choice === 'reroll' || choice === 'sacrifice') {
    const [first, ...rest] = beats;
    const run = { ...before.undo.run, hearts: before.undo.run.hearts - (first.cost === 'heart' ? 1 : 0) };
    return [{ kind: 'event', ms: EVENTS.reroll, beat: first, now: { hearts: run.hearts, power: run.power, place: placeOf(run) } }, ...momentsFor(first.choice, rest, run, next)];
  }
  let from = placeOf(before);
  // What the first Treasure did to you never happened.
  const { hearts, power } = SECONDS.includes(choice) ? before.found.run : before;
  const now = { hearts, power, place: from };
  const list = [];
  /** Once you have arrived for good, the page shows the zone you are in. */
  let arrived = false;
  let over = null;
  const add = (kind, more = {}, ms = TIMES[kind]) => { list.push({ kind, ms, now: { ...now }, ...(arrived ? { commit: true } : {}), ...(over ? { over } : {}), ...more }); arrived = false; };
  const lastEntered = beats.findLast(({ type }) => type === 'enter');
  let seen = before.seen;
  const home = () => add('flight', { from, to: 'start', options: ['start'] }, TIMES.flight * 1.25);

  const isFight = isBlow(choice);
  if (isFight) {
    for (const scene of scenesFor(beats, before.fight)) list.push({ kind: 'scene', ms: scene.ms, scene });
    if (next.fight) return list;
    Object.assign(now, { hearts: list.at(-1).scene.now.mine, power: next.power });
    add('surface', { commit: true, lost: next.end === 'lost' });
    if (next.end !== 'lost') add('cross', { place: from });
  }
  if (choice === 'home') { home(); return list; }

  /** After a fight only what it was good for is left to show: what has no round. What a second life costs was told in the cave. */
  const after = isFight ? beats.filter(({ type, round }) => round === undefined && type !== 'lose') : beats;
  let isFirst = true;
  for (const beat of after) {
    const { type } = beat;
    if (type === 'land') {
      const quick = before.done.length >= PATIENCE;
      add('throw', { slot: beat.slot, slots: before.slots, what: beat.what, quick }, Math.round(THROW_MS * (quick ? 0.7 : 1)));
    } else if (type === 'meet') {
      const names = (beats.some((other) => other.type === 'land' && other.what === 'fight') || before.ask?.kind === 'opponent') ? enemiesAt(before, from).map(({ name }) => name) : [];
      if (names.includes(beat.enemy)) add('stalk', { place: from, enemies: names, pick: names.indexOf(beat.enemy) });
      add('plunge', { place: from, bare: !names.length });
    } else if (type === 'find') {
      if (isFirst && !beat.how && before.ask?.kind !== 'pick_treasure') add('seek', { what: beat.what, pick: beat.pick - 1 });
      over = null;
      if (hasPicture(beat)) add('reveal', { find: beat, what: beat.what });
      isFirst = false;
    } else if (type === 'instead') {
      over = beat.id;
      add('claim', { id: beat.id, what: BADGES[beat.id].kind });
    } else if (type === 'enter') {
      over = null;
      const to = placeFrom(beat);
      const options = to === 'goal' ? ['goal'] : ZONES.map((zone) => `${beat.level}${zone}`).filter((id) => !seen.includes(id));
      if (options.length > 1) add('paths', { from, options, pick: options.indexOf(to) });
      add('flight', { from, to, options });
      now.place = to;
      arrived = beat === lastEntered;
      if (to === 'goal') add('chest', { items: after.slice(after.indexOf(beat)).filter((other) => other.type === 'loot').map(({ item }) => item), commit: true });
      from = to;
      seen = [...seen, to];
    } else if (type === 'badge') { if (!beat.away) add('stamp', { id: beat.id }); } else if (type === 'clear') add('slam', { how: beat.how, commit: true });
    else if (type === 'end' && beat.why) home();
    else if (type === 'end' && beat.how === 'lost' && !isFight) add('surface', { commit: true, lost: true, onMap: true });
    else if (EVENTS[type]) {
      if (type === 'hurt') now.hearts -= beat.n;
      if (type === 'heal') now.hearts += beat.n;
      if (type === 'power') now.power += beat.n;
      if (ON_THE_SPOT.includes(type)) over = null;
      if (type !== 'heal' || beat.n) add('event', { beat }, EVENTS[type] + longer(beat));
    }
  }
  return list;
}
