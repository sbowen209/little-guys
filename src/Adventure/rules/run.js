/**
 * @file rules/run.js
 * @description One hero's climb through the Swamp. No React, no timing. A run is plain data, so it can
 * be saved at any moment and gone on with later.
 *
 *   choices(run)            what you can do now
 *   act(run, choice, roll)  does it. Returns { run, beats } and leaves the old run as it was
 *
 *   choice   'support'  who supports you from the home base, by chance. The first thing of every climb
 *            'roll'     one of the three rolls of this zone. One you already had makes the zone clear
 *            'attack'   one round of the fight you are in
 *            'across'   another zone on this level
 *            'advance'  the next level. After level 5 that is the temple
 *            'home'     go home with everything you found
 *            'trader'   back to a trader you met on this level
 *            'reroll'   once more, what you just rolled. Never a fight. 'sacrifice' is the same, for a Heart instead of luck
 *            'bloom'    Gil's blade, before a fight. 'whirl'    Tornado Werewolf's wind, over what is left of a zone
 *            what an ally gives you: 'rage' before a fight, 'guide' to choose the next zone, 'tell' to hear about it, and for the
 *            Treasure you just found 'fence' for another one, 'sense' to roll for it again, 'sense_more' to roll for how much of it
 *            an answer  while something is asked: see data/asks.js
 *
 *   run = { hero, power, hearts, full, vulnerable, level, zone, slots, done, clear, cleared, fallen, seen, fight, ask, haul, exp, wins, end, ... }
 *     level   0 is the clearing at the start, 1 to 5 the Swamp, 6 the temple
 *     slots   what the three rolls of this zone are: 'fight', 'explore', 'treasure', unless something changed them
 *     done    which of the three it has had, as numbers: [0, 2]
 *     slot    the one that is going on now, or null
 *     clear   null, 'clear' or 'full'
 *     cleared the same for every zone so far, such as { '1A': 'full' }
 *     fallen  who you beat in each zone, such as { '1A': 'Bog Bug' }. They lie on the map with a red X
 *     as      the zone whose enemies and finds this one has, if not its own
 *     beaten  how many of each enemy: { 'Bog Bug': 2 }
 *     difficulty  0 to 6, see data/difficulty.js
 *     ally    who supports you from the home base, see data/allies.js. `helpers` are those it can still be, until that is decided, or null
 *     badges  the special badges: { '2A': 'sigil' }, one on every level, and known from the start. null if this run has none, as in most tests
 *     spent   the zone whose badge has had its turn already. Only in runs from before 29 December 2026, when it went off as you came in: see save/mend.js
 *     ask     a question that waits for an answer: { kind, ... }
 *     end     null, 'temple', 'home' or 'lost', and `why` if there is more to say: 'detour', 'catastrophe' or 'proud'. A lost run has lost its haul, and keeps it in `lost` to show it. So has one that comes home with nothing: see EMPTY
 *     exp     what was learned on the way. It is no part of the haul: whatever happens, it comes home (the friend's notes, 29 December 2026)
 *     undo    { choice, run }, how it was before the last roll, if you can roll it again
 *     potion  what an ally gave you, until you use it. `bound` is the zone that somebody told you comes next
 *     found   the Treasure you rolled for last: { place, at, run }, with the run as it was before it, for whoever can change it
 *     fishing the fishing log and the five rods, see angler.js
 *     called  the Koi was here, so you choose the next fish. `scars` the HP of a fish that remembers you
 *     saved   somebody carried you home when you were knocked out: then `lost` is only a part, and the haul is still yours
 *     used    what you can only do once: { bloom, whirl, rise, fence, tell }. `bloomed` flowers of Gil's, `shell` whether the armor is on, `won` levels you won a fight on
 *     traders, offers   the zones on whose level a trader waits, and what he offers there
 *     luck, nextTreasure, toxicNext, immune, vaccine, mustFight, mustStay, shuffle, abnormal, foresight, prizes, wax, taming, tamed, stash, bonus
 *             what lasts: see rules/events.js, which sets most of them
 *
 *   beats are those of rules/fight.js and rules/events.js, and { type, ...what happened }:
 *     enter { level, zone, slots, as, known }     land { what, slot, die, forced, seen }     meet { enemy, follows }
 *     clear { how, exp }     end { how, why }   reroll { cost }     support { who, pick }     potion { who, pick }   by chance, one of `who`
 *     whirl { slots: [{ slot, what, isDone }] }     the wind goes through what is left of a zone
 */

