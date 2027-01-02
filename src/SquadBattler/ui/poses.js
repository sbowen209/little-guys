/**
 * @file ui/poses.js
 * @description What a unit looks like in a beat, before anything is drawn.
 */

import { unitDef } from '../rules/simulate.js';
import { PASSIVES, tagsOf } from '../data/passives.js';
import { isHit } from './describe.js';
import { lineOf, readoutEnds, skyOver } from './layout.js';
import { LOOKS } from './looks.js';
import { sweepOf, waveAt } from './winds.js';

/** Poses that carry a unit to whoever it hits. */
const GOING = ['lunge', 'ram', 'pounce', 'leap', 'swoop', 'slam', 'spin', 'brawl', 'haymaker', 'ambush', 'float', 'stalk', 'stalked', 'snapping', 'snapped'];
/** What Man Boar Pig does while it throws someone. It walks over to an enemy it grabs, and an ally is beside it already. */
const THROWING = ['seize', 'toss', 'homeward'];
/** What whoever it throws does, by the word on its hit. */
const THROWN = { grabbed: 'held', airborne: 'airborne', landed: 'rebound' };
/** How far from its target a unit stops when it charges in, side on and from below or above. */
export const REACH = { wide: 118, tall: 112 };
/** How far above its own middle a unit holds someone up, and how close to its target someone thrown ends. */
export const ARMS = 100;
const CLOSE = 46;

/** How tall a pet of size 1 is drawn, if there is room for it, and how wide its picture can be before it is drawn smaller (.sq-unit__art in fight.css). */
export const HEIGHT = 158;
export const WIDEST = 236;
/** And that of somebody who stands in two cells. */
export const VAST = 2 * WIDEST;
/** How far off the ground Marinska is in the backline. Keep in step with .is-high in guys.css. */
const HIGH = 40;
/** How much taller than its place somebody who `towers` over everyone may be: "scaled way up as he is massive" (the friend). Whoever stands behind it is behind it. */
const TOWERS = 1.5;
/** Never so tall that its head is behind the bars of whoever stands above it. `high` while it is up in the air. */
export const heightOf = (def, { tallest, scale, over = 0 }, high = false) => Math.min(HEIGHT * (def.size ?? 1), (tallest / scale + (def.sink ?? 0) + (def.looms ? over / scale : 0) - (high ? HIGH : 0)) * (def.towers ? TOWERS : 1));
/** The feet of a unit are this far below its middle. */
const FEET = 50;
/**
 * Where the eyes of a unit are, in arena units, for whatever it shoots out of them. `eyes` on its card has each as shares of its picture, from the left and
 * from the top, and `ratio` how wide the picture is next to its height. Without any it is the middle of the unit.
 */
export const eyesOf = (arena, unit) => {
  const def = shownAs(unit);
  const place = arena.unit(unit);
  const { x, y, scale } = place;
  if (!def.eyes) return [{ x, y: y - 34 }];
  const high = Math.min(heightOf(def, place), (def.spans ? VAST : WIDEST) / (def.ratio ?? 1)) * scale;
  const tall = high * (def.tall ?? 1);
  const turned = (def.faces === 'right') !== (unit.side === 0) ? -1 : 1;
  return def.eyes.map(([across, down]) => ({ x: x + (across - 0.5) * high * (def.ratio ?? 1) * (def.wide ?? 1) * turned, y: y + FEET * scale - (1 - down) * tall }));
};

/** What a unit looks like right now, for a Sprite: its card, or the form a status has turned it into (`forms` in data/cards.js). */
const FORMS = new Map();
export const shownAs = ({ id, status = {} }) => {
  const def = unitDef(id);
  const form = def.forms && Object.keys(def.forms).find((key) => status[key]);
  if (!form) return def;
  const key = `${id} ${form}`;
  if (!FORMS.has(key)) FORMS.set(key, { ...def, ...def.forms[form], name: def.name });
  return FORMS.get(key);
};

/** Who is in front of whom: whoever stands further down the screen. */
export const depthAt = (y) => 10 + Math.round(y / 100);
/** As far as this to either side somebody is still right above or below. */
const IN_LINE = 90;
/**
 * Whose readout is drawn among the units instead of on top of all of them, as { uid: how far in front }: whoever stands right above somebody who `looms`, so that the
 * head of that one comes in front of it. All others stay on top, and so does that one's own.
 */
