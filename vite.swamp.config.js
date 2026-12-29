// Builds the Swamp alone, for its own folder on the live site: npx vite build --config vite.swamp.config.js
// It holds no other game, so nothing on that page can reach the shared save of the Squad Battler. How to put it online: docs/swamp/PLAN.md.
import { readdirSync, renameSync, rmSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const OUT = 'dist/swamp';
/** `public` has the pictures of all games. Only the Swamp's own stay, and its page gets the name that a folder opens with. */
const onlySwamp = {
  name: 'only-the-swamp',
  closeBundle() {
    for (const name of readdirSync(`${OUT}/images`)) if (name !== 'adventure') rmSync(`${OUT}/images/${name}`, { recursive: true });
    rmSync(`${OUT}/icons.svg`, { force: true });
    renameSync(`${OUT}/swamp.html`, `${OUT}/index.html`);
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss(), onlySwamp],
  base: '/little-guys/swamp/',
  build: { outDir: OUT, emptyOutDir: true, rollupOptions: { input: 'swamp.html' } },
});
