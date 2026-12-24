/* Shared unbiased random helper; the prompt bank remains bundled locally. */
const TruthOrDareGenerator = (() => {
  const data = typeof module !== 'undefined' ? require('./questions.js') : TruthOrDareData;
  const random = typeof module !== 'undefined' ? require('../../shared/random-tools.js') : RandomTools;
  const kinds = Object.freeze(['any', ...Object.keys(data.kinds)]);
  const quantities = Object.freeze([1, 5, 10]);
  const all = Object.freeze(Object.values(data.kinds).flat());
  function pool(kind = 'any') {
    if (!kinds.includes(kind)) throw Error('Choose truth, dare, or any.');
    return kind === 'any' ? all : data.kinds[kind];
  }
  function generate({count = 1, kind = 'any', previous = []} = {}, source) {
    if (!quantities.includes(count)) throw Error('Choose 1, 5, or 10 prompts.');
    let prompts = pool(kind);
    if (count === 1 && previous.length === 1 && prompts.length > 1) prompts = prompts.filter(prompt => prompt !== previous[0]);
    if (count > prompts.length) throw Error('There are not enough prompts for this selection.');
    return random.numbers(0, prompts.length - 1, count, true, source).map(index => prompts[index]);
  }
  return {kinds, quantities, pool, generate};
})();
if (typeof module !== 'undefined') module.exports = TruthOrDareGenerator;
