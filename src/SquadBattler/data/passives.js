/**
 * @file data/passives.js
 * @description What makes each unit itself, adapted from its Pet Battler passive.
 * A unit has a list of them. The simulator never names a unit; it calls these hooks
 * on every passive in the list. `battle` is the API in rules/simulate.js.
 *
 *   attack         { ... }          merged into the unit's basic attack (cards.js)
 *   burnPower      number           multiplies the damage of burns this unit causes
 *   debuffImmune   true             no debuff sticks.   immuneTo   one status that does not
 *   returnsCounters true            Stun Counters meant for it go to whoever gave them
 *   ignoresShields true             its damage goes past shields
 *   softensAreas   number           multiplies an attack that hits it and someone else, for all of them
 *   dodge          number           its chance to take nothing from an attack
 *   actsFirst      true             takes its turn before anyone else in the round
 *   spcScale       ({ self, allies })                 -> multiplier on its Special charge stat
 *   dealt          ({ self, target, basic, move, battle })  -> multiplier on damage dealt
 *   taken          ({ self, attacker, battle })       -> multiplier on damage taken
 *   swings         ({ self })                          -> basic attacks in a turn, 1 unless it says so
 *   onSwing        ({ self, target, battle })         an attack of its lands, before it is worked out. Can return { shred: true }: all
 *                                                     of it lands on the health, and as much again on any shield
 *   onHit          ({ self, target, main, basic, battle })  after a hit that leaves an enemy standing; main = it was the target
 *   onFelled       ({ self, target, battle })         its attack knocked an enemy out
 *   onStruck       ({ self, attacker, move, battle }) after surviving a hit
 *   onDodge        ({ self, attacker, battle })       it dodged one
 *   onAllyFalling  ({ self, ally, battle })           an attack is about to knock out an ally. Can return { stepsIn: true }: the two trade
 *                                                     places, and it takes the blow instead
 *   onFalling      ({ self, battle })                 it is about to be knocked out, by anything. Can return { stays: health } to stay up
 *   onSaved        ({ self, battle })                 it stayed up, and that has been shown
 *   onStun         ({ self, target, counted, basic, battle })  it stunned an enemy; counted = with a third Stun Counter
 *   onAllyStunned  ({ self, ally, battle })           an ally that was not stunned yet is now
 *   onAttackDone   ({ self, target, battle })         after the whole action, target still standing
 *   onAttacked     ({ self, basic, battle })          after the whole action, whatever became of the target
 *   shuffles       2                both squads move to random cells before anything else (Surprise!)
 *   onHearts       ({ self, patient, battle })        its Heal Charges just healed the patient, and itself
 *   onFightStart   ({ self, battle })
 *   onRoundStart   ({ self, round, battle })
 *   onRoundEnd     ({ self, battle })                 with the damage at the end of a round
 *   onRoundOver    ({ self, battle })                 after that, with everything settled
 *   onKO           ({ self, killer, had, battle })    this unit was knocked out. `had` is the statuses it carried
 *   onAnyKO        ({ self, fallen, battle })         someone else was, on either side, while this unit stands
 *   tag            { icon, title, when({ self, allies }) }  a badge beside the unit while active
 *   tally          { icon, hex, label, most, count(self), say(n, amount) }  a badge that counts something up in
 *                  a fight. `most` is how high it goes, if there is an end to it, and `ring` draws it as a share
 *                  of that. A `quiet` one is only on the unit's card. `say` puts it in words, and
 *                  `amount(x)` is a flat amount at the unit's level
 *
 * Damage, healing and shields that are a plain number grow with the unit's level: pass them
 * through flat(self, n). `text` is then a function of a scale for them, n => n at level 1 (textOf).
 */

import { CELLS, areAdjacent, cellAt, depthOf, rowOf } from '../rules/grid.js';
import { flat } from '../rules/levels.js';
import { TUNING as T } from '../rules/tuning.js';
import { ROLE } from '../../Pets/data/constants.js';

