/**
 * @file data/statuses.js
 * @description How each status looks and reads. What it does is in rules/simulate.js.
 * `counted` shows its number; `good` ones are not blocked by immunity or washed off by a cleanse.
 * Not even a cleanse clears a `lasting` one, and nothing strips a `kept` one from a unit. A `forever` one also stays on
 * whoever gets up again after it was knocked out. A `single` one
 * does not stack. A `plain` one is a change for good that is not a debuff, so nothing that counts or stops those
 * sees it. A `shelved` one comes only from pets that are not in play for now, and a `retired` one is only in old recordings.
 * `inSwamp` is what it says in the Redux, where it does something else (sayOf).
 */

import { TUNING as T } from '../rules/tuning.js';

const pct = (n) => `${Math.round(n * 100)}%`;
const oneIn = (chance) => `1 in ${Math.round(1 / chance)}`;
/** In the Redux what hurts or heals every round goes by full health. */
const { SWAMP } = T;
const toll = (key, most) => `Takes ${pct(SWAMP[key].each)} of its full health per stack at the end of every round${most ? `, up to ${most} stacks` : ''}. ${SWAMP[key].ends ? `Then each stack has a ${pct(SWAMP[key].ends)} chance to go.` : 'Does not wear off.'}`;
/** And what raises every stat stays for the whole run. */
const raised = (by, more = '') => `Every stat is ${by} higher for the rest of this run${more}. Nothing takes it off.`;

