/**
 * @file ui/loops.js
 * @description The movements that repeat: a gallop, its dust and wind, a die that is shaken, and the
 * fire and lightning round the statue, and a pennant in the wind.
 *
 * They are started by script, not by race.css, for one reason. A CSS animation sends an event at the end
 * of every cycle, and React listens for it, so each short cycle wakes the page. A gallop with its dust
 * and wind did that up to 25 times a second. These send nothing, and the browser moves them by itself.
 * Movements that happen once are in race.css.
 */

import { useEffect, useLayoutEffect, useRef } from 'react';

const SOFT = 'ease-in-out';
/**
 *   frames(n)   n is 1 when the picture looks right and -1 when it looks left
 *   time        of one cycle at 1x, in milliseconds
 *   back        every other cycle runs backwards
 *   paced       goes along with the speed of the race. The others are always as fast
 *   light       runs on a phone too. The others are left out there: hard to see, and costly
 */
const LOOPS = {
  idle: { time: 2800, ease: SOFT, frames: () => ['scaleY(1)', 'scaleY(1.018)', 'scaleY(1)'].map((transform) => ({ transform })) },
  ready: { time: 300, ease: SOFT, back: true, paced: true, light: true, frames: (n) => [{ transform: 'translateY(0) rotate(0deg)' }, { transform: `translateY(-3px) rotate(${n * -2}deg)` }] },
  gallop: { time: 270, ease: SOFT, paced: true, light: true, frames: (n) => [`translateY(0) rotate(${n * 2.5}deg)`, `translateY(-11px) rotate(${n * -3.5}deg)`, `translateY(0) rotate(${n * 2.5}deg)`].map((transform) => ({ transform })) },
  glide: { time: 400, ease: SOFT, back: true, paced: true, light: true, frames: (n) => [{ transform: `translateY(-20px) rotate(${n * -4}deg)` }, { transform: `translateY(-34px) rotate(${n * 2}deg)` }] },
  cheer: { time: 520, ease: SOFT, light: true, frames: (n) => ['translateY(0) rotate(0deg)', `translateY(-20px) rotate(${n * -5}deg)`, 'translateY(0) rotate(0deg)'].map((transform) => ({ transform })) },
  hoof: { time: 420, ease: 'ease-out', paced: true, light: true, frames: (n) => [{ opacity: 0.9, transform: 'translate(0, 0) scale(0.4)' }, { opacity: 0, transform: `translate(${n * -44}px, -15px) scale(1.4)` }] },
  wind: { time: 420, ease: 'linear', paced: true, light: true, frames: (n) => [{ opacity: 0, transform: `translateX(${n * 36}px) scaleX(0.4)` }, { offset: 0.4, opacity: 0.9, transform: `translateX(${n * 3.2}px) scaleX(0.64)` }, { opacity: 0, transform: `translateX(${n * -46}px) scaleX(1)` }] },
  shake: { time: 160, ease: SOFT, back: true, paced: true, light: true, frames: () => [{ transform: 'rotate(-14deg) translateY(2px)' }, { transform: 'rotate(14deg) translateY(-3px)' }] },
  glow: { time: 1700, ease: SOFT, back: true, light: true, frames: () => [{ opacity: 0.65, transform: 'scale(0.96)' }, { opacity: 1, transform: 'scale(1.05)' }] },
  turn: { time: 15000, ease: 'linear', light: true, frames: () => [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }] },
  flutter: { time: 420, ease: SOFT, back: true, light: true, frames: () => [{ transform: 'skewY(-7deg) scaleX(1)' }, { transform: 'skewY(6deg) scaleX(0.9)' }] },
  bolt: { time: 3600, ease: 'step-end', light: true, frames: () => [[0, 0], [0.86, 1], [0.88, 0.15], [0.9, 0.9], [0.925, 0.3], [0.94, 0.8], [0.96, 0], [1, 0]].map(([offset, opacity]) => ({ offset, opacity })) },
};

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs a loop on an element for as long as it has that name. A name that is not a loop runs nothing. `late` is how far into a cycle it starts, from 0 to 1. */
export function useLoop(ref, name, { n = 1, speed = 1, late = 0, light = false } = {}) {
  const loop = LOOPS[name];
  const rate = loop?.paced ? speed : 1;
  const running = useRef(null);
  const first = useRef(rate);
  useLayoutEffect(() => {
    if (!loop || (light && !loop.light) || calm()) return undefined;
    const frames = loop.frames(n).map((frame) => ({ ...frame, easing: loop.ease }));
    const animation = ref.current.animate(frames, { duration: loop.time, iterations: Infinity, direction: loop.back ? 'alternate' : 'normal', delay: -late * loop.time });
    animation.playbackRate = first.current;
    running.current = animation;
    return () => { animation.cancel(); running.current = null; };
  }, [ref, loop, n, late, light]);
  useEffect(() => { first.current = rate; running.current?.updatePlaybackRate(rate); }, [rate]);
}
