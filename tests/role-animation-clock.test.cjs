const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const RoleMotion=require('../js/role-motion.js');
function fixture(){
 const document={currentScript:{src:'http://localhost/js/role-blender.js'},hidden:false};
 let now=0;
 const scope={window:{},document,URL,RoleMotion,performance:{now:()=>now},requestAnimationFrame:()=>1,
  SceneSpatial:{direction:()=>0,turnStep:()=>0}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../js/role-blender.js'),'utf8'),scope);
 const scene=Object.create(scope.window.RoleBlenderScene.prototype),axes={x:[1,0],y:[0,1]};
 Object.assign(scene,{dead:false,element:{isConnected:true,dataset:{}},clock:0,lastTick:0,
  map:{npc:[0,0],axes},hero:{},status:{},npcTurnAt:0,npcDirection:0,
  npcSprite:{paint(){}},place(){},paint(){},finish(){this.done=true;this.job=null;}});
 scene.job={...RoleMotion.plan([0,0],[6,0],[6,1],axes,0,'point'),start:0};
 return {scene,document,setNow:value=>now=value};
}
test('low refresh rates preserve elapsed movement time and arrival',()=>{
 const fast=fixture().scene,slow=fixture().scene;
 for(let t=20;t<=2000;t+=20)fast.tick(t);
 for(let t=400;t<=2000;t+=400)slow.tick(t);
 assert.equal(slow.clock,2000);assert.deepEqual(slow.position,fast.position);
 const end=slow.job.duration+1;slow.tick(end);assert.equal(slow.done,true);
});
test('hidden time is excluded when visibility returns',()=>{
 const f=fixture();f.scene.tick(100);f.document.hidden=true;f.setNow(100);f.scene.resetTick();
 f.scene.tick(5000);assert.equal(f.scene.clock,100);
 f.document.hidden=false;f.setNow(10000);f.scene.resetTick();f.scene.tick(10100);
 assert.equal(f.scene.clock,200);
});
