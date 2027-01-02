/**
 * @file rules/run.js
 * @description One hero's way through the swamp, zone by zone, after the friend's guide (docs/swamp-redux/GUIDE.md). Pure: act() takes a run and what
 * you do, and returns a new run and what there is to show. No React, no Math.random: `roll(n)` is 1 to n.
 *
 *   run = { hero, army, support, items, zone, phase, here, next, trail, fate, used, rested, marks, haul, exp, wins, taming, log, end, ... }
 *     phase   'start' before you embark, 'zone', 'rest', 'temple' after the last zone, and 'end'
 *     here    what waits in this zone. `stage` is how far that is: 'waits' until your army stands there, 'setup' before a fight, 'asks' for an answer,
 *             'done' when you can go on. `result` is what came of it: { says, loot, ... }. `level` is that of the zone, which an Abnormality can raise
 *     trail   { zone: kind } where you have been       fate { zone: kind } what is known of the zones ahead
 *     rested  the Rests that are used up, by the zone after them                  pity   { high, medium, low } how many Explores each has not come up in
 *     marks   { curse } for the next treasure, { champions: [...] } for the next fight, all of them, and { abnormal } for the next zone
 *     emblems [id, ...] what stands behind your army       detour how many times you have gone round already, or null
 *     fights  { zone: { level, grade, name, ground, foes, champions, boss, won } } what you fought or are about to fight there, for the way at the top
 *     fought  the levels on which there has been a fight, for whoever is looking for trouble       easies, wasEasy   how many easy fights there were, and whether the last one was
 *     learned { pet: exp } what each pet has learned, and keeps whatever becomes of it              prize   what the wheel of the temple stopped at
 *     tally   what everybody did in the fights of this run, and which bosses you have beaten, see tally.js
 *     end     'home' or 'lost'. With `isClear` it went all the way. With `saved` Angela kept the loot
 */

import { rollSigil } from '../../Adventure/data/sigils.js';
import { simulate, unitDef } from '../../SquadBattler/rules/simulate.js';
import { CELLS, footprint } from '../../SquadBattler/rules/grid.js';
import { TUNING as T } from '../../SquadBattler/rules/tuning.js';
import { PET_IDS } from '../../SquadBattler/data/pets.js';
import { GOONS, SQUAD } from '../data/creatures.js';
import { RATES, offerFor, traderOf, TRADERS, TRADER_DIE } from '../data/trade.js';
import { BOUNTY_EACH, CAGE, CAMP, CURSED, DETOURS, DETOUR_ENDS, DUSTY, DUST_EACH, EXPLORES, HONEY, HOOKED, KINDS, KITS, LAST, LEFT_BEHIND, LURE_BAR, MAGE, ORBS, PITY, RESTS, REST_HEALS, RIDDLE, SIXTH, SPHINX, SWAPS, TAMES, TEMPLE, TEMPLE_PICKS, TREASURES, buddiesFor, cagedFor, chestsOn, dropsOf, levelOf, nextRest, poolFor, tamable, tierOf, treasureOn, weightOf } from '../data/finds.js';
import { HEROES } from '../data/heroes.js';
import { BOSSES, CATCHES, CHAMPIONS, GROUNDS, GROUND_IDS, LEGENDS, PLANT_LEVEL, PUDDLES, aceOn, bossTeam, championsOf, foeOn, gradeFor, outlandTeam, promote, teamFor } from '../data/teams.js';
import { BRIBE_FADES, EMBLEMS, INVENTED, INVENTED_EMBLEMS, PRIZES, SENTINEL, SUPPORTS, THINGS, TOXINS, emblemsOf, strengthOn } from '../data/things.js';
import { FROM, HARDER, liftOf } from '../data/void.js';
import { seated } from './battle.js';
import { chargeUp, comeOut, debuffsOf, draw, fade, fullOf, heal, healthOf, joinArmy, lineUp, muster, raiseBy, scar, slotOf, sober, takesCharge, wash } from './army.js';
import { counted, newTally } from './tally.js';
import * as water from './water.js';

const pickFrom = (roll) => (list) => list[roll(list.length) - 1];
const between = (roll, [least, most]) => least - 1 + roll(most - least + 1);
export const captainOf = (run) => run.army.find((one) => one.captain);
export const living = (run) => run.army.filter((one) => one.alive);
/** Everybody but the hero. */
export const petsOf = (run) => living(run).filter((one) => !one.captain);
const freeCells = (run) => CELLS.filter((cell) => !living(run).some((one) => one.cell === cell));
/** The level of the zone you stand in. A run from before an Abnormality could raise it goes by the zone. */
export const levelHere = (run) => run.here?.level ?? levelOf(run.zone);

export function newRun({ hero, level, cells, helpers, taming, log, pity = {}, levelOf: levels, depth = 0 }, roll) {
  const pick = pickFrom(roll);
  const support = pick(helpers);
  const { gives } = SUPPORTS[support];
  const items = {};
  for (const one of gives) items[Array.isArray(one) ? pick(one) : one] = 1;
  return {
    hero, level, army: muster(cells, hero, level, levels), support, items, zone: 0, phase: 'start', here: null, next: 1, trail: {}, fights: {}, fate: {}, pity: { ...pity }, emblems: [], detour: null, void: depth,
    fought: [], easies: 0, wasEasy: false, learned: {}, rested: [], marks: {}, haul: {}, exp: 0, wins: 0, taming: { ...taming }, log, tally: newTally(), end: null, count: 0,
  };
}

/** From before the notes of 31 December 2026: nobody of yours is an Ace any more, and the poachers in their camp asked for one stack. */
function modern(run) {
  const { here } = run;
  if (run.fights && !here?.price?.item && !run.army.some(({ ace }) => ace)) return run;
  const army = run.army.map((one) => { const { ace, ...rest } = one; return ace ? { ...rest, hp: rest.hp === null ? null : Math.min(rest.hp, fullOf(rest)) } : one; });
  return { ...run, army, fights: run.fights ?? {}, ...(here?.price?.item && { here: { ...here, price: { items: [here.price], more: null } } }) };
}
/** From before the friend's list of 2 January 2027: a blessing was no emblem yet, and the merchant had one trade to offer where he has three now. */
function current(run) {
  const { marks: { blessing, ...marks } = {}, here } = run;
  const next = blessing === undefined && run.emblems ? run : { ...run, marks, emblems: [...(run.emblems ?? []), ...(blessing ? ['plenty'] : [])] };
  return spaced(here?.id === 'merchant_two' && here.offer ? { ...next, here: { ...here, offer: undefined, offers: [here.offer] } } : next);
}
/** From before the Entropy Elemental stood in two squares (2 January 2027): whoever waits where the other half of somebody is now moves to the nearest free one. */
function spaced(run) {
  const { foes } = run.here ?? {};
  const cells = foes?.flatMap(({ id, cell }) => footprint(unitDef(id).spans, cell)) ?? [];
  if (new Set(cells).size === cells.length) return run;
  const isInTheWay = ({ id, cell }) => !unitDef(id).spans && cells.filter((one) => one === cell).length > 1;
  return { ...run, here: { ...run.here, foes: seated([...foes.filter((foe) => !isInTheWay(foe)), ...foes.filter(isInTheWay)]) } };
}
/**
 * A run that was stored before the third guide goes on: the end of the beta is a Rest like any other, and where something waits that is not in the game any more, there are
 * supply packs instead.
 */
