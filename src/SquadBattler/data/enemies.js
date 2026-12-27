/**
 * @file data/enemies.js
 * @description The pets of Konga, and any other wild ones. They use the same card as the farm pets; see
 * pets.js for the fields. Stats are in stats.js, and the lords who keep them in lords.js. Art
 * comes from src/Pets, unless a kit names its own `art`.
 *
 * The 25 pets of Konga with notes follow those of their designer, so their names, types, moves and passives are
 * not the Pet Battler's. An `id` is still the old name: saves, art and lords' teams use it.
 *
 * A `shelved` pet waits to be worked on. It is in the unit guide under "In the works", but not on the tier list, not in
 * the rules and in no lord's team, and nothing is measured with it. Take `shelved` off to bring it back.
 *
 * A variant is a rare version of a wild pet, named by `variantOf`. Its card is in newCards.js,
 * and only a lord's team can have one. It does everything that pet does, and has a legendary passive on top.
 *
 * A `draft` can be put in any team, but it is not finished: until the owner has decided what it does, it only does what the
 * pet it comes from does. It is not on the tier list, and nothing is measured with it. Take `draft` off when it is balanced.
 */

import { ELEMENT, ROLE } from '../../Pets/data/constants.js';
import { SPECIES } from '../../Pets/data/species.js';
import { aceCellOf } from '../rules/formation.js';
import { unitFromCard } from './cards.js';
import { NEW_CARDS } from './newCards.js';

