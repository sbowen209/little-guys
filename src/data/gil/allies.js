// src/data/gil/allies.js
// Allies who fight alongside Gil. Transcribed from the workbook's Allies tab.
//
// `look` is each ally's own colour world, applied as CSS variables:
//   ground = page, field = hero backdrop, accent = names and trackers,
//   ink = text on the hero. `motif` picks the shape drawn behind the portrait.
// `health: null` means the sheet has no number ("x"); it is typed in at the table.

export const AIDA = {
  id: 'aida',
  name: 'Aida',
  role: 'Mechmage',
  // Placeholder art until Aida's own portrait exists.
  image: '/images/characters/Castellan.webp',
  imagePlaceholder: true,
  affinity: 'Spirit',
  weakness: 'Shadow',
  look: { ground: '#160a15', field: '#5b1a45', accent: '#f5a3dc', ink: '#fbeaf5', motif: 'gear' },
  health: null,
  resource: { key: 'battery', label: 'Ether Battery', start: 100 },
  // Health / Defense / Accuracy / Damage were never filled in on the sheet.
  statsNote: 'Health, Defense, Accuracy and Damage are not recorded on the sheet yet.',

  passives: [
    { type: 'Affinity', name: 'Spirit Affinity', desc: 'Weakness to Shadow Affinity damage.' },
    { type: 'Aura', name: 'Anti-Virus', desc: 'When a Drone is destroyed, next turn add +1d10 Spirit dmg to Basic Attacks. These Attacks can be Range 10.' },
    { type: 'Racial', name: 'Mechmage', desc: 'When destroyed, has a 50% chance to instead survive at 1 HP. Each stack of Protocol raises this to 100%.' },
    { type: 'Passive', name: 'Ether Battery', desc: 'Starts combat with 100 Ether Battery. Can use Battery to do various Actions.' },
    { type: 'Passive', name: 'Inevitability Protocol', desc: 'Each turn, gain 1 stack of Inevitability Protocol. At 10 stacks may destroy a Corrupted Mechmage.' },
    { type: 'Passive', name: 'Ether Vorpalblade', desc: 'Basic Attacks have dmg Advantage on Mechmages. Can also hit targets that are incorporeal.' },
    { type: 'Passive', name: 'Drone Coding', desc: 'When Basic Attacks deal dice dmg, gain X Drone Points. At 20, consume all and summon a Halo Drone.' },
  ],

  // Spend Ether Battery to use. "X" means a variable amount you choose.
  batterySpends: [
    { cost: 'X', name: 'Ether Shield', desc: 'Gain X/2 All Reduction against an Attack. Can be used on an Ally.' },
    { cost: 'X', name: 'Ether Patch', desc: 'Target reduces their Ether Corruption by X.' },
    { cost: 'X', name: 'Ether Blade', desc: 'Add +X/2 Ether dmg to an Attack. This Attack can also be Range X.' },
    { cost: 'X', name: 'System Lock', desc: 'Prevent X/3 Knockback from self or Ally.' },
    { cost: '10', name: 'Retarget Subroutine', desc: '(Defensive) Redirect Attack to this target. Use after Attack has Hit.' },
    { cost: '25', name: 'Purge.exe', desc: 'Remove all Debuffs from target.' },
    { cost: '25', name: 'Aimbot', desc: '(Instant) An Attack gains Truestrike.' },
    { cost: '30', name: 'Ether Charge', desc: 'Target gains +1d3 unique Actions.' },
    { cost: '30', name: 'Ether Recharge', desc: 'Target regains a Burst.' },
  ],

  // Techniques — `charges` is uses per fight.
  techniques: [
    { charges: 3, name: 'Ether Battery', desc: 'Regain 1dX Ether Battery, where X is how much Ether Battery is missing.' },
    { charges: 2, name: 'Sensing Field', desc: 'This turn, all Allies gain +5 Accuracy and +5 Defense.' },
    { charges: 2, name: 'Magnetic Judgement', desc: '(Hex) Pull Target to caster.' },
    { charges: 4, name: 'Halo Drones', desc: '(Conjuration) Summon 1 Halo Drone.' },
    { charges: 2, name: 'Custom Model', desc: '(Conjuration) Summon 1 Halo Drone. Choose the 3 effects.' },
    { charges: 1, name: 'Nova Drone', desc: '(Conjuration) Summon 1 Nova Drone. It has all 8 effects.' },
    { charges: 1, name: 'Seres Protocol', desc: 'Redistribute Ally HP.' },
    { charges: 1, name: 'Ether Overcharge', desc: '(Enhance) Gain 100 Ether Battery. For the next 3 turns, Attacks deal +2d10 Spirit dmg. Afterwards, lower Ether Battery to 0 and it cannot recover for the remainder of the battle.' },
  ],

  droneNote: 'A Halo Drone has 3 random abilities. Each ability has one use. Damage removes a random remaining ability.',
  droneAbilities: [
    { n: 1, name: 'Restore', desc: 'Target regains 3d10 HP.' },
    { n: 2, name: 'Judgement', desc: 'Attack, Range 10, deals 3d10 Spirit dmg.' },
    { n: 3, name: 'Chains of Absolution', desc: '(Debuff) Immobilize.' },
    { n: 4, name: 'Truelight', desc: '(Debuff) Attacks on target have Truestrike.' },
    { n: 5, name: 'Interception Interpolation', desc: '(Defensive) Intercept an Attack.' },
    { n: 6, name: 'Purge Protocol', desc: 'Remove a Debuff or Buff.' },
    { n: 7, name: 'Save State', desc: '(Instant) Luck Burst.' },
    { n: 8, name: 'Virgil 3:16', desc: 'Grant a random Affinity Petal and +2d10 dmg to Basic Attacks this turn, of a random Affinity type.' },
  ],
};

