/* Shared unbiased random helper; the question bank remains bundled locally. */
const WouldYouRatherGenerator = (() => {
  const data = typeof module !== 'undefined' ? require('./questions.js') : WouldYouRatherData;
  const random = typeof module !== 'undefined' ? require('../../shared/random-tools.js') : RandomTools;
  const categories = Object.freeze(['all', ...Object.keys(data.categories)]);
  const quantities = Object.freeze([1, 5, 10]);
  const all = Object.freeze(Object.values(data.categories).flat());
  function pool(category = 'all') {
    if (!categories.includes(category)) throw Error('Choose a valid question category.');
    return category === 'all' ? all : data.categories[category];
  }
  function generate({count = 1, category = 'all', previous = []} = {}, source) {
    if (!quantities.includes(count)) throw Error('Choose 1, 5, or 10 questions.');
    let questions = pool(category);
    if (count === 1 && previous.length === 1 && questions.length > 1) questions = questions.filter(question => question !== previous[0]);
    if (count > questions.length) throw Error('There are not enough questions for this selection.');
    return random.numbers(0, questions.length - 1, count, true, source).map(index => questions[index]);
  }
  return {categories, quantities, pool, generate};
})();
if (typeof module !== 'undefined') module.exports = WouldYouRatherGenerator;
