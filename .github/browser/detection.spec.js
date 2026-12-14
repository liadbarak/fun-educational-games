import { expect, test } from '@playwright/test';
import { contractFor } from './contracts.js';
import { watchPage } from './page-health.js';

test('a new unclassified route fails contract lookup', () => {
  expect(() => contractFor({ route: '/fictional-game/', family: '/fictional-game/' }))
    .toThrow('No browser contract');
});

test('browser health check rejects an initialization exception', async ({ page, baseURL }) => {
  const assertHealthy = watchPage(page, baseURL);
  await page.route('**/qa-fixture', route => route.fulfill({
    contentType: 'text/html',
    body: '<script>throw new Error("QA initialization failure")</script>',
  }));
  await page.goto('/qa-fixture');
  expect(assertHealthy).toThrow('QA initialization failure');
});

test('browser health check rejects a failed same-origin script request', async ({ page, baseURL }) => {
  const assertHealthy = watchPage(page, baseURL);
  await page.route('**/qa-fixture', route => route.fulfill({
    contentType: 'text/html',
    body: '<script src="/missing-qa-fixture.js"></script>',
  }));
  await page.route('**/missing-qa-fixture.js', route => route.fulfill({ status: 404, body: '' }));
  await page.goto('/qa-fixture');
  expect(assertHealthy).toThrow(/404.*missing-qa-fixture\.js/);
});

test('the Memory contract rejects a blank game board', async ({ page }) => {
  await page.setContent('<h1>Memory Matching</h1><div id="board"></div>');
  await expect(contractFor({ route: '/memory-matching-game/', family: '/memory-matching-game/' })
    .run(page)).rejects.toThrow(/face down/i);
});

test('the Yes or No contract rejects an inert button', async ({ page }) => {
  await page.setContent('<button id="yn-submit">Generate</button><p id="yn-answer">—</p>');
  await expect(contractFor({ route: '/yes-or-no-generator/', family: '/yes-or-no-generator/' })
    .run(page, { language: 'en' })).rejects.toThrow(/YES\|NO/);
});
