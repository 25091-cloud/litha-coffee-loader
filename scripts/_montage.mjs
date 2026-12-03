import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const files = process.argv.slice(3);
const imgs = files.map((f) => `<figure style="margin:0"><img src="data:image/png;base64,${readFileSync(f).toString('base64')}" style="width:250px;display:block"><figcaption style="font:12px sans-serif">${f.split(/[\/]/).pop()}</figcaption></figure>`).join('');
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 260 * files.length, height: 420 } });
await p.setContent(`<body style="margin:0;display:flex;gap:6px;background:#888">${imgs}</body>`);
await p.screenshot({ path: process.argv[2], fullPage: true });
await b.close();
