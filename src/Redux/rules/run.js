/**
 * @file rules/run.js
 * @description One hero's way through the swamp, zone by zone, after the friend's guide (docs/swamp-redux/GUIDE.md). Pure: act() takes a run and what
 * you do, and returns a new run and what there is to show. No React, no Math.random: `roll(n)` is 1 to n.
 *
 *   run = { hero, army, support, items, zone, phase, here, next, trail, fate, used, rested, marks, haul, exp, wins, taming, log, end, ... }
 *     phase   'start' before you embark, 'zone', 'rest' and 'end'
 *     here    what waits in this zone. `stage` is how far that is: 'waits' until your army stands there, 'setup' before a fight, 'asks' for an answer,
 *             'done' when you can go on. `result` is what came of it: { says, loot, ... }. `level` is that of the zone, which an Abnormality can raise
 *     trail   { zone: kind } where you have been       fate { zone: kind } what is known of the zones ahead
 *     rested  the Rests that are used up, by the zone after them                  pity   { high, medium, low } how many Explores each has not come up in
 *     marks   { curse, blessing } for the next treasure chest, { champions: [...] } for the next fights, and { abnormal } for the next zone
 *     emblems [id, ...] what stands behind your army       detour how many times you have gone round already, or null
 *     fought  the levels on which there has been a fight, for whoever is looking for trouble
 *     end     'home' or 'lost'. With `isBeta` it ended because there is no more yet. With `saved` Angela kept the loot
 */

import { RATES, offerFor, traderOf, TRADERS, TRADER_DIE } from '../../Adventure/data/traders.js';
import { rollSigil } from '../../Adventure/data/sigils.js';
import { simulate } from '../../SquadBattler/rules/simulate.js';
import { CELLS } from '../../SquadBattler/rules/grid.js';
import { TUNING as T } from '../../SquadBattler/rules/tuning.js';
import { GOONS } from '../data/creatures.js';
import { BERRIES, BOUNTY_EACH, DETOURS, DETOUR_ENDS, DUST_EACH, EXPLORES, KINDS, LAST, LEFT_BEHIND, ORBS, PITY, RELAX, RESTS, REST_HEALS, SIXTH, TAMES, TREASURES, buddiesFor, cagedFor, levelOf, poolFor, tierOf, weightOf } from '../data/finds.js';
import { HEROES } from '../data/heroes.js';
import { CHAMPIONS, GRADE_DIE, GROUNDS, GROUND_IDS, NOT_EASY, PLANT_LEVEL, PUDDLES, aceOn, foeOn, gradeOf, outlandTeam, promote, teamFor } from '../data/teams.js';
import { BRIBE_FADES, SENTINEL, SUPPORTS, THINGS, TOXINS, emblemsOf } from '../data/things.js';
import { chargeUp, comeOut, debuffsOf, draw, fullOf, heal, healthOf, hurt, joinArmy, lineUp, muster, slotOf, takesCharge, wash } from './army.js';
import * as water from './water.js';

const pickFrom = (roll) => (list) => list[roll(list.length) - 1];
const between = (roll, [least, most]) => least - 1 + roll(most - least + 1);
export const captainOf = (run) => run.army.find((one) => one.captain);
export const living = (run) => run.army.filter((one) => one.alive);
const freeCells = (run) => CELLS.filter((cell) => !living(run).some((one) => one.cell === cell));
/** The level of the zone you stand in. A run from before an Abnormality could raise it goes by the zone. */
export const levelHere = (run) => run.here?.level ?? levelOf(run.zone);

