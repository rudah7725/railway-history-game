/* Role-specific Blender costumes on the shared Mixamo walking skeleton. */
(function(){
'use strict';
const root=new URL('../',document.currentScript.src);
const asset=p=>new URL(p,root).href;
const base='experiments/blender-site-v6/';
const names={manager:'모건',factory:'테일러',farmer:'리',coach:'파커',shop:'그린',driver:'엘리스'};
class RoleBlenderScene{
 constructor(container,role,chapter=0){
  this.role=role;this.map=window.RoleBlenderPositions[role];this.position=this.map.start.slice();this.direction=0;this.targetDirection=0;this.lastTurn=0;this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;this.dead=false;this.job=null;this.chapter=-1;
  this.element=document.createElement('div');this.element.className='role-blender';this.element.dataset.role=role;
  this.element.innerHTML='<div class="rb-stage"><img class="rb-background" alt=""><div class="rb-atmosphere"></div><div class="rb-actor rb-npc"><img alt="현장의 대화 상대"><span>대화 상대</span></div><div class="rb-actor rb-hero"><img alt=""><span></span></div><div class="rb-markers" aria-hidden="true"></div></div><div class="rb-controls"><label><input type="checkbox"> 동작 줄이기</label><span role="status">현장을 살펴보세요</span><button class="btn btn-ghost" type="button" hidden>동작 건너뛰기</button></div>';
  container.append(this.element);this.stage=this.element.querySelector('.rb-stage');this.hero=this.element.querySelector('.rb-hero');this.img=this.hero.querySelector('img');this.img.alt=names[role];this.hero.querySelector('span').textContent=names[role]+' (나)';this.bg=this.element.querySelector('.rb-background');this.status=this.element.querySelector('[role=status]');this.skip=this.element.querySelector('button');this.check=this.element.querySelector('input');this.check.checked=this.reduced;this.element.classList.toggle('rb-reduced',this.reduced);
  this.check.onchange=()=>this.setReduced(this.check.checked);this.skip.onclick=()=>this.finish();
  const npc=this.element.querySelector('.rb-npc');this.place(npc,this.map.npc);npc.querySelector('img').src=asset('assets/tripo-worker-v1/sprites/preview-idle.webp');
  for(const [i,key] of ['left','right'].entries()){const n=document.createElement('span');n.className='rb-marker';n.textContent=String(i+1);this.place(n,[this.map[key][0]-4,this.map[key][1]+1]);this.element.querySelector('.rb-markers').append(n);}
  this.place(this.hero,this.position);this.setScene(chapter);this.img.src=asset('assets/cast-mixamo-v1/'+role+'/idle.webp');this.sprite=new MotionSprite(this.hero,this.img).useRole(role);this.sprite.preload(0);this.paint('idle',0);this.npcSprite=new MotionSprite(npc,npc.querySelector('img')).useWorker();this.npcSprite.preload(4,['idle']);this.npcDirection=4;this.npcTurnAt=0;this.clock=0;this.lastTick=performance.now();this.tick=this.tick.bind(this);this.raf=requestAnimationFrame(this.tick);
  this.visibilityHandler=this.resetTick.bind(this);document.addEventListener('visibilitychange',this.visibilityHandler);
 }
 resetTick(){this.lastTick=performance.now();}
 place(el,p){el.style.left=p[0]+'%';el.style.top=p[1]+'%';}
 setScene(chapter){if(this.chapter===chapter)return;this.chapter=chapter;this.element.dataset.chapter=chapter;this.bg.src=asset('assets/blender-roles/'+this.role+'/'+chapter+'.webp');this.bg.alt=names[this.role]+'의 Blender 가상 현장 / '+(chapter+1)+'장';this.element.classList.toggle('rb-fog',this.role==='driver'&&chapter===1);}
 setRunning(value){if(this.running===value)return;this.running=value;this.refreshRunning();}
 refreshRunning(){clearInterval(this.runningTimer);if(this.running&&!this.reduced&&!this.dead){let frame=0;this.runningTimer=setInterval(()=>{if(document.hidden)return;this.bg.src=asset('assets/blender-roles/driver/run-'+String(frame++%12).padStart(2,'0')+'.webp');},150);}else if(this.role==='driver')this.bg.src=asset('assets/blender-roles/driver/'+this.chapter+'.webp');}
 setReduced(value){const changed=this.reduced!==value;this.reduced=value;this.check.checked=value;this.element.classList.toggle('rb-reduced',value);if(value)this.finish();if(changed)this.refreshRunning();}
 paint(mode,frame){const dir=this.direction;
  if(this.sprite?.paint(mode,frame,dir,this.clock||0,this.reduced)){this.element.dataset.motion=mode;this.hero.dataset.direction=dir;return;}
  const path=mode==='walk'?base+`sprites-walk/${dir}/${String(frame).padStart(3,'0')}.webp`:base+`sprites-directions/${dir}/idle/000.webp`;
  if(path!==this.last){this.img.src=asset(path);this.last=path;}this.element.dataset.motion=mode;this.hero.dataset.direction=dir;
 }
 play(target,mode='point',done){
  if(this.dead||this.job)return false;
  const end=(this.map[target]||this.map.center).slice();
  const look=mode==='talk'?this.map.npc:[end[0]+this.map.axes.y[0],end[1]+this.map.axes.y[1]];
  this.job={...RoleMotion.plan(this.position,end,look,this.map.axes,this.direction,mode),done,start:this.clock};
  this.sprite.preload(this.job.facing);this.sprite.preload(this.job.finalDirection);
  this.element.dataset.busy='true';this.status.textContent='선택한 곳으로 이동하고 있습니다';this.skip.hidden=false;
  if(this.reduced){this.finish();return true;}return true;
 }
 finish(){
  const j=this.job;if(!j)return;this.job=null;this.position=j.to.slice();this.place(this.hero,this.position);this.direction=j.finalDirection;this.paint('idle',0);this.element.dataset.busy='false';this.skip.hidden=true;this.status.textContent='도착했습니다 / 내용을 확인하세요';if(!this.dead)j.done?.();
 }
 tick(now){
  if(this.dead||!this.element.isConnected){this.dispose();return;}
  // Movement is sampled analytically, so dropped frames must not slow the trip.
  const dt=Math.max(0,now-this.lastTick);this.lastTick=now;
  if(!document.hidden){
   this.clock+=dt;
   if(this.job){const v=RoleMotion.sample(this.job,this.clock-this.job.start);this.position=v.point;this.direction=v.direction;this.place(this.hero,this.position);this.element.dataset.phase=v.phase;
    this.paint(v.mode,v.frame);
    this.status.textContent=v.phase==='turn'||v.phase==='align'?'몸의 방향을 돌리는 중':v.phase==='walk'?'선택한 곳으로 걷는 중':v.phase==='gesture'?(this.job.mode==='talk'?'이야기를 나누는 중':this.job.mode==='rest'?'잠시 쉬는 중':'현장을 살피는 중'):'동작을 마무리하는 중';
    if(v.done)this.finish();
   }else this.paint('idle',this.reduced?0:Math.floor(this.clock/625)%16);
   const npcDir=SceneSpatial.direction(this.position[0]-this.map.npc[0],this.position[1]-this.map.npc[1],this.map.axes,4);
   if(this.clock-this.npcTurnAt>=100){this.npcDirection=SceneSpatial.turnStep(this.npcDirection,npcDir);this.npcTurnAt=this.clock;}
   this.npcSprite.paint('idle',this.reduced?0:Math.floor((this.clock+750)/625)%16,this.npcDirection,this.clock,this.reduced);
  }
  if(!this.dead)this.raf=requestAnimationFrame(this.tick);
 }
 dispose(){if(this.dead)return;this.dead=true;clearInterval(this.runningTimer);cancelAnimationFrame(this.raf);document.removeEventListener('visibilitychange',this.visibilityHandler);this.job=null;this.sprite?.dispose();this.npcSprite?.dispose();this.element.remove();}
}
window.RoleBlenderScene=RoleBlenderScene;
})();