export function mendRun(old) {
  const run = current(modern(old));
  const { here, phase } = run;
  if (phase === 'rest' && here?.stage === 'beta') return { ...run, here: { kind: 'rest', at: nextRest(run) ?? RESTS.at(-1), ground: 'poison', stage: 'asks' } };
  if (phase === 'zone' && here?.kind === 'explore' && !EXPLORES[here.id]) return { ...run, count: run.count + 1, here: { kind: 'explore', id: 'rest_and_relax', level: levelHere(run), ground: 'poison', stage: 'waits' } };
  // Something that asked you a question then and asks none now begins again (Sigil Dust).
  if (phase === 'zone' && here?.kind === 'explore' && here.stage === 'asks' && !choices(run)) return { ...run, count: run.count + 1, here: { ...here, stage: 'waits' } };
  return run;
}

/* ── WHAT WAITS IN A ZONE ────────────────────────────────────────── */

/** What a support has made sure of. */
const isSettled = (run, zone) => zone === SIXTH && Boolean(SUPPORTS[run.support].sixth);
/** A run from before this was counted only has its trail. */
const hasFought = (run, level) => (run.fought ? run.fought.includes(level) : Object.entries(run.trail).some(([zone, kind]) => kind === 'combat' && levelOf(Number(zone)) === level));
/**
 * Looking for Trouble (Shiva, the owner): the last zone before a Rest is a fight if there has been none in the two before it. A fight in an event counts
 * as one. What is already known of that zone goes first, and so does a support who decides about it. Whoever skips it is past it, and whoever comes
 * back to it, or skips to it, finds the fight there. It is never an easy one: medium two times out of three, and hard otherwise.
 */
export const isTrouble = (run, zone) => HEROES[run.hero].trouble && zone % 3 === 0 && zone < LAST && !run.fate[zone] && !isSettled(run, zone) && !hasFought(run, levelOf(zone));
/** The Void Level it set out at. A run from before there was one has none. */
export const voidOf = (run) => run.void ?? 0;
/** From Void Level 1 on: with no fight in zones 1 to 5 there is one in zone 6. What is already known of it goes first, and so does a support who decides about it (the owner). */
export const isOverdue = (run, zone) => voidOf(run) >= FROM.due && zone === SIXTH && !run.fate[zone] && !isSettled(run, zone) && !hasFought(run, 1) && !hasFought(run, 2);
/** Whether there is a fight in that zone for sure, though nothing says so yet. */
export const isCertain = (run, zone) => isTrouble(run, zone) || isOverdue(run, zone);
const gradeIn = (run, what, roll) => gradeFor({ ...what, harder: HARDER * voidOf(run) }, roll);
/** How many more enemies there are in every fight than usual. */
const moreIn = (run) => Number(voidOf(run) >= FROM.crowd);
const kindOf = (run, zone, roll) => (zone === LAST ? 'combat' : null) ?? run.fate[zone] ?? (isSettled(run, zone) ? 'explore' : isCertain(run, zone) ? 'combat' : pickFrom(roll)(KINDS));

const FIGHT = { stage: 'setup', gifts: {}, against: {}, herrings: [] };
/** Up to as many puddles or Brambles as the level of the zone (the friend: "1dX, where X = level"). */
function battlefield(run, foes, ground, level, roll) {
  const { puddle } = GROUNDS[ground];
  // The large ones stand in two squares, and no Bramble grows in either.
  const cells = foes.flatMap(({ id, cell }) => footprint(unitDef(id).spans, cell));
  const many = roll(level);
  const brambles = puddle ? [] : draw(CELLS.filter((cell) => !cells.includes(cell)), many, roll).map((cell) => foeOn(level, 'bramble', cell));
  return { ground, foes: [...foes, ...brambles], puddles: puddle ? draw(freeCells(run), many, roll).map((cell) => ({ side: 0, cell, kind: puddle, ...PUDDLES[level] })) : [], ...FIGHT };
}

/** The plants of an event, and what they guard in the middle. How many there are can go by the level. */
function planted(what, level, roll) {
  const middle = what.middle ? [{ id: what.middle, cell: 5, level: PLANT_LEVEL[level] }] : [];
  const others = Object.entries(what.who).flatMap(([who, by]) => { const many = typeof by === 'function' ? by(level) : by; return Array.from({ length: Array.isArray(many) ? between(roll, many) : many }, () => who); });
  return [...middle, ...draw(CELLS.filter((cell) => !middle.length || cell !== 5), others.length, roll).map((cell, i) => ({ id: others[i], cell, level: PLANT_LEVEL[level] }))];
}

/** One emblem of this kind breaks, and is gone. */
const without = (run, id) => ({ ...run, emblems: run.emblems.toSpliced(run.emblems.indexOf(id), 1) });

/** One card is two treasures of its level, together. If the first is nothing, so is the card (the friend). With the Mech Mage's emblem more of them are Sigil Dust. */
function cardOf(level, roll, emblems = []) {
  const isDusty = emblems.some((id) => EMBLEMS[id]?.dust);
  const dust = TREASURES[level].find(([find]) => find?.loot === 'sigil_dust');
  const [first, second] = [0, 1].map(() => (isDusty && roll(100) <= DUSTY ? dust : treasureOn(level, roll)));
  return first.length ? [...first, ...second] : [];
}
const threeCards = (run, level, roll) => Array.from({ length: 3 }, () => cardOf(level, roll, run.emblems));

/** Which Explore it is: one of all that can come up, and those who have stayed away for long are likelier (PITY in data/finds.js). */
function exploreFor(run, zone, level, roll) {
  const pool = poolFor(level, { run, zone, free: freeCells(run).length, pets: living(run).length - 1 });
  /** Weights as whole numbers, for a die. */
  const FINE = 100;
  const weights = pool.map((id) => Math.round(FINE * weightOf(id, run.pity)));
  let value = roll(weights.reduce((n, one) => n + one, 0));
  return pool[weights.findIndex((one) => (value -= one) <= 0)];
}
/** Whatever came up starts its tier over, and the others have waited one longer. */
const waited = (pity = {}, id) => Object.fromEntries(Object.keys(PITY).map((tier) => [tier, tierOf(id) === tier ? 0 : (pity[tier] ?? 0) + 1]));

