/**
 * @file tests/original.mjs
 * @description Runs the engine the game had before (original-engine.txt, the React hook as it
 * was at 8d63d67, unchanged), with a stand-in for React, no waiting, and dice we hand it.
 * It is here so the rules can be held against it, and is not part of the game.
 */

import { readFileSync } from 'node:fs';

const swap = (source, from, to) => {
  if (!source.includes(from)) throw new Error(`original-engine.txt has changed: ${from}`);
  return source.replace(from, to);
};

let source = readFileSync(new URL('./original-engine.txt', import.meta.url), 'utf8');
source = swap(source, "import { useState, useCallback } from 'react';", `
const setTimeout = (done) => queueMicrotask(done);
const useCallback = (fn) => fn;
const useState = (first) => globalThis.__original.useState(first);`);
// The announcer's lines used the same random numbers as the dice.
source = swap(source, 'lines[Math.floor(Math.random() * lines.length)]', 'lines[0]');
source = swap(source, 'Math.floor(Math.random() * max) + 1', 'globalThis.__original.roll(max)');
const { useRaceEngine } = await import(`data:text/javascript,${encodeURIComponent(source)}`);

/** Plays a race and returns what everyone could see: who began, both racers after every turn, and every picture that flashed up. */
export async function runOriginal({ racers, roll, laps }) {
  const slots = [];
  let next = 0;
  const flashes = [];
  globalThis.__original = {
    roll,
    useState: (first) => {
      const i = next;
      next += 1;
      if (!(i in slots)) slots[i] = first;
      return [slots[i], (value) => {
        slots[i] = typeof value === 'function' ? value(slots[i]) : value;
        if (value?.type) flashes.push(value);
      }];
    },
  };
  const given = racers.map(({ name, stats, passives }) => ({ name, racingStats: stats, passives, laps }));
  const draw = () => { next = 0; return useRaceEngine(given); };

  await draw().executeInitiative();
  const began = draw().activeRacerIndex;
  const turns = [];
  while (!draw().isFinished) {
    await draw().takeTurn();
    turns.push(draw().racers.map((r) => ({
      position: r.position,
      dazed: r.isPenalized,
      advantage: r.hasAdvantage,
      resilient: r.isResilient,
      strides: r.striderStacks,
      used: ['headstrong', 'cornerDemon', 'jumper', 'tunneling'].filter((key) => r[`${key}Used`]),
    })));
  }
  const { winner } = draw();
  return { began, turns, flashes, winner: given.findIndex((r) => r.name === winner.name) };
}