export const tuckedBy = (arena, units) => {
  const tucked = {};
  for (const big of units) {
    const def = shownAs(big);
    if (!def.looms || !big.alive || big.away || big.out) continue;
    const at = arena.unit(big);
    const head = at.y + (FEET + (def.sink ?? 0) - heightOf(def, at)) * at.scale;
    for (const unit of units) {
      const { x, y } = arena.unit(unit);
      if (y < at.y && Math.abs(x - at.x) < IN_LINE && readoutEnds(arena, y) > head) tucked[unit.uid] = depthAt(at.y) - 1;
    }
  }
  return tucked;
};

/** What there is to see of a unit: whoever is hidden among decoys (`hides` in simulate.js) is one of them, down to its card. `hidden` says so to whoever draws it. */
export const seenAs = (unit) => (unit.status.masked ? { ...unit, id: unitDef(unit.id).special.hides, hidden: true, decoy: true, ace: false, hp: 1, maxHp: 1, shield: 0, charge: 0, ready: false, odds: 0, status: {}, tallies: {} } : unit);
/**
 * A beat as the field shows it. With somebody hidden among decoys nothing in it may tell which one it is, so it is not known either whose special that was.
 * The bars, which say who acts and how much health a side has left, go by the beat itself.
 */
export const seenIn = (beat) => {
  const hidden = beat.units.filter((unit) => unit.status.masked).map(({ uid }) => uid);
  if (!hidden.length) return beat;
  return { ...beat, units: beat.units.map(seenAs), ...(hidden.includes(beat.actor) && { actor: null, target: null }) };
};

/** What a unit does in a beat that is about itself, by the name of the beat. */
const OWN = { 'Flying Fish': 'idle', 'Laps it up': 'howl', 'Fast Acting Venom': 'idle', 'Skitters back': 'scuttle', 'Wrapped up': 'idle', Unwrapped: 'idle', Hatchlings: 'idle', 'Floats over': 'idle', 'Toxic pools': 'idle', Grub: 'howl', Squish: 'squash', 'Slides over': 'slither', 'Banner of the Fallen Hero': 'rise', Juggernaut: 'rise', 'Breathes it all in': 'howl', 'Snot Glob': 'idle', 'Toxic Boils': 'idle', 'Toxic Clusters': 'howl', 'Entropy Unleashed': 'howl', 'Springs out': 'pounce', 'Found out': 'dizzy', Minefield: 'stomp', 'More mines': 'cast', 'Sea Mine': 'idle', 'Carried by the tide': 'idle', Descends: 'descend', 'Takes to the air': 'soar', 'Ram Force': 'levitate', 'Comes down': 'touchdown', 'Thrown aside': 'idle', Collision: 'idle', 'Back to her place': 'homecoming', 'Head Maid': 'tidy', Sorrow: 'beckon', 'Spectral Link': 'howl', 'Fight Never Ends': 'rise', 'Super Simian': 'ascend', 'Not Done Yet': 'rise', 'Master of the Winds': 'howl', Transformed: 'ascend', Laughter: 'laugh', 'Snack Time': 'munch', 'Sticky Paws': 'munch', 'Sips the swamp': 'sip', Disoriented: 'dizzy', 'Comes forward': 'stride', 'Locks eyes': 'ready', Grabs: 'seize', Throws: 'toss', 'Bounces back': 'idle', 'Here Come the Bees': 'idle' };
/** And what is done to it, by the word on its hit. */
const DONE = { squished: 'squashed', wrapped: 'hauled', unwrapped: 'freed', emerged: 'surface', banished: 'sink', dragged: 'sink', sunk: 'sink', surfaced: 'surface', returned_burning: 'surface', reborn: 'hatch', last_stand: 'buckle' };
/** The cell a pose carries a unit to, or null when it stays where it is. */
const grabbedBy = (beat, byUid) => { const [held, thrower] = [byUid.get(beat.thrown ?? beat.hits[0]?.uid), byUid.get(beat.actor)]; return held && held.side !== thrower.side ? held.cell : null; };
/** The side of the field somebody stands on right now. */
export const standsOn = ({ side, wrapped }) => (wrapped ? 1 - side : side);
/** Where somebody stands: whoever was pulled over to the other side is in a cell of that one. */
const cellNow = (unit) => unit && (unit.wrapped ? unit.out : unit.cell);
/** Of the other side, or with a minus of its own: a Contagion Strain goes to its friends. */
export const towardsOf = (pose, beat, byUid) => (pose === 'whirl' ? 5 : THROWING.includes(pose) ? grabbedBy(beat, byUid) : GOING.includes(pose) ? (beat.move?.mends ? -1 : 1) * (cellNow(byUid.get(beat.target)) ?? beat.cells[0]) : null);

