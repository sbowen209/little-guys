/**
 * @file rules/run.js
 * @description One hero's way through the swamp, zone by zone, after the friend's guide (docs/swamp-redux/GUIDE.md). Pure: act() takes a run and what
 * you do, and returns a new run and what there is to show. No React, no Math.random: `roll(n)` is 1 to n.
 *
 *   run = { hero, army, support, items, zone, phase, here, next, trail, fate, used, rested, marks, haul, exp, wins, taming, log, end, ... }
 *     phase   'start' before you embark, 'zone', 'rest' and 'end'
 *     here    what waits in this zone. `stage` is how far that is: 'waits' until your army stands there, 'setup' before a fight, 'asks' for an answer,
 *             'done' when you can go on. `result` is what came of it: { says, loot, ... }
 *     trail   { zone: kind } where you have been       fate { zone: kind } what is known of the zones ahead
 *     used    { level: [explore, ...] } none of them comes twice on a level       rested the Rests that are used up, by the zone after them
 *     marks   { curse, blessing } for the next treasure chest
 *     fought  the levels on which there has been a fight, for whoever is looking for trouble
 *     end     'home' or 'lost'. With `isBeta` it ended because there is no more yet. With `saved` Angela kept the loot
 */

import { RATES, offerFor, traderOf, TRADERS, TRADER_DIE } from '../../Adventure/data/traders.js';
import { rollSigil } from '../../Adventure/data/sigils.js';
import { simulate } from '../../SquadBattler/rules/simulate.js';
import { CELLS } from '../../SquadBattler/rules/grid.js';
import { TUNING as T } from '../../SquadBattler/rules/tuning.js';
import '../data/creatures.js';
import { BERRIES, BUDDIES, DUST, EXPLORES, KINDS, LAST, POOLS, RELAX, RESTS, REST_HEALS, TAMES, TREASURES, barredIn, levelOf } from '../data/finds.js';
import { HEROES } from '../data/heroes.js';
import { GRADE_DIE, GROUNDS, GROUND_IDS, NOT_EASY, PLANT_LEVEL, PUDDLES, TEAMS, aceOn, foeOn, gradeOf } from '../data/teams.js';
import { BRIBE_FADES, SENTINEL, SUPPORTS, THINGS, TOXINS } from '../data/things.js';
import { comeOut, debuffsOf, draw, heal, hurt, lineUp, muster, slotOf, wash } from './army.js';
import * as water from './water.js';

const pickFrom = (roll) => (list) => list[roll(list.length) - 1];
const between = (roll, [least, most]) => least - 1 + roll(most - least + 1);
export const captainOf = (run) => run.army.find((one) => one.captain);
export const living = (run) => run.army.filter((one) => one.alive);
const freeCells = (run) => CELLS.filter((cell) => !living(run).some((one) => one.cell === cell));

export function newRun({ hero, level, cells, ace, helpers, taming, log }, roll) {
  const pick = pickFrom(roll);
  const support = pick(helpers);
  const { gives, sixth } = SUPPORTS[support];
  const items = {};
  for (const one of gives) items[Array.isArray(one) ? pick(one) : one] = 1;
  return {
    hero, level, army: muster(cells, hero, level, ace), support, items, zone: 0, phase: 'start', here: null, next: 1, trail: {}, fate: {}, used: { 1: [], 2: sixth ? [sixth] : [] },
    fought: [], rested: [], marks: {}, haul: {}, exp: 0, wins: 0, taming: { ...taming }, log, end: null, count: 0,
  };
}

/* ── WHAT WAITS IN A ZONE ────────────────────────────────────────── */

/** What a support has made sure of. */
const isSettled = (run, zone) => zone === LAST && Boolean(SUPPORTS[run.support].sixth);
/** A run from before this was counted only has its trail. */
const hasFought = (run, level) => (run.fought ? run.fought.includes(level) : Object.entries(run.trail).some(([zone, kind]) => kind === 'combat' && levelOf(Number(zone)) === level));
/**
 * Looking for Trouble (Shiva, the owner): the last zone before a Rest is a fight if there has been none in the two before it. A fight in an event counts
 * as one. What is already known of that zone goes first, and so does a support who decides about it. Whoever skips it is past it, and whoever comes
 * back to it, or skips to it, finds the fight there. It is never an easy one: medium two times out of three, and hard otherwise.
 */
