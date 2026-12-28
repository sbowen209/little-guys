/** Dice that fall as told, for tests. Each is [sides, value], and a die with other sides than expected fails the test. */

import assert from 'node:assert/strict';

export function script(...dice) {
  let at = 0;
  const roll = (sides) => {
    assert.ok(at < dice.length, `die ${at + 1}, a d${sides}, was not expected`);
    const [expected, value] = dice[at];
    at += 1;
    assert.equal(sides, expected, `die ${at} has ${sides} sides, expected ${expected}`);
    return value;
  };
  roll.done = () => assert.equal(at, dice.length, 'not every die was rolled');
  return roll;
}
