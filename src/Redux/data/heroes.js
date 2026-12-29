/**
 * The five heroes. Only those that are `ready` have a card in the Squad Battler, and can go (the owner, 29 December 2026). `level` is where they
 * stand in the Swamp, and that is the level they fight at.
 */
const hero = (id, name, level, art, ready = false) => ({ id, name, level, art, ready });
export const HEROES = {
  virgil: hero('virgil', 'Virgil', 9, '/images/adventure/heroes/gil.webp'),
  shiva: hero('shiva', 'Shiva', 5, '/images/heroes/shiva.webp', true),
  renekton: hero('renekton', 'Renekton', 5, '/images/adventure/heroes/crocagator.webp'),
  marinska: hero('marinska', 'Marinska', 4, '/images/adventure/heroes/marinska.webp'),
  garou: hero('garou', 'Garou', 5, '/images/heroes/garou.webp', true),
};
export const HERO_IDS = Object.keys(HEROES);
export const READY = HERO_IDS.filter((id) => HEROES[id].ready);
/** EXP for the next level, always as much: the friend's notes of 29 December 2026. */
export const LEVEL_COST = 50;
