'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const M=require('../js/worker-model.js');
function begin(){const s=M.create();M.choose(s,'tunnel');M.finish(s);M.next(s);M.choose(s,'collective');M.finish(s);return s;}
test('보강은 준비 순서와 무관하며 확인 전에는 다음 장면으로 갈 수 없다',()=>{
 for(const order of [['help','timber'],['timber','help']]){
  const s=begin(),fatigue=s.fatigue;assert.equal(M.next(s),false);assert.equal(M.taskChoose(s,'install'),false);
  for(const id of order){assert.ok(M.taskChoose(s,id));assert.equal(M.taskChoose(s,id),false);assert.equal(M.choose(s,'leave'),false);assert.ok(M.finish(s));assert.equal(M.finish(s),false);assert.equal(M.taskChoose(s,id),false);}
  assert.equal(M.taskChoose(s,'install'),false);M.observe(s,'tunnel');M.observe(s,'tunnel');assert.ok(M.taskChoose(s,'install'));M.finish(s);
  assert.equal(M.next(s),false);assert.ok(M.taskChoose(s,'verify'));M.finish(s);assert.ok(M.next(s));assert.equal(s.scene,2);assert.equal(s.history.length,2);assert.equal(s.fatigue,fatigue);assert.ok(s.repair.verified);assert.equal(M.create().repair,null);
 }
});
test('보강을 택하지 않은 경로에는 새 과제가 끼어들지 않는다',()=>{
 for(const response of ['endure','leave']){const s=M.create();M.choose(s,'tunnel');M.finish(s);M.next(s);assert.ok(M.choose(s,response));M.finish(s);assert.equal(s.repair,null);assert.ok(M.next(s));}
});