const KITS = {
  /* ── The Hidden Hex ─────────────────────────────────────────────── */
  scruffy: {
    about: 'Physical tank that is immune to every debuff and softens attacks that hit it together with its allies. Its special gives the whole team Block.',
    reach: 'melee', passives: ['thick_coat', 'protector'], size: 1, look: { vfx: 'butt', tint: '#d6d3d1' },
    special: { name: 'Defensive Howl', attack: 'support', shape: 'all', aim: 'self', give: [{ status: 'block' }], gain: [{ status: 'block', amount: [1, 2, 3, 4] }], vfx: 'howl' },
  },
  necrodoodle: {
    shelved: true,
    about: 'Frail ranged debuffer that curses enemies, halving the damage of their next action. Its special curses a group.',
    reach: 'ranged', passives: ['hex_claws', 'vengeful_curse'], size: 1, look: { vfx: 'orb', tint: '#a855f7' },
    special: { name: 'Doom Curse', attack: 'hybrid', shape: 'splash', power: 66, spill: 0.6, pick: 'widest', inflict: [{ status: 'curse', amount: 1 }], vfx: 'rain' },
  },
  mosstiff: {
    about: 'Ranged healer with high health that sometimes charges a heal by itself. When it is knocked out, an ally takes its cell and is healed.',
    reach: 'ranged', kind: 'affinity', strikes: ELEMENT.EARTH, passives: ['growing_moss', 'shedded_moss'], size: 1, hearts: 74, look: { vfx: 'moss', tint: '#4ade80' },
    special: { name: 'Lifebloom Burst', attack: 'support', shape: 'splash', aim: 'mostHurt', heal: 80, healsOne: true, give: [{ status: 'lifebloom' }], vfx: 'bloom' },
  },
  bone_boar: {
    name: 'Gore Boar', art: '/images/pets/GoreBoar.webp', faces: 'right',
    about: 'Well-rounded melee attacker that makes everyone it hits bleed and goes past shields. It also hits the enemy behind its target.',
    reach: 'melee', strikes: ELEMENT.SHADOW, defends: ELEMENT.EARTH, passives: ['gore', 'bone_thrust'], size: 0.82, look: { vfx: 'tusks', tint: '#e7e5e4' },
    special: { name: 'Bone Lance', attack: 'hybrid', shape: 'row', shapes: ['row', 'column'], hits: 2, power: 38, vfx: 'bones' },
  },

  /* ── The Storm Line ─────────────────────────────────────────────── */
  dragon_turtle: {
    shelved: true,
    about: 'Physical tank that takes less damage from Attackers and lowers the defences of anyone who hits it. Its special hits and burns a row, using its defence for damage.',
    reach: 'melee', passives: ['impenetrable', 'wear_down'], size: 1.1, look: { vfx: 'shell', tint: '#a78bfa' },
    special: { name: 'Shell Slam', attack: 'melee', shape: 'row', power: 44, spill: 0.8, using: 'defence', inflict: [{ status: 'burn' }], vfx: 'roll' },
  },
  watthog: {
    about: 'Well-rounded ranged air attacker whose lightning can jump from enemy to enemy. Lightning strikes two random enemy cells every round.',
    reach: 'ranged', passives: ['chain_lightning', 'thunder_storm'], size: 1, look: { vfx: 'zap', tint: '#7dd3fc' },
    special: { name: 'Chain Shock', attack: 'ranged', shape: 'leap', power: 56, leap: { chances: [1, 0.75, 0.5, 0.25], keep: 0.75 } },
  },
  emboar: {
    about: 'Well-rounded melee fire attacker. Its attacks set off flames in a random enemy cell, and its special burns a whole row.',
    reach: 'melee', passives: ['flame_aura', 'flame_geyser'], size: 1, look: { vfx: 'ram', tint: '#fb7a1e' },
    special: { name: 'Flame Lance', attack: 'hybrid', shape: 'row', power: 49, pick: 'widest', inflict: [{ status: 'burn' }], vfx: 'lance' },
  },
  felightning: {
    name: 'Hunting Fox', art: '/images/pets/HuntingFox.webp', faces: 'right',
    about: 'Frail support that can hit anyone, dodges attacks and distracts enemies, so their attacks go astray and they take more damage. Its special puts a decoy on the field.',
    reach: 'hybrid', kind: 'affinity', strikes: ELEMENT.SPIRIT, defends: ELEMENT.EARTH, passives: ['nimble', 'distraction'], size: 0.95, look: { vfx: 'rock', tint: '#f0abfc' },
    special: { name: 'Red Herring', attack: 'support', shape: 'single', aim: 'self', summon: 'red_herring', vfx: 'plop' },
  },
  quillbacabra: {
    about: 'Low-health tank that can hit anyone and leaves Quills in enemies, so every later attack on them hurts more. It throws back melee damage.',
    reach: 'hybrid', passives: ['quillspikes', 'quills'], size: 1, look: { vfx: 'quills', tint: '#e7e5e4' },
    special: { name: 'Quill-back Trap', attack: 'support', shape: 'single', aim: 'self', gain: [{ status: 'block' }, { status: 'trap' }], vfx: 'bristle' },
  },

  /* ── The Pack ───────────────────────────────────────────────────── */
  cerberus: {
    about: 'High-damage melee attacker with very low defences that hits two enemies side by side when nobody covers them. It moves along the frontline to face an enemy.',
    reach: 'melee', strikes: ELEMENT.FIRE, passives: ['twin_heads', 'rivalry'], size: 1.2, boss: true, look: { vfx: 'hellbite' },
    special: { name: 'Twin Fang', attack: 'melee', shape: 'column', power: 84, spill: 0.9, pick: 'widest', spoils: [{ status: 'strength' }], vfx: 'twinbite' },
  },
  famine_wolf: {
    name: 'Chupacabra', art: '/images/pets/Chupacabra.webp', faces: 'left',
    about: 'Squishy melee attacker that sometimes does double damage and grows stronger with every knockout. Its special can reach anyone, and always does double damage to an enemy standing alone.',
    reach: 'melee', strikes: ELEMENT.EARTH, defends: ELEMENT.SHADOW, passives: ['crunch', 'night_of_the_chupacabra'], size: 1, look: { vfx: 'fangs' },
    special: { name: 'Single Out', attack: 'hybrid', shape: 'single', power: 86, pick: 'lone', sureWhenAlone: true, vfx: 'spotlight' },
  },
  bellybummer: {
    name: 'Weasler', art: '/images/pets/WeaselWheeler.webp', faces: 'left',
    about: 'Ranged support that halves the attacks of the strongest enemy and keeps enemies from using their specials. Its special drains charge from all of them.',
    reach: 'ranged', passives: ['handicap', 'shunting_swipe'], size: 1, look: { vfx: 'shade', tint: '#8b5cf6' },
    special: { name: 'Siphon Shunt Spectacle', attack: 'hybrid', shape: 'all', drain: { power: 0.25 }, vfx: 'siphon' },
  },
  punchadillo: {
    about: 'Melee stunner whose stuns spread Stun Counters to enemies next to the target and give it Block. Its special gives every enemy Stun Counters.',
    reach: 'melee', passives: ['punchy', 'curl_up'], size: 1, look: { vfx: 'glove', tint: '#fbbf24' },
    special: { name: 'Punchdown', attack: 'hybrid', shape: 'all', power: 18, inflict: [{ status: 'counter', amount: [1, 1, 1, 2, 2, 3] }], vfx: 'gloves' },
  },
  milk_truck: {
    shelved: true,
    about: 'Very high-health affinity tank that heals itself every round and charges faster when hit. Its special heals and cleanses itself and adjacent allies.',
    reach: 'ranged', passives: ['second_stomach', 'milk_shake'], size: 1.1, look: { vfx: 'milk', tint: '#f5d0fe' },
    special: { name: 'Milk', attack: 'support', shape: 'splash', aim: 'self', heal: 54, cleanse: true, vfx: 'pour' },
  },

  /* ── The Stampede ───────────────────────────────────────────────── */
  wild_cat: {
    name: 'Mad Cat', art: '/images/pets/MadCat.webp', faces: 'left',
    about: 'High-damage attacker that leaps at the enemy backline, and hits harder the closer its target is to its special. Its special drags an enemy to the back.',
    reach: 'ranged', strikes: ELEMENT.EARTH, defends: ELEMENT.EARTH, passives: ['ambush', 'moment_to_strike'], size: 0.8, look: { vfx: 'swat', tint: '#fb923c' },
    special: { name: 'Abduct', attack: 'hybrid', shape: 'single', power: 96, pick: 'forward', shove: 'back', vfx: 'grab' },
  },
  balto: {
    about: 'Reliable, well-rounded melee attacker that always goes first. Its special does heavy damage and makes the target trade places with an ally.',
    reach: 'melee', passives: ['kill_command', 'bulky_beast'], size: 1.05, look: { vfx: 'claws', tint: '#fcd34d' },
    special: { name: 'Rend and Tear', attack: 'melee', shape: 'single', power: 156, pick: 'backed', shove: 'swap', vfx: 'rend' },
  },
  gnollbacabra: {
    about: 'Feeble but ferocious melee attacker that weakens random enemies and hunts whoever is already hurt. Its special halves the strongest enemy\'s damage.',
    reach: 'melee', passives: ['laughter', 'pack_hunter'], size: 1, look: { vfx: 'gnash', tint: '#d6a46a' },
    special: { name: 'Cackling Curse', attack: 'curse', shape: 'single', inflict: [{ status: 'cackled' }], vfx: 'mask' },
  },
  mega_chicken: {
    name: 'Disaster Duck', art: '/images/pets/MaladyMallard.webp', faces: 'left',
    about: 'Very frail attacker with very high damage that can hit anyone and makes them bleed. Its special attacks three times.',
    reach: 'hybrid', passives: ['webbed_claws', 'go_for_the_eyes'], size: 0.86, look: { vfx: 'peck', tint: '#f87171' },
    special: { name: 'Chaos Quack', attack: 'hybrid', shape: 'single', hits: 3, retarget: true, power: 40, vfx: 'quack' },
  },

  cream_hog: {
    about: 'Healer with very high health that clears debuffs off its team, and once a fight takes the blow that would knock out an ally. Its special heals and cleanses an ally and those next to it.',
    reach: 'ranged', passives: ['caring_heart', 'big_softy'], size: 1.1, hearts: 48, look: { vfx: 'heart', tint: '#f472b6' },
    special: { name: 'Cream Puff', attack: 'support', shape: 'splash', aim: 'mostHurt', heal: 75, beside: { heal: 18, each: 8 }, cleanse: true, vfx: 'puff' },
  },

  /* From the third notes. No lord has them yet. */
  ironback_badger: {
    about: 'Tank with extremely high physical defence that builds up Block every round and covers its neighbours completely. Its special hits the fullest enemy column, harder for every Block it has.',
    reach: 'melee', passives: ['ironback', 'hold_the_line'], size: 0.86, look: { vfx: 'rake', tint: '#94a3b8' },
    special: { name: 'Steel Curtain', attack: 'hybrid', shape: 'column', power: 28, pick: 'widest', stacks: { status: 'block', power: 4 }, curtain: { status: 'block' }, vfx: 'curtain' },
  },
  solar_mane: {
    about: 'Melee fire attacker that blinds enemies next to its target and can take burns off its allies. Its special leaps in among the enemies and scorches everyone around it.',
    reach: 'melee', passives: ['sun_spot', 'heat_shield'], size: 1.1, look: { vfx: 'sunbite', tint: '#fb923c' },
    special: { name: 'Solar Flare', attack: 'hybrid', shape: 'splash', gap: 'random', power: 66, inflict: [{ status: 'blind', chance: 0.5 }], whiff: { gain: [{ status: 'blind' }], heal: 80 }, vfx: 'solar' },
  },
  royal_grouse: {
    about: 'Rare support that brings two Goose Goons and hands out Strength and Block with every attack. Its special raises every stat of an ally for good, and it surrenders if it has no ally left.',
    reach: 'ranged', passives: ['goose_goons', 'sword_and_shield'], size: 1.05, look: { vfx: 'goose', tint: '#ef4444' },
    special: { name: 'Knighting Ceremony', attack: 'support', shape: 'single', aim: 'mate', knights: { heal: 15, hurt: 75 }, vfx: 'knight' },
  },

  /* From the notes of 2026-12-27. No lord has them yet. */
  jackalope: {
    about: 'Quick and fragile melee stunner that area attacks never touch, and whose first kick at an enemy counts double. Every special gives it one more basic attack a turn for the rest of the fight.',
    reach: 'melee', strikes: ELEMENT.AIR, passives: ['lightning_reflexes', 'thumping'], size: 1.04, look: { vfx: 'kick', tint: '#e2fbff' },
    special: { name: 'Accelerate', attack: 'support', shape: 'single', aim: 'self', gain: [{ status: 'swift' }], vfx: 'gale' },
  },
  clay_pigeon: {
    about: 'Bulky tank that taunts a random enemy every round and hardly feels that one\'s attacks. It goes for whoever hurt it most, and its special puts a rock in the way.',
    reach: 'hybrid', strikes: ELEMENT.AIR, passives: ['target_practice', 'clapback'], size: 0.98, look: { vfx: 'clay', tint: '#f08a3c' },
    special: { name: 'Useless Rock', attack: 'support', shape: 'single', aim: 'self', summon: 'useless_rock', vfx: 'thud' },
  },
  cockatrice: {
    about: 'Sturdy, high-damage stunner whose breath covers four cells, and whose third Stun Counter turns an enemy to stone. Its special can turn several enemies to stone at once.',
    reach: 'hybrid', passives: ['stone_breath', 'turn_to_stone'], size: 1.12, look: { vfx: 'breath', tint: '#b9b48a' },
    special: { name: 'Gaze of Cockdusa', attack: 'hybrid', shape: 'all', power: 18, inflict: [{ status: 'petrify', chance: 0.3 }], spares: 4, vfx: 'gaze' },
  },
  stellar_peacock: {
    about: 'Ranged healer that makes its whole team charge faster, and heals and cleanses someone with every Heal Charge it gains. Its special lays a rainbow road that melee attackers have to cross.',
    reach: 'ranged', passives: ['brilliance_aura', 'bright'], size: 1.16, hearts: 46, look: { vfx: 'starlight', tint: '#8be9ff' },
    special: { name: 'Rainbow Road', attack: 'support', shape: 'single', aim: 'self', road: { rounds: 2, heal: 17, inflict: [{ status: 'weaken' }] }, vfx: 'road' },
  },

  /* ── The Howling ────────────────────────────────────────────────── */
  thunder_lion: {
    name: 'Thunder Mane', role: ROLE.AFF_ATTACKER,
    about: 'Melee air attacker that slows enemies, cannot be stunned, and gets stronger when an ally is. Its special turns the Stun Counters on its team into damage.',
    reach: 'melee', passives: ['thunder_charged', 'electro_shock'], size: 1.1, look: { vfx: 'zapbite', tint: '#7dd3fc' },
    special: { name: 'Lightning-Fang', attack: 'melee', shape: 'single', power: 140, gathers: { status: 'counter', power: 6 }, vfx: 'boltfang' },
  },
  hellhound_affinity: {
    shelved: true,
    about: 'Ranged fire attacker that burns enemies, and its burns hurt more than others. Its special hits and burns a group.',
    name: 'Affinity Hellhound', art: '/images/pets/BlueHellhound.webp', faces: 'right', reach: 'ranged', passives: ['wild_hellfire', 'wild_hell_flames'], size: 1.05, look: { vfx: 'orb' },
    special: { name: 'Hellfire Bolt', attack: 'hybrid', shape: 'splash', power: 52, spill: 0.4, pick: 'widest', inflict: [{ status: 'burn' }], vfx: 'bolt' },
  },
  hellhound_physical: {
    shelved: true,
    about: 'Melee attacker with bonus damage against very healthy or badly hurt enemies. Its special halves the target\'s defences for a while.',
    name: 'Physical Hellhound', art: '/images/pets/BlackHellhound.webp', faces: 'right', reach: 'melee', passives: ['wild_intimidating', 'wild_relentless'], size: 1.05, look: { vfx: 'bite' },
    special: { name: 'Rending Bite', attack: 'melee', shape: 'single', power: 90, pick: 'healthiest', inflict: [{ status: 'rend' }] },
  },
  terror_terrier: {
    about: 'Tough melee stunner that keeps after the enemy closest to a stun and returns every Stun Counter it is given. Its special stuns an enemy and drags it away.',
    reach: 'melee', passives: ['locked_in', 'unphased'], size: 0.95, look: { vfx: 'chomp', tint: '#c4b5fd' },
    special: { name: 'Tussle', attack: 'melee', shape: 'single', power: 81, inflict: [{ status: 'stun' }], shove: 'drag', vfx: 'tussle' },
  },

  /* ── Variants ───────────────────────────────────────────────────── */
  hellberus: {
    variantOf: 'cerberus',
    about: 'Bred in Konga from a Cerberus and a Hellhound from Eldrazi. It does everything Cerberus can, with slightly better stats, and hits harder every time anyone in the arena is knocked out.',
    reach: 'melee', passives: ['soul_toll', 'twin_heads', 'rivalry'], size: 1.25, boss: true, look: { vfx: 'hellbite', tint: '#f87171' },
    special: { name: 'Hellfangs', attack: 'melee', shape: 'column', power: 84, spill: 0.9, pick: 'widest', spoils: [{ status: 'strength' }], vfx: 'twinbite' },
  },
  madcap: {
    variantOf: 'wild_cat',
    about: 'Slimmer and far more frail than Mad Cat, and just as keen on the enemy backline. It has nine lives, and each time it loses one it leaps away with a little health and more Strength.',
    reach: 'ranged', passives: ['nine_lives', 'ambush', 'moment_to_strike'], size: 0.87, look: { vfx: 'swat', tint: '#fb923c' },
    special: { name: 'Abduct', attack: 'hybrid', shape: 'single', power: 86, pick: 'forward', shove: 'back', vfx: 'grab' },
  },
  cupig: {
    variantOf: 'cream_hog',
    about: 'A crowned and winged Cream Hog that does everything the plain one does. Enemies cannot leave it alone, and none of them can bring themselves to hit it hard.',
    reach: 'ranged', passives: ['too_cute', 'caring_heart', 'big_softy'], size: 1.18, hearts: 44, look: { vfx: 'heart', tint: '#ffb3d9' },
    special: { name: 'Cream Puff', attack: 'support', shape: 'splash', aim: 'mostHurt', heal: 75, beside: { heal: 18, each: 8 }, cleanse: true, vfx: 'puff' },
  },
  foxy: {
    variantOf: 'felightning',
    about: 'Frail support that dodges attacks and distracts enemies like Hunting Fox does, but whoever\'s attack goes astray hits one of its own squad. Its special puts a decoy on the field.',
    reach: 'hybrid', passives: ['outfoxed', 'nimble', 'distraction'], size: 1.05, look: { vfx: 'charm', tint: '#ff4fa0' },
    special: { name: 'Red Herring', attack: 'support', shape: 'single', aim: 'self', summon: 'red_herring', vfx: 'plop' },
  },

  /* The six of 2026-12-27. What the owner wants them to do is in DECISIONS.md, under "Six new variants". */
  punchadillo_creed: {
    variantOf: 'punchadillo', draft: true,
    about: 'A champion in gloves and a belt that does everything Punchadillo does. Once an enemy is stunned, its next punch does massive damage and sends them flying.',
    reach: 'melee', passives: ['lights_out', 'punchy', 'curl_up'], size: 1.14, look: { vfx: 'glove', tint: '#ef4444' },
    special: { name: 'Punchdown', attack: 'hybrid', shape: 'all', power: 18, inflict: [{ status: 'counter', amount: [1, 1, 1, 2, 2, 3] }], vfx: 'gloves' },
  },
  honey_badger: {
    variantOf: 'ironback_badger', draft: true,
    about: 'A tank dripping with honey that does everything Ironback Badger does. The honey runs out between the squads: enemies who wade through it hit less hard, and allies come out of it with Block.',
    reach: 'melee', passives: ['honey_trap', 'ironback', 'hold_the_line'], size: 0.96, look: { vfx: 'rake', tint: '#f5a623' },
    special: { name: 'Honeycomb Curtain', attack: 'hybrid', shape: 'column', power: 32, pick: 'widest', stacks: { status: 'block', power: 5 }, curtain: { status: 'block' }, vfx: 'comb' },
  },
  man_boar_pig: {
    variantOf: 'bone_boar', draft: true,
    about: 'Gore Boar on its hind legs, and strong enough to pick up anyone. Its special grabs an ally and throws it at an enemy, and with no ally left it throws enemies.',
    reach: 'melee', strikes: ELEMENT.SHADOW, defends: ELEMENT.EARTH, passives: ['gore', 'bone_thrust'], size: 1.2, look: { vfx: 'tusks', tint: '#e7e5e4' },
    special: { name: 'Fastball Special', attack: 'hybrid', shape: 'single', power: 200, hurl: { ally: 45, foe: 150, ground: 220 }, vfx: 'hurl' },
  },
  ice_mane: {
    variantOf: 'thunder_lion', draft: true,
    about: 'A Thunder Mane out of the snow. For now it does what Thunder Mane does: it slows enemies, cannot be stunned, and gets stronger when an ally is.',
    reach: 'melee', passives: ['thunder_charged', 'electro_shock'], size: 1.16, look: { vfx: 'zapbite', tint: '#a5f3fc' },
    special: { name: 'Lightning-Fang', attack: 'melee', shape: 'single', power: 140, gathers: { status: 'counter', power: 6 }, vfx: 'boltfang' },
  },
  darkwing_duck: {
    variantOf: 'mega_chicken', draft: true,
    about: 'A Disaster Duck made of shadow: very frail, with very high damage. It attacks two enemies at random every turn, and with its special every enemy at once.',
    reach: 'hybrid', passives: ['dangerous', 'webbed_claws', 'go_for_the_eyes'], size: 0.94, look: { vfx: 'nightpeck', tint: '#a855f7' },
    special: { name: 'Terror That Flaps', attack: 'hybrid', shape: 'all', power: 40, vfx: 'flaps' },
  },
  cavacabra: {
    variantOf: 'famine_wolf', draft: true,
    about: 'A pale and blind Chupacabra that swings at any cell at all for massive damage, and now and then at a friend. Only its special knows who it is going for.',
    reach: 'melee', strikes: ELEMENT.EARTH, passives: ['blind_as_a_bat', 'crunch', 'night_of_the_chupacabra'], size: 1.1, look: { vfx: 'echo', tint: '#e9c8f5' },
    special: { name: 'Single Out', attack: 'hybrid', shape: 'single', power: 86, pick: 'lone', sureWhenAlone: true, vfx: 'spotlight' },
  },
};

