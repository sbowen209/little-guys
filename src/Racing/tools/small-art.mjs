/**
 * @file tools/small-art.mjs
 * @description Makes a small copy of every picture a race shows small, as the Squad Battler does.
 * Run it after adding or changing a mount. A test says so when you forget.
 *
 *   node src/Racing/tools/small-art.mjs
 */

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ALONE, MOUNTS } from '../data/mounts.js';
import { makeSmall } from '../../SquadBattler/tools/small-art.mjs';

const MADE_FROM = new URL('../tests/small-art.json', import.meta.url);
export const ART = [...new Set([...Object.values(MOUNTS).flatMap((m) => m.skins.map((s) => s.imagePath)), ...Object.values(ALONE).map(({ art }) => art), '/images/characters/Reinhart_Statue.webp'])].sort();
export const madeFrom = () => JSON.parse(readFileSync(MADE_FROM, 'utf8'));

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await makeSmall(ART, MADE_FROM);
