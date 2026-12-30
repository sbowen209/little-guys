/**
 * @file data/creatures.js
 * @description Everything that waits in the swamp, as units of the Squad Battler: its own card format (src/SquadBattler/data/cards.js), its own
 * engine. What each does is from the friend's guide (docs/swamp-redux/GUIDE.md), Bog Bug's special from the owner. The guide gives words such as
 * "medium" for the stats: the numbers are ours, chosen to be about as strong as its tier, and not confirmed (tools/power.mjs).
 *
 * Importing this file puts them where the engine looks for guests, so the Squad Battler itself knows nothing about them.
 *
 *   barrage   what a plant does in an event, once: the `row` it stands in, `scatter` so many random cells, or `everyone`
 *   towers    it may be taller than its place, and `wide` how much wider than its picture it is drawn (the owner)       eyes   where they are in its picture, for what it shoots out of them, one after the other
 *   brief     its name on its bar, where the last word of it would not say who it is
 *   human     not a beast, for a Beast Tamer       elemental   no Viralphage moves into it
 *   host      on a Viralphage: what whoever it lives in gets, next to more health and damage: { inflict }, { hunts } the weakest, { spreads } to whoever is next to the target
 */

import { ELEMENT, ROLE } from '../../Pets/data/constants.js';
import { unitFromCard } from '../../SquadBattler/data/cards.js';
import { PASSIVES } from '../../SquadBattler/data/passives.js';
import { GUESTS } from '../../SquadBattler/rules/simulate.js';
import { flat } from '../../SquadBattler/rules/levels.js';
import { CELLS, adjacentCells, areAdjacent, cellsInFront, depthOf } from '../../SquadBattler/rules/grid.js';
import { MINIONS } from '../../SquadBattler/data/minions.js';
import { TUNING as T } from '../../SquadBattler/rules/tuning.js';

/** Not confirmed, all of them. Damage and healing that is a plain number grows with the level. */
const BOILS = 14;
const PREY = 20;
const BURST = 22;
const INFUSION = 60;
/** The friend's: how much more a basic attack does for each Swamp Sipper, and how often it gets one. */
const SIP = 1.5;
const [SIPS, POISONS, BOILED] = [0.33, 0.25, 0.5];
/** "1-4 quills", "a random amount (1-4 prob)". */
const TO_FOUR = [1, 2, 3, 4];
/** "A random amount of poison stacks", where the guide says no more than that. */
const SOME = [1, 2, 3];
/** The friend's: "regain 5% max HP", and his chances. */
const REGROWTH = 0.05;
const [BURSTS, DOUBLES, UNLEASHES] = [0.25, 0.25, 0.25];
/** "5/6 chance to dodge melee attacks and a 1/6 chance to dodge ranged attacks". */
const [ALOOF, WARY] = [5 / 6, 1 / 6];
const atBack = ({ self }) => depthOf(self.cell) === 0;

const share = ({ hp, maxHp }) => hp / maxHp;
/** Free cells of its own side with a melee ally in front, so that no melee attack reaches them. */
const covered = (self, battle) => battle.freeCells(self.side).filter((cell) => battle.alliesOf(self).some((ally) => ally !== self && ally.def_.reach === 'melee' && cellsInFront(cell).includes(ally.cell)));
/** So many of these cells, at random. */
const anyOf = (cells, count, battle) => { const pool = [...cells]; return Array.from({ length: Math.min(count, pool.length) }, () => pool.splice(Math.floor(battle.rng.float() * pool.length), 1)[0]); };
const beside = (self, battle) => battle.freeCells(self.side).filter((cell) => areAdjacent(cell, self.cell));
const sip = (self, battle) => battle.inflict(self, self, { status: 'sipped' });

/** The power of what a Viralphage does by itself, on every enemy. */
const OUTBREAK = 16;
const hosted = (more) => `Whoever it lives in has ${T.PHAGE_HEALTH * 100}% more health and does ${T.PHAGE_DAMAGE * 100}% more damage.${more && ` ${more}`} When that one falls, it comes out.`;

