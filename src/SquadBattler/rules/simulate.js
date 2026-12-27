/**
 * @file rules/simulate.js
 * @description Works out a whole fight from a seed and returns it as a list of
 * beats for the screen to play back. No React, no timers, no Math.random.
 *
 *   simulate({ teamA, teamB, seed, record }) -> { winner, rounds, actions, stats, beats }
 *
 * A team is a list of { id, cell, level, ace, home }, where id is a pet or enemy. `home` is the special
 * squares of its side (rules/home.js), the same for the whole team. Without a level,
 * The farm pets fight at their own (data/pets.js) and wild ones at 1. With record:false
 * nothing is saved but the outcome, which is what the balance tests use.
 *
 * Beats, in the order the screen sees them:
 *   round     a round begins
 *   windup    a unit steps up: move, target and the cells it will cover
 *   impact    one strike lands: `hits` says who, how much and how effective. A 'wild' special lands
 *             on anyone, friend or foe, and does no damage: `cellSide` says whose side it was
 *   hearts    a Healer's third Heart Counter heals someone
 *   stunned   a unit loses its turn: to a stun, to paralysis or to Shunt
 *   miss      a `blind` unit misses, or a Distracted one attacks an empty cell. When that one hits someone it did not mean to, its
 *             windup and impact are `astray`
 *   effect    a passive goes off (`shuffle` when it moved everyone), or someone is moved. `bolts` lists
 *             the cells lightning comes down on, struck or empty
 *   storm     a storm someone cast earlier strikes again (`bolts` too, the main one first)
 *   fit       a special with nobody to hit: its user throws a fit instead
 *   surrender a special with nobody to help: its user gives up, and the fight is over
 *   roundEnd  burn, poison, bleed, healing and Stagnation tick together, in one beat
 *   end       one squad is down
 *
 * A hit by an attack also has its damage `roll`, and the first beat of a unit's turn the `charging`
 * roll for its Special charge (dice.js). A windup says with what `edge` it goes for its target.
 *
 * A hit can say how it `look`s, what shield it `broke` and which buffs it `stripped`. A special that lands on a
 * free cell has no target: that cell is the first of `cells`. One used outside its user's turn is `called`.
 *
 * Every beat also has `round`, the units as they are after it, and `stagnation`: how far the fight
 * has stagnated and what that does (stagnation.js). While there is a storm it has `weather` too:
 * whose side each one hangs over, the strikes it has `left`, and whether it is `full`.
 *
 * When someone steps in for an ally (`stepped_in` on its hit), the two have traded places and the blow is its own.
 *
 * A decoy (data/decoys.js) is summoned into a squad during the fight. It can be hit and covers
 * others like any unit, but it takes no turns, and a squad with nothing else standing has lost.
 *
 * A minion (data/minions.js) is summoned too, and does take turns. It can be hit, and statuses stick to it, but
 * it is not a pet: heals that pick someone pass it by, knocking it out earns nothing, and it cannot hold a
 * fight alone. What it does counts for its `owner`.
 */

import { createRng } from '../../Pets/engine/rng.js';
import { CELLS, SHAPES, adjacentCells, areAdjacent, canReach, cellBehind, depthOf, rowOf, shapeCells } from './grid.js';
import { chanceOf, damageShare, roll } from './dice.js';
import { typeMultiplier } from './types.js';
import { stagnationAt } from './stagnation.js';
import { flat, statsAt } from './levels.js';
import { TUNING as T } from './tuning.js';
import { ROLE } from '../../Pets/data/constants.js';
import { chargeEdge, damageEdge, isTank } from '../data/roles.js';
import { PETS } from '../data/pets.js';
import { ENEMIES } from '../data/enemies.js';
import { DECOYS } from '../data/decoys.js';
import { MINIONS } from '../data/minions.js';
import { fire, gather, isImmune, multiply, talliesOf, valueOf } from '../data/passives.js';
import { RANDOM_AMOUNT, RANDOM_BUFFS, RANDOM_DEBUFFS, STATUSES } from '../data/statuses.js';

export const unitDef = (id) => PETS[id] ?? ENEMIES[id] ?? DECOYS[id] ?? MINIONS[id];

/** A leaping attack can only go on for so long. */
const MOST_LEAPS = 12;

const createUnit = ({ id, cell, level, ace = false, owner = null, home = null }, side) => {
  const def = unitDef(id);
  if (!def) throw new Error(`Unknown unit "${id}"`);
  const stats = statsAt(def, level ?? def.level, ace);
  return {
    uid: `${side === 0 ? 'a' : 'b'}${cell}`,
    id, side, cell, ace, home, def_: def, decoy: Boolean(def.decoy), minion: Boolean(def.minion),
    level: level ?? def.level, owner,
    name: def.name, passives: def.passives,
    attackType: def.attackType, defenceType: def.defenceType, kind: def.kind,
    ...stats, maxHp: stats.hp,
    charge: def.decoy ? 0 : T.CHARGE_START, shield: 0, shieldFrom: null,
    /** `hurt` is how many times it was damaged this round. */
    alive: true, acted: false, hurt: 0,
    status: {}, memo: {},
    stats: { damage: 0, healing: 0, shielding: 0, taken: 0, blocked: 0, kos: 0, actions: 0, fellIn: 0 },
  };
};

