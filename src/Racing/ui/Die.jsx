/**
 * A die in the colour of what it is rolled for. `value` is empty until it has fallen, and `out` is the
 * lower of two. A `late` one is still rolling: it shows nothing until it lands (race.css).
 */

import { STATS } from './describe.js';

export default function Die({ stat, sides, value = null, out = false, late = false }) {
  const best = value === sides && !out;
  return (
    <span className={`rc-die ${out ? 'is-out' : ''} ${best ? 'is-best' : ''} ${value === null ? 'is-open' : ''} ${late ? 'is-late' : ''}`} style={{ '--stat': STATS[stat].hex }} title={`${STATS[stat].label}: 1 to ${sides}`}>
      <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2.500 43 13.300v21.400L24 45.500 5 34.700V13.300Z" /><path className="rc-die__edges" d="M24 2.500v10M43 13.300l-7.500 5M43 34.700l-7-3M24 45.500V34M5 34.700l7-3M5 13.300l7.500 5M24 12.500l11.500 5.800L36 31.700 24 34l-12-2.300.5-13.400Z" /></svg>
      <b>{value ?? `d${sides}`}</b>
      {value !== null && <small>of {sides}</small>}
    </span>
  );
}