const SWAMP_PASSIVES = {
  toxic_spores: {
    name: 'Toxic Spores', text: 'Whoever hits it with a melee attack gains 1 Weaken Spores.',
    onStruck: ({ self, attacker, move, battle }) => { if (move.attack === 'melee') battle.inflict(self, attacker, { status: 'spores' }); },
  },
  corpse_plant: {
    name: 'Corpse Plant', text: 'When an ally falls, it moves to the empty cell and gains 5 Ingrain, once a round at most. With several Corpse Flowers, the one with the least health left does. When it leaves that cell again, all Ingrain is gone.',
    onAnyKO: ({ self, fallen, battle }) => {
      if (fallen.side !== self.side || self.memo.planted === battle.round() || !battle.freeCells(self.side).includes(fallen.cell)) return;
      const flowers = battle.alliesOf(self).filter((ally) => ally.passives.includes('corpse_plant'));
      if (flowers.reduce((low, ally) => (share(ally) < share(low) ? ally : low)) !== self) return;
      self.memo.planted = battle.round();
      battle.effect(self, 'Corpse Plant', () => { self.memo.rooted = fallen.cell; battle.move(self, fallen.cell); battle.inflict(self, self, { status: 'ingrain', amount: 5 }); }, [fallen.cell], self.side);
    },
  },

  swamp_sipper: {
    name: 'Swamp Sipper', text: `Every turn it has a ${SIPS * 100}% chance to sip up the swamp instead of attacking, and gains 1 Swamp Sipper: its next basic attack does 150% more damage and adds 150% more Poison for each.`,
    onTurn: ({ self, battle }) => { if (battle.rng.float() >= SIPS) return {}; battle.effect(self, 'Sips the swamp', () => sip(self, battle), [self.cell], self.side, { turn: true }); return { rests: true }; },
    onPuddle: ({ self, battle }) => sip(self, battle),
    dealt: ({ self, basic }) => (basic ? 1 + SIP * (self.status.sipped?.amount ?? 0) : 1),
  },
  poison_glob: {
    name: 'Poison Glob Shot', text: 'Before it attacks, it moves to a free cell behind a melee ally, if there is one. Its basic attacks add 1 or 2 Poison.',
    onTurnStart: ({ self, battle }) => {
      const cells = covered(self, battle);
      if (!cells.length) return;
      const to = battle.rng.pick(cells);
      battle.effect(self, 'Takes cover', () => battle.move(self, to), [to], self.side, { quick: true });
    },
    onHit: ({ self, target, main, basic, battle }) => { if (main && basic) battle.inflict(self, target, { status: 'poison', amount: Math.round(battle.rng.pick([1, 2]) * (1 + SIP * (self.status.sipped?.amount ?? 0))) }); },
    onAttacked: ({ self, basic, battle }) => { if (basic) battle.clear(self, 'sipped'); },
  },

  man_of_the_mire: {
    name: 'Man of the Mire', text: `Heals ${REGROWTH * 100}% of its full health at the start of every round.`,
    onRoundStart: ({ self, battle }) => battle.effect(self, 'Man of the Mire', () => battle.heal(self, Math.round(self.maxHp * REGROWTH), self), [self.cell], self.side, { quick: true }),
  },
  poison_stench: {
    name: 'Poison Stench', text: `Every round starts with a stench round a random enemy cell: everyone next to that cell gains ${SOME[0]} to ${SOME.at(-1)} Poison and 1 Stun Counter.`,
    onRoundStart: ({ self, battle }) => {
      const [middle] = battle.cells(1);
      const cells = adjacentCells(middle);
      battle.effect(self, 'Poison Stench', () => {
        for (const foe of battle.foesOf(self).filter(({ cell }) => cells.includes(cell))) for (const effect of [{ status: 'poison', amount: SOME }, { status: 'counter' }]) battle.inflict(self, foe, effect);
      }, cells, 1 - self.side);
    },
  },

  toxic_fangs: {
    name: 'Toxic Fangs', text: 'Attacks add 1 Toxic.',
    onHit: ({ self, target, basic, battle }) => { if (basic) battle.inflict(self, target, { status: 'toxic' }); },
  },
  paralyzed_prey: {
    name: 'Paralyzed Prey', text: 'When an enemy is stunned, by anyone, it sprays that enemy at once: a little damage and 1 or 2 Toxic.',
    onFoeStunned: ({ self, target, battle }) => battle.after(() => {
      if (!self.alive || self.away || !target.alive || target.away) return;
      battle.effect(self, 'Paralyzed Prey', () => { battle.echo(self, target, PREY); battle.inflict(self, target, { status: 'toxic', amount: [1, 2] }); }, [target.cell], target.side);
    }),
  },

  toxic_boils: {
    name: 'Toxic Boils', text: (n) => `Whoever hits it with a melee attack takes ${n(BOILS)} damage, and has a 50% chance to gain 1 Toxic and 1 Disoriented, and then a 50% chance for 1 more Toxic.`,
    onStruck: ({ self, attacker, move, battle }) => {
      if (move.attack !== 'melee') return;
      battle.flatDamage(attacker, flat(self, BOILS), self);
      if (battle.rng.float() >= BOILED) return;
      battle.inflict(self, attacker, { status: 'toxic', amount: battle.rng.float() < BOILED ? 2 : 1 });
      battle.inflict(self, attacker, { status: 'disoriented' });
    },
  },
  toxic_swamp: {
    name: 'Toxic Swamp', text: 'Puts a toxic puddle in a free enemy cell as the fight starts, and again whenever a round starts without one. Whoever moves into it takes damage and gains Toxic.',
    onRoundStart: ({ self, battle }) => { if (battle.wasDry(1 - self.side)) battle.pour(self, 'Toxic Swamp', 1 - self.side, { kind: 'toxic', stacks: SOME }); },
  },

  thorny_lasher: {
    name: 'Thorny Lasher', text: 'Basic attacks add 1 to 4 Quills to the target, and 1 to 4 to everyone next to it.',
    onHit: ({ self, target, main, basic, battle }) => {
      if (!main || !basic) return;
      for (const foe of [target, ...battle.besideOf(target)]) battle.inflict(self, foe, { status: 'quills', amount: TO_FOUR });
    },
  },
  toxic_clusterbomb: {
    name: 'Toxic Clusterbomb', text: 'When it falls, it leaves two Toxic Clusters in free cells next to it. Whoever felled it, and everyone next to them, loses all Quills.',
    onGone: ({ killer, battle }) => { if (killer?.alive) for (const one of [killer, ...battle.besideOf(killer)]) if (one.status.quills) { battle.clear(one, 'quills'); battle.mark(one, 'cleansed'); } },
    onKO: ({ self, battle }) => {
      const free = battle.freeCells(self.side).filter((cell) => areAdjacent(cell, self.cell));
      const cells = Array.from({ length: Math.min(2, free.length) }, () => free.splice(Math.floor(battle.rng.float() * free.length), 1)[0]);
      if (cells.length) battle.effect(self, 'Toxic Clusterbomb', () => battle.summon(self, 'toxic_cluster', cells), cells, self.side);
    },
  },
  toxic_burst: {
    name: 'Toxic Burst', text: `When a melee attack bursts it, the attacker takes some damage and gains ${SOME[0]} to ${SOME.at(-1)} Toxic.`,
    onKO: ({ self, killer, battle }) => {
      if (!killer?.alive || self.struckBy !== 'melee') return;
      battle.effect(self, 'Toxic Burst', () => { battle.flatDamage(killer, flat(self.owner ?? self, BURST), self); battle.inflict(self, killer, { status: 'toxic', amount: SOME }); }, [killer.cell], killer.side);
    },
    /** Thrown by a Bog Bully, it does the same to whoever it is thrown at. */
    onFlung: ({ self, target, battle }) => { battle.flatDamage(target, flat(self.owner ?? self, BURST), self.owner ?? self); battle.inflict(self, target, { status: 'toxic', amount: SOME }); },
  },

  thorny: {
    name: 'Thorny', text: `Attacks add 1 Quills, and have a ${POISONS * 100}% chance to add 1 Poison.`,
    onHit: ({ self, target, battle }) => { battle.inflict(self, target, { status: 'quills' }); battle.inflict(self, target, { status: 'poison', chance: POISONS }); },
  },

  /* ── From the guide of 30 December 2026 ── */
  bursting_boils: {
    name: 'Toxic Boils', text: `Whenever it is hurt, there is a ${BURSTS * 100}% chance that a Toxic Cluster grows in a free cell next to it.`,
    onHurt: ({ self, battle }) => {
      if (battle.rng.float() >= BURSTS) return;
      battle.after(() => {
        const [cell] = anyOf(self.alive && !self.away ? beside(self, battle) : [], 1, battle);
        if (cell) battle.effect(self, 'Toxic Boils', () => battle.summon(self, 'toxic_cluster', [cell]), [cell], self.side, { quick: true });
      });
    },
  },

  snot_glob: {
    name: 'Snot Glob', text: 'After every basic attack the shot bounces on to another random enemy cell. Whoever stands there takes the full damage too, and if nobody does it leaves a poison puddle.',
    onAttacked: ({ self, basic, target, battle }) => {
      if (!basic) return;
      const [side, cell] = [1 - self.side, battle.rng.pick(CELLS.filter((one) => one !== target?.cell))];
      const foe = battle.at(side, cell);
      if (foe) battle.effect(self, 'Snot Glob', () => battle.echo(self, foe, T.ATTACK_POWER), [cell], side, { from: target });
      else battle.pour(self, 'Snot Glob', side, { kind: 'poison', stacks: SOME, cells: [cell], from: target });
    },
  },
  bat_wings: {
    name: 'Airborne', text: 'In the backline it dodges 5 in 6 melee attacks, and 1 in 6 others. If it does not stand there as the fight starts, it flies there.',
    tag: { icon: 'airborne', title: 'Airborne: dodges 5 in 6 melee attacks and 1 in 6 others', when: atBack },
    dodge: ({ self, move }) => (!atBack({ self }) ? 0 : move.attack === 'melee' ? ALOOF : WARY),
    onFightStart: ({ self, battle }) => {
      if (atBack({ self })) return;
      const [cell] = anyOf(battle.freeCells(self.side).filter((one) => depthOf(one) === 0), 1, battle);
      if (cell) battle.effect(self, 'Takes to the air', () => battle.move(self, cell), [cell], self.side);
    },
  },

  chaos: { name: 'Chaos', text: 'Starts the fight with its special charged, and goes before everybody else in the first round.', startsCharged: true, opens: true },
  entropy_unleashed: {
    name: 'Entropy Unleashed', text: `Every turn it has a ${UNLEASHES * 100}% chance to call up two Lesser Entropy Elementals in random free cells of its side instead of attacking. Whenever one of those falls, it gains 1 Energized.`,
    onTurn: ({ self, battle }) => {
      if (battle.rng.float() >= UNLEASHES) return {};
      const cells = anyOf(battle.freeCells(self.side), 2, battle);
      if (!cells.length) return {};
      battle.effect(self, 'Entropy Unleashed', () => battle.summon(self, 'lesser_entropy', cells), cells, self.side, { turn: true });
      return { rests: true };
    },
    onAnyKO: ({ self, fallen, battle }) => { if (fallen.side === self.side && fallen.id === 'lesser_entropy') battle.effect(self, 'Entropy Unleashed', () => battle.inflict(self, self, { status: 'energized' }), [self.cell], self.side, { quick: true }); },
  },
  elemental_enhancement: { name: 'Elemental Enhancement', text: 'Its Heal Charges always go to an Entropy Elemental, if there is one on its side. What that one has no need for becomes a shield.', tends: 'entropy_elemental' },
  entropy_infusion: {
    name: 'Entropy Infusion', text: (n) => `When it falls, a random ally is healed for ${n(INFUSION)} and gains 1 Block. An Entropy Elemental comes first.`,
    onKO: ({ self, battle }) => {
      const allies = battle.petsOf(self).filter((ally) => ally !== self);
      const heir = allies.find(({ id }) => id === 'entropy_elemental') ?? battle.rng.pick(allies);
      if (heir) battle.effect(self, 'Entropy Infusion', () => { battle.heal(heir, flat(self, INFUSION), self); battle.inflict(self, heir, { status: 'block' }); }, [heir.cell], self.side);
    },
  },

  anger: { name: 'Anger', text: 'When an attack damages him, he gains 1 Strength, if he has none.', onStruck: ({ self, battle }) => { if (!self.status.strength) battle.inflict(self, self, { status: 'strength' }); } },
  juggernaut: { name: 'Juggernaut', text: 'When he is knocked out, he takes one last turn right away. With Squash in the fight he takes two.', lastStand: 1 },
  beast_master: { name: 'Beast Master', text: 'Every beast on his side does 10% more damage, and with more tamers more again.', rouses: 0.1 },
  lashes: { name: 'Lashes', text: 'Attacks add 1 Bleed.', onHit: ({ self, target, battle }) => battle.inflict(self, target, { status: 'bleed' }) },
  sharp_eye: {
    name: 'Sharpshooter', text: `Basic attacks have a ${DOUBLES * 100}% chance to do double damage.`,
    dealt: ({ target, basic, battle }) => { if (!basic || battle.rng.float() >= DOUBLES) return 1; battle.mark(target, 'crit'); return 2; },
  },
  called_shot: {
    name: 'Called Shot', text: 'Attacks leave their target Marked: it takes 10% more damage from every attack, until she marks somebody else or falls.',
    onHit: ({ self, target, main, battle }) => { if (!main || target.status.marked?.source === self.uid) return; battle.clearFrom(self, 'marked'); battle.inflict(self, target, { status: 'marked' }); },
    onKO: ({ self, battle }) => battle.clearFrom(self, 'marked'),
  },

  amorphous: { name: 'Amorphous', text: 'Immune to all debuffs, Stun Counters included.', debuffImmune: true },
  surprise: {
    name: 'Surprise', text: 'Goes before everybody else in the first round, and its first attack does double damage.', opens: true,
    dealt: ({ self, target, battle }) => { if (self.memo.sprang) return 1; battle.mark(target, 'crit'); return 2; },
    onAttacked: ({ self }) => { self.memo.sprang = true; },
  },
  /** What its special leaves behind. It is on the card as that special, not as a passive. */
  disguise: {
    name: 'In disguise', text: '',
    onTurnStart: ({ self, battle }) => { if (!self.status.masked) return; battle.effect(self, 'Springs out', () => { battle.clear(self, 'masked'); battle.vanish(self.side, 'mimic_chest'); self.memo.trap = true; battle.mark(self, 'unmasked'); }, [self.cell], self.side); },
    dealt: ({ self }) => (self.memo.trap ? 3 : 1),
    onAttacked: ({ self }) => { self.memo.trap = false; },
    onUnmasked: ({ self, battle }) => battle.after(() => battle.effect(self, 'Found out', () => battle.vanish(self.side, 'mimic_chest'), [self.cell], self.side, { quick: true })),
  },

  viral_outbreak_toxic: { name: 'Viral Outbreak', text: 'With nobody to live in, its attacks hit every enemy and add 1 Toxic.', attack: { shape: 'all', power: OUTBREAK, inflict: [{ status: 'toxic' }] } },
  viral_outbreak: { name: 'Viral Outbreak', text: 'With nobody to live in, its attacks hit every enemy and add 1 Weaken.', attack: { shape: 'all', power: OUTBREAK, inflict: [{ status: 'weaken' }] } },
  germ_host: { name: 'Viral Host', text: hosted('Basic attacks add 1 Toxic to everyone they hit.') },
  scourge_host: { name: 'Viral Host', text: hosted('Its basic attack always goes for the enemy with the least health, whoever is in the way.') },
  pandemic_host: { name: 'Viral Host', text: hosted('Its basic attacks do half their damage to everyone next to the target too, once for each attack.') },
  apocalypse_host: { name: 'Viral Host', text: hosted('') },
  deadly: { name: 'Deadly', legendary: true, text: 'Whoever knocks it out loses 25% of their full health.', onKO: ({ self, killer, battle }) => { if (killer?.alive) battle.effect(self, 'Deadly', () => battle.flatDamage(killer, Math.round(killer.maxHp * 0.25), self), [killer.cell], killer.side); } },

  immune_to_stun: { name: 'Immune to Stun', text: 'It cannot be stunned.', immuneTo: 'stun' },
};
Object.assign(PASSIVES, SWAMP_PASSIVES);

