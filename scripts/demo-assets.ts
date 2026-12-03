import type { Plugin } from 'vite';

/** Name and size of the "large local asset" used by the real-download scenario. */
export const SACK = 'coffee-sack.bin';
const SIZE = 4 * 1024 * 1024;

/** Deterministic incompressible bytes (so Content-Length = bytes on the wire). */
function bytes(): Uint8Array {
  const out = new Uint8Array(SIZE);
  let x = 0x9e3779b9;
  for (let i = 0; i < SIZE; i++) {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    out[i] = x & 255;
  }
  return out;
}

/**
 * Serves (dev) and emits (build) a 4 MB binary for the demo, so no blob is committed to git.
 */
export function demoAssets(): Plugin {
  let data: Uint8Array | undefined;
  const get = () => (data ??= bytes());
  return {
    name: 'litha-demo-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.endsWith('/' + SACK)) return next();
        const b = get();
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Length', String(b.length));
        res.setHeader('Cache-Control', 'no-store');
        res.end(Buffer.from(b));
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: SACK, source: get() });
    },
  };
}
