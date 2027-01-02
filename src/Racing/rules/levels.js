/**
 * @file rules/levels.js
 * @description What a level gives a mount of yours (the owner, 2 January 2027): 1 more at random at an even level, and 1 more that you choose at an odd one. At level 5 there is an
 * ability too. Rivals come with their levels, and always get theirs at random (data/mounts.js). What a level costs is not decided, so nothing here asks for it.
 */
import { PASSIVE_IDS } from '../data/passives.js';

const STATS = ['speed', 'jump', 'turning'];
/** The most the save keeps of each (save/shared.js). */
export const [TOP_LEVEL, TOP_STAT] = [20, 60];
export const ABILITY_AT = 5;

export const isChosenAt = (level) => level % 2 === 1;
/** The numbers that can still go up. */
export const risesOf = (mount) => STATS.filter((stat) => mount[stat] < TOP_STAT);
/** The abilities there are to choose from when a mount gets to this level. */
export const abilitiesAt = (level, { passives }) => (level === ABILITY_AT ? PASSIVE_IDS.filter((id) => !passives.includes(id)) : []);

/**
 * One level more: { mount, stat }, and `stat` is what went up. `dice(sides)` decides at an even level, whatever was asked for. At an odd one it is `stat`, and without one nothing
 * happens: null. `ability` is only for the level that brings one, and can be left out.
 */
export function levelUp(mount, { dice, stat: asked = null, ability = null }) {
  const level = mount.level + 1;
  const open = risesOf(mount);
  if (level > TOP_LEVEL) return null;
  const stat = !open.length ? null : isChosenAt(level) ? asked : open[dice(open.length) - 1];
  if (open.length && !open.includes(stat)) return null;
  const passives = abilitiesAt(level, mount).includes(ability) ? PASSIVE_IDS.filter((id) => id === ability || mount.passives.includes(id)) : mount.passives;
  return { mount: { ...mount, level, passives, ...(stat && { [stat]: mount[stat] + 1 }) }, stat };
}
