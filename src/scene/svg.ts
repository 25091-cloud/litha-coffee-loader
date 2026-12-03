// Tiny helpers to keep the SVG markup (and the bundle) small.

/** `"0:#fff:.4,1:#000"` → `<stop>` elements (offset:color[:opacity]). */
export const stops = (s: string): string =>
  s
    .split(',')
    .map((p) => {
      const [o, c, a] = p.split(':');
      return `<stop offset="${o}" stop-color="${c}"${a ? ` stop-opacity="${a}"` : ''}/>`;
    })
    .join('');

/** Linear gradient, horizontal by default. `v` = vertical. */
export const lg = (id: string, s: string, v?: 1 | 0, extra = ''): string =>
  `<linearGradient id="${id}"${v ? ' x2="0" y2="1"' : ''}${extra}>${stops(s)}</linearGradient>`;

/** Radial gradient. */
export const rg = (id: string, s: string, extra = ''): string => `<radialGradient id="${id}"${extra}>${stops(s)}</radialGradient>`;

/** Round to 2 decimals for compact attribute strings. */
export const n = (v: number): number => Math.round(v * 100) / 100;

type RGB = [number, number, number];
const hex = (c: string): RGB => {
  let h = c.replace('#', '');
  if (h.length === 3) h = h.replace(/./g, '$&$&');
  const v = parseInt(h, 16) || 0;
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
};

/** Mix two hex colours (`t` = 0 → a, 1 → b). */
export const mix = (a: string, b: string, t: number): string => {
  const x = hex(a);
  const y = hex(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

/** Lighten (t > 0) or darken (t < 0) a hex colour. */
export const shade = (c: string, t: number): string => mix(c, t < 0 ? '#000' : '#fff', Math.abs(t));