export const STATUSES = {
  burn:    { label: 'Burn',   icon: '🔥', hex: '#f97316', counted: true, text: `Takes ${T.BURN_PER_STACK} damage per stack at the end of every round. Then each stack has a ${oneIn(T.WEAR_OFF)} chance to go out. More from a stronger pet.`, inSwamp: toll('burn') },
  poison:  { label: 'Poison', icon: '☠',  hex: '#84cc16', counted: true, text: `Takes ${T.POISON_PER_STACK} damage per stack at the end of every round, up to ${T.POISON_MAX} stacks. Then each stack has a ${oneIn(T.WEAR_OFF)} chance to go. More from a stronger pet.`, inSwamp: toll('poison', T.POISON_MAX) },
  bleed:   { label: 'Bleed',  icon: '🩸', hex: '#ef4444', counted: true, text: `Takes ${T.BLEED_PER_STACK} damage per stack at the end of every round. Does not wear off. More from a stronger pet.`, inSwamp: toll('bleed') },
  slice:   { label: 'Slice', icon: '/', hex: '#2dd4bf', single: true, text: 'The next hit from the blades that left it lands on health and shield alike, adds Bleed, and turns this into Dice.' },
  dice:    { label: 'Dice', icon: '#', hex: '#ff5c8a', single: true, text: 'The next hit from the blades that left it first strips every buff, adds a Mortal Wound, and turns this into Slice.' },
  mortal:  { label: 'Mortal Wound', icon: '✖', hex: '#be123c', counted: true, text: `The next heal fails and does ${T.MORTAL_WOUND} damage instead, which uses up one stack. More from a stronger pet.` },
  quills:  { label: 'Quills', icon: '➶',  hex: '#a8814b', counted: true, text: 'Every attack on it does 1 more damage per stack. Does not wear off.' },
  rend:    { label: 'Rend',   icon: '⛨',  hex: '#f43f5e', shelved: true, text: 'Both defences are halved until the end of next round.' },
  counter: { label: 'Stun Counter', icon: '✶', hex: '#8b5cf6', counted: true, text: `At ${T.STUN_COUNTERS} counters it is stunned. A turn lost to a stun clears them, and no new ones stick from the stun until the turn after the lost one is over. On a pet that cannot be stunned they only add up.` },
  stun:    { label: 'Stun', icon: '✸', hex: '#e0a800', single: true, text: `Loses its next turn, charge included, and takes ${pct(T.STUN_BONUS)} more damage from attacks until then. That turn clears the stun and every Stun Counter. It gains no new Stun Counters until the turn after that one is over.` },
  petrify: { label: 'Petrify', icon: '⬟', hex: '#78716c', single: true, text: `Turned to stone: it loses every turn, and gains no special charge, until an attack hits it. That attack does ${T.STONE_DAMAGE} times the damage and breaks the stone. Burn, Poison and Bleed do not.` },
  taunt:   { label: 'Taunt', icon: '‼', hex: '#e2571e', single: true, text: 'On its next turn it has to make a basic attack on whoever taunted it, in reach or not, even with a full special. That turn uses it up.' },
  curse:   { label: 'Cursed', icon: '☽',  hex: '#7e22ce', counted: true, shelved: true, text: `Deals ${pct(T.CURSE_DAMAGE)} damage. One stack falls off after each of its actions.` },
  cackled: { label: 'Cackling Curse', icon: '☹', hex: '#c026d3', lasting: true, text: `Deals ${pct(1 - T.CACKLED_DAMAGE)} less damage for the rest of the fight. Nothing clears it.` },
  torn:    { label: 'Torn', icon: '⛨', hex: '#b91c1c', counted: true, lasting: true, plain: true, text: 'Both defences are lower for the rest of the fight, more for each stack. It is not a debuff, so nothing keeps it off or clears it.' },
  marked:  { label: 'Marked', icon: '🐾', hex: '#dc2626', single: true, text: `Takes ${pct(T.MARKED)} more damage from every attack, whoever makes it. It goes when the pet that left it marks someone else or is knocked out.` },
  paralyzed: { label: 'Paralyze', icon: 'ϟ', hex: '#d9a90c', counted: true, text: `Each stack has a ${pct(T.PARALYZE_CHANCE)} chance to cost it its turn. When it does, one stack goes.` },
  weaken:  { label: 'Weaken', icon: '▼', hex: '#e0607a', counted: true, text: `Its next basic attack does ${pct(T.WEAKEN)} less damage. Each basic attack uses up one stack, and specials ignore it.` },
  sticky:  { label: 'Sticky', icon: '🍯', hex: '#d98a00', counted: true, text: `Covered in honey: every attack it makes, specials too, does ${pct(T.STICKY)} less damage per stack, up to ${T.STICKY_MOST} stacks. Does not wear off.` },
  honeycoat: { label: 'Honey Coat', icon: '⬡', hex: '#e0910b', single: true, text: 'Covered in honey. The next enemy who hits it with a basic attack licks it off, and gets some health, 1 Energized and a little more of every stat. Whoever threw the honey leaves it for the others.' },
  distracted: { label: 'Distracted', icon: '?', hex: '#d65fe8', counted: true, text: `Its next basic attack has a ${pct(T.DISTRACTED_STRAY)} chance to go astray: half of those hit an empty cell for sure, and the rest any other cell, in reach or not. The attack uses up one stack either way. Takes ${pct(T.DISTRACTED_BONUS)} more damage from attacks per stack.` },
  blind:   { label: 'Blind', icon: '🕶', hex: '#475569', counted: true, text: 'Its next basic attack misses, and nothing that comes with one happens. The attack uses up one stack.' },
  slow:    { label: 'Slow', icon: '🐌', hex: '#7c8a3c', counted: true, text: 'Takes its next turn after everyone who is not Slowed, on both sides. That turn uses up one stack.' },
  disoriented: { label: 'Disoriented', icon: '✥', hex: '#0d9488', counted: true, text: 'At the end of its turn it moves to a random free cell of its own grid, which uses up one stack. A lost turn does not count.' },
  vulnerable: { label: 'Vulnerable', icon: '◎', hex: '#dc2626', counted: true, text: `Takes ${pct(T.VULNERABLE)} more damage from the next basic attack that hits it, which uses up one stack.` },
  shunt:   { label: 'Shunt', icon: '⊘', hex: '#ea7317', counted: true, text: `When it would use its special it loses its turn instead, its charge drops to ${T.SHUNT_CHARGE}, and every Shunt goes.` },
  damp:    { label: 'Damp',   icon: '💧', hex: '#60a5fa', counted: true, shelved: true, text: `Both defences are ${T.DAMP_DEFENCE} lower per stack. Does not wear off.` },
  block:   { label: 'Block',  icon: '⛊',  hex: '#5b8fd0', counted: true, good: true, text: `The next attack on it does ${pct(T.BLOCK_DAMAGE)} damage. Each attack uses up one stack.` },
  strength: { label: 'Strength', icon: '▲', hex: '#16a34a', counted: true, good: true, text: `Its next basic attack does ${pct(T.STRENGTH)} more damage. Each basic attack uses up one stack, and specials ignore it.` },
  lifebloom: { label: 'Lifebloom', icon: '❀', hex: '#ec6aa8', counted: true, good: true, text: `Heals ${T.LIFEBLOOM} per stack at the start of its turn. Then each stack has a ${oneIn(T.LIFEBLOOM_ENDS)} chance to go. More from a stronger pet.`, inSwamp: `Heals ${pct(SWAMP.lifebloom.each)} of its full health per stack at the start of its turn. Then each stack has a ${pct(SWAMP.lifebloom.ends)} chance to go.` },
  trap:    { label: 'Quill Trap', icon: '✹', hex: '#a06a2c', good: true, text: `Whoever uses up its next Block gains ${T.TRAP_QUILLS} Quills.` },
  zaptap:  { label: 'Zaptap', icon: '⚡', hex: '#eab308', good: true, text: 'Anything that hits this unit is shocked back, until the end of next round.' },
  energized: { label: 'Energized', icon: '⌁', hex: '#0891b2', counted: true, good: true, text: 'Its next roll for special charge counts double. Each action uses up one stack.' },
  keen_slice: { label: 'Sharp Slice', icon: '⟋', hex: '#2dd4bf', good: true, single: true, text: `Until the next round it does ${pct(T.SHARP)} more damage to enemies with Slice, and goes for them first.` },
  keen_dice: { label: 'Sharp Dice', icon: '⌗', hex: '#ff5c8a', good: true, single: true, text: `Until the next round it does ${pct(T.SHARP)} more damage to enemies with Dice, and goes for them first.` },
  keen_both: { label: 'Both Blades Sharp', icon: '⚔', hex: '#facc15', good: true, single: true, text: 'Until the next round its basic attack strikes twice, on the same target.' },
  tantrum: { label: 'Tantrum', icon: '💢', hex: '#ff4d2e', good: true, kept: true, single: true, text: `Deals and takes ${pct(T.TANTRUM)} more damage from hits, and gains no special charge, for the rest of the fight. Nothing clears it.` },
  simian:  { label: 'Super Simian', icon: '✺', hex: '#f0a81c', good: true, kept: true, single: true, text: `Every stat is ${pct(T.SIMIAN)} higher for the rest of the fight. Nothing takes it off.`, inSwamp: raised(pct(T.SIMIAN)) },
  risen:   { label: 'Transformed', icon: '♨', hex: '#e11d2e', good: true, kept: true, single: true, text: `Every stat is ${pct(T.RISEN)} higher for the rest of the fight. Nothing takes it off.`, inSwamp: raised(pct(T.RISEN)) },
  aloft:   { label: 'Ram Force', icon: '⟰', hex: '#7c6cc4', good: true, kept: true, single: true, shelved: true, text: `She is in the air: her basic attacks carry her into the middle of the enemies. It ends below ${T.GROUNDED} health, until the next fight.` },
  swift:   { label: 'Accelerated', icon: '»', hex: '#0ea5e9', counted: true, good: true, kept: true, text: 'Makes 1 more basic attack every turn for each stack, for the rest of the fight. Nothing takes it off.' },
  knighted: { label: 'Knighted', icon: '⚜', hex: '#c8960c', counted: true, good: true, kept: true, text: `Every stat is ${pct(T.KNIGHTED)} higher for the rest of the fight, each time. Nothing takes it off.` },
  void:    { label: 'Void Level', icon: '◉', hex: '#9333ea', counted: true, good: true, kept: true, shelved: true, text: 'The Void Level of the swamp: it is this many levels higher for this fight. Nothing takes it off.' },
  dusk:    { label: 'Dusk', icon: '☾', hex: '#a78bfa', counted: true, good: true, kept: true, shelved: true, text: 'Every stat is 2% higher for the rest of the fight for everybody who has fallen, on either side. Nothing takes it off.' },
  sweet:   { label: 'Sweet Tooth', icon: '+', hex: '#a16207', counted: true, good: true, kept: true, text: `Every stat is higher for the rest of the fight: ${pct(T.SWEET)} for each lick of Honey's honey or present from Sprinkles. Nothing takes it off.`, inSwamp: `Every stat is ${pct(T.SWEET)} higher until the next campfire for each lick of Honey's honey or present from Sprinkles. Nothing else takes it off.` },
  soul:    { label: 'Soul', icon: '👻', hex: '#e11d48', counted: true, good: true, text: `Deals ${pct(T.SOUL_POWER)} more damage per stack. Does not wear off.` },
  heart:   { label: 'Heal Charge', icon: '♥', hex: '#4ade80', counted: true, good: true, kept: true, text: `At ${T.HEART_COUNTERS} charges it heals the most hurt teammate and itself.` },

  /* These are only in the Redux (src/Redux), so the rules page leaves them out. */
  toxic:   { label: 'Toxic', icon: '☣', hex: '#a855f7', counted: true, shelved: true, text: toll('toxic', T.POISON_MAX) },
  cracked: { label: 'Defense Break', icon: '⛨', hex: '#b45309', counted: true, plain: true, lasting: true, shelved: true, text: `Its physical defence is ${pct(T.CRACKED)} lower for each stack, for this fight. It is no debuff, so nothing clears it.` },
  frayed:  { label: 'Affinity Defense Break', icon: '⛨', hex: '#7c3aed', counted: true, plain: true, lasting: true, shelved: true, text: `Its affinity defence is ${pct(T.CRACKED)} lower for each stack, for this fight. It is no debuff, so nothing clears it.` },
  exposed: { label: 'Affinity Exposure', icon: '◬', hex: '#0f766e', single: true, plain: true, lasting: true, shelved: true, text: `It has ${pct(T.EXPOSED)} of its affinity defence, for this fight. It is no debuff, so nothing clears it.` },
  brood:   { label: 'Broodling', icon: '❧', hex: '#ca8a04', counted: true, shelved: true, text: `Loses ${pct(T.BROOD)} of its full health at the end of every round. After as many rounds as there are stacks 1 to ${T.BROOD_HATCHES} Wasplings hatch on the side of whoever laid it. If it falls before that, or is cleansed in the fight, as many hatch as there were stacks left. Taken along to the next fight, ${T.BROOD_LATE} hatch among the enemies as that one starts.` },
  spores:  { label: 'Weaken Spores', icon: '⁂', hex: '#b45309', counted: true, shelved: true, text: `Attack, both defences and special charge are ${pct(T.SPORES)} lower per stack, until it is cleansed.` },
  thorned: { label: 'Thorned', icon: '†', hex: '#9f1239', single: true, lasting: true, forever: true, shelved: true, text: `Attack, both defences and special charge are ${pct(T.THORNED)} lower for the rest of this run. Nothing clears it.` },
  sickened: { label: 'Poison Berries', icon: '●', hex: '#6b7f1e', single: true, lasting: true, forever: true, shelved: true, text: `Attack, both defences and special charge are ${pct(T.SICKENED)} lower for the rest of this run. Nothing clears it.` },
  arrowed: { label: 'Poison Arrow', icon: '➳', hex: '#4d7c0f', single: true, shelved: true, text: `Attack, both defences and special charge are ${pct(T.ARROWED)} lower for this fight.` },
  arrowed_well: { label: 'Fine Poison Arrow', icon: '➳', hex: '#3f6212', single: true, shelved: true, text: `Attack, both defences and special charge are ${pct(T.ARROWED_WELL)} lower for this fight.` },
  pricked: { label: 'Blackthorn', icon: '✢', hex: '#1f2937', single: true, shelved: true, text: `Attack, both defences and special charge are ${pct(T.PRICKED)} lower for this fight.` },
  bribed:  { label: 'Bribed', icon: '$', hex: '#d4a017', single: true, shelved: true, text: 'Skips its next turn.' },
  ingrain: { label: 'Ingrain', icon: '⚘', hex: '#65a30d', counted: true, good: true, shelved: true, text: `Heals ${pct(SWAMP.ingrain.base)} of its full health at the end of every round. Then it loses one stack, and all of them when it leaves this cell.` },
  sipped:  { label: 'Swamp Sipper', icon: '◉', hex: '#84cc16', counted: true, good: true, shelved: true, text: 'Its next basic attack does 150% more damage, and adds 150% more Poison, for each stack.' },
  forged:  { label: 'Forge Hammer', icon: '⚒', hex: '#ea580c', single: true, good: true, kept: true, shelved: true, text: `Attack, both defences and special charge are ${pct(T.FORGED)} higher for this fight.` },
  speared: { label: 'Spear', icon: '⚔', hex: '#0284c7', single: true, good: true, kept: true, shelved: true, text: `Does ${pct(T.SPEARED)} more damage in this fight.` },
  speared_well: { label: 'Fine Spear', icon: '⚔', hex: '#0369a1', single: true, good: true, kept: true, shelved: true, text: `Does ${pct(T.SPEARED_WELL)} more damage in this fight.` },
  masked:  { label: 'In disguise', icon: '▣', hex: '#92400e', single: true, good: true, kept: true, shelved: true, text: 'One of these chests is no chest. The first blow on it does nothing but show it. If it strikes before that, it does triple damage.' },
  stealth: { label: 'Concealment', icon: '◍', hex: '#475569', counted: true, good: true, shelved: true, text: 'No attack can damage it, and it is picked half as often. One stack goes after each of its turns.' },
  concealed: { label: 'Concealed', icon: '◌', hex: '#64748b', counted: true, good: true, kept: true, shelved: true, text: 'Nothing can damage it. One stack goes at the end of every round.' },
  pure:    { label: 'Cleansing', icon: '✧', hex: '#0ea5e9', single: true, good: true, kept: true, shelved: true, text: 'No debuff and no Stun Counter sticks to it in this fight.' },
  cured:   { label: 'Cure Plant', icon: '✚', hex: '#16a34a', single: true, good: true, kept: true, shelved: true, text: 'Immune to Poison and Toxic.' },
  warded:  { label: 'Immunity Plant', icon: '❦', hex: '#15803d', single: true, good: true, kept: true, shelved: true, text: 'Immune to Poison and Toxic for the rest of this run, and the plants of the swamp do it no damage.' },

  /* No pet gives these any more. They are here for fights recorded when one did. */
  punch_drunk: { label: 'Punch Drunk', icon: '🥊', hex: '#f43f5e', counted: true, good: true, kept: true, retired: true, text: 'Deals and takes more damage from hits.' },
  frozen:  { label: 'Frozen', icon: '❄', hex: '#0ea5c6', single: true, retired: true, text: 'Loses its next turn, charge included, and thaws.' },
  sliced:  { label: 'Sliced', icon: '✂', hex: '#22d3ee', counted: true, retired: true, text: 'Takes more damage from attacks.' },
  fade:    { label: 'Fade', icon: '≋', hex: '#d6d3d1', counted: true, good: true, retired: true, text: 'The next hit against it does half damage.' },
  advantage: { label: 'Advantage', icon: '▲', hex: '#4ade80', counted: true, good: true, retired: true, text: 'Its next attack does more damage.' },
  disadvantage: { label: 'Disadvantage', icon: '▼', hex: '#fb7185', counted: true, retired: true, text: 'Its next attack does less damage.' },
  powerful: { label: 'Powerful', icon: '✹', hex: '#f59e0b', counted: true, good: true, retired: true, text: 'Its next attack does much more damage.' },
  stunt:   { label: 'Stunt', icon: '⊘', hex: '#fb923c', retired: true, text: 'Cannot use its special, even at full charge.' },
};

