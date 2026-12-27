/**
 * @file data/standings.js
 * @description The lords' season: how each does when every lord fights every other lord twice.
 * Written by tests/lords.mjs --season, so do not edit it by hand. Best record first.
 */

export const STANDINGS = {
  fingerprint: '7f0dee7b20c5',
  matches: 18,
  lords: {
    graves:      { won: 17, lost: 1 },
    storme:      { won: 13, lost: 5 },
    fang:        { won: 13, lost: 5 },
    cinder:      { won: 11, lost: 7 },
    bristle:     { won: 10, lost: 8 },
    applewhite:  { won: 7, lost: 11 },
    hollow:      { won: 6, lost: 12 },
    weathervane: { won: 5, lost: 13 },
    trotter:     { won: 5, lost: 13 },
    crumb:       { won: 3, lost: 15 },
  },
};
