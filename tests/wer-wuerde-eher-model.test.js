const test = require('node:test');
const assert = require('node:assert/strict');
const data = require('../de/icebreakers/wer-wuerde-eher/fragen.js');
const model = require('../de/icebreakers/wer-wuerde-eher/model.js');
const all = Object.values(data.categories).flat();
test('question bank has 90 distinct, well-formed, kind German questions', () => {
  assert.equal(all.length, 90);
  assert.equal(new Set(all).size, all.length);
  assert(all.every(question => /^Wer würde am ehesten [A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß0-9,' -]*\?$/.test(question)), 'single wer-würde-eher questions with plain punctuation');
  assert(all.every(question => question.length >= 30 && question.length <= 90), 'readable single-line length');
  const banned = /\b(trink|betrunken|alkohol|bier|wein|schnaps|kuss|küss|verliebt|verknallt|nackt|pleite|geld|reich|knast|verhaftet|gefeuert|durchfallen|sitzenbleiben|schummeln|mogeln|scheidung|peinlich|blamier)/i;
  assert(all.every(question => !banned.test(question)), 'kind and classroom-safe: no romance, money, trouble or mean picks');
  for (const [category, questions] of Object.entries(data.categories)) {
    assert.equal(questions.length, 30, category);
    assert(Object.isFrozen(questions));
  }
  assert.deepEqual(Object.keys(data.categories), ['lustig', 'arbeit', 'schule']);
});
test('pools expose each category and a combined default', () => {
  assert.deepEqual(model.categories, ['any', 'lustig', 'arbeit', 'schule']);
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
  questions[0] = 'geändert';
  assert.equal(model.pool().join('|'), before);
  assert.notEqual(model.generate({}, () => 0)[0], 'geändert');
});
test('invalid counts and categories fail clearly in German', () => {
  for (const count of [0, 2, 11, -1, 1.5, NaN, '5']) assert.throws(() => model.generate({count}), /Wähle 1, 5 oder 10/);
  assert.throws(() => model.generate({category: 'unknown'}), /Lustig, Arbeit/);
  assert.throws(() => model.pool('unknown'), /Lustig, Arbeit/);
});
