/**
 * Plays whole climbs with a simple plan, to see how far each hero gets: node src/Adventure/tools/climbs.mjs [how many] [difficulty]
 * The plan: up as soon as that is allowed, past every risk that is a choice, and home once the zone is clear and there are too few Hearts left.
 * Without support and without affixes, as docs/swamp/BALANCE.md has it. Nobody plays exactly like that, so compare the heroes with each other, not with your own table.
 */

import { HEROES } from '../data/heroes.js';
import { HERO_IDS, keptFor, newBook } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { TEMPLE, act, choices, newRun } from '../rules/run.js';

const [many = 3000, difficulty = 0] = process.argv.slice(2).map(Number);
const FIRST = ['bloom', 'rage', 'trade', 'fork_advance', 'advance', 'roll', 'rest', 'take', 'enemy_1', 'pick_5', 'answer_0', 'lure_seres_sapphire', 'cast', 'fish_7', 'fish_6', 'face', 'leave', 'attack', 'across', 'home'];

/** `careful` is the number of Hearts with which you turn back. 0 is never. */
function climb(hero, roll, careful) {
  let run = newRun(hero, 1, { ...keptFor(newBook(), hero), helpers: null, difficulty });
  while (!run.end) {
    const open = choices(run);
    const isTired = run.hearts <= careful && open.includes('home');
    const choice = isTired ? 'home' : FIRST.find((one) => open.includes(one)) ?? open[0];
    ({ run } = act(run, choice, roll));
  }
  return run;
}

for (const careful of [0, 2]) {
  console.log(`\n${careful ? `Home with ${careful} Hearts or fewer` : 'Never home by choice'}, difficulty ${difficulty}, ${many} climbs each`);
  for (const hero of HERO_IDS) {
    const roll = diceFrom(seeded(77));
    const [top, sum] = [Array(TEMPLE + 1).fill(0), { temple: 0, lost: 0, home: 0, motes: 0, exp: 0, wins: 0 }];
    for (let i = 0; i < many; i += 1) {
      const run = climb(hero, roll, careful);
      sum[run.end] += 1;
      sum.motes += run.haul.motes ?? 0;
      sum.exp += run.exp;
      sum.wins += run.wins;
      for (let level = 1; level <= run.level; level += 1) top[level] += 1;
    }
    const share = (n) => `${Math.round((n / many) * 100)}%`.padStart(4);
    console.log(`${HEROES[hero].name.padEnd(17)} reaches level 2 to 5: ${top.slice(2, 6).map(share).join(' ')}   temple ${share(sum.temple)}   knocked out ${share(sum.lost)}   per climb: ${(sum.wins / many).toFixed(1)} fights won, ${Math.round(sum.motes / many)} Motes, ${(sum.exp / many).toFixed(1)} EXP`);
  }
}