export const KITANA = {
  id: 'kitana',
  name: 'Kitana',
  role: 'Grassmoon',
  image: '/images/characters/Kitana.webp',
  affinity: 'Shadow',
  weakness: 'Spirit',
  look: { ground: '#0b0d19', field: '#272f63', accent: '#b9bbff', ink: '#eef0ff', motif: 'moon' },
  health: 150,
  // Technical: begin combat with 5 Tech Points, +1 per Basic Attack.
  resource: { key: 'techPoints', label: 'Tech Points', start: 5, note: 'Begin combat with 5. Gain 1 when using a Basic Attack.' },
  stats: [
    { label: 'Defense', value: 18 },
    { label: 'Accuracy', value: 8 },
    { label: 'Damage', value: '1d12+8' },
  ],
  bursts: [
    { label: 'Dodge', total: 3 },
    { label: 'Resist', total: 2 },
    { label: 'Restore', total: 1 },
  ],

  passives: [
    { type: 'Affinity', name: 'Shadow Affinity', desc: 'Weakness to Spirit Affinity damage.' },
    { type: 'Aura', name: 'Occular Ward', desc: 'Dodge Checks automatically pass.' },
    { type: 'Legendary Armor', name: 'Bunny Suit', desc: 'Gain +1 Movement and the ability to cast Super Jump once per day.' },
    { type: 'Blessed Item', name: 'Ruby Slippers', desc: 'May use Movement phase to Teleport behind a unit within sight.' },
    { type: 'Passive', name: 'Strider', desc: 'Can move through units.' },
    { type: 'Passive', name: 'Technical', desc: 'Begin Combat with 5 Tech Points. Gain a Tech Point when using a Basic Attack.' },
    { type: 'Passive', name: 'Sentinel Swiftness', desc: 'Movement 6, never suffers from movement penalties to Accuracy.' },
    { type: 'Passive', name: 'Perfect Dodge', desc: 'The first time damage would reduce this unit to 0 HP, may perform a dodge check. This can be used against critical hits.' },
  ],

  // Techniques — `charges` is the number from the sheet; null ("-") has no limit.
  techniques: [
    { group: 'Chakram', charges: 1, name: 'Throw Chakram', desc: 'Attack, Range 6, deal an additional 1d12 damage.' },
    { group: 'Chakram', charges: 1, name: 'Bounce', desc: '(Instant) When Throw Chakram hits a target, can attack an additional target within Range. Repeatable once.' },
    { group: 'Chakram', charges: 1, name: 'Hookshot', desc: '(Free Action) Range 4, pull target 4 spaces or pull towards target 4 spaces.' },
    { group: 'Chakram', charges: 3, name: 'Chakram Rotation', desc: 'Attack, Wave 1.' },
    { group: 'Chakram', charges: null, name: 'Marked for Demise', desc: 'Attack, inflict Marked for Death. The next instance of dmg deals max dmg.' },
    { group: 'Eyes', charges: null, name: 'All Seeing Eye', desc: '(Enhance) The next Attack this turn has Truestrike.' },
    { group: 'Eyes', charges: null, name: 'Occular Ward', desc: '(Debuff) After landing a melee attack, inflict 1 stack of Occular Ward. Gain +1 Defense against this unit for each stack. Max 3 stacks. Cannot be resisted.' },
    { group: 'Eyes', charges: 3, name: '6th Sense', desc: '(Defensive) Use a Dodge Burst.' },
    { group: 'Eyes', charges: 3, name: 'Evil Eyes', desc: 'Make X+3 Evil Eye Attacks, where X = amount of Occular Ward stacks. Each Attack is Range 20 and deals 1d10 Shadow dmg.' },
    { group: 'Eyes', charges: 1, name: 'Cold Stare', desc: '(Debuff) Inflict 4d4 Water dmg, Immobilize, and Expose.' },
    { group: 'Eyes', charges: 1, name: 'Glare', desc: '(Debuff) Inflict Paralyze.' },
    { group: 'Eyes', charges: 1, name: 'Shadow Stare', desc: '(Hex) 1d40 Shadow dmg. If 20+, Shake; 30+, Stagger; 39+, Stun.' },
    { group: 'Eyes', charges: 1, name: 'Ultra Instinct', desc: '(Enhance) For the next 3 turns, gain Truestrike and Truedodge. Dodges do not return Attacks.' },
  ],
};

