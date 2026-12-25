/**
 * @file ui/poses.js
 * @description What a unit looks like in a beat, before anything is drawn.
 */

import { unitDef } from '../rules/simulate.js';
import { tagsOf } from '../data/passives.js';
import { isHit } from './describe.js';

/** Moves with a way of moving of their own: Peanut stomps, and Celery crosses the board spinning. */
const POSES = { thunder: 'stomp', saber: 'whirl' };
/** The cell a pose carries a unit to, or null when it stays where it is. */
export const towardsOf = (pose, beat, byUid) => (pose === 'whirl' ? 5 : pose === 'lunge' ? byUid.get(beat.target).cell : null);

/** What a unit is doing in this beat. Its class name says how it moves (fight.css). */
export const poseOf = (unit, beat) => {
  const hit = beat.hits.find((h) => h.uid === unit.uid);
  if (hit?.ko) return 'fall';
  if (!unit.alive) return 'gone';
  if (beat.actor === unit.uid) {
    if (beat.type === 'windup') return beat.special ? 'charge' : 'ready';
    if (beat.type === 'fit' || (beat.name === 'Sharpen' && hit?.look === 'blunt')) return 'fit';
    if (beat.type === 'storm') return 'cast';
    if (beat.type === 'impact' && POSES[beat.move.vfx]) return POSES[beat.move.vfx];
    if (beat.type === 'impact') return !isHit(beat.move) ? 'cast' : beat.move.attack === 'melee' || beat.move.vfx === 'bite' ? 'lunge' : 'shoot';
    if (beat.type === 'assist' || beat.type === 'miss') return 'shoot';
    if (beat.type === 'stunned') return 'dizzy';
    if (beat.type === 'effect' || beat.type === 'hearts') return 'cast';
  }
  if (hit && (hit.damage || hit.blocked)) return 'hurt';
  if (hit && (hit.heal || hit.shield)) return 'cast';
  return 'idle';
};

const AURAS = ['burn', 'poison', 'stun', 'slice', 'dice', 'tantrum'];
/** What a unit wears on its body, as a list in one string, so it is only drawn again when that changes. */
export const auraOf = (unit) => (unit.alive ? [unit.ready && 'ready', ...AURAS.filter((key) => unit.status[key])].filter(Boolean).join(' ') : '');

/** The badges a unit's passives earn it where it stands. */
export const guardsOf = (unit, allies) => (unit.alive ? tagsOf({ ...unit, passives: unitDef(unit.id).passives }, allies) : []);
