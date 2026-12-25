/**
 * @file rules/simulate.js
 * @description Works out a whole fight from a seed and returns it as a list of
 * beats for the screen to play back. No React, no timers, no Math.random.
 *
 *   simulate({ teamA, teamB, seed, record }) -> { winner, rounds, actions, stats, beats }
 *
 * A team is a list of { id, cell, level, ace }, where id is a pet or enemy. Without a level,
 * Virgil's pets fight at their own (data/pets.js) and wild ones at 1. With record:false
 * nothing is saved but the outcome, which is what the balance tests use.
 *
 * Beats, in the order the screen sees them:
 *   round     a round begins
 *   windup    a unit steps up: move, target and the cells it will cover
 *   impact    one strike lands: `hits` says who, how much and how effective. A 'wild' special lands
 *             on anyone, friend or foe, and does no damage: `cellSide` says whose side it was
 *   assist    Lovey or Dovey joins in
 *   hearts    a Healer's third Heart Counter heals someone
 *   stunned   a unit loses its action, to a stun or to paralysis
 *   effect    a passive goes off (`shuffle` when it moved everyone)
 *   roundEnd  burn, poison, bleed, healing and Stagnation tick together, in one beat
 *   end       one squad is down
 *
 * Every beat also has `round`, the units as they are after it, and `stagnation`: how far the
 * fight has stagnated and what that does (stagnation.js).
 */

import { createRng } from '../../Pets/engine/rng.js';
import { CELLS, canReach, shapeCells } from './grid.js';
import { typeMultiplier } from './types.js';
import { stagnationAt } from './stagnation.js';
import { flat, statsAt } from './levels.js';
import { TUNING as T } from './tuning.js';
import { ROLE } from '../../Pets/data/constants.js';
import { isTank } from '../data/roles.js';
import { PETS } from '../data/pets.js';
import { ENEMIES } from '../data/enemies.js';
import { fire, isImmune, multiply } from '../data/passives.js';
import { RANDOM_AMOUNT, RANDOM_BUFFS, RANDOM_DEBUFFS, STATUSES } from '../data/statuses.js';

export const unitDef = (id) => PETS[id] ?? ENEMIES[id];

/** The Special charge stat right now, with any bond counted in. */
export const spcOf = (unit, allies) => Math.round(unit.spc * multiply(unit, 'spcScale', { allies }));

