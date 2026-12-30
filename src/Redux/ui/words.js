/** What the zones say, in words. Pure, so tests can hold them against the rules. */
import { ITEMS, amount } from '../../Adventure/data/items.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { STATUSES } from '../../SquadBattler/data/statuses.js';
import { EXPLORES, TAMES } from '../data/finds.js';
import { CHAMPIONS, GROUNDS } from '../data/teams.js';
import { EMBLEMS, SUPPORTS, THINGS } from '../data/things.js';
import { PET_IDS } from '../../SquadBattler/data/pets.js';

export const nameOf = (id) => unitDef(id).name;
export const pct = (share) => `${Math.round(share * 100)}%`;
/** Whether a large question mark stands there, that has to be pressed before you know what it is (the friend, 30 December 2026). */
export const isMystery = ({ kind, id, detour }) => kind === 'explore' && !detour && (EXPLORES[id].kind === 'event' || EXPLORES[id].art === 'event');
/** Whether a chest stands there. A Mimic is one too, until it opens its mouth. */
export const isChest = ({ kind, id, stage }) => kind === 'treasure' || (id === 'mimic' && stage === 'waits');
const article = (name) => `${/^[AEIOU]/.test(name) ? 'an' : 'a'} ${name}`;

/** The heading of a zone, and one line under it. */
export function headOf(here) {
  const { kind, id, name, ground, stage, trouble, champion, detour } = here;
  if (isMystery(here) && stage === 'waits') return { title: 'Something is here', line: 'Press it to see what it is.' };
  if (detour) return { title: EXPLORES[id].name, line: `The detour goes on. ${EXPLORES[id].says}` };
  if (isChest(here) && stage === 'waits') return { title: 'Treasure', line: 'Press the chest to open it.' };
  if (kind === 'combat') return { title: name, line: `${champion ? `The Ace is a champion of ${CHAMPIONS[champion].name}. ` : ''}${trouble ? 'She was looking for trouble, and here it is. ' : ''}Fight in the ${GROUNDS[ground].name}. ${GROUNDS[ground].says}` };
  if (kind === 'treasure') return { title: 'Treasure', line: '' };
  if (kind === 'rest') return { title: 'Rest', line: stage === 'beta' ? '' : 'A campfire, and a moment of peace.' };
  return { title: EXPLORES[id].name, line: EXPLORES[id].says };
}

/** What a zone is, in the plural. */
const PLURAL = { combat: 'fights', explore: 'for exploring', treasure: 'treasure' };
const listed = (loot) => loot.map(({ item, n }) => amount(item, n)).join(' and ');
/** What came of it, line by line. What you found lies beside it as pictures. */
export function linesOf(run) {
  const { here, support, next, zone } = run;
  const result = here.result ?? {};
  const own = {
    lost: () => [`Back to zone ${next}.`],
    skip_ahead: () => [`On to zone ${next}. Zone ${zone + 1} is behind you.`],
    left_supplies: () => [`${result.cards === 1 ? 'One treasure' : `${result.cards} treasures`}, all yours.`],
    lost_in_woods: () => [`${nameOf(result.gone)} is gone for the rest of this run.${!PET_IDS.includes(result.gone) ? '' : ' It finds its way home before the next cycle.'}`],
    rest_and_relax: () => [`Everyone gets ${pct(result.healed)} of their full health back.`],
    wandering_buddy: () => [`${article(nameOf(result.joined))[0].toUpperCase()}${article(nameOf(result.joined)).slice(1)} joins your army.`],
    immunity_plant: () => (result.warded ? [`${nameOf(result.warded)} is free of Poison and Toxic, and immune to both now.`] : []),
    sigil_dust: () => (result.left ? ['You leave it alone.'] : []),
    goon_squad: () => ['Honk! They stand where they like, and you cannot move them.'],
    rams_blessing: () => [], poison_resistant: () => [],
    abnormality: () => [`Zone ${next} is one of level 4.`],
    detour: () => ['It takes you past something that grows there, once at least and four times at most.'],
    doubling_season: () => [...(result.loot.length ? ['That is what you have twice as much of now.'] : ['Nothing doubled.']), ...(result.taken.length ? [`Gone: ${listed(result.taken)}.`] : ['And nothing is gone.'])],
    disaster: () => [result.taken.length ? `Gone: ${listed(result.taken)}.` : 'Luckily you had not found anything yet.'],
    secret_spring: () => [`${nameOf(result.bathed)} has all its health back, and no more debuffs.`],
    poachers: () => (result.left ? ['You walk on. Something rattles its cage behind you.'] : []),
    merchant_two: () => (result.left ? ['Maybe next time.'] : ['He shakes your hand, and packs up.']),
    merchant: () => (result.isGift ? ['You have nothing he deals in. He feels for you, and gives you something.'] : result.left ? ['Maybe next time.'] : ['He shakes your hand, and packs up.']),
    fishing_hole: () => [`${result.fished} fish came, and you caught ${result.loot.reduce((n, one) => n + one.n, 0) || 'none'}.`],
  }[here.id];
  const { detour } = here;
  return [
    ...(result.isEmpty ? ['The curse! The chest is empty.'] : []),
    ...(result.won ? [`${result.exp} EXP${SUPPORTS[support].exp ? `, 1 of it thanks to ${SUPPORTS[support].name}` : ''}.`] : []),
    ...(result.joined && result.tamed ? [`The cage opens. ${article(TAMES[result.tamed.id].name)[0].toUpperCase()}${article(TAMES[result.tamed.id].name).slice(1)} comes out, and joins you for the rest of this run.`] : []),
    ...(result.tamed ? [`${result.joined ? '' : `${TAMES[result.tamed.id].name} runs off. `} ${result.tamed.rolls.length > 1 ? `${SUPPORTS[support].name} rolls ${result.tamed.rolls.join(' and ')}, and the higher counts: ` : ''}${result.tamed.to - result.tamed.from} ${result.tamed.to - result.tamed.from === 1 ? 'point' : 'points'} towards taming it.`] : []),
    ...(result.locked ? [`The next two zones are ${PLURAL[result.locked]}.`] : []),
    ...(result.emblem ? [`${EMBLEMS[result.emblem].name}: ${EMBLEMS[result.emblem].says}`] : []),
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
  const { heal, wash, gifts, charge, foresee } = THINGS[used].does;
  if (foresee) return 'The colours of the path show what comes.';
  const said = [heal && `gets ${pct(heal)} of full health back`, wash && 'is cleansed', charge && `gains ${charge} charge`, gifts && `has ${Object.entries(gifts).map(([key, amount_]) => `${amount_ > 1 ? `${amount_} ` : ''}${STATUSES[key].label}`).join(' and ')}`].filter(Boolean).join(', ');
  return THINGS[used].on === 'foe' ? `The enemy ${said}.` : who ? `${who} ${said}.` : `Everyone ${said}.`;
}
export { amount, listed };
