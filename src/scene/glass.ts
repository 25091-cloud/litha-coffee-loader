import type { Drink, LoaderColors } from '../types';
import { lg, mix, rg, shade, stops } from './svg';

// ── Glass geometry (viewBox units) ────────────────────────────────────────────
export const CX = 120;
/** Highest liquid level: just below the rim. */
export const TOP = 141;
/** Inner bottom of the double-wall glass. */
export const BOT = 206;
/** Perspective ratio of horizontal ellipses (rim, liquid surface). */
export const K = 0.15;
/** Spout tips (x) and their height. */
export const SPOUTS = [111.5, 128.5];
export const SPOUT_Y = 116.4;

/** Inner half-width of the glass at height `y`: tapered wall, then a rounded bottom. */
export const halfWidth = (y: number): number =>
  y <= 194 ? 30.5 - (3.5 * (y - 137)) / 57 : 15 + Math.sqrt(Math.max(0, 144 - (y - 194) ** 2));

/** Liquid surface height for a level 0..1. */
export const levelY = (l: number): number => BOT - l * (BOT - TOP);

const INNER = 'M89.5 137A30.5 4.6 0 0 1 150.5 137L147 194A12 12 0 0 1 135 206L105 206A12 12 0 0 1 93 194Z';
const OUTER = 'M87 136L91 216Q91.5 221.6 97 222L143 222Q148.5 221.6 149 216L153 136A33 5 0 0 0 87 136Z';

// ── Drinks ────────────────────────────────────────────────────────────────────
export interface DrinkPalette {
  /** Fraction of the glass filled with espresso before milk (1 = espresso only). */
  shot: number;
  /** Thickness of the top layer (crema/foam) when full, as a fraction of capacity. */
  cap: number;
  body: string;
  crema: string[];
  foam: string[];
  coffee: string;
  milk: string;
}

const DRINKS: Record<Drink, [number, number]> = { espresso: [1, 0.13], latte: [0.3, 0.2], cappuccino: [0.34, 0.36] };

export function palette(drink: Drink, c: LoaderColors = {}): DrinkPalette {
  const [shot, cap] = DRINKS[drink] || DRINKS.espresso;
  const coffee = c.coffee || '#2b1408';
  const crema = c.crema || '#c58a4c';
  const milk = c.milk || '#dcbf9c';
  const foam = c.foam || '#f7efe4';
  const body =
    shot < 1
      ? `0:${shade(coffee, -0.45)},${shot - 0.06}:${coffee},${shot + 0.03}:${mix(coffee, milk, 0.55)},${shot + 0.12}:${milk},1:${shade(milk, 0.12)}`
      : `0:${shade(coffee, -0.5)},.55:${coffee},1:${shade(coffee, 0.16)}`;
  return {
    shot,
    cap,
    body,
    // [top, mid, bottom, surface-centre, surface-edge, meniscus]
    crema: [shade(crema, 0.12), crema, mix(crema, coffee, 0.75), shade(crema, 0.3), shade(crema, -0.2), shade(crema, 0.45)],
    foam: [foam, shade(foam, -0.04), mix(foam, milk, 0.7), shade(foam, 0.5), shade(foam, -0.1), '#ffffff'],
    coffee,
    milk,
  };
}

/** Gradient stops that change with the drink (`#bd` body is static per drink). */
export const bodyStops = (p: DrinkPalette): string => stops(p.body);

// ── Markup ────────────────────────────────────────────────────────────────────
const ripple = (i: number) => `<ellipse id="r${i}" fill="none" stroke-width=".6"/>`;

