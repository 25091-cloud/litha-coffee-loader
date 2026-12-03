import { Animator } from './scene/animator';
import { palette } from './scene/glass';
import { TAG, attrOptions, buildView, defineElement, type View } from './element';
import { LOCALES, dirOf, resolveLocale } from './locales';
import type { LoaderEventDetail, LoaderOptions, LoaderState, LoaderTexts } from './types';

export type * from './types';
export { LOCALES, resolveLocale, dirOf } from './locales';
export { TAG } from './element';

type Opts = LoaderOptions & {
  closeDelay: number;
  showDelay: number;
  minDuration: number;
};
type EventName = 'show' | 'progress' | 'complete' | 'close';

const DEFAULTS: Opts = {
  locale: 'fr',
  theme: 'auto',
  drink: 'espresso',
  messages: true,
  showPercent: true,
  dismissible: false,
  closeOnComplete: false,
  closeDelay: 1500,
  showDelay: 150,
  minDuration: 800,
  size: 'md',
};
/** Exit animation length (ms). */
const EXIT = 280;
/** Message rotation period (ms). */
const ROTATE = 2800;
const COLOR_VARS: Record<string, string> = {
  brand: 'brand',
  brandDark: 'brand-dark',
  brandLight: 'brand-light',
  brandTint: 'brand-tint',
  ring: 'ring',
  accent: 'accent',
  background: 'bg',
  text: 'text',
  muted: 'muted',
  backdrop: 'backdrop',
  crema: 'crema',
};

const resolved = Promise.resolve();
const hasDOM = () => typeof document !== 'undefined';

// Background scroll lock shared by every open loader.
let locks = 0;
let saved = ['', ''];
function lock(): void {
  if (locks++) return;
  const de = document.documentElement;
  const b = document.body;
  saved = [de.style.overflow, b.style.paddingRight];
  const sb = window.innerWidth - de.clientWidth;
  de.style.overflow = 'hidden';
  if (sb > 0) b.style.paddingRight = sb + 'px';
}
function unlock(): void {
  if (--locks) return;
  document.documentElement.style.overflow = saved[0];
  document.body.style.paddingRight = saved[1];
}

/**
 * A loading modal where a Litha Espresso machine fills a glass of coffee.
 *
 * ```js
 * const loader = new LithaCoffeeLoader({ locale: 'en' });
 * loader.show();
 * loader.setProgress(42);
 * await loader.complete();
 * ```
 */
export class LithaCoffeeLoader {
  private o: Opts;
  private s: LoaderState = 'idle';
  private p = 0;
  private det = false;
  private host?: HTMLElement;
  private managed: boolean;
  private v?: View;
  private a?: Animator;
  private texts: LoaderTexts = LOCALES.fr;
  private fmt?: Intl.NumberFormat;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private rot?: ReturnType<typeof setTimeout>;
  private openedAt = 0;
  private done?: { p: Promise<void>; r: () => void };
  private closing?: Promise<void>;
  private closeRes?: () => void;
  private reShow = false;
  private locked = false;
  private custom: string | null = null;
  private mi = 0;
  private pct = -1;
  private reduced = false;
  private prevFocus: Element | null = null;

  /**
   * @param options see {@link LoaderOptions}
   * @param host @internal element to render into (used by `<litha-coffee-loader>`)
   */
  constructor(options: LoaderOptions = {}, host?: HTMLElement) {
    this.o = { ...DEFAULTS, ...options } as Opts;
    this.host = host;
    this.managed = !host;
  }

  /** Register `<litha-coffee-loader>` (done automatically on first show and by the UMD build). */
  static define(tag = TAG): void {
    defineElement((h) => new LithaCoffeeLoader(attrOptions(h), h), tag);
  }

