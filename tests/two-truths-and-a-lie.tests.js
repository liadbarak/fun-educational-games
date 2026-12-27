(async () => {
  const fixture = document.getElementById('fixture'), template = fixture.innerHTML;
  const results = [], assert = (value, message) => { if (!value) throw Error(message); };
  let page, events, copied;
  function setup(options = {}) {
    fixture.innerHTML = template; events = []; copied = '';
    page = new TwoTruthsPage(document.getElementById('ttl-tool'), {source: () => 0, writeClipboard: async text => {copied = text;}, analytics: (name, params) => events.push({name, ...params}), ...options});
  }
  function change(id, value) {page.$(id).value = String(value); page.$(id).dispatchEvent(new Event('change', {bubbles: true}));}
  async function test(name, run) {
    setup(); const li = document.createElement('li');
    try {await run(); li.className = 'pass'; li.textContent = 'PASS: ' + name; results.push(true);}
    catch (e) {li.className = 'fail'; li.textContent = 'FAIL: ' + name + ' — ' + e.message; results.push(false);}
    document.getElementById('test-results').append(li);
  }
  await test('defaults show five any-theme ideas without counting a user action', () => {
    assert(page.current.length === 5 && page.theme === 'any', 'defaults');
    assert(page.$('result-label').textContent === 'Statement ideas', 'combined default');
    assert(page.root.querySelector('[data-ttl-theme="any"]').getAttribute('aria-pressed') === 'true', 'pressed state');
    assert(page.current.every(idea => idea.includes('…')), 'ideas are templates');
    assert(page.$('idea-status').textContent === 'Statement ideas: 5 ideas ready.', 'status reads the batch');
    assert(events.filter(e => e.name === 'utility_view').length === 1, 'view event');
    assert(events.every(e => e.utility_name === 'two-truths-and-a-lie'), 'utility name');
    assert(!events.some(e => e.name === 'utility_use'), 'automatic draw counted');
  });
  await test('theme buttons draw only from their own pools', () => {
    page.root.querySelector('[data-ttl-theme="travel"]').click();
    assert(page.current.every(idea => TwoTruthsGenerator.pool('travel').includes(idea)), 'travel pool');
    assert(page.$('result-label').textContent === 'Travel ideas', 'travel label');
    page.root.querySelector('[data-ttl-theme="food"]').click();
    assert(page.current.every(idea => TwoTruthsGenerator.pool('food').includes(idea)), 'food pool');
    page.root.querySelector('[data-ttl-theme="school"]').click();
    assert(page.current.every(idea => TwoTruthsGenerator.pool('school').includes(idea)), 'school pool');
    assert(page.root.querySelectorAll('[data-ttl-theme][aria-pressed="true"]').length === 1, 'single pressed');
    assert(events.filter(e => e.name === 'utility_use').length === 3, 'use event count');
  });
  await test('all theme and count combinations render separate valid items', () => {
    for (const theme of TwoTruthsGenerator.themes) {
      page.root.querySelector('[data-ttl-theme="' + theme + '"]').click();
      for (const count of TwoTruthsGenerator.quantities) {
        change('idea-count', count);
        assert(page.$('idea-results').children.length === count, 'wrong result count');
        assert(page.current.every(idea => TwoTruthsGenerator.pool(theme).includes(idea)), 'wrong pool');
        assert(new Set(page.current).size === count, 'repeated idea');
      }
      change('idea-count', 5);
    }
  });
  await test('Copy Ideas passes the exact displayed batch with newline separators', async () => {
    change('idea-count', 10); await page.copy();
    assert(copied === page.current.join('\n'), 'clipboard text');
    assert(page.$('idea-status').textContent === 'Ideas copied.', 'confirmation');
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
    setup({analytics: () => {throw Error('blocked');}}); change('idea-count', 10); await page.copy();
    assert(page.current.length === 10 && copied === page.current.join('\n'), 'analytics broke tool');
  });
  const failed = results.filter(x => !x).length;
  document.getElementById('summary').textContent = `${results.length - failed} passed · ${failed} failed`;
})();
