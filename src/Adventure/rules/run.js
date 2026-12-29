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
 *            'reroll'   once more, what you just rolled. Never a fight. 'sacrifice' is the same, for a Heart instead of luck
 *            'bloom'    Gil's blade, before a fight. 'whirl'    Tornado Werewolf's wind, over what is left of a zone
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
 *     beaten  how many of each enemy: { 'Bog Bug': 2 }
 *     difficulty  0 to 6, see data/difficulty.js
 *     ally    who goes along, see data/allies.js
 *     badges  the special badges you know of: { '2A': 'sigil' }. null if this run has none, as in most tests
 *     ask     a question that waits for an answer: { kind, ... }
 *     end     null, 'temple', 'home' or 'lost', and `why` if you did not choose it: 'detour' or 'catastrophe'. A lost run has lost its haul, and keeps it in `lost` to show it
 *     undo    { choice, run }, how it was before the last roll, if you can roll it again
 *     used    what you can only do once: { bloom, whirl, rise }. `bloomed` flowers of Gil's, `shell` whether the armor is on, `won` levels you won a fight on
 *     luck, nextTreasure, toxicNext, immune, vaccine, mustFight, mustStay, shuffle, abnormal, foresight, traders, prizes, wax, taming, tamed, stash, bonus
 *             what lasts: see rules/events.js, which sets most of them
 *
 *   beats are those of rules/fight.js and rules/events.js, and { type, ...what happened }:
 *     enter { level, zone, slots, as }     land { what, slot, die, forced, seen }     meet { enemy, follows }
 *     clear { how }     end { how, why }   reroll { cost }
 */

import { ALLIES, ALLY_IDS, OFFER } from '../data/allies.js';
import { BADGES, BADGE_IDS } from '../data/badges.js';
import { extraPower, needsAFight } from '../data/difficulty.js';
import { TEMPLE_CHEST } from '../data/finds.js';
import { HEROES, has, powerAt } from '../data/heroes.js';
import { LEVELS, ZONES } from '../data/swamp.js';
import { followUp, rollDrop } from './encounters.js';
import { answers, eventsFor } from './events.js';
import { drawBlade, fightRound, startFight } from './fight.js';

export const KINDS = ['fight', 'explore', 'treasure'];
export const TEMPLE = LEVELS + 1;

/** The last part is what stays between runs, see rules/book.js. */
export const newRun = (hero, level = 1, { power = powerAt(hero, level), taming = {}, tamed = [], stash = null, bonus = 0, badges = false, difficulty = 0 } = {}) => ({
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
  prizes: 0,
  wax: 0,
  taming: { ...taming },
  tamed: [...tamed],
  stash,
  used: {},
  bloomed: 0,
  shell: has(hero, 'shell'),
  won: [],
  beaten: {},
  difficulty,
  ally: null,
  badges: badges ? {} : null,
});

/** Some of the allies come to the clearing, and ask to go along. Before the first step, so it is not a choice of `act`. */
export function offerAllies(before, roll) {
  const run = structuredClone(before);
  const left = [...ALLY_IDS];
  run.ask = { kind: 'ally', who: Array.from({ length: OFFER }, () => left.splice(roll(left.length) - 1, 1)[0]) };
  return run;
}

export const zoneId = (run) => `${run.level}${run.zone}`;
/** The special badge of the zone you are in, with what it does. */
export const badgeHere = (run) => BADGES[run.badges?.[zoneId(run)]] ?? {};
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
/** Nobody has been on this level yet. A badge can lead you back to one you know. */
const isNewLevel = (run, level) => !run.seen.some((id) => id[0] === String(level));