export const SENECA = {
  id: 'seneca',
  name: 'Seneca',
  role: 'Treasure Hunter',
  image: '/images/characters/Seneca.webp',
  affinity: 'Air',
  weakness: 'Earth',
  look: { ground: '#081517', field: '#1f5d63', accent: '#8fe9e0', ink: '#eafbf9', motif: 'gale' },
  health: 180,
  resource: { key: 'galePoints', label: 'Gale Points', start: 0 },
  stats: [
    { label: 'Defense', value: 18 },
    { label: 'Accuracy', value: 8 },
    { label: 'Damage Dice', value: '3d8' },
  ],
  bursts: [
    { label: 'Dodge', total: 3 },
    { label: 'Resist', total: 1 },
    { label: 'Barrier', total: 1 },
  ],

  passives: [
    { type: 'Affinity', name: 'Air Affinity', desc: 'Weakness to Earth Affinity damage.' },
    { type: 'Aura', name: 'Gale Kicks', desc: 'The first time a Gale Kick misses, may Reroll the Attack.' },
    { type: 'Passive', name: 'Gale Points', desc: 'Whenever a spell is cast, gain 1 Gale Point for each spell level.' },
    { type: 'Passive', name: 'Secretary Legs', desc: 'Can use Movement phase to Super Jump.' },
    { type: 'Passive', name: 'Wind Force', desc: 'Attacks after landing from a Super Jump have an extra +2d8 Air dmg.' },
  ],

  // Techniques — `charges` is the number from the sheet; null ("-") has no limit.
  techniques: [
    { charges: null, name: 'Gale Kicks', desc: 'Attack, 2d8 Air dmg, gain 1 Gale Point.' },
    { charges: 3, name: 'Whirlwind Kick', desc: 'Shift up to 2, then Attack, Wave 1, 1d8 Air dmg, Knockback 2. Gain a Gale Point if only 1 target is damaged.' },
    { charges: 3, name: 'Wind Tunnel Roundhouse', desc: 'Attack, 1d8 Air dmg, Knockback 10. Gain a Gale Point if they collide with an object.' },
    { charges: 2, name: 'Cyclotron', desc: 'Attack, Range 8, Dash to target and make 6 Attacks, each dealing 1d8 Air dmg.' },
    { charges: 2, name: 'Vacuum Wave', desc: 'Attack, Wave 1, 2d8 Air dmg, Knockback 3. Can pull any number of targets up to 5 before attacking (if the pull would move them into Wave 1).' },
    { charges: 2, name: 'Gale Feet', desc: '(Enhance) The next 5 successful Kick attacks deal +1d8 Air dmg and have Knockback + 1. While active, cannot be Immobilized or movement impaired.' },
    { charges: 1, name: '10 Trigrams Cyclonic Fury', desc: 'Only usable if the target is exactly 8 spaces away. Make 10 attacks, each dealing 1d8 Air dmg with Knockback 1. Gain a Gale Point for each attack that hits.' },
    { charges: 1, name: 'Wind Scythe', desc: 'Teleport behind target and Attack with Advantage, dealing 30d8 Wind dmg.' },
  ],
};

