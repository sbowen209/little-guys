/**
 * @file data/passives.js
 * @description What makes each unit itself, adapted from its Pet Battler passive.
 * A unit has a list of them. The simulator never names a unit; it calls these hooks
 * on every passive in the list. `battle` is the API in rules/simulate.js.
 *
 *   attack         { ... }          merged into the unit's basic attack (cards.js)
 *   burnPower      number           multiplies the damage of burns this unit causes
 *   debuffImmune   true             no debuff sticks.   immuneTo   one status that does not
 *   supportBoost   number           multiplies the charge a Support gives its allies
 *   spcScale       ({ self, allies })                 -> multiplier on its Special charge stat
 *   dealt          ({ self, target, battle })         -> multiplier on damage dealt
 *   taken          ({ self, attacker, battle })       -> multiplier on damage taken
 *   onHit          ({ self, target, main, battle })   after a hit that leaves an enemy standing; main = it was the target
 *   onStruck       ({ self, attacker, battle })       after surviving a hit
 *   onStun         ({ self, target, battle })         its Stun Counters just stunned an enemy
 *   onKill         ({ self, target, battle })         it knocked an enemy out
 *   onAttackDone   ({ self, target, battle })         after the whole action, target still standing
 *   shuffles       2                both squads change places before anything else (Surprise!)
 *   onHearts       ({ self, battle })                 its Heart Counters just healed someone
 *   onFightStart   ({ self, battle })
 *   onRoundStart   ({ self, battle })
 *   onRoundEnd     ({ self, battle })
 *   onKO           ({ self, killer, battle })         this unit was knocked out
 *   onAnyKO        ({ self, fallen, battle })         someone else was, on either side, while this unit stands
 *   tag            { icon, title, when({ self, allies }) }  a badge beside the unit while active
 */

import { areAdjacent } from '../rules/grid.js';
import { TUNING as T } from '../rules/tuning.js';
import { ROLE } from '../../Pets/data/constants.js';

const percent = (n) => `${Math.round(n * 100)}%`;

const BOND_GUARD = 0.8;
const BOND_SPC = 1.4;
const BOND_POWER = 14;
const BURST_PER_STACK = 6;
const PACK_GUARD = 0.55;
const PACK_RAGE = 1.35;
const SPIKED_STEP = 4;
const SPIKED_MAX = 40;

const neighbours = (self, allies) =>
  allies.filter((ally) => ally !== self && ally.alive !== false && areAdjacent(ally.cell, self.cell));
const partnerOf = (self, allies) => neighbours(self, allies).find((ally) => ally.passives.includes('lovey_dovey'));

/* Fluffy and Fuzzy share these four with the wild hellhounds, who have weaker versions. */
const more = (times) => `${Math.round((times - 1) * 100)}% more damage`;
const burnsOnHit = (chance, odds) => ({
  name: 'Hellfire', text: `Attacks have a ${odds} chance to burn.`, attack: { inflict: [{ status: 'burn', chance }] },
});
const burnsHurt = (times, much) => ({ name: 'Hell Flames', text: `Its burns hurt ${much} anyone else's.`, burnPower: times });
const versusHealthy = (times) => ({
  name: 'Intimidating', text: `${more(times)} to enemies above 85% health.`, dealt: ({ target }) => (target.hp / target.maxHp > 0.85 ? times : 1),
});
const versusHurt = (times) => ({
  name: 'Relentless', text: `${more(times)} to enemies below 35% health.`, dealt: ({ target }) => (target.hp / target.maxHp < 0.35 ? times : 1),
});