export function simulate({ teamA, teamB, seed = 1, record = true }) {
  const rng = createRng(seed);
  const teams = [teamA.map((s) => createUnit(s, 0)), teamB.map((s) => createUnit(s, 1))];
  const units = [...teams[0], ...teams[1]];
  const byUid = new Map(units.map((u) => [u.uid, u]));
  const beats = [];
  /** Hits and status changes gathered for the beat being built. */
  let hits = [];
  /** What the unit whose turn it is rolled for Special charge, until a beat has shown it. */
  let charging = null;
  /** Storms that go on striking: { unit, move, left, full }. They outlast whoever cast them. */
  let storms = [];
  let round = 0;
  let stagnation = stagnationAt(round);
  let actions = 0;

  /** Everyone up in a squad; everyone who fights, so no decoys; and the pets, who are all that count in the end. */
  const present = (side) => teams[side].filter((u) => u.alive);
  const standing = (side) => teams[side].filter((u) => u.alive && !u.decoy);
  const isPet = (unit) => !unit.decoy && !unit.minion;
  const pets = (side) => teams[side].filter((u) => u.alive && isPet(u));
  /** Whose work this is: what a minion does counts for whoever summoned it. */
  const creditOf = (unit) => unit.owner ?? unit;
  const occupied = (side) => new Set(present(side).map((u) => u.cell));
  const freeCells = (side, among = CELLS) => { const taken = occupied(side); return among.filter((cell) => !taken.has(cell)); };
  const over = () => !pets(0).length || !pets(1).length;

  const nobodyHurt = (side) => pets(side).every((ally) => ally.hp === ally.maxHp);
  /** Nobody in the middle of a tantrum gains Special charge, or has a special. */
  const canCharge = (unit) => !unit.status.tantrum;
  const canCurse = (foe, move) => move.inflict.some(({ status }) => !foe.status[status] && !isImmune(foe, status));
  /**
   * For a special that runs down its user's own row: every cell of its column it could use it from, its
   * own or a free one, and the enemies in that row.
   */
  const lanesOf = (unit) => [unit.cell, ...freeCells(unit.side)].filter((cell) => depthOf(cell) === depthOf(unit.cell))
    .map((cell) => ({ cell, foes: standing(1 - unit.side).filter((foe) => rowOf(foe.cell) === rowOf(cell)) }));
  /** Does this unit's special have anything to do right now? If not, it keeps attacking and holds its charge. */
  const specialOpen = (unit) => {
    if (unit.decoy || !canCharge(unit)) return false;
    const { special } = unit.def_;
    if (special.aim === 'mostHurt') return !nobodyHurt(unit.side);
    if (special.attack === 'curse') return standing(1 - unit.side).some((foe) => canCurse(foe, special));
    if (special.summon) return freeCells(unit.side).length > 0;
    if (special.gap) return freeCells(1 - unit.side).length > 0;
    if (special.aim === 'owner') return unit.owner.alive;
    if (special.lane) return lanesOf(unit).some(({ foes }) => foes.length);
    return true;
  };

  /* ── RECORDING ─────────────────────────────────────────────────── */

  /** The chance that this unit's next roll fills its meter. */
  const oddsOf = (unit) => {
    if (!unit.alive || !specialOpen(unit)) return 0;
    const need = (T.CHARGE_MAX - unit.charge) / (unit.status.energized ? 2 : 1);
    const chance = chanceOf(need, unit.spc, chargeEdge(unit.def_.role));
    // Rounded, but only a sure thing is 1.
    return chance > 0 && chance < 1 ? Math.max(0.01, Math.min(0.99, Math.round(chance * 100) / 100)) : chance;
  };

  /** `odds` is the chance that its next action is its special, and `ready` says it is certain. `tallies` is what its passives count up. */
  const snapshot = () => units.map((u) => {
    const odds = oddsOf(u);
    return {
      uid: u.uid, id: u.id, side: u.side, cell: u.cell, ace: u.ace, ...(u.decoy && { decoy: true }), ...(u.minion && { minion: true }),
      // Knighting raises its full health, and this is what says its level.
      ...(u.status.knighted && { firstHp: u.firstHp }),
      hp: u.hp, maxHp: u.maxHp, shield: u.shield, charge: u.charge,
      ready: odds === 1, odds, alive: u.alive, acted: u.acted,
      status: Object.fromEntries(Object.entries(u.status).map(([k, v]) => [k, v.amount])),
      ...(u.alive && { tallies: talliesOf(u) }),
    };
  });

  /** While someone uses a special that an ally called for, outside its own turn. */
  let called = false;
  const beat = (type, payload = {}) => {
    const turn = charging && ['windup', 'miss', 'stunned'].includes(type) ? { charging } : null;
    if (turn) charging = null;
    const weather = storms.length ? { weather: storms.map(({ unit, left, full }) => ({ side: 1 - unit.side, left, full })) } : null;
    if (record) beats.push({ type, round, stagnation, ...weather, ...payload, ...turn, ...(called && { called }), hits, units: snapshot() });
    hits = [];
  };

  /** One entry per unit per beat, so the screen shows one tidy pop on each. */
  const note = (unit, patch) => {
    if (!record) return;
    let entry = hits.find((h) => h.uid === unit.uid);
    if (!entry) {
      entry = { uid: unit.uid, damage: 0, heal: 0, shield: 0, blocked: 0, effect: 1, statuses: [], ko: false };
      hits.push(entry);
    }
    for (const [key, value] of Object.entries(patch)) {
      if (key === 'statuses') entry.statuses.push(...value);
      else if (typeof value === 'number' && key !== 'effect') entry[key] = (entry[key] ?? 0) + value;
      else entry[key] = value;
    }
  };

  /* ── CHANGES TO UNITS ──────────────────────────────────────────── */

  /** Use up one stack of a status. */
  const spend = (unit, key) => {
    if (unit.status[key] && (unit.status[key].amount -= 1) <= 0) delete unit.status[key];
  };
  /** How many stacks of a status are on loan. The others are used up first. */
  const lentOf = (held) => Math.min(held?.lent ?? 0, held?.amount ?? 0);
  /** Each stack of a status has this chance to go. */
  const shed = (unit, key, chance) => {
    for (let i = unit.status[key].amount; i > 0; i -= 1) if (rng.float() < chance) spend(unit, key);
  };

  const addCharge = (unit, amount) => { if (canCharge(unit)) unit.charge = Math.max(0, Math.min(T.CHARGE_MAX, unit.charge + amount)); };
  /** A share of the unit's own Special charge stat. */
  const gainCharge = (unit, portion) => addCharge(unit, unit.spc * portion);

  /** Knockouts wait here so their passives go off after the beat that caused them. So do those who just got out of one. */
  const fallen = [];
  const saved = [];

  /** With `shred` it all lands on the health, and as much again on any shield. */
  const loseHp = (unit, amount, source, { shred = false } = {}) => {
    // Out of reach until everyone has seen it get away, so one blow is never the end of it twice.
    if (saved.includes(unit)) return;
    if (amount > 0) unit.hurt += 1;
    if (shred && unit.shield) {
      const broke = Math.min(unit.shield, amount);
      unit.shield -= broke;
      if (source) creditOf(source).stats.damage += broke;
      note(unit, { broke });
    }
    const absorbed = shred || (source && valueOf(source, 'ignoresShields')) ? 0 : Math.min(unit.shield, amount);
    if (absorbed) {
      unit.shield -= absorbed;
      unit.stats.blocked += absorbed;
      const shielder = byUid.get(unit.shieldFrom);
      if (shielder) shielder.stats.shielding += absorbed;
    }
    const lost = Math.min(unit.hp, amount - absorbed);
    unit.hp -= lost;
    unit.stats.taken += lost;
    if (source && source.side !== unit.side) creditOf(source).stats.damage += lost + absorbed;
    note(unit, { damage: amount - absorbed, blocked: absorbed });
    if (unit.hp <= 0 && unit.alive) {
      const { stays } = gather(unit, 'onFalling', { battle });
      if (stays) {
        unit.hp = stays;
        saved.push(unit);
        return;
      }
      const had = unit.status;
      unit.alive = false;
      unit.stats.fellIn = round;
      unit.status = {};
      unit.shield = 0;
      if (source && source.side !== unit.side && isPet(unit)) creditOf(source).stats.kos += 1;
      note(unit, { ko: true });
      // Fainting to an ally's poison leaves nobody to blame, so nothing hits back at the squad.
      fallen.push({ unit, had, killer: source && source.side !== unit.side ? source : null });
    }
  };

  /** What is left of a heal or a new shield once Stagnation has had its share. */
  const faded = (amount) => (stagnation.fade ? Math.max(1, Math.round(amount * (1 - stagnation.fade))) : amount);

  /**
   * Whoever takes a blow meant for `target`: usually itself. When it would be knocked out, an ally may
   * step in. The two trade places, and it keeps all it has. `open` when no shield counts.
   */
  const takerOf = (target, amount, open) => {
    if (!isPet(target) || amount - (open ? 0 : target.shield) < target.hp) return target;
    const hero = pets(target.side).find((ally) => ally !== target && gather(ally, 'onAllyFalling', { ally: target, battle }).stepsIn);
    if (!hero) return target;
    [hero.cell, target.cell] = [target.cell, hero.cell];
    note(target, { statuses: ['moved'] });
    note(hero, { statuses: ['stepped_in', 'moved'] });
    return hero;
  };

  /**
   * One hit. `basic` when it is part of a basic attack. An `echo` is damage a passive throws in: it
   * is worked out the same way, but it is not an attack, so nothing that answers or changes attacks
   * counts. Returns whoever took it, or null when the target dodged.
   */
  const strike = (attacker, target, { type, power, using, basic = false, echo = false, ...move }) => {
    if (!echo && rng.float() < (valueOf(target, 'dodge') ?? 0)) {
      note(target, { statuses: ['dodged'] });
      fire(target, 'onDodge', { attacker, battle });
      return null;
    }
    // What a passive does to an enemy as the blow falls can change the blow.
    const { shred } = echo ? {} : gather(attacker, 'onSwing', { target, basic, battle });
    const effect = typeMultiplier(type, target.defenceType, attacker.kind);
    // A physical attack meets physical defence, an affinity attack affinity defence.
    const guard = (attacker.kind === 'physical' ? target.physDef : target.affDef) - (target.status.damp?.amount ?? 0) * T.DAMP_DEFENCE;
    const defence = Math.max(T.DEFENCE_FLOOR, guard) * (target.status.rend ? T.REND_DEFENCE : 1);
    const attack = using === 'defence' ? attacker.physDef : attacker.atk;
    const rolled = roll(rng, T.DAMAGE_ROLL.SIDES, echo ? 0 : damageEdge(attacker.def_.role, target.def_.role));
    const base = power * (attack / defence) * effect * damageShare(rolled.kept) * stagnation.hits;
    if (echo) {
      note(target, { effect });
      const amount = Math.max(1, Math.round(base));
      loseHp(target, amount, attacker);
      return target;
    }
    const { status: on } = target;
    const open = 1 + (on.distracted?.amount ?? 0) * T.DISTRACTED_BONUS + (on.stun ? T.STUN_BONUS : 0);
    const cursed = (attacker.status.curse ? T.CURSE_DAMAGE : 1) * (attacker.status.cackled ? T.CACKLED_DAMAGE : 1);
    const mood = basic ? (1 + (attacker.status.strength ? T.STRENGTH : 0)) * (1 - (attacker.status.weaken ? T.WEAKEN : 0)) : 1;
    /** Punch Drunk and tantrums raise what is dealt and what is taken alike. */
    const fury = [attacker, target].reduce((n, u) => n * (1 + (u.status.punch_drunk?.amount ?? 0) * T.PUNCH_DRUNK) * (u.status.tantrum ? 1 + T.TANTRUM : 1), 1);
    const blocked = Boolean(on.block);
    if (blocked) spend(target, 'block');
    const exposed = basic && Boolean(on.vulnerable);
    if (exposed) spend(target, 'vulnerable');
    const dealt = multiply(attacker, 'dealt', { target, battle, basic, move });
    const taken = standing(target.side).reduce((n, ally) => (ally === target ? n : n * multiply(ally, 'shelters', { ally: target, battle })), multiply(target, 'taken', { attacker, battle }));
    const amount = Math.max(1, Math.round(base * open * cursed * mood * fury * (blocked ? T.BLOCK_DAMAGE : 1) * (exposed ? 1 + T.VULNERABLE : 1) * dealt * taken)) + (on.quills?.amount ?? 0);
    if (blocked) note(target, { statuses: ['guarded'] });
    const taker = takerOf(target, amount, shred || valueOf(attacker, 'ignoresShields'));
    note(taker, { effect, roll: rolled });
    loseHp(taker, amount, attacker, { shred });
    if (taker.alive) {
      gainCharge(taker, T.CHARGE_HIT_SHARE);
      if (attacker.alive) fire(taker, 'onStruck', { attacker, battle, move });
    }
    if (blocked && on.trap) {
      delete on.trap;
      note(target, { statuses: ['sprung'] });
      if (attacker.alive) inflict(target, attacker, { status: 'quills', amount: T.TRAP_QUILLS });
    }
    if (taker.status.zaptap && attacker.alive) {
      loseHp(attacker, taker.status.zaptap.amount, taker);
      note(attacker, { statuses: ['shocked'] });
    }
    return taker;
  };

  /** `counted` when three Stun Counters did it. It never piles up: one lost turn ends it (see act). */
  const stun = (source, target, { counted = false, basic = false } = {}) => {
    const already = Boolean(target.status.stun);
    target.status.stun = { amount: 1 };
    note(target, { statuses: ['stun'] });
    fire(source, 'onStun', { target, battle, counted, basic });
    if (!already) for (const ally of standing(target.side)) if (ally !== target) fire(ally, 'onAllyStunned', { ally: target, battle });
  };

  /** An `amount` that is a list is one of its numbers, picked at random. What is `lent` can be taken back (battle.takeBack). */
  const inflict = (source, target, { status, amount: some = 1, chance = 1, basic = false, lent = false }) => {
    if (!target.alive || target.decoy) return;
    if (chance < 1 && rng.float() >= chance) return;
    const amount = Array.isArray(some) ? rng.pick(some) : some;
    if (!STATUSES[status].good && isImmune(target, status)) {
      note(target, { statuses: ['immune'] });
      return;
    }
    /** An ally may take it off again before it has done anything. */
    const keeper = STATUSES[status].good ? null : standing(target.side).find((ally) => ally !== target && valueOf(ally, 'takesOff') === status);
    if (keeper && rng.float() < (valueOf(keeper, 'takesOffChance') ?? 1)) {
      note(target, { statuses: ['doused'] });
      fire(keeper, 'onTakenOff', { ally: target, battle });
      return;
    }
    const current = target.status[status];
    if (status === 'stun') {
      stun(source, target);
      return;
    }
    if (status === 'counter') {
      if (valueOf(target, 'returnsCounters')) {
        // Two of these would hand the same counters back and forth for ever, so the second lets them drop.
        if (source.side !== target.side && source.alive && !valueOf(source, 'returnsCounters')) {
          note(target, { statuses: ['returned'] });
          inflict(target, source, { status, amount });
        }
        return;
      }
      const count = (current?.amount ?? 0) + amount;
      // On a unit that cannot be stunned they only add up.
      if (count >= T.STUN_COUNTERS && !isImmune(target, 'stun')) {
        delete target.status.counter;
        stun(source, target, { counted: true, basic });
        return;
      }
      target.status.counter = { amount: count };
    } else if (status === 'rend') {
      target.status.rend = { amount: 2 };
    } else if (status === 'zaptap') {
      target.status.zaptap = { amount: flat(source, amount), rounds: 2 };
    } else if (STATUSES[status].single) {
      target.status[status] = { amount: 1 };
    } else {
      const most = status === 'poison' ? T.POISON_MAX : Infinity;
      // Burn, Poison, Bleed, Lifebloom and Mortal Wound do as much as the strongest unit that added to them can make them.
      const power = Math.max(source.might * (status === 'burn' ? multiply(source, 'burnPower') : 1), current?.power ?? 0);
      const loan = lentOf(current) + (lent ? amount : 0);
      target.status[status] = { amount: Math.min(most, (current?.amount ?? 0) + amount), power, source: source.uid, ...(loan > 0 && { lent: loan }) };
    }
    note(target, { statuses: [status] });
  };

  const raiseShield = (unit, amount, source) => {
    const gained = Math.min(amount, Math.round(unit.maxHp * T.SHIELD_CAP) - unit.shield);
    if (gained <= 0) return;
    unit.shield += gained;
    unit.shieldFrom = source.uid;
    note(unit, { shield: gained });
  };
  const shield = (unit, amount, source) => { if (unit.alive && !unit.decoy) raiseShield(unit, faded(amount), source); };

  /** The debuffs on a unit that a cleanse can clear. Not a stun: that one it has to sit out. */
  const washable = (unit) => Object.keys(unit.status).filter((key) => !STATUSES[key].good && !STATUSES[key].lasting && key !== 'stun');

  /** The buffs that can be taken off a unit. */
  const strippable = (unit) => Object.keys(unit.status).filter((key) => STATUSES[key].good && !STATUSES[key].kept);

  const heal = (unit, amount, source) => {
    if (!unit.alive || unit.decoy) return;
    const gained = Math.min(faded(amount), unit.maxHp - unit.hp);
    if (gained <= 0) return;
    const { mortal } = unit.status;
    if (mortal) {
      // Once a squad is down nothing more goes off, so the last one up cannot fall to its own healing.
      if (over()) return;
      spend(unit, 'mortal');
      note(unit, { statuses: ['reopened'] });
      loseHp(unit, Math.round(T.MORTAL_WOUND * mortal.power), byUid.get(mortal.source));
      return;
    }
    unit.hp += gained;
    creditOf(source).stats.healing += gained;
    note(unit, { heal: gained });
  };

  /** Raises every stat, for the rest of the fight. The health it gains it has at once. */
  const knight = (unit) => {
    unit.firstHp ??= unit.maxHp;
    const more = Math.round(unit.maxHp * T.KNIGHTED);
    unit.maxHp += more;
    unit.hp += more;
    for (const key of ['atk', 'physDef', 'affDef', 'spc']) unit[key] = Math.round(unit[key] * (1 + T.KNIGHTED));
    inflict(unit, unit, { status: 'knighted' });
  };

  /** A Healer's counters. The heal itself is shown as its own beat by payHearts. */
  const addHearts = (unit, count) => {
    unit.status.heart = { amount: Math.min(T.HEART_COUNTERS, (unit.status.heart?.amount ?? 0) + count) };
  };
  /** The most hurt teammate and the Healer itself. On its own it is healed once, not twice. */
  const payHearts = (unit) => {
    if (!unit.alive || (unit.status.heart?.amount ?? 0) < T.HEART_COUNTERS || nobodyHurt(unit.side)) return;
    const others = pets(unit.side).filter((ally) => ally !== unit);
    const patient = others.length ? best(others, (ally) => -share(ally)) : unit;
    delete unit.status.heart;
    for (const ally of new Set([patient, unit])) heal(ally, flat(unit, unit.def_.hearts), unit);
    beat('hearts', { actor: unit.uid, name: 'Heal Charges', target: patient.uid, cells: [...new Set([patient.cell, unit.cell])], cellSide: unit.side });
    settleFallen();
    if (unit.alive && !over()) fire(unit, 'onHearts', { patient, battle });
  };

  /* ── THE API PASSIVES SEE ──────────────────────────────────────── */

  const battle = {
    rng,
    alliesOf: (unit) => standing(unit.side),
    /** Its squad without minions, for whatever picks one of them. */
    petsOf: (unit) => pets(unit.side),
    foesOf: (unit) => standing(1 - unit.side),
    /** Anyone up in a cell, a decoy too. */
    at: (side, cell) => at(side, cell),
    /** Everyone up beside a unit, on its own side. */
    besideOf: (unit) => present(unit.side).filter((other) => areAdjacent(other.cell, unit.cell)),
    freeCells,
    inflict,
    heal,
    shield,
    addHearts,
    addCharge: (unit, amount, { show = false } = {}) => {
      addCharge(unit, amount);
      if (show) note(unit, { statuses: ['charged'] });
    },
    flatDamage: (unit, amount, source) => loseHp(unit, amount, source),
    /** Damage thrown in by a passive, worked out like a hit of this power. */
    echo: (unit, target, power) => strike(unit, target, { type: unit.attackType, power, echo: true }),
    mark: (unit, word) => note(unit, { statuses: [word] }),
    /** How this hit is drawn, instead of the way its move usually is. */
    look: (unit, look) => note(unit, { look }),
    /** Whether another one like this is up in its squad. */
    hasTwin: (unit) => present(unit.side).some((other) => other !== unit && other.id === unit.id),
    /** Takes back every stack that was lent to the enemies of a unit, and leaves the rest. */
    takeBack: (unit, status) => {
      for (const foe of standing(1 - unit.side)) {
        const held = foe.status[status];
        if (!lentOf(held)) continue;
        held.amount -= lentOf(held);
        held.lent = 0;
        if (held.amount > 0) continue;
        delete foe.status[status];
        note(foe, { statuses: ['refocused'] });
      }
    },
    /** Puts a unit that just got away at this share of its health. It is not a heal, so nothing changes it. */
    revive: (unit, portion) => { unit.hp = Math.max(1, Math.round(unit.maxHp * portion)); },
    /** Takes a status off a unit, whatever the amount. */
    clear: (unit, status) => { delete unit.status[status]; },
    /** Clears one debuff off a unit, at random, whatever its amount. */
    washOne: (unit) => {
      const key = unit.alive && rng.pick(washable(unit));
      if (!key) return;
      delete unit.status[key];
      note(unit, { statuses: ['cleansed'] });
    },
    /** Takes off every buff that can be taken. */
    strip: (unit) => {
      const stripped = strippable(unit);
      for (const key of stripped) delete unit.status[key];
      if (stripped.length) note(unit, { stripped });
    },
    /** Takes one buff that can be taken off a unit, at random. */
    stripOne: (unit) => {
      const key = rng.pick(strippable(unit));
      if (!key) return;
      delete unit.status[key];
      note(unit, { stripped: [key] });
    },
    /** This many different cells, at random. */
    cells: (count) => draw(CELLS, count),
    /** Puts minions in free cells of a unit's own squad, as many as there is room for. */
    summon: (unit, id, cells) => { for (const cell of cells) summon(id, unit.side, cell, unit); },
    /** Puts a unit in a free cell of its own grid. */
    move: (unit, cell) => { unit.cell = cell; note(unit, { statuses: ['moved'] }); },
    /** That many different random buffs, or debuffs, for a unit. */
    randomBuffs: (source, target, count) => {
      for (const buff of draw(RANDOM_BUFFS, count)) {
        if (buff === 'bone_shield') shield(target, flat(source, T.BONE_SHIELD), source);
        else inflict(source, target, { status: buff, amount: RANDOM_AMOUNT[buff] ?? 1 });
      }
    },
    randomDebuffs: (source, target, count) => {
      for (const status of draw(RANDOM_DEBUFFS, count)) inflict(source, target, { status, amount: RANDOM_AMOUNT[status] ?? 1 });
    },
    /** Everyone on both sides moves to a random cell anywhere in their own grid. No two share one. */
    shuffle: (unit, name) => {
      for (const team of teams) {
        const cells = draw(CELLS, team.length);
        team.forEach((u, i) => { u.cell = cells[i]; });
      }
      beat('effect', { actor: unit.uid, name, shuffle: true });
    },
    /** A passive going off: run it, then show it as its own beat. Lightning is shown even when it strikes nobody, and so is what is `always`. */
    effect: (unit, name, run, cells, side, { quick = false, bolts = false, always = false } = {}) => {
      run();
      if (hits.length || bolts || always || !record) beat('effect', { actor: unit.uid, name, cells, cellSide: side, quick, ...(bolts && { bolts: cells }) });
      settleFallen();
    },
  };

  /**
   * Runs knockout passives. They can knock out more units, so this loops. Once a
   * squad is down the fight is over and nothing else goes off, so both can never fall.
   */
  function settleFallen() {
    while (saved.length) {
      const unit = saved.shift();
      if (unit.alive && !over()) fire(unit, 'onSaved', { battle });
    }
    while (fallen.length) {
      const { unit, had, killer } = fallen.shift();
      if (!over()) {
        const heir = unit.def_.role === ROLE.SUPPORT && unit.charge >= 1 && best(pets(unit.side).filter(canCharge), (ally) => -ally.charge);
        if (heir) battle.effect(unit, 'Charge passed on', () => battle.addCharge(heir, unit.charge, { show: true }), [heir.cell], unit.side);
        fire(unit, 'onKO', { killer, had, battle });
      }
      if (isPet(unit)) for (const other of units) if (other.alive && !over()) fire(other, 'onAnyKO', { fallen: unit, battle });
    }
  }

  /* ── CHOOSING TARGETS ──────────────────────────────────────────── */

  const share = (unit) => unit.hp / unit.maxHp;

  /** This many different items from a list, in a random order. */
  const draw = (list, count) => {
    const pool = [...list];
    return Array.from({ length: Math.min(count, pool.length) }, () => pool.splice(Math.floor(rng.float() * pool.length), 1)[0]);
  };

  /** Whoever scores most, a tie drawn. Undefined for nobody. */
  const best = (list, score) => {
    const top = Math.max(...list.map(score));
    return rng.pick(list.filter((item) => score(item) === top));
  };

  /**
   * One of these at random. A Tank takes half the chance of every ally beside it that could be
   * picked too, shared if there are two Tanks. So next to one ally it is 75 to 25. Some Tanks `draw`
   * more than that, and the one that draws the most says how much an ally loses.
   */
  const draw1 = (pool) => {
    const tanks = pool.filter((foe) => isTank(foe.def_.role));
    const odds = new Map(pool.map((foe) => [foe, 1]));
    for (const foe of pool) {
      const beside = tanks.includes(foe) ? [] : tanks.filter((tank) => areAdjacent(tank.cell, foe.cell));
      if (!beside.length) continue;
      const pull = beside.map((tank) => T.TANK_SHARE * (valueOf(tank, 'draws') ?? 1));
      const lost = Math.min(1, Math.max(...pull));
      const all = pull.reduce((n, each) => n + each, 0);
      odds.set(foe, 1 - lost);
      beside.forEach((tank, i) => odds.set(tank, odds.get(tank) + (lost * pull[i]) / all));
    }
    let left = rng.float() * pool.length;
    return pool.find((foe) => (left -= odds.get(foe)) < 0) ?? pool.at(-1);
  };

  const at = (side, cell) => teams[side].find((u) => u.alive && u.cell === cell);
  const allyBehind = (unit) => { const cell = cellBehind(unit.cell); return cell && at(unit.side, cell); };

  /** What each `pick` looks for. Whoever scores most is picked, and a tie is drawn. */
  const PICKS = {
    healthiest: (foe) => foe.hp,
    widest: (foe, move, taken) => shapeCells(move.shape, foe.cell, { occupied: taken }).filter((c) => taken.has(c)).length,
    counted: (foe) => foe.status.counter?.amount ?? 0,
    /** Damaged this round, and then the lowest share of health. */
    hurt: (foe) => (foe.hurt ? 2 - share(foe) : 0),
    lone: (foe) => (battle.besideOf(foe).length ? 0 : 1),
    backed: (foe) => (allyBehind(foe) ? 1 : 0),
    backline: (foe) => (depthOf(foe.cell) === 0 ? 1 : 0),
    accompanied: (foe) => (battle.besideOf(foe).some((other) => !other.decoy) ? 1 : 0),
    forward: (foe) => (depthOf(foe.cell) === 0 ? 0 : 1),
    /** Marked for the one blade that is sharp. */
    honed: (foe, move, taken, unit) => (['slice', 'dice'].some((blade) => unit.status[`keen_${blade}`] && foe.status[blade]) ? 1 : 0),
  };

  const pickEnemy = (unit, move) => {
    const taken = occupied(1 - unit.side);
    // A shape that is fixed on the board lands on whoever stands in it.
    const there = SHAPES[move.shape].fixed ? shapeCells(move.shape) : CELLS;
    const legal = present(1 - unit.side).filter((foe) => there.includes(foe.cell) && canReach(move.attack, foe.cell, taken));
    const score = PICKS[move.pick];
    if (!score) return draw1(legal);
    const scores = legal.map((foe) => score(foe, move, taken, unit));
    return draw1(legal.filter((_, i) => scores[i] === Math.max(...scores)));
  };

  /** A free cell for a special that lands on one: any of them, or one with the most enemies round it. */
  const gapFor = (side, { gap }) => {
    const free = freeCells(side);
    return gap === 'widest' ? best(free, (cell) => standing(side).filter((foe) => areAdjacent(foe.cell, cell)).length) : rng.pick(free);
  };

  /** Where a leaping attack goes: [{ foe, share }]. Each jump is weaker, and prefers someone it has not hit. */
  const leapFrom = (target, { chances, keep }) => {
    const path = [{ foe: target, share: 1 }];
    while (path.length <= MOST_LEAPS) {
      const last = path.at(-1);
      const others = present(target.side).filter((foe) => foe !== last.foe);
      if (!others.length || rng.float() >= chances[Math.min(path.length, chances.length) - 1]) break;
      const fresh = others.filter((foe) => !path.some((stop) => stop.foe === foe));
      path.push({ foe: rng.pick(fresh.length ? fresh : others), share: last.share * keep });
    }
    return path;
  };

  /**
   * Moves whoever was hit, after the hit. 'swap' trades places with an ally beside it, the one
   * behind it first. 'drag' takes it to a free cell beside it, and 'back' to one in its backline.
   */
  const shove = (unit, target, how) => {
    if (!target.alive || target.decoy || over()) return;
    const { side, cell } = target;
    const go = (name, to, run) => battle.effect(unit, name, run, to, side, { quick: true });
    if (how === 'swap') {
      const other = allyBehind(target) ?? rng.pick(battle.besideOf(target));
      if (other) go('Swapped places', [cell, other.cell], () => { battle.move(target, other.cell); battle.move(other, cell); });
      return;
    }
    if (how === 'back' && depthOf(cell) === 0) return;
    const free = freeCells(side, how === 'back' ? CELLS.filter((c) => depthOf(c) === 0) : adjacentCells(cell));
    if (!free.length) return;
    const to = rng.pick(free);
    go(how === 'back' ? 'Carried to the backline' : 'Dragged away', [to], () => battle.move(target, to));
  };

  /* ── ACTIONS ───────────────────────────────────────────────────── */

  /** A decoy or a minion joins a squad, in this cell. A minion has an `owner`, whose level it is, and still takes its turn this round. */
  const summon = (id, side, cell, owner = null) => {
    const count = teams[side].filter((u) => u.id === id).length;
    const made = createUnit({ id, cell, owner, level: owner?.level }, side);
    const unit = { ...made, uid: `${side === 0 ? 'a' : 'b'}-${id}-${count + 1}`, acted: made.decoy };
    teams[side].push(unit);
    units.push(unit);
    byUid.set(unit.uid, unit);
    note(unit, { statuses: [unit.minion ? 'joined' : 'summoned'] });
  };

  /** Lays a curse on the enemy with the most Attack that does not have it yet. No damage. */
  const curse = (unit, move, special) => {
    const target = best(standing(1 - unit.side).filter((foe) => canCurse(foe, move)), (foe) => foe.atk);
    const shot = { actor: unit.uid, target: target.uid, move, special, cells: [target.cell], cellSide: target.side };
    beat('windup', shot);
    for (const effect of move.inflict) inflict(unit, target, effect);
    beat('impact', shot);
  };

  /** Whoever a support special picks, in the order it reaches them. Everyone else in its shape comes along. */
  const chosenBy = (unit, move) => {
    const mates = pets(unit.side).filter((ally) => ally !== unit);
    if (move.aim === 'mostHurt') return [best(pets(unit.side), (ally) => -share(ally))];
    if (move.aim === 'owner') return [unit.owner];
    if (move.aim === 'mate') return [rng.pick(mates)];
    if (move.aim !== 'two') return [unit];
    // One ally, and then someone else, which can be itself. On its own that is only itself.
    const first = mates.length ? rng.pick(mates) : unit;
    const rest = pets(unit.side).filter((ally) => ally !== first);
    return rest.length ? [first, rng.pick(rest)] : [first];
  };

  const support = (unit, move, special) => {
    const side = unit.side;
    const chosen = chosenBy(unit, move);
    const [target] = chosen;
    const cells = move.summon ? [rng.pick(freeCells(side))] : chosen.length > 1 ? chosen.map((ally) => ally.cell) : shapeCells(move.shape, target.cell, { occupied: occupied(side), rng });
    beat('windup', { actor: unit.uid, target: target.uid, move, special, cells, cellSide: side });
    if (move.summon) {
      summon(move.summon, side, cells[0]);
      beat('impact', { actor: unit.uid, target: target.uid, move, special, cells, cellSide: side });
      return;
    }
    for (const cell of cells) {
      const ally = at(side, cell);
      if (!ally || ally.decoy) continue;
      let washed = [];
      if (move.cleanse) {
        washed = washable(ally);
        for (const status of washed) delete ally.status[status];
        note(ally, { statuses: ['cleansed'] });
      }
      if (move.heal && (ally === target || !move.healsOne)) {
        const { heal: least, each } = move.beside ?? {};
        heal(ally, flat(unit, ally === target || !move.beside ? move.heal : least + each * washed.length), unit);
      }
      if (move.knights) {
        // The more it is hurt, the more it gets back.
        const { heal: least, hurt } = move.knights;
        const back = flat(unit, least + (hurt - least) * (1 - share(ally)));
        knight(ally);
        heal(ally, back, unit);
      }
      if (move.fills) { addCharge(ally, T.CHARGE_MAX); note(ally, { statuses: ['charged'] }); }
      if (move.shield) shield(ally, flat(unit, move.shield), unit);
      // What the user gains itself is instead of what it gives.
      if (ally !== unit || !move.gain) for (const effect of move.give ?? []) inflict(unit, ally, effect);
    }
    for (const effect of move.gain ?? []) inflict(unit, unit, effect);
    beat('impact', { actor: unit.uid, target: target.uid, move, special, cells, cellSide: side });
    // Healing opens a Mortal Wound, which can be the end of someone.
    settleFallen();
  };

  /** Calls up a storm over the enemy, or feeds the one that is still there: then it strikes everywhere. */
  const brew = (unit, move, special) => {
    const shot = { actor: unit.uid, target: unit.uid, move, special, cells: CELLS, cellSide: 1 - unit.side };
    beat('windup', shot);
    const raging = storms.find((storm) => storm.unit === unit);
    if (raging) Object.assign(raging, { left: move.storm.rounds, full: true });
    else storms.push({ unit, move, left: move.storm.rounds, full: false });
    beat('impact', shot);
  };

  /** At the start of a round every storm strikes a random enemy, and one more cell, or all of them when it is full. */
  const strikeStorms = () => {
    // A storm hangs on through the round of its last strike, so there is still time to feed it.
    storms = storms.filter((storm) => storm.left > 0);
    for (const storm of storms) {
      if (over()) return;
      const { unit, move, full } = storm;
      const side = 1 - unit.side;
      const target = rng.pick(standing(side));
      const others = CELLS.filter((cell) => cell !== target.cell);
      const cells = [target.cell, ...(full ? others : [rng.pick(others)])];
      for (const cell of cells) {
        const foe = at(side, cell);
        if (!foe) continue;
        strike(unit, foe, { type: move.type, power: foe === target ? move.storm.power : move.storm.spare, echo: true });
        for (const effect of move.storm.inflict) inflict(unit, foe, effect);
      }
      beat('storm', { actor: unit.uid, target: target.uid, name: move.name, cells, cellSide: side, bolts: cells, full });
      storm.left -= 1;
      settleFallen();
    }
  };

  /** Its special would hit nobody. No more charge for the rest of the fight, and it deals and takes more. */
  const throwFit = (unit, move) => {
    const shot = { actor: unit.uid, target: null, move, special: true, cells: shapeCells(move.shape), cellSide: 1 - unit.side };
    beat('windup', shot);
    unit.charge = 0;
    inflict(unit, unit, { status: 'tantrum' });
    beat('fit', { ...shot, name: 'Hits nobody, and throws a fit' });
  };

  /** It has nobody left to fight for, so it gives up, and whatever it summoned goes with it. That ends the fight. */
  const surrender = (unit, move) => {
    const shot = { actor: unit.uid, target: null, move, special: true, cells: [unit.cell], cellSide: unit.side };
    beat('windup', shot);
    for (const one of present(unit.side)) {
      Object.assign(one, { hp: 0, alive: false, status: {}, shield: 0 });
      one.stats.fellIn = round;
      note(one, { statuses: ['surrendered'] });
    }
    beat('surrender', { ...shot, name: 'Surrenders' });
  };

  /** Lands on anyone still standing, itself included. It is not a hit, so nothing that answers a hit goes off. */
  const wild = (unit, move, special) => {
    const target = rng.pick([...pets(0), ...pets(1)]);
    const shot = { actor: unit.uid, target: target.uid, move, special, cells: [target.cell], cellSide: target.side };
    beat('windup', shot);
    if (target.side === unit.side) battle.randomBuffs(unit, target, move.buffs);
    else battle.randomDebuffs(unit, target, move.debuffs);
    beat('impact', shot);
  };

  /** Takes a status off the whole squad, and returns how much power that adds to an attack. */
  const gatherUp = (unit, { status, power }) => {
    const holders = standing(unit.side).filter((ally) => ally.status[status]);
    const count = holders.reduce((n, ally) => n + ally.status[status].amount, 0);
    if (count) battle.effect(unit, 'Gathers Stun Counters', () => { for (const ally of holders) { battle.clear(ally, status); note(ally, { statuses: ['relieved'] }); } }, holders.map((ally) => ally.cell), unit.side);
    return count * power;
  };

  /**
   * With `onto` it goes for that one: the target of the first of two attacks in a turn, the front of the
   * row it lines up with, or whoever a Distracted unit hits by mistake, `astray`. `again` for the second
   * of two. `poise` is what it still does between winding up and the blow. Returns who it hit.
   *
   * With a `gap` it lands on a free cell of the enemy grid and hits whoever stands round it, so it has no target.
   */
  const attack = (unit, move, special, { onto = null, again = false, astray = false, poise = null } = {}) => {
    const foeSide = 1 - unit.side;
    const basic = !special;
    const aims = { move, special, actor: unit.uid, cellSide: foeSide, ...(astray && { astray }) };
    let target = null;
    /** What a draining special takes from everyone: one plain roll of its Special charge die. */
    const siphon = move.drain ? roll(rng, unit.spc) : null;
    if (siphon) aims.siphon = siphon;
    let extra = 0;
    const gap = move.gap ? gapFor(foeSide, move) : null;
    const before = unit.stats.damage;
    for (let swing = 0; swing < (move.hits ?? 1); swing += 1) {
      if (over() || !unit.alive) break;
      // With `shapes` every strike covers another shape round the same cell, whoever is left there.
      const retarget = !target || move.retarget || (!target.alive && !move.shapes);
      if (retarget && !gap) target = onto?.alive ? onto : pickEnemy(unit, move);
      const path = move.leap && leapFrom(target, move.leap);
      const cells = path ? [...new Set(path.map(({ foe }) => foe.cell))] : shapeCells(move.shapes?.[swing] ?? move.shape, gap ?? target.cell, { occupied: occupied(foeSide), rng });
      const there = cells.map((cell) => at(foeSide, cell)).filter(Boolean);
      /** With `split` the damage is shared out evenly, and grows by that much for everyone past the first. */
      const even = move.split === undefined ? null : (1 + move.split * (there.length - 1)) / there.length;
      const struck = path ?? there.map((foe) => ({ foe, share: even ?? (foe === target ? 1 : move.spill ?? 1) }));
      if (!struck.length && !gap) continue;
      const shot = { ...aims, target: target?.uid ?? null, cells, swing };
      /** With `swell` it does that much more to everyone for each one past the first. */
      const swollen = 1 + (move.swell ?? 0) * (struck.length - 1);
      let stunned = 0;
      if (retarget) beat('windup', { ...shot, edge: target ? damageEdge(unit.def_.role, target.def_.role) : 0, again: again || swing > 0 });
      if (swing === 0) {
        poise?.();
        if (move.gathers) extra = gatherUp(unit, move.gathers);
        if (move.stacks) extra += (unit.status[move.stacks.status]?.amount ?? 0) * move.stacks.power;
      }

      const meant = target;
      /** A Protector in the area softens it for everyone there. */
      const softened = new Set(struck.map(({ foe }) => foe)).size > 1 ? Math.min(...struck.map(({ foe }) => valueOf(foe, 'softensAreas') ?? 1)) : 1;
      for (const { foe, share: portion } of struck) {
        if (!foe.alive || !unit.alive) continue;
        const main = foe === meant;
        const taken = siphon ? Math.min(foe.charge, siphon.kept) : 0;
        foe.charge -= taken;
        const emptied = move.drain && foe.charge <= 0;
        if (softened < 1 && valueOf(foe, 'softensAreas')) note(foe, { statuses: ['softened'] });
        const power = (move.drain ? taken * move.drain.power : move.power + extra) * portion * softened * swollen;
        /** Usually the one it was meant for. Whoever steps in takes everything that comes with the blow too. */
        const body = power > 0 ? strike(unit, foe, { ...move, power, basic }) : foe;
        if (body === null) continue;
        const dazed = Boolean(body.status.stun);
        if (emptied) inflict(unit, foe, { status: 'shunt' });
        if (basic && unit.def_.role === ROLE.STUNNER) inflict(unit, body, { status: 'counter', basic });
        for (const effect of move.inflict ?? []) if (main || !effect.targetOnly) inflict(unit, body, { ...effect, basic });
        if (move.strips && body.alive) battle.stripOne(body);
        if (body.status.stun && !dazed) stunned += 1;
        if (body.alive) fire(unit, 'onHit', { target: body, main, basic, battle });
        else if (unit.alive) {
          for (const effect of move.spoils ?? []) inflict(unit, unit, effect);
          if (isPet(body)) fire(unit, 'onFelled', { target: body, battle });
        }
        if (main) target = body;
      }
      if (swing === 0) for (const effect of move.gain ?? []) inflict(unit, unit, effect);
      for (const { status, amount } of move.perStun ?? []) if (stunned) inflict(unit, unit, { status, amount: amount * stunned });
      if (move.whiff && !struck.length && unit.alive) {
        for (const effect of move.whiff.gain) inflict(unit, unit, effect);
        heal(unit, flat(unit, move.whiff.heal), unit);
      }
      beat('impact', { ...shot, target: target?.uid ?? null });
      // The squad stands guard in the same column as the one it hit.
      if (move.curtain && unit.alive) {
        const behind = standing(unit.side).filter((ally) => depthOf(ally.cell) === depthOf(cells[0]));
        battle.effect(unit, move.name, () => { for (const ally of behind) inflict(unit, ally, move.curtain); }, behind.map((ally) => ally.cell), unit.side, { quick: true });
      }
      settleFallen();
      if (move.shove && unit.alive) shove(unit, target, move.shove);
    }
    if (basic && unit.alive && unit.def_.role === ROLE.HEALER) addHearts(unit, 1);
    if (target?.alive && unit.alive && !over()) fire(unit, 'onAttackDone', { target, battle });
    if (unit.alive && !over()) fire(unit, 'onAttacked', { basic, done: unit.stats.damage - before, battle });
    return target;
  };

  /**
   * One basic attack. The second in a row goes for the same target. A Blind unit misses whoever it
   * goes for, and nothing that comes with a basic attack happens. A Distracted unit may attack any
   * other cell instead, whoever is in it and in reach or not, and an empty one is a miss.
   * Returns who it meant to hit.
   */
  const swingAt = (unit, onto, again) => {
    const move = unit.def_.attack;
    const foeSide = 1 - unit.side;
    let meant = null;
    let struck = onto;
    if (unit.status.blind) {
      spend(unit, 'blind');
      meant = onto?.alive ? onto : pickEnemy(unit, move);
      beat('miss', { actor: unit.uid, name: 'Blind, and misses', cells: [meant.cell], cellSide: foeSide, again, blind: true });
      return meant;
    }
    if (unit.status.distracted) {
      spend(unit, 'distracted');
      if (rng.float() < T.DISTRACTED_STRAY) {
        meant = onto?.alive ? onto : pickEnemy(unit, move);
        const free = freeCells(foeSide);
        const cell = rng.pick(free.length && rng.float() < T.DISTRACTED_EMPTY ? free : CELLS.filter((c) => c !== meant.cell));
        struck = at(foeSide, cell);
        if (!struck) {
          beat('miss', { actor: unit.uid, name: 'Attacks an empty cell', cells: [cell], cellSide: foeSide, again });
          return meant;
        }
      }
    }
    // One picked up during this very attack is spared, so it always costs a full one.
    const moods = ['strength', 'weaken'].filter((key) => unit.status[key]);
    const target = attack(unit, move, false, { onto: struck, again, astray: Boolean(meant) });
    for (const key of moods) spend(unit, key);
    return meant ?? target;
  };

  /** A special that runs down its user's own row. It moves within its column first if that way it hits more of them. */
  const sweep = (unit, move) => {
    const lanes = lanesOf(unit);
    const most = Math.max(...lanes.map(({ foes }) => foes.length));
    const open = lanes.filter(({ foes }) => foes.length === most);
    const { cell, foes } = open.find((lane) => lane.cell === unit.cell) ?? rng.pick(open);
    const poise = () => { if (cell !== unit.cell) battle.effect(unit, 'Lines up', () => battle.move(unit, cell), [cell], unit.side, { quick: true }); };
    attack(unit, move, true, { poise, onto: foes.reduce((front, foe) => (depthOf(foe.cell) > depthOf(front.cell) ? foe : front)) });
  };

  /** A Disoriented unit ends the turn it takes in another cell. */
  const wander = (unit) => {
    if (!unit.alive || !unit.status.disoriented || over()) return;
    spend(unit, 'disoriented');
    const free = freeCells(unit.side);
    if (!free.length) return;
    const to = rng.pick(free);
    battle.effect(unit, 'Disoriented', () => battle.move(unit, to), [to], unit.side, { quick: true });
  };

  /** One roll for Special charge. A Support rolls twice and keeps the higher. */
  const rollCharge = (unit) => roll(rng, unit.spc, chargeEdge(unit.def_.role));

  /** Uses its special, whatever that takes. */
  const cast = (unit) => {
    const move = unit.def_.special;
    if (move.aim === 'mate' && pets(unit.side).length < 2) surrender(unit, move);
    else if (move.attack === 'support') support(unit, move, true);
    else if (move.attack === 'storm') brew(unit, move, true);
    else if (move.attack === 'wild') wild(unit, move, true);
    else if (move.attack === 'curse') curse(unit, move, true);
    else if (SHAPES[move.shape].fixed && !shapeCells(move.shape).some((cell) => at(1 - unit.side, cell))) throwFit(unit, move);
    else if (move.lane) sweep(unit, move);
    else attack(unit, move, true);
  };

  /**
   * A special that `calls` for an ally with that passive: beside its user, it uses its own at once. It is not its
   * turn and costs it no charge, and it calls for nobody in return, or two of them would never stop.
   */
  const callOn = (unit, passive) => {
    if (!unit.alive || over()) return;
    const mate = standing(unit.side).find((ally) => ally.passives.includes(passive) && areAdjacent(ally.cell, unit.cell));
    if (!mate || mate.status.stun || !specialOpen(mate)) return;
    called = true;
    cast(mate);
    called = false;
  };

  const act = (unit) => {
    unit.acted = true;
    charging = null;
    unit.stats.actions += 1;
    actions += 1;
    spend(unit, 'slow');
    const { lifebloom } = unit.status;
    if (lifebloom) {
      battle.effect(unit, 'Lifebloom', () => heal(unit, Math.round(lifebloom.amount * T.LIFEBLOOM * lifebloom.power), byUid.get(lifebloom.source)), [unit.cell], unit.side, { quick: true });
      if (!unit.alive) return;
      shed(unit, 'lifebloom', T.LIFEBLOOM_ENDS);
    }
    // The lost turn takes the Stun Counters along too, so nobody is stunned for good.
    if (unit.status.stun) {
      delete unit.status.stun;
      delete unit.status.counter;
      beat('stunned', { actor: unit.uid });
      return;
    }
    // As in the Pet Battler: charge comes first, and reaching 100 fires the special at once.
    if (canCharge(unit)) {
      const times = unit.status.energized ? 2 : 1;
      charging = { ...rollCharge(unit), times };
      addCharge(unit, charging.kept * times);
    }
    spend(unit, 'energized');
    // Every stack has its own chance to cost the turn, and one goes when it does.
    if (unit.status.paralyzed && rng.float() >= (1 - T.PARALYZE_CHANCE) ** unit.status.paralyzed.amount) {
      spend(unit, 'paralyzed');
      beat('stunned', { actor: unit.uid, paralyzed: true });
      return;
    }
    const special = unit.charge >= T.CHARGE_MAX && specialOpen(unit);
    if (special && unit.status.shunt) {
      delete unit.status.shunt;
      unit.charge = T.SHUNT_CHARGE;
      beat('stunned', { actor: unit.uid, shunted: true });
      return;
    }
    if (special) unit.charge = 0;
    if (unit.def_.role === ROLE.SUPPORT) for (const ally of standing(unit.side)) if (ally !== unit) addCharge(ally, T.SUPPORT_BOOST);
    // One picked up during this very action is spared, so it always costs a full one.
    const cursed = Boolean(unit.status.curse);

    if (!special) {
      let target = null;
      const swings = multiply(unit, 'swings');
      for (let i = 0; i < swings && unit.alive && !over(); i += 1) target = swingAt(unit, target, i > 0);
    } else {
      cast(unit);
      if (unit.def_.special.calls) callOn(unit, unit.def_.special.calls);
    }
    if (cursed) spend(unit, 'curse');
    if (!over()) payHearts(unit);
    wander(unit);
  };

  /* ── ROUNDS ────────────────────────────────────────────────────── */

  const endRound = () => {
    // A random order, and it stops once a squad is down, so a fight always has one winner.
    const order = units.filter((u) => u.alive && !u.decoy).map((u) => [rng.float(), u]).sort((x, y) => x[0] - y[0]);
    for (const [, unit] of order) {
      if (over()) break;
      const { zaptap } = unit.status;
      for (const [key, each] of [['burn', T.BURN_PER_STACK], ['poison', T.POISON_PER_STACK], ['bleed', T.BLEED_PER_STACK]]) {
        const on = unit.status[key];
        if (!unit.alive || !on) continue;
        loseHp(unit, Math.round(on.amount * each * on.power), byUid.get(on.source));
        note(unit, { statuses: [key] });
        if (unit.alive && key !== 'bleed') shed(unit, key, T.WEAR_OFF);
      }
      spend(unit, 'rend');
      if (zaptap && (zaptap.rounds -= 1) <= 0) delete unit.status.zaptap;
      if (unit.alive) fire(unit, 'onRoundEnd', { battle });
      if (unit.alive && stagnation.level) {
        unit.shield = Math.floor(unit.shield * (1 - stagnation.fade));
        // Nobody is to blame for it, so it earns no knockout and nothing hits back.
        loseHp(unit, Math.round(unit.maxHp * stagnation.drain), null);
      }
    }
    if (hits.length) beat('roundEnd');
    settleFallen();
    for (const unit of [...units]) if (unit.alive && !over()) fire(unit, 'onRoundOver', { battle });
  };

  // A coin flip decides who opens. After that the teams keep swapping, across rounds too.
  let side = rng.coin() ? 0 : 1;

  while (!over() && round < T.ROUND_LIMIT) {
    round += 1;
    stagnation = stagnationAt(round);
    for (const unit of units) { unit.acted = unit.decoy; unit.hurt = 0; }
    beat('round');
    if (round === 1) {
      const shuffler = units.find((unit) => multiply(unit, 'shuffles') > 1);
      if (shuffler) battle.shuffle(shuffler, 'Surprise!');
    }
    if (round === 1) for (const unit of [...units]) fire(unit, 'onFightStart', { battle });
    for (const unit of [...units]) if (unit.alive && !over()) fire(unit, 'onRoundStart', { battle, round });
    strikeStorms();

    // Whoever always acts first does, unless it is Slowed. After that the teams take turns, starting with the other one.
    for (const unit of [...units].filter((u) => valueOf(u, 'actsFirst')).sort((a, b) => (a.side === side ? 0 : 1) - (b.side === side ? 0 : 1))) {
      if (over() || !unit.alive || unit.status.slow) continue;
      act(unit);
      side = 1 - unit.side;
    }

    while (!over()) {
      const ready = [0, 1].map((s) => standing(s).filter((u) => !u.acted));
      if (!ready[0].length && !ready[1].length) break;
      const prompt = ready.map((list) => list.filter((u) => !u.status.slow));
      if (prompt[0].length || prompt[1].length) {
        if (!prompt[side].length) side = 1 - side;
        act(rng.pick(prompt[side]));
        side = 1 - side;
      } else {
        // Only the Slowed are left. They go in any order, whichever side they are on.
        const unit = rng.pick(ready.flat());
        act(unit);
        side = 1 - unit.side;
      }
    }
    if (!over()) endRound();
  }

  const winner = pets(0).length ? (pets(1).length ? null : 0) : 1;
  // A decoy or a minion with nobody left to stand by goes too.
  for (const unit of units) if (!isPet(unit) && !pets(unit.side).length) Object.assign(unit, { hp: 0, alive: false });
  beat('end', { winner });

  return {
    seed, winner, rounds: round, actions, beats,
    stats: units.filter(isPet).map((u) => ({
      uid: u.uid, id: u.id, side: u.side, cell: u.cell, ace: u.ace, alive: u.alive, hp: u.hp, maxHp: u.maxHp, ...u.stats,
    })),
  };
}
