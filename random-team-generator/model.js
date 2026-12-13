const TeamGenerator = (() => {
  const random = typeof module !== 'undefined' ? require('../shared/random-tools.js') : RandomTools;
  const parse = text => text.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  function split(names, count, source) {
    if (!Array.isArray(names) || names.length < 2 || names.length > 500 || !Number.isInteger(count) || count < 2 || count > Math.min(100, names.length)) throw Error('Enter 2–500 participants and choose between 2 and 100 teams, with at least one participant per team.');
    const shuffled = names.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = random.integer(0, i, source);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const teams = Array.from({length:count}, () => []);
    shuffled.forEach((name,i) => teams[i % count].push(name));
    return teams;
  }
  return {parse, split};
})();
if (typeof module !== 'undefined') module.exports = TeamGenerator;
