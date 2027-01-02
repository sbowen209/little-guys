/**
 * @file data/creatures.js
 * @description Everything that waits in the swamp, as units of the Squad Battler: its own card format (src/SquadBattler/data/cards.js), its own
 * engine. What each does is from the friend's guide (docs/swamp-redux/GUIDE.md), Bog Bug's special from the owner. The guide gives words such as
 * "medium" for the stats. The numbers are ours, and since the balance pass of 31 December 2026 (docs/swamp-redux/BALANCE.md) they mean the same as they do on the
 * pets of Konga, whose notes have the same words: more "high" is always more, and what is too much for its tier comes off what its moves do (tools/power.mjs).
 *
 * The five large ones are as strong as pets of their tier too, so that they could be on a team. Where you meet them they are far more: GIANTS in data/teams.js.
 *
 * Importing this file puts them where the engine looks for guests, so the Squad Battler itself knows nothing about them.
 *
 *   barrage   what a plant does in an event, once: the `row` it stands in, `scatter` so many random cells, or `everyone`
 *   towers    it may be taller than its place, and `wide` and `tall` how much wider and taller than its picture it is drawn (the owner)       eyes   where they are in its picture, for what it shoots out of them, one after the other
 *             and `ratio` how wide that picture is next to its height
 *   brief     its name on its bar, where the last word of it would not say who it is
 *   human     not a beast, for a Beast Tamer       elemental   no Viralphage moves into it
 *   host      on a Viralphage: what whoever it lives in gets, next to more health and damage: { inflict }, { hunts } the weakest, { spreads } to whoever is next to the target, { erupts } for
 *             its own attack after every basic attack of its host
 */

import { ELEMENT, ROLE } from '../../Pets/data/constants.js';
import { unitFromCard } from '../../SquadBattler/data/cards.js';
import { PASSIVES } from '../../SquadBattler/data/passives.js';
import { GUESTS } from '../../SquadBattler/rules/simulate.js';
import { flat } from '../../SquadBattler/rules/levels.js';
import { CELLS, adjacentCells, areAdjacent, cellAt, cellsInFront, depthOf, footprint, rowOf } from '../../SquadBattler/rules/grid.js';
import { MINIONS } from '../../SquadBattler/data/minions.js';
import { TUNING as T } from '../../SquadBattler/rules/tuning.js';

/** Not confirmed, all of them. Damage and healing that is a plain number grows with the level. */
const BOILS = 8;
const PREY = 24;
const BURST = 13;
const INFUSION = 60;
/** The friend's: how much more a basic attack does for each Swamp Sipper, and how often it gets one. */
const SIP = 1.5;
const [SIPS, POISONS, BOILED] = [0.33, 0.25, 0.5];
/** "1-4 quills", "a random amount (1-4 prob)". */
const TO_FOUR = [1, 2, 3, 4];
const TO_EIGHT = [4, 5, 6, 7, 8];
/** "A random amount of poison stacks", where the guide says no more than that. */
const SOME = [1, 2, 3];
/** The same for the stench of a Mire Man, who leaves some every round: so often, and so much. */
const STENCH = { chance: 0.5, amount: [1, 2] };
/** The friend's: "regain 5% max HP", and his chances. */
const REGROWTH = 0.05;
const [BURSTS, DOUBLES, UNLEASHES] = [0.25, 0.25, 0.25];
/** "5/6 chance to dodge melee attacks and a 1/6 chance to dodge ranged attacks". */
const [ALOOF, WARY] = [5 / 6, 1 / 6];
const atBack = ({ self }) => depthOf(self.cell) === 0;

const share = ({ hp, maxHp }) => hp / maxHp;
/** Free cells of its own side with an ally in front, so that no melee attack reaches them. */
const covered = (self, battle) => battle.freeCells(self.side).filter((cell) => battle.alliesOf(self).some((ally) => ally !== self && footprint(ally.def_.spans, ally.cell).some((one) => cellsInFront(cell).includes(one))));
/** So many of these cells, at random. */
const anyOf = (cells, count, battle) => { const pool = [...cells]; return Array.from({ length: Math.min(count, pool.length) }, () => pool.splice(Math.floor(battle.rng.float() * pool.length), 1)[0]); };
const beside = (self, battle) => battle.freeCells(self.side).filter((cell) => areAdjacent(cell, self.cell));
const sip = (self, battle) => battle.inflict(self, self, { status: 'sipped' });

/** The power of what each Viralphage does by itself, on every enemy. Whoever knocks out an Apocalypse pays for it, and it does the same out of its host, so it has the least. */
const OUTBREAK = { phage_germ: 23, phage_scourge: 24, phage_pandemic: 24, phage_apocalypse: 13 };
const hosted = (more) => `Whoever it lives in has ${T.PHAGE_HEALTH * 100}% more health and does ${T.PHAGE_DAMAGE * 100}% more damage.${more && ` ${more}`} When that one falls, it comes out.`;

/** A third, and a quarter: the friend's chances. */
const [PREYS, HIDES] = [1 / 3, 0.25];
/** How many Grubs a round brings, "1-3" (the friend, who is fine with more than one being seldom). Every one of them takes a blow that was meant for somebody else. */
const GRUBS = [1, 1, 1, 1, 1, 2, 3];
/** What a toxic puddle gives a Hydra that drinks it, of its full health: "heals a little bit of hp" (the friend, the number is ours). */
const LAPS = 0.03;
/** What the Hydra breathes and the Wurm spits next to their basic attacks. The powers are ours. */
const EARTHLY = { type: ELEMENT.EARTH, kind: 'affinity' };
const BREATH = { name: 'Hemotoxic Breath', attack: 'hybrid', shape: 'square', power: 5, inflict: [{ status: 'toxic' }], leaves: { name: 'Toxic pools', kind: 'toxic', stacks: SOME }, vfx: 'hemobreath', tint: '#d0368f', ...EARTHLY };
const LANCE = { name: 'Poison Lance', attack: 'hybrid', shape: 'row', power: 10, inflict: [{ status: 'poison', amount: SOME }], squishes: 'grub', vfx: 'poisonlance', tint: '#a3e635', ...EARTHLY };

