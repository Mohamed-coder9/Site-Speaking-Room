/// <reference types="vitest/config" />
import { resolve } from 'node:path';

import { defineConfig } from 'vite';
import { SITE } from './src/content';
import { PAGES } from './src/dom/sections';
import { prerenderPlugin } from './scripts/prerender';

export default defineConfig({
  plugins: [prerenderPlugin(SITE)],
  build: {
    target: 'es2022',
    // Cinq pages, pas une. Sans cette liste, Vite ne construit que index.html
    // et les quatre autres fichiers restent à la racine, non traités : leurs
    // liens vers /src/main.ts n'existeraient plus après la construction.
    rollupOptions: {
      input: Object.fromEntries(
        PAGES.map((p) => [p.slug || 'index', resolve(__dirname, p.fichier)]),
      ),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
  },
});
