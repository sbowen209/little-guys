/** What the zones say, in words. Pure, so tests can hold them against the rules. */
import { ITEMS, amount } from '../../Adventure/data/items.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { STATUSES } from '../../SquadBattler/data/statuses.js';
import { EXPLORES, HONEY, LAST, TAMES } from '../data/finds.js';
import { TUNING as T } from '../../SquadBattler/rules/tuning.js';
import { CHAMPIONS, GROUNDS, championsOf } from '../data/teams.js';
import { EMBLEMS, SUPPORTS, THINGS } from '../data/things.js';
import { PET_IDS } from '../../SquadBattler/data/pets.js';

export const nameOf = (id) => unitDef(id).name;
export const pct = (share) => `${Math.round(share * 100)}%`;
/** Whether a large question mark stands there, that has to be pressed before you know what it is (the friend, 30 December 2026). */
export const isMystery = ({ kind, id, detour }) => kind === 'explore' && !detour && (EXPLORES[id].kind === 'event' || EXPLORES[id].art === 'event');
/** Whether a chest stands there. A Mimic is one too, until it opens its mouth. */
export const isChest = ({ kind, id, stage }) => kind === 'treasure' || (id === 'mimic' && stage === 'waits');
const inWords = (list) => list.reduce((all, one, i, { length }) => (i ? `${all}${i === length - 1 ? ' and ' : ', '}${one}` : one), '');
const article = (name) => `${/^[AEIOU]/.test(name) ? 'an' : 'a'} ${name}`;
const COUNTS = ['None', 'One', 'Two', 'Three', 'Four', 'Five'];

/** Who is in the poachers' cage, and what comes of it if you win: one that stands in two squares has no place in an army. */
export const poachersSay = ({ who, level, stage }) => (who ? `Poachers, with ${article(nameOf(who))} in a cage. Win, and it trusts you a little more${unitDef(who).spans ? '' : `, and joins you for the rest of this run, at level ${level + 1}`}.${stage === 'setup' ? '' : ' Or walk on.'}` : EXPLORES.poachers.says);

/** "a champion of Fire and a champion of Ice", for a list of them. */
export const championsIn = (list) => inWords(list.map((one) => `a champion of ${CHAMPIONS[one].name}`));
const acesIn = (list) => (list.length > 1 ? `There are ${list.length} Aces: ${championsIn(list)}. ` : list.length ? `The Ace is ${championsIn(list)}. ` : '');
/** The emblems that something brought, each once with how many of it. A beaten champion can bring several. */
export const emblemsIn = ({ emblem, emblems = emblem ? [emblem] : [] }) => [...new Set(emblems)].map((id) => [id, emblems.filter((one) => one === id).length]);

/** At a campfire (the owner, 1 January 2027). */
export const SOBER = 'All honey has worn off.';

/** The heading of a zone, and one line under it. */
export function headOf(here) {
  const { kind, id, name, ground, stage, trouble, detour, boss, foes = [], legend, nth = 1, of = 1, isCursed, isPlenty } = here;
  if (isMystery(here) && stage === 'waits') return { title: 'Something is here', line: 'Press it to see what it is.' };
  if (detour) return { title: EXPLORES[id].name, line: `The detour goes on. ${EXPLORES[id].says}` };
  if (isCursed) return { title: 'No treasure here', line: `The curse! ${COUNTS[foes.length]} ${nameOf(foes[0].id).toLowerCase()}s stand where it should be. ${EXPLORES[id].says}` };
  if (isChest(here) && stage === 'waits') return { title: 'Treasure', line: isPlenty ? `Your Emblem of Plenty breaks, and there is one more chest: ${of} of them! Press the first one to open it.` : of > 1 ? `There are ${of} chests here! Press the first one to open it.` : 'Press the chest to open it.' };
  if (kind === 'temple') return { title: 'The Temple', line: 'You have come all the way through the swamp.' };
  // The last fight, and everybody is healed on the way in (the friend).
  if (boss) return { title: name, line: `The end of the path. ${legend ? 'This is what Vex has been hunting. ' : ''}Everyone has all their health back. ${foes.some(({ lift }) => lift) ? `The Void gives it ${pct(Math.max(...foes.map(({ lift = 0 }) => lift)))} more of every stat. ` : ''}${GROUNDS[ground].says}` };
  if (id === 'taming') return { title: name, line: EXPLORES.taming.says };
  if (kind === 'combat') return { title: name, line: `${acesIn(championsOf(here))}${trouble ? 'She was looking for trouble, and here it is. ' : ''}Fight in the ${GROUNDS[ground].name}. ${GROUNDS[ground].says}` };
  if (kind === 'treasure') return { title: 'Treasure', line: of > 1 ? `Chest ${nth} of ${of}` : '' };
  if (kind === 'rest') return { title: 'Rest', line: 'A campfire, and a moment of peace.' };
  if (id === 'poachers') return { title: EXPLORES[id].name, line: poachersSay(here) };
  return { title: EXPLORES[id].name, line: EXPLORES[id].says };
}

