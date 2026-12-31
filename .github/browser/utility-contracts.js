import { expect } from '@playwright/test';

const submit = (page, form) => page.locator(`${form} button[type="submit"]`).click();

async function coinFlip(page, { language }) {
  const faces = { en: /^(Heads|Tails)$/, de: /^(Kopf|Zahl)$/, es: /^(Cara|Cruz)$/, fr: /^(Face|Pile)$/ };
  await page.locator('#quantity').fill('3');
  await submit(page, '#utility-form');
  await expect(page.locator('#results .result-chip')).toHaveText(Array(3).fill(faces[language]));
}

async function diceRollerD10(page) {
  await expect(page.locator('.dr-summary')).toHaveText('1 × D10');
  const presets = page.locator('.dr-preset');
  await expect(presets).toHaveText(['Roll 1 D10', 'Roll 2 D10s', 'Percentile (D100)']);
  await page.locator('.dr-roll').click();
  const face = page.locator('.dr-results .dr-number');
  await expect(page.locator('.dr-roll')).toBeEnabled();
  await expect(face).toHaveText(/^(?:[1-9]|10)$/);
  await expect(page.locator('.dr-total span')).toHaveText(await face.innerText());
  await presets.last().click();
  await expect(page.locator('.dr-roll')).toBeEnabled();
  await expect(page.locator('.dr-results .dr-number')).toHaveText(/^(?:[1-9]\d?|100)$/);
}

async function diceRoller(page) {
  await page.locator('.dr-preset[data-sides="20"]').click();
  await page.locator('.dr-roll').click();
  const face = page.locator('.dr-results .dr-number');
  await expect(page.locator('.dr-roll')).toBeEnabled();
  await expect(face).toHaveText(/^(?:[1-9]|1[0-9]|20)$/);
  await expect(page.locator('.dr-total span')).toHaveText(await face.innerText());
}

async function randomNumber(page) {
  await page.locator('#minimum').fill('5');
  await page.locator('#maximum').fill('7');
  await page.locator('#quantity').fill('3');
  await page.locator('#unique').check();
  await submit(page, '#utility-form');
  const items = page.locator('#results .result-chip');
  await expect(items).toHaveCount(3);
  expect((await items.allTextContents()).sort()).toEqual(['5', '6', '7']);
}

async function randomName(page) {
  await page.locator('#names').fill('Alpha\nBeta\nGamma');
  await expect(page.locator('#pick-name')).toBeEnabled();
  await submit(page, '#name-form');
  await expect(page.locator('#name-results .result-chip')).toHaveText(/^(Alpha|Beta|Gamma)$/);
}

async function randomTeam(page) {
  const names = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon'];
  await page.locator('#names').fill(names.join('\n'));
  await page.locator('#team-count').fill('2');
  await submit(page, '#team-form');
  const teams = page.locator('#team-results ul');
  await expect(teams).toHaveCount(2);
  const groups = await teams.evaluateAll(lists => lists.map(list =>
    [...list.querySelectorAll('li')].map(item => item.textContent)));
  expect(groups.map(group => group.length).sort()).toEqual([2, 3]);
  expect(groups.flat().sort()).toEqual([...names].sort());
}

async function randomLetter(page) {
  const result = page.locator('#result');
  await expect(result).toHaveText('?');
  await page.locator('#kind').selectOption('vowels');
  await page.locator('#casing').selectOption('lower');
  await page.locator('#unique').check();
  await page.locator('#quantity').fill('5');
  await submit(page, '#letter-form');
  await expect(result).toHaveText(/^[aeiou](?: [aeiou]){4}$/);
  expect((await result.innerText()).split(' ').sort()).toEqual(['a', 'e', 'i', 'o', 'u']);

  await page.locator('#quantity').fill('6');
  await submit(page, '#letter-form');
  await expect(result).toHaveText('?');
  await expect(page.locator('#error')).toHaveText(/\S/);

  await page.locator('#quantity').fill('1');
  await page.locator('#kind').selectOption('consonants');
  await page.locator('#casing').selectOption('upper');
  await submit(page, '#letter-form');
  await expect(page.locator('#error')).toBeEmpty();
  await expect(result).toHaveText(/^[B-DF-HJ-NP-TV-Z]$/);
}

async function randomWord(page) {
  await page.locator('#word-count').selectOption('3');
  await submit(page, '#word-form');
  const words = page.locator('#word-results .result-chip');
  await expect(words).toHaveText(Array(3).fill(/\p{L}+/u));
  expect(new Set(await words.allTextContents()).size).toBe(3);
}

