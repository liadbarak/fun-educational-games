const test = require('node:test');
const assert = require('node:assert/strict');
const data = require('../category-game/categories.js');
const model = require('../category-game/model.js');
const all = Object.values(data.themes).flat();
test('category bank has 90 distinct, well-formed prompts and the classic 20-letter die', () => {
  assert.equal(all.length, 90);
  assert.equal(new Set(all).size, all.length);
  assert(all.every(category => /^[A-Z][A-Za-z' -]+$/.test(category)), 'plain readable prompts');
  assert(all.every(category => category.length >= 4 && category.length <= 40), 'short single-line prompts');
  for (const [theme, categories] of Object.entries(data.themes)) {
    assert.equal(categories.length, 30, theme);
    assert(Object.isFrozen(categories));
  }
  assert.deepEqual(Object.keys(data.themes), ['classic', 'food', 'kids']);
  assert.deepEqual(model.letters.join(''), 'ABCDEFGHIJKLMNOPRSTW');
  assert(Object.isFrozen(model.letters));
});
test('pools expose each theme and a combined default', () => {
  assert.deepEqual(model.themes, ['any', 'classic', 'food', 'kids']);
  assert.deepEqual(model.pool(), all);
  for (const theme of Object.keys(data.themes)) assert.deepEqual(model.pool(theme), data.themes[theme]);
});
test('every theme/count combination returns a valid letter and unique categories', () => {
  let seed = 19;
  const source = () => (seed = (seed * 1664525 + 1013904223) >>> 0);
  for (const theme of model.themes) for (const count of model.quantities) {
    const pool = model.pool(theme);
    for (let draw = 0; draw < 30; draw++) {
      const round = model.generate({theme, count}, source);
      assert(model.letters.includes(round.letter));
      assert.equal(round.categories.length, count);
      assert.equal(new Set(round.categories).size, count);
      assert(round.categories.every(category => pool.includes(category)));
    }
  }
});
test('the previous letter is never repeated, every other letter stays reachable', () => {
  for (const previousLetter of model.letters) {
    const seen = new Set();
    for (let i = 0; i < model.letters.length - 1; i++) {
      seen.add(model.generate({previousLetter}, () => i).letter);
    }
    assert.equal(seen.size, model.letters.length - 1);
    assert(!seen.has(previousLetter), previousLetter);
  }
});
test('an unknown previous letter leaves the full die eligible', () => {
  const seen = new Set();
  for (let i = 0; i < model.letters.length; i++) seen.add(model.generate({previousLetter: 'Q'}, () => i).letter);
  assert.equal(seen.size, model.letters.length);
});
test('sampling leaves immutable pools unchanged and fresh result arrays independent', () => {
  const before = model.pool().join('|');
  const round = model.generate({count: 12}, () => 0);
  round.categories[0] = 'changed';
  assert.equal(model.pool().join('|'), before);
  assert.notEqual(model.generate({}, () => 0).categories[0], 'changed');
});
test('invalid counts and themes fail clearly', () => {
  for (const count of [0, 9, 13, -1, 10.5, NaN, '10']) assert.throws(() => model.generate({count}), /Choose 8, 10, or 12/);
  assert.throws(() => model.generate({theme: 'unknown'}), /classic, food/);
  assert.throws(() => model.pool('unknown'), /classic, food/);
});
