/**
 * The five heroes, in the order the owner wants them in, with Remielle in the place of Virgil (30 December 2026). Only those that are `ready` have a card in the Squad Battler, and can go (the owner, 29 December 2026). `level` is where they
 * stand in the Swamp, and that is the level they fight at. Remielle is not in the Swamp, so she has none yet. `wings` is how far the sides of a wide picture
 * may lie over whoever is next, as a share of its height.
 */
const hero = (id, name, level, art, { ready = false, wings = 0 } = {}) => ({ id, name, level, art, ready, wings });
export const HEROES = {
  marinska: hero('marinska', 'Marinska', 4, '/images/adventure/heroes/marinska.webp', { wings: 0.14 }),
  garou: hero('garou', 'Garou', 5, '/images/heroes/garou.webp', { ready: true }),
  renekton: hero('renekton', 'Renekton', 5, '/images/adventure/heroes/crocagator.webp', { wings: 0.14 }),
  shiva: hero('shiva', 'Shiva', 5, '/images/heroes/shiva.webp', { ready: true }),
  remielle: hero('remielle', 'Remielle', null, '/images/heroes/remielle.webp'),
};
export const HERO_IDS = Object.keys(HEROES);
export const READY = HERO_IDS.filter((id) => HEROES[id].ready);
/** EXP for the next level, always as much: the friend's notes of 29 December 2026. */
export const LEVEL_COST = 50;
