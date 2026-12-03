import { lg, n, rg } from './svg';
import { logo } from './logo';

/** Gradient stop that follows a CSS variable (theming), with a fallback colour. */
const vs = (o: number, v: string, c: string) => `<stop offset="${o}" style="stop-color:var(--lcl-${v},${c})"/>`;
const B = 'brand';
const BD = 'brand-dark';
const BL = 'brand-light';
const G0 = '#005c35';
const G1 = '#00472a';
const G2 = '#1e7a4f';
const fillVar = (v: string, c: string) => `style="fill:var(--lcl-${v},${c})"`;

// Gauge geometry (shared with the animator for the needle).
export const GX = 64;
export const GY = 70;

const polar = (r: number, a: number): string => {
  const t = (a * Math.PI) / 180;
  return `${n(GX + r * Math.sin(t))} ${n(GY - r * Math.cos(t))}`;
};
const arc = (r: number, a0: number, a1: number): string => `M${polar(r, a0)}A${r} ${r} 0 0 1 ${polar(r, a1)}`;

function gauge(): string {
  let ticks = '';
  for (let i = 0; i <= 16; i++) {
    const a = -135 + i * 16.875;
    ticks += `M${polar(i % 2 ? 12.4 : 11, a)}L${polar(13.6, a)}`;
  }
  return (
    `<circle cx="${GX}" cy="${GY}" r="17.6" fill="url(#ch)"/>` +
    `<circle cx="${GX}" cy="${GY}" r="15.4" fill="#1b1d20"/>` +
    `<circle cx="${GX}" cy="${GY}" r="14.6" fill="url(#gf)"/>` +
    `<path d="${arc(12.8, 0, 50)}" style="stroke:var(--lcl-brand-light,#1e7a4f)" stroke-width="2" fill="none" opacity=".85"/>` +
    `<path d="${arc(12.8, 67, 135)}" stroke="#b3261e" stroke-width="2" fill="none" opacity=".8"/>` +
    `<path d="${ticks}" stroke="#2b2b2b" stroke-width=".6"/>` +
    `<text x="${GX}" y="${GY + 8.5}" font-size="3.6" text-anchor="middle" fill="#6b5f50" letter-spacing=".4">BAR</text>` +
    `<g id="nd"><path d="M${GX - 1} ${GY + 3.4}L${GX} ${GY - 12.4}L${GX + 1} ${GY + 3.4}Z" fill="#26292d"/><path d="M${GX - 0.62} ${GY - 6}L${GX} ${GY - 12.4}L${GX + 0.62} ${GY - 6}Z" ${fillVar(BL, G2)}/></g>` +
    `<circle cx="${GX}" cy="${GY}" r="2.3" fill="url(#ch)"/>` +
    // glass cover reflection
    `<path d="M${GX - 11} ${GY - 3}A12 12 0 0 1 ${GX + 4} ${GY - 11.6}A14 14 0 0 0 ${GX - 11} ${GY - 3}Z" fill="#fff" opacity=".55"/>`
  );
}

function trayGrille(): string {
  let d = '';
  for (let i = 0; i < 24; i++) {
    const f = i / 23;
    d += `M${n(52 + f * 136)} 217.6L${n(44 + f * 152)} 224.6`;
  }
  return `<path d="${d}" stroke="#0c0d0e" stroke-width="1.7" opacity=".7"/><path d="${d}" stroke="#fff" stroke-width=".4" opacity=".22" transform="translate(1.1 0)"/>`;
}

/** Static machine: defs + body. Dynamic parts carry ids: #nd needle, #ld/#lg LED, #sp light sweep.
 *  Green accents read the --lcl-brand* variables, so they follow theming. */