export const ENEMIES = Object.fromEntries(Object.entries(KITS).map(([id, kit]) => [id, unitFromCard(SPECIES[id] ?? NEW_CARDS[id], kit)]));
export const VARIANT_IDS = Object.keys(ENEMIES).filter((id) => ENEMIES[id].variantOf && !ENEMIES[id].draft);
/** Variants that are not finished. A team can have them already. */
export const DRAFT_IDS = Object.keys(ENEMIES).filter((id) => ENEMIES[id].draft);
export const SHELVED_IDS = Object.keys(ENEMIES).filter((id) => ENEMIES[id].shelved);
/** Those in play, without the variants. */
export const WILD_IDS = Object.keys(ENEMIES).filter((id) => !ENEMIES[id].variantOf && !ENEMIES[id].shelved);

/** A pet's level in a team: its own when the team has `raised` it, or else the team's. */
export const levelIn = ({ level, raised }, id) => raised?.[id] ?? level;

/** A team, or one of your own squads, in the form simulate() takes. Only league teams have an `ace`, and only your squads special squares (`home`). */
export const teamSlots = (team) =>
  Object.entries(team.cells).map(([cell, id]) => ({ id, cell: Number(cell), level: levelIn(team, id), ace: Number(cell) === aceCellOf(team), ...(team.home && { home: team.home }) }));