/** How far before the first square of a line a Blightmaw is when it starts to run, and how far off the screen it goes. */
const [RUN_UP, OFF] = [120, 210];
/** Its way: where the line begins, past the end of it off the screen, and off the screen behind its own squad. */
const runOf = (home, beat, arena, side) => {
  const line = lineOf(arena, beat.cellSide, beat.cells, home);
  const [first, last] = [line[0], line.at(-1)];
  const [dx, dy] = [last.x - first.x, last.y - first.y];
  const long = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / long, dy / long];
  const leaves = (at, [x, y]) => Math.min(...[x > 0 && (arena.width + OFF - at.x) / x, x < 0 && (-OFF - at.x) / x, y > 0 && (arena.height + OFF - at.y) / y, y < 0 && (-OFF - at.y) / y].filter((n) => n !== false && n > 0));
  const far = leaves(last, [ux, uy]);
  const back = arena.ahead(side);
  const near = leaves(home, [-back.x, -back.y]);
  return [first.x - ux * RUN_UP - home.x, first.y - uy * RUN_UP - home.y, last.x + ux * far - home.x, last.y + uy * far - home.y, -back.x * near, -back.y * near];
};

/**
 * Where someone who is thrown comes from and goes to in this beat, as 'x y x y' in arena units from its own place, or ''. It is
 * one text, so that a unit is only drawn again when it changes.
 */
export const flightOf = (unit, pose, beat, byUid, arena) => {
  const home = arena.unit(unit);
  // Out of the middle of the orb: hers is above the middle of her cell.
  if (pose === 'descend') return [0, skyOver(home).y - home.y + 46 * home.scale, 0, 0].map((n) => n.toFixed(1)).join(' ');
  const text = (list) => list.map((n) => n.toFixed(1)).join(' ');
  if (pose === 'skitter') return text(runOf(home, beat, arena, unit.side));
  // Out of the wreck of its cage.
  if (pose === 'freedom') { const from = arena.unit(byUid.get(beat.actor)); return text([from.x - home.x, from.y - home.y, 0, 0]); }
  // Into the tornado in the middle of its squad, and out of it again.
  if (['swept', 'swallowed', 'spat'].includes(pose)) {
    const eye = arena.centre(unit.side, 5);
    // Each has a place of its own in there, by the cell it began the fight in, or they would all be on top of each other.
    const turn = (Number(unit.uid.at(-1)) / 9) * Math.PI * 2;
    const there = [eye.x - home.x + Math.cos(turn) * 74 * eye.scale, eye.y - home.y + Math.sin(turn) * 40 * eye.scale];
    return [...(pose === 'spat' ? [...there, 0, 0] : [0, 0, ...there])].map((n) => n.toFixed(1)).join(' ');
  }
  // The way the wave takes it along for a moment.
  if (pose.startsWith('washed')) {
    const { row, depth } = beat.flow;
    const [a, b] = [arena.centre(unit.side, 5), arena.centre(unit.side, 5 + row + depth * 3)];
    return [(b.x - a.x) * 0.3, (b.y - a.y) * 0.3, 0, 0].map((n) => n.toFixed(1)).join(' ');
  }
  if (![...Object.values(THROWN), 'crash', 'spent', 'slammed'].includes(pose)) return '';
  const thrower = byUid.get(beat.actor);
  const ahead = arena.ahead(thrower.side);
  const reach = arena.tall ? REACH.tall : REACH.wide;
  const holder = thrower.side === unit.side ? arena.unit(thrower) : { x: home.x - ahead.x * reach, y: home.y - ahead.y * reach };
  const target = beat.type === 'impact' ? arena.unit(byUid.get(beat.target)) : arena.centre(beat.cellSide, beat.cells[0]);
  /** Into the ground is right where it stood. */
  const slam = target.x === home.x && target.y === home.y;
  const here = [0, 0];
  const hands = [holder.x - home.x, holder.y - home.y - ARMS * home.scale];
  const there = slam ? here : [target.x - home.x - ahead.x * CLOSE, target.y - home.y - ahead.y * CLOSE - 14];
  const [from, to] = { held: [here, hands], airborne: [hands, there], rebound: [there, here] }[pose] ?? [there, there];
  return [...from, ...to].map((n) => n.toFixed(1)).join(' ');
};

