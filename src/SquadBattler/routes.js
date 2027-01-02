/**
 * @file routes.js
 * @description The pages of the Squad Battler, as links. Its tier list and its unit guide are everybody's now (src/Units/routes.js). The browser's Back button works, a
 * refresh stays where you were, and every page can be shared.
 */

export const PAGES = {
  home: '#squad-battler',
  league: '#squad-battler-league',
  fights: '#squad-battler-fights',
  build: '#squad-battler-build',
  codex: '#squad-battler-codex',
  rules: '#squad-battler-rules',
};

export const pageOf = (hash) => Object.keys(PAGES).find((page) => PAGES[page] === hash) ?? 'home';
