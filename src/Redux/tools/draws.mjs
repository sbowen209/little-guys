/**
 * @file tools/draws.mjs
 * @description Draws everything that can be read or seen in the fights of the beta, without a browser: the card of every unit at every moment of many
 * fights, the bars, the log and the effects, and the cards of whoever stands in a zone. Anything that would send somebody to "Lost in the mist" shows here.
 * The rules cannot find that: it broke once on the card of a Mire Man.
 *
 *   node src/Redux/tools/draws.mjs [seconds]      20 seconds unless you say so. Ends with an error if anything could not be drawn
 */
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const LONG = 1000 * (Number(process.argv[2]) || 20);
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
const load = (path) => server.ssrLoadModule(`/src/${path}`);
const [{ UnitInfo }, Hud, { default: Unit, UnitReadout }, { default: Fx, Numbers }, { default: Behind }, Poses, Looks, { anyBook, play, rollFrom }, Book, { createRng }, { GUESTS, unitDef }, { STATUSES }, { THINGS, SUPPORT_IDS }, { statsAt }, { Opposite, SupportCard, Talk }, { default: Belongings }, { default: Path }, { default: Cards }, { default: End }, { choices }, { UnitCard }, { default: FreeBattle }, Battle, { default: Tiers }, { default: Guide }, { EVERYBODY, GROUPS }, { default: Lobby, CycleOver }, { default: Records, Units }, { default: Stock }, { default: Levels }, { Armies }, { default: CanonPage, Sign, Mark }, { PAGES }] = await Promise.all([
  'SquadBattler/ui/UnitInfo.jsx', 'SquadBattler/ui/FightHud.jsx', 'SquadBattler/ui/FightUnit.jsx', 'SquadBattler/ui/Fx.jsx', 'SquadBattler/ui/Behind.jsx', 'SquadBattler/ui/poses.js', 'Redux/ui/looks.js', 'Redux/tools/bot.mjs',
  'Redux/rules/book.js', 'Pets/engine/rng.js', 'SquadBattler/rules/simulate.js', 'SquadBattler/data/statuses.js', 'Redux/data/things.js', 'SquadBattler/rules/levels.js',
  'Redux/ui/Opposite.jsx', 'Redux/ui/Belongings.jsx', 'Redux/ui/Path.jsx', 'Redux/ui/Cards.jsx', 'Redux/ui/End.jsx', 'Redux/rules/run.js',
  'SquadBattler/ui/SquadBoard.jsx', 'Redux/ui/FreeBattle.jsx', 'Redux/rules/battle.js', 'Units/ui/Tiers.jsx', 'Units/ui/Guide.jsx', 'Units/data/everybody.js', 'Redux/ui/Lobby.jsx', 'Redux/ui/Tally.jsx', 'Redux/ui/Stock.jsx', 'Redux/ui/Levels.jsx', 'Redux/ui/Armies.jsx', 'Redux/ui/Canon.jsx', 'Redux/data/pages.js'].map(load));

