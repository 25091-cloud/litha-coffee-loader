import { CSS } from './styles';
import { machineSVG } from './scene/machine';
import { glassSVG, type DrinkPalette } from './scene/glass';
import { logo } from './scene/logo';
import type { Drink, LoaderOptions, LocaleOption, Size, Theme } from './types';

export const TAG = 'litha-coffee-loader';

/** References to the nodes the controller updates. */
export interface View {
  sr: ShadowRoot;
  /** Root wrapper: carries theme / state classes and `dir`. */
  r: HTMLElement;
  bk: HTMLElement;
  /** The dialog card. */
  c: HTMLElement;
  svg: SVGSVGElement;
  t: HTMLElement;
  bar: HTMLElement;
  f: HTMLElement;
  /** Green layer of the bar (opacity grows as it completes). */
  g: HTMLElement;
  p: HTMLElement;
  /** Brand tagline (shown when ready). */
  tg: HTMLElement;
  /** Visible rotating message. */
  m: HTMLElement;
  /** Screen-reader-only part of the live region. */
  a: HTMLElement;
  /** Close button (when ready). */
  b: HTMLButtonElement;
  /** Small dismiss button (dismissible mode). */
  x: HTMLButtonElement;
}

/** Render the shadow tree into `host`. Called lazily on first show. */
export function buildView(host: HTMLElement, pal: DrinkPalette): View {
  const sr = host.shadowRoot || host.attachShadow({ mode: 'open' });
  sr.innerHTML =
    `<style>${CSS}</style><div class="r"><div class="bk" part="backdrop"></div><div class="w">` +
    '<div class="c" part="card" role="dialog" aria-modal="true" aria-labelledby="t" aria-describedby="m" tabindex="-1">' +
    `<div class="hd" part="header"><svg class="lo" viewBox="0 0 100 100" aria-hidden="true">${logo(undefined, undefined, 1)}</svg>` +
    '<div><h2 id="t" part="title"></h2><p class="tg" part="tagline"></p></div><button class="x" type="button" part="dismiss">×</button></div>' +
    `<div class="sg" part="stage" dir="ltr"><svg viewBox="0 0 240 250" role="img">${machineSVG()}${glassSVG(pal)}</svg></div>` +
    '<div class="row"><div class="bar" part="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-labelledby="t"><div class="f"><i></i></div></div><span class="p" part="percent" aria-hidden="true"></span></div>' +
    '<p class="m" id="m" part="message" aria-live="polite"><span class="vh"></span><span></span></p>' +
    '<button class="b" type="button" part="close"></button>' +
    '</div></div></div>';
  const $ = <T extends Element = HTMLElement>(s: string) => sr.querySelector(s) as T;
  const live = sr.querySelectorAll('.m span');
  return {
    sr,
    r: $('.r'),
    bk: $('.bk'),
    c: $('.c'),
    svg: $<SVGSVGElement>('.sg svg'),
    t: $('h2'),
    tg: $('.tg'),
    bar: $('.bar'),
    f: $('.f'),
    g: $('.f i'),
    p: $('.p'),
    a: live[0] as HTMLElement,
    m: live[1] as HTMLElement,
    b: $<HTMLButtonElement>('.b'),
    x: $<HTMLButtonElement>('.x'),
  };
}

/** Attributes understood by `<litha-coffee-loader>`. */
export const ATTRS = [
  'open',
  'progress',
  'message',
  'locale',
  'theme',
  'drink',
  'size',
  'messages',
  'show-percent',
  'dismissible',
  'close-on-complete',
  'close-delay',
  'show-delay',
  'min-duration',
];

/** Read loader options from the element's attributes. */
export function attrOptions(el: Element): LoaderOptions {
  const a = (k: string) => el.getAttribute(k);
  const b = (k: string, d: boolean) => (a(k) == null ? d : a(k) !== 'false');
  const num = (k: string, d: number) => (a(k) == null || isNaN(+a(k)!) ? d : +a(k)!);
  return {
    locale: (a('locale') || 'fr') as LocaleOption,
    theme: (a('theme') || 'auto') as Theme,
    drink: (a('drink') || 'espresso') as Drink,
    size: (a('size') || 'md') as Size,
    messages: b('messages', true),
    showPercent: b('show-percent', true),
    dismissible: b('dismissible', false),
    closeOnComplete: b('close-on-complete', false),
    closeDelay: num('close-delay', 1500),
    showDelay: num('show-delay', 150),
    minDuration: num('min-duration', 800),
  };
}

/** What the element needs from a controller (avoids a circular import). */
export interface Controller {
  readonly state: string;
  show(): unknown;
  hide(): unknown;
  setProgress(p: number): unknown;
  setMessage(m?: string | null): unknown;
  setOptions(o: LoaderOptions): unknown;
  destroy(): void;
}

/**
 * Register the custom element. SSR-safe: a no-op without `customElements`.
 * The class is created lazily so importing this module never touches `HTMLElement`.
 */
export function defineElement(create: (host: HTMLElement) => Controller, tag = TAG): void {
  if (typeof customElements === 'undefined' || customElements.get(tag)) return;

  class LithaCoffeeLoaderElement extends HTMLElement {
    static observedAttributes = ATTRS;
    /** Controller when used declaratively. */
    _l?: Controller;
    /** Set when a `LithaCoffeeLoader` instance created and owns this element. */
    _m?: 1;

    connectedCallback() {
      if (this._m || this._l) return;
      this._l = create(this);
      this.addEventListener('lcl:close', this._closed);
      this.sync('open');
      this.sync('message');
    }

    disconnectedCallback() {
      if (this._m || !this._l) return;
      this.removeEventListener('lcl:close', this._closed);
      this._l.destroy();
      this._l = undefined;
    }

    attributeChangedCallback(name: string) {
      if (this._l) this.sync(name);
    }

    /** Reflect a user close back to the `open` attribute. */
    private _closed = () => this.removeAttribute('open');

    private sync(name: string) {
      const l = this._l!;
      const v = this.getAttribute(name);
      if (name === 'open') {
        if (v == null) l.hide();
        else {
          l.show();
          this.sync('progress');
        }
      } else if (name === 'progress') {
        if (v != null && !isNaN(+v)) l.setProgress(+v);
      } else if (name === 'message') l.setMessage(v);
      else l.setOptions(attrOptions(this));
    }
  }

  customElements.define(tag, LithaCoffeeLoaderElement);
}
