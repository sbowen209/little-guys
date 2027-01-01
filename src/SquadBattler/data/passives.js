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
 *   dodge          number           its chance to take nothing from an attack, or a function of ({ self, move, basic })
 *   phases         true             what it dodges went right through it: it says so, and it is not knocked anywhere either
 *   actsFirst      true             takes its turn before anyone else in the round
 *   leads          true             while it stands, its whole squad takes its turns before anyone in the other one
 *   draws          number           how much of an ally's chance to be picked this Tank takes over, next to the usual
 *   lures          number           how many times as often as anyone else a move with a single target picks it, and no Tank covers it from those
 *   outfoxes       true             an enemy whose basic attack goes astray hits one of its own squad instead
 *   sidesteps      true             an attack that covers more than one cell does nothing to it
 *   immovable      true             nobody else can move it, or trade places with it
 *   enters         true             it is not on the field yet as the fight starts. Its onFightStart comes first, and has to set `self.entering` to false
 *   floats         ({ self })       -> whether it is up in the air where it stands, so that no puddle or sea mine gets to it
 *   thumps         true             its basic attacks add 2 Stun Counters to an enemy without any
 *   petrifies      true             whoever it gives a third Stun Counter turns to stone instead of being stunned
 *   lifts          number           how much more every roll for special charge on its squad is worth, while it stands
 *   neverEnds      true             while it is in the fight, everyone knocked out on either side gets one last turn
 *   lasts          true             it raises stats for good, which in the Redux is for the whole run, or 'honey' for until the next campfire (textOf)
 *   takesOff       'status'         a debuff it takes off an ally the moment it lands, always or with a `takesOffChance`.
 *                                   onTakenOff  ({ self, ally, battle })
 *   dealt          ({ self, target, basic, move, battle })  -> multiplier on damage dealt
 *   taken          ({ self, attacker, move, battle }) -> multiplier on damage taken
 *   shelters       ({ self, ally, battle })           -> multiplier on damage an ally takes from an attack
 *   swings         ({ self })                          -> basic attacks in a turn, 1 unless it says so. Asked once, right before the first
 *   scatters       true             every one of those picks its target anew
 *   flails         { sides, slips, power }   it cannot see. Every basic attack rolls a die with this many sides: up to `slips` it
 *                                   hits an ally beside it, if there is one, and otherwise any of the nine enemy cells, empty or not,
 *                                   with this many times the power, which its `attack` has already
 *   onSwing        ({ self, target, basic, battle })  an attack of its lands, before it is worked out. Can return { shred: true }: all
 *                                                     of it lands on the health, and as much again on any shield
 *   onHit          ({ self, target, main, basic, battle })  after a hit that leaves an enemy standing; main = it was the target
 *   onFelled       ({ self, target, battle })         its attack knocked an enemy out
 *   onStruck       ({ self, attacker, move, amount, battle })  after surviving a hit of that much
 *   onHurt         ({ self, battle })                 it lost health to anything, and is still up
 *   onHeart        ({ self, battle })                 it gained a Heal Charge
 *   onTurn         ({ self, battle })                 it is about to make its basic attack, and nobody taunted it. Can return { rests: true }: it does
 *                                                     something else with its turn
 *   onTurnStart    ({ self, battle })                 it did not lose its turn, and is about to do something with it, special or not
 *   onTasted       ({ self, eater, cells, battle })   an ally licked its honey off the enemies in these cells
 *   onDodge        ({ self, attacker, battle })       it dodged one
 *   onAllyFalling  ({ self, ally, battle })           an attack is about to knock out an ally. Can return { stepsIn: true }: the two trade
 *                                                     places, and it takes the blow instead
 *   onFalling      ({ self, battle })                 it is about to be knocked out, by anything. Can return { stays: health } to stay up
 *   onSaved        ({ self, battle })                 it stayed up, and that has been shown
 *   onBurntOut     ({ self, fallen, battle })         a burn knocked out an enemy
 *   onHatched      ({ self, battle })                 it is back on its feet after it laid an egg (battle.layEgg)
 *   onStun         ({ self, target, counted, basic, battle })  it stunned an enemy; counted = with a third Stun Counter
 *   onAllyStunned  ({ self, ally, battle })           an ally that was not stunned yet is now
 *   onFoeStunned   ({ self, target, battle })         an enemy that was not stunned yet is now, whoever did it
 *   onPuddle       ({ self, battle })                 it moved into a small puddle that was made for it
 *   onGone         ({ self, killer, battle })         it was knocked out, also when that ended the fight. onKO comes after it
 *   onAttackDone   ({ self, target, battle })         after the whole action, target still standing
 *   onAttacked     ({ self, basic, target, done, battle })  after the whole action, whatever became of the target, if there was one. `done` is the damage it did
 *   onTurnOver     ({ self, battle })                 its turn is over, and it did not lose it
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

import { CELLS, adjacentCells, areAdjacent, cellAt, depthOf, rowOf } from '../rules/grid.js';
import { flat } from '../rules/levels.js';
import { TUNING as T } from '../rules/tuning.js';
import { GROUND } from './ground.js';
import { STATUSES, isDebuff } from './statuses.js';
import { ROLE } from '../../Pets/data/constants.js';

const percent = (n) => `${Math.round(n * 100)}%`;