/** A pet for the poachers' cage: one of those they may have (CATCHES), and nobody you have already. */
const caughtFor = (run, roll) => { const free = CATCHES.filter((id) => !run.army.some((one) => one.alive && one.id === id)); return free.length ? pickFrom(roll)(free) : null; };
/** What the way at the top can say about a fight: how hard it is, where, and who stands there. */
const sightOf = ({ level, grade, name, ground, foes, boss, ...here }) => ({
  level, name, ground, ...(grade && { grade }), ...(championsOf(here).length && { champions: championsOf(here) }), ...(boss && { boss: true }),
  foes: foes.map(({ id, level: at, ace, phage }) => ({ id, level: at, ...(ace && { ace }), ...(phage && { phage }) })),
});

function arrive(before, zone, roll) {
  const pick = pickFrom(roll);
  const { abnormal, ...marks } = before.marks;
  const run = { ...before, marks };
  const level = abnormal ? 4 : levelOf(zone);
  const kind = kindOf(run, zone, roll);
  const fate = { ...run.fate };
  delete fate[zone];
  // Whoever comes to a zone once more, after "Lost", finds something else there.
  const fights = Object.fromEntries(Object.entries(run.fights ?? {}).filter(([at]) => Number(at) !== zone));
  const base = { ...run, zone, next: zone + 1, phase: 'zone', detour: null, fate, trail: { ...run.trail, [zone]: kind }, fights, count: run.count + 1 };
  const meets = (here) => ({ here, fights: { ...fights, [zone]: sightOf(here) } });
  if (zone === LAST) {
    // The last one is always a boss, and everybody is healed on the way in (the friend). Whoever has met Vex finds one of the three she hunts.
    const id = pick(run.marks.vex ? Object.keys(LEGENDS) : BOSSES);
    const { name, foes: [chief, ...court] } = bossTeam(id, level, roll);
    const lift = liftOf(voidOf(run));
    const foes = [lift ? { ...chief, lift } : chief, ...court];
    const ground = 'poison';
    return { ...each(base, (one) => ({ ...one, hp: null })), ...meets({ kind, level, grade: 'hard', name, boss: id, ...(LEGENDS[id] && { legend: id }), ground, foes, puddles: draw(freeCells(run), roll(level), roll).map((cell) => ({ side: 0, cell, kind: GROUNDS[ground].puddle, ...PUDDLES[level] })), ...FIGHT }) };
  }
  if (kind === 'combat') {
    /** One for every event since the last fight, and all of them are in this one (the owner, 1 January 2027). */
    const waiting = run.marks.champions ?? [];
    const trouble = isTrouble(run, zone);
    // A champion is always met in a medium fight (the friend).
    const grade = waiting.length ? 'medium' : gradeIn(run, { easies: run.easies, wasEasy: run.wasEasy, level, trouble }, roll);
    /** The longer there has been no cage among poachers, the likelier there is one. */
    let hasCage = false;
    const cagedBy = () => { hasCage = roll(100) <= CAGE.begins + CAGE.step * (run.pity?.cage ?? 0); return hasCage ? caughtFor(run, roll) : null; };
    const { name, foes, kind: sort } = teamFor(level, grade, roll, cagedBy, moreIn(run));
    if (sort === 'outlands') base.pity = { ...run.pity, cage: hasCage ? 0 : (run.pity?.cage ?? 0) + 1 };
    const { foes: met, champions, later } = waiting.length ? promote(foes, waiting) : { foes };
    if (champions) base.marks = { ...run.marks, champions: later };
    Object.assign(base, { easies: (run.easies ?? 0) + Number(grade === 'easy'), wasEasy: grade === 'easy' });
    return { ...base, ...meets({ kind, level, grade, name, ...(trouble && { trouble }), ...(champions && { champions }), ...battlefield(run, met, pick(GROUND_IDS), level, roll) }) };
  }
  // There is no treasure where a curse is on it, but two plants that do what they always do (the friend). An emblem for the next treasure waits for a real one.
  if (kind === 'treasure' && run.marks.curse) {
    const id = pick(Object.keys(CURSED));
    return { ...base, marks: { ...run.marks, curse: false }, here: { kind: 'explore', id, level, ground: EXPLORES[id].ground, stage: 'waits', isCursed: true, foes: planted({ who: CURSED[id] }, level, roll) } };
  }
  if (kind === 'treasure') {
    /** One emblem of plenty breaks here, and there is one chest more than there would have been. */
    const isPlenty = base.emblems.includes('plenty');
    const of = chestsOn(level, roll) + Number(isPlenty);
    return { ...(isPlenty ? without(base, 'plenty') : base), here: { kind, level, ground: pick(GROUND_IDS), stage: 'waits', cards: threeCards(run, level, roll), picks: 1, taken: [], ...(isPlenty && { isPlenty }), nth: 1, of, sum: [] } };
  }
  const id = isSettled(run, zone) ? SUPPORTS[run.support].sixth : exploreFor(run, zone, level, roll);
  const what = EXPLORES[id];
  const here = { kind, id, level, ground: what.ground ?? pick(GROUND_IDS), stage: 'waits' };
  if (what.kind === 'volley') here.foes = planted(what, level, roll);
  if (what.kind === 'fight') {
    if (what.tames) here.who = pick(tamable(run));
    // Whoever is in their cage is there to be seen before you decide (the friend, 2 January 2027). It can be that there is nobody left to tame.
    if (what.poachers) { const caught = cagedFor(run); here.who = caught.length ? pick(caught) : null; }
    const grade = gradeIn(run, { level: what.poachers ? level : 4 }, roll);
    if (what.camp || what.poachers) here.grade = grade;
    const { foes } = what.camp ? outlandTeam(level, grade, roll, caughtFor(run, roll), moreIn(run)) : what.poachers ? outlandTeam(level, grade, roll, null, moreIn(run)) : { foes: [aceOn(level, what.tames ? here.who : id, what.mimic ? 5 : 8)] };
    // Whoever is alone is its own Ace.
    Object.assign(here, FIGHT, { name: what.tames ? TAMES[here.who].name : what.name, foes, puddles: [], stage: 'waits' });
    // Two stacks to walk on, and with a third one they throw in whoever is in their cage (the friend).
    if (what.camp) { const stacks = draw(Object.keys(run.haul), CAMP.sells, roll).map((item) => ({ item, n: run.haul[item] })); here.price = { items: stacks.slice(0, CAMP.wants), more: stacks[CAMP.wants] ?? null }; }
    // It looks like any other chest, on the way at the top as well (the friend).
    if (what.mimic) base.trail = { ...base.trail, [zone]: 'treasure' };
  }
  if (id === 'wandering_buddy') here.who = pick(buddiesFor(run));
  if (id === 'sentinel') here.gives = pick(SENTINEL[level]);
  // What lies about or stands there is seen before anything happens: med kits, each in a square and a colour of its own, and as many goons as come along.
  if (id === 'rest_and_relax') { const cells = draw(CELLS, between(roll, KITS.many), roll); const colours = draw(Array.from({ length: KITS.colours }, (_, i) => i + 1), cells.length, roll); here.kits = cells.map((cell, i) => ({ cell, colour: colours[i] })); }
  if (id === 'goon_squad') here.many = Math.min(freeCells(run).length, between(roll, SQUAD));
  if (id === 'caution_ahead') here.locks = pick(KINDS);
  if (id === 'fishing_hole') here.fishing = water.begin(SUPPORTS[run.support].angler);
  return { ...base, pity: { ...run.pity, ...waited(run.pity, id) }, here };
}

