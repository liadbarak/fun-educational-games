const test = require('node:test');
const assert = require('node:assert/strict');
const data = require('../icebreakers/never-have-i-ever/questions.js');
const model = require('../icebreakers/never-have-i-ever/model.js');
const all = Object.values(data.categories).flat();
test('statement bank has 100 distinct, well-formed, family-friendly statements', () => {
  assert.equal(all.length, 100);
  assert.equal(new Set(all).size, all.length);
  assert(all.every(statement => /^Never have I ever [a-z][A-Za-z0-9,' -]*\.$/.test(statement)), 'one sentence starting with Never have I ever, plain punctuation only');
  assert(all.every(statement => statement.length >= 30 && statement.length <= 110), 'readable single-line length');
  const banned = /\b(drink|drank|drunk|alcohol|beer|wine|kiss|dated|naked)\b/i;
  assert(all.every(statement => !banned.test(statement)), 'family-friendly, no drinking-game content');
  for (const [category, statements] of Object.entries(data.categories)) {
    assert.equal(statements.length, 25, category);
    assert(Object.isFrozen(statements));
  }
  assert.deepEqual(Object.keys(data.categories), ['classic', 'funny', 'food', 'classroom']);
});
test('pools expose every category plus a combined default', () => {
  assert.deepEqual(model.categories, ['all', 'classic', 'funny', 'food', 'classroom']);
  assert.deepEqual(model.pool(), all);
  for (const category of Object.keys(data.categories)) assert.deepEqual(model.pool(category), data.categories[category]);
});
test('every category/count combination returns a complete, unique valid batch', () => {
  let seed = 19;
  const source = () => (seed = (seed * 1664525 + 1013904223) >>> 0);
  for (const category of model.categories) for (const count of model.quantities) {
    const pool = model.pool(category);
    for (let draw = 0; draw < 30; draw++) {
      const statements = model.generate({category, count}, source);
      assert.equal(statements.length, count);
      assert.equal(new Set(statements).size, count);
      assert(statements.every(statement => pool.includes(statement)));
    }
  }
});
test('every statement is reachable in a single draw, including both endpoints', () => {
  for (const category of model.categories) {
    const pool = model.pool(category);
    pool.forEach((statement, i) => assert.equal(model.generate({category}, () => i)[0], statement));
  }
});
test('single-statement draws avoid the previous statement without removing it permanently', () => {
  const first = model.generate({}, () => 0);
  const second = model.generate({previous: first}, () => 0);
  assert.notDeepEqual(second, first);
  assert.deepEqual(model.generate({previous: second}, () => 0), first);
  assert.equal(model.pool().length, all.length);
});
test('sampling leaves immutable pools unchanged and fresh result arrays independent', () => {
  const before = model.pool().join('|');
  const statements = model.generate({count: 10}, () => 0);
  statements[0] = 'changed';
  assert.equal(model.pool().join('|'), before);
  assert.notEqual(model.generate({}, () => 0)[0], 'changed');
});
test('invalid counts and categories fail clearly', () => {
  for (const count of [0, 2, 11, -1, 1.5, NaN, '5']) assert.throws(() => model.generate({count}), /Choose/);
  assert.throws(() => model.generate({category: 'unknown'}), /valid/);
  assert.throws(() => model.pool('unknown'), /valid/);
});
