/**
 * @file ui/wheels.js
 * @description What lies on the tokens of each roulette, and what is said about it: whose it is, what is at stake, and what came of it.
 *
 *   wheel = { title, rule, rows: [{ tokens, pick }], verdict, isHit, isGood }
 *     token   { medal, art: [where, id], say, isGone }     `where` is badge, item, folk, enemy, show or icon. A badge has its own rim, the others lie on a `medal`
 *     isHit   what the wheel is about has happened. `isGood` if that is good for you
 *   Chances in the rules are written as so many sides, of which `need` or fewer count. Here they are so many tokens of four, five, six or eight.
 */

import { ALLIES, POTIONS } from '../data/allies.js';
import { BADGES } from '../data/badges.js';
import { nameOf } from '../data/abilities.js';
import { PASSIVES } from '../data/finds.js';
import { PASSIVES as TALENTS } from '../data/heroes.js';
import { fishOf } from '../data/fish.js';
import { ITEMS } from '../data/items.js';
import { arrange } from './roulette.js';
import { HERO_LOOKS, LOOKS } from './looks.js';

export const WHAT = { fight: 'Fight', explore: 'Explore', treasure: 'Treasure' };

const on = (medal, where, id, more = {}) => ({ medal, art: id ? [where, id] : null, ...more });
const NOTHING = on('slate');
const HEART = on('slate', 'item', 'heart');
const POISON = on('green', 'show', 'skull_poison');
const TOXIC = on('violet', 'show', 'skull_toxic');
const badge = (id, more) => ({ art: ['badge', id], ...more });
const sign = (id) => on((LOOKS[id] ?? HERO_LOOKS[id]).medal, 'icon', id);
/** The sign of an ability, or of what a hero can do. A potion looks like what it is. */
export const signOf = (why) => (why === 'rage_potion' ? on('slate', 'item', 'potion_rage') : sign(why));

/** How many tokens stand for a chance of `need` in `sides`: [all of them, those that count]. */
const TOKENS = { 2: 4, 4: 4, 6: 6, 8: 8, 20: 5 };
const share = (sides, need) => { const all = TOKENS[sides]; return [all, Math.round((all * need) / sides)]; };
const of = ([all, hits], what) => `${hits} of ${all}: ${what}.`;

/** [title, what a hit does, the token of a hit, the token of a miss, what is said after each, and whether a hit is good] */
const OUTSIDE = {
  A: () => [PASSIVES.A.name, 'the poison costs you a Heart', POISON, HEART, 'Poisoned!', 'The poison passes you by.'],
  B: () => [PASSIVES.B.name, 'you rest, and get a Heart back', on('green', 'show', 'camp'), NOTHING, 'You rest.', 'No rest this time.', true],
  C: () => [PASSIVES.C.name, 'the bog costs you 2 Hearts', TOXIC, HEART, 'The bog gets you!', 'The bog lets you pass.'],
  find: ({ sides }) => (sides === 2 ? ['Poison', 'it costs you a Heart', POISON, HEART, 'Poisoned!', 'You shake it off.'] : ['Toxic', 'it costs you 2 Hearts', TOXIC, HEART, 'It gets you!', 'You shake it off.']),
  plants: () => ['Toxic plant', 'it costs you a Heart. The others give you one', TOXIC, HEART, 'That one was poison!', 'That one was sweet.'],
  dare: ({ sides }) => (sides === 2 ? ['Poison sludge', 'it costs you a Heart', POISON, HEART, 'It burns!', 'It does not burn.'] : ['Toxic sludge', 'it costs you 2 Hearts', TOXIC, HEART, 'It burns!', 'It does not burn.']),
  seed: () => ['Swamp Seed', 'the mud costs you 2 Hearts. The others get you the seed', POISON, on('green', 'item', 'red_seed'), 'The mud bites back!', 'You have the seed.'],
  poacher: () => ['Bandit outpost', 'a Poacher comes back', on('red', 'enemy', 'poacher'), on('slate', 'item', 'delc'), 'Somebody is home!', 'Nobody comes.'],
  elemental: () => ['Mote City', 'an Entropy Elemental comes', on('red', 'enemy', 'entropy_elemental'), on('slate', 'item', 'motes'), 'Something minds!', 'Nothing minds.'],
  season: () => ['Doubling season', 'it is gone. The others double it', badge('lose_random'), badge('double_treasure'), 'It is gone.', 'It doubles!'],
  coin: () => ['50/50 Combat', 'your enemy falls. The others cost you 2 Hearts', badge('auto_victory'), badge('less_hearts'), 'It falls!', 'It strikes, and gets away.', true],
  cultivate: () => ['Cultivation', 'a flower blooms, and brings you a Treasure', on('green', 'item', 'pink_iris'), NOTHING, 'A flower blooms!', 'No flower this time.', true],
  shell: () => ['Shell armor', 'your shell grows back', sign('shell'), NOTHING, 'Your shell is back.', 'Not yet.', true],
};
/** A chance outside of a fight. `zone` is the column you are in. */
export function wheelOf(beat, zone, random) {
  const [title, what, hit, miss, yes, no, isGood = false] = OUTSIDE[beat.why === 'passive' ? zone : beat.why](beat);
  const isHit = beat.value <= beat.need;
  const chance = share(beat.sides, beat.need);
  const { spots, pick } = arrange(...chance, isHit, random);
  return { title, rule: of(chance, what), rows: [{ tokens: spots.map((is) => (is ? hit : miss)), pick }], verdict: isHit ? yes : no, isHit, isGood };
}