/** What a zone is, in the plural. */
const PLURAL = { combat: 'fights', explore: 'for exploring', treasure: 'treasure' };
const listed = (loot) => inWords(loot.map(({ item, n }) => amount(item, n)));
/** What came of it, line by line. What you found lies beside it as pictures. */
export function linesOf(run) {
  const { here, support, next, zone } = run;
  const result = here.result ?? {};
  const own = {
    lost: () => [`Back to zone ${next}.`],
    skip_ahead: () => [`On to zone ${next}. Zone ${zone + 1} is behind you.`],
    left_supplies: () => [`${result.cards === 1 ? 'One treasure' : `${result.cards} treasures`}, all yours.`],
    lost_in_woods: () => [`${nameOf(result.gone)} is gone for the rest of this run.${!PET_IDS.includes(result.gone) ? '' : ' It finds its way home before the next cycle.'}`],
    rest_and_relax: () => (result.thing ? [`${COUNTS[result.n ?? 1]} of them, for the next time you set up.`] : []),
    wandering_buddy: () => [`${article(nameOf(result.joined))[0].toUpperCase()}${article(nameOf(result.joined)).slice(1)} joins your army.`],
    immunity_plant: () => (result.warded ? [`${nameOf(result.warded)} is free of Poison and Toxic, and immune to both now.`] : []),
    sigil_dust: () => (result.mage ? ['A Mech Mage sits beside it, takes a long look at you, and hands you an emblem.'] : []),
    no_rest: () => [`The Rest before zone ${result.overrun} is gone.`],
    honey: () => (result.bear ? [`Nobody else gets any. ${nameOf(HONEY.eats)} runs right over ${nameOf(run.hero)}, and eats all of it: all his health back, and ${pct(result.bear * T.SWEET)} more of every stat until the next campfire.`] : [`Everyone has some: ${pct(result.sweetened * T.SWEET)} more of every stat until the next campfire.`]),
    sphinx: () => [...(result.guess !== undefined ? [`There was ${result.fill.toLocaleString('en')} in it${result.guess === null ? ', and you said nothing' : `, and you said ${result.guess.toLocaleString('en')}`}.`] : []), ...(result.unworthy ? ['She fades away.'] : [])],
    vex: () => [`Zone ${LAST} is a fight now, whatever happens.`],
    taming: () => (result.left ? ['You leave it in peace. It looks after you for a long time.'] : []),
    poacher_camp: () => (result.gave ? [`They count it twice, and look the other way. Gone: ${listed(result.gave)}.`, ...(result.bought ? [`They open the cage. ${article(nameOf(result.bought))[0].toUpperCase()}${article(nameOf(result.bought)).slice(1)} comes out, and joins you for the rest of this run.`] : [])] : []),
    goon_squad: () => [`Honk! ${COUNTS[result.many]} of them. They stand where they like, and you cannot move them.`],
    abnormality: () => [`Zone ${next} is one of level 4.`],
    detour: () => ['It takes you past something that grows there, once at least and four times at most.'],
    doubling_season: () => [...(result.loot.length ? ['That is what you have twice as much of now.'] : ['Nothing doubled.']), ...(result.taken.length ? [`Gone: ${listed(result.taken)}.`] : ['And nothing is gone.'])],
    disaster: () => [result.taken.length ? `Gone: ${listed(result.taken)}.` : 'Luckily you had not found anything yet.'],
    secret_spring: () => [`${nameOf(result.bathed)} has all its health back, and no more debuffs.`],
    poachers: () => (result.left ? ['You walk on. Something rattles its cage behind you.'] : []),
    merchant_two: () => (result.left ? ['Maybe next time.'] : ['He shakes your hand, and packs up.']),
    merchant: () => (result.isGift ? ['You have nothing he deals in. He feels for you, and gives you something.'] : result.left ? ['Maybe next time.'] : ['He shakes your hand, and packs up.']),
    fishing_hole: () => [result.fished ? `${result.fished} fish came, and you caught ${(result.caught ?? result.loot.reduce((n, one) => n + one.n, 0)) || 'none'}.` : 'No fish came.', result.others ? `${result.fished ? 'And' : 'But'} something else was on the hook${result.others > 1 ? `, ${result.others} times` : ''}.` : null].filter(Boolean),
  }[here.id];
  const { detour, isCursed } = here;
  return [
    ...(isCursed ? ['That was the curse. It is gone.'] : []),
    ...(result.isEmpty ? ['The curse! The chest is empty.'] : []),
    ...(result.won ? [`${result.exp} EXP for everyone who went into it${SUPPORTS[support].exp ? `, 1 of it thanks to ${SUPPORTS[support].name}` : ''}.`] : []),
    ...(result.faded ? ['The Void has taken your buffs, honey and shields.'] : []),
    ...(run.here.boss && result.won ? [`${run.here.name} is beaten, and the Temple is open.`] : []),
    ...(result.freed?.length ? [`${result.freed.map(nameOf).join(' and ')} was in the cage, and stays with you for the rest of this run.`] : []),
    ...(result.joined && result.tamed ? [`The cage opens. ${article(TAMES[result.tamed.id].name)[0].toUpperCase()}${article(TAMES[result.tamed.id].name).slice(1)} comes out, and joins you for the rest of this run.`] : []),
    ...(result.tamed ? [`${result.joined ? '' : `${TAMES[result.tamed.id].name} runs off. `} ${result.tamed.rolls.length > 1 ? `${SUPPORTS[support].name} rolls ${result.tamed.rolls.join(' and ')}, and the higher counts: ` : ''}${result.tamed.to - result.tamed.from} ${result.tamed.to - result.tamed.from === 1 ? 'point' : 'points'} towards taming it.`] : []),
    ...(result.locked ? [`The next two zones are ${PLURAL[result.locked]}.`] : []),
    ...emblemsIn(result).map(([id, n]) => `${EMBLEMS[id].name}${n > 1 ? `, ${n} of them` : ''}: ${EMBLEMS[id].says}`),
    ...(detour ? [result.isOut ? 'And there is the path again.' : 'There is no way back to the path yet.'] : []),
    ...(own?.() ?? []),
    ...(result.thing ? [`${THINGS[result.thing].name}: ${THINGS[result.thing].says}`] : []),
    ...((result.loot ?? []).filter(({ rolled }) => rolled).map(({ item, rolled }) => `${ITEMS[item].many}: ${rolled.map((rolls) => rolls.join(' and ')).join(', and then ')}. ${SUPPORTS[support].name} keeps the higher${rolled.length > 1 ? ' each time' : ''}.`)),
  ];
}

