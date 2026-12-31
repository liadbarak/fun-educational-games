/* Gemeinsamer fairer Zufallshelfer; die Fragenbank bleibt lokal gebündelt. */
const WerWuerdeEherGenerator = (() => {
  const data = typeof module !== 'undefined' ? require('./fragen.js') : WerWuerdeEherData;
  const random = typeof module !== 'undefined' ? require('../../../shared/random-tools.js') : RandomTools;
  const categories = Object.freeze(['any', ...Object.keys(data.categories)]);
  const quantities = Object.freeze([1, 5, 10]);
  const all = Object.freeze(Object.values(data.categories).flat());
  function pool(category = 'any') {
    if (!categories.includes(category)) throw Error('Wähle Alle, Lustig, Arbeit oder Schule.');
    return category === 'any' ? all : data.categories[category];
  }
  function generate({count = 1, category = 'any', previous = []} = {}, source) {
    if (!quantities.includes(count)) throw Error('Wähle 1, 5 oder 10 Fragen.');
    let questions = pool(category);
    if (count === 1 && previous.length === 1 && questions.length > 1) questions = questions.filter(question => question !== previous[0]);
    if (count > questions.length) throw Error('Für diese Auswahl gibt es nicht genug Fragen.');
    return random.numbers(0, questions.length - 1, count, true, source).map(index => questions[index]);
  }
  return {categories, quantities, pool, generate};
})();
if (typeof module !== 'undefined') module.exports = WerWuerdeEherGenerator;
