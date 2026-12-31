const test = require('node:test');
const assert = require('node:assert/strict');
const data = require('../drawing-words/words.js');
const model = require('../drawing-words/model.js');
const all = Object.values(data.categories).flat();
test('word bank has 90 distinct, drawable, family-friendly words', () => {
  assert.equal(all.length, 90);
  assert.equal(new Set(all).size, all.length);
  assert(all.every(word => /^[A-Z][a-z]+( [a-z]+){0,2}$/.test(word)), 'short title-case words');
  assert(all.every(word => word.length >= 3 && word.length <= 20), 'readable length');
  for (const [category, words] of Object.entries(data.categories)) {
    assert.equal(words.length, 30, category);
    assert(Object.isFrozen(words));
  }
  assert.deepEqual(Object.keys(data.categories), ['easy', 'hard', 'actions']);
  assert(data.categories.actions.every(word => word.endsWith('ing')), 'actions are -ing verbs');
});
test('pools expose each category and a combined default', () => {
  assert.deepEqual(model.categories, ['any', 'easy', 'hard', 'actions']);
  assert.deepEqual(model.pool(), all);
  for (const category of Object.keys(data.categories)) assert.deepEqual(model.pool(category), data.categories[category]);
});
test('every category/count combination returns a complete, unique valid batch', () => {
  let seed = 19;
  const source = () => (seed = (seed * 1664525 + 1013904223) >>> 0);
  for (const category of model.categories) for (const count of model.quantities) {
    const pool = model.pool(category);
    for (let draw = 0; draw < 30; draw++) {
      const words = model.generate({category, count}, source);
      assert.equal(words.length, count);
      assert.equal(new Set(words).size, count);
      assert(words.every(word => pool.includes(word)));
    }
  }
});
test('every word is reachable in a single draw, including both endpoints', () => {
  for (const category of model.categories) {
    const pool = model.pool(category);
    pool.forEach((word, i) => assert.equal(model.generate({category}, () => i)[0], word));
  }
});
test('single-word draws avoid the previous word without removing it permanently', () => {
  const first = model.generate({}, () => 0);
  const second = model.generate({previous: first}, () => 0);
  assert.notDeepEqual(second, first);
  assert.deepEqual(model.generate({previous: second}, () => 0), first);
  assert.equal(model.pool().length, all.length);
});
test('sampling leaves immutable pools unchanged and fresh result arrays independent', () => {
  const before = model.pool().join('|');
  const words = model.generate({count: 10}, () => 0);
  words[0] = 'changed';
  assert.equal(model.pool().join('|'), before);
  assert.notEqual(model.generate({}, () => 0)[0], 'changed');
});
test('invalid counts and categories fail clearly', () => {
  for (const count of [0, 2, 11, -1, 1.5, NaN, '5']) assert.throws(() => model.generate({count}), /Choose 1, 5, or 10/);
  assert.throws(() => model.generate({category: 'unknown'}), /easy, hard/);
  assert.throws(() => model.pool('unknown'), /easy, hard/);
});
