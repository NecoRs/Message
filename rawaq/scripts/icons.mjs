import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

export const MARK = [
  'M24 7c9.9 0 18 7 18 15.6S33.9 38.2 24 38.2c-2.2 0-4.3-.3-6.2-1L10 40.5l2.2-6.6C8.4 31 6 27 6 22.6 6 14 14.1 7 24 7Z',
  'M19 15.5v14',
  'M19 23.2c0-2.4 2-4.2 4.6-4.2s4.4 1.8 4.4 4.4v6.1',
];

const svgFor = (size, { pad = 0.2, radius = 0.235, full = false } = {}) => {
  const inner = size * (1 - pad * 2);
  const scale = inner / 48;
  const off = size * pad;
  const grad = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8B7BFF"/><stop offset=".5" stop-color="#5B50EC"/><stop offset="1" stop-color="#B45CF5"/></linearGradient></defs>`;
  const rect = full ? `<rect width="${size}" height="${size}" fill="url(#g)"/>` : `<rect width="${size}" height="${size}" rx="${size * radius}" fill="url(#g)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${grad}${rect}<g transform="translate(${off} ${off}) scale(${scale})" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">${MARK.map((d) => `<path d="${d}"/>`).join('')}</g></svg>`;
};

const targets = [
  ['icons/icon-192.png', 192, {}],
  ['icons/icon-512.png', 512, {}],
  ['icons/maskable-512.png', 512, { full: true, pad: 0.27 }],
  ['icons/apple-touch-icon.png', 180, { full: true, pad: 0.2 }],
];

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const [file, size, opts] of targets) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${svgFor(size, opts)}</body></html>`);
  await page.locator('svg').screenshot({ path: path.join(root, file), omitBackground: !opts.full });
  console.log('wrote', file);
}
await browser.close();
fs.writeFileSync(path.join(root, 'icons', 'mark.svg'), svgFor(512, {}));
fs.writeFileSync(path.join(root, 'icons', 'favicon.svg'), svgFor(64, { pad: 0.16 }));
