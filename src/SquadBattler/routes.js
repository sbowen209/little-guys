/**
 * @file routes.js
 * @description The pages of the Squad Battler, as links. The browser's Back button works, a
 * refresh stays where you were, and every page can be shared.
 */

export const PAGES = {
  home: '#squad-battler',
  league: '#squad-battler-league',
  fights: '#squad-battler-fights',
  build: '#squad-battler-build',
  codex: '#squad-battler-codex',
  tiers: '#squad-battler-tiers',
  units: '#squad-battler-units',
  rules: '#squad-battler-rules',
};

export const pageOf = (hash) => Object.keys(PAGES).find((page) => PAGES[page] === hash) ?? 'home';
