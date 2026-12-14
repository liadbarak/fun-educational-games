const LetterGenerator = (() => {
  const random = typeof module !== 'undefined' ? require('../shared/random-tools.js') : RandomTools;
  const pools = {all:'ABCDEFGHIJKLMNOPQRSTUVWXYZ', vowels:'AEIOU', consonants:'BCDFGHJKLMNPQRSTVWXYZ'};
  function generate(count=1, kind='all', casing='upper', unique=false, source) {
    if (!Object.hasOwn(pools,kind) || !['upper','lower'].includes(casing) || typeof unique !== 'boolean') throw Error('Choose valid letter options.');
    const pool = pools[kind];
    return random.numbers(0,pool.length-1,count,unique,source).map(i=>casing==='lower'?pool[i].toLowerCase():pool[i]);
  }
  return {generate};
})();
if(typeof module !== 'undefined') module.exports=LetterGenerator;
