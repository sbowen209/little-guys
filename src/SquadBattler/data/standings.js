/**
 * @file data/standings.js
 * @description The lords' season: how each does when every lord fights every other lord twice.
 * Written by tests/lords.mjs --season, so do not edit it by hand. Best record first.
 */

export const STANDINGS = {
  fingerprint: 'ba3f279c4d73',
  matches: 18,
  lords: {
    graves:      { won: 18, lost: 0 },
    hollow:      { won: 14, lost: 4 },
    fang:        { won: 13, lost: 5 },
    storme:      { won: 12, lost: 6 },
    cinder:      { won: 11, lost: 7 },
    applewhite:  { won: 6, lost: 12 },
    trotter:     { won: 5, lost: 13 },
    crumb:       { won: 4, lost: 14 },
    bristle:     { won: 4, lost: 14 },
    weathervane: { won: 3, lost: 15 },
  },
};
