/**
 * @file rules/fight.js
 * @description One fight, a round at a time. No React, no timing. The numbers are in data/swamp.js.
 *
 * In a round both sides roll from 1 to their Power, and the higher roll takes a Heart. A tie is rolled
 * again. Then come abilities that answer the hit, then those that work after each round, then Toxic.
 *   - The fight ends the moment you have no Hearts, and no more dice are rolled.
 *   - An enemy with no Hearts still answers the hit, and may do something as it falls. Nothing comes after that round.
 *   - If both fall at once, you are knocked out.
 *
 *   fight = { hero, enemy, round, withered, vulnerable, calls, result }
 *     hero        { power, hearts, toxic, weakened, level }    weakened: Power lost for this fight only. level: of the Swamp, for White Lightning
 *     withered    Power lost for the rest of the cycle
 *     vulnerable  the next harm outside a fight costs 1 more Heart
 *     calls       'level1' or 'viralphage': another fight follows a win. rules/encounters.js finds it
 *     result      null, 'won' or 'lost'
 *
 *   beat = { type, round, hearts: [yours, the enemy's], ...what happened }
 *     attack   { mine: {power, rolls, value}, theirs: {...}, winner: 'hero' | 'enemy' | null, heavy }   null is a tie
 *     check    { why, sides, rolls, hits }     dice that decide a chance. Each 1 is a hit
 *     clash    { why, mine: {power, value}, theirs: {power, value}, lost }     brambles, Hearts that try to come back, and White Lightning, which is `mine`
 *     lose     { who, why, n }
 *     gain     { who, why, n }
 *     weaken   { why, power }                  you lose Power
 *     afflict  { why }                         'toxic' or 'vulnerable'
 *     fall     { who }
 *     bloom    { value, bloomed, hits }       Gil's blade, before the first round
 *     shell    { why, n }                     Crocagator's shell takes this one
 *     revive   { n, power }                   Shiva gets up again
 */

import { has } from '../data/heroes.js';

/** 1 in 4 for all of these, as a die with 4 sides. */
const QUARTER = 4;
const HALF = 2;
const CHAOS = 8;

/** What Gil has more at his last Heart, what his blade needs, and what a second life brings. */
export const LAST_STAND = 50;
const THORNS = 4;
const SECOND_LIFE = { hearts: 3, power: 30 };
/** White Lightning is a die with so many sides for every level: 1d100 on level 1, 1d500 on level 5 (the owner, 29 December 2026). */
export const LIGHTNING = 100;

export const heroPower = ({ hero, withered }) => Math.max(1, hero.power - hero.weakened - withered + (hero.hearts === 1 && has(hero.id, 'last_stand') ? LAST_STAND : 0));
export const enemyPower = ({ enemy }) => enemy.power + (enemy.ability.id === 'rage' && enemy.hearts === 1 ? enemy.ability.power : 0);

/** `hero` is { power, hearts, full?, toxic?, immune? }, `enemy` a fight from data/swamp.js. Immune is to poison and toxic. */
export function startFight(hero, enemy) {
  return {
    hero: { id: hero.id ?? null, power: hero.power, hearts: hero.hearts, full: hero.full ?? hero.hearts, toxic: Boolean(hero.toxic), immune: Boolean(hero.immune), shell: Boolean(hero.shell), risen: Boolean(hero.risen), weakened: 0, level: hero.level ?? enemy.level ?? 1 },
    enemy: { ...enemy, full: enemy.hearts, rose: false },
    round: 0,
    withered: 0,
    vulnerable: false,
    calls: null,
    result: null,
  };
}

/** Plays one round and changes `fight`. `roll(sides)` rolls one die, and `tell(beat)` hears what happens. */
export const fightRound = (fight, roll, tell) => play(fight, roll, tell);
/** Gil's blade, instead of waiting for the first blow. `bloomed` is how many flowers opened in this run. */
export const drawBlade = (fight, bloomed, roll, tell) => play(fight, roll, tell, bloomed);

