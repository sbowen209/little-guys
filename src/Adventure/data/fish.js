/**
 * @file data/fish.js
 * @description The lake, from the Fishing tab of Little Guys 4.0, where the Swamp is "MAIEV SWAMP". docs/swamp/RULES.md has it word for word, and
 * tests/allies.test.mjs holds this against it. How a cast is played out is in rules/fishing.js, after the friend's notes.
 *
 *   fish = { id, name, from, hp, dice, trait, says, sheet }
 *     from    the least on the Bait Roll, a 1d100, that brings it
 *     hp      how often its dice have to be beaten     dice    what it pulls with, each cast
 *     trait   what makes it different, for rules/fishing.js. `sheet` is the sheet's own wording, `says` is for the player
 */

export const BAIT = 100;
/** The five dice of the rod, as they stand in the sheet now. */
export const ROD = [13, 45, 66, 101, 101];
/** So many Breaks, and the fish is gone. The same for every fish. */
export const BREAK = 3;
/** So many fish come one after the other, each time somebody fishes (the friend's notes, 29 December 2026). */
export const MEETS = 4;
/** What the Bramblelure adds to one die. */
export const LURE = 8;
/**
 * The lures you can choose from before you fish, and the one you choose stays on for all of them. Everybody has the Sapphire. The other one has to be
 * put together first, at the Fishing Hole: `needs` is its name in TAMES of data/asks.js. The sheet has two more, for the Plains and the Coast.
 */
export const LURES = {
  seres_sapphire: { name: 'Seres Sapphire', says: 'The same fish never comes twice in a row.', sheet: 'Cannot get the same fish back-to-back', needs: null, art: 'seres_sapphire' },
  maiev_bramblelure: { name: 'Maiev Bramblelure', says: `Each cast, one of your rolls can go ${LURE} higher.`, sheet: `A random dice this cast gets +${LURE} to its Maximum`, needs: 'lure', art: 'fishing_lure' },
};

const fish = (id, name, from, hp, dice, trait, says, sheet) => ({ id, name, from, hp, dice, trait, says, sheet });
const TANGLES = 'If Break, Fisherman must reroll next cast is Fish desires';
const tangled = 'After a Break it can make you roll your next cast again.';

export const FISH = [
  fish('goop_guppy', 'Goop Guppy', 0, 6, [60, 60, 80], 'slippery', 'It only loses HP if you beat all three of its rolls.', "Doesn't lose health unless all three of its dice are beaten"),
  fish('goop_grooper', 'Goop Grooper', 30, 8, [60, 100], 'feeds', 'Every 10 or lower that it rolls gives it 2 HP.', 'Gains +2 HP for each 10 or below it rolls'),
  fish('toxic_trout', 'Toxic Trout', 50, 10, [50, 60, 80], 'sours', 'Beat all three of its rolls, and your next cast rolls everything twice and keeps the lower.', 'If dealt 3 dmg in a single cast, Fisherman gains Disadvantage next cast'),
  fish('poison_puffer', 'Poison Puffer', 65, 5, [80, 80], 'numbs', 'After a Break one of your rolls is missing in the next cast.', 'If Break, next cast a random dice from Fisherman is negated'),
  fish('bramble_balloonfish', 'Bramble Balloonfish', 75, 6, [80, 80, 80], 'tangles', tangled, TANGLES),
  fish('s_bramble_balloonfish', 'S. Bramble Balloonfish', 85, 7, [80, 80, 80, 80], 'tangles', tangled, TANGLES),
  fish('kankerous_koi', 'Kankerous Koi', 95, 2, [690], 'calls', 'One enormous roll. Caught or not, you choose which fish comes after it.', 'After encountering this Fish, can choose next Fish encounter'),
  fish('bramble_terror', 'Bramble Terror', 100, 20, [80, 80, 80, 80, 80], 'tangles', `What you take from it stays taken until the next time. ${tangled}`, `HP carries over between Attempts ${TANGLES}`),
];
export const fishOf = (id) => FISH.find((one) => one.id === id);
/** This one remembers. */
export const LASTING = 'bramble_terror';
