/**
 * @file routes.js
 * @description Every game and every shared place, as links. Back works, a refresh stays where you were, and a page can be shared.
 * The pages inside Pet Battling and Mount Racing are in their own routes.js, and begin with the words below.
 */

export const LINKS = {
  adventure: '#adventure', pets: '#squad-battler', racing: '#racing', gil: '#gil',
  farm: '#farm', codex: '#codex', records: '#records',
  oldSwamp: '#first-swamp', oldPets: '#first-pet-battler',
};

/** Where you are in Dark Stalkers between two runs (src/Redux/ui/Lobby.jsx), as links. */
export const PLACES = {
  who: LINKS.adventure, farm: LINKS.farm,
  loot: '#farm-store', upgrades: '#farm-upgrades', runes: '#farm-runes', levels: '#farm-levels', pets: '#farm-taming', pond: '#farm-pond', fish: '#farm-fish',
  tiers: '#codex-swamp', past: '#records-cycles', records: '#records-runs', battle: '#swamp-battle',
};
/** These are on more than one list, and the way back leads to the one you came from. */
const LISTS = [LINKS.farm, LINKS.codex, LINKS.records];
const SHARED = { tiers: LINKS.codex, past: LINKS.records, records: LINKS.records, fish: LINKS.farm };
let list = null;
/** Hears about every address you come to (App.jsx). */
export const passBy = (hash) => { if (LISTS.includes(hash)) list = hash; };
/** Where the way back from each of them leads. */
export const parentOf = (at) => (at === 'battle' ? '#squad-battler-build' : SHARED[at] ? list ?? SHARED[at] : LINKS.farm);
/** Addresses from before there was one front page. */
const OLD = { '#redux': 'who', '#runes': 'runes' };
export const placeOf = (hash) => OLD[hash] ?? Object.keys(PLACES).find((at) => PLACES[at] === hash) ?? 'who';

const SHELLS = { [LINKS.gil]: 'gil', [LINKS.codex]: 'codex', [LINKS.records]: 'records', [LINKS.oldSwamp]: 'oldSwamp', [LINKS.oldPets]: 'oldPets' };
/** What is on screen at this address. Whatever nobody knows is the front page. */
export function shellOf(hash) {
  if (SHELLS[hash]) return SHELLS[hash];
  if (OLD[hash] || Object.values(PLACES).includes(hash)) return 'redux';
  return hash.startsWith(LINKS.pets) ? 'pets' : hash.startsWith(LINKS.racing) ? 'racing' : 'front';
}
