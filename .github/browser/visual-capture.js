import { expect } from '@playwright/test';

const captureOptions = {
  fullPage: true,
  animations: 'disabled',
  caret: 'hide',
  scale: 'css',
};

export function routeSnapshotName(route, state) {
  return `${encodeURIComponent(route)}--${state}.png`;
}

export async function stableScreenshot(page) {
  await page.evaluate(() => document.fonts.ready);
  // Full-page capture includes below-the-fold assets. Capture twice to catch
  // unsettled canvas, fonts, and layout changes instead of approving either one.
  const first = await page.screenshot(captureOptions);
  const second = await page.screenshot(captureOptions);
  expect(second.equals(first), 'Visual state must settle to identical pixels').toBe(true);
  return second;
}

export function matchScreenshot(image, name) {
  expect(image).toMatchSnapshot(name);
}