/** Once more round: another place where something grows, and nothing on the way at the top moves. */
function goRound(run, roll) {
  const id = pickFrom(roll)(Object.keys(DETOURS));
  const level = levelHere(run);
  return { ...run, count: run.count + 1, here: { kind: 'explore', id, level, ground: EXPLORES[id].ground, stage: 'waits', foes: planted({ who: DETOURS[id] }, level, roll), detour: run.detour } };
}

/* ── WHAT YOU GET ────────────────────────────────────────────────── */

/** EXP is for the hero and for pets of the farm, and it is never lost. That of a fight is for everybody who went into it, whoever is still up after it (the friend, 31 December 2026). */
export const isOwn = ({ id, guest }) => !guest && (PET_IDS.includes(id) || id.startsWith('own_'));
const learn = (run, n, who = living(run)) => ({ exp: run.exp + n, learned: who.filter(isOwn).reduce((all, { id }) => ({ ...all, [id]: (all[id] ?? 0) + n }), run.learned ?? {}) });
/** "Roll as if you already rolled a 20 on the first sigil roll" (the friend): the first throw is a 20, whatever else is asked for after it. */
const highOf = (roll) => { let first = true; return (n) => { if (first) { first = false; return 20; } return roll(n); }; };

/** One stack of everything, however often it is in there (the owner, 30 December 2026). */
function stacked(loot) {
  const all = new Map();
  for (const { item, n, rolled = [] } of loot) { const had = all.get(item) ?? { item, n: 0, rolled: [] }; all.set(item, { item, n: had.n + n, rolled: [...had.rolled, ...rolled] }); }
  return [...all.values()].map(({ rolled, ...one }) => (rolled.length ? { ...one, rolled } : one));
}
/** Adds finds to a run. Returns the run and [{ item, n, rolled }]: `rolled` has every roll that a support had made twice. */
function grant(run, does, roll) {
  const { knack = [], sigils = false } = SUPPORTS[run.support];
  const next = { ...run, haul: { ...run.haul } };
  const loot = [];
  const put = (item, n, more) => {
    if (item === 'exp') Object.assign(next, learn(next, n)); else next.haul[item] = (next.haul[item] ?? 0) + n;
    loot.push({ item, n, ...more });
  };
  for (const { loot: item, oneOf, n, d, low } of does) {
    const what = item ?? pickFrom(roll)(oneOf);
    if (what === 'sigil' || what === 'high_sigil') { put(rollSigil(what === 'sigil' ? roll : highOf(roll), sigils).id, 1); continue; }
    if (!d) { put(what, n ?? 1); continue; }
    // What a Viralphage leaves is rolled three times, and the lowest counts (the friend).
    if (low) { put(what, Math.min(...Array.from({ length: low }, () => roll(d)))); continue; }
    const rolls = knack.includes(what) ? [roll(d), roll(d)] : [roll(d)];
    put(what, Math.max(...rolls), rolls.length > 1 ? { rolled: [rolls] } : {});
  }
  return { run: next, loot: stacked(loot) };
}

const done = (run, result) => ({ ...run, here: { ...run.here, stage: 'done', result } });
const over = (run, end, more = {}) => {
  const saved = end === 'lost' && Boolean(SUPPORTS[run.support].mends);
  return { ...run, phase: 'end', end, ...(saved && { saved }), ...more };
};
const each = (run, change) => ({ ...run, army: run.army.map((one) => (one.alive ? change(one) : one)) });

/** How an army comes out of a fight: whoever got up by the banner did so already, and whoever was let out of a cage is one of them now. */
function after(run, fight) {
  let next = { ...run, army: comeOut(run.army, fight.after), tally: counted(run, fight) };
  if (fight.bannerUsed?.[0]) next = without(next, 'fallen');
  for (const { id, level, side } of fight.recruits ?? []) {
    const now = side === 0 && fight.after.find((one) => one.side === 0 && one.id === id);
    if (!now?.alive) continue;
    // Where it came down can be the place of somebody who was knocked away from there, and who goes back to it.
    const free = freeCells(next);
    const cell = free.includes(now.cell) ? now.cell : free[0];
    if (cell) next = joinArmy(next, { id, cell, level, ended: now.cell, hp: now.hp, charge: Math.floor(now.charge) });
  }
  return next;
}
/** What stands behind the other side in a fight: what is different about the one Vex hunts, and the Emblem of the Void, which is there once for every Void Level (the owner, 2 January 2027). */
export const theirEmblems = (run) => [...(run.here?.legend ? [run.here.legend] : []), ...Array.from({ length: voidOf(run) }, () => 'void')];
/** What the emblems of both sides do. Plants are no fight, so nobody stands behind them. */
const flagsOf = (run, theirs = []) => [emblemsOf(run.emblems, run.zone), emblemsOf(theirs)];

/** Whether any of yours has honey in them that a campfire would take off. */
export const hasHoney = (run) => living(run).some((one) => sober(one) !== one);

/* ── EXPLORE ─────────────────────────────────────────────────────── */

