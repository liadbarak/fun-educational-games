import { expect } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

export const visualThreshold = 0.1;

function samePixels(first, second) {
  if (first.equals(second)) return true;
  const a = PNG.sync.read(first);
  const b = PNG.sync.read(second);
  return a.width === b.width && a.height === b.height &&
    pixelmatch(a.data, b.data, null, a.width, a.height, { threshold: visualThreshold }) === 0;
}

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
    if (samePixels(previous, current)) return current;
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
