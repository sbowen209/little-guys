/**
 * @file rules/simulate.js
 * @description Works out a whole fight from a seed and returns it as a list of
 * beats for the screen to play back. No React, no timers, no Math.random.
 *
 *   simulate({ teamA, teamB, seed, record, treats }) -> { winner, rounds, actions, stats, beats }
 *
 * A team is a list of { id, cell, level, ace, home }, where id is a pet or enemy. `home` is the special
 * squares of its side (rules/home.js), the same for the whole team. Without a level,
 * The farm pets fight at their own (data/pets.js) and wild ones at 1. With record:false
 * nothing is saved but the outcome, which is what the balance tests use. With treats:false Sprinkles hands the farm pets any buff and
 * debuff, like everyone else: the tier list is measured that way (the owner).
 *
 * Beats, in the order the screen sees them:
 *   round     a round begins
 *   windup    a unit steps up: move, target and the cells it will cover
 *   impact    one strike lands: `hits` says who, how much and how effective. A 'wild' special lands
 *             on anyone, friend or foe, and does no damage: `cellSide` says whose side it was
 *   hearts    a Healer's third Heart Counter heals someone
 *   stunned   a unit loses its turn: to a stun, to paralysis or to Shunt
 *   miss      a `blind` unit misses, or a Distracted one attacks an empty cell. When that one hits someone it did not mean to, its
 *             windup and impact are `astray`
 *   effect    a passive goes off, or someone is moved. `bolts` lists
 *             the cells lightning comes down on, struck or empty. `rises` when someone gets up for a last turn, and
 *             `fooled` is who hit one of its own by mistake
 *   storm     a storm someone cast earlier strikes again (`bolts` too, the main one first)
 *   fit       a special with nobody to hit: its user throws a fit instead
 *   surrender a special with nobody to help: its user gives up, and the fight is over
 *   roundEnd  burn, poison, bleed, healing and Stagnation tick together, in one beat
 *   end       one squad is down
 *
 * A hit by an attack also has its damage `roll`, and the first beat of a unit's turn the `charging`
 * roll for its Special charge (dice.js). A windup says with what `edge` it goes for its target.
 *
 * A hit can say how it `look`s, what shield it `broke` and which buffs it `stripped`. A special that lands on a
 * free cell has no target: that cell is the first of `cells`. One used outside its user's turn is `called`.
 *
 * Every beat also has `round`, the units as they are after it, and `stagnation`: how far the fight
 * has stagnated and what that does (stagnation.js). While there is a storm it has `weather` too:
 * whose side each one hangs over, the strikes it has `left`, and whether it is `full`.
 *
 * When someone steps in for an ally (`stepped_in` on its hit), the two have traded places and the blow is its own.
 *
 * A unit can be off the board without being knocked out. While it is, nothing reaches it, and its cell stays taken:
 *   away     in Perdition until the end of the round. If the rest of its squad falls first it is back at once
 *   fading   knocked out while the fight never ends (`neverEnds` in passives.js), and waiting for a last turn, or taking
 *            it. It has no health and cannot get any. Only when that turn is over does it count as fallen for its
 *            squad. When both squads have nobody left but these, whoever felled the last of the others has won
 * One that is an `egg` is knocked out like any other, and comes back at the start of the next round if the fight goes on.
 *
 * A decoy (data/decoys.js) is summoned into a squad during the fight. It can be hit and covers
 * others like any unit, but it takes no turns, and a squad with nothing else standing has lost.
 *
 * A road (`road` on a special, or battle.layRoad from a passive) lies between the squads for a while, and does something to everyone who
 * crosses it for a melee attack. One that lies there `whileUp` is there as long as whoever laid it stands on the board.
 *
 * A minion (data/minions.js) is summoned too, and does take turns. It can be hit, and statuses stick to it, but
 * it is not a pet: heals that pick someone pass it by, knocking it out earns nothing, and it cannot hold a
 * fight alone. What it does counts for its `owner`.
 *
 * What another game can ask for (src/Redux). Without these a fight is as it always was:
 *   swamp     what hurts or heals every round goes by full health (SWAMP in tuning.js), and every unit in a beat says so
 *   carry     on a slot: how that unit came out of its last fight, from `after` in the result: { hp, shield, charge, status, memo, raised }.
 *             `raised` is [[status, share], ...], everything that raised its stats, in that order
 *   gifts     on a slot: { status: amount } it begins with
 *   captain   on a slot: when that one is knocked out for good, its side has lost
 *   puddles   [{ side, cell, kind, harm, stacks }] on the field. Whoever moves into one takes the harm and that many stacks of
 *             its kind, and it is gone. A `small` one does nothing, but for whoever it was made `for` (onPuddle in passives.js)
 *   volley    no fight: everyone in teamB does its thing once (`barrage` on its card, or a basic attack), and that is all
 *   GUESTS    units of its own
 *   emblems   [of the first side, of the second]: { dealt, eases, brands }. `dealt` multiplies all the damage of that side, `eases` is the share of
 *             { poison, toxic } it still takes, and `brands` is what the basic attacks of its captain add
 *   voids     in `emblems`, of either side: so many times somebody on that side is a level higher for this fight, drawn before anything else happens (the Emblem of the Void of the Redux). Nobody who is only
 *             `scenery`. The same one can be drawn again
 *   lift      on a slot: how much more of every stat it has, as a share
 *   champion  on a slot: { type, brands }. It attacks and defends as that type, has CHAMPION_HEALTH more, and its basic attacks add its brands
 *             ({ status, amount }, or with `own` for itself)
 *   phage     on a slot: the id of a Viralphage that is inside that unit as the fight starts. `host` on the card of a Viralphage says what that one gets.
 *             The phage is `away` in its host, has no cell and counts as standing. When the host falls it comes out, in the same cell
 * What its creatures can do (src/Redux/data/creatures.js), on a special: `slurps` puddles for power, `beams` on random cells (with `sureEnds` the first and the last go for a cell with somebody in it), `flings` whatever it has
 * lying around (which is `swept` off the field, and was not knocked out), `commands` a beast, `incubates` in somebody, `hides` among decoys, `volleys` a basic attack at several, and `hastens` an ally to a turn.
 * Someone can be dragged under (`drags` on a special). The two are `away` until the end of the next round, and what hurts or heals
 * them every round still does. If the ones who drag are all that is left of a side, they are gone, and the other side has won. Whoever they took with them gets
 * out, a hero with a share of the health gone (MIRE_TOLL in tuning.js) and a pet with 1 left (the owner, 31 December 2026).
 *
 * Since the guide of the night of 30 December 2026:
 *   spans     on a card, { row, depth }: it stands in two cells, its own and the one that far from it. A blow over an area finds it once, and something that
 *             goes for random cells once for each. `also` in a beat is the second one. It cannot be swapped, thrown or blown about
 *   stunsAt   on a card: how many Stun Counters stun it.   heavy   nobody can pull it over to the other side
 *   boss      on a slot: { health, dealt, casts, calls, spc }: how many times as much health it has, how many times as hard it hits, its special on top of that, and whatever it
 *             calls up, and what it rolls for special charge
 *   holds     on a slot: { id, level } of whoever is in a cage. It comes out when that breaks, on the other side (`recruits` in the result)
 *   wrapped   pulled over to the other side (`wraps` on a special): it stands in the cell `out` of that grid, takes no turns, and takes every blow that is
 *             meant for whoever pulled it, also from its own friends. It is back when that one takes its next turn, or falls. With `wraps: 'owner'` it is pulled over to
 *             whoever called up the one who wraps it, takes the blows meant for that one, and is back at the end of the next round (`until`)
 *   emblems   can have more: { guards, lifts, crits, evades, mends, thorns, leech, starts, blocks, worsens, feasts, banner }. `guards` multiplies both defences, `lifts` is
 *             added to every roll for special charge, `crits` and `evades` are chances of a basic attack, the shares `mends`, `thorns` and `leech` are of full health
 *             and of damage, `starts` and `blocks` are there as the fight begins, `worsens` multiplies { toxic } on the other side, `feasts` raises one of its side
 *             whenever anybody falls, on either side, by { id, status, share }, and the `banner` saves the
 *             first pet that falls (`bannerUsed` in the result). `flings` is a list of fish for each emblem of that kind: every round one of them leaps at a random enemy cell
 *   brands    of a champion or a captain can say `unless` it has that status already, or `once`: never on somebody who lost a special to it
 *
 * Since the notes of 31 December 2026, all of it only in the swamp:
 *   what goes off as a round starts does so in a random order, storms and the fish of an emblem among the rest. Whoever was an egg still hatches before all that
 *   turns     come in a random order, whichever side anybody is on. A passive that says who goes first still does, and so does Slow
 *   laps      on a basic attack: { kind, share }: it drinks the puddles in the cells it hits, and heals by that share of its full health for each
 *   brood     that somebody still carries as a fight starts hatches on the other side in its first round (BROOD_LATE in tuning.js)
 *
 * What the Little Guys brought along (data/heroes.js):
 *   mines     sea mines on the grid of whoever they are meant for: { id, side, cell, unit }. Whoever ends up in a cell with one sets it off, and
 *             so does whoever one is swept into (`tide` on a special, with the way it runs as `flow` in its beats). Whoever stands next to one that goes
 *             off takes a share (SEA_SPLASH). They outlast whoever laid them
 *   entering  not on the field yet as the fight starts (`enters` in passives.js). It arrives in the first round before anyone does anything,
 *             and until then nobody sees it
 *   floats    in passives.js: whoever does is up in the air where it stands, and no puddle or sea mine gets to it. They stay where they are
 *   blood     on a storm: it rains blood (bleedOn)
 *   out       a unit that `rams` is in this cell of the other grid while it does. Its own cell stays taken until it is back
 */

import { createRng } from '../../Pets/engine/rng.js';
import { CELLS, SHAPES, adjacentCells, areAdjacent, canReach, cellAt, cellBehind, depthOf, footprint, rowOf, shapeCells } from './grid.js';
import { chanceOf, damageShare, roll } from './dice.js';
import { typeMultiplier } from './types.js';
import { stagnationAt } from './stagnation.js';
import { flat, statsAt } from './levels.js';
import { TUNING as T } from './tuning.js';
import { ELEMENT, ROLE } from '../../Pets/data/constants.js';
import { chargeEdge, damageEdge, isTank } from '../data/roles.js';
import { PETS } from '../data/pets.js';
import { ENEMIES } from '../data/enemies.js';
import { HEROES } from '../data/heroes.js';
import { DECOYS } from '../data/decoys.js';
import { MINIONS } from '../data/minions.js';
import { fire, gather, isImmune, multiply, talliesOf, valueOf } from '../data/passives.js';
import { RANDOM_AMOUNT, RANDOM_BUFFS, RANDOM_DEBUFFS, STATUSES, isDebuff, scarsOf } from '../data/statuses.js';

/** Units that belong to another game, by id. It puts them here itself. */
export const GUESTS = {};

export const unitDef = (id) => PETS[id] ?? ENEMIES[id] ?? HEROES[id] ?? DECOYS[id] ?? MINIONS[id] ?? GUESTS[id];

/** How one unit rolls damage against another (data/roles.js). */
const edgeOf = (attacker, target) => damageEdge(attacker.def_.role, target.def_.role);

/** A leaping attack can only go on for so long. */
const MOST_LEAPS = 12;

/** The four ways a tide can run over a grid: down or up the rows, and towards the front or the back. */
const FLOWS = [{ row: 1, depth: 0 }, { row: -1, depth: 0 }, { row: 0, depth: 1 }, { row: 0, depth: -1 }];
/** How many steps a cell is from the back of the first squad, with both grids as one board. */
const stepOf = (side, cell) => (side === 0 ? depthOf(cell) : 5 - depthOf(cell));
/** Of two steps, one that is this many times the other is the only one that counts: that makes eight ways, as on a compass. */
const COMPASS = 2.4;

/** What is left of a defence once it has been broken bit by bit, or laid open. None of that is a debuff (the friend's keywords). */
const wallOf = ({ status: { cracked, frayed, exposed } }, kind) => (kind === 'physical' ? (cracked ? (1 - T.CRACKED) ** cracked.amount : 1) : (frayed ? (1 - T.CRACKED) ** frayed.amount : 1) * (exposed ? T.EXPOSED : 1));

/** What keeps poison and the like off a unit, besides its passives. */
const TOXINS = ['poison', 'toxic'];
const immune = (unit, status) => isImmune(unit, status) || Boolean((unit.status.pure && isDebuff(status)) || ((unit.status.cured || unit.status.warded) && TOXINS.includes(status)));
/** What a unit has of its Attack, both defences and its Special charge, after everything that lowers or raises them all. */
const vigour = ({ status: { spores, thorned, sickened, arrowed, arrowed_well, pricked, forged } }) => (spores ? Math.max(0.1, 1 - spores.amount * T.SPORES) : 1) * (thorned ? 1 - T.THORNED : 1) * (sickened ? 1 - T.SICKENED : 1) * (arrowed ? 1 - T.ARROWED : 1) * (arrowed_well ? 1 - T.ARROWED_WELL : 1) * (pricked ? 1 - T.PRICKED : 1) * (forged ? 1 + T.FORGED : 1);

const createUnit = ({ id, cell, level, ace = false, owner = null, home = null, carry = null, gifts = null, captain = false, champion = null, phage = null, boss = null, lift = 0, holds = null }, side) => {
  const def = unitDef(id);
  if (!def) throw new Error(`Unknown unit "${id}"`);
  const stats = statsAt(def, level ?? def.level, ace);
  const firstHp = champion ? stats.hp : null;
  if (champion) stats.hp = Math.round(stats.hp * T.CHAMPION_HEALTH);
  if (boss) stats.hp = Math.round(stats.hp * boss.health);
  if (boss?.spc) stats.spc = boss.spc;
  if (lift) for (const key of ['hp', 'atk', 'physDef', 'affDef', 'spc']) stats[key] = Math.round(stats[key] * (1 + lift));
  return {
    uid: `${side === 0 ? 'a' : 'b'}${cell}`,
    id, side, cell, ace, home, def_: def, decoy: Boolean(def.decoy), minion: Boolean(def.minion),
    level: level ?? def.level, owner,
    name: def.name, passives: def.passives, traits: def.traits ?? def.passives,
    attackType: champion?.type ?? def.attackType, defenceType: champion?.type ?? def.defenceType, kind: def.kind,
    ...stats, maxHp: stats.hp,
    charge: def.decoy ? 0 : T.CHARGE_START, shield: 0, shieldFrom: null,
    /** How much of its shield is gone once the fight is over. */
    passing: 0,
    /** `hurt` is how many times it was damaged this round. `away` says who sent it off, and what happens when it is back. */
    alive: true, acted: false, hurt: 0, away: null, fading: false, egg: false, fell: false,
    status: Object.fromEntries(Object.entries({ ...carry?.status, ...gifts }).map(([key, on]) => [key, typeof on === 'number' ? { amount: on, power: 1 } : { ...on }])), memo: { ...carry?.memo },
    ...(carry && { carry }), ...(captain && { captain }), ...(champion && { champion, firstHp, brands: champion.brands }), ...(phage && { rider: phage }), ...(boss && { mighty: boss.dealt, boss }), ...(holds && { holds }),
    stats: { damage: 0, healing: 0, shielding: 0, taken: 0, blocked: 0, kos: 0, actions: 0, fellIn: 0 },
  };
};

