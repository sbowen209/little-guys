/**
 * @file rules/run.js
 * @description One hero's climb through the Swamp. No React, no timing. A run is plain data, so it can
 * be saved at any moment and gone on with later.
 *
 *   choices(run)            what you can do now
 *   act(run, choice, roll)  does it. Returns { run, beats } and leaves the old run as it was
 *
 *   choice   'roll'     one of the three rolls of this zone. One you already had makes the zone clear
 *            'attack'   one round of the fight you are in
 *            'across'   another zone on this level
 *            'advance'  the next level. After level 5 that is the temple
 *            'home'     go home with everything you found
 *            'trader'   back to a trader you met on this level
 *            'reroll'   once more, what you just rolled. Never a fight
 *            an answer  while something is asked: see data/asks.js
 *
 *   run = { hero, power, hearts, full, vulnerable, level, zone, slots, done, clear, cleared, fallen, seen, fight, ask, haul, wins, end, ... }
 *     level   0 is the clearing at the start, 1 to 5 the Swamp, 6 the temple
 *     slots   what the three rolls of this zone are: 'fight', 'explore', 'treasure', unless something changed them
 *     done    which of the three it has had, as numbers: [0, 2]
 *     slot    the one that is going on now, or null
 *     clear   null, 'clear' or 'full'
 *     cleared the same for every zone so far, such as { '1A': 'full' }
 *     fallen  who you beat in each zone, such as { '1A': 'Bog Bug' }. They lie on the map with a red X
 *     as      the zone whose enemies and finds this one has, if not its own
 *     ask     a question that waits for an answer: { kind, ... }
 *     end     null, 'temple', 'home' or 'lost', and `why` if you did not choose it: 'detour' or 'catastrophe'. A lost run has lost its haul, and keeps it in `lost` to show it
 *     undo    { choice, run }, how it was before the last roll, if you can roll it again
 *     luck, nextTreasure, toxicNext, immune, vaccine, mustFight, mustStay, shuffle, abnormal, foresight, traders, prizes, wax, taming, tamed, stash, bonus
 *             what lasts: see rules/events.js, which sets most of them
 *
 *   beats are those of rules/fight.js and rules/events.js, and { type, ...what happened }:
 *     enter { level, zone, slots, as }     land { what, slot, die, forced, seen }     meet { enemy, follows }
 *     clear { how }     end { how, why }   reroll { cost }
 */

import { TEMPLE_CHEST } from '../data/finds.js';
import { HEROES, powerAt } from '../data/heroes.js';
import { LEVELS, ZONES } from '../data/swamp.js';
import { followUp, rollDrop, rollEnemy } from './encounters.js';
import { answers, eventsFor } from './events.js';
import { fightRound, startFight } from './fight.js';

export const KINDS = ['fight', 'explore', 'treasure'];
export const TEMPLE = LEVELS + 1;

/** `kept` is what stays between runs: { taming, tamed, stash, bonus }. */
export const newRun = (hero, level = 1, { taming = {}, tamed = [], stash = null, bonus = 0 } = {}) => ({
  hero,
  power: powerAt(hero, level),
  hearts: HEROES[hero].hearts + bonus,
  full: HEROES[hero].hearts,
  vulnerable: false,
  level: 0,
  zone: null,
  slots: KINDS,
  done: [],
  slot: null,
  clear: null,
  cleared: {},
  fallen: {},
  seen: [],
  as: null,
  fight: null,
  ask: null,
  haul: {},
  lost: null,
  wins: 0,
  end: null,
  why: null,
  undo: null,
  luck: 0,
  nextTreasure: null,
  toxicNext: false,
  immune: false,
  vaccine: false,
  mustFight: false,
  mustStay: false,
  shuffle: false,
  abnormal: false,
  foresight: null,
  traders: [],
  prizes: 0,
  wax: 0,
  taming: { ...taming },
  tamed: [...tamed],
  stash,
});

export const zoneId = (run) => `${run.level}${run.zone}`;
/** The zone whose fights and finds you get here. */
export const tableOf = (run) => run.as ?? zoneId(run);
export const unseen = (run, level = run.level) => ZONES.filter((zone) => !run.seen.includes(`${level}${zone}`));
const tradersHere = (run) => run.traders.filter((id) => id[0] === String(run.level));
const canReroll = (run) => Boolean(run.undo) && run.luck > 0;

export function choices(run) {
  if (run.end) return [];
  if (run.fight) return ['attack'];
  const again = canReroll(run) ? ['reroll'] : [];
  if (run.ask) return [...answers(run), ...again];
  if (run.level === 0) return ['advance'];
  const trader = tradersHere(run).length ? ['trader'] : [];
  if (!run.clear) return ['roll', ...trader, ...again];
  const across = unseen(run).length ? ['across'] : [];
  if (run.mustStay && across.length) return [...across, ...trader, ...again];
  return [...across, 'advance', 'home', ...trader, ...again];
}

