const test = require('node:test');
const assert = require('node:assert/strict');
const data = require('../icebreakers/two-truths-and-a-lie/ideas.js');
const model = require('../icebreakers/two-truths-and-a-lie/model.js');
const all = Object.values(data.themes).flat();
test('idea bank has 90 distinct, well-formed, family-friendly templates', () => {
  assert.equal(all.length, 90);
  assert.equal(new Set(all).size, all.length);
  assert(all.every(idea => (idea.match(/…/g) || []).length === 1), 'each idea is a template with exactly one blank');
  assert(all.every(idea => /^[A-Z][A-Za-z0-9,'… -]*$/.test(idea)), 'single statements with plain punctuation and no terminal mark');
  assert(all.every(idea => idea.length >= 15 && idea.length <= 120), 'readable single-line length');
  const banned = /\b(drink|drank|drunk|alcohol|beer|wine|kiss|crush|date|dated|naked|money|salary|stranger)\b/i;
  assert(all.every(idea => !banned.test(idea)), 'clean and classroom-safe: no drinking, romance, or money bragging');
  for (const [theme, ideas] of Object.entries(data.themes)) {
    assert.equal(ideas.length, 30, theme);
    assert(Object.isFrozen(ideas));
  }
  assert.deepEqual(Object.keys(data.themes), ['travel', 'food', 'school']);
});
test('pools expose each theme and a combined default', () => {
  assert.deepEqual(model.themes, ['any', 'travel', 'food', 'school']);
  assert.deepEqual(model.pool(), all);
  for (const theme of Object.keys(data.themes)) assert.deepEqual(model.pool(theme), data.themes[theme]);
});
test('every theme/count combination returns a complete, unique valid batch', () => {
  let seed = 19;
  const source = () => (seed = (seed * 1664525 + 1013904223) >>> 0);
  for (const theme of model.themes) for (const count of model.quantities) {
    const pool = model.pool(theme);
    for (let draw = 0; draw < 30; draw++) {
      const ideas = model.generate({theme, count}, source);
      assert.equal(ideas.length, count);
      assert.equal(new Set(ideas).size, count);
      assert(ideas.every(idea => pool.includes(idea)));
    }
  }
});
test('every idea is reachable, including both endpoints of each pool', () => {
  for (const theme of model.themes) {
    const pool = model.pool(theme);
    pool.forEach((idea, i) => assert.equal(model.generate({theme, count: 3}, () => i)[0], idea));
  }
});
test('sampling leaves immutable pools unchanged and fresh result arrays independent', () => {
  const before = model.pool().join('|');
  const ideas = model.generate({count: 10}, () => 0);
  ideas[0] = 'changed';
  assert.equal(model.pool().join('|'), before);
  assert.notEqual(model.generate({count: 3}, () => 0)[0], 'changed');
});
test('invalid counts and themes fail clearly', () => {
  for (const count of [0, 1, 4, 11, -3, 5.5, NaN, '5']) assert.throws(() => model.generate({count}), /Choose/);
  assert.throws(() => model.generate({theme: 'unknown'}), /travel, food/);
  assert.throws(() => model.pool('unknown'), /travel, food/);
});
