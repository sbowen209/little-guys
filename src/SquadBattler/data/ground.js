/**
 * @file data/ground.js
 * @description Home Field Advantage: what the special squares on your side of the board do. Three of
 * your nine are special in every fight, two good and one bad (rules/home.js). The enemy has none.
 *
 * A square works like a passive (passives.js) that belongs to whichever pet stands on it at that moment, with the same
 * hooks. A pet that is moved in a fight leaves it behind. Decoys and minions gain nothing from one.
 *
 *   sort    what it is about. The three squares of a fight are always about three different things
 *   good    whether you want to stand on it
 *   icon, hex   its badge (ui/Badge.jsx)
 *   brief   what it does in a few words, for on the square itself, and `text` in a sentence
 */

/** How much each sort of square adds, and its bad twin takes away. Under a random pet a good one
 * is worth 2 to 3 more wins in 100 fights, and a bad one 2 to 5 fewer (measured on 2026-12-27). */
const POWER = 0.15;
const COVER = 0.15;
const HEALTH = 0.02;
const CHARGE = 8;

const pct = (n) => `${Math.round(n * 1000) / 10}%`;
const ofHealth = (unit, share) => Math.max(1, Math.round(unit.maxHp * share));

export const GROUND = {
  high_ground: {
    name: 'High Ground', sort: 'power', good: true, icon: 'strength', hex: '#16a34a',
    brief: `+${pct(POWER)} damage`, text: `Its attacks do ${pct(POWER)} more damage.`,
    dealt: 1 + POWER,
  },
  hay_bales: {
    name: 'Hay Bales', sort: 'cover', good: true, icon: 'shield', hex: '#2f7fd0',
    brief: `−${pct(COVER)} damage taken`, text: `Attacks on it do ${pct(COVER)} less damage.`,
    taken: 1 - COVER,
  },
  clover: {
    name: 'Clover', sort: 'health', good: true, icon: 'lifebloom', hex: '#e0559c',
    brief: `+${pct(HEALTH)} health a round`, text: `Heals ${pct(HEALTH)} of its full health at the end of every round.`,
    onRoundEnd: ({ self, battle }) => battle.heal(self, ofHealth(self, HEALTH), self),
  },
  spring: {
    name: 'Spring', sort: 'charge', good: true, icon: 'energized', hex: '#0891b2',
    brief: `+${CHARGE} charge a round`, text: `Gains ${CHARGE} special charge at the end of every round.`,
    onRoundEnd: ({ self, battle }) => { if (!self.status.tantrum) battle.addCharge(self, CHARGE, { show: true }); },
  },
  soft_sand: {
    name: 'Soft Sand', sort: 'power', good: false, icon: 'weaken', hex: '#c2563f',
    brief: `−${pct(POWER)} damage`, text: `Its attacks do ${pct(POWER)} less damage.`,
    dealt: 1 - POWER,
  },
  open_ground: {
    name: 'Open Ground', sort: 'cover', good: false, icon: 'vulnerable', hex: '#dc2626',
    brief: `+${pct(COVER)} damage taken`, text: `Attacks on it do ${pct(COVER)} more damage.`,
    taken: 1 + COVER,
  },
  brambles: {
    name: 'Brambles', sort: 'health', good: false, icon: 'quills', hex: '#a03030',
    brief: `−${pct(HEALTH)} health a round`, text: `Loses ${pct(HEALTH)} of its full health at the end of every round.`,
    onRoundEnd: ({ self, battle }) => battle.flatDamage(self, ofHealth(self, HEALTH), null),
  },
  dry_well: {
    name: 'Dry Well', sort: 'charge', good: false, icon: 'shunt', hex: '#b0602a',
    brief: `−${CHARGE} charge a round`, text: `Loses ${CHARGE} special charge at the end of every round.`,
    onRoundEnd: ({ self, battle }) => { if (self.charge >= 1) { battle.addCharge(self, -CHARGE); battle.mark(self, 'drained'); } },
  },
};
