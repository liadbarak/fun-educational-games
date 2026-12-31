(async () => {
  const fixture = document.getElementById('fixture'), template = fixture.innerHTML;
  const results = [], assert = (value, message) => { if (!value) throw Error(message); };
  let page, events, copied, fakeNow, intervals;
  function setup(options = {}) {
    fixture.innerHTML = template; events = []; copied = ''; fakeNow = 1000000; intervals = [];
    page = new CategoryGamePage(document.getElementById('cg-tool'), {
      source: () => 0,
      writeClipboard: async text => {copied = text;},
      analytics: (name, params) => events.push({name, ...params}),
      now: () => fakeNow,
      setInterval: fn => (intervals.push(fn), intervals.length - 1),
      clearInterval: id => {intervals[id] = null;},
      ...options});
  }
  function tick(ms) { fakeNow += ms; intervals.filter(Boolean).forEach(fn => fn()); }
  function change(id, value) {page.$(id).value = String(value); page.$(id).dispatchEvent(new Event('change', {bubbles: true}));}
  async function test(name, run) {
    setup(); const li = document.createElement('li');
    try {await run(); li.className = 'pass'; li.textContent = 'PASS: ' + name; results.push(true);}
    catch (e) {li.className = 'fail'; li.textContent = 'FAIL: ' + name + ' — ' + e.message; results.push(false);}
    document.getElementById('test-results').append(li);
  }
  await test('defaults show a letter and ten any-theme categories without counting a user action', () => {
    assert(page.current && page.current.categories.length === 10 && page.theme === 'any', 'defaults');
    assert(CategoryGameGenerator.letters.includes(page.$('round-letter').textContent), 'letter shown');
    assert(page.$('category-results').children.length === 10, 'list rendered');
    assert(page.$('round-label').textContent === 'All categories', 'combined default');
    assert(events.filter(e => e.name === 'utility_view').length === 1, 'view event');
    assert(events.every(e => e.utility_name === 'category-game'), 'utility name');
    assert(!events.some(e => e.name === 'utility_use'), 'automatic draw counted');
  });
  await test('theme buttons draw only from their own pools and letters never repeat consecutively', () => {
    const letters = new Set([page.current.letter]);
    for (const theme of ['classic', 'food', 'kids']) {
      const previous = page.current.letter;
      page.root.querySelector('[data-cg-theme="' + theme + '"]').click();
      assert(page.current.categories.every(category => CategoryGameGenerator.pool(theme).includes(category)), theme + ' pool');
      assert(page.current.letter !== previous, 'letter repeated');
      letters.add(page.current.letter);
    }
    assert(page.root.querySelectorAll('[data-cg-theme][aria-pressed="true"]').length === 1, 'single pressed');
    assert(events.filter(e => e.name === 'utility_use').length === 3, 'use event count');
  });
  await test('count select renders 8 and 12 unique categories', () => {
    for (const count of [8, 12]) {
      change('category-count', count);
      assert(page.$('category-results').children.length === count, 'wrong count');
      assert(new Set(page.current.categories).size === count, 'repeated category');
    }
  });
  await test('Copy List passes the letter plus the numbered displayed list', async () => {
    await page.copy();
    const lines = copied.split('\n');
    assert(lines[0] === 'Letter: ' + page.current.letter, 'letter line');
    assert(lines[1] === '1. ' + page.current.categories[0], 'first category line');
    assert(lines.length === 11, 'line count');
    assert(page.$('round-status').textContent === 'Round list copied.', 'confirmation');
    assert(events.some(e => e.name === 'utility_copy'), 'copy analytics');
  });
  await test('blocked clipboard exposes a selected, readonly manual-copy field', async () => {
    setup({writeClipboard: async () => {throw Error('blocked');}}); await page.copy();
    assert(!page.$('copy-fallback').hidden, 'no fallback');
    assert(page.$('manual-copy').value.startsWith('Letter: '), 'fallback text');
    assert(page.$('manual-copy').readOnly, 'editable fallback');
    assert(!events.some(e => e.name === 'utility_copy'), 'false success');
    page.generate(); assert(page.$('copy-fallback').hidden, 'stale fallback');
  });
  await test('timer counts down, pauses, resumes and announces the end', () => {
    assert(page.$('timer-display').textContent === '03:00', 'initial display');
    page.$('timer-toggle').click();
    assert(page.$('timer-toggle').textContent === 'Pause timer', 'running label');
    tick(60000);
    assert(page.$('timer-display').textContent === '02:00', 'countdown');
    page.$('timer-toggle').click();
    assert(page.$('timer-toggle').textContent === 'Resume timer', 'paused label');
    const frozen = page.$('timer-display').textContent;
    fakeNow += 30000;
    assert(page.$('timer-display').textContent === frozen, 'paused display moved');
    page.$('timer-toggle').click();
    tick(120000);
    assert(page.$('timer-display').textContent === '00:00', 'end display');
    assert(page.$('timer-toggle').textContent === 'Start timer', 'end label');
    assert(page.$('round-status').textContent.startsWith("Time's up"), 'end announcement');
    change('timer-minutes', 5);
    assert(page.$('timer-display').textContent === '05:00', 'minutes change resets');
  });
  await test('analytics failure does not break generation or copying', async () => {
    setup({analytics: () => {throw Error('blocked');}}); change('category-count', 12); await page.copy();
    assert(page.current.categories.length === 12 && copied.split('\n').length === 13, 'analytics broke tool');
  });
  const failed = results.filter(x => !x).length;
  document.getElementById('summary').textContent = `${results.length - failed} passed · ${failed} failed`;
})();
