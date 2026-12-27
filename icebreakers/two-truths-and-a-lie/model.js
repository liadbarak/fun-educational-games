/* Shared unbiased random helper; the idea bank remains bundled locally. */
const TwoTruthsGenerator = (() => {
  const data = typeof module !== 'undefined' ? require('./ideas.js') : TwoTruthsData;
  const random = typeof module !== 'undefined' ? require('../../shared/random-tools.js') : RandomTools;
  const themes = Object.freeze(['any', ...Object.keys(data.themes)]);
  const quantities = Object.freeze([3, 5, 10]);
  const all = Object.freeze(Object.values(data.themes).flat());
  function pool(theme = 'any') {
    if (!themes.includes(theme)) throw Error('Choose any, travel, food, or school.');
    return theme === 'any' ? all : data.themes[theme];
  }
  function generate({count = 5, theme = 'any'} = {}, source) {
    if (!quantities.includes(count)) throw Error('Choose 3, 5, or 10 ideas.');
    const ideas = pool(theme);
    if (count > ideas.length) throw Error('There are not enough ideas for this selection.');
    return random.numbers(0, ideas.length - 1, count, true, source).map(index => ideas[index]);
  }
  return {themes, quantities, pool, generate};
})();
if (typeof module !== 'undefined') module.exports = TwoTruthsGenerator;
