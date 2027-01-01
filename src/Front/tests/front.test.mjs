/** The addresses of everything, and what the front page says about the games. node --test src/Front/tests/front.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LINKS, PLACES, parentOf, placeOf, shellOf } from '../routes.js';
import { newsOf } from '../news.js';
import { PAGES as SQUAD } from '../../SquadBattler/routes.js';
import { PAGES as RACING } from '../../Racing/routes.js';
import { ELSEWHERE, FARM, HUB_FARM, PAGES } from '../../Redux/data/pages.js';
import { HEROES } from '../../Redux/data/heroes.js';
import { KEYS, OPEN } from '../../Redux/save/keys.js';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const source = (path) => readFileSync(`${ROOT}src/${path}`, 'utf8');

test('every address shows what it should', () => {
  for (const hash of Object.values(SQUAD)) assert.equal(shellOf(hash), 'pets', hash);
  for (const hash of Object.values(RACING)) assert.equal(shellOf(hash), 'racing', hash);
  for (const [at, hash] of Object.entries(PLACES)) { assert.equal(shellOf(hash), 'redux', hash); assert.equal(placeOf(hash), at); }
  for (const id of ['gil', 'codex', 'records', 'oldSwamp', 'oldPets']) assert.equal(shellOf(LINKS[id]), id);
  for (const hash of ['', '#', '#nobody-knows']) assert.equal(shellOf(hash), 'front');
  assert.equal(new Set([...Object.values(LINKS), ...Object.values(PLACES)]).size, Object.keys(LINKS).length + Object.keys(PLACES).length - 2, 'no address is used twice, but for the two that are in both lists');
});
test('old addresses still lead somewhere', () => {
  assert.deepEqual([shellOf('#redux'), placeOf('#redux')], ['redux', 'who']);
  assert.deepEqual([shellOf('#runes'), placeOf('#runes')], ['redux', 'runes']);
  assert.equal(shellOf('#racing-history'), 'racing');
});
test('every page of The Farm can be reached, and leads back', () => {
  const reached = new Set([...Object.values(HUB_FARM).flat(), 'tiers', 'past', 'records']);
  for (const id of Object.values(FARM).flat()) assert.ok(reached.has(id), `${id} is nowhere`);
  for (const id of reached) { assert.ok(PAGES[id] ?? ELSEWHERE[id], id); assert.notEqual(shellOf(ELSEWHERE[id]?.[2] ?? PLACES[id]), 'front', id); }
  for (const at of Object.keys(PLACES)) assert.notEqual(shellOf(parentOf(at)), 'front', at);
});
test('every link on the two lists leads somewhere, and every page that left the bars is on one of them', () => {
  const shelf = source('Front/Shelf.jsx');
  for (const [hash] of shelf.matchAll(/#[a-z]+(-[a-z]+)*/g)) assert.notEqual(shellOf(hash), 'front', hash);
  for (const hash of [SQUAD.codex, SQUAD.tiers, SQUAD.units, RACING.codex]) assert.ok(shelf.includes(hash), hash);
});
test('the front page has all its pictures, and loads no game', () => {
  const pictures = new Set(readdirSync(`${ROOT}public/images/front`));
  for (const [, list] of source('Front/Front.jsx').matchAll(/who: \[([^\]]+)\]/g)) for (const [, name] of list.matchAll(/'(\w+)'/g)) assert.ok(pictures.has(`${name}.webp`), name);
  for (const [, path] of source('Front/front.css').matchAll(/url\((\/[^)]+)\)/g)) assert.ok(existsSync(`${ROOT}public${path}`), path);
  for (const file of ['Front.jsx', 'Bar.jsx', 'Shelf.jsx', 'news.js', 'routes.js']) for (const [, from] of source(`Front/${file}`).matchAll(/from '(\.\.\/[^']+)'/g)) assert.ok(['../utils/assets.js', '../Redux/save/keys.js'].includes(from), `${file} loads ${from}`);
});

const news = (stored) => newsOf((key) => stored[key] ?? null);
const [[own, ownRun], [canon, canonRun]] = [KEYS.own, KEYS.canon];
test('the front page says where the games are', () => {
  assert.equal(news({}).adventure, 'Five heroes and their pets');
  assert.equal(news({ [own]: { cycle: 1, stage: 'lobby' }, [canon]: { cycle: 2, stage: 'lobby' }, [OPEN]: 'canon' }).adventure, 'Cycle 2 is ready to begin');
  assert.equal(news({ [own]: { cycle: 1, stage: 'lobby' }, [canon]: { cycle: 2, stage: 'lobby' } }).adventure, 'Cycle 1 is ready to begin');
  assert.equal(news({ [canon]: { cycle: 2, stage: 'run' }, [canonRun]: { hero: 'shiva', zone: 4 }, [OPEN]: 'canon' }).adventure, 'Shiva is in zone 4');
  assert.equal(news({ [own]: { cycle: 3, stage: 'run' }, [ownRun]: { hero: 'garou', zone: 0 } }).adventure, 'Garou sets out');
  for (const [id, { name }] of Object.entries(HEROES)) assert.equal(news({ [ownRun]: { hero: id, zone: 2 } }).adventure, `${name} is in zone 2`);
  assert.equal(news({}).pets, 'Ten lords wait in the league');
  assert.equal(news({ squad_battler_v2: { league: { crumb: { won: 2, fought: 3 }, fang: { won: 0, fought: 1 } } } }).pets, '1 of 10 lords beaten');
  assert.equal(news({ squad_battler_league_v1: { open: { crumb: {} } } }).pets, 'A league match is going on');
  assert.equal(news({ playerProfiles: [{}, {}, {}] }).racing, '3 mounts in the stable');
  assert.equal(news({ racing_open_v1: { heats: [1, 2], results: [1] } }).racing, 'A circuit is going on');
});
test('whatever is stored, the front page opens', () => {
  for (const odd of [7, 'text', [], [null], { open: 3 }, { league: 'x' }, { league: [null] }, { heats: 5 }]) for (const key of [own, ownRun, OPEN, 'squad_battler_league_v1', 'squad_battler_v2', 'racing_open_v1', 'playerProfiles']) {
    for (const line of Object.values(news({ [key]: odd }))) assert.equal(typeof line, 'string');
  }
});
