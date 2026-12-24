/**
 * @file rules/simulate.js
 * @description Works out a whole fight from a seed and returns it as a list of
 * beats for the screen to play back. No React, no timers, no Math.random.
 *
 *   simulate({ teamA, teamB, seed, record }) -> { winner, rounds, actions, stats, beats }
 *
 * A team is a list of { id, cell, level }, where id is a pet or enemy. With record:false
 * nothing is saved but the outcome, which is what the balance tests use.
 *
 * Beats, in the order the screen sees them:
 *   round     a round begins
 *   windup    a unit steps up: move, target and the cells it will cover
 *   impact    one strike lands: `hits` says who, how much and how effective
 *   assist    Lovey or Dovey joins in
 *   stunned   a unit loses its action
 *   effect    a passive goes off
 *   roundEnd  burn, poison and regrowth tick together, in one beat
 *   end       one squad is down
 */

import { createRng } from '../../Pets/engine/rng.js';
import { canReach, columnOf, shapeCells } from './grid.js';
import { typeMultiplier } from './types.js';
import { TUNING as T } from './tuning.js';
import { PETS } from '../data/pets.js';
import { ENEMIES } from '../data/enemies.js';
import { passiveOf } from '../data/passives.js';

export const unitDef = (id) => PETS[id] ?? ENEMIES[id];

/** The move a unit uses from a cell. */
export const moveFor = (def, cell) => def.moves.any ?? def.moves[columnOf(cell)];

/** A unit's stats at a level. Pets have no level here: theirs is already in their numbers. */
export const statsAt = (def, level = 1) => {
  const grow = 1 + (level - 1) * T.LEVEL_GROWTH;
  return { hp: Math.round(def.hp * grow), atk: Math.round(def.atk * grow), def: def.def };
};

