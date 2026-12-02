const {test}=require('node:test'),a=require('node:assert/strict');
const R=require('../js/role-motion.js'),M=require('../experiments/blender-site-v6/scene-motion.js');
const axes={x:[3,2],y:[2,-3]};
test('equal world distances have equal walking times in every view direction',()=>{
 const x=R.plan([0,0],[6,4],[8,1],axes,0),y=R.plan([0,0],[4,-6],[8,1],axes,0);
 a.equal(x.moveMs,y.moveMs);a.equal(x.walk.total,2);
});
test('turn before translation, smooth ramps, planted endpoint during gestures',()=>{
 const j=R.plan([0,0],[6,4],[4,-6],axes,4,'talk');
 a.deepEqual(R.sample(j,j.turnMs/2).point,[0,0]);
 const early=M.sample(j.walk,20).distance,cruise=M.sample(j.walk,520).distance-M.sample(j.walk,500).distance;a(early<cruise);
 let prev=0;for(let t=0;t<=j.duration;t+=10){const v=R.sample(j,t);a(v.distance>=prev);prev=v.distance;if(v.phase==='gesture')a.deepEqual(v.point,j.to);}
 a.deepEqual(R.sample(j,j.duration).point,j.to);a(R.sample(j,j.duration).done);
});
test('one gesture completes without looping and returns to rest',()=>{
 for(const mode of ['point','talk','rest']){
 const j=R.plan([0,0],[0,0],[3,2],axes,0,mode),start=j.turnMs+j.moveMs+j.alignMs;
 a.equal(j.moveMs,0);a.equal(R.sample(j,start).frame,0);a.equal(R.sample(j,start+j.actionMs-1).frame,23);
 a.equal(R.sample(j,start+j.actionMs).mode,'idle');a.equal(R.sample(j,j.duration).direction,j.finalDirection);
 }
});
test('directions advance only to neighboring views across seam',()=>{
 const j=R.plan([0,0],[6,4],[4,-6],axes,7);let prev=7;
 for(let t=0;t<=j.turnMs;t+=25){const d=R.sample(j,t).direction;a([0,1,7].includes((d-prev+8)%8));prev=d;}
});