/** What came of using a thing. */
export function usedWords({ used, on, worked, n, full }) {
  const who = typeof on === 'string' ? nameOf(on) : null;
  if (worked !== undefined) return worked ? 'It takes the bribe, and will skip its first turn.' : 'It is not for sale. The bribe is gone.';
  if (n) return `It starts the fight with ${n} Poison, and is a little weaker.`;
  if (THINGS[used].does.herring) return full ? 'There is no free square for it.' : 'There it stands. Nobody will be able to look away.';
  const { heal, wash, gifts, charge, foresee, shield, sweet } = THINGS[used].does;
  if (foresee) return 'The colours of the path show what comes.';
  const said = [heal && `gets ${pct(heal)} of full health back`, wash && 'is cleansed', charge && `gains ${charge} charge`, shield && `gets a shield of ${pct(shield)} of full health`, sweet && `has ${pct(sweet * T.SWEET)} more of every stat`, gifts && `has ${Object.entries(gifts).map(([key, amount_]) => `${amount_ > 1 ? `${amount_} ` : ''}${STATUSES[key].label}`).join(' and ')}`].filter(Boolean).join(', ');
  return THINGS[used].on === 'foe' ? `The enemy ${said}.` : who ? `${who} ${said}.` : `Everyone ${said}.`;
}
export { amount, listed };