export function machineSVG(): string {
  return (
    '<defs>' +
    lg('m', '0:#4f555c,.04:#9aa1a8,.14:#e3e7ea,.3:#bfc5cb,.47:#eceff2,.6:#fbfcfd,.76:#c3c9cf,.92:#868d95,1:#4a5057') +
    lg('mv', '0:#fff:.55,.1:#fff:0,.72:#000:0,1:#000:.32', 1) +
    lg('ch', '0:#30353a,.14:#8c949c,.32:#f6f8fa,.48:#c2c8ce,.66:#5f666d,.84:#aeb5bc,1:#3d4248') +
    lg('cv', '0:#fff:.5,.45:#fff:0,1:#000:.35', 1) +
    lg('rc', '0:#080605,.12:#1b1613,.6:#26201c,1:#120e0c', 1) +
    lg('rh', '0:#000:.65,.22:#000:0,.5:#fff:.045,.78:#000:0,1:#000:.65') +
    lg('bk', '0:#4d4d4f,.35:#1b1b1c,1:#050505', 1) +
    lg('tt', '0:#2c3035,1:#6d747b', 1) +
    lg('sw', '0:#fff:0,.5:#fff:.5,1:#fff:0') +
    rg('gf', '0:#fffdf8,.72:#f1ebdf,1:#cbc2b2', ' cx=".45" cy=".4"') +
    rg('la', '0:#ffcf7a:.95,.35:#ffa63d:.45,1:#ff8a1f:0') +
    rg('lgr', '0:#a6ffc8:.95,.35:#3ddc84:.45,1:#16a34a:0') +
    rg('fs', '0:#000:.42,1:#000:0') +
    `<linearGradient id="gp">${vs(0, BD, G1)}${vs(0.3, BL, G2)}${vs(0.62, B, G0)}${vs(1, BD, G1)}</linearGradient>` +
    `<linearGradient id="gq">${vs(0, BD, G1)}${vs(0.38, B, G0)}${vs(0.7, BL, G2)}${vs(1, BD, G1)}</linearGradient>` +
    '<clipPath id="bc"><rect x="24" y="18" width="192" height="214" rx="14"/></clipPath>' +
    '<clipPath id="tc"><path d="M46 216H194L204 226H36Z"/></clipPath>' +
    '</defs>' +
    // floor shadow + feet
    '<ellipse cx="120" cy="243" rx="106" ry="7" fill="url(#fs)"/>' +
    '<rect x="40" y="234" width="18" height="8" rx="2" fill="#151617"/><rect x="182" y="234" width="18" height="8" rx="2" fill="#151617"/>' +
    // cup warmer rail
    '<rect x="34" y="9" width="172" height="10" rx="3.5" fill="url(#ch)"/><rect x="34" y="9" width="172" height="10" rx="3.5" fill="url(#cv)"/>' +
    // body
    '<rect x="24" y="18" width="192" height="214" rx="14" fill="url(#m)"/>' +
    // Litha-green lacquered side panels
    '<g clip-path="url(#bc)"><rect x="24" y="18" width="15" height="214" fill="url(#gp)"/><rect x="201" y="18" width="15" height="214" fill="url(#gq)"/>' +
    '<path d="M39 18V232M201 18V232" stroke="#000" stroke-opacity=".35" stroke-width=".8"/><path d="M39.7 18V232M201.7 18V232" stroke="#fff" stroke-opacity=".5" stroke-width=".5"/>' +
    '<path d="M29.5 26V224M206 26V224" stroke="#fff" stroke-opacity=".22" stroke-width="1.6" stroke-linecap="round"/></g>' +
    '<rect x="24" y="18" width="192" height="214" rx="14" fill="url(#mv)"/>' +
    '<rect x="24.5" y="18.5" width="191" height="213" rx="13.5" fill="none" stroke="#000" stroke-opacity=".28"/>' +
    '<path d="M30 21.5H210" stroke="#fff" stroke-opacity=".8" stroke-width=".8"/>' +
    // Litha Espresso badge in a chrome bezel
    '<circle cx="120" cy="33" r="14.8" fill="url(#ch)"/><circle cx="120" cy="33" r="13.4" fill="#0c1a12" opacity=".5"/>' +
    `<g transform="translate(107.1 20.1) scale(.258)">${logo(undefined, undefined, 1)}</g>` +
    '<path d="M110 24.5A13 13 0 0 1 128 23" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" stroke-linecap="round"/>' +
    gauge() +
    // LED + rocker switch
    `<circle cx="176" cy="62" r="5.6" fill="url(#ch)"/><circle cx="176" cy="62" r="4.7" ${fillVar(B, G0)}/><circle cx="176" cy="62" r="3.5" fill="#1a1410"/>` +
    '<circle id="lg" cx="176" cy="62" r="13" fill="url(#la)"/><circle id="lgg" cx="176" cy="62" r="13" fill="url(#lgr)" opacity="0"/>' +
    '<circle id="ld" cx="176" cy="62" r="2.6" fill="#ffb347"/><circle cx="175.2" cy="61.2" r=".9" fill="#fff" opacity=".8"/>' +
    '<rect x="171" y="74" width="10" height="15" rx="2.5" fill="#141516"/><rect x="172.3" y="75.2" width="7.4" height="7.2" rx="1.6" fill="url(#bk)"/>' +
    // brew bay (recess)
    '<rect x="48" y="96" width="144" height="128" rx="9" fill="url(#rc)"/>' +
    '<rect x="48" y="96" width="144" height="128" rx="9" fill="url(#rh)"/>' +
    '<path d="M50 223.4H190" stroke="#fff" stroke-opacity=".35" stroke-width=".7"/>' +
    // steam wand
    '<circle cx="44" cy="99" r="4" fill="url(#ch)"/><rect x="42.4" y="100" width="3.2" height="74" rx="1.6" fill="url(#ch)"/><rect x="41.6" y="171" width="4.8" height="6" rx="1.2" fill="url(#ch)"/>' +
    // group head
    '<rect x="97" y="50" width="46" height="9" rx="2" fill="url(#ch)"/>' +
    '<path d="M101 59H139L135.5 85H104.5Z" fill="url(#ch)"/><path d="M101 59H139L135.5 85H104.5Z" fill="url(#cv)" opacity=".6"/>' +
    '<rect x="96" y="84.5" width="48" height="7.5" rx="2.6" fill="url(#ch)"/><path d="M98 92.2H142" stroke="#000" stroke-opacity=".45"/>' +
    // portafilter + handle
    '<path d="M136 93.5L161 97.6L160.2 102.2L135 99.2Z" fill="url(#ch)"/>' +
    '<path d="M158.6 96.2L197.5 101.6Q202.4 102.6 201.6 106.4Q200.6 109.8 196 109.2L157.6 103.6Z" fill="url(#bk)"/>' +
    '<path d="M160.5 97.6L196 102.6" stroke="#fff" stroke-opacity=".32" stroke-width=".8" stroke-linecap="round"/>' +
    '<path d="M100.5 92.6H139.5L136.6 101.6Q120 105 103.4 101.6Z" fill="url(#ch)"/><path d="M100.5 92.6H139.5L136.6 101.6Q120 105 103.4 101.6Z" fill="url(#cv)" opacity=".5"/>' +
    // spouts
    '<rect x="113.5" y="102.4" width="13" height="5.4" rx="1.6" fill="url(#ch)"/>' +
    '<path d="M114.6 107L118 107L113.2 116.2L109.8 116.2Z" fill="url(#ch)"/><path d="M122 107L125.4 107L130.2 116.2L126.8 116.2Z" fill="url(#ch)"/>' +
    '<path d="M109.8 116.2h3.4M126.8 116.2h3.4" stroke="#1a1a1a" stroke-width=".9"/>' +
    // drip tray
    '<path d="M46 216H194L204 226H36Z" fill="url(#tt)"/>' +
    `<g clip-path="url(#tc)">${trayGrille()}</g>` +
    '<rect x="36" y="226" width="168" height="12" rx="2.4" fill="url(#m)"/><rect x="36" y="226" width="168" height="12" rx="2.4" fill="url(#mv)"/>' +
    '<path d="M37 226.4H203" stroke="#fff" stroke-opacity=".85" stroke-width=".7"/>' +
    `<rect x="36" y="233.4" width="168" height="3.2" ${fillVar(B, G0)}/><path d="M36 233.6H204" stroke="#fff" stroke-opacity=".3" stroke-width=".5"/>` +
    // light sweep (idle life)
    '<g clip-path="url(#bc)" opacity=".55"><rect id="sp" x="-40" y="0" width="34" height="250" fill="url(#sw)" transform="translate(-60)"/></g>'
  );
}