import { ALLIES, POTION_IDS, RAGE } from '../data/allies.js';
import { BADGES, badgesFor } from '../data/badges.js';
import { extraPower, needsAFight } from '../data/difficulty.js';
import { FINDS, TEMPLE_CHEST } from '../data/finds.js';
import { HEROES, has, powerAt } from '../data/heroes.js';
import { LEVELS, ZONES } from '../data/swamp.js';
import { followUp } from './encounters.js';
import { newLog } from './angler.js';
import { answers, eventsFor } from './events.js';
import { drawBlade, fightRound, startFight } from './fight.js';

export const KINDS = ['fight', 'explore', 'treasure'];
export const TEMPLE = LEVELS + 1;
/** What you do in a fight. Everything else is on the map. */
export const BLOWS = ['attack', 'bloom', 'rage'];
/** Another Treasure, or another amount of it, instead of the one you rolled for. */
export const SECONDS = ['fence', 'sense', 'sense_more'];

/** The last part is what stays between runs, see rules/book.js. */
export const newRun = (hero, level = 1, { power = powerAt(hero, level), taming = {}, tamed = [], scars = {}, stash = null, bonus = 0, fishing = newLog(), helpers = null, difficulty = 0 } = {}) => ({
  hero,
  power,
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
  exp: 0,
  lost: null,
  wins: 0,
  end: null,
  why: null,
  news: null,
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
  offers: {},
  prizes: 0,
  wax: 0,
  taming: { ...taming },
  tamed: [...tamed],
  scars: { ...scars },
  fishing,
  called: false,
  stash,
  used: {},
  bloomed: 0,
  shell: has(hero, 'shell'),
  won: [],
  beaten: {},
  difficulty,
  ally: null,
  helpers,
  potion: null,
  bound: null,
  found: null,
  saved: false,
  badges: null,
  spent: null,
});

/** So many levels have one badge of each colour between them. */
const COLOURED = KINDS.length;
/** One special badge on every level that has none yet. The first levels share the three colours, in random order. `known` is what lies there already. */
export function layBadges(roll, known = {}) {
  const pick = (list) => list[roll(list.length) - 1];
  const badges = { ...known };
  const on = (level) => Object.keys(badges).find((id) => id[0] === String(level));
  const left = KINDS.filter((kind) => !Array.from({ length: COLOURED }, (_, i) => badges[on(i + 1)]).some((id) => BADGES[id]?.kind === kind));
  for (let level = 1; level <= LEVELS; level += 1) {
    if (on(level)) continue;
    const kind = level <= COLOURED && left.length ? left.splice(roll(left.length) - 1, 1)[0] : null;
    badges[`${level}${pick(ZONES)}`] = pick(badgesFor(level, kind));
  }
  return badges;
}
/** A climb as it begins: with its five badges, and with support still to come. `kept` is keptFor of rules/book.js. */
export const beginRun = (hero, level, kept, roll) => ({ ...newRun(hero, level, kept), badges: layBadges(roll) });

export const zoneId = (run) => `${run.level}${run.zone}`;
/**
 * The special badge that takes the place of the roll going on now: { id, ...what it does }, or {} if none does. It belongs to one kind of roll, and
 * holds until that roll is over. So whoever comes after a Fight it changed is changed as well, and a fight or a Treasure that an Explore brings is not.
 */
