/**
 * @file data/allies.js
 * @description One ally per run. The ten are those of the Allies tab of Little Guys 4.0, with what it says they do: docs/swamp/RULES.md has it word
 * for word, and a test holds this against it. Chance decides who it is, once for every climb, and nobody supports twice in one cycle (the friend, 29
 * December 2026). They do not go with you: they support you from the home base (the owner, the same day). So nothing says that they "come along".
 *
 *   ally = { name, brief, says, number, sheet, ...what they do }     `brief` is for the bottom left, where there is little room. number is their picture, see tools/small_art.py
 *     milk     a bottle to drink in a Woods zone                    potion   one of POTIONS, by chance
 *     angler   { tries, points }: more fish, and a stronger die     mends    knocked out, but not for the next cycle, and not without a haul
 *     knack    [items] whose first amount is rolled twice           steer    'treasure' or 'explore': once it can be one of those items
 *     fences   once, another Treasure instead                       guides   once, you choose the next zone
 *     foresees so many rolls of the next zone, once
 *   Once a cycle in the sheet is once a run here, because every hero has one run in a cycle.
 */

const ally = (name, number, brief, says, what, ...sheet) => ({ name, number, brief, says, sheet, ...what });
const FLOWERS = ['red_flower', 'blue_flower', 'yellow_flower', 'green_flower', 'black_flower'];

export const ALLIES = {
  belle: ally('Belle', 103, 'Milk for a Heart, in the Deep Woods.', 'Gives you a bottle of Moo Moo Milk, for a Heart. You can drink it in the Deep Woods.', { milk: true },
    'When selected as an ally, gives explorer a random Milk', '(Usable when Exploring a zone in the middle column) Regain 1 HP'),
  cherry: ally('Cherry', 138, 'Two more fish, and a stronger rod.', 'Your first roll at the Fishing Hole is Explore. You fish two more times, with one roll 10 stronger.', { angler: { tries: 2, points: 10 } },
    'The first roll in zone 3-2 is always Explore. Gain +2 Fishing Attempts and +10 Power to a random Rod Roll'),
  akiza: ally('Akiza', 168, 'The first Flowers are rolled twice, and once a Treasure can be Flowers.', 'The first Flowers you find are rolled twice, and the higher counts. Once, a Treasure can be Flowers.', { knack: FLOWERS, steer: 'treasure' },
    'Gain Advantage on the first quantity roll for obtaining a Flower each cycle', 'Once per cycle, can choose reward to be a Flower Roll (if applicable)'),
  averna: ally('Averna', 93, 'The first Sigil Dust is rolled twice, and once an Explore can be Sigil Dust.', 'The first Sigil Dust you find is rolled twice, and the higher counts. Once, an Explore can be Sigil Dust.', { knack: ['sigil_dust'], steer: 'explore' },
    'Gain Advantage on the first quantity roll when obtaining Sigils each cycle', 'Once per cycle, mayt choose for Explore to be Sigil Dust, if possible'),
  castalan: ally('Castalan', 62, 'The first Delc is rolled twice, and once a Treasure can be Delc.', 'The first Delc you find is rolled twice, and the higher counts. Once, a Treasure can be Delc.', { knack: ['delc'], steer: 'treasure' },
    'Gain Advantage on the first quantity roll when obtaining Delc on a cycle', 'Once per cycle, can choose for a treasure roll to reward Delc, when applicable'),
  jinney: ally('Jinney', 232, 'Gives you a potion, one of five.', 'Gives you a potion, one of five.', { potion: true }, 'A random Potion is supplied to the Explorer'),
  angela: ally('Angela', 106, 'If you are defeated, you keep most of what you have.', 'If you are knocked out, you lose one stack for each level below you, keep the rest, and climb in the next cycle.', { mends: true },
    'If knocked out this cycle, may still Explore next cycle. When knocked out, lose 1 Treasure stack for each Level below where the target was Knocked Out', 'Otherwise, may keep all obtained Treasures'),
  cat_prince: ally('Cat Prince', 272, 'Once, another Treasure instead of the one you found.', 'Once, you roll for another Treasure instead of the one you found.', { fences: true }, 'Once per cycle, when rolling a loot, may decide to roll to a different loot'),
  explorer: ally('The Explorer', 290, 'Once, you choose the next zone.', 'Once, you choose the next zone.', { guides: true }, 'Once per cycle, when Advancing, may choose the next zone'),
  joyce: ally('Joyce', 302, 'Once, you hear what the next zone brings.', 'Once, she tells you where you will go next, and the first two rolls there.', { foresees: 2 }, 'Once per cycle, when Advancing, may choose to see the first two rolls of the next zone'),
};
export const ALLY_IDS = Object.keys(ALLIES);

const potion = (name, says, sheet) => ({ name, says, sheet });
/** What Jinney has, in the sheet's order. Each can be used once. */
export const POTIONS = {
  rage: potion('Rage', '30 more Power for one fight. Drink it before the first blow.', 'Gain +30 Power. Lasts only for one fight'),
  protection: potion('Protection', 'Takes the first Heart that you would lose outside a fight.', 'Prevent 1 dmg sustained outside of Combat'),
  intuition: potion('Intuition', 'Choose the next zone.', 'Use when Advancing. Select the zone'),
  sensing: potion('Sensing', 'Roll again for a Treasure, or for how much of it.', 'Reroll either the obtained Treasure or Quantity of Treasure'),
  concealment: potion('Concealment', 'Slip past a Fight, and roll again.', 'Reroll a "Fight" exploration roll'),
};
export const POTION_IDS = Object.keys(POTIONS);
export const RAGE = 30;
