const test=require('node:test'),assert=require('node:assert/strict');
const model=require('../js/branch-model.js');
global.window={};require('../data/roles.js');
const roles=['manager','factory','farmer','coach','shop'];
for(const role of roles)require('../data/scenarios/'+role+'.js');
for(const role of roles)test(role+': all 21 complete paths and guarded actions',()=>{
 const d=window.RAILWAY_DATA.scenarios[role];let completed=0;
 function walk(s){
  if(s.phase==='ending'){completed++;assert.equal(s.history.length,3);assert(model.report(s,d,'내 생각').includes('내 생각'));assert.equal(model.next(s,d),false);return;}
  assert.equal(model.next(s,d),false);
  assert.equal(model.choose(s,d,'invalid'),false);
  assert(model.observe(s,d,'o0'));assert(model.observe(s,d,'o0'));
  assert.equal(s.observations.filter(n=>n.scene===s.sceneIndex).length,1);
  for(const c of d.scenes[s.sceneIndex].choices){
   const copy=structuredClone(s),allowed=model.matches(copy.flags,c.enableIf);
   assert.equal(model.choose(copy,d,c.id),allowed);
   if(!allowed){assert.deepEqual(copy,s);continue;}
   assert(c.gains.length&&c.burdens.length);assert.equal(model.choose(copy,d,c.id),false);
   assert.equal(model.observe(copy,d,'o1'),false);model.next(copy,d);walk(copy);
  }
 }
 walk(model.create(role));assert.equal(completed,21);assert.equal(model.create(role).history.length,0);
});
test('all seven roles enabled',()=>{assert.equal(window.RAILWAY_DATA.roles.filter(r=>r.playable).length,7)});
