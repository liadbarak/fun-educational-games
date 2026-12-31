/* Shared unbiased random helper; the word bank remains bundled locally. */
const DrawingWordsGenerator = (() => {
  const data = typeof module !== 'undefined' ? require('./words.js') : DrawingWordsData;
  const random = typeof module !== 'undefined' ? require('../shared/random-tools.js') : RandomTools;
  const categories = Object.freeze(['any', ...Object.keys(data.categories)]);
  const quantities = Object.freeze([1, 5, 10]);
  const all = Object.freeze(Object.values(data.categories).flat());
  function pool(category = 'any') {
    if (!categories.includes(category)) throw Error('Choose any, easy, hard, or actions.');
    return category === 'any' ? all : data.categories[category];
  }
  function generate({count = 1, category = 'any', previous = []} = {}, source) {
    if (!quantities.includes(count)) throw Error('Choose 1, 5, or 10 words.');
    let words = pool(category);
    if (count === 1 && previous.length === 1 && words.length > 1) words = words.filter(word => word !== previous[0]);
    if (count > words.length) throw Error('There are not enough words for this selection.');
    return random.numbers(0, words.length - 1, count, true, source).map(index => words[index]);
  }
  return {categories, quantities, pool, generate};
})();
if (typeof module !== 'undefined') module.exports = DrawingWordsGenerator;
