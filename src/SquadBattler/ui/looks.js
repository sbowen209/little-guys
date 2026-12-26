/**
 * @file ui/looks.js
 * @description How each move looks, by the `vfx` on its pet's card. What it needs to be drawn is in
 * Fx.jsx, Strikes.jsx, Behind.jsx, Blades.jsx and Sky.jsx; this only says which goes with which.
 *
 * The pet that is hit comes first: a mark is smaller than it, and what is large lies behind it. Nothing draws a part of
 * the attacker's own body, like a fist or a paw: it is right there, doing it.
 *
 *   travel    what goes from the attacker to the target, drawn in Fx.jsx
 *   passage   the same, for the pets of Conga (Strikes.jsx)
 *   mark      what it leaves on whoever it hits.   strike   the same, from Strikes.jsx
 *   aimed     the strike comes from the attacker's side, whichever way that is
 *   behind    what comes out of the ground behind the units (Behind.jsx), and the `tone` of its rings
 *   pose      how the attacker moves (fight.css, strikes.css), when it is not the usual way for its reach
 *   dust      kicks up sand round the target
 *   word      what the attacker shouts
 *
 * A special that lands on a free cell has no target: it is drawn round the first of the beat's cells.
 *
 * What is drawn on whoever is hit is one main picture. Anything else belongs somewhere else: on the
 * way there, behind them, or over the attacker.
 */

export const LOOKS = {
  /* Virgil's pets, Eldrazi's, and fights recorded a while ago */
  bite: { mark: 'bite' },
  slash: { mark: 'slash' },
  bump: { mark: 'burst', dust: true },
  orb: { travel: 'orb', mark: 'burst' },
  bolt: { travel: 'bolt', mark: 'burst' },
  blade: { travel: 'blade', mark: 'slash' },
  zap: { travel: 'zap', mark: 'zap' },
  ring: { travel: 'ring', mark: 'ring' },
  rain: { travel: 'rain', mark: 'burst' },
  wave: { mark: 'burst', dust: true },
  bubble: { mark: 'bubble' },
  beam: { travel: 'beam', mark: 'party' },
  thunder: { behind: 'tremor', mark: 'zap', dust: true, pose: 'stomp' },
  saber: { travel: 'saber', mark: 'slice', pose: 'whirl' },
  clouds: {},
  /** Thunder Lion's, before it was Thunder Mane. */
  bolts: { behind: 'bolts', pose: 'howl' },
  /** Fish Sticks: a wave down the whole row. */
  sonar: { passage: 'sonar', strike: 'wash', aimed: true, pose: 'howl' },
  /** Lovey blows blue bubbles and Dovey pink ones. His special is one large one, that bursts between them. */
  bubbles: { passage: 'bubble', strike: 'pop', pose: 'shoot' },
  bomb: { passage: 'bomb', behind: 'splash', strike: 'pop', pose: 'shoot' },

  /* Conga: basic attacks */
  fist: { strike: 'punch', dust: true },
  hellbite: { strike: 'hellbite' },
  ram: { behind: 'trail', strike: 'flare', aimed: true, pose: 'ram' },
  zapbite: { strike: 'zapbite', pose: 'lunge' },
  shell: { strike: 'shell', pose: 'spin', dust: true },
  claws: { strike: 'claws' },
  rock: { passage: 'rock', strike: 'rock' },
  moss: { passage: 'moss', strike: 'moss' },
  chomp: { strike: 'chomp' },
  peck: { strike: 'peck', pose: 'swoop' },
  swat: { strike: 'swat', aimed: true, pose: 'pounce' },
  gnash: { strike: 'gnash' },
  tusks: { strike: 'tusks', aimed: true, pose: 'ram' },
  milk: { passage: 'milk', strike: 'milk' },
  butt: { strike: 'butt', pose: 'ram', dust: true },
  quills: { passage: 'volley', strike: 'quilled', aimed: true },
  fangs: { strike: 'fangs' },
  glove: { strike: 'jab' },
  shade: { passage: 'shade', strike: 'shadow' },
  heart: { passage: 'heart', strike: 'smitten' },
  rake: { strike: 'steel', pose: 'lunge' },
  sunbite: { strike: 'sunburst', pose: 'lunge' },
  goose: { passage: 'goose', strike: 'speared', aimed: true, pose: 'cast' },
  /** A Goose Goon's own, the same leek. */
  leek: { strike: 'speared', aimed: true, pose: 'ram' },

  /* Conga: specials */
  quake: { behind: 'crack', strike: 'crater', pose: 'slam' },
  twinbite: { strike: 'twinbite' },
  lance: { passage: 'lance', behind: 'pillars' },
  boltfang: { behind: 'bolts', strike: 'boltfang', pose: 'pounce' },
  roll: { passage: 'shell', strike: 'shell', pose: 'away' },
  rend: { strike: 'rend', pose: 'pounce' },
  tussle: { strike: 'tussle', pose: 'brawl' },
  quack: { strike: 'peck', pose: 'swoop', word: 'QUACK!' },
  grab: { strike: 'grab', pose: 'pounce' },
  bones: { behind: 'bones', pose: 'howl' },
  spotlight: { behind: 'light', strike: 'fangs', pose: 'pounce' },
  gloves: { passage: 'gloves', pose: 'howl' },
  siphon: { passage: 'siphon', behind: 'vortex', pose: 'howl' },
  /* Conga: specials that do not hit. Their pictures are in Moments.jsx */
  howl: { behind: 'rings', tone: '#fffaf0', pose: 'howl', word: 'AWOOO!' },
  bloom: {},
  plop: { behind: 'ripple' },
  bristle: { behind: 'bristle', pose: 'howl' },
  mask: { behind: 'rings', tone: '#d946ef', pose: 'laugh', word: 'HA HA HA!' },
  pour: { behind: 'puddle' },
  puff: { behind: 'cream' },
  curtain: { behind: 'curtain', strike: 'steel', pose: 'howl' },
  solar: { behind: 'sun', strike: 'sunburst', pose: 'leap' },
  knight: { behind: 'rings', tone: '#ffd23f' },
  salute: { behind: 'rings', tone: '#ffd23f', word: 'HONK!' },
};