const EVENTS = {
  treasure_lost: (run) => done({ ...run, marks: { ...run.marks, curse: true } }, {}),
  lucky_coin: (run) => take(run, 'lucky_coin'),
  lost: (run) => done({ ...run, next: run.zone - 1 }, {}),
  skip_ahead: (run) => done({ ...run, next: run.zone + 2 }, {}),
  usable_item(run, roll) { return take(run, `${pickFrom(roll)(INVENTED)}_${strengthOn(levelHere(run), roll)}`); },
  found_emblem(run, roll) { const emblem = `${pickFrom(roll)(INVENTED_EMBLEMS)}_${strengthOn(levelHere(run), roll)}`; return done({ ...run, emblems: [...run.emblems, emblem] }, { emblem }); },
  /** One pile in four has a Mech Mage beside it, who has an emblem for you (the friend). Whoever has it already only finds the dust. */
  sigil_dust(run, roll) {
    const got = grant(run, [{ loot: 'sigil_dust', d: DUST_EACH * run.zone }], roll);
    const isMage = roll(100) <= MAGE && !run.emblems.includes('mech');
    return done(isMage ? { ...got.run, emblems: [...got.run.emblems, 'mech'] } : got.run, { loot: got.loot, ...(isMage && { emblem: 'mech', mage: true }) });
  },
  no_rest(run) { const at = nextRest(run); return done({ ...run, rested: [...run.rested, at] }, { overrun: at }); },
  vex: (run) => done({ ...run, emblems: [...run.emblems, 'vex'], marks: { ...run.marks, vex: true }, fate: { ...run.fate, [LAST]: 'combat' } }, { emblem: 'vex' }),
  /** Two bites for everybody, or all of it for the bear, who has to run past the hero for it (the friend). */
  honey(run) {
    const bear = living(run).find(({ id }) => id === HONEY.eats);
    if (!bear) return done(each(run, (one) => raiseBy(one, 'sweet', T.SWEET, HONEY.all)), { sweetened: HONEY.all });
    return done(each(run, (one) => (one === bear ? { ...raiseBy(one, 'sweet', T.SWEET, HONEY.bear), hp: null } : one)), { bear: HONEY.bear });
  },
  left_supplies(run, roll) {
    const cards = between(roll, LEFT_BEHIND);
    const got = grant(run, Array.from({ length: cards }, () => cardOf(roll(2), roll, run.emblems)).flat(), roll);
    return done(got.run, { loot: got.loot, cards });
  },
  abnormality: (run) => done({ ...run, marks: { ...run.marks, abnormal: true } }, {}),
  detour: (run) => done({ ...run, detour: 1 }, {}),
  /** Each stack by itself: twice as much, or nothing. EXP is no stack. */
  doubling_season(run, roll) {
    const [doubled, gone, haul] = [[], [], {}];
    for (const [item, n] of Object.entries(run.haul)) if (roll(2) === 1) { haul[item] = n * 2; doubled.push({ item, n: n * 2 }); } else gone.push({ item, n });
    return done({ ...run, haul }, { loot: doubled, taken: gone });
  },
  disaster: (run) => done({ ...run, haul: {} }, { taken: Object.entries(run.haul).map(([item, n]) => ({ item, n })) }),
  sigil(run, roll) { const got = grant(run, [{ loot: 'sigil' }], roll); return done(got.run, { loot: got.loot }); },
  natures_bounty(run, roll) { const got = grant(run, [{ loot: 'motes', n: BOUNTY_EACH * run.zone }], roll); return done(got.run, { loot: got.loot }); },
  goon_squad(run, roll) {
    // One that waited before there could be more than three has no number yet.
    const cells = draw(freeCells(run), run.here.many ?? SQUAD[0], roll);
    return done(cells.reduce((now, cell, i) => joinArmy(now, { id: GOONS[i], cell, level: levelHere(run), fixed: true }), run), { joined: GOONS[0], many: cells.length });
  },
  /** Nothing takes that off again, whatever it is (the friend, 2 January 2027). */
  poison_berries: (run) => done(each(run, (one) => scar(one, 'sickened')), {}),
  lost_in_woods(run, roll) {
    const gone = pickFrom(roll)(living(run).filter((one) => !one.captain));
    return done({ ...run, army: run.army.map((one) => (one === gone ? { ...one, alive: false, hp: 0, shield: 0, status: {}, lost: true } : one)) }, { gone: gone.id });
  },
  /** In the place of a campfire (the friend, 2 January 2027). One that was still a campfire as it was stored has no kits to see, and as many as there would have been. */
  rest_and_relax: (run, roll) => take(run, 'med_kit', run.here.kits?.length ?? between(roll, KITS.many)),
  healthy_herbs: (run) => take(run, 'healthy_herb'),
  sentinel: (run) => take(run, run.here.gives),
  wandering_buddy(run, roll) {
    const [cell] = draw(freeCells(run), 1, roll);
    return done(joinArmy(run, { id: run.here.who, cell, level: levelHere(run) }), { joined: run.here.who });
  },
};
/** The next two zones are of this kind. What a support has decided stays. */
function lockNext(run, kind) {
  const fate = { ...run.fate };
  for (let zone = run.next; zone < run.next + 2 && zone < LAST; zone += 1) fate[zone] = isSettled(run, zone) ? 'explore' : kind;
  return done({ ...run, fate }, { locked: kind });
}
/** What some of them only say on their card (data/finds.js). */
function byCard(run) {
  const { champion, emblem, marks } = EXPLORES[run.here.id];
  if (run.here.id === 'vex') return null;
  if (champion) return done({ ...run, marks: { ...run.marks, champions: [...(run.marks.champions ?? []), champion] } }, {});
  if (emblem) return done({ ...run, emblems: [...(run.emblems ?? []), emblem] }, { emblem });
  return marks ? lockNext(run, marks === 'any' ? run.here.locks : marks) : null;
}

/** Red and blue orbs fly out of a chest, and each finds somebody who has use for all of it (the friend). */
function orbsFor(run, roll) {
  const flown = { red: [], blue: [] };
  let { army } = run;
  const send = (kind, wants, change) => {
    for (let left = roll(ORBS.die); left > 0; left -= 1) {
      const some = army.filter((one) => one.alive && wants(one));
      const to = some.length ? pickFrom(roll)(some).id : null;
      flown[kind].push(to);
      army = army.map((one) => (one.id === to && one.alive ? change(one) : one));
    }
  };
  send('red', (one) => fullOf(one) - healthOf(one) >= Math.round(fullOf(one) * ORBS.heals), (one) => heal(one, ORBS.heals));
  send('blue', (one) => takesCharge(one) && one.charge + ORBS.charges <= T.CHARGE_MAX, (one) => chargeUp(one, ORBS.charges));
  return { ...run, army, here: { ...run.here, orbs: flown } };
}
/** Everyone you have in a fight, with what they are given for it, and any Red Herring you put down. */
const sideOf = (run, gifts = {}) => [...living(run).map((one) => slotOf(one, gifts[one.id])), ...(run.here.herrings ?? []).map((cell) => ({ id: 'red_herring', cell, level: 1 }))];
const take = (run, thing, n = 1) => done({ ...run, items: { ...run.items, [thing]: (run.items[thing] ?? 0) + n } }, { thing, ...(n > 1 && { n }) });

/** The plants do their thing. Returns the fight to play as well. */
function volley(run, seed, roll) {
  const { loot: item } = EXPLORES[run.here.id];
  const fight = simulate({ teamA: living(run).map((one) => slotOf(one)), teamB: run.here.foes, seed, volley: true, swamp: true, emblems: flagsOf(run) });
  const now = after(run, fight);
  if (!captainOf(now).alive) return { run: over(done(now, {}), 'lost'), show: { fight } };
  const got = item ? grant(now, [{ loot: item, n: 1 }], roll) : { run: now, loot: [] };
  if (!run.here.detour) return { run: done(got.run, { loot: got.loot }), show: { fight } };
  // 1 in 5 that this was all of the detour, then 2 in 5, 4 in 5, and after the fourth it is.
  const isOut = roll(100) <= Math.round(100 * DETOUR_ENDS[run.here.detour - 1]);
  return { run: { ...done(got.run, { loot: got.loot, isOut }), detour: isOut ? null : run.here.detour + 1 }, show: { fight } };
}

