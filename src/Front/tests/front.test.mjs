/** The addresses of everything, and what the front page says about the games. node --test src/Front/tests/front.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { NEW, OLD, collect, isBrought, isOurs, packed, takeIn, unpacked, whereIs } from '../address.js';
import { isMissingPart, mayReload } from '../parts.js';
import worker from '../../../hosting/darkstalkers.pages.dev/_worker.js';
import { GIL, GROUNDS, LINKS, PLACES, gilPageOf, nowAt, parentOf, partOf, placeOf, shellOf } from '../routes.js';
import { newsOf } from '../news.js';
import { PAGES as SQUAD } from '../../SquadBattler/routes.js';
import { PAGES as RACING } from '../../Racing/routes.js';
import { guideLink, placeOf as unitsAt, tiersLink, unitLink } from '../../Units/routes.js';
import { GROUPS, UNIT } from '../../Units/data/everybody.js';
import { ELSEWHERE, FARM, HUB_FARM, PAGES } from '../../Redux/data/pages.js';
import { HEROES } from '../../Redux/data/heroes.js';
import { KEYS, OPEN } from '../../Redux/save/keys.js';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const source = (path) => readFileSync(`${ROOT}src/${path}`, 'utf8');

test('every address shows what it should', () => {
  for (const hash of Object.values(SQUAD)) assert.equal(shellOf(hash), 'pets', hash);
  for (const hash of Object.values(RACING)) assert.equal(shellOf(hash), 'racing', hash);
  for (const [at, hash] of Object.entries(PLACES)) { assert.equal(shellOf(hash), 'redux', hash); assert.equal(placeOf(hash), at); }
  for (const id of ['gil', 'records', 'oldSwamp', 'oldPets']) assert.equal(shellOf(LINKS[id]), id);
  for (const [page, hash] of Object.entries(GIL)) { assert.equal(shellOf(hash), 'gil', hash); assert.equal(gilPageOf(hash), page); }
  for (const hash of [LINKS.tiers, LINKS.units, guideLink('compare'), ...GROUPS.flatMap(({ id }) => [tiersLink(id), guideLink(id)]), ...Object.keys(UNIT).map(unitLink)]) assert.equal(shellOf(hash), 'units', hash);
  for (const hash of ['', '#', '#nobody-knows', '#unity', '#gilbert']) assert.equal(shellOf(hash), 'front');
  assert.equal(new Set([...Object.values(LINKS), ...Object.values(PLACES)]).size, Object.keys(LINKS).length + Object.keys(PLACES).length - 2, 'no address is used twice, but for the two that are in both lists');
});
test('old addresses still lead somewhere', () => {
  assert.deepEqual([shellOf('#redux'), placeOf('#redux')], ['redux', 'who']);
  for (const hash of ['#runes', '#farm-runes']) assert.deepEqual([shellOf(hash), placeOf(hash)], ['redux', 'sigils']);
  assert.deepEqual([shellOf('#swamp-battle'), placeOf('#swamp-battle')], ['redux', 'battle']);
  assert.equal(shellOf('#racing-history'), 'racing');
  const led = (hash) => { assert.equal(shellOf(hash), 'units', hash); const { view, group } = unitsAt(nowAt(hash)); return [view, group]; };
  assert.deepEqual(['#codex', '#squad-battler-tiers', '#codex-swamp', '#squad-battler-units'].map(led), [['tiers', null], ['tiers', null], ['tiers', 'swamp'], ['units', null]]);
});
test('every page of The Farm and of Records can be reached from one place, and leads back there', () => {
  const farm = Object.values(HUB_FARM).flat();
  const shelf = source('Front/Shelf.jsx');
  for (const id of farm) { assert.ok(PAGES[id] ?? ELSEWHERE[id], id); assert.notEqual(shellOf(ELSEWHERE[id]?.[2] ?? PLACES[id]), 'front', id); }
  for (const id of new Set([...Object.values(FARM).flat(), ...Object.keys(PAGES)])) {
    const isListed = new RegExp(`PLACES\\.${id}\\b`).test(shelf);
    assert.notEqual(farm.includes(id), isListed, `${id} is in one of the two, and not in both`);
    assert.deepEqual([partOf(id), parentOf(id)], isListed ? ['records', LINKS.records] : ['farm', LINKS.farm], id);
  }
  assert.deepEqual([partOf('who'), partOf('battle'), parentOf('battle')], [undefined, undefined, LINKS.adventure]);
});
test('every page of a game is in its own menu (the owner, 1 January 2027: "I can\'t see the unit guide or the tier list")', () => {
  for (const [file, pages] of [['SquadBattler/ui/NavBar.jsx', SQUAD], ['Racing/Racing.jsx', RACING]]) for (const page of Object.keys(pages)) if (page !== 'home') assert.match(source(file), new RegExp(`(\\[|page: )'${page}', `), `${page} is not in ${file}`);
});
test('the tier list and the unit guide are on top of every page, by these names, and nowhere under another', () => {
  const bar = source('Front/Bar.jsx');
  assert.match(bar, /\['tiers', 'Tier list', /); assert.match(bar, /\['units', 'Unit guide', /);
  for (const file of ['Front/Front.jsx', 'Front/Bar.jsx', 'SquadBattler/ui/TopNav.jsx', 'views/CharacterSheet.jsx']) assert.match(source(file), /<Shared/, file);
  for (const file of ['Front/Shelf.jsx', 'Redux/data/pages.js', 'SquadBattler/ui/NavBar.jsx']) assert.doesNotMatch(source(file).replaceAll(/\/\*[\s\S]*?\*\//g, ''), /tier|unit guide|codex'?, 'Codex/i, file);
});
test('both free battles lead to each other', () => {
  for (const [file, ground] of [['SquadBattler/FreeBuild.jsx', 'coliseum'], ['Redux/ui/FreeBattle.jsx', 'swamp']]) assert.match(source(file), new RegExp(`<Grounds now="${ground}"`), file);
  assert.deepEqual(Object.values(GROUNDS).map(shellOf), ['pets', 'redux']);
});
test('every link in Records leads somewhere, and it has what the games have written down', () => {
  const shelf = source('Front/Shelf.jsx');
  for (const [hash] of shelf.matchAll(/#[a-z]+(-[a-z]+)*/g)) assert.notEqual(shellOf(hash), 'front', hash);
  for (const hash of [SQUAD.codex, RACING.codex]) assert.ok(shelf.includes(hash), hash);
});
test('the front page has all its pictures, and loads no game', () => {
  const pictures = new Set(readdirSync(`${ROOT}public/images/front`));
  for (const [, list] of source('Front/Front.jsx').matchAll(/who: \[([^\]]+)\]/g)) for (const [, name] of list.matchAll(/'(\w+)'/g)) assert.ok(pictures.has(`${name}.webp`), name);
  for (const [, path] of source('Front/front.css').matchAll(/url\((\/[^)]+)\)/g)) assert.ok(existsSync(`${ROOT}public${path}`), path);
  for (const file of ['Front.jsx', 'Bar.jsx', 'Shelf.jsx', 'Grounds.jsx', 'news.js', 'routes.js']) for (const [, from] of source(`Front/${file}`).matchAll(/from '(\.\.\/[^']+)'/g)) assert.ok(['../utils/assets.js', '../Redux/save/keys.js', '../Units/routes.js'].includes(from), `${file} loads ${from}`);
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

