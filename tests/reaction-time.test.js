const { test } = require('node:test');
const assert = require('node:assert/strict');
const Game = require('../brain-games/reaction-time/model.js');

function fixture(store = new Map(), samples = [0, .5, .999, 0, .5, 0, 0]) {
  const jobs = new Map();
  const clock = {
    setTimeout(fn, delay) { jobs.set(fn, delay); return fn; },
    clearTimeout(fn) { jobs.delete(fn); },
  };
  const records = {
    read: key => store?.get(key),
    write: (key, value) => store?.set(key, value),
  };
  let t = 0;
  const game = new Game(records, () => {}, () => samples.shift() ?? .1, clock, () => t);
  function tick(expected) {
    assert.equal(jobs.size, 1);
    const [[fn, delay]] = jobs;
    assert.equal(delay, expected);
    jobs.delete(fn);
    fn();
  }
  return { game, jobs, tick, advance: ms => { t += ms; } };
}

test('five rounds, per-round times, rounded average and best written once', () => {
  const store = new Map();
  const { game, tick, advance, jobs } = fixture(store);
  game.start();
  const delays = [2000, 3500, 4997, 2000, 3500];
  const reactions = [234, 180, 300, 251, 200];
  for (let round = 0; round < 5; round++) {
    assert.equal(game.phase, 'wait');
    tick(delays[round]);
    assert.equal(game.phase, 'go');
    advance(reactions[round]);
    game.press();
    assert.equal(game.last, reactions[round]);
    if (round < 4) {
      assert.equal(game.phase, 'result');
      tick(1200);
    }
  }
  assert.equal(game.phase, 'done');
  assert.equal(game.score, 233);
  assert.equal(game.best, 233);
  assert.deepEqual([...store.entries()], [['reaction-time', 233]]);
  assert.equal(jobs.size, 0);
});

test('false start never ends the run and re-arms with a fresh delay', () => {
  const { game, tick, jobs } = fixture(new Map(), [0, .999, 0, 0, 0, 0, 0, 0]);
  game.start();
  assert.equal(game.phase, 'wait');
  game.press();
  assert.equal(game.phase, 'early');
  assert.equal(game.times.length, 0);
  assert.equal(jobs.size, 1);
  tick(1500);
  assert.equal(game.phase, 'wait');
  tick(4997);
  assert.equal(game.phase, 'go');
});

test('presses outside wait/go are ignored; sub-millisecond reads clamp to 1', () => {
  const { game, tick, advance } = fixture();
  game.press();
  assert.equal(game.phase, 'ready');
  game.start();
  tick(2000);
  advance(0);
  game.press();
  assert.equal(game.last, 1);
  assert.equal(game.phase, 'result');
  game.press();
  assert.equal(game.times.length, 1);
});

test('restart clears pending timers, resets times and invalidates stale callbacks', () => {
  const { game, tick, advance, jobs } = fixture(new Map(), [0, 0, .5, 0, 0, 0, 0, 0]);
  game.start();
  tick(2000);
  advance(150);
  game.press();
  assert.equal(game.phase, 'result');
  assert.equal(jobs.size, 1);
  game.start();
  assert.equal(game.times.length, 0);
  assert.equal(jobs.size, 1);
  assert.equal(game.phase, 'wait');
});

test('best only improves downward and survives via records', () => {
  const store = new Map([['reaction-time', 210]]);
  const { game, tick, advance } = fixture(store, Array(12).fill(0));
  assert.equal(game.best, 210);
  game.start();
  for (let round = 0; round < 5; round++) {
    tick(2000);
    advance(300);
    game.press();
    if (round < 4) tick(1200);
  }
  assert.equal(game.score, 300);
  assert.equal(game.best, 210);
  assert.equal(store.get('reaction-time'), 210);
});

test('invalid stored best is ignored', () => {
  for (const bad of [0, -5, 1.5, NaN, 'fast']) {
    const { game } = fixture(new Map([['reaction-time', bad]]));
    assert.equal(game.best, 0);
  }
});
