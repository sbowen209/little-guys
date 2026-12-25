/**
 * @file data/standings.js
 * @description The lords' season: how each does when every lord fights every other lord twice.
 * Written by tests/lords.mjs --season, so do not edit it by hand. Best record first.
 */

export const STANDINGS = {
  fingerprint: 'b5f5f11b35b9',
  matches: 18,
  lords: {
    graves:      { won: 18, lost: 0 },
    hollow:      { won: 13, lost: 5 },
    cinder:      { won: 12, lost: 6 },
    storme:      { won: 11, lost: 7 },
    fang:        { won: 10, lost: 8 },
    applewhite:  { won: 7, lost: 11 },
    trotter:     { won: 6, lost: 12 },
    crumb:       { won: 5, lost: 13 },
    weathervane: { won: 5, lost: 13 },
    bristle:     { won: 3, lost: 15 },
  },
};