export function act(before, choice, roll) {
  if (!choices(before).includes(choice)) throw new Error(`You cannot choose "${choice}" now.`);
  if (choice === 'reroll') {
    const { undo, luck } = before;
    const { run, beats } = act({ ...structuredClone(undo.run), luck: luck - 1, undo: null }, undo.choice, roll);
    return { run, beats: [{ type: 'reroll', choice: undo.choice, left: luck - 1 }, ...beats] };
  }
  const run = structuredClone(before);
  run.undo = null;
  const beats = [];
  const beat = (type, more) => beats.push({ type, ...more });

  const finish = (how, why) => {
    run.end = how;
    run.why = why ?? null;
    run.fight = null;
    run.ask = null;
    run.slot = null;
    if (how === 'lost') { run.lost = run.haul; run.haul = {}; }
    beat('end', { how, ...(why ? { why } : {}) });
  };
  const clearZone = (how) => {
    run.clear = how;
    run.cleared[zoneId(run)] = how;
    beat('clear', { how });
  };
  /** Whatever was going on is over, unless it waits for an answer or a fight. */
  const settle = () => {
    if (run.end || run.fight || run.ask || run.slot === null) return;
    run.done.push(run.slot);
    run.slot = null;
    if (run.done.length === run.slots.length) clearZone('full');
  };
  const enter = (level) => {
    Object.assign(run, { level, zone: null, slots: KINDS, done: [], slot: null, clear: null, as: null });
    if (level === TEMPLE) {
      beat('enter', { level, zone: null });
      for (const effect of TEMPLE_CHEST) events.apply(effect);
      for (let i = 0; i <= run.prizes; i += 1) events.prize();
      finish('temple');
      return;
    }
    const open = unseen(run, level);
    run.zone = open[roll(open.length) - 1];
    run.seen.push(zoneId(run));
    run.mustStay = false;
    if (run.shuffle) { run.slots = KINDS.map(() => KINDS[roll(KINDS.length) - 1]); run.shuffle = false; }
    if (run.abnormal) { run.as = `${LEVELS}${run.zone}`; run.abnormal = false; }
    beat('enter', { level, zone: run.zone, slots: run.slots, as: run.as });
  };
  /** `then` is what winning is good for, besides the drop: see rules/events.js. */
  const meet = (enemy, { toxic = false, follows = false, then = null } = {}) => {
    run.fight = {
      ...startFight({ id: run.hero, power: run.power + (run.vaccine && enemy.viralphage ? 50 : 0), hearts: run.hearts, full: run.full, toxic: toxic || (run.toxicNext && !run.immune), immune: run.immune }, enemy),
      then,
    };
    run.toxicNext = false;
    run.mustFight = false;
    beat('meet', { enemy: enemy.name, follows });
  };
  const events = eventsFor({ run, roll, beat, enter, meet, finish });

  const attack = () => {
    const { fight } = run;
    fightRound(fight, roll, (heard) => beats.push(heard));
    if (!fight.result) return;
    run.hearts = fight.hero.hearts;
    run.power = Math.max(1, run.power - fight.withered);
    run.vulnerable ||= fight.vulnerable;
    if (fight.result === 'lost') { finish('lost'); return; }

    run.wins += 1;
    run.fallen = { ...run.fallen, [zoneId(run)]: fight.enemy.name };
    run.fight = null;
    const { drop } = fight.enemy;
    // Its Motes sink into the bog, and you can go after them. Not while something else comes at you.
    if (drop.dare && !fight.calls && !fight.then) run.ask = { kind: 'dare_drop', item: drop.item, d: drop.d, dare: drop.dare };
    else { const { item, n } = rollDrop(drop, roll); events.gather(item, n); }
    const next = followUp(fight, roll);
    if (next) meet(next, { toxic: fight.hero.toxic, follows: true, then: fight.then });
    else if (fight.then) events.won(fight.then);
    settle();
  };

  const rollZone = () => {
    // Who rested owes a fight, and gets it as long as this zone has one left.
    const owed = run.mustFight ? run.slots.findIndex((what, i) => what === 'fight' && !run.done.includes(i)) : -1;
    const known = run.foresight?.zone === zoneId(run) && run.foresight.dice.length > 0;
    const die = owed >= 0 ? owed + 1 : known ? run.foresight.dice.shift() : roll(run.slots.length);
    if (known && !run.foresight.dice.length) run.foresight = null;
    const slot = die - 1;
    const what = run.slots[slot];
    beat('land', { what, slot, die, forced: owed >= 0, seen: known && owed < 0 });
    if (run.done.includes(slot)) { clearZone('clear'); return; }
    run.slot = slot;
    if (what === 'fight') meet(rollEnemy(Number(tableOf(run)[0]), run.zone, roll));
    else if (what === 'treasure') events.treasure(tableOf(run));
    else events.explore(tableOf(run));
    settle();
  };

  if (choice === 'attack') attack();
  else if (run.ask) { events.answer(choice); settle(); } else if (choice === 'roll') rollZone();
  else if (choice === 'across') enter(run.level);
  else if (choice === 'advance') enter(run.level + 1);
  else if (choice === 'home') finish('home');
  else if (choice === 'trader') events.visit(tradersHere(run).at(-1));

  // You can take a roll back, but never one that led to a fight, and not the end of a run.
  if (!run.fight && !run.end && choice !== 'attack' && beats.length) run.undo = { choice, run: { ...structuredClone(before), undo: null } };
  return { run, beats };
}
