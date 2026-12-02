const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
function setup(worker,scriptURL='http://localhost/js/motion-sprite.js'){
 const urls=[],draws=[];
 const context={clearRect(){},drawImage(...args){draws.push(args);}};
 const canvas=()=>({width:0,height:0,hidden:false,setAttribute(){},getContext:()=>context});
 class Image{constructor(){this.complete=true;this.naturalWidth=2048;}set src(value){this.url=value;urls.push(value);}}
 const scope={URL,Image,window:{},document:{currentScript:{src:scriptURL},createElement:canvas}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/motion-sprite.js'),'utf8'),scope);
 const sprite=new scope.window.MotionSprite({insertBefore(){}},{complete:true,naturalWidth:256});
 if(worker)sprite.useWorker();
 return {sprite,urls,draws};
}
test('worker uses full atlas rows including carry frame 47',()=>{
 const {sprite,urls,draws}=setup(true);
 assert.equal(sprite.paint('carry',47,7,1000,true),true);
 assert.match(urls.at(-1),/tripo-worker-v1\/sprites\/7-carry.webp$/);
 assert.deepEqual(draws.at(-1).slice(1,5),[1792,1280,256,256]);
 sprite.paint('walk',31,2,1100,true);
 assert.match(urls.at(-1),/2-walk.webp$/);
 assert.deepEqual(draws.at(-1).slice(1,5),[1792,768,256,256]);
});
test('other roles retain existing walk files and unsupported action fallback',()=>{
 const {sprite,urls,draws}=setup(false);
 sprite.paint('walk',31,2,1000,true);
 assert.match(urls.at(-1),/sprites-walk\/2\/031.webp$/);
 assert.deepEqual(draws.at(-1).slice(1,5),[0,0,256,256]);
 assert.equal(sprite.paint('carry',1,0,1100,true),false);
});
test('worker preload covers all seven actions',()=>{
 const {sprite,urls}=setup(true);sprite.preload(5);
 assert.equal(urls.length,7);
 for(const mode of ['walk','idle','talk','point','rest','work','carry'])assert(urls.some(u=>u.endsWith('5-'+mode+'.webp')));
});
test('all six costumes use their own full walking atlas under a nested project path',()=>{
 for(const role of ['driver','manager','factory','farmer','coach','shop']){
  const {sprite,urls,draws}=setup(false,'http://localhost/projects/railway/js/motion-sprite.js');sprite.useRole(role);
  sprite.paint('walk',31,7,1000,true);
  assert.equal(urls.at(-1),'http://localhost/projects/railway/assets/cast-mixamo-v1/'+role+'/7-walk.webp');
  assert.deepEqual(draws.at(-1).slice(1,5),[1792,768,256,256]);
 }
});
test('disposing a costume releases its cached atlas and NPC preload can request idle only',()=>{
 const {sprite,urls}=setup(false);sprite.useRole('driver');sprite.paint('idle',0,0,0,true);
 sprite.dispose();sprite.paint('idle',0,0,1,true);assert.equal(urls.length,2);
 const worker=setup(true);worker.sprite.preload(4,['idle']);assert.equal(worker.urls.length,1);assert.match(worker.urls[0],/4-idle.webp$/);
});
