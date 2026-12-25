/** The rolls of a fight (rules/dice.js), as a 20-sided die seen from the front. */

import { EDGE_WORD } from './describe.js';

const tone = (edge) => (edge > 0 ? 'is-up' : edge < 0 ? 'is-down' : '');

/** One die and what it landed on. */
export function Die({ value, edge = 0, dropped = false }) {
  return <span className={`sq-die ${tone(edge)} ${dropped ? 'is-dropped' : ''}`}><b>{value}</b></span>;
}

/** A whole roll: the die that counts, and small and faded beside it the one that does not. */
export default function Dice({ roll: { rolls, kept, sides, edge }, className = '', children }) {
  const other = rolls.length > 1 ? rolls[rolls[0] === kept ? 1 : 0] : null;
  const said = `Rolled ${kept} on ${sides} sides${other === null ? '' : `. ${EDGE_WORD[edge]}: the other roll was ${other}, and the ${edge > 0 ? 'higher' : 'lower'} counts`}`;
  return (
    <span className={`sq-dice ${className}`} title={said}>
      <Die value={kept} edge={edge} />{other !== null && <Die value={other} dropped />}{children}
    </span>
  );
}
