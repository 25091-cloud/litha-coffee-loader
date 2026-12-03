// Zoomed frames of the completion sequence, timed from the lcl:complete event.
import { chromium } from 'playwright';
import { createServer } from 'vite';
const server = await createServer({ configFile: 'vite.demo.config.ts', server: { port: 5198 }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 520, height: 760 }, deviceScaleFactor: 3 });
const times = (process.argv[2] || '0,150,300,450,650,850,1100,1600').split(',').map(Number);
const q = process.argv[3] || 'theme=dark';
for (const t of times) {
  await p.goto(`${base}?shot=ready&from=95&${q}`);
  await p.evaluate(() => new Promise((r) => document.addEventListener('lcl:complete', r, { once: true })));
  await p.waitForTimeout(t);
  const box = await p.locator('litha-coffee-loader').locator('.sg svg').boundingBox();
  const s = box.width / 240;
  await p.screenshot({ path: `screenshots/seq-${t}.png`, clip: { x: box.x + 80 * s, y: box.y + 88 * s, width: 80 * s, height: 142 * s } });
}
await b.close();
await server.close();
console.log('ok');