test('nothing that fills the screen can be pushed out of it (the owner, 1 January 2027: the unit guide was a blank page)', () => {
  for (const [file, name] of [['Redux/ui/title.css', '.tt-stage {'], ['Adventure/ui/base.css', '.av-root {'], ['Front/front.css', '.fw {']]) { const css = source(file); const rule = css.slice(css.indexOf(name)); assert.match(rule.slice(0, rule.indexOf('}')), /overflow: clip/, file); }
});

/* ── THE MOVE TO THE NEW ADDRESS ─────────────────────────────────── */

const storage = (items = {}, room = Infinity) => {
  const kept = new Map(Object.entries(items));
  const store = { getItem: (key) => kept.get(key) ?? null, setItem: (key, text) => { if ([...kept.values(), text].join('').length > room) throw new Error('full'); kept.set(key, text); } };
  return new Proxy(store, { ownKeys: () => [...kept.keys()], getOwnPropertyDescriptor: (_, key) => (kept.has(key) ? { enumerable: true, configurable: true, value: kept.get(key) } : undefined) });
};
test('every save of every game moves, and nothing of anybody else', () => {
  const files = ['Adventure/save/device.js', 'Redux/save/device.js', 'Redux/save/keys.js', 'Racing/save/device.js', 'Racing/save/useRacing.js', 'SquadBattler/SquadBattler.jsx', 'SquadBattler/useLeagueStore.js', 'SquadBattler/useWorkshop.js', 'SquadBattler/codex/useCodex.js', 'SquadBattler/cloud/useCloudSave.js', 'SquadBattler/ui/fullScreen.js', 'Runes/ui/useTargets.js', 'hooks/useGilSheet.js', 'Pets/hooks/useMatchHistory.js', 'Pets/hooks/useSavedTeams.js'];
  const keys = files.flatMap((file) => { const found = [...source(file).matchAll(/'([a-zA-Z]+[_-][a-zA-Z_-]*(?:v\d+|history|teams|view|fight_)|playerProfiles|raceHistory)'/g)].map(([, key]) => key); assert.ok(found.length, `no key in ${file}`); return found; });
  assert.ok(keys.length >= 25, String(keys.length));
  for (const key of [...keys, 'gil-sheet-rules']) assert.ok(isOurs(key), key);
  for (const key of ['champions-lab', 'vocab_v1', 'front_moved_v1', 'token', 'my_racing_notes']) assert.ok(!isOurs(key), key);
});
test('what is at the new address already is never overwritten, and the old one is only read', () => {
  const old = storage({ squad_battler_v2: 'old', 'gil-sheet-v1': 'gil', other: 'not ours' });
  const here = storage({ squad_battler_v2: 'new' });
  assert.deepEqual(takeIn(here, collect(old)), { taken: 1, kept: 1, left: 0 });
  assert.deepEqual([here.getItem('squad_battler_v2'), here.getItem('gil-sheet-v1'), here.getItem('other'), old.getItem('squad_battler_v2')], ['new', 'gil', null, 'old']);
});
test('when there is no room, recorded fights stay behind first', () => {
  const here = storage({}, 30);
  assert.deepEqual(takeIn(here, { squad_battler_fight_a_0: 'x'.repeat(20), squad_battler_codex_v1: 'y'.repeat(20) }), { taken: 1, kept: 0, left: 1 });
  assert.ok(here.getItem('squad_battler_codex_v1'));
});
test('without a second window it all goes along in the address, but for recorded fights', async () => {
  const items = { 'gil-sheet-v1': '{"name":"Ä ü 🌹 +/="}', squad_battler_v2: 'x'.repeat(50_000), squad_battler_fight_a_0: 'long', squad_battler_fight_a_1: 'long', squad_battler_fight_view: 'wide' };
  const hash = await packed(items);
  assert.ok(isBrought(hash) && /^#brought=[\w-]+$/.test(hash) && hash.length < 2000);
  const { squad_battler_fight_a_0: _a, squad_battler_fight_a_1: _b, ...small } = items;
  assert.deepEqual(await unpacked(hash), { items: small, left: 2 });
  for (const odd of ['#brought=', '#brought=!!', '#brought=abcd', `${hash.slice(0, -20)}`]) assert.equal(await unpacked(odd), null);
});
test('odd things from the old address do nothing', () => {
  for (const odd of [null, undefined, 7, 'text', [], { squad_battler_v2: 5 }, { other: 'x' }]) assert.deepEqual(takeIn(storage(), odd), { taken: 0, kept: 0, left: 0 });
});
test('the two addresses are told apart, and everywhere else is neither', () => {
  assert.deepEqual([whereIs(NEW), whereIs(OLD), whereIs('http://localhost:5173')], ['new', 'old', null]);
});

test('the short address shows the page on GitHub, and nothing else from there', async () => {
  const asked = [];
  const real = globalThis.fetch;
  globalThis.fetch = async (url) => { asked.push(String(url.url ?? url)); return new Response('page', { status: 200, headers: { 'content-type': 'text/html', 'x-served-by': 'github', 'access-control-allow-origin': '*' } }); };
  const get = (path, more) => worker.fetch(new Request(`${NEW}${path}`, more));
  try {
    const page = await get('/');
    assert.deepEqual([page.status, page.headers.get('content-type'), page.headers.get('x-served-by'), asked.at(-1)], [200, 'text/html', null, `${OLD}/little-guys/darkstalkers/`]);
    const script = await get('/little-guys/darkstalkers/assets/index-abc.js');
    assert.match(script.headers.get('cache-control'), /immutable/);
    assert.equal(asked.at(-1), `${OLD}/little-guys/darkstalkers/assets/index-abc.js`);
    const before = asked.length;
    for (const path of ['/little-guys/redux/', '/little-guys/darkstalkers/../../classroom/', '/little-guys/darkstalkers/%2e%2e/%2e%2e/classroom/', '/anything', '/little-guys/darkstalkers/']) { const answer = await get(path); assert.deepEqual([path, answer.status, answer.headers.get('location')], [path, 302, `${NEW}/`]); }
    assert.equal((await get('/', { method: 'POST', body: 'x' })).status, 405);
    assert.equal(asked.length, before);
  } finally { globalThis.fetch = real; }
});

test('a missing part is known in every browser, and loads the page again once a minute at most', () => {
  for (const says of ['Failed to fetch dynamically imported module: https://x/a.js', 'error loading dynamically imported module: https://x/a.js', 'Importing a module script failed.', 'Unable to preload CSS for /assets/Redux-abc.css']) assert.ok(isMissingPart(new TypeError(says)), says);
  for (const other of [new TypeError("Cannot read properties of undefined (reading 'hp')"), undefined, null, 'text']) assert.ok(!isMissingPart(other));
  const kept = storage();
  assert.deepEqual([1_000_000, 1_000_500, 1_059_000, 1_070_000].map((now) => mayReload(now, kept)), [true, false, false, true]);
  assert.equal(mayReload(5, { getItem() { throw new Error('off'); } }), false);
});
test('everything on the page has the net under it', () => {
  const app = source('App.jsx');
  assert.match(app, /return <Catch>/); assert.match(app, /return <Catch key=\{shell\}><Suspense/);
});
test('nothing has a name that an ad blocker takes for an ad (the owner, 1 January 2027: the Adventure was a black page)', () => {
  const files = readdirSync(`${ROOT}src`, { recursive: true }).map((file) => String(file).replaceAll('\\', '/')).filter((file) => file.endsWith('.css'));
  assert.ok(files.length > 20);
  for (const file of files) for (const [, name] of source(file).replaceAll(/\/\*[\s\S]*?\*\//g, '').matchAll(/[.#](-?[_a-zA-Z][\w-]*)(?=[^{}]*\{)/g)) assert.doesNotMatch(name, /^(ad|ads|adv|advert\w*|sponsor\w*|promo\w*|popup\w*|banner\w*)([-_]|$)/i, `${name} in ${file}`);
});
