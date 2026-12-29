// Builds the beta of the new Swamp alone, for its own folder on the live site: npx vite build --config vite.redux.config.js
// It fights with the Squad Battler's code, but nothing on that page can reach the Squad Battler's shared save. How to put it online: docs/swamp-redux/DECISIONS.md.
import { readdirSync, renameSync, rmSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const OUT = 'dist/redux';
/** `public` has the pictures of all games. These are the ones the beta shows. */
const USED = ['adventure', 'heroes', 'pets', 'redux', 'small'];
const onlyRedux = {
  name: 'only-the-redux',
  closeBundle() {
    for (const name of readdirSync(`${OUT}/images`)) if (!USED.includes(name)) rmSync(`${OUT}/images/${name}`, { recursive: true });
    rmSync(`${OUT}/icons.svg`, { force: true });
    renameSync(`${OUT}/redux.html`, `${OUT}/index.html`);
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss(), onlyRedux],
  base: '/little-guys/redux/',
  build: { outDir: OUT, emptyOutDir: true, rollupOptions: { input: 'redux.html' } },
});
