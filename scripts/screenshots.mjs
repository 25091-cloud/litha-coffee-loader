// Visual check: screenshots of the loader at 0/25/50/75/100%/ready, light, dark and Arabic.
// Usage: npm run shots [-- --only=light --width=360]
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const s = a.replace(/^--/, ''); const i = s.indexOf('='); return i < 0 ? [s, '1'] : [s.slice(0, i), s.slice(i + 1)]; }));
const out = args.out || 'screenshots';
mkdirSync(out, { recursive: true });

const server = await createServer({ configFile: 'vite.demo.config.ts', server: { port: 5199, strictPort: false }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];

const variants = [
  { name: 'light', q: 'theme=light&locale=fr' },
  { name: 'dark', q: 'theme=dark&locale=en' },
  { name: 'ar', q: 'theme=light&locale=ar' },
].filter((v) => !args.only || args.only.split(',').includes(v.name));
const shots = (args.shots || '0,25,50,75,100,ready').split(',');
const width = +(args.width || 520);
const extra = args.q ? '&' + args.q : '';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height: +(args.height || 760) }, deviceScaleFactor: +(args.dpr || 2), reducedMotion: args.reduced ? 'reduce' : 'no-preference' });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
for (const v of variants) {
  for (const s of shots) {
    await page.goto(`${base}?shot=${s}&${v.q}${extra}`);
    await page.waitForTimeout(s === 'ready' ? +(args.readyWait || 3200) : 2600);
    const file = `${out}/${v.name}-${s}${args.suffix || ''}.png`;
    const card = args.full ? page : page.locator('litha-coffee-loader').locator('.c');
    await card.screenshot({ path: file });
    console.log('saved', file);
  }
}
if (errors.length) console.log('PAGE ERRORS:\n' + errors.join('\n'));
await browser.close();
await server.close();
