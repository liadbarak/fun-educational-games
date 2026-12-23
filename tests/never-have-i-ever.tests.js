(async () => {
  const fixture = document.getElementById('fixture'), template = fixture.innerHTML;
  const results = [], assert = (value, message) => { if (!value) throw Error(message); };
  let page, events, copied;
  function setup(options = {}) {
    fixture.innerHTML = template; events = []; copied = '';
    page = new NeverHaveIEverPage(document.getElementById('nhie-tool'), {source: () => 0, writeClipboard: async text => {copied = text;}, analytics: (name, params) => events.push({name, ...params}), ...options});
  }
  function change(id, value) {page.$(id).value = String(value); page.$(id).dispatchEvent(new Event('change', {bubbles: true}));}
  async function test(name, run) {
    setup(); const li = document.createElement('li');
    try {await run(); li.className = 'pass'; li.textContent = 'PASS: ' + name; results.push(true);}
    catch (e) {li.className = 'fail'; li.textContent = 'FAIL: ' + name + ' — ' + e.message; results.push(false);}
    document.getElementById('test-results').append(li);
  }
  await test('defaults show one prominent statement without counting a user action', () => {
    assert(page.current.length === 1 && page.$('statement-category').value === 'all', 'defaults');
    assert(page.$('result-label').textContent === 'All Categories', 'combined default');
    assert(page.$('statement-results').classList.contains('single'), 'single styling');
    assert(page.$('statement-status').textContent.endsWith(page.current[0]), 'status reads the statement');
    assert(events.filter(e => e.name === 'utility_view').length === 1, 'view event');
    assert(events.every(e => e.utility_name === 'never-have-i-ever'), 'utility name');
    assert(!events.some(e => e.name === 'utility_use'), 'automatic draw counted');
  });
  await test('New Statement draws a fresh statement every time', () => {
    const first = page.current[0]; page.$('generate-statements').click();
    assert(page.current[0] !== first, 'submit repeated');
    const second = page.current[0]; page.$('generate-statements').click();
    assert(page.current[0] !== second, 'again repeated');
    assert(events.filter(e => e.name === 'utility_use').length === 2, 'use event count');
  });
  await test('all category and count combinations render separate valid items', () => {
    for (const category of NeverHaveIEverGenerator.categories) {
      change('statement-category', category);
      for (const count of NeverHaveIEverGenerator.quantities) {
        change('statement-count', count);
        assert(page.$('statement-results').children.length === count, 'wrong result count');
        assert(page.current.every(statement => NeverHaveIEverGenerator.pool(category).includes(statement)), 'wrong pool');
        assert(new Set(page.current).size === count, 'repeated statement');
      }
      change('statement-count', 1);
    }
    assert(page.$('generate-statements').textContent === 'New Statement', 'button label');
    change('statement-count', 5);
    assert(page.$('generate-statements').textContent === 'New Statements', 'plural button label');
  });
  await test('Copy Statements passes the exact displayed batch with newline separators', async () => {
    change('statement-count', 10); await page.copy();
    assert(copied === page.current.join('\n'), 'clipboard text');
    assert(page.$('statement-status').textContent === 'Statements copied.', 'confirmation');
    assert(events.some(e => e.name === 'utility_copy'), 'copy analytics');
  });
  await test('blocked clipboard exposes a selected, readonly manual-copy field', async () => {
    setup({writeClipboard: async () => {throw Error('blocked');}}); await page.copy();
    assert(!page.$('copy-fallback').hidden, 'no fallback');
    assert(page.$('manual-copy').value === page.current.join('\n'), 'fallback text');
    assert(page.$('manual-copy').readOnly, 'editable fallback');
    assert(page.$('manual-copy').selectionEnd === page.$('manual-copy').value.length, 'not selected');
    assert(!events.some(e => e.name === 'utility_copy'), 'false success');
    page.generate(); assert(page.$('copy-fallback').hidden, 'stale fallback');
  });
  await test('generation during pending copy reports the previous batch honestly', async () => {
    let complete; setup({writeClipboard: () => new Promise(resolve => {complete = resolve;})});
    const pending = page.copy(); page.generate();
    assert(page.$('copy-statements').disabled, 'concurrent copy allowed');
    complete(); await pending;
    assert(page.$('statement-status').textContent === 'Your previous statements were copied.', 'stale success');
    assert(!page.$('copy-statements').disabled, 'copy remains disabled');
  });
  await test('analytics failure does not break generation or copying', async () => {
    setup({analytics: () => {throw Error('blocked');}}); change('statement-count', 5); await page.copy();
    assert(page.current.length === 5 && copied === page.current.join('\n'), 'analytics broke tool');
  });
  const failed = results.filter(x => !x).length;
  document.getElementById('summary').textContent = `${results.length - failed} passed · ${failed} failed`;
})();
