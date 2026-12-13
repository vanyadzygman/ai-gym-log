// Builds the mockups (SCSS + HTML partials), checks them at 375 and 390 px and saves PNGs.
// Usage: pnpm mockups [name-filter]
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import * as sass from 'sass';
import { expand } from './src/partials.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(root, 'src');
const build = path.join(root, 'build');
const filter = process.argv[2] ?? '';
const lightScreens = ['home', 'workout'];

await mkdir(build, { recursive: true });
await writeFile(path.join(build, 'app.css'), sass.compile(path.join(src, 'app.scss')).css);

const screens = (await readdir(src)).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5));
for (const screen of screens) {
  const html = await readFile(path.join(src, `${screen}.html`), 'utf8');
  await writeFile(path.join(build, `${screen}.html`), expand(html));
}

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
});

// Returns layout problems: horizontal scroll and tap targets smaller than 44 px.
const findProblems = () =>
  page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    const problems = scrollWidth > clientWidth ? [`overflow ${scrollWidth - clientWidth}px`] : [];
    for (const el of document.querySelectorAll('button, a, input')) {
      const { width, height } = el.getBoundingClientRect();
      const tooNarrow = width < 44 && !el.closest('label');
      if (tooNarrow || height < 44) {
        problems.push(`small target "${el.ariaLabel ?? el.textContent.trim()}" ${width}x${height}`);
      }
    }
    return problems;
  });

const selected = screens.filter((s) => s.includes(filter));
for (const screen of selected) {
  await page.goto(pathToFileURL(path.join(build, `${screen}.html`)).href);
  await page.evaluate(() => document.fonts.ready);

  for (const width of [375, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const problem of await findProblems()) console.warn(`${screen} @${width}: ${problem}`);
  }

  await page.screenshot({ path: path.join(root, `${screen}.png`) });
  if (lightScreens.includes(screen)) {
    await page.evaluate(() => (document.documentElement.dataset.theme = 'light'));
    await page.screenshot({ path: path.join(root, `${screen}-light.png`) });
  }
}

await browser.close();
console.log(`Rendered ${selected.length} screens`);
