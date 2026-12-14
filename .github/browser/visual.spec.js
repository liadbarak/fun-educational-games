import { expect, test } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { contractFor } from './contracts.js';
import { startCanvasGame } from './game-contracts.js';
import { inventory } from './inventory.js';
import { checkVisibleImages, isolatePage, watchPage } from './page-health.js';
import { matchScreenshot, routeSnapshotName, stableScreenshot } from './visual-capture.js';

const candidateOnly = process.env.PUZZLETEN_VISUAL_MODE === 'candidate';

async function takeScreenshot(page, info, route, state) {
  const name = routeSnapshotName(route, state);
  const image = await stableScreenshot(page, info);
  if (candidateOnly) {
    const path = join('test-results/visual-candidates', info.project.name, name);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, image);
  } else {
    matchScreenshot(image, name);
  }
}

const interactions = {
  '/maketen/': { state: 'started', run: startCanvasGame },
  '/snake/': { state: 'started', run: startCanvasGame },
  '/riddles/': {
    state: 'answer-revealed',
    async run(page) {
      await expect(page.locator('#riddle-question')).toHaveText(/\S/);
      await page.locator('#toggle-hint').click();
      await page.locator('#toggle-answer').click();
      await expect(page.locator('#riddle-hint')).toBeVisible();
      await expect(page.locator('#riddle-answer')).toBeVisible();
    },
  },
};

async function open(page, baseURL, route) {
  contractFor(route);
  await isolatePage(page, baseURL);
  // Riddles draws from Web Crypto. Seed that source for screenshots only;
  // functional tests and the application continue to use the browser source.
  await page.addInitScript(() => {
    let value = 7937;
    const original = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = array => {
      original(array); // Retain the browser's type and size validation.
      const bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
      for (let i = 0; i < bytes.length; i++) {
        value ^= value << 13;
        value ^= value >>> 17;
        value ^= value << 5;
        bytes[i] = value & 255;
      }
      return array;
    };
  });
  await page.clock.setFixedTime(new Date('2026-01-01T12:00:00Z'));
  const response = await page.goto(route.route);
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(route.title);
  await expect(page.locator('html')).toHaveAttribute('lang', route.language);
  await expect(page.locator('h1').first()).toBeVisible();
  await checkVisibleImages(page);
  if (route.family === '/riddles/') {
    await expect(page.locator('#riddle-question')).toHaveText(/\S/);
  }
  if (route.family === '/shape-slice/') {
    // The opening tutorial animates out on its own. Capture the ready board.
    await expect(page.locator('[data-ss="shapes"]')).not.toHaveClass(/ss-demo-original/);
  }
}

for (const route of inventory.pages) {
  const interaction = interactions[route.route];
  const states = [{ state: 'initial' }, ...(interaction ? [interaction] : [])];
  for (const { state, run } of states) {
    test(`${route.route} ${state}`, async ({ page, baseURL }, info) => {
      const healthy = watchPage(page, baseURL);
      try {
        await open(page, baseURL, route);
        if (run) await run(page);
        await takeScreenshot(page, info, route.route, state);
      } finally {
        healthy();
      }
    });
  }
}
