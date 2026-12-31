(async () => {
  const fixture = document.getElementById('fixture'), template = fixture.innerHTML;
  const results = [], assert = (value, message) => { if (!value) throw Error(message); };
  let page, events, copied;
  function setup(options = {}) {
    fixture.innerHTML = template; events = []; copied = '';
    page = new WerWuerdeEherPage(document.getElementById('wwe-tool'), {source: () => 0, writeClipboard: async text => {copied = text;}, analytics: (name, params) => events.push({name, ...params}), ...options});
  }
  function change(id, value) {page.$(id).value = String(value); page.$(id).dispatchEvent(new Event('change', {bubbles: true}));}
  async function test(name, run) {
    setup(); const li = document.createElement('li');
    try {await run(); li.className = 'pass'; li.textContent = 'PASS: ' + name; results.push(true);}
    catch (e) {li.className = 'fail'; li.textContent = 'FAIL: ' + name + ' — ' + e.message; results.push(false);}
    document.getElementById('test-results').append(li);
  }
  await test('defaults show one any-category question without counting a user action', () => {
    assert(page.current.length === 1 && page.category === 'any', 'defaults');
    assert(page.$('result-label').textContent === 'Wer würde eher?', 'combined default');
    assert(page.root.querySelector('[data-wwe-category="any"]').getAttribute('aria-pressed') === 'true', 'pressed state');
    assert(page.current[0].startsWith('Wer würde am ehesten'), 'question shape');
    assert(page.$('question-status').textContent.endsWith(page.current[0]), 'status reads the question');
    assert(events.filter(e => e.name === 'utility_view').length === 1, 'view event');
    assert(events.every(e => e.utility_name === 'wer-wuerde-eher'), 'utility name');
    assert(!events.some(e => e.name === 'utility_use'), 'automatic draw counted');
  });
  await test('category buttons draw only from their own pools', () => {
    page.root.querySelector('[data-wwe-category="lustig"]').click();
    assert(page.current.every(question => WerWuerdeEherGenerator.pool('lustig').includes(question)), 'lustig pool');
    assert(page.$('result-label').textContent === 'Lustig', 'lustig label');
    page.root.querySelector('[data-wwe-category="arbeit"]').click();
    assert(page.current.every(question => WerWuerdeEherGenerator.pool('arbeit').includes(question)), 'arbeit pool');
    assert(page.$('result-label').textContent === 'Team und Büro', 'arbeit label');
    page.root.querySelector('[data-wwe-category="schule"]').click();
    assert(page.current.every(question => WerWuerdeEherGenerator.pool('schule').includes(question)), 'schule pool');
    assert(page.root.querySelectorAll('[data-wwe-category][aria-pressed="true"]').length === 1, 'single pressed');
    assert(events.filter(e => e.name === 'utility_use').length === 3, 'use event count');
  });
  await test('all category and count combinations render separate valid items', () => {
    for (const category of WerWuerdeEherGenerator.categories) {
      page.root.querySelector('[data-wwe-category="' + category + '"]').click();
      for (const count of WerWuerdeEherGenerator.quantities) {
        change('question-count', count);
        assert(page.$('question-results').children.length === count, 'wrong result count');
        assert(page.current.every(question => WerWuerdeEherGenerator.pool(category).includes(question)), 'wrong pool');
        assert(new Set(page.current).size === count, 'repeated question');
      }
      change('question-count', 1);
    }
  });
  await test('Fragen kopieren passes the exact displayed batch with newline separators', async () => {
    change('question-count', 10); await page.copy();
    assert(copied === page.current.join('\n'), 'clipboard text');
    assert(page.$('question-status').textContent === 'Fragen kopiert.', 'confirmation');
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
    setup({analytics: () => {throw Error('blocked');}}); change('question-count', 5); await page.copy();
    assert(page.current.length === 5 && copied === page.current.join('\n'), 'analytics broke tool');
  });
  const failed = results.filter(x => !x).length;
  document.getElementById('summary').textContent = `${results.length - failed} passed · ${failed} failed`;
})();
