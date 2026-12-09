const { taxonomy, ageGroups, minimums, isEligible } = require('./taxonomy');

const initialCount = ageGroups.reduce((sum, group) => sum + group.target, 0);
const idPattern = /^rdl-[0-9]{4,}$/;
const requiredText = ['id', 'question', 'answer', 'hint', 'language'];
const optionalText = ['explanation', 'translation_group_id'];
const fields = new Set([...requiredText, ...optionalText, ...Object.keys(taxonomy), 'min_age', 'max_age']);
const stopWords = new Set('a an and are as at but can do for have i in is it me my of on or that the to what when which who with you your am'.split(' '));

function normalize(value) {
  return value.normalize('NFKC').toLowerCase().replace(/['’]/gu, '')
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ').trim();
}

function validLanguage(language) {
  try {
    return Intl.getCanonicalLocales(language)[0] === language;
  } catch {
    return false;
  }
}

function recordErrors(row) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return ['expected an object'];
  const errors = [];
  for (const key of Object.keys(row)) {
    if (!fields.has(key)) errors.push(`unknown field ${key}`);
  }
  for (const field of requiredText.concat(optionalText.filter(key => Object.hasOwn(row, key)))) {
    if (typeof row[field] !== 'string' || !row[field].trim()) errors.push(`${field} must be non-empty text`);
  }
  if (typeof row.id !== 'string' || !idPattern.test(row.id)) errors.push('invalid ID format');
  if (typeof row.language !== 'string' || !validLanguage(row.language)) errors.push('invalid or noncanonical language code');
  if (!Number.isSafeInteger(row.min_age) || row.min_age < ageGroups[0].min) errors.push('invalid min_age');
  if (row.max_age != null && (!Number.isSafeInteger(row.max_age) || row.max_age < row.min_age)) {
    errors.push('invalid max_age');
  }
  for (const field of ['activities', 'topics']) {
    if (!Array.isArray(row[field]) || row[field].length === 0) {
      errors.push(`${field} must be a non-empty array`);
      continue;
    }
    if (row[field].some(tag => !taxonomy[field].includes(tag))) errors.push(`unknown ${field} tag`);
    if (new Set(row[field]).size !== row[field].length) errors.push(`repeated ${field} tag`);
  }
  if (Array.isArray(row.topics) && row.topics.includes('general') && row.topics.length > 1) errors.push('general cannot accompany another topic');
  for (const field of ['difficulty', 'riddle_type']) {
    if (!taxonomy[field].includes(row[field])) errors.push(`invalid ${field}`);
  }
  for (const field of ['question', 'answer', 'hint']) {
    if (typeof row[field] === 'string' && row[field].trim() && !normalize(row[field])) {
      errors.push(`${field} must contain a letter or number`);
    }
  }
  return errors;
}

function countBy(values, records, matches) {
  return Object.fromEntries(values.map(value => [value, records.filter(row => matches(row, value)).length]));
}

function coverage(records) {
  const counts = {};
  for (const [field, values] of Object.entries(taxonomy)) {
    counts[field] = countBy(values, records, (row, value) =>
      Array.isArray(row[field]) ? row[field].includes(value) : row[field] === value);
  }
  const ranges = Object.fromEntries(ageGroups.map(({ name, min, max }) => [name, [min, max]]));
  const primaryAge = countBy(Object.keys(ranges), records, (row, name) => isEligible({
    min_age: row.min_age, max_age: row.min_age,
  }, ...ranges[name]));
  const eligibleAge = countBy(Object.keys(ranges), records, (row, name) => isEligible(row, ...ranges[name]));
  const childRange = [ageGroups[0].min, ranges.Teens[1]];
  const elementaryRange = [ranges['Early Elementary'][0], ranges['Late Elementary'][1]];
  const filters = [
    ['Ages 3–4 + Bedtime', ranges.Preschool, 'activities', 'bedtime'],
    ['Ages 5–6 + Bedtime', ranges.Kindergarten, 'activities', 'bedtime'],
    ['Ages 7–9 + Classroom', ranges['Early Elementary'], 'activities', 'classroom'],
    ['Ages 10–12 + Classroom', ranges['Late Elementary'], 'activities', 'classroom'],
    ['Ages 7–12 + Math & Numbers', elementaryRange, 'topics', 'math-and-numbers'],
    ['Kids + Animals', childRange, 'topics', 'animals'],
    ['Kids + Road Trip', childRange, 'activities', 'road-trip'],
    ['Adults + Work', ranges.Adults, 'activities', 'work'],
    ['Adults + Family Game', ranges.Adults, 'activities', 'family-game'],
    ['Adults + Hard', ranges.Adults, 'difficulty', 'hard'],
  ];
  const combinations = Object.fromEntries(filters.map(([label, range, field, value]) => [
    label, records.filter(row => isEligible(row, ...range) &&
      (Array.isArray(row[field]) ? row[field].includes(value) : row[field] === value)).length,
  ]));
  return { ...counts, primaryAge, eligibleAge, combinations };
}

function qualityChecks(records) {
  const exactQuestions = [];
  const nearQuestions = [];
  const revealingHints = [];
  const answers = new Map();
  const questions = new Map();
  const earlier = [];
  for (const row of records) {
    const question = normalize(row.question);
    const tokens = new Set(question.split(' ').filter(token => !stopWords.has(token)));
    const key = `${row.language}:${question}`;
    if (questions.has(key)) exactQuestions.push([questions.get(key), row.id]);
    else questions.set(key, row.id);
    for (const other of earlier) {
      if (other.language !== row.language || other.question === question) continue;
      const shared = [...tokens].filter(token => other.tokens.has(token)).length;
      const union = tokens.size + other.tokens.size - shared;
      if (shared >= 3 && shared / union >= 0.65) nearQuestions.push([other.id, row.id]);
    }
    earlier.push({ id: row.id, language: row.language, question, tokens });
    const answer = normalize(row.answer).replace(/^(?:a|an|the) /, '');
    const hint = normalize(row.hint);
    if (answer === hint || (answer.length >= 3 && ` ${hint} `.includes(` ${answer} `))) {
      revealingHints.push(row.id);
    }
    const answerKey = `${row.language}:${answer}`;
    if (!answers.has(answerKey)) answers.set(answerKey, []);
    answers.get(answerKey).push(row.id);
  }
  const repeatedAnswers = [...answers].filter(([, ids]) => ids.length >= 3)
    .map(([answer, ids]) => ({ answer, ids }));
  return { exactQuestions, nearQuestions, revealingHints, repeatedAnswers };
}

function validate(records, { initial = true } = {}) {
  const errors = [];
  if (!Array.isArray(records)) return { errors: ['riddle bank must be an array'] };
  const validRecords = [];
  const ids = new Set();
  records.forEach((row, index) => {
    const issues = recordErrors(row);
    errors.push(...issues.map(issue => `record ${index + 1}: ${issue}`));
    if (typeof row?.id === 'string') {
      if (ids.has(row.id)) errors.push(`duplicate ID: ${row.id}`);
      ids.add(row.id);
    }
    if (!issues.length) validRecords.push(row);
  });
  const language = countBy([...new Set(validRecords.map(row => row.language))].sort(), validRecords,
    (row, value) => row.language === value);
  const english = validRecords.filter(row => row.language === 'en');
  const counts = coverage(initial ? english : validRecords);
  const { exactQuestions, ...warnings } = qualityChecks(validRecords);
  for (const pair of exactQuestions) errors.push(`duplicate normalized question: ${pair.join(', ')}`);
  const gaps = [];
  if (initial) {
    if (records.length !== initialCount || english.length !== initialCount) {
      errors.push(`expected exactly ${initialCount} valid English riddles and no other entries`);
    }
    for (let number = 1; number <= initialCount; number++) {
      const id = `rdl-${String(number).padStart(4, '0')}`;
      if (!ids.has(id)) errors.push(`missing initial ID: ${id}`);
    }
    for (const [field, targets] of Object.entries(minimums)) {
      for (const [label, minimum] of Object.entries(targets)) {
        if (counts[field][label] < minimum) gaps.push({ field, label, actual: counts[field][label], minimum });
      }
    }
    for (const { name, target } of ageGroups) {
      const actual = counts.primaryAge[name];
      if (actual !== target) gaps.push({ field: 'primaryAge', label: name, actual, target });
    }
    for (const gap of gaps) {
      errors.push(`coverage: ${gap.label} has ${gap.actual}, expected ${gap.target ?? `at least ${gap.minimum}`}`);
    }
  }
  return {
    total: records.length, uniqueIds: ids.size, ...counts, language, gaps,
    duplicates: { exactQuestions, nearQuestions: warnings.nearQuestions }, warnings, errors,
  };
}

if (require.main === module) {
  const result = validate(require('./riddles.en.json'));
  console.log(JSON.stringify(result, null, 2));
  if (result.errors.length) process.exitCode = 1;
}

module.exports = { normalize, validate };
