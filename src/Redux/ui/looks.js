/** Where pictures are, and how the army and what waits for it look to the parts of the Squad Battler that draw them. */
import { assetUrl } from '../../utils/assets.js';
import { arenaFor } from '../../SquadBattler/ui/layout.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { statsAt } from '../../SquadBattler/rules/levels.js';
import { firstOf, fullOf, healthOf, statusOf } from '../rules/army.js';
import { GROUNDS } from '../data/teams.js';
import { TUNING as T } from '../../SquadBattler/rules/tuning.js';

export const picture = (path) => assetUrl(path);
export const thing = (name) => assetUrl(`/images/redux/${name}.webp`);
export const backOf = (ground) => assetUrl(`/images/adventure/world/fight-${GROUNDS[ground ?? 'poison'].back}.webp`);

/** The bars of a fight, and of everything between fights, take the same room, so nobody jumps when a fight begins. Measured in fight.css. */
const room = (width, height) => {
  if (width <= 600 && height >= width) return { top: 152, bottom: 170 };
  if (width < 1200 && width / height <= 1.5) return { top: 112, bottom: 138 };
  if (height < 520) return { top: 84, bottom: 62 };
  if (width < 1200 || height < 640) return { top: 108, bottom: 88 };
  const zoom = Math.max(0.8, Math.min(width / 1600, height / 900));
  return { top: 134 * zoom, bottom: 112 * zoom };
};
export const swampArena = (screen) => { const { top, bottom } = room(screen.width, screen.height); return arenaFor({ ...screen, top, bottom }); };

/** The centre of the enemy's grid: where a camp is, and whatever else is nobody to fight (the owner, 29 December 2026). */
export const amidThem = (arena) => arena.centre(1, 5);

/** One of yours, as the fight screen has them. `gifts` are what it will begin the next fight with. */
export const shownMember = (one, gifts = {}) => ({
  uid: `a-${one.id}`, id: one.id, side: 0, cell: one.ended ?? one.cell, hp: healthOf(one), maxHp: fullOf(one), firstHp: firstOf(one), shield: one.shield ?? 0, charge: one.charge, alive: one.alive, ready: false, odds: 0, ace: Boolean(one.ace), tallies: {}, swamp: true,
  status: statusOf(one, gifts),
});
/** And whoever waits on the other side. */
export const shownFoe = (foe, against = {}) => {
  const def = unitDef(foe.id);
  const { hp: first } = statsAt(def, foe.level, foe.ace);
  // A champion has more, and so has whoever a Viralphage lives in, as in simulate().
  const own = foe.champion ? Math.round(first * T.CHAMPION_HEALTH) : first;
  const hp = own + (foe.phage ? Math.round(own * T.PHAGE_HEALTH) : 0);
  return { uid: `b-${foe.cell}`, id: foe.id, side: 1, cell: foe.cell, hp, maxHp: hp, firstHp: first, ...(foe.phage && { phage: foe.phage }), ...(foe.champion && { champion: foe.champion.type }), shield: 0, charge: def.special?.none ? 0 : 30, alive: true, ready: false, odds: 0, ace: Boolean(foe.ace), tallies: {}, swamp: true, decoy: def.decoy, status: against };
};
/** A Red Herring you have put down for the next fight. */
export const shownHerring = (cell) => ({ uid: `a-herring-${cell}`, id: 'red_herring', side: 0, cell, hp: 1, maxHp: 1, shield: 0, charge: 0, alive: true, ready: false, odds: 0, ace: false, tallies: {}, swamp: true, decoy: true, status: {} });