function play(fight, roll, tell, blade = null) {
  if (fight.result) throw new Error('This fight is over.');
  const { hero, enemy } = fight;
  const { ability } = enemy;
  if (blade === null) fight.round += 1;

  const beat = tell ? (type, more) => tell({ type, round: fight.round, hearts: [hero.hearts, enemy.hearts], ...more }) : () => {};
  const lose = (who, why, n = 1) => {
    const side = who === 'hero' ? hero : enemy;
    const gone = Math.min(n, side.hearts);
    if (!gone) return;
    if (who === 'hero' && hero.shell) { hero.shell = false; beat('shell', { why, n: gone }); return; }
    side.hearts -= gone;
    beat('lose', { who, why, n: gone });
  };
  const gain = (why, n) => {
    const back = Math.min(n, enemy.full - enemy.hearts);
    if (!back) return;
    enemy.hearts += back;
    beat('gain', { who: 'enemy', why, n: back });
  };
  /** Rolls a die `times` times and counts the ones. */
  const check = (why, sides, times = 1) => {
    const rolls = Array.from({ length: times }, () => roll(sides));
    const hits = rolls.filter((value) => value === 1).length;
    beat('check', { why, sides, rolls, hits });
    return hits;
  };
  /** Your Power against something that is not the enemy itself. True if you lose. A tie does nothing. */
  const clash = (why, power) => {
    const mine = { power: heroPower(fight), value: roll(heroPower(fight)) };
    const theirs = { power, value: roll(power) };
    const lost = theirs.value > mine.value;
    beat('clash', { why, mine, theirs, lost });
    return lost;
  };

  const attack = () => {
    const [power, against] = [heroPower(fight), enemyPower(fight)];
    const mine = { power, rolls: [roll(power)] };
    const theirs = { power: against, rolls: [roll(against)] };
    if (ability.id === 'first_strike' && fight.round === 1) theirs.rolls.push(roll(against));
    mine.value = mine.rolls[0];
    theirs.value = Math.max(...theirs.rolls);
    const isHeavy = ability.id === 'heavy' && theirs.value >= ability.from;
    const winner = isHeavy || theirs.value > mine.value ? 'enemy' : mine.value > theirs.value ? 'hero' : null;
    beat('attack', { mine, theirs, winner, heavy: isHeavy });
    return { winner, value: mine.value, heavy: isHeavy };
  };

  const enemyHits = (isHeavy) => {
    lose('hero', isHeavy ? 'heavy' : 'attack', isHeavy ? 2 : 1);
    if (!hero.hearts) return;
    if (ability.id === 'poison' && !hero.immune && check('poison', HALF)) lose('hero', 'poison');
    if (ability.id === 'wither') { fight.withered += ability.power; beat('weaken', { why: 'wither', power: ability.power }); }
    if (ability.id === 'vulnerable' && !fight.vulnerable) { fight.vulnerable = true; beat('afflict', { why: 'vulnerable' }); }
    if (ability.id === 'toxic' && !hero.toxic && !hero.immune) { hero.toxic = true; beat('afflict', { why: 'toxic' }); }
  };

  const heroHits = (value) => {
    lose('enemy', 'attack');
    // Also when nothing is missing: it goes past her full number (the friend's notes, 29 December 2026).
    if (has(hero.id, 'leech') && check('leech', QUARTER)) { hero.hearts += 1; beat('gain', { who: 'hero', why: 'leech', n: 1 }); }
    if (ability.id === 'thorns' && value <= ability.upTo) lose('hero', 'thorns');
    if (ability.id === 'acid' && check('acid', QUARTER)) lose('hero', 'acid');
    if (ability.id === 'backlash' && check('backlash', QUARTER, enemy.full - enemy.hearts)) lose('hero', 'backlash');
    if (ability.id === 'sap') { hero.weakened += ability.power; beat('weaken', { why: 'sap', power: ability.power }); }
    if (ability.id === 'brambles') {
      const count = roll(ability.upTo);
      beat('brambles', { count, sides: ability.upTo });
      for (let i = 0; i < count && hero.hearts; i += 1) if (clash('brambles', ability.power)) lose('hero', 'brambles');
    }
  };

  /** The enemy has no Hearts left. It may still take some of yours, or get up again. */
  const enemyFalls = () => {
    beat('fall', { who: 'enemy' });
    if (ability.id === 'last_breath') lose('hero', 'last_breath', check('last_breath', HALF, hero.hearts));
    if (ability.id === 'rise' && !enemy.rose) {
      enemy.rose = true;
      const back = ability.power
        ? Array.from({ length: enemy.full }, () => clash('rise', ability.power)).filter(Boolean).length
        : check('rise', QUARTER, enemy.full);
      gain('rise', back);
    }
    if (ability.id === 'plague') {
      if (!hero.toxic && !hero.immune) { hero.toxic = true; beat('afflict', { why: 'toxic' }); }
      fight.calls = 'viralphage';
    }
    if (ability.id === 'ambush' && check('ambush', QUARTER)) fight.calls = 'level1';
  };

  const afterRound = () => {
    if (ability.id === 'regrow' && enemy.hearts < enemy.full && check('regrow', QUARTER)) gain('regrow', ability.hearts);
    if (ability.id === 'chaos') lose('hero', 'chaos', check('chaos', CHAOS, hero.hearts));
    if (ability.id === 'overgrowth') {
      if (enemy.hearts < enemy.full && check('overgrowth_heal', QUARTER)) gain('overgrowth', 1);
      if (check('overgrowth', QUARTER)) lose('hero', 'overgrowth');
    }
    if (hero.toxic && hero.hearts && check('toxic', QUARTER)) lose('hero', 'toxic');
  };

  /** Over, one way or the other. True if it is. */
  const isOver = () => {
    if (!hero.hearts && has(hero.id, 'second_life') && !hero.risen) {
      hero.risen = true;
      hero.hearts = SECOND_LIFE.hearts;
      hero.power += SECOND_LIFE.power;
      fight.revived = SECOND_LIFE.power;
      beat('revive', { n: SECOND_LIFE.hearts, power: SECOND_LIFE.power });
      // It fell in the same moment. Now somebody stands there to see it.
      if (!enemy.hearts) enemyFalls();
      if (!hero.hearts) return isOver();
    }
    if (!hero.hearts) { fight.result = 'lost'; fight.calls = null; beat('fall', { who: 'hero' }); } else if (!enemy.hearts) fight.result = 'won';
    return Boolean(fight.result);
  };

  if (blade !== null) {
    const value = roll(QUARTER);
    const hits = value + blade >= THORNS;
    beat('bloom', { value, bloomed: blade, hits });
    if (hits) lose('enemy', 'bloom', 2);
    if (!enemy.hearts) enemyFalls();
    isOver();
    return fight;
  }
  /** Before the first blow. True if that was the end of it. */
  const strike = (why, n) => { lose('enemy', why, n); if (enemy.hearts) return false; enemyFalls(); return isOver(); };
  if (fight.round === 1 && has(hero.id, 'gale') && check('gale', QUARTER) && strike('gale', 2)) return fight;
  if (fight.round === 1 && has(hero.id, 'lightning')) {
    const sides = LIGHTNING * (hero.level ?? enemy.level ?? 1);
    const against = enemyPower(fight);
    const [mine, theirs] = [{ power: sides, value: roll(sides) }, { power: against, value: roll(against) }];
    // Like everything that strikes an enemy it has to be higher. The sheet has 1 dmg for it, on the Plains.
    const lost = mine.value <= theirs.value;
    beat('clash', { why: 'lightning', mine, theirs, lost });
    if (!lost && strike('lightning', 1)) return fight;
  }

  let hit = attack();
  while (!hit.winner) hit = attack();
  if (hit.winner === 'enemy') enemyHits(hit.heavy);
  else heroHits(hit.value);

  if (hero.hearts && !enemy.hearts) enemyFalls();
  if (hero.hearts && enemy.hearts) afterRound();
  isOver();
  return fight;
}
