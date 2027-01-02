/** Somebody who plays a whole run by itself, for the tests and for tools/runs.mjs. `greedy` uses what it has. */
import { living, act, choices } from '../rules/run.js';
import { THINGS } from '../data/things.js';
import { READY } from '../data/heroes.js';
import { draw, fullOf, healthOf } from '../rules/army.js';
import { newBook } from '../rules/book.js';
import { ownedBy } from '../rules/water.js';

/** A new book with the heroes in a random order, as whoever comes first sets out first. */
export const anyBook = (roll) => ({ ...newBook(), order: draw(READY, READY.length, roll) });
export const rollFrom = (rng) => (n) => 1 + Math.floor(rng.float() * n);
/** Below this share of its health the hero goes home at a Rest. */
const TIRED = 0.3;

export function play(run, rng, { onAct = null, stopTired = true } = {}) {
  const roll = rollFrom(rng);
  const pick = (list) => list[roll(list.length) - 1];
  let now = run;
  const go = (what, args) => { const before = now; const { run: next, show } = act(now, what, args, roll); now = next; onAct?.({ before, what, args, run: now, show }); };
  for (let step = 0; step < 2500 && now.phase !== 'end'; step += 1) {
    const can = choices(now);
    if (can.includes('use')) {
      const thing = pick(Object.keys(now.items).filter((id) => { const { when } = THINGS[id]; return when === (now.phase === 'rest' ? 'rest' : now.here.kind === 'treasure' ? 'cards' : 'setup') && id !== 'smoke_bomb'; }));
      const hurt = living(now).filter((one) => THINGS[thing]?.on !== 'pet' || !one.captain).toSorted((a, b) => healthOf(a) / fullOf(a) - healthOf(b) / fullOf(b))[0];
      if (thing && hurt && (!THINGS[thing].does.heal || healthOf(hurt) / fullOf(hurt) < 0.75)) { const { on } = THINGS[thing]; go('use', { thing, on: ['ally', 'pet'].includes(on) ? hurt.id : on === 'foe' ? now.here.foes[0].cell : null }); continue; }
    }
    // Now and then it walks on, or pays, and it never wins more than two riddles in three.
    const others = can.filter((one) => one !== 'use' && one !== 'place');
    const what = others.length > 1 && others.includes('stand') ? (roll(5) === 1 ? others.find((one) => one !== 'stand') : 'stand') : others[0];
    if (what === 'rest') { const hero = now.army.find((one) => one.captain); go(stopTired && healthOf(hero) / fullOf(hero) < TIRED ? 'home' : 'rest'); continue; }
    const args = {
      meet: { seed: roll(2 ** 31) }, fight: { seed: roll(2 ** 31) }, ally: { id: pick(living(now)).id }, pet: { id: pick(living(now).filter((one) => !one.captain))?.id }, rod: { at: roll(5) - 1 }, fish: { id: pick(['goop_guppy', 'poison_puffer']) }, lure: { id: pick([...ownedBy(now), 'none']) },
      riddle: { kind: pick(['mind', 'body', 'will']) }, answer: { value: now.here?.riddle?.kind === 'mind' ? now.here.riddle.fill + roll(3) * 20 : roll(3) > 1 },
      trade: { at: roll(now.here?.offers?.length ?? 1) - 1 },
      card: { at: pick([0, 1, 2, 3].slice(0, now.here?.cards?.length ?? 3).filter((at) => !now.here?.taken?.some((one) => one.at === at))) },
    }[what];
    go(what, args);
  }
  return now;
}