  /**
   * Show a loader while promises settle.
   * One promise → indeterminate; an array → progress = settled / total.
   * Resolves with the result(s) as soon as the work is done (the loader finishes its pour and closes on its own).
   */
  static track<T>(work: PromiseLike<T>, options?: LoaderOptions): Promise<T>;
  static track<T>(work: readonly PromiseLike<T>[], options?: LoaderOptions): Promise<T[]>;
  static track<T>(work: PromiseLike<T> | readonly PromiseLike<T>[], options?: LoaderOptions): Promise<T | T[]> {
    const l = LithaCoffeeLoader.auto(options);
    l.show();
    const fail = (e: unknown) => {
      l.hide();
      throw e;
    };
    if (!Array.isArray(work)) {
      return Promise.resolve(work as PromiseLike<T>).then((r) => {
        l.complete();
        return r;
      }, fail);
    }
    const list = work as readonly PromiseLike<T>[];
    let settled = 0;
    const tick = () => l.setProgress((++settled / list.length) * 100);
    if (!list.length) l.complete();
    list.forEach((p) => Promise.resolve(p).then(tick, tick));
    return Promise.all(list).then((r) => r, fail);
  }

  /**
   * `fetch()` with a loader showing real download progress (ReadableStream + Content-Length).
   * Falls back to indeterminate when the size is unknown. The body is buffered and
   * returned as a new `Response`.
   */
  static async fetch(input: RequestInfo | URL, init?: RequestInit, options?: LoaderOptions): Promise<Response> {
    const l = LithaCoffeeLoader.auto(options);
    l.show();
    try {
      const res = await globalThis.fetch(input, init);
      const total = +(res.headers.get('content-length') || 0);
      if (!res.body || [101, 204, 205, 304].includes(res.status)) {
        l.complete();
        return res;
      }
      const reader = res.body.getReader();
      const chunks: Uint8Array[] = [];
      let got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        got += value.length;
        // Content-Length may be the compressed size: never claim 100% before the end.
        if (total) l.setProgress(Math.min(99, (got / total) * 100));
      }
      l.complete();
      return new Response(new Blob(chunks as BlobPart[]), { status: res.status, statusText: res.statusText, headers: res.headers });
    } catch (e) {
      l.hide();
      throw e;
    }
  }

  /** Loader for the helpers: closes itself after the pour and cleans up. */
  private static auto(options: LoaderOptions = {}): LithaCoffeeLoader {
    const l: LithaCoffeeLoader = new LithaCoffeeLoader({
      closeOnComplete: true,
      ...options,
      onClose(d) {
        options.onClose?.(d);
        setTimeout(() => l.destroy());
      },
    });
    return l;
  }

  /** Current lifecycle state. */
  get state(): LoaderState {
    return this.s;
  }

  /** Current target progress, 0–100. */
  get progress(): number {
    return this.p;
  }

  /** The `<litha-coffee-loader>` host element, once created. Listen to `lcl:*` events on it. */
  get element(): HTMLElement | undefined {
    return this.host;
  }

  /** Show the loader (after `showDelay`). Calling it while visible does nothing. */
  show(): this {
    if (!hasDOM()) return this;
    if (this.s === 'closing') this.reShow = true;
    else if (this.s === 'idle') {
      this.s = 'waiting';
      const d = this.o.showDelay;
      if (d > 0) this.later(() => this.open(), d);
      else this.open();
    }
    return this;
  }

  /** Report progress, 0–100. Values are clamped and never go backwards; 100 completes. */
  setProgress(value: number): this {
    const s = this.s;
    const v = Math.min(100, Math.max(0, Number(value)));
    if (s === 'destroyed' || s === 'ready' || s === 'closing' || this.done || isNaN(v) || (this.det && v <= this.p)) return this;
    this.det = true;
    this.p = Math.max(this.p, v);
    if (s === 'open') {
      this.v!.r.classList.remove('ind');
      this.a!.setTarget(this.p / 100);
    }
    this.emit('progress');
    if (this.p >= 100) this.complete();
    return this;
  }

  /** Show a custom message (stops the rotation). Pass nothing to resume the rotation. */
  setMessage(text?: string | null): this {
    if (this.s === 'destroyed') return this;
    this.custom = text || null;
    if (this.s === 'open') this.rotate();
    return this;
  }

  /** Update options on the fly (texts, theme, drink, colours, flags…). */
  setOptions(options: LoaderOptions): this {
    if (this.s !== 'destroyed') {
      this.o = { ...this.o, ...options };
      this.apply();
    }
    return this;
  }

  /** Jump to 100% and play the ready sequence. Resolves once the coffee is ready. */
  complete(): Promise<void> {
    const s = this.s;
    if (this.done) return this.done.p;
    if (s === 'destroyed' || s === 'idle' || s === 'closing') return resolved;
    const first = !this.det || this.p < 100;
    this.p = 100;
    this.det = true;
    if (first) this.emit('progress');
    if (s === 'waiting') {
      // Finished before the modal ever appeared: anti-flicker, never show it.
      this.emit('complete');
      this.toIdle(false);
      return resolved;
    }
    let r!: () => void;
    this.done = { p: new Promise<void>((res) => (r = res)), r };
    this.v!.r.classList.remove('ind');
    this.a!.complete();
    return this.done.p;
  }

  /** Close the loader (respecting `minDuration`). Resolves after the exit animation. */
  hide(): Promise<void> {
    return this.close(false);
  }

  /** Remove everything: DOM, listeners, timers. The instance can't be reused. */
  destroy(): void {
    if (this.s === 'destroyed') return;
    this.clear();
    clearTimeout(this.rot);
    this.a?.stop();
    this.release();
    this.done?.r();
    this.closeRes?.();
    if (this.host) {
      if (this.managed) this.host.remove();
      else if (this.host.shadowRoot) this.host.shadowRoot.innerHTML = '';
    }
    this.host = this.v = this.a = this.done = undefined;
    this.s = 'destroyed';
  }

  // ── internals ───────────────────────────────────────────────────────────────

  private later(fn: () => void, ms: number): ReturnType<typeof setTimeout> {
    const id = setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, ms);
    this.timers.add(id);
    return id;
  }

  private clear(): void {
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  }

  private open(): void {
    if (this.s !== 'waiting') return;
    this.s = 'open';
    this.openedAt = Date.now();
    this.reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const v = this.mount();
    const a = this.a!;
    const c = v.r.classList;
    c.remove('rd', 'out');
    c.toggle('ind', !this.det);
    v.t.textContent = this.texts.title;
    v.a.textContent = '';
    v.c.setAttribute('aria-busy', 'true');
    this.pct = -1;
    a.reduced = this.reduced;
    a.reset();
    if (this.det) a.setTarget(this.p / 100);
    else a.indeterminate();
    a.start();
    this.frame(0);
    // Listeners, scroll lock, focus.
    this.prevFocus = document.activeElement;
    document.addEventListener('keydown', this.onKey, true);
    document.addEventListener('focusin', this.onFocus);
    document.addEventListener('visibilitychange', this.onVis);
    lock();
    this.locked = true;
    void v.c.offsetWidth; // commit the hidden state so the enter transition runs
    c.add('in');
    v.c.focus({ preventScroll: true });
    this.mi = 0;
    this.rotate();
    this.emit('show');
  }

  private mount(): View {
    if (!this.v) {
      LithaCoffeeLoader.define();
      if (!this.host) {
        this.host = document.createElement(TAG);
        (this.host as HTMLElement & { _m?: 1 })._m = 1;
      }
      const pal = palette(this.o.drink || 'espresso', this.o.colors);
      const v = (this.v = buildView(this.host, pal));
      this.a = new Animator(v.sr, pal, { frame: (l) => this.frame(l), full: () => this.full() });
      v.b.onclick = v.x.onclick = () => this.close(true);
      v.bk.onclick = () => (this.o.dismissible || this.s === 'ready') && this.close(true);
    }
    const h = this.host!;
    if (this.managed && !h.isConnected) (this.o.container || document.body).appendChild(h);
    this.apply();
    return this.v;
  }

  /** Push options into the view. */
  private apply(): void {
    const { v, o, host } = this;
    const loc = resolveLocale(o.locale);
    this.texts = { ...LOCALES[loc], ...o.texts };
    if (!v || !host) return;
    const c = v.r.classList;
    c.toggle('dk', o.theme === 'dark' || (o.theme !== 'light' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches));
    c.toggle('sm', o.size === 'sm');
    c.toggle('lg', o.size === 'lg');
    c.toggle('np', !o.showPercent);
    c.toggle('dm', !!o.dismissible);
    v.r.dir = dirOf(loc);
    v.r.lang = loc;
    v.svg.setAttribute('aria-label', this.texts.scene);
    v.b.textContent = this.texts.close;
    v.x.setAttribute('aria-label', this.texts.close);
    v.t.textContent = this.s === 'ready' ? this.texts.ready : this.texts.title;
    v.tg.textContent = this.texts.tagline;
    const colors = (o.colors || {}) as Record<string, string | undefined>;
    for (const k in COLOR_VARS) {
      const val = colors[k];
      if (val) host.style.setProperty('--lcl-' + COLOR_VARS[k], val);
      else host.style.removeProperty('--lcl-' + COLOR_VARS[k]);
    }
    this.a?.setPalette(palette(o.drink || 'espresso', o.colors));
    this.fmt = new Intl.NumberFormat(loc, { style: 'percent' });
    this.pct = -1;
    if (this.s === 'open' || this.s === 'ready') {
      this.frame(this.a!.level);
      if (this.s === 'open') this.rotate();
      else this.say(this.texts.enjoy);
    }
  }

  /** Per-frame UI update (bar + percentage): transform and text only. */
  private frame(level: number): void {
    const v = this.v!;
    const ready = this.s === 'ready';
    v.f.style.transform = `scaleX(${ready ? 1 : level})`;
    // Crema gold turns Litha green as the cup fills.
    const g = ready ? 1 : Math.max(0, (level - 0.45) / 0.55);
    v.g.style.opacity = String(Math.round(g * g * (3 - 2 * g) * 100) / 100);
    const pc = ready ? 100 : Math.min(99, Math.round(level * 100));
    if (pc !== this.pct) {
      this.pct = pc;
      v.p.textContent = this.fmt!.format(pc / 100);
      if (this.det || ready) v.bar.setAttribute('aria-valuenow', String(pc));
      else v.bar.removeAttribute('aria-valuenow');
    }
  }

  /** Level reached 100%: wait for minDuration, then serve. */
  private full(): void {
    const wait = this.o.minDuration - (Date.now() - this.openedAt);
    if (wait > 0) this.later(() => this.ready(), wait);
    else this.ready();
  }

  private ready(): void {
    if (this.s !== 'open') return;
    this.s = 'ready';
    const v = this.v!;
    clearTimeout(this.rot);
    v.r.classList.add('rd');
    v.r.classList.remove('ind');
    v.c.removeAttribute('aria-busy');
    v.t.textContent = this.texts.ready;
    v.a.textContent = `${this.texts.ready} — ${this.texts.tagline}. `;
    this.say(this.texts.enjoy);
    this.frame(1);
    this.a!.ready();
    if (this.host!.contains(document.activeElement) || document.activeElement === this.host) v.b.focus({ preventScroll: true });
    this.emit('complete');
    this.done?.r();
    if (this.o.closeOnComplete) this.later(() => this.close(true), this.o.closeDelay);
  }

  private close(now: boolean): Promise<void> {
    const s = this.s;
    if (s === 'waiting') {
      this.toIdle(false);
      return resolved;
    }
    if (s !== 'open' && s !== 'ready') return this.closing || resolved;
    this.s = 'closing';
    this.clear();
    clearTimeout(this.rot);
    this.done?.r();
    const wait = now ? 0 : Math.max(0, this.o.minDuration - (Date.now() - this.openedAt));
    return (this.closing = new Promise<void>((res) => {
      this.closeRes = res;
      this.later(() => {
        const c = this.v!.r.classList;
        c.remove('in');
        c.add('out');
        this.later(() => this.toIdle(true), this.reduced ? 160 : EXIT);
      }, wait);
    }));
  }

  /** Back to idle; the instance can be shown again. */
  private toIdle(shown: boolean): void {
    this.clear();
    clearTimeout(this.rot);
    this.a?.stop();
    const res = this.closeRes;
    if (shown) {
      this.release();
      this.v!.r.classList.remove('in', 'out', 'rd');
      this.emit('close');
      if (this.managed) this.host!.remove();
    }
    if (this.s === 'destroyed') return;
    this.s = 'idle';
    this.p = 0;
    this.det = false;
    this.done = this.closing = this.closeRes = undefined;
    res?.();
    if (this.reShow) {
      this.reShow = false;
      this.show();
    }
  }

  /** Undo everything done on open: listeners, scroll lock, focus. */
  private release(): void {
    if (!this.locked) return;
    this.locked = false;
    document.removeEventListener('keydown', this.onKey, true);
    document.removeEventListener('focusin', this.onFocus);
    document.removeEventListener('visibilitychange', this.onVis);
    unlock();
    const f = this.prevFocus as HTMLElement | null;
    if (f?.isConnected) f.focus?.({ preventScroll: true });
    this.prevFocus = null;
  }

  /** Show the next message (or the custom one), then schedule the following. */
  private rotate(): void {
    clearTimeout(this.rot);
    if (this.s !== 'open') return;
    const m = this.o.messages;
    const list = m === false ? [] : Array.isArray(m) ? m : this.texts.messages;
    const near = (this.a?.level || 0) >= 0.85 && m !== false;
    const text = this.custom || (near ? this.texts.almost : list[this.mi++ % list.length]);
    this.say(text || '');
    if (!this.custom && list.length) this.rot = setTimeout(() => this.rotate(), ROTATE);
  }

  /** Cross-fade the visible message. */
  private say(text: string): void {
    const m = this.v!.m;
    if (m.textContent === text) return;
    if (this.reduced || !m.textContent) {
      m.textContent = text;
      return;
    }
    m.classList.add('o');
    this.later(() => {
      m.textContent = text;
      m.classList.remove('o');
    }, 220);
  }

  private emit(name: EventName): void {
    const detail: LoaderEventDetail = { progress: this.p, determinate: this.det };
    const key = ('on' + name[0].toUpperCase() + name.slice(1)) as 'onShow';
    this.o[key]?.(detail);
    this.host?.dispatchEvent(new CustomEvent('lcl:' + name, { detail, bubbles: true, composed: true }));
  }

  private onKey = (e: KeyboardEvent): void => {
    const s = this.s;
    const v = this.v;
    if ((s !== 'open' && s !== 'ready') || !v) return;
    if (e.key === 'Escape') {
      if (this.o.dismissible || s === 'ready') {
        e.preventDefault();
        this.close(true);
      }
      return;
    }
    if (e.key !== 'Tab') return;
    // Focus trap: cycle between the visible buttons (or keep focus on the card).
    e.preventDefault();
    const f = [s === 'open' && this.o.dismissible && v.x, s === 'ready' && v.b].filter(Boolean) as HTMLElement[];
    if (!f.length) return v.c.focus();
    const i = f.indexOf(v.sr.activeElement as HTMLElement);
    f[i < 0 ? (e.shiftKey ? f.length - 1 : 0) : (i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
  };

  private onFocus = (e: FocusEvent): void => {
    const h = this.host;
    if (h && e.target !== h && !h.contains(e.target as Node)) this.v?.c.focus({ preventScroll: true });
  };

  private onVis = (): void => {
    if (document.hidden) this.a?.stop();
    else if (this.s === 'open' || this.s === 'ready' || this.s === 'closing') this.a?.start();
  };
}

export default LithaCoffeeLoader;
