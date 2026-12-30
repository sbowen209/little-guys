/**
 * @file tools/fingerprint.mjs
 * @description A short code for everything that decides how strong the units of the home screen's tier list are: they themselves, where they stand, and all that
 * the Squad Battler's own code of this kind counts (src/SquadBattler/tests/fingerprint.mjs). When it differs from the one in data/tiers.js, that is out of date.
 */
import { createHash } from 'node:crypto';
import { fingerprint } from '../../SquadBattler/tests/fingerprint.mjs';
import { SEATS } from '../../SquadBattler/tests/seats.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { RATED } from '../data/rated.js';
import { OWN_SEATS } from './seats.js';

/** Words and looks do not count. */
const SKIP = new Set(['about', 'species', 'region', 'level', 'growth', 'art', 'faces', 'size', 'sink', 'name', 'text', 'icon', 'title', 'vfx', 'tint', 'tag', 'brief', 'eyes', 'wide', 'towers', 'forms']);
const plain = (key, value) => (SKIP.has(key) ? undefined : typeof value === 'function' ? String(value).replace(/\s+/g, ' ') : value);

export const ratedFingerprint = () => createHash('sha256').update(JSON.stringify([fingerprint(), SEATS, OWN_SEATS, RATED.map((id) => [id, unitDef(id)])], plain)).digest('hex').slice(0, 12);
