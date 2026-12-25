/** The pages of mount racing, as links. Back works, a refresh stays where you were, and a page can be shared. */

export const PAGES = {
  home: '#racing',
  circuit: '#racing-circuit',
  quick: '#racing-quick',
  stable: '#racing-stable',
  history: '#racing-history',
};

export const pageOf = (hash) => Object.keys(PAGES).find((page) => PAGES[page] === hash) ?? 'home';
