import { expect } from '@playwright/test';
import { games, playWordSearch } from './game-contracts.js';
import { utilities } from './utility-contracts.js';

const articles = new Set([
  '/guides/do-brain-games-work.html',
  '/guides/food-rescue-strategy.html',
  '/guides/food-waste-at-home.html',
  '/guides/heads-or-tails-probability.html',
  '/guides/make10-strategy.html',
  '/guides/mental-math-adding.html',
  '/guides/number-bonds.html',
]);
const indexes = {
  '/': ['#games .game-card', '/riddles/'],
  '/draw/': ['.theme-card', '/draw/swan.html'],
  '/guides/': ['a[href$="make10-strategy.html"]', '/guides/make10-strategy.html'],
  '/riddles/easy/': ['a.riddle-play-cta', '/riddles/'],
  '/riddles/for-adults/': ['a.riddle-play-cta', '/riddles/'],
  '/riddles/for-kids/': ['a.riddle-play-cta', '/riddles/'],
  '/riddles/hard/': ['a.riddle-play-cta', '/riddles/'],
  '/riddles/math/': ['a.riddle-play-cta', '/riddles/'],
  '/riddles/what-am-i/': ['a.riddle-play-cta', '/riddles/'],
  '/wordsearch/': ['.theme-card', '/wordsearch/animals.html'],
};

async function visitMemoryGames(page, _, mobile) {
  const follow = async (selector, route) => {
    const link = page.locator(selector);
    if (mobile) await link.tap();
    else await link.click();
    await expect(page).toHaveURL(url => url.pathname === route);
    await expect(page.locator('h1')).toBeVisible();
  };
  await follow('.hub .back', '/');
  await follow('#games a[href="/brain-games/"]', '/brain-games/');
  await expect(page.locator('.theme-card')).toHaveCount(4);
  for (const route of ['/brain-games/sequence-memory/', '/brain-games/number-memory/', '/brain-games/reaction-time/', '/memory-matching-game/']) {
    await follow('.theme-card[href="' + route + '"]', route);
    await follow('main a[href="/brain-games/"]', '/brain-games/');
  }
}

export function contractFor({ route, family }) {
  if (route === '/brain-games/') return { kind: 'navigation', run: visitMemoryGames };
  if (games[family]) return { kind: 'game', run: games[family] };
  if (utilities[family]) return { kind: 'utility', run: utilities[family] };
  if (/^\/wordsearch\/[\w-]+\.html$/.test(route)) {
    return { kind: 'word-search', run: (page, _, mobile) => playWordSearch(page, mobile) };
  }
  if (/^\/draw\/[\w-]+\.html$/.test(route)) {
    return { kind: 'drawing', run: printDrawing };
  }
  if (Object.hasOwn(indexes, route)) {
    return { kind: 'navigation', run: (page, _, mobile) => followIndexLink(page, route, mobile) };
  }
  if (articles.has(route)) return { kind: 'article', run: checkArticle };
  if (route === '/about.html') {
    return { kind: 'about', run: page => expect(page.locator('#privacy')).toBeVisible() };
  }
  throw new Error(`No browser contract for ${route} (family ${family})`);
}

async function followIndexLink(page, route, mobile) {
  const [selector, destination] = indexes[route];
  const link = page.locator(selector).filter({ visible: true }).first();
  await expect(link).toBeVisible();
  if (mobile) await link.tap();
  else await link.click();
  await expect(page).toHaveURL(url => url.pathname === destination);
  await expect(page.locator('h1').first()).toHaveText(/\S/);
}

async function checkArticle(page, route) {
  for (const heading of route.headings.slice(0, 2)) {
    await expect(page.getByRole('heading', { name: heading, exact: true }).first()).toBeVisible();
  }
  await expect(page.locator('p').filter({ hasText: /\S[\s\S]{30}/ }).first()).toBeVisible();
}

async function printDrawing(page) {
  await expect(page.locator('.draw-grid .draw-step svg').first()).toBeVisible();
  // Observe the call without opening the browser's native print dialog.
  await page.evaluate(() => {
    window.print = () => document.documentElement.setAttribute('data-test-print', 'called');
  });
  await page.locator('#draw-print').click();
  await expect(page.locator('html')).toHaveAttribute('data-test-print', 'called');
}
