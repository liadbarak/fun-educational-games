import { expect, test } from '@playwright/test';
import { contractFor } from './contracts.js';
import { inventory } from './inventory.js';
import { checkVisibleImages, isolatePage, watchPage } from './page-health.js';

for (const route of inventory.pages) {
  test(route.route, {
    annotation: { type: 'route', description: route.route },
  }, async ({ page, baseURL }, testInfo) => {
    const contract = contractFor(route);
    testInfo.annotations.push({ type: 'contract', description: contract.kind });
    await isolatePage(page, baseURL);
    const healthy = watchPage(page, baseURL);
    try {
      const response = await page.goto(route.route);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(route.title);
      await expect(page.locator('html')).toHaveAttribute('lang', route.language);
      await expect(page.locator('h1').first()).toBeVisible();
      await checkVisibleImages(page);
      await contract.run(page, route, testInfo.project.name === 'mobile');
    } finally {
      healthy();
    }
  });
}