/** The bars measure how wide a name is with a canvas. Here every letter is as wide as half its height. */
globalThis.document = { querySelector: () => null, createElement: () => ({ getContext: () => ({ font: '', measureText: (text) => ({ width: text.length * 8 }) }) }) };
globalThis.window = { innerWidth: 1280, innerHeight: 800, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
globalThis.getComputedStyle = () => ({ fontFamily: 'sans-serif', getPropertyValue: () => '' });

const Builder = await load('SquadBattler/rules/builder.js');
const arenas = [{ width: 1280, height: 800 }, { width: 390, height: 844 }].map(Looks.swampArena);
const wrong = new Map();
const drawn = { fights: 0, beats: 0, cards: 0, zones: 0 };
/** Draws one thing. What breaks is counted by what it says, with the first place where it did. */
const draw = (what, component, props, where) => {
  try {
    const page = renderToStaticMarkup(h(component, props));
    const odd = page.match(/undefined|NaN|\[object Object\]/);
    if (odd) throw new Error(`it says "${page.slice(Math.max(0, odd.index - 60), odd.index + 30).replace(/<[^>]*>/g, ' ')}"`);
  } catch (error) { const key = `${what}: ${error.message}`; wrong.set(key, { times: (wrong.get(key)?.times ?? 0) + 1, where: wrong.get(key)?.where ?? where }); }
};
const card = (unit, where, guards = []) => { drawn.cards += 1; draw(`the card of ${unit.id}`, UnitInfo, { unit, guards }, where); };

/** Everybody there is, with every status that is still in use on them at once. */
const ALL = Object.fromEntries(Object.entries(STATUSES).filter(([, { retired }]) => !retired).map(([key]) => [key, 2]));
for (const id of Object.keys(GUESTS)) for (const side of [0, 1]) for (const status of [{}, ALL]) {
  const { hp } = statsAt(unitDef(id), 2);
  card({ uid: 'b-5', id, side, cell: 5, hp, maxHp: hp, shield: 5, charge: 30, alive: true, ready: true, odds: 0.5, ace: false, tallies: {}, decoy: unitDef(id).decoy, status }, 'by itself');
}

for (const support of SUPPORT_IDS) for (const arena of arenas) { draw(`${support}`, Opposite, { arena, run: { phase: 'start', support }, step: 'support' }, 'before you go'); draw(`the card of ${support}`, SupportCard, { support }, 'before you go'); }

// The page of a free battle, and the card of everybody who can be in one, at home and on a square of either side.
const NOTHING = { cells: {}, ace: null, level: 3 };
for (const id of Battle.FIGHT_IDS) for (const side of [0, 1]) for (const cell of [null, 5]) { drawn.cards += 1; draw(`the large card of ${id}`, UnitCard, { focus: { id, side, cell }, team: cell ? { ...NOTHING, cells: { 5: id }, ace: id } : NOTHING, free: true, swamp: true }, 'in a free battle'); }
for (let seed = 1; seed <= 40; seed += 1) { const roll = rollFrom(createRng(seed)); const made = Battle.drawFoes(Battle.drawOwn(Book.newBook(), roll), Battle.ENCOUNTERS[seed % Battle.ENCOUNTERS.length].id, roll); draw('the page of a free battle', FreeBattle, { book: seed % 8 ? made : Book.newBook(), onChange: () => {}, onBack: () => {}, isWaiting: seed % 2 > 0 }, `teams ${seed}`); }

// What is at home and what everybody has learned, and the armies with somebody who is kept at home.
draw('what is at home', Stock, { haul: { delc: 12, green_flower: 2 }, onStock: {} }, 'on the home screen');
draw('the EXP of everybody', Levels, { book: Book.setExp(Book.newBook(), 'shiva', 130), onExp: {} }, 'on the home screen');
for (let seed = 1; seed <= 12; seed += 1) { const roll = rollFrom(createRng(seed)); const dealt = Book.beginCycle(anyBook(roll), roll); draw('the armies', Armies, { book: Book.keepHome(dealt, 'peanut', roll).book, onChange: () => {}, onKeep: () => ({}), onLetOut: () => {}, onDeal: () => {}, onConfirm: () => {}, onBack: () => {} }, `armies ${seed}`); }

// The canon save: every page about it, in every state it can be in.
const [EARLY, LATE] = [{ cycle: 1, runs: 0, hero: null, zone: null }, { cycle: 2, runs: 6, hero: 'shiva', zone: 4 }];
for (const status of [null, 'there', 'empty', 'saving', 'saved', 'offline', 'missing', 'old', 'clash']) for (const slot of ['own', 'canon']) for (const own of [null, LATE]) {
  const canon = { slot, own: () => own, here: () => LATE, quiet: 4000, cloud: { status, ...(status === 'there' && { about: LATE, quiet: 40 }), ...(status === 'clash' && { theirs: EARLY, mine: LATE, quiet: 7300 }) } };
  const where = `${status} in ${slot}`;
  draw('the sign of the canon save', Sign, { canon }, where);
  draw('the mark of the canon save', Mark, canon, where);
  for (const page of ['looking', 'warning', 'make', 'about', 'mine', 'watching', 'away', 'old', ...(status === 'clash' ? ['clash'] : [])]) draw(`the page ${page} of the canon save`, CanonPage, { canon: { ...canon, page } }, where);
}

// The tier list and the unit guide of all games: every group, and everybody's page.
for (const group of [null, ...GROUPS.map(({ id }) => id)]) draw(`the tier list of ${group}`, Tiers, { group, onOpen: () => {} }, 'in the bar');
for (const { id } of EVERYBODY) { drawn.cards += 1; draw(`the guide to ${id}`, Guide, { place: { view: 'guide', id }, onTurn: () => {}, onOpen: () => {} }, 'in the bar'); }

/** One moment in three is drawn in full, or it would take minutes. Every card that says something new is drawn. */
const seen = new Set();
function fightOf(fight, where) {
  drawn.fights += 1;
  draw('the log', Hud.FightLog, { beats: fight.beats, index: fight.beats.length - 1 }, where);
  fight.beats.forEach((told, i) => {
    // The field, and the bars above and below it, as in FightScreen.jsx.
    const beat = Poses.seenIn(told);
    const at = `${where}, beat ${i} (${beat.type} ${beat.name ?? ''})`;
    const byUid = new Map(beat.units.map((unit) => [unit.uid, unit]));
    const sides = [0, 1].map((side) => beat.units.filter((unit) => unit.side === side));
    for (const unit of beat.units) {
      const key = [unit.id, unit.side, unit.alive, unit.fading, unit.ready, ...Object.keys(unit.status), ...Object.keys(unit.tallies ?? {})].join();
      if (seen.has(key)) continue;
      seen.add(key);
      card(unit, at, Poses.guardsOf(unit, sides[unit.side]));
    }
    if (i % 3 && beat.type !== 'effect') return;
    drawn.beats += 1;
    const arena = arenas[i % 2];
    draw('the bars at the top', Hud.TopBar, { beat: told, sides: [0, 1].map((side) => told.units.filter((unit) => unit.side === side)), names: ['Shiva', 'Them'] }, at);
    draw('the bar at the bottom', Hud.Dock, { beat: told, byUid: new Map(told.units.map((unit) => [unit.uid, unit])), logOpen: false, touch: false, play: { paused: false, speed: 1 } }, at);
    draw('an effect', Fx, { arena, beat: told, fallen: null, lives: null }, at);
    const mover = i > 0 && beat.hits.find((hit) => hit.statuses.includes('moved'))?.uid;
    draw('what lies behind', Behind, { arena, beat: told, moved: mover ? fight.beats[i - 1].units.find((unit) => unit.uid === mover)?.cell ?? null : null }, at);
    draw('the numbers', Numbers, { arena, beat: told, after: null }, at);
    for (const unit of beat.units) {
      const pose = Poses.poseOf(unit, beat);
      draw(`${unit.id} itself`, Unit, { arena, def: Poses.shownAs(unit), side: unit.side, cell: unit.cell, pose, turn: i, towards: Poses.towardsOf(pose, beat, byUid), flight: Poses.flightOf(unit, pose, beat, byUid, arena), worn: Poses.wornBy(unit), fury: Poses.furyOf(unit), out: unit.out, also: unit.also, wrapped: Boolean(unit.wrapped), rider: Poses.ridersOf(unit), champion: unit.champion }, at);
      draw(`the bar of ${unit.id}`, UnitReadout, { arena, unit, falling: false, guards: [] }, at);
    }
  });
}

const start = Date.now();
for (let seed = 1; Date.now() - start < LONG; seed += 1) {
  const rng = createRng(seed);
  const roll = rollFrom(rng);
  // A free battle now and then: anybody, on either side.
  let free = Book.newBook();
  for (const side of [0, 1]) for (let n = 0; n < 4; n += 1) { const id = Battle.FIGHT_IDS[roll(Battle.FIGHT_IDS.length) - 1]; const team = free.battle.sides[side]; const cell = Builder.spotFor(team, id); const more = cell && Builder.putIn(team, id, cell); if (more) free = Battle.change(free, side, more); }
  fightOf(Battle.fight(free, seed), `free battle ${seed}: ${free.battle.sides.map(({ cells }) => Object.values(cells).join(', ')).join(' against ')}`);
  let book = Book.confirmArmies(Book.beginCycle(anyBook(roll), roll));
  if (book.stage !== 'biomes') continue;
  for (const id of Object.keys(book.biomes)) book = Book.assign(book, id, 'swamp');
  // With one of everything, so that all of it is used and seen.
  // At one Void Level after the other, so that what it does is drawn as well.
  const { book: sent, run } = Book.sendOff(Book.setVoid(book, seed % 7), roll);
  const over = play({ ...run, items: Object.fromEntries(Object.keys(THINGS).filter((id) => id !== 'smoke_bomb').map((id) => [id, 2])) }, rng, { stopTired: false, onAct: ({ run: now, show, what }) => {
    if (Date.now() - start > LONG) return;
    const where = `run ${seed}, zone ${now.zone}, after ${what}`;
    for (const one of now.army.filter(({ alive }) => alive)) card(Looks.shownMember(one, now.here?.stage === 'setup' ? now.here.gifts[one.id] : undefined), where);
    for (const foe of now.here?.foes ?? []) card(Looks.shownFoe(foe, now.here.against?.[foe.cell]), where);
    drawn.zones += 1;
    // What stands there, what is said about it, and all that lies round it, on a wide screen and on a phone.
    const [wide, tall] = arenas;
    for (const [arena, width, height] of [[wide, 1280, 800], [wide, 844, 390], [tall, 390, 844]]) {
      Object.assign(globalThis.window, { innerWidth: width, innerHeight: height });
      const isDone = now.here?.stage === 'done';
      const id = now.here?.id ?? now.here?.kind ?? now.phase;
      if (now.phase === 'end') { draw('the end', End, { run: { ...now, news: { exp: now.exp, levels: [6] } }, book }, where); continue; }
      draw(`what stands at ${id}`, Opposite, { arena, run: now, step: 'stand', isDone }, where);
      if (now.here.kind !== 'treasure' && now.here.stage !== 'waits' && !now.here.fishing?.on) draw(`what is said at ${id}`, Talk, { run: now, isDone, can: choices(now), goesOn: isDone && now.here.kind === 'combat' && !now.here.result?.tamed }, where);
      if (now.here.kind === 'treasure' && now.here.stage !== 'waits') draw('the cards', Cards, { run: now, arena, onCoin: null }, where);
      draw('the way', Path, { zone: now.zone, trail: now.trail, fate: now.fate, rested: now.rested, isResting: now.phase === 'rest' ? now.here.at : null }, where);
      draw('what you have', Belongings, { run: now, can: choices(now), using: null }, where);
    }
    if (show?.fight) fightOf(show.fight, where);
  } });
  // How the cycle went, and the home screen after it: whoever fell sits out there, which broke that page once. And what is written down of all runs.
  const written = Book.record(sent, over).book;
  const after = `after run ${seed}, which ended ${over.end}`;
  draw('how the cycle went', CycleOver, { book: written, onNext: () => {} }, after);
  const home = Book.mend(Book.nextCycle(written, () => 1));
  for (const at of ['title', 'who', 'farm', 'pond', ...Object.keys(PAGES)]) draw(`the home screen, at ${at}`, Lobby, { book: home, at }, after);
  // Where all games are on one page, The Farm and its pages are open in the middle of a cycle too.
  for (const stage of ['lobby', 'run', 'over']) for (const at of ['who', 'farm', 'pond', ...Object.keys(PAGES)]) draw(`among all games, at ${at}, ${stage}`, Lobby, { book: { ...home, stage }, at, isHub: true, onUp: () => {} }, after);
  draw('the records', Records, { book: written }, after);
  draw('what everybody did', Units, { tally: over.tally }, after);
}
await server.close();
console.log(`${Object.entries(drawn).map(([what, n]) => `${n} ${what}`).join(', ')} in ${Math.round((Date.now() - start) / 1000)} s`);
for (const [key, { times, where }] of wrong) console.log(`${times} times  ${key}\n    first: ${where}`);
console.log(wrong.size ? `${wrong.size} things could not be drawn` : 'All of it could be drawn');
process.exit(wrong.size ? 1 : 0);
