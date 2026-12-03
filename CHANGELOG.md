# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/) and the project uses [Semantic Versioning](https://semver.org/).

## [1.0.0] — 2026-12-03

### Added
- `LithaCoffeeLoader`: modal loader where a Litha Espresso machine fills a double-wall glass in step with progress.
- Inline SVG scene: brushed-metal machine with Litha-green accents, logo badge, pressure gauge, status LED, portafilter with double spout, drip tray; glass with crema, streams, ripples, bubbles, meniscus, steam.
- Critically damped spring for the liquid level (monotonic, never full before completion); indeterminate mode creeping toward ~90%.
- Completion sequence: streams thin out and detach, last drops, gauge drops, LED turns green, steam, glow, "Made with respect" tagline, close button.
- Drinks: espresso, latte, cappuccino.
- Helpers: `track()` (promise or array) and `fetch()` (real download progress).
- `<litha-coffee-loader>` custom element with reflected attributes; DOM events `lcl:show`, `lcl:progress`, `lcl:complete`, `lcl:close`.
- Shadow DOM encapsulation, theming through `colors` and `--lcl-*` CSS variables (Litha brand palette by default), `::part()` hooks.
- i18n: French (default), English, Arabic with RTL; `locale: 'auto'`.
- Light / dark / auto themes; `prefers-reduced-motion` support.
- Accessibility: dialog semantics, progressbar, live region, focus trap and restore, scroll lock.
- Anti-flicker: `showDelay` and `minDuration`.
- ESM + UMD builds, TypeScript declarations, SSR-safe import.
- Demo site with realistic scenarios and a playground.