/** Who is in the cage of the camp you stand in, and whether there is a deal to be made for it: a third stack to give, and a free square. */
const cagedAt = (run) => run.here.foes.find(({ holds }) => holds)?.holds ?? null;
const canDeal = (run) => Boolean(run.here.price.more && cagedAt(run) && freeCells(run).length);
function handOver(run, stacks) {
  const haul = { ...run.haul };
  for (const { item } of stacks) delete haul[item];
  return done({ ...run, haul }, { left: true, gave: stacks });
}
/** What can come up instead of a fish: now and then a treasure of this level, and more seldom the emblem of the fish (the friend). Nothing comes with it, and it counts as one of your fish (the owner). */
function hookedOn(run, roll) {
  const value = roll(100);
  if (value > HOOKED.emblem + HOOKED.treasure) return null;
  if (value <= HOOKED.emblem) return { run: { ...run, emblems: [...run.emblems, 'fish'] }, hooked: { emblem: 'fish' } };
  let does = [];
  while (!does.length) does = treasureOn(levelHere(run), roll);
  const got = grant(run, does, roll);
  return { run: got.run, hooked: { loot: got.loot } };
}

/* ── WHAT YOU DO ─────────────────────────────────────────────────── */

const ACTS = {
  embark: (run, _, roll) => ({ run: arrive(run, 1, roll) }),

  /** Your army stands there, and what waits begins. */
  meet(run, { seed }, roll) {
    const { kind, id } = run.here;
    // An empty one was stored before a curse brought plants.
    if (kind === 'treasure') return { run: run.here.isEmpty ? done(run, { isEmpty: true }) : orbsFor({ ...run, here: { ...run.here, stage: 'asks' } }, roll) };
    const what = EXPLORES[id];
    if (what.mimic) return { run: { ...run, here: { ...run.here, stage: 'setup' } } };
    if (what.kind === 'sphinx') return { run: { ...run, here: { ...run.here, stage: 'asks' } } };
    if (what.swaps) {
      // Two stacks for each, and never the same two the same way round twice. With only two stacks there are no more than two trades to be made.
      const ids = Object.keys(run.haul);
      const pairs = draw(ids.flatMap((from) => ids.filter((to) => to !== from).map((to) => [from, to])), SWAPS, roll);
      return { run: { ...run, here: { ...run.here, stage: 'asks', offers: pairs.map(([from, to]) => ({ from, n: run.haul[from], to, m: run.haul[to] })) } } };
    }
    if (what.kind === 'volley') return volley(run, seed, roll);
    if (what.kind === 'merchant') {
      const who = traderOf(roll(TRADER_DIE));
      const offer = offerFor(run.haul, who, roll);
      if (offer) return { run: { ...run, here: { ...run.here, stage: 'asks', who, offer } } };
      const got = grant(run, pickFrom(roll)(TREASURES[1].filter((does) => does.length && does[0].loot !== 'exp')), roll);
      return { run: done({ ...got.run, here: { ...run.here, who } }, { loot: got.loot, isGift: true }) };
    }
    if (what.kind === 'fishing' || what.asks || what.poachers || what.camp || what.tames) return { run: { ...run, here: { ...run.here, stage: 'asks' } } };
    return { run: byCard(run) ?? EVENTS[id](run, roll) };
  },
  /** Which of yours eats the Immunity Plant. What it has of either already is gone too. */
  ally: (run, { id }) => ({ run: done({ ...run, army: run.army.map((one) => (one.id === id ? { ...wash(one, TOXINS), warded: true } : one)) }, { warded: id }) }),
  /** Which pet bathes in the spring. Not the hero (the friend). */
  pet(run, { id }) {
    const bathed = living(run).find((one) => one.id === id && !one.captain);
    return { run: bathed ? done({ ...run, army: run.army.map((one) => (one === bathed ? { ...wash(one), hp: fullOf(one) } : one)) }, { bathed: id }) : run };
  },
  /** The poachers are there, and you take them on. */
  stand: (run) => ({ run: { ...run, here: { ...run.here, stage: 'setup' } } }),
  /** Whole stacks for the poachers, and they let you pass. */
  pay: (run) => ({ run: handOver(run, run.here.price.items) }),
  /** One more stack, and whoever is in their cage goes with you, at the level of the zone (the friend). */
  deal(run, _, roll) {
    const { items, more } = run.here.price;
    const { id, level } = cagedAt(run);
    const [cell] = draw(freeCells(run), 1, roll);
    const now = handOver(run, [...items, more]);
    return { run: joinArmy({ ...now, here: { ...now.here, result: { ...now.here.result, bought: id } } }, { id, cell, level }) };
  },
  /**
   * Which of the three the Sphinx tests (the friend). `mind`: a meter of up to 2000 that is filled so far, and you have to say how far. The two rolls for that go up to
   * what the meter holds, and the one closer to its middle counts: his are 2d2000 for the largest one. `body` and `will` are played on screen, and only what came of it is told here.
   */
  riddle(run, { kind }, roll) {
    const riddle = { kind };
    if (kind === 'mind') {
      const hp = Math.max(50, roll(RIDDLE.most));
      const rolls = [roll(hp), roll(hp)];
      Object.assign(riddle, { hp, wide: roll(2) === 1 ? 0.95 : 0.5, fill: rolls.reduce((a, b) => (Math.abs(b - hp / 2) < Math.abs(a - hp / 2) ? b : a)) });
    }
    if (kind === 'body') Object.assign(riddle, { spot: 6 + roll(82) });
    return { run: { ...run, here: { ...run.here, riddle } } };
  },
  answer(run, { value }, roll) {
    const { riddle } = run.here;
    const right = riddle.kind === 'mind' ? Number.isFinite(value) && Math.abs(value - riddle.fill) <= riddle.hp * RIDDLE.near : value === true;
    if (!right) return { run: done(run, { unworthy: true, ...(riddle.kind === 'mind' && { guess: value, fill: riddle.fill }) }) };
    const from = run.taming.sphinx ?? 0;
    const to = Math.min(SPHINX.need, from + roll(SPHINX.die));
    return { run: done({ ...run, emblems: [...run.emblems, riddle.kind], taming: { ...run.taming, sphinx: to } }, { emblem: riddle.kind, trusted: { from, to, need: SPHINX.need }, ...(riddle.kind === 'mind' && { guess: value, fill: riddle.fill }) }) };
  },
  leave: (run) => ({ run: done(run, { left: true }) }),
  /** Takes an offer. `at` is which of them, when there are several. */
  trade(run, { at = 0 }) {
    const { from, n, to, m } = run.here.offers?.[at] ?? run.here.offer;
    const haul = { ...run.haul, [from]: run.haul[from] - n, [to]: (run.haul[to] ?? 0) + m };
    if (haul[from] <= 0) delete haul[from];
    return { run: done({ ...run, haul }, { loot: [{ item: to, n: m }], gave: [{ item: from, n }] }) };
  },
  /** Turns over a treasure card. The last one you can take ends it. */
  card(run, { at }, roll) {
    const got = grant(run, run.here.cards[at], roll);
    const { here } = run;
    const taken = [...here.taken, { at, loot: got.loot }];
    const now = { ...got.run, here: { ...here, taken } };
    if (taken.length < here.picks) return { run: now };
    const sum = stacked([...(here.sum ?? []), ...taken.flatMap(({ loot }) => loot)]);
    // There is another chest, or the wheel of the temple.
    if (run.phase === 'temple' || (here.nth ?? 1) < (here.of ?? 1)) return { run: { ...now, here: { ...now.here, stage: 'between', sum } } };
    return { run: done(now, { loot: sum }) };
  },
  /** The next chest of several. */
  open: (run, _, roll) => ({ run: orbsFor({ ...run, here: { ...run.here, stage: 'asks', nth: run.here.nth + 1, cards: threeCards(run, run.here.level, roll), picks: 1, taken: [] } }, roll) }),
  /** The wheel of the temple. What it brings is not up to the game (the friend). */
  spin(run, _, roll) { const at = roll(PRIZES.length) - 1; return { run: done({ ...run, prize: PRIZES[at] }, { at, prize: PRIZES[at], loot: run.here.sum }) }; },

  /** Moves one of yours before a fight. Whoever stands there trades places. Nobody can be put in a puddle. */
  place(run, { id, cell }) {
    const mover = run.army.find((one) => one.id === id && one.alive);
    const from = mover.cell;
    // Goose Goons stand where they like, and where they stand nobody else can.
    if (mover.fixed || run.army.some((one) => one.alive && one.fixed && one.cell === cell)) return { run };
    if (run.here.puddles?.some((one) => one.cell === cell) || run.here.herrings?.includes(cell)) return { run };
    return { run: { ...run, army: run.army.map((one) => (!one.alive ? one : one.id === id ? { ...one, cell } : one.cell === cell ? { ...one, cell: from } : one)) } };
  },
  fight(run, { seed }, roll) {
    const { here } = run;
    // She comes in from your side before one of those she hunts, and sees to everybody (the friend).
    if (here.legend && !here.isMet) return { run: { ...each(run, (one) => ({ ...wash(one), hp: null })), here: { ...here, stage: 'vex', isMet: true } } };
    const level = levelHere(run);
    const teamA = sideOf(run, here.gifts);
    const teamB = here.foes.map((foe) => ({ ...foe, ...(here.against[foe.cell] && { gifts: here.against[foe.cell] }) }));
    const fight = simulate({ teamA, teamB, seed, puddles: here.puddles, swamp: true, emblems: flagsOf(run, theirEmblems(run)) });
    const fought = [1, 2, 3, 4].filter((one) => one === levelOf(run.zone) || hasFought(run, one));
    const sight = { ...sightOf(here), ...(fight.winner === 0 && { won: true }) };
    const now = { ...after(run, fight), fought, fights: { ...run.fights, [run.zone]: sight }, here: { ...here, stage: 'done' } };
    if (!captainOf(now).alive || fight.winner !== 0) return { run: over(done(now, {}), 'lost'), show: { fight } };
    const exp = level + (SUPPORTS[run.support].exp ?? 0);
    const result = { won: true, exp };
    let won = { ...now, ...learn(now, exp, living(run)), wins: run.wins + 1 };
    if (voidOf(run) >= FROM.fades) { const army = won.army.map(fade); if (army.some((one, i) => one !== won.army[i])) { won = { ...won, army }; result.faded = true; } }
    const { poachers, mimic, tames } = EXPLORES[here.id] ?? {};
    // Whoever the poachers had in their cage comes along, and trusts you a little more for it.
    const caged = !poachers ? [] : here.who ? [here.who] : cagedFor(won);
    const id = tames ? here.who : caged.length ? pickFrom(roll)(caged) : null;
    if (id) {
      const tame = TAMES[id];
      const rolls = SUPPORTS[run.support].tames ? [roll(tame.die), roll(tame.die)] : [roll(tame.die)];
      const had = run.taming[id] ?? 0;
      Object.assign(result, { tamed: { id, rolls, from: had, to: Math.min(tame.need, had + Math.max(...rolls)), need: tame.need } });
      won.taming = { ...run.taming, [id]: result.tamed.to };
      const [cell] = tames || unitDef(id).spans ? [] : draw(freeCells(won), 1, roll);
      if (cell) { won = joinArmy(won, { id, cell, level: level + 1 }); result.joined = id; }
    }
    if (fight.recruits?.length) result.freed = fight.recruits.map((one) => one.id).filter((one) => won.army.some((member) => member.id === one && member.alive));
    /** What they leave behind, and what a champion or a Mimic has on top. Whoever can be tamed runs off with all of it. */
    const drops = tames ? [] : here.foes.flatMap(dropsOf);
    const beaten = championsOf(here).map((one) => CHAMPIONS[one]);
    if (beaten.length) { drops.push(...beaten.map(({ orb }) => ({ loot: orb, n: 1 }))); result.emblems = beaten.map(({ emblem }) => emblem); won.emblems = [...won.emblems, ...result.emblems]; }
    if (mimic) drops.push(...Array.from({ length: 3 }, () => cardOf(level, roll, run.emblems)).flat());
    if (drops.length) { const got = grant(won, drops, roll); won = got.run; result.loot = got.loot; }
    return { run: done(won, result), show: { fight } };
  },

  /** Uses a thing. `on` is the id of one of yours, or the cell of an enemy. */
  use(run, { thing, on }, roll) {
    const { does } = THINGS[thing];
    const items = { ...run.items, [thing]: run.items[thing] - 1 };
    if (!items[thing]) delete items[thing];
    const { here } = run;
    let now = { ...run, items };
    const show = { used: thing, on };
    if (does.flee) return { run: over(now, 'home'), show };
    if (does.coin) return { run: { ...now, here: { ...here, picks: here.cards.length } }, show };
    if (does.foresee) {
      const fate = { ...run.fate };
      for (let zone = run.next; zone < run.next + does.foresee && zone < LAST; zone += 1) fate[zone] = kindOf(run, zone, roll);
      return { run: { ...now, fate }, show };
    }
    if (does.bribe) {
      const worked = roll(100) <= Math.round(100 * (1 - BRIBE_FADES * (run.zone - 1)));
      show.worked = worked;
      return { run: worked ? { ...now, here: { ...here, against: { ...here.against, [on]: { ...here.against[on], bribed: 1 } } } } : now, show };
    }
    if (does.poison) { show.n = roll(does.poison); return { run: { ...now, here: { ...here, against: { ...here.against, [on]: { ...here.against[on], ...does.gifts, poison: show.n } } } }, show }; }
    if (does.herring) {
      const [cell] = draw(freeCells(run).filter((one) => !here.herrings?.includes(one) && !here.puddles?.some((wet) => wet.cell === one)), 1, roll);
      return cell ? { run: { ...now, here: { ...here, herrings: [...(here.herrings ?? []), cell] } }, show: { ...show, cell } } : { run, show: { ...show, full: true } };
    }
    if (THINGS[thing].on === 'foe') return { run: { ...now, here: { ...here, against: { ...here.against, [on]: { ...here.against[on], ...does.gifts } } } }, show };
    // A med kit is for pets.
    if (THINGS[thing].on === 'pet' && !petsOf(run).some((one) => one.id === on)) return { run, show: {} };
    const changes = (one) => {
      let next = does.wash ? wash(one, does.wash) : one;
      if (does.heal) next = heal(next, does.heal);
      if (does.charge) next = { ...next, charge: Math.min(T.CHARGE_MAX, next.charge + does.charge) };
      if (does.shield) next = { ...next, shield: Math.min(Math.round(fullOf(next) * T.SHIELD_CAP), (next.shield ?? 0) + Math.round(fullOf(next) * does.shield)) };
      if (does.sweet) next = raiseBy(next, 'sweet', T.SWEET, does.sweet);
      return next;
    };
    now = { ...now, army: run.army.map((one) => (one.alive && (THINGS[thing].on === 'team' || one.id === on) ? changes(one) : one)) };
    if (does.gifts) now.here = { ...here, gifts: { ...here.gifts, ...Object.fromEntries((THINGS[thing].on === 'team' ? living(run).map(({ id }) => id) : [on]).map((id) => [id, { ...here.gifts[id], ...does.gifts }])) } };
    return { run: now, show };
  },

  /** On to the next zone, past a Rest if there is one on the way that has not been used. */
  go(before, _, roll) {
    const run = { ...before, army: lineUp(before.army) };
    if (run.detour) return { run: goRound(run, roll) };
    // Four cards in the temple, face down, in any order.
    if (run.zone === LAST) return { run: { ...run, phase: 'temple', here: { kind: 'temple', ground: 'poison', stage: 'asks', cards: draw(TEMPLE, TEMPLE.length, roll), picks: TEMPLE_PICKS, taken: [], sum: [] }, count: run.count + 1 } };
    const rest = RESTS.find((zone) => run.zone < zone && zone <= run.next && !run.rested.includes(zone));
    if (rest) return { run: { ...run, phase: 'rest', here: { kind: 'rest', at: rest, ground: 'poison', stage: 'asks' }, count: run.count + 1 } };
    return { run: arrive(run, run.next, roll) };
  },
  /** Everyone loses one debuff at random and gets some health back, and then you go on (the friend). All honey wears off (the owner, 1 January 2027). */
  rest(run, _, roll) {
    const share = REST_HEALS + (SUPPORTS[run.support].nurse ?? 0);
    const washed = {};
    const army = run.army.map((one) => {
      if (!one.alive) return one;
      const [off] = draw(debuffsOf(one), 1, roll);
      if (off) washed[one.id] = off;
      return heal(sober(off ? wash(one, [off]) : one), share);
    });
    return { run: { ...run, army, rested: [...run.rested, run.here.at], here: { ...run.here, stage: 'done', result: { healed: share, washed, ...(hasHoney(run) && { sobered: true }) } } } };
  },
  home: (run) => ({ run: over(run, 'home', run.phase === 'temple' ? { isClear: true } : {}) }),

  /* At the water, see water.js. */
  lure: water.act('lure', { done, finds: hookedOn }), rod: water.act('rod', { done }), fish: water.act('fish', { done }), cast: water.act('cast', { done }),
  /** The last fish is in, and with every one you caught the Bramblelure is a little nearer (the friend). */
  reel(run, args, roll) {
    return water.act('reel', { finds: hookedOn, done: (now, { loot, ...result }) => {
      const { got, hooked = [] } = now.here.fishing;
      const sum = { ...result, others: hooked.length, loot: stacked([...loot, ...hooked.flatMap((one) => one.loot ?? [])]), ...(hooked.some((one) => one.emblem) && { emblem: 'fish' }) };
      const from = now.taming.lure ?? 0;
      const to = Math.min(LURE_BAR.need, from + got.reduce((n, { perfect }) => n + (perfect ? LURE_BAR.perfect : LURE_BAR.each), 0));
      return to > from ? done({ ...now, taming: { ...now.taming, lure: to } }, { ...sum, lure: { from, to, need: LURE_BAR.need } }) : done(now, sum);
    } })(run, args, roll);
  },
};

