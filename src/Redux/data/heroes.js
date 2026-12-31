/**
 * The five heroes, in the order the owner wants them in, with Remielle in the place of Virgil (30 December 2026). Their cards are in the Squad Battler
 * (src/SquadBattler/data/heroes.js), and all five can go since the same day. `level` is where they stand in the Swamp, and that is the level they fight at.
 * Remielle is not in the Swamp: that she is level 5, like most of them, is ours. `stands` is the cell they begin in, and `wings` how far the sides of a
 * wide picture may lie over whoever is next, as a share of its height.
 */
const hero = (id, name, level, { ready = true, stands = 8, wings = 0, trouble = false } = {}) => ({ id, name, level, art: `/images/heroes/${id}.webp`, ready, stands, wings, trouble });
export const HEROES = {
  // Only in the backline she is in the air.
  marinska: hero('marinska', 'Marinska', 4, { stands: 2, wings: 0.14 }),
  garou: hero('garou', 'Garou', 5),
  renekton: hero('renekton', 'Renekton', 5, { wings: 0.14 }),
  shiva: hero('shiva', 'Shiva', 5, { trouble: true }),
  remielle: hero('remielle', 'Remielle', 5),
};
export const HERO_IDS = Object.keys(HEROES);
export const READY = HERO_IDS.filter((id) => HEROES[id].ready);
/** EXP for the next level, always as much: 100 for a hero and 50 for a pet (the friend, 30 December 2026). */
export const LEVEL_COST = 100;
export const PET_COST = 50;
/** How they stand together on the home screen, from left to right (the owner's picture, with Remielle in the place of the rabbit). */
export const LINEUP = ['remielle', 'renekton', 'marinska', 'garou', 'shiva'];
