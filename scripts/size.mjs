// Reports raw / gzip / brotli sizes of the built bundles (the UMD file is fully minified).
import { readFileSync, readdirSync } from 'node:fs';
import { gzipSync, brotliCompressSync } from 'node:zlib';

const LIMIT = 15 * 1024;
let fail = false;
for (const f of readdirSync('dist').filter((f) => /\.(c?js)$/.test(f))) {
  const buf = readFileSync('dist/' + f);
  const gz = gzipSync(buf, { level: 9 }).length;
  const br = brotliCompressSync(buf).length;
  const kb = (b) => (b / 1024).toFixed(2) + ' KB';
  console.log(`${f.padEnd(32)} raw ${kb(buf.length).padStart(9)}   gzip ${kb(gz).padStart(9)}   brotli ${kb(br).padStart(9)}`);
  if (gz > LIMIT) fail = true;
}
if (fail) {
  console.error('✖ Over the 15 KB min+gzip budget');
  process.exit(1);
} else console.log('✔ Under the 15 KB min+gzip budget');
