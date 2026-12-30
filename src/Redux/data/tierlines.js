/** Where each tier begins, and its colour: as on the Squad Battler's own tier list (TIERS in src/SquadBattler/ui/TierScreen.jsx), or the marks would not compare. A test holds them next to each other. */
export const TIERS = [
  { name: 'S', from: 9, colour: '#f2b632' },
  { name: 'A', from: 7, colour: '#e8793a' },
  { name: 'B', from: 5, colour: '#35a596' },
  { name: 'C', from: 4, colour: '#5f8fd0' },
  { name: 'D', from: 0, colour: '#9a8766' },
];
export const tierOf = (power) => TIERS.find(({ from }) => power >= from) ?? TIERS.at(-1);
