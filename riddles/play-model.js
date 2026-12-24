(function(root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./taxonomy.js'), require('../shared/random-tools.js'));
  } else {
    root.RiddlePlay = factory(root.RiddleTaxonomy, RandomTools);
  }
})(globalThis, function({ ageGroups, isEligible }, random) {
  function matchingRiddles(bank, { age, activity, topic, difficulty, type } = {}) {
    const group = ageGroups.find(group => group.name === age);
    return bank.filter(riddle =>
      (!group || isEligible(riddle, group.min, group.max)) &&
      (!activity || riddle.activities.includes(activity)) &&
      (!topic || riddle.topics.includes(topic)) &&
      (!difficulty || riddle.difficulty === difficulty) &&
      (!type || riddle.riddle_type === type));
  }

  function makeDeck(riddles, source) {
    let remaining = [];
    let last;
    return function next() {
      if (!riddles.length) return null;
      const newRound = !remaining.length;
      if (newRound) remaining = [...riddles];
      const choices = newRound && last && remaining.length > 1
        ? remaining.filter(riddle => riddle.id !== last.id)
        : remaining;
      last = choices[random.integer(0, choices.length - 1, source)];
      remaining = remaining.filter(riddle => riddle.id !== last.id);
      return last;
    };
  }

  return { matchingRiddles, makeDeck };
});
