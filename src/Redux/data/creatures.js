/**
 * @file data/creatures.js
 * @description Everything that waits in the swamp, as units of the Squad Battler: its own card format (src/SquadBattler/data/cards.js), its own
 * engine. What each does is from the friend's guide (docs/swamp-redux/GUIDE.md), Bog Bug's special from the owner. The guide gives words such as
 * "medium" for the stats: the numbers are ours, chosen to be about as strong as its tier, and not confirmed.
 *
 * Importing this file puts them where the engine looks for guests, so the Squad Battler itself knows nothing about them.
 *
 *   barrage   what a plant does in an event, once: the `row` it stands in, or `scatter` so many random cells
 */

import { ELEMENT, ROLE } from '../../Pets/data/constants.js';
import { unitFromCard } from '../../SquadBattler/data/cards.js';
import { PASSIVES } from '../../SquadBattler/data/passives.js';
import { GUESTS } from '../../SquadBattler/rules/simulate.js';
import { flat } from '../../SquadBattler/rules/levels.js';
import { adjacentCells, areAdjacent, cellsInFront } from '../../SquadBattler/rules/grid.js';

/** Not confirmed, all of them. Damage and healing that is a plain number grows with the level. */
const REGROWTH = 17;
const BOILS = 14;
const PREY = 20;
const BURST = 22;
/** The friend's: how much more a basic attack does for each Swamp Sipper, and how often it gets one. */
const SIP = 1.5;
const [SIPS, POISONS, BOILED] = [0.33, 0.25, 0.5];
/** "1-4 quills", "a random amount (1-4 prob)". */
const TO_FOUR = [1, 2, 3, 4];
/** "A random amount of poison stacks", where the guide says no more than that. */
const SOME = [1, 2, 3];

const share = ({ hp, maxHp }) => hp / maxHp;
/** Free cells of its own side with a melee ally in front, so that no melee attack reaches them. */
const covered = (self, battle) => battle.freeCells(self.side).filter((cell) => battle.alliesOf(self).some((ally) => ally !== self && ally.def_.reach === 'melee' && cellsInFront(cell).includes(ally.cell)));
const sip = (self, battle) => battle.inflict(self, self, { status: 'sipped' });