const SWAMP_PASSIVES = {
  toxic_spores: {
    name: 'Toxic Spores', text: 'Whoever hits it with a melee attack gains 1 Weaken Spores.',
    onStruck: ({ self, attacker, move, battle }) => { if (move.attack === 'melee') battle.inflict(self, attacker, { status: 'spores' }); },
  },
  corpse_plant: {
    name: 'Corpse Plant', text: 'When an ally falls, it moves to the empty cell and has 5 Ingrain, once a round at most, and never more than those 5. With several Corpse Flowers, the one with the least health left does. When it leaves that cell again, all Ingrain is gone.',
    onAnyKO: ({ self, fallen, battle }) => {
      if (fallen.side !== self.side || self.memo.planted === battle.round() || !battle.freeCells(self.side).includes(fallen.cell)) return;
      // A Corpse Garden always comes first (the friend).
      if (battle.alliesOf(self).some((ally) => ally.passives.includes('grave_roots') && ally.memo.planted !== battle.round())) return;
      const flowers = battle.alliesOf(self).filter((ally) => ally.passives.includes('corpse_plant'));
      if (flowers.reduce((low, ally) => (share(ally) < share(low) ? ally : low)) !== self) return;
      self.memo.planted = battle.round();
      battle.effect(self, 'Corpse Plant', () => { battle.clear(self, 'ingrain'); self.memo.rooted = fallen.cell; battle.move(self, fallen.cell); battle.inflict(self, self, { status: 'ingrain', amount: 5 }); }, [fallen.cell], self.side);
    },
  },

  swamp_sipper: {
    name: 'Swamp Sipper', text: `Every turn it has a ${SIPS * 100}% chance to sip up the swamp instead of attacking, and gains 1 Swamp Sipper: its next basic attack does 150% more damage and adds 150% more Poison for each.`,
    onTurn: ({ self, battle }) => { if (battle.rng.float() >= SIPS) return {}; battle.effect(self, 'Sips the swamp', () => sip(self, battle), [self.cell], self.side, { turn: true }); return { rests: true }; },
    onPuddle: ({ self, battle }) => sip(self, battle),
    dealt: ({ self, basic }) => (basic ? 1 + SIP * (self.status.sipped?.amount ?? 0) : 1),
  },
  poison_glob: {
    name: 'Poison Glob Shot', text: 'Before it attacks, it moves to a free cell behind an ally, if there is one. Its basic attacks add 1 or 2 Poison.',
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
    name: 'Poison Stench', text: `Every round starts with a stench round a random enemy cell: everyone next to that cell gains 1 Stun Counter, and half the time 1 or 2 Poison.`,
    onRoundStart: ({ self, battle }) => {
      const [middle] = battle.cells(1);
      const cells = adjacentCells(middle);
      battle.effect(self, 'Poison Stench', () => {
        for (const foe of battle.foesOf(self).filter(({ cell }) => cells.includes(cell))) for (const effect of [{ status: 'poison', ...STENCH }, { status: 'counter' }]) battle.inflict(self, foe, effect);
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
    // The first one comes as the fight starts, also in a Toxic Bog, where there is toxic lying about already.
    onRoundStart: ({ self, battle, round }) => { if (round === 1 || battle.wasDry(1 - self.side)) battle.pour(self, 'Toxic Swamp', 1 - self.side, { kind: 'toxic', stacks: SOME }); },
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
    name: 'Entropy Unleashed', text: `Every turn it has a ${UNLEASHES * 100}% chance to call up two Lesser Entropy Elementals in random free cells of its side before its basic attack. Whenever one of those falls, it gains 1 Energized.`,
    onTurn: ({ self, battle }) => {
      if (battle.rng.float() >= UNLEASHES) return {};
      const cells = anyOf(battle.freeCells(self.side), 2, battle);
      if (!cells.length) return {};
      // And then it attacks all the same (the owner, 1 January 2027).
      battle.effect(self, 'Entropy Unleashed', () => battle.summon(self, 'lesser_entropy', cells), cells, self.side);
      return {};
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
    name: 'Called Shot', text: 'Attacks leave their target Marked: it takes 10% more damage from every attack, until her next one or until she falls. Her Multi-shot marks both.',
    // Both of those her Multi-shot hits stay marked until her next attack (the friend).
    onHit: ({ self, target, main, battle }) => {
      if (!main) return;
      if (self.memo.shot !== self.stats.actions) { self.memo.shot = self.stats.actions; battle.clearFrom(self, 'marked'); }
      battle.inflict(self, target, { status: 'marked' });
    },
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

  viral_outbreak_toxic: { name: 'Viral Outbreak', text: 'With nobody to live in, its attacks hit every enemy and add 1 Toxic.', attack: { shape: 'all', inflict: [{ status: 'toxic' }] } },
  viral_outbreak: { name: 'Viral Outbreak', text: 'With nobody to live in, its attacks hit every enemy and add 1 Weaken.', attack: { shape: 'all', inflict: [{ status: 'weaken' }] } },
  germ_host: { name: 'Viral Host', text: hosted('Basic attacks add 1 Toxic to everyone they hit.') },
  scourge_host: { name: 'Viral Host', text: hosted('Its basic attack always goes for the enemy with the least health, whoever is in the way.') },
  pandemic_host: { name: 'Viral Host', text: hosted('Its basic attacks do half their damage to everyone next to the target too, once for each attack.') },
  apocalypse_host: { name: 'Viral Host', text: hosted('After every basic attack of its host it attacks as well, as if it stood there itself: every enemy is hit, and gains 1 Weaken.') },
  deadly: { name: 'Deadly', legendary: true, text: 'Whoever knocks it out loses 25% of their full health.', onKO: ({ self, killer, battle }) => { if (killer?.alive) battle.effect(self, 'Deadly', () => battle.flatDamage(killer, Math.round(killer.maxHp * 0.25), self), [killer.cell], killer.side); } },

  /* ── From the guide of the night of 30 December 2026 ── */
  fast_acting_venom: {
    name: 'Fast Acting Venom', text: 'Basic attacks add 1 Toxic. Then everything that hurts the target every round does so at once: Toxic, Poison, Burn and the like.',
    onHit: ({ self, target, main, basic, battle }) => {
      if (!main || !basic) return;
      battle.inflict(self, target, { status: 'toxic' });
      battle.after(() => { if (target.alive && !target.away) battle.effect(self, 'Fast Acting Venom', () => battle.tick(target), [target.cell], target.side, { quick: true }); });
    },
  },
  last_whisper: {
    name: 'Deadly Last Whisper', text: 'When it falls, it sprays one last time at an enemy cell. It draws two at random, and takes the one with somebody in it if only one of them has. Whoever stands there gains 8 Toxic, and feels them at once.',
    onKO: ({ self, battle }) => {
      const side = 1 - self.side;
      const drawn = [battle.rng.pick(CELLS), battle.rng.pick(CELLS)];
      const taken = drawn.filter((cell) => battle.at(side, cell));
      const cell = battle.rng.pick(taken.length === 1 ? taken : drawn);
      const foe = battle.at(side, cell);
      battle.effect(self, 'Deadly Last Whisper', () => { if (foe) { battle.inflict(self, foe, { status: 'toxic', amount: 8 }); battle.tick(foe, 'toxic'); } }, [cell], side, { always: true });
    },
  },

  attack_prey: {
    name: 'Attack Prey', text: 'Its basic attack leaps behind whoever stands furthest back in a row. In the backline there is a 1 in 3 chance that it does double damage.', attack: { reachAs: 'ranged' },
    dealt: ({ target, basic, battle }) => { if (!basic || depthOf(target.cell) !== 0 || battle.rng.float() >= PREYS) return 1; battle.mark(target, 'crit'); return 2; },
  },
  hide_in_shadows: {
    name: 'Hide in the Shadows', text: `When an attack damages it, there is a ${HIDES * 100}% chance that it gains 1 Concealment.`,
    onStruck: ({ self, battle }) => battle.inflict(self, self, { status: 'stealth', chance: HIDES }),
  },

  paralyzing_poison: {
    name: 'Paralyzing Poison', text: 'Whoever hits it with a melee attack gains 1 Stun Counter and 1 Toxic.',
    onStruck: ({ self, attacker, move, battle }) => { if (move.attack === 'melee') for (const status of ['counter', 'toxic']) battle.inflict(self, attacker, { status }); },
  },
  neutralizing_venom: { name: 'Neutralizing Venom', text: 'Basic attacks add 1 Paralyze, and go for whoever is Paralyzed first.', attack: { pick: 'paralysed', inflict: [{ status: 'paralyzed' }] } },

  skitter: {
    name: 'Skitter', text: 'Its basic attack runs through a whole row or a whole column, whichever comes up. Then it comes back in front of a random ally, if there is room.', attack: { either: ['row', 'column'] },
    onAttacked: ({ self, basic, battle }) => {
      if (!basic) return;
      const free = battle.freeCells(self.side);
      const spots = battle.alliesOf(self).filter((ally) => ally !== self).map((ally) => cellAt(rowOf(ally.cell), depthOf(ally.cell) + 1)).filter((cell) => cell && free.includes(cell));
      if (spots.length) { const to = battle.rng.pick(spots); battle.effect(self, 'Skitters back', () => battle.move(self, to), [to], self.side, { quick: true }); }
    },
  },
  deadly_mandibles: { name: 'Deadly Mandibles', text: 'Basic attacks add 1 Defense Break to everybody they hit.', attack: { inflict: [{ status: 'cracked' }] } },

  u_turn: {
    name: 'U-turn', text: 'Takes its turn before anyone else in the round, and then a random ally that has not had its turn yet takes it right away.', actsFirst: true,
    onTurnOver: ({ self, battle }) => { const next = battle.rng.pick(battle.petsOf(self).filter((ally) => ally !== self && !ally.acted)); if (next) battle.hasten(next); },
  },
  retreat: {
    name: 'Retreat', text: 'The first time it is down to half its health it flies to its backline, if there is room. From then on it is Airborne: in the backline it dodges 5 in 6 melee attacks, and 1 in 6 others.',
    tag: { icon: 'airborne', title: 'Airborne: dodges 5 in 6 melee attacks and 1 in 6 others', when: ({ self }) => Boolean(self.memo?.retreated ?? self.status?.airborne) && atBack({ self }) },
    dodge: ({ self, move }) => (!self.memo.retreated || !atBack({ self }) ? 0 : move.attack === 'melee' ? ALOOF : WARY),
    onHurt: ({ self, battle }) => {
      if (self.memo.retreated || self.hp > self.maxHp / 2) return;
      self.memo.retreated = true;
      battle.after(() => { if (self.alive && !self.away) battle.flyBack(self); });
    },
  },
  poison_sting: { name: 'Poison Sting', text: 'Its attacks add 1 Poison.', attack: { inflict: [{ status: 'poison' }] } },

  repair_strand: {
    name: 'Repair Strand', text: 'Its basic attack goes for a Viralphage on its side, or for whoever has one in them, and heals them for as much as it would have hurt. The one with the least health left comes first. With nobody like that it attacks.',
    onTurn: ({ self, battle }) => {
      const sick = battle.sickOf(self);
      if (!sick.length) return {};
      battle.mendOne(self, sick.reduce((low, ally) => (share(ally) < share(low) ? ally : low)));
      return { rests: true };
    },
  },
  mitosis: {
    name: 'Mitosis', text: 'When it falls it splits up: a copy of it with 1 health appears in every free cell next to it. Those do not split again, and gain no special charge.',
    onFalling: ({ self, battle }) => { if (!self.memo.split) { self.memo.split = true; battle.summon(self, 'contagion_spawn', beside(self, battle)); } return {}; },
  },

  // "Hydra's basic attack should hit entire column, not row. Document had typo originally" (the friend, 31 December 2026).
  twin_heads_toxic: { name: 'Twin Heads', text: 'Basic attacks hit a whole column, everybody but the target for half the damage, and add 1 Toxic to all of them.', attack: { shape: 'column', spill: 0.5, inflict: [{ status: 'toxic' }] } },
  king_of_the_swamps: { name: 'King of the Swamps', legendary: true, text: `Its basic attacks drink up every toxic puddle in the cells they hit, and heal it for ${LAPS * 100}% of its full health for each.`, attack: { laps: { kind: 'toxic', share: LAPS } } },
  hemotoxic_breath: {
    name: 'Hemotoxic Breath', text: 'At the end of every round it breathes over a random square of four enemy cells: earth damage, and 1 Toxic for everybody in it. Where nobody stands it leaves a toxic puddle.',
    onRoundOver: ({ self, battle }) => battle.breathe(self, BREATH),
  },

  grubs: {
    name: 'Grub', text: 'Every round starts with 1 to 3 Grubs in random free cells of its side, and mostly with 1. They have hardly any health, shoot whoever they can, and whoever kills one with an attack gets one last shot from it.',
    onRoundStart: ({ self, battle }) => { const cells = anyOf(battle.freeCells(self.side), battle.rng.pick(GRUBS), battle); if (cells.length) battle.effect(self, 'Grub', () => battle.summon(self, 'grub', cells), cells, self.side); },
  },
  acid_spray: {
    name: 'Acid Spray', text: 'Its basic attack bounces on to another random enemy cell. Whoever stands there takes the full damage too, and if nobody does it leaves a poison puddle. Every other turn it uses Poison Lance instead: a heavy blow down its whole row that adds 1 to 3 Poison. It slides to the row with the most enemies first, and squashes any Grub in its way.',
    onTurn: ({ self, battle }) => { self.memo.lances = !self.memo.lances; return self.memo.lances ? {} : { rests: battle.lance(self, LANCE) }; },
    onAttacked: (args) => SWAMP_PASSIVES.snot_glob.onAttacked(args),
  },
  last_shot: {
    name: 'Last Shot', text: 'Attacks add 1 Poison and 1 Affinity Defense Break. Whoever kills it with an attack gets one last shot from it.', attack: { inflict: [{ status: 'poison' }, { status: 'frayed' }] },
    onKO: ({ self, killer, battle }) => { if (killer?.alive && !killer.away && self.struckBy) battle.effect(self, 'Last Shot', () => { battle.echo(self, killer, T.ATTACK_POWER); for (const status of ['poison', 'frayed']) battle.inflict(self, killer, { status }); }, [killer.cell], killer.side, { quick: true }); },
  },

  dead_inside: { name: 'Dead Inside', text: 'Immune to all debuffs, takes half the damage from attacks that hit more than one cell, and nothing can move it.', debuffImmune: true, immovable: true, taken: ({ move }) => (move.shape && move.shape !== 'single' ? 0.5 : 1) },
  grave_roots: {
    name: 'Ingrained into the Grave', text: 'When an ally falls, it moves to the empty cell and has 5 Ingrain, once a round at most, and always before any Corpse Flower. Its basic attacks add as many Weaken Spores as it has Ingrain.',
    onHit: ({ self, target, basic, battle }) => { const { ingrain } = self.status; if (basic && ingrain) battle.inflict(self, target, { status: 'spores', amount: ingrain.amount }); },
    onAnyKO: ({ self, fallen, battle }) => {
      if (fallen.side !== self.side || self.memo.planted === battle.round() || !battle.freeCells(self.side).includes(fallen.cell)) return;
      self.memo.planted = battle.round();
      battle.effect(self, 'Corpse Plant', () => { battle.clear(self, 'ingrain'); self.memo.rooted = fallen.cell; battle.move(self, fallen.cell); battle.inflict(self, self, { status: 'ingrain', amount: 5 }); }, [fallen.cell], self.side);
    },
  },

  cage_door: { name: 'Something is in there', text: 'Break it, and whoever is in it joins your side.', onKO: ({ self, battle }) => battle.recruit(self) },

  immune_to_stun: { name: 'Immune to Stun', text: 'It cannot be stunned.', immuneTo: 'stun' },
};
Object.assign(PASSIVES, SWAMP_PASSIVES);

const art = (id) => `/images/redux/units/${id}.webp`;
/** Health, Attack, physical and affinity defence, and Special charge, at level 1. `growth` is how much a level adds, next to the usual share: it makes one worth about as much to each of them as to a pet of Konga (src/SquadBattler/data/stats.js). */
const numbers = (hp, atk, physDef, affDef, spc, growth = 1) => ({ stats: { hp, atk, physDef, affDef, spc }, growth });
const make = (id, name, role, own, { faces = 'left', stats, types = [ELEMENT.EARTH, ELEMENT.EARTH], from = 'Supergrass', ...kit }) => {
  const card = { id, name, species: name, role, typing: { offensive: types[0], defensive: types[1] }, art: art(id), facing: faces === 'right' ? 'Right' : 'Left', numbers: stats };
  return { ...unitFromCard(card, { level: 1, passives: [], look: { vfx: 'venom' }, ...kit, special: kit.special ?? { name: 'No special', none: true, attack: 'hybrid', shape: 'single' } }), region: from, wild: true, ...own };
};

/** How much more of every stat a Beast Master has than a Beast Tamer. */
const MASTERY = 1.15;
const { ATTACKER, AFF_ATTACKER, STUNNER, TANK, HEALER } = ROLE;
const { EARTH, AIR, SHADOW, SPIRIT } = ELEMENT;
/** The four strains are alike but for what whoever they live in can do, and what they add by themselves (the friend). */
const phage = (id, name, host, passives, tint, about, hp = 300) => {
  const one = make(id, name, AFF_ATTACKER, { host, brief: name.split(' ')[0] }, {
  about, types: [SHADOW, SHADOW], from: 'Parts Unknown', stats: numbers(hp, 94, 57, 80, 31, 1.3), reach: 'hybrid', size: 0.72, look: { vfx: 'viralnova', tint }, passives,
  special: { name: 'Incubate', attack: 'support', shape: 'single', aim: 'self', incubates: true, vfx: 'incubate' },
  });
  return { ...one, attack: { ...one.attack, power: OUTBREAK[id] } };
};
const CREATURES = {
  corpse_flower: make('corpse_flower', 'Corpse Flower', AFF_ATTACKER, {}, {
    about: 'Ranged attacker that weakens whoever comes close, and takes root where an ally fell.',
    stats: numbers(512, 112, 86, 104, 30, 0.8), reach: 'ranged', size: 1.0, look: { vfx: 'breath', tint: '#a3b84a' }, passives: ['toxic_spores', 'corpse_plant'],
    special: { name: 'Spore Spray', attack: 'hybrid', shape: 'all', power: 32, inflict: [{ status: 'spores' }], vfx: 'spores' },
  }),
  bog_bug: make('bog_bug', 'Bog Bug', AFF_ATTACKER, {}, {
    about: 'Frail ranged attacker that hides behind its friends, and now and then sucks up the swamp for a far stronger shot.',
    stats: numbers(447, 114, 73, 79, 23, 0.9), reach: 'ranged', size: 1.05, look: { vfx: 'venom', tint: '#84cc16' }, passives: ['poison_glob', 'swamp_sipper'],
    special: {
      name: 'Toxic Snot Spout', attack: 'hybrid', shape: 'square', pick: 'widest', power: 89, inflict: [{ status: 'poison', amount: SOME }],
      pours: { name: 'Snot everywhere', kind: 'poison', count: 3, own: true, small: true }, vfx: 'spout',
    },
  }),
  mire_man: make('mire_man', 'Mire Man', ATTACKER, {}, {
    about: 'Bulky, slow to use its special, and hard to wear down. It drags an enemy under, and neither comes up until the end of the next round.',
    stats: numbers(525, 136, 87, 85, 15, 1.1), reach: 'melee', size: 1.14, look: { vfx: 'muck', tint: '#84cc16' }, passives: ['man_of_the_mire', 'poison_stench'],
    special: { name: 'Dragged to the Swamp', attack: 'hybrid', shape: 'single', pick: 'anyone', drags: true, power: 40, venom: [1, 2, 3], feeds: { heal: 5 }, vfx: 'dragdown' },
  }),
  swamp_dragon: make('swamp_dragon', 'Swamp Dragon', STUNNER, {}, {
    about: 'Bites with toxic fangs, and pounces on anyone who is stunned. Its special hits harder for every Toxic on the target.',
    stats: numbers(508, 134, 95, 91, 26, 1.06), reach: 'melee', kind: 'physical', size: 1.12, look: { vfx: 'toxbite', tint: '#a855f7' }, passives: ['toxic_fangs', 'paralyzed_prey'],
    special: { name: 'Veno-Shock', attack: 'hybrid', shape: 'single', pick: 'toxic', power: 80, feeds: { status: 'toxic', power: 16 }, deepens: true, vfx: 'toxshot' },
  }),
  viralmander: make('viralmander', 'Viralmander', TANK, {}, {
    faces: 'right', about: 'Tough, and covered in boils that burst over whoever bites it. It keeps a toxic puddle among the enemies.',
    stats: numbers(548, 96, 88, 107, 24, 1.13), reach: 'hybrid', size: 0.96, look: { vfx: 'toxshot', tint: '#a855f7' }, passives: ['toxic_boils', 'toxic_swamp'],
    special: { name: 'Toxic Deluge', attack: 'hybrid', shape: 'all', power: 0, inflict: [{ status: 'disoriented' }], pours: { name: 'Toxic puddle', kind: 'toxic', stacks: SOME }, sips: { status: 'toxic', heal: 6 }, vfx: 'deluge' },
  }),
  bramble_elemental: make('bramble_elemental', 'Bramble Elemental', ATTACKER, { elemental: true }, {
    about: 'Lashes out with thorns that stay in everyone nearby, and bursts into toxic clusters when it falls.',
    stats: numbers(511, 130, 80, 84, 26, 0.8), reach: 'melee', kind: 'physical', size: 1.14, look: { vfx: 'lash', tint: '#a855f7' }, passives: ['thorny_lasher', 'toxic_clusterbomb'],
    special: { name: 'Thorn Bush', attack: 'hybrid', shape: 'row', pick: 'widest', power: 90, inflict: [{ status: 'quills', amount: TO_FOUR }], vfx: 'briars' },
  }),
  bramble: make('bramble', 'Bramble', ATTACKER, { hpPerLevel: 20, distracts: true, scenery: true }, {
    about: 'A frail tangle that shoots thorns at anyone.',
    // The friend: 40 health, 20 more a level, and "low-" damage. What that is in Attack is ours.
    stats: numbers(40, 60, 62, 70, 1), reach: 'hybrid', kind: 'physical', size: 0.86, look: { vfx: 'quills', tint: '#a8814b' }, passives: ['thorny'],
  }),
};
Object.assign(CREATURES, {
  bog_bat: make('bog_bat', 'Bog Bat', HEALER, {}, {
    about: 'Lobs snot at two cells at once, and breathes in whatever is left lying around for one great sneeze. In the backline it is hard to hit.',
    types: [SHADOW, EARTH], stats: numbers(450, 98, 90, 82, 36, 0.82), hearts: 26, reach: 'ranged', size: 1.08, hovers: 'backline', look: { vfx: 'snotlob', tint: '#84cc16' }, passives: ['snot_glob', 'bat_wings'],
    special: { name: 'Snot Rocket', attack: 'hybrid', shape: 'all', power: 8, slurps: { kind: 'poison', power: 5 }, vfx: 'snotblast' },
  }),
  bog_bully: make('bog_bully', 'Bog Bully', HEALER, {}, {
    about: 'A Mire Man grown out of all proportion. Toxic Clusters grow on it whenever it is hurt, and it throws them.',
    stats: numbers(580, 118, 99, 96, 19, 0.82), hearts: 20, reach: 'melee', kind: 'physical', size: 1.3, look: { vfx: 'muck', tint: '#a855f7' }, passives: ['man_of_the_mire', 'bursting_boils'],
    special: { name: 'Toxic Barrage', attack: 'hybrid', shape: 'single', flings: 'toxic_cluster', power: 0, vfx: 'clusterlob' },
  }),
  entropy_elemental: make('entropy_elemental', 'Entropy Elemental', ATTACKER, { spans: { row: -1, depth: 0 }, elemental: true, heavy: true, stunsAt: 6, towers: true, wide: 1.4, tall: 1.3, eyes: [[0.34, 0.265], [0.652, 0.27], [0.36, 0.314], [0.536, 0.178], [0.575, 0.322], [0.385, 0.197], [0.7, 0.218], [0.513, 0.278], [0.34, 0.356], [0.593, 0.222]], brief: 'Entropy' }, {
    about: 'A huge thing out of the Void Spheres that nobody wants to run into. It is so large that it stands in two cells. It starts with its special, and calls up small ones of its kind.',
    types: [SHADOW, SHADOW], stats: numbers(730, 139, 73, 84, 31, 0.97), reach: 'melee', kind: 'physical', size: 1.9, look: { vfx: 'entropyfist', tint: '#8fe32a' }, passives: ['chaos', 'entropy_unleashed'],
    special: { name: 'Entropy Beams', attack: 'hybrid', shape: 'single', beams: 10, sureEnds: true, power: 18, vfx: 'entropybeam' },
  }),
  lesser_entropy: make('lesser_entropy', 'Lesser Entropy Elemental', HEALER, { elemental: true, eyes: [[0.28, 0.396], [0.651, 0.369], [0.369, 0.282], [0.61, 0.449], [0.579, 0.285], [0.249, 0.491], [0.689, 0.557]], brief: 'Lesser Entropy' }, {
    about: 'A small thing that lives for its Entropy Elemental: it heals it, shields it and hurries it along.',
    types: [SHADOW, EARTH], stats: numbers(402, 90, 74, 80, 23, 1.2), hearts: 66, reach: 'ranged', size: 0.66, look: { vfx: 'entropyray', tint: '#8fe32a' }, passives: ['elemental_enhancement', 'entropy_infusion'],
    special: { name: 'Entropy Resonance', attack: 'hybrid', shape: 'single', beams: 2, power: 66, hastens: 'entropy_elemental', vfx: 'entropybeam' },
  }),
  poacher_bruiser: make('poacher_bruiser', 'Poacher', ATTACKER, { human: true, wide: 1.22 }, {
    about: 'Big, dumb, and here to make a bit of Delc. He gets angry when he is hit, and has one more swing in him when he goes down.',
    from: 'Outlands', faces: 'right', stats: numbers(494, 150, 72, 69, 23, 0.72), reach: 'melee', kind: 'physical', size: 1.2, look: { vfx: 'cleaver', tint: '#d6a35a' }, passives: ['anger', 'juggernaut'],
    special: { name: 'Whirlwind', attack: 'melee', shape: 'splash', gap: 'widest', power: 98, vfx: 'axewhirl' },
  }),
  beast_tamer: make('beast_tamer', 'Beast Tamer', STUNNER, { human: true }, {
    about: 'Catches wild beasts and has them fight for him. His whip makes everyone bleed.',
    from: 'Outlands', faces: 'right', stats: numbers(502, 107, 85, 78, 30, 1.6), reach: 'hybrid', kind: 'physical', size: 1.12, look: { vfx: 'whip', tint: '#c2703a' }, passives: ['beast_master', 'lashes'],
    special: { name: 'Kill Command', attack: 'support', shape: 'single', aim: 'self', commands: 2, vfx: 'command' },
  }),
  // A tamer with one of the three strongest pets of Konga (OUTLANDS in data/teams.js): "call them beast masters, use the older man version, and give them a stat boost across the board" (the friend). The boost is ours.
  beast_master: make('beast_master', 'Beast Master', STUNNER, { human: true }, {
    about: 'He was taming beasts before the others could hold a whip, and only the strongest are good enough for him.',
    from: 'Outlands', faces: 'right', stats: numbers(...[502, 107, 85, 78, 30].map((n) => Math.round(n * MASTERY)), 1.6), reach: 'hybrid', kind: 'physical', size: 1.12, look: { vfx: 'whip', tint: '#c2703a' }, passives: ['beast_master', 'lashes'],
    special: { name: 'Kill Command', attack: 'support', shape: 'single', aim: 'self', commands: 2, emboldens: 2, vfx: 'command' },
  }),
  sharpshooter: make('sharpshooter', 'Rogue Sharpshooter', ATTACKER, { human: true }, {
    about: 'An archer who marks whoever she hits, and now and then hits twice as hard.',
    types: [AIR, AIR], from: 'Outlands', faces: 'right', stats: numbers(478, 133, 80, 84, 32, 0.75), reach: 'ranged', kind: 'physical', size: 1.12, look: { vfx: 'arrow', tint: '#7dd3fc' }, passives: ['sharp_eye', 'called_shot'],
    special: { name: 'Multi-shot', attack: 'hybrid', shape: 'single', volleys: 2, power: 84, vfx: 'arrows' },
  }),
  // "Very High + (roughly 200 per level)": that is where you meet it, as it has twice as much there (GIANTS in data/teams.js). What it has at level 1 is ours.
  mimic: make('mimic', 'Mimic', ATTACKER, { hpPerLevel: 100 }, {
    about: 'A chest with teeth. It strikes first, nothing sticks to it, and it hides among chests that look just like it.',
    types: [SHADOW, SPIRIT], stats: numbers(600, 151, 91, 95, 34), secrets: ['disguise'], reach: 'melee', kind: 'physical', size: 1.3, look: { vfx: 'chomp', tint: '#b45cff' }, passives: ['amorphous', 'surprise'],
    forms: { masked: { name: 'Chest', art: art('mimic_chest'), faces: 'left', size: 0.86 } },
    special: { name: 'Treasure Pile', attack: 'support', shape: 'single', aim: 'self', hides: 'mimic_chest', vfx: 'pile' },
  }),
  phage_germ: phage('phage_germ', 'Germ Strain', { inflict: { status: 'toxic' } }, ['germ_host', 'viral_outbreak_toxic'], '#f97316', 'A Viralphage. By itself it is feeble, and it looks for somebody to live in, who then spreads Toxic.'),
  phage_scourge: phage('phage_scourge', 'Scourge Strain', { hunts: true }, ['scourge_host', 'viral_outbreak'], '#e11d74', 'A Viralphage. By itself it is feeble, and it looks for somebody to live in, who then hunts the weakest.'),
  phage_pandemic: phage('phage_pandemic', 'Pandemic Strain', { spreads: 0.5 }, ['pandemic_host', 'viral_outbreak'], '#a3e635', 'A Viralphage. By itself it is feeble, and it looks for somebody to live in, whose blows then spread.'),
  phage_apocalypse: phage('phage_apocalypse', 'Apocalypse Strain', { erupts: true }, ['deadly', 'apocalypse_host', 'viral_outbreak'], '#a855f7', 'A Viralphage. By itself it is feeble, but whoever knocks it out pays for it.', 190),
});
/** The four strains whoever lives in can have, for the one that adds them. */
const STRANDS = ['phage_germ', 'phage_scourge', 'phage_pandemic', 'phage_apocalypse'];
/* From the guide of the night of 30 December 2026. What stands for "medium" and the like is ours again (tools/power.mjs). */
Object.assign(CREATURES, {
  snapdragon: make('snapdragon', 'Toxic Snapdragon', AFF_ATTACKER, { brief: 'Snapdragon' }, {
    about: 'A large lizard whose venom works at once, and that takes somebody along when it falls.',
    types: [SHADOW, EARTH], stats: numbers(482, 140, 90, 100, 35, 1), reach: 'hybrid', size: 1.16, look: { vfx: 'toxshot', tint: '#a855f7' }, passives: ['fast_acting_venom', 'last_whisper'],
    special: { name: 'Acid Rain', attack: 'hybrid', shape: 'square', pick: 'widest', power: 10, inflict: [{ status: 'exposed' }], vfx: 'acidrain', tint: '#84cc16' },
  }),
  mire_mantis: make('mire_mantis', 'Mire Mantis', ATTACKER, { brief: 'Mantis' }, {
    about: 'An assassin that leaps over everybody to get at the backline, and then cannot be seen.',
    stats: numbers(474, 196, 84, 78, 26, 0.78), reach: 'melee', kind: 'physical', size: 1.16, look: { vfx: 'mantis', tint: '#a3e635' }, passives: ['attack_prey', 'hide_in_shadows'],
    special: { name: 'Ambush', attack: 'melee', reachAs: 'ranged', shape: 'single', plain: true, power: 84, gain: [{ status: 'stealth' }], vfx: 'mantis' },
  }),
  paralisk: make('paralisk', 'Paralisk', STUNNER, {}, {
    about: 'A lizard covered in spikes that drip with venom. Whoever touches it cannot move for long.',
    stats: numbers(515, 152, 91, 82, 29, 1), reach: 'melee', kind: 'physical', size: 1.12, look: { vfx: 'parabite', tint: '#d9d321' }, passives: ['paralyzing_poison', 'neutralizing_venom'],
    special: { name: 'Nerve Venom', attack: 'melee', shape: 'single', pick: 'paralysed', power: 82, inflict: [{ status: 'paralyzed', amount: 3 }], vfx: 'nervebite' },
  }),
  blightmaw: make('blightmaw', 'Blightmaw', TANK, {}, {
    faces: 'right',
    about: 'A centipede with a shell that hardly anything gets through. It runs right through its enemies, and drags one of them home with it.',
    stats: numbers(564, 117, 132, 98, 28, 1.04), reach: 'melee', kind: 'physical', size: 1.42, look: { vfx: 'skitter', tint: '#8fbf2f' }, passives: ['skitter', 'deadly_mandibles'],
    special: { name: 'Wrap', attack: 'melee', shape: 'single', power: 22, wraps: true, vfx: 'wrap' },
  }),
  willow_wasp: make('willow_wasp', 'Willow Wasp', ATTACKER, { brief: 'Wasp' }, {
    about: 'Quick, and it hurries its friends along. It lays its eggs in whoever it stings, and they eat their way out.',
    types: [EARTH, AIR], stats: numbers(462, 161, 83, 82, 30, 0.8), reach: 'hybrid', kind: 'physical', size: 1.12, hovers: true, look: { vfx: 'sting', tint: '#eab308' }, passives: ['u_turn', 'retreat'],
    special: { name: 'Infestation', attack: 'melee', shape: 'single', power: 54, inflict: [{ status: 'brood', amount: 3 }], vfx: 'infest' },
  }),
  phage_contagion: make('phage_contagion', 'Contagion Strain', HEALER, { host: {}, brief: 'Contagion' }, {
    about: 'A Viralphage that lives in nobody. It looks after all the others, and teaches them what they cannot do yet.',
    types: [SHADOW, SHADOW], stats: numbers(444, 94, 80, 124, 30, 1.25), hearts: 96, reach: 'hybrid', kind: 'physical', size: 0.96, hovers: true, look: { vfx: 'pulse', tint: '#c026d3' }, passives: ['repair_strand', 'mitosis'],
    special: { name: 'Modify Strand', attack: 'support', shape: 'single', aim: 'self', modifies: STRANDS, vfx: 'modify' },
  }),
  hydra: make('hydra', 'Hemotoxic Hydra', ATTACKER, { spans: { row: -1, depth: 0 }, stunsAt: 6, heavy: true, towers: true, eyes: [[0.82, 0.27]], ratio: 0.78, brief: 'Hydra' }, {
    faces: 'right',
    about: 'The king of the swamps. It is so large that it stands in two cells, and one of its heads is always breathing.',
    stats: numbers(690, 141, 90, 99, 17, 0.88), reach: 'melee', kind: 'physical', size: 2.0, look: { vfx: 'hydrabite', tint: '#b0379b' }, passives: ['king_of_the_swamps', 'twin_heads_toxic', 'hemotoxic_breath'],
    special: { name: '5-headed Execution', attack: 'melee', shape: 'single', hits: 5, sticks: true, plain: true, power: T.ATTACK_POWER, inflict: [{ status: 'toxic' }], vfx: 'execution' },
  }),
  vile_wurm: make('vile_wurm', 'Vile Wurm', TANK, { spans: { row: 0, depth: -1 }, stunsAt: 6, heavy: true, towers: true, eyes: [[0.18, 0.42]], ratio: 1.84, brief: 'Wurm' }, {
    about: 'A gigantic slug, two cells long, that swims round the swamp and gorges on poison. Its grubs are everywhere.',
    stats: numbers(735, 70, 76, 100, 15, 1.08), reach: 'hybrid', size: 1.5, look: { vfx: 'biglob', tint: '#a3e635' }, passives: ['grubs', 'acid_spray'],
    special: { name: 'Grub Time', attack: 'hybrid', shape: 'splash', pelts: 6, power: 5, inflict: [{ status: 'poison' }, { status: 'frayed' }], vfx: 'grubfall' },
  }),
  corpse_garden: make('corpse_garden', 'Corpse Garden', AFF_ATTACKER, { heavy: true, towers: true, brief: 'Garden' }, {
    about: 'A Corpse Flower that others gather around. It takes root where they fall, and more of them grow at once.',
    types: [SHADOW, EARTH], stats: numbers(594, 112, 75, 97, 23, 1.14), reach: 'ranged', size: 1.6, look: { vfx: 'spores_shot', tint: '#c084fc' }, passives: ['dead_inside', 'grave_roots'],
    special: { name: 'Corpse Garden', attack: 'support', shape: 'single', aim: 'self', grows: 'corpse_sprout', vfx: 'garden' },
  }),
});
/** What some of them call up. Those a boss can fall without are minions, and the others are as much of its side as anybody. */
const calledUp = (from, own) => ({ ...from, ...own, species: 'Called up' });
CREATURES.corpse_sprout = calledUp(CREATURES.corpse_flower, { id: 'corpse_sprout', name: 'Corpse Sprout', hp: 1, atk: 9, growth: 0, size: 0.78, about: 'A Corpse Flower that has only just come up. It has 1 health.' });
CREATURES.contagion_spawn = calledUp(CREATURES.phage_contagion, { id: 'contagion_spawn', name: 'Contagion Copy', hp: 1, growth: 0, size: 0.66, passives: ['repair_strand'], traits: ['repair_strand'], about: 'What is left of a Contagion Strain when it splits up. It has 1 health.', special: { ...CREATURES.phage_contagion.special, name: 'No special', none: true, modifies: undefined } });
const minion = (id, name, art_, { stats, special, ...kit }) => ({ ...make(id, name, ATTACKER, {}, { stats, special, ...kit }), art: art(art_), minion: true, role: null, species: 'Minion' });
CREATURES.grub = minion('grub', 'Grub', 'grub', { about: 'Small, soft, and one of very many.', stats: { ...numbers(40, 8, 46, 46, 28), growth: 0.4 }, reach: 'ranged', size: 0.52, look: { vfx: 'venom', tint: '#a3e635' }, passives: ['last_shot'], special: { name: 'Grub Volley', attack: 'hybrid', shape: 'all', power: T.ATTACK_POWER, inflict: [{ status: 'poison' }, { status: 'frayed' }], vfx: 'grubspit' } });
CREATURES.waspling = minion('waspling', 'Waspling', 'willow_wasp', { about: 'Fresh out of somebody. It is frail, and it does whatever helps the wasp that laid it.', types: [EARTH, AIR], stats: numbers(44, 56, 50, 50, 26), reach: 'hybrid', kind: 'physical', size: 0.48, hovers: true, look: { vfx: 'sting', tint: '#eab308' }, passives: ['poison_sting'], special: { name: 'For the Hive', attack: 'support', shape: 'single', aim: 'owner', fills: true, vfx: 'hive' } });

/** The three Vex hunts: the same as those they are based on, and what is different about each. What they have more of is in GIANTS and BOSS (data/teams.js). */
const legend = (id, name, from, own = {}) => { CREATURES[id] = { ...CREATURES[from], id, name, species: name, brief: name, art: art(id), ...own }; };
legend('red_death', 'Red Death', 'hydra', { about: 'The Hemotoxic Hydra, soaked in blood. Toxic is far worse wherever it is.' });
legend('end_times', 'End Times', 'vile_wurm', { about: 'The Vile Wurm, white as bone, with the Void in its mouth.' });
legend('decay', 'Decay', 'entropy_elemental', { about: 'The Entropy Elemental, long dead and still walking. Its beams are black, and curse whoever they hit.' });
CREATURES.decay.special = { ...CREATURES.decay.special, name: 'Decaying Beams', curses: 1, vfx: 'blackbeam', tint: '#1c1917' };

/** What poachers keep their catch in. High health, a very high defence, and nothing sticks to it (the friend). It takes no turns, and a side with nothing else left has lost. */
CREATURES.cage = { ...make('cage', 'Cage', TANK, { does: 'Break it, and whoever is in it joins your side.' }, { stats: numbers(420, 1, 240, 150, 0), reach: 'melee', size: 1.02, passives: ['cage_door'], about: 'Something rattles in there.' }), decoy: true, role: null };

// Its spray is affinity damage, though its bite is not (the friend).
CREATURES.swamp_dragon.special.kind = 'affinity';
// The rain is earth damage, though a Snapdragon attacks with shadow (the friend). unitFromCard gives a special the type of its owner.
CREATURES.snapdragon.special.type = ELEMENT.EARTH;

/** Those who can be tamed: "a different coloration", and immune to stun (the friend). The Sap Sipper is a Bog Bug in everything else (the owner). */
const wary = (id, from, name = from.name) => ({ ...from, id, name, species: name, art: art(id), passives: [...from.passives, 'immune_to_stun'], traits: [...from.traits, 'immune_to_stun'] });
/** Who each of them is, by the friend's list of 30 December 2026: { id: whose kit it has }. */
export const TAMED_FROM = {
  tame_mire: 'mire_man', sap_sipper: 'bog_bug', tame_flower: 'corpse_flower', tame_bat: 'bog_bat',
  tame_bully: 'bog_bully', tame_dragon: 'swamp_dragon', tame_mander: 'viralmander', tame_mantis: 'mire_mantis', tame_snap: 'snapdragon', tame_wasp: 'willow_wasp',
  tame_blight: 'blightmaw', tame_para: 'paralisk',
  tame_hydra: 'hydra', tame_wurm: 'vile_wurm', tame_garden: 'corpse_garden',
};
/** Once it is tame it lives on the farm, with "the kits of the animals they are based on, with no special exceptions": it can be stunned like anybody. */
export const farmId = (id) => `own_${id}`;
for (const [id, from] of Object.entries(TAMED_FROM)) {
  CREATURES[id] = wary(id, CREATURES[from], id === 'sap_sipper' ? 'Sap Sipper' : CREATURES[from].name);
  CREATURES[farmId(id)] = { ...CREATURES[from], id: farmId(id), name: CREATURES[id].name, species: CREATURES[id].name, art: art(id), wild: false, level: 1 };
}
/** Goose Goons who come along on their own: the same as those of Royal Grouse, but there is nobody they serve. An army goes by who is in it, so each of them is one of his own. */
export const GOONS = ['goon_1', 'goon_2', 'goon_3', 'goon_4', 'goon_5'];
/** Three to five of them come at once (the friend, 2 January 2027). */
export const SQUAD = [3, 5];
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
  windfall_plant: { ...plant('windfall_plant', 'Poison Plant', 1.0, { name: 'Poison Windfall', everyone: true, power: 0, inflict: [{ status: 'poison', amount: TO_EIGHT }], vfx: 'spoutrow', tint: '#84cc16' }), art: art('poison_plant') },
  pricklethorn: { ...plant('pricklethorn', 'Pricklethorn', 1.0, null) },
};
PLANTS.pricklethorn.attack = { ...PLANTS.pricklethorn.attack, name: 'Thorn', pick: 'anyone', power: 0, inflict: [{ status: 'thorned' }], vfx: 'quills', tint: '#9f1239' };
const prop = (id, name) => ({ ...plant(id, name, 0.9, null), decoy: true, role: null, passives: [], traits: [] });
for (const [id, name] of Object.entries({ poison_poppy: 'Poison Poppy', tox_spewer: 'Tox Spewer', bramble_bush: 'Bramble Bush', poison_thistlevine: 'Poison Thistlevine', toxic_thistlevine: 'Toxic Thistlevine', face_melter: 'Face Melter', purple_death: 'Purple Death' })) PLANTS[id] = prop(id, name);

Object.assign(GUESTS, CREATURES, PLANTS);
export { CREATURES };
/** Those a team can be made of, from weak to strong by the friend's tiers. */
export const FIGHTERS = ['bramble', 'phage_germ', 'phage_scourge', 'phage_pandemic', 'phage_apocalypse', 'phage_contagion', 'lesser_entropy', 'bog_bug', 'corpse_flower', 'bramble_elemental', 'bog_bat', 'poacher_bruiser', 'beast_tamer', 'sharpshooter', 'mire_man', 'viralmander', 'swamp_dragon', 'bog_bully', 'beast_master', 'mire_mantis', 'willow_wasp', 'snapdragon', 'paralisk', 'blightmaw', 'mimic', 'entropy_elemental', 'corpse_garden', 'hydra', 'vile_wurm'];
/** The three that only Vex brings you to. */
export const LEGENDS = ['red_death', 'end_times', 'decay'];
