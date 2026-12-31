(async () => {
  const fixture = document.getElementById('fixture'), template = fixture.innerHTML;
  const results = [], assert = (value, message) => { if (!value) throw Error(message); };
  let page, events, copied;
  function setup(options = {}) {
    fixture.innerHTML = template; events = []; copied = '';
    page = new DrawingWordsPage(document.getElementById('dw-tool'), {source: () => 0, writeClipboard: async text => {copied = text;}, analytics: (name, params) => events.push({name, ...params}), ...options});
  }
  function change(id, value) {page.$(id).value = String(value); page.$(id).dispatchEvent(new Event('change', {bubbles: true}));}
  async function test(name, run) {
    setup(); const li = document.createElement('li');
    try {await run(); li.className = 'pass'; li.textContent = 'PASS: ' + name; results.push(true);}
    catch (e) {li.className = 'fail'; li.textContent = 'FAIL: ' + name + ' — ' + e.message; results.push(false);}
    document.getElementById('test-results').append(li);
  }
  await test('defaults show one any-category word without counting a user action', () => {
    assert(page.current.length === 1 && page.category === 'any', 'defaults');
    assert(page.$('result-label').textContent === 'Drawing words', 'combined default');
    assert(page.root.querySelector('[data-dw-category="any"]').getAttribute('aria-pressed') === 'true', 'pressed state');
    assert(DrawingWordsGenerator.pool().includes(page.current[0]), 'word from bank');
    assert(page.$('word-status').textContent.endsWith(page.current[0]), 'status reads the word');
    assert(events.filter(e => e.name === 'utility_view').length === 1, 'view event');
    assert(events.every(e => e.utility_name === 'drawing-words'), 'utility name');
    assert(!events.some(e => e.name === 'utility_use'), 'automatic draw counted');
  });
  await test('category buttons draw only from their own pools', () => {
    page.root.querySelector('[data-dw-category="easy"]').click();
    assert(page.current.every(word => DrawingWordsGenerator.pool('easy').includes(word)), 'easy pool');
    assert(page.$('result-label').textContent === 'Easy', 'easy label');
    page.root.querySelector('[data-dw-category="hard"]').click();
    assert(page.current.every(word => DrawingWordsGenerator.pool('hard').includes(word)), 'hard pool');
    page.root.querySelector('[data-dw-category="actions"]').click();
    assert(page.current.every(word => DrawingWordsGenerator.pool('actions').includes(word)), 'actions pool');
    assert(page.root.querySelectorAll('[data-dw-category][aria-pressed="true"]').length === 1, 'single pressed');
    assert(events.filter(e => e.name === 'utility_use').length === 3, 'use event count');
  });
  await test('all category and count combinations render separate valid items', () => {
    for (const category of DrawingWordsGenerator.categories) {
      page.root.querySelector('[data-dw-category="' + category + '"]').click();
      for (const count of DrawingWordsGenerator.quantities) {
        change('word-count', count);
        assert(page.$('word-results').children.length === count, 'wrong result count');
        assert(page.current.every(word => DrawingWordsGenerator.pool(category).includes(word)), 'wrong pool');
        assert(new Set(page.current).size === count, 'repeated word');
      }
      change('word-count', 1);
    }
  });
  await test('Copy Words passes the exact displayed batch with newline separators', async () => {
    change('word-count', 10); await page.copy();
    assert(copied === page.current.join('\n'), 'clipboard text');
    assert(page.$('word-status').textContent === 'Words copied.', 'confirmation');
    assert(events.some(e => e.name === 'utility_copy'), 'copy analytics');
  });
  await test('blocked clipboard exposes a selected, readonly manual-copy field', async () => {
    setup({writeClipboard: async () => {throw Error('blocked');}}); await page.copy();
    assert(!page.$('copy-fallback').hidden, 'no fallback');
    assert(page.$('manual-copy').value === page.current.join('\n'), 'fallback text');
    assert(page.$('manual-copy').readOnly, 'editable fallback');
    assert(!events.some(e => e.name === 'utility_copy'), 'false success');
    page.generate(); assert(page.$('copy-fallback').hidden, 'stale fallback');
  });
  await test('analytics failure does not break generation or copying', async () => {
    setup({analytics: () => {throw Error('blocked');}}); change('word-count', 5); await page.copy();
    assert(page.current.length === 5 && copied === page.current.join('\n'), 'analytics broke tool');
  });
  const failed = results.filter(x => !x).length;
  document.getElementById('summary').textContent = `${results.length - failed} passed · ${failed} failed`;
})();