export const BLACKROSE = {
  id: 'blackrose',
  name: 'Blackrose',
  role: 'Undead',
  image: '/images/characters/Blackrose.webp',
  // Painted on a pale ground, so her hero is pale too and the art runs into it.
  painted: true,
  affinity: 'Shadow',
  weakness: 'Spirit',
  look: { ground: '#120908', field: '#cbc3b6', accent: '#ff9259', ink: '#1d0f0b', motif: 'none' },
  // "x" on her own sheet, so these start from the Void school's Black Rose. They
  // stay editable because Void's Advanced summons a stronger version. Health is
  // whatever the Black Garden has when she is summoned, so it is typed in.
  health: null,
  stats: [
    { label: 'Defense', value: 15, editable: true },
    { label: 'Accuracy', value: 10, editable: true },
    { label: 'Damage Dice', value: '1d10+10', editable: true },
    { label: 'Shadow Reduction', value: 10 },
  ],
  healthNote: "Type in the Black Garden's Health when she's summoned.",
  statsNote: "From the Void school's Black Rose. Summoned with Void's Advanced, she has 17 Defense and +5 damage; click a number to change it.",
  // Symbiosis ties her to Virgil's Health tracker while she is on the field.
  symbiosis: true,

  resource: {
    key: 'blackPetals', label: 'Petals on her', start: 0,
    note: 'Grown by her Cultivation rolls.',
    spendAll: 'Harvest with Vine Helix',
    // [text before, dice per petal, text after]
    perPoint: [
      { dice: 1, sides: 6, before: '+', after: 'dmg on her attacks' },
      { dice: 2, sides: 6, before: '', after: 'HP to Virgil if harvested' },
    ],
  },

  passives: [
    { type: 'Racial', name: 'Undead', desc: 'Shadow Reduction 10. Weak to Spirit. Immune to certain Debuffs.' },
    { type: 'Passive', name: 'Cultivate', desc: 'At the end of each turn she rolls 2 Cultivation rolls. If she generates petals, they grow on her body.' },
    { type: 'Passive', name: 'Harvest', desc: 'Gains +1d6 dmg for each Petal on her. If targeted with a Vine Helix, Virgil can take the petals and regain 2d6 HP for each petal.' },
    { type: 'Passive', name: 'Symbiosis', desc: 'Whenever Virgil takes dmg, Blackrose takes the same amount. While Blackrose is summoned, Virgil cannot go below 1.' },
  ],

  techniques: [
    { charges: null, name: 'Pirouette', desc: 'Shift to a space within measure distance 4. She then immediately makes a Basic Attack at Wave 1. She can then shift back to her original space if she desires.' },
  ],
};

export const ALLIES = [AIDA, KITANA, SENECA, BLACKROSE];
