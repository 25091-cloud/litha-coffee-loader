import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LithaCoffeeLoader, resolveLocale, type LoaderEventDetail } from '../src/index';

const run = (ms: number) => vi.advanceTimersByTime(ms);
const host = () => document.querySelector('litha-coffee-loader') as HTMLElement | null;
const sr = () => host()!.shadowRoot!;

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame'],
  });
});
const made: LithaCoffeeLoader[] = [];
afterEach(() => {
  made.splice(0).forEach((l) => l.destroy());
  vi.useRealTimers();
  document.body.innerHTML = '';
  document.documentElement.style.overflow = '';
});

/** Show and open a loader (skips the show delay). */
function opened(o = {}) {
  const l = new LithaCoffeeLoader({ showDelay: 0, ...o });
  made.push(l);
  l.show();
  return l;
}

describe('state machine', () => {
  it('goes idle → waiting → open → ready → closing → idle', async () => {
    const l = new LithaCoffeeLoader();
    expect(l.state).toBe('idle');
    l.show();
    expect(l.state).toBe('waiting');
    expect(host()).toBeNull();
    run(150);
    expect(l.state).toBe('open');
    expect(host()).not.toBeNull();
    const done = l.complete();
    run(2000);
    await done;
    expect(l.state).toBe('ready');
    const closed = l.hide();
    expect(l.state).toBe('closing');
    run(400);
    await closed;
    expect(l.state).toBe('idle');
    expect(host()).toBeNull();
  });

  it('can be shown again after closing', async () => {
    const l = opened();
    l.setProgress(60);
    run(900);
    const p = l.hide();
    run(400);
    await p;
    expect(l.progress).toBe(0);
    l.show();
    expect(l.state).toBe('open');
    expect(document.querySelectorAll('litha-coffee-loader')).toHaveLength(1);
  });

  it('guards invalid transitions', async () => {
    const l = new LithaCoffeeLoader();
    await expect(l.hide()).resolves.toBeUndefined(); // hide before show
    expect(l.state).toBe('idle');
    await expect(l.complete()).resolves.toBeUndefined(); // complete before show
    l.show();
    l.show(); // double show
    run(150);
    expect(document.querySelectorAll('litha-coffee-loader')).toHaveLength(1);
    const a = l.complete();
    expect(l.complete()).toBe(a); // complete twice → same promise
    run(2000);
    await a;
    l.destroy();
    expect(l.state).toBe('destroyed');
    expect(() => {
      l.setProgress(50);
      l.setMessage('x');
      l.show();
      l.destroy();
    }).not.toThrow();
    await expect(l.complete()).resolves.toBeUndefined();
    expect(l.state).toBe('destroyed');
  });

  it('show() during closing re-opens after the exit animation', async () => {
    const l = opened({ minDuration: 0 });
    const p = l.hide();
    l.show();
    run(400);
    await p;
    expect(l.state).toBe('open');
  });
});

describe('progress', () => {
  it('clamps to 0..100, ignores NaN and never goes back', () => {
    const seen: number[] = [];
    const l = opened({ onProgress: (d: LoaderEventDetail) => seen.push(d.progress) });
    l.setProgress(-5);
    expect(l.progress).toBe(0);
    l.setProgress(50);
    l.setProgress(30);
    l.setProgress(NaN);
    expect(l.progress).toBe(50);
    expect(seen).toEqual([0, 50]);
    l.setProgress(150);
    expect(l.progress).toBe(100);
  });

  it('progress bar follows the displayed level, never shows 100% before completion', () => {
    const l = opened();
    l.setProgress(99.9);
    run(3000);
    const bar = sr().querySelector('[role=progressbar]')!;
    expect(bar.getAttribute('aria-valuenow')).toBe('99');
    expect(l.state).toBe('open');
  });

  it('setProgress(100) completes', async () => {
    const onComplete = vi.fn();
    const l = opened({ onComplete });
    l.setProgress(100);
    run(2000);
    expect(l.state).toBe('ready');
    expect(onComplete).toHaveBeenCalledOnce();
    expect(sr().querySelector('[role=progressbar]')!.getAttribute('aria-valuenow')).toBe('100');
  });

  it('indeterminate mode has no aria-valuenow and stays below ~90%', () => {
    const l = opened();
    run(60_000);
    const bar = sr().querySelector('[role=progressbar]')!;
    expect(bar.hasAttribute('aria-valuenow')).toBe(false);
    const fill = sr().querySelector('.f') as HTMLElement;
    const level = parseFloat(fill.style.transform.replace('scaleX(', ''));
    expect(level).toBeGreaterThan(0.8);
    expect(level).toBeLessThanOrEqual(0.9);
    expect(l.state).toBe('open');
  });
});

