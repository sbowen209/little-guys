/**
 * @file ui/looks.js
 * @description The colour, the medallion and the sign of each ability. What it looks like when it happens is in stage/effects.js.
 * A test checks that every one has a sign and an effect of its own.
 */

const look = (color, medal) => ({ color, medal });

export const LOOKS = {
  poison: look('#9be84f', 'green'),
  first_strike: look('#ffd36b', 'gold'),
  wither: look('#e7a15c', 'red'),
  vulnerable: look('#ff9a4a', 'red'),
  rage: look('#ff5a3c', 'red'),
  ambush: look('#ffd36b', 'slate'),
  toxic: look('#c07bff', 'violet'),
  regrow: look('#7fe07a', 'green'),
  heavy: look('#fff0c2', 'gold'),
  thorns: look('#b58cff', 'violet'),
  acid: look('#ff6fb5', 'red'),
  backlash: look('#55d6e8', 'blue'),
  brambles: look('#8f6bd8', 'violet'),
  sap: look('#d9a8ff', 'violet'),
  last_breath: look('#97a4ff', 'slate'),
  rise: look('#b6f55a', 'green'),
  plague: look('#c86bff', 'violet'),
  chaos: look('#d4ff3c', 'green'),
  overgrowth: look('#5fc94e', 'green'),
  none: look('#d9b47c', 'slate'),
};

/** The same for what a hero can do. */
export const HERO_LOOKS = {
  leech: look('#ff2a48', 'red'), sacrifice: look('#ff2a48', 'red'), last_stand: look('#ff5030', 'red'), cultivate: look('#ff8a9a', 'green'), bloom: look('#ff3a34', 'red'),
  gale: look('#9ccaff', 'blue'), whirl: look('#9ccaff', 'blue'), thick_skin: look('#7be07a', 'green'), home_water: look('#7fe6e0', 'blue'), shell: look('#8dff92', 'green'),
  lightning: look('#d6e6ff', 'blue'), second_life: look('#ffc04a', 'gold'), proud: look('#ffc04a', 'gold'), climber: look('#ffc04a', 'gold'),
};

