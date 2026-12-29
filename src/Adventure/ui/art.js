/** Where the pictures are, and how large each enemy stands. They are made by tools/small_art.py. */

import { assetUrl } from '../../utils/assets.js';

const at = (path) => assetUrl(`images/adventure/${path}.webp`);

export const badgeArt = (id) => at(`badges/${id}`);
export const itemArt = (id) => at(`items/${id}`);
export const folkArt = (id) => at(`folk/${id}`);
/** An enemy by the name of its picture. */
export const tokenArt = (id) => at(`enemies/${id}`);
export const heroArt = (id) => at(`heroes/${id}`);
export const kitArt = (id) => at(`kit/${id}`);
/** Bush, treasure map, chest, skulls and camp, made by tools/show_art.py. */
export const showArt = (id) => at(`show/${id}`);
/** All enemies on one sheet, small. */
export const TINY = at('world/tokens');
export const smallZoneArt = (id) => at(`zones/small/${id}`);

const SOURCES = { badge: badgeArt, item: itemArt, folk: folkArt, show: showArt, enemy: (id) => ENEMIES[id]?.src ?? tokenArt(id) };
/** A picture as the pages name it: [badge, item, folk, show or enemy, which one]. An enemy goes by its name or by its picture. */
export const pictureUrl = ([where, id]) => SOURCES[where](id);

/** Heroes look to the right, and enemies to the left. These pictures do not. */
export const TURNED = ['crocagator'];
/** Wings and tails need more room, so that everyone is about as tall. */
const WIDE = { marinska: 1.32, crocagator: 1.24 };
export const wideOf = (hero) => WIDE[hero];

/** The measure of each picture, so that nothing has to wait for it to load. */
const SIZE = {
  mimic: [534, 640],
  bog_bug: [545, 575], bramble_hound: [560, 640], bramble_terrorhound: [625, 640], bramble_thrasher: [517, 453], chaos_entropy: [720, 489], corpse_flower: [431, 352], corpsepile_flower: [549, 456], devastation_strand: [284, 332], entropy_elemental: [703, 640], hydra: [498, 640], kalvadi_raider: [395, 640], mantis: [514, 535], minor_entropy: [720, 438], mire_man: [566, 640], plaguespreader: [592, 473], poacher: [550, 640], sars_strand: [372, 442], scourge_strand: [273, 260], veggiesaur: [349, 282], viralmander: [704, 640],
};
/** `tall` is a share of the height of the view, in %. */
const enemy = (art, tall, turned = false) => ({ src: at(`enemies/${art}`), token: art, wide: SIZE[art][0], high: SIZE[art][1], tall, turned });
const ENEMIES = {
  'Bog Bug': enemy('bog_bug', 48),
  'Bramble Hound': enemy('bramble_hound', 50, true),
  'Corpse Flower': enemy('corpse_flower', 40),
  'Minor Entropy': enemy('minor_entropy', 34),
  'Kalvadi Raider': enemy('kalvadi_raider', 62),
  Poacher: enemy('poacher', 58),
  'Venom Spitter': enemy('hydra', 52, true),
  'Toxic Hydra': enemy('hydra', 60, true),
  'Mire Man': enemy('mire_man', 62),
  'Mire Mantis': enemy('mantis', 56),
  'Swamp Mantis': enemy('mantis', 64),
  'Bramble Thrasher': enemy('bramble_thrasher', 52),
  Viralmander: enemy('viralmander', 52),
  'Sars Strand Viralphage': enemy('sars_strand', 46),
  'Scourge Strand Viralphage': enemy('scourge_strand', 44),
  'Devastation Strand Viralphage': enemy('devastation_strand', 50),
  'Plaguespreader Viralphage': enemy('plaguespreader', 48),
  'Bramble Terrorhound': enemy('bramble_terrorhound', 58),
  'Entropy Elemental': enemy('entropy_elemental', 62),
  'Chaos Entropy Elemental': enemy('chaos_entropy', 60),
  'Corpsepile Flower': enemy('corpsepile_flower', 50),
  'Veggiesaur Female': enemy('veggiesaur', 52),
  // The badge brings this one: see data/badges.js.
  Mimic: enemy('mimic', 52),
};
export const enemyArt = (name) => ENEMIES[name];
/** These hang in the air. Everyone else stands and breathes. */
const FLOATS = ['bog_bug', 'mantis', 'sars_strand', 'scourge_strand', 'devastation_strand', 'plaguespreader'];
export const floats = (name) => FLOATS.some((art) => ENEMIES[name].src.includes(`/${art}.`));
export const ENEMY_NAMES = Object.keys(ENEMIES);

/** Asks for pictures before they are needed. */
export const fetchArt = (...urls) => { for (const url of urls) new Image().src = url; };
