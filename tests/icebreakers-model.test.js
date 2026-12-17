const test = require('node:test');
const assert = require('node:assert/strict');
const data = require('../icebreakers/questions.js');
const model = require('../icebreakers/model.js');
const all = Object.values(data.categories).flat();
test('question bank has 150 distinct, well-formed, family-friendly questions', () => {
  assert.equal(all.length, 150);
  assert.equal(new Set(all).size, all.length);
  assert(all.every(question => /^[A-Z][A-Za-z0-9,' &-]*\?$/.test(question)), 'one sentence ending in a question mark, plain punctuation only');
  assert(all.every(question => question.length >= 20 && question.length <= 120), 'readable single-line length');
  for (const [category, questions] of Object.entries(data.categories)) {
    assert.equal(questions.length, 30, category);
    assert(Object.isFrozen(questions));
  }
  assert.deepEqual(Object.keys(data.categories), ['getting-to-know', 'work', 'funny', 'deep', 'classroom']);
});
test('pools expose every category plus a combined default', () => {
  assert.deepEqual(model.categories, ['all', 'getting-to-know', 'work', 'funny', 'deep', 'classroom']);
  assert.deepEqual(model.pool(), all);
  for (const category of Object.keys(data.categories)) assert.deepEqual(model.pool(category), data.categories[category]);
});
test('every category/count combination returns a complete, unique valid batch', () => {
  let seed = 19;
  const source = () => (seed = (seed * 1664525 + 1013904223) >>> 0);
  for (const category of model.categories) for (const count of model.quantities) {
    const pool = model.pool(category);
    for (let draw = 0; draw < 30; draw++) {
      const questions = model.generate({category, count}, source);
      assert.equal(questions.length, count);
      assert.equal(new Set(questions).size, count);
      assert(questions.every(question => pool.includes(question)));
    }
  }
});
test('every question is reachable in a single draw, including both endpoints', () => {
  for (const category of model.categories) {
    const pool = model.pool(category);
    pool.forEach((question, i) => assert.equal(model.generate({category}, () => i)[0], question));
  }
});
test('single-question draws avoid the previous question without removing it permanently', () => {
  const first = model.generate({}, () => 0);
  const second = model.generate({previous: first}, () => 0);
  assert.notDeepEqual(second, first);
  assert.deepEqual(model.generate({previous: second}, () => 0), first);
  assert.equal(model.pool().length, all.length);
});
test('sampling leaves immutable pools unchanged and fresh result arrays independent', () => {
  const before = model.pool().join('|');
  const questions = model.generate({count: 10}, () => 0);
  questions[0] = 'changed';
  assert.equal(model.pool().join('|'), before);
  assert.notEqual(model.generate({}, () => 0)[0], 'changed');
});
test('invalid counts and categories fail clearly', () => {
  for (const count of [0, 2, 11, -1, 1.5, NaN, '5']) assert.throws(() => model.generate({count}), /Choose/);
  assert.throws(() => model.generate({category: 'unknown'}), /valid/);
  assert.throws(() => model.pool('unknown'), /valid/);
});
