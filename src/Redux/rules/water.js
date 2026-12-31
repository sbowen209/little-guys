/**
 * @file rules/water.js
 * @description A visit to the fishing hole. How one cast goes is the Swamp's (src/Adventure/rules/fishing.js), and so are the log and the rod (angler.js).
 *
 *   fishing = { step, of, nth, lure, prev, on, called, got, angler, scars }
 *     step   'lure' to choose one, 'line' with a fish on it, 'fish' when the Koi lets you choose, 'rod' when a perfect one makes a rod of your choice stronger,
 *            'landed' when one is caught or gone
 *     got    [{ fish, item, perfect }] what you caught here     hooked   what else was on the hook (rules/run.js)
 */
import { BAIT, FISH, LASTING, LURE, LURES } from '../../Adventure/data/fish.js';
import { caughtAs } from '../../Adventure/data/items.js';
import { UPGRADE, isPerfect, strengthen, writeDown } from '../../Adventure/rules/angler.js';
import { biteOf, castLine, hook } from '../../Adventure/rules/fishing.js';
import { LURE_BAR, MEETS } from '../data/finds.js';

/** The Bramblelure has to be earned first: its bar fills up with every fish you catch at the fishing hole of a run (LURE_BAR in data/finds.js). */
export const OWNED = Object.keys(LURES).filter((id) => !LURES[id].needs);
export const BRAMBLE = 'maiev_bramblelure';
/** In the Redux it helps with every fish, and not with every cast, and it has the friend's own picture. */
export const LURES_HERE = { ...LURES, [BRAMBLE]: { ...LURES[BRAMBLE], says: `With every fish, another one of your five rods rolls up to ${LURE} higher.`, art: 'bramblelure' } };
export const ownedBy = ({ taming }) => ((taming?.lure ?? 0) >= LURE_BAR.need ? Object.keys(LURES) : OWNED);
/** The last fish of the list. It only comes by itself, 1 time in 100, wherever you fish: the Koi cannot call it (the friend, 31 December 2026). */
export const FINAL = FISH.at(-1);
export const CALLED = FISH.filter((one) => one !== FINAL).map(({ id }) => id);
/** After so many tries for another fish than the last one, the next larger one comes. */
const PATIENCE = 20;

export const begin = (angler) => ({ step: 'lure', of: MEETS + (angler?.tries ?? 0), nth: 0, lure: null, prev: null, on: null, got: [], angler: angler ?? null });
export const choices = ({ step }) => ({ lure: ['lure'], line: ['cast'], fish: ['fish'], rod: ['rod'], landed: ['reel'] }[step]);

const isTwin = ({ lure, prev }, id) => lure === 'seres_sapphire' && prev === id;
/** The Bramblelure makes one of the five rods 8 stronger, and another one with every fish (the friend). */
const helped = (run, { lure, rod }, roll) => { const others = run.log.rods.map((_, i) => i).filter((i) => i !== rod); return lure === BRAMBLE ? others[roll(others.length) - 1] : null; };
const bite = (run, fishing, id, roll) => ({ ...fishing, step: 'line', nth: fishing.nth + 1, on: hook(id, run.scars?.[id]), last: null, rod: helped(run, fishing, roll) });
function next(run, fishing, roll) {
  if (fishing.called) return { ...fishing, step: 'fish', on: null, called: false };
  let id = biteOf(roll(BAIT));
  // Another try is never for the last one, or it would come more often than it should.
  for (let i = 0; i < PATIENCE && isTwin(fishing, id); i += 1) id = biteOf(roll(FINAL.from - 1));
  if (isTwin(fishing, id)) id = CALLED[(CALLED.indexOf(id) + 1) % CALLED.length];
  return bite(run, fishing, id, roll);
}

const ACTS = {
  lure: (run, { id }, roll) => ({ fishing: next(run, { ...run.here.fishing, lure: id }, roll) }),
  fish(run, { id }, roll) {
    if (!CALLED.includes(id)) throw new Error(`The Koi cannot call ${id}.`);
    return { fishing: bite(run, run.here.fishing, id, roll) };
  },
  cast(run, _, roll) {
    const { fishing } = run.here;
    const { cast, on } = castLine(fishing.on, roll, fishing.angler ? [fishing.angler.points] : [], run.log.rods.map((sides, i) => (i === (fishing.rod ?? null) ? sides + LURE : sides)));
    const shown = { ...cast, on: fishing.on, fish: fishing.on.fish };
    if (!cast.end) return { fishing: { ...fishing, on, last: shown }, water: { cast: shown } };
    const { fish } = on;
    const isCaught = cast.end === 'caught';
    const scars = { ...run.scars };
    if (fish === LASTING) { if (on.hp && !isCaught) scars[fish] = on.hp; else delete scars[fish]; }
    const now = { ...fishing, on, last: shown, step: 'landed', prev: fish, called: fish === 'kankerous_koi' };
    if (!isCaught) return { fishing: now, scars, water: { cast: shown } };
    const perfect = isPerfect(on);
    let { log, isNew, isFirstPerfect } = writeDown(run.log, fish, perfect);
    const landed = { fish, perfect, isNew, isFirstPerfect };
    if (isNew) { landed.upgrade = { rod: roll(log.rods.length) - 1, by: roll(UPGRADE) }; landed.upgrade.from = log.rods[landed.upgrade.rod]; log = strengthen(log, landed.upgrade.rod, landed.upgrade.by); }
    if (perfect) landed.sex = roll(2) === 1 ? 'm' : 'f';
    const item = landed.sex ? caughtAs(fish, landed.sex) : fish;
    return { fishing: { ...now, step: isFirstPerfect ? 'rod' : 'landed', landed, got: [...fishing.got, { fish, item, perfect }] }, log, scars, haul: { ...run.haul, [item]: (run.haul[item] ?? 0) + 1 }, water: { cast: shown, landed } };
  },
  /** Which rod the first perfect one of a kind makes stronger. */
  rod(run, { at }, roll) {
    const by = roll(UPGRADE);
    return { fishing: { ...run.here.fishing, step: 'landed' }, log: strengthen(run.log, at, by), water: { upgrade: { rod: at, by, from: run.log.rods[at] } } };
  },
  /** The next one, or back to land. */
  reel(run, _, roll) {
    const fishing = { ...run.here.fishing, landed: null };
    return fishing.nth < fishing.of ? { fishing: next(run, fishing, roll) } : { over: fishing };
  },
};

export const act = (what, { done }) => (run, args, roll) => {
  const { fishing, over, water = {}, ...changes } = ACTS[what](run, args, roll);
  const now = { ...run, ...changes, here: { ...run.here, fishing: fishing ?? over } };
  return { run: over ? done(now, { loot: Object.entries(over.got.reduce((sum, { item }) => ({ ...sum, [item]: (sum[item] ?? 0) + 1 }), {})).map(([item, n]) => ({ item, n })), fished: over.of, caught: over.got.length }) : now, show: { water } };
};
