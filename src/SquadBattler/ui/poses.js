/**
 * @file ui/poses.js
 * @description What a unit looks like in a beat, before anything is drawn.
 */

import { unitDef } from '../rules/simulate.js';
import { tagsOf } from '../data/passives.js';
import { isHit } from './describe.js';
import { LOOKS } from './looks.js';

/** Poses that carry a unit to whoever it hits. */
const GOING = ['lunge', 'ram', 'pounce', 'leap', 'swoop', 'slam', 'spin', 'brawl'];
/** The cell a pose carries a unit to, or null when it stays where it is. */
export const towardsOf = (pose, beat, byUid) => (pose === 'whirl' ? 5 : GOING.includes(pose) ? byUid.get(beat.target)?.cell ?? beat.cells[0] : null);

/** What a unit is doing in this beat. Its class name says how it moves (fight.css). */
export const poseOf = (unit, beat) => {
  const hit = beat.hits.find((h) => h.uid === unit.uid);
  if (hit?.ko || hit?.statuses.includes('surrendered')) return 'fall';
  if (!unit.alive) return 'gone';
  if (beat.actor === unit.uid) {
    if (beat.type === 'windup') return beat.special ? 'charge' : 'ready';
    if (beat.type === 'fit' || (beat.name === 'Sharpen' && hit?.look === 'blunt')) return 'fit';
    if (beat.type === 'storm') return 'cast';
    if (beat.type === 'impact' && LOOKS[beat.move.vfx]?.pose) return LOOKS[beat.move.vfx].pose;
    if (beat.name === 'Laughter') return 'laugh';
    if (beat.name === 'Disoriented') return 'dizzy';
    if (beat.type === 'impact') return !isHit(beat.move) ? 'cast' : beat.move.attack === 'melee' || beat.move.vfx === 'bite' ? 'lunge' : 'shoot';
    if (beat.type === 'assist' || beat.type === 'miss') return 'shoot';
    if (beat.type === 'stunned') return 'dizzy';
    if (beat.type === 'effect' || beat.type === 'hearts') return 'cast';
  }
  if (hit?.statuses.includes('dodged')) return 'dodge';
  if (hit && (hit.damage || hit.blocked)) return 'hurt';
  if (hit && (hit.heal || hit.shield)) return 'cast';
  return 'idle';
};

/**
 * What a unit can wear for its statuses, by the place each one takes, so that no two are ever on top of
 * each other. In every place only the first that applies is worn, the most important places first, and
 * no more than MOST at once. The badges beside the unit have them all.
 */
const WORN = [
  ['stun', 'blind', 'distracted', 'disoriented', 'cackled', 'curse'],
  ['slice', 'dice'],
  ['trap', 'block', 'zaptap', 'slow'],
  ['mortal', 'paralyzed', 'vulnerable', 'quills', 'rend', 'bleed'],
  ['burn', 'poison', 'lifebloom', 'damp'],
  ['strength', 'weaken', 'soul'],
];
const MOST = 4;
/** Where each one goes up a level, for those that show how much there is. */
const LEVELS = { burn: [2, 4], poison: [3, 6], bleed: [3, 7], quills: [10, 25], block: [2, 3], lifebloom: [2, 3], soul: [2, 3], spiked: [4, 8] };
const levelOf = (key, amount) => 1 + (LEVELS[key] ?? []).filter((from) => amount >= from).length;
/** What a unit wears, as a list in one string like 'burn2 stun1', so it is only drawn again when that changes. */
export const wornBy = ({ alive, status }) => (alive ? [...WORN.map((place) => place.find((key) => status[key])).filter(Boolean).slice(0, MOST), ...(status.tantrum ? ['tantrum'] : [])].map((key) => `${key}${levelOf(key, status[key])}`).join(' ') : '');
/** How far Fruit Punch's spikes have grown, 0 to 3. */
export const spikesOf = ({ alive, tallies }) => (alive && tallies?.spiked ? levelOf('spiked', tallies.spiked) : 0);

/** The badges a unit's passives earn it where it stands. */
export const guardsOf = (unit, allies) => (unit.alive ? tagsOf({ ...unit, passives: unitDef(unit.id).passives }, allies) : []);
