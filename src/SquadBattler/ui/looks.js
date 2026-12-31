/**
 * @file ui/looks.js
 * @description How each move looks, by the `vfx` on its pet's card. What it needs to be drawn is in
 * Fx.jsx, Strikes.jsx, Behind.jsx, Blades.jsx and Sky.jsx; this only says which goes with which.
 *
 * The pet that is hit comes first: a mark is smaller than it, and what is large lies behind it. Nothing draws a part of
 * the attacker's own body, like a fist or a paw: it is right there, doing it.
 *
 *   travel    what goes from the attacker to the target, drawn in Fx.jsx
 *   passage   the same, for the pets of Konga (Strikes.jsx)
 *   mark      what it leaves on whoever it hits.   strike   the same, from Strikes.jsx
 *   aimed     the strike comes from the attacker's side, whichever way that is
 *   behind    what comes out of the ground behind the units (Behind.jsx), and the `tone` of its rings
 *   pose      how the attacker moves (fight.css, strikes.css), when it is not the usual way for its reach
 *   dust      kicks up sand round the target
 *   word      what the attacker shouts, or `words` for one of several in a row
 *
 * A special that lands on a free cell has no target: it is drawn round the first of the beat's cells.
 *
 * What is drawn on whoever is hit is one main picture. Anything else belongs somewhere else: on the
 * way there, behind them, or over the attacker.
 */