describe('anti-flicker', () => {
  it('a load faster than showDelay never shows the modal', async () => {
    const onShow = vi.fn();
    const onComplete = vi.fn();
    const l = new LithaCoffeeLoader({ onShow, onComplete });
    l.show();
    run(80);
    await l.complete();
    run(1000);
    expect(onShow).not.toHaveBeenCalled();
    expect(onComplete).toHaveBeenCalledOnce();
    expect(host()).toBeNull();
    expect(l.state).toBe('idle');
  });

  it('stays at least minDuration once shown', async () => {
    const l = opened({ minDuration: 2500 });
    l.complete();
    run(1500);
    expect(l.state).toBe('open'); // glass full, but minDuration not reached
    run(1100);
    expect(l.state).toBe('ready');
  });

  it('hide() waits for minDuration', () => {
    const l = opened({ minDuration: 800 });
    run(100);
    l.hide();
    run(500);
    expect(sr().querySelector('.r')!.classList.contains('out')).toBe(false);
    run(300);
    expect(sr().querySelector('.r')!.classList.contains('out')).toBe(true);
  });
});

describe('track()', () => {
  it('progress = settled / total', async () => {
    const seen: number[] = [];
    const resolvers: Array<(v: number) => void> = [];
    const work = [0, 1, 2, 3].map(() => new Promise<number>((r) => resolvers.push(r)));
    const out = LithaCoffeeLoader.track(work, { onProgress: (d) => seen.push(d.progress) });
    for (let i = 0; i < 4; i++) {
      resolvers[i](i);
      await Promise.resolve();
      await Promise.resolve();
    }
    await expect(out).resolves.toEqual([0, 1, 2, 3]);
    expect(seen).toEqual([25, 50, 75, 100]);
  });

  it('rejects and hides on failure', async () => {
    let fail!: (e: Error) => void;
    const p = LithaCoffeeLoader.track(new Promise((_, r) => (fail = r)));
    run(200);
    expect(host()).not.toBeNull();
    fail(new Error('nope'));
    await expect(p).rejects.toThrow('nope');
    run(2000);
    expect(host()).toBeNull();
  });
});

describe('fetch()', () => {
  it('reports real download progress', async () => {
    const bytes = new Uint8Array(1000);
    const stream = new ReadableStream({
      start(c) {
        for (let i = 0; i < 4; i++) c.enqueue(bytes.subarray(i * 250, (i + 1) * 250));
        c.close();
      },
    });
    vi.stubGlobal('fetch', async () => new Response(stream, { headers: { 'content-length': '1000' } }));
    const seen: number[] = [];
    const res = await LithaCoffeeLoader.fetch('/x', undefined, { onProgress: (d) => seen.push(d.progress) });
    expect((await res.arrayBuffer()).byteLength).toBe(1000);
    expect(seen).toEqual([25, 50, 75, 99, 100]);
    vi.unstubAllGlobals();
  });
});

