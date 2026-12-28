/**
 * @file rules/run.js
 * @description One hero's climb through the Swamp. No React, no timing. A run is plain data, so it can
 * be saved at any moment and gone on with later.
 *
 *   choices(run)            what you can do now
 *   act(run, choice, roll)  does it. Returns { run, beats } and leaves the old run as it was
 *
 *   choice   'roll'     Fight, Explore or Treasure in this zone. One you already had makes the zone clear
 *            'attack'   one round of the fight you are in
 *            'across'   another zone on this level
 *            'advance'  the next level. After level 5 that is the temple
 *            'home'     go home with everything you found
 *
 *   run = { hero, power, hearts, vulnerable, level, zone, done, clear, cleared, fallen, seen, fight, haul, wins, end }
 *     level   0 is the clearing at the start, 1 to 5 the Swamp, 6 the temple
 *     done    what this zone has had: 'fight', 'explore', 'treasure'
 *     clear   null, 'clear' or 'full'
 *     cleared the same for every zone so far, such as { '1A': 'full' }
 *     fallen  who you beat in each zone, such as { '1A': 'Bog Bug' }. They lie on the map with a red X
 *     end     null, 'temple', 'home' or 'lost'. A lost run has lost its haul
 *
 *   beats are those of rules/fight.js, and { type, ...what happened }:
 *     enter { level, zone }        land { what, die }           meet { enemy, follows }
 *     find  { what, pick }         which of the six in data/finds.js
 *     chance { why, sides, value } a die for something that may happen. It does on a 1
 *     loot { item, n }             hurt { n, why, vulnerable }  heal { n, why }        power { n }
 *     clear { how }                end { how }
 *   `why` is 'passive', the zone's own danger, or 'find'
 *
 * Finds marked `later` do nothing yet: that is step 4 of docs/swamp/PLAN.md.
 */

import { FINDS, PASSIVES, PRIZES, TEMPLE_CHEST } from '../data/finds.js';
import { HEROES, powerAt } from '../data/heroes.js';
import { LEVELS, ZONES } from '../data/swamp.js';
import { followUp, rollDrop, rollEnemy } from './encounters.js';
import { fightRound, startFight } from './fight.js';

export const KINDS = ['fight', 'explore', 'treasure'];
export const TEMPLE = LEVELS + 1;

export const newRun = (hero, level = 1) => ({
  hero,
  power: powerAt(hero, level),
  hearts: HEROES[hero].hearts,
  vulnerable: false,
  level: 0,
  zone: null,
  done: [],
  clear: null,
  cleared: {},
  fallen: {},
  seen: [],
  fight: null,
  haul: {},
  wins: 0,
  end: null,
});

const unseen = (run, level) => ZONES.filter((zone) => !run.seen.includes(`${level}${zone}`));

export function choices(run) {
  if (run.end) return [];
  if (run.fight) return ['attack'];
  if (run.level === 0) return ['advance'];
  if (!run.clear) return ['roll'];
  return [...(unseen(run, run.level).length ? ['across'] : []), 'advance', 'home'];
}

export function act(before, choice, roll) {
  if (!choices(before).includes(choice)) throw new Error(`You cannot choose "${choice}" now.`);
  const run = structuredClone(before);
  const beats = [];
  const beat = (type, more) => beats.push({ type, ...more });

  const finish = (how) => {
    run.end = how;
    run.fight = null;
    if (how === 'lost') run.haul = {};
    beat('end', { how });
  };
  const gather = (item, n) => {
    run.haul[item] = (run.haul[item] ?? 0) + n;
    beat('loot', { item, n });
  };
  /** Harm outside a fight. Being Vulnerable makes it 1 Heart worse, once. */
  const hurt = (n, why) => {
    const { vulnerable } = run;
    const lost = Math.min(run.hearts, n + (vulnerable ? 1 : 0));
    run.vulnerable = false;
    run.hearts -= lost;
    beat('hurt', { n: lost, why, vulnerable });
  };
  const apply = (effect, why) => {
    if (effect.chance) {
      const value = roll(effect.chance);
      beat('chance', { why, sides: effect.chance, value });
      if (value !== 1) return;
    }
    if (effect.loot) gather(effect.loot, effect.n ?? roll(effect.d));
    if (effect.oneOf) gather(effect.oneOf[roll(effect.oneOf.length) - 1], 1);
    if (effect.hurt) hurt(effect.hurt, why);
    if (effect.heal) {
      const n = Math.min(effect.heal, HEROES[run.hero].hearts - run.hearts);
      run.hearts += n;
      beat('heal', { n, why });
    }
    if (effect.power) { run.power = Math.max(1, run.power + effect.power); beat('power', { n: effect.power }); }
  };
  const clearZone = (how) => {
    run.clear = how;
    run.cleared[`${run.level}${run.zone}`] = how;
    beat('clear', { how });
  };
  const mark = (what) => {
    run.done.push(what);
    if (run.done.length === KINDS.length) clearZone('full');
  };
  const enter = (level) => {
    if (level === TEMPLE) {
      Object.assign(run, { level, zone: null, done: [], clear: null });
      beat('enter', { level, zone: null });
      for (const effect of TEMPLE_CHEST) apply(effect, 'find');
      gather(PRIZES[roll(PRIZES.length) - 1], 1);
      finish('temple');
      return;
    }
    const open = unseen(run, level);
    const zone = open[roll(open.length) - 1];
    Object.assign(run, { level, zone, done: [], clear: null });
    run.seen.push(`${level}${zone}`);
    beat('enter', { level, zone });
  };
  const meet = (enemy, { toxic = false, follows = false } = {}) => {
    run.fight = startFight({ power: run.power, hearts: run.hearts, toxic }, enemy);
    beat('meet', { enemy: enemy.name, follows });
  };

  const attack = () => {
    const { fight } = run;
    fightRound(fight, roll, (heard) => beats.push(heard));
    if (!fight.result) return;
    run.hearts = fight.hero.hearts;
    run.power = Math.max(1, run.power - fight.withered);
    run.vulnerable ||= fight.vulnerable;
    if (fight.result === 'lost') { finish('lost'); return; }

    run.wins += 1;
    run.fallen = { ...run.fallen, [`${run.level}${run.zone}`]: fight.enemy.name };
    const { item, n } = rollDrop(fight.enemy.drop, roll);
    gather(item, n);

    const next = followUp(fight, roll);
    run.fight = null;
    if (next) meet(next, { toxic: fight.hero.toxic, follows: true });
    else mark('fight');
  };

  const find = (what) => {
    if (what === 'explore') for (const effect of PASSIVES[run.zone].does) apply(effect, 'passive');
    if (run.hearts) {
      const table = FINDS[what][`${run.level}${run.zone}`];
      const pick = roll(table.length);
      beat('find', { what, pick });
      for (const effect of table[pick - 1].does ?? []) apply(effect, 'find');
    }
    if (run.hearts) mark(what);
    else finish('lost');
  };

  const rollZone = () => {
    const die = roll(KINDS.length);
    const what = KINDS[die - 1];
    beat('land', { what, die });
    if (run.done.includes(what)) clearZone('clear');
    else if (what === 'fight') meet(rollEnemy(run.level, run.zone, roll));
    else find(what);
  };

  if (choice === 'attack') attack();
  if (choice === 'roll') rollZone();
  if (choice === 'across') enter(run.level);
  if (choice === 'advance') enter(run.level + 1);
  if (choice === 'home') finish('home');
  return { run, beats };
}
