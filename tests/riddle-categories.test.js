const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const bank = require('../riddles/riddles.en.json');
const { isEligible } = require('../riddles/taxonomy.js');

const byId = Object.fromEntries(bank.map(riddle => [riddle.id, riddle]));
const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const read = path => readFileSync(join(__dirname, '..', path), 'utf8');

const categories = {
  easy: { preset: 'difficulty=easy', fits: riddle => riddle.difficulty === 'easy' },
  hard: { preset: 'difficulty=hard', fits: riddle => riddle.difficulty === 'hard' },
  math: { preset: 'topic=math-and-numbers', fits: riddle => riddle.topics.includes('math-and-numbers') },
  'for-kids': { preset: 'age=Early%20Elementary', fits: riddle => isEligible(riddle, 7, 9) },
  'what-am-i': { preset: 'type=what-am-i', fits: riddle => riddle.riddle_type === 'what-am-i' },
};

function samples(html) {
  return [...html.matchAll(/<li data-riddle="(rdl-\d{4})"><p class="riddle-q">(.*?)<\/p><details><summary>Show answer<\/summary><p class="riddle-a"><strong>(.*?)\.<\/strong>/gs)]
    .map(([, id, question, answer]) => ({ id, question, answer }));
}

const seen = new Map();
for (const [slug, { preset, fits }] of Object.entries(categories)) {
  test(`riddle category ${slug} shows genuine, in-category, non-duplicated samples`, () => {
    const html = read(`riddles/${slug}/index.html`);
    const url = `https://puzzleten.com/riddles/${slug}/`;
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`));
    assert.doesNotMatch(html, /<meta[^>]*name="robots"[^>]*noindex/i);
    assert.ok(html.includes(`href="../?${preset}"`), 'player CTA carries the category preset');
    assert.ok(read('sitemap.xml').includes(`<loc>${url}</loc>`));
    assert.ok(read('riddles/index.html').includes(`href="${slug}/"`), 'riddles hub links the category');

    const found = samples(html);
    assert.ok(found.length >= 10, `at least 10 samples (got ${found.length})`);
    for (const { id, question, answer } of found) {
      const riddle = byId[id];
      assert.ok(riddle, `${id} exists in the bank`);
      assert.equal(question, esc(riddle.question), `${id} question matches the bank verbatim`);
      assert.equal(answer, esc(riddle.answer), `${id} answer matches the bank verbatim`);
      assert.ok(fits(riddle), `${id} fits the ${slug} filter`);
      assert.ok(!seen.has(id), `${id} is unique across category pages (also on ${seen.get(id)})`);
      seen.set(id, slug);
    }
  });
}

test('category samples never cover a whole category pool (pages complement the player, not replace it)', () => {
  for (const [slug, { fits }] of Object.entries(categories)) {
    const shown = [...seen.entries()].filter(([, s]) => s === slug).length;
    assert.ok(shown < bank.filter(fits).length, slug);
  }
});
