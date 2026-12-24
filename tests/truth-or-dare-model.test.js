const test = require('node:test');
const assert = require('node:assert/strict');
const data = require('../icebreakers/truth-or-dare/questions.js');
const model = require('../icebreakers/truth-or-dare/model.js');
const all = Object.values(data.kinds).flat();
test('prompt bank has 100 distinct, well-formed, family-friendly prompts', () => {
  assert.equal(all.length, 100);
  assert.equal(new Set(all).size, all.length);
  assert(data.kinds.truth.every(prompt => /^[A-Z][A-Za-z0-9,' -]*\?$/.test(prompt)), 'truths are single questions with plain punctuation');
  assert(data.kinds.dare.every(prompt => /^[A-Z][A-Za-z0-9,' .-]*\.$/.test(prompt)), 'dares are single instructions with plain punctuation');
  assert(all.every(prompt => prompt.length >= 25 && prompt.length <= 120), 'readable single-line length');
  const banned = /\b(drink|drank|drunk|alcohol|beer|wine|shot|kiss|crush|date|dated|naked|strip|outside|stranger|text your|call your)\b/i;
  assert(all.every(prompt => !banned.test(prompt)), 'clean and indoor-safe: no drinking, romance, or leave-the-room dares');
  for (const [kind, prompts] of Object.entries(data.kinds)) {
    assert.equal(prompts.length, 50, kind);
    assert(Object.isFrozen(prompts));
  }
  assert.deepEqual(Object.keys(data.kinds), ['truth', 'dare']);
});
test('pools expose truth, dare and a combined default', () => {
  assert.deepEqual(model.kinds, ['any', 'truth', 'dare']);
  assert.deepEqual(model.pool(), all);
  for (const kind of Object.keys(data.kinds)) assert.deepEqual(model.pool(kind), data.kinds[kind]);
});
test('every kind/count combination returns a complete, unique valid batch', () => {
  let seed = 19;
  const source = () => (seed = (seed * 1664525 + 1013904223) >>> 0);
  for (const kind of model.kinds) for (const count of model.quantities) {
    const pool = model.pool(kind);
    for (let draw = 0; draw < 30; draw++) {
      const prompts = model.generate({kind, count}, source);
      assert.equal(prompts.length, count);
      assert.equal(new Set(prompts).size, count);
      assert(prompts.every(prompt => pool.includes(prompt)));
    }
  }
});
test('every prompt is reachable in a single draw, including both endpoints', () => {
  for (const kind of model.kinds) {
    const pool = model.pool(kind);
    pool.forEach((prompt, i) => assert.equal(model.generate({kind}, () => i)[0], prompt));
  }
});
test('single-prompt draws avoid the previous prompt without removing it permanently', () => {
  const first = model.generate({}, () => 0);
  const second = model.generate({previous: first}, () => 0);
  assert.notDeepEqual(second, first);
  assert.deepEqual(model.generate({previous: second}, () => 0), first);
  assert.equal(model.pool().length, all.length);
});
test('sampling leaves immutable pools unchanged and fresh result arrays independent', () => {
  const before = model.pool().join('|');
  const prompts = model.generate({count: 10}, () => 0);
  prompts[0] = 'changed';
  assert.equal(model.pool().join('|'), before);
  assert.notEqual(model.generate({}, () => 0)[0], 'changed');
});
test('invalid counts and kinds fail clearly', () => {
  for (const count of [0, 2, 11, -1, 1.5, NaN, '5']) assert.throws(() => model.generate({count}), /Choose/);
  assert.throws(() => model.generate({kind: 'unknown'}), /truth, dare/);
  assert.throws(() => model.pool('unknown'), /truth, dare/);
});
