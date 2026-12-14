import { execFileSync } from 'node:child_process';
import { basename } from 'node:path';
import { expect, test } from '@playwright/test';
import { inventory, root } from './inventory.js';
import { isolatePage, watchPage } from './page-health.js';

const harnesses = execFileSync('git', ['ls-tree', '-r', '--name-only', '-z',
  inventory.commit_sha, '--', 'tests'], { cwd: root, encoding: 'utf8' })
  .split('\0').filter(path => /^tests\/[^/]+\.html$/.test(path));

for (const path of harnesses) {
  test(`existing harness ${basename(path)}`, async ({ page, baseURL }, testInfo) => {
    await isolatePage(page, baseURL);
    const healthy = watchPage(page, baseURL);
    try {
      expect((await page.goto('/' + path))?.status()).toBe(200);
      const summary = ['tests/cat-merge.html', 'tests/shape-slice.html'].includes(path)
        ? page.locator('#results')
        : page.locator('#summary');
      await expect(summary).toHaveText(/\b\d+ passed\b/, { timeout: 24_000 });
      const text = await summary.innerText();
      const passed = Number(text.match(/(\d+) passed/)[1]);
      const failed = Number(text.match(/(\d+) failed/)?.[1] ?? 0);
      const skipped = Number(text.match(/(\d+) skipped/)?.[1] ?? 0);
      await testInfo.attach('harness-summary', { body: text, contentType: 'text/plain' });
      if (skipped) {
        const details = await page.locator('#results .skip').allTextContents();
        testInfo.annotations.push({ type: 'harness-skips', description: details.join('\n') || text });
        console.log(`${path}: ${text}\n${details.join('\n')}`);
      }
      expect(failed, `${path} reported ${text}\n${(await page.locator('body').innerText()).slice(0, 8000)}`).toBe(0);
      expect(passed).toBeGreaterThan(0);
    } finally {
      healthy();
    }
  });
}