const art = (id) => `/images/redux/units/${id}.webp`;
/** Health, Attack, physical and affinity defence, and Special charge, at level 1. */
const numbers = (hp, atk, physDef, affDef, spc) => ({ stats: { hp, atk, physDef, affDef, spc }, growth: 1 });
const make = (id, name, role, own, { faces = 'left', stats, types = [ELEMENT.EARTH, ELEMENT.EARTH], from = 'Supergrass', ...kit }) => {
  const card = { id, name, species: name, role, typing: { offensive: types[0], defensive: types[1] }, art: art(id), facing: faces === 'right' ? 'Right' : 'Left', numbers: stats };
  return { ...unitFromCard(card, { level: 1, passives: [], look: { vfx: 'venom' }, ...kit, special: kit.special ?? { name: 'No special', none: true, attack: 'hybrid', shape: 'single' } }), region: from, wild: true, ...own };
};

const { ATTACKER, AFF_ATTACKER, STUNNER, TANK, HEALER } = ROLE;
const { EARTH, AIR, SHADOW, SPIRIT } = ELEMENT;
/** The four strains are alike but for what whoever they live in can do, and what they add by themselves (the friend). */
const phage = (id, name, host, passives, tint, about) => make(id, name, AFF_ATTACKER, { host, brief: name.split(' ')[0] }, {
  about, types: [SHADOW, SHADOW], from: 'Parts Unknown', stats: numbers(215, 104, 50, 76, 35), reach: 'hybrid', size: 0.72, look: { vfx: 'viralnova', tint }, passives,
  special: { name: 'Incubate', attack: 'support', shape: 'single', aim: 'self', incubates: true, vfx: 'incubate' },
});
const CREATURES = {
  corpse_flower: make('corpse_flower', 'Corpse Flower', AFF_ATTACKER, {}, {
    about: 'Ranged attacker that weakens whoever comes close, and takes root where an ally fell.',
    stats: numbers(545, 131, 92, 116, 30), reach: 'ranged', size: 1.0, look: { vfx: 'breath', tint: '#a3b84a' }, passives: ['toxic_spores', 'corpse_plant'],
    special: { name: 'Spore Spray', attack: 'hybrid', shape: 'all', power: 20, inflict: [{ status: 'spores' }], vfx: 'spores' },
  }),
  bog_bug: make('bog_bug', 'Bog Bug', AFF_ATTACKER, {}, {
    about: 'Frail ranged attacker that hides behind its friends, and now and then sucks up the swamp for a far stronger shot.',
    stats: numbers(490, 170, 71, 80, 25), reach: 'ranged', size: 1.05, look: { vfx: 'venom', tint: '#84cc16' }, passives: ['poison_glob', 'swamp_sipper'],
    special: {
      name: 'Toxic Snot Spout', attack: 'hybrid', shape: 'square', pick: 'widest', power: 46, inflict: [{ status: 'poison', amount: SOME }],
      pours: { name: 'Snot everywhere', kind: 'poison', count: 3, own: true, small: true }, vfx: 'spout',
    },
  }),
  mire_man: make('mire_man', 'Mire Man', ATTACKER, {}, {
    about: 'Bulky, slow to use its special, and hard to wear down. It drags an enemy under, and neither comes up until the end of the next round.',
    stats: numbers(505, 58, 81, 85, 15), reach: 'melee', size: 1.14, look: { vfx: 'muck', tint: '#84cc16' }, passives: ['man_of_the_mire', 'poison_stench'],
    special: { name: 'Dragged to the Swamp', attack: 'hybrid', shape: 'single', pick: 'anyone', drags: true, power: 105, venom: [2, 3, 4], feeds: { heal: 14 }, vfx: 'dragdown' },
  }),
  swamp_dragon: make('swamp_dragon', 'Swamp Dragon', STUNNER, {}, {
    about: 'Bites with toxic fangs, and pounces on anyone who is stunned. Its special hits harder for every Toxic on the target.',
    stats: numbers(510, 153, 95, 90, 24), reach: 'melee', kind: 'physical', size: 1.12, look: { vfx: 'toxbite', tint: '#a855f7' }, passives: ['toxic_fangs', 'paralyzed_prey'],
    special: { name: 'Veno-Shock', attack: 'hybrid', shape: 'single', pick: 'toxic', power: 62, feeds: { status: 'toxic', power: 14 }, deepens: true, vfx: 'toxshot' },
  }),
  viralmander: make('viralmander', 'Viralmander', TANK, {}, {
    faces: 'right', about: 'Tough, and covered in boils that burst over whoever bites it. It keeps a toxic puddle among the enemies.',
    stats: numbers(590, 74, 88, 114, 24), reach: 'hybrid', size: 0.96, look: { vfx: 'toxshot', tint: '#a855f7' }, passives: ['toxic_boils', 'toxic_swamp'],
    special: { name: 'Toxic Deluge', attack: 'hybrid', shape: 'all', power: 0, inflict: [{ status: 'disoriented' }], pours: { name: 'Toxic puddle', kind: 'toxic', stacks: SOME }, sips: { status: 'toxic', heal: 9 }, vfx: 'deluge' },
  }),
  bramble_elemental: make('bramble_elemental', 'Bramble Elemental', ATTACKER, { elemental: true }, {
    about: 'Lashes out with thorns that stay in everyone nearby, and bursts into toxic clusters when it falls.',
    stats: numbers(538, 149, 82, 90, 25), reach: 'melee', kind: 'physical', size: 1.14, look: { vfx: 'lash', tint: '#a855f7' }, passives: ['thorny_lasher', 'toxic_clusterbomb'],
    special: { name: 'Thorn Bush', attack: 'hybrid', shape: 'row', pick: 'widest', power: 62, inflict: [{ status: 'quills', amount: TO_FOUR }], vfx: 'briars' },
  }),
  bramble: make('bramble', 'Bramble', ATTACKER, { hpPerLevel: 20, distracts: true }, {
    about: 'A frail tangle that shoots thorns at anyone.',
    // The friend: 40 health, 20 more a level, and "low-" damage. What that is in Attack is ours.
    stats: numbers(40, 60, 62, 70, 1), reach: 'hybrid', kind: 'physical', size: 0.86, look: { vfx: 'quills', tint: '#a8814b' }, passives: ['thorny'],
  }),
};
Object.assign(CREATURES, {
  bog_bat: make('bog_bat', 'Bog Bat', HEALER, {}, {
    about: 'Lobs snot at two cells at once, and breathes in whatever is left lying around for one great sneeze. In the backline it is hard to hit.',
    types: [SHADOW, EARTH], stats: numbers(446, 84, 89, 81, 36), hearts: 46, reach: 'ranged', size: 1.08, hovers: 'backline', look: { vfx: 'snotlob', tint: '#84cc16' }, passives: ['snot_glob', 'bat_wings'],
    special: { name: 'Snot Rocket', attack: 'hybrid', shape: 'all', power: 26, slurps: { kind: 'poison', power: 10 }, vfx: 'snotblast' },
  }),
  bog_bully: make('bog_bully', 'Bog Bully', HEALER, {}, {
    about: 'A Mire Man grown out of all proportion. Toxic Clusters grow on it whenever it is hurt, and it throws them.',
    stats: numbers(610, 94, 91, 93, 15), hearts: 40, reach: 'melee', kind: 'physical', size: 1.3, look: { vfx: 'muck', tint: '#a855f7' }, passives: ['man_of_the_mire', 'bursting_boils'],
    special: { name: 'Toxic Barrage', attack: 'hybrid', shape: 'single', flings: 'toxic_cluster', power: 0, vfx: 'clusterlob' },
  }),
  entropy_elemental: make('entropy_elemental', 'Entropy Elemental', ATTACKER, { elemental: true, towers: true, wide: 1.4, eyes: [[0.34, 0.265], [0.652, 0.27], [0.36, 0.314], [0.536, 0.178], [0.575, 0.322], [0.385, 0.197], [0.7, 0.218], [0.513, 0.278], [0.34, 0.356], [0.593, 0.222]], brief: 'Entropy' }, {
    about: 'A huge thing out of the Void Spheres that nobody wants to run into. It starts with its special, and calls up small ones of its kind.',
    // His basic attack does twice what it did at first (the owner). That is in his Attack, and his beams have half the power for it, so they do as much as before.
    types: [SHADOW, SHADOW], stats: numbers(930, 360, 103, 119, 32), reach: 'melee', kind: 'physical', size: 1.9, look: { vfx: 'entropyfist', tint: '#8fe32a' }, passives: ['chaos', 'entropy_unleashed'],
    special: { name: 'Entropy Beams', attack: 'hybrid', shape: 'single', beams: 10, power: 22, vfx: 'entropybeam' },
  }),
  lesser_entropy: make('lesser_entropy', 'Lesser Entropy Elemental', HEALER, { elemental: true, eyes: [[0.28, 0.396], [0.651, 0.369], [0.369, 0.282], [0.61, 0.449], [0.579, 0.285], [0.249, 0.491], [0.689, 0.557]], brief: 'Lesser Entropy' }, {
    about: 'A small thing that lives for its Entropy Elemental: it heals it, shields it and hurries it along.',
    types: [SHADOW, EARTH], stats: numbers(270, 66, 64, 74, 26), hearts: 62, reach: 'ranged', size: 0.66, look: { vfx: 'entropyray', tint: '#8fe32a' }, passives: ['elemental_enhancement', 'entropy_infusion'],
    special: { name: 'Entropy Resonance', attack: 'hybrid', shape: 'single', beams: 2, power: 44, hastens: 'entropy_elemental', vfx: 'entropybeam' },
  }),
  poacher_bruiser: make('poacher_bruiser', 'Poacher', ATTACKER, { human: true, wide: 1.22 }, {
    about: 'Big, dumb, and here to make a bit of Delc. He gets angry when he is hit, and has one more swing in him when he goes down.',
    from: 'Outlands', faces: 'right', stats: numbers(622, 186, 74, 70, 24), reach: 'melee', kind: 'physical', size: 1.2, look: { vfx: 'cleaver', tint: '#d6a35a' }, passives: ['anger', 'juggernaut'],
    special: { name: 'Whirlwind', attack: 'melee', shape: 'splash', gap: 'widest', power: 50, vfx: 'axewhirl' },
  }),
  beast_tamer: make('beast_tamer', 'Beast Tamer', STUNNER, { human: true }, {
    about: 'Catches wild beasts and has them fight for him. His whip makes everyone bleed.',
    from: 'Outlands', faces: 'right', stats: numbers(532, 116, 89, 79, 30), reach: 'hybrid', kind: 'physical', size: 1.12, look: { vfx: 'whip', tint: '#c2703a' }, passives: ['beast_master', 'lashes'],
    special: { name: 'Kill Command', attack: 'support', shape: 'single', aim: 'self', commands: 2, vfx: 'command' },
  }),
  sharpshooter: make('sharpshooter', 'Rogue Sharpshooter', ATTACKER, { human: true }, {
    about: 'An archer who marks whoever she hits, and now and then hits twice as hard.',
    types: [AIR, AIR], from: 'Outlands', faces: 'right', stats: numbers(520, 180, 84, 96, 32), reach: 'ranged', kind: 'physical', size: 1.12, look: { vfx: 'arrow', tint: '#7dd3fc' }, passives: ['sharp_eye', 'called_shot'],
    special: { name: 'Multi-shot', attack: 'hybrid', shape: 'single', volleys: 2, power: T.ATTACK_POWER, vfx: 'arrows' },
  }),
  // "Very High + (roughly 200 per level)". That it is this much at level 1 is ours.
  mimic: make('mimic', 'Mimic', ATTACKER, { hpPerLevel: 200 }, {
    about: 'A chest with teeth. It strikes first, nothing sticks to it, and it hides among chests that look just like it.',
    types: [SHADOW, SPIRIT], stats: numbers(1050, 310, 128, 130, 46), secrets: ['disguise'], reach: 'melee', kind: 'physical', size: 1.3, look: { vfx: 'chomp', tint: '#b45cff' }, passives: ['amorphous', 'surprise'],
    forms: { masked: { name: 'Chest', art: art('mimic_chest'), faces: 'left', size: 0.86 } },
    special: { name: 'Treasure Pile', attack: 'support', shape: 'single', aim: 'self', hides: 'mimic_chest', vfx: 'pile' },
  }),
  phage_germ: phage('phage_germ', 'Germ Strain', { inflict: { status: 'toxic' } }, ['germ_host', 'viral_outbreak_toxic'], '#f97316', 'A Viralphage. By itself it is feeble, and it looks for somebody to live in, who then spreads Toxic.'),
  phage_scourge: phage('phage_scourge', 'Scourge Strain', { hunts: true }, ['scourge_host', 'viral_outbreak'], '#e11d74', 'A Viralphage. By itself it is feeble, and it looks for somebody to live in, who then hunts the weakest.'),
  phage_pandemic: phage('phage_pandemic', 'Pandemic Strain', { spreads: 0.5 }, ['pandemic_host', 'viral_outbreak'], '#a3e635', 'A Viralphage. By itself it is feeble, and it looks for somebody to live in, whose blows then spread.'),
  phage_apocalypse: phage('phage_apocalypse', 'Apocalypse Strain', {}, ['deadly', 'apocalypse_host', 'viral_outbreak'], '#a855f7', 'A Viralphage. By itself it is feeble, but whoever knocks it out pays for it.'),
});
// Its spray is affinity damage, though its bite is not (the friend).
CREATURES.swamp_dragon.special.kind = 'affinity';

