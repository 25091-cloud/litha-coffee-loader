import { LithaCoffeeLoader, type LoaderColors, type LoaderOptions } from '../src/index';
import { logoSVG } from '../src/scene/logo';
import { runShot } from './shot';

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const rand = (a: number, b: number) => a + Math.random() * (b - a);

function init(): void {
  // Logos: header (compact), hero (full), favicon (script only).
  document.querySelectorAll<HTMLElement>('[data-logo]').forEach((el) => (el.innerHTML = logoSVG(+el.dataset.logo! as 0 | 1)));
  $<HTMLLinkElement>('#favicon').href = 'data:image/svg+xml,' + encodeURIComponent(logoSVG(2));

  const run: Record<string, () => Promise<unknown>> = { api, download, parallel, fast, manual, indeterminate };
  document.querySelectorAll<HTMLButtonElement>('[data-run]').forEach((b) => (b.onclick = () => run[b.dataset.run!]()));
  $('#order').onclick = () => simulate(4000);
  playground();
  tabs();
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** A loader using the playground options; destroyed once closed. */
function make(extra: LoaderOptions = {}): LithaCoffeeLoader {
  const l: LithaCoffeeLoader = new LithaCoffeeLoader({
    ...options(),
    ...extra,
    onClose: () => setTimeout(() => l.destroy()),
  });
  return l;
}

let toastTimer = 0;
function toast(text: string): void {
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => t.classList.remove('on'), 3600);
}

/** Simulated request reporting irregular progress steps over ~`ms`. */
async function simulate(ms: number): Promise<void> {
  const l = make();
  l.show();
  let p = 0;
  const steps = Math.max(6, Math.round(ms / 260));
  for (let i = 0; i < steps - 1; i++) {
    await wait(rand(0.4, 1.6) * (ms / steps));
    p = Math.min(97, p + rand(0.4, 1.6) * (100 / steps));
    l.setProgress(p);
  }
  await wait(ms / steps);
  await l.complete();
}

// ── Scenarios ─────────────────────────────────────────────────────────────────

function api() {
  return simulate(3000);
}

/** Real download progress; optionally throttled so it is visible on fast connections. */
async function download() {
  const out = $('#download-out');
  out.textContent = '';
  const original = window.fetch;
  if ($<HTMLInputElement>('#throttle').checked) window.fetch = (i, init) => original(i, init).then((r) => throttle(r, 1.5e6));
  const t0 = performance.now();
  try {
    const res = await LithaCoffeeLoader.fetch(new URL('coffee-sack.bin', location.href), { cache: 'no-store' }, options());
    const blob = await res.blob();
    out.textContent = `✔ ${(blob.size / 1048576).toFixed(1)} Mo reçus en ${((performance.now() - t0) / 1000).toFixed(1)} s`;
  } catch (e) {
    out.textContent = '✖ ' + (e as Error).message;
  } finally {
    window.fetch = original;
  }
}

/** Re-stream a response at `bps` bytes per second (keeps Content-Length). */
function throttle(res: Response, bps: number): Response {
  const reader = res.body!.getReader();
  const body = new ReadableStream<Uint8Array>({
    async pull(c) {
      const { done, value } = await reader.read();
      if (done) return c.close();
      for (let o = 0; o < value.length; o += 65536) {
        const chunk = value.subarray(o, o + 65536);
        c.enqueue(chunk);
        await wait((chunk.length / bps) * 1000);
      }
    },
  });
  return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
}

async function parallel() {
  const jobs = [700, 1300, 1900, 2500, 3200].map((ms, i) => wait(ms + rand(-150, 150)).then(() => `requête ${i + 1}`));
  await LithaCoffeeLoader.track(jobs, options());
}

async function fast() {
  let shown = false;
  const t0 = performance.now();
  await LithaCoffeeLoader.track(wait(80), { ...options(), onShow: () => (shown = true) });
  const ms = Math.round(performance.now() - t0);
  const msg = shown ? `Chargé en ${ms} ms, la modale s'est affichée.` : `✔ Chargé en ${ms} ms : la modale ne s'est jamais affichée, aucun flash.`;
  $('#fast-out').textContent = msg;
  toast(msg);
}

async function indeterminate() {
  await LithaCoffeeLoader.track(wait(6000), options());
}

/** Manual steps with a remote control that sits above the modal (+ keyboard shortcuts). */
function manual() {
  const remote = $('#remote');
  let p = 0;
  const l = make({ showDelay: 0 });
  const plus = () => l.setProgress((p = Math.min(100, p + 10)));
  const done = () => l.complete();
  const key = (e: KeyboardEvent) => {
    if (e.key === '+' || e.key === '=') plus();
    else if (e.key === 'Enter' && l.state === 'open') done();
  };
  $('#r-plus').onclick = plus;
  $('#r-done').onclick = done;
  document.addEventListener('keydown', key);
  const off = () => {
    remote.hidden = true;
    document.removeEventListener('keydown', key);
    document.removeEventListener('lcl:close', off);
  };
  document.addEventListener('lcl:close', off);
  l.show();
  l.setProgress(0);
  remote.hidden = false;
  return Promise.resolve();
}