/** What a status says, on a unit of the Redux or of the Squad Battler. */
export const sayOf = (key, { swamp = false } = {}) => (swamp && STATUSES[key].inSwamp) || STATUSES[key].text;

/** What can cost a unit its turn, and what hurts it every round. The rest of the bad ones make it weaker. */
const TURN = ['stun', 'bribed', 'petrify', 'frozen', 'taunt', 'shunt', 'distracted', 'blind', 'paralyzed', 'counter', 'stunt'];
const HARM = ['burn', 'poison', 'toxic', 'bleed', 'brood'];
/** What sort of thing a status is: 'good', 'turn', 'harm' or 'weak'. Its badge has a shape for each (ui/Badge.jsx). */
export const kindOf = (key) => (STATUSES[key].good ? 'good' : TURN.includes(key) ? 'turn' : HARM.includes(key) ? 'harm' : 'weak');
export const isDebuff = (key) => !STATUSES[key].good && !STATUSES[key].plain;
/** What of all that is on a unit is still there when it gets up again. */
export const scarsOf = (status) => Object.fromEntries(Object.entries(status).filter(([key]) => STATUSES[key]?.forever));

/** What Sprinkles can hand out: the keywords that do something on anyone, and none that would decide a fight by itself, like a stun. */
export const RANDOM_BUFFS = ['block', 'zaptap', 'strength', 'lifebloom', 'energized', 'sweet'];
export const RANDOM_DEBUFFS = ['burn', 'poison', 'bleed', 'weaken', 'paralyzed', 'distracted', 'shunt', 'slow', 'disoriented', 'vulnerable', 'blind'];
/** Stacks when it is not simply 1: shock damage for Zaptap. */
export const RANDOM_AMOUNT = { zaptap: 20 };
