/**
 * @file rules/fishing.js
 * @description One fish on the line, a cast at a time. No React, no timing, and it does not know what a run is: rules/events.js does.
 *
 * How a cast goes is from the friend's notes of 29 December 2026: you roll the five dice of the rod, and the fish rolls its own at the same time. Yours are
 * then laid so that they beat as many of the fish's as possible, and a tie is yours. Every die of the fish that is beaten costs it 1 HP, and every one that is
 * not is a Break. Without HP it is caught, at 3 Breaks it gets away, and if both happen in one cast it gets away. The numbers and what each fish does are the sheet's.
 *
 *   on    = { fish, hp, breaks, sour, numb, tangled }     what is on the line. The last three are what it did to your next cast
 *   cast  = { mine, theirs, pairs, beaten, hurt, broke, fed, again, hp, breaks, end }
 *     mine    [{ sides, rolls, value }]     a die that is numb has no rolls, and value 0
 *     theirs  [{ sides, value }]            pairs    for each of theirs, which of mine beats it, or -1
 *     hurt    HP it lost     broke    Breaks     fed    HP it got back     again    what you had before it tangled the line, or null
 *     end     null, 'caught' or 'escaped'
 */

import { BREAK, FISH, ROD, fishOf } from '../data/fish.js';

/** Which fish such a Bait Roll brings. */
export const biteOf = (total) => FISH.findLast(({ from }) => total >= from).id;
export const hook = (id, hp = fishOf(id).hp) => ({ fish: id, hp, breaks: 0, sour: false, numb: false, tangled: false });

/** The most that can be beaten: the lowest of theirs by the lowest of mine that can do it. The same number is enough. A die that is numb has no rolls, and beats nothing. */
export function pairUp(mine, theirs) {
  const pairs = theirs.map(() => -1);
  const free = mine.map(({ value }, i) => [value, i]).sort((a, b) => a[0] - b[0]);
  for (const [value, at] of theirs.map((one, i) => [one.value, i]).sort((a, b) => a[0] - b[0])) {
    const k = free.findIndex(([own]) => own >= value);
    if (k < 0) break;
    [[, pairs[at]]] = free.splice(k, 1);
  }
  return pairs;
}

/** `more` are the points that make one random die stronger this cast: 8 for the lure, 10 for somebody who knows how. `sides` are the five dice of your rod, which grow (angler.js). */
export function castLine(on, roll, more = [], sides = ROD) {
  const { trait, dice } = fishOf(on.fish);
  const rod = [...sides];
  for (const points of more) rod[roll(rod.length) - 1] += points;
  const numb = on.numb ? roll(rod.length) - 1 : -1;
  const throwRod = () => rod.map((sides, i) => {
    const rolls = i === numb ? [] : Array.from({ length: on.sour ? 2 : 1 }, () => roll(sides));
    return { sides, rolls, value: rolls.length ? Math.min(...rolls) : 0 };
  });
  let mine = throwRod();
  const theirs = dice.map((sides) => ({ sides, value: roll(sides) }));
  let pairs = pairUp(mine, theirs);
  const count = () => pairs.filter((at) => at >= 0).length;
  // It wants another roll only if this one goes well for you.
  let again = null;
  if (on.tangled && count() * 2 > dice.length) { again = { mine, pairs }; mine = throwRod(); pairs = pairUp(mine, theirs); }

  const beaten = count();
  const broke = dice.length - beaten;
  const hurt = trait === 'slippery' && broke ? 0 : Math.min(on.hp, beaten);
  let hp = on.hp - hurt;
  const breaks = on.breaks + broke;
  const fed = hp && trait === 'feeds' ? theirs.filter(({ value }) => value <= 10).length * 2 : 0;
  hp += fed;
  // All dice have had their say. If it has no HP and no Breaks left, it is gone.
  const end = breaks >= BREAK ? 'escaped' : !hp ? 'caught' : null;
  return {
    cast: { mine, theirs, pairs, beaten, hurt, broke, fed, again, hp, breaks: Math.min(BREAK, breaks), end },
    on: { ...on, hp, breaks: Math.min(BREAK, breaks), sour: trait === 'sours' && hurt >= 3, numb: trait === 'numbs' && broke > 0, tangled: trait === 'tangles' && broke > 0 },
  };
}

