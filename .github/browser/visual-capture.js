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

export async function stableScreenshot(page, info) {
  await page.evaluate(() => document.fonts.ready);
  // Full-page capture includes below-the-fold assets. Capture twice to catch
  // unsettled canvas, fonts, and layout changes instead of approving either one.
  const first = await page.screenshot(captureOptions);
  let previous = first;
  for (let capture = 1; capture <= 4; capture++) {
    const current = await page.screenshot(captureOptions);
    if (current.equals(previous)) return current;
    previous = current;
  }
  await info?.attach('first-capture', { body: first, contentType: 'image/png' });
  await info?.attach('last-capture', { body: previous, contentType: 'image/png' });
  throw new Error('Visual state did not settle to identical consecutive captures');
}

export function matchScreenshot(image, name) {
  // A path segment preserves the URL encoding in reference filenames.
  expect(image).toMatchSnapshot([name]);
}
