/**
 * @file ui/scenes.js
 * @description Cuts a round of a fight into the moments you see one after the other. No React, so it can be tested.
 * All times of a fight are here.
 *
 *   scene = { i, type, ms, now, roll, say, ...what it shows }
 *     now    what the plates say in this moment: { mine, theirs, power, against, toxic, vulnerable, down, risen }
 *            Hearts of both, Power of both, whether the enemy lies on the ground, and whether your hero has got up again
 *     roll   the attack roll, with `landed`: 0 while both spin, 1 when yours lies, 2 when both do
 *     say    the line under the fight. It stays until another one comes
 *     cut    an ability so big that its name crosses the screen
 *
 *   type   spin, land, verdict, tie       the attack roll. A verdict is `close` when hardly anything lay between them
 *          hit    { side, n, heavy }      the winner strikes
 *          dice   { why, sides, rolls, hits }
 *          hurt   { side, n, why }        Hearts lost to an ability
 *          gain   { n, why }              the enemy gets Hearts back
 *          weaken { n, why }, afflict { why }, rage, brambles { count }, clash { why, mine, theirs, lost }
 *          fall   { side }, loot { item, n }, meet { enemy }
 *          leech  { n }, shell { why }, bloom { value, hits }, stand, revive      what only your hero can do
 */

import { has } from '../data/heroes.js';
import { LAST_STAND, enemyPower, heroPower } from '../rules/fight.js';
import { blow, missed, shortName } from './words.js';

/** How long it takes to read what happens. The owner found 1x much too fast, so everything lasts so much longer than its number below. */
const CALM = 1.7;
const TIMES = {
  spin: 560, land: 430, verdict: 640, grind: 420, strike: 860, cut: 1150, tie: 760, hit: 560, dice: 690, die: 45, hurt: 700, gain: 800, weaken: 760, afflict: 880,
  brambles: 560, clash: 700, lightning: 1500, heart: 520, fall: 720, out: 1500, loot: 880, meet: 900, shell: 760, revive: 1500, stand: 1000, bloom: 1150,
};
/** So near to each other that the two rolls grind before one gives way. */
const CLOSE = 5;

/** What the plates say when nothing is moving. */
export const standing = (fight) => ({
  mine: fight.hero.hearts, theirs: fight.enemy.hearts, power: heroPower(fight), against: enemyPower(fight), toxic: fight.hero.toxic, vulnerable: fight.vulnerable, down: false, risen: fight.hero.risen,
});