export function simulate({ teamA, teamB, seed = 1, record = true, treats = true, puddles: poured = [], volley = false, swamp = false, emblems = null }) {
  const rng = createRng(seed);
  const teams = [teamA.map((s) => createUnit(s, 0)), teamB.map((s) => createUnit(s, 1))];
  const units = [...teams[0], ...teams[1]];
  const byUid = new Map(units.map((u) => [u.uid, u]));
  const beats = [];
  /** Hits and status changes gathered for the beat being built. */
  let hits = [];
  /** What the unit whose turn it is rolled for Special charge, until a beat has shown it. */
  let charging = null;
  /** Storms that go on striking: { unit, move, left, full }. They outlast whoever cast them. */
  let storms = [];
  /**
   * Roads between the squads: { unit, name, left, heal, give, inflict, whileUp, kind }. `heal` works on the way there and back,
   * `give` and `inflict` once, and never past `upTo` stacks. They outlast whoever laid them too, but for one that is there `whileUp`: that one has no `left`.
   */
  let roads = [];
  let round = 0;
  let stagnation = stagnationAt(round);
  let actions = 0;
  /** The side that ran out of pets last. */
  let emptied = null;

  /** What lies on the cells, see the top of this file. Nobody in particular put down those that were there before the fight. */
  let puddles = poured.map((puddle) => ({ ...puddle }));
  const NATURE = [0, 1].map((of) => ({ uid: 'nature', side: 1 - of, might: 1, alive: true, status: {}, passives: [], memo: {}, stats: {} }));
  /** Whether a side had no toxic puddle as the round began. */
  let dry = [false, false];
  /** What waits until the beat that set it off has been shown. */
  const later = [];
  /** Sea mines, and how many there have been. */
  let mines = [];
  let laid = 0;
  /** Whoever got out of a cage in this fight: { id, level, side }. */
  const recruits = [];
  const captain = units.find((u) => u.captain) ?? null;
  if (captain && emblems?.[captain.side]?.brands) captain.brands = [...(captain.brands ?? []), ...emblems[captain.side].brands];
  /** Turns that come right after the one that is being taken: { unit, counts }. One that does not count leaves its unit its own turn of this round. */
  const encores = [];
  /** Whoever is inside of somebody has no cell of its own, and neither has whoever was pulled over. */
  const cellless = (u) => Boolean(u.away?.host || u.away?.wrap);
  /** Everybody who stands on the other side right now, pulled over there. Hardly ever anybody. */
  let pulled = [];
  const captivesOn = (side) => (pulled.length ? pulled.filter((u) => u.alive && u.away?.wrap && u.side !== side) : pulled);
  /** Every cell a unit stands in, and whether this is one of them. */
  const cellsOf = (u) => (u.def_.spans ? footprint(u.def_.spans, u.cell).filter(Boolean) : [u.cell]);
  const standsIn = (u, cell) => u.cell === cell || (u.def_.spans !== undefined && cellsOf(u).includes(cell));
  const areNear = (a, b) => (a.def_.spans || b.def_.spans ? cellsOf(a).some((x) => cellsOf(b).some((y) => areAdjacent(x, y))) : areAdjacent(a.cell, b.cell));
  /** The side whose grid it stands on, which is nearly always its own. */
  const groundOf = (u) => (u.away?.wrap ? 1 - u.side : u.side);
  /** What the emblems of a side do, if it has any. */
  const flagOf = (side) => emblems?.[side];
  /** And what they do for one unit: a hero, and what a hero calls up, gets only its `hero` part where there is one. */
  const flagFor = (unit) => { const flag = flagOf(unit.side); return flag?.hero && (unit.owner ?? unit).def_.hero ? { ...flag, ...flag.hero } : flag; };
  const hasTamers = units.some((u) => valueOf(u, 'rouses'));
  /** How much more a beast does with tamers on its side. */
  const packOf = (unit) => (hasTamers && !unit.def_.human ? standing(unit.side).reduce((n, ally) => n + (valueOf(ally, 'rouses') ?? 0), 1) : 1);
  if (!volley) for (const unit of units) if (valueOf(unit, 'enters')) unit.entering = true;

  /** The roads there are right now. */
  const lying = () => roads.filter(({ unit, whileUp }) => !whileUp || here(unit));
  const layRoad = (unit, road) => { roads = [...roads.filter((other) => other.unit !== unit), { unit, ...road }]; };

  /** Everyone up in a squad; everyone who fights, so no decoys; and the pets, who are all that count in the end. */
  const here = (unit) => unit.alive && !unit.away;
  const present = (side) => teams[side].filter(here);
  const standing = (side) => teams[side].filter((u) => here(u) && !u.decoy);
  const isPet = (unit) => !unit.decoy && !unit.minion;
  const pets = (side) => teams[side].filter((u) => here(u) && isPet(u));
  /** Whose work this is: what a minion does counts for whoever summoned it. */
  const creditOf = (unit) => unit.owner ?? unit;
  const occupied = (side) => new Set([...present(side), ...captivesOn(side)].flatMap(cellsOf));
  /** Whoever is pulled over there and waits for a last turn keeps its cell as well, like everybody who does. */
  const freeCells = (side, among = CELLS) => { const taken = new Set([...teams[side].filter((u) => (u.alive || u.fading) && !cellless(u)), ...(pulled.length ? pulled.filter((u) => (u.alive || u.fading) && u.away?.wrap && u.side !== side) : pulled)].flatMap(cellsOf)); for (const one of pulled) if (one.side === side && one.away?.wrap) taken.add(one.away.home); return among.filter((cell) => !taken.has(cell)); };
  /** Whether it could stand there: every cell it would take is on the grid, and free or its own already. */
  const fits = (unit, cell) => { const own = cellsOf(unit); return footprint(unit.def_.spans, cell).every((one) => one && (own.includes(one) || freeCells(unit.side, [one]).length > 0)); };
  /** Nobody trades places with it, and nothing blows it about: it is too large, or has taken root for good. */
  const isFast = (unit) => Boolean(unit.def_.spans) || Boolean(valueOf(unit, 'immovable'));
  /** Does this squad still have a pet with health, in Perdition or not? And one with only a last turn left? */
  const leaderless = (side) => captain?.side === side && captain.fell && !captain.egg;
  const firm = (side) => !leaderless(side) && teams[side].some((u) => u.alive && !u.fading && isPet(u));
  const lingers = (side) => !leaderless(side) && teams[side].some((u) => u.fading && isPet(u));
  const over = () => { const up = [firm(0), firm(1)]; return (!up[0] && !up[1]) || [0, 1].some((side) => !up[side] && !lingers(side)); };
  /** Is anyone of this unit's squad on the way back? */
  const awaited = (unit) => teams[unit.side].some((ally) => ally !== unit && (ally.away || ally.fading || ally.egg));

  /** Everyone a heal can do something for: not whoever is on a last turn. */
  const curable = (side) => pets(side).filter((ally) => !ally.fading);
  const nobodyHurt = (side) => curable(side).every((ally) => ally.hp === ally.maxHp);
  /** Nobody in the middle of a tantrum, or turned to stone, gains Special charge or has a special. */
  const canCharge = (unit) => !unit.status.tantrum && !unit.status.petrify && !unit.def_.special?.none;
  /** Whoever taunted it, if that one is still there: nobody else, and no special. */
  const dareOf = (unit) => { const foe = unit.status.taunt && byUid.get(unit.status.taunt.source); return foe && here(foe) ? foe : null; };
  /** How much more its rolls for Special charge are worth, thanks to whoever `lifts` its squad. */
  const liftOf = (unit) => standing(unit.side).reduce((n, ally) => n + (valueOf(ally, 'lifts') ?? 0), 1 + (flagFor(unit)?.lifts ?? 0));
  const canCurse = (foe, move) => move.inflict.some(({ status }) => !foe.status[status] && !immune(foe, status));
  /**
   * For a special that runs down its user's own row: every cell of its column it could use it from, its
   * own or a free one, and the enemies in that row.
   */
  const lanesOf = (unit) => [unit.cell, ...freeCells(unit.side)].filter((cell) => depthOf(cell) === depthOf(unit.cell))
    .map((cell) => ({ cell, foes: standing(1 - unit.side).filter((foe) => rowOf(foe.cell) === rowOf(cell)) }));
  /** Remielle: up in the air, and not on her way down. Nor wrapped up on the other side, where she cannot fly anywhere on a last turn. */
  const isAloft = (unit) => Boolean(unit.status.aloft) && !unit.memo.grounded && !unit.away?.wrap;
  /** Does this unit's special have anything to do right now? If not, it keeps attacking and holds its charge. */
  const specialOpen = (unit) => {
    if (unit.decoy || !canCharge(unit)) return false;
    const { special } = unit.def_;
    if (special.aim === 'mostHurt') return !nobodyHurt(unit.side);
    if (special.attack === 'curse') return standing(1 - unit.side).some((foe) => canCurse(foe, special));
    if (special.summon) return freeCells(unit.side).length > 0;
    if (special.airborne && !isAloft(unit)) return false;
    if (special.gap) return freeCells(1 - unit.side).length > 0;
    // With everybody of the other side gone for now, and only a decoy or a cage left, there is nobody to take down.
    if (special.drags && !standing(1 - unit.side).length) return false;
    // One at a time, and only while there is somebody to pull it over to.
    if (special.wraps === 'owner' && !(unit.owner && here(unit.owner) && !pulled.some((one) => one.away?.by === unit.owner))) return false;
    if (special.commands) return beastsOf(unit).length > 0;
    if (special.modifies) return strainable(unit).length > 0;
    if (special.aim === 'owner') return Boolean(unit.owner) && here(unit.owner);
    if (special.aim === 'mate' && pets(unit.side).length < 2) return !awaited(unit);
    if (special.lane) return lanesOf(unit).some(({ foes }) => foes.length);
    return true;
  };

  /** Whoever a tamer can command right now. A beast is anybody who is not human. */
  const beastsOf = (unit) => standing(unit.side).filter((ally) => ally !== unit && !ally.def_.human && !ally.status.stun && !ally.status.petrify);

  /* ── RECORDING ─────────────────────────────────────────────────── */

  /** The die it rolls for Special charge: as many sides as its stat, and at least one. */
  const dieOf = (unit) => (vigour(unit) === 1 ? unit.spc : Math.max(1, Math.round(unit.spc * vigour(unit))));

  /** The chance that this unit's next roll fills its meter. */
  const oddsOf = (unit) => {
    if (!unit.alive || dareOf(unit) || !specialOpen(unit)) return 0;
    const need = (T.CHARGE_MAX - unit.charge) / ((unit.status.energized ? 2 : 1) * liftOf(unit));
    const chance = chanceOf(need, dieOf(unit), chargeEdge(unit.def_.role));
    // Rounded, but only a sure thing is 1.
    return chance > 0 && chance < 1 ? Math.max(0.01, Math.min(0.99, Math.round(chance * 100) / 100)) : chance;
  };

  /** `odds` is the chance that its next action is its special, and `ready` says it is certain. `tallies` is what its passives count up. */
  const snapshot = () => units.map((u) => {
    const odds = oddsOf(u);
    return {
      uid: u.uid, id: u.id, side: u.side, cell: u.away?.wrap ? u.away.home : u.cell, ace: u.ace, ...(u.def_.spans && { also: cellsOf(u)[1] ?? u.cell }), ...(u.strains && { strains: u.strains }), ...(swamp && { swamp }), ...(u.decoy && { decoy: true }), ...(u.minion && { minion: true }),
      ...(u.phage && { phage: u.phage.id }), ...(u.swept && { swept: true }), ...(u.champion && { champion: u.champion.type }), ...(u.away?.wrap ? { out: u.cell, wrapped: u.away.until ? 'mist' : true } : u.away ? { away: u.away.host ? 'host' : u.away.mire ? 'mire' : true } : u.entering && { entering: true }), ...(u.out && { out: u.out }), ...(u.fading && { fading: true }), ...(u.egg && { egg: true }),
      // What raises its full health leaves this, which says its level.
      ...(u.firstHp && { firstHp: u.firstHp }),
      hp: u.hp, maxHp: u.maxHp, shield: u.shield, charge: u.charge,
      ready: odds === 1, odds, alive: u.alive, acted: u.acted,
      status: Object.fromEntries(Object.entries(u.status).map(([k, v]) => [k, v.amount])),
      ...(u.alive && { tallies: talliesOf(u) }),
    };
  });

  /** While someone uses a special that an ally called for, outside its own turn. */
  let called = false;
  const beat = (type, payload = {}) => {
    const turn = charging && ['windup', 'miss', 'stunned'].includes(type) ? { charging } : null;
    if (turn) charging = null;
    const weather = storms.length ? { weather: storms.map(({ unit, move, left, full }) => ({ side: 1 - unit.side, left, full, ...(move.storm.blood && { blood: true }) })) } : null;
    const lie = lying();
    const paved = lie.length ? { roads: lie.map(({ unit, left, kind }) => ({ side: unit.side, ...(left && { left }), ...(kind && { kind }) })) } : null;
    const wet = puddles.length ? { puddles: puddles.map(({ side, cell, kind, small }) => ({ side, cell, kind, ...(small && { small }) })) } : null;
    const sown = mines.length ? { mines: mines.map(({ id, side, cell }) => ({ id, side, cell })) } : null;
    if (record) beats.push({ type, round, stagnation, ...weather, ...paved, ...wet, ...sown, ...payload, ...turn, ...(called && { called }), hits, units: snapshot() });
    hits = [];
  };

  /** One entry per unit per beat, so the screen shows one tidy pop on each. */
  const note = (unit, patch) => {
    if (!record) return;
    let entry = hits.find((h) => h.uid === unit.uid);
    if (!entry) {
      entry = { uid: unit.uid, damage: 0, heal: 0, shield: 0, blocked: 0, effect: 1, statuses: [], ko: false };
      hits.push(entry);
    }
    for (const [key, value] of Object.entries(patch)) {
      if (key === 'statuses') entry.statuses.push(...value);
      else if (typeof value === 'number' && key !== 'effect') entry[key] = (entry[key] ?? 0) + value;
      else entry[key] = value;
    }
  };

  /* ── CHANGES TO UNITS ──────────────────────────────────────────── */

  /** Use up one stack of a status. */
  const spend = (unit, key) => {
    if (unit.status[key] && (unit.status[key].amount -= 1) <= 0) delete unit.status[key];
  };
  /** How many stacks of a status are on loan. The others are used up first. */
  const lentOf = (held) => Math.min(held?.lent ?? 0, held?.amount ?? 0);
  /** Each stack of a status has this chance to go. */
  const shed = (unit, key, chance) => {
    for (let i = unit.status[key].amount; i > 0; i -= 1) if (rng.float() < chance) spend(unit, key);
  };

  const addCharge = (unit, amount) => { if (canCharge(unit)) unit.charge = Math.max(0, Math.min(T.CHARGE_MAX, unit.charge + amount)); };
  /** A share of the unit's own Special charge stat. */
  const gainCharge = (unit, portion) => addCharge(unit, unit.spc * portion);

  /** Knockouts wait here so their passives go off after the beat that caused them. So do those who just got out of one. */
  const fallen = [];
  const saved = [];
  /** Whoever a banner has just put back on its feet, and which side still has one. */
  const lifted = [];
  const banners = [0, 1].map((of) => Boolean(flagOf(of)?.banner));
  /** Knocked out while the fight never ends: they each get a last turn, after the turn that felled them. */
  const leaving = [];
  /** Coats of honey that this attack licked off: { eater, giver, cell }. */
  const licked = [];
  const neverEnds = (unit) => !unit.decoy && [...units, unit].some((u) => (u === unit || u.alive || u.fading) && valueOf(u, 'neverEnds'));
  /** How many last turns it gets: one while the fight never ends, and those of its own (`lastStand` in passives.js). */
  const lastTurnsOf = (unit) => Number(neverEnds(unit)) + (valueOf(unit, 'lastStand') ?? 0);

  /** The end of a unit, and what its passives make of that comes in settleFallen. */
  const knockOut = (unit, killer) => {
    const had = unit.status;
    if (unit.captain && !over()) emptied = unit.side;
    Object.assign(unit, { alive: false, fading: false, hp: 0, shield: 0, status: {}, scars: scarsOf(had) });
    unit.stats.fellIn = round;
    unit.fell = true;
    if (unit.away?.wrap) { unit.cell = unit.away.home; unit.away = null; pulled = pulled.filter((one) => one !== unit); }
    note(unit, { ko: true });
    if (unit.phage) {
      // Whatever lived in it comes out, and stands where it stood.
      Object.assign(unit.phage, { away: null, cell: unit.cell });
      note(unit.phage, { statuses: ['emerged'] });
      unit.phage = null;
    }
    fallen.push({ unit, had, killer });
  };

  const passingOf = (unit) => Math.min(unit.passing, unit.shield);
  /** Takes this much off a shield. What would not outlast the fight goes first. */
  const chip = (unit, amount) => {
    unit.passing = Math.max(0, passingOf(unit) - amount);
    unit.shield -= amount;
  };

  /** With `shred` it all lands on the health, and as much again on any shield. */
  const loseHp = (unit, amount, source, { shred = false } = {}) => {
    // Out of reach until everyone has seen it get away, so one blow is never the end of it twice. And nothing can end a last turn.
    if (saved.includes(unit) || unit.fading || lifted.includes(unit)) return;
    if (unit.status.concealed) { note(unit, { statuses: ['unseen'] }); return; }
    if (amount > 0) unit.hurt += 1;
    if (shred && unit.shield) {
      const broke = Math.min(unit.shield, amount);
      chip(unit, broke);
      if (source) creditOf(source).stats.damage += broke;
      note(unit, { broke });
    }
    const absorbed = shred || (source && valueOf(source, 'ignoresShields')) ? 0 : Math.min(unit.shield, amount);
    if (absorbed) {
      chip(unit, absorbed);
      unit.stats.blocked += absorbed;
      const shielder = byUid.get(unit.shieldFrom);
      if (shielder) shielder.stats.shielding += absorbed;
    }
    const lost = Math.min(unit.hp, amount - absorbed);
    unit.hp -= lost;
    unit.stats.taken += lost;
    if (source && source.side !== unit.side) creditOf(source).stats.damage += lost + absorbed;
    note(unit, { damage: amount - absorbed, blocked: absorbed });
    if (unit.hp <= 0 && unit.alive) {
      const { stays } = gather(unit, 'onFalling', { battle });
      if (stays) {
        unit.hp = stays;
        saved.push(unit);
        return;
      }
      if (banners[unit.side] && isPet(unit) && !unit.captain && !unit.owner && !unit.def_.host) {
        // The banner goes, and it is as if this one had just arrived, with every buff gone, honey too.
        banners[unit.side] = false;
        unraise(unit);
        Object.assign(unit, { hp: unit.maxHp, shield: 0, charge: 0, status: scarsOf(unit.status) });
        note(unit, { statuses: ['bannered'] });
        lifted.push(unit);
        return;
      }
      if (source && source.side !== unit.side && isPet(unit)) creditOf(source).stats.kos += 1;
      // Fainting to an ally's poison leaves nobody to blame, so nothing hits back at the squad.
      const killer = source && source.side !== unit.side ? source : null;
      const again = lastTurnsOf(unit);
      if (again) {
        // It keeps what is on it, good and bad: its last turn is like any other.
        Object.assign(unit, { alive: false, fading: true, shield: 0 });
        note(unit, { statuses: ['last_stand'] });
        leaving.push({ unit, killer, again, name: neverEnds(unit) ? 'Fight Never Ends' : 'Juggernaut' });
      } else knockOut(unit, killer);
      // Once a squad has nobody at all the fight is decided, whoever else falls to the same blow.
      const decided = emptied !== null && !firm(emptied) && !lingers(emptied);
      // With the hero of the other side already down and waiting for a last turn, whatever is still up over here has the better of it (the friend: a Grub that outlived its Wurm).
      const outlived = captain?.fading && !captain.alive && captain.side !== unit.side && standing(unit.side).some((ally) => ally.minion);
      if (isPet(unit) && !firm(unit.side) && !decided && !outlived) emptied = unit.side;
    } else if (lost) fire(unit, 'onHurt', { battle });
  };

  /** What is left of a heal or a new shield once Stagnation has had its share. */
  const faded = (amount) => (stagnation.fade ? Math.max(1, Math.round(amount * (1 - stagnation.fade))) : amount);

  /**
   * Whoever takes a blow meant for `target`: usually itself. When it would be knocked out, an ally may
   * step in. The two trade places, and it keeps all it has. `open` when no shield counts.
   */
  const takerOf = (target, amount, open) => {
    if (!isPet(target) || amount - (open ? 0 : target.shield) < target.hp) return target;
    if (target.away || isFast(target)) return target;
    const hero = pets(target.side).find((ally) => ally !== target && !isFast(ally) && gather(ally, 'onAllyFalling', { ally: target, battle }).stepsIn);
    if (!hero) return target;
    [hero.cell, target.cell] = [target.cell, hero.cell];
    note(target, { statuses: ['moved'] });
    note(hero, { statuses: ['stepped_in', 'moved'] });
    for (const one of [hero, target]) wade(one);
    return hero;
  };

  /**
   * One hit. `basic` when it is part of a basic attack. An `echo` is damage a passive throws in: it
   * is worked out the same way, but it is not an attack, so nothing that answers or changes attacks
   * counts. `credit` is whose work it is, when that is not the attacker. Returns whoever took it, or null when the target dodged.
   */
  /** What the last attack that landed did, as the screen shows it: also what was more than its target had left. */
  let force = 0;
  const strike = (attacker, target, { type, power, using, basic = false, echo = false, credit = attacker, ...move }) => {
    if (volley && target.status.warded) { note(target, { statuses: ['immune'] }); return null; }
    // It was not a chest. That costs whoever found out the blow.
    if (target.status.masked && attacker.side !== target.side) { delete target.status.masked; note(target, { statuses: ['unmasked'] }); fire(target, 'onUnmasked', { battle }); return null; }
    // Nobody sees it, so no attack finds it. What burns and poisons it still does.
    if (target.status.stealth && !echo) { note(target, { statuses: ['unseen'] }); return null; }
    const [flag, theirs] = [flagFor(attacker), flagFor(target)];
    if (basic && theirs?.evades && rng.float() < theirs.evades) { note(target, { statuses: ['evaded'] }); return null; }
    const agile = valueOf(target, 'dodge') ?? 0;
    if (!echo && !target.status.petrify && rng.float() < (typeof agile === 'function' ? agile({ self: target, move, basic }) : agile)) {
      note(target, { statuses: [valueOf(target, 'phases') ? 'phased' : 'dodged'] });
      fire(target, 'onDodge', { attacker, battle });
      return null;
    }
    // What a passive does to an enemy as the blow falls can change the blow.
    const { shred } = echo ? {} : gather(attacker, 'onSwing', { target, basic, battle });
    const kind = move.kind ?? attacker.kind;
    const effect = typeMultiplier(attacker.champion?.type ?? type, target.defenceType, kind);
    // A physical attack meets physical defence, an affinity attack affinity defence.
    const guard = (kind === 'physical' ? target.physDef : target.affDef) * vigour(target) * wallOf(target, kind) * (theirs?.guards ?? 1) - (target.status.damp?.amount ?? 0) * T.DAMP_DEFENCE;
    const defence = Math.max(T.DEFENCE_FLOOR, guard) * (target.status.rend ? T.REND_DEFENCE : 1);
    const attack = (using === 'defence' ? attacker.physDef : attacker.atk) * vigour(attacker);
    const rolled = roll(rng, T.DAMAGE_ROLL.SIDES, echo ? 0 : edgeOf(attacker, target));
    const base = power * (attack / defence) * effect * damageShare(rolled.kept) * stagnation.hits * (flag?.dealt ?? 1) * (attacker.phage ? 1 + T.PHAGE_DAMAGE : 1) * packOf(attacker) * (attacker.mighty ?? 1);
    if (echo) {
      note(target, { effect });
      const amount = Math.max(1, Math.round(base));
      loseHp(target, amount, credit);
      return target;
    }
    const { status: on } = target;
    const open = 1 + (on.distracted?.amount ?? 0) * T.DISTRACTED_BONUS + (on.stun ? T.STUN_BONUS : 0) + (on.marked ? T.MARKED : 0);
    const cursed = (attacker.status.curse ? T.CURSE_DAMAGE : 1) * (attacker.status.cackled ? T.CACKLED_DAMAGE : 1) * (1 - (attacker.status.sticky?.amount ?? 0) * T.STICKY) * (attacker.status.speared ? 1 + T.SPEARED : 1) * (attacker.status.speared_well ? 1 + T.SPEARED_WELL : 1);
    const mood = basic ? (1 + (attacker.status.strength ? T.STRENGTH : 0)) * (1 - (attacker.status.weaken ? T.WEAKEN : 0)) : 1;
    /** A tantrum raises what is dealt and what is taken alike. */
    const fury = [attacker, target].reduce((n, u) => n * (u.status.tantrum ? 1 + T.TANTRUM : 1), 1);
    const blocked = Boolean(on.block);
    if (blocked) spend(target, 'block');
    /** Nothing but an attack breaks the stone, and it breaks more than that. */
    const stone = Boolean(on.petrify);
    if (stone) { delete on.petrify; note(target, { statuses: ['shattered'] }); }
    const exposed = basic && Boolean(on.vulnerable);
    if (exposed) spend(target, 'vulnerable');
    /** A coat of honey is for the friends of whoever threw it. */
    const coat = basic && on.honeycoat;
    const giver = coat && byUid.get(coat.source);
    if (giver && giver !== attacker && giver.side === attacker.side) { delete on.honeycoat; licked.push({ eater: attacker, giver, cell: target.cell }); }
    /** The emblem of the archer: twice as hard, now and then. */
    const lucky = Boolean(basic && flag?.crits && rng.float() < flag.crits);
    if (lucky) note(target, { statuses: ['critical'] });
    const dealt = multiply(attacker, 'dealt', { target, battle, basic, move }) * (lucky ? 2 : 1);
    const taken = standing(target.side).reduce((n, ally) => (ally === target ? n : n * multiply(ally, 'shelters', { ally: target, battle })), multiply(target, 'taken', { attacker, move, battle }));
    const amount = Math.max(1, Math.round(base * open * cursed * mood * fury * (blocked ? T.BLOCK_DAMAGE : 1) * (exposed ? 1 + T.VULNERABLE : 1) * (stone ? T.STONE_DAMAGE : 1) * dealt * taken)) + (on.quills?.amount ?? 0);
    if (blocked) note(target, { statuses: ['guarded'] });
    const taker = takerOf(target, amount, shred || valueOf(attacker, 'ignoresShields'));
    note(taker, { effect, roll: rolled });
    force = amount;
    taker.struckBy = move.attack;
    loseHp(taker, amount, attacker, { shred });
    if (taker.alive) {
      gainCharge(taker, T.CHARGE_HIT_SHARE);
      if (attacker.alive) fire(taker, 'onStruck', { attacker, battle, move, amount });
    }
    if (blocked && on.trap) {
      delete on.trap;
      note(target, { statuses: ['sprung'] });
      if (attacker.alive) inflict(target, attacker, { status: 'quills', amount: T.TRAP_QUILLS });
    }
    if (theirs?.thorns && move.attack === 'melee' && attacker.alive && attacker.side !== taker.side) loseHp(attacker, Math.max(1, Math.round(attacker.maxHp * theirs.thorns)), taker);
    if (taker.status.zaptap && attacker.alive) {
      loseHp(attacker, taker.status.zaptap.amount, taker);
      note(attacker, { statuses: ['shocked'] });
    }
    return taker;
  };

  /** `counted` when three Stun Counters did it. It never piles up: one lost turn ends it (see act). */
  const stun = (source, target, { counted = false, basic = false } = {}) => {
    const already = Boolean(target.status.stun);
    target.status.stun = { amount: 1 };
    note(target, { statuses: ['stun'] });
    fire(source, 'onStun', { target, battle, counted, basic });
    if (already) return;
    for (const ally of standing(target.side)) if (ally !== target) fire(ally, 'onAllyStunned', { ally: target, battle });
    for (const foe of standing(1 - target.side)) fire(foe, 'onFoeStunned', { target, battle });
  };

  /** An `amount` that is a list is one of its numbers, picked at random. What is `lent` can be taken back (battle.takeBack). */
  const inflict = (source, target, { status, amount: some = 1, chance = 1, basic = false, lent = false }) => {
    if (!target.alive || target.decoy) return;
    if (chance < 1 && rng.float() >= chance) return;
    const amount = Array.isArray(some) ? rng.pick(some) : some;
    if (!STATUSES[status].good && immune(target, status)) {
      note(target, { statuses: ['immune'] });
      return;
    }
    /** An ally may take it off again before it has done anything. */
    const keeper = STATUSES[status].good ? null : standing(target.side).find((ally) => ally !== target && valueOf(ally, 'takesOff') === status);
    if (keeper && rng.float() < (valueOf(keeper, 'takesOffChance') ?? 1)) {
      note(target, { statuses: ['doused'] });
      fire(keeper, 'onTakenOff', { ally: target, battle });
      return;
    }
    const current = target.status[status];
    if (status === 'stun') {
      stun(source, target);
      return;
    }
    if (status === 'counter') {
      if (valueOf(target, 'returnsCounters')) {
        // Two of these would hand the same counters back and forth for ever, so the second lets them drop.
        if (source.side !== target.side && source.alive && !valueOf(source, 'returnsCounters')) {
          note(target, { statuses: ['returned'] });
          inflict(target, source, { status, amount });
        }
        return;
      }
      // Whoever is stunned, or has just lost a turn to it, gets no new ones until the turn after that one is over (the owner).
      if (target.status.stun || target.recovers) {
        note(target, { statuses: ['immune'] });
        return;
      }
      const count = (current?.amount ?? 0) + amount;
      // On a unit that cannot be stunned they only add up.
      if (count >= (target.def_.stunsAt ?? T.STUN_COUNTERS) && !immune(target, 'stun')) {
        delete target.status.counter;
        if (valueOf(source, 'petrifies')) inflict(source, target, { status: 'petrify' });
        else stun(source, target, { counted: true, basic });
        return;
      }
      target.status.counter = { amount: count };
    } else if (status === 'rend') {
      target.status.rend = { amount: 2 };
    } else if (status === 'zaptap') {
      target.status.zaptap = { amount: flat(source, amount), rounds: 2 };
    } else if (STATUSES[status].single) {
      target.status[status] = { amount: 1, source: source.uid };
    } else {
      const most = TOXINS.includes(status) ? T.POISON_MAX : Infinity;
      // Burn, Poison, Bleed, Lifebloom and Mortal Wound do as much as the strongest unit that added to them can make them. What goes by full health does not need that.
      const power = Math.max((swamp && T.SWAMP[status] ? 1 : source.might) * (status === 'burn' ? multiply(source, 'burnPower') : 1), current?.power ?? 0);
      const loan = lentOf(current) + (lent ? amount : 0);
      target.status[status] = { amount: Math.min(most, (current?.amount ?? 0) + amount), power, source: source.uid, ...(loan > 0 && { lent: loan }) };
    }
    note(target, { statuses: [status] });
  };

  /** One with an `upTo` is only for this fight, and there is never more than that of it at a time. */
  const shield = (unit, amount, source, { upTo = null } = {}) => {
    if (!unit.alive || unit.decoy) return;
    const passing = passingOf(unit);
    const gained = Math.min(faded(amount), Math.round(unit.maxHp * T.SHIELD_CAP) - unit.shield, upTo === null ? Infinity : upTo - passing);
    if (gained <= 0) return;
    unit.shield += gained;
    unit.passing = passing + (upTo === null ? 0 : gained);
    unit.shieldFrom = source.uid;
    note(unit, { shield: gained });
  };

  /** Clears a debuff off a unit. What was laid in it comes out at once, one for each stack there was left (the friend). */
  const rinse = (unit, key) => {
    const { brood } = unit.status;
    delete unit.status[key];
    if (key === 'brood' && brood) later.push(() => hatch(brood.source, brood.amount));
  };
  /** The debuffs on a unit that a cleanse can clear. Not a stun: that it has to sit out. */
  const washable = (unit) => Object.keys(unit.status).filter((key) => !STATUSES[key].good && !STATUSES[key].lasting && key !== 'stun');

  /** The buffs that can be taken off a unit. */
  const strippable = (unit) => Object.keys(unit.status).filter((key) => STATUSES[key].good && !STATUSES[key].kept);

  /** What it brought along from an earlier fight has no `source` any more, and counts as its own. */
  const heal = (unit, amount, from) => {
    const source = from ?? unit;
    if (!here(unit) || unit.decoy || unit.fading) return;
    const gained = Math.min(faded(amount), unit.maxHp - unit.hp);
    const { mortal } = unit.status;
    if (gained <= 0) return;
    if (mortal) {
      // Once a squad is down nothing more goes off, so the last one up cannot fall to its own healing.
      if (over()) return;
      spend(unit, 'mortal');
      note(unit, { statuses: ['reopened'] });
      loseHp(unit, Math.round(T.MORTAL_WOUND * mortal.power), byUid.get(mortal.source));
      return;
    }
    unit.hp += gained;
    creditOf(source).stats.healing += gained;
    note(unit, { heal: gained });
  };

  /** Raises every stat by this share, for the rest of the fight. The health it gains it has at once. `status` is only what shows it. What is lost to rounding counts the next time, so many small ones add up. */
  const raise = (unit, share, status) => {
    // A Mortal Wound can turn the heal that came with this into the blow that ends it.
    if (!unit.alive && !unit.fading) return;
    unit.firstHp ??= unit.maxHp;
    const more = Math.round(unit.maxHp * share);
    unit.maxHp += more;
    unit.raisedHp = (unit.raisedHp ?? 0) + more;
    if (!unit.fading) unit.hp += more;
    unit.rest ??= { atk: 0, physDef: 0, affDef: 0, spc: 0 };
    for (const key of Object.keys(unit.rest)) {
      const exact = (unit[key] + unit.rest[key]) * (1 + share);
      unit[key] = Math.round(exact);
      unit.rest[key] = exact - unit[key];
    }
    unit.raises = { ...unit.raises, [status]: (unit.raises?.[status] ?? 0) + 1 };
    unit.raised = [...(unit.raised ?? []), [status, share]];
    inflict(unit, unit, { status });
  };

  /** So many levels higher for this fight, on top of all else it has. The health it gains it has at once. */
  const empower = (unit, by) => {
    const [was, is] = [unit.level, unit.level + by].map((level) => statsAt(unit.def_, level, unit.ace));
    const more = Math.round((unit.maxHp * is.hp) / was.hp) - unit.maxHp;
    Object.assign(unit, { level: unit.level + by, firstHp: is.hp, maxHp: unit.maxHp + more, hp: unit.hp + more, atk: Math.round((unit.atk * is.atk) / was.atk), might: is.might });
    inflict(unit, unit, { status: 'void', amount: by });
  };

  /** Takes back all that raised its stats. */
  const unraise = (unit) => {
    if (!unit.raised) return;
    const times = unit.raised.reduce((n, [, share]) => n * (1 + share), 1);
    unit.maxHp -= unit.raisedHp;
    for (const key of Object.keys(unit.rest)) unit[key] = Math.round((unit[key] + unit.rest[key]) / times);
    Object.assign(unit, { raised: undefined, raises: undefined, raisedHp: undefined, rest: undefined });
  };

  /** Lowers both defences by this share, for the rest of the fight. It is no debuff, so nothing keeps it off or takes it away. */
  const tear = (unit, share) => {
    if (!unit.alive || unit.decoy) return;
    for (const key of ['physDef', 'affDef']) unit[key] = Math.round(unit[key] * (1 - share));
    unit.status.torn = { amount: (unit.status.torn?.amount ?? 0) + 1 };
    note(unit, { statuses: ['torn'] });
  };

  /** A Healer's counters. The heal itself is shown as its own beat by payHearts. */
  const addHearts = (unit, count) => {
    const had = unit.status.heart?.amount ?? 0;
    unit.status.heart = { amount: Math.min(T.HEART_COUNTERS, had + count) };
    if (unit.status.heart.amount > had) fire(unit, 'onHeart', { battle });
  };
  /** The most hurt teammate and the Healer itself. On its own it is healed once, not twice. */
  const payHearts = (unit) => {
    /** Whoever `tends` somebody looks after that one, hurt or not. What it has no need for is a shield. */
    const tended = unit.alive && valueOf(unit, 'tends') ? standing(unit.side).find((ally) => ally.id === valueOf(unit, 'tends')) : null;
    if (!unit.alive || (unit.status.heart?.amount ?? 0) < T.HEART_COUNTERS || (!tended && nobodyHurt(unit.side))) return;
    const others = curable(unit.side).filter((ally) => ally !== unit);
    const patient = tended ?? (others.length ? best(others, (ally) => -share(ally)) : unit);
    delete unit.status.heart;
    const spare = tended ? flat(unit, unit.def_.hearts) - (tended.maxHp - tended.hp) : 0;
    for (const ally of new Set([patient, unit])) heal(ally, flat(unit, unit.def_.hearts), unit);
    if (spare > 0) shield(tended, spare, unit);
    beat('hearts', { actor: unit.uid, name: 'Heal Charges', target: patient.uid, cells: [...new Set([patient.cell, unit.cell])], cellSide: unit.side });
    settleFallen();
    if (unit.alive && !over()) fire(unit, 'onHearts', { patient, battle });
  };

  /** What a friend would give this unit: the buffs that do it the most good, and the debuffs it minds the least. */
  const treatsOf = (source, target) => (treats && source.side === target.side ? target.def_.treats : undefined);

  /* ── THE API PASSIVES SEE ──────────────────────────────────────── */

  const battle = {
    rng,
    alliesOf: (unit) => standing(unit.side),
    /** Its squad without minions, for whatever picks one of them. */
    petsOf: (unit) => pets(unit.side),
    foesOf: (unit) => standing(1 - unit.side),
    /** Anyone up in a cell, a decoy too. */
    at: (side, cell) => at(side, cell),
    /** Everyone up beside a unit, on its own side. */
    besideOf: (unit) => present(groundOf(unit)).filter((other) => areNear(other, unit)),
    /** Every cell it stands in. */
    cellsOf,
    freeCells,
    inflict,
    heal,
    shield,
    addHearts,
    addCharge: (unit, amount, { show = false } = {}) => {
      addCharge(unit, amount);
      if (show) note(unit, { statuses: ['charged'] });
    },
    flatDamage: (unit, amount, source) => loseHp(unit, amount, source),
    /** Damage thrown in by a passive, worked out like a hit of this power. */
    echo: (unit, target, power) => strike(unit, target, { type: unit.attackType, power, echo: true }),
    mark: (unit, word) => note(unit, { statuses: [word] }),
    /** How this hit is drawn, instead of the way its move usually is. */
    look: (unit, look) => note(unit, { look }),
    raise,
    /** Has any other pet of its squad been knocked out so far? */
    hasLost: (unit) => teams[unit.side].some((ally) => ally !== unit && isPet(ally) && ally.fell),
    /** It comes back when the next round starts, if the fight goes on. */
    layEgg: (unit) => { unit.egg = true; note(unit, { statuses: ['egg'] }); },
    /** Whether another one like this is up in its squad. */
    hasTwin: (unit) => present(unit.side).some((other) => other !== unit && other.id === unit.id),
    /** Takes back every stack that was lent to the enemies of a unit, and leaves the rest. */
    takeBack: (unit, status) => {
      for (const foe of standing(1 - unit.side)) {
        const held = foe.status[status];
        if (!lentOf(held)) continue;
        held.amount -= lentOf(held);
        held.lent = 0;
        if (held.amount > 0) continue;
        delete foe.status[status];
        note(foe, { statuses: ['refocused'] });
      }
    },
    /** Puts a unit that just got away at this share of its health. It is not a heal, so nothing changes it. */
    revive: (unit, portion) => { unit.hp = Math.max(1, Math.round(unit.maxHp * portion)); },
    /** Takes a status off a unit, whatever the amount. */
    clear: (unit, status) => { delete unit.status[status]; },
    /** Takes a status off everyone who has it from this unit. */
    clearFrom: (unit, status) => { for (const other of units) if (other.status[status]?.source === unit.uid) delete other.status[status]; },
    /** Clears every debuff off a unit, a stun too. */
    washAll: (unit) => { for (const key of [...washable(unit), 'stun']) rinse(unit, key); },
    /** Clears one debuff off a unit, at random, whatever its amount. */
    washOne: (unit) => {
      const key = unit.alive && rng.pick(washable(unit));
      if (!key) return;
      rinse(unit, key);
      note(unit, { statuses: ['cleansed'] });
    },
    /** Takes off every buff that can be taken. */
    strip: (unit) => {
      const stripped = strippable(unit);
      for (const key of stripped) delete unit.status[key];
      if (stripped.length) note(unit, { stripped });
    },
    /** Takes one buff that can be taken off a unit, at random. */
    stripOne: (unit) => {
      const key = rng.pick(strippable(unit));
      if (!key) return;
      delete unit.status[key];
      note(unit, { stripped: [key] });
    },
    /** This many different cells, at random. */
    cells: (count) => draw(CELLS, count),
    /** Puts minions in free cells of a unit's own squad, as many as there is room for. */
    summon: (unit, id, cells) => { for (const cell of cells) summon(id, unit.side, cell, unit); },
    /** Everything that hurts somebody every round does so once more right now, and can wear off by it. With `only` it is just that one. */
    tick: (unit, only = null) => { dotsOn(unit, [], only); },
    /** Lets an ally that has not had its turn yet take it as soon as this one is over. */
    hasten: (unit) => { encores.push({ unit, counts: true }); },
    flyBack: (unit) => flyBack(unit),
    /** Attacks of a creature that are not its turn's basic attack or its special (src/Redux). */
    breathe: (unit, move) => breathe(unit, move),
    lance: (unit, move) => lance(unit, move),
    /** Everybody on its side who is a Viralphage or has one in them, and its basic attack on one of them, which heals. */
    sickOf: (unit) => pets(unit.side).filter((ally) => ally !== unit && (ally.phage || ally.def_.host)),
    mendOne: (unit, ally) => mendOne(unit, ally),
    /** Whoever is in the cage comes out, and joins the other side. */
    recruit: (cage) => recruit(cage),
    /** Lays something between the squads that everyone has to cross for a melee attack. */
    layRoad,
    /** Sends an enemy back along its row, as far as there is room. */
    knockBack: (unit, target) => shove(unit, target, { shove: 'launch' }),
    /** Puts a unit in a free cell of its own grid. Whoever is wrapped up on the other side stays there, whatever it is that would move it. */
    move: (unit, cell) => { if (unit.away?.wrap) return; unit.cell = cell; note(unit, { statuses: ['moved'] }); wade(unit); },
    /** Runs this once the beat that is being made has been shown, if the fight still goes on. */
    after: (run) => { later.push(run); },
    /** Puddles in this many free cells of a side that have none yet: { kind, count, small, harm, stacks }. Shown as a beat of its own. */
    pour,
    wasDry: (side) => dry[side],
    round: () => round,
    /** Takes everything of this kind off a side, as if it had fallen apart. */
    vanish: (side, id) => { for (const one of teams[side]) if (one.alive && one.id === id) { Object.assign(one, { alive: false, hp: 0, status: {}, swept: true }); one.stats.fellIn = round; note(one, { ko: true }); } },
    /** Lays this many sea mines in free cells of the other grid. */
    sow: (unit, count, name) => sow(unit, count, name),
    /** Heals whoever drinks for this much. Half of what it has no need for goes to its most hurt ally, if it `spills`. */
    drink,
    /** How many kinds of debuffs a cleanse would clear off a unit, and the cleanse. */
    stainsOn: (unit) => washable(unit).length,
    cleanse: (unit) => {
      const keys = washable(unit);
      for (const key of keys) rinse(unit, key);
      if (keys.length) note(unit, { statuses: ['cleansed'] });
    },
    /** That many different random buffs, or debuffs, for a unit. With `liked` a farm pet gets one of its favourites (`treats` in data/pets.js) from its own side. */
    randomBuffs: (source, target, count, { liked = false } = {}) => {
      for (const status of draw((liked && treatsOf(source, target)?.buffs) || RANDOM_BUFFS, count)) {
        // Sweet Tooth only shows that every stat went up.
        if (status === 'sweet') raise(target, T.SWEET, status);
        else inflict(source, target, { status, amount: RANDOM_AMOUNT[status] ?? 1 });
      }
    },
    randomDebuffs: (source, target, count, { liked = false } = {}) => {
      for (const status of draw((liked && treatsOf(source, target)?.debuffs) || RANDOM_DEBUFFS, count)) inflict(source, target, { status, amount: RANDOM_AMOUNT[status] ?? 1 });
    },
    /** A passive going off: run it, then show it as its own beat. Lightning is shown even when it strikes nobody, and so is what is `always`. `from` is somebody it is taken from. `turn` when that is all its unit does with its turn. Unless it `settles`, whoever it knocks out waits for the next one. */
    effect: (unit, name, run, cells, side, { quick = false, bolts = false, always = false, turn = false, from = null, settles = true } = {}) => {
      run();
      if (hits.length || bolts || always || !record) beat('effect', { actor: unit.uid, name, cells, cellSide: side, quick, ...(turn && { turn }), ...(from && { from: from.uid }), ...(bolts && { bolts: cells }) });
      if (settles) settleFallen();
    },
  };

  /**
   * Runs knockout passives. They can knock out more units, so this loops. Once a
   * squad is down the fight is over and nothing else goes off, so both can never fall.
   */
  function settleFallen() {
    sinkAlone();
    while (saved.length) {
      const unit = saved.shift();
      if (unit.alive && !over()) fire(unit, 'onSaved', { battle });
    }
    while (lifted.length) {
      const unit = lifted.shift();
      if (!over()) battle.effect(unit, 'Banner of the Fallen Hero', () => note(unit, { statuses: ['bannered'] }), [unit.cell], unit.side, { always: true, settles: false });
    }
    while (fallen.length) {
      const { unit, had, killer } = fallen.shift();
      // Whoever it had pulled over goes back, and what was laid in it hatches.
      if (pulled.some((one) => one.away?.by === unit)) later.push(() => unwrap(unit));
      if (had.brood?.amount > 0) later.push(() => hatch(had.brood.source, had.brood.amount));
      // Also when that was the end of the fight.
      if (valueOf(unit, 'onGone')) battle.effect(unit, 'Falls apart', () => fire(unit, 'onGone', { killer, battle }), killer ? [killer.cell] : [], killer?.side ?? unit.side, { quick: true });
      if (!over()) {
        const heir = unit.def_.role === ROLE.SUPPORT && unit.charge >= 1 && best(pets(unit.side).filter(canCharge), (ally) => -ally.charge);
        if (heir) battle.effect(unit, 'Charge passed on', () => battle.addCharge(heir, unit.charge, { show: true }), [heir.cell], unit.side);
        fire(unit, 'onKO', { killer, had, battle });
      }
      if (isPet(unit)) for (const other of units) if (here(other) && !over()) fire(other, 'onAnyKO', { fallen: unit, battle });
      if (emblems && !unit.decoy) for (const side of [0, 1]) {
        const { feasts } = flagOf(side) ?? {};
        const one = feasts && !over() && standing(side).find((ally) => ally.id === feasts.id && ally !== unit);
        if (one) battle.effect(one, unitDef(feasts.id).name, () => raise(one, feasts.share, feasts.status), [one.cell], side, { quick: true, settles: false });
      }
    }
    // Nobody waits in Perdition while there is nobody else of its squad on the board.
    for (const side of [0, 1]) if (!pets(side).length && !over()) for (const unit of teams[side]) if (unit.away && !cellless(unit)) comeBack(unit);
    // And nobody stays wrapped up in mist, or there would be nobody left to fight.
    for (const one of pulled) if (one.away?.until && !over() && !pets(one.side).length) unwrap(one.away.by);
    while (later.length && !over()) later.shift()();
  }

  /* ── PUDDLES, AND WHO IS UNDER THEM ────────────────────────────── */

  function pour(unit, name, side, { kind, count = 1, small = false, harm = T.PUDDLE, stacks = [1, 2, 3], cells: only = null, from = null }) {
    const dryCells = freeCells(side).filter((cell) => !puddles.some((one) => one.side === side && one.cell === cell));
    const cells = only ? only.filter((cell) => dryCells.includes(cell)) : draw(dryCells, count);
    if (!cells.length) return;
    battle.effect(unit, name, () => { for (const cell of cells) puddles.push({ side, cell, kind, ...(small ? { small, for: unit.id } : { harm: flat(unit, harm), stacks }) }); }, cells, side, { always: true, from });
  }

  /** Up in the air where it stands, so nothing that lies on the ground gets to it. */
  const floats = (unit) => Boolean(valueOf(unit, 'floats')?.({ self: unit }));
  /** Whoever stands on the ground in a cell. */
  const treads = (side, cell) => { const one = at(side, cell); return one && !floats(one) ? one : null; };

  /** Whoever moves into a puddle uses it up. */
  function wade(unit) {
    // Its roots stay where they were (Corpse Plant).
    if (unit.memo.rooted && unit.memo.rooted !== unit.cell) { delete unit.memo.rooted; delete unit.status.ingrain; }
    if (floats(unit)) return;
    if (unit.away?.wrap) return;
    const mine = mines.find(({ side, cell }) => side === unit.side && standsIn(unit, cell));
    // It goes off once everyone has seen who came by.
    if (mine && unit.alive) later.push(() => blow([mine]));
    const under = puddles.find(({ side, cell }) => side === unit.side && standsIn(unit, cell));
    if (!under || !unit.alive || unit.decoy) return;
    puddles = puddles.filter((one) => one !== under);
    if (under.small) { if (unit.id === under.for) fire(unit, 'onPuddle', { battle }); return; }
    note(unit, { statuses: ['waded'] });
    loseHp(unit, under.harm, null);
    inflict(NATURE[unit.side], unit, { status: under.kind, amount: under.stacks });
    // Somebody large can stand in two of them.
    if (unit.def_.spans && unit.alive) wade(unit);
  }

  /* ── SEA MINES ─────────────────────────────────────────────────── */

  /** Free cells of a side where nothing waits for whoever comes down there. */
  const safeCells = (side, among) => freeCells(side, among).filter((cell) => ![...mines, ...puddles.filter(({ small }) => !small)].some((one) => one.side === side && one.cell === cell));

  function sow(unit, count, name) {
    const side = 1 - unit.side;
    // Never more of his own out there than this, however many he would lay (the owner).
    const left = T.MOST_MINES - mines.filter((mine) => mine.side === side && mine.unit === unit).length;
    const cells = draw(freeCells(side).filter((cell) => !mines.some((mine) => mine.side === side && mine.cell === cell)), Math.min(count, left));
    if (cells.length) battle.effect(unit, name, () => { for (const cell of cells) mines.push({ id: (laid += 1), side, cell, unit }); }, cells, side, { always: true });
  }

  /** Everyone on the ground next to where a mine goes off. */
  const besideMine = (side, cell) => present(side).filter((foe) => cellsOf(foe).some((one) => areAdjacent(one, cell)) && !standsIn(foe, cell) && !floats(foe));

  /** These go off under whoever is in their cell, and whoever stands next to it takes a share. One that nobody stands on any more stays where it is. */
  function blow(list) {
    const live = list.filter((mine) => mines.includes(mine) && treads(mine.side, mine.cell));
    if (!live.length) return;
    const [{ unit, side }] = live;
    mines = mines.filter((mine) => !live.includes(mine));
    const caught = live.flatMap((mine) => [{ mine, foe: at(side, mine.cell), power: T.SEA_MINE }, ...besideMine(side, mine.cell).map((foe) => ({ mine, foe, power: T.SEA_MINE * T.SEA_SPLASH }))]);
    battle.effect(unit, 'Sea Mine', () => { for (const { mine, foe, power } of caught) if (foe.alive) battle.echo(mine.unit, foe, power); }, [...new Set(live.map(({ cell }) => cell))], side, { always: true });
  }

  /** Where a tide that runs this way takes every mine, until it is up against somebody, another mine or the edge: { ends, striking }, the cell of each and those that go off. */
  const driftOf = (side, { row, depth }) => {
    const along = ({ cell }) => rowOf(cell) * row + depthOf(cell) * depth;
    const adrift = mines.filter((mine) => mine.side === side).sort((a, b) => along(b) - along(a));
    const ends = new Map(adrift.map((mine) => [mine, mine.cell]));
    const striking = [];
    for (const mine of adrift) {
      let to = cellAt(rowOf(mine.cell) + row, depthOf(mine.cell) + depth);
      while (to && !striking.includes(mine) && !adrift.some((other) => ends.get(other) === to && !striking.includes(other))) {
        ends.set(mine, to);
        if (treads(side, to)) striking.push(mine);
        to = cellAt(rowOf(to) + row, depthOf(to) + depth);
      }
    }
    return { ends, striking };
  };
  /** The way that makes the most of the mines: one for each that goes off, and its share for everyone next to that. A tie is drawn. */
  const wisestFlow = (side) => best(FLOWS, (flow) => { const { ends, striking } = driftOf(side, flow); return striking.reduce((n, mine) => n + 1 + T.SEA_SPLASH * besideMine(side, ends.get(mine)).length, 0); });
  /** The tide takes the mines along, and leaves new ones behind for those that went off. */
  const runTide = (unit, side, flow) => {
    const { ends, striking } = driftOf(side, flow);
    for (const [mine, cell] of ends) mine.cell = cell;
    if (ends.size) battle.effect(unit, 'Carried by the tide', () => {}, [...ends.values()], side, { always: true });
    if (striking.length && !over()) blow(striking);
    if (unit.alive && !over()) sow(unit, T.TIDE_MINES, 'More mines');
  };

  /** What somebody drinks heals it. With `spills`, half of what it cannot use goes to whoever of its squad needs it most (the friend). */
  function drink(unit, amount, { spills = false } = {}) {
    const own = here(unit) ? Math.min(amount, unit.maxHp - unit.hp) : 0;
    if (own > 0) heal(unit, Math.round(own), unit);
    const rest = Math.round(amount - own);
    if (!spills || rest <= 0) return;
    const hurt = curable(unit.side).filter((ally) => ally !== unit && ally.hp < ally.maxHp);
    if (hurt.length) heal(best(hurt, (ally) => -share(ally)), Math.max(1, Math.round(rest * T.SPILLS)), unit);
  }

  /** Drags a random enemy down along with itself. Neither is on the board until the end of the next round. */
  const dragUnder = (unit, move) => {
    const prey = rng.pick(standing(1 - unit.side));
    const shot = { actor: unit.uid, target: prey.uid, move, special: true, cells: [prey.cell], cellSide: prey.side };
    beat('windup', shot);
    unit.away = { mire: true, prey, move, until: round + 1 };
    prey.away = { mire: true, by: unit, until: round + 1 };
    for (const one of [unit, prey]) note(one, { statuses: ['dragged'] });
    beat('impact', shot);
    settleFallen();
  };

  /** Both are back, or the one of them that is left. */
  function surface(unit) {
    const { prey, move } = unit.away;
    unit.away = null;
    prey.away = null;
    battle.effect(unit, 'Out of the swamp', () => {
      for (const one of [unit, prey]) if (one.alive) note(one, { statuses: ['surfaced'] });
      if (!prey.alive) return;
      if (unit.alive) battle.echo(unit, prey, move.power);
      if (!prey.alive) return;
      inflict(unit, prey, { status: 'poison', amount: move.venom });
      if (unit.alive) heal(unit, flat(unit, (prey.status.poison?.amount ?? 0) * move.feeds.heal), unit);
    }, [prey.cell], prey.side, { always: true });
  }

  /**
   * With nobody of its side left on the board, whoever is down there does not come up again, and the fight is won. Its prey gets out of it, and is never knocked out by
   * that: a hero loses a share of its full health, and a pet has 1 left (the owner, 31 December 2026).
   */
  function sinkAlone() {
    if (over()) return;
    for (const side of [0, 1]) {
      const left = teams[side].filter((u) => u.alive && isPet(u) && !cellless(u));
      if (!left.length || !left.every((u) => u.away?.prey)) continue;
      const caught = left.map((u) => u.away.prey);
      emptied = side;
      for (const one of left.flatMap((u) => (u.phage ? [u, u.phage] : [u]))) {
        Object.assign(one, { away: null, alive: false, hp: 0, shield: 0, status: {}, fell: true });
        one.stats.fellIn = round;
        note(one, { statuses: ['sunk'] });
      }
      for (const one of caught) {
        one.away = null;
        if (!one.alive) continue;
        const kept = one.def_.hero ? Math.max(1, one.hp - Math.round(one.maxHp * T.MIRE_TOLL)) : 1;
        const lost = Math.max(0, one.hp - kept);
        one.hp -= lost;
        one.stats.taken += lost;
        note(one, { damage: lost, statuses: ['surfaced'] });
      }
      beat('effect', { actor: left[0].uid, name: 'Gone for good', cells: caught.map((u) => u.cell), cellSide: 1 - side });
      return;
    }
  }

  /** Back from Perdition, on fire, and so is whoever stands next to it. */
  function comeBack(unit) {
    if (unit.away.mire) { surface(unit.away.by ?? unit); return; }
    const { by, burn, power } = unit.away;
    unit.away = null;
    battle.effect(by, 'Back from Perdition', () => {
      note(unit, { statuses: ['returned_burning'] });
      inflict(by, unit, { status: 'burn', amount: burn });
      for (const other of battle.besideOf(unit)) {
        battle.echo(by, other, power);
        inflict(by, other, { status: 'burn' });
      }
    }, [unit.cell], unit.side);
  }

  /** Everyone knocked out while the fight never ends gets up for one last turn, and goes down for good after it. */
  const lastTurns = () => {
    while (leaving.length && !over()) {
      const { unit, killer, again, name } = leaving.shift();
      const place = { actor: unit.uid, cells: [unit.cell], cellSide: unit.side };
      unit.alive = true;
      beat('effect', { ...place, name, rises: true });
      for (let i = 0; i < again; i += 1) { act(unit); if (over()) return; }
      knockOut(unit, killer);
      beat('effect', { ...place, cells: [unit.cell], name: 'Down for good' });
      settleFallen();
    }
  };

  /* ── CHOOSING TARGETS ──────────────────────────────────────────── */

  const share = (unit) => unit.hp / unit.maxHp;

  /** This many different items from a list, in a random order. */
  const draw = (list, count) => {
    const pool = [...list];
    return Array.from({ length: Math.min(count, pool.length) }, () => pool.splice(Math.floor(rng.float() * pool.length), 1)[0]);
  };

  /** Whoever scores most, a tie drawn. Undefined for nobody. */
  const best = (list, score) => {
    const top = Math.max(...list.map(score));
    return rng.pick(list.filter((item) => score(item) === top));
  };

  /**
   * How likely each of these is to be picked: { odds, all }, with a share of `all` for each. A Tank takes half the chance of every ally beside it that could be
   * picked too, shared if there are two Tanks. So next to one ally it is 75 to 25. Some Tanks `draw`
   * more than that, and the one that draws the most says how much an ally loses. `weigh` says how much
   * likelier each is than the others to begin with. Someone who `lures` a `single` move is likelier still, and no Tank covers it.
   */
  const oddsAmong = (pool, weigh = () => 1, single = false) => {
    const tanks = pool.filter((foe) => isTank(foe.def_.role));
    const lureOf = (foe) => (single ? valueOf(foe, 'lures') ?? 1 : 1);
    const first = new Map(pool.map((foe) => [foe, weigh(foe) * lureOf(foe) * (foe.status.stealth ? T.STEALTH_DRAWS : 1)]));
    const odds = new Map(first);
    for (const foe of pool) {
      const beside = tanks.includes(foe) || lureOf(foe) > 1 ? [] : tanks.filter((tank) => areNear(tank, foe));
      if (!beside.length) continue;
      const pull = beside.map((tank) => T.TANK_SHARE * (valueOf(tank, 'draws') ?? 1));
      const lost = Math.min(1, Math.max(...pull)) * first.get(foe);
      const all = pull.reduce((n, each) => n + each, 0);
      odds.set(foe, first.get(foe) - lost);
      beside.forEach((tank, i) => odds.set(tank, odds.get(tank) + (lost * pull[i]) / all));
    }
    return { odds, all: pool.reduce((n, foe) => n + first.get(foe), 0) };
  };
  const drawBy = ({ odds, all }) => {
    const pool = [...odds.keys()];
    let left = rng.float() * all;
    return pool.find((foe) => (left -= odds.get(foe)) < 0) ?? pool.at(-1);
  };
  /** What makes a move `lean` towards some of those it could pick, without ruling out the others. */
  const LEANS = { hurt: (foe) => 1 + T.LEAN_HURT * (1 - share(foe)) };

  const at = (side, cell) => teams[side].find((u) => here(u) && standsIn(u, cell)) ?? captivesOn(side).find((u) => u.cell === cell);
  const allyBehind = (unit) => { const cell = cellBehind(unit.cell); return cell && at(unit.side, cell); };

  /** Decoys, minions, Brambles and whatever else falls over at a touch. */
  const distracts = (foe) => !isPet(foe) || Boolean(foe.def_.distracts) || foe.maxHp <= 1;
  /** What each `pick` looks for. Whoever scores most is picked, and a tie is drawn. */
  const PICKS = {
    healthiest: (foe) => foe.hp,
    strongest: (foe) => foe.atk,
    /** The least health, but nobody falls for whoever only stands in the way, unless there is nobody else. */
    weakest: (foe) => -foe.hp - (distracts(foe) ? 1e6 : 0),
    widest: (foe, move, taken) => shapeCells(move.shape, foe.cell, { occupied: taken }).filter((c) => taken.has(c)).length,
    paralysed: (foe) => (foe.status.paralyzed ? 1 : 0),
    counted: (foe) => foe.status.counter?.amount ?? 0,
    toxic: (foe) => foe.status.toxic?.amount ?? 0,
    stunned: (foe) => (foe.status.stun ? 1 : 0),
    /** Damaged this round, and then the lowest share of health. */
    hurt: (foe) => (foe.hurt ? 2 - share(foe) : 0),
    lone: (foe) => (battle.besideOf(foe).length ? 0 : 1),
    backed: (foe) => (allyBehind(foe) ? 1 : 0),
    backline: (foe) => (depthOf(foe.cell) === 0 ? 1 : 0),
    accompanied: (foe) => (battle.besideOf(foe).some((other) => !other.decoy) ? 1 : 0),
    forward: (foe) => (depthOf(foe.cell) === 0 ? 0 : 1),
    /** Whoever hurt it most this round (Clapback). */
    grudge: (foe, move, taken, unit) => unit.memo.grudges?.[foe.uid] ?? 0,
    /** Marked for the one blade that is sharp. */
    honed: (foe, move, taken, unit) => (['slice', 'dice'].some((blade) => unit.status[`keen_${blade}`] && foe.status[blade]) ? 1 : 0),
  };

  /** Everyone a move of this unit can pick, and how likely each of them is. */
  const prospects = (unit, move) => {
    const taken = occupied(1 - unit.side);
    // Whoever is wrapped up over there and has a last turn does not stand in its own way.
    if (unit.away?.wrap) taken.delete(unit.cell);
    // A shape that is fixed on the board lands on whoever stands in it.
    const there = SHAPES[move.shape].fixed ? shapeCells(move.shape) : CELLS;
    const legal = [...present(1 - unit.side), ...captivesOn(1 - unit.side)].filter((foe) => foe !== unit && cellsOf(foe).some((cell) => there.includes(cell) && canReach(move.reachAs ?? move.attack, cell, taken)));
    // With somebody hidden among decoys nobody knows which one to look for.
    const score = legal.some((foe) => foe.status.masked) ? null : PICKS[move.pick];
    const single = move.shape === 'single';
    if (!score) return oddsAmong(legal, LEANS[move.lean], single);
    const scores = legal.map((foe) => score(foe, move, taken, unit));
    return oddsAmong(legal.filter((_, i) => scores[i] === Math.max(...scores)), LEANS[move.lean], single);
  };
  /** Whoever somebody has pulled over takes every blow that is meant for that one. */
  const inFrontOf = (foe) => (pulled.length && foe ? captivesOn(foe.side).find((one) => one.away.by === foe) ?? foe : foe);
  /** But nobody hits itself on a last turn over there. */
  const pickEnemy = (unit, move) => { const foe = goFor(unit, move); const cover = inFrontOf(foe); return cover === unit ? foe : cover; };
  const goFor = (unit, move) => {
    const foes = standing(1 - unit.side);
    // What is inside of it only goes for the weakest, whoever is in the way.
    if (move.basic && hostOf(unit)?.hunts && foes.length) return foes.some((foe) => foe.status.masked) ? rng.pick(present(1 - unit.side)) : best(foes, (foe) => -foe.hp);
    if (move.pick === 'anyone' && foes.some((foe) => foe.status.masked)) return rng.pick(present(1 - unit.side));
    // Anyone at all, and no Tank changes that.
    if (move.pick === 'anyone' && standing(1 - unit.side).length) return rng.pick(standing(1 - unit.side));
    return drawBy(prospects(unit, move));
  };
  /** How much a unit would draw to itself from this cell: the chance of every enemy that its basic attack picks it, added up. */
  const aggroFrom = (unit, cell) => {
    const own = unit.cell;
    unit.cell = cell;
    const sum = standing(1 - unit.side).filter((foe) => foe.def_.attack.pick !== 'anyone').reduce((n, foe) => { const { odds, all } = prospects(foe, foe.def_.attack); return n + (odds.get(unit) ?? 0) / (all || 1); }, 0);
    unit.cell = own;
    // Two ways to the same number can differ in the last digit.
    return Math.round(sum * 1e6);
  };

  /** The cell straight behind this one as seen from the other, or null past the edge. */
  const beyond = (from, cell) => cellAt(2 * rowOf(cell) - rowOf(from), 2 * depthOf(cell) - depthOf(from));
  /** A free cell for a special that lands on one: any of them, or one with the most enemies round it. */
  const gapFor = (side, { gap, rams }, onto, unit) => {
    const free = freeCells(side, rams && onto ? adjacentCells(onto.cell) : CELLS);
    // Whoever rams looks for the most enemies too. Of cells with as many it is not the one it came down in last, so that it bounces around, then the
    // one that has the most of them run into something or somebody, and then not the one before that.
    if (rams) {
      const [last, earlier] = unit.landed ?? [];
      return best(free, (cell) => standing(side).filter((foe) => areAdjacent(foe.cell, cell)).reduce((n, foe) => { const past = beyond(cell, foe.cell); return n + 1000 + 10 * (past ? 2 * Number(Boolean(at(side, past))) : 1); }, 0) - (cell === last ? 500 : cell === earlier ? 1 : 0));
    }
    return gap === 'widest' ? best(free, (cell) => standing(side).filter((foe) => areAdjacent(foe.cell, cell)).length) : rng.pick(free);
  };

  /** Where a leaping attack goes: [{ foe, share }]. Each jump is weaker, and prefers someone it has not hit. */
  const leapFrom = (target, { chances, keep }) => {
    const path = [{ foe: target, share: 1 }];
    while (path.length <= MOST_LEAPS) {
      const last = path.at(-1);
      const others = present(target.side).filter((foe) => foe !== last.foe);
      if (!others.length || rng.float() >= chances[Math.min(path.length, chances.length) - 1]) break;
      const fresh = others.filter((foe) => !path.some((stop) => stop.foe === foe));
      path.push({ foe: rng.pick(fresh.length ? fresh : others), share: last.share * keep });
    }
    return path;
  };

  /**
   * The cell someone ends up in when it is knocked away from whoever hit it: one step along the line between the two, over both grids as if they
   * were one, or as much of that step as there is room for. Null when there is none.
   */
  const awayFrom = (unit, target) => {
    const from = unit.out ? { side: target.side, cell: unit.out } : unit;
    const [x, y] = [stepOf(target.side, target.cell) - stepOf(from.side, from.cell), rowOf(target.cell) - rowOf(from.cell)];
    const [across, down] = [Math.abs(x) * COMPASS < Math.abs(y) ? 0 : Math.sign(x), Math.abs(y) * COMPASS < Math.abs(x) ? 0 : Math.sign(y)];
    const step = (dx, dy) => (dx || dy ? cellAt(rowOf(target.cell) + dy, depthOf(target.cell) + (target.side === 0 ? dx : -dx)) : null);
    return [step(across, down), step(across, 0), step(0, down)].find((cell) => cell && fits(target, cell)) ?? null;
  };

  /**
   * Moves whoever was hit, after the hit. 'vector' knocks it a step away from whoever hit it (awayFrom). 'swap' trades places with an ally beside it, the one
   * behind it first. 'drag' takes it to a free cell beside it, and 'back' to one in its backline. 'launch' sends
   * it back along its row as far as it goes. If it ends up against someone, that one is hit with `crash` power and stunned, or only hit when the move is `soft`.
   * That one flies even when the blow knocked it out, and has its last turn where it lands. 'gust' picks any cell next to it, and when
   * someone stands there nobody moves: both are hit with `bump` power and gain 1 Stun Counter.
   */
  const shove = (unit, target, { shove: how, crash, soft, bump }) => {
    // Whoever is wrapped up stays where it is held, also when that blow was the end of it.
    if (!(here(target) || (how === 'launch' && target.fading && !target.away?.wrap)) || target.decoy || over()) return;
    if (valueOf(target, 'immovable') || (target.def_.spans && how !== 'vector')) return;
    const { side, cell } = target;
    const go = (name, to, run) => battle.effect(unit, name, run, to, side, { quick: true });
    if (how === 'launch') {
      let to = cell;
      while (cellBehind(to) && freeCells(side, [cellBehind(to)]).length) to = cellBehind(to);
      if (to !== cell) battle.effect(unit, 'Sent flying', () => battle.move(target, to), [to], side);
      const other = target.cell === to && cellBehind(to) && at(side, cellBehind(to));
      if (other && crash && !over()) battle.effect(unit, 'Knocked into', () => { battle.echo(unit, other, crash); if (!soft) inflict(unit, other, { status: 'stun' }); }, [other.cell, to], side);
      return;
    }
    if (how === 'vector') {
      const to = awayFrom(unit, target);
      if (to) go('Knocked back', [to], () => battle.move(target, to));
      return;
    }
    if (how === 'swap') {
      const other = allyBehind(target) ?? rng.pick(battle.besideOf(target));
      if (other && !isFast(other)) go('Swapped places', [cell, other.cell], () => { battle.move(target, other.cell); battle.move(other, cell); });
      return;
    }
    if (how === 'gust') {
      // Not a cell that is kept for somebody who is away, or waiting for a last turn.
      const to = rng.pick(adjacentCells(cell).filter((c) => at(side, c) || freeCells(side, [c]).length));
      const other = to && at(side, to);
      if (other) battle.effect(unit, 'Blown into', () => { for (const foe of [target, other]) { battle.echo(unit, foe, bump); inflict(unit, foe, { status: 'counter' }); } }, [to, cell], side);
      else if (to) go('Blown away', [to], () => battle.move(target, to));
      return;
    }
    if (how === 'back' && depthOf(cell) === 0) return;
    const free = freeCells(side, how === 'back' ? CELLS.filter((c) => depthOf(c) === 0) : adjacentCells(cell));
    if (!free.length) return;
    const to = rng.pick(free);
    go(how === 'back' ? 'Carried to the backline' : 'Dragged away', [to], () => battle.move(target, to));
  };

  /**
   * Puts everyone in a squad in another cell than the one they stood in, at random. Whoever is too quick for an area stays
   * put, and so does the last one of a squad with no free cell left. Nobody comes down where somebody was knocked out just now: that cell can mean something.
   */
  const scatter = (unit, side) => {
    const caught = present(side).filter((foe) => !valueOf(foe, 'sidesteps') && !isFast(foe));
    const open = [...freeCells(side).filter((cell) => !fallen.some(({ unit: gone }) => gone.side === side && gone.cell === cell)), ...caught.map((foe) => foe.cell)];
    if (open.length < 2 || !caught.length || over()) return;
    let cells;
    do cells = draw(open, caught.length); while (caught.some((foe, i) => foe.cell === cells[i]));
    battle.effect(unit, 'Spat out', () => caught.forEach((foe, i) => battle.move(foe, cells[i])), cells, side);
  };

  /** Everyone it has just rammed is knocked away from it. Whoever has no room runs into the edge, or into whoever is in the way, and all of those are hit with `slam` power. */
  const throwAside = (unit, struck, slam) => {
    const side = 1 - unit.side;
    const cells = [];
    const stuck = [];
    if (!unit.alive || over()) return;
    battle.effect(unit, 'Thrown aside', () => {
      for (const foe of struck.filter((one) => here(one) && !one.decoy && !valueOf(one, 'immovable'))) {
        const to = awayFrom(unit, foe);
        if (to) { battle.move(foe, to); cells.push(to); }
        else if (areAdjacent(foe.cell, unit.out)) stuck.push(foe);
      }
    }, cells, side);
    if (!slam || !unit.alive || over()) return;
    // A cell that is kept for somebody who is away is neither the edge nor somebody.
    const crashes = stuck.filter((foe) => foe.alive).flatMap((foe) => { const past = beyond(unit.out, foe.cell); const other = past && at(side, past); return past && !other ? [] : [foe, ...(other ? [other] : [])]; });
    if (crashes.length) battle.effect(unit, 'Collision', () => { for (const foe of crashes) if (foe.alive) battle.echo(unit, foe, slam); }, crashes.map((foe) => foe.cell), side);
  };
  /**
   * After it has rammed them it goes back to its own side, to the free cell where the enemies are most likely to go for it. Of several like that it
   * takes the one in front of the ally with the least health, and otherwise its own.
   */
  const comeHome = (unit) => {
    unit.out = null;
    if (!unit.alive) return;
    const room = [unit.cell, ...safeCells(unit.side)];
    const aggro = room.map((cell) => aggroFrom(unit, cell));
    const most = room.filter((_, i) => aggro[i] === Math.max(...aggro));
    const spots = pets(unit.side).filter((ally) => ally !== unit).map((ally) => ({ ally, cell: cellAt(rowOf(ally.cell), depthOf(ally.cell) + 1) })).filter(({ cell }) => cell && most.includes(cell));
    const to = spots.length ? best(spots, ({ ally }) => -ally.hp).cell : most.includes(unit.cell) ? unit.cell : rng.pick(most);
    battle.effect(unit, 'Back to her place', () => { unit.cell = to; note(unit, { statuses: ['moved'] }); }, [to], unit.side, { always: true });
  };

  /* ── ACTIONS ───────────────────────────────────────────────────── */

  /** A decoy or a minion joins a squad, in this cell. A minion has an `owner`, whose level it is, and still takes its turn this round. */
  const summon = (id, side, cell, owner = null, level = owner?.level) => {
    const count = teams[side].filter((u) => u.id === id).length;
    const made = createUnit({ id, cell, owner, level }, side);
    if (owner?.boss?.calls) made.mighty = owner.boss.calls;
    const unit = { ...made, uid: `${side === 0 ? 'a' : 'b'}-${id}-${count + 1}`, acted: made.decoy };
    teams[side].push(unit);
    units.push(unit);
    byUid.set(unit.uid, unit);
    note(unit, { statuses: [unit.minion ? 'joined' : 'summoned'] });
    if (mines.some((mine) => mine.side === side && mine.cell === cell)) wade(unit);
    return unit;
  };

  /** Lays a curse on the enemy with the most Attack that does not have it yet. No damage. */
  const curse = (unit, move, special) => {
    const target = best(standing(1 - unit.side).filter((foe) => canCurse(foe, move)), (foe) => foe.atk);
    const shot = { actor: unit.uid, target: target.uid, move, special, cells: [target.cell], cellSide: target.side };
    beat('windup', shot);
    for (const effect of move.inflict) inflict(unit, target, effect);
    beat('impact', shot);
  };

  /** Whoever a support special picks, in the order it reaches them. Everyone else in its shape comes along. */
  const chosenBy = (unit, move) => {
    const mates = pets(unit.side).filter((ally) => ally !== unit);
    if (move.aim === 'mostHurt') return [best(curable(unit.side), (ally) => -share(ally))];
    if (move.aim === 'owner') return [unit.owner];
    if (move.aim === 'mate') return [rng.pick(mates)];
    if (move.aim !== 'two') return [unit];
    // One ally, and then someone else, which can be itself. On its own that is only itself.
    const first = mates.length ? rng.pick(mates) : unit;
    const rest = pets(unit.side).filter((ally) => ally !== first);
    return rest.length ? [first, rng.pick(rest)] : [first];
  };

  const support = (unit, move, special) => {
    const side = unit.side;
    const chosen = chosenBy(unit, move);
    const [target] = chosen;
    const cells = move.summon ? [rng.pick(freeCells(side))] : chosen.length > 1 ? chosen.map((ally) => ally.cell) : shapeCells(move.shape, target.cell, { occupied: occupied(side), rng });
    beat('windup', { actor: unit.uid, target: target.uid, move, special, cells, cellSide: side });
    if (move.summon) {
      summon(move.summon, side, cells[0]);
      beat('impact', { actor: unit.uid, target: target.uid, move, special, cells, cellSide: side });
      // It can have come down on a mine.
      if (later.length) settleFallen();
      return;
    }
    if (move.road) {
      // Laid again before it is gone, it only lasts longer.
      layRoad(unit, { name: move.name, left: move.road.rounds, ...move.road });
      beat('impact', { actor: unit.uid, target: target.uid, move, special, cells, cellSide: side });
      return;
    }
    for (const cell of cells) {
      const ally = at(side, cell);
      if (!ally || ally.decoy) continue;
      let washed = [];
      if (move.cleanse) {
        washed = washable(ally);
        for (const status of washed) rinse(ally, status);
        note(ally, { statuses: ['cleansed'] });
      }
      if (move.heal && (ally === target || !move.healsOne)) {
        const { heal: least, each } = move.beside ?? {};
        heal(ally, flat(unit, ally === target || !move.beside ? move.heal : least + each * washed.length), unit);
      }
      if (move.knights) {
        // The more it is hurt, the more it gets back.
        const { heal: least, hurt } = move.knights;
        const back = flat(unit, least + (hurt - least) * (1 - share(ally)));
        raise(ally, T.KNIGHTED, 'knighted');
        heal(ally, back, unit);
      }
      if (move.fills) { addCharge(ally, T.CHARGE_MAX); note(ally, { statuses: ['charged'] }); }
      if (move.shield) shield(ally, flat(unit, move.shield), unit);
      // What the user gains itself is instead of what it gives.
      if (ally !== unit || !move.gain) for (const effect of move.give ?? []) inflict(unit, ally, effect);
    }
    for (const effect of move.gain ?? []) inflict(unit, unit, effect);
    beat('impact', { actor: unit.uid, target: target.uid, move, special, cells, cellSide: side });
    // Healing opens a Mortal Wound, which can be the end of someone.
    settleFallen();
  };

  /** Back to a free cell of its own backline when it is not there: the one in its own row, or else the nearest. */
  const flyBack = (unit) => {
    if (depthOf(unit.cell) === 0) return;
    const free = freeCells(unit.side, CELLS.filter((cell) => depthOf(cell) === 0));
    if (!free.length) return;
    const to = best(free, (cell) => -Math.abs(rowOf(cell) - rowOf(unit.cell)));
    battle.effect(unit, 'Takes to the air', () => battle.move(unit, to), [to], unit.side);
  };

  /** Calls up a storm over the enemy, or feeds the one that is still there: then it strikes everywhere. */
  const brew = (unit, move, special) => {
    const shot = { actor: unit.uid, target: unit.uid, move, special, cells: CELLS, cellSide: 1 - unit.side };
    beat('windup', shot);
    const raging = storms.find((storm) => storm.unit === unit);
    if (raging) Object.assign(raging, { left: move.storm.rounds, full: true });
    else storms.push({ unit, move, left: move.storm.rounds, full: false });
    if (move.storm.blood) {
      // It comes down on everyone at once, before it settles in.
      const before = unit.stats.damage;
      for (const foe of present(1 - unit.side)) if (unit.alive && foe.alive) strike(unit, foe, { ...move, power: move.storm.burst });
      drink(unit, (unit.stats.damage - before) * move.storm.blood, { spills: true });
    }
    beat('impact', shot);
    if (move.storm.blood) settleFallen();
    if (move.storm.retreats && unit.alive && !over()) flyBack(unit);
  };

  /** A rain of blood falls on every enemy, and a lance of it on one of them, or on each when it is full. Whoever called it drinks a share. */
  const bleedOn = (storm) => {
    const { unit, move, full } = storm;
    const { rain, lance, blood } = move.storm;
    const side = 1 - unit.side;
    const main = rng.pick(standing(side));
    if (!main) return;
    const lanced = full ? present(side) : [main];
    const cells = lanced.map((foe) => foe.cell);
    const before = unit.stats.damage;
    for (const foe of present(side)) strike(unit, foe, { type: move.type, power: lanced.includes(foe) ? lance : rain, echo: true });
    drink(unit, (unit.stats.damage - before) * blood, { spills: true });
    beat('storm', { actor: unit.uid, target: main.uid, name: move.name, cells, cellSide: side, lances: cells, full });
    storm.left -= 1;
    settleFallen();
    lastTurns();
  };

  /** A storm strikes a random enemy, and one more cell, or all of them when it is full. */
  const strikeStorm = (storm) => {
    if (storm.move.storm.blood) { bleedOn(storm); return; }
    const { unit, move, full } = storm;
    const side = 1 - unit.side;
    const target = rng.pick(standing(side));
    // They can all be waiting for a last turn.
    if (!target) return;
    const others = CELLS.filter((cell) => cell !== target.cell);
    const cells = [target.cell, ...(full ? others : [rng.pick(others)])];
    for (const cell of cells) {
      const foe = at(side, cell);
      if (!foe) continue;
      strike(unit, foe, { type: move.type, power: foe === target ? move.storm.power : move.storm.spare, echo: true });
      for (const effect of move.storm.inflict) inflict(unit, foe, effect);
    }
    beat('storm', { actor: unit.uid, target: target.uid, name: move.name, cells, cellSide: side, bolts: cells, full });
    storm.left -= 1;
    settleFallen();
    lastTurns();
  };
  /** At the start of a round every storm strikes. One hangs on through the round of its last strike, so there is still time to feed it. */
  const strikeStorms = () => {
    storms = storms.filter((storm) => storm.left > 0);
    for (const storm of storms) { if (over()) return; strikeStorm(storm); }
  };
  /** In the swamp everything that goes off as a round starts does so in a random order, so that nobody always comes before the others (the friend). */
  const startInAnyOrder = () => {
    storms = storms.filter((storm) => storm.left > 0);
    const starts = [
      ...units.map((unit) => () => { if (here(unit)) fire(unit, 'onRoundStart', { battle, round }); }),
      ...storms.map((storm) => () => strikeStorm(storm)),
      ...[0, 1].flatMap((of) => (flagOf(of)?.flings ?? []).map((list) => () => leapFish(of, list))),
      ...(round === 1 ? units.filter((unit) => unit.carry && unit.status.brood).map((unit) => () => { if (here(unit)) hatchLate(unit); }) : []),
    ];
    for (const run of draw(starts, starts.length)) { if (over()) return; run(); lastTurns(); }
  };

  /**
   * Whoever runs over to the enemy for a melee attack crosses every road there is, and again on the way `back`. It does
   * its own squad good both times, and the enemy harm once.
   */
  const cross = (unit, move, back = false) => {
    if (move.attack !== 'melee') return;
    for (const road of lying()) {
      const own = road.unit.side === unit.side;
      if (!unit.alive || over() || (back && !(own && road.heal))) continue;
      battle.effect(road.unit, road.name, () => {
        if (own && road.heal) heal(unit, flat(road.unit, road.heal), road.unit);
        if (!back) for (const effect of (own ? road.give : road.inflict) ?? []) if ((unit.status[effect.status]?.amount ?? 0) < (effect.upTo ?? Infinity)) inflict(road.unit, unit, effect);
      }, [unit.cell], unit.side, { quick: true });
    }
  };

  /** Its special would hit nobody. No more charge for the rest of the fight, and it deals and takes more. */
  const throwFit = (unit, move) => {
    const shot = { actor: unit.uid, target: null, move, special: true, cells: shapeCells(move.shape), cellSide: 1 - unit.side };
    beat('windup', shot);
    unit.charge = 0;
    inflict(unit, unit, { status: 'tantrum' });
    beat('fit', { ...shot, name: 'Hits nobody, and throws a fit' });
  };

  /** It has nobody left to fight for, so it gives up, and whatever it summoned goes with it. That ends the fight. */
  const surrender = (unit, move) => {
    const shot = { actor: unit.uid, target: null, move, special: true, cells: [unit.cell], cellSide: unit.side };
    beat('windup', shot);
    emptied = unit.side;
    for (const one of present(unit.side)) {
      Object.assign(one, { hp: 0, alive: false, fading: false, status: {}, shield: 0 });
      one.stats.fellIn = round;
      note(one, { statuses: ['surrendered'] });
    }
    beat('surrender', { ...shot, name: 'Surrenders' });
  };

  /** Anything from the first of these to the second, all as likely. */
  const between = ([least, most]) => least + rng.float() * (most - least);

  /** Lands on anyone still standing but its user: a hit and debuffs for an enemy, a shield and buffs for an ally. */
  const wild = (unit, move, special) => {
    const target = rng.pick([...pets(0), ...pets(1)].filter((other) => other !== unit));
    if (!target) return;
    const shot = { actor: unit.uid, target: target.uid, move, special, cells: [target.cell], cellSide: target.side };
    beat('windup', shot);
    let struck = target;
    if (target.side === unit.side) {
      shield(target, flat(unit, between(move.shields)), unit);
      battle.randomBuffs(unit, target, move.buffs);
    } else {
      struck = strike(unit, target, { ...move, power: between(move.powers) });
      if (struck?.alive) battle.randomDebuffs(unit, struck, move.debuffs);
    }
    beat('impact', { ...shot, target: struck?.uid ?? target.uid });
    settleFallen();
  };

  /** Whoever licked honey off an enemy has it now, from every one it hit at once. */
  const savour = () => {
    const tastes = licked.splice(0);
    for (const giver of new Set(tastes.map((taste) => taste.giver))) {
      const [{ eater }] = tastes;
      if (eater.alive && !over()) fire(giver, 'onTasted', { eater, cells: tastes.filter((taste) => taste.giver === giver).map(({ cell }) => cell), battle });
    }
  };

  /** Takes a status off the whole squad, and returns how much power that adds to an attack. */
  const gatherUp = (unit, { status, power }) => {
    const holders = standing(unit.side).filter((ally) => ally.status[status]);
    const count = holders.reduce((n, ally) => n + ally.status[status].amount, 0);
    if (count) battle.effect(unit, 'Gathers Stun Counters', () => { for (const ally of holders) { battle.clear(ally, status); note(ally, { statuses: ['relieved'] }); } }, holders.map((ally) => ally.cell), unit.side);
    return count * power;
  };

  /**
   * With `onto` it goes for that one: the target of the first of two attacks in a turn, the front of the
   * row it lines up with, or whoever a Distracted unit hits by mistake, `astray`. `again` for the second
   * of two. `poise` is what it still does between winding up and the blow. Returns who it hit.
   *
   * Whoever is `thrown` (see hurl) takes part in the blow: { unit, cells, power, lands, after }. `lands` hurts it, given the damage of the blow, and `after` brings it back.
   *
   * With a `gap` it lands on a free cell of the enemy grid and hits whoever stands round it, so it has no target. Whoever rams is back home
   * after that, unless it `stays` for more. `nth` says which one of several that is.
   */
  const attack = (unit, move, special, { onto = null, again = false, astray = false, feel = null, poise = null, thrown = null, stays = false, nth = 0, among = null } = {}) => {
    const foeSide = 1 - unit.side;
    const basic = !special;
    /** A special that is a basic attack at several enemies at once counts as one for all that comes with the blow. */
    const plain = basic || Boolean(move.volleys || move.plain);
    /** Whoever already took a share of what hit somebody next to them. */
    const splashed = new Set();
    let slurped = 0;
    const aims = { move, special, actor: unit.uid, cellSide: foeSide, ...(astray && { astray }), ...(feel && { feel }), ...(thrown && { thrown: thrown.unit.uid }), ...(nth && { nth }), ...(unit.out && { sprang: unit.out }) };
    let target = null;
    /** What a draining special takes from everyone: one plain roll of its Special charge die. */
    const siphon = move.drain ? roll(rng, unit.spc) : null;
    if (siphon) aims.siphon = siphon;
    let extra = 0;
    const gap = move.gap ? gapFor(foeSide, move, onto, unit) : null;
    const before = unit.stats.damage;
    /** The same for whoever was called up: what it does counts for its owner. */
    const [credited, had] = [creditOf(unit), creditOf(unit).stats.damage];
    /** The damage of the blow to the one it was meant for. */
    let landed = 0;
    for (let swing = 0; swing < (move.hits ?? 1); swing += 1) {
      // Whoever is left may all be waiting for a last turn.
      if (over() || !unit.alive || (!gap && !present(foeSide).length)) break;
      // Every one of its blows is for the same one, and when that one is down it is over.
      if (swing > 0 && move.sticks && !target?.alive) break;
      // With `shapes` every strike covers another shape round the same cell, whoever is left there.
      const retarget = !target || move.retarget || (!target.alive && !move.shapes);
      if (retarget && !gap) target = among ? among.find((foe) => foe.alive) : onto?.alive ? onto : pickEnemy(unit, move);
      if (among && !target) break;
      const path = move.leap && leapFrom(target, move.leap);
      const cells = path ? [...new Set(path.map(({ foe }) => foe.cell))] : thrown ? thrown.cells : among ? among.filter((foe) => foe.alive).map((foe) => foe.cell) : shapeCells(move.shapes?.[swing] ?? move.shape, gap ?? target.cell, { occupied: occupied(foeSide), rng });
      const there = [...new Set(cells.map((cell) => at(foeSide, cell)).filter(Boolean))];
      /** With `split` the damage is shared out evenly, and grows by that much for everyone past the first. */
      const even = move.split === undefined ? null : (1 + move.split * (there.length - 1)) / there.length;
      const struck = path ?? there.map((foe) => ({ foe, share: even ?? (foe === target || among ? 1 : move.spill ?? 1) }));
      if (!struck.length && !gap) continue;
      const shot = { ...aims, target: target?.uid ?? null, cells, swing };
      /** With `swell` it does that much more to everyone for each one past the first. */
      const swollen = 1 + (move.swell ?? 0) * (struck.length - 1);
      let stunned = 0;
      let spared = 0;
      if (retarget) beat('windup', { ...shot, edge: target ? edgeOf(unit, target) : 0, again: again || swing > 0 });
      if (swing === 0) {
        poise?.();
        if (move.gathers) extra = gatherUp(unit, move.gathers);
        if (move.slurps) {
          const pools = puddles.filter(({ side, kind, small }) => side === foeSide && kind === move.slurps.kind && !small);
          puddles = puddles.filter((one) => !pools.includes(one));
          slurped = pools.length;
          extra += slurped * move.slurps.power;
          if (slurped) battle.effect(unit, 'Breathes it all in', () => {}, pools.map(({ cell }) => cell), foeSide, { always: true });
        }
        if (move.stacks) extra += (unit.status[move.stacks.status]?.amount ?? 0) * move.stacks.power;
      }

      // It strikes from there.
      if (move.rams) { unit.out = gap; unit.landed = [gap, unit.landed?.[0]]; }

      const meant = target;
      /** Whoever this did not touch is not knocked anywhere either. */
      const missed = new Set();
      /** Whoever took a blow of somebody who rams: those are knocked away. */
      const rammed = new Set();
      /** A Protector in the area softens it for everyone there. */
      const softened = !thrown && !among && new Set(struck.map(({ foe }) => foe)).size > 1 ? Math.min(...struck.map(({ foe }) => valueOf(foe, 'softensAreas') ?? 1)) : 1;
      for (const { foe, share: portion } of struck) {
        if (!foe.alive || !unit.alive) continue;
        const main = foe === meant || Boolean(among);
        // Quick enough to be out of an area before it is hit. Nothing that comes with the blow finds it either.
        if (cells.length > 1 && !path && !thrown && !among && valueOf(foe, 'sidesteps')) { note(foe, { statuses: ['sidestepped'] }); continue; }
        const taken = siphon ? Math.min(foe.charge, siphon.kept) : 0;
        foe.charge -= taken;
        const emptied = move.drain && foe.charge <= 0 && !foe.def_.specials;
        if (softened < 1 && valueOf(foe, 'softensAreas')) note(foe, { statuses: ['softened'] });
        /** `feeds` on a status of whoever it hits: that much more power for each stack of it. */
        const stacked = move.feeds?.status ? foe.status[move.feeds.status]?.amount ?? 0 : 0;
        const power = (move.drain ? taken * move.drain.power : (thrown?.power ?? move.power) + extra + stacked * (move.feeds?.power ?? 0)) * portion * softened * swollen;
        /** Usually the one it was meant for. Whoever steps in takes everything that comes with the blow too. */
        const body = power > 0 ? strike(unit, foe, { ...move, power, basic: plain }) : foe;
        if (main && body && power > 0) landed = force;
        if (body === null) { if (move.shove === 'vector' || move.wraps || valueOf(foe, 'phases')) missed.add(foe); continue; }
        if (move.rams) rammed.add(body);
        const dazed = Boolean(body.status.stun);
        if (emptied) inflict(unit, foe, { status: 'shunt' });
        if (basic && unit.def_.role === ROLE.STUNNER && (main || move.counts !== 'main')) inflict(unit, body, { status: 'counter', basic, amount: !body.status.counter && valueOf(unit, 'thumps') ? 2 : 1 });
        for (const effect of move.inflict ?? []) if (main || !effect.targetOnly) inflict(unit, body, { ...effect, basic });
        if (plain && body.alive) {
          if (hostOf(unit)?.inflict) inflict(unit, body, hostOf(unit).inflict);
          if (main) for (const brand of unit.brands ?? []) if (!brand.own && !(brand.unless && body.status[brand.unless]) && !(brand.once && body.shunted)) inflict(unit, body, brand);
        }
        if (slurped) inflict(unit, body, { status: move.slurps.kind, amount: slurped });
        // And then up to as many stacks more as there were.
        if (stacked && move.deepens) inflict(unit, body, { status: move.feeds.status, amount: rng.die(stacked) });
        if (move.strips && body.alive) battle.stripOne(body);
        if (move.rends) tear(body, move.rends);
        if (body.status.stun && !dazed) stunned += 1;
        if (body.alive && !body.status.petrify) spared += 1;
        if (body.alive) fire(unit, 'onHit', { target: body, main, basic: plain, battle });
        else if (unit.alive) {
          for (const effect of move.spoils ?? []) inflict(unit, unit, effect);
          if (isPet(body)) fire(unit, 'onFelled', { target: body, battle });
        }
        if (main) target = body;
        // Whoever just got away with one of its lives is not caught either.
        if (move.banish && body.alive && !body.decoy && !saved.includes(body)) {
          // The last one of its squad has nobody to come back to, so it burns where it stands.
          if (!body.away && pets(body.side).some((other) => other !== body)) { body.away = { by: unit, ...move.banish }; note(body, { statuses: ['banished'] }); }
          else inflict(unit, body, { status: 'burn', amount: move.banish.burn });
        }
      }
      if (swing === 0) for (const effect of move.gain ?? []) inflict(unit, unit, effect);
      if (plain && swing === 0 && unit.alive) for (const brand of unit.brands ?? []) if (brand.own && !(brand.unless && unit.status[brand.unless])) inflict(unit, unit, brand);
      // The green ones: everyone next to the target has half of it too, once for each attack.
      if (plain && landed > 0 && unit.alive && hostOf(unit)?.spreads) {
        for (const other of present(foeSide).filter((foe) => areNear(foe, meant) && !struck.some((one) => one.foe === foe) && !splashed.has(foe))) { splashed.add(other); loseHp(other, Math.max(1, Math.round(landed * hostOf(unit).spreads)), unit); }
      }
      for (const { status, amount } of move.perStun ?? []) if (stunned) inflict(unit, unit, { status, amount: amount * stunned });
      if (move.spares && unit.alive) addCharge(unit, spared * move.spares);
      if (move.whiff && !struck.length && unit.alive) {
        for (const effect of move.whiff.gain) inflict(unit, unit, effect);
        heal(unit, flat(unit, move.whiff.heal), unit);
      }
      thrown?.lands(landed);
      /** The way the tide runs, now that it is clear who is left to run into. */
      const flow = move.tide ? wisestFlow(foeSide) : null;
      beat('impact', { ...shot, ...(flow && { flow }), target: target?.uid ?? null });
      // The squad stands guard in the same column as the one it hit.
      if (move.curtain && unit.alive) {
        const behind = standing(unit.side).filter((ally) => depthOf(ally.cell) === depthOf(cells[0]));
        battle.effect(unit, move.name, () => { for (const ally of behind) inflict(unit, ally, move.curtain); }, behind.map((ally) => ally.cell), unit.side, { quick: true });
      }
      // Honey hurts nobody. What comes for it does, and that is no attack: nothing blocks it, answers it or charges from it.
      if (move.bees && unit.alive) {
        const power = (unit.status[move.bees.status]?.amount ?? 0) * move.bees.power;
        const covered = struck.map(({ foe }) => foe).filter((foe) => foe.alive && foe.status.honeycoat);
        if (power && covered.length) battle.effect(unit, 'Here Come the Bees', () => { for (const foe of covered) battle.echo(unit, foe, power); }, covered.map((foe) => foe.cell), foeSide);
      }
      // Whoever is in the air comes down first, and what the knockouts set off waits for that.
      if (move.scatters) scatter(unit, foeSide);
      settleFallen();
      savour();
      if (move.pours && unit.alive && !over()) pour(unit, move.pours.name, move.pours.own ? unit.side : foeSide, move.pours);
      if (move.laps && unit.alive && !over()) {
        const pools = puddles.filter(({ side, cell, kind, small }) => side === foeSide && kind === move.laps.kind && !small && cells.includes(cell));
        puddles = puddles.filter((one) => !pools.includes(one));
        if (pools.length) battle.effect(unit, 'Laps it up', () => heal(unit, Math.max(1, Math.round(unit.maxHp * move.laps.share * pools.length)), unit), pools.map(({ cell }) => cell), foeSide, { always: true });
      }
      if (move.sips && unit.alive && !over()) {
        const { status, heal: each } = move.sips;
        const sum = standing(foeSide).reduce((n, foe) => n + (foe.status[status]?.amount ?? 0), 0);
        if (sum) battle.effect(unit, 'Drinks it in', () => heal(unit, flat(unit, sum * each), unit), [unit.cell], unit.side, { quick: true });
      }
      if (move.tide && unit.alive && !over()) runTide(unit, foeSide, flow);
      if (move.shove && unit.alive && !missed.has(target)) shove(unit, target, move);
      if (move.rams) throwAside(unit, [...rammed], move.slam);
      if (move.rams && !stays) comeHome(unit);
      if (move.wraps && target?.alive && unit.alive && !over() && !missed.has(target)) wrapUp(unit, target, move);
      thrown?.after();
    }
    if (basic && unit.alive && unit.def_.role === ROLE.HEALER) addHearts(unit, 1);
    if (basic && flagOf(unit.side)?.leech && unit.alive && !over() && unit.stats.damage > before) battle.effect(unit, 'Drinks it in', () => heal(unit, Math.max(1, Math.round((unit.stats.damage - before) * flagOf(unit.side).leech)), unit), [unit.cell], unit.side, { quick: true });
    if (target?.alive && unit.alive && !over()) fire(unit, 'onAttackDone', { target, battle });
    if (unit.alive && !over()) fire(unit, 'onAttacked', { basic, target, done: unit.stats.damage - before, dealt: credited.stats.damage - had, battle });
    return target;
  };

  /** Its basic attack as it is right now: in the air it can be another one (`aloft`), as long as there is a free cell to come down in. */
  const attackOf = (unit, onto) => {
    const { aloft, ...move } = unit.def_.attack;
    if (move.either) return { ...move, shape: rng.pick(move.either) };
    if (!aloft) return unit.def_.attack;
    const flies = isAloft(unit) && freeCells(1 - unit.side, onto ? adjacentCells(onto.cell) : CELLS).length;
    return flies ? { ...move, ...aloft } : move;
  };

  /**
   * One basic attack. The second in a row goes for the same target. A Blind unit misses whoever it
   * goes for, and nothing that comes with a basic attack happens. A Distracted unit may attack any
   * other cell instead, whoever is in it and in reach or not, and an empty one is a miss. Against someone
   * who `outfoxes` it, it hits one of its own squad. Someone who `flails` swings at any cell at all, or at a friend beside it.
   * Returns who it meant to hit.
   */
  const swingAt = (unit, onto, again) => {
    const flails = valueOf(unit, 'flails');
    const move = unit.def_.attack;
    const foeSide = 1 - unit.side;
    let meant = null;
    let struck = onto;
    /** What it rolled to feel its way, when it cannot see. */
    let feel = null;
    if (unit.status.blind) {
      spend(unit, 'blind');
      meant = onto?.alive ? onto : pickEnemy(unit, move);
      beat('miss', { actor: unit.uid, name: 'Blind, and misses', cells: [meant.cell], cellSide: foeSide, again, blind: true });
      return meant;
    }
    if (flails) {
      // It picks nobody, so there is nobody to be led away from or dared by. That stack is used up all the same.
      if (unit.status.distracted) spend(unit, 'distracted');
      feel = roll(rng, flails.sides);
      const mate = feel.kept <= flails.slips && rng.pick(standing(unit.side).filter((ally) => areAdjacent(ally.cell, unit.cell)));
      if (mate) {
        strike(unit, mate, { type: move.type, power: move.power / flails.power, echo: true });
        charging = null;
        beat('effect', { actor: unit.uid, name: 'Friendly Fire', cells: [mate.cell], cellSide: unit.side, feel, again });
        settleFallen();
        return null;
      }
      const cell = rng.pick(CELLS);
      struck = at(foeSide, cell);
      if (!struck) {
        beat('miss', { actor: unit.uid, name: 'Swings at an empty cell', cells: [cell], cellSide: foeSide, feel, again });
        return null;
      }
    } else if (unit.status.distracted) {
      spend(unit, 'distracted');
      if (rng.float() < T.DISTRACTED_STRAY) {
        meant = onto?.alive ? onto : pickEnemy(unit, move);
        const fox = standing(foeSide).find((foe) => valueOf(foe, 'outfoxes'));
        const mate = fox && rng.pick(standing(unit.side).filter((ally) => ally !== unit));
        if (mate) {
          strike(unit, mate, { type: move.type, power: move.power * T.OUTFOXED, echo: true, credit: fox });
          // This beat is Foxy's, so the roll for charge of whoever it fooled has no place in it, or in what follows.
          charging = null;
          beat('effect', { actor: fox.uid, name: 'Outfoxed', cells: [mate.cell], cellSide: unit.side, fooled: unit.uid, again });
          settleFallen();
          return meant;
        }
        const free = freeCells(foeSide);
        const cell = rng.pick(free.length && rng.float() < T.DISTRACTED_EMPTY ? free : CELLS.filter((c) => c !== meant.cell));
        struck = at(foeSide, cell);
        if (!struck) {
          beat('miss', { actor: unit.uid, name: 'Attacks an empty cell', cells: [cell], cellSide: foeSide, again });
          return meant;
        }
      }
    }
    // One picked up during this very attack is spared, so it always costs a full one.
    const moods = ['strength', 'weaken'].filter((key) => unit.status[key]);
    const target = attack(unit, attackOf(unit, struck), false, { onto: struck, again, astray: Boolean(meant), feel });
    for (const key of moods) spend(unit, key);
    // Whatever lives in it does its own thing right after, as if it stood there itself.
    if (unit.phage && hostOf(unit).erupts && !over() && present(foeSide).length) { unit.phage.cell = unit.cell; attack(unit.phage, unit.phage.def_.attack, false); }
    return meant ?? target;
  };

  /** A special that runs down its user's own row. It moves within its column first if that way it hits more of them. */
  const sweep = (unit, move) => {
    const lanes = lanesOf(unit);
    const most = Math.max(...lanes.map(({ foes }) => foes.length));
    const open = lanes.filter(({ foes }) => foes.length === most);
    const { cell, foes } = open.find((lane) => lane.cell === unit.cell) ?? rng.pick(open);
    const poise = () => { if (cell !== unit.cell) battle.effect(unit, 'Lines up', () => battle.move(unit, cell), [cell], unit.side, { quick: true }); };
    attack(unit, move, true, { poise, onto: foes.reduce((front, foe) => (depthOf(foe.cell) > depthOf(front.cell) ? foe : front)) });
  };

  /**
   * A special that throws pets. Its user goes to the front, if it is not there: next to an ally when it can, and trading places
   * with whoever stands before it when there is no room. It grabs the healthiest ally beside it, or the nearest one with nobody beside
   * it, and throws it at any enemy. With no ally left it goes for the closest enemy and throws that one at another, which
   * hurts both the same, or into the ground when there is no other. Whoever was thrown ends up where it stood.
   */
  const hurl = (unit, move) => {
    const [side, foeSide] = [unit.side, 1 - unit.side];
    const FRONT = Math.max(...CELLS.map(depthOf));
    const mates = standing(side).filter((ally) => ally !== unit);
    const far = (a, b) => Math.abs(depthOf(a) - depthOf(b)) + Math.abs(rowOf(a) - rowOf(b));

    /** Where it goes, and who has to make room for it. */
    let [to, partner] = [unit.cell, null];
    if (depthOf(unit.cell) !== FRONT) {
      const free = freeCells(side, CELLS.filter((cell) => depthOf(cell) === FRONT));
      if (free.length) to = best(free, (cell) => (mates.some((ally) => areAdjacent(ally.cell, cell)) ? 10 : 0) - far(cell, unit.cell));
      else {
        const before = mates.filter((ally) => depthOf(ally.cell) === FRONT && !isFast(ally));
        partner = before.length ? best(before, (ally) => -far(ally.cell, unit.cell)) : null;
        if (partner) to = partner.cell;
      }
    }
    const cellOfMate = (ally) => (ally === partner ? unit.cell : ally.cell);

    const foes = standing(foeSide).length ? standing(foeSide) : present(foeSide);
    const beside = mates.filter((ally) => areAdjacent(cellOfMate(ally), to));
    const grabbed = mates.length
      ? best(beside.length ? beside : mates, (ally) => (beside.length ? ally.hp : -far(cellOfMate(ally), to)))
      : best(foes, (foe) => depthOf(foe.cell) * 10 - Math.abs(rowOf(foe.cell) - rowOf(to)));
    const others = foes.filter((foe) => foe !== grabbed);
    const target = others.length ? rng.pick(others) : grabbed;
    const friend = grabbed.side === side;
    /** One beat of it, about whoever is thrown. */
    const step = (name, word, cells, cellSide) => battle.effect(unit, name, () => note(grabbed, { statuses: [word] }), cells, cellSide);

    attack(unit, move, true, {
      onto: target,
      poise: () => {
        if (to !== unit.cell) {
          battle.effect(unit, 'Comes forward', () => {
            const from = unit.cell;
            battle.move(unit, to);
            if (partner) battle.move(partner, from);
          }, [to], side);
        }
        if (!friend) battle.effect(unit, 'Locks eyes', () => {}, [grabbed.cell], foeSide, { always: true });
        step('Grabs', 'grabbed', [grabbed.cell], grabbed.side);
        step('Throws', 'airborne', [target.cell], foeSide);
      },
      thrown: {
        unit: grabbed,
        cells: friend || target === grabbed ? [target.cell] : [target.cell, grabbed.cell],
        power: friend ? move.power : target === grabbed ? move.hurl.ground : move.hurl.foe,
        lands: (done) => { if (friend && done > 0) loseHp(grabbed, Math.max(1, Math.round(done * move.hurl.ally)), unit); },
        after: () => { if (target !== grabbed && (grabbed.alive || grabbed.fading) && !grabbed.away && !over()) step('Bounces back', 'landed', [target.cell], foeSide); },
      },
    });
  };

  /** A Disoriented unit ends the turn it takes in another cell. */
  const wander = (unit) => {
    if (!unit.alive || !unit.status.disoriented || over()) return;
    spend(unit, 'disoriented');
    const free = unit.def_.spans ? freeCells(unit.side).filter((cell) => fits(unit, cell)) : freeCells(unit.side);
    if (!free.length || valueOf(unit, 'immovable')) return;
    const to = rng.pick(free);
    battle.effect(unit, 'Disoriented', () => battle.move(unit, to), [to], unit.side, { quick: true });
  };

  /** One roll for Special charge. A Support rolls twice and keeps the higher. */
  const rollCharge = (unit) => roll(rng, dieOf(unit), chargeEdge(unit.def_.role));

  /** A special with `names` goes by another of them every time, until it has used them all. */
  const titled = (unit, move) => {
    if (!move.names) return move;
    const left = unit.memo.names?.length ? unit.memo.names : [...move.names];
    const [name] = left.splice(Math.floor(rng.float() * left.length), 1);
    unit.memo.names = left;
    return { ...move, name };
  };

  /** A special as it is right now: that of a transformed unit can be another one (`risen`). */
  const specialOf = (unit, { risen, ...move } = unit.def_.special) => (unit.status.risen ? { ...move, ...risen } : move);

  /** It rams this many `times` in a row, each into the largest group there is by then. Only after the last one does it go home, or as soon as it comes down. */
  const rampage = (unit, { times, ...move }) => {
    for (let i = 0; i < times && unit.alive && isAloft(unit) && !over() && standing(1 - unit.side).length && freeCells(1 - unit.side).length; i += 1) {
      attack(unit, move, true, { again: i > 0, stays: i < times - 1, nth: i });
    }
    if (unit.out) comeHome(unit);
  };

  /**
   * Whoever has `specials` instead of a special of its own uses one of them after its basic attack, every turn and at random, but never the one it used last. They take no charge, so
   * a Shunt costs it one of them. One that `chains` goes on to the next enemy for as long as it knocks them out.
   */
  const followUp = (unit) => {
    if (unit.status.shunt) {
      delete unit.status.shunt;
      unit.shunted = true;
      beat('stunned', { actor: unit.uid, shunted: true, free: true });
      return;
    }
    const chosen = rng.pick(unit.def_.specials.filter((one) => one !== unit.usedLast));
    unit.usedLast = chosen;
    const move = specialOf(unit, chosen);
    cross(unit, move);
    let target = null;
    for (let i = 0; unit.alive && !over() && standing(1 - unit.side).length && (i === 0 || (move.chains && target && !target.alive)); i += 1) target = attack(unit, move, true, { again: i > 0, nth: i });
    cross(unit, move, true);
  };

  /* What the creatures of the swamp do (src/Redux/data/creatures.js). */

  /** One random cell after another, and whoever is in it. */
  const beam = (unit, { beams, hastens, curses = 0, sureEnds = false, ...move }) => {
    const foeSide = 1 - unit.side;
    const shot = { actor: unit.uid, move, special: true, cellSide: foeSide };
    beat('windup', { ...shot, target: null, cells: CELLS });
    for (let i = 0; i < beams && unit.alive && !over(); i += 1) {
      // With nobody to be found any cell will do.
      const taken = sureEnds && (i === 0 || i === beams - 1) ? CELLS.filter((one) => at(foeSide, one)) : [];
      const cell = rng.pick(taken.length ? taken : CELLS);
      const foe = at(foeSide, cell);
      const body = foe && strike(unit, foe, move);
      if (body?.alive && curses) battle.randomDebuffs(unit, body, curses);
      beat('impact', { ...shot, target: foe?.uid ?? null, cells: [cell], swing: i, beam: true });
      settleFallen();
    }
    const friend = hastens && !over() && standing(unit.side).find((ally) => ally.id === hastens);
    if (friend) encores.push({ unit: friend, counts: false });
  };

  /** Puts one of what it throws in every free cell next to it, and then throws all there are on its side at one enemy. With none to throw it stands there. */
  const fling = (unit, move) => {
    const cells = freeCells(unit.side, adjacentCells(unit.cell));
    if (cells.length) battle.effect(unit, 'Toxic Clusters', () => battle.summon(unit, move.flings, cells), cells, unit.side);
    const heap = teams[unit.side].filter((one) => one.alive && one.id === move.flings);
    if (!heap.length) { beat('stunned', { actor: unit.uid, frustrated: true }); return; }
    const target = inFrontOf(rng.pick(standing(1 - unit.side)));
    if (!target) return;
    /** Off the field at once: what is drawn from then on is the one that flies. */
    const take = (one) => { Object.assign(one, { alive: false, hp: 0, status: {}, swept: true }); one.stats.fellIn = round; };
    const shot = { actor: unit.uid, target: target.uid, move, special: true, cells: [target.cell], cellSide: target.side };
    beat('windup', shot);
    // One throw after the other. If that one falls, whatever is left goes the same way and does nothing.
    for (let swing = 0; heap.length && !over() && unit.alive; swing += 1) {
      const one = heap.shift();
      take(one);
      fire(one, 'onFlung', { target, battle });
      const rest = target.alive ? [] : heap.splice(0);
      rest.forEach(take);
      beat('impact', { ...shot, from: [one, ...rest].map(({ cell }) => cell), flung: true, swing });
      settleFallen();
    }
  };

  /** A tamer has a beast attack this often. It gains charge as if it were its turn, but has no special now. */
  const command = (unit, move) => {
    const beast = rng.pick(beastsOf(unit));
    const shot = { actor: unit.uid, target: beast.uid, move, special: true, cells: [beast.cell], cellSide: unit.side };
    beat('windup', shot);
    note(beast, { statuses: ['commanded'] });
    if (move.emboldens) inflict(unit, beast, { status: 'strength', amount: move.emboldens });
    beat('impact', shot);
    called = true;
    let target = null;
    for (let i = 0; i < move.commands && beast.alive && !over() && present(1 - unit.side).length; i += 1) {
      if (canCharge(beast)) addCharge(beast, rollCharge(beast).kept);
      cross(beast, beast.def_.attack);
      if (!beast.alive || over()) break;
      target = swingAt(beast, target, i > 0);
      cross(beast, beast.def_.attack, true);
    }
    called = false;
  };

  /** Who a Viralphage can live in: nobody who has one already, no other Viralphage and no elemental. */
  const hostsFor = (unit) => standing(unit.side).filter((one) => one !== unit && isPet(one) && !one.phage && !one.def_.host && !one.def_.elemental);
  /** Inside of somebody, who has more health for it. */
  const moveIn = (unit, host) => {
    unit.away = { host };
    host.phage = unit;
    host.firstHp ??= host.maxHp;
    const more = Math.round(host.maxHp * T.PHAGE_HEALTH);
    host.maxHp += more;
    host.hp += more;
  };
  const incubate = (unit, move) => {
    const host = rng.pick(hostsFor(unit));
    const shot = { actor: unit.uid, target: (host ?? unit).uid, move, special: true, cells: [(host ?? unit).cell], cellSide: unit.side };
    beat('windup', shot);
    if (host) {
      moveIn(unit, host);
      note(host, { statuses: ['infested'] });
      heal(host, Math.round((host.maxHp - host.hp) * T.PHAGE_MENDS), unit);
      encores.push({ unit: host, counts: !host.acted });
    } else loseHp(unit, Math.max(1, Math.round(unit.hp * T.PHAGE_STARVES)), null);
    beat('impact', shot);
    settleFallen();
  };

  /** Everywhere on its side there is a chest, and one of them is it. */
  const hide = (unit, move) => {
    const cells = [unit.cell, ...freeCells(unit.side)];
    const shot = { actor: unit.uid, target: unit.uid, move, special: true, cells, cellSide: unit.side };
    beat('windup', shot);
    unit.cell = rng.pick(cells);
    battle.summon(unit, move.hides, cells.filter((cell) => cell !== unit.cell));
    inflict(unit, unit, { status: 'masked' });
    // Nothing on screen may say which of them it is.
    hits = [];
    beat('impact', { ...shot, cells: CELLS });
  };

  /** What whoever lives in it gives it, with every strain that has been added since (Modify Strand). */
  function hostOf(unit) { return !unit.phage ? null : unit.strains ? Object.assign({}, ...[unit.phage.id, ...unit.strains].map((id) => unitDef(id).host)) : unit.phage.def_.host; }
  const strainsLeft = (host, all) => all.filter((id) => id !== host.phage.id && !host.strains?.includes(id));
  /** Whoever has a Viralphage in them that can still learn something. */
  const strainable = (unit) => standing(unit.side).filter((one) => one !== unit && one.phage && strainsLeft(one, unit.def_.special.modifies).length);
  const modify = (unit, move) => {
    const host = rng.pick(strainable(unit));
    const beside = freeCells(unit.side, cellsOf(host).flatMap(adjacentCells));
    if (beside.length && !areNear(unit, host)) { const to = rng.pick(beside); battle.effect(unit, 'Floats over', () => battle.move(unit, to), [to], unit.side, { quick: true }); }
    // It can have floated onto a sea mine, and that can have been the end of whoever it was going to.
    if (!unit.alive || over() || !here(host) || !host.phage) return;
    const shot = { actor: unit.uid, target: host.uid, move, special: true, cells: [host.cell], cellSide: unit.side };
    beat('windup', shot);
    // They are in order from the weakest to the strongest, and the weaker one is the likelier it is (the friend).
    const odds = strainsLeft(host, move.modifies).flatMap((id) => Array.from({ length: move.modifies.length - move.modifies.indexOf(id) }, () => id));
    host.strains = [...(host.strains ?? []), rng.pick(odds)];
    note(host, { statuses: ['modified'] });
    beat('impact', shot);
  };

  /** Its basic attack on one of its own, worked out like any other, but it heals. */
  function mendOne(unit, ally) {
    const move = { ...unit.def_.attack, attack: 'support', mends: true };
    const shot = { actor: unit.uid, target: ally.uid, move, special: false, cells: [ally.cell], cellSide: unit.side };
    beat('windup', shot);
    const guard = Math.max(T.DEFENCE_FLOOR, (move.kind === 'physical' ? ally.physDef : ally.affDef) * vigour(ally));
    heal(ally, Math.max(1, Math.round(move.power * ((unit.atk * vigour(unit)) / guard) * damageShare(roll(rng, T.DAMAGE_ROLL.SIDES, 0).kept))), unit);
    beat('impact', shot);
    settleFallen();
    if (unit.alive && unit.def_.role === ROLE.HEALER) addHearts(unit, 1);
  }

  /** The four squares of four cells there are on a grid. */
  const BLOCKS = [1, 2, 4, 5].map((cell) => [cell, cell + 1, cell + 3, cell + 4]);
  /** Over a random square of four cells, once everybody has had their turn. Where nobody stands it leaves a puddle. */
  function breathe(unit, move) {
    if (over() || !here(unit) || unit.status.stun || unit.status.petrify || !present(1 - unit.side).length) return;
    const side = 1 - unit.side;
    const cells = rng.pick(BLOCKS);
    const shot = { actor: unit.uid, target: null, move, special: false, cells, cellSide: side, swing: 0 };
    beat('windup', shot);
    const empty = freeCells(side, cells);
    for (const foe of new Set(cells.map((cell) => at(side, cell)).filter(Boolean))) {
      const body = strike(unit, foe, move);
      if (body?.alive) for (const effect of move.inflict) inflict(unit, body, effect);
    }
    beat('impact', shot);
    settleFallen();
    if (unit.alive && !over() && empty.length) pour(unit, move.leaves.name, side, { ...move.leaves, cells: empty });
  }

  /** Runs down a whole row. It slides to the one with the most enemies first, and whatever it `squishes` on the way is gone. Returns whether there was anybody. */
  function lance(unit, move) {
    const side = 1 - unit.side;
    const own = cellsOf(unit);
    const inWay = (cells) => cells.filter((cell) => !own.includes(cell)).map((cell) => at(unit.side, cell)).filter(Boolean);
    const lanes = [0, 1, 2].map((row) => ({ row, cells: footprint(unit.def_.spans, cellAt(row, depthOf(unit.cell))), foes: standing(side).filter((foe) => cellsOf(foe).some((cell) => rowOf(cell) === row)) }))
      .filter(({ cells }) => cells.every((cell) => cell && (own.includes(cell) || freeCells(unit.side, [cell]).length || at(unit.side, cell)?.id === move.squishes)));
    const most = Math.max(...lanes.map(({ foes }) => foes.length));
    if (!(most > 0)) return false;
    const open = lanes.filter(({ foes }) => foes.length === most);
    const { cells, foes } = open.find(({ row }) => row === rowOf(unit.cell)) ?? rng.pick(open);
    if (cells[0] !== unit.cell) {
      const flat_ = inWay(cells);
      battle.effect(unit, flat_.length ? 'Squish' : 'Slides over', () => {
        // They are not knocked out: they are just not there any more.
        for (const one of flat_) { Object.assign(one, { alive: false, hp: 0, status: {}, swept: true }); one.stats.fellIn = round; note(one, { statuses: ['squished'] }); }
        battle.move(unit, cells[0]);
      }, cells, unit.side);
      if (!unit.alive || over()) return true;
    }
    attack(unit, move, true, { again: true, onto: best(foes, (foe) => depthOf(foe.cell)) });
    return true;
  }

  /** One after another they come down on random cells and burst over everybody next to them, and twice as hard over whoever they land on. */
  const pelt = (unit, move) => {
    const side = 1 - unit.side;
    const shot = { actor: unit.uid, move, special: true, cellSide: side };
    beat('windup', { ...shot, target: null, cells: CELLS });
    for (let i = 0; i < move.pelts && unit.alive && !over(); i += 1) {
      const cell = rng.pick(CELLS);
      const direct = at(side, cell);
      for (const foe of new Set([direct, ...adjacentCells(cell).map((one) => at(side, one))].filter(Boolean))) {
        const body = strike(unit, foe, { ...move, power: move.power * (foe === direct ? 2 : 1) });
        if (body?.alive) for (const effect of move.inflict) inflict(unit, body, effect);
      }
      beat('impact', { ...shot, target: direct?.uid ?? null, cells: [cell, ...adjacentCells(cell)], swing: i, pelt: true });
      settleFallen();
    }
  };

  /** Clears its own side of whatever lies there, and has something grow in every free cell of it. Each of those attacks once, right away. */
  const sprout = (unit, move) => {
    const cells = freeCells(unit.side);
    const shot = { actor: unit.uid, target: unit.uid, move, special: true, cells: cells.length ? cells : [unit.cell], cellSide: unit.side };
    beat('windup', shot);
    puddles = puddles.filter(({ side }) => side !== unit.side);
    mines = mines.filter(({ side }) => side !== unit.side);
    const grown = cells.map((cell) => summon(move.grows, unit.side, cell, unit, 1));
    beat('impact', shot);
    called = true;
    for (const one of grown) {
      one.acted = true;
      if (over() || !one.alive || !present(1 - unit.side).length) continue;
      swingAt(one, null, false);
    }
    called = false;
  };

  /**
   * Pulls somebody over to a free cell next to it. One of Sorrow's Children pulls it over to Remielle: beside her in her own column if there is room, or else in front of her
   * (the friend), or else behind her. The last one of its squad is only hit: with that one over here there would be nobody left to fight.
   */
  function wrapUp(unit, foe, { wraps }) {
    const by = wraps === 'owner' ? unit.owner : unit;
    if (!here(by) || !here(foe) || foe.decoy || foe.fading || !isPet(foe) || isFast(foe) || foe.def_.heavy || captivesOn(unit.side).some((one) => one.away.by === by)) return;
    if (by !== unit && !pets(foe.side).some((other) => other !== foe)) return;
    const open = freeCells(unit.side, adjacentCells(by.cell));
    if (!open.length) return;
    const near = by === unit ? open : [open.filter((cell) => depthOf(cell) === depthOf(by.cell)), open.filter((cell) => depthOf(cell) > depthOf(by.cell)), open].find((list) => list.length);
    const to = rng.pick(near);
    battle.effect(unit, 'Wrapped up', () => {
      foe.away = { wrap: true, by, home: foe.cell, ...(by !== unit && { until: round + 1 }) };
      foe.cell = to;
      pulled = [...pulled, foe];
      note(foe, { statuses: ['wrapped'] });
    }, [to], unit.side, { always: true });
  }
  /** And lets go: it is back in its own cell. */
  function unwrap(unit, isDue = () => true) {
    const back = pulled.filter((one) => one.away?.by === unit && one.alive && isDue(one.away));
    if (!back.length) return;
    const cells = [];
    battle.effect(unit, 'Unwrapped', () => {
      for (const one of back) {
        // Its own cell was kept for it.
        one.cell = one.away.home;
        one.away = null;
        pulled = pulled.filter((other) => other !== one);
        cells.push(one.cell);
        note(one, { statuses: ['unwrapped'] });
      }
    }, cells, 1 - unit.side, { always: true, settles: false });
  }

  /** What was laid in somebody comes out, on the side of whoever laid it, as far as there is room. */
  function hatch(from, count) {
    const mother = byUid.get(from);
    if (!mother) return;
    const cells = draw(freeCells(mother.side), count);
    if (cells.length) battle.effect(mother, 'Hatchlings', () => battle.summon(mother, 'waspling', cells), cells, mother.side);
  }

  /** What somebody brought along from an earlier fight, and nobody has cleaned off since: it comes out on the other side. A wasp that is there looks after them as if they were hers. */
  const hatchLate = (unit) => {
    if (!unit.status.brood) return;
    delete unit.status.brood;
    const side = 1 - unit.side;
    const cells = draw(freeCells(side), T.BROOD_LATE);
    const wasp = standing(side).find((one) => one.def_.special?.inflict?.some(({ status }) => status === 'brood')) ?? null;
    const level = wasp?.level ?? Math.max(...pets(side).map((one) => one.level), 1);
    battle.effect(unit, 'Hatchlings', () => { for (const cell of cells) summon('waspling', side, cell, wasp, level); }, cells, side, { always: true });
  };
  /** A fish leaps out of the emblem at a random enemy cell. It is the hero's work, whatever that one is doing (the friend: "a tiny bit of damage"). */
  const leapFish = (side, list) => {
    const thrower = captain?.side === side ? captain : standing(side)[0];
    if (!thrower || !present(1 - side).length) return;
    const cell = rng.pick(CELLS);
    const foe = at(1 - side, cell);
    const fish = rng.pick(list);
    if (foe) strike(thrower, foe, { type: ELEMENT.WATER, kind: 'physical', power: T.FLYING_FISH, echo: true });
    beat('effect', { actor: thrower.uid, name: 'Flying Fish', cells: [cell], cellSide: 1 - side, fish });
    settleFallen();
  };

  /** The cage is open. Whoever was in it has a place of its own on the other side from now on. */
  function recruit(cage) {
    const side = 1 - cage.side;
    const [cell] = draw(freeCells(side), 1);
    if (!cell || !cage.holds) return;
    battle.effect(cage, 'Out of the cage', () => { summon(cage.holds.id, side, cell, null, cage.holds.level); }, [cell], side, { always: true });
    recruits.push({ ...cage.holds, side });
  }

  /** Uses its special, whatever that takes. */
  const cast = (unit) => {
    const named = titled(unit, specialOf(unit));
    // Whoever else was called up by the same one, and has this special too, has to begin anew (the friend).
    if (named.empties) for (const twin of teams[unit.side]) if (twin.alive && twin !== unit && twin.owner === unit.owner && twin.def_.special?.empties) twin.charge = 0;
    const move = unit.boss?.casts && named.power ? { ...named, power: named.power * unit.boss.casts } : named;
    if (move.aim === 'mate' && pets(unit.side).length < 2) surrender(unit, move);
    else if (move.beams) beam(unit, move);
    else if (move.flings) fling(unit, move);
    else if (move.commands) command(unit, move);
    else if (move.incubates) incubate(unit, move);
    else if (move.hides) {
      // A bite first, and then there are nine chests (the friend).
      if (present(1 - unit.side).length) swingAt(unit, null, false);
      if (unit.alive && !over()) hide(unit, move);
    } else if (move.pelts) pelt(unit, move);
    else if (move.grows) sprout(unit, move);
    else if (move.modifies) modify(unit, move);
    else if (move.volleys) attack(unit, move, true, { among: [...new Set(draw(standing(1 - unit.side), move.volleys).map(inFrontOf))] });
    else if (move.attack === 'support') support(unit, move, true);
    else if (move.attack === 'storm') brew(unit, move, true);
    else if (move.attack === 'wild') wild(unit, move, true);
    else if (move.attack === 'curse') curse(unit, move, true);
    // Whoever is wrapped up over there and has a last turn stands in one of those cells itself, and does not count.
    else if (SHAPES[move.shape].fixed && !shapeCells(move.shape).some((cell) => (at(1 - unit.side, cell) ?? unit) !== unit)) throwFit(unit, move);
    else if (move.drags) dragUnder(unit, move);
    else if (move.hurl) hurl(unit, move);
    else if (move.lane) sweep(unit, move);
    else if (move.times) rampage(unit, move);
    else attack(unit, move, true);
  };

  /**
   * A special that `calls` for an ally with that passive: beside its user, it uses its own at once. It is not its
   * turn and costs it no charge, and it calls for nobody in return, or two of them would never stop.
   */
  const callOn = (unit, passive) => {
    if (!unit.alive || over()) return;
    const mate = standing(unit.side).find((ally) => ally.passives.includes(passive) && areAdjacent(ally.cell, unit.cell));
    if (!mate || mate.status.stun || !specialOpen(mate)) return;
    called = true;
    cast(mate);
    called = false;
  };

  function act(unit) {
    const { recovers, status: { taunt } } = unit;
    /** One turn out of sight is over with it. One it gained in that very turn stays. */
    const hid = Boolean(unit.status.stealth);
    if (pulled.length) unwrap(unit, ({ until }) => !until);
    takeTurn(unit);
    if (hid) spend(unit, 'stealth');
    // It had its turn after the one it lost. If it lost this one to a stun as well, it starts anew.
    if (unit.recovers === recovers) unit.recovers = null;
    // It is over with the turn it was for, whatever became of that. One picked up during it stays.
    if (taunt && unit.status.taunt === taunt) delete unit.status.taunt;
  }

  /** What a status does every round where that goes by full health. */
  const shareOf = (unit, key) => { const { base = 0, each } = T.SWAMP[key]; const { amount, power = 1 } = unit.status[key]; return Math.max(1, Math.round(unit.maxHp * (base + each * amount) * power)); };

  /** A turn lost to a stun. `recovers` says which one it was: no Stun Counter sticks to it until its next one is over (see inflict and act). */
  const sitOut = (unit) => { delete unit.status.stun; delete unit.status.counter; unit.recovers = actions; };

  function takeTurn(unit) {
    unit.acted = true;
    charging = null;
    unit.stats.actions += 1;
    actions += 1;
    spend(unit, 'slow');
    const { lifebloom } = unit.status;
    if (lifebloom) {
      battle.effect(unit, 'Lifebloom', () => heal(unit, swamp ? shareOf(unit, 'lifebloom') : Math.round(lifebloom.amount * T.LIFEBLOOM * lifebloom.power), byUid.get(lifebloom.source)), [unit.cell], unit.side, { quick: true });
      if (!unit.alive) return;
      shed(unit, 'lifebloom', T.LIFEBLOOM_ENDS);
    }
    // Stone does nothing at all, and only an attack gets it out of that. A stun on top of it passes meanwhile.
    if (unit.status.petrify) {
      if (unit.status.stun) sitOut(unit);
      beat('stunned', { actor: unit.uid, petrified: true });
      return;
    }
    // The lost turn takes the Stun Counters along too, so nobody is stunned for good.
    if (unit.status.stun) {
      sitOut(unit);
      beat('stunned', { actor: unit.uid });
      return;
    }
    if (unit.status.bribed) {
      delete unit.status.bribed;
      beat('stunned', { actor: unit.uid, bribed: true });
      return;
    }
    // As in the Pet Battler: charge comes first, and reaching 100 fires the special at once.
    if (canCharge(unit)) {
      const times = unit.status.energized ? 2 : 1;
      const lift = liftOf(unit);
      charging = { ...rollCharge(unit), times, ...(lift > 1 && { lift }) };
      addCharge(unit, charging.kept * times * lift);
    }
    spend(unit, 'energized');
    // Every stack has its own chance to cost the turn, and one goes when it does.
    if (unit.status.paralyzed && rng.float() >= (1 - T.PARALYZE_CHANCE) ** unit.status.paralyzed.amount) {
      spend(unit, 'paralyzed');
      beat('stunned', { actor: unit.uid, paralyzed: true });
      return;
    }
    let dare = dareOf(unit);
    const special = !dare && unit.charge >= T.CHARGE_MAX && specialOpen(unit);
    if (special && unit.status.shunt) {
      delete unit.status.shunt;
      unit.shunted = true;
      unit.charge = T.SHUNT_CHARGE;
      beat('stunned', { actor: unit.uid, shunted: true });
      return;
    }
    // The others can all be waiting for a last turn. Then there is nobody to face.
    if (!present(1 - unit.side).length) {
      charging = null;
      beat('effect', { actor: unit.uid, name: 'Nobody left to face', cells: [unit.cell], cellSide: unit.side, quick: true });
      return;
    }
    fire(unit, 'onTurnStart', { battle });
    // Whoever cleaned a Taunt off itself just now is free of it.
    if (!unit.status.taunt) dare = null;
    if (special) unit.charge = 0;
    if (unit.def_.role === ROLE.SUPPORT) for (const ally of standing(unit.side)) if (ally !== unit) addCharge(ally, T.SUPPORT_BOOST);
    // One picked up during this very action is spared, so it always costs a full one.
    const cursed = Boolean(unit.status.curse);

    if (!special && !dare && gather(unit, 'onTurn', { battle }).rests) {
      // It had something better to do than attack.
      charging = null;
    } else if (!special) {
      let target = null;
      // Two attacks from two blades are for the same target. More of them, for being fast, pick a new one each time.
      const extra = unit.status.swift?.amount ?? 0;
      const fresh = extra || valueOf(unit, 'scatters');
      const swings = multiply(unit, 'swings') + extra;
      for (let i = 0; i < swings && unit.alive && !over() && present(1 - unit.side).length; i += 1) {
        cross(unit, unit.def_.attack);
        if (!unit.alive || over()) break;
        target = swingAt(unit, dare ?? (fresh ? null : target), i > 0);
        cross(unit, unit.def_.attack, true);
      }
      // Whoever is taunted does nothing but attack.
      if (unit.def_.specials && !dare && unit.alive && !over()) followUp(unit);
    } else {
      cross(unit, unit.def_.special);
      if (unit.alive && !over()) cast(unit);
      cross(unit, unit.def_.special, true);
      if (unit.def_.special.calls) callOn(unit, unit.def_.special.calls);
    }
    if (cursed) spend(unit, 'curse');
    if (!over()) payHearts(unit);
    wander(unit);
    if (unit.alive && !over()) fire(unit, 'onTurnOver', { battle });
  }
  /** A turn, and then the last turn of everyone it knocked out. */
  const turn = (unit) => {
    act(unit); lastTurns();
    while (encores.length && !over()) {
      const { unit: next, counts } = encores.shift();
      if (!here(next) || next.fading) continue;
      const had = next.acted;
      act(next);
      if (!counts) next.acted = had;
      lastTurns();
    }
  };

  /* ── ROUNDS ────────────────────────────────────────────────────── */

  const DOTS = [['burn', T.BURN_PER_STACK], ['poison', T.POISON_PER_STACK], ['toxic'], ['bleed', T.BLEED_PER_STACK]];
  /** Everything that hurts a unit every round does, once. Whoever burnt to death goes on the list. */
  function dotsOn(unit, burnt = [], only = null) {
    for (const [key, each] of DOTS) {
      const on = unit.status[key];
      if (!unit.alive || !on || (only && only !== key)) continue;
      const eased = emblems?.[unit.side]?.eases?.[key];
      const toll = (swamp || !each ? shareOf(unit, key) : Math.round(on.amount * each * (on.power ?? 1))) * (flagOf(1 - unit.side)?.worsens?.[key] ?? 1);
      loseHp(unit, eased ? Math.max(1, Math.round(toll * eased)) : toll, byUid.get(on.source));
      note(unit, { statuses: [key] });
      if (key === 'burn' && !unit.alive) burnt.push(unit);
      // A banner can have cleared all of it just now.
      if (unit.alive && key !== 'bleed' && unit.status[key]) shed(unit, key, swamp || !each ? T.SWAMP[key].ends : T.WEAR_OFF);
    }
    const { brood } = unit.status;
    if (!unit.alive || !brood || only) return;
    const { source } = brood;
    brood.amount -= 1;
    if (brood.amount <= 0) { delete unit.status.brood; later.push(() => hatch(source, rng.die(T.BROOD_HATCHES))); }
    loseHp(unit, Math.max(1, Math.round(unit.maxHp * T.BROOD)), byUid.get(source));
    note(unit, { statuses: ['brood'] });
  }

  const endRound = () => {
    // A random order, and it stops once a squad is down, so a fight always has one winner.
    const order = units.filter((u) => (here(u) || (u.alive && (u.away?.mire || u.away?.wrap))) && !u.decoy).map((u) => [rng.float(), u]).sort((x, y) => x[0] - y[0]);
    const burnt = [];
    for (const [, unit] of order) {
      if (over()) break;
      const { zaptap } = unit.status;
      dotsOn(unit, burnt);
      if (unit.alive && unit.status.ingrain) { heal(unit, shareOf(unit, 'ingrain'), unit); spend(unit, 'ingrain'); }
      if (unit.alive && flagOf(unit.side)?.mends && isPet(unit)) heal(unit, Math.round(unit.maxHp * flagOf(unit.side).mends), unit);
      if (unit.status.concealed) spend(unit, 'concealed');
      spend(unit, 'rend');
      if (zaptap && (zaptap.rounds -= 1) <= 0) delete unit.status.zaptap;
      if (unit.alive) fire(unit, 'onRoundEnd', { battle });
      if (unit.alive && unit.shield && stagnation.level) {
        const [kept, passing] = [unit.shield, passingOf(unit)].map((held) => Math.floor(held * (1 - stagnation.fade)));
        note(unit, { broke: unit.shield - kept });
        Object.assign(unit, { shield: kept, passing });
      }
    }
    if (hits.length) beat('roundEnd');
    for (const ash of burnt) for (const unit of standing(1 - ash.side)) if (!over()) fire(unit, 'onBurntOut', { fallen: ash, battle });
    settleFallen();
    lastTurns();
    for (const unit of [...units]) if (unit.away && !cellless(unit) && !over() && (!unit.away.mire || round >= unit.away.until || !(unit.away.prey ?? unit).alive || !(unit.away.by ?? unit).alive)) comeBack(unit);
    lastTurns();
    // Whoever is wrapped up in mist has missed all of a round by now, and is back for the next one.
    for (const one of pulled) if (one.away?.until <= round && !over()) unwrap(one.away.by, ({ until }) => until <= round);
    for (const unit of [...units]) if (here(unit) && !over()) fire(unit, 'onRoundOver', { battle });
    lastTurns();
    for (const road of roads) if (!road.whileUp) road.left -= 1;
    roads = roads.filter((road) => road.whileUp || road.left > 0);
  };

  /** The side that goes as a whole before the other one, while someone who `leads` it stands. With one on both sides neither does. */
  const leader = () => { const led = [0, 1].map((s) => standing(s).some((u) => valueOf(u, 'leads'))); return led[0] === led[1] ? null : Number(led[1]); };

  // What was raised for good in an earlier fight still is, and then it has the health and the charge it came out with.
  for (const unit of units) {
    const { carry } = unit;
    if (!carry) continue;
    for (const [status, by] of carry.raised ?? []) raise(unit, by, status);
    if (carry.hp !== undefined) unit.hp = Math.max(1, Math.min(unit.maxHp, carry.hp));
    if (carry.shield) unit.shield = Math.min(Math.round(unit.maxHp * T.SHIELD_CAP), carry.shield);
    if (carry.charge !== undefined) unit.charge = Math.min(T.CHARGE_MAX, carry.charge);
  }
  for (const unit of units) if (unit.def_.special?.none) unit.charge = 0;
  for (const unit of units) if (valueOf(unit, 'startsCharged')) unit.charge = T.CHARGE_MAX;
  if (emblems && !volley) for (const unit of units) {
    const { starts = 0, blocks = 0 } = flagOf(unit.side) ?? {};
    if (starts && isPet(unit) && unit.def_.special && !unit.def_.special.none) unit.charge = Math.min(T.CHARGE_MAX, unit.charge + starts);
    if (blocks && isPet(unit)) unit.status.block = { power: 1, ...unit.status.block, amount: (unit.status.block?.amount ?? 0) + blocks };
  }
  // Whatever lives in somebody as the fight starts.
  if (!volley) units.filter((unit) => unit.rider).forEach((host, i) => {
    const rider = { ...createUnit({ id: host.rider, cell: host.cell, level: host.level }, host.side), uid: `${host.side === 0 ? 'a' : 'b'}-phage-${i + 1}` };
    teams[host.side].push(rider);
    units.push(rider);
    byUid.set(rider.uid, rider);
    moveIn(rider, host);
  });
  hits = [];

  /** Everyone in the second team does its thing once, on whoever is in the way. */
  const barrage = (unit, move) => {
    const cells = move.everyone ? CELLS : move.scatter ? draw(CELLS, move.scatter) : CELLS.filter((cell) => rowOf(cell) === rowOf(unit.cell)).sort((a, b) => depthOf(b) - depthOf(a));
    const foeSide = 1 - unit.side;
    const shot = { move, special: false, actor: unit.uid, target: null, cells, cellSide: foeSide, swing: 0 };
    beat('windup', shot);
    for (const foe of cells.map((cell) => at(foeSide, cell)).filter(Boolean)) {
      const body = move.power ? strike(unit, foe, move) : foe;
      if (body?.alive) for (const effect of move.inflict ?? []) inflict(unit, body, effect);
    }
    beat('impact', shot);
    settleFallen();
  };
  if (volley) {
    beat('calm');
    for (const unit of draw(teams[1].filter((u) => !u.decoy), teams[1].length)) {
      if (over() || !unit.alive || !present(0).length) break;
      charging = null;
      if (unit.def_.barrage) barrage(unit, unit.def_.barrage); else swingAt(unit, null, false);
      lastTurns();
    }
    beat('calm');
  }

  // A coin flip decides who opens. After that the teams keep swapping, across rounds too, unless one of them has a leader.
  let side = rng.coin() ? 0 : 1;

  while (!volley && !over() && round < T.ROUND_LIMIT) {
    round += 1;
    stagnation = stagnationAt(round);
    for (const unit of units) { unit.acted = unit.decoy; unit.hurt = 0; }
    dry = [0, 1].map((s) => !puddles.some(({ side: there, kind, small }) => there === s && kind === 'toxic' && !small));
    beat('round');
    if (round === 1 && emblems) for (const of of [0, 1]) {
      const { voids = 0 } = flagOf(of) ?? {};
      const able = !voids ? [] : teams[of].filter((unit) => unit.alive && isPet(unit) && !cellless(unit) && !unit.def_.scenery);
      const drawn = able.length ? Array.from({ length: voids }, () => rng.pick(able)) : [];
      const lucky = [...new Set(drawn)];
      if (lucky.length) battle.effect(lucky[0], 'Void Level', () => lucky.forEach((unit) => empower(unit, drawn.filter((one) => one === unit).length)), lucky.map(({ cell }) => cell), of);
    }
    // Whoever is not there yet arrives before anything else happens, and that can be the end of a fight already.
    if (round === 1) for (const unit of [...units].sort((a, b) => Boolean(b.entering) - Boolean(a.entering))) if (!over()) fire(unit, 'onFightStart', { battle });
    // Whoever laid an egg hatches first, so it is there for everything else.
    for (const unit of units.filter((u) => u.egg)) {
      const free = freeCells(unit.side);
      if (!free.length || over()) continue;
      // Whatever raised its stats still does, and shows.
      const status = { ...unit.scars, ...Object.fromEntries(Object.entries(unit.raises ?? {}).map(([key, amount]) => [key, { amount }])) };
      Object.assign(unit, { egg: false, alive: true, hp: 1, cell: rng.pick(free), status });
      unit.stats.fellIn = 0;
      fire(unit, 'onHatched', { battle });
      // It came down in that cell like anyone who moves, so a puddle there goes off.
      if (unit.alive && !over()) battle.effect(unit, 'Hatches in a puddle', () => wade(unit), [unit.cell], unit.side, { quick: true });
    }
    if (swamp) startInAnyOrder();
    else {
      for (const unit of [...units]) if (here(unit) && !over()) fire(unit, 'onRoundStart', { battle, round });
      lastTurns();
      strikeStorms();
    }

    // Whoever always acts first does, unless it is Slowed or the other side goes before it. After that the teams take turns, starting with the other one.
    // Whoever `opens` a fight goes before all of them, in the first round only.
    const opens = (u) => round === 1 && Boolean(valueOf(u, 'opens'));
    // In the swamp several of those go in any order as well.
    const early = units.filter((u) => valueOf(u, 'actsFirst') || opens(u));
    for (const unit of (swamp ? draw(early, early.length) : early).sort((a, b) => opens(b) - opens(a) || (swamp ? 0 : (a.side === side ? 0 : 1) - (b.side === side ? 0 : 1)))) {
      if (over() || !here(unit) || unit.acted || unit.status.slow || (leader() === 1 - unit.side && !opens(unit))) continue;
      turn(unit);
      side = 1 - unit.side;
    }

    while (!over()) {
      const ready = [0, 1].map((s) => standing(s).filter((u) => !u.acted));
      if (!ready[0].length && !ready[1].length) break;
      const prompt = ready.map((list) => list.filter((u) => !u.status.slow));
      if (swamp && (prompt[0].length || prompt[1].length)) {
        // In the swamp the sides do not take turns: anybody can be next (the owner, 31 December 2026). Whoever leads or always acts first still goes before the others.
        const first = leader();
        const all = first !== null && prompt[first].length ? prompt[first] : prompt.flat();
        const eager = all.filter((u) => valueOf(u, 'actsFirst'));
        turn(rng.pick(eager.length ? eager : all));
      } else if (prompt[0].length || prompt[1].length) {
        const first = leader();
        if (first !== null && prompt[first].length) side = first;
        if (!prompt[side].length) side = 1 - side;
        // Whoever always acts first and had to wait for the other side is the first of its own.
        const eager = prompt[side].filter((u) => valueOf(u, 'actsFirst'));
        turn(rng.pick(eager.length ? eager : prompt[side]));
        side = 1 - side;
      } else {
        // Only the Slowed are left. They go in any order, whichever side they are on.
        const unit = rng.pick(ready.flat());
        turn(unit);
        side = 1 - unit.side;
      }
    }
    if (!over()) endRound();
  }

  const winner = over() ? 1 - emptied : null;
  for (const unit of units) if (unit.away?.wrap) { unit.cell = unit.away.home; unit.away = null; }
  pulled = [];
  for (const unit of units) if (!cellless(unit)) unit.away = null;
  // The captain won it with a last turn, and stays up as well.
  if (captain?.fading && winner === captain.side) Object.assign(captain, { alive: true, fading: false, hp: 1 });
  // A last turn that won the fight is never over, so whoever took it is still up, just.
  if (winner !== null && !firm(winner)) {
    const last = teams[winner].filter((u) => u.fading && isPet(u)).sort((a, b) => b.alive - a.alive)[0];
    // There can be nobody, when the last of both sides went under together.
    if (last) Object.assign(last, { alive: true, fading: false, hp: 1 });
  }
  for (const unit of units) if (unit.fading) { Object.assign(unit, { alive: false, fading: false, hp: 0, status: {} }); unit.stats.fellIn = round; }
  // A decoy or a minion with nobody left to stand by goes too.
  for (const unit of units) if (!isPet(unit) && !pets(unit.side).length) Object.assign(unit, { hp: 0, alive: false });
  if (!volley) beat('end', { winner });

  return {
    seed, winner, rounds: round, actions, beats, puddles, ...(recruits.length && { recruits }), ...(emblems?.some((flag) => flag?.banner) && { bannerUsed: banners.map((left, of) => Boolean(flagOf(of)?.banner) && !left) }),
    /** How everyone came out of it, for a next fight. */
    after: units.filter((u) => !u.owner && !u.decoy).map((u) => ({ id: u.id, side: u.side, cell: u.cell, alive: u.alive, ...(u.egg && { egg: true }), hp: u.hp, maxHp: u.maxHp, shield: u.shield - passingOf(u), charge: u.charge, status: u.egg ? { ...u.scars } : u.status, memo: u.memo, raised: u.raised ?? [] })),
    stats: units.filter(isPet).map((u) => ({
      uid: u.uid, id: u.id, side: u.side, cell: u.cell, ace: u.ace, alive: u.alive, hp: u.hp, maxHp: u.maxHp, ...u.stats,
    })),
  };
}