/** A catch is male or female, one in two. */
const SEX = { m: on('blue', 'icon', 'male', { say: 'Male' }), f: on('red', 'icon', 'female', { say: 'Female' }) };
export function sexWheel({ fish, sex }, random) {
  const { spots, pick } = arrange(4, 2, sex === 'm', random);
  const { name } = fishOf(fish);
  return { title: `You have a ${name}!`, rule: 'Male or female?', rows: [{ tokens: spots.map((is) => SEX[is ? 'm' : 'f']), pick }], verdict: `A ${sex === 'm' ? 'male' : 'female'} ${name}.`, isHit: true, isGood: true };
}

/** A new fish makes one of the five rods stronger: first which one, and then by how much (the owner, 29 December 2026). */
export const rodToken = (sides, i) => on('green', 'text', `1-${sides}`, { say: `Rod ${i + 1}` });
export function rodWheel({ rod, from }, rods, fish) {
  return { title: 'A new fish!', rule: `Your first ${fishOf(fish).name}. One of your rods gets stronger, for good.`, rows: [{ tokens: rods.map(rodToken), pick: rod }], verdict: `Rod ${rod + 1}, which rolls 1 to ${from}.`, isHit: true, isGood: true };
}
export function growWheel({ rod, by, from }) {
  return { title: `Rod ${rod + 1}`, rule: 'How much stronger?', rows: [{ tokens: [1, 2, 3, 4].map((n) => on('gold', 'text', `+${n}`)), pick: by - 1 }], verdict: `It rolls 1 to ${from + by} from now on.`, isHit: true, isGood: true };
}

/** The same in a fight: [what a hit does, the token of a hit, the token of a miss, what is said after a hit, whether it is good for you]. With several rolls there is one for each Heart. */
const INSIDE = {
  poison: ['you lose another Heart', POISON, HEART, 'Poisoned!'], toxic: ['you lose a Heart', TOXIC, HEART, 'The toxin bites!'], acid: ['its blood costs you a Heart', sign('acid'), HEART, 'It burns you!'],
  backlash: ['it bursts, and you lose a Heart', sign('backlash'), HEART, 'It bursts!'], last_breath: ['you lose that Heart', sign('last_breath'), HEART, 'It takes you along!'], chaos: ['you lose that Heart', sign('chaos'), HEART, 'Chaos!'],
  overgrowth: ['its vines cost you a Heart', sign('overgrowth'), HEART, 'Its vines get you!'], rise: ['it gets that Heart back', sign('rise'), NOTHING, 'It rises!'], regrow: ['it grows back', sign('regrow'), NOTHING, 'It grows back!'],
  overgrowth_heal: ['it gets a Heart back', sign('regrow'), NOTHING, 'It grows back!'], ambush: ['another one attacks', sign('ambush'), NOTHING, 'Somebody comes!'],
  leech: ['you get a Heart back', on('red', 'item', 'heart'), NOTHING, 'You drink it in!', true], gale: ['it loses 2 Hearts', sign('gale'), NOTHING, 'The wind rises!', true], bloom: ['it loses 2 Hearts', sign('bloom'), NOTHING, 'The thorns go in!', true],
};
const talent = (id) => Object.values(TALENTS).flat().find(({ does }) => does === id)?.name;
/** The name of an ability or of what a hero can do. Rising and its healing go by one name each. */
export const titleOf = (why) => (why === 'rage_potion' ? `Potion of ${POTIONS.rage.name}` : null) ?? talent(why) ?? nameOf(why === 'overgrowth_heal' ? 'overgrowth' : why);
/** `rolls` as the rules rolled them, `need` or less is a hit. */
export function checkOf({ why, sides, rolls, need = 1 }, random) {
  const [what, hit, miss, yes, isGood = false] = INSIDE[why];
  const chance = share(sides, need);
  const rows = rolls.map((value) => { const { spots, pick } = arrange(...chance, value <= need, random); return { tokens: spots.map((is) => (is ? hit : miss)), pick }; });
  const hits = rolls.filter((value) => value <= need).length;
  return { title: titleOf(why), rule: of(chance, what), rows, verdict: !hits ? null : rolls.length > 1 ? `${hits} of ${rolls.length} Hearts!` : yes, isHit: hits > 0, isGood };
}

/** One of a list, all of them different: who supports you, which potion it is, and which prize the temple has. */
const LISTS = {
  support: { title: 'Who supports you?', token: (id) => on('green', 'folk', id, { say: ALLIES[id].name }), verdict: (id) => `${ALLIES[id].name} supports you from the home base. ${ALLIES[id].says}` },
  potion: { title: 'Which potion?', token: (id) => on('slate', 'item', `potion_${id}`, { say: POTIONS[id].name }), verdict: (id) => `A potion of ${POTIONS[id].name}. ${POTIONS[id].says}` },
  prize: { title: 'And one prize', token: (id) => on('gold', 'item', ITEMS[id].art, { say: ITEMS[id].one }), verdict: (id) => `${ITEMS[id].one}!` },
};
export function listOf({ type, who, pick }) {
  const { title, token, verdict } = LISTS[type];
  return { title, rule: null, rows: [{ tokens: who.map(token), pick }], verdict: verdict(who[pick]), isHit: true, isGood: true };
}

/** The special badge of a zone that still has its turn to come. Those that made all three rolls the same have done their part. */
export const affixOf = (run, place) => { const id = run.badges?.[place]; return id && run.spent !== place && !BADGES[id].slots ? id : null; };
/** The three of a zone. One that is done says Clear, and the badge of the zone lies on those of its colour. */
export function threeOf({ slots, done, badges, spent }, place) {
  const affix = affixOf({ badges, spent }, place);
  return slots.map((kind, i) => ({ ...badge(done.includes(i) ? 'clear' : kind), say: WHAT[kind], isGone: done.includes(i), affix: affix && BADGES[affix].kind === kind && !done.includes(i) ? affix : null }));
}
