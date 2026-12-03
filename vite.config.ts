import { defineConfig } from 'vite';

// Library build. `vite build` → ESM, `vite build --mode umd` → UMD (window.LithaCoffeeLoader).
export default defineConfig(({ mode }) => {
  const umd = mode === 'umd';
  return {
    build: {
      target: 'es2020',
      emptyOutDir: !umd,
      sourcemap: false,
      minify: true,
      lib: umd
        ? { entry: 'src/umd.ts', name: 'LithaCoffeeLoader', formats: ['umd'], fileName: () => 'litha-coffee-loader.umd.cjs' }
        : { entry: 'src/index.ts', formats: ['es'], fileName: () => 'litha-coffee-loader.js' },
      rollupOptions: { output: umd ? { exports: 'default', minify: true } : { minify: true } },
    },
    test: {
      environment: 'happy-dom',
      include: ['tests/**/*.test.ts'],
    },
  };
});
