/**
 * @file data/standings.js
 * @description The lords' season: how each does when every lord fights every other lord twice.
 * Written by tests/lords.mjs --season, so do not edit it by hand. Best record first.
 */

export const STANDINGS = {
  fingerprint: '1a62f1e1dd5e',
  matches: 18,
  lords: {
    graves:      { won: 17, lost: 1 },
    cinder:      { won: 15, lost: 3 },
    storme:      { won: 13, lost: 5 },
    fang:        { won: 13, lost: 5 },
    hollow:      { won: 8, lost: 10 },
    weathervane: { won: 7, lost: 11 },
    trotter:     { won: 5, lost: 13 },
    bristle:     { won: 4, lost: 14 },
    applewhite:  { won: 4, lost: 14 },
    crumb:       { won: 4, lost: 14 },
  },
};
