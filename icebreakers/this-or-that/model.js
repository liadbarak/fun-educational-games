/* Shared unbiased random helper; the pair bank remains bundled locally. */
const ThisOrThatGenerator = (() => {
  const data = typeof module !== 'undefined' ? require('./pairs.js') : ThisOrThatData;
  const random = typeof module !== 'undefined' ? require('../../shared/random-tools.js') : RandomTools;
  const categories = Object.freeze(['any', ...Object.keys(data.categories)]);
  const quantities = Object.freeze([1, 5, 10]);
  const all = Object.freeze(Object.values(data.categories).flat());
  function pool(category = 'any') {
    if (!categories.includes(category)) throw Error('Choose any, food, fun, or work.');
    return category === 'any' ? all : data.categories[category];
  }
  function generate({count = 1, category = 'any', previous = []} = {}, source) {
    if (!quantities.includes(count)) throw Error('Choose 1, 5, or 10 questions.');
    let pairs = pool(category);
    if (count === 1 && previous.length === 1 && pairs.length > 1) pairs = pairs.filter(pair => pair !== previous[0]);
    if (count > pairs.length) throw Error('There are not enough questions for this selection.');
    return random.numbers(0, pairs.length - 1, count, true, source).map(index => pairs[index]);
  }
  return {categories, quantities, pool, generate};
})();
if (typeof module !== 'undefined') module.exports = ThisOrThatGenerator;
