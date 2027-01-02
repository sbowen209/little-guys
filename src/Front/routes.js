/**
 * @file routes.js
 * @description Every game and every shared place, as links. Back works, a refresh stays where you were, and a page can be shared.
 * The pages inside Pet Battling and Mount Racing are in their own routes.js, and so are the tier list and the unit guide (src/Units). They begin with the words below.
 *
 * Every page has one home, and the way back leads there (the owner, 2 January 2027: the menus were "very unclear and sometimes redundant").
 */
import { isUnits } from '../Units/routes.js';

export const LINKS = {
  adventure: '#adventure', pets: '#squad-battler', racing: '#racing', gil: '#gil',
  farm: '#farm', tiers: '#tiers', units: '#units', records: '#records',
  oldSwamp: '#first-swamp', oldPets: '#first-pet-battler',
};
/** Gil's own pages. */
export const GIL = { play: LINKS.gil, schools: '#gil-schools', allies: '#gil-allies' };
export const gilPageOf = (hash) => Object.keys(GIL).find((page) => GIL[page] === hash) ?? 'play';

/** Where you are in Dark Stalkers between two runs (src/Redux/ui/Lobby.jsx), as links. The first word is where a page belongs. */
export const PLACES = {
  who: LINKS.adventure, battle: '#adventure-battle', farm: LINKS.farm,
  loot: '#farm-store', sigils: '#farm-sigils', upgrades: '#farm-upgrades', levels: '#farm-levels', pets: '#farm-taming', pond: '#farm-pond', fish: '#farm-fish',
  past: '#records-cycles', records: '#records-runs',
};
/** Where a free battle is fought: each game has its own rules and its own creatures. */
export const GROUNDS = { coliseum: '#squad-battler-build', swamp: PLACES.battle };

/** Addresses from before, and where they lead now. Somebody may have kept a link. */
const OLD = {
  '#redux': LINKS.adventure, '#swamp-battle': PLACES.battle, '#runes': PLACES.sigils, '#farm-runes': PLACES.sigils,
  '#codex': LINKS.tiers, '#codex-swamp': '#tiers-swamp', '#squad-battler-tiers': LINKS.tiers, '#squad-battler-units': LINKS.units,
};
export const nowAt = (hash) => OLD[hash] ?? hash;

export const placeOf = (hash) => Object.keys(PLACES).find((at) => PLACES[at] === nowAt(hash)) ?? 'who';
/** Which place for all games a page of these belongs to: 'farm', 'records', or none. */
export const partOf = (at) => ['farm', 'records'].find((part) => PLACES[at]?.startsWith(LINKS[part]));
/** Where the way back leads. */
export const parentOf = (at) => LINKS[partOf(at) ?? 'adventure'];

const SHELLS = { [LINKS.records]: 'records', [LINKS.oldSwamp]: 'oldSwamp', [LINKS.oldPets]: 'oldPets' };
/** What is on screen at this address. Whatever nobody knows is the front page. */
export function shellOf(address) {
  const hash = nowAt(address);
  if (SHELLS[hash]) return SHELLS[hash];
  if (isUnits(hash)) return 'units';
  if (Object.values(PLACES).includes(hash)) return 'redux';
  if (Object.values(GIL).includes(hash)) return 'gil';
  return hash.startsWith(LINKS.pets) ? 'pets' : hash.startsWith(LINKS.racing) ? 'racing' : 'front';
}
