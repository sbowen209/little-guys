/** How a mount's picture is drawn. */

import { assetUrl } from '../../utils/assets.js';
import { ALONE, lookOf } from '../data/mounts.js';
import { artFor } from '../../SquadBattler/ui/art.js';
import { TALL_AS } from './course.js';

/** `alone` is without its rider, if it has one. */
const pictureOf = (look, alone) => (alone && ALONE[look]) || lookOf(look);
/** `shown` is about how large it is on screen, in CSS pixels. Most are small, and get a small picture. */
export const artOf = (look, shown = 96, alone = false) => assetUrl(artFor(pictureOf(look, alone).art, shown));
/** Fetches the pictures of a race before it starts, about as large as it will show them, so nobody comes to the line late. */
export const fetchArt = (looks) => {
  const scale = Math.min(window.innerWidth / 1480, window.innerHeight / 860, 1.4);
  for (const look of looks) new Image().src = artOf(look, heightOf(look) * Math.max(0.5, scale) * 1.15);
};
/** 1 when the picture itself looks right, -1 when it looks left. */
export const drawnFacing = (look, alone = false) => (pictureOf(look, alone).faces === 'right' ? 1 : -1);

/** Some pictures hold a rider, or a long neck, and need more height to look the right size. */
const HEIGHTS = { 'buoffolaunt.plum': 1.13, 'mudsdale.fudgedale': 1.13, 'bolt_bison.beefcake': 1.15, goraffe: 1.13, perseus: 1.12, harehorse: 1.08, tauros: 1.02, 'tauros.college': 1.02, tunnel_viper: 0.96, warhog: 0.96 };
export const heightOf = (look, alone = false) => TALL_AS * ((alone && ALONE[look] ? 1 : HEIGHTS[look]) ?? 1);