export function badgeNow(run) {
  const id = run.badges?.[zoneId(run)];
  const badge = BADGES[id];
  return badge && run.spent !== zoneId(run) && badge.kind === run.slots[run.slot] ? { id, ...badge } : {};
}
/** The zone whose fights and finds you get here. */
export const tableOf = (run) => run.as ?? zoneId(run);
export const unseen = (run, level = run.level) => ZONES.filter((zone) => !run.seen.includes(`${level}${zone}`));
/** The level above. If a path led you back down, one you know all of is passed by. */
export const levelAbove = (run) => { let level = run.level + 1; while (level < TEMPLE && !unseen(run, level).length) level += 1; return level; };
const tradersHere = (run) => run.traders.filter((id) => id[0] === String(run.level));
/** With luck from before that roll. What it brought you goes back with it, or the Sphinx would pay for her own rerolls for ever. */
const canReroll = (run) => Boolean(run.undo) && run.undo.run.luck > 0;
const canSacrifice = (run) => Boolean(run.undo) && has(run.hero, 'sacrifice') && run.undo.run.hearts > 1;
/** From difficulty 1 on, the temple wants to see a fight won on level 4 or 5. */
export const isTempleOpen = (run) => !needsAFight(run.difficulty) || run.won.some((level) => level >= 4);
/** Shiva does not walk away from a level without a fight won. */
export const mayAdvance = (run) => (run.level === 0 || !has(run.hero, 'proud') || run.won.includes(run.level)) && (levelAbove(run) < TEMPLE || isTempleOpen(run));
/** Home, but with nothing: a Catastrophe, and Shiva where her pride leaves her no way on (the owner, 29 December 2026). They are not knocked out. */
export const EMPTY = ['catastrophe', 'proud'];
/** Whether everything that was found is gone. */
export const isEmptyHanded = (run) => EMPTY.includes(run.why) || (run.end === 'lost' && !run.saved);
/** No fight won on this level, no zone left to win one in: then the only way is home. */
export const isShamed = (run) => run.level > 0 && Boolean(run.clear) && has(run.hero, 'proud') && !run.won.includes(run.level) && !unseen(run).length;
/** Nobody has been on this level yet. A badge can lead you back to one you know. */
const isNewLevel = (run, level) => !run.seen.some((id) => id[0] === String(level));

/** The zones you could go to now, for whoever may choose one. The temple is no choice. */
function waysOn(run) {
  const across = run.level > 0 ? unseen(run).map((zone) => `${run.level}${zone}`) : [];
  if (run.mustStay && across.length) return across;
  const up = levelAbove(run);
  return [...across, ...(mayAdvance(run) && up < TEMPLE ? unseen(run, up).map((zone) => `${up}${zone}`) : [])];
}
/** Which zone is next can be chosen, or told, on your way out of this one. */
function help(run) {
  if ((run.level > 0 && !run.clear) || !waysOn(run).length) return [];
  return [...(run.potion === 'intuition' ? ['guide'] : []), ...(ALLIES[run.ally]?.foresees && !run.used.tell ? ['tell'] : [])];
}
/** Whoever can change the Treasure you just rolled for. */
function second(run) {
  if (!run.undo || !run.found) return [];
  const isMany = FINDS.treasure[run.found.place][run.found.at - 1].does.some(({ d }) => d);
  return [...(ALLIES[run.ally]?.fences && !run.used.fence ? ['fence'] : []), ...(run.potion === 'sensing' ? ['sense', ...(isMany ? ['sense_more'] : [])] : [])];
}

