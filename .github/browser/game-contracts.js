import { expect } from '@playwright/test';

const canvasColor = (canvas, x, y) => canvas.evaluate(
  (element, [x, y]) => [...element.getContext('2d').getImageData(x, y, 1, 1).data],
  [x, y],
);

export async function startCanvasGame(page) {
  // The shell first draws on requestAnimationFrame. Advance a paused clock
  // through the first frames before reading board pixels or issuing input.
  await page.clock.install({ time: new Date('2025-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2025-01-01T00:00:02Z'));
  await page.locator('#overlay [data-action="start"]').click();
  await expect(page.locator('#overlay')).toBeHidden();
  await page.clock.runFor(32);
}

export async function playMake10(page, _route, mobile) {
  const board = page.locator('#board');
  await expect(board).toBeVisible();
  await startCanvasGame(page);
  const background = await canvasColor(board, 1, 1);
  const before = await canvasColor(board, 3 * 42 + 14, 13 * 42 + 14);
  expect(background[3]).toBe(255);
  const topColors = await Promise.all([3, 4].map(column => canvasColor(board, column * 42 + 14, 14)));
  for (const color of topColors) expect(color).not.toEqual(background);
  if (mobile) await page.locator('[data-control="drop"]').tap();
  else await page.keyboard.press('Space');
  expect(await canvasColor(board, 3 * 42 + 14, 13 * 42 + 14)).not.toEqual(before);
}

async function playFoodRescue(page, _route, mobile) {
  const board = page.locator('#board');
  await startCanvasGame(page);
  const head = await canvasColor(board, 210, 210);
  expect(head[3]).toBe(255);
  expect(head).not.toEqual(await canvasColor(board, 210, 190));
  if (mobile) await page.locator('[data-control="up"]').tap();
  else await page.keyboard.press('ArrowUp');
  await page.clock.runFor(175);
  expect(await canvasColor(board, 210, 190)).toEqual(head);
}

async function playBlocks(page) {
  await expect(page.locator('.blocks-cell')).toHaveCount(64);
  await page.locator('[data-slot="0"]').click();
  await expect(page.locator('[data-slot="0"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.blocks-cell').first().click();
  await expect(page.locator('[data-score]')).toHaveText(/^[1-9]\d*$/);
}

async function playCatMerge(page) {
  const cells = page.locator('.cm-board [data-cell]');
  await expect(cells).toHaveCount(16);
  const cat = cells.filter({ has: page.locator('.cm-level') }).first();
  const catIndex = Number(await cat.getAttribute('data-cell'));
  const empty = cells.filter({ has: page.locator('.cm-empty') }).first();
  const emptyIndex = Number(await empty.getAttribute('data-cell'));
  await cells.nth(catIndex).click();
  await expect(cells.nth(catIndex)).toHaveAttribute('aria-pressed', 'true');
  await cells.nth(emptyIndex).click();
  await expect(cells.nth(emptyIndex).locator('.cm-level')).toBeVisible();
  await expect(cells.nth(emptyIndex)).toHaveAttribute('aria-pressed', 'false');
}

async function playColorPop(page) {
  const canvas = page.locator('#color-pop-game canvas');
  await expect(canvas).toBeVisible();
  expect(await canvas.evaluate(element => {
    const context = element.getContext('2d');
    const width = element.width;
    const { data } = context.getImageData(0, 0, width, Math.floor(element.height * 0.45));
    const colors = new Set();
    for (let pixel = 0; pixel < data.length; pixel += 80) {
      if (data[pixel + 3]) colors.add(`${data[pixel]},${data[pixel + 1]},${data[pixel + 2]}`);
    }
    return colors.size;
  })).toBeGreaterThan(10);
  await page.locator('[data-cp="fire"]').click();
  await expect(page.locator('[data-cp="status"]')).toHaveText(/match|row arrived|points/i);
  await expect(page.locator('[data-cp="status"]')).not.toHaveText('Aim for a group of the same color.');
}

async function playDino(page) {
  const game = page.locator('#dino-game');
  await expect(game).toHaveClass(/is-tutorial/);
  await game.locator('[data-egg]').first().click();
  await game.locator('[data-nest="0"]').click();
  await expect(game).not.toHaveClass(/is-tutorial/);
  await expect(game.locator('[data-dino="status"]')).toContainText('Three matching eggs');
  await expect(game.locator('[data-egg]').first()).toBeVisible();
}

async function playDressUp(page) {
  const portrait = page.locator('#portrait');
  await expect(portrait.locator('svg')).toBeVisible();
  const before = await portrait.innerHTML();
  await page.locator('#items .item[aria-pressed="false"]').first().click();
  await expect(page.locator('#items .item[aria-pressed="true"]').first()).toBeVisible();
  expect(await portrait.innerHTML()).not.toBe(before);
}

async function playGoFish(page) {
  const firstRank = page.locator('[data-rank]').first();
  await expect(firstRank).toBeVisible();
  await firstRank.click();
  await expect(page.locator('[data-rank][aria-pressed="true"]')).toHaveCount(1);
  await page.locator('[data-target]:enabled').first().click();
  await expect(page.locator('[data-gf="log"] li').filter({ hasText: /^You asked / })).toHaveCount(1);
}

async function playMemory(page) {
  const cards = page.locator('.memory-card');
  await expect(cards.first()).toHaveAccessibleName(/face down/i);
  await expect(cards.nth(1)).toHaveAccessibleName(/face down/i);
  await cards.first().click();
  await expect(cards.first()).not.toHaveAccessibleName(/face down/i);
  await cards.nth(1).click();
  await expect(page.locator('#moves')).toHaveText('1');
}

async function playShapeSlice(page) {
  const board = page.locator('[data-ss="board"]');
  await expect(board.locator('[data-ss="shapes"] polygon')).toBeVisible();
  await page.locator('[data-ss="hintButton"]').click();
  const hint = board.locator('.ss-hint');
  const bounds = await board.boundingBox();
  const points = await hint.evaluate(line => ['1', '2'].map(i => [
    Number(line.getAttribute('x' + i)), Number(line.getAttribute('y' + i)),
  ]));
  for (const [x, y] of points) {
    await board.click({ position: { x: x * bounds.width / 400, y: y * bounds.height / 340 } });
  }
  await expect(board.locator('[data-ss="shapes"] .ss-piece')).toHaveCount(2);
  await expect(page.locator('[data-ss="next"]')).toBeVisible();
}

async function playSudoku(page) {
  await expect(page.locator('.sdk-cell')).toHaveCount(81);
  const blank = page.locator('.sdk-cell[aria-label$=": empty"]').first();
  await expect(blank).toBeVisible();
  const index = await blank.getAttribute('data-index');
  await blank.click();
  await page.locator('[data-sudoku="hint"]').click();
  await expect(page.locator(`.sdk-cell[data-index="${index}"]`)).toHaveText(/^[1-9]$/);
  await expect(page.locator('[data-sudoku="hints"]')).toHaveText('1');
}

async function playWar(page) {
  await expect(page.locator('#you-card')).toHaveAccessibleName('Face-down card');
  await page.locator('#flip').click();
  await expect(page.locator('#you-card')).toHaveClass(/revealed/);
  await expect(page.locator('#cpu-card')).toHaveClass(/revealed/);
  await expect(page.locator('#rounds')).toHaveText(/Flips: [1-9]/);
}

export async function playWordSearch(page, mobile) {
  const cells = page.locator('.ws-cell');
  await expect(cells.first()).toBeVisible();
  const target = (await page.locator('#ws-words li').first().innerText()).trim();
  const grid = await cells.evaluateAll(nodes => nodes.map(node => ({
    x: Number(node.dataset.x), y: Number(node.dataset.y), letter: node.textContent.trim(),
  })));
  const letters = new Map(grid.map(({ x, y, letter }) => [`${x},${y}`, letter]));
  const directions = [-1, 0, 1].flatMap(x => [-1, 0, 1].map(y => [x, y]))
    .filter(([x, y]) => x || y);
  const hits = grid.flatMap(({ x, y }) => directions.map(([dx, dy]) => ({
    start: [x, y], end: [x + dx * (target.length - 1), y + dy * (target.length - 1)],
    word: [...target].map((_, i) => letters.get(`${x + i * dx},${y + i * dy}`) ?? '?').join(''),
  })));
  const hit = hits.find(candidate => candidate.word === target);
  expect(hit, `A visible word (${target}) can be found in the grid`).toBeDefined();
  for (const [x, y] of [hit.start, hit.end]) {
    const cell = page.locator(`.ws-cell[data-x="${x}"][data-y="${y}"]`);
    if (mobile) await cell.tap();
    else await cell.click();
  }
  await expect(page.locator('#found')).toHaveText('1');
  await expect(page.locator('#ws-words .is-found')).toHaveText(target);
}

async function playSequence(page, _, mobile) {
  const start = page.locator('#start');
  const tiles = page.locator('.board button');
  const press = button => mobile ? button.tap() : button.click();
  await expect(tiles).toHaveCount(4);
  for (const tile of await tiles.all()) await expect(tile).toHaveAccessibleName(/^[1-4] \w+ \w+$/);
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 2000));
  await press(start);
  await page.clock.runFor(450);
  await expect(tiles.first()).toBeDisabled();
  await page.keyboard.press('1');
  const key = (await page.locator('.lit').getAttribute('aria-label'))[0];
  await page.clock.runFor(850);
  if (mobile) await tiles.nth(Number(key) - 1).tap();
  else await page.keyboard.press(key);
  await expect(page.locator('#score')).toHaveText('1');
  await page.clock.runFor(3100);
  await expect(page.locator('#level')).toHaveText('2');
  const wrong = tiles.nth(Number(key) % 4);
  if (mobile) await wrong.tap();
  else { await wrong.focus(); await page.keyboard.press('Enter'); }
  await expect(page.locator('#status')).toContainText('Game over');
  await press(start);
  await expect(page.locator('#score')).toHaveText('0');
  await page.reload();
  await expect(page.locator('#best')).toHaveText('1');
  await page.setViewportSize({ width: mobile ? 320 : 1280, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new Error('Storage unavailable'); },
  }));
  await page.reload();
  await press(start);
  await page.clock.runFor(1300);
  await expect(tiles.first()).toBeEnabled();
}

