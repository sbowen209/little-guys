/** Where pictures are, and how the army and what waits for it look to the parts of the Squad Battler that draw them. */
import { assetUrl } from '../../utils/assets.js';
import { arenaFor } from '../../SquadBattler/ui/layout.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { footprint } from '../../SquadBattler/rules/grid.js';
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

/** Where the chests of a zone stand, all of them as large as the first (the friend, 31 December 2026): the first one in the middle, and the others in the corners. */
const CHEST_CELLS = [5, 7, 3, 9, 1];
export const chestAt = (arena, nth = 1) => arena.centre(1, CHEST_CELLS[(nth - 1) % CHEST_CELLS.length]);

/** Whoever is a person is measured by Shiva, next to whom they stand: this is how tall she is in the middle of your front, on any screen (the owner). 158 is a unit of size 1, see FightUnit.jsx. */
export const asShiva = (arena) => { const { scale, tallest } = arena.centre(0, 8); return Math.min(158 * unitDef('shiva').size, tallest / scale); };

/** One of yours, as the fight screen has them. `gifts` are what it will begin the next fight with. */
export const shownMember = (one, gifts = {}) => ({
  uid: `a-${one.id}`, id: one.id, side: 0, cell: one.ended ?? one.cell, hp: healthOf(one), maxHp: fullOf(one), firstHp: firstOf(one), shield: one.shield ?? 0, charge: one.charge, alive: one.alive, ready: false, odds: 0, ace: Boolean(one.ace), tallies: {}, swamp: true,
  status: statusOf(one, gifts),
});
/** And whoever waits on the other side. */
export const shownFoe = (foe, against = {}) => {
  const def = unitDef(foe.id);
  const { hp: first } = statsAt(def, foe.level, foe.ace);
  // A champion has more, and so have those Vex hunts and whoever a Viralphage lives in, as in simulate().
  const own = Math.round(first * (foe.champion ? T.CHAMPION_HEALTH : 1) * (foe.boss?.health ?? 1));
  const grown = foe.lift ? Math.round(own * (1 + foe.lift)) : own;
  const hp = grown + (foe.phage ? Math.round(grown * T.PHAGE_HEALTH) : 0);
  return { uid: `b-${foe.cell}`, id: foe.id, side: 1, cell: foe.cell, ...(def.spans && { also: footprint(def.spans, foe.cell)[1] }), hp, maxHp: hp, firstHp: first, ...(foe.phage && { phage: foe.phage }), ...(foe.champion && { champion: foe.champion.type }), shield: 0, charge: def.special?.none ? 0 : 30, alive: true, ready: false, odds: 0, ace: Boolean(foe.ace), tallies: {}, swamp: true, decoy: def.decoy, status: against };
};
/** A Red Herring you have put down for the next fight. */
export const shownHerring = (cell) => ({ uid: `a-herring-${cell}`, id: 'red_herring', side: 0, cell, hp: 1, maxHp: 1, shield: 0, charge: 0, alive: true, ready: false, odds: 0, ace: false, tallies: {}, swamp: true, decoy: true, status: {} });

/** How everybody moves who has a part in it (Army.jsx): he runs over the hero and up to the pot, and the hero goes down. */
export function rushOf(arena, units, bear, hero) {
  const [from, over] = [units.find(({ id }) => id === bear), units.find(({ id }) => id === hero)].map((unit) => unit && arena.unit(unit));
  if (!from || !over) return null;
  const { x, y, scale } = amidThem(arena);
  const to = { x: x - (arena.tall ? 0 : 74 * scale), y: y + (arena.tall ? 60 * scale : 12) };
  return { [bear]: { className: 'is-rushing', style: { '--hx': `${(over.x - from.x).toFixed(0)}px`, '--hy': `${(over.y - from.y).toFixed(0)}px`, '--tx': `${(to.x - from.x).toFixed(0)}px`, '--ty': `${(to.y - from.y).toFixed(0)}px` } }, [hero]: { className: 'is-bowled' } };
}