export function newRun({ hero, level, cells, ace, helpers, taming, log, pity = {} }, roll) {
  const pick = pickFrom(roll);
  const support = pick(helpers);
  const { gives } = SUPPORTS[support];
  const items = {};
  for (const one of gives) items[Array.isArray(one) ? pick(one) : one] = 1;
  return {
    hero, level, army: muster(cells, hero, level, ace), support, items, zone: 0, phase: 'start', here: null, next: 1, trail: {}, fate: {}, pity: { ...pity }, emblems: [], detour: null,
    fought: [], rested: [], marks: {}, haul: {}, exp: 0, wins: 0, taming: { ...taming }, log, end: null, count: 0,
  };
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
export const isTrouble = (run, zone) => HEROES[run.hero].trouble && zone % 3 === 0 && zone <= LAST && !run.fate[zone] && !isSettled(run, zone) && !hasFought(run, levelOf(zone));
const kindOf = (run, zone, roll) => run.fate[zone] ?? (isSettled(run, zone) ? 'explore' : isTrouble(run, zone) ? 'combat' : pickFrom(roll)(KINDS));

const FIGHT = { stage: 'setup', gifts: {}, against: {}, herrings: [] };
/** Up to as many puddles or Brambles as the level of the zone (the friend: "1dX, where X = level"). */
function battlefield(run, foes, ground, level, roll) {
  const { puddle } = GROUNDS[ground];
  const cells = foes.map(({ cell }) => cell);
  const many = roll(level);
  const brambles = puddle ? [] : draw(CELLS.filter((cell) => !cells.includes(cell)), many, roll).map((cell) => foeOn(level, 'bramble', cell));
  return { ground, foes: [...foes, ...brambles], puddles: puddle ? draw(freeCells(run), many, roll).map((cell) => ({ side: 0, cell, kind: puddle, ...PUDDLES[level] })) : [], ...FIGHT };
}

/** The plants of an event, and what they guard in the middle. */
function planted(what, level, roll) {
  const middle = what.middle ? [{ id: what.middle, cell: 5, level: PLANT_LEVEL[level] }] : [];
  const others = Object.entries(what.who).flatMap(([who, many]) => Array.from({ length: Array.isArray(many) ? between(roll, many) : many }, () => who));
  return [...middle, ...draw(CELLS.filter((cell) => !middle.length || cell !== 5), others.length, roll).map((cell, i) => ({ id: others[i], cell, level: PLANT_LEVEL[level] }))];
}

/** One card is two treasures of its level, together. If the first is nothing, so is the card (the friend). */
function cardOf(level, roll) {
  const [first, second] = [0, 1].map(() => pickFrom(roll)(TREASURES[level]));
  return first.length ? [...first, ...second] : [];
}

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

function arrive(before, zone, roll) {
  const pick = pickFrom(roll);
  const { abnormal, ...marks } = before.marks;
  const run = { ...before, marks };
  const level = abnormal ? 4 : levelOf(zone);
  const kind = kindOf(run, zone, roll);
  const fate = { ...run.fate };
  delete fate[zone];
  const base = { ...run, zone, next: zone + 1, phase: 'zone', detour: null, fate, trail: { ...run.trail, [zone]: kind }, count: run.count + 1 };
  if (kind === 'combat') {
    const [champion, ...later] = run.marks.champions ?? [];
    const trouble = isTrouble(run, zone);
    // A champion is always met in a medium fight (the friend).
    const grade = champion ? 'medium' : gradeOf(trouble ? NOT_EASY + roll(GRADE_DIE - NOT_EASY) : roll(GRADE_DIE));
    const { name, foes } = teamFor(level, grade, roll);
    if (champion) base.marks = { ...run.marks, champions: later };
    return { ...base, here: { kind, level, grade, name, ...(trouble && { trouble }), ...(champion && { champion }), ...battlefield(run, champion ? promote(foes, champion) : foes, pick(GROUND_IDS), level, roll) } };
  }
  if (kind === 'treasure') {
    const isEmpty = Boolean(run.marks.curse);
    const cards = Array.from({ length: 3 }, () => cardOf(level, roll));
    return { ...base, marks: isEmpty ? { ...run.marks, curse: false } : { ...run.marks, blessing: false }, here: { kind, level, ground: pick(GROUND_IDS), stage: 'waits', isEmpty, cards: isEmpty ? [] : cards, picks: run.marks.blessing && !isEmpty ? 2 : 1, taken: [], isBlessed: Boolean(run.marks.blessing) && !isEmpty } };
  }
  const id = isSettled(run, zone) ? SUPPORTS[run.support].sixth : exploreFor(run, zone, level, roll);
  const what = EXPLORES[id];
  const here = { kind, id, level, ground: what.ground ?? pick(GROUND_IDS), stage: 'waits' };
  if (what.kind === 'volley') here.foes = planted(what, level, roll);
  if (what.kind === 'fight') {
    // Whoever is alone is its own Ace.
    const foes = what.poachers ? outlandTeam(level, gradeOf(roll(GRADE_DIE)), roll).foes : [aceOn(level, id, what.mimic ? 5 : 8)];
    Object.assign(here, FIGHT, { name: what.name, foes, puddles: [] }, (what.poachers || what.mimic) && { stage: 'waits' });
    // It looks like any other chest, on the way at the top as well (the friend).
    if (what.mimic) base.trail = { ...base.trail, [zone]: 'treasure' };
  }
  if (id === 'wandering_buddy') here.who = pick(buddiesFor(run));
  if (id === 'sentinel') here.gives = pick(SENTINEL[level]);
  if (id === 'caution_ahead') here.locks = pick(KINDS);
  if (id === 'fishing_hole') here.fishing = water.begin(SUPPORTS[run.support].angler);
  return { ...base, pity: waited(run.pity, id), here };
}

/** Once more round: another place where something grows, and nothing on the way at the top moves. */
function goRound(run, roll) {
  const id = pickFrom(roll)(DETOURS);
  const level = levelHere(run);
  return { ...run, count: run.count + 1, here: { kind: 'explore', id, level, ground: EXPLORES[id].ground, stage: 'waits', foes: planted(EXPLORES[id], level, roll), detour: run.detour } };
}

/* ── WHAT YOU GET ────────────────────────────────────────────────── */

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
    if (item === 'exp') next.exp += n; else next.haul[item] = (next.haul[item] ?? 0) + n;
    loot.push({ item, n, ...more });
  };
  for (const { loot: item, oneOf, n, d } of does) {
    const what = item ?? pickFrom(roll)(oneOf);
    if (what === 'sigil') { const { id } = rollSigil(roll, sigils); put(id, 1); continue; }
    if (!d) { put(what, n ?? 1); continue; }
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
/** The run ends the moment its hero falls, whatever else is going on (the friend). */
const unlessLost = (run, result) => (captainOf(run).alive ? done(run, result) : over(done(run, result), 'lost'));
const each = (run, change) => ({ ...run, army: run.army.map((one) => (one.alive ? change(one) : one)) });

/* ── EXPLORE ─────────────────────────────────────────────────────── */

const EVENTS = {
  treasure_lost: (run) => done({ ...run, marks: { ...run.marks, curse: true } }, {}),
  treasure_doubled: (run) => done({ ...run, marks: { ...run.marks, blessing: true } }, {}),
  lucky_coin: (run) => take(run, 'lucky_coin'),
  lost: (run) => done({ ...run, next: run.zone - 1 }, {}),
  skip_ahead: (run) => done({ ...run, next: run.zone + 2 }, {}),
  left_supplies(run, roll) {
    const cards = between(roll, LEFT_BEHIND);
    const got = grant(run, Array.from({ length: cards }, () => cardOf(roll(2), roll)).flat(), roll);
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
    const cells = draw(freeCells(run), GOONS.length, roll);
    return done(GOONS.reduce((now, id, i) => joinArmy(now, { id, cell: cells[i], level: levelHere(run), fixed: true }), run), { joined: GOONS[0], many: GOONS.length });
  },
  poison_berries: (run) => unlessLost(each(run, (one) => { const after = hurt(one, BERRIES); return after.alive ? { ...after, status: { ...after.status, sickened: { amount: 1, power: 1 } } } : after; }), {}),
  lost_in_woods(run, roll) {
    const gone = pickFrom(roll)(living(run).filter((one) => !one.captain));
    return done({ ...run, army: run.army.map((one) => (one === gone ? { ...one, alive: false, hp: 0, shield: 0, status: {}, lost: true } : one)) }, { gone: gone.id });
  },
  rest_and_relax: (run) => done(each(run, (one) => heal(one, RELAX[levelHere(run)])), { healed: RELAX[levelHere(run)] }),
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
  for (let zone = run.next; zone < run.next + 2 && zone <= LAST; zone += 1) fate[zone] = isSettled(run, zone) ? 'explore' : kind;
  return done({ ...run, fate }, { locked: kind });
}
/** What some of them only say on their card (data/finds.js). */
function byCard(run) {
  const { champion, emblem, marks } = EXPLORES[run.here.id];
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
const take = (run, thing) => done({ ...run, items: { ...run.items, [thing]: (run.items[thing] ?? 0) + 1 } }, { thing });

/** The plants do their thing. Returns the fight to play as well. */
function volley(run, seed, roll) {
  const { loot: item } = EXPLORES[run.here.id];
  const fight = simulate({ teamA: living(run).map((one) => slotOf(one)), teamB: run.here.foes, seed, volley: true, swamp: true, emblems: [emblemsOf(run.emblems), null] });
  const after = { ...run, army: comeOut(run.army, fight.after) };
  if (!captainOf(after).alive) return { run: over(done(after, {}), 'lost'), show: { fight } };
  const got = item ? grant(after, [{ loot: item, n: 1 }], roll) : { run: after, loot: [] };
  if (!run.here.detour) return { run: done(got.run, { loot: got.loot }), show: { fight } };
  // 1 in 4 that this was all of the detour, then 2 in 4, 3 in 4, and after the fourth it is.
  const isOut = roll(100) <= Math.round(100 * DETOUR_ENDS[run.here.detour - 1]);
  return { run: { ...done(got.run, { loot: got.loot, isOut }), detour: isOut ? null : run.here.detour + 1 }, show: { fight } };
}

/* ── WHAT YOU DO ─────────────────────────────────────────────────── */

const ACTS = {
  embark: (run, _, roll) => ({ run: arrive(run, 1, roll) }),

  /** Your army stands there, and what waits begins. */
  meet(run, { seed }, roll) {
    const { kind, id } = run.here;
    if (kind === 'treasure') return { run: run.here.isEmpty ? done(run, { isEmpty: true }) : orbsFor({ ...run, here: { ...run.here, stage: 'asks' } }, roll) };
    const what = EXPLORES[id];
    if (what.mimic) return { run: { ...run, here: { ...run.here, stage: 'setup' } } };
    if (what.swaps) {
      const [from, to] = draw(Object.keys(run.haul), 2, roll);
      return { run: { ...run, here: { ...run.here, stage: 'asks', offer: { from, n: run.haul[from], to, m: run.haul[to], doubles: true } } } };
    }
    if (what.kind === 'volley') return volley(run, seed, roll);
    if (what.kind === 'merchant') {
      const who = traderOf(roll(TRADER_DIE));
      const offer = offerFor(run.haul, who, roll);
      if (offer) return { run: { ...run, here: { ...run.here, stage: 'asks', who, offer } } };
      const got = grant(run, pickFrom(roll)(TREASURES[1].filter((does) => does.length)), roll);
      return { run: done({ ...got.run, here: { ...run.here, who } }, { loot: got.loot, isGift: true }) };
    }
    if (what.kind === 'fishing' || what.asks || what.poachers) return { run: { ...run, here: { ...run.here, stage: 'asks' } } };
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
  /** Sigil Dust. It is always safe for now (the owner). */
  take(run, _, roll) { const got = grant(run, [{ loot: 'sigil_dust', d: DUST_EACH * run.zone }], roll); return { run: done(got.run, { loot: got.loot }) }; },
  leave: (run) => ({ run: done(run, { left: true }) }),
  trade(run) {
    const { from, n, to, m } = run.here.offer;
    const haul = { ...run.haul, [from]: run.haul[from] - n, [to]: (run.haul[to] ?? 0) + m };
    if (haul[from] <= 0) delete haul[from];
    return { run: done({ ...run, haul }, { loot: [{ item: to, n: m }], gave: [{ item: from, n }] }) };
  },
  /** Turns over a treasure card. The last one you can take ends it. */
  card(run, { at }, roll) {
    const got = grant(run, run.here.cards[at], roll);
    const taken = [...run.here.taken, { at, loot: got.loot }];
    const now = { ...got.run, here: { ...run.here, taken } };
    return { run: taken.length >= run.here.picks ? done(now, { loot: stacked(taken.flatMap(({ loot }) => loot)) }) : now };
  },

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
    const level = levelHere(run);
    const teamA = sideOf(run, here.gifts);
    const teamB = here.foes.map((foe) => ({ ...foe, ...(here.against[foe.cell] && { gifts: here.against[foe.cell] }) }));
    const fight = simulate({ teamA, teamB, seed, puddles: here.puddles, swamp: true, emblems: [emblemsOf(run.emblems), null] });
    const fought = [1, 2, 3, 4].filter((one) => one === levelOf(run.zone) || hasFought(run, one));
    const now = { ...run, fought, army: comeOut(run.army, fight.after), here: { ...here, stage: 'done' } };
    if (!captainOf(now).alive || fight.winner !== 0) return { run: over(done(now, {}), 'lost'), show: { fight } };
    const exp = level + (SUPPORTS[run.support].exp ?? 0);
    const result = { won: true, exp };
    let won = { ...now, exp: run.exp + exp, wins: run.wins + 1 };
    // Whoever the poachers had in their cage comes along, and trusts you a little more for it.
    const caged = EXPLORES[here.id]?.poachers ? cagedFor(won) : [];
    const id = TAMES[here.id] ? here.id : caged.length ? pickFrom(roll)(caged) : null;
    if (id) {
      const tame = TAMES[id];
      const rolls = SUPPORTS[run.support].tames ? [roll(tame.die), roll(tame.die)] : [roll(tame.die)];
      const had = run.taming[id] ?? 0;
      Object.assign(result, { tamed: { id, rolls, from: had, to: Math.min(tame.need, had + Math.max(...rolls)), need: tame.need } });
      won.taming = { ...run.taming, [id]: result.tamed.to };
      const [cell] = here.id === id ? [] : draw(freeCells(won), 1, roll);
      if (cell) { won = joinArmy(won, { id, cell, level: level + 1 }); result.joined = id; }
    }
    if (here.champion) {
      const { orb, emblem } = CHAMPIONS[here.champion];
      const got = grant(won, [{ loot: orb, n: 1 }], roll);
      won = { ...got.run, emblems: [...(won.emblems ?? []), emblem] };
      Object.assign(result, { loot: got.loot, emblem });
    }
    if (EXPLORES[here.id]?.mimic) {
      const got = grant(won, Array.from({ length: 3 }, () => cardOf(level, roll)).flat(), roll);
      won = got.run;
      result.loot = got.loot;
    }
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
      for (let zone = run.next; zone < run.next + does.foresee && zone <= LAST; zone += 1) fate[zone] = kindOf(run, zone, roll);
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
    const changes = (one) => {
      let next = does.wash ? wash(one, does.wash) : one;
      if (does.heal) next = heal(next, does.heal);
      if (does.charge) next = { ...next, charge: Math.min(T.CHARGE_MAX, next.charge + does.charge) };
      return next;
    };
    now = { ...now, army: run.army.map((one) => (one.alive && (THINGS[thing].on === 'team' || one.id === on) ? changes(one) : one)) };
    if (does.gifts) now.here = { ...here, gifts: { ...here.gifts, [on]: { ...here.gifts[on], ...does.gifts } } };
    return { run: now, show };
  },

  /** On to the next zone, past a Rest if there is one on the way that has not been used. */
  go(before, _, roll) {
    const run = { ...before, army: lineUp(before.army) };
    if (run.detour) return { run: goRound(run, roll) };
    const rest = RESTS.find((zone) => run.zone < zone && zone <= run.next && !run.rested.includes(zone));
    if (rest) return { run: { ...run, phase: 'rest', here: { kind: 'rest', at: rest, ground: 'poison', stage: rest > LAST ? 'beta' : 'asks' }, count: run.count + 1 } };
    return { run: arrive(run, run.next, roll) };
  },
  /** Everyone loses one debuff at random and gets some health back, and then you go on (the friend). */
  rest(run, _, roll) {
    const share = REST_HEALS + (SUPPORTS[run.support].nurse ?? 0);
    const washed = {};
    const army = run.army.map((one) => {
      if (!one.alive) return one;
      const [off] = draw(debuffsOf(one), 1, roll);
      if (off) washed[one.id] = off;
      return heal(off ? wash(one, [off]) : one, share);
    });
    return { run: { ...run, army, rested: [...run.rested, run.here.at], here: { ...run.here, stage: 'done', result: { healed: share, washed } } } };
  },
  home: (run) => ({ run: over(run, 'home', run.here?.stage === 'beta' ? { isBeta: true } : {}) }),

  /* At the water, see water.js. */
  lure: water.act('lure', { done }), cast: water.act('cast', { done }), rod: water.act('rod', { done }), fish: water.act('fish', { done }), reel: water.act('reel', { done }),
};

/** What can be done right now, by name. */
export function choices(run) {
  const { phase, here } = run;
  if (phase === 'start') return ['embark'];
  if (phase === 'end') return [];
  const usable = Object.keys(run.items).filter((id) => { const { when } = THINGS[id]; return (when === 'setup' && here.stage === 'setup') || (when === 'rest' && phase === 'rest' && here.stage === 'asks') || (when === 'cards' && here.kind === 'treasure' && here.stage === 'asks' && !here.taken.length); });
  const use = usable.length ? ['use'] : [];
  if (here.stage === 'waits') return ['meet'];
  if (here.stage === 'setup') return ['place', 'fight', ...use];
  if (here.stage === 'done') return ['go'];
  if (here.stage === 'beta') return ['home'];
  if (phase === 'rest') return ['rest', 'home', ...use];
  if (here.kind === 'treasure') return ['card', ...use];
  if (here.fishing) return water.choices(here.fishing);
  return { immunity_plant: ['ally'], secret_spring: ['pet'], sigil_dust: ['take', 'leave'], merchant: ['trade', 'leave'], merchant_two: ['trade', 'leave'], poachers: ['stand', 'leave'] }[here.id];
}
export const usableNow = (run) => (choices(run).includes('use') ? Object.keys(run.items).filter((id) => THINGS[id].when === { setup: 'setup' }[run.here.stage] || (run.phase === 'rest' && THINGS[id].when === 'rest') || (run.here.kind === 'treasure' && THINGS[id].when === 'cards')) : []);

/** Does it. Returns { run, show }: `show` has the `fight` to play, what was `used`, or what happened at the `water`. */
export function act(run, what, args, roll) {
  if (!choices(run).includes(what)) throw new Error(`${what} is not possible now.`);
  const { run: next, show = {} } = ACTS[what](run, args ?? {}, roll);
  return { run: next, show };
}
export { TRADERS, RATES };
