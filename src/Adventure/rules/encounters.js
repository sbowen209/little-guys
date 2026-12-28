/** Which enemy you meet, what follows it, and what it leaves behind. */

import { FIGHTS, ZONES } from '../data/swamp.js';
import { fightRound, startFight } from './fight.js';

const on = (level, zone) => FIGHTS[`${level}${zone}`].map((enemy) => ({ ...enemy, level }));

export const rollEnemy = (level, zone, roll) => on(level, zone)[roll(3) - 1];
export const viralphagesOn = (level) => ZONES.flatMap((zone) => on(level, zone)).filter((enemy) => enemy.viralphage);

/** The enemy that comes straight after a fight you won, or null. */
export function followUp(fight, roll) {
  if (fight.calls === 'level1') return rollEnemy(1, ZONES[roll(ZONES.length) - 1], roll);
  if (fight.calls === 'viralphage') {
    const phages = viralphagesOn(fight.enemy.level - 1);
    return phages[roll(phages.length) - 1];
  }
  return null;
}

/** { item, n }. The higher die for risking the Toxic Bog comes with Explore. */
export const rollDrop = ({ item, n, d }, roll) => ({ item, n: n ?? roll(d) });

/** A whole fight with everything that follows it, for tests and for measuring. `hero` is that of startFight. Returns the Hearts left, 0 if you lost. */
export function playFight(hero, enemy, roll, tell) {
  let { power, hearts, toxic, shell, risen } = hero;
  for (let next = enemy; next;) {
    const fight = startFight({ ...hero, power, hearts, toxic, shell, risen }, next);
    while (!fight.result) fightRound(fight, roll, tell);
    if (fight.result === 'lost') return 0;
    hearts = fight.hero.hearts;
    ({ shell, risen } = fight.hero);
    power += (fight.revived ?? 0) - fight.withered;
    next = followUp(fight, roll);
    toxic = Boolean(next) && fight.hero.toxic;
  }
  return hearts;
}
