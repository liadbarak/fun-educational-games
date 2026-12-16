const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Game = require('../brain-games/number-memory/model.js');

function fixture(store = new Map()) {
  const jobs = new Map();
  const clock = {
    setTimeout(fn, delay) { jobs.set(fn, delay); return fn; },
    clearTimeout(fn) { jobs.delete(fn); },
  };
  const records = {
    read: key => store?.get(key),
    write: (key, value) => store?.set(key, value),
  };
  const samples = [0, .999, .01, .25, .38, .41, .52];
  const game = new Game(records, () => {}, () => samples.shift() ?? .1, clock);
  function tick(expected) {
    assert.equal(jobs.size, 1);
    const [[fn, delay]] = jobs;
    assert.equal(delay, expected);
    jobs.delete(fn);
    fn();
  }
  game.start();
  return { game, jobs, tick };
}

test('leading zeros, locked study, exact answer, one point and a fresh longer number', () => {
  const { game, tick } = fixture();
  assert.equal(game.digits, '090');
  game.submit('090');
  assert.equal(game.phase, 'study');
  tick(3000);
  assert.equal(game.phase, 'recall');
  game.submit('090');
  game.submit('090');
  assert.equal(game.phase, 'success');
  assert.equal(game.score, 1);
  tick(1200);
  assert.equal(game.digits, '2345');
  tick(3500);
  assert.equal(game.phase, 'recall');
});

test('invalid input is retryable, missing leading zero ends play, restart resets score', () => {
  const { game, tick, jobs } = fixture();
  tick(3000);
  for (const bad of ['', ' ', '0 90', '9e1', 'a', 90, null]) {
    assert.equal(game.submit(bad), 'invalid');
    assert.equal(game.phase, 'recall');
  }
  game.submit('90');
  game.submit('090');
  assert.equal(game.phase, 'over');
  assert.equal(game.digits, '090');
  assert.equal(game.score, 0);
  assert.equal(jobs.size, 0);
  game.start();
  assert.equal(game.phase, 'study');
  assert.equal(game.digits.length, 3);
});

for (const stage of ['study', 'recall', 'success']) {
  test('restart during ' + stage + ' leaves one timer and ignores stale work', () => {
    const { game, tick, jobs } = fixture();
    if (stage !== 'study') tick(3000);
    if (stage === 'success') game.submit(game.digits);
    const [stale] = jobs.keys();
    game.start();
    assert.ok(!jobs.has(stale));
    stale?.();
    assert.equal(game.phase, 'study');
    assert.equal(game.score, 0);
    tick(3000);
    assert.equal(jobs.size, 0);
  });
}

test('long strings keep precision, duration grows linearly and only this game persists', () => {
  const store = new Map([['sequence-memory', 17]]);
  const { game, tick } = fixture(store);
  for (let i = 0; i < 20; i++) {
    tick(3000 + 500 * i);
    assert.equal(game.digits.length, i + 3);
    game.submit(game.digits);
    tick(1200);
  }
  assert.equal(fixture(store).game.best, 20);
  assert.deepEqual([...store], [['sequence-memory', 17], ['number-memory', 20]]);
});

test('unavailable storage keeps the session record', () => {
  const { game, tick } = fixture(null);
  tick(3000);
  game.submit('090');
  game.start();
  assert.equal(game.best, 1);
});

test('homepage, exact category cards, return links, canonical and sitemap', () => {
  const read = path => fs.readFileSync(path, 'utf8');
  const home = read('index.html');
  const hub = read('brain-games/index.html');
  const routes = ['/brain-games/sequence-memory/', '/brain-games/number-memory/', '/brain-games/reaction-time/', '/memory-matching-game/'];
  assert.match(home, /class="game-card [^"]*" href="\/brain-games\/"/);
  assert.ok(home.includes('href="/memory-matching-game/"'));
  for (const route of routes.slice(0, 3)) assert.ok(!home.includes('href="' + route + '"'));
  assert.deepEqual([...hub.matchAll(/class="theme-card" href="([^"]+)"/g)].map(m => m[1]), routes);
  for (const route of routes) assert.ok(read('.' + route + 'index.html').includes('href="/brain-games/"'));
  for (const route of ['/brain-games/', routes[1]]) {
    const html = read('.' + route + 'index.html');
    const url = 'https://puzzleten.com' + route;
    assert.equal(html.split('<h1>').length, 2);
    assert.deepEqual(html.match(/<link rel="canonical"[^>]+>/g), ['<link rel="canonical" href="' + url + '">']);
    assert.equal(read('sitemap.xml').split('<loc>' + url + '</loc>').length, 2);
    assert.doesNotMatch(html, /noindex|visual-memory/i);
  }
});