/** Lovey and Dovey: how much less Dovey takes, and the share of their damage that shields the other. Apart, and side by side. */
const [SHELTER, SHELTER_BESIDE] = [0.06, 0.1];
const [SHARED, SHARED_BESIDE] = [0.25, 0.3];
/** A target on its own takes this much more from Solar Mane. */
const LONE = 0.15;
/** Its chance to blind a neighbour. The notes have it every time, which was worth three points of power. */
const DAZZLE = 0.5;
/** Its chance to take a Burn off an ally. The notes have it every time, which left Fluffy and Emboar nothing to do. */
const DOUSE = 0.5;
const STOMACH = 15;
const FEAST = 32;
const FEAST_HEAL = 55;
const BLOOM = 80;
const GEYSER = 14;
const STORM = 6;
const RALLY = 20;
const CUTS = 2;
const SHARP = 1 + T.SHARP;
const SHUNTS_EVERY = 3;
const QUILLS = [3, 4, 5, 6, 7];
const CARE = 8;
const LIVES = 9;
/** Fuzzy and Fluffy: how much more they do to an enemy with no health left, next to one that is unhurt. */
const RUTHLESS = 0.5;
/** Cupig: how much likelier it is to be picked, and what is left of the damage. The half is the owner's number. */
const [LURE, DOTING] = [2, 0.5];
/** Cavacabra: the die it rolls, up to what it hits a friend, and how much harder it hits an enemy. */
const FLAIL = { sides: 10, slips: 1, power: 3 };
/** Shiva: the share of her health she gets up with, the first time and the second. */
const COMEBACKS = [0.5, 1];
const comebacksOf = (self) => COMEBACKS.length - (self.memo.falls ?? 0);
/** Garou: the power of a sweep, and of a bump when a gale sends an enemy into another one. */
const SWEEP = 16;
const BUMP = T.ATTACK_POWER / 3;
/** Renekton: how many mines he lays as a fight begins (the owner). */
const MINES = 2;
/** Marinska: the share of a basic attack that heals her, and her chances to dodge in the backline: a melee attack on her alone, and anything else (the owner). */
const DRINKS = 0.35;
const [ALOOF, WARY] = [5 / 6, 1 / 6];
/** She is in the air there (the owner). */
const isUp = ({ self }) => depthOf(self.cell) === 0;
/** Sorrow's Children, who stand by Remielle, and the chance that a basic attack goes right through one of them (the friend). */
const CHILDREN = ['sorrows_son', 'sorrows_daughter'];
const MISTY = 0.5;
/** The share of what their basic attacks do that shields her, and the most of that she can have at a time, on every level (the owner, 1 January 2027). */
const [LINKED, LINKED_MOST] = [0.5, 100];
/** In the air, and not on her way down. */
const isAloft = ({ status, memo }) => Boolean(status.aloft) && !memo.grounded;
/** Punchadillo Creed: how many times its usual damage it does to someone who is stunned. */
const LIGHTS_OUT = 3;
/** Clay Pigeon: what is left of the damage from whoever it taunted, and how much more it does to whoever hurt it, for each share of its health that took. */
const DUCKED = 0.25;
const [GRUDGE, GRUDGE_MOST] = [7, 1.5];
/** Stellar Peacock: how much more its squad charges, and what a Heal Charge does for someone. */
const AURA = 0.15;
const GLOW = 9;
/** Honey: what its honey heals, how often it would rather eat, and how often a bee stings. */
const [HONEY_HEAL, SNACKS, STINGS] = [22, 1 / 3, 0.25];
/** Said over an enemy once the bonus is this high. */
const RUTHLESS_SHOWN = 0.3;
/** Syrup: how much more a basic attack does for each Poison on its target. */
const VENOM = 0.06;
const [SPRAY, BARBS] = [[1, 2, 3], [1, 2, 3]];
/** Squash: what each kind of debuff on it adds to its damage. One that stacks adds less, for each of the first few stacks. */
const [PEEVED, PEEVED_STACK, PEEVED_STACKS] = [0.08, 0.02, 5];


const peeveOf = ({ status }) => Object.keys(status).filter(isDebuff).reduce((n, key) => n + (STATUSES[key].counted ? Math.min(PEEVED_STACKS, status[key].amount) * PEEVED_STACK : PEEVED), 0);
const livesOf = (self) => self.memo.lives ?? LIVES;
/** One taste of honey, whoever has it. */
const taste = (bear, eater, battle) => {
  battle.heal(eater, flat(bear, HONEY_HEAL), bear);
  battle.raise(eater, T.SWEET, 'sweet');
  battle.inflict(bear, eater, { status: 'energized' });
};
const snack = (self, battle, turn = false) => battle.effect(self, 'Snack Time', () => taste(self, self, battle), [self.cell], self.side, { turn });
/** Lovey is the husband, blue, and the Tank. Dovey is the wife, pink, and the Healer. Each finds the other by the passive only that one has. */
const loveyOf = (self, battle) => battle.petsOf(self).find((ally) => ally.passives.includes('loving_husband'));
const doveyOf = (self, battle) => battle.petsOf(self).find((ally) => ally.passives.includes('loving_wife'));
/** After a basic attack, a share of the damage becomes a shield on the other one. */
const shieldsMate = (name, whose, mate, mateOf) => ({
  name,
  text: `${whose} basic attacks give ${mate} a shield for ${percent(SHARED)} of the damage they did, or ${percent(SHARED_BESIDE)} when the two stand next to each other.`,
  onAttacked: ({ self, basic, done, battle }) => {
    const other = basic && done > 0 && mateOf(self, battle);
    if (other) battle.effect(self, name, () => battle.shield(other, Math.round(done * (areAdjacent(self.cell, other.cell) ? SHARED_BESIDE : SHARED)), self), [other.cell], self.side, { quick: true });
  },
});

/* For Sticky Paws, at the end. */
/** Honey that sticks to a pet: from the Honey Badger, and from another Honey. */
const HONEYS = ['sticky', 'honeycoat'];
const honeyOn = ({ status }) => HONEYS.reduce((n, key) => n + (status[key]?.amount ?? 0), 0);
const stepsTo = (a, b) => Math.abs(depthOf(a) - depthOf(b)) + Math.abs(rowOf(a) - rowOf(b));
/** Whoever, or whichever cell, is the fewest steps away. A tie is drawn. */
const nearest = (list, from, battle, cellOf = (cell) => cell) => {
  const least = Math.min(...list.map((item) => stepsTo(from, cellOf(item))));
  return battle.rng.pick(list.filter((item) => stepsTo(from, cellOf(item)) === least));
};
/* The two wild hellhounds. */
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

/** Takes a Leader's Mark off whoever has it. */
const unmark = (self, battle) => battle.clearFrom(self, 'marked');
const ascend = (self, battle) => {
  if (self.status.simian) return;
  battle.effect(self, 'Super Simian', () => battle.raise(self, T.SIMIAN, 'simian'), [self.cell], self.side);
};

