/**
 * @file ui/timing.js
 * @description How long each beat stays on screen at 1x, in milliseconds. Kept
 * free of React so the balance report can say how long fights last.
 */

/** Moments that need longer than others of their kind to be seen. */
const LONG = { 'Breathes it all in': 1050, 'Snot Glob': 760, 'Toxic Clusters': 800, 'Toxic Boils': 420, 'Entropy Unleashed': 950, Juggernaut: 950, Deadly: 950, 'Springs out': 850, 'Found out': 800, Minefield: 1150, 'More mines': 780, 'Carried by the tide': 900, 'Sea Mine': 1150, 'Knocked back': 640, 'Pool of Blood': 2200, Descends: 1100, 'Takes to the air': 1150, 'Blood Drinker': 720, 'Ram Force': 2300, 'Comes down': 1300, 'Thrown aside': 640, Collision: 700, 'Back to her place': 700, 'Head Maid': 1050, Sorrow: 1550, 'Sorrow lets go': 1000, 'Out of the swamp': 1250, 'Gone for good': 1500, 'Paralyzed Prey': 850, 'Toxic Burst': 900, 'Corpse Plant': 900, 'Toxic Clusterbomb': 900, 'Super Simian': 2100, Transformed: 2100, 'Not Done Yet': 1250, 'Master of the Winds': 1250, 'Spat out': 950, 'Blown away': 600, 'Blown into': 750, 'Surprise Party': 2100, 'Rainbow Reincarnation': 1700, 'Back from Perdition': 1150, 'Fight Never Ends': 950, 'Down for good': 700, 'Sent flying': 620, 'Knocked into': 800, Outfoxed: 1050, 'Friendly Fire': 1050, 'Comes forward': 760, 'Locks eyes': 850, Grabs: 820, Throws: 640, 'Bounces back': 800, 'Honey Trap': 620, 'First Frost': 1200, 'Target Practice': 800, 'Snack Time': 1050, 'Sips the swamp': 1500, 'Sticky Paws': 900, Honeycoat: 640 };
const LONG_SPECIAL = { pile: 1300, snotblast: 1250, axewhirl: 1150, incubate: 1050, feralfangs: 1000, bigpunch: 1050, ambush: 900, rampage: 900, tidalwave: 1750, bloodrain: 1700, dragdown: 1500, spores: 1100, deluge: 1100, tornado: 1700, hades: 1500, pawnch: 1050, swamp: 1250, beam: 1250, gaze: 1250, road: 1250, flaps: 1150, hurl: 1100, hunny: 1100 };

/**
 * Honey hurts nobody: it lands first, and then the bees come for it. This is how much later they sting than any other blow
 * lands, in seconds at 1x, and their beat is that much longer.
 */
export const AMBUSH = 0.42;
/** What is lobbed high comes down this much later: by its look, or by the name of its beat. */
const LOBBED = ['snotlob', 'Snot Glob'];
const AIRTIME = 0.28;
/** What a Bog Bully throws is in its hand first. */
const HURLED = 0.4;
/** How much later than usual the mark of a blow is there. */
export const lateOf = (beat) => (beat.move?.vfx === 'ambush' ? AMBUSH : LOBBED.includes(beat.move?.vfx) ? AIRTIME : 0);
export const waitOf = (beat) => {
  if (beat.name === 'Here Come the Bees') return 0.35;
  if (LOBBED.includes(beat.name) || (beat.type === 'impact' && LOBBED.includes(beat.move.vfx))) return AIRTIME;
  if (beat.flung) return HURLED;
  // Marinska: the pool has to reach them first, and she has to come down.
  if (beat.name === 'Pool of Blood') return 0.5;
  if (beat.name === 'Descends') return 1.4;
  // Shiva is over it and behind it before she strikes.
  if (beat.type === 'impact' && beat.move.vfx === 'ambush') return AMBUSH;
  return beat.type === 'impact' && beat.move.vfx === 'honey' && beat.hits.some((h) => h.damage || h.blocked) ? 0.55 : 0;
};

const lasts = (beat) => {
  if (beat.type === 'effect' && LONG[beat.name]) return LONG[beat.name];
  // Ten in a row.
  if (beat.beam) return 430;
  // Up into its hand, and off.
  if (beat.flung) return 620;
  if (beat.type === 'impact' && beat.special && LONG_SPECIAL[beat.move.vfx]) return LONG_SPECIAL[beat.move.vfx];
  switch (beat.type) {
    // Stagnation takes a moment to read, above all the first time.
    case 'round': return !beat.stagnation?.level ? 650 : beat.stagnation.level === 1 ? 2400 : 1250;
    case 'windup': return beat.special && !beat.again ? (beat.move.brisk ? 1050 : 1300) : beat.again ? 400 : 620;
    case 'impact': return beat.special ? 1000 : beat.swing > 0 ? 650 : 760;
    case 'assist': return 520;
    case 'hearts': return 780;
    case 'stunned': return 650;
    case 'miss': return 700;
    case 'effect': return beat.shuffle ? 1900 : beat.quick ? 450 : 1000;
    case 'storm': return beat.lances ? 1500 : beat.full ? 1700 : 1250;
    case 'fit': return 1700;
    case 'surrender': return 1900;
    case 'roundEnd': return 850;
    case 'end': return 1400;
    // Before and after something that is no fight.
    case 'calm': return 450;
    default: return 600;
  }
};

export const holdFor = (beat) => lasts(beat) + waitOf(beat) * 1000;

export const fightSeconds = (beats) => beats.reduce((sum, beat) => sum + holdFor(beat), 0) / 1000;
