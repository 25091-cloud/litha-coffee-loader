/** Built-in UI languages. */
export type Locale = 'fr' | 'en' | 'ar';
/** `'auto'` picks from `navigator.language` (falls back to English). */
export type LocaleOption = Locale | 'auto';
export type Theme = 'light' | 'dark' | 'auto';
export type Drink = 'espresso' | 'latte' | 'cappuccino';
export type Size = 'sm' | 'md' | 'lg';

/**
 * Lifecycle: `idle → waiting (showDelay) → open → ready → closing → idle`.
 * `destroyed` is terminal.
 */
export type LoaderState = 'idle' | 'waiting' | 'open' | 'ready' | 'closing' | 'destroyed';

/** Colour overrides. UI colours map to the `--lcl-*` CSS custom properties. */
export interface LoaderColors {
  /** Litha green: buttons, focus ring, logo, machine accents, end of the bar (`--lcl-brand`, default `#005C35`). */
  brand?: string;
  /** Hover / pressed state (`--lcl-brand-dark`, default `#00472A`). */
  brandDark?: string;
  /** Lighter green: start of the bar's green, dark-theme buttons (`--lcl-brand-light`, default `#1E7A4F`). */
  brandLight?: string;
  /** Pale green tint: dismiss button, ready halo (`--lcl-brand-tint`, default `#E6F0EB`). */
  brandTint?: string;
  /** Focus ring colour (`--lcl-ring`; defaults to brand in light theme, `#4CB383` in dark). */
  ring?: string;
  /** Gold in the middle of the progress bar (`--lcl-accent`, default `#C9973F`). */
  accent?: string;
  /** Card background (`--lcl-bg`). */
  background?: string;
  /** Main text colour (`--lcl-text`). */
  text?: string;
  /** Secondary text colour (`--lcl-muted`). */
  muted?: string;
  /** Backdrop colour, include alpha (`--lcl-backdrop`). */
  backdrop?: string;
  /** Espresso body colour in the glass and streams (hex). */
  coffee?: string;
  /** Crema colour on top of the espresso and in the progress bar (hex). */
  crema?: string;
  /** Steamed milk colour, latte & cappuccino (hex). */
  milk?: string;
  /** Milk foam colour, latte & cappuccino (hex). */
  foam?: string;
}

/** Every user-facing string. Any key can be overridden through `texts`. */
export interface LoaderTexts {
  /** Dialog title while brewing. */
  title: string;
  /** Title once the coffee is ready. */
  ready: string;
  /** Line shown under the bar once ready. */
  enjoy: string;
  /** Brand tagline shown under the ready title. */
  tagline: string;
  /** Close button label. */
  close: string;
  /** Message shown once the glass is nearly full. */
  almost: string;
  /** Accessible label of the illustration. */
  scene: string;
  /** Rotating Litha story messages. */
  messages: string[];
}

export interface LoaderEventDetail {
  /** Current target progress, 0–100. */
  progress: number;
  /** Whether progress is reported (`true`) or simulated (`false`). */
  determinate: boolean;
}

export type LoaderCallback = (detail: LoaderEventDetail) => void;

export interface LoaderOptions {
  /** UI language. Default `'fr'`. */
  locale?: LocaleOption;
  /** Colour scheme. Default `'auto'` (follows `prefers-color-scheme`). */
  theme?: Theme;
  /** What the machine pours. Default `'espresso'`. */
  drink?: Drink;
  colors?: LoaderColors;
  texts?: Partial<LoaderTexts>;
  /** Rotating messages: `true` (built-in Litha story), `false` (none) or your own list. Default `true`. */
  messages?: boolean | string[];
  /** Show the numeric percentage (determinate mode only). Default `true`. */
  showPercent?: boolean;
  /** Allow closing with Escape / backdrop click before the coffee is ready. Default `false`. */
  dismissible?: boolean;
  /** Close automatically `closeDelay` ms after the coffee is ready. Default `false`. */
  closeOnComplete?: boolean;
  /** Default `1500`. */
  closeDelay?: number;
  /** Wait this long before showing, so fast loads never flash the modal. Default `150`. */
  showDelay?: number;
  /** Once shown, stay at least this long. Default `800`. */
  minDuration?: number;
  /** Card size. Default `'md'`. */
  size?: Size;
  /** Where the host element is mounted. Default `document.body` (resolved on first show). */
  container?: HTMLElement;
  onShow?: LoaderCallback;
  onProgress?: LoaderCallback;
  onComplete?: LoaderCallback;
  onClose?: LoaderCallback;
}
