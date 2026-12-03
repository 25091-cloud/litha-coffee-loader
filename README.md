# Litha Coffee Loader ☕

**Let the coffee flow, not the performance.** A loading modal where a **Litha Espresso** machine fills a double‑wall glass of coffee, exactly in step with your loading progress.

Drawn entirely in inline SVG (no image, font, GIF, Lottie or 3D library), **zero runtime dependencies**, **≈ 14 KB min+gzip**, encapsulated in a Shadow DOM, accessible, and translated into French, English and Arabic (RTL).

<!-- GIF placeholder: replace docs/preview.png with a short screen recording (docs/preview.gif) if you like. -->
![Litha Coffee Loader: brewing (light), ready (dark), Arabic RTL](docs/preview.png)

[Français](README.fr.md) · [Demo](#demo) · [Options](#options) · [API](#methods) · [Theming](#theming)

---

## Install

```bash
npm install litha-coffee-loader
```

Or from a CDN, which exposes `window.LithaCoffeeLoader` and registers `<litha-coffee-loader>`:

```html
<script src="https://unpkg.com/litha-coffee-loader"></script>
<!-- or https://cdn.jsdelivr.net/npm/litha-coffee-loader -->
```

## Quick start

```js
import { LithaCoffeeLoader } from 'litha-coffee-loader';

const loader = new LithaCoffeeLoader({ locale: 'en' });

loader.show();            // appears after showDelay (150 ms): fast loads never flash
loader.setProgress(42);   // 0–100: the coffee level follows, smoothly
await loader.complete();  // last drop, steam… "Your coffee is ready ☕"
```

The helpers handle the whole lifecycle (show → progress → ready → close → cleanup):

```js
// Real download progress (ReadableStream + Content-Length)
const res = await LithaCoffeeLoader.fetch('/api/menu.json');
const menu = await res.json();

// Several promises: progress = settled / total. One promise: indeterminate mode.
const [user, cart] = await LithaCoffeeLoader.track([getUser(), getCart()]);
```

`track()` and `fetch()` resolve **as soon as your data is ready**, so your app can render behind the modal. The loader then finishes pouring and closes itself (`closeOnComplete` defaults to `true` for the helpers).

### Custom element

```html
<litha-coffee-loader open progress="40" locale="en"></litha-coffee-loader>
```

The CDN build registers the element automatically. With ESM, call `LithaCoffeeLoader.define()` once (it also runs on the first `show()`). Supported attributes: `open`, `progress`, `message`, `locale`, `theme`, `drink`, `size`, `messages`, `show-percent`, `dismissible`, `close-on-complete`, `close-delay`, `show-delay`, `min-duration`. When the user closes the dialog, the `open` attribute is removed.

### Frameworks

<details><summary><b>React</b></summary>

```jsx
import { useEffect, useRef } from 'react';
import { LithaCoffeeLoader } from 'litha-coffee-loader';

export function useCoffeeLoader(loading, progress, options) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current = new LithaCoffeeLoader({ closeOnComplete: true, ...options });
    return () => ref.current.destroy();
  }, []);
  useEffect(() => {
    if (loading) ref.current.show();
    else ref.current.complete();
  }, [loading]);
  useEffect(() => {
    if (progress != null) ref.current.setProgress(progress);
  }, [progress]);
}
```
</details>

<details><summary><b>Vue 3</b></summary>

```vue
<script setup>
import { onBeforeUnmount, watch } from 'vue';
import { LithaCoffeeLoader } from 'litha-coffee-loader';

const props = defineProps({ loading: Boolean, progress: Number });
const loader = new LithaCoffeeLoader({ closeOnComplete: true });

watch(() => props.loading, (on) => (on ? loader.show() : loader.complete()), { immediate: true });
watch(() => props.progress, (p) => p != null && loader.setProgress(p));
onBeforeUnmount(() => loader.destroy());
</script>
```
</details>

**SSR (Next.js, Nuxt…):** importing the package and constructing a loader never touches `window` or `document`. The DOM is only used when `show()` runs in a browser.

## Options

| Option | Type | Default | Description |
|---|---|---|---|
| `locale` | `'fr' \| 'en' \| 'ar' \| 'auto'` | `'fr'` | UI language. `'auto'` reads `navigator.language` and falls back to English. `ar` switches the UI to RTL, but the machine is never mirrored. |
| `theme` | `'light' \| 'dark' \| 'auto'` | `'auto'` | `'auto'` follows `prefers-color-scheme`. |
| `drink` | `'espresso' \| 'latte' \| 'cappuccino'` | `'espresso'` | Latte and cappuccino pour espresso first, then milk and foam. |
| `colors` | `object` | Litha palette | See [Theming](#theming). |
| `texts` | `Partial<LoaderTexts>` | per locale | Override any string: `title`, `ready`, `tagline`, `enjoy`, `close`, `almost`, `scene`, `messages[]`. |
| `messages` | `boolean \| string[]` | `true` | Rotating Litha story ("Roasted over a wood fire…"). `false` disables it; an array replaces it. |
| `showPercent` | `boolean` | `true` | Show the percentage (hidden in indeterminate mode). |
| `dismissible` | `boolean` | `false` | Allow Escape, a backdrop click or the × button before the coffee is ready. |
| `closeOnComplete` | `boolean` | `false` | Close automatically `closeDelay` ms after the coffee is ready. |
| `closeDelay` | `number` (ms) | `1500` | |
| `showDelay` | `number` (ms) | `150` | Anti-flicker: if loading ends before this delay, the modal never appears. |
| `minDuration` | `number` (ms) | `800` | Once shown, the modal stays at least this long, so the animation is never cut off abruptly. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Card width: 296 / 350 / 440 px (always ≤ viewport). |
| `container` | `HTMLElement` | `document.body` | Where the host element is mounted (resolved on first show). |
| `onShow`, `onProgress`, `onComplete`, `onClose` | `(detail) => void` | | Callbacks. `detail = { progress, determinate }`. |

## Methods

| Method | Returns | Description |
|---|---|---|
| `show()` | `this` | Show after `showDelay`. Does nothing if already visible; queued if closing. |
| `setProgress(n)` | `this` | `0–100`, clamped. Never goes backwards. `100` calls `complete()`. Switches to determinate mode. |
| `setMessage(text?)` | `this` | Show a custom message (stops the rotation). Call without arguments to resume it. |
| `setOptions(options)` | `this` | Update options on the fly (texts, theme, drink, colours…). |
| `complete()` | `Promise<void>` | Pour to 100% and play the ready sequence. Resolves once the coffee is ready. Idempotent. |
| `hide()` | `Promise<void>` | Close (respecting `minDuration`). Resolves after the exit animation. |
| `destroy()` | `void` | Remove DOM, listeners, timers and the scroll lock. The instance is then inert. |
| `state` | `LoaderState` | `'idle' \| 'waiting' \| 'open' \| 'ready' \| 'closing' \| 'destroyed'` |
| `progress` | `number` | Current target progress. |
| `element` | `HTMLElement` | The `<litha-coffee-loader>` host, once created. |

**Static:** `LithaCoffeeLoader.track(promise | promise[], options?)`, `LithaCoffeeLoader.fetch(input, init?, options?)` (returns a buffered `Response`; `url` and `redirected` aren't preserved), and `LithaCoffeeLoader.define(tag?)`.

**Indeterminate mode:** if no progress is ever reported, the level rises quickly, then slows and creeps toward about 90%. It only fills up on `complete()`.

**State machine:** `idle → waiting → open → ready → closing → idle`. Every method is safe in every state: calling `complete()` twice, `hide()` before `show()`, or `setProgress()` after `destroy()` does nothing.

## Events

DOM `CustomEvent`s are dispatched on the host element. They bubble and cross the shadow boundary (`composed`), so you can listen on `document`:

| Event | When |
|---|---|
| `lcl:show` | The modal appears (after `showDelay`). |
| `lcl:progress` | Progress changed (`event.detail.progress`). |
| `lcl:complete` | The coffee is ready. |
| `lcl:close` | The modal finished closing. |

```js
document.addEventListener('lcl:complete', (e) => console.log('☕', e.detail.progress));
```

## Theming

The default palette is the official Litha identity: **Litha green `#005C35`** (dark `#00472A`, light `#1E7A4F`, tint `#E6F0EB`), white and warm cream `#F6F1E7`. Coffee and crema tones are used for the liquid only.

Use the `colors` option:

```js
new LithaCoffeeLoader({
  colors: {
    brand: '#005c35', brandDark: '#00472a', brandLight: '#1e7a4f', brandTint: '#e6f0eb',
    ring: '#005c35',          // focus ring
    accent: '#c9973f',        // gold in the progress bar
    crema: '#c58a4c', coffee: '#2b1408', milk: '#dcbf9c', foam: '#f7efe4', // the drink
    background: '#ffffff', text: '#2a1b13', muted: '#6b5444', backdrop: 'rgba(20,24,18,.5)',
  },
});
```

Or set CSS custom properties from your stylesheet:

```css
litha-coffee-loader {
  --lcl-brand: #005c35;
  --lcl-brand-dark: #00472a;
  --lcl-brand-light: #1e7a4f;
  --lcl-brand-tint: #e6f0eb;
  --lcl-ring: #005c35;
  --lcl-accent: #c9973f;
  --lcl-crema: #c58a4c;
  --lcl-bg: #fff;
  --lcl-text: #2a1b13;
  --lcl-muted: #6b5444;
  --lcl-backdrop: rgba(20, 24, 18, .5);
  --lcl-track: #ece4d7;
  --lcl-stage: radial-gradient(...);  /* backdrop behind the machine */
  --lcl-font: system-ui, sans-serif;
  --lcl-title-font: Georgia, serif;
  --lcl-radius: 26px;
  --lcl-width: 350px;
  --lcl-z: 2147483000;
}
```

The brand variables also colour the logo badge and the machine's green accents (side panels, LED ring, needle tip, drip-tray trim). The progress bar goes from crema gold to Litha green as it completes. Parts are exposed for fine styling: `::part(card | header | title | tagline | stage | bar | percent | message | close | dismiss | backdrop)`.

## Accessibility

- `role="dialog"`, `aria-modal="true"` and `aria-labelledby` pointing to the title. `aria-busy` while brewing.
- `role="progressbar"` with `aria-valuemin`/`max`/`now`. `aria-valuenow` is omitted in indeterminate mode.
- Rotating messages and the "ready" announcement are in an `aria-live="polite"` region.
- Focus moves into the dialog, is trapped while open, and returns to the previously focused element on close. Escape closes only when `dismissible` is set or the coffee is ready.
- Background scroll is locked (scrollbar width is compensated, so there's no layout shift).
- `prefers-reduced-motion`: no wobble, bubbles, steam drift, light sweep or zoom. The glass still fills and everything works.
- Contrast (WCAG AA): white on Litha green 8.1:1 (light), white on `#1E7A4F` 5.3:1 (dark). The focus ring reaches ≥ 7:1 in both themes.

## Performance

- ≈ **14 KB min+gzip** (ESM and UMD), zero runtime dependencies, `sideEffects` scoped to the UMD build.
- The DOM is created lazily on the first `show()`, and everything is released on `destroy()`.
- A single `requestAnimationFrame` loop, stopped when closed and paused when the tab is hidden. In reduced motion, it sleeps once nothing moves.
- Only `transform`, `opacity` and SVG attributes change per frame. No layout reads in the loop.
- The liquid level uses an exact critically damped spring: smooth, never overshoots, never goes down, and is never full before loading is done.

## Browser support

Evergreen browsers: Chrome / Edge 88+, Firefox 87+, Safari 14.1+ (Shadow DOM v1, custom elements, ES2020). `backdrop-filter` is a progressive enhancement.

## Demo

```bash
npm install
npm run dev          # demo with hot reload
npm run build:demo   # static site in demo-dist/ (relative base, ready for GitHub Pages)
```

The demo includes a simulated API, a real 4 MB download with byte-level progress, parallel requests, anti-flicker, manual steps with a remote control, indeterminate mode, and a playground that generates the code for your options.

## Development

```bash
npm test            # Vitest + happy-dom (state machine, progress, track/fetch, i18n, events, cleanup, anti-flicker)
npm run build       # ESM + UMD + .d.ts, then prints the size report
npm run e2e         # clicks through the demo in Chromium (Playwright)
npm run shots       # screenshots at 0/25/50/75/100%/ready, light/dark/ar → screenshots/
```

## Credits

Built by **Team Siraj** for the **Nuit de l'Info 2026** challenge **"Litha Coffee Loading – Faites couler le café, pas les performances !"**, proposed by **Litha Espresso Chartres** (Cafés-in Chartres, Le Coudray). Litha roasts over wood fire, uses bio-sourced packaging, pays producers fairly and ships coffee by sailing cargo ship. This is an unofficial student project. "Litha Espresso" and its logo belong to their owner.

## License

[MIT](LICENSE) © 2026 Team Siraj