const percent = (n) => `${Math.round(n * 100)}%`;

const BOND_GUARD = 0.8;
const BOND_SPC = 1.4;
const BOND_POWER = 14;
const BURST_PER_STACK = 6;
const SPIKED_STEP = 4;
const SPIKED_MAX = 40;
const STOMACH = 15;
const FEAST = 26;
const FEAST_HEAL = 45;
const BLOOM = 80;
const GEYSER = 14;
const STORM = 8;
const RALLY = 30;
const CUTS = 2;
const SHARP = 1 + T.SHARP;
const SHUNTS_EVERY = 3;
const QUILLS = [4, 5, 6, 7, 8];
const CARE = 8;
const LIVES = 9;
/** The die that says how many lives it takes to get away once. */
const LIVES_DIE = 6;
const TUMBLE_STEP = 0.06;
const TUMBLE_MOST = 0.3;

const livesOf = (self) => self.memo.lives ?? LIVES;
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

  sonic_boom: {
    name: 'Sonic Boom',
    text: 'Basic attacks add 1 Disoriented: at the end of its turn the enemy moves to a random free cell of its own grid.',
    attack: { inflict: [{ status: 'disoriented' }] },
  },

  sonic_swan_song: {
    name: 'Sonic Swan Song',
    text: 'When knocked out, stuns whoever did it, and gives it 1 Disoriented and 1 Vulnerable.',
    onKO: ({ self, killer, battle }) => {
      if (!killer?.alive) return;
      battle.effect(self, 'Sonic Swan Song', () => { for (const status of ['stun', 'disoriented', 'vulnerable']) battle.inflict(self, killer, { status }); }, [killer.cell], killer.side);
    },
  },

  slice_and_dice: {
    name: 'Slice and Dice',
    text: `Attacks mark an enemy with Slice or Dice at random. Hitting Slice wounds its health and its shield alike, leaves ${CUTS} Bleed, and turns it into Dice. Hitting Dice first strips its buffs, leaves 1 Mortal Wound, and turns it into Slice.`,
    onSwing: ({ target, battle }) => {
      if (target.status.dice) battle.strip(target);
      return { shred: Boolean(target.status.slice) };
    },
    onHit: ({ self, target, battle }) => {
      const was = ['slice', 'dice'].find((mark) => target.status[mark]);
      const now = { slice: 'dice', dice: 'slice' }[was] ?? battle.rng.pick(['slice', 'dice']);
      if (was) {
        battle.clear(target, was);
        battle.inflict(self, target, was === 'slice' ? { status: 'bleed', amount: CUTS } : { status: 'mortal' });
      }
      battle.inflict(self, target, { status: now });
      battle.look(target, now);
    },
  },

  sharpen: {
    name: 'Sharpen',
    text: `Every round each blade has a 50% chance to come out sharp. Only one: ${more(SHARP)} to enemies with its mark, which it goes for first. Both: two basic attacks on the same target. Neither: it throws a fit and gains 1 Weaken.`,
    attack: { pick: 'honed' },
    swings: ({ self }) => (self.status.keen_both ? 2 : 1),
    dealt: ({ self, target, battle }) => {
      if (!['slice', 'dice'].some((blade) => self.status[`keen_${blade}`] && target.status[blade])) return 1;
      battle.mark(target, 'sharp');
      return SHARP;
    },
    onRoundStart: ({ self, battle }) => {
      for (const key of ['keen_slice', 'keen_dice', 'keen_both']) battle.clear(self, key);
      const [slice, dice] = [0, 1].map(() => battle.rng.float() < 0.5);
      const status = slice && dice ? 'keen_both' : slice ? 'keen_slice' : dice ? 'keen_dice' : 'weaken';
      battle.effect(self, 'Sharpen', () => { battle.inflict(self, self, { status }); battle.look(self, status === 'weaken' ? 'blunt' : status); }, [self.cell], self.side);
    },
  },

  rolling_thunder: {
    name: 'Rolling Thunder',
    text: 'Basic attacks roll through a whole column and give everyone there 1 Stun Counter. They share the damage evenly, and it grows by 10% for each one past the first.',
    attack: { shape: 'column', split: 0.1 },
  },

  storm_warning: {
    name: 'Storm Warning',
    text: (n) => `Every round starts with lightning in two random cells of its own grid. An ally there gains 1 Energized. If it strikes Peanut, it gains 1 Energized, 1 Strength and 1 Block, and heals ${n(RALLY)}.`,
    onRoundStart: ({ self, battle }) => {
      const cells = battle.cells(2);
      battle.effect(self, 'Storm Warning', () => {
        for (const ally of cells.map((cell) => battle.at(self.side, cell)).filter(Boolean)) {
          battle.inflict(self, ally, { status: 'energized' });
          if (ally !== self) continue;
          for (const status of ['strength', 'block']) battle.inflict(self, self, { status });
          battle.heal(self, flat(self, RALLY), self);
        }
      }, cells, self.side, { bolts: true });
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
    onStruck: ({ self, attacker, battle }) => battle.inflict(self, attacker, { status: 'poison', chance: 0.5 }),
  },

  septic_burst: {
    name: 'Septic Burst',
    text: (n) => `When knocked out, all Poison on the enemy squad bursts for ${n(BURST_PER_STACK)} damage a stack.`,
    onKO: ({ self, battle }) => {
      const poisoned = battle.foesOf(self).filter((foe) => foe.status.poison);
      if (!poisoned.length) return;
      battle.effect(self, 'Septic Burst', () => {
        for (const foe of poisoned) {
          const stacks = foe.status.poison.amount;
          delete foe.status.poison;
          battle.flatDamage(foe, flat(self, stacks * BURST_PER_STACK), self);
        }
      }, poisoned.map((f) => f.cell), 1 - self.side);
    },
  },

  surprise: {
    name: 'Surprise!',
    text: 'When the fight starts, every pet on both sides moves to a random cell, anywhere in its own side\'s 3x3 grid.',
    legendary: true,
    shuffles: 2,
  },

  cake: {
    name: 'Cake',
    text: 'When its Heal Charges heal someone, it also gains two random buffs: Block, Zaptap, Strength, Lifebloom, Energized or Bone Shield.',
    onHearts: ({ self, battle }) => battle.effect(self, 'Cake', () => battle.randomBuffs(self, self, 2), [self.cell], self.side),
  },

  present: {
    name: 'Present',
    text: 'When knocked out, gives a random ally one of Cake\'s buffs, and whoever did it a random debuff.',
    onKO: ({ self, killer, battle }) => {
      const ally = battle.rng.pick(battle.alliesOf(self));
      battle.effect(self, 'Present', () => {
        battle.randomBuffs(self, ally, 1);
        if (killer?.alive) battle.randomDebuffs(self, killer, 1);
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
    text: `Every time anyone in the arena is knocked out, on either side, it gains a Soul: ${percent(T.SOUL_POWER)} more damage for the rest of the fight.`,
    legendary: true,
    dealt: ({ self }) => 1 + (self.status.soul?.amount ?? 0) * T.SOUL_POWER,
    onAnyKO: ({ self, battle }) => battle.effect(self, 'Soul Toll', () => battle.inflict(self, self, { status: 'soul' }), [self.cell], self.side, { quick: true }),
  },

  spiked: {
    name: 'Spiked',
    tally: { icon: 'spiked', hex: '#ff6b3d', label: 'Spiked', most: SPIKED_MAX / SPIKED_STEP, count: (self) => self.memo.spiked ?? 0, say: (n, amount) => `${amount(SPIKED_STEP) * n} more Attack from the hits it has taken` },
    text: (n) => `Every hit it takes adds ${n(SPIKED_STEP)} Attack for the rest of the fight, up to ${n(SPIKED_STEP) * (SPIKED_MAX / SPIKED_STEP)}.`,
    onStruck: ({ self }) => {
      const hits = self.memo.spiked ?? 0;
      if (hits >= SPIKED_MAX / SPIKED_STEP) return;
      self.memo.spiked = hits + 1;
      self.atk += flat(self, SPIKED_STEP);
    },
  },

  rough_and_tumble: {
    name: 'Rough and Tumble',
    tally: { icon: 'tumble', hex: '#64748b', label: 'Rough and Tumble', quiet: true, most: Math.round(TUMBLE_MOST / TUMBLE_STEP), count: (self) => Math.min(TUMBLE_MOST / TUMBLE_STEP, Object.keys(self.status).length), say: (n) => `Takes ${percent(n * TUMBLE_STEP)} less damage from hits, for the ${n} different statuses on it` },
    text: `Takes ${percent(TUMBLE_STEP)} less damage from hits for every different status on it, good or bad, up to ${percent(TUMBLE_MOST)}.`,
    taken: ({ self }) => 1 - Math.min(TUMBLE_MOST, Object.keys(self.status).length * TUMBLE_STEP),
  },

  /* ── Wild pets ──────────────────────────────────────────────────── */
  wild_hellfire: burnsOnHit(1 / 3, '1 in 3'),
  wild_hell_flames: burnsHurt(1.5, 'one and a half times as much as'),
  wild_intimidating: versusHealthy(1.35),
  wild_relentless: versusHurt(1.35),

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

  impenetrable: {
    name: 'Impenetrable',
    text: 'Takes 20% less damage from Attackers.',
    taken: ({ self, attacker, battle }) => {
      if (attacker.def_.role !== ROLE.ATTACKER) return 1;
      battle.mark(self, 'braced');
      return 0.8;
    },
  },

  wear_down: {
    name: 'Wear Down',
    text: `Whoever hits it gains 1 Damp: both defences are ${T.DAMP_DEFENCE} lower for the rest of the fight, and it adds up.`,
    onStruck: ({ self, attacker, battle }) => battle.inflict(self, attacker, { status: 'damp', amount: 1 }),
  },

  second_stomach: {
    name: 'Second Stomach',
    text: (n) => `Heals ${n(STOMACH)} at the end of every round.`,
    onRoundEnd: ({ self, battle }) => battle.heal(self, flat(self, STOMACH), self),
  },

  milk_shake: {
    name: 'Milk Shake',
    text: 'When hit, gains 1 Energized: double special charge on its next action.',
    onStruck: ({ self, battle }) => battle.inflict(self, self, { status: 'energized' }),
  },

  /* No notes: ours. */
  nine_lives: {
    name: 'Nine Lives',
    text: `Has nine lives. When it would be knocked out it loses 1 to ${LIVES_DIE} of them instead, a die roll. With any left it leaps to a random free cell, and gets back a ninth of its health for every life it still has.`,
    legendary: true,
    tally: { icon: 'lives', hex: '#e07a12', label: 'Lives left', most: LIVES, count: livesOf, say: (n) => `${n} of its nine lives left` },
    onFalling: ({ self, battle }) => {
      self.memo.lives = Math.max(0, livesOf(self) - battle.rng.die(LIVES_DIE));
      return self.memo.lives ? { stays: 1 } : {};
    },
    onSaved: ({ self, battle }) => {
      const to = battle.rng.pick(battle.freeCells(self.side)) ?? self.cell;
      battle.effect(self, 'Nine Lives', () => { battle.move(self, to); battle.revive(self, livesOf(self) / LIVES); }, [to], self.side);
    },
  },

  /* ── The pets of Konga, from their designer's notes ─────────────── */
  kill_command: {
    name: 'Kill Command',
    text: 'Always takes its turn first in the round.',
    actsFirst: true,
  },

  bulky_beast: {
    name: 'Bulky Beast',
    text: 'Starts the fight with 1 Block and 1 Strength.',
    onFightStart: ({ self, battle }) => battle.effect(self, 'Bulky Beast', () => {
      for (const status of ['block', 'strength']) battle.inflict(self, self, { status });
    }, [self.cell], self.side, { quick: true }),
  },

  locked_in: {
    name: 'Locked-In',
    text: 'Basic attacks go for the enemy in reach with the most Stun Counters.',
    attack: { pick: 'counted' },
  },

  unphased: {
    name: 'Unphased',
    text: 'Immune to Stun Counters. Whoever tries to give it any gets them instead.',
    returnsCounters: true,
  },

  thick_coat: {
    name: 'Thick Coat',
    text: 'Immune to burns, poison, stuns and every other debuff.',
    debuffImmune: true,
  },

  protector: {
    name: 'Protector',
    text: 'When an attack hits Scruffy and others at once, everyone it hits takes 25% less damage.',
    softensAreas: 0.75,
  },

  flame_aura: {
    name: 'Flame Aura',
    text: 'When hurt by a melee attack, has a 25% chance to give the attacker 1 Burn.',
    onStruck: ({ self, attacker, move, battle }) => { if (move.attack === 'melee') battle.inflict(self, attacker, { status: 'burn', chance: 0.25 }); },
  },

  flame_geyser: {
    name: 'Flame Geyser',
    text: 'After a basic attack, flames shoot up from one of the 9 enemy cells at random. Anyone standing there gains 1 Burn and takes a little fire damage.',
    onAttacked: ({ self, basic, battle }) => {
      if (!basic) return;
      const cell = battle.rng.pick(CELLS);
      const foe = battle.at(1 - self.side, cell);
      // Shown in an empty cell too, only shorter.
      battle.effect(self, 'Flame Geyser', () => { if (foe) { battle.echo(self, foe, GEYSER); battle.inflict(self, foe, { status: 'burn' }); } }, [cell], 1 - self.side, { always: true, quick: !foe });
    },
  },

  laughter: {
    name: 'Laughter',
    text: 'After it attacks, two random enemies gain 1 Weaken: half damage from their next basic attack.',
    onAttacked: ({ self, battle }) => {
      const foes = [...battle.foesOf(self)];
      const heard = Array.from({ length: Math.min(2, foes.length) }, () => foes.splice(Math.floor(battle.rng.float() * foes.length), 1)[0]);
      battle.effect(self, 'Laughter', () => { for (const foe of heard) battle.inflict(self, foe, { status: 'weaken' }); }, heard.map((f) => f.cell), 1 - self.side, { quick: true });
    },
  },

  pack_hunter: {
    name: 'Pack Hunter',
    text: 'Goes for enemies already damaged this round, the most hurt first, and does 8% more damage for each time they were.',
    attack: { pick: 'hurt' },
    dealt: ({ target }) => 1 + target.hurt * 0.08,
  },

  chain_lightning: {
    name: 'Chain Lightning',
    text: 'Basic attacks have a 1 in 3 chance to jump to another enemy for 60% damage. Every jump can jump again.',
    attack: { shape: 'leap', leap: { chances: [1 / 3], keep: 0.6 } },
  },

  thunder_storm: {
    name: 'Thunder Storm',
    text: 'From round 2, every round starts with lightning in two random enemy cells. Anyone there takes a little air damage and gains 1 Paralyze.',
    onRoundStart: ({ self, round, battle }) => {
      if (round === 1) return;
      const cells = [...CELLS];
      const struck = [0, 1].map(() => cells.splice(Math.floor(battle.rng.float() * cells.length), 1)[0]);
      battle.effect(self, 'Thunder Storm', () => {
        for (const foe of struck.map((cell) => battle.at(1 - self.side, cell)).filter(Boolean)) {
          battle.echo(self, foe, STORM);
          battle.inflict(self, foe, { status: 'paralyzed' });
        }
      }, struck, 1 - self.side, { bolts: true });
    },
  },

  crunch: {
    name: 'Crunch',
    text: 'Attacks have a 25% chance to do double damage, and 5% more for every unit next to the target.',
    dealt: ({ target, move, battle }) => {
      const beside = battle.besideOf(target).length;
      const chance = move.sureWhenAlone && !beside ? 1 : 0.25 + 0.05 * beside;
      if (battle.rng.float() >= chance) return 1;
      battle.mark(target, 'crit');
      return 2;
    },
  },

  night_of_the_chupacabra: {
    name: 'Night of the Chupacabra',
    text: (n) => `When its attack knocks out an enemy, gains ${n(FEAST)} Attack for the rest of the fight and heals ${n(FEAST_HEAL)}.`,
    tally: { icon: 'feast', hex: '#c02648', label: 'Knockouts', count: (self) => self.memo.feasts ?? 0, say: (n, amount) => `${amount(FEAST) * n} more Attack from the enemies it has knocked out` },
    onFelled: ({ self, battle }) => { self.memo.feasts = (self.memo.feasts ?? 0) + 1; self.atk += flat(self, FEAST); battle.heal(self, flat(self, FEAST_HEAL), self); },
  },

  punchy: {
    name: 'Punchy',
    text: 'When a basic attack gives an enemy its third Stun Counter, every enemy next to it gains 1 too.',
    onStun: ({ self, target, counted, basic, battle }) => {
      if (!counted || !basic) return;
      for (const foe of battle.foesOf(self)) if (areAdjacent(foe.cell, target.cell)) battle.inflict(self, foe, { status: 'counter' });
    },
  },

  curl_up: {
    name: 'Curl Up',
    text: 'Gains 1 Block whenever it gives a unit its third Stun Counter, with its special too.',
    onStun: ({ self, counted, battle }) => { if (counted) battle.inflict(self, self, { status: 'block' }); },
  },

  twin_heads: {
    name: 'Twin Heads',
    text: 'Basic attacks also hit one unit beside the target in the same column, for 70% damage, if nobody stands in front of it.',
    attack: { shape: 'twin', spill: 0.7 },
  },

  rivalry: {
    name: 'Rivalry',
    text: 'In the frontline, does 25% more damage to enemies in its own row. At the end of a round with none there, it moves to a free frontline cell that has one.',
    tag: { icon: 'rivalry', title: 'Rivalry: does 25% more damage to enemies in its own row', when: ({ self }) => depthOf(self.cell) === 2 },
    dealt: ({ self, target }) => (depthOf(self.cell) === 2 && rowOf(self.cell) === rowOf(target.cell) ? 1.25 : 1),
    onRoundOver: ({ self, battle }) => {
      const rows = new Set(battle.foesOf(self).map((foe) => rowOf(foe.cell)));
      if (depthOf(self.cell) !== 2 || rows.has(rowOf(self.cell))) return;
      const free = battle.freeCells(self.side, [...rows].map((row) => cellAt(row, 2)));
      if (!free.length) return;
      const to = battle.rng.pick(free);
      battle.effect(self, 'Rivalry', () => battle.move(self, to), [to], self.side, { quick: true });
    },
  },

  nimble: {
    name: 'Nimble',
    text: 'Has a 25% chance to dodge an attack. Whoever missed it gains 1 Distracted.',
    dodge: 0.25,
    onDodge: ({ self, attacker, battle }) => battle.inflict(self, attacker, { status: 'distracted' }),
  },

  distraction: {
    name: 'Distraction',
    text: 'Basic attacks give the target 1 Distracted.',
    attack: { inflict: [{ status: 'distracted' }] },
  },

  red_herring: {
    name: 'Red Herring',
    text: 'Every round starts with 1 Distracted on each enemy. When the last Red Herring is knocked out, whatever is left of that goes. Whoever knocks one out gains 1 Distracted.',
    onRoundStart: ({ self, battle }) => battle.effect(self, 'Red Herring', () => {
      for (const foe of battle.foesOf(self)) battle.inflict(self, foe, { status: 'distracted', lent: true });
    }, [], null, { quick: true }),
    onKO: ({ self, killer, battle }) => battle.effect(self, 'Red Herring', () => {
      if (killer?.alive) battle.inflict(self, killer, { status: 'distracted' });
      if (!battle.hasTwin(self)) battle.takeBack(self, 'distracted');
    }, killer?.alive ? [killer.cell] : [], 1 - self.side, { quick: true }),
  },

  gore: {
    name: 'Gore',
    text: 'Basic attacks also hit the enemy right behind the target, for 60% damage.',
    attack: { shape: 'pierce', spill: 0.6 },
  },

  bone_thrust: {
    name: 'Bone Thrust',
    text: 'Attacks add 1 Bleed to everyone they hurt. All its damage goes past shields.',
    ignoresShields: true,
    onHit: ({ self, target, battle }) => battle.inflict(self, target, { status: 'bleed' }),
  },

  quillspikes: {
    name: 'Quillspikes',
    text: 'When hurt by a physical melee attack, has a 50% chance to throw back half the damage of its own basic attack, with Quills.',
    onStruck: ({ self, attacker, move, battle }) => {
      if (move.attack !== 'melee' || attacker.kind !== 'physical' || battle.rng.float() >= 0.5) return;
      battle.echo(self, attacker, T.ATTACK_POWER / 2);
      battle.inflict(self, attacker, { status: 'quills', amount: QUILLS });
    },
  },

  quills: {
    name: 'Quills',
    text: 'All its damage leaves 4 to 8 Quills: every later attack on that enemy does 1 more damage for each.',
    onHit: ({ self, target, battle }) => battle.inflict(self, target, { status: 'quills', amount: QUILLS }),
  },

  growing_moss: {
    name: 'Growing Moss',
    text: 'Every round starts with a 50% chance to gain 1 Heal Charge.',
    onRoundStart: ({ self, battle }) => { if (battle.rng.float() < 0.5) battle.addHearts(self, 1); },
  },

  shedded_moss: {
    name: 'Shedded Moss',
    text: (n) => `When knocked out, a random ally moves to its cell and gets a Lifebloom Burst: heals ${n(BLOOM)}, and it and those next to it gain 1 Lifebloom.`,
    onKO: ({ self, battle }) => {
      const heir = battle.rng.pick(battle.alliesOf(self));
      battle.effect(self, 'Shedded Moss', () => {
        battle.move(heir, self.cell);
        battle.heal(heir, flat(self, BLOOM), self);
        for (const ally of battle.alliesOf(self)) if (ally === heir || areAdjacent(ally.cell, heir.cell)) battle.inflict(self, ally, { status: 'lifebloom' });
      }, [self.cell], self.side);
    },
  },

  handicap: {
    name: 'Handicap',
    text: 'When the fight starts, the enemy with the most Attack gains 99 Weaken: its basic attacks do half damage.',
    onFightStart: ({ self, battle }) => {
      const foe = [...battle.foesOf(self)].sort((a, b) => b.atk - a.atk)[0];
      battle.effect(self, 'Handicap', () => battle.inflict(self, foe, { status: 'weaken', amount: 99 }), [foe.cell], 1 - self.side);
    },
  },

  shunting_swipe: {
    name: 'Shunting Swipe',
    text: `Every third basic attack adds 1 Shunt: when the target would use its special it loses its turn, and its charge drops to ${T.SHUNT_CHARGE}.`,
    tally: { icon: 'shunt', hex: '#fb923c', label: 'Shunting Swipe', most: SHUNTS_EVERY, ring: true, count: (self) => (self.memo.swipes ?? 0) % SHUNTS_EVERY, say: (n) => (SHUNTS_EVERY - n === 1 ? 'Its next basic attack adds Shunt' : `${SHUNTS_EVERY - n} more basic attacks until it adds Shunt`) },
    onHit: ({ self, target, basic, battle }) => {
      if (!basic) return;
      self.memo.swipes = (self.memo.swipes ?? 0) + 1;
      if (self.memo.swipes % SHUNTS_EVERY === 0) battle.inflict(self, target, { status: 'shunt' });
    },
  },

  ambush: {
    name: 'Ambush',
    text: 'Goes for enemies in the backline first, and does 25% more damage to them.',
    attack: { pick: 'backline' },
    dealt: ({ target }) => (depthOf(target.cell) === 0 ? 1.25 : 1),
  },

  moment_to_strike: {
    name: 'Moment to Strike',
    text: 'The fuller the target\'s special charge, the more its basic attacks do, up to 40% more.',
    dealt: ({ target, basic }) => (basic ? 1 + (0.4 * target.charge) / T.CHARGE_MAX : 1),
  },

  thunder_charged: {
    name: 'Thunder-Charged',
    text: 'Cannot be stunned. When an ally is stunned, it gains 1 Energized, 1 Strength and 1 Block.',
    immuneTo: 'stun',
    onAllyStunned: ({ self, battle }) => { for (const status of ['energized', 'strength', 'block']) battle.inflict(self, self, { status }); },
  },

  electro_shock: {
    name: 'Electro-shock',
    text: 'Basic attacks add 1 Slow: the enemy takes its next turn last.',
    attack: { inflict: [{ status: 'slow' }] },
  },

  caring_heart: {
    name: 'Caring Heart',
    text: (n) => `Heals itself for ${n(CARE)} at the start of every round. When its Heal Charges heal an ally, they also clear one debuff off it, at random.`,
    onRoundStart: ({ self, battle }) => battle.effect(self, 'Caring Heart', () => battle.heal(self, flat(self, CARE), self), [self.cell], self.side, { quick: true }),
    onHearts: ({ self, patient, battle }) => { if (patient !== self) battle.effect(self, 'Caring Heart', () => battle.washOne(patient), [patient.cell], self.side, { quick: true }); },
  },

  big_softy: {
    name: 'Big Softy',
    text: 'The first time an attack would knock out an ally, Cream Hog trades places with it and takes the blow instead. Once a fight.',
    tally: { icon: 'softy', hex: '#ec6aa8', label: 'Big Softy', most: 1, count: (self) => (self.memo.softy ? 0 : 1), say: () => 'Will take the next blow that would knock out an ally' },
    onAllyFalling: ({ self }) => { if (self.memo.softy) return {}; self.memo.softy = true; return { stepsIn: true }; },
  },

  webbed_claws: {
    name: 'Webbed Claws',
    text: 'Attacks add 1 to 3 Bleed.',
    onHit: ({ self, target, battle }) => battle.inflict(self, target, { status: 'bleed', amount: [1, 2, 3] }),
  },

  go_for_the_eyes: {
    name: 'Go for the Eyes',
    text: 'When hurt by a melee attack, the attacker gains 1 to 3 Bleed.',
    onStruck: ({ self, attacker, move, battle }) => { if (move.attack === 'melee') battle.inflict(self, attacker, { status: 'bleed', amount: [1, 2, 3] }); },
  },
};

/** A passive in words, for a unit whose flat amounts are this many times what they are at level 1. */
export const textOf = (id, might = 1) => {
  const { text } = PASSIVES[id];
  return typeof text === 'function' ? text((n) => flat({ might }, n)) : text;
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
/** What a hook returns, from every passive that has it, put together. */
export const gather = (unit, hook, args) => Object.assign({}, ...listOf(unit).map((passive) => passive[hook]?.({ self: unit, ...args })));
/** The first of a unit's passives to say something about `key`, or undefined. */
export const valueOf = (unit, key) => listOf(unit).find((passive) => passive[key] !== undefined)?.[key];
export const isImmune = (unit, status) => listOf(unit).some((p) => p.debuffImmune || p.immuneTo === status);
/** What a unit's passives have counted up so far, by passive: only those that have begun. */
export const talliesOf = (unit) => Object.fromEntries(unit.passives.filter((id) => PASSIVES[id].tally).map((id) => [id, PASSIVES[id].tally.count(unit)]).filter(([, n]) => n > 0));
/** Badges to show beside a unit right now. */
export const tagsOf = (unit, allies) => listOf(unit).filter((p) => p.tag?.when({ self: unit, allies })).map((p) => p.tag);
