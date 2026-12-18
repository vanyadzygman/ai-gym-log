// Renders public/icon.svg into the PNG sizes phones need for the home screen.
// Usage: pnpm icons
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const pub = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const svg = await readFile(path.join(pub, 'icon.svg'), 'utf8');
const sizes = { 'pwa-192.png': 192, 'pwa-512.png': 512, 'apple-touch-icon.png': 180 };

const browser = await chromium.launch();
for (const [file, size] of Object.entries(sizes)) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(
    `<style>* { margin: 0 } svg { display: block; width: 100vw; height: 100vh }</style>${svg}`,
  );
  await page.screenshot({ path: path.join(pub, file) });
  await page.close();
  console.log(`${file} ${size}×${size}`);
}
await browser.close();
