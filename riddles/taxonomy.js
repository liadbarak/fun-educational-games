const taxonomy = Object.freeze({
  activities: Object.freeze([
    'bedtime', 'classroom', 'road-trip', 'family-game', 'work', 'party',
    'brain-break', 'icebreaker', 'camp', 'esl',
  ]),
  topics: Object.freeze([
    'animals', 'food-and-drinks', 'everyday-objects', 'nature', 'math-and-numbers',
    'science', 'transportation', 'weather', 'ocean', 'human-body', 'space', 'time',
    'home', 'school', 'sports', 'technology', 'holidays', 'geography', 'general',
  ]),
  difficulty: Object.freeze(['easy', 'medium', 'hard']),
  riddle_type: Object.freeze([
    'what-am-i', 'who-am-i', 'logic', 'wordplay', 'trick-question', 'math',
    'funny', 'lateral-thinking', 'sequence-and-patterns',
  ]),
});

const ageGroups = Object.freeze([
  { name: 'Preschool', min: 3, max: 4, target: 20 },
  { name: 'Kindergarten', min: 5, max: 6, target: 40 },
  { name: 'Early Elementary', min: 7, max: 9, target: 40 },
  { name: 'Late Elementary', min: 10, max: 12, target: 35 },
  { name: 'Teens', min: 13, max: 17, target: 25 },
  { name: 'Adults', min: 18, max: Infinity, target: 40 },
].map(Object.freeze));

const minimums = Object.freeze({
  activities: Object.freeze({ classroom: 50, bedtime: 40, 'road-trip': 40, 'family-game': 50, work: 30 }),
  topics: Object.freeze({ animals: 30, 'everyday-objects': 30, 'food-and-drinks': 20, nature: 20, 'math-and-numbers': 20 }),
});

function isEligible(riddle, min, max = Infinity) {
  return riddle.min_age <= max && (riddle.max_age ?? Infinity) >= min;
}

const riddleTaxonomy = { taxonomy, ageGroups, minimums, isEligible };
if (typeof module === 'object' && module.exports) module.exports = riddleTaxonomy;
else globalThis.RiddleTaxonomy = riddleTaxonomy;
