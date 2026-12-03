import { defineConfig } from 'vite';
import { demoAssets } from './scripts/demo-assets';

// Demo site. `npm run build:demo` → demo-dist/.
// base './' = relative asset URLs, so the same build works at a domain root (Vercel)
// and in a subfolder (GitHub Pages: https://<user>.github.io/<repo>/).
export default defineConfig({
  root: 'demo',
  base: './',
  plugins: [demoAssets()],
  build: { outDir: '../demo-dist', emptyOutDir: true, target: 'es2020' },
});
