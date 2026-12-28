/**
 * @file tools/odds.mjs
 * @description How often each hero wins each fight, starting with all 5 Hearts, and what a win costs. Heroes fight with
 * what they can do in a fight, but not with Gil's blade, which is a choice and works once a run. About 10 seconds.
 *   node src/Adventure/tools/odds.mjs            shows the table
 *   node src/Adventure/tools/odds.mjs --save     writes docs/swamp/ODDS.md
 */

import { writeFileSync } from 'node:fs';
import { HEROES, has, powerAt, topLevel } from '../data/heroes.js';
import { FIGHTS } from '../data/swamp.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { playFight } from '../rules/encounters.js';

const FIGHTS_EACH = 8000;
const roll = diceFrom(seeded(2026));

const measure = (hero, enemy) => {
  let [won, left] = [0, 0];
  for (let i = 0; i < FIGHTS_EACH; i += 1) {
    const hearts = playFight({ ...hero, hearts: 5, full: 5, shell: has(hero.id, 'shell') }, enemy, roll);
    if (hearts) { won += 1; left += hearts; }
  }
  return { win: won / FIGHTS_EACH, cost: won ? 5 - left / won : null };
};

const heroes = Object.entries(HEROES).map(([id, { name }]) => ({ id, name, level: topLevel(id), power: powerAt(id, topLevel(id)) }));
const rows = Object.entries(FIGHTS).flatMap(([zone, fights]) => fights.map((fight) => {
  const each = heroes.map(({ id, power }) => measure({ id, power: power + (has(id, 'climber') ? 10 * Number(zone[0]) : 0) }, { ...fight, level: Number(zone[0]) }));
  const costs = each.map(({ cost }) => cost).filter((cost) => cost !== null);
  return { zone, fight, each, cost: costs.reduce((sum, cost) => sum + cost, 0) / costs.length };
}));

const percent = (share) => `${Math.round(share * 100)}%`;
const lines = [
  '# How often each hero wins each fight',
  '',
  `Made by \`node src/Adventure/tools/odds.mjs --save\`: ${FIGHTS_EACH.toLocaleString('en')} fights each, give or take 1%.`,
  'Every fight starts with all 5 Hearts. Heroes have the Power of the level they are at in the sheet, and their own passives as far as they work in a fight. Crocagator starts with his shell, Shiva still has her second life and 10 Power for every level, and Gil does not use his blade.',
  'Cost is how many Hearts a win takes on average. A Poacher or a Plaguespreader counts as won only if you also beat what comes after it.',
  '',
  `| Zone | Enemy | Power | Hearts | ${heroes.map(({ name, level, power }) => `${name}<br>level ${level}, ${power}`).join(' | ')} | Cost |`,
  `|---|---|---|---|${heroes.map(() => '---').join('|')}|---|`,
  ...rows.map(({ zone, fight, each, cost }) => `| ${zone} | ${fight.name} | ${fight.power} | ${fight.hearts} | ${each.map(({ win }) => percent(win)).join(' | ')} | ${cost.toFixed(1)} |`),
  '',
];

if (process.argv.includes('--save')) writeFileSync(new URL('../../../docs/swamp/ODDS.md', import.meta.url), lines.join('\n'));
else console.log(lines.join('\n'));
for (const level of [1, 2, 3, 4, 5]) {
  const here = rows.filter(({ zone }) => zone.startsWith(level)).flatMap(({ each }) => each.map(({ win }) => win));
  console.log(`Level ${level}: ${percent(here.reduce((sum, win) => sum + win, 0) / here.length)} on average`);
}