describe('i18n', () => {
  it('resolves locales', () => {
    expect(resolveLocale('auto', 'ar-MA')).toBe('ar');
    expect(resolveLocale('auto', 'fr-CA')).toBe('fr');
    expect(resolveLocale('auto', 'en-GB')).toBe('en');
    expect(resolveLocale('auto', 'de-DE')).toBe('en');
    expect(resolveLocale('en-US')).toBe('en');
    expect(resolveLocale(undefined)).toBe('fr');
    expect(resolveLocale('xx')).toBe('fr');
  });

  it('Arabic is RTL, but the machine is never mirrored', () => {
    opened({ locale: 'ar' });
    expect(sr().querySelector('.r')!.getAttribute('dir')).toBe('rtl');
    expect(sr().querySelector('.sg')!.getAttribute('dir')).toBe('ltr');
    expect(sr().querySelector('h2')!.textContent).toBe('جارٍ تحضير قهوتك…');
  });

  it('texts can be overridden', async () => {
    const l = opened({ locale: 'en', texts: { title: 'Hold on', ready: 'Done!' } });
    expect(sr().querySelector('h2')!.textContent).toBe('Hold on');
    l.complete();
    run(2000);
    expect(sr().querySelector('h2')!.textContent).toBe('Done!');
  });
});

describe('events & accessibility', () => {
  it('fires callbacks and DOM events', async () => {
    const calls: string[] = [];
    const cb = (n: string) => () => calls.push('cb:' + n);
    for (const n of ['show', 'progress', 'complete', 'close']) document.addEventListener('lcl:' + n, () => calls.push('ev:' + n));
    const l = opened({ onShow: cb('show'), onProgress: cb('progress'), onComplete: cb('complete'), onClose: cb('close') });
    l.setProgress(10);
    l.complete();
    run(2000);
    l.hide();
    run(500);
    expect(calls).toEqual(['cb:show', 'ev:show', 'cb:progress', 'ev:progress', 'cb:progress', 'ev:progress', 'cb:complete', 'ev:complete', 'cb:close', 'ev:close']);
    expect(l.state).toBe('idle');
  });

  it('is a labelled modal dialog with a live region', () => {
    opened();
    const d = sr().querySelector('[role=dialog]')!;
    expect(d.getAttribute('aria-modal')).toBe('true');
    expect(sr().getElementById(d.getAttribute('aria-labelledby')!)!.tagName).toBe('H2');
    expect(sr().querySelector('[aria-live=polite]')).not.toBeNull();
    expect(document.documentElement.style.overflow).toBe('hidden');
  });

  it('Escape closes only when dismissible (or ready)', () => {
    const esc = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    const a = opened({ minDuration: 0 });
    esc();
    expect(a.state).toBe('open');
    a.destroy();
    const b = opened({ dismissible: true });
    esc();
    expect(b.state).toBe('closing');
  });

  it('restores focus on close', async () => {
    const btn = document.createElement('button');
    document.body.append(btn);
    btn.focus();
    const l = opened({ minDuration: 0 });
    expect(document.activeElement).toBe(host());
    l.hide();
    run(400);
    expect(document.activeElement).toBe(btn);
  });
});

describe('destroy()', () => {
  it('cleans up DOM, listeners, scroll lock and timers', () => {
    const l = opened({ dismissible: true });
    l.setProgress(30);
    run(500);
    expect(host()).not.toBeNull();
    const spy = vi.spyOn(document, 'removeEventListener');
    l.destroy();
    expect(host()).toBeNull();
    expect(document.documentElement.style.overflow).toBe('');
    expect(spy.mock.calls.map((c) => c[0]).sort()).toEqual(['focusin', 'keydown', 'visibilitychange']);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('custom element', () => {
  it('<litha-coffee-loader open progress="40" locale="en">', () => {
    LithaCoffeeLoader.define();
    document.body.innerHTML = '<litha-coffee-loader open progress="40" locale="en" show-delay="0"></litha-coffee-loader>';
    const el = host()!;
    expect(el.shadowRoot!.querySelector('h2')!.textContent).toBe('Brewing your coffee…');
    run(3000);
    expect(el.shadowRoot!.querySelector('[role=progressbar]')!.getAttribute('aria-valuenow')).toBe('39');
    el.setAttribute('progress', '100');
    run(3000);
    expect(el.shadowRoot!.querySelector('h2')!.textContent).toBe('Your coffee is ready ☕');
    el.removeAttribute('open');
    run(500);
    expect(el.shadowRoot!.querySelector('.r')!.classList.contains('in')).toBe(false);
  });
});