// ── Playground ────────────────────────────────────────────────────────────────

const COLOR_DEFAULTS: Record<string, string> = {
  brand: '#005c35',
  accent: '#c9973f',
  crema: '#c58a4c',
  coffee: '#2b1408',
  background: '#ffffff',
  text: '#2a1b13',
};

function form(): HTMLFormElement {
  return $<HTMLFormElement>('#pg');
}

/** Options chosen in the playground (only non-default values). */
function options(): LoaderOptions {
  const f = form();
  const v = (n: string) => (f.elements.namedItem(n) as HTMLInputElement | HTMLSelectElement).value;
  const c = (n: string) => (f.elements.namedItem(n) as HTMLInputElement).checked;
  const o: LoaderOptions = {};
  if (v('locale') !== 'fr') o.locale = v('locale') as LoaderOptions['locale'];
  if (v('theme') !== 'auto') o.theme = v('theme') as LoaderOptions['theme'];
  if (v('drink') !== 'espresso') o.drink = v('drink') as LoaderOptions['drink'];
  if (v('size') !== 'md') o.size = v('size') as LoaderOptions['size'];
  const colors: LoaderColors = {};
  for (const k in COLOR_DEFAULTS) if (v(k) !== COLOR_DEFAULTS[k]) (colors as Record<string, string>)[k] = v(k);
  if (Object.keys(colors).length) o.colors = colors;
  if (!c('showPercent')) o.showPercent = false;
  if (!c('messages')) o.messages = false;
  if (c('dismissible')) o.dismissible = true;
  if (c('closeOnComplete')) o.closeOnComplete = true;
  return o;
}

function code(o: LoaderOptions): string {
  const lines = Object.entries(o).map(([k, val]) =>
    k === 'colors'
      ? `  colors: { ${Object.entries(val as object).map(([ck, cv]) => `${ck}: '${cv}'`).join(', ')} },`
      : `  ${k}: ${typeof val === 'string' ? `'${val}'` : val},`,
  );
  const ctor = lines.length ? `new LithaCoffeeLoader({\n${lines.join('\n')}\n})` : 'new LithaCoffeeLoader()';
  return `import { LithaCoffeeLoader } from 'litha-coffee-loader';

const loader = ${ctor};

loader.show();            // appears after showDelay (150 ms)
loader.setProgress(42);   // 0–100, from your loading logic
await loader.complete();  // last drop, steam… coffee is ready ☕

// Or let the helpers do it:
await LithaCoffeeLoader.track([fetchUser(), fetchCart()]);`;
}

/** Tiny syntax highlighter for the snippet. */
function highlight(src: string): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return src.replace(
    /(\/\/.*$)|('(?:[^'\\]|\\.)*')|\b(import|from|const|await|new|true|false)\b|\b(\d+)\b|([^'/\w]+|\w+|.)/gm,
    (m, c, s, k, n) => (c ? `<span class="tk-c">${esc(c)}</span>` : s ? `<span class="tk-s">${esc(s)}</span>` : k ? `<span class="tk-k">${k}</span>` : n ? `<span class="tk-n">${n}</span>` : esc(m)),
  );
}

function playground(): void {
  const f = form();
  const out = $('#pg-code');
  const dur = $<HTMLInputElement>('#pg-duration');
  const update = () => {
    out.innerHTML = highlight(code(options()));
    $('#pg-duration-out').textContent = `${dur.value} s`;
  };
  f.addEventListener('input', update);
  f.addEventListener('change', update);
  $('#pg-reset').onclick = () => {
    for (const k in COLOR_DEFAULTS) (f.elements.namedItem(k) as HTMLInputElement).value = COLOR_DEFAULTS[k];
    update();
  };
  $('#pg-run').onclick = () => simulate(+dur.value * 1000);
  $('#pg-copy').onclick = async () => {
    const b = $('#pg-copy');
    try {
      await navigator.clipboard.writeText(code(options()));
      b.textContent = 'Copié ✔';
    } catch {
      b.textContent = 'Copie impossible';
    }
    setTimeout(() => (b.textContent = 'Copier'), 1600);
  };
  update();
}

function tabs(): void {
  const list = [...document.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  const select = (t: HTMLButtonElement) => {
    for (const x of list) {
      const on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')!)!.hidden = !on;
    }
    t.focus();
  };
  list.forEach((t, i) => {
    t.onclick = () => select(t);
    t.onkeydown = (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) select(list[(i + d + list.length) % list.length]);
    };
  });
}

if (!runShot(new URLSearchParams(location.search))) init();
