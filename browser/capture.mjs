// ZERO V7 visual scaffolding. NOT RUN YET — see ../RUN.md.
// Needs Playwright + Chromium (or Cloudflare Browser Rendering on a paid plan).
// Captures a URL at three widths and writes PNGs plus a small JSON report.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const url = process.argv[2];
const out = process.argv[3] || './shots';
if (!url) { console.error('usage: node capture.mjs <url> [outdir]'); process.exit(2); }
await mkdir(out, { recursive: true });

const browser = await chromium.launch();
const widths = [{ name: 'mobile', width: 390, height: 844 }, { name: 'tablet', width: 768, height: 1024 }, { name: 'desktop', width: 1280, height: 900 }];
const report = [];
for (const w of widths) {
  const page = await browser.newPage({ viewport: { width: w.width, height: w.height }, deviceScaleFactor: 2 });
  await page.goto(url, { waitUntil: 'load', timeout: 45000 });
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    docHeight: document.documentElement.scrollHeight,
    lang: document.documentElement.lang,
    dir: document.documentElement.dir
  }));
  const file = `${out}/${w.name}.png`;
  await page.screenshot({ path: file, fullPage: true });
  report.push({ viewport: w.name, file, ...metrics, overflowX: metrics.scrollWidth > metrics.clientWidth + 1 });
  await page.close();
}
await browser.close();
await writeFile(`${out}/report.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
