/**
 * @file tools/small-art.mjs
 * @description Makes a small copy of every picture the game shows small, which is nearly
 * everywhere: a phone would otherwise unpack 5 MB of pixels for a face the size of a thumbnail.
 * Run it after adding or changing a sprite. A test says so when you forget.
 *
 *   node src/SquadBattler/tools/small-art.mjs
 *
 * /images/pets/Balto.webp becomes /images/small/pets/Balto.webp. ui/art.js chooses between them.
 */

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { PETS } from '../data/pets.js';
import { ENEMIES } from '../data/enemies.js';
import { HEROES } from '../data/heroes.js';
import { DECOYS } from '../data/decoys.js';
import { MINIONS } from '../data/minions.js';
import { CAST } from '../data/cast.js';
import { SMALL_SIDE, smallArt } from '../ui/art.js';

const PUBLIC = fileURLToPath(new URL('../../../public', import.meta.url));
/** Which version of each picture its copy was made from. */
const MADE_FROM = new URL('../tests/small-art.json', import.meta.url);

export const ART = [...new Set([...Object.values(PETS), ...Object.values(ENEMIES), ...Object.values(HEROES), ...Object.values(DECOYS), ...Object.values(MINIONS)].flatMap((unit) => [unit, ...Object.values(unit.forms ?? {})]).map(({ art }) => art).concat(CAST.map(({ src }) => src)))].sort();
export const fileOf = (art) => path.join(PUBLIC, art);
export const versionOf = (art) => createHash('sha256').update(readFileSync(fileOf(art))).digest('hex').slice(0, 12);
export const madeFrom = () => JSON.parse(readFileSync(MADE_FROM, 'utf8'));

/** Makes the small copies of these pictures, and notes in `record` which version each was made from. */
export const makeSmall = async (list, record) => {
  const { default: sharp } = await import('sharp');
  for (const art of list) {
    const out = fileOf(smallArt(art));
    mkdirSync(path.dirname(out), { recursive: true });
    await sharp(fileOf(art)).resize({ width: SMALL_SIDE, height: SMALL_SIDE, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(out);
  }
  writeFileSync(record, `${JSON.stringify(Object.fromEntries(list.map((art) => [art, versionOf(art)])), null, 2)}\n`);
  console.log(`Made ${list.length} small pictures`);
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await makeSmall(ART, MADE_FROM);