export function choices(run) {
  if (run.end) return [];
  if (run.fight) return ['attack', ...(has(run.hero, 'bloom') && !run.used.bloom && run.fight.round === 0 ? ['bloom'] : [])];
  const again = [...(canReroll(run) ? ['reroll'] : []), ...(canSacrifice(run) ? ['sacrifice'] : [])];
  if (run.ask) return [...answers(run, mayAdvance(run)), ...again];
  if (run.level === 0) return ['advance'];
  const trader = tradersHere(run).length ? ['trader'] : [];
  const whirl = has(run.hero, 'whirl') && !run.used.whirl ? ['whirl'] : [];
  if (!run.clear) return ['roll', ...whirl, ...trader, ...again];
  const across = unseen(run).length ? ['across'] : [];
  if (run.mustStay && across.length) return [...across, ...trader, ...again];
  return [...across, ...(mayAdvance(run) ? ['advance'] : []), 'home', ...trader, ...again];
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
  const run = structuredClone(before);
  run.undo = null;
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
    if (how === 'lost') { run.lost = run.haul; run.haul = {}; }
    beat('end', { how, ...(why ? { why } : {}) });
  };
  const clearZone = (how) => {
    run.clear = how;
    run.cleared[zoneId(run)] = how;
    beat('clear', { how });
    if (how === 'full' && ALLIES[run.ally]?.full) events.apply({ heal: ALLIES[run.ally].full }, 'ally');
    if (has(run.hero, 'shell') && !run.shell && events.chance(4, 'shell')) { run.shell = true; beat('gift', { what: 'shell' }); }
  };
  /** Whatever was going on is over, unless it waits for an answer or a fight. */
  const settle = () => {
    if (run.end || run.fight || run.ask || run.slot === null) return;
    run.done.push(run.slot);
    run.slot = null;
    if (run.done.length === run.slots.length) clearZone('full');
  };
  const enter = (level) => {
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
    run.zone = open[roll(open.length) - 1];
    run.seen.push(zoneId(run));
    run.mustStay = false;
    // The paths of a level shift only on that level.
    if (run.shuffle && stays) run.slots = KINDS.map(() => KINDS[roll(KINDS.length) - 1]);
    run.shuffle = false;
    if (run.abnormal) { run.as = `${LEVELS}${run.zone}`; run.abnormal = false; }
    // One special badge lies on every level. Where, you see when you get there.
    let lies = null;
    if (run.badges && !Object.keys(run.badges).some((id) => id[0] === String(level))) {
      lies = { place: `${level}${ZONES[roll(ZONES.length) - 1]}`, id: BADGE_IDS[roll(BADGE_IDS.length) - 1] };
      run.badges[lies.place] = lies.id;
    }
    const badge = badgeHere(run);
    if (badge.slots) run.slots = badge.slots;
    beat('enter', { level, zone: run.zone, slots: run.slots, as: run.as });
    if (badge.name) beat('badge', { id: run.badges[zoneId(run)], place: zoneId(run) }); else if (lies) beat('badge', { ...lies, away: true });
    if (has(run.hero, 'climber') && isNew) events.apply({ power: 10 });
    if (has(run.hero, 'cultivate') && !run.bloomed && events.chance(4, 'cultivate')) { run.bloomed = 1; beat('gift', { what: 'bloom' }); events.treasure(tableOf(run), 'bloom'); }
    for (const effect of badge.does ?? []) events.apply(effect, 'badge');
  };
  /** `then` is what winning is good for, besides the drop: see rules/events.js. */
  const meet = (one, { toxic = false, follows = false, then = null } = {}) => {
    const badge = badgeHere(run);
    const enemy = { ...one, power: one.power + (badge.enemy?.power ?? 0) + extraPower(run.difficulty), hearts: one.hearts + (badge.enemy?.hearts ?? 0) };
    run.fight = {
      ...startFight({ id: run.hero, ally: run.ally, power: run.power + (run.vaccine && enemy.viralphage ? 50 : 0) + (badge.power ?? 0), hearts: run.hearts, full: run.full, toxic: toxic || (run.toxicNext && !run.immune), immune: run.immune, shell: run.shell, risen: run.used.rise }, enemy),
      then,
    };
    run.toxicNext = false;
    run.mustFight = false;
    beat('meet', { enemy: enemy.name, follows });
  };
  const events = eventsFor({ run, roll, beat, enter, meet, finish, place: () => tableOf(run), badge: () => badgeHere(run), above: () => levelAbove(run), open: () => isTempleOpen(run), others: () => unseen(run).length });

  const attack = () => {
    const { fight } = run;
    const tell = (heard) => beats.push(heard);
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

    events.winOver(fight.enemy.name);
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
    // Won without a round, or gone on a coin: it was the fight you owed all the same.
    if (owed >= 0) run.mustFight = false;
    beat('land', { what, slot, die, forced: owed >= 0, seen: known && owed < 0 });
    if (run.done.includes(slot)) { clearZone('clear'); return; }
    run.slot = slot;
    if (what === 'fight') events.duel();
    else if (what === 'treasure') events.chest();
    else events.explore(tableOf(run));
    settle();
  };

  if (choice === 'attack' || choice === 'bloom') attack();
  else if (run.ask) { events.answer(choice); settle(); } else if (choice === 'roll') rollZone();
  else if (choice === 'across') enter(run.level);
  else if (choice === 'advance') enter(levelAbove(run));
  else if (choice === 'home') finish('home');
  else if (choice === 'whirl') {
    run.used.whirl = true;
    run.slots.forEach((what, slot) => { if (!run.done.includes(slot) && events.chance(2, 'whirl', 1, { slot, what })) run.done.push(slot); });
    if (run.done.length === run.slots.length) clearZone('full');
  } else if (choice === 'trader') events.visit(tradersHere(run).at(-1));

  // You can take a roll back, but never one that led to a fight, whoever or whatever decides that fight, and not the end of a run.
  const fought = run.fight || run.ask?.kind === 'opponent' || beats.some(({ type, why }) => type === 'felled' || (type === 'chance' && why === 'coin'));
  if (rolled && !fought && !run.end && !['attack', 'bloom'].includes(choice) && before.ask?.kind !== 'ally') run.undo = { choice, run: { ...structuredClone(before), undo: null } };
  return { run, beats };
}