/** What a unit is doing in this beat. Its class name says how it moves (fight.css). */
export const poseOf = (unit, beat) => {
  if (unit.entering && unit.alive) return 'gone';
  const hit = beat.hits.find((h) => h.uid === unit.uid);
  const flying = Object.keys(THROWN).find((word) => hit?.statuses.includes(word));
  if (flying) return THROWN[flying];
  if (beat.type === 'impact' && beat.thrown === unit.uid) return !unit.alive && !unit.fading ? 'spent' : beat.target === unit.uid ? 'slammed' : 'crash';
  // Knocked out by the wind: it takes them along.
  if (hit?.ko && beat.name === 'Master of the Winds' && beat.cells.includes(unit.cell)) return `taken-${sweepOf(beat.cells).indexOf(unit.cell)}`;
  if (hit?.ko && beat.type === 'impact' && beat.move.scatters && beat.cellSide === unit.side) return 'swallowed';
  if (hit?.ko || hit?.statuses.includes('surrendered')) return 'fall';
  const done = Object.keys(DONE).find((word) => hit?.statuses.includes(word));
  if (done) return DONE[done];
  if (unit.away) return 'gone';
  // What has only just come up: out of the ground, or out of a cage.
  if (beat.type === 'effect' && beat.name === 'Sorrow' && hit?.statuses.includes('joined')) return 'misted';
  if (beat.type === 'effect' && ['Grub', 'Hatchlings', 'Out of the cage'].includes(beat.name) && hit?.statuses.some((word) => ['summoned', 'joined'].includes(word))) return beat.name === 'Out of the cage' ? 'freedom' : 'popup';
  if (beat.type === 'impact' && beat.move.grows && unit.id === beat.move.grows && beat.cells.includes(unit.cell) && unit.side === beat.cellSide) return 'sprout';
  // Before the next line: whoever was knocked out by the punch flies too.
  if (beat.type === 'effect' && ['Sent flying', 'Blown away'].includes(beat.name) && hit?.statuses.includes('moved')) return 'flung';
  if (beat.type === 'effect' && beat.name === 'Thrown aside' && hit?.statuses.includes('moved')) return 'flung';
  if (beat.type === 'effect' && beat.name === 'Knocked back' && hit?.statuses.includes('moved')) return 'knocked';
  if (beat.type === 'effect' && beat.name === 'Spat out' && hit?.statuses.includes('moved')) return 'spat';
  // Knocked out, with a last turn to come.
  if (!unit.alive) return unit.fading ? 'felled' : 'gone';
  // Up, round and down again, when it gets there.
  if (beat.type === 'effect' && beat.name === 'Master of the Winds' && hit) return `whisked-${sweepOf(beat.cells).indexOf(unit.cell)}`;
  if (beat.flow && beat.type === 'impact' && hit && beat.cellSide === unit.side && (hit.damage || hit.blocked)) return `washed-${waveAt(beat.flow, unit.cell)}`;
  if (beat.name === 'Sea Mine' && hit && (hit.damage || hit.blocked)) return beat.cells.includes(unit.cell) ? 'blasted' : 'hurt';
  if (beat.type === 'impact' && ['ambush', 'mantis'].includes(beat.move.vfx) && beat.target === unit.uid && !hit?.ko && hit && (hit.damage || hit.blocked)) return 'jolted';
  if (beat.name === 'Pool of Blood' && hit && (hit.damage || hit.blocked)) return 'drained';
  if (beat.type === 'impact' && beat.move.scatters && hit && beat.cellSide === unit.side && (hit.damage || hit.blocked)) return 'swept';
  if (beat.name === 'Void Level' && hit) return 'voided';
  if (beat.actor === unit.uid) {
    if (beat.type === 'windup' && beat.move.pelts) return 'roar';
    // It stays with whoever it bites until that one is down, or until the last bite.
    if (beat.type === 'impact' && beat.move.sticks) { const isLast = beat.swing === beat.move.hits - 1 || beat.hits.some((h) => h.uid === beat.target && h.ko); return beat.swing === 0 ? (isLast ? 'stalked' : 'stalk') : isLast ? 'snapped' : 'snapping'; }
    if (beat.type === 'windup') return !beat.special || beat.again ? 'ready' : beat.move.brisk ? 'gather' : 'charge';
    if (beat.type === 'fit' || (beat.name === 'Sharpen' && hit?.look === 'blunt')) return 'fit';
    if (beat.type === 'storm') return 'cast';
    if (beat.type === 'impact' && LOOKS[beat.move.vfx]?.pose) return LOOKS[beat.move.vfx].pose;
    if (beat.type === 'effect' && OWN[beat.name]) return OWN[beat.name];
    if (beat.type === 'impact') return !isHit(beat.move) ? 'cast' : beat.move.attack === 'melee' || beat.move.vfx === 'bite' ? 'lunge' : 'shoot';
    if (beat.type === 'assist' || beat.type === 'miss') return 'shoot';
    if (beat.type === 'stunned') return beat.petrified || beat.frozen ? 'idle' : 'dizzy';
    if (beat.type === 'effect' || beat.type === 'hearts') return 'cast';
  }
  if (hit?.statuses.includes('phased')) return 'phased';
  if (hit?.statuses.some((word) => ['dodged', 'evaded'].includes(word))) return 'dodge';
  if (beat.fooled === unit.uid) return 'dizzy';
  if (hit && (hit.damage || hit.blocked)) return 'hurt';
  if (hit && (hit.heal || hit.shield)) return 'cast';
  return 'idle';
};

