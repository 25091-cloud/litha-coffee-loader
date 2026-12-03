import { BOT, CX, K, SPOUTS, SPOUT_Y, TOP, bodyStops, halfWidth, levelY, type DrinkPalette } from './glass';
import { GX, GY } from './machine';
import { mix, n, shade } from './svg';

export interface AnimatorHooks {
  /** Called every frame with the displayed level (0..1). */
  frame(level: number): void;
  /** Called once when the level reaches 100% after `complete()`. */
  full(): void;
}

/** Spring stiffness (rad/s) while loading, and when finishing. */
const W_LOAD = 5;
const W_DONE = 7.5;
/** Gravity for falling coffee, viewBox units/s². */
const G = 900;
/** Indeterminate mode creeps toward this level. */
const CREEP_MAX = 0.9;
const CREEP_TAU = 3200;

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const now = () => performance.now();

const IDS = 'lq lb lc ls lf lm lh s0 s1 d0 d1 nd lg lgg ld sp sm v0 v1 v2 rg cu c0 c1 c2 c3 c4 t0 t1 t2 bd'.split(' ');

/**
 * Drives the SVG scene: a critically-damped spring smooths the liquid level
 * (it never overshoots, never goes down), plus idle life and the ready sequence.
 * Only SVG attributes and transforms are touched, never layout.
 */
export class Animator {
  /** Displayed level, 0..1. */
  level = 0;
  /** Disable wobble/bubbles/steam motion; the loop sleeps when nothing changes. */
  reduced = false;
  private v = 0;
  private target = 0;
  private ind = false;
  private indT = 0;
  private completing = false;
  private fullSent = false;
  private readyAt = -1;
  private t0 = 0;
  private last = 0;
  private raf = 0;
  private running = false;
  private pr = 0;
  private pv = 0;
  private mixed = -1;
  private hits = [-1, -1];
  private e: Record<string, Element> = {};
  private q: Element[];

  constructor(root: ParentNode, private pal: DrinkPalette, private hooks: AnimatorHooks) {
    for (const id of IDS) this.e[id] = root.querySelector('#' + id)!;
    // bubbles b0..b5 then ripples r0..r5
    this.q = [];
    for (let i = 0; i < 12; i++) this.q.push(root.querySelector('#' + (i < 6 ? 'b' : 'r') + (i % 6))!);
  }

  /** Back to an empty glass. */
  reset(): void {
    this.level = this.v = this.target = this.pr = this.pv = 0;
    this.ind = this.completing = this.fullSent = false;
    this.readyAt = -1;
    this.hits = [-1, -1];
    this.t0 = this.last = now();
    this.render(this.t0);
  }

  setPalette(p: DrinkPalette): void {
    this.pal = p;
    this.mixed = -1;
    this.e.bd.innerHTML = bodyStops(p);
    this.wake();
  }

  /** Determinate target, 0..1. Monotonic. */
  setTarget(f: number): void {
    this.ind = false;
    this.target = Math.max(this.target, Math.min(f, 1));
    this.wake();
  }

  /** Creep asymptotically toward ~90% until `complete()`. */
  indeterminate(): void {
    this.ind = true;
    this.indT = now();
    this.wake();
  }

  complete(): void {
    this.ind = false;
    this.completing = true;
    this.target = 1;
    this.wake();
  }

  ready(): void {
    this.readyAt = now();
    this.wake();
  }

