import { defineConfig } from 'vite';
import { demoAssets } from './scripts/demo-assets';

// Demo site. `npm run build:demo` → demo-dist/ (relative base, deployable to GitHub Pages).
export default defineConfig({
  root: 'demo',
  base: './',
  plugins: [demoAssets()],
  build: { outDir: '../demo-dist', emptyOutDir: true, target: 'es2020' },
});