const createUnit = ({ id, cell, level }, side) => {
  const def = unitDef(id);
  if (!def) throw new Error(`Unknown unit "${id}"`);
  const { hp, atk } = statsAt(def, level);
  return {
    uid: `${side === 0 ? 'a' : 'b'}${cell}`,
    id, side, cell, def_: def,
    name: def.name, passive: def.passive,
    attackType: def.attackType, defenceType: def.defenceType,
    maxHp: hp, hp, atk, def: def.def,
    charge: T.CHARGE_START, shield: 0, shieldFrom: null,
    alive: true, acted: false, steadyUntil: 0,
    status: {}, memo: {},
    stats: { damage: 0, healing: 0, shielding: 0, taken: 0, kos: 0, actions: 0 },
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
  let actions = 0;

  const standing = (side) => teams[side].filter((u) => u.alive);
  const occupied = (side) => new Set(standing(side).map((u) => u.cell));
  const over = () => !standing(0).length || !standing(1).length;

  /* ── RECORDING ─────────────────────────────────────────────────── */

  const snapshot = () => units.map((u) => ({
    uid: u.uid, id: u.id, side: u.side, cell: u.cell, passive: u.passive,
    hp: u.hp, maxHp: u.maxHp, shield: u.shield, charge: u.charge,
    alive: u.alive, acted: u.acted,
    status: Object.fromEntries(Object.entries(u.status).map(([k, v]) => [k, v.amount])),
  }));

  const beat = (type, payload = {}) => {
    if (record) beats.push({ type, round, ...payload, hits, units: snapshot() });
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

  const gainCharge = (unit, amount) => {
    const rate = passiveOf(unit)?.chargeRate?.({ self: unit, battle }) ?? 1;
    unit.charge = Math.min(T.CHARGE_MAX, unit.charge + amount * rate);
  };

  /** Knockouts wait here so their passives go off after the beat that caused them. */
  const fallen = [];

  const loseHp = (unit, amount, source) => {
    const absorbed = Math.min(unit.shield, amount);
    if (absorbed) {
      unit.shield -= absorbed;
      const shielder = byUid.get(unit.shieldFrom);
      if (shielder) shielder.stats.shielding += absorbed;
    }
    const lost = Math.min(unit.hp, amount - absorbed);
    unit.hp -= lost;
    unit.stats.taken += lost;
    if (source && source.side !== unit.side) source.stats.damage += lost + absorbed;
    note(unit, { damage: amount - absorbed, blocked: absorbed });
    if (unit.hp <= 0 && unit.alive) {
      unit.alive = false;
      unit.status = {};
      unit.shield = 0;
      if (source && source.side !== unit.side) source.stats.kos += 1;
      note(unit, { ko: true });
      fallen.push({ unit, killer: source });
    }
  };

  const fatigue = () => T.FATIGUE_GROWTH ** Math.max(0, round - T.FATIGUE_ROUND + 1);

  const strike = (attacker, target, { type, power }) => {
    const effect = typeMultiplier(type, target.defenceType);
    const defence = target.def * (target.status.rend ? T.REND_DEFENCE : 1);
    const cuts = target.status.cut?.amount ?? 0;
    const dealt = passiveOf(attacker)?.dealt?.({ self: attacker, target, battle }) ?? 1;
    const taken = passiveOf(target)?.taken?.({ self: target, attacker, battle }) ?? 1;
    const spread = 1 - T.SPREAD + rng.float() * T.SPREAD * 2;
    const amount = Math.max(1, Math.round(
      power * (attacker.atk / defence) * effect * (1 + cuts * T.CUT_BONUS) * dealt * taken * spread * fatigue(),
    ));
    note(target, { effect });
    loseHp(target, amount, attacker);
    if (target.alive) gainCharge(target, T.CHARGE_ON_HIT);
    if (target.status.static && attacker.alive) {
      loseHp(attacker, target.status.static.amount, target);
      note(attacker, { statuses: ['shocked'] });
    }
  };

  const inflict = (source, target, { status, amount = 1, chance = 1 }) => {
    if (!target.alive) return;
    if (chance < 1 && rng.float() >= chance) return;
    const current = target.status[status];
    if (status === 'stun') {
      if (current || target.steadyUntil >= round) return;
      target.status.stun = { amount: 1 };
    } else if (status === 'burn') {
      const power = Math.round(T.BURN_POWER * (passiveOf(source)?.burnPower ?? 1));
      target.status.burn = { amount: T.BURN_ROUNDS, power: Math.max(power, current?.power ?? 0), source: source.uid };
    } else if (status === 'rend') {
      target.status.rend = { amount: 2 };
    } else if (status === 'static') {
      target.status.static = { amount, rounds: 2 };
    } else if (status === 'cut') {
      target.status.cut = { amount: Math.min(T.CUT_MAX, (current?.amount ?? 0) + amount) };
    } else {
      target.status[status] = { amount: (current?.amount ?? 0) + amount, source: source.uid };
    }
    note(target, { statuses: [status] });
  };

  const heal = (unit, amount, source) => {
    if (!unit.alive) return;
    const gained = Math.min(amount, unit.maxHp - unit.hp);
    if (gained <= 0) return;
    unit.hp += gained;
    source.stats.healing += gained;
    note(unit, { heal: gained });
  };

  const shield = (unit, amount, source) => {
    if (!unit.alive) return;
    const gained = Math.min(amount, Math.round(unit.maxHp * T.SHIELD_CAP) - unit.shield);
    if (gained <= 0) return;
    unit.shield += gained;
    unit.shieldFrom = source.uid;
    note(unit, { shield: gained });
  };

  /* ── THE API PASSIVES SEE ──────────────────────────────────────── */

  const battle = {
    rng,
    alliesOf: (unit) => standing(unit.side),
    foesOf: (unit) => standing(1 - unit.side),
    isStunned: (unit) => Boolean(unit.status.stun),
    inflict,
    heal,
    flatDamage: (unit, amount, source) => loseHp(unit, amount, source),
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
      const { unit, killer } = fallen.shift();
      if (!over()) passiveOf(unit)?.onKO?.({ self: unit, killer, battle });
    }
  }

  /* ── CHOOSING TARGETS ──────────────────────────────────────────── */

  const share = (unit) => unit.hp / unit.maxHp;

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
    return rng.pick(legal);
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
        for (const status of ['burn', 'poison', 'cut', 'rend']) delete ally.status[status];
        note(ally, { statuses: ['cleansed'] });
      }
      if (move.heal) heal(ally, move.heal, unit);
      if (move.shield) shield(ally, move.shield, unit);
    }
    beat('impact', { actor: unit.uid, target: target.uid, move, special, cells, cellSide: side });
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
      for (const foe of struck) {
        const main = foe === target;
        strike(unit, foe, { type: move.type, power: move.power * (main ? 1 : move.spill ?? 1) });
        for (const effect of move.inflict ?? []) if (main || !effect.targetOnly) inflict(unit, foe, effect);
        if (foe.alive) passiveOf(unit)?.onHit?.({ self: unit, target: foe, main, battle });
      }
      if (move.selfShield) shield(unit, move.selfShield, unit);
      if (swing === 0) for (const effect of move.gain ?? []) inflict(unit, unit, effect);
      beat('impact', shot);
      settleFallen();
    }
    if (target?.alive && unit.alive && !over()) passiveOf(unit)?.onAttackDone?.({ self: unit, target, battle });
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
    const special = unit.charge >= T.CHARGE_MAX;
    if (special) unit.charge = 0;
    else gainCharge(unit, T.CHARGE_ON_ACT);

    let move = special ? unit.def_.special : moveFor(unit.def_, unit.cell);
    // A heal with nobody hurt would waste the action, so that unit attacks instead.
    if (move.aim === 'mostHurt' && standing(unit.side).every((ally) => ally.hp === ally.maxHp)) move = unit.def_.moves.mid;
    if (move.attack === 'support') support(unit, move, special);
    else attack(unit, move, special);
  };

  /* ── ROUNDS ────────────────────────────────────────────────────── */

  const endRound = () => {
    // A random order, and it stops once a squad is down, so a fight always has one winner.
    const order = [...units].filter((u) => u.alive).map((u) => [rng.float(), u]).sort((x, y) => x[0] - y[0]);
    for (const [, unit] of order) {
      if (over()) break;
      const { burn, poison, rend, static: charged } = unit.status;
      if (burn) {
        loseHp(unit, burn.power, byUid.get(burn.source));
        note(unit, { statuses: ['burn'] });
        burn.amount -= 1;
        if (burn.amount <= 0) delete unit.status.burn;
      }
      if (unit.alive && poison) {
        loseHp(unit, poison.amount * T.POISON_PER_STACK, byUid.get(poison.source));
        note(unit, { statuses: ['poison'] });
      }
      if (rend && (rend.amount -= 1) <= 0) delete unit.status.rend;
      if (charged && (charged.rounds -= 1) <= 0) delete unit.status.static;
      if (unit.alive) passiveOf(unit)?.onRoundEnd?.({ self: unit, battle });
    }
    if (hits.length) beat('roundEnd');
    settleFallen();
  };

  // A coin flip decides who opens. After that the teams keep swapping, across rounds too.
  let side = rng.coin() ? 0 : 1;

  while (!over() && round < T.ROUND_LIMIT) {
    round += 1;
    for (const unit of units) unit.acted = false;
    beat('round', { fatigue: fatigue() });
    for (const unit of units) if (unit.alive && !over()) passiveOf(unit)?.onRoundStart?.({ self: unit, battle });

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
      uid: u.uid, id: u.id, side: u.side, alive: u.alive, hp: u.hp, maxHp: u.maxHp, ...u.stats,
    })),
  };
}