/** Drawn on 24 by 24, as lines. */
export const ICONS = {
  poison: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM9.300 14.300a2.800 2.800 0 0 0 2.700 2.700',
  none: 'M3 7c6-2.500 12-2.500 18 0M3 17c6 2.500 12 2.500 18 0M5 7.500l2 5 2.500-5.800M9.500 6.700L12 12.500l2.500-5.800M14.500 6.700l2.500 5.800 2-5M6.500 17.500l2.200-4 2 4.500M10.700 18l2.300-4.500 2 4.500',
  first_strike: 'M4 15L14 5M8.500 5H14v5.500M10 20.500l10-10M14.500 10.500H20V16',
  wither: 'M8 21c-.5-7 1-11 6-12.500M16.800 11.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18.500 15.500l1 2.500M14.500 14.500v2.500M8 15c-2-.3-3.500-1.500-4-3.500',
  vulnerable: 'M12 3l7 2.700V11c0 5-3 8-7 10-4-2-7-5-7-10V5.700zM12 3.500L10 9l4 3-3 4 1 4.500',
  rage: 'M12.500 2.500c.5 4 5 6 5 11a5.500 5.500 0 0 1-11 0c0-2.500 1.300-4 2.500-5 0 2 .8 3 2 3.300C11.800 8.500 10.500 6 12.500 2.500z',
  ambush: 'M2.500 12c2.500-4 6-4 8.500 0-2.500 4-6 4-8.500 0zM13 12c2.500-4 6-4 8.500 0-2.500 4-6 4-8.500 0zM6.700 12h.1M17.200 12h.1M4 5.500l5 2M20 5.500l-5 2',
  toxic: 'M9 16.500a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM17.500 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 8.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6.800 10.500c.3-.8 1-1.300 1.800-1.500',
  regrow: 'M12 21v-9M12 12c0-4.500-3-6.500-8-6.500C4 10 7 12 12 12zM12 15c0-3.500 2.500-5.500 8-5.500 0 4-3 5.500-8 5.500z',
  heavy: 'M12.500 4L20 11.500 16.500 15 9 7.500zM12 11.500L4 19.500l1.500 1.500 8-8',
  thorns: 'M4 20.500C8 14 14 8 20.500 4M9 14.300l-4.500-2M9 14.300l1.300 5M14 9.200L11.500 5M14 9.200l5 1.300',
  acid: 'M12 5.500c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8zM3 9l2.300 1.200M21 9l-2.300 1.200M4.500 19.500l2-1.700M19.500 19.500l-2-1.700M12 2v.5',
  backlash: 'M12 2.500l2 5.500 5.500-2.500L17 11l5 2.500-5.500 1.200 1 6-5-3.700L8 21l-.3-5.800L2 14l4.500-3L4 5.500l5.700 2z',
  brambles: 'M5 21c0-7 4.500-8 4.500-12.500a3.200 3.200 0 1 0-3.200 3.200M13 21c0-6 5.500-7 5.500-12.500A3.200 3.200 0 1 0 14 11.500M9 15.500l3 1.200M17 14.500l3 1.500M6 17l-2.500-1',
  sap: 'M12 3v12M7 11l5 5 5-5M5 20.500h14M6 5.500v3M18 5.500v3',
  last_breath: 'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h6.500a2.300 2.300 0 1 1-2.300 2.300',
  rise: 'M12 20.500C7 16.500 3.700 13.500 3.700 9.700A4.200 4.200 0 0 1 12 8a4.200 4.200 0 0 1 8.300 1.700c0 3.800-3.300 6.800-8.300 10.800zM12 17v-5.500M9.500 13.500L12 11l2.500 2.500',
  plague: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 7V3M12 21v-4M7 12H3M21 12h-4M8.500 8.500l-3-3M18.500 18.500l-3-3M15.500 8.500l3-3M5.500 18.500l3-3',
  chaos: 'M12 2.500v19M2.500 12h19M5.300 5.300l13.400 13.400M18.700 5.300L5.300 18.700M10 4.500l2-2 2 2M10 19.500l2 2 2-2M4.500 10l-2 2 2 2M19.500 10l2 2-2 2',
  overgrowth: 'M6 21.500c0-6 2.500-7.500 6-9.500s5-4.500 5-9.500M12 12c-4.500 0-7-2-7-5.500 4.500 0 7 2 7 5.500zM9.500 15c1.500 3.500 5 4.800 9 3.500-.5-3.500-4.500-5.500-9-3.500z',
};
/** What a support can do once: tell what comes, and swap a Treasure. And whether a fish is male or female. */
export const SUPPORT_ICONS = {
  male: 'M10 20a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM14.300 9.700L20 4M15 4h5v5',
  female: 'M12 14.500a5.700 5.700 0 1 0 0-11.400 5.700 5.700 0 0 0 0 11.400zM12 14.500V21.500M8.700 18.200h6.600',
  tell: 'M2.500 12c4.500-7 14.500-7 19 0-4.500 7-14.500 7-19 0zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  fence: 'M4 9h14M14 5l4 4-4 4M20 15H6M10 11l-4 4 4 4',
};
export const HERO_ICONS = {
  leech: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM12 17v-5M9.800 14L12 11.800l2.200 2.200',
  sacrifice: 'M12 20.500C7 16.500 3.700 13.500 3.700 9.700A4.200 4.200 0 0 1 12 8a4.200 4.200 0 0 1 8.300 1.700c0 3.800-3.300 6.800-8.300 10.800zM12.500 8.500L10 12l4 1.500-2.500 4',
  last_stand: 'M12 3v11M8.500 14h7M12 14v4M10 21h4M5 8l2 2M19 8l-2 2M3.500 13H6M18 13h2.500',
  cultivate: 'M12 21v-9M12 12a3.300 3.300 0 1 0 0-6.600A3.300 3.300 0 0 0 12 12zM12 5.400V3M15 7l2-1.500M9 7L7 5.500M12 17c-3 0-5-1.500-5.500-4 3 0 5 1.500 5.500 4zM12 18c3 0 5-1.500 5.500-4-3 0-5 1.500-5.500 4z',
  bloom: 'M5 19L17 7M13.500 5.500L18.500 10.500M18 3l3 3M8 16l-3-1M11 13l-3-1.500M9.500 18l.5-3M12.500 15l.5-3',
  gale: 'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h6.500a2.300 2.300 0 1 1-2.300 2.300',
  whirl: 'M4 5h16M6 9h12M8.500 13h7M10 17h4M11 21h1.500',
  thick_skin: 'M12 3l7.500 3v5.500c0 5-3.500 8-7.500 9.500-4-1.500-7.500-4.500-7.500-9.500V6z',
  home_water: 'M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 14c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 19c2-2 4-2 6 0s4 2 6 0 4-2 6 0',
  shell: 'M12 4c5 0 8.500 4 8.500 9.500 0 2-1 3.500-2.500 4.500H6c-1.500-1-2.500-2.500-2.500-4.500C3.500 8 7 4 12 4zM12 4v14M8 5.500L6.500 18M16 5.500L17.500 18M4 12h16',
  second_life: 'M12 20.500C7 16.500 3.700 13.500 3.700 9.700A4.200 4.200 0 0 1 12 8a4.200 4.200 0 0 1 8.300 1.700c0 3.800-3.300 6.800-8.300 10.800zM12 17v-5.500M9.500 13.500L12 11l2.500 2.500',
  lightning: 'M13.500 2.500L5 13.500h6L9.500 21.500 19 10h-6.500z',
  proud: 'M4 18h16M5 18L3.500 7.500 8.500 11 12 5l3.500 6 5-3.500L19 18',
  climber: 'M3 20l6-9 4 5 3-4 5 8zM9 11V4l4 1.800L9 7.500',
};
