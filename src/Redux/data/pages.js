/** What there is at The Farm (ui/Title.jsx): a name for each page with what is on it, and how they stand together. */
export const PAGES = {
  loot: ['Everything home', 'Treasure, sigils and things'],
  upgrades: ['Upgrades', 'For each support'],
  runes: ['Runes', 'Owned, and what to make'],
  levels: ['EXP and levels', 'How far everybody is'],
  pets: ['Taming', 'Who is half tamed'],
  tiers: ['Tiers and units', 'How strong everybody is'],
  past: ['Past cycles', 'Every run so far'],
  records: ['Records', 'Damage, bosses and KOs'],
  fish: ['Fishing log', 'Caught and perfected'],
};
/** The Farm on the page of this game alone. */
export const FARM = { 'What we have': ['loot', 'upgrades', 'runes'], 'Heroes and pets': ['levels', 'pets', 'tiers'], 'What we did': ['past', 'records', 'fish'] };
/** The Farm where it belongs to all games (the owner, 1 January 2027): all it ever had, and the pond and the stable too, which is in Mount Racing. */
export const HUB_FARM = { 'Who lives here': ['levels', 'pets', 'tiers'], 'What we have': ['loot', 'upgrades', 'runes'], 'What we did': ['past', 'records', 'fish'], 'And outside': ['pond', 'stable'] };
export const ELSEWHERE = { stable: ['Mounts', 'The stable', '#racing-stable'], pond: ['Go fishing', 'To practise, or for real'] };