export const isTrouble = (run, zone) => HEROES[run.hero].trouble && zone % 3 === 0 && zone <= LAST && !run.fate[zone] && !isSettled(run, zone) && !hasFought(run, levelOf(zone));
const kindOf = (run, zone, roll) => run.fate[zone] ?? (isSettled(run, zone) ? 'explore' : isTrouble(run, zone) ? 'combat' : pickFrom(roll)(KINDS));

function battlefield(run, foes, ground, level, roll) {
  const { puddle } = GROUNDS[ground];
  const cells = foes.map(({ cell }) => cell);
  const brambles = puddle ? [] : draw(CELLS.filter((cell) => !cells.includes(cell)), level, roll).map((cell) => foeOn(level, 'bramble', cell));
  return { ground, foes: [...foes, ...brambles], puddles: puddle ? draw(freeCells(run), level, roll).map((cell) => ({ side: 0, cell, kind: puddle, ...PUDDLES[level] })) : [], stage: 'setup', gifts: {}, against: {} };
}

function arrive(run, zone, roll) {
  const pick = pickFrom(roll);
  const level = levelOf(zone);
  const kind = kindOf(run, zone, roll);
  const fate = { ...run.fate };
  delete fate[zone];
  const base = { ...run, zone, next: zone + 1, phase: 'zone', fate, trail: { ...run.trail, [zone]: kind }, count: run.count + 1 };
  if (kind === 'combat') {
    const trouble = isTrouble(run, zone);
    const grade = gradeOf(trouble ? NOT_EASY + roll(GRADE_DIE - NOT_EASY) : roll(GRADE_DIE));
    const { name, foes } = pick(TEAMS[level][grade]);
    return { ...base, here: { kind, grade, name, ...(trouble && { trouble }), ...battlefield(run, foes, pick(GROUND_IDS), level, roll) } };
  }
  if (kind === 'treasure') {
    const isEmpty = Boolean(run.marks.curse);
    // Three different ones, by what they are and not by how often they are in the pool.
    const seen = new Set();
    const cards = draw(TREASURES[level], TREASURES[level].length, roll).filter((does) => { const key = JSON.stringify(does); return !seen.has(key) && seen.add(key); }).slice(0, 3);
    return { ...base, marks: isEmpty ? { ...run.marks, curse: false } : { ...run.marks, blessing: false }, here: { kind, ground: pick(GROUND_IDS), stage: 'waits', isEmpty, cards: isEmpty ? [] : cards, picks: run.marks.blessing && !isEmpty ? 2 : 1, taken: [], isBlessed: Boolean(run.marks.blessing) && !isEmpty } };
  }
  const { sixth } = SUPPORTS[run.support];
  const pool = POOLS[level].filter((id) => !run.used[level].includes(id) && !barredIn(zone).includes(id) && !(id === 'lost_in_woods' && living(run).length < 2));
  const id = zone === LAST && sixth ? sixth : pick(pool);
  const what = EXPLORES[id];
  const used = { ...run.used, [level]: [...new Set([...run.used[level], id])] };
  const here = { kind, id, ground: what.ground ?? pick(GROUND_IDS), stage: 'waits' };
  if (what.kind === 'volley') {
    const middle = what.middle ? [{ id: what.middle, cell: 5, level: PLANT_LEVEL[level] }] : [];
    const free = CELLS.filter((cell) => !middle.length || cell !== 5);
    const others = Object.entries(what.who).flatMap(([who, many]) => Array.from({ length: Array.isArray(many) ? between(roll, many) : many }, () => who));
    here.foes = [...middle, ...draw(free, others.length, roll).map((cell, i) => ({ id: others[i], cell, level: PLANT_LEVEL[level] }))];
  }
  // It is alone, so it is its own Ace.
  if (what.kind === 'fight') Object.assign(here, { name: what.name, ...battlefield(run, [], here.ground, level, roll), foes: [aceOn(level, id, 8)], puddles: [] });
  if (id === 'wandering_buddy') here.who = pick(BUDDIES);
  if (id === 'sentinel') here.gives = pick(SENTINEL);
  if (id === 'fishing_hole') here.fishing = water.begin(SUPPORTS[run.support].angler);
  return { ...base, used, here };
}