const createUnit = ({ id, cell, level, ace = false }, side) => {
  const def = unitDef(id);
  if (!def) throw new Error(`Unknown unit "${id}"`);
  const stats = statsAt(def, level ?? def.level, ace);
  return {
    uid: `${side === 0 ? 'a' : 'b'}${cell}`,
    id, side, cell, ace, def_: def,
    name: def.name, passives: def.passives,
    attackType: def.attackType, defenceType: def.defenceType, kind: def.kind,
    ...stats, maxHp: stats.hp,
    charge: T.CHARGE_START, shield: 0, shieldFrom: null,
    alive: true, acted: false, steadyUntil: 0,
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
  let round = 0;
  let stagnation = stagnationAt(round);
  let actions = 0;

  const standing = (side) => teams[side].filter((u) => u.alive);
  const occupied = (side) => new Set(standing(side).map((u) => u.cell));
  const over = () => !standing(0).length || !standing(1).length;

  const nobodyHurt = (side) => standing(side).every((ally) => ally.hp === ally.maxHp);
  /** Nothing stops this unit using its special. A healing special waits until someone is hurt. */
  const specialOpen = (unit) =>
    !unit.status.stunt && !(unit.def_.special.aim === 'mostHurt' && nobodyHurt(unit.side));

  /* ── RECORDING ─────────────────────────────────────────────────── */

  const snapshot = () => units.map((u) => ({
    uid: u.uid, id: u.id, side: u.side, cell: u.cell, ace: u.ace,
    hp: u.hp, maxHp: u.maxHp, shield: u.shield, charge: u.charge,
    ready: u.alive && u.charge + spcOf(u, standing(u.side)) * (u.status.energized ? 2 : 1) >= T.CHARGE_MAX && specialOpen(u),
    alive: u.alive, acted: u.acted,
    status: Object.fromEntries(Object.entries(u.status).map(([k, v]) => [k, v.amount])),
  }));

  const beat = (type, payload = {}) => {
    if (record) beats.push({ type, round, stagnation, ...payload, hits, units: snapshot() });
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
      else if (typeof value === 'number' && key !== 'effect') entry[key] += value;
      else entry[key] = value;
    }
  };

  /* ── CHANGES TO UNITS ──────────────────────────────────────────── */

  const addCharge = (unit, amount) => { unit.charge = Math.max(0, Math.min(T.CHARGE_MAX, unit.charge + amount)); };
  /** A share of the unit's own Special charge stat. */
  const gainCharge = (unit, portion) => addCharge(unit, spcOf(unit, standing(unit.side)) * portion);

  /** Knockouts wait here so their passives go off after the beat that caused them. */
  const fallen = [];

  const loseHp = (unit, amount, source) => {
    const absorbed = Math.min(unit.shield, amount);
    if (absorbed) {
      unit.shield -= absorbed;
      unit.stats.blocked += absorbed;
      const shielder = byUid.get(unit.shieldFrom);
      if (shielder) shielder.stats.shielding += absorbed;
    }
    const lost = Math.min(unit.hp, amount - absorbed);
    unit.hp -= lost;
    unit.stats.taken += lost;
    if (source && source.side !== unit.side) source.stats.damage += lost + absorbed;
    note(unit, { damage: amount - absorbed, blocked: absorbed });
    if (unit.hp <= 0 && unit.alive) {
      const had = unit.status;
      unit.alive = false;
      unit.stats.fellIn = round;
      unit.status = {};
      unit.shield = 0;
      if (source && source.side !== unit.side) {
        source.stats.kos += 1;
        if (source.alive) fire(source, 'onKill', { target: unit, battle });
      }
      note(unit, { ko: true });
      // Fainting to an ally's poison leaves nobody to blame, so nothing hits back at the squad.
      fallen.push({ unit, had, killer: source && source.side !== unit.side ? source : null });
    }
  };

  /** What is left of a heal or a new shield once Stagnation has had its share. */
  const faded = (amount) => (stagnation.fade ? Math.max(1, Math.round(amount * (1 - stagnation.fade))) : amount);

  const strike = (attacker, target, { type, power, using, versus }) => {
    const effect = typeMultiplier(type, target.defenceType);
    // A physical attack meets physical defence, an affinity attack affinity defence.
    const guard = (attacker.kind === 'physical' ? target.physDef : target.affDef) - (target.status.damp?.amount ?? 0) * T.DAMP_DEFENCE;
    const defence = Math.max(T.DEFENCE_FLOOR, guard) * (target.status.rend ? T.REND_DEFENCE : 1);
    const attack = using === 'defence' ? attacker.physDef : attacker.atk + (using === 'both' ? attacker.physDef : 0);
    const slices = target.status.sliced?.amount ?? 0;
    const bonus = versus?.roles.includes(target.def_.role) ? versus.times : 1;
    const cursed = attacker.status.curse ? T.CURSE_DAMAGE : 1;
    const mood = ['advantage', 'disadvantage', 'powerful'].reduce((n, key) => n * (attacker.status[key] ? T[key.toUpperCase()] : 1), 1);
    const drunk = [attacker, target].reduce((n, u) => n * (1 + (u.status.punch_drunk?.amount ?? 0) * T.PUNCH_DRUNK), 1);
    const blurred = target.status.fade ? T.FADE_DAMAGE : 1;
    if (target.status.fade && (target.status.fade.amount -= 1) <= 0) delete target.status.fade;
    const dealt = multiply(attacker, 'dealt', { target, battle });
    const taken = multiply(target, 'taken', { attacker, battle });
    const spread = 1 - T.SPREAD + rng.float() * T.SPREAD * 2;
    const amount = Math.max(1, Math.round(
      power * (attack / defence) * effect * (1 + slices * T.SLICE_BONUS) * bonus * cursed * mood * drunk * blurred * dealt * taken * spread * stagnation.hits,
    ));
    note(target, { effect });
    loseHp(target, amount, attacker);
    if (target.alive) {
      gainCharge(target, T.CHARGE_HIT_SHARE);
      if (attacker.alive) fire(target, 'onStruck', { attacker, battle });
    }
    if (target.status.zaptap && attacker.alive) {
      loseHp(attacker, target.status.zaptap.amount, target);
      note(attacker, { statuses: ['shocked'] });
    }
    return amount;
  };

  const stun = (source, target) => {
    delete target.status.counter;
    target.status.stun = { amount: 1 };
    note(target, { statuses: ['stun'] });
    fire(source, 'onStun', { target, battle });
  };

  const inflict = (source, target, { status, amount = 1, chance = 1 }) => {
    if (!target.alive) return;
    if (chance < 1 && rng.float() >= chance) return;
    if (!STATUSES[status].good && isImmune(target, status)) {
      note(target, { statuses: ['immune'] });
      return;
    }
    const current = target.status[status];
    const steady = Boolean(target.status.stun) || target.steadyUntil >= round;
    if (status === 'stun') {
      if (!steady) stun(source, target);
      return;
    }
    if (status === 'counter') {
      const count = (current?.amount ?? 0) + amount;
      if (count >= T.STUN_COUNTERS && !steady) {
        stun(source, target);
        return;
      }
      // Someone who has just been stunned can be loaded up, but not tipped over yet.
      target.status.counter = { amount: Math.min(count, T.STUN_COUNTERS - 1) };
    } else if (status === 'burn') {
      const power = flat(source, T.BURN_POWER * multiply(source, 'burnPower'));
      target.status.burn = { amount: T.BURN_ROUNDS, power: Math.max(power, current?.power ?? 0), source: source.uid };
    } else if (status === 'rend') {
      target.status.rend = { amount: 2 };
    } else if (status === 'paralyzed') {
      target.status.paralyzed = { amount: 1 };
    } else if (status === 'zaptap') {
      target.status.zaptap = { amount: flat(source, amount), rounds: 2 };
    } else if (status === 'sliced') {
      target.status.sliced = { amount: Math.min(T.SLICE_MAX, (current?.amount ?? 0) + amount) };
    } else {
      const most = status === 'poison' ? T.POISON_MAX : Infinity;
      // Poison and Bleed hurt as much as the strongest unit that added to them can make them.
      const power = Math.max(source.might, current?.power ?? 0);
      target.status[status] = { amount: Math.min(most, (current?.amount ?? 0) + amount), power, source: source.uid };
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
  const shield = (unit, amount, source) => { if (unit.alive) raiseShield(unit, faded(amount), source); };

  /** With `overflow`, whatever the unit does not need becomes a shield. */
  const heal = (unit, amount, source, { overflow = false } = {}) => {
    if (!unit.alive) return;
    const whole = faded(amount);
    const gained = Math.min(whole, unit.maxHp - unit.hp);
    if (gained > 0) {
      unit.hp += gained;
      source.stats.healing += gained;
      note(unit, { heal: gained });
    }
    if (overflow) raiseShield(unit, whole - gained, source);
  };

  /** A Healer's counters. The heal itself is shown as its own beat by payHearts. */
  const addHearts = (unit, count) => {
    unit.status.heart = { amount: Math.min(T.HEART_COUNTERS, (unit.status.heart?.amount ?? 0) + count) };
  };
  const payHearts = (unit) => {
    if (!unit.alive || (unit.status.heart?.amount ?? 0) < T.HEART_COUNTERS) return;
    const patient = best(standing(unit.side), (ally) => -share(ally));
    if (patient.hp === patient.maxHp) return;
    delete unit.status.heart;
    heal(patient, flat(unit, T.HEART_HEAL), unit);
    beat('hearts', { actor: unit.uid, name: 'Heart Counters', target: patient.uid, cells: [patient.cell], cellSide: unit.side });
    fire(unit, 'onHearts', { battle });
  };

  /* ── THE API PASSIVES SEE ──────────────────────────────────────── */

  const battle = {
    rng,
    alliesOf: (unit) => standing(unit.side),
    foesOf: (unit) => standing(1 - unit.side),
    fallenFoesOf: (unit) => teams[1 - unit.side].filter((u) => !u.alive),
    isStunned: (unit) => Boolean(unit.status.stun),
    inflict,
    heal,
    shield,
    addHearts,
    addCharge: (unit, amount, { show = false } = {}) => {
      addCharge(unit, amount);
      if (show) note(unit, { statuses: ['charged'] });
    },
    flatDamage: (unit, amount, source) => loseHp(unit, amount, source),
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
    /** A passive going off: run it, then show it as its own beat. */
    effect: (unit, name, run, cells, side, { quick = false } = {}) => {
      run();
      if (hits.length || !record) beat('effect', { actor: unit.uid, name, cells, cellSide: side, quick });
      settleFallen();
    },
    /** An extra hit outside the turn order. It is not an action. */
    assist: (unit, target, move) => {
      if (!unit.alive || !target.alive) return;
      strike(unit, target, move);
      beat('assist', { actor: unit.uid, target: target.uid, move, cells: [target.cell], cellSide: target.side });
      settleFallen();
    },
  };

  /**
   * Runs knockout passives. They can knock out more units, so this loops. Once a
   * squad is down the fight is over and nothing else goes off, so both can never fall.
   */
  function settleFallen() {
    while (fallen.length) {
      const { unit, had, killer } = fallen.shift();
      if (!over()) fire(unit, 'onKO', { killer, had, battle });
      for (const other of units) if (other.alive && !over()) fire(other, 'onAnyKO', { fallen: unit, battle });
    }
  }

  /* ── CHOOSING TARGETS ──────────────────────────────────────────── */

  const share = (unit) => unit.hp / unit.maxHp;

  /** This many different items from a list, in a random order. */
  const draw = (list, count) => {
    const pool = [...list];
    return Array.from({ length: Math.min(count, pool.length) }, () => pool.splice(Math.floor(rng.float() * pool.length), 1)[0]);
  };

  const best = (list, score) => {
    const top = Math.max(...list.map(score));
    return rng.pick(list.filter((item) => score(item) === top));
  };

  const pickEnemy = (unit, move) => {
    const taken = occupied(1 - unit.side);
    const legal = standing(1 - unit.side).filter((foe) => canReach(move.attack, foe.cell, taken));
    if (move.pick === 'weakest') return best(legal, (foe) => -foe.hp);
    if (move.pick === 'healthiest') return best(legal, (foe) => foe.hp);
    if (move.pick === 'widest') {
      return best(legal, (foe) => shapeCells(move.shape, foe.cell, { occupied: taken }).filter((c) => taken.has(c)).length);
    }
    // Tanks draw attacks: they go into the hat several times.
    return rng.pick(legal.flatMap((foe) => Array(isTank(foe.def_.role) ? T.TANK_DRAW : 1).fill(foe)));
  };

  const at = (side, cell) => teams[side].find((u) => u.alive && u.cell === cell);

  /* ── ACTIONS ───────────────────────────────────────────────────── */

  const support = (unit, move, special) => {
    const side = unit.side;
    const target = move.aim === 'mostHurt' ? best(standing(side), (ally) => -share(ally)) : unit;
    const cells = shapeCells(move.shape, target.cell, { occupied: occupied(side), rng });
    beat('windup', { actor: unit.uid, target: target.uid, move, special, cells, cellSide: side });
    for (const cell of cells) {
      const ally = at(side, cell);
      if (!ally) continue;
      if (move.cleanse) {
        for (const status of Object.keys(ally.status)) if (!STATUSES[status].good && status !== 'stun') delete ally.status[status];
        note(ally, { statuses: ['cleansed'] });
      }
      if (move.heal) heal(ally, flat(unit, move.heal), unit);
      if (move.shield) shield(ally, flat(unit, move.shield), unit);
    }
    for (const effect of move.gain ?? []) inflict(unit, unit, effect);
    beat('impact', { actor: unit.uid, target: target.uid, move, special, cells, cellSide: side });
  };

  /** Lands on anyone still standing, itself included. It is not a hit, so nothing that answers a hit goes off. */
  const wild = (unit, move, special) => {
    const target = rng.pick([...standing(0), ...standing(1)]);
    const shot = { actor: unit.uid, target: target.uid, move, special, cells: [target.cell], cellSide: target.side };
    beat('windup', shot);
    if (target.side === unit.side) battle.randomBuffs(unit, target, move.buffs);
    else battle.randomDebuffs(unit, target, move.debuffs);
    beat('impact', shot);
  };

  const attack = (unit, move, special) => {
    const foeSide = 1 - unit.side;
    let target = null;
    for (let swing = 0; swing < (move.hits ?? 1); swing += 1) {
      if (over() || !unit.alive) break;
      const retarget = !target || !target.alive;
      if (retarget) target = pickEnemy(unit, move);
      const cells = shapeCells(move.shape, target.cell, { occupied: occupied(foeSide), rng });
      const shot = { actor: unit.uid, target: target.uid, move, special, cells, cellSide: foeSide, swing };
      if (retarget) beat('windup', { ...shot, again: swing > 0 });

      const struck = cells.map((cell) => at(foeSide, cell)).filter(Boolean);
      let hurt = 0;
      for (const foe of struck) {
        const main = foe === target;
        // Birthday Beam rolls its power. A roll of nothing still lands its status.
        const power = move.gamble ? rng.pick(move.gamble) : move.power;
        const dealt = power ? strike(unit, foe, { ...move, power: power * (main ? 1 : move.spill ?? 1) }) : 0;
        hurt += dealt;
        if (!power) note(foe, { statuses: ['dud'] });
        if (move.randomStatus && foe.alive) battle.randomDebuffs(unit, foe, 1);
        if (move.siphon) {
          const stolen = Math.min(foe.charge, unit.spc);
          foe.charge -= stolen;
          addCharge(unit, stolen);
          heal(unit, Math.round(dealt / 2), unit);
        }
        if (unit.def_.role === ROLE.STUNNER) inflict(unit, foe, { status: 'counter' });
        if (unit.def_.role === ROLE.HEALER) addHearts(unit, 1);
        if (move.weaken && foe.alive) foe.atk = Math.max(T.WEAKEN_FLOOR, foe.atk - flat(unit, move.weaken));
        for (const effect of move.inflict ?? []) if (main || !effect.targetOnly) inflict(unit, foe, effect);
        if (foe.alive) fire(unit, 'onHit', { target: foe, main, battle });
      }
      if (swing === 0) for (const effect of move.gain ?? []) inflict(unit, unit, effect);
      if (hurt && unit.alive) fire(unit, 'onLanded', { battle });
      beat('impact', shot);
      settleFallen();
    }
    if (move.refund && unit.alive) addCharge(unit, move.refund);
    if (target?.alive && unit.alive && !over()) fire(unit, 'onAttackDone', { target, battle });
  };

  /** Use up one stack of a status. */
  const spend = (unit, key) => {
    if (unit.status[key] && (unit.status[key].amount -= 1) <= 0) delete unit.status[key];
  };

  const act = (unit) => {
    unit.acted = true;
    unit.stats.actions += 1;
    actions += 1;
    if (unit.status.stun) {
      delete unit.status.stun;
      unit.steadyUntil = round + 1;
      beat('stunned', { actor: unit.uid });
      return;
    }
    // As in the Pet Battler: charge comes first, and reaching 100 fires the special at once.
    gainCharge(unit, unit.status.energized ? 2 : 1);
    spend(unit, 'energized');
    if (unit.status.paralyzed && rng.float() < T.PARALYZE_CHANCE) {
      beat('stunned', { actor: unit.uid, paralyzed: true });
      return;
    }
    const special = unit.charge >= T.CHARGE_MAX && specialOpen(unit);
    if (special) unit.charge = 0;
    // Supports charge the squad when they act, and themselves a little when anyone else does.
    for (const ally of standing(unit.side)) {
      if (ally === unit) continue;
      if (unit.def_.role === ROLE.SUPPORT) addCharge(ally, T.SUPPORT_BOOST * multiply(unit, 'supportBoost'));
      if (ally.def_.role === ROLE.SUPPORT) gainCharge(ally, T.SUPPORT_SHARE);
    }
    // A curse picked up during this very action is spared, so it always costs a full one.
    const cursed = Boolean(unit.status.curse);
    const moods = ['advantage', 'disadvantage', 'powerful'].filter((key) => unit.status[key]);

    const move = special ? unit.def_.special : unit.def_.attack;
    if (move.attack === 'support') support(unit, move, special);
    else if (move.attack === 'wild') wild(unit, move, special);
    else {
      attack(unit, move, special);
      for (const key of moods) spend(unit, key);
    }
    if (cursed) spend(unit, 'curse');
    if (!over()) payHearts(unit);
  };

  /* ── ROUNDS ────────────────────────────────────────────────────── */

  const endRound = () => {
    // A random order, and it stops once a squad is down, so a fight always has one winner.
    const order = [...units].filter((u) => u.alive).map((u) => [rng.float(), u]).sort((x, y) => x[0] - y[0]);
    for (const [, unit] of order) {
      if (over()) break;
      const { burn, poison, bleed, rend, zaptap, stunt } = unit.status;
      if (burn) {
        loseHp(unit, burn.power, byUid.get(burn.source));
        note(unit, { statuses: ['burn'] });
        burn.amount -= 1;
        if (burn.amount <= 0) delete unit.status.burn;
      }
      if (unit.alive && poison) {
        loseHp(unit, Math.round(poison.amount * T.POISON_PER_STACK * poison.power), byUid.get(poison.source));
        note(unit, { statuses: ['poison'] });
      }
      if (unit.alive && bleed) {
        loseHp(unit, Math.round(bleed.amount * T.BLEED_PER_STACK * bleed.power), byUid.get(bleed.source));
        note(unit, { statuses: ['bleed'] });
        if ((bleed.amount -= 1) <= 0) delete unit.status.bleed;
      }
      if (rend && (rend.amount -= 1) <= 0) delete unit.status.rend;
      if (zaptap && (zaptap.rounds -= 1) <= 0) delete unit.status.zaptap;
      if (stunt && (stunt.amount -= 1) <= 0) delete unit.status.stunt;
      if (unit.alive) fire(unit, 'onRoundEnd', { battle });
      if (unit.alive && stagnation.level) {
        unit.shield = Math.floor(unit.shield * (1 - stagnation.fade));
        // Nobody is to blame for it, so it earns no knockout and nothing hits back.
        loseHp(unit, Math.round(unit.maxHp * stagnation.drain), null);
      }
    }
    if (hits.length) beat('roundEnd');
    settleFallen();
  };

  // A coin flip decides who opens. After that the teams keep swapping, across rounds too.
  let side = rng.coin() ? 0 : 1;

  while (!over() && round < T.ROUND_LIMIT) {
    round += 1;
    stagnation = stagnationAt(round);
    for (const unit of units) unit.acted = false;
    beat('round');
    if (round === 1) {
      const shuffler = units.find((unit) => multiply(unit, 'shuffles') > 1);
      if (shuffler) battle.shuffle(shuffler, 'Surprise!');
    }
    if (round === 1) for (const unit of units) fire(unit, 'onFightStart', { battle });
    for (const unit of units) if (unit.alive && !over()) {
      if (unit.def_.role === ROLE.HEALER) addHearts(unit, T.HEART_PER_ROUND);
      fire(unit, 'onRoundStart', { battle });
    }

    while (!over()) {
      const ready = [0, 1].map((s) => standing(s).filter((u) => !u.acted));
      if (!ready[0].length && !ready[1].length) break;
      if (!ready[side].length) side = 1 - side;
      act(rng.pick(ready[side]));
      side = 1 - side;
    }
    if (!over()) endRound();
  }

  const winner = standing(0).length ? (standing(1).length ? null : 0) : 1;
  beat('end', { winner });

  return {
    seed, winner, rounds: round, actions, beats,
    stats: units.map((u) => ({
      uid: u.uid, id: u.id, side: u.side, cell: u.cell, ace: u.ace, alive: u.alive, hp: u.hp, maxHp: u.maxHp, ...u.stats,
    })),
  };
}
