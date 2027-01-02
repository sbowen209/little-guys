/** What there is at The Farm (ui/Title.jsx): a name for each page with what is on it, and how they stand together. */
export const PAGES = {
  loot: ['Everything home', 'Treasure, food and plants'],
  upgrades: ['Upgrades', 'For each support'],
  sigils: ['Sigils', 'Ours, and what they make'],
  levels: ['EXP and levels', 'How far everybody is'],
  pets: ['Taming', 'Who is half tamed'],
  past: ['Past cycles', 'Every run so far'],
  records: ['Best of all runs', 'Damage, bosses and KOs'],
  fish: ['Fishing log', 'Caught and perfected'],
};
/** The Farm on the page of this game alone, which has no Records next to it. */
export const FARM = { 'What we have': ['loot', 'sigils', 'upgrades'], 'Heroes and pets': ['levels', 'pets'], 'What we did': ['past', 'records', 'fish'] };
/** The Farm where it belongs to all games: who lives there, what is in store, and the water. What was done is in Records, and how strong everybody is on the tier list, so neither is here as well (the owner, 2 January 2027). */
export const HUB_FARM = { 'Who lives here': ['levels', 'pets', 'stable'], 'What we have': ['loot', 'sigils', 'upgrades'], 'At the water': ['pond', 'fish'] };
export const ELSEWHERE = { stable: ['Mounts', 'In Mount Racing', '#racing-stable'], pond: ['Go fishing', 'To practise, or for real'] };
