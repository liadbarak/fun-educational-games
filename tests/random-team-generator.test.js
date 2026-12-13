const test = require('node:test');
const assert = require('node:assert/strict');
const Team = require('../random-team-generator/model.js');
test('parse keeps duplicate participants',()=>assert.deepEqual(Team.parse(' Alex \n\nAlex\r\n Sam '),['Alex','Alex','Sam']));
test('balanced teams preserve every entry and input',()=>{
  for(let n=2;n<=100;n++) for(let k=2;k<=Math.min(n,10);k++){
    const names=Array.from({length:n},(_,i)=>String(i%7)), original=names.slice();
    const teams=Team.split(names,k,()=>0);
    assert.equal(teams.length,k);
    assert.deepEqual(teams.flat().sort(),original.slice().sort());
    assert.deepEqual(names,original);
    const sizes=teams.map(t=>t.length);
    assert.ok(Math.max(...sizes)-Math.min(...sizes)<=1);
  }
});
test('invalid team counts rejected',()=>{
  for(const k of [0,1,2.5,4,NaN]) assert.throws(()=>Team.split(['a','b','c'],k));
  assert.throws(()=>Team.split([],2));
});