/** `fight` is how it stood before the round. */
export function scenesFor(beats, fight) {
  const { ability } = fight.enemy;
  const name = shortName(fight.enemy.name);
  const goesOn = beats.some(({ type }) => type === 'meet');
  const now = standing(fight);
  const scenes = [];
  let roll = null;
  let said = '';

  const add = (type, ms, { say, ...more } = {}) => {
    said = say ?? said;
    scenes.push({ i: scenes.length, type, ms: Math.round(ms * CALM), now: { ...now }, roll, say: said, ...more });
  };

  /** Gil has more Power at his last Heart, and no longer once he has two again. */
  const stands = has(fight.hero.id, 'last_stand');
  let isStanding = stands && fight.hero.hearts === 1;
  const stand = () => {
    if (!stands || (now.mine === 1) === isStanding) return;
    isStanding = !isStanding;
    now.power += isStanding ? LAST_STAND : -LAST_STAND;
    if (isStanding) add('stand', TIMES.stand, { cut: 'last_stand', why: 'last_stand', say: `One Heart left, and he stands: ${LAST_STAND} more Power.` });
  };

  for (const beat of beats) {
    const say = blow(beat, name) ?? undefined;
    if (beat.type === 'attack') {
      const { mine, theirs, winner, heavy } = beat;
      const first = theirs.rolls.length > 1;
      roll = { mine, theirs, winner, heavy, landed: 0 };
      add('spin', TIMES.spin, { say: first ? 'It strikes first: two rolls, and the higher one counts.' : '' });
      roll = { ...roll, landed: 1 };
      add('land', TIMES.land);
      roll = { ...roll, landed: 2 };
      if (!winner) add('tie', TIMES.tie, { say });
      else if (heavy) add('verdict', TIMES.cut, { cut: 'heavy', why: 'heavy', say: `${theirs.value} is ${ability.from} or more: a crushing blow!` });
      else {
        const close = Math.abs(mine.value - theirs.value) <= CLOSE;
        add('verdict', (first ? TIMES.strike : TIMES.verdict) + (close ? TIMES.grind : 0), { why: first ? 'first_strike' : undefined, close });
      }
    }
    if (beat.type === 'lose' && beat.item) said = say;
    else if (beat.type === 'lose') {
      [now.mine, now.theirs] = beat.hearts;
      const { who: side, n, why } = beat;
      if (why === 'attack' || why === 'heavy') add('hit', TIMES.hit, { side, n, why, heavy: why === 'heavy', say });
      else add('hurt', TIMES.hurt, { side, n, why, say });
      if (side === 'enemy' && ability.id === 'rage' && now.theirs === 1) {
        now.against += ability.power;
        add('rage', TIMES.cut, { cut: 'rage', why: 'rage', say: `One Heart left, and it rages: ${ability.power} more Power.` });
      }
      if (side === 'hero') stand();
    }
    if (beat.type === 'check') {
      const { why, sides, rolls, hits } = beat;
      add('dice', TIMES.dice + rolls.length * TIMES.die, { why, sides, rolls, hits, say: hits ? undefined : missed(why) });
    }
    if (beat.type === 'gain' && beat.who === 'hero') { [now.mine, now.theirs] = beat.hearts; add('leech', TIMES.gain, { n: beat.n, why: 'leech', say }); } else if (beat.type === 'gain') {
      [now.mine, now.theirs] = beat.hearts;
      now.down = false;
      add('gain', beat.why === 'rise' ? TIMES.cut : TIMES.gain, { cut: beat.why === 'rise' ? 'rise' : undefined, n: beat.n, why: beat.why, say });
    }
    if (beat.type === 'weaken') { now.power = Math.max(1, now.power - beat.power); add('weaken', TIMES.weaken, { n: beat.power, why: beat.why, say }); }
    if (beat.type === 'afflict') { now[beat.why] = true; add('afflict', TIMES.afflict, { why: beat.why, say }); }
    if (beat.type === 'strong') { now.power += beat.power; add('stand', TIMES.stand, { cut: 'rage_potion', why: 'last_stand', say }); }
    if (beat.type === 'shell') add('shell', TIMES.shell, { why: 'shell', say });
    if (beat.type === 'bloom') add('bloom', TIMES.bloom, { why: 'bloom', value: beat.value, hits: beat.hits, say });
    if (beat.type === 'revive') { now.mine = beat.n; now.power += beat.power; now.risen = true; add('revive', TIMES.revive, { cut: 'second_life', why: 'second_life', n: beat.n, say }); }
    if (beat.type === 'brambles') add('brambles', TIMES.brambles, { why: 'brambles', count: beat.count, say });
    if (beat.type === 'clash') add('clash', beat.why === 'rise' ? TIMES.heart : TIMES[beat.why] ?? TIMES.clash, { cut: beat.why === 'lightning' ? 'lightning' : undefined, why: beat.why, mine: beat.mine, theirs: beat.theirs, lost: beat.lost, say });
    if (beat.type === 'fall') {
      now.down = beat.who === 'enemy';
      const breath = beat.who === 'enemy' && ability.id === 'last_breath';
      add('fall', breath ? TIMES.cut : beat.who === 'enemy' ? TIMES.fall : TIMES.out, { cut: breath ? 'last_breath' : undefined, side: beat.who, say });
    }
    // What the last enemy leaves is shown on the board. In between two enemies there is no board to show it on.
    if (beat.type === 'loot' && goesOn) add('loot', TIMES.loot, { item: beat.item, n: beat.n, say: `${name} leaves something behind.` });
    if (beat.type === 'meet') add('meet', TIMES.meet, { why: ability.id, enemy: beat.enemy, say });
  }
  return scenes;
}

/** The roll of the last round, as it lies on the table until the next one. */
export const lying = ({ mine, theirs, winner, heavy }) => ({ mine, theirs, winner, heavy, landed: 2 });
