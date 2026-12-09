const test = require('node:test');
const assert = require('node:assert/strict');
const bank = require('./riddles.en.json');
const { isEligible } = require('./taxonomy');
const { normalize, validate } = require('./validate');

const sample = (number, changes = {}) => ({
  ...bank[0], id: `rdl-${String(number).padStart(4, '0')}`, ...changes,
});
const validateSample = records => validate(records, { initial: false });

test('initial release satisfies the English count, ID roster and coverage targets', () => {
  const report = validate(bank);
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.gaps, []);
  assert.equal(report.total, 200);
  assert.equal(report.uniqueIds, 200);
  assert.deepEqual(report.language, { en: 200 });
  assert.equal(Object.keys(report.combinations).length, 10);
  assert(Object.values(report.combinations).every(count => count > 0));
});

test('editing or reordering records does not alter the ID roster, but replacing an ID fails', () => {
  const [first, ...rest] = bank;
  const edited = { ...first, hint: 'This animal grazes in a field.' };
  assert.deepEqual(validate([...rest, edited]).errors, []);
  assert(validate([{ ...edited, id: 'rdl-0900' }, ...rest]).errors.includes('missing initial ID: rdl-0001'));
});

test('required fields, types, taxonomy, language and age bounds are checked', () => {
  const { question, ...missingQuestion } = sample(1, {
    answer: ' ', hint: 7, min_age: 5, max_age: 4, activities: ['bedtime', 'bedtime', 'unknown'],
    topics: [], difficulty: 'extreme', riddle_type: 'rebus', language: 'en_US',
    explanation: null, translation_group_id: 1, typo: true,
  });
  const { errors } = validateSample([missingQuestion, null, sample(2, { min_age: 4.5, id: {} })]);
  for (const phrase of [
    'question must be non-empty', 'answer must be non-empty', 'hint must be non-empty',
    'invalid max_age', 'unknown activities tag', 'repeated activities tag', 'non-empty array',
    'invalid difficulty', 'invalid riddle_type', 'language code', 'explanation must be non-empty',
    'translation_group_id must be non-empty', 'unknown field', 'expected an object',
    'invalid min_age', 'invalid ID format',
  ]) {
    assert(errors.some(error => error.includes(phrase)), phrase);
  }
  assert.deepEqual(validate(null).errors, ['riddle bank must be an array']);
  assert.deepEqual(validateSample([sample(3, { language: 'es-MX', max_age: null })]).errors, []);
});

test('duplicate IDs and normalized questions fail, with question matching scoped to language', () => {
  assert.equal(normalize('  ＨＥＬＬＯ—world!  '), 'hello world');
  const first = sample(1, { question: 'Hello, world?' });
  const second = sample(2, { question: ' HELLO world! ' });
  assert.deepEqual(validateSample([first, second]).duplicates.exactQuestions, [['rdl-0001', 'rdl-0002']]);
  assert(validateSample([first, second]).errors.some(error => error.includes('duplicate normalized question')));
  assert(validateSample([first, first]).errors.includes('duplicate ID: rdl-0001'));
  assert.deepEqual(validateSample([first, { ...second, language: 'fr' }]).errors, []);
});

test('similar phrasing, literal hint matches and repeated answers are advisory', () => {
  const report = validateSample([
    sample(1, { question: 'Which orange striped animal hunts deer?', answer: 'Tiger', hint: 'Think about the tiger.' }),
    sample(2, { question: 'Which orange striped animal hunts wild deer?', answer: 'Tiger' }),
    sample(3, { question: 'Which big cat has an orange coat?', answer: 'Tiger' }),
  ]);
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.warnings, {
    nearQuestions: [['rdl-0001', 'rdl-0002']],
    revealingHints: ['rdl-0001'],
    repeatedAnswers: [{ answer: 'en:tiger', ids: ['rdl-0001', 'rdl-0002', 'rdl-0003'] }],
  });
});

test('age ranges overlap inclusively and affect eligible combinations', () => {
  const row = sample(1, { min_age: 4, max_age: 5, activities: ['bedtime', 'family-game'] });
  assert(isEligible(row, 3, 4));
  assert(isEligible(row, 5, 6));
  assert(!isEligible(row, 7, 9));
  assert(isEligible({ ...row, max_age: null }, 18));
  const { primaryAge, eligibleAge, combinations } = validateSample([row]);
  assert.equal(primaryAge.Kindergarten, 0);
  assert.equal(eligibleAge.Kindergarten, 1);
  assert.equal(combinations['Ages 3–4 + Bedtime'], 1);
  assert.equal(combinations['Ages 5–6 + Bedtime'], 1);
  assert.equal(combinations['Adults + Family Game'], 0);
});

test('initial validation exposes count, minimum coverage and primary age gaps', () => {
  const report = validate([sample(1)]);
  assert(report.errors.some(error => error.includes('exactly 200')));
  for (const field of ['activities', 'topics', 'primaryAge']) {
    assert(report.gaps.some(gap => gap.field === field));
  }
});
