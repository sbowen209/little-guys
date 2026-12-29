/**
 * @file rules/events.js
 * @description What Explore and Treasure do, and what your answers do. It works on a run that rules/run.js is changing.
 *
 *   eventsFor({ run, roll, beat, enter, meet, finish }) gives { apply, chance, duel, chest, explore, treasure, answer, visit, won, gather, prize, loseStacks, winOver }
 *   answers(run, mayAdvance)      what you can answer now
 *
 *   beats: { type, ...what happened }
 *     find   { what, pick, place, how }      which of the six in data/finds.js. `how` is null for the zone's own, or says where else it came from
 *     chance { why, sides, value, need }     a die for something that may happen. It does on `need` or less
 *     loot   { item, n, twice }              hurt { n, why, vulnerable }    heal { n, why, over }   power { n }
 *     clash  { why: 'bush', mine, theirs, lost }                            a bramble bush against you
 *     lose   { item, n }     double { item, n }     swap { from, to, n }    pay { item, n }         void { what }
 *     gift   { what, ... }   luck, nextTreasure, toxicNext, immune, vaccine, wax, shuffle, abnormal, mustFight, prize
 *     tame   { id, n, total, need, done }    foresee { zone, dice }         unclear    stuck
 *     cast   { dice, wax, total, caught }    felled { enemy }              solved { isRight, at }
 *     badge  { id, place, away }             a special badge, here or in another zone of this level. rules/run.js tells it
 *     ask    { kind }        stash { n }     recover { haul }               safe { why }   nothing could hurt you
 *   `why` is 'passive', the zone's own danger, 'find', or the kind of a question
 */

import { ALLIES } from '../data/allies.js';
import { TAMES } from '../data/asks.js';
import { RIDDLES, mimicOn } from '../data/badges.js';
import { isTwice } from '../data/difficulty.js';
import { FINDS, PASSIVES, PRIZES } from '../data/finds.js';
import { CAST, FISH, MONSTER, MONSTER_FROM } from '../data/fish.js';
import { has } from '../data/heroes.js';
import { FIGHTS, LEVELS, ZONES } from '../data/swamp.js';
import { rollDrop, rollEnemy } from './encounters.js';

/** A trader wants this for a Treasure. */
export const PRICE = 50;
/** Reaching into poison stops being an adventure after this many times. Ours: the sheet has no end to it. */
const MOST = 10;
const TASTES = 3;
const POACHER = { ...FIGHTS['1B'].find(({ name }) => name === 'Poacher'), level: 1 };
const ELEMENTAL = { ...FIGHTS['4B'].find(({ name }) => name === 'Entropy Elemental'), level: 4 };
export const SWAPS = { red_to_blue: ['red_flower', 'blue_flower'], blue_to_red: ['blue_flower', 'red_flower'], mount_to_pet: ['mount_food', 'pet_food'], pet_to_mount: ['pet_food', 'mount_food'] };

export function answers({ ask, haul, level, seen }, mayAdvance = true) {
  const { kind } = ask;
  if (kind === 'trader') return [...((haul.delc ?? 0) >= PRICE ? ['buy'] : []), ...Object.keys(SWAPS).filter((id) => haul[SWAPS[id][0]]), 'leave'];
  if (kind === 'fork') {
    const ways = [...(ZONES.some((zone) => !seen.includes(`${level}${zone}`)) ? ['fork_across'] : []), ...(mayAdvance ? ['fork_advance'] : [])];
    return ways.length ? ways : ['leave'];
  }
  if (kind === 'ally') return [...ask.who, 'leave'];
  if (kind === 'opponent') return ask.who.map((_, i) => `enemy_${i}`);
  if (kind === 'pick_treasure') return [1, 2, 3, 4, 5, 6].map((at) => `pick_${at}`);
  if (kind === 'riddle') return ask.order.map((_, i) => `answer_${i}`);
  return { bandits: ['search', 'leave'], mote_city: ['search', 'leave'], plants: ['taste', 'leave'], poison_swamp: ['dare', 'leave'], toxic_swamp: ['dare', 'leave'], seed: ['dare', 'leave'],
    entropy: ['challenge', 'leave'], final_battle: ['challenge', 'leave'], prepare: ['rest', 'leave'], detour: ['retire', 'leave'], stash: ['hide', 'leave'], season: ['risk', 'keep', 'leave'], dare_drop: ['take', 'dare'] }[kind];
}

