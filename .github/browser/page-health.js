import { expect } from '@playwright/test';

export function watchPage(page, baseURL, expectedException) {
  const origin = new URL(baseURL).origin;
  const failures = [];
  const local = url => new URL(url).origin === origin;
  let expectedCount = 0;
  page.on('pageerror', error => {
    if (expectedException && expectedException(error)) expectedCount++;
    else failures.push(error.message);
  });
  page.on('response', response => {
    if (local(response.url()) && response.status() >= 400) {
      failures.push(`${response.status()} ${response.url()}`);
    }
  });
  page.on('requestfailed', request => {
    if (local(request.url())) failures.push(`${request.failure()?.errorText} ${request.url()}`);
  });
  return () => {
    expect(failures, 'Uncaught browser errors or failed site requests').toEqual([]);
    return expectedCount;
  };
}

export async function isolatePage(page, baseURL) {
  const origin = new URL(baseURL).origin;
  // Prevent test sessions from recording production analytics or loading
  // third-party resources. The local site still boots its actual controllers.
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin === origin ? route.continue() : route.abort();
  });
  await page.addInitScript(() => {
    let seed = 4169;
    Math.random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  });
}

export async function checkVisibleImages(page) {
  // Decode visible and lazy DOM images, including cards below the fold.
  const broken = await page.locator('img').evaluateAll(async images => {
    await Promise.allSettled(images.map(image => {
      image.loading = 'eager';
      return image.decode();
    }));
    return images.filter(image => image.currentSrc && !image.naturalWidth)
      .map(image => image.currentSrc);
  });
  expect(broken, 'Broken image sources').toEqual([]);
}
