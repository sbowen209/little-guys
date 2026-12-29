/**
 * @file ui/scenes.js
 * @description Cuts a round of a fight into the moments you see one after the other. No React, so it can be tested.
 * All times of a fight are here.
 *
 *   scene = { i, type, ms, now, roll, say, ...what it shows }
 *     now    what the plates say in this moment: { mine, theirs, power, against, toxic, vulnerable, down, risen }
 *            Hearts of both, Power of both, whether the enemy has fallen, and whether your hero has got up again
 *     roll   what lies on the two medallions: { mine, theirs, winner, heavy, landed, first, label }. `landed` is 0 while both go round, 1 when the `first` of them
 *            stays, 2 when both do. `label` says what is being rolled for, if it is not the usual blow
 *     say    the line under the fight. It stays until another one comes
 *
 *   type   spin, land, verdict, tie       two rolls against each other: the blows, White Lightning, brambles, and Hearts that try to come back
 *          hit    { side, n, heavy }      whoever lost it flashes red, and a Heart breaks
 *          check  { why, wheel, hits }    chance decides: tokens, see wheels.js
 *          hurt   { side, n, why }        Hearts lost to an ability
 *          gain   { side, n, why }        Hearts that come back
 *          weaken { n, why }, afflict { why }, rage, brambles { count }, shell, stand, revive { n }
 *          fall   { side }, loot { item, n }, meet { enemy }
 */

import { has } from '../data/heroes.js';
import { LAST_STAND, enemyPower, heroPower } from '../rules/fight.js';
import { checkOf } from './wheels.js';
import { blow, missed, shortName } from './words.js';

/** Not fast: a few seconds in which the Power rolls, and a few between a blow and the next roll (the friend, 29 December 2026). */
const TIMES = {
  verdict: 700, tie: 1500, hit: 1900, check: 1500, row: 260, hurt: 1500, gain: 1400, weaken: 1300, afflict: 1500, rage: 1700, brambles: 900,
  fall: 1300, out: 700, loot: 1300, meet: 1700, shell: 1400, revive: 5200, stand: 1600,
};
/**
 * How long both roll, and then one of them alone. Much longer with your last Heart, and as long as it can be borne if both have one left. Then the enemy's
 * stays first, because yours is the one that matters (the friend's notes, 29 December 2026).
 */
export const DRAMA = [{ spin: 2300, land: 1100 }, { spin: 3900, land: 2700 }, { spin: 5200, land: 5000 }];
/** The rolls that are not a blow. There can be five in a row. */
const QUICK = { lightning: { spin: 1500, land: 900, verdict: 1100 }, brambles: { spin: 700, land: 400, verdict: 500 }, rise: { spin: 600, land: 400, verdict: 500 } };

export const dramaOf = (mine, theirs) => (mine > 1 ? 0 : theirs > 1 ? 1 : 2);

/** What the plates say when nothing is moving. */
export const standing = (fight) => ({
  mine: fight.hero.hearts, theirs: fight.enemy.hearts, power: heroPower(fight), against: enemyPower(fight), toxic: fight.hero.toxic, vulnerable: fight.vulnerable, down: false, risen: fight.hero.risen,
});

