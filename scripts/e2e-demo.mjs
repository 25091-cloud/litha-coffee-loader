// End-to-end check of the demo in a real browser (Chromium via Playwright).
// Usage: npm run e2e
import { chromium } from 'playwright';
import { createServer } from 'vite';

const server = await createServer({ configFile: 'vite.demo.config.ts', server: { port: 5196 }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
let failed = 0;
const check = (name, ok, extra = '') => {
  console.log(`${ok ? '✔' : '✖'} ${name}${extra ? ' — ' + extra : ''}`);
  if (!ok) failed++;
};
const nextEvent = (name) => page.evaluate((n) => new Promise((r) => document.addEventListener(n, () => r(true), { once: true })), name);
const loaders = () => page.locator('litha-coffee-loader').count();
const state = () => page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);

await page.goto(base);

// 1. Order a coffee → ready → Escape closes → focus restored.
await page.click('#order');
let ready = nextEvent('lcl:complete');
await page.waitForTimeout(400);
check('modal appears', (await loaders()) === 1);
check('dialog has role + aria-modal', (await page.locator('litha-coffee-loader [role=dialog][aria-modal=true]').count()) === 1);
check('background scroll locked', (await page.evaluate(() => getComputedStyle(document.documentElement).overflow)) === 'hidden');
await page.keyboard.press('Escape');
check('Escape ignored while brewing (not dismissible)', (await loaders()) === 1);
await ready;
await page.waitForTimeout(500);
await page.keyboard.press('Tab');
await page.keyboard.press('Tab');
const inside = await page.evaluate(() => document.activeElement?.tagName === 'LITHA-COFFEE-LOADER');
check('focus trapped inside the dialog', inside);
const closed = nextEvent('lcl:close');
await page.keyboard.press('Escape');
await closed;
await page.waitForTimeout(100);
check('Escape closes once ready', (await loaders()) === 0);
check('focus restored to the trigger', (await state()) === 'order');
check('scroll unlocked', (await page.evaluate(() => getComputedStyle(document.documentElement).overflow)) !== 'hidden');

// 2. Real download with progress.
const values = [];
await page.exposeFunction('reportProgress', (p) => values.push(p));
await page.evaluate(() => document.addEventListener('lcl:progress', (e) => window.reportProgress(e.detail.progress)));
await page.click('[data-run=download]');
await page.waitForFunction(() => document.querySelector('#download-out')?.textContent?.startsWith('✔'), null, { timeout: 15000 });
check('download completes', true, await page.textContent('#download-out'));
const monotonic = values.every((v, i) => i === 0 || v >= values[i - 1]);
check('download progress is real and monotonic', values.length > 5 && monotonic && values.at(-1) === 100, `${values.length} progress events`);
await page.waitForFunction(() => !document.querySelector('litha-coffee-loader')?.shadowRoot?.querySelector('.in'), null, { timeout: 8000 }).catch(() => {});
await page.evaluate(() => document.querySelector('litha-coffee-loader')?.shadowRoot?.querySelector('.b')?.click());
await page.waitForTimeout(600);

// 3. Fast load: modal never shows.
await page.click('[data-run=fast]');
await page.waitForTimeout(400);
check('fast load never shows the modal', (await loaders()) === 0 && (await page.textContent('#fast-out')).includes('jamais'));
await page.waitForTimeout(400);

// 4. Parallel requests.
values.length = 0;
ready = nextEvent('lcl:complete');
await page.click('[data-run=parallel]');
await ready;
check('parallel: progress = settled/total', JSON.stringify(values) === '[20,40,60,80,100]', JSON.stringify(values));
await page.evaluate(() => document.querySelector('litha-coffee-loader')?.shadowRoot?.querySelector('.b')?.click());
await page.waitForTimeout(600);

// 5. Manual steps with the remote control.
await page.click('[data-run=manual]');
await page.waitForTimeout(300);
check('remote control visible', await page.isVisible('#remote'));
for (let i = 0; i < 3; i++) await page.click('#r-plus');
await page.waitForTimeout(2000);
const now = await page.locator('litha-coffee-loader [role=progressbar]').getAttribute('aria-valuenow');
check('remote +10% ×3 → 30%', now === '30', `aria-valuenow=${now}`);
ready = nextEvent('lcl:complete');
await page.click('#r-done');
await ready;
await page.locator('litha-coffee-loader .b').click();
await page.waitForTimeout(500);
check('remote hidden after close', !(await page.isVisible('#remote')));

check('no page errors', errors.length === 0, errors.join(' | '));
await browser.close();
await server.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll demo checks passed');
process.exit(failed ? 1 : 0);
