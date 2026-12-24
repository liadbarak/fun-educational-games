const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { createContext, runInContext } = require('node:vm');
const bank = require('./riddles.en.json');
const { matchingRiddles, makeDeck } = require('./play-model');

test('unfiltered play uses the full bank and does not repeat within a round', () => {
  const pool = matchingRiddles(bank);
  assert.deepEqual(pool, bank);
  const next = makeDeck(pool, () => 0);
  const played = Array.from({ length: pool.length }, () => next().id);
  assert.equal(new Set(played).size, bank.length);
  assert.notEqual(next().id, played.at(-1));
});

test('a new round cannot start on the riddle that just played', () => {
  const [first, second] = bank;
  const draws = [0, 1, 1];
  const next = makeDeck([first, second], () => draws.shift());
  assert.deepEqual([next(), next(), next()], [first, second, first]);
});

test('optional filters intersect across age eligibility, difficulty, topic and activity', () => {
  const sample = [
    { ...bank[0], min_age: 4, max_age: 5, difficulty: 'easy' },
    { ...bank[0], min_age: 6, max_age: 7, difficulty: 'easy' },
    { ...bank[0], min_age: 4, max_age: 5, difficulty: 'hard' },
    { ...bank[0], min_age: 4, max_age: 5, topics: ['nature'] },
    { ...bank[0], min_age: 4, max_age: 5, activities: ['work'] },
  ];
  const options = { age: 'Kindergarten', topic: 'animals', activity: 'bedtime', difficulty: 'easy' };
  assert.deepEqual(matchingRiddles(sample, options), sample.slice(0, 2));
  assert.deepEqual(matchingRiddles(sample, { ...options, age: 'Preschool' }), sample.slice(0, 1));
  assert.deepEqual(matchingRiddles(sample, { ...options, age: 'Adults' }), []);
});

test('empty and single-riddle decks can be consumed safely', () => {
  assert.equal(makeDeck([])(), null);
  const next = makeDeck([bank[0]], () => 0);
  assert.equal(next(), bank[0]);
  assert.equal(next(), bank[0]);
});

test('classic browser scripts share the taxonomy and random source', () => {
  const browser = createContext();
  for (const file of ['../shared/random-tools.js', './taxonomy.js', './play-model.js']) {
    runInContext(readFileSync(require.resolve(file), 'utf8'), browser, { filename: file });
  }
  assert.equal(browser.RiddlePlay.makeDeck(bank, () => 0)().id, bank[0].id);
});

test('type filter narrows to one riddle_type and combines with other filters', () => {
  const whatAmI = matchingRiddles(bank, { type: 'what-am-i' });
  assert.ok(whatAmI.length > 0);
  assert.ok(whatAmI.every(riddle => riddle.riddle_type === 'what-am-i'));
  const combined = matchingRiddles(bank, { type: 'what-am-i', difficulty: 'medium' });
  assert.ok(combined.every(riddle => riddle.riddle_type === 'what-am-i' && riddle.difficulty === 'medium'));
  assert.ok(combined.length < whatAmI.length);
  assert.deepEqual(matchingRiddles(bank, { type: 'unknown-type' }), []);
});
