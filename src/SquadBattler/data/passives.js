/**
 * @file data/passives.js
 * @description What makes each unit itself. The simulator never names a unit; it
 * calls these hooks. `battle` is the API at the bottom of rules/simulate.js.
 *
 *   burnPower      number           multiplies the damage of burns this unit causes
 *   chargeRate     ({ self, battle })                 -> multiplier on charge gained
 *   dealt          ({ self, target, battle })         -> multiplier on damage dealt
 *   taken          ({ self, attacker, battle })       -> multiplier on damage taken
 *   onHit          ({ self, target, main, battle })   after a hit that leaves an enemy standing; main = it was the target
 *   onAttackDone   ({ self, target, battle })         after the whole action, target still standing
 *   onRoundStart   ({ self, battle })
 *   onRoundEnd     ({ self, battle })
 *   onKO           ({ self, killer, battle })         this unit was knocked out
 *   badge          ({ self, allies })                 -> true while the bonus is active (for the UI)
 */

import { areAdjacent } from '../rules/grid.js';

const LAST_LEGS_MAX = 1;
const BOND_GUARD = 0.75;
const BOND_CHARGE = 1.25;
const BOND_POWER = 14;
const TERRAIN_POISON = 1;
const BURST_PER_STACK = 7;
const REGEN = 12;
const BODYGUARD = 0.55;
const ENRAGE = 1.35;

const partnerOf = (self, allies) =>
  allies.find((ally) => ally !== self && ally.alive !== false && ally.passive === 'lovey_dovey' && areAdjacent(ally.cell, self.cell));

const guardsOf = (self, allies) =>
  allies.filter((ally) => ally !== self && ally.alive !== false && areAdjacent(ally.cell, self.cell));

export const PASSIVES = {
  hell_flames: {
    name: 'Hell Flames',
    text: 'Fluffy\'s burns hurt twice as much as anyone else\'s.',
    burnPower: 2,
  },

  bully: {
    name: 'Bully and Finisher',
    text: '35% more damage to enemies above 85% health, and to enemies below 35%.',
    dealt: ({ target }) => {
      const share = target.hp / target.maxHp;
      return share > 0.85 || share < 0.35 ? 1.35 : 1;
    },
  },

  lovey_dovey: {
    name: 'Lovey Dovey',
    text: 'While Lovey and Dovey stand in adjacent cells: both take 25% less damage from hits, both charge 25% faster, and when one attacks the other throws a bubble too.',
    bond: true,
    chargeRate: ({ self, battle }) => (partnerOf(self, battle.alliesOf(self)) ? BOND_CHARGE : 1),
    taken: ({ self, battle }) => (partnerOf(self, battle.alliesOf(self)) ? BOND_GUARD : 1),
    onAttackDone: ({ self, target, battle }) => {
      const partner = partnerOf(self, battle.alliesOf(self));
      if (!partner || battle.isStunned(partner)) return;
      battle.assist(partner, target, {
        name: 'Together', type: partner.attackType, power: BOND_POWER, vfx: 'orb', tint: partner.def_.moves.back.tint,
      });
    },
    badge: ({ self, allies }) => Boolean(partnerOf(self, allies)),
  },

  last_legs: {
    name: 'Last Legs',
    text: 'The closer to being knocked out, the harder it hits, up to double damage. Stuns whoever knocks it out.',
    dealt: ({ self }) => 1 + LAST_LEGS_MAX * (1 - self.hp / self.maxHp),
    onKO: ({ self, killer, battle }) => {
      if (!killer || !killer.alive) return;
      battle.effect(self, 'Last Bite', () => battle.inflict(self, killer, { status: 'stun' }), [killer.cell], killer.side);
    },
    badge: ({ self }) => self.hp < self.maxHp / 2,
  },

  open_wounds: {
    name: 'Open Wounds',
    text: 'Celery\'s hits leave Cuts. Every Cut makes all later hits on that enemy hurt 12% more, whoever lands them.',
  },

  first_impression: {
    name: 'First Impression',
    text: 'The first time Peanut targets each enemy, that enemy is stunned.',
    onHit: ({ self, target, main, battle }) => {
      if (!main) return;
      self.memo.met ??= new Set();
      if (self.memo.met.has(target.uid)) return;
      self.memo.met.add(target.uid);
      battle.inflict(self, target, { status: 'stun' });
    },
  },

  toxic_terrain: {
    name: 'Toxic Terrain',
    text: `Every round starts with 1 Poison on every enemy. Charges 50% faster. When Syrup is knocked out, all Poison on the enemy squad bursts for ${BURST_PER_STACK} damage a stack.`,
    chargeRate: () => 1.5,
    onRoundStart: ({ self, battle }) => {
      const foes = battle.foesOf(self);
      battle.effect(self, 'Toxic Terrain', () => {
        for (const foe of foes) battle.inflict(self, foe, { status: 'poison', amount: TERRAIN_POISON });
      }, foes.map((f) => f.cell), 1 - self.side, { quick: true });
    },
    onKO: ({ self, battle }) => {
      const poisoned = battle.foesOf(self).filter((foe) => foe.status.poison);
      if (!poisoned.length) return;
      battle.effect(self, 'Septic Burst', () => {
        for (const foe of poisoned) {
          const stacks = foe.status.poison.amount;
          delete foe.status.poison;
          battle.flatDamage(foe, stacks * BURST_PER_STACK, self, 'poison');
        }
      }, poisoned.map((f) => f.cell), 1 - self.side);
    },
  },

  mire_regen: {
    name: 'Mire Regrowth',
    text: `Heals ${REGEN} at the end of every round.`,
    onRoundEnd: ({ self, battle }) => battle.heal(self, REGEN, self),
  },

  warlord: {
    name: 'Warlord',
    text: 'Takes 45% less damage while a bodyguard stands in an adjacent cell. Below half health, deals 35% more damage.',
    taken: ({ self, battle }) => (guardsOf(self, battle.alliesOf(self)).length ? BODYGUARD : 1),
    dealt: ({ self }) => (self.hp < self.maxHp / 2 ? ENRAGE : 1),
    badge: ({ self, allies }) => guardsOf(self, allies).length > 0,
  },
};

export const passiveOf = (unit) => (unit.passive ? PASSIVES[unit.passive] : null);
