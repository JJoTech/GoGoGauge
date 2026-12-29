// Redraws every icon: a gauge built into a tyre. Needs a Chromium: CHROMIUM=/path node scripts/icons.mjs
import { chromium } from 'playwright-core';

const range = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const at = (degrees, shape) => `<g transform="rotate(${degrees} 50 50)">${shape}</g>`;
const SWEEP = 240;

const defs = `<defs>
  <linearGradient id="back" x1="0" y1="0" x2="0.4" y2="1"><stop stop-color="#ff9266"/><stop offset="1" stop-color="#f2566f"/></linearGradient>
  <linearGradient id="rubber" x1="0" y1="0" x2="0.4" y2="1"><stop stop-color="#4a3540"/><stop offset="1" stop-color="#1a0c13"/></linearGradient>
  <linearGradient id="face" x1="0" y1="0" x2="0.4" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#ffe0d2"/></linearGradient>
</defs>`;
const tyre = `
  ${range(24, (i) => at(i * 15, '<rect x="46.200" y="4.500" width="7.600" height="12" rx="2.400" fill="url(#rubber)"/>'))}
  <circle cx="50" cy="50" r="42.500" fill="url(#rubber)"/>
  <circle cx="50" cy="50" r="29" fill="url(#face)"/>`;
const gauge = `
  ${range(7, (i) => at(-SWEEP / 2 + (i * SWEEP) / 6, '<path d="M50 26.500v5.500" stroke="#2a0410" stroke-width="3.200" stroke-linecap="round"/>'))}
  ${at(52, '<path d="M46.800 54L50 28.500 53.200 54z" fill="#f2566f" stroke="#f2566f" stroke-width="1.500" stroke-linejoin="round"/>')}
  <circle cx="50" cy="50" r="6" fill="#2a0410"/>`;

const page = await (await chromium.launch({ executablePath: process.env.CHROMIUM })).newPage();

async function draw(path, size, { scale = 0.9, background = true } = {}) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body{margin:0}</style>
    <svg viewBox="0 0 100 100" width="${size}" height="${size}" style="display:block">
      ${defs}
      ${background ? `<rect width="100" height="100" fill="url(#back)"/>` : ''}
      <g transform="translate(50 50) scale(${scale}) translate(-50 -50)">${tyre}${gauge}</g></svg>`);
  await page.screenshot({ path, omitBackground: !background });
}

await draw('app/assets/icon.png', 1024);
await draw('app/assets/android-foreground.png', 1024, { scale: 0.62, background: false });
await draw('app/assets/favicon.png', 48, { scale: 1.05, background: false });
await draw('site/public/icon-192.png', 192, { scale: 1, background: false });
await draw('site/public/icon-512.png', 512, { scale: 1, background: false });
await draw('site/public/icon-maskable-512.png', 512, { scale: 0.76 });
await draw('site/public/apple-touch-icon.png', 180);
process.exit(0);
