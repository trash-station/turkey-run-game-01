// Screenshot Gobble's Great Escape in each scene + two interactive play tests.
// Serves game/ on a port, opens it in headless Chromium (playwright-core), waits
// for window.GOBBLE_READY, and saves 4 JPEGs into screenshots/.
//   node serve.ts --port 8123 & node shots.mjs
// Needs playwright-core and a Chromium build: this machine uses the copy at
// /home/hatch/workspace/makefun/.pw/node_modules and
// /home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/makefun/.pw/node_modules/playwright-core');
const executablePath = '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';

const PORT = 8123;
const BASE = `http://127.0.0.1:${PORT}/`;
const OUT = new URL('./screenshots', import.meta.url).pathname;
const SHOTS = JSON.parse(readFileSync(new URL('./shots.json', import.meta.url), 'utf8'));

const browser = await chromium.launch({
  executablePath,
  args: ['--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));

for (const shot of SHOTS) {
  await page.goto(`${BASE}index.html${shot.query}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.GOBBLE_READY === true, { timeout: 30000 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/${shot.name}`, type: 'jpeg', quality: 85 });
  console.log(shot.query, '->', shot.name);
}

// Interactive play test 1: title -> Space -> run and jump for 6 seconds.
await page.goto(`${BASE}index.html?seed=7`, { waitUntil: 'load' });
await page.waitForTimeout(500);
await page.keyboard.press('Space');
await page.waitForTimeout(400);
for (let i = 0; i < 6; i += 1) {
  await page.keyboard.press('Space');
  await page.waitForTimeout(900);
}
await page.keyboard.press('Shift');
await page.waitForTimeout(1500);
await page.screenshot({ path: '/tmp/turkey-playtest.jpg', type: 'jpeg', quality: 85 });
const playState = await page.evaluate(() => document.getElementById('status')?.textContent ?? '');
console.log('playtest 1 status:', playState);

// Interactive play test 2: pause and resume.
await page.keyboard.press('KeyP');
await page.waitForTimeout(400);
const paused = await page.evaluate(() => document.getElementById('status')?.textContent ?? '');
await page.keyboard.press('KeyP');
await page.waitForTimeout(400);
console.log('playtest 2 paused status:', paused);

console.log('console errors:', errors.length ? errors : 'none');
await browser.close();