export function choices(run) {
  if (run.end) return [];
  if (run.helpers?.length) return ['support'];
  if (run.fight) return ['attack', ...(run.fight.round > 0 ? [] : [...(has(run.hero, 'bloom') && !run.used.bloom ? ['bloom'] : []), ...(run.potion === 'rage' ? ['rage'] : [])])];
  const again = [...second(run), ...(canReroll(run) ? ['reroll'] : []), ...(canSacrifice(run) ? ['sacrifice'] : [])];
  if (run.ask) return [...answers(run, mayAdvance(run)), ...again];
  if (run.level === 0) return ['advance', ...help(run)];
  const trader = tradersHere(run).length ? ['trader'] : [];
  const whirl = has(run.hero, 'whirl') && !run.used.whirl ? ['whirl'] : [];
  if (!run.clear) return ['roll', ...whirl, ...help(run), ...trader, ...again];
  const across = unseen(run).length ? ['across'] : [];
  if (run.mustStay && across.length) return [...across, ...help(run), ...trader, ...again];
  return [...across, ...(mayAdvance(run) ? ['advance'] : []), 'home', ...help(run), ...trader, ...again];
}

export function act(before, choice, dice) {
  if (!choices(before).includes(choice)) throw new Error(`You cannot choose "${choice}" now.`);
  if (choice === 'reroll' || choice === 'sacrifice') {
    const { undo } = before;
    const was = structuredClone(undo.run);
    const again = choice === 'reroll' ? { ...was, luck: was.luck - 1 } : { ...was, hearts: was.hearts - 1 };
    const { run, beats } = act({ ...again, undo: null }, undo.choice, dice);
    return { run, beats: [{ type: 'reroll', choice: undo.choice, cost: choice === 'reroll' ? 'luck' : 'heart' }, ...beats] };
  }
  // Another Treasure instead of the one you rolled for: back to before it, and on from there.
  const isSecond = SECONDS.includes(choice);
  const run = structuredClone(isSecond ? before.found.run : before);
  run.undo = null;
  run.found = null;
  const beats = [];
  /** Without a die that could have fallen otherwise there is nothing to roll again. */
  let rolled = false;
  const roll = (sides) => { rolled ||= sides > 1; return dice(sides); };
  const beat = (type, more) => beats.push({ type, ...more });

  const finish = (how, why) => {
    run.end = how;
    run.why = why ?? null;
    run.fight = null;
    run.ask = null;
    run.slot = null;
    if (EMPTY.includes(why)) { run.lost = run.haul; run.haul = {}; }
    if (how === 'lost') {
      const all = { ...run.haul };
      // Whoever has a doctor along loses a stack for every level below, and no more.
      if (ALLIES[run.ally]?.mends) { run.saved = true; events.loseStacks(run.level - 1); run.lost = Object.fromEntries(Object.entries(all).filter(([item]) => !run.haul[item])); } else { run.lost = all; run.haul = {}; }
    }
    beat('end', { how, ...(why ? { why } : {}) });
  };
  const clearZone = (how) => {
    run.clear = how;
    run.cleared[zoneId(run)] = how;
    // 1 EXP for each level.
    const exp = how === 'full' ? run.level : 0;
    run.exp += exp;
    beat('clear', { how, ...(exp ? { exp } : {}) });
    if (has(run.hero, 'shell') && !run.shell && events.chance(4, 'shell')) { run.shell = true; beat('gift', { what: 'shell' }); }
  };
  /** Whatever was going on is over, unless it waits for an answer or a fight. */
  const settle = () => {
    if (run.end || run.fight || run.ask || run.slot === null) return;
    run.done.push(run.slot);
    run.slot = null;
    if (run.done.length === run.slots.length) clearZone('full');
  };
  const enter = (level, chosen = null) => {
    const next = chosen ?? (run.bound?.[0] === String(level) ? run.bound[1] : null);
    run.bound = null;
    const [isNew, stays] = [isNewLevel(run, level), level === run.level];
    Object.assign(run, { level, zone: null, slots: KINDS, done: [], slot: null, clear: null, as: null });
    if (level === TEMPLE) {
      beat('enter', { level, zone: null });
      for (const effect of TEMPLE_CHEST) events.apply(effect);
      for (let i = 0; i <= run.prizes; i += 1) events.prize();
      finish('temple');
      return;
    }
    const open = unseen(run, level);
    run.zone = next ?? open[roll(open.length) - 1];
    run.seen.push(zoneId(run));
    run.mustStay = false;
    // The paths of a level shift only on that level.
    if (run.shuffle && stays) run.slots = KINDS.map(() => KINDS[roll(KINDS.length) - 1]);
    run.shuffle = false;
    if (run.abnormal) { run.as = `${LEVELS}${run.zone}`; run.abnormal = false; }
    // A special badge lies there until its kind is rolled. Only the three that make all rolls the same count from the start.
    const badge = BADGES[run.badges?.[zoneId(run)]];
    if (badge?.slots) run.slots = badge.slots;
    const known = run.foresight?.zone === zoneId(run) ? { known: run.foresight.dice.map((die) => run.slots[die - 1]) } : {};
    beat('enter', { level, zone: run.zone, slots: run.slots, as: run.as, ...known });
    if (has(run.hero, 'climber') && isNew) events.apply({ power: 10 });
    if (has(run.hero, 'cultivate') && !run.bloomed && events.chance(4, 'cultivate')) { run.bloomed = 1; beat('gift', { what: 'bloom' }); events.treasure(tableOf(run), 'bloom'); }
  };
  /** `then` is what winning is good for, besides the drop: see rules/events.js. */
  const meet = (one, { toxic = false, follows = false, then = null } = {}) => {
    const badge = badgeNow(run);
    const enemy = { ...one, power: one.power + (badge.enemy?.power ?? 0) + extraPower(run.difficulty), hearts: one.hearts + (badge.enemy?.hearts ?? 0) };
    run.fight = {
      ...startFight({ id: run.hero, level: run.level, power: run.power + (run.vaccine && enemy.viralphage ? 50 : 0) + (badge.power ?? 0), hearts: run.hearts, full: run.full, toxic: toxic || (run.toxicNext && !run.immune), immune: run.immune, shell: run.shell, risen: run.used.rise }, enemy),
      then,
    };
    run.toxicNext = false;
    run.mustFight = false;
    beat('meet', { enemy: enemy.name, follows });
  };
  const events = eventsFor({ run, roll, beat, enter, meet, finish, place: () => tableOf(run), badge: () => badgeNow(run), above: () => levelAbove(run), open: () => isTempleOpen(run), others: () => unseen(run).length, rollOn: () => rollZone() });

  const attack = () => {
    const { fight } = run;
    const tell = (heard) => beats.push(heard);
    if (choice === 'rage') { run.potion = null; fight.hero.power += RAGE; tell({ type: 'strong', round: 0, power: RAGE, hearts: [fight.hero.hearts, fight.enemy.hearts] }); return; }
    if (choice === 'bloom') { run.used.bloom = true; drawBlade(fight, run.bloomed, roll, tell); } else fightRound(fight, roll, tell);
    run.shell = fight.hero.shell;
    if (fight.revived) {
      // The second life costs two stacks, and its Power stays.
      run.power += fight.revived;
      run.used.rise = true;
      fight.revived = 0;
      events.loseStacks(2);
    }
    if (!fight.result) return;
    run.hearts = fight.hero.hearts;
    run.power = Math.max(1, run.power - fight.withered);
    run.vulnerable ||= fight.vulnerable;
    if (fight.result === 'lost') { finish('lost'); return; }

    events.winOver(fight.enemy);
    run.fight = null;
    const { drop } = fight.enemy;
    // Its Motes sink into the bog, and you can go after them. Not while something else comes at you.
    if (drop?.dare && !fight.calls && !fight.then) run.ask = { kind: 'dare_drop', item: drop.item, d: drop.d, dare: drop.dare };
    else events.spoils(drop);
    const next = followUp(fight, roll);
    if (next) meet(next, { toxic: fight.hero.toxic, follows: true, then: fight.then });
    else if (fight.then) events.won(fight.then);
    settle();
  };

  const rollZone = () => {
    // Who rested owes a fight, and gets it as long as this zone has one left.
    const open = (kind) => run.slots.findIndex((what, i) => what === kind && !run.done.includes(i));
    // And whoever knows the lake goes to the water first.
    const angling = Boolean(ALLIES[run.ally]?.angler) && zoneId(run) === '3B' && !run.done.length;
    const owed = run.mustFight && open('fight') >= 0 ? open('fight') : angling ? open('explore') : -1;
    const known = run.foresight?.zone === zoneId(run) && run.foresight.dice.length > 0;
    const die = owed >= 0 ? owed + 1 : known ? run.foresight.dice.shift() : roll(run.slots.length);
    if (known && !run.foresight.dice.length) run.foresight = null;
    const slot = die - 1;
    const what = run.slots[slot];
    // Won without a round, or gone on a coin: it was the fight you owed all the same.
    if (owed >= 0 && what === 'fight') run.mustFight = false;
    beat('land', { what, slot, die, forced: owed >= 0, seen: known && owed < 0 });
    if (run.done.includes(slot)) { clearZone('clear'); return; }
    run.slot = slot;
    if (what === 'fight' && run.potion === 'concealment' && owed < 0) events.ask('conceal');
    else if (what === 'fight') events.duel();
    else if (what === 'treasure') events.chest();
    else events.explore(tableOf(run));
    settle();
  };

  if (choice === 'support') {
    const who = run.helpers;
    const pick = roll(who.length) - 1;
    Object.assign(run, { helpers: null, ally: who[pick] });
    beat('support', { who, pick });
    if (ALLIES[run.ally].potion) { const at = roll(POTION_IDS.length) - 1; run.potion = POTION_IDS[at]; beat('potion', { who: POTION_IDS, pick: at }); }
  } else if (isSecond) {
    const { place, at } = before.found;
    if (choice === 'fence') run.used.fence = true; else run.potion = null;
    const others = FINDS.treasure[place].map((_, i) => i + 1).filter((i) => i !== at);
    events.treasure(place, null, choice === 'fence' ? others[roll(others.length) - 1] : choice === 'sense_more' ? at : null);
    settle();
  } else if (BLOWS.includes(choice)) attack();
  else if (run.ask) { events.answer(choice); settle(); } else if (choice === 'roll') rollZone();
  else if (choice === 'across') enter(run.level);
  else if (choice === 'advance') enter(levelAbove(run));
  else if (choice === 'home') finish('home', isShamed(run) ? 'proud' : undefined);
  else if (choice === 'whirl') {
    run.used.whirl = true;
    const slots = run.slots.flatMap((what, slot) => (run.done.includes(slot) ? [] : [{ slot, what, isDone: roll(2) === 1 }]));
    beat('whirl', { slots });
    run.done.push(...slots.filter(({ isDone }) => isDone).map(({ slot }) => slot));
    if (run.done.length === run.slots.length) clearZone('full');
  } else if (choice === 'trader') events.visit(tradersHere(run).at(-1));
  else if (choice === 'guide') events.ask('where', { ways: waysOn(run) });
  else if (choice === 'tell') {
    run.used.tell = true;
    // Up, if that is where you may go.
    const ways = waysOn(run);
    const next = ways.filter((id) => id[0] === ways.at(-1)[0]);
    run.bound = next[roll(next.length) - 1];
    run.foresight = { zone: run.bound, dice: Array.from({ length: ALLIES[run.ally].foresees }, () => roll(3)) };
    beat('foresee', run.foresight);
  }

  // You can take a roll back, but never one that led to a fight, whoever or whatever decides that fight, and not the end of a run.
  const fought = run.fight || ['opponent', 'conceal'].includes(run.ask?.kind) || beats.some(({ type, why }) => type === 'felled' || (type === 'chance' && why === 'coin'));
  if (rolled && !fought && !run.end && !BLOWS.includes(choice) && !isSecond && !['tell', 'support'].includes(choice)) run.undo = { choice, run: { ...structuredClone(before), undo: null } };
  return { run, beats };
}
