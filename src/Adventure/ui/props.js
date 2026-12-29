/**
 * @file ui/props.js
 * @description Which of the friend's pictures stands for what you find: for every find of data/finds.js that is not simply loot,
 * and for every question while it waits. And which picture of the hero. A picture is { art, size, stands }: `size` in the measure of the map, `stands` on its feet.
 */

import { TAMES } from '../data/asks.js';
import { extraPower } from '../data/difficulty.js';
import { FINDS } from '../data/finds.js';
import { FISH } from '../data/fish.js';
import { ITEMS } from '../data/items.js';
import { FIGHTS } from '../data/swamp.js';
import { SWAPS } from '../rules/events.js';

const badge = (id) => ({ art: ['badge', id], size: 128 });
const thing = (id, size = 104) => ({ art: ['item', id], size });
const folk = (id, size) => ({ art: ['folk', id], size, stands: true });
const enemy = (id, size = 150) => ({ art: ['enemy', id], size, stands: true });

export const ASK_PICTURES = {
  bandits: enemy('poacher', 132), mote_city: thing('motes', 118), plants: thing('purple_death', 122), poison_swamp: thing('poison_sludge', 128), toxic_swamp: thing('toxic_sludge', 128),
  seed: thing('red_seed', 92), trader: folk('trader', 142), fork: badge('explore'), entropy: enemy('entropy_elemental', 176), prepare: thing('heart', 116), detour: thing('heart', 116),
  stash: folk('chest', 128), final_battle: folk('figure', 158), season: badge('double_treasure'), dare_drop: thing('motes', 112),
  riddle: folk('sphinx', 176), pick_treasure: folk('chest', 128), opponent: null, ally: null,
  steer: null, where: badge('explore'), conceal: badge('fight'), call_fish: thing('kankerous_koi', 150),
};

const GIFTS = { luck: badge('luck'), toxicNext: thing('toxic_sludge', 124), immune: thing('poison_thistlevine', 122), vaccine: thing('toxic_thistlevine', 122), shuffle: badge('random_zone'), abnormal: badge('more_difficult'), wax: badge('fishing'), fish: badge('fishing') };

/** What an effect looks like, or null if it is loot, harm or Power, which show themselves. */
function pictureOf(effect) {
  if (effect.ask) return ASK_PICTURES[effect.ask];
  if (effect.nextTreasure) return badge(effect.nextTreasure === 'double' ? 'double_treasure' : 'lose_random');
  if (effect.tame) return effect.tame === 'lure' ? thing('fishing_lure', 110) : enemy(TAMES[effect.tame].art, 128);
  if (effect.bushes) return { art: ['item', 'bramble_bush'], size: 158, stands: true };
  for (const [key, picture] of Object.entries(GIFTS)) if (effect[key]) return picture;
  if (effect.stack) return badge({ lose: 'lose_random', double: 'double_treasure', shake: 'random_zone' }[effect.stack]);
  if (effect.windfall) return badge('trove');
  if (effect.foresee) return badge('pick_opponent');
  if (effect.unclear) return badge('previous_level');
  if (effect.finish) return badge('lose_every');
  if (effect.temple) return folk('chest', 128);
  if (effect.perWin) return badge('exp');
  if (effect.perClear) return badge('clear');
  return null;
}

export function findPicture({ what, pick, place }) {
  const { does } = FINDS[what][place][pick - 1];
  for (const effect of does) { const picture = pictureOf(effect); if (picture) return picture; }
  return null;
}
export const hasPicture = (find) => Boolean(findPicture(find));

/** What stands on the map while nothing moves: what is asked, or what was found last if there is no loot to show. */
export function standingPicture(run, last) {
  if (run.ask?.kind === 'season') return thing(ITEMS[run.ask.stacks[run.ask.at]].art, 124);
  if (run.ask?.kind === 'catch') return thing(run.ask.on.fish, 168);
  if (run.ask?.kind === 'steer') return run.ask.what === 'treasure' ? folk('chest', 128) : badge('explore');
  if (run.ask) return ASK_PICTURES[run.ask.kind];
  const find = last?.beats.findLast(({ type }) => type === 'find');
  if (!find || last.beats.some(({ type }) => type === 'loot' || type === 'enter')) return null;
  return findPicture(find);
}

/** Shiva is golden, and red from the moment she gets up again until this climb is over (the owner, 29 December 2026). Everybody else has one picture. */
const RISEN = { shiva: 'shiva_risen' };
/** The other picture of a hero, to fetch before it is needed, or null. */
export const otherPicture = (hero) => RISEN[hero] ?? null;
/** Which picture of the hero a run shows. In the round of her second life the page still has the run from before it, so there the scene says it. */
export function heroPicture(run, scene = null) {
  const isRisen = scene ? scene.now.risen : run.used?.rise || run.fight?.hero.risen;
  return (isRisen && RISEN[run.hero]) || run.hero;
}

const itemPicture = (id) => ['item', ITEMS[id].art];
/**
 * An answer that is better seen than read: { pictures: [['item', id], ...], count, becomes, note }, or null for words alone. An enemy goes by its name. `becomes` puts an arrow between two
 * pictures, `isHarm` makes a dark Heart of it.
 */
export function cardOf(choice, { ask, haul, difficulty }) {
  const at = Number(choice.at(-1));
  if (ask.kind === 'opponent') {
    const { name, power, hearts } = FIGHTS[`${ask.level}${ask.zone}`][at];
    return { pictures: [['enemy', name]], note: `${power + extraPower(difficulty ?? 0)} Power\n${hearts} ${hearts === 1 ? 'Heart' : 'Hearts'}` };
  }
  if (ask.kind === 'pick_treasure') {
    const { does } = FINDS.treasure[ask.place][at - 1];
    if (does[0]?.hurt) return { pictures: [['item', 'heart']], isHarm: true };
    if (does[0]?.toxicNext) return { pictures: [itemPicture('toxic_sludge')] };
    return { pictures: does.flatMap(({ loot, oneOf }) => (oneOf ?? [loot]).map(itemPicture)) };
  }
  if (ask.kind === 'steer' && at) return { pictures: FINDS[ask.what][ask.place][at - 1].does.flatMap(({ loot, oneOf }) => (oneOf ?? [loot]).map(itemPicture)) };
  if (ask.kind === 'steer') return { pictures: [ask.what === 'treasure' ? ['folk', 'chest'] : ['badge', 'explore']] };
  if (ask.kind === 'where' && choice !== 'leave') return { pictures: [['zone', choice.slice(3)]], isMap: true };
  if (ask.kind === 'call_fish') return { pictures: [itemPicture(FISH[at].id)] };
  if (ask.kind === 'trader' && choice === 'buy') return { pictures: [['folk', 'chest']] };
  if (ask.kind === 'trader' && SWAPS[choice]) return { pictures: SWAPS[choice].map(itemPicture), becomes: true, count: haul[SWAPS[choice][0]] };
  return null;
}
