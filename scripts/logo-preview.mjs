// Renders the logo at several sizes for a visual check.
import { chromium } from 'playwright';
import { logoSVG } from '../src/scene/logo.ts';
const sizes = [240, 96, 48, 32, 16];
const html = `<body style="margin:0;padding:16px;background:#f6f1e7;display:flex;gap:16px;align-items:center">${sizes
  .map((s) => { const svg = logoSVG(s >= 64 ? 0 : s > 24 ? 1 : 2); return `<div style="width:${s}px;height:${s}px">${svg.replace('<svg', `<svg width="${s}" height="${s}"`)}</div>`; })
  .join('')}</body>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 520, height: 280 }, deviceScaleFactor: 1 });
await p.setContent(html);
await p.screenshot({ path: process.argv[2] || 'screenshots/logo.png' });
await b.close();
console.log('ok');