export const LOOKS = {
  /* The farm pets, Eldrazi's, and fights recorded a while ago */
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
  /** Squash: one heavy blow, and then the one that sends them flying. */
  fist: { strike: 'punch', dust: true },
  pawnch: { behind: 'shatter', strike: 'pawnch', aimed: true, pose: 'haymaker', dust: true, word: 'PAWNCH!' },
  /** Fuzzy: a bite out of the dark. For its special its shadow hunts along, twice. */
  maul: { strike: 'maul' },
  rending: { passage: 'pack', strike: 'rending', pose: 'pounce' },
  /** Fluffy: a bolt of fire. For its special the ground opens. */
  firebolt: { passage: 'comet', strike: 'scorch' },
  hades: { behind: 'hellgate', strike: 'dragged', pose: 'howl' },
  /** Syrup: a glob of venom, and a swamp that boils up under everyone. */
  venom: { passage: 'glob', strike: 'venomous' },
  swamp: { behind: 'swamp', pose: 'howl' },
  /** Honey Buddy Bear: a glob of honey, and once it is on them the bees come for it. Its special is honey for all of them, and the bees have a beat of their own (Moments.jsx). */
  honey: { passage: 'honey', strike: 'stung' },
  hunny: { pose: 'howl' },
  /** Sprinkles: an orb with a rainbow behind it. Its beam ends in a rainbow, whoever it is for. */
  rainbow: { passage: 'rainbow', strike: 'sparkled' },
  beam: { travel: 'beam', mark: 'party', behind: 'arch' },

  /** Shiva: one heavy cut. For her specials two sets of fangs in everyone in a column, */
  cleaver: { strike: 'cleaved' },
  feralfangs: { strike: 'feralfangs', dust: true, word: 'RAAAWR!' },
  /** a punch like Squash's, and a leap over whoever is weakest to hit it from behind. */
  bigpunch: { behind: 'shatter', strike: 'pawnch', aimed: true, pose: 'haymaker', dust: true, word: 'BIG PUNCH!' },
  ambush: { behind: 'vault', strike: 'cleft', pose: 'ambush', word: 'BEHIND YOU!' },
  /** Garou: claws with the wind behind them. The special is one tornado over the whole squad, and then it spits them out (Behind.jsx). */
  windclaw: { strike: 'windswept' },
  tornado: { behind: 'twister', pose: 'howl' },
  /** Renekton: a hammer with the sea behind it. The special is one wave over the whole grid (Sea.jsx). */
  warhammer: { strike: 'hammered', dust: true },
  tidalwave: { behind: 'wet', pose: 'stomp' },
  /** Marinska: three arrows of blood. The special opens the sky (Blood.jsx). */
  bloodarrow: { passage: 'bloodarrows', strike: 'pierced' },
  bloodrain: { behind: 'bloodwings', pose: 'exalt' },
  /** Remielle: a rap with her cane, and in the air horns first, into the middle of them (Sorrow.jsx). */
  cane: { strike: 'rapped' },
  ramforce: { behind: 'landing', strike: 'rammed', pose: 'ramming' },
  /** Sorrow's Children: a headbutt out of the mist. For Wrap the mist closes round whoever it is. */
  mistbutt: { strike: 'misted', pose: 'swoop' },
  mistwrap: { strike: 'shrouded', pose: 'swoop' },
  /** Three times, and the last one is the largest. */
  rampage: { behind: 'landing', strike: 'rammed', pose: 'ramming', words: ['RAM!', 'PA!', 'GE!'] },

  /* The swamp of the Redux (src/Redux/data/creatures.js) */
  muck: { strike: 'venomous', pose: 'lunge', dust: true },
  toxbite: { strike: 'chomp' },
  toxshot: { passage: 'toxglob', strike: 'toxined' },
  spores: { behind: 'rings', tone: '#a3b84a', pose: 'howl' },
  spout: { passage: 'globs', strike: 'venomous' },
  spoutrow: { passage: 'globs', strike: 'venomous', pose: 'howl' },
  toxrow: { passage: 'toxglobs', strike: 'toxined', pose: 'howl' },
  dragdown: {},
  deluge: { behind: 'rings', tone: '#a855f7', pose: 'howl' },
  lash: { strike: 'rend' },
  briars: { passage: 'volley', strike: 'quilled', aimed: true, pose: 'howl' },

  /** Bog Bat: a high lob, and one sneeze for all of them. Bog Bully: everything it has, at one of them. */
  snotlob: { passage: 'highlob', strike: 'venomous', pose: 'shoot' },
  snotblast: { passage: 'sneeze', strike: 'venomous', pose: 'howl', word: 'ACHOO!' },
  clusterlob: { passage: 'hurled', pose: 'shoot' },
  /** The elementals of the Void Spheres: a heavy blow, and green light. */
  entropyfist: { strike: 'punch', dust: true },
  entropyray: { passage: 'ray', mark: 'burst', pose: 'shoot' },
  entropybeam: { passage: 'beam', mark: 'burst', pose: 'howl' },
  /** The poachers. */
  axewhirl: { behind: 'axes', strike: 'cleaved', pose: 'leap', word: 'RAAAH!' },
  whip: { passage: 'whip', strike: 'cleaved', pose: 'lunge' },
  command: { behind: 'rings', tone: '#e0a15a', pose: 'howl', word: 'GET THEM!' },
  arrow: { passage: 'arrow', strike: 'quilled', pose: 'shoot' },
  arrows: { passage: 'arrows', strike: 'quilled', pose: 'shoot' },
  /** The Mimic: smoke over every square, and then there are nine chests. */
  pile: { passage: 'poofs' },
  /** Viralphages. */
  viralnova: { behind: 'rings', tone: '#d08bff', passage: 'nova', mark: 'burst', pose: 'howl' },
  incubate: { passage: 'movein' },

  /* The third guide (Mire.jsx). The Mantis: behind whoever it is after, and then both scythes. */
  mantis: { behind: 'vault', strike: 'scythed', pose: 'ambush' },
  /** The Snapdragon's rain of acid, on four squares. */
  acidrain: { passage: 'acid', strike: 'venomous', pose: 'howl' },
  /** The Paralisk: needles, and they do not come out again. */
  parabite: { strike: 'needled', pose: 'lunge' },
  nervebite: { strike: 'nerved', pose: 'pounce', dust: true },
  /** The Blightmaw: right through them and off the screen. Its special holds on to one of them. */
  skitter: { passage: 'stampede', strike: 'mangled', pose: 'skitter' },
  wrap: { strike: 'coiled', pose: 'lunge', dust: true },
  /** The Willow Wasp, and what it leaves behind. A Waspling does the same, and hurries the one that laid it. */
  sting: { strike: 'stinger', pose: 'swoop' },
  infest: { strike: 'infested', pose: 'swoop' },
  hive: { behind: 'rings', tone: '#facc15', pose: 'howl', word: 'BZZZ!' },
  /** The Contagion Strain floats over and pulses, at its own as well. */
  pulse: { behind: 'pulse', strike: 'pulsed', pose: 'float' },
  modify: { passage: 'strand', behind: 'rings', tone: '#c026d3' },
  /** The Hydra: a head for everyone in the row, and then all five for one of them. */
  hydrabite: { strike: 'hydrajaws', pose: 'lunge', dust: true },
  execution: { behind: 'stalked', strike: 'hydrajaws', pose: 'stalk', words: ['SNAP!', 'SNAP!', 'SNAP!', 'SNAP!', 'CRUNCH!'] },
  hemobreath: { passage: 'breath', strike: 'toxined', pose: 'spew' },
  /** The Wurm: a glob in a big slow arc, a jet down a whole row, and grubs out of the sky. */
  biglob: { passage: 'greatlob', strike: 'venomous', pose: 'spew' },
  poisonlance: { passage: 'jet', strike: 'venomous', pose: 'spew' },
  grubfall: { behind: 'roar', passage: 'grubfall', strike: 'venomous', pose: 'rumble' },
  grubspit: { passage: 'sneeze', strike: 'venomous', pose: 'howl', word: 'PTUI!' },
  /** The Corpse Garden: a swarm of spores, and a garden. */
  spores_shot: { passage: 'swarm', strike: 'spored', pose: 'shoot' },
  garden: { behind: 'garden', pose: 'howl' },
  /** Decay: the same beams, and black (the friend). */
  blackbeam: { passage: 'blackbeam', mark: 'burst', pose: 'howl' },

  /* Konga: basic attacks */
  hellbite: { strike: 'hellbite' },
  ram: { behind: 'trail', strike: 'flare', aimed: true, pose: 'ram' },
  zapbite: { strike: 'zapbite', pose: 'lunge' },
  /** Ice Mane: the same teeth, of ice. For its special the ground freezes and breaks open. */
  frostbite: { strike: 'frostbite', pose: 'lunge' },
  shell: { strike: 'shell', pose: 'spin', dust: true },
  claws: { strike: 'claws' },
  rock: { passage: 'rock', strike: 'rock' },
  moss: { passage: 'moss', strike: 'moss' },
  chomp: { strike: 'chomp' },
  peck: { strike: 'peck', pose: 'swoop' },
  /** Darkwing Duck: the same pecks, at night. Its special is one beat of very large wings. */
  nightpeck: { strike: 'nightpeck', pose: 'swoop' },
  flaps: { behind: 'wings', strike: 'nightpeck', pose: 'howl', word: 'QUAAACK!' },
  /** Cavacabra: it calls, listens for what comes back, and bites. */
  echo: { behind: 'rings', tone: '#e9c8f5', strike: 'fangs', pose: 'pounce' },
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
  /** Foxy blows a diamond, like those in its fur. */
  charm: { passage: 'charm', strike: 'charmed' },
  rake: { strike: 'steel', pose: 'lunge' },
  sunbite: { strike: 'sunburst', pose: 'lunge' },
  goose: { passage: 'goose', strike: 'speared', aimed: true, pose: 'cast' },
  /** A Goose Goon's own, the same leek. */
  leek: { strike: 'speared', aimed: true, pose: 'ram' },

  /** Jackalope: both hind feet, and a cloud of sand. Its special is wind all round it. */
  kick: { strike: 'thump', pose: 'pounce', dust: true },
  gale: { behind: 'gale', pose: 'howl', word: 'ZOOM!' },
  /** Clay Pigeon: like a clay disc that is shot out of the air. And then a rock comes down. */
  clay: { strike: 'shard', pose: 'swoop' },
  thud: { behind: 'thud', pose: 'howl' },
  /** Cockatrice: a cloud of breath over four cells, and an eye that nobody should look into. */
  breath: { passage: 'plume', strike: 'stoned' },
  gaze: { behind: 'stare', strike: 'gazed', pose: 'howl', word: 'SKREEE!' },
  /** Stellar Peacock: a ray of starlight, and a road made of it. */
  starlight: { passage: 'starlight', strike: 'starlit' },
  road: { behind: 'road' },

  /** Squash's, when it was Fruit Punch. */
  quake: { behind: 'crack', strike: 'crater', pose: 'slam' },

  /* Konga: specials */
  twinbite: { strike: 'twinbite' },
  lance: { passage: 'lance', behind: 'pillars' },
  boltfang: { behind: 'bolts', strike: 'boltfang', pose: 'pounce' },
  icefang: { behind: 'icicles', strike: 'icefang', pose: 'pounce' },
  roll: { passage: 'shell', strike: 'shell', pose: 'away' },
  rend: { strike: 'rend', pose: 'pounce' },
  tussle: { strike: 'tussle', pose: 'brawl' },
  quack: { strike: 'peck', pose: 'swoop', word: 'QUACK!' },
  grab: { strike: 'grab', pose: 'pounce' },
  bones: { behind: 'bones', pose: 'howl' },
  /** Man Boar Pig: whatever it threw comes down on whoever it threw it at. */
  hurl: { behind: 'shatter', strike: 'bowled', pose: 'homeward', dust: true },
  spotlight: { behind: 'light', strike: 'fangs', pose: 'pounce' },
  gloves: { passage: 'gloves', pose: 'howl' },
  siphon: { passage: 'siphon', behind: 'vortex', pose: 'howl' },
  /* Konga: specials that do not hit. Their pictures are in Moments.jsx */
  howl: { behind: 'rings', tone: '#fffaf0', pose: 'howl', word: 'AWOOO!' },
  bloom: {},
  plop: { behind: 'ripple' },
  bristle: { behind: 'bristle', pose: 'howl' },
  mask: { behind: 'rings', tone: '#d946ef', pose: 'laugh', word: 'HA HA HA!' },
  pour: { behind: 'puddle' },
  puff: { behind: 'cream' },
  curtain: { behind: 'curtain', strike: 'steel', pose: 'howl' },
  comb: { behind: 'comb', strike: 'honeyed', pose: 'howl' },
  solar: { behind: 'sun', strike: 'sunburst', pose: 'leap' },
  knight: { behind: 'rings', tone: '#ffd23f' },
  salute: { behind: 'rings', tone: '#ffd23f', word: 'HONK!' },
};
