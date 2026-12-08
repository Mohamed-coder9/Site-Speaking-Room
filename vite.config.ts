/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import { SITE } from './src/content';
import { prerenderPlugin } from './scripts/prerender';

export default defineConfig({
  plugins: [prerenderPlugin(SITE)],
  build: { target: 'es2022' },
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
  },
});
