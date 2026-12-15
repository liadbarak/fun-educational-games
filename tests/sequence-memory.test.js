const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Game = require('../brain-games/sequence-memory/model.js');

function fixture(values = [0, .99, .51, .25], storage = new Map()) {
  const jobs = new Set(), flashes = [];
  const clock = {
    setTimeout(fn) { jobs.add(fn); return fn; },
    clearTimeout(fn) { jobs.delete(fn); },
  };
  const game = new Game({
    read: key => storage.get(key),
    write: (key, value) => storage.set(key, value),
  }, (state, tile) => {
    if (state.phase === 'watch' && tile != null) flashes.push(tile);
  }, () => values.shift(), clock);
  function tick() {
    assert.equal(jobs.size, 1);
    const [job] = jobs;
    jobs.delete(job);
    job();
  }
  function drain() {
    for (let i = 0; jobs.size && i < 100; i++) tick();
    assert.equal(jobs.size, 0);
  }
  game.start();
  return { game, jobs, flashes, tick, drain };
}

test('one draw per level, ordered playback, repeat tiles and locked transitions', () => {
  const { game, drain, flashes } = fixture([0, .999, .999, .5, .25]);
  const pattern = [];
  for (const tile of [0, 3, 3, 2, 1]) {
    pattern.push(tile);
    game.choose(1);
    drain();
    assert.deepEqual(flashes.splice(0), pattern);
    assert.equal(game.phase, 'play');
    for (const step of pattern) game.choose(step);
    game.choose(2);
    assert.equal(game.phase, 'success');
    assert.equal(game.score, pattern.length);
  }
});

test('mistake ends the game immediately and preserves completed score across reload', () => {
  const store = new Map();
  const { game, jobs, drain } = fixture([0, .5, .1], store);
  drain();
  game.choose(0);
  drain();
  for (const invalid of [-1, 4, null, 0.5]) game.choose(invalid);
  game.choose(0);
  assert.equal(game.position, 1);
  game.choose(3);
  game.choose(2);
  assert.equal(game.phase, 'over');
  assert.equal(jobs.size, 0);
  assert.equal(game.score, 1);
  assert.equal(fixture([0], store).game.best, 1);
  game.start();
  assert.equal(game.score, 0);
  assert.equal(game.best, 1);
});

for (const stage of ['delay', 'flash', 'gap', 'success']) {
  test('restart cancels ' + stage + ' and ignores a stale callback', () => {
    const { game, jobs, tick, drain } = fixture();
    if (stage === 'flash' || stage === 'gap') tick();
    if (stage === 'gap') tick();
    if (stage === 'success') { drain(); game.choose(0); }
    const [stale] = jobs;
    game.start();
    assert.ok(!jobs.has(stale));
    stale();
    drain();
    assert.deepEqual(game.pattern, [3]);
    assert.equal(game.phase, 'play');
    assert.equal(game.score, 0);
  });
}

test('one heading, matching canonical and sitemap, no indexing restriction', () => {
  const html = fs.readFileSync('brain-games/sequence-memory/index.html', 'utf8');
  const url = 'https://puzzleten.com/brain-games/sequence-memory/';
  assert.deepEqual(html.match(/<h1>.*?<\/h1>/g), ['<h1>Sequence Memory Game</h1>']);
  assert.deepEqual(html.match(/<link rel="canonical"[^>]+>/g), ['<link rel="canonical" href="' + url + '">']);
  assert.equal(fs.readFileSync('sitemap.xml', 'utf8').split('<loc>' + url + '</loc>').length, 2);
  assert.doesNotMatch(html, /noindex/);
});