/* ── WHAT YOU GET ────────────────────────────────────────────────── */

/** Adds finds to a run. Returns the run and [{ item, n, rolls }]: `rolls` when a support had it rolled twice. */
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
    put(what, Math.max(...rolls), rolls.length > 1 ? { rolls } : {});
  }
  return { run: next, loot };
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
    const cards = Array.from({ length: roll(4) }, () => pickFrom(roll)(TREASURES[roll(2)]));
    let now = run;
    const loot = [];
    for (const does of cards) { const got = grant(now, does, roll); now = got.run; loot.push(...got.loot); }
    return done(now, { loot, cards: cards.length });
  },
  poison_berries: (run) => unlessLost(each(run, (one) => { const after = hurt(one, BERRIES); return after.alive ? { ...after, status: { ...after.status, sickened: { amount: 1, power: 1 } } } : after; }), {}),
  lost_in_woods(run, roll) {
    const gone = pickFrom(roll)(living(run).filter((one) => !one.captain));
    return done({ ...run, army: run.army.map((one) => (one === gone ? { ...one, alive: false, hp: 0, shield: 0, status: {}, lost: true } : one)) }, { gone: gone.id });
  },
  rest_and_relax: (run) => done(each(run, (one) => heal(one, RELAX[levelOf(run.zone)])), { healed: RELAX[levelOf(run.zone)] }),
  healthy_herbs: (run) => take(run, 'healthy_herb'),
  sentinel: (run) => take(run, run.here.gives),
  wandering_buddy(run, roll) {
    const [cell] = draw(freeCells(run), 1, roll);
    return done({ ...run, army: [...run.army, { id: run.here.who, cell, level: 1, hp: null, charge: T.CHARGE_START, status: {}, falls: 0, alive: true, guest: true }] }, { joined: run.here.who });
  },
};
const take = (run, thing) => done({ ...run, items: { ...run.items, [thing]: (run.items[thing] ?? 0) + 1 } }, { thing });

/** The plants do their thing. Returns the fight to play as well. */
function volley(run, seed, roll) {
  const { loot: item } = EXPLORES[run.here.id];
  const fight = simulate({ teamA: living(run).map((one) => slotOf(one)), teamB: run.here.foes, seed, volley: true, swamp: true });
  const after = { ...run, army: comeOut(run.army, fight.after) };
  if (!captainOf(after).alive) return { run: over(done(after, {}), 'lost'), show: { fight } };
  const got = item ? grant(after, [{ loot: item, n: 1 }], roll) : { run: after, loot: [] };
  return { run: done(got.run, { loot: got.loot }), show: { fight } };
}

/* ── WHAT YOU DO ─────────────────────────────────────────────────── */

