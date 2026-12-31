/* Shared unbiased random helper; the category bank remains bundled locally. */
const CategoryGameGenerator = (() => {
  const data = typeof module !== 'undefined' ? require('./categories.js') : CategoryGameData;
  const random = typeof module !== 'undefined' ? require('../shared/random-tools.js') : RandomTools;
  const themes = Object.freeze(['any', ...Object.keys(data.themes)]);
  const quantities = Object.freeze([8, 10, 12]);
  const letters = data.letters;
  const all = Object.freeze(Object.values(data.themes).flat());
  function pool(theme = 'any') {
    if (!themes.includes(theme)) throw Error('Choose any, classic, food, or kids.');
    return theme === 'any' ? all : data.themes[theme];
  }
  function generate({count = 10, theme = 'any', previousLetter = ''} = {}, source) {
    if (!quantities.includes(count)) throw Error('Choose 8, 10, or 12 categories.');
    const categories = pool(theme);
    if (count > categories.length) throw Error('There are not enough categories for this selection.');
    let eligible = letters;
    if (previousLetter && letters.includes(previousLetter) && letters.length > 1) {
      eligible = letters.filter(letter => letter !== previousLetter);
    }
    const letter = eligible[random.numbers(0, eligible.length - 1, 1, false, source)[0]];
    const picks = random.numbers(0, categories.length - 1, count, true, source).map(index => categories[index]);
    return {letter, categories: picks};
  }
  return {themes, quantities, letters, pool, generate};
})();
if (typeof module !== 'undefined') module.exports = CategoryGameGenerator;
