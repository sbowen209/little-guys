/**
 * @file tests/fingerprint.mjs
 * @description A short code for everything that decides how strong pets are: their stats, moves
 * and passives, the global numbers and the fight itself. Levels and growth do not count: it is
 * all measured at level 1. When it differs from the one saved in
 * data/measured.js, the tier list is out of date.
 */

import { createHash } from 'node:crypto';
import { simulate } from '../rules/simulate.js';
import { damageShare, roll } from '../rules/dice.js';
import { stagnationAt } from '../rules/stagnation.js';
import { TUNING } from '../rules/tuning.js';
import { PETS } from '../data/pets.js';
import { ENEMIES } from '../data/enemies.js';
import { DECOYS } from '../data/decoys.js';
import { MINIONS } from '../data/minions.js';
import { PASSIVES } from '../data/passives.js';
import { chargeEdge, damageEdge } from '../data/roles.js';
import { LORDS } from '../data/lords.js';
import { SEATS } from './seats.js';
import { bestCells } from './seating.mjs';

/** Functions count by their source. Names, descriptions and looks do not count, nor what Sprinkles likes to give whom: the tier list is measured without that. */
const SKIP = new Set(['treats', 'about', 'species', 'region', 'level', 'growth', 'LEVEL_HEALTH', 'LEVEL_ATTACK', 'LEVEL_FLAT', 'art', 'faces', 'size', 'sink', 'looms', 'name', 'text', 'icon', 'title', 'vfx', 'tint', 'tag', 'tally', 'shelved']);
const plain = (key, value) => (SKIP.has(key) ? undefined : typeof value === 'function' ? String(value).replace(/\s+/g, ' ') : value);

/** Nothing is measured with a shelved pet, so its numbers do not count. */
const IN_PLAY = Object.fromEntries(Object.entries(ENEMIES).filter(([, { shelved }]) => !shelved));

export const fingerprint = () =>
  createHash('sha256').update(JSON.stringify([PETS, IN_PLAY, DECOYS, MINIONS, PASSIVES, TUNING, simulate, stagnationAt, roll, damageShare, damageEdge, chargeEdge], plain)).digest('hex').slice(0, 12);

/** The same, with where everyone stands while they are measured: for the tier list (data/measured.js). */
export const tierFingerprint = () => createHash('sha256').update(JSON.stringify([fingerprint(), SEATS, bestCells], plain)).digest('hex').slice(0, 12);

/** The same for the lords' season (data/standings.js). Here levels do count, and who is in which team. */
export const seasonFingerprint = () => {
  const { LEVEL_HEALTH, LEVEL_ATTACK, LEVEL_FLAT } = TUNING;
  const growth = Object.entries(IN_PLAY).map(([id, def]) => [id, def.growth]);
  const teams = LORDS.map(({ id, teams: three }) => [id, three.map(({ cells, ace, level, raised }) => [cells, ace, level, raised])]);
  return createHash('sha256').update(JSON.stringify([fingerprint(), LEVEL_HEALTH, LEVEL_ATTACK, LEVEL_FLAT, growth, teams])).digest('hex').slice(0, 12);
};