async function playReactionTime(page, _, mobile) {
  const press = button => mobile ? button.tap() : button.click();
  const pad = page.locator('#pad');
  const start = page.locator('#start');
  await page.clock.install();
  await expect(pad).toBeDisabled();
  await press(start);
  await expect(pad).toBeEnabled();
  await expect(pad).toHaveText('Wait for green…');
  await press(pad);
  await expect(pad).toHaveText('Too soon!');
  await expect(page.locator('#round')).toHaveText('0 / 5');
  await page.clock.runFor(1500 + 5000);
  await expect(pad).toHaveText('Click!');
  await page.clock.runFor(250);
  await press(pad);
  await expect(page.locator('#last')).toHaveText(/^\d+ ms$/);
  for (let round = 2; round <= 5; round++) {
    await page.clock.runFor(1200 + 5000);
    await expect(pad).toHaveText('Click!');
    await page.clock.runFor(200);
    await press(pad);
  }
  await expect(pad).toContainText('Average:');
  await expect(page.locator('#round')).toHaveText('5 / 5');
  const best = await page.locator('#best').textContent();
  expect(best).toMatch(/^\d+ ms$/);
  await page.reload();
  await expect(page.locator('#best')).toHaveText(best);
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new Error('Storage unavailable'); },
  }));
  await page.reload();
  await page.clock.install();
  await press(page.locator('#start'));
  await page.clock.runFor(5000);
  await expect(page.locator('#pad')).toHaveText('Click!');
  await press(page.locator('#pad'));
  await expect(page.locator('#last')).toHaveText(/^\d+ ms$/);
  await page.setViewportSize({ width: mobile ? 320 : 1280, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

async function playNumberMemory(page, _, mobile) {
  const press = button => mobile ? button.tap() : button.click();
  const start = page.locator('#start');
  const digits = page.locator('#digits');
  const answer = page.getByRole('textbox', { name: 'Enter the digits in order' });
  const submit = page.getByRole('button', { name: 'Submit' });
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 2000));
  await press(start);
  await page.clock.runFor(1500);
  await press(start);
  await page.clock.runFor(2999);
  await expect(answer).toHaveCount(0);
  await expect(digits).toHaveText(/^\d{3}$/);
  const number = await digits.textContent();
  await page.clock.runFor(1);
  await expect(digits).toBeEmpty();
  await expect(answer).toBeFocused();
  await expect(answer).toHaveAttribute('inputmode', 'numeric');
  expect(await page.locator('section').ariaSnapshot()).not.toContain(number);
  await press(submit);
  await expect(answer).toHaveAttribute('aria-invalid', 'true');
  await answer.fill(number);
  if (mobile) await press(submit);
  else await answer.press('Enter');
  await expect(page.locator('#score')).toHaveText('1');
  await page.clock.runFor(1200);
  await expect(digits).toHaveText(/^\d{4}$/);
  const next = await digits.textContent();
  await page.clock.runFor(3500);
  await answer.fill('0');
  await press(submit);
  await expect(digits).toHaveText(next);
  await expect(page.locator('#status')).toContainText('Game over');
  await page.reload();
  await expect(page.locator('#best')).toHaveText('1');
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new Error('Storage unavailable'); },
  }));
  await page.reload();
  await press(start);
  const fresh = await digits.textContent();
  await page.clock.runFor(3000);
  await answer.fill(fresh);
  await press(submit);
  await expect(page.locator('#best')).toHaveText('1');
  await page.setViewportSize({ width: mobile ? 320 : 1280, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

export const games = {
  '/brain-games/number-memory/': playNumberMemory,
  '/brain-games/reaction-time/': playReactionTime,
  '/brain-games/sequence-memory/': playSequence,
  '/blocks/': playBlocks,
  '/cat-merge/': playCatMerge,
  '/color-pop/': playColorPop,
  '/dinosaur-matching-game/': playDino,
  '/dress-up-game/': playDressUp,
  '/go-fish/': playGoFish,
  '/maketen/': playMake10,
  '/memory-matching-game/': playMemory,
  '/shape-slice/': playShapeSlice,
  '/snake/': playFoodRescue,
  '/sudoku/': playSudoku,
  '/war-card-game/': playWar,
};
