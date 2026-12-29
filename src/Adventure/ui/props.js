/**
 * @file ui/props.js
 * @description Which of the friend's pictures stands for what you find: for every find of data/finds.js that is not simply loot,
 * and for every question while it waits. And which picture of the hero. A picture is { art: [where, id] }, see pictureUrl in art.js.
 */

import { TAMES } from '../data/asks.js';
import { extraPower } from '../data/difficulty.js';
import { FINDS } from '../data/finds.js';
import { FISH, LURES } from '../data/fish.js';
import { ITEMS } from '../data/items.js';
import { FIGHTS } from '../data/swamp.js';

const badge = (id) => ({ art: ['badge', id] });
const thing = (id) => ({ art: ['item', id] });
const folk = (id) => ({ art: ['folk', id] });
const enemy = (id) => ({ art: ['enemy', id] });
const show = (id) => ({ art: ['show', id] });

export const ASK_PICTURES = {
  bandits: enemy('poacher'), mote_city: thing('motes'), plants: thing('purple_death'), poison_swamp: thing('poison_sludge'), toxic_swamp: thing('toxic_sludge'),
  seed: thing('red_seed'), trader: folk('trader'), fork: badge('explore'), entropy: enemy('entropy_elemental'), prepare: show('camp'), detour: thing('heart'),
  stash: folk('chest'), final_battle: folk('figure'), season: badge('double_treasure'), dare_drop: thing('motes'),
  riddle: folk('sphinx'), pick_treasure: folk('chest'), opponent: badge('fight'),
  where: badge('explore'), conceal: badge('fight'), call_fish: thing('kankerous_koi'), rod: badge('fishing'), lure: badge('fishing'), fishing: badge('fishing'),
};

const GIFTS = { luck: badge('luck'), toxicNext: show('skull_toxic'), immune: thing('poison_thistlevine'), vaccine: thing('toxic_thistlevine'), shuffle: badge('random_zone'), abnormal: badge('more_difficult'), wax: badge('fishing'), fish: badge('fishing') };

/** What an effect looks like, or null if it is loot, which shows itself. */
function pictureOf(effect) {
  if (effect.ask) return ASK_PICTURES[effect.ask];
  if (effect.nextTreasure) return badge(effect.nextTreasure === 'double' ? 'double_treasure' : 'lose_random');
  if (effect.tame) return effect.tame === 'lure' ? thing('fishing_lure') : enemy(TAMES[effect.tame].art);
  if (effect.bushes) return thing('bramble_bush');
  for (const [key, picture] of Object.entries(GIFTS)) if (effect[key]) return picture;
  if (effect.stack) return badge({ lose: 'lose_random', double: 'double_treasure', shake: 'random_zone' }[effect.stack]);
  if (effect.windfall) return badge('trove');
  if (effect.foresee) return badge('pick_opponent');
  if (effect.unclear) return badge('previous_level');
  if (effect.finish) return badge('lose_every');
  if (effect.temple) return folk('chest');
  if (effect.perWin) return badge('exp');
  if (effect.perClear) return badge('clear');
  if (effect.hurt) return show(effect.hurt > 1 ? 'skull_toxic' : 'skull_poison');
  if (effect.power) return badge(effect.power > 0 ? 'more_power' : 'less_power');
  if (effect.heal) return show('camp');
  return null;
}

export function findPicture({ what, pick, place }) {
  const { does } = FINDS[what][place][pick - 1];
  for (const effect of does) { const picture = pictureOf(effect); if (picture) return picture; }
  return null;
}

/** The picture of a question, where it depends on what is asked. */
export function askPicture({ ask }) {
  if (ask.kind === 'season') return thing(ITEMS[ask.stacks[ask.at]].art);
  return null;
}

/** Shiva is golden, and red from the moment she gets up again until this climb is over (the owner, 29 December 2026). Everybody else has one picture. */
const RISEN = { shiva: 'shiva_risen' };
/** The other picture of a hero, to fetch before it is needed, or null. */
export const otherPicture = (hero) => RISEN[hero] ?? null;
/** Which picture of the hero a run shows. In the round of her second life the page still has the run from before it, so there the moment says it. */
export function heroPicture(run, moment = null) {
  const isRisen = moment?.scene ? moment.scene.now.risen : moment?.isRisen || run.used?.rise || run.fight?.hero.risen;
  return (isRisen && RISEN[run.hero]) || run.hero;
}

const itemPicture = (id) => ['item', ITEMS[id].art];
/**
 * An answer that is better seen than read: { pictures: [['item', id], ...], note }, or null for words alone. An enemy goes by its name.
 */
export function cardOf(choice, { ask, difficulty }) {
  const at = Number(choice.at(-1));
  if (ask.kind === 'opponent') {
    const { name, power, hearts } = FIGHTS[`${ask.level}${ask.zone}`][at];
    return { pictures: [['enemy', name]], note: `${power + extraPower(difficulty ?? 0)} Power\n${hearts} ${hearts === 1 ? 'Heart' : 'Hearts'}` };
  }
  if (ask.kind === 'pick_treasure') {
    const { does } = FINDS.treasure[ask.place][at - 1];
    if (does[0]?.hurt) return { pictures: [['show', 'skull_poison']] };
    if (does[0]?.toxicNext) return { pictures: [['show', 'skull_toxic']] };
    return { pictures: does.flatMap(({ loot, oneOf }) => (oneOf ?? [loot]).map(itemPicture)) };
  }
  if (ask.kind === 'where' && choice !== 'leave') return { pictures: [['zone', choice.slice(3)]], isMap: true };
  if (ask.kind === 'call_fish') return { pictures: [itemPicture(FISH[at].id)] };
  if (ask.kind === 'lure') { const lure = LURES[choice.slice(5)]; return { pictures: [lure ? ['item', lure.art] : ['badge', 'fishing']], note: lure?.says ?? 'Any fish can come at any time.' }; }
  return null;
}