/** What can be done right now, by name. */
export function choices(run) {
  const { phase, here } = run;
  if (phase === 'start') return ['embark'];
  if (phase === 'end') return [];
  const usable = Object.keys(run.items).filter((id) => { const { when, on } = THINGS[id]; if (on === 'pet' && !petsOf(run).length) return false; return (when === 'setup' && here.stage === 'setup') || (when === 'rest' && phase === 'rest' && here.stage === 'asks') || (when === 'cards' && here.kind === 'treasure' && here.stage === 'asks' && !here.taken.length); });
  const use = usable.length ? ['use'] : [];
  if (here.stage === 'waits') return ['meet'];
  if (here.stage === 'setup') return ['place', 'fight', ...use];
  if (here.stage === 'vex') return ['fight'];
  if (here.stage === 'between') return [phase === 'temple' ? 'spin' : 'open'];
  if (here.stage === 'done') return [phase === 'temple' ? 'home' : 'go'];
  if (phase === 'temple') return ['card'];
  if (phase === 'rest') return ['rest', 'home', ...use];
  if (here.kind === 'treasure') return ['card', ...use];
  if (here.fishing) return water.choices(here.fishing);
  return { immunity_plant: ['ally'], secret_spring: ['pet'], merchant: ['trade', 'leave'], merchant_two: ['trade', 'leave'], poachers: ['stand', 'leave'], taming: ['stand', 'leave'], poacher_camp: ['stand', 'pay', ...(here.price && canDeal(run) ? ['deal'] : [])], sphinx: here.riddle ? ['answer'] : ['riddle'] }[here.id];
}
export const usableNow = (run) => (choices(run).includes('use') ? Object.keys(run.items).filter((id) => THINGS[id].on !== 'pet' || petsOf(run).length).filter((id) => THINGS[id].when === { setup: 'setup' }[run.here.stage] || (run.phase === 'rest' && THINGS[id].when === 'rest') || (run.here.kind === 'treasure' && THINGS[id].when === 'cards')) : []);

/** Does it. Returns { run, show }: `show` has the `fight` to play, what was `used`, or what happened at the `water`. */
export function act(run, what, args, roll) {
  if (!choices(run).includes(what)) throw new Error(`${what} is not possible now.`);
  const { run: next, show = {} } = ACTS[what](run, args ?? {}, roll);
  return { run: next, show };
}
export { TRADERS, RATES };
