const {test}=require('node:test'),assert=require('node:assert/strict');
const S=require('./scene-spatial.js'),meta=require('./depth-data.json');
test('turns cross the direction seam and never jump over adjacent views',()=>{
 assert.equal(S.turnStep(7,0),0);assert.equal(S.turnStep(0,7),7);
 for(let from=0;from<8;from++)for(let target=0;target<8;target++){
  let current=from,steps=0;
  while(current!==target&&steps<5){const next=S.turnStep(current,target);assert([1,7].includes((next-current+8)%8));current=next;steps++;}
  assert.equal(current,target);assert(steps<=4);assert.equal(S.turnStep(target,target),target);
 }
});
test('projected world directions select all eight real views',()=>{
 for(let d=0;d<8;d++){const a=d*Math.PI/4,x=Math.cos(a),y=Math.sin(a);const sx=x*meta.axes.x[0]+y*meta.axes.y[0],sy=x*meta.axes.x[1]+y*meta.axes.y[1];assert.equal(S.direction(sx,sy,meta.axes),d);}
});
test('zero motion preserves facing, including reduced motion',()=>assert.equal(S.direction(0,0,meta.axes,6),6));
test('ground depth orders actors behind and in front of every mask',()=>{
 assert.equal(meta.occluders.length,10);
 for(const m of meta.occluders){assert(S.depth([0,m.depth-2])<S.depth([0,m.depth]));assert(S.depth([0,m.depth+2])>S.depth([0,m.depth]));}
});
test('sprite anchor remains inside image and conversation offsets separate feet',()=>{
 assert(meta.spriteAnchorY>70&&meta.spriteAnchorY<90);
 assert.notDeepEqual(S.npcPoint([50,50]),[50,50]);
});