async function icebreakers(page) {
  const questions = page.locator('#question-results .result-chip');
  await expect(questions).toHaveCount(1);
  await expect(questions).toHaveText(/\?$/);
  const first = await questions.innerText();
  await submit(page, '#icebreaker-form');
  await expect(questions).not.toHaveText(first);

  await page.locator('#question-count').selectOption('5');
  await page.locator('#question-category').selectOption('work');
  await expect(questions).toHaveCount(5);
  await expect(questions).toHaveText(Array(5).fill(/\?$/));
  expect(new Set(await questions.allTextContents()).size).toBe(5);
}

async function neverHaveIEver(page) {
  const statements = page.locator('#statement-results .result-chip');
  await expect(statements).toHaveCount(1);
  await expect(statements).toHaveText(/^Never have I ever .+\.$/);
  const first = await statements.innerText();
  await submit(page, '#nhie-form');
  await expect(statements).not.toHaveText(first);

  await page.locator('#statement-count').selectOption('5');
  await page.locator('#statement-category').selectOption('funny');
  await expect(statements).toHaveCount(5);
  await expect(statements).toHaveText(Array(5).fill(/^Never have I ever .+\.$/));
  expect(new Set(await statements.allTextContents()).size).toBe(5);
}

async function truthOrDare(page) {
  const prompts = page.locator('#prompt-results .result-chip');
  await expect(prompts).toHaveCount(1);
  await expect(prompts).toHaveText(/[?.]$/);
  const first = await prompts.innerText();
  await submit(page, '#tod-form');
  await expect(prompts).not.toHaveText(first);

  await page.locator('[data-tod-kind="truth"]').click();
  await expect(prompts).toHaveText(/\?$/);
  await page.locator('[data-tod-kind="dare"]').click();
  await expect(prompts).toHaveText(/\.$/);

  await page.locator('#prompt-count').selectOption('5');
  await expect(prompts).toHaveCount(5);
  expect(new Set(await prompts.allTextContents()).size).toBe(5);
}

async function mostLikelyTo(page) {
  const questions = page.locator('#question-results .result-chip');
  await expect(questions).toHaveCount(1);
  await expect(questions).toHaveText(/^Who is most likely to .+\?$/);
  const first = await questions.innerText();
  await submit(page, '#mlt-form');
  await expect(questions).not.toHaveText(first);

  await page.locator('[data-mlt-category="work"]').click();
  await expect(page.locator('#result-label')).toHaveText('Team and office');
  await page.locator('#question-count').selectOption('5');
  await expect(questions).toHaveCount(5);
  await expect(questions).toHaveText(Array(5).fill(/^Who is most likely to .+\?$/));
  expect(new Set(await questions.allTextContents()).size).toBe(5);
}

async function drawingWords(page) {
  const words = page.locator('#word-results .result-chip');
  await expect(words).toHaveCount(1);
  await expect(words).toHaveText(/^[A-Z][a-z]+( [a-z]+){0,2}$/);
  const first = await words.innerText();
  await submit(page, '#dw-form');
  await expect(words).not.toHaveText(first);

  await page.locator('[data-dw-category="actions"]').click();
  await expect(page.locator('#result-label')).toHaveText('Actions');
  await expect(words).toHaveText(/ing$/);
  await page.locator('#word-count').selectOption('5');
  await expect(words).toHaveCount(5);
  expect(new Set(await words.allTextContents()).size).toBe(5);
}

async function categoryGame(page) {
  const letter = page.locator('#round-letter');
  await expect(letter).toHaveText(/^[A-Z]$/);
  const items = page.locator('#category-results li');
  await expect(items).toHaveCount(10);
  const first = await letter.innerText();
  await submit(page, '#cg-form');
  await expect(letter).not.toHaveText(first);

  await page.locator('[data-cg-theme="food"]').click();
  await expect(page.locator('#round-label')).toHaveText('Food');
  await page.locator('#category-count').selectOption('12');
  await expect(items).toHaveCount(12);
  expect(new Set(await items.allTextContents()).size).toBe(12);

  await page.locator('#timer-toggle').click();
  await expect(page.locator('#timer-toggle')).toHaveText('Pause timer');
  await page.locator('#timer-reset').click();
  await expect(page.locator('#timer-toggle')).toHaveText('Start timer');
}

async function werWuerdeEher(page) {
  const questions = page.locator('#question-results .result-chip');
  await expect(questions).toHaveCount(1);
  await expect(questions).toHaveText(/^Wer würde am ehesten .+\?$/);
  const first = await questions.innerText();
  await submit(page, '#wwe-form');
  await expect(questions).not.toHaveText(first);

  await page.locator('[data-wwe-category="arbeit"]').click();
  await expect(page.locator('#result-label')).toHaveText('Team und Büro');
  await page.locator('#question-count').selectOption('5');
  await expect(questions).toHaveCount(5);
  await expect(questions).toHaveText(Array(5).fill(/^Wer würde am ehesten .+\?$/));
  expect(new Set(await questions.allTextContents()).size).toBe(5);
}

