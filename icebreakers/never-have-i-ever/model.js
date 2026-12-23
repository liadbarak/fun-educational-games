/* Shared unbiased random helper; the statement bank remains bundled locally. */
const NeverHaveIEverGenerator = (() => {
  const data = typeof module !== 'undefined' ? require('./questions.js') : NeverHaveIEverData;
  const random = typeof module !== 'undefined' ? require('../../shared/random-tools.js') : RandomTools;
  const categories = Object.freeze(['all', ...Object.keys(data.categories)]);
  const quantities = Object.freeze([1, 5, 10]);
  const all = Object.freeze(Object.values(data.categories).flat());
  function pool(category = 'all') {
    if (!categories.includes(category)) throw Error('Choose a valid statement category.');
    return category === 'all' ? all : data.categories[category];
  }
  function generate({count = 1, category = 'all', previous = []} = {}, source) {
    if (!quantities.includes(count)) throw Error('Choose 1, 5, or 10 statements.');
    let statements = pool(category);
    if (count === 1 && previous.length === 1 && statements.length > 1) statements = statements.filter(statement => statement !== previous[0]);
    if (count > statements.length) throw Error('There are not enough statements for this selection.');
    return random.numbers(0, statements.length - 1, count, true, source).map(index => statements[index]);
  }
  return {categories, quantities, pool, generate};
})();
if (typeof module !== 'undefined') module.exports = NeverHaveIEverGenerator;