  start(): void {
    if (this.running || typeof requestAnimationFrame === 'undefined') return;
    this.running = true;
    this.last = now();
    this.raf = requestAnimationFrame(this.loop);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  /** Restart the loop if it went to sleep (reduced motion). */
  private wake(): void {
    if (this.t0) this.start();
  }

  private loop = (): void => {
    if (!this.running) return;
    const t = now();
    const active = this.step(t, Math.min(0.1, (t - this.last) / 1000));
    this.last = t;
    if (active || !this.reduced) this.raf = requestAnimationFrame(this.loop);
    else this.running = false;
  };

  /** Advance physics; returns whether anything is still moving. */
  step(t: number, dt: number): boolean {
    if (this.ind) this.target = Math.max(this.target, CREEP_MAX * (1 - Math.exp(-(t - this.indT) / CREEP_TAU)));
    // Exact critically-damped spring step (stable for any dt).
    const w = this.completing ? W_DONE : W_LOAD;
    const d = this.level - this.target;
    const ex = Math.exp(-w * dt);
    const c = this.v + w * d;
    let x = this.target + (d + c * dt) * ex;
    this.v = (this.v - c * w * dt) * ex;
    x = Math.min(this.target, Math.max(this.level, x));
    if (this.completing && this.target - x < 0.004) {
      x = 1;
      this.v = 0;
    }
    this.level = x;
    // Gauge pressure spring.
    const s = (t - this.t0) / 1000;
    const rt = this.readyAt < 0 ? -1 : t - this.readyAt;
    const pt = rt < 0 ? 0.56 + (this.reduced ? 0 : 0.012 * Math.sin(s * 13) + 0.008 * Math.sin(s * 5.3)) : 0;
    const pd = this.pr - pt;
    const pe = Math.exp(-3.5 * dt);
    const pc = this.pv + 3.5 * pd;
    this.pr = pt + (pd + pc * dt) * pe;
    this.pv = (this.pv - pc * 3.5 * dt) * pe;

    this.render(t);
    this.hooks.frame(x);
    if (this.completing && x >= 1 && !this.fullSent) {
      this.fullSent = true;
      this.hooks.full();
    }
    return this.ind || this.target - x > 1e-4 || Math.abs(pd) > 1e-3 || (rt >= 0 && rt < 2000);
  }

  private set(id: string | Element, a: string, v: string | number): void {
    (typeof id === 'string' ? this.e[id] : id).setAttribute(a, String(v));
  }

  private render(t: number): void {
    const { pal, reduced } = this;
    const s = reduced ? 0 : (t - this.t0) / 1000;
    const rt = this.readyAt < 0 ? -1 : t - this.readyAt;
    const L = this.level;
    const y = levelY(L);
    const hw = halfWidth(y);
    const ry = hw * K;
    const has = L > 0.003;

    // ── Colours: crema turns into foam once milk is poured (latte/cappuccino).
    const sm = pal.shot < 1 ? smooth(pal.shot - 0.01, pal.shot + 0.07, L) : 0;
    if (Math.abs(sm - this.mixed) > 0.01) {
      this.mixed = sm;
      for (let i = 0; i < 5; i++) this.set('c' + i, 'stop-color', mix(pal.crema[i], pal.foam[i], sm));
      this.set('lm', 'stroke', mix(pal.crema[5], pal.foam[5], sm));
      const base = mix(pal.coffee, pal.milk, sm);
      const hi = mix(pal.crema[0], pal.foam[3], sm);
      this.set('t0', 'stop-color', shade(mix(base, hi, 0.25), -0.15));
      this.set('t1', 'stop-color', shade(hi, 0.18));
      this.set('t2', 'stop-color', mix(base, hi, 0.4));
    }

    // ── Liquid
    this.set('lq', 'visibility', has ? 'visible' : 'hidden');
    const capL = Math.min(L, 0.015 + 0.11 * Math.min(L, pal.shot));
    const cap = L <= pal.shot ? capL : capL + ((L - pal.shot) / (1 - pal.shot)) * (pal.cap - capL);
    const yb = levelY(Math.max(0, L - cap));
    if (has) {
      const hb = halfWidth(yb);
      this.set('lb', 'y', n(y));
      this.set('lb', 'height', n(BOT - y + 4));
      this.set('ls', 'y', n(y));
      this.set('ls', 'height', n(BOT - y + 4));
      this.set('lc', 'd', `M${n(CX - hw - 1)} ${n(y)}H${n(CX + hw + 1)}L${n(CX + hb)} ${n(yb)}A${n(hb)} ${n(hb * K)} 0 0 1 ${n(CX - hb)} ${n(yb)}Z`);
      for (const id of ['lf', 'lm']) {
        this.set(id, 'cy', n(y));
        this.set(id, 'rx', n(hw - 0.2));
        this.set(id, 'ry', n(ry));
      }
      this.set('lh', 'cx', n(CX - hw * 0.4));
      this.set('lh', 'cy', n(y - ry * 0.3));
      this.set('lh', 'rx', n(hw * 0.26));
      this.set('lh', 'ry', n(ry * 0.3));
    }
    this.set('cu', 'opacity', n(L * (0.75 - sm * 0.4)));

    // ── Bubbles: rise through the body, fade before the crema.
    const depth = yb - BOT;
    for (let i = 0; i < 6; i++) {
      const b = this.q[i];
      const f = (s * (0.14 + i * 0.023) + i * 0.37) % 1;
      const by = BOT - 2 + f * (depth + 1);
      const op = !reduced && has && -depth > 7 && rt < 0 ? 0.5 * Math.sin(f * Math.PI) : 0;
      this.set(b, 'opacity', n(op));
      if (op) {
        this.set(b, 'cy', n(by));
        this.set(b, 'cx', n(CX + (((i * 0.618) % 1) - 0.5) * 1.3 * halfWidth(by) + Math.sin(s * 2 + i) * 0.8));
      }
    }

    // ── Streams: fall from the spouts, thin out and detach when ready.
    const flow = rt < 0 ? 1 : 1 - smooth(0, 420, rt);
    const head = SPOUT_Y + 0.5 * G * ((t - this.t0) / 1000) ** 2;
    const tail = SPOUT_Y + (rt > 300 ? 0.5 * G * ((rt - 300) / 1000) ** 2 : 0);
    const bottom = Math.min(y, head);
    for (let j = 0; j < 2; j++) {
      let d = '';
      if (flow > 0.02 && tail < bottom) {
        const x0 = SPOUTS[j];
        const w = 2.1 * (0.35 + 0.65 * flow);
        let a = '';
        let b = '';
        for (let i = 0; i <= 8; i++) {
          const f = i / 8;
          const yy = tail + (bottom - tail) * f;
          const half = (w * (1 - 0.35 * f)) / 2;
          const o = reduced ? 0 : 0.45 * f * Math.sin(yy * 0.32 - s * 11 + j * 2.1);
          a += (i ? 'L' : 'M') + n(x0 + o - half) + ' ' + n(yy);
          b = 'L' + n(x0 + o + half) + ' ' + n(yy) + b;
        }
        d = a + b + 'Z';
      }
      this.set('s' + j, 'd', d);

      // Ripples where the stream hits the surface.
      for (let k = 0; k < 2; k++) {
        const r = this.q[6 + j * 2 + k];
        const ph = (s / 0.85 + k * 0.5 + j * 0.25) % 1;
        const op = has && !reduced && head >= y ? (1 - ph) * 0.7 * flow : 0;
        this.ripple(r, SPOUTS[j], y, 1 + 5.5 * ph, op);
      }

      // Last drops after the flow stops, each with its own ripple.
      const dr = rt - 560 - j * 440;
      let dop = 0;
      if (rt >= 0 && dr > 0 && this.hits[j] < 0) {
        const grow = Math.min(1, dr / 180);
        const dy = SPOUT_Y + 1.6 + (dr > 180 ? 0.5 * G * ((dr - 180) / 1000) ** 2 : 0);
        if (dy >= y) this.hits[j] = t;
        else {
          dop = 1;
          this.set('d' + j, 'transform', `translate(${SPOUTS[j]} ${n(dy)}) scale(${n(grow * 0.8)})`);
        }
      }
      this.set('d' + j, 'opacity', dop);
      const hp = this.hits[j] < 0 ? 1 : Math.min(1, (t - this.hits[j]) / 700);
      this.ripple(this.q[10 + j], SPOUTS[j], y, 1 + 6 * hp, (1 - hp) * 0.8);
    }

    // ── Machine: gauge needle, LED, light sweep.
    this.set('nd', 'transform', `rotate(${n(-135 + this.pr * 270)} ${GX} ${GY})`);
    const g = rt < 0 ? 0 : clamp01(rt / 400);
    this.set('lg', 'opacity', n((1 - g) * (0.72 + 0.28 * Math.sin(s * 3.2))));
    this.set('lgg', 'opacity', n(g * (0.86 + 0.14 * Math.sin(s * 2))));
    this.set('ld', 'fill', mix('#ffb347', '#4ade80', g));
    const sw = (s % 7) / 1.7;
    this.set('sp', 'transform', `translate(${reduced || sw > 1 ? 330 : n(-60 + sw * 390)}) skewX(-18)`);

    // ── Ready: warm glow, steam.
    this.set('rg', 'opacity', rt < 0 ? 0 : n(smooth(0, 600, rt) * (0.6 + 0.4 * Math.max(0, 1 - (rt - 600) / 900))));
    const st = rt < 0 ? 0 : smooth(350, 1400, rt);
    this.set('sm', 'opacity', n(st * 0.9));
    if (st > 0) {
      for (let i = 0; i < 3; i++) {
        const c = reduced ? 0.5 : (s * 0.28 + i * 0.33) % 1;
        const x0 = CX + (i - 1) * 13 + (reduced ? 0 : Math.sin(s * 0.7 + i) * 1.5);
        const y0 = TOP - 1 - c * 10;
        const a = reduced ? 3 : 5.5 * Math.sin(s * 1.3 + i * 2);
        this.set('v' + i, 'd', `M${n(x0)} ${n(y0)}C${n(x0 + a)} ${n(y0 - 13)} ${n(x0 - a)} ${n(y0 - 26)} ${n(x0 + a * 0.6)} ${n(y0 - 40)}`);
        this.set('v' + i, 'opacity', n(reduced ? 0.7 : Math.sin(c * Math.PI)));
      }
    }
  }

  private ripple(r: Element, x: number, y: number, rx: number, op: number): void {
    this.set(r, 'opacity', n(op));
    if (op > 0) {
      this.set(r, 'cx', x);
      this.set(r, 'cy', n(y));
      this.set(r, 'rx', n(rx));
      this.set(r, 'ry', n(rx * K));
      this.set(r, 'stroke', this.e.lm.getAttribute('stroke') || '#f6d3a5');
    }
  }
}
