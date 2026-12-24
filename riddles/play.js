(function() {
  const { taxonomy, ageGroups } = RiddleTaxonomy;
  const { matchingRiddles, makeDeck } = RiddlePlay;
  const get = id => document.getElementById(id);
  const question = get('riddle-question');
  const actions = get('riddle-actions');
  const filters = get('riddle-filters');
  const form = get('riddle-filter-form');
  const nextButton = get('next-riddle');
  const retry = get('retry-riddles');
  let bank;
  let next;

  function setReveal(kind, expanded) {
    const button = get('toggle-' + kind);
    get('riddle-' + kind).hidden = !expanded;
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = (expanded ? 'Hide ' : 'Show ') + kind;
  }

  function showRiddle() {
    const riddle = next();
    setReveal('hint', false);
    setReveal('answer', false);
    actions.hidden = !riddle;
    question.textContent = riddle?.question || 'No riddles match these filters. Try changing or clearing them.';
    get('hint-text').textContent = riddle?.hint || '';
    get('answer-text').textContent = riddle?.answer || '';
    const explanation = get('answer-explanation');
    explanation.textContent = riddle?.explanation || '';
    explanation.hidden = !riddle?.explanation;
  }

  function startDeck(criteria) {
    const pool = matchingRiddles(bank, criteria);
    next = makeDeck(pool);
    nextButton.disabled = pool.length < 2;
    showRiddle();
  }

  function addOptions(name, values) {
    const select = form.elements.namedItem(name);
    for (const [value, label] of values) select.add(new Option(label, value));
  }

  function labels(values) {
    return values.map(value => [value, value[0].toUpperCase() + value.slice(1).replaceAll('-', ' ')]);
  }

  async function load() {
    const retryFocused = document.activeElement === retry;
    retry.hidden = true;
    question.textContent = 'Loading a riddle…';
    try {
      const response = await fetch('riddles.en.json');
      if (!response.ok) throw new Error('Riddle request failed');
      const data = await response.json();
      if (!Array.isArray(data) || !data.length) throw new Error('Riddle bank is empty');
      bank = data;
    } catch {
      question.textContent = 'Couldn’t load the riddles. Please try again.';
      retry.hidden = false;
      if (retryFocused) retry.focus();
      return;
    }

    addOptions('age', ageGroups.map(({ name, min, max }) =>
      [name, `${name} (${Number.isFinite(max) ? `${min}–${max}` : `${min}+`})`]));
    addOptions('difficulty', labels(taxonomy.difficulty));
    addOptions('topic', labels(taxonomy.topics.filter(topic => bank.some(row => row.topics.includes(topic)))));
    addOptions('activity', labels(taxonomy.activities));
    addOptions('type', labels(taxonomy.riddle_type.filter(type => bank.some(row => row.riddle_type === type))));
    // Category pages link here with a preset filter, e.g. /riddles/?difficulty=easy
    const params = new URLSearchParams(location.search);
    const preset = {};
    for (const name of ['age', 'difficulty', 'topic', 'activity', 'type']) {
      const select = form.elements.namedItem(name);
      const value = params.get(name);
      if (value && [...select.options].some(option => option.value === value)) {
        select.value = value;
        preset[name] = value;
      }
    }
    startDeck(preset);
    if (Object.keys(preset).length) get('riddle-filters').open = true;
    filters.hidden = false;
    if (retryFocused) get('toggle-hint').focus();
  }

  for (const kind of ['hint', 'answer']) {
    const button = get('toggle-' + kind);
    button.addEventListener('click', () => setReveal(kind, button.getAttribute('aria-expanded') === 'false'));
  }
  nextButton.addEventListener('click', showRiddle);
  retry.addEventListener('click', load);
  form.addEventListener('submit', event => {
    event.preventDefault();
    startDeck(Object.fromEntries(new FormData(form)));
  });
  form.addEventListener('reset', () => startDeck());
  load();
  renderFooter('../');
})();