export function eventsFor({ run, roll, beat, enter, meet, finish, place, badge, above, open, others }) {
  const pick = (list) => list[roll(list.length) - 1];
  const gather = (item, n, twice = false) => {
    if (!n) return;
    run.haul[item] = (run.haul[item] ?? 0) + n;
    beat('loot', { item, n, ...(twice ? { twice } : {}) });
  };
  const drop = (item, n) => {
    run.haul[item] -= n;
    if (run.haul[item] <= 0) delete run.haul[item];
  };
  /** Harm outside a fight. Being Vulnerable makes it 1 Heart worse, once. */
  const hurt = (n, why) => {
    if (has(run.hero, 'thick_skin')) { beat('safe', { why: 'skin' }); return; }
    const { vulnerable } = run;
    const lost = Math.min(run.hearts, n + (vulnerable ? 1 : 0));
    run.vulnerable = false;
    run.hearts -= lost;
    beat('hurt', { n: lost, why, vulnerable });
    if (!run.hearts) finish('lost');
  };
  const heal = (n, why, over = false) => {
    const back = over ? n : Math.max(0, Math.min(n, run.full - run.hearts));
    run.hearts += back;
    beat('heal', { n: back, why, ...(over ? { over } : {}) });
  };
  const chance = (sides, why, need = 1, more = {}) => {
    const value = roll(sides);
    beat('chance', { why, sides, value, need, ...more });
    return value <= need;
  };
  const gift = (what, more = {}) => beat('gift', { what, ...more });
  const ask = (kind, more) => { run.ask = { kind, times: 0, ...more }; beat('ask', { kind }); };
  const leave = () => { run.ask = null; };
  const clears = (how) => Object.values(run.cleared).filter((is) => !how || is === how).length;
  const stacks = () => Object.keys(run.haul);

  const passive = (why = 'passive') => { if (ALLIES[run.ally]?.sees && run.zone !== 'B') { beat('safe', { why: 'scout' }); return; } for (let i = isTwice(run.difficulty, run.level) ? 2 : 1; i > 0; i -= 1) for (const effect of PASSIVES[run.zone].does) apply(effect, why); };

  function apply(effect, why = 'find', { twice = false, lost = false } = {}) {
    if (run.end) return;
    // Every harm a find or a zone does on its own is poison or toxic.
    const poison = Boolean(effect.hurt || effect.toxicNext);
    if (poison && run.immune) { beat('safe', { why }); return; }
    if (effect.chance && !chance(effect.chance, why)) return;
    if (effect.loot || effect.oneOf) {
      const item = effect.loot ?? pick(effect.oneOf);
      const n = (effect.n ?? (effect.d ? roll(effect.d) : 1)) * (twice ? 2 : 1);
      if (lost) beat('void', { item, n });
      else gather(item, n, twice);
    }
    if (effect.hurt) hurt(effect.hurt, why);
    if (effect.heal) heal(effect.heal, why, effect.over);
    // Never the last one, and being Vulnerable makes it one worse.
    if (effect.drain) { const n = Math.min(effect.drain, run.hearts - 1 - (run.vulnerable ? 1 : 0)); if (n > 0) hurt(n, 'badge'); }
    if (effect.power) { run.power = Math.max(1, run.power + effect.power); beat('power', { n: effect.power }); }
    if (effect.passive) passive();
    if (effect.luck) { run.luck += effect.luck; gift('luck'); }
    if (effect.nextTreasure) { run.nextTreasure = effect.nextTreasure; gift('nextTreasure', { how: effect.nextTreasure }); }
    for (const what of ['toxicNext', 'immune', 'vaccine', 'abnormal']) if (effect[what]) { run[what] = true; gift(what); }
    if (effect.shuffle) { if (others()) { run.shuffle = true; run.mustStay = true; gift('shuffle'); } else beat('stuck'); }
    if (effect.wax) { const n = roll(effect.wax); run.wax += n; gift('wax', { n }); }
    if (effect.tame) tame(effect.tame, roll(effect.d));
    if (effect.bushes) bushes(effect);
    if (effect.foresee) foresee();
    if (effect.unclear) { run.done = []; run.slot = null; beat('unclear'); }
    if (effect.perWin) gather(effect.perWin, run.wins);
    if (effect.perFull) gather('motes', effect.perFull * clears('full'));
    if (effect.perClear) { const n = Math.min(run.haul.motes ?? 0, -effect.perClear * clears()); if (n) { drop('motes', n); beat('lose', { item: 'motes', n }); } }
    if (effect.stack) shake(effect.stack);
    if (effect.windfall) for (let level = 1; level < run.level; level += 1) treasure(`${level}${effect.windfall}`, 'windfall');
    if (effect.encounter) {
      const fought = Object.keys(run.fallen).some((id) => id[0] === '4' || id[0] === '5');
      if (fought) treasure(place(), 'encounter');
      else meet({ ...pick(FIGHTS[place()]), level: Number(place()[0]) });
    }
    if (effect.fish) fish();
    if (effect.trove) for (let i = 0; i < effect.trove; i += 1) treasure(place(), 'trove');
    if (effect.back) {
      if (run.level > 1 && ZONES.some((zone) => !run.seen.includes(`${run.level - 1}${zone}`))) enter(run.level - 1);
      else beat('stuck');
    }
    if (effect.move) {
      if (ZONES.some((zone) => !run.seen.includes(`${run.level}${zone}`))) enter(run.level);
      else beat('stuck');
    }
    if (effect.finish) finish('home', 'catastrophe');
    if (effect.temple) { if (open()) enter(LEVELS + 1); else beat('stuck', { why: 'temple' }); }
    if (effect.ask) {
      if (effect.ask === 'trader' && !run.traders.includes(`${run.level}${run.zone}`)) run.traders.push(`${run.level}${run.zone}`);
      if (effect.ask === 'season') { if (stacks().length) ask('season', { stacks: stacks(), at: 0 }); } else if (effect.ask === 'stash' && !stacks().length) beat('stash', { n: 0 });
      else if (effect.ask === 'riddle') riddle();
      else ask(effect.ask, ['bandits', 'mote_city'].includes(effect.ask) ? { times: 1 } : effect.ask === 'trader' ? { zone: `${run.level}${run.zone}` } : {});
    }
  }

  function tame(id, n) {
    const { need } = TAMES[id];
    const total = Math.min(need, (run.taming[id] ?? 0) + n);
    const done = total >= need && !run.tamed.includes(id);
    run.taming[id] = total;
    if (done) run.tamed.push(id);
    beat('tame', { id, n, total, need, done });
    if (done && id === 'lure') gather('fishing_lure', 1);
  }

  function bushes({ bushes: count, sides: power }) {
    for (let i = 0; i < count && run.hearts; i += 1) {
      const mine = { power: run.power, value: roll(run.power) };
      const theirs = { power, value: roll(power) };
      const lost = theirs.value > mine.value;
      beat('clash', { why: 'bush', mine, theirs, lost, i, count });
      if (lost) hurt(1, 'bush');
    }
  }

  function foresee() {
    const level = above();
    if (level > LEVELS) return;
    const zone = `${level}${pick(ZONES.filter((id) => !run.seen.includes(`${level}${id}`)))}`;
    run.foresight = { zone, dice: [roll(3), roll(3), roll(3)] };
    beat('foresee', run.foresight);
  }

  function shake(how) {
    const all = stacks();
    if (!all.length) return;
    let rest = all;
    if (how === 'double' || how === 'shake') {
      const item = pick(all);
      const n = run.haul[item];
      run.haul[item] = n * 2;
      beat('double', { item, n });
      rest = all.filter((other) => other !== item);
      if (!rest.length) return;
    }
    if (how === 'all') { for (const item of all) { const n = run.haul[item]; drop(item, n); beat('lose', { item, n }); } return; }
    if (how === 'lose' || how === 'shake') {
      // "Double one collected resource and remove another", so never the same.
      const item = pick(rest);
      const n = run.haul[item];
      drop(item, n);
      beat('lose', { item, n });
    }
  }

  /** What a second life costs. */
  function loseStacks(count) {
    for (let i = 0; i < count && stacks().length; i += 1) { const item = pick(stacks()); const n = run.haul[item]; drop(item, n); beat('lose', { item, n }); }
  }

  /** One cast. The great fish takes the line only if there is wax on it. */
  function fish() {
    const dice = run.tamed.includes('lure') ? [roll(CAST), roll(CAST)] : [roll(CAST)];
    const value = Math.max(...dice);
    const total = value + run.wax;
    const caught = FISH.findLast(({ from }) => total >= from);
    const monster = total >= MONSTER_FROM;
    beat('cast', { dice, wax: run.wax, total, caught: monster ? 'monster' : caught?.id ?? null });
    run.wax = 0;
    if (monster) meet(MONSTER, { then: { kind: 'monster' } });
    else if (caught) gather(caught.id, 1);
  }

  function riddle() {
    const at = roll(RIDDLES.length) - 1;
    const left = [0, 1, 2];
    ask('riddle', { at, order: [3, 2, 1].map((n) => left.splice(roll(n) - 1, 1)[0]) });
  }

  /** The zone's own Fight. A special badge can change how it goes. */
  function duel() {
    const it = badge();
    const [level, zone] = place();
    const from = Math.min(LEVELS, Math.max(1, Number(level) + (it.level ?? 0)));
    if (it.fight === 'pick') { ask('opponent', { level: from, zone, who: FIGHTS[`${from}${zone}`].map(({ name }) => name) }); return; }
    const enemy = rollEnemy(from, zone, roll);
    if (it.fight === 'won') { fell(enemy); return; }
    if (it.fight === 'coin') { if (chance(2, 'coin')) fell(enemy); else hurt(2, 'coin'); return; }
    meet(enemy);
  }
  /** An enemy that falls without a round. */
  function winOver(name) {
    run.wins += 1;
    run.beaten[name] = (run.beaten[name] ?? 0) + 1;
    if (!run.won.includes(run.level)) run.won.push(run.level);
    run.fallen = { ...run.fallen, [`${run.level}${run.zone}`]: name };
  }
  function fell(enemy) {
    winOver(enemy.name);
    beat('felled', { enemy: enemy.name });
    const { item, n } = rollDrop(enemy.drop, roll);
    gather(item, n);
  }
  /** The zone's own Treasure, the same. */
  function chest() {
    const it = badge();
    if (it.treasure === 'pick') ask('pick_treasure', { place: place() });
    else if (it.treasure === 'any') treasure(`${roll(LEVELS)}${ZONES[roll(ZONES.length) - 1]}`);
    else if (it.treasure === 'mimic') meet(mimicOn(run.level), { then: { kind: 'mimic' } });
    else treasure(place());
  }

  function treasure(place, how = null, chosen = null) {
    if (run.end) return;
    const table = FINDS.treasure[place];
    const at = chosen ?? roll(table.length);
    beat('find', { what: 'treasure', pick: at, place, ...(how ? { how } : {}) });
    // A sign from before counts for the next Treasure of a zone, not for one you buy.
    const sign = how === 'trader' || how === 'bloom' ? null : run.nextTreasure;
    if (sign) run.nextTreasure = null;
    const nose = ALLIES[run.ally]?.finds && how !== 'trader' && table[at - 1].does.some(({ loot, oneOf }) => loot || oneOf) && chance(3, 'nose');
    const twice = sign === 'double' || nose || (badge().treasure === 'double' && how !== 'trader');
    for (const effect of table[at - 1].does) apply(effect, 'find', { twice, lost: sign === 'lost' });
  }

  const explore = (place) => {
    passive();
    if (run.end) return;
    if (run.level === 3 && run.zone === 'B' && has(run.hero, 'home_water')) heal(run.full, 'home_water');
    // What was hidden lies at the lake itself, whatever you find there this time.
    if (run.stash && run.level === 3 && run.zone === 'B') { const haul = run.stash; run.stash = null; for (const [item, n] of Object.entries(haul)) run.haul[item] = (run.haul[item] ?? 0) + n; beat('recover', { haul }); }
    const table = FINDS.explore[place];
    const at = roll(table.length);
    beat('find', { what: 'explore', pick: at, place });
    for (const effect of table[at - 1].does) apply(effect);
  };

  const visit = (zone) => ask('trader', { zone });

  /** Each answer to each question. */
  const ANSWERS = {
    ally(answer) {
      leave();
      run.ally = answer;
      const { gives = {} } = ALLIES[answer];
      if (gives.luck) run.luck += gives.luck;
      if (gives.power) { run.power += gives.power; beat('power', { n: gives.power, why: 'ally' }); }
      for (const what of ['shell', 'immune']) if (gives[what]) run[what] = true;
      beat('gift', { what: 'ally', id: answer });
    },
    opponent(answer, it) { leave(); meet({ ...FIGHTS[`${it.level}${it.zone}`][Number(answer.at(-1))], level: it.level }); },
    pick_treasure(answer, it) { leave(); treasure(it.place, null, Number(answer.at(-1))); },
    riddle(answer, it) {
      leave();
      const isRight = it.order[Number(answer.at(-1))] === 0;
      beat('solved', { isRight, at: it.at });
      if (!isRight) { hurt(1, 'riddle'); return; }
      run.luck += 1;
      gift('luck');
      treasure(place(), 'riddle');
    },
    bandits(answer, it) {
      if (chance(20, 'poacher', it.times * 4)) { leave(); meet(POACHER, { then: { kind: 'poacher' } }); return; }
      gather('delc', roll(50));
      run.ask.times = Math.min(5, it.times + 1);
    },
    mote_city(answer, it) {
      if (chance(20, 'elemental', it.times * 4)) { leave(); meet(ELEMENTAL, { then: { kind: 'mote_city' } }); return; }
      gather('motes', roll(100));
      run.ask.times = Math.min(5, it.times + 1);
    },
    plants(answer, it) {
      if (chance(2, 'plants')) hurt(1, 'plants'); else heal(1, 'plants', true);
      if (run.ask) { run.ask.times += 1; if (it.times + 1 >= TASTES) leave(); }
    },
    poison_swamp: (answer, it) => dare(it, 'poison_sludge', 2, 1),
    toxic_swamp: (answer, it) => dare(it, 'toxic_sludge', 4, 2),
    seed() {
      leave();
      const value = roll(6);
      beat('chance', { why: 'seed', sides: 6, value, need: 4 });
      if (value > 4) gather(pick(['red_seed', 'blue_seed']), 1); else hurt(2, 'seed');
    },
    trader(answer, it) {
      if (answer === 'buy') { drop('delc', PRICE); beat('pay', { item: 'delc', n: PRICE }); treasure(it.zone, 'trader'); return; }
      const [from, to] = SWAPS[answer];
      const n = run.haul[from];
      drop(from, n);
      run.haul[to] = (run.haul[to] ?? 0) + n;
      beat('swap', { from, to, n });
    },
    fork(answer) { leave(); enter(answer === 'fork_advance' ? above() : run.level); },
    entropy() { leave(); meet(ELEMENTAL, { then: { kind: 'entropy' } }); },
    final_battle() {
      leave();
      const level = roll(LEVELS);
      meet({ ...pick(FIGHTS[`${level}${pick(ZONES)}`]), level }, { then: { kind: 'final_battle' } });
    },
    prepare() { leave(); heal(run.full, 'rest'); run.mustFight = true; gift('mustFight'); },
    detour() { run.bonus = run.hearts; finish('home', 'detour'); },
    stash() {
      leave();
      run.stash = { ...run.stash };
      for (const [item, n] of Object.entries(run.haul)) run.stash[item] = (run.stash[item] ?? 0) + n;
      beat('stash', { n: stacks().length });
      run.haul = {};
    },
    season(answer, it) {
      const item = it.stacks[it.at];
      if (answer === 'risk') {
        const n = run.haul[item];
        if (chance(2, 'season')) { drop(item, n); beat('lose', { item, n }); } else { run.haul[item] = n * 2; beat('double', { item, n }); }
      } else beat('keep', { item });
      run.ask.at += 1;
      if (run.ask.at >= it.stacks.length) leave();
    },
    dare_drop(answer, it) {
      leave();
      if (answer === 'take') { gather(it.item, roll(it.d)); return; }
      passive();
      if (!run.end) gather(it.item, roll(it.dare));
    },
  };
  function dare(it, item, sides, n) {
    if (run.immune) beat('safe', { why: 'dare' });
    else if (chance(sides, 'dare')) hurt(n, 'dare');
    if (run.end) return;
    gather(item, 1);
    run.ask.times += 1;
    if (it.times + 1 >= MOST) leave();
  }

  const answer = (choice) => {
    const it = { ...run.ask };
    if (choice === 'leave') { leave(); return; }
    ANSWERS[it.kind](choice, it);
  };

  /** What winning was good for. */
  const won = ({ kind }) => {
    if (kind === 'entropy' && run.haul.motes) { const n = run.haul.motes; run.haul.motes = n * 2; beat('double', { item: 'motes', n }); }
    if (kind === 'mimic') { treasure(place(), 'mimic'); treasure(place(), 'mimic'); }
    if (kind === 'final_battle') { run.prizes += 1; gift('prize'); }
  };
  const prize = () => gather(pick(PRIZES), 1);

  return { apply, chance, duel, chest, explore, treasure, answer, visit, won, gather, prize, loseStacks, winOver };
}