async function thisOrThat(page) {
  const pairs = page.locator('#question-results .result-chip');
  await expect(pairs).toHaveCount(1);
  await expect(pairs).toHaveText(/ or .+\?$/);
  const first = await pairs.innerText();
  await submit(page, '#tot-form');
  await expect(pairs).not.toHaveText(first);

  await page.locator('[data-tot-category="work"]').click();
  await expect(page.locator('#result-label')).toHaveText('Work and school');
  await page.locator('#question-count').selectOption('5');
  await expect(pairs).toHaveCount(5);
  await expect(pairs).toHaveText(Array(5).fill(/ or .+\?$/));
  expect(new Set(await pairs.allTextContents()).size).toBe(5);
}

async function twoTruthsAndALie(page) {
  const ideas = page.locator('#idea-results .result-chip');
  await expect(ideas).toHaveCount(5);
  await expect(ideas).toHaveText(Array(5).fill(/…/));
  expect(new Set(await ideas.allTextContents()).size).toBe(5);
  const first = (await ideas.allTextContents()).join('|');
  await submit(page, '#ttl-form');
  await expect(ideas).toHaveCount(5);
  expect((await ideas.allTextContents()).join('|')).not.toBe(first);

  await page.locator('[data-ttl-theme="travel"]').click();
  await expect(page.locator('#result-label')).toHaveText('Travel ideas');
  await page.locator('#idea-count').selectOption('10');
  await expect(ideas).toHaveCount(10);
  expect(new Set(await ideas.allTextContents()).size).toBe(10);
}

async function wouldYouRather(page) {
  const questions = page.locator('#question-results .result-chip');
  await expect(questions).toHaveCount(1);
  await expect(questions).toHaveText(/^Would you rather .+\?$/);
  const first = await questions.innerText();
  await submit(page, '#wyr-form');
  await expect(questions).not.toHaveText(first);

  await page.locator('#question-count').selectOption('5');
  await page.locator('#question-category').selectOption('funny');
  await expect(questions).toHaveCount(5);
  await expect(questions).toHaveText(Array(5).fill(/^Would you rather .+\?$/));
  expect(new Set(await questions.allTextContents()).size).toBe(5);
}

async function spinWheel(page) {
  const options = await page.locator('.rw-option input').evaluateAll(
    inputs => inputs.map(input => input.value.trim()).filter(Boolean),
  );
  expect(options.length).toBeGreaterThan(1);
  await page.locator('.rw-spin').click();
  const winner = page.locator('.rw-result-line b');
  await expect(winner).toBeVisible();
  expect(options).toContain((await winner.innerText()).trim());
}

async function yesNo(page, { language }) {
  await page.locator('#yn-submit').click();
  await expect(page.locator('#yn-answer')).toHaveText(language === 'de' ? /^(JA|NEIN)$/ : /^(YES|NO)$/);
  await expect(page.locator('#yn-history li')).toHaveCount(1);
}

async function riddles(page) {
  const question = page.locator('#riddle-question');
  await expect(question).toHaveText(/\S/);
  const first = await question.innerText();
  await page.locator('#toggle-hint').click();
  await expect(page.locator('#riddle-hint')).toBeVisible();
  await expect(page.locator('#hint-text')).toHaveText(/\S/);
  await page.locator('#toggle-answer').click();
  await expect(page.locator('#riddle-answer')).toBeVisible();
  await expect(page.locator('#answer-text')).toHaveText(/\S/);
  await page.locator('#next-riddle').click();
  await expect(question).not.toHaveText(first);
  await expect(page.locator('#riddle-hint')).toBeHidden();
  await expect(page.locator('#riddle-answer')).toBeHidden();
}

export const utilities = {
  '/category-game/': categoryGame,
  '/coin-flip/': coinFlip,
  '/dice-roller/': diceRoller,
  '/drawing-words/': drawingWords,
  '/dice-roller/d10/': diceRollerD10,
  '/icebreakers/': icebreakers,
  '/icebreakers/most-likely-to/': mostLikelyTo,
  '/icebreakers/wer-wuerde-eher/': werWuerdeEher,
  '/icebreakers/this-or-that/': thisOrThat,
  '/icebreakers/never-have-i-ever/': neverHaveIEver,
  '/icebreakers/truth-or-dare/': truthOrDare,
  '/icebreakers/two-truths-and-a-lie/': twoTruthsAndALie,
  '/icebreakers/would-you-rather/': wouldYouRather,
  '/random-letter-generator/': randomLetter,
  '/random-name-picker/': randomName,
  '/random-number-generator/': randomNumber,
  '/random-team-generator/': randomTeam,
  '/random-word-generator/': randomWord,
  '/riddles/': riddles,
  '/spin-the-wheel/': spinWheel,
  '/yes-or-no-generator/': yesNo,
};