/** Those who can be tamed: "a different coloration", and immune to stun (the friend). The Sap Sipper is a Bog Bug in everything else (the owner). */
const wary = (id, from, name = from.name) => ({ ...from, id, name, species: name, art: art(id), passives: [...from.passives, 'immune_to_stun'], traits: [...from.traits, 'immune_to_stun'] });
Object.assign(CREATURES, {
  sap_sipper: wary('sap_sipper', CREATURES.bog_bug, 'Sap Sipper'), tame_dragon: wary('tame_dragon', CREATURES.swamp_dragon), tame_mander: wary('tame_mander', CREATURES.viralmander),
  tame_flower: wary('tame_flower', CREATURES.corpse_flower), tame_mire: wary('tame_mire', CREATURES.mire_man),
});
/** Goose Goons who come along on their own: the same as those of Royal Grouse, but there is nobody they serve. An army goes by who is in it, so each of the three is one of his own. */
export const GOONS = ['goon_1', 'goon_2', 'goon_3'];
for (const id of GOONS) CREATURES[id] = { ...MINIONS.goose_goon, id, minion: false, species: 'Goose Goon', region: 'Konga', wild: true, about: 'A frail goose with a leek for a spear, and nobody to serve but you.', traits: [], special: { ...MINIONS.goose_goon.special, name: 'No special', none: true, attack: 'hybrid', shape: 'single' } };