/** Whoever moves from cell to cell faster than the others says so to its bars, that go with it (guys.css). */
export const paceOf = (unit, beat) => { const pose = poseOf(unit, beat); return ['ramming', 'homecoming', 'knocked', 'descend', 'soar', 'hauled', 'freed'].includes(pose) ? `is-${pose}` : ''; };

/**
 * What a unit can wear for its statuses, by the place each one takes, so that no two are ever on top of
 * each other. In every place only the first that applies is worn, the most important places first, and
 * no more than MOST at once. The badges beside the unit have them all.
 */
const WORN = [
  ['stun', 'taunt', 'blind', 'distracted', 'disoriented', 'cackled', 'curse'],
  ['slice', 'dice', 'honeycoat'],
  ['marked'],
  ['trap', 'block', 'zaptap', 'swift', 'slow'],
  ['mortal', 'paralyzed', 'vulnerable', 'torn', 'quills', 'rend', 'bleed'],
  ['burn', 'toxic', 'poison', 'lifebloom', 'damp'],
  ['sticky', 'strength', 'weaken', 'soul'],
];
const MOST = 4;
/** Where each one goes up a level, for those that show how much there is. */
const LEVELS = { burn: [2, 4], poison: [3, 6], toxic: [3, 6], bleed: [3, 7], quills: [10, 25], sticky: [2, 3], block: [2, 3], lifebloom: [2, 3], swift: [2, 3], soul: [2, 3], peeved_off: [16, 30] };
const levelOf = (key, amount) => 1 + (LEVELS[key] ?? []).filter((from) => amount >= from).length;
/** What a unit wears, as a list in one string like 'burn2 stun1', so it is only drawn again when that changes. */
export const wornBy = ({ alive, status }) => (alive ? [...WORN.map((place) => place.find((key) => status[key])).filter(Boolean).slice(0, MOST), ...(status.tantrum ? ['tantrum'] : [])].map((key) => `${key}${levelOf(key, status[key])}`).join(' ') : '');
/** What a unit's passives count up, as [{ id, count, tally }]. An old recording can have some that no pet has any more. */
export const countsOf = ({ tallies = {} }) => Object.entries(tallies).filter(([id]) => PASSIVES[id]?.tally).map(([id, count]) => ({ id, count, tally: PASSIVES[id].tally }));

/** The Viralphages that live in somebody: the one that moved in, and what a Contagion Strain has added since. */
export const ridersOf = ({ phage, strains = [] }) => (phage ? [phage, ...strains].join(' ') : null);

/** How angry Squash is about the debuffs on it, 0 to 3. */
export const furyOf = ({ alive, tallies }) => (alive && tallies?.peeved_off ? levelOf('peeved_off', tallies.peeved_off) : 0);

/** Whether the fight never ends right now: someone who sees to that is still in it. */
/** The side that goes as a whole before the other one, thanks to Ice Mane, or null. */
export const leaderOf = (units) => {
  const led = [0, 1].map((side) => units.some((u) => u.side === side && u.alive && !u.away && unitDef(u.id).passives?.some((id) => PASSIVES[id].leads)));
  return led[0] === led[1] ? null : Number(led[1]);
};
export const isEndless = (units) => units.some((u) => (u.alive || u.fading) && !u.decoy && unitDef(u.id).passives.some((id) => PASSIVES[id].neverEnds));

/** The badges a unit's passives earn it where it stands. */
export const guardsOf = (unit, allies) => (unit.alive ? tagsOf({ ...unit, passives: unitDef(unit.id).passives }, allies) : []);
