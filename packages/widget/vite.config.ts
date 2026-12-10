import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/fuel-club-catalog.ts'),
      name: 'FuelClubCatalog',
      formats: ['iife'],
      fileName: () => 'catalog.js',
    },
    outDir: 'dist',
    emptyOutDir: true,
    minify: 'esbuild',
  },
});
