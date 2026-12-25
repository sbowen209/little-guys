/**
 * @file ui/poses.js
 * @description What a unit looks like in a beat, before anything is drawn.
 */

import { unitDef } from '../rules/simulate.js';
import { tagsOf } from '../data/passives.js';
import { isHit } from './describe.js';

/** What a unit is doing in this beat. Its class name says how it moves (fight.css). */
export const poseOf = (unit, beat) => {
  const hit = beat.hits.find((h) => h.uid === unit.uid);
  if (hit?.ko) return 'fall';
  if (!unit.alive) return 'gone';
  if (beat.actor === unit.uid) {
    if (beat.type === 'windup') return beat.special ? 'charge' : 'ready';
    if (beat.type === 'impact') return !isHit(beat.move) ? 'cast' : beat.move.attack === 'melee' || beat.move.vfx === 'bite' ? 'lunge' : 'shoot';
    if (beat.type === 'assist') return 'shoot';
    if (beat.type === 'stunned') return 'dizzy';
    if (beat.type === 'effect' || beat.type === 'hearts') return 'cast';
  }
  if (hit && (hit.damage || hit.blocked)) return 'hurt';
  if (hit && (hit.heal || hit.shield)) return 'cast';
  return 'idle';
};

const AURAS = ['burn', 'poison', 'stun'];
/** What a unit wears on its body, as a list in one string, so it is only drawn again when that changes. */
export const auraOf = (unit) => (unit.alive ? [unit.ready && 'ready', ...AURAS.filter((key) => unit.status[key])].filter(Boolean).join(' ') : '');

/** The badges a unit's passives earn it where it stands. */
export const guardsOf = (unit, allies) => (unit.alive ? tagsOf({ ...unit, passives: unitDef(unit.id).passives }, allies) : []);