const SWAMP_PASSIVES = {
  toxic_spores: {
    name: 'Toxic Spores', text: 'Whoever hits it with a melee attack gains 1 Weaken Spores.',
    onStruck: ({ self, attacker, move, battle }) => { if (move.attack === 'melee') battle.inflict(self, attacker, { status: 'spores' }); },
  },
  corpse_plant: {
    name: 'Corpse Plant', text: 'When an ally falls, it moves to the empty cell and gains 5 Ingrain. With several Corpse Flowers, the one with the least health left does.',
    onAnyKO: ({ self, fallen, battle }) => {
      if (fallen.side !== self.side || !battle.freeCells(self.side).includes(fallen.cell)) return;
      const flowers = battle.alliesOf(self).filter((ally) => ally.passives.includes('corpse_plant'));
      if (flowers.reduce((low, ally) => (share(ally) < share(low) ? ally : low)) !== self) return;
      battle.effect(self, 'Corpse Plant', () => { battle.move(self, fallen.cell); battle.inflict(self, self, { status: 'ingrain', amount: 5 }); }, [fallen.cell], self.side);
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
    name: 'Man of the Mire', text: (n) => `Heals ${n(REGROWTH)} at the start of every round.`,
    onRoundStart: ({ self, battle }) => battle.effect(self, 'Man of the Mire', () => battle.heal(self, flat(self, REGROWTH), self), [self.cell], self.side, { quick: true }),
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
    name: 'Paralyzed Prey', text: 'When an enemy is stunned, by anyone, it sprays that enemy at once: a little damage and 1 to 4 Toxic.',
    onFoeStunned: ({ self, target, battle }) => battle.after(() => {
      if (!self.alive || self.away || !target.alive || target.away) return;
      battle.effect(self, 'Paralyzed Prey', () => { battle.echo(self, target, PREY); battle.inflict(self, target, { status: 'toxic', amount: TO_FOUR }); }, [target.cell], target.side);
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
  },

  thorny: {
    name: 'Thorny', text: `Attacks add 1 Quills, and have a ${POISONS * 100}% chance to add 1 Poison.`,
    onHit: ({ self, target, battle }) => { battle.inflict(self, target, { status: 'quills' }); battle.inflict(self, target, { status: 'poison', chance: POISONS }); },
  },
};
Object.assign(PASSIVES, SWAMP_PASSIVES);

const art = (id) => `/images/redux/units/${id}.webp`;
/** Health, Attack, physical and affinity defence, and Special charge, at level 1. */
const numbers = (hp, atk, physDef, affDef, spc) => ({ stats: { hp, atk, physDef, affDef, spc }, growth: 1 });
const make = (id, name, role, own, { faces = 'left', stats, ...kit }) => {
  const card = { id, name, species: name, role, typing: { offensive: ELEMENT.EARTH, defensive: ELEMENT.EARTH }, art: art(id), facing: faces === 'right' ? 'Right' : 'Left', numbers: stats };
  return { ...unitFromCard(card, { level: 1, passives: [], look: { vfx: 'venom' }, ...kit, special: kit.special ?? { name: 'No special', none: true, attack: 'hybrid', shape: 'single' } }), region: 'Supergrass', wild: true, ...own };
};

const { ATTACKER, AFF_ATTACKER, STUNNER, TANK } = ROLE;
const CREATURES = {
  corpse_flower: make('corpse_flower', 'Corpse Flower', AFF_ATTACKER, {}, {
    about: 'Ranged attacker that weakens whoever comes close, and takes root where an ally fell.',
    stats: numbers(520, 120, 90, 114, 30), reach: 'ranged', size: 1.0, look: { vfx: 'breath', tint: '#a3b84a' }, passives: ['toxic_spores', 'corpse_plant'],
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
    stats: numbers(548, 66, 86, 91, 15), reach: 'melee', size: 1.14, look: { vfx: 'muck', tint: '#84cc16' }, passives: ['man_of_the_mire', 'poison_stench'],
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
  bramble_elemental: make('bramble_elemental', 'Bramble Elemental', ATTACKER, {}, {
    about: 'Lashes out with thorns that stay in everyone nearby, and bursts into toxic clusters when it falls.',
    stats: numbers(545, 153, 82, 90, 25), reach: 'melee', kind: 'physical', size: 1.14, look: { vfx: 'lash', tint: '#a855f7' }, passives: ['thorny_lasher', 'toxic_clusterbomb'],
    special: { name: 'Thorn Bush', attack: 'hybrid', shape: 'row', pick: 'widest', power: 62, inflict: [{ status: 'quills', amount: TO_FOUR }], vfx: 'briars' },
  }),
  bramble: make('bramble', 'Bramble', ATTACKER, { hpPerLevel: 20, distracts: true }, {
    about: 'A frail tangle that shoots thorns at anyone.',
    // The friend: 40 health, 20 more a level, and "low-" damage. What that is in Attack is ours.
    stats: numbers(40, 60, 62, 70, 1), reach: 'hybrid', kind: 'physical', size: 0.86, look: { vfx: 'quills', tint: '#a8814b' }, passives: ['thorny'],
  }),
};
// Its spray is affinity damage, though its bite is not (the friend).
CREATURES.swamp_dragon.special.kind = 'affinity';

/** "Different coloration" (the friend), and for now a Bog Bug in everything else (the owner). */
CREATURES.sap_sipper = { ...CREATURES.bog_bug, id: 'sap_sipper', name: 'Sap Sipper', species: 'Sap Sipper', art: art('sap_sipper') };

/** Bursts at a touch. It covers others, but a squad with nothing else left has lost. */
CREATURES.toxic_cluster = {
  ...make('toxic_cluster', 'Toxic Cluster', TANK, {}, { stats: numbers(1, 1, 60, 60, 0), reach: 'melee', size: 0.62, passives: ['toxic_burst'], about: 'Bursts when it is hit.' }),
  growth: 0, decoy: true, role: null, does: 'It has 1 health.',
};

const plant = (id, name, size, barrage, extra = {}) => ({
  ...make(id, name, ATTACKER, { plant: true }, { stats: numbers(400, 110, 90, 90, 1), reach: 'hybrid', size, look: { vfx: 'venom' }, about: '', ...extra }),
  ...(barrage && { barrage: { attack: 'hybrid', shape: 'row', type: ELEMENT.EARTH, kind: 'affinity', ...barrage } }), role: ATTACKER,
});
/** What does something in an event, and what only stands there. */
export const PLANTS = {
  poison_plant: plant('poison_plant', 'Poison Plant', 1.0, { name: 'Poison Bog', power: 40, inflict: [{ status: 'poison', amount: TO_FOUR }], vfx: 'spoutrow', tint: '#84cc16' }),
  toxic_plant: plant('toxic_plant', 'Toxic Plant', 1.0, { name: 'Toxic Swamp', scatter: 3, power: 40, inflict: [{ status: 'toxic', amount: [1, 2] }], vfx: 'toxrow', tint: '#a855f7' }),
  pricklethorn: { ...plant('pricklethorn', 'Pricklethorn', 1.0, null) },
};
PLANTS.pricklethorn.attack = { ...PLANTS.pricklethorn.attack, name: 'Thorn', pick: 'anyone', power: 0, inflict: [{ status: 'thorned' }], vfx: 'quills', tint: '#9f1239' };
const prop = (id, name) => ({ ...plant(id, name, 0.9, null), decoy: true, role: null, passives: [], traits: [] });
for (const [id, name] of Object.entries({ poison_poppy: 'Poison Poppy', tox_spewer: 'Tox Spewer', bramble_bush: 'Bramble Bush' })) PLANTS[id] = prop(id, name);

Object.assign(GUESTS, CREATURES, PLANTS);
export { CREATURES };
/** Those a team can be made of, from weak to strong by the friend's tiers: D+, C-, C-, C, C, B-. */
export const FIGHTERS = ['bramble', 'bog_bug', 'corpse_flower', 'bramble_elemental', 'mire_man', 'viralmander', 'swamp_dragon'];