export const PASSIVES = {
  /* ── Virgil's pets ──────────────────────────────────────────────── */
  hellfire: burnsOnHit(1 / 2, '1 in 2'),
  hell_flames: burnsHurt(2, 'twice as much as'),
  intimidating: versusHealthy(1.5),
  relentless: versusHurt(1.5),

  lovey_dovey: {
    name: 'Lovey Dovey',
    text: `While Lovey and Dovey stand in adjacent cells, both have ${percent(BOND_SPC - 1)} more Special charge and take ${percent(1 - BOND_GUARD)} less damage from hits.`,
    spcScale: ({ self, allies }) => (partnerOf(self, allies) ? BOND_SPC : 1),
    taken: ({ self, battle }) => (partnerOf(self, battle.alliesOf(self)) ? BOND_GUARD : 1),
  },

  together: {
    name: 'Together',
    text: 'When an adjacent partner attacks, throws a small bubble at the same enemy.',
    onAttackDone: ({ self, target, battle }) => {
      const partner = partnerOf(self, battle.alliesOf(self));
      if (!partner || battle.isStunned(partner)) return;
      battle.assist(partner, target, {
        name: 'Together', attack: 'hybrid', shape: 'single', type: partner.attackType, power: BOND_POWER, vfx: 'orb', tint: partner.def_.special.tint,
      });
    },
  },

  dolphangs: {
    name: 'Dolphangs',
    text: 'The closer to being knocked out, the harder it hits, up to double damage.',
    dealt: ({ self }) => 2 - self.hp / self.maxHp,
  },

  last_bite: {
    name: 'Last Bite',
    text: 'Stuns whoever knocks it out.',
    onKO: ({ self, killer, battle }) => {
      if (!killer?.alive) return;
      battle.effect(self, 'Last Bite', () => battle.inflict(self, killer, { status: 'stun' }), [killer.cell], killer.side);
    },
  },

  wristblades: {
    name: 'Wristblades',
    text: 'Attacks leave the enemy Sliced: every stack makes all later hits on it hurt 12% more, whoever lands them.',
    attack: { inflict: [{ status: 'sliced', amount: 1 }] },
  },

  open_wounds: {
    name: 'Open Wounds',
    text: '30% more damage to enemies that are already Sliced, and each hit on them adds 1 Bleed.',
    dealt: ({ target }) => (target.status.sliced ? 1.3 : 1),
    // This hit has just added a slice of its own, so "already" means two.
    onHit: ({ self, target, battle }) => { if (target.status.sliced?.amount > 1) battle.inflict(self, target, { status: 'bleed', amount: 1 }); },
  },

  first_impression: {
    name: 'First Impression',
    text: 'The first time it targets each enemy, it adds 2 extra Stun Counters. With the Stunner\'s own, that is a stun.',
    onHit: ({ self, target, main, battle }) => {
      if (!main) return;
      self.memo.met ??= new Set();
      if (self.memo.met.has(target.uid)) return;
      self.memo.met.add(target.uid);
      battle.inflict(self, target, { status: 'counter', amount: 2 });
    },
  },

  toxic_terrain: {
    name: 'Toxic Terrain',
    text: 'Every round starts with 1 Poison on everyone else, allies too.',
    legendary: true,
    onRoundStart: ({ self, battle }) => {
      const others = [...battle.foesOf(self), ...battle.alliesOf(self).filter((ally) => ally !== self)];
      battle.effect(self, 'Toxic Terrain', () => {
        for (const unit of others) battle.inflict(self, unit, { status: 'poison', amount: 1 });
      }, [], null, { quick: true });
    },
  },

  venom_blood: {
    name: 'Venom Blood',
    text: 'Immune to Poison. Whoever hits it has a 50% chance to be Poisoned.',
    immuneTo: 'poison',
    onStruck: ({ self, attacker, battle }) => battle.inflict(self, attacker, { status: 'poison', amount: 1, chance: 0.5 }),
  },

  septic_burst: {
    name: 'Septic Burst',
    text: `When knocked out, all Poison on the enemy squad bursts for ${BURST_PER_STACK} damage a stack.`,
    onKO: ({ self, battle }) => {
      const poisoned = battle.foesOf(self).filter((foe) => foe.status.poison);
      if (!poisoned.length) return;
      battle.effect(self, 'Septic Burst', () => {
        for (const foe of poisoned) {
          const stacks = foe.status.poison.amount;
          delete foe.status.poison;
          battle.flatDamage(foe, stacks * BURST_PER_STACK, self);
        }
      }, poisoned.map((f) => f.cell), 1 - self.side);
    },
  },

  surprise: {
    name: 'Surprise!',
    text: 'When the fight starts, both squads are shuffled: everyone swaps places at random within the cells their squad holds.',
    legendary: true,
    shuffles: 2,
  },

  cake: {
    name: 'Cake',
    text: 'When its Heart Counters heal an ally, it also gains two random buffs: Fade, Zaptap, Advantage, Energized, Powerful or Bone Shield.',
    onHearts: ({ self, battle }) => battle.effect(self, 'Cake', () => battle.randomBuffs(self, self, 2), [self.cell], self.side),
  },

  present: {
    name: 'Present',
    text: 'When knocked out, gives a random ally one of Cake\'s buffs, and whoever did it one of Birthday Beam\'s debuffs.',
    onKO: ({ self, killer, battle }) => {
      const ally = battle.rng.pick(battle.alliesOf(self));
      battle.effect(self, 'Present', () => {
        battle.randomBuffs(self, ally, 1);
        if (killer?.alive) battle.randomDebuff(self, killer);
      }, [ally.cell], self.side);
    },
  },

  punch_drunk: {
    name: 'Punch Drunk',
    text: `Every round, everyone in the arena deals and takes ${percent(T.PUNCH_DRUNK)} more damage from hits, and it adds up. That includes Fruit Punch.`,
    legendary: true,
    onRoundStart: ({ self, battle }) => {
      const everyone = [...battle.alliesOf(self), ...battle.foesOf(self)];
      battle.effect(self, 'Punch Drunk', () => { for (const unit of everyone) battle.inflict(self, unit, { status: 'punch_drunk' }); }, [], null, { quick: true });
    },
  },

  soul_toll: {
    name: 'Soul Toll',
    text: `Every time anyone in the arena is knocked out, on either side, it heals ${percent(T.SOUL_HEAL)} of its health and gains a Soul: ${percent(T.SOUL_POWER)} more damage for the rest of the fight.`,
    legendary: true,
    dealt: ({ self }) => 1 + (self.status.soul?.amount ?? 0) * T.SOUL_POWER,
    onAnyKO: ({ self, battle }) => battle.effect(self, 'Soul Toll', () => {
      battle.inflict(self, self, { status: 'soul' });
      battle.heal(self, Math.round(self.maxHp * T.SOUL_HEAL), self);
    }, [self.cell], self.side, { quick: true }),
  },

  spiked: {
    name: 'Spiked',
    text: `Every hit it takes adds ${SPIKED_STEP} Attack for the rest of the fight, up to ${SPIKED_MAX}.`,
    onStruck: ({ self }) => {
      const gained = self.memo.spiked ?? 0;
      if (gained >= SPIKED_MAX) return;
      self.memo.spiked = gained + SPIKED_STEP;
      self.atk += SPIKED_STEP;
    },
  },

  /* ── Wild pets ──────────────────────────────────────────────────── */
  wild_hellfire: burnsOnHit(1 / 3, '1 in 3'),
  wild_hell_flames: burnsHurt(1.5, 'one and a half times as much as'),
  wild_intimidating: versusHealthy(1.35),
  wild_relentless: versusHurt(1.35),

  thick_fur: {
    name: 'Thick Fur',
    text: 'Immune to burn, poison, stuns and every other debuff.',
    debuffImmune: true,
  },

  hex_claws: {
    name: 'Hex Claws',
    text: 'Attacks have a 25% chance to Curse: the enemy\'s next action deals half damage.',
    attack: { inflict: [{ status: 'curse', amount: 1, chance: 0.25 }] },
  },

  vengeful_curse: {
    name: 'Vengeful Curse',
    text: 'When hit, 25% chance to Curse the attacker: its next action deals half damage.',
    onStruck: ({ self, attacker, battle }) => battle.inflict(self, attacker, { status: 'curse', amount: 1, chance: 0.25 }),
  },

  photosynthesis: {
    name: 'Photosynthesis',
    text: 'Gains an extra Heart Counter at the start of every round.',
    onRoundStart: ({ self, battle }) => battle.addHearts(self, 1),
  },

  famine_feast: {
    name: 'Famine Feast',
    text: 'Always attacks the weakest enemy it can reach. After knocking one out, gains 25 Attack for the rest of the fight.',
    attack: { pick: 'weakest' },
    onKill: ({ self }) => { self.atk += 25; },
  },

  impenetrable: {
    name: 'Impenetrable',
    text: 'Takes 20% less damage from Attackers.',
    taken: ({ attacker }) => (attacker.def_.role === ROLE.ATTACKER ? 0.8 : 1),
  },

  chain_lightning: {
    name: 'Chain Lightning',
    text: 'Attacks also arc to one unit next to the target for 70% damage.',
    attack: { shape: 'fork', spill: 0.7 },
  },

  supercharge: {
    name: 'Supercharge',
    text: 'Gains 15 extra charge whenever it is hit.',
    onStruck: ({ self, battle }) => battle.addCharge(self, 15),
  },

  flame_aura: {
    name: 'Flame Aura',
    text: 'Burns everyone that hits it.',
    onStruck: ({ self, attacker, battle }) => battle.inflict(self, attacker, { status: 'burn' }),
  },

  afterburn: {
    name: 'Afterburn',
    text: 'When knocked out, burns every enemy in the front column of the squad that did it.',
    onKO: ({ self, battle }) => {
      const foes = battle.foesOf(self);
      const depth = Math.max(...foes.map((f) => Math.floor((f.cell - 1) / 3)));
      const front = foes.filter((f) => Math.floor((f.cell - 1) / 3) === depth);
      battle.effect(self, 'Afterburn', () => { for (const foe of front) battle.inflict(self, foe, { status: 'burn' }); }, front.map((f) => f.cell), 1 - self.side);
    },
  },

  live_wire: {
    name: 'Live Wire',
    text: 'Gives its allies twice as much special charge as other Supports when it acts.',
    supportBoost: 2,
  },

  parting_charge: {
    name: 'Parting Charge',
    text: 'When knocked out, fills the charge of the ally closest to its special.',
    onKO: ({ self, battle }) => {
      const heir = battle.alliesOf(self).filter((a) => a.charge < 100).sort((a, b) => b.charge - a.charge)[0];
      if (!heir) return;
      battle.effect(self, 'Parting Charge', () => battle.addCharge(heir, 100, { show: true }), [heir.cell], self.side);
    },
  },

  bristleback: {
    name: 'Bristleback',
    text: 'Whoever hits it takes 9 damage back.',
    onStruck: ({ self, attacker, battle }) => battle.flatDamage(attacker, 9, self),
  },

  pack_leader: {
    name: 'Pack Leader',
    text: 'Takes 45% less damage while a packmate stands in an adjacent cell. Below half health, deals 35% more damage.',
    taken: ({ self, battle }) => (neighbours(self, battle.alliesOf(self)).length ? PACK_GUARD : 1),
    dealt: ({ self }) => (self.hp < self.maxHp / 2 ? PACK_RAGE : 1),
    tag: { icon: '⛨', title: 'Guarded: takes 45% less damage', when: ({ self, allies }) => neighbours(self, allies).length > 0 },
  },

  twin_bite: {
    name: 'Twin Bite',
    text: 'Attacks also hit one unit next to the target for half damage.',
    attack: { shape: 'fork', spill: 0.5 },
  },

  ossuary_guard: {
    name: 'Ossuary Guard',
    text: 'Starts the fight with a Bone Shield that blocks 60 damage.',
    onFightStart: ({ self, battle }) => battle.effect(self, 'Ossuary Guard', () => battle.shield(self, 60, self), [self.cell], self.side, { quick: true }),
  },

  stage_fright: {
    name: 'Stage Fright',
    text: 'When the fight starts, a random enemy is Stunted: it cannot use its special until the end of round 3.',
    onFightStart: ({ self, battle }) => {
      const foe = battle.rng.pick(battle.foesOf(self));
      battle.effect(self, 'Stage Fright', () => battle.inflict(self, foe, { status: 'stunt', amount: 3 }), [foe.cell], 1 - self.side);
    },
  },

  concussive_blast: {
    name: 'Concussive Blast',
    text: 'When it stuns an enemy, every unit next to that enemy takes 1 Stun Counter.',
    onStun: ({ self, target, battle }) => {
      for (const foe of battle.foesOf(self)) if (areAdjacent(foe.cell, target.cell)) battle.inflict(self, foe, { status: 'counter', amount: 1 });
    },
  },

  second_stomach: {
    name: 'Second Stomach',
    text: 'Heals 15 at the end of every round.',
    onRoundEnd: ({ self, battle }) => battle.heal(self, 15, self),
  },

  ghostly_blur: {
    name: 'Ghostly Blur',
    text: 'When hit, 50% chance to Fade: the next hit against it does half damage.',
    onStruck: ({ self, battle }) => battle.inflict(self, self, { status: 'fade', amount: 1, chance: 0.5 }),
  },

  capitalize: {
    name: 'Capitalize',
    text: 'When it stuns an enemy, that enemy also takes 22 damage and loses 50 charge.',
    onStun: ({ self, target, battle }) => {
      battle.flatDamage(target, 22, self);
      battle.addCharge(target, -50);
    },
  },

  crippling_bite: {
    name: 'Crippling Bite',
    text: 'Attacks have a 1 in 3 chance to Curse: the enemy\'s next action deals half damage.',
    attack: { inflict: [{ status: 'curse', amount: 1, chance: 1 / 3 }] },
  },

  bonecrusher: {
    name: 'Bonecrusher',
    text: 'Whoever hits it has a 25% chance to have both defences halved until the end of next round.',
    onStruck: ({ self, attacker, battle }) => battle.inflict(self, attacker, { status: 'rend', chance: 0.25 }),
  },

  first_light: {
    name: 'First Light',
    text: 'Deals double damage on its first action of the fight.',
    dealt: ({ self }) => (self.stats.actions === 1 ? 2 : 1),
  },

  raking_spurs: {
    name: 'Raking Spurs',
    text: 'Attacks have a 50% chance to add 1 Bleed.',
    attack: { inflict: [{ status: 'bleed', amount: 1, chance: 0.5 }] },
  },

  death_throes: {
    name: 'Death Throes',
    text: 'Whoever knocks it out has both defences halved until the end of next round.',
    onKO: ({ self, killer, battle }) => {
      if (!killer?.alive) return;
      battle.effect(self, 'Death Throes', () => battle.inflict(self, killer, { status: 'rend' }), [killer.cell], killer.side);
    },
  },

  electrofang: {
    name: 'Electrofang',
    text: 'Attacks have a 1 in 2 chance to add another Stun Counter.',
    attack: { inflict: [{ status: 'counter', amount: 1, chance: 1 / 2 }] },
  },

  electrocyclone: {
    name: 'Electrocyclone',
    text: 'When hit, 25% chance to gain Zaptap: until the end of next round, it shocks anything that hits it for 20.',
    onStruck: ({ self, battle }) => battle.inflict(self, self, { status: 'zaptap', amount: 20, chance: 0.25 }),
  },

  ambush_instinct: {
    name: 'Ambush Instinct',
    text: '35% more damage to enemies that are at least half charged.',
    dealt: ({ target }) => (target.charge >= 50 ? 1.35 : 1),
  },

  scent_of_blood: {
    name: 'Scent of Blood',
    text: '10% more damage for every enemy already knocked out.',
    dealt: ({ self, battle }) => 1 + 0.1 * battle.fallenFoesOf(self).length,
  },
};

const listOf = (unit) => unit.passives.map((id) => PASSIVES[id]);

/** Run a hook on every passive that has it. */
export const fire = (unit, hook, args) => {
  for (const passive of listOf(unit)) passive[hook]?.({ self: unit, ...args });
};
/** Multiply together a hook, or a plain number, across a unit's passives. */
export const multiply = (unit, hook, args) =>
  listOf(unit).reduce((total, passive) => {
    const value = passive[hook];
    return total * (typeof value === 'function' ? value({ self: unit, ...args }) : value ?? 1);
  }, 1);
export const isImmune = (unit, status) => listOf(unit).some((p) => p.debuffImmune || p.immuneTo === status);
/** Badges to show beside a unit right now. */
export const tagsOf = (unit, allies) => listOf(unit).filter((p) => p.tag?.when({ self: unit, allies })).map((p) => p.tag);
