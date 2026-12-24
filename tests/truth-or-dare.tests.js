(async () => {
  const fixture = document.getElementById('fixture'), template = fixture.innerHTML;
  const results = [], assert = (value, message) => { if (!value) throw Error(message); };
  let page, events, copied;
  function setup(options = {}) {
    fixture.innerHTML = template; events = []; copied = '';
    page = new TruthOrDarePage(document.getElementById('tod-tool'), {source: () => 0, writeClipboard: async text => {copied = text;}, analytics: (name, params) => events.push({name, ...params}), ...options});
  }
  function change(id, value) {page.$(id).value = String(value); page.$(id).dispatchEvent(new Event('change', {bubbles: true}));}
  async function test(name, run) {
    setup(); const li = document.createElement('li');
    try {await run(); li.className = 'pass'; li.textContent = 'PASS: ' + name; results.push(true);}
    catch (e) {li.className = 'fail'; li.textContent = 'FAIL: ' + name + ' — ' + e.message; results.push(false);}
    document.getElementById('test-results').append(li);
  }
  await test('defaults show one surprise prompt without counting a user action', () => {
    assert(page.current.length === 1 && page.kind === 'any', 'defaults');
    assert(page.$('result-label').textContent === 'Truth or Dare', 'combined default');
    assert(page.root.querySelector('[data-tod-kind="any"]').getAttribute('aria-pressed') === 'true', 'pressed state');
    assert(page.$('prompt-status').textContent.endsWith(page.current[0]), 'status reads the prompt');
    assert(events.filter(e => e.name === 'utility_view').length === 1, 'view event');
    assert(events.every(e => e.utility_name === 'truth-or-dare'), 'utility name');
    assert(!events.some(e => e.name === 'utility_use'), 'automatic draw counted');
  });
  await test('Truth and Dare buttons draw only from their own pools', () => {
    page.root.querySelector('[data-tod-kind="truth"]').click();
    assert(page.current.every(prompt => TruthOrDareGenerator.pool('truth').includes(prompt)), 'truth pool');
    assert(page.$('result-label').textContent === 'Truth', 'truth label');
    page.root.querySelector('[data-tod-kind="dare"]').click();
    assert(page.current.every(prompt => TruthOrDareGenerator.pool('dare').includes(prompt)), 'dare pool');
    assert(page.root.querySelectorAll('[data-tod-kind][aria-pressed="true"]').length === 1, 'single pressed');
    assert(events.filter(e => e.name === 'utility_use').length === 2, 'use event count');
  });
  await test('all kind and count combinations render separate valid items', () => {
    for (const kind of TruthOrDareGenerator.kinds) {
      page.root.querySelector('[data-tod-kind="' + kind + '"]').click();
      for (const count of TruthOrDareGenerator.quantities) {
        change('prompt-count', count);
        assert(page.$('prompt-results').children.length === count, 'wrong result count');
        assert(page.current.every(prompt => TruthOrDareGenerator.pool(kind).includes(prompt)), 'wrong pool');
        assert(new Set(page.current).size === count, 'repeated prompt');
      }
      change('prompt-count', 1);
    }
  });
  await test('Copy Prompts passes the exact displayed batch with newline separators', async () => {
    change('prompt-count', 10); await page.copy();
    assert(copied === page.current.join('\n'), 'clipboard text');
    assert(page.$('prompt-status').textContent === 'Prompts copied.', 'confirmation');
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
    setup({analytics: () => {throw Error('blocked');}}); change('prompt-count', 5); await page.copy();
    assert(page.current.length === 5 && copied === page.current.join('\n'), 'analytics broke tool');
  });
  const failed = results.filter(x => !x).length;
  document.getElementById('summary').textContent = `${results.length - failed} passed · ${failed} failed`;
})();
