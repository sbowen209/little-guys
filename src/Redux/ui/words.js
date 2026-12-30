/** What the zones say, in words. Pure, so tests can hold them against the rules. */
import { ITEMS, amount } from '../../Adventure/data/items.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { STATUSES } from '../../SquadBattler/data/statuses.js';
import { BUDDIES, EXPLORES, TAMES } from '../data/finds.js';
import { GROUNDS } from '../data/teams.js';
import { SUPPORTS, THINGS } from '../data/things.js';

export const nameOf = (id) => unitDef(id).name;
export const pct = (share) => `${Math.round(share * 100)}%`;
const article = (name) => `${/^[AEIOU]/.test(name) ? 'an' : 'a'} ${name}`;

/** The heading of a zone, and one line under it. */
export function headOf({ kind, id, name, ground, stage, trouble }) {
  if (kind === 'combat') return { title: name, line: `${trouble ? 'She was looking for trouble, and here it is. ' : ''}Fight in the ${GROUNDS[ground].name}. ${GROUNDS[ground].says}` };
  if (kind === 'treasure') return { title: 'Treasure', line: '' };
  if (kind === 'rest') return { title: 'Rest', line: stage === 'beta' ? '' : 'A campfire, and a moment of peace.' };
  return { title: EXPLORES[id].name, line: EXPLORES[id].says };
}

const listed = (loot) => loot.map(({ item, n }) => amount(item, n)).join(' and ');
/** What came of it, line by line. What you found lies beside it as pictures. */
export function linesOf(run) {
  const { here, support, next, zone } = run;
  const result = here.result ?? {};
  const own = {
    lost: () => [`Back to zone ${next}.`],
    skip_ahead: () => [`On to zone ${next}. Zone ${zone + 1} is behind you.`],
    left_supplies: () => [`${result.cards === 1 ? 'One treasure' : `${result.cards} treasures`}, all yours.`],
    lost_in_woods: () => [`${nameOf(result.gone)} is gone for the rest of this run.${BUDDIES.includes(result.gone) ? '' : ' It finds its way home before the next cycle.'}`],
    rest_and_relax: () => [`Everyone gets ${pct(result.healed)} of their full health back.`],
    wandering_buddy: () => [`${article(nameOf(result.joined))[0].toUpperCase()}${article(nameOf(result.joined)).slice(1)} joins your army.`],
    immunity_plant: () => (result.warded ? [`${nameOf(result.warded)} is free of Poison and Toxic, and immune to both now.`] : []),
    sigil_dust: () => (result.left ? ['You leave it alone.'] : []),
    merchant: () => (result.isGift ? ['You have nothing he deals in. He feels for you, and gives you something.'] : result.left ? ['Maybe next time.'] : ['He shakes your hand, and packs up.']),
    fishing_hole: () => [`${result.fished} fish came, and you caught ${result.loot.reduce((n, one) => n + one.n, 0) || 'none'}.`],
  }[here.id];
  return [
    ...(result.isEmpty ? ['The curse! The chest is empty.'] : []),
    ...(result.won ? [`${result.exp} EXP${SUPPORTS[support].exp ? `, 1 of it thanks to ${SUPPORTS[support].name}` : ''}.`] : []),
    ...(result.tamed ? [`${TAMES[result.tamed.id].name} runs off. ${result.tamed.rolls.length > 1 ? `${SUPPORTS[support].name} rolls ${result.tamed.rolls.join(' and ')}, and the higher counts: ` : ''}${result.tamed.to - result.tamed.from} ${result.tamed.to - result.tamed.from === 1 ? 'point' : 'points'} towards taming it.`] : []),
    ...(own?.() ?? []),
    ...(result.thing ? [`${THINGS[result.thing].name}: ${THINGS[result.thing].says}`] : []),
    ...((result.loot ?? []).filter(({ rolls }) => rolls).map(({ item, rolls }) => `${ITEMS[item].many}: ${rolls.join(' and ')}, and ${SUPPORTS[support].name} keeps the higher.`)),
  ];
}

/** What came of using a thing. */
export function usedWords({ used, on, worked, n }) {
  const who = typeof on === 'string' ? nameOf(on) : null;
  if (worked !== undefined) return worked ? 'It takes the bribe, and will skip its first turn.' : 'It is not for sale. The bribe is gone.';
  if (n) return `It starts the fight with ${n} Poison.`;
  const { heal, wash, gifts, charge, foresee } = THINGS[used].does;
  if (foresee) return 'The colours of the path show what comes.';
  const said = [heal && `gets ${pct(heal)} of full health back`, wash && 'is cleansed', charge && `gains ${charge} charge`, gifts && `has ${Object.entries(gifts).map(([key, amount_]) => `${amount_ > 1 ? `${amount_} ` : ''}${STATUSES[key].label}`).join(' and ')}`].filter(Boolean).join(', ');
  return THINGS[used].on === 'foe' ? `The enemy ${said}.` : who ? `${who} ${said}.` : `Everyone ${said}.`;
}
export { amount, listed };
