// Litha Espresso round badge, hand-drawn in a 100×100 box (no fonts needed for the script).
// White ink on a Litha-green disc: script "Litha", framed "ESPRESSO", tagline.

/** Script "Litha": one connected monoline stroke + the t/h crossbar + the i dot. */
const SCRIPT =
  'M33.6 24.4C36.4 19.4 33 15.2 29 17.8C25.8 20.2 27 29 26 35.4C25.4 39.6 24 43.4 21.4 45.4C19.4 46.8 17.6 45.6 19.4 44.2C21.6 42.8 25.8 45.6 29.4 46C31.4 46.4 33.2 44.6 34.2 42.6C35 40.8 35.6 39.4 36.2 38C35.8 41 35 44.8 37.2 46C39.2 46.6 41.2 43.6 42.2 40C43.4 35 44.2 28 45.4 23.6C44.6 31 43.4 39 43.2 43C43.2 46 45.2 46.8 47.4 45C49.4 42 52.2 33 53.4 26.4C54.2 21.4 51 20.2 50.2 24.4C49.2 30.4 48.2 38.6 47.4 46C48.4 41.8 50.6 39.2 53.4 39.2C56.4 39.2 56.4 42 55.8 44C55.2 46.2 57.4 46.8 59.4 45.2C61.4 43.6 63 41 65.2 40.2C63.2 38 59 38.6 58.6 42.2C58.2 45.8 62.4 46.6 64.6 42.6C64.8 41.2 65.2 39.6 65.6 38.8C65.2 41.4 64.6 44.2 65.8 45.6C67.4 47 72.4 44 76 39.2C77.8 36.8 78.8 34.4 77.8 33.2' +
  'M38.6 33.4C43.4 32.2 48.4 31.6 54.4 32';

const CONDENSED = `font-family="'Arial Narrow','Roboto Condensed','Helvetica Neue',Arial,sans-serif" font-weight="700" text-anchor="middle" lengthAdjust="spacingAndGlyphs"`;

/**
 * Badge contents (to place inside an `<svg viewBox="0 0 100 100">` or a scaled `<g>`).
 * Colours default to the `--lcl-brand` CSS variable, so the badge follows theming.
 */
export const logo = (disc = 'var(--lcl-brand,#005C35)', ink = '#fff', mode: 0 | 1 | 2 = 0): string =>
  `<circle cx="50" cy="50" r="49" style="fill:${disc}"/>` +
  `<g transform="${['', 'translate(-8.2 -1.2) scale(1.2)', 'translate(-20.3 5) scale(1.45)'][mode]}"><path d="${SCRIPT}" fill="none" stroke="${ink}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="34.2" r="1.5" fill="${ink}"/></g>` +
  (mode > 1
    ? ''
    : `<g fill="${ink}" ${CONDENSED}>` +
      (mode
        ? `<rect x="21" y="55" width="58" height="16" fill="none" stroke="${ink}" stroke-width="1.8"/><text x="50" y="67.6" font-size="12.6" textLength="50">ESPRESSO</text>`
        : `<rect x="24.5" y="52.5" width="51" height="12.5" fill="none" stroke="${ink}" stroke-width="1.3"/><text x="50" y="62.4" font-size="9.6" textLength="45">ESPRESSO</text>` +
          `<text x="50" y="73.4" font-size="4.7" textLength="40" font-weight="600">MADE WITH RESPECT</text>`) +
      '</g>');

/** Standalone SVG document (demo header, favicon). `mode`: 0 full, 1 compact (< 64px), 2 script only (favicon). */
export const logoSVG = (mode: 0 | 1 | 2 = 0, disc = '#005C35', ink = '#fff'): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${logo(disc, ink, mode)}</svg>`;
