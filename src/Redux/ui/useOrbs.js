/**
 * @file ui/useOrbs.js
 * @description When each orb out of a chest leaves and lands. What an orb brings is only there once it has landed (the owner, 30 December 2026). The rules
 * hand all of it out at once, so until then it is taken off again on screen: `before`, which Zone.jsx puts between the army and what it shows.
 */
import { useEffect, useMemo, useState } from 'react';
import { ORBS } from '../data/finds.js';

/** One leaves after the other, and each is so long on its way, in milliseconds. In redux.css as well. */
export const [EACH, WAY] = [95, 950];
/** To see the last one land. */
const AFTER = 650;

/** In the order they fly: a red one, a blue one, and so on. */
const inTurn = ({ red, blue }) => Array.from({ length: Math.max(red.length, blue.length) }, (_, i) => [red[i] !== undefined && { id: red[i], tone: 'red' }, blue[i] !== undefined && { id: blue[i], tone: 'blue' }]).flat().filter(Boolean);
const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The flight, while it `isOn`: { orbs, landed, isOver, before }. `before(unit)` is a unit without what has not reached it yet. */
export function useOrbs(given, isOn) {
  const orbs = useMemo(() => (given ? inTurn(given) : []), [given]);
  const [landed, setLanded] = useState(0);
  const [isOver, setOver] = useState(false);
  useEffect(() => {
    if (!isOn) return undefined;
    if (isStill()) { const timer = setTimeout(() => { setLanded(orbs.length); setOver(true); }, 250); return () => clearTimeout(timer); }
    const timers = orbs.map((_, i) => setTimeout(() => setLanded(i + 1), i * EACH + WAY));
    timers.push(setTimeout(() => setOver(true), (orbs.length - 1) * EACH + WAY + AFTER));
    return () => timers.forEach(clearTimeout);
  }, [orbs, isOn]);
  const waiting = isOn && !isOver ? orbs.slice(landed) : [];
  const before = (unit) => {
    const coming = (tone) => waiting.filter((orb) => orb.id === unit.id && orb.tone === tone).length;
    const [red, blue] = [coming('red'), coming('blue')];
    return red || blue ? { ...unit, hp: unit.hp - red * Math.round(unit.maxHp * ORBS.heals), charge: unit.charge - blue * ORBS.charges } : unit;
  };
  return { orbs, landed, isOver, before };
}
