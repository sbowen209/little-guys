/**
 * @file routes.js
 * @description The pages of racing, as links. The browser's Back button works, a refresh stays
 * where you were, and every page can be shared.
 */

export const PAGES = {
  home: '#racing',
  circuit: '#racing-circuit',
  quick: '#racing-quick',
  stable: '#racing-stable',
  history: '#racing-history',
};

export const pageOf = (hash) => Object.keys(PAGES).find((page) => PAGES[page] === hash) ?? 'home';
