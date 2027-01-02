/** Where each tier begins, and its colour, for the one tier list there is (src/Units/ui/Tiers.jsx). */
export const TIERS = [
  { name: 'S', from: 9, colour: '#f2b632' },
  { name: 'A', from: 7, colour: '#e8793a' },
  { name: 'B', from: 5, colour: '#35a596' },
  { name: 'C', from: 4, colour: '#5f8fd0' },
  { name: 'D', from: 0, colour: '#9a8766' },
];
export const tierOf = (power) => TIERS.find(({ from }) => power >= from) ?? TIERS.at(-1);
