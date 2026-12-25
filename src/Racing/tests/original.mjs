/**
 * @file tests/original.mjs
 * @description Runs the first version of the race, word for word as it was in
 * src/hooks/useRaceEngine.js (original/useRaceEngine.js.txt), outside React and without waiting.
 * It is here only to be raced against.
 */

import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('./original/useRaceEngine.js.txt', import.meta.url), 'utf8');

/** Every change made to the original so it can run here. Each must fit exactly once. */
const swap = (text, from, to) => {
  if (text.split(from).length !== 2) throw new Error(`Expected exactly one: ${from}`);
  return text.replace(from, () => to);
};
const runnable = [
  ["import { useState, useCallback } from 'react';", ''],
  ['export function useRaceEngine', 'return function useRaceEngine'],
  // The announcer's lines were picked with the same Math.random as the dice.
  ['lines[Math.floor(Math.random() * lines.length)]', '`${category}|{name}`'],
  ['Math.floor(Math.random() * max) + 1', 'roll(max)'],
  ['new Promise(resolve => setTimeout(resolve, ms / gameSpeed))', 'Promise.resolve()'],
].reduce((text, [from, to]) => swap(text, from, to), source);

/** Just enough of React for one component: state in slots, and a render whenever you ask. */
const fakeReact = () => {
  const slots = [];
  let at = 0;
  return {
    begin: () => { at = 0; },
    useCallback: (f) => f,
    useState: (initial) => {
      const i = at;
      at += 1;
      if (!(i in slots)) slots[i] = initial;
      return [slots[i], (next) => { slots[i] = typeof next === 'function' ? next(slots[i]) : next; }];
    },
  };
};

const PASSIVE_FLAGS = { headstrongUsed: 'headstrong', cornerDemonUsed: 'corner_demon', jumperUsed: 'jumper', tunnelingUsed: 'tunneling' };
const stateOf = (r) => ({
  at: r.position,
  slowed: r.isPenalized,
  charged: r.hasAdvantage,
  resilient: r.isResilient,
  strides: r.striderStacks,
  used: Object.entries(PASSIVE_FLAGS).filter(([flag]) => r[flag]).map(([, id]) => id).sort(),
  turns: r.turnCount,
});

/** `roll(sides)` is asked for every die. Returns what happened, in the words of tests/race.test.mjs. */
export async function runOriginal(entrants, roll) {
  const react = fakeReact();
  const useRaceEngine = new Function('useState', 'useCallback', 'roll', runnable)(react.useState, react.useCallback, roll);
  const render = () => { react.begin(); return useRaceEngine(entrants.map((e) => ({ ...e, laps: 1 }))); };

  let engine = render();
  await engine.executeInitiative();
  engine = render();
  const first = engine.activeRacerIndex;
  const turns = [];
  while (!engine.isFinished) {
    const actor = engine.activeRacerIndex;
    const before = engine.logs.length;
    await engine.takeTurn();
    engine = render();
    turns.push({ actor, racers: engine.racers.map(stateOf), said: engine.logs.slice(before) });
  }
  return { first, turns, winner: engine.racers.findIndex((r) => r.engineId === engine.winner.engineId) };
}
