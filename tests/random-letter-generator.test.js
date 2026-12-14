const test=require('node:test');
const assert=require('node:assert/strict');
const L=require('../random-letter-generator/model.js');
test('all letters and case',()=>{const a=L.generate(26,'all','lower',true,()=>0);assert.equal(new Set(a).size,26);assert.equal(a.slice().sort().join(''),'abcdefghijklmnopqrstuvwxyz');});
test('vowels and consonants',()=>{assert.equal(L.generate(5,'vowels','upper',true,()=>0).sort().join(''),'AEIOU');assert.equal(L.generate(21,'consonants','upper',true,()=>0).sort().join(''),'BCDFGHJKLMNPQRSTVWXYZ');});
test('repeats and limits',()=>{assert.deepEqual(L.generate(3,'all','upper',false,()=>0),['A','A','A']);for(const n of [0,101,1.5])assert.throws(()=>L.generate(n));assert.throws(()=>L.generate(6,'vowels','upper',true));assert.throws(()=>L.generate(1,'invalid'));});
