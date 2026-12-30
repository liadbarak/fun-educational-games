const test = require('node:test');
const assert = require('node:assert/strict');
const data = require('../icebreakers/this-or-that/pairs.js');
const model = require('../icebreakers/this-or-that/model.js');
const all = Object.values(data.categories).flat();
test('pair bank has 90 distinct, well-formed quick-fire pairs', () => {
  assert.equal(all.length, 90);
  assert.equal(new Set(all).size, all.length);
  assert(all.every(pair => /^[A-Z][A-Za-z0-9,'& -]* or [a-z][A-Za-z0-9,'& -]*\?$/.test(pair)), 'two plain options joined by " or ", ending with a question mark');
  assert(all.every(pair => pair.length >= 10 && pair.length <= 60), 'short enough for rapid fire');
  assert(all.every(pair => !/^Would you rather/i.test(pair)), 'quick preferences, not would-you-rather dilemmas');
  const banned = /\b(drink|drank|drunk|alcohol|beer|wine|kiss|crush|date|dated|dumped|naked|broke|rich|jail|arrested|fired|cheat|divorce)\b/i;
  assert(all.every(pair => !banned.test(pair)), 'classroom-safe: no romance, money trouble or vice pairs');
  for (const [category, pairs] of Object.entries(data.categories)) {
    assert.equal(pairs.length, 30, category);
    assert(Object.isFrozen(pairs));
  }
  assert.deepEqual(Object.keys(data.categories), ['food', 'fun', 'work']);
});
test('pools expose each category and a combined default', () => {
  assert.deepEqual(model.categories, ['any', 'food', 'fun', 'work']);
  assert.deepEqual(model.pool(), all);
  for (const category of Object.keys(data.categories)) assert.deepEqual(model.pool(category), data.categories[category]);
});
test('every category/count combination returns a complete, unique valid batch', () => {
  let seed = 23;
  const source = () => (seed = (seed * 1664525 + 1013904223) >>> 0);
  for (const category of model.categories) for (const count of model.quantities) {
    const pool = model.pool(category);
    for (let draw = 0; draw < 30; draw++) {
      const pairs = model.generate({category, count}, source);
      assert.equal(pairs.length, count);
      assert.equal(new Set(pairs).size, count);
      assert(pairs.every(pair => pool.includes(pair)));
    }
  }
});
test('every pair is reachable in a single draw, including both endpoints', () => {
  for (const category of model.categories) {
    const pool = model.pool(category);
    pool.forEach((pair, i) => assert.equal(model.generate({category}, () => i)[0], pair));
  }
});
test('single draws avoid the previous pair without removing it permanently', () => {
  const first = model.generate({}, () => 0);
  const second = model.generate({previous: first}, () => 0);
  assert.notDeepEqual(second, first);
  assert.deepEqual(model.generate({previous: second}, () => 0), first);
  assert.equal(model.pool().length, all.length);
});
test('sampling leaves immutable pools unchanged and fresh result arrays independent', () => {
  const before = model.pool().join('|');
  const pairs = model.generate({count: 10}, () => 0);
  pairs[0] = 'changed';
  assert.equal(model.pool().join('|'), before);
  assert.notEqual(model.generate({}, () => 0)[0], 'changed');
});
test('invalid counts and categories fail clearly', () => {
  for (const count of [0, 2, 11, -1, 1.5, NaN, '5']) assert.throws(() => model.generate({count}), /Choose/);
  assert.throws(() => model.generate({category: 'unknown'}), /food, fun/);
  assert.throws(() => model.pool('unknown'), /food, fun/);
});