const ACTS = {
  embark: (run, _, roll) => ({ run: arrive(run, 1, roll) }),

  /** Your army stands there, and what waits begins. */
  meet(run, { seed }, roll) {
    const { kind, id } = run.here;
    if (kind === 'treasure') return { run: run.here.isEmpty ? done(run, { isEmpty: true }) : { ...run, here: { ...run.here, stage: 'asks' } } };
    const what = EXPLORES[id];
    if (what.kind === 'volley') return volley(run, seed, roll);
    if (what.kind === 'merchant') {
      const who = traderOf(roll(TRADER_DIE));
      const offer = offerFor(run.haul, who, roll);
      if (offer) return { run: { ...run, here: { ...run.here, stage: 'asks', who, offer } } };
      const got = grant(run, pickFrom(roll)(TREASURES[1].filter((does) => does.length)), roll);
      return { run: done({ ...got.run, here: { ...run.here, who } }, { loot: got.loot, isGift: true }) };
    }
    if (what.kind === 'fishing' || what.asks) return { run: { ...run, here: { ...run.here, stage: 'asks' } } };
    return { run: EVENTS[id](run, roll) };
  },
  /** Which of yours eats the Immunity Plant. What it has of either already is gone too. */
  ally: (run, { id }) => ({ run: done({ ...run, army: run.army.map((one) => (one.id === id ? { ...wash(one, TOXINS), warded: true } : one)) }, { warded: id }) }),
  /** Sigil Dust. It is always safe for now (the owner). */
  take(run, _, roll) { const got = grant(run, [{ loot: 'sigil_dust', d: DUST }], roll); return { run: done(got.run, { loot: got.loot }) }; },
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
    return { run: taken.length >= run.here.picks ? done(now, { loot: taken.flatMap(({ loot }) => loot) }) : now };
  },

  /** Moves one of yours before a fight. Whoever stands there trades places. Nobody can be put in a puddle. */
  place(run, { id, cell }) {
    const from = run.army.find((one) => one.id === id && one.alive).cell;
    if (run.here.puddles?.some((one) => one.cell === cell)) return { run };
    return { run: { ...run, army: run.army.map((one) => (!one.alive ? one : one.id === id ? { ...one, cell } : one.cell === cell ? { ...one, cell: from } : one)) } };
  },
  fight(run, { seed }, roll) {
    const { here } = run;
    const level = levelOf(run.zone);
    const teamA = living(run).map((one) => slotOf(one, here.gifts[one.id]));
    const teamB = here.foes.map((foe) => ({ ...foe, ...(here.against[foe.cell] && { gifts: here.against[foe.cell] }) }));
    const fight = simulate({ teamA, teamB, seed, puddles: here.puddles, swamp: true });
    const fought = [1, 2, 3, 4].filter((one) => one === level || hasFought(run, one));
    const now = { ...run, fought, army: comeOut(run.army, fight.after), here: { ...here, stage: 'done' } };
    if (!captainOf(now).alive || fight.winner !== 0) return { run: over(done(now, {}), 'lost'), show: { fight } };
    const exp = level + (SUPPORTS[run.support].exp ?? 0);
    const result = { won: true, exp };
    const won = { ...now, exp: run.exp + exp, wins: run.wins + 1 };
    const tame = TAMES[here.id];
    if (tame) {
      const rolls = SUPPORTS[run.support].tames ? [roll(tame.die), roll(tame.die)] : [roll(tame.die)];
      const had = run.taming[here.id] ?? 0;
      Object.assign(result, { tamed: { id: here.id, rolls, from: had, to: Math.min(tame.need, had + Math.max(...rolls)), need: tame.need } });
      won.taming = { ...run.taming, [here.id]: result.tamed.to };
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
    if (does.poison) { show.n = roll(does.poison); return { run: { ...now, here: { ...here, against: { ...here.against, [on]: { ...here.against[on], poison: show.n } } } }, show }; }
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
  return { immunity_plant: ['ally'], sigil_dust: ['take', 'leave'], merchant: ['trade', 'leave'] }[here.id];
}
export const usableNow = (run) => (choices(run).includes('use') ? Object.keys(run.items).filter((id) => THINGS[id].when === { setup: 'setup' }[run.here.stage] || (run.phase === 'rest' && THINGS[id].when === 'rest') || (run.here.kind === 'treasure' && THINGS[id].when === 'cards')) : []);

/** Does it. Returns { run, show }: `show` has the `fight` to play, what was `used`, or what happened at the `water`. */
export function act(run, what, args, roll) {
  if (!choices(run).includes(what)) throw new Error(`${what} is not possible now.`);
  const { run: next, show = {} } = ACTS[what](run, args ?? {}, roll);
  return { run: next, show };
}
export { TRADERS, RATES };
