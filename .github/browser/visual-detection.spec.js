import { expect, test } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { matchScreenshot, stableScreenshot } from './visual-capture.js';

test('visual comparator rejects missing artwork, CSS, and moved controls', async ({ page }, info) => {
  // This baseline exists only inside the ignored synthetic fixture directory.
  // Public-route reference images are never created or updated by this test.
  const name = 'rendered-fixture.png';
  const path = info.snapshotPath(name);
  await page.setContent(`
    <style>main { display: grid; gap: 24px; padding: 30px; background: #a2dbf5; }</style>
    <main>
      <svg width="80" height="80"><circle cx="40" cy="40" r="36" fill="coral"/></svg>
      <button style="width: 140px">Start game</button>
    </main>
  `);
  const initial = await stableScreenshot(page);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, initial);
  matchScreenshot(await stableScreenshot(page), name);

  // Use the same snapshot matcher and pixel thresholds as the public routes.
  for (const change of ['svg', 'style', 'button']) {
    await page.locator(change).evaluate(element => element.remove());
    const changed = await stableScreenshot(page);
    expect(changed).not.toMatchSnapshot(name);
  }
});