/** Glass, liquid, streams, drops and steam. Dynamic nodes carry short ids. */
export function glassSVG(p: DrinkPalette): string {
  let bubbles = '';
  for (let i = 0; i < 6; i++) bubbles += `<circle id="b${i}" r="${0.5 + (i % 3) * 0.3}" fill="#f2c993"/>`;
  let ripples = '';
  for (let i = 0; i < 6; i++) ripples += ripple(i);
  return (
    '<defs>' +
    `<clipPath id="ic"><path d="${INNER}"/></clipPath>` +
    lg('gw', '0:#fff:.34,.07:#fff:.09,.3:#fff:.025,.7:#fff:.025,.93:#fff:.12,1:#fff:.32') +
    `<linearGradient id="bd" gradientUnits="userSpaceOnUse" x1="0" y1="${BOT}" x2="0" y2="${TOP}">${bodyStops(p)}</linearGradient>` +
    `<linearGradient id="cp" x2="0" y2="1"><stop id="c0" offset="0"/><stop id="c1" offset=".5"/><stop id="c2" offset="1"/></linearGradient>` +
    `<radialGradient id="sf" cx=".42" cy=".38" r=".7"><stop id="c3" offset="0"/><stop id="c4" offset="1"/></radialGradient>` +
    lg('sh', '0:#000:.6,.1:#000:.18,.28:#fff:.09,.4:#fff:0,.72:#000:.06,.92:#000:.3,1:#000:.62') +
    `<linearGradient id="st"><stop id="t0" offset="0"/><stop id="t1" offset=".38"/><stop id="t2" offset="1"/></linearGradient>` +
    lg('sk', '0:#fff:0,.12:#fff:.75,.6:#fff:.28,1:#fff:0', 1) +
    lg('vg', '0:#fff:0,.3:#fff:.8,.65:#fff:.42,1:#fff:0', 1) +
    rg('ts', '0:#000:.7,.6:#000:.25,1:#000:0') +
    rg('ca', '0:#e7a55c:.7,1:#e7a55c:0') +
    rg('gl', '0:#ffd58f:.5,.5:#ffb54d:.16,1:#ffb54d:0') +
    '<filter id="bl" x="-60%" y="-20%" width="220%" height="140%"><feGaussianBlur stdDeviation="1.7"/></filter>' +
    '</defs>' +
    // ready glow, tray shadow, caustic
    `<ellipse id="rg" cx="${CX}" cy="176" rx="62" ry="58" fill="url(#gl)" opacity="0"/>` +
    `<ellipse cx="${CX}" cy="222.4" rx="37" ry="3.8" fill="url(#ts)"/>` +
    `<ellipse id="cu" cx="${CX}" cy="222.6" rx="27" ry="2.6" fill="url(#ca)" opacity="0"/>` +
    // glass back
    `<path d="${OUTER}" fill="url(#gw)"/>` +
    '<path d="M87 136A33 5 0 0 1 153 136M89.5 137A30.5 4.6 0 0 1 150.5 137" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".7"/>' +
    // liquid (clipped to the inner cup)
    `<g id="lq" clip-path="url(#ic)" visibility="hidden">` +
    '<rect id="lb" x="88" width="64" fill="url(#bd)"/>' +
    '<path id="lc" fill="url(#cp)"/>' +
    '<rect id="ls" x="88" width="64" fill="url(#sh)"/>' +
    `<ellipse id="lf" cx="${CX}" fill="url(#sf)"/>` +
    '<ellipse id="lm" cx="120" fill="none" stroke-width=".7" stroke-opacity=".55"/>' +
    '<ellipse id="lh" fill="#fff" opacity=".2"/>' +
    `<g id="bb">${bubbles}</g>` +
    ripples +
    '</g>' +
    // streams and last drops
    '<path id="s0" fill="url(#st)"/><path id="s1" fill="url(#st)"/>' +
    '<path id="d0" d="M0-2.4C.9-.8 1.4 0 1.4.6A1.4 1.4 0 0 1-1.4.6C-1.4 0-.9-.8 0-2.4Z" fill="url(#st)" opacity="0"/>' +
    '<path id="d1" d="M0-2.4C.9-.8 1.4 0 1.4.6A1.4 1.4 0 0 1-1.4.6C-1.4 0-.9-.8 0-2.4Z" fill="url(#st)" opacity="0"/>' +
    // glass front
    `<path d="${OUTER}" fill="#fff" fill-opacity=".035" stroke="#fff" stroke-opacity=".5" stroke-width=".7"/>` +
    '<path d="M89.5 137L93 194A12 12 0 0 0 105 206L135 206A12 12 0 0 0 147 194L150.5 137" fill="none" stroke="#fff" stroke-opacity=".26" stroke-width=".6"/>' +
    '<path d="M92.4 142Q93.2 180 95.6 211L98 210Q95.6 180 95 142Z" fill="url(#sk)"/>' +
    '<path d="M146.4 146Q145.8 176 144 204L145.2 204Q147 176 148 146Z" fill="url(#sk)" opacity=".55"/>' +
    '<path d="M97.5 213.6Q120 217.6 142.5 213.6" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".8"/>' +
    '<path d="M91 216Q91.5 221.6 97 222L143 222Q148.5 221.6 149 216" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".9"/>' +
    '<path d="M87 136A33 5 0 0 0 153 136" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.1"/>' +
    '<path d="M89.5 137A30.5 4.6 0 0 0 150.5 137" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width=".6"/>' +
    // steam
    '<g id="sm" filter="url(#bl)" opacity="0" fill="none" stroke="url(#vg)" stroke-linecap="round">' +
    '<path id="v0" stroke-width="4.6"/><path id="v1" stroke-width="5.6"/><path id="v2" stroke-width="4.2"/></g>'
  );
}
