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
    // This legacy fixture deliberately replaces Sound.place with a throwing
    // function. Match its exact source and message only for this harness.
    const injectedAudioFailure = path === 'tests/index.html'
      ? error => error.message === 'no audio device' && /\/tests\/wordsearch\.tests\.js:\d+/.test(error.stack ?? '')
      : undefined;
    const healthy = watchPage(page, baseURL, injectedAudioFailure);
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
      const injected = healthy();
      if (injectedAudioFailure) {
        // A future runtime fix may catch the injection before it reaches the
        // global handler. Any extra occurrence remains a failure.
        expect(injected).toBeLessThanOrEqual(1);
        await testInfo.attach('injected-audio-errors', {
          body: String(injected), contentType: 'text/plain',
        });
      }
    }
  });
}