/** `fight` is how it stood before the round. */
export function scenesFor(beats, fight, random = Math.random) {
  const { ability } = fight.enemy;
  const name = shortName(fight.enemy.name);
  const goesOn = beats.some(({ type }) => type === 'meet');
  const now = standing(fight);
  const scenes = [];
  let roll = null;
  let said = '';

  const add = (type, ms, { say, ...more } = {}) => {
    said = say ?? said;
    scenes.push({ i: scenes.length, type, ms, now: { ...now }, roll, say: said, ...more });
  };
  /** Both roll, one stays, and then the other. */
  const duel = (rolls, times, { why, before = '', after, first = 'hero' } = {}) => {
    roll = { ...rolls, first, landed: 0 };
    add('spin', times.spin, { why, say: before });
    roll = { ...roll, landed: 1 };
    add('land', times.land, { why });
    roll = { ...roll, landed: 2 };
    if (rolls.winner) add('verdict', times.verdict ?? TIMES.verdict, { why, say: after });
    else add('tie', TIMES.tie, { say: after });
  };

  /** Gil has more Power at his last Heart, and no longer once he has two again. */
  const stands = has(fight.hero.id, 'last_stand');
  let isStanding = stands && fight.hero.hearts === 1;
  const stand = () => {
    if (!stands || (now.mine === 1) === isStanding) return;
    isStanding = !isStanding;
    now.power += isStanding ? LAST_STAND : -LAST_STAND;
    if (isStanding) add('stand', TIMES.stand, { why: 'last_stand', say: `One Heart left, and he stands: ${LAST_STAND} more Power.` });
  };
  /** Which one of several it is, if there are several: brambles, and Hearts. */
  const counts = {};
  const nth = (why) => { counts[why] = (counts[why] ?? 0) + 1; const all = beats.filter((beat) => beat.type === 'clash' && beat.why === why).length; return all > 1 ? ` ${counts[why]} of ${all}` : ''; };
  const LABELS = { lightning: () => 'White Lightning', brambles: () => `Bramble${nth('brambles')}`, rise: () => `Its Heart${nth('rise')}` };

  for (const beat of beats) {
    const say = blow(beat, name) ?? undefined;
    if (beat.type === 'attack') {
      const { mine, theirs, winner, heavy } = beat;
      const first = theirs.rolls.length > 1;
      const drama = dramaOf(now.mine, now.theirs);
      duel({ mine, theirs, winner, heavy }, DRAMA[drama], {
        first: drama ? 'enemy' : 'hero',
        why: heavy ? 'heavy' : first ? 'first_strike' : undefined, before: first ? 'It strikes first: two rolls, and the higher one counts.' : '',
        after: winner ? (heavy ? `${theirs.value} is ${ability.from} or more: a crushing blow!` : undefined) : say,
      });
    }
    if (beat.type === 'clash') duel({ mine: beat.mine, theirs: beat.theirs, winner: beat.lost ? 'enemy' : 'hero', label: LABELS[beat.why]() }, QUICK[beat.why], { why: beat.why, before: said, after: say });
    if (beat.type === 'lose' && beat.item) said = say;
    else if (beat.type === 'lose') {
      [now.mine, now.theirs] = beat.hearts;
      const { who: side, n, why } = beat;
      add(why === 'attack' || why === 'heavy' ? 'hit' : 'hurt', why === 'attack' || why === 'heavy' ? TIMES.hit : TIMES.hurt, { side, n, why, heavy: why === 'heavy', say });
      if (side === 'enemy' && ability.id === 'rage' && now.theirs === 1) {
        now.against += ability.power;
        add('rage', TIMES.rage, { why: 'rage', say: `One Heart left, and it rages: ${ability.power} more Power.` });
      }
      if (side === 'hero') stand();
    }
    if (beat.type === 'check') {
      const { why, rolls, hits } = beat;
      add('check', TIMES.check + (rolls.length - 1) * TIMES.row, { why, hits, wheel: checkOf(beat, random), say: hits ? '' : missed(why) });
    }
    if (beat.type === 'gain') {
      [now.mine, now.theirs] = beat.hearts;
      if (beat.who === 'enemy') now.down = false;
      add('gain', TIMES.gain, { side: beat.who, n: beat.n, why: beat.why, say });
      if (beat.who === 'hero') stand();
    }
    if (beat.type === 'weaken') { now.power = Math.max(1, now.power - beat.power); add('weaken', TIMES.weaken, { n: beat.power, why: beat.why, say }); }
    if (beat.type === 'afflict') { now[beat.why] = true; add('afflict', TIMES.afflict, { why: beat.why, say }); }
    if (beat.type === 'strong') { now.power += beat.power; add('stand', TIMES.stand, { why: 'rage_potion', say }); }
    if (beat.type === 'shell') add('shell', TIMES.shell, { why: 'shell', say });
    // The rules add the flower to what he rolled. On the tokens it is one more that counts.
    if (beat.type === 'bloom') add('check', TIMES.check, { why: 'bloom', hits: beat.hits ? 1 : 0, wheel: checkOf({ why: 'bloom', sides: 4, rolls: [beat.hits ? 1 : 4], need: 1 + beat.bloomed }, random), say });
    if (beat.type === 'revive') { now.mine = beat.n; now.power += beat.power; now.risen = true; add('revive', TIMES.revive, { why: 'second_life', n: beat.n, say }); }
    if (beat.type === 'brambles') add('brambles', TIMES.brambles, { why: 'brambles', count: beat.count, say });
    if (beat.type === 'fall') { now.down = beat.who === 'enemy'; add('fall', beat.who === 'enemy' ? TIMES.fall : TIMES.out, { side: beat.who, say }); }
    // What the last enemy leaves is shown when the fight is over. In between two enemies it is shown here.
    if (beat.type === 'loot' && goesOn) add('loot', TIMES.loot, { item: beat.item, n: beat.n, say: `${name} leaves something behind.` });
    if (beat.type === 'meet') add('meet', TIMES.meet, { why: ability.id, enemy: beat.enemy, say });
  }
  return scenes;
}

/** The roll of the last round, as it lies on the medallions until the next one. */
export const lying = ({ mine, theirs, winner, heavy }) => ({ mine, theirs, winner, heavy, landed: 2 });
