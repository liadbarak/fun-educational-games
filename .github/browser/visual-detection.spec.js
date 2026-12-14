import { expect, test } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { matchScreenshot, stableScreenshot } from './visual-capture.js';

test('visual comparator rejects missing artwork, CSS, and moved controls', async ({ page }, info) => {
  // This baseline exists only inside the ignored synthetic fixture directory.
  // Public-route reference images are never created or updated by this test.
  const name = '%2Ffixture%2F--initial.png';
  // Two path components make Playwright preserve the encoded filename.
  const path = info.snapshotPath('.', name);
  const fixture = `
    <style>main { display: grid; gap: 24px; padding: 30px; background: #a2dbf5; }</style>
    <main>
      <svg width="80" height="80"><circle cx="40" cy="40" r="36" fill="coral"/></svg>
      <button style="width: 140px">Start game</button>
    </main>
  `;
  await page.setContent(fixture);
  const initial = await stableScreenshot(page);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, initial);
  matchScreenshot(await stableScreenshot(page), name);

  // Use the same snapshot matcher and pixel thresholds as the public routes.
  const mutations = [
    () => page.locator('svg').evaluate(element => element.style.visibility = 'hidden'),
    () => page.locator('style').evaluate(element => element.remove()),
    () => page.locator('button').evaluate(element => element.style.marginLeft = '32px'),
  ];
  for (const mutate of mutations) {
    await page.setContent(fixture);
    await mutate();
    expect(await stableScreenshot(page)).not.toMatchSnapshot([name]);
  }
});