/** Bursts at a touch. It covers others, but a squad with nothing else left has lost. */
CREATURES.toxic_cluster = {
  ...make('toxic_cluster', 'Toxic Cluster', TANK, {}, { stats: numbers(1, 1, 60, 60, 0), reach: 'melee', size: 0.62, passives: ['toxic_burst'], about: 'Bursts when it is hit.' }),
  growth: 0, decoy: true, role: null, does: 'It has 1 health.',
};
CREATURES.mimic_chest = { ...make('mimic_chest', 'Chest', TANK, {}, { stats: numbers(1, 1, 60, 60, 0), reach: 'melee', size: 0.86, passives: [], about: 'A chest, or is it?' }), growth: 0, decoy: true, role: null, does: 'It has 1 health.' };

const plant = (id, name, size, barrage, extra = {}) => ({
  ...make(id, name, ATTACKER, { plant: true }, { stats: numbers(400, 110, 90, 90, 1), reach: 'hybrid', size, look: { vfx: 'venom' }, about: '', ...extra }),
  ...(barrage && { barrage: { attack: 'hybrid', shape: 'row', type: ELEMENT.EARTH, kind: 'affinity', ...barrage } }), role: ATTACKER,
});
/** What does something in an event, and what only stands there. */
export const PLANTS = {
  poison_plant: plant('poison_plant', 'Poison Plant', 1.0, { name: 'Poison Bog', power: 40, inflict: [{ status: 'poison', amount: TO_FOUR }], vfx: 'spoutrow', tint: '#84cc16' }),
  toxic_plant: plant('toxic_plant', 'Toxic Plant', 1.0, { name: 'Toxic Swamp', scatter: 3, power: 40, inflict: [{ status: 'toxic', amount: [1, 2] }], vfx: 'toxrow', tint: '#a855f7' }),
  windfall_plant: { ...plant('windfall_plant', 'Poison Plant', 1.0, { name: 'Poison Windfall', everyone: true, power: 0, inflict: [{ status: 'poison', amount: TO_FOUR }], vfx: 'spoutrow', tint: '#84cc16' }), art: art('poison_plant') },
  pricklethorn: { ...plant('pricklethorn', 'Pricklethorn', 1.0, null) },
};
PLANTS.pricklethorn.attack = { ...PLANTS.pricklethorn.attack, name: 'Thorn', pick: 'anyone', power: 0, inflict: [{ status: 'thorned' }], vfx: 'quills', tint: '#9f1239' };
const prop = (id, name) => ({ ...plant(id, name, 0.9, null), decoy: true, role: null, passives: [], traits: [] });
for (const [id, name] of Object.entries({ poison_poppy: 'Poison Poppy', tox_spewer: 'Tox Spewer', bramble_bush: 'Bramble Bush', poison_thistlevine: 'Poison Thistlevine', toxic_thistlevine: 'Toxic Thistlevine' })) PLANTS[id] = prop(id, name);

Object.assign(GUESTS, CREATURES, PLANTS);
export { CREATURES };
/** Those a team can be made of, from weak to strong by the friend's tiers. */
export const FIGHTERS = ['bramble', 'phage_germ', 'phage_scourge', 'phage_pandemic', 'phage_apocalypse', 'lesser_entropy', 'bog_bug', 'corpse_flower', 'bramble_elemental', 'bog_bat', 'poacher_bruiser', 'beast_tamer', 'sharpshooter', 'mire_man', 'viralmander', 'swamp_dragon', 'bog_bully', 'mimic', 'entropy_elemental'];