export const PASSIVES = {
  /* ── The farm pets ──────────────────────────────────────────────── */
  ruthless: {
    name: 'Ruthless',
    text: `The less health its target has left, the more damage it does, up to ${percent(RUTHLESS)} more. It also goes for hurt enemies more often: up to ${1 + T.LEAN_HURT} times as often as for one in full health.`,
    attack: { lean: 'hurt' },
    dealt: ({ target, battle }) => {
      const more_ = RUTHLESS * (1 - target.hp / target.maxHp);
      if (more_ >= RUTHLESS_SHOWN) battle.mark(target, 'ruthless');
      return 1 + more_;
    },
  },

  leader: {
    name: 'Leader',
    text: `The enemy it damages with a basic attack is Marked, and takes ${percent(T.MARKED)} more damage from every attack, whoever makes it. The Mark moves on when Fuzzy attacks someone else, and goes when Fuzzy is knocked out.`,
    onHit: ({ self, target, main, basic, battle }) => {
      if (!basic || !main || target.status.marked?.source === self.uid) return;
      unmark(self, battle);
      battle.inflict(self, target, { status: 'marked' });
    },
    onKO: ({ self, battle }) => unmark(self, battle),
  },

  flames_of_hades: {
    name: 'Flames of Hades',
    text: 'Basic attacks have a 50% chance to add 1 Burn. When a burn knocks out an enemy, its special charge fills up.',
    attack: { inflict: [{ status: 'burn', chance: 0.5 }] },
    onBurntOut: ({ self, fallen, battle }) => battle.effect(self, 'Flames of Hades', () => battle.addCharge(self, T.CHARGE_MAX, { show: true }), [fallen.cell], fallen.side),
  },

  /* Lovey's */
  loving_husband: {
    name: 'Loving Husband',
    text: `While Lovey stands, Dovey takes ${percent(SHELTER)} less damage from attacks, or ${percent(SHELTER_BESIDE)} less when the two stand next to each other.`,
    shelters: ({ self, ally, battle }) => {
      if (ally !== doveyOf(self, battle)) return 1;
      battle.mark(ally, 'sheltered');
      return 1 - (areAdjacent(self.cell, ally.cell) ? SHELTER_BESIDE : SHELTER);
    },
  },
  protecting_husband: shieldsMate('Protecting Husband', 'His', 'Dovey', doveyOf),

  /* Dovey's */
  loving_wife: {
    name: 'Loving Wife',
    text: 'When her Heal Charges heal an ally, they heal Lovey for the same amount too, wherever he stands.',
    onHearts: ({ self, battle }) => {
      const lovey = loveyOf(self, battle);
      if (lovey) battle.effect(self, 'Loving Wife', () => battle.heal(lovey, flat(self, self.def_.hearts), self), [lovey.cell], self.side);
    },
  },
  protecting_wife: shieldsMate('Protecting Wife', 'Her', 'Lovey', loveyOf),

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

  poison_spray: {
    name: 'Poison Spray',
    text: `Basic attacks add ${Math.min(...SPRAY)} to ${Math.max(...SPRAY)} Poison, and do ${percent(VENOM)} more damage for each Poison already on the target.`,
    attack: { inflict: [{ status: 'poison', amount: SPRAY }] },
    dealt: ({ target, basic }) => (basic ? 1 + VENOM * (target.status.poison?.amount ?? 0) : 1),
  },

  poison_barbs: {
    name: 'Poison Barbs',
    text: `Whoever hits it with an attack gains ${Math.min(...BARBS)} to ${Math.max(...BARBS)} Poison.`,
    onStruck: ({ self, attacker, battle }) => { battle.mark(self, 'barbed'); battle.inflict(self, attacker, { status: 'poison', amount: BARBS }); },
  },

  honeycoat: {
    name: 'Honeycoat', lasts: 'honey',
    text: (n) => `It never hits anyone itself. Basic attacks cover the target in a Honey Coat, and the bees that come for the honey do the damage, with a ${percent(STINGS)} chance to add 1 Poison. The next ally who hits that enemy with a basic attack licks the honey off: it heals ${n(HONEY_HEAL)}, gains 1 Energized, and every stat goes up by ${percent(T.SWEET)} for the rest of the fight.`,
    attack: { inflict: [{ status: 'honeycoat' }, { status: 'poison', chance: STINGS }] },
    onTasted: ({ self, eater, cells, battle }) => battle.effect(self, 'Honeycoat', () => { for (let i = 0; i < cells.length; i += 1) taste(self, eater, battle); }, cells, 1 - self.side),
  },

  snack_time: {
    name: 'Snack Time', lasts: 'honey',
    text: (n) => `Every turn there is a 1 in ${Math.round(1 / SNACKS)} chance that it does not attack, and snacks on some honey instead: it heals ${n(HONEY_HEAL)}, gains 1 Energized, and every stat goes up by ${percent(T.SWEET)} for the rest of the fight. It always has a snack after its special.`,
    onTurn: ({ self, battle }) => { if (battle.rng.float() >= SNACKS) return {}; snack(self, battle, true); return { rests: true }; },
    onAttacked: ({ self, basic, battle }) => { if (!basic) snack(self, battle); },
  },

  surprise: {
    name: 'Surprise Party',
    text: 'When the fight starts, every pet on both sides gains a random buff and a random debuff, itself too.',
    legendary: true,
    onFightStart: ({ self, battle }) => {
      const guests = [...battle.petsOf(self), ...battle.foesOf(self).filter((foe) => !foe.minion)];
      // One party a fight, however many of them came.
      if (guests.some((guest) => guest.memo.partied)) return;
      self.memo.partied = true;
      battle.effect(self, 'Surprise Party', () => {
        for (const guest of guests) {
          battle.randomBuffs(self, guest, 1, { liked: true });
          battle.randomDebuffs(self, guest, 1, { liked: true });
        }
      }, [self.cell], self.side);
    },
  },

  cake: {
    name: 'Cake',
    text: 'When its Heal Charges heal an ally, that ally also gains two random buffs: Block, Zaptap, Strength, Lifebloom, Energized or Sweet Tooth.',
    onHearts: ({ self, patient, battle }) => { if (patient !== self) battle.effect(self, 'Cake', () => battle.randomBuffs(self, patient, 2), [patient.cell], self.side); },
  },

  rainbow_reincarnation: {
    name: 'Rainbow Reincarnation',
    text: 'The first time it is knocked out, it comes back when the next round starts, with 1 health, in a random free cell. Then every ally gains a random buff, and every enemy a random debuff.',
    onKO: ({ self, battle }) => {
      if (self.memo.reborn) return;
      self.memo.reborn = true;
      battle.effect(self, 'Leaves an egg', () => battle.layEgg(self), [self.cell], self.side);
    },
    onHatched: ({ self, battle }) => battle.effect(self, 'Rainbow Reincarnation', () => {
      battle.mark(self, 'reborn');
      for (const ally of battle.alliesOf(self)) if (ally !== self) battle.randomBuffs(self, ally, 1);
      for (const foe of battle.foesOf(self)) battle.randomDebuffs(self, foe, 1);
    }, [self.cell], self.side),
  },

  fight_never_ends: {
    name: 'Fight Never Ends',
    text: 'Everyone knocked out while Squash is in the fight, on either side and Squash too, takes one last turn right away, special and all. They cannot be healed or hurt any more, and go down when it is over. If that turn knocks out the last enemy, it wins the fight.',
    legendary: true,
    neverEnds: true,
  },

  peeved_off: {
    name: 'Peeved Off',
    tally: { icon: 'peeved', hex: '#dc2626', label: 'Peeved Off', quiet: true, count: (self) => Math.round(peeveOf(self) * 100), say: (n) => `Does ${n}% more damage, for the debuffs on it` },
    text: `Does ${percent(PEEVED)} more damage for each debuff on it. Those that stack add ${percent(PEEVED_STACK)} for each stack instead, up to ${PEEVED_STACKS} of a kind.`,
    dealt: ({ self }) => 1 + peeveOf(self),
  },

  super_simian: {
    name: 'Super Simian', lasts: true,
    text: `The first time an ally is knocked out, it becomes a Super Simian: every stat is ${percent(T.SIMIAN)} higher for the rest of the fight, and nothing takes that away.`,
    onAnyKO: ({ self, fallen, battle }) => { if (fallen.side === self.side) ascend(self, battle); },
    // One that fell while Squash was in Perdition counts when it is back.
    onRoundStart: ({ self, battle }) => { if (battle.hasLost(self)) ascend(self, battle); },
  },

  soul_toll: {
    name: 'Soul Toll',
    text: `Every time anyone in the arena is knocked out, on either side, it gains a Soul: ${percent(T.SOUL_POWER)} more damage for the rest of the fight.`,
    legendary: true,
    dealt: ({ self }) => 1 + (self.status.soul?.amount ?? 0) * T.SOUL_POWER,
    onAnyKO: ({ self, battle }) => battle.effect(self, 'Soul Toll', () => battle.inflict(self, self, { status: 'soul' }), [self.cell], self.side, { quick: true }),
  },

  /* ── The Little Guys (heroes.js) ────────────────────────────────── */
  not_done_yet: {
    name: 'Not Done Yet', lasts: true,
    text: `The first time she is knocked down, she gets up at once with ${percent(COMEBACKS[0])} of her health. The second time she comes back transformed: in full health, with every stat ${percent(T.RISEN)} higher for the rest of the fight. The third time she is out. Both times she loses every debuff that can be cleared, and every buff that can be taken off her.`,
    legendary: true,
    tally: { icon: 'comeback', hex: '#e11d2e', label: 'Comebacks left', most: COMEBACKS.length, count: comebacksOf, say: (n) => (n === 1 ? 'Gets up once more, transformed' : `Gets up ${n} more times`) },
    onFalling: ({ self }) => {
      if (!comebacksOf(self)) return {};
      self.memo.falls = (self.memo.falls ?? 0) + 1;
      return { stays: 1 };
    },
    onSaved: ({ self, battle }) => {
      const last = !comebacksOf(self);
      battle.effect(self, last ? 'Transformed' : 'Not Done Yet', () => {
        battle.washAll(self);
        battle.strip(self);
        if (last) battle.raise(self, T.RISEN, 'risen');
        else battle.mark(self, 'got_up');
        battle.revive(self, COMEBACKS[self.memo.falls - 1]);
      }, [self.cell], self.side);
    },
  },

  no_holds_barred: {
    name: 'No Holds Barred',
    text: 'She has no special charge. Every turn she makes a basic attack, and then uses one of her three specials, at random but never the same one twice in a row. Once Transformed all three are stronger.',
  },

  /** What it does is in src/Redux/rules/run.js: there are no zones in a fight. */
  looking_for_trouble: {
    name: 'Looking for Trouble',
    text: 'In the swamp: when she comes to the last zone before a Rest and has not fought in the two before it, a fight waits there for sure, and never an easy one. An event that takes her past it, or a support who decides what is there, goes first.',
  },

  master_of_the_winds: {
    name: 'Master of the Winds',
    text: 'Every round starts with a tornado that sweeps one row of the enemy grid, and then one column, both at random. Each does air damage to everyone there, and whoever is hit gains 1 Stun Counter, also when both hit them.',
    legendary: true,
    onRoundStart: ({ self, battle }) => {
      const foes = 1 - self.side;
      /** One Stun Counter a round for anybody, at most (the friend, 31 December 2026). */
      const dazed = new Set();
      for (const line of [rowOf, depthOf]) {
        // The first one can be the end of them.
        if (!battle.foesOf(self).length) return;
        const which = Math.floor(battle.rng.float() * 3);
        const cells = CELLS.filter((cell) => line(cell) === which);
        battle.effect(self, 'Master of the Winds', () => {
          for (const foe of cells.map((cell) => battle.at(foes, cell)).filter(Boolean)) {
            battle.echo(self, foe, SWEEP);
            if (!dazed.has(foe)) battle.inflict(self, foe, { status: 'counter' });
            dazed.add(foe);
          }
        }, cells, foes, { always: true });
      }
    },
  },

  gale: {
    name: 'Gale',
    text: 'Basic attacks send the target to a random cell next to it on its own grid. If another enemy stands there, nobody moves: both of them take a third of the usual damage and gain 1 Stun Counter.',
    attack: { shove: 'gust', bump: BUMP },
  },

  pounce: {
    name: 'Pounce',
    text: 'After stunning anyone, the next turn with a basic attack has two of them. Each picks its target anew.',
    tally: { icon: 'pounce', hex: '#60a5fa', label: 'Two basic attacks next', count: (self) => Number(Boolean(self.memo.pounces)), say: () => 'Its next turn with a basic attack has two of them' },
    scatters: true,
    onStun: ({ self }) => { self.memo.pounces = true; },
    swings: ({ self }) => { const twice = self.memo.pounces; self.memo.pounces = false; return twice ? 2 : 1; },
  },

  /* Renekton's */
  minefield: {
    name: 'Minefield',
    text: `Starts the fight by laying ${MINES} sea mines in free enemy cells. There are never more than ${T.MOST_MINES} of his. One goes off for massive damage when an enemy is moved into it, or when the tide carries it into one, and everyone next to that takes ${percent(T.SEA_SPLASH)} of it.`,
    legendary: true,
    onFightStart: ({ self, battle }) => battle.sow(self, MINES, 'Minefield'),
  },

  thick_hide: {
    name: 'Thick Hide', lasts: true,
    text: 'No debuff sticks to him, not even a stun. Every round starts with 1 Block for him, unless he still has one.',
    debuffImmune: true,
    onRoundStart: ({ self, battle }) => { if (!self.status.block) battle.effect(self, 'Thick Hide', () => battle.inflict(self, self, { status: 'block' }), [self.cell], self.side, { quick: true }); },
  },

  shove_off: {
    name: 'Shove Off',
    text: 'Basic attacks knock the target one cell away from him: straight back, or at an angle when it stands in another row. Where that way is blocked it goes as far along it as it can. A sea mine in its way goes off.',
    attack: { shove: 'vector' },
  },

  /* Marinska's */
  pool_of_blood: {
    name: 'Pool of Blood', enters: true,
    text: 'She is nowhere to be seen as the fight starts. A pool of blood rises under the whole enemy team and does heavy damage to all of them, once. What it draws out of them gathers above her cell, and she comes down out of it, healed for all of that damage.',
    legendary: true,
    onFightStart: ({ self, battle }) => {
      const before = self.stats.damage;
      battle.effect(self, 'Pool of Blood', () => { for (const foe of battle.foesOf(self)) battle.echo(self, foe, T.BLOOD_POOL); }, CELLS, 1 - self.side, { always: true, settles: false });
      self.entering = false;
      battle.effect(self, 'Descends', () => battle.drink(self, self.stats.damage - before), [self.cell], self.side, { always: true });
    },
  },

  blood_drinker: {
    name: 'Blood Drinker',
    text: `Basic attacks heal her for ${percent(DRINKS)} of the damage they did.`,
    onAttacked: ({ self, basic, target, done, battle }) => { if (basic && done > 0) battle.effect(self, 'Blood Drinker', () => battle.drink(self, done * DRINKS), [self.cell], self.side, { quick: true, from: target }); },
  },

  airborne: {
    name: 'Airborne',
    text: 'In the backline she is up in the air: she dodges 5 in 6 basic melee attacks on her alone, and 1 in 6 of everything else: specials, attacks from afar and those on an area. Nothing that lies on the ground gets to her there, like puddles and sea mines.',
    tag: { icon: 'airborne', title: 'Airborne: dodges 5 in 6 basic melee attacks and 1 in 6 others. Puddles and sea mines do not get to her', when: isUp },
    floats: isUp,
    dodge: ({ self, move, basic }) => (!isUp({ self }) ? 0 : basic && move.attack === 'melee' && (move.shape ?? 'single') === 'single' ? ALOOF : WARY),
  },

  /* Remielle's */
  ram_force: {
    name: 'Ram Force',
    text: `As the fight starts she rises into the air, if she has at least ${T.GROUNDED} health. Her basic attacks carry her to the free enemy cell with the most enemies next to it. She hits all of those and knocks them a cell away from her. Whoever runs into the edge or into somebody else takes ${T.RAM_SLAM} power more, and so does whoever is in the way. Then she is back on her side, in the free cell where the enemies are most likely to go for her. Below ${T.GROUNDED} health she comes down, and stays down until the next fight.`,
    attack: { aloft: { shape: 'splash', gap: 'widest', rams: true, slam: T.RAM_SLAM, vfx: 'ramforce' } },
    onFightStart: ({ self, battle }) => {
      if (self.hp < T.GROUNDED) { self.memo.grounded = true; return; }
      battle.effect(self, 'Ram Force', () => battle.inflict(self, self, { status: 'aloft' }), [self.cell], self.side);
    },
    onHurt: ({ self, battle }) => {
      if (!isAloft(self) || self.hp >= T.GROUNDED) return;
      self.memo.grounded = true;
      battle.after(() => {
        if (self.alive) battle.effect(self, 'Comes down', () => { battle.clear(self, 'aloft'); battle.mark(self, 'grounded'); }, [self.cell], self.side);
      });
    },
  },

  sorrow: {
    name: 'Sorrow',
    text: `As the fight starts, Sorrow's Children come to her side: two ghosts, Cass and Nero, in free cells next to her, as far as there is room. Half of all basic attacks go right through them, and half the damage of their own becomes a shield for her, up to ${LINKED_MOST}, which is gone when the fight is over. Their special, Wrap, pulls an enemy over to her side for a while, who takes every blow that is meant for her. They are gone when the fight is over as well.`,
    legendary: true,
    onFightStart: ({ self, battle }) => {
      const cells = battle.freeCells(self.side, battle.cells(CELLS.length)).filter((cell) => areAdjacent(cell, self.cell)).slice(0, CHILDREN.length);
      // With room for only one of them, either can come.
      const who = battle.rng.float() < 0.5 ? CHILDREN : CHILDREN.toReversed();
      if (cells.length) battle.effect(self, 'Sorrow', () => cells.forEach((cell, i) => battle.summon(self, who[i], [cell])), cells, self.side);
    },
  },
  /* And those of her Children (minions.js) */
  spectral_barrier: {
    name: 'Spectral Barrier',
    text: `A basic attack on it has a ${percent(MISTY)} chance to go right through it: no damage, and nothing that comes with it.`,
    phases: true,
    dodge: ({ basic }) => (basic ? MISTY : 0),
  },
  spectral_link: {
    name: 'Spectral Link',
    text: `Basic attacks give Remielle a shield for ${percent(LINKED)} of the damage they did. She can have ${LINKED_MOST} of it at a time, and it is gone when the fight is over.`,
    onAttacked: ({ self, basic, dealt, battle }) => {
      const { owner } = self;
      if (basic && dealt > 0 && owner?.alive && !owner.away) battle.effect(self, 'Spectral Link', () => battle.shield(owner, Math.round(dealt * LINKED), owner, { upTo: LINKED_MOST }), [owner.cell], owner.side, { quick: true });
    },
  },

  head_maid: {
    name: 'Head Maid',
    text: 'At the start of each of her turns she clears one debuff, all stacks of it, off a pet next to her, or off herself if none of them has any. She cannot clear a stun.',
    onTurnStart: ({ self, battle }) => {
      const beside = battle.besideOf(self).filter((ally) => !ally.decoy && battle.stainsOn(ally));
      // Pets go before her (the owner, 1 January 2027), and she goes before what was only called up, like her own ghosts.
      const stained = [beside.filter((ally) => !ally.minion), [self].filter(battle.stainsOn), beside].find((group) => group.length);
      if (!stained) return;
      const most = Math.max(...stained.map(battle.stainsOn));
      const one = battle.rng.pick(stained.filter((ally) => battle.stainsOn(ally) === most));
      battle.effect(self, 'Head Maid', () => battle.washOne(one), [one.cell], self.side);
    },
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

  /* ── What only variants have. The owner's numbers for Nine Lives, the rest is ours ── */
  nine_lives: {
    name: 'Nine Lives',
    text: 'Has nine lives. When it would be knocked out it loses one instead, leaps to a random free cell, comes back with a ninth of its health and gains 1 Strength. Without any left it is knocked out.',
    legendary: true,
    tally: { icon: 'lives', hex: '#e07a12', label: 'Lives left', most: LIVES, count: livesOf, say: (n) => `${n} of its nine lives left` },
    onFalling: ({ self }) => {
      self.memo.lives = Math.max(0, livesOf(self) - 1);
      return self.memo.lives ? { stays: 1 } : {};
    },
    onSaved: ({ self, battle }) => {
      const to = battle.rng.pick(battle.freeCells(self.side)) ?? self.cell;
      battle.effect(self, 'Nine Lives', () => { battle.move(self, to); battle.revive(self, 1 / LIVES); battle.inflict(self, self, { status: 'strength' }); }, [to], self.side);
    },
  },

  outfoxed: {
    name: 'Outfoxed',
    text: `When a Distracted enemy's basic attack goes astray, it hits one of its own squad instead, chosen at random, for ${percent(T.OUTFOXED)} of its usual damage. With nobody else there it goes astray as usual.`,
    legendary: true,
    outfoxes: true,
  },

  too_cute: {
    name: 'Too Cute to Hurt',
    text: `An enemy whose attack has a single target picks it ${LURE === 2 ? 'twice' : `${LURE} times`} as often as anyone else it could pick, Tanks or not. Then it cannot bring itself to hit hard: those attacks do ${percent(1 - DOTING)} less damage to it. Attacks on an area do neither.`,
    legendary: true,
    lures: LURE,
    taken: ({ self, move, battle }) => {
      if (move.shape !== 'single') return 1;
      battle.mark(self, 'too_cute');
      battle.look(self, 'bonk');
      return DOTING;
    },
  },

  honey_trap: {
    name: 'Honey Trap',
    text: `As long as it stands, honey lies between the squads. An enemy who crosses it for a melee attack gains 1 ${STATUSES.sticky.label}, up to ${T.STICKY_MOST}, and each makes all its attacks ${percent(T.STICKY)} weaker. An ally who does has a ${percent(T.HONEY_BLOCK)} chance to gain 1 ${STATUSES.block.label}, if it has none.`,
    legendary: true,
    onFightStart: ({ self, battle }) => battle.effect(self, 'Honey Trap', () => battle.layRoad(self, { name: 'Honey Trap', kind: 'honey', whileUp: true, give: [{ status: 'block', upTo: 1, chance: T.HONEY_BLOCK }], inflict: [{ status: 'sticky', upTo: T.STICKY_MOST }] }), [self.cell], self.side, { always: true }),
  },

  first_frost: {
    name: 'First Frost',
    text: 'While it stands, its whole team takes its turns first every round, and then the whole enemy team. Whoever is Slowed still goes last. With one of these on each side, the teams take turns as usual.',
    legendary: true,
    leads: true,
    onFightStart: ({ self, battle }) => battle.effect(self, 'First Frost', () => {}, [self.cell], self.side, { always: true }),
  },

  dangerous: {
    name: 'Let\'s Get Dangerous',
    text: 'Attacks twice every turn, and each time any enemy at random, whoever stands in front of it or covers it. It cannot be taunted.',
    legendary: true,
    immuneTo: 'taunt',
    scatters: true,
    swings: () => 2,
    attack: { pick: 'anyone' },
  },

  blind_as_a_bat: {
    name: 'Blind as a Bat',
    text: `Cannot see who it attacks, and cannot be made any blinder. Every basic attack rolls a ${FLAIL.sides}-sided die. On a ${FLAIL.slips} it hits an ally next to it, if there is one. On anything else it swings at one of the nine enemy cells at random, empty or not, for ${FLAIL.power} times the damage.`,
    legendary: true,
    immuneTo: 'blind',
    flails: FLAIL,
    attack: { power: T.ATTACK_POWER * FLAIL.power },
  },

  lights_out: {
    name: 'Lights Out',
    text: `Its attacks do ${LIGHTS_OUT} times the damage to an enemy that is stunned, its special too, and send it flying back along its row, as far as there is room. A basic attack goes for a stunned enemy if it can reach one.`,
    legendary: true,
    attack: { pick: 'stunned' },
    dealt: ({ self, target, battle }) => {
      if (!target.status.stun) return 1;
      (self.memo.dazed ??= new Set()).add(target.uid);
      battle.mark(target, 'lights_out');
      battle.look(target, 'lightsout');
      return LIGHTS_OUT;
    },
    onHit: ({ self, target }) => { if (self.memo.dazed?.has(target.uid)) (self.memo.flung ??= []).push(target); },
    onFelled: ({ self, target }) => { if (self.memo.dazed?.has(target.uid)) (self.memo.flung ??= []).push(target); },
    onAttacked: ({ self, battle }) => {
      const flung = self.memo.flung ?? [];
      Object.assign(self.memo, { dazed: null, flung: null });
      for (const target of flung) battle.knockBack(self, target);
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
    text: 'When an attack hits Scruffy and others at once, everyone it hits takes 15% less damage.',
    softensAreas: 0.85,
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
    text: 'Goes for enemies already damaged this round, the most hurt first, and does 10% more damage for each time they were.',
    attack: { pick: 'hurt' },
    dealt: ({ target }) => 1 + target.hurt * 0.1,
  },

  chain_lightning: {
    name: 'Chain Lightning',
    text: 'Basic attacks have a 1 in 3 chance to jump to another enemy for 50% damage. Every jump can jump again.',
    attack: { shape: 'leap', leap: { chances: [1 / 3], keep: 0.5 } },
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
    text: 'Basic attacks also hit one unit beside the target in the same column, for 75% damage, if nobody stands in front of it.',
    attack: { shape: 'twin', spill: 0.75 },
  },

  rivalry: {
    name: 'Rivalry',
    text: 'In the frontline, does 30% more damage to enemies in its own row. At the end of a round with none there, it moves to a free frontline cell that has one.',
    tag: { icon: 'rivalry', title: 'Rivalry: does 30% more damage to enemies in its own row', when: ({ self }) => depthOf(self.cell) === 2 },
    dealt: ({ self, target }) => (depthOf(self.cell) === 2 && rowOf(self.cell) === rowOf(target.cell) ? 1.3 : 1),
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
    text: 'Basic attacks also hit the enemy right behind the target, for 50% damage.',
    attack: { shape: 'pierce', spill: 0.5 },
  },

  bone_thrust: {
    name: 'Bone Thrust',
    text: 'Attacks add 1 Bleed to everyone they hurt. All its damage goes past shields.',
    ignoresShields: true,
    onHit: ({ self, target, battle }) => battle.inflict(self, target, { status: 'bleed' }),
  },

  quillspikes: {
    name: 'Quillspikes',
    text: 'When hurt by a physical melee attack, has a 50% chance to hit back as hard as its own basic attack, with Quills.',
    onStruck: ({ self, attacker, move, battle }) => {
      if (move.attack !== 'melee' || attacker.kind !== 'physical' || battle.rng.float() >= 0.5) return;
      battle.echo(self, attacker, T.ATTACK_POWER);
      battle.inflict(self, attacker, { status: 'quills', amount: QUILLS });
    },
  },

  quills: {
    name: 'Quills',
    text: `All its damage leaves ${QUILLS[0]} to ${QUILLS.at(-1)} Quills: every later attack on that enemy does 1 more damage for each.`,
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
      const heir = battle.rng.pick(battle.petsOf(self));
      if (!heir) return;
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
    text: 'Cannot be stunned. When an ally is stunned, it gains 1 Energized, 1 Strength and 1 Block, each only if it has none.',
    immuneTo: 'stun',
    onAllyStunned: ({ self, battle }) => { for (const status of ['energized', 'strength', 'block']) if (!self.status[status]) battle.inflict(self, self, { status }); },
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
    text: 'The first time an attack would knock out an ally, the two trade places, and the hog takes the blow instead. Once a fight.',
    tally: { icon: 'softy', hex: '#ec6aa8', label: 'Big Softy', most: 1, count: (self) => (self.memo.softy ? 0 : 1), say: () => 'Will take the next blow that would knock out an ally' },
    onAllyFalling: ({ self }) => { if (self.memo.softy) return {}; self.memo.softy = true; return { stepsIn: true }; },
  },

  ironback: {
    name: 'Ironback',
    text: 'Every round starts with 1 Block for itself, or 2 if it still had any when the last round ended.',
    onRoundStart: ({ self, battle }) => battle.effect(self, 'Ironback', () => battle.inflict(self, self, { status: 'block', amount: self.memo.kept ? 2 : 1 }), [self.cell], self.side, { quick: true }),
    onRoundOver: ({ self }) => { self.memo.kept = Boolean(self.status.block); },
  },

  hold_the_line: {
    name: 'Hold the Line',
    text: 'Covers allies twice as well as other Tanks: next to it, an ally is not picked at all while the Badger can be. When an ally is knocked out, it moves to that cell.',
    draws: 2,
    onAnyKO: ({ self, fallen, battle }) => {
      if (fallen.side !== self.side || !battle.freeCells(self.side, [fallen.cell]).length) return;
      battle.effect(self, 'Hold the Line', () => battle.move(self, fallen.cell), [fallen.cell], self.side, { quick: true });
    },
  },

  sun_spot: {
    name: 'Sun Spot',
    text: `Goes for enemies with an ally next to them first, and its basic attacks have a ${percent(DAZZLE)} chance to give one of those neighbours 1 Blind. An enemy with nobody next to it takes ${percent(LONE)} more damage instead.`,
    attack: { pick: 'accompanied' },
    onSwing: ({ self, target, basic, battle }) => {
      const dazzled = basic && battle.rng.pick(battle.besideOf(target).filter((foe) => !foe.decoy));
      if (dazzled) battle.inflict(self, dazzled, { status: 'blind', chance: DAZZLE });
    },
    dealt: ({ target, basic, battle }) => (basic && !battle.besideOf(target).some((foe) => !foe.decoy) ? 1 + LONE : 1),
  },

  heat_shield: {
    name: 'Heat Shield',
    text: `Cannot be burned. When an ally gains Burn, it has a ${percent(DOUSE)} chance to take it off at once and gain 1 Strength, unless it has some already.`,
    immuneTo: 'burn',
    takesOff: 'burn',
    takesOffChance: DOUSE,
    onTakenOff: ({ self, battle }) => { if (!self.status.strength) battle.inflict(self, self, { status: 'strength' }); },
  },

  goose_goons: {
    name: 'Goose Goon',
    text: 'Starts the fight with two Goose Goons in random free cells of its grid. They are frail and only attack, but one that ever fills its special charge heals Royal Grouse a lot and fills its charge.',
    onFightStart: ({ self, battle }) => {
      const cells = battle.freeCells(self.side, battle.cells(CELLS.length)).slice(0, 2);
      if (cells.length) battle.effect(self, 'Goose Goon', () => battle.summon(self, 'goose_goon', cells), cells, self.side);
    },
  },

  sword_and_shield: {
    name: 'Sword and Shield',
    text: 'After its basic attacks, one ally gains 1 Strength and another 1 Block. Never itself or a Goose Goon.',
    onAttacked: ({ self, basic, battle }) => {
      const mates = basic ? battle.petsOf(self).filter((ally) => ally !== self) : [];
      if (!mates.length) return;
      const sword = battle.rng.pick(mates);
      const shield = battle.rng.pick(mates.filter((ally) => ally !== sword));
      battle.effect(self, 'Sword and Shield', () => {
        battle.inflict(self, sword, { status: 'strength' });
        if (shield) battle.inflict(self, shield, { status: 'block' });
      }, [sword, shield].filter(Boolean).map((ally) => ally.cell), self.side, { quick: true });
    },
  },

  lightning_reflexes: {
    name: 'Lightning Reflexes',
    text: 'Attacks that cover more than one cell never hurt it, and nothing that comes with them reaches it. They can still pick it as their target.',
    sidesteps: true,
  },

  thumping: {
    name: 'Thumping',
    text: 'Its basic attacks add 2 Stun Counters instead of 1 to an enemy that has none.',
    thumps: true,
  },

  target_practice: {
    name: 'Target Practice',
    text: `Every round starts with 1 Taunt on a random enemy: it has to attack the Pigeon with its next turn. Whoever has that Taunt does ${percent(1 - DUCKED)} less damage to it this round.`,
    onRoundStart: ({ self, battle }) => {
      const foe = battle.rng.pick(battle.foesOf(self));
      self.memo.taunted = null;
      if (!foe) return;
      battle.effect(self, 'Target Practice', () => battle.inflict(self, foe, { status: 'taunt' }), [foe.cell], 1 - self.side);
      if (foe.status.taunt?.source === self.uid) self.memo.taunted = foe.uid;
    },
    taken: ({ self, attacker }) => (self.memo.taunted === attacker.uid ? DUCKED : 1),
  },

  clapback: {
    name: 'Clapback',
    text: `Goes for whoever did the most damage to it this round. The more that was, the harder its basic attack hits them: ${GRUDGE}% more for every 1% of its health, up to ${percent(GRUDGE_MOST)} more.`,
    attack: { pick: 'grudge' },
    onRoundStart: ({ self }) => { self.memo.grudges = {}; },
    // The plants of the Redux shoot before there has been a round.
    onStruck: ({ self, attacker, amount }) => { self.memo.grudges ??= {}; self.memo.grudges[attacker.uid] = (self.memo.grudges[attacker.uid] ?? 0) + amount; },
    dealt: ({ self, target, basic }) => (basic ? 1 + Math.min(GRUDGE_MOST, (GRUDGE * (self.memo.grudges?.[target.uid] ?? 0)) / self.maxHp) : 1),
  },

  crumbles: {
    name: 'Crumbles',
    text: 'It is gone at the end of the next round.',
    onRoundOver: ({ self, battle }) => {
      self.memo.rounds = (self.memo.rounds ?? 0) + 1;
      if (self.memo.rounds > 1) battle.effect(self, 'Crumbles', () => battle.flatDamage(self, self.hp, null), [self.cell], self.side, { quick: true });
    },
  },

  stone_breath: {
    name: 'Stone Breath',
    text: 'Basic attacks hit a block of four cells, where the most enemies stand. They share the damage, 12% more for each one past the first. Only the target gains a Stun Counter.',
    attack: { shape: 'square', split: 0.12, pick: 'widest', counts: 'main' },
  },

  turn_to_stone: {
    name: 'Petrify',
    text: `When it gives an enemy its third Stun Counter, that enemy turns to stone instead of being stunned: it loses every turn until an attack hits it, for ${T.STONE_DAMAGE} times the damage.`,
    petrifies: true,
  },

  brilliance_aura: {
    name: 'Brilliance Aura',
    text: `While it stands, every roll for special charge on its team is worth ${percent(AURA)} more, its own too.`,
    lifts: AURA,
  },

  bright: {
    name: 'Bright',
    text: (n) => `Whenever it gains a Heal Charge, a random ally is healed for ${n(GLOW)} and loses one debuff, at random.`,
    onHeart: ({ self, battle }) => {
      const ally = battle.rng.pick(battle.petsOf(self).filter((other) => other !== self));
      if (!ally) return;
      battle.effect(self, 'Bright', () => { battle.washOne(ally); battle.heal(ally, flat(self, GLOW), self); }, [ally.cell], self.side, { quick: true });
    },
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

  /* ── A secret. No card, page or tier list mentions it (the owner, 2026-12-28) ── */
  /** A core passive, as the friend calls what somebody simply is: the swamp fennec cannot be poisoned (the owner, 31 December 2026). Toxic is another thing. */
  swamp_born: { name: 'Swamp Born', secret: true, text: 'Poison does not stick to it.', immuneTo: 'poison' },
  sticky_paws: {
    name: 'Sticky Paws',
    secret: true,
    text: `At the start of its turn it goes to the nearest ally with an enemy's honey on it, and eats all of that: the ally is clean, and every stat goes up by ${percent(T.PAWS)} for the rest of the fight for each bit of honey.`,
    onTurnStart: ({ self, battle }) => {
      const covered = battle.petsOf(self).filter((ally) => ally !== self && honeyOn(ally));
      if (!covered.length) return;
      const friend = nearest(covered, self.cell, battle, ({ cell }) => cell);
      if (!areAdjacent(self.cell, friend.cell)) {
        // A free cell next to that one, or else it trades places with whoever is in one.
        const beside = adjacentCells(friend.cell);
        const free = battle.freeCells(self.side, beside);
        const to = nearest(free.length ? free : beside.filter((cell) => battle.at(self.side, cell)), self.cell, battle);
        if (to === undefined) return;
        const [from, there] = [self.cell, battle.at(self.side, to)];
        battle.effect(self, 'Follows its nose', () => { battle.move(self, to); if (there) battle.move(there, from); }, [to], self.side, { quick: true });
      }
      battle.effect(self, 'Sticky Paws', () => {
        const eaten = honeyOn(friend);
        for (const status of HONEYS) battle.clear(friend, status);
        battle.mark(friend, 'cleansed');
        for (let i = 0; i < eaten; i += 1) battle.raise(self, T.PAWS, 'sweet');
      }, [friend.cell], self.side);
    },
  },
};

/** A passive in words, for a unit whose flat amounts are this many times what they are at level 1. In the `swamp` of the Redux some of them last longer. */
export const textOf = (id, might = 1, swamp = false) => {
  const { text, lasts } = PASSIVES[id];
  const said = typeof text === 'function' ? text((n) => flat({ might }, n)) : text;
  return !swamp || !lasts ? said : lasts === 'honey' ? said.replaceAll('for the rest of the fight', 'until the next campfire') : said.replaceAll('the rest of the fight', 'the rest of the run');
};

/** The passives behind a card's list of ids. They are asked for many thousands of times in a fight, so each list is made once. */
const LISTS = new WeakMap();
/** Its passives and secrets, and the special square it stands on (ground.js), which works like one more. */
const listOf = (unit) => {
  const ids = unit.traits ?? unit.passives;
  let own = LISTS.get(ids);
  if (!own) LISTS.set(ids, own = ids.map((id) => PASSIVES[id]));
  const ground = unit.home?.[unit.cell];
  return ground ? [...own, GROUND[ground]] : own;
};

/** Run a hook on every passive that has it. */
export const fire = (unit, hook, args) => {
  for (const passive of listOf(unit)) if (passive[hook]) passive[hook]({ self: unit, ...args });
};
/** Multiply together a hook, or a plain number, across a unit's passives. */
export const multiply = (unit, hook, args) => {
  let total = 1;
  for (const { [hook]: value } of listOf(unit)) if (value !== undefined) total *= typeof value === 'function' ? value({ self: unit, ...args }) : value;
  return total;
};
/** What a hook returns, from every passive that has it, put together. */
export const gather = (unit, hook, args) => {
  const all = {};
  for (const passive of listOf(unit)) if (passive[hook]) Object.assign(all, passive[hook]({ self: unit, ...args }));
  return all;
};
/** The first of a unit's passives to say something about `key`, or undefined. */
export const valueOf = (unit, key) => {
  for (const { [key]: value } of listOf(unit)) if (value !== undefined) return value;
  return undefined;
};
export const isImmune = (unit, status) => listOf(unit).some((p) => p.debuffImmune || p.immuneTo === status);
/** What a unit's passives have counted up so far, by passive: only those that have begun. */
export const talliesOf = (unit) => Object.fromEntries(unit.passives.filter((id) => PASSIVES[id].tally).map((id) => [id, PASSIVES[id].tally.count(unit)]).filter(([, n]) => n > 0));
/** Badges to show beside a unit right now. */
export const tagsOf = (unit, allies) => listOf(unit).filter((p) => p.tag?.when({ self: unit, allies })).map((p) => p.tag);
