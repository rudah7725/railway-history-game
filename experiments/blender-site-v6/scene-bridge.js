/* Blender render layer; the original WorkerModel remains the story authority. */
window.BlenderScene=class {
 constructor(stage){
  this.stage=stage;this.map=window.BlenderPositions;this.place='start';this.position=this.map.points.start.slice();this.epoch=0;this.raf=null;this.travelJob=null;this.reduced=false;this.scene=-1;this.motion='idle';this.actionStamp='';this.motionStart=0;this.lastFrame='';this.direction=0;this.targetDirection=0;this.lastTurn=0;this.depthData=window.BlenderDepth;
  this.layer=document.createElement('div');this.layer.className='blender-layer';this.layer.innerHTML='<img class="blender-background" alt="Blender로 만든 가상의 철도 공사 현장" src="expanded-scene/backgrounds/arrival.webp"><div class="blender-dusk"></div><div class="blender-warning">! 작업 중단</div><div class="blender-brace">╳ 보강 완료</div><div class="blender-person npc foreman"><img src="sprites/idle/000.webp" alt="감독"><span></span></div><div class="blender-person npc peer"><img src="sprites/idle/000.webp" alt="동료"><span></span></div><div class="blender-person hero"><img src="sprites/idle/000.webp" alt="톰"><span>톰 (나)</span></div>';
  stage.prepend(this.layer);this.hero=this.layer.querySelector('.hero');this.body=this.hero.querySelector('img');this.hero.dataset.direction='0';this.bg=this.layer.querySelector('.blender-background');this.sprite=new MotionSprite(this.hero,this.body).useWorker();this.body.src='../../assets/tripo-worker-v1/sprites/preview-idle.webp';this.sprite.preload(0);
  this.layer.style.setProperty('--sprite-anchor',this.depthData.spriteAnchorY+'%');
  Object.entries(this.map.pins).forEach(([id,p],i)=>{const marker=document.createElement('span');marker.className='scene-marker';marker.dataset.place=id;marker.textContent=String(i+1);marker.setAttribute('aria-hidden','true');this.placeElement(marker,p);this.layer.append(marker);});
  for(const entry of this.depthData.occluders){const image=document.createElement('img');image.className='blender-occluder';image.dataset.occluder=entry.id;image.src=`occlusion/${entry.id}.webp`;image.alt='';image.setAttribute('aria-hidden','true');image.style.zIndex=SceneSpatial.depth([0,entry.depth]);this.layer.append(image);}
  this.trainMask=document.createElement('img');this.trainMask.className='blender-occluder train-occluder';this.trainMask.alt='';this.trainMask.src='occlusion/train/000.webp';this.trainMask.setAttribute('aria-hidden','true');this.trainMask.hidden=true;this.layer.append(this.trainMask);
  this.props={};for(const [name,file,depth] of [['stock','stock-full',BlenderRepairProps.stockDepth],['delivered','delivered',BlenderRepairProps.deliveredDepth],['brace','brace',BlenderRepairProps.braceDepth]]){const img=document.createElement('img');img.className='blender-occluder';img.src=`repair-props/${file}.webp`;img.alt='';img.dataset.prop=name;img.style.zIndex=SceneSpatial.depth([0,depth]);img.hidden=name!=='stock';this.layer.append(img);this.props[name]=img;}
  this.layer.querySelectorAll('.blender-person').forEach(el=>el.style.width=BlenderRepairProps.actorWidth+'%');
  this.preloads=[];for(let d=0;d<8;d++)this.sprite.preload(d);
  this.control=document.createElement('div');this.control.className='travel-control';this.control.hidden=true;this.control.innerHTML='<span role="status">선택한 곳으로 이동 중</span><button type="button" class="btn btn-ghost">이동 건너뛰기</button>';stage.after(this.control);this.control.querySelector('button').onclick=()=>this.finishTravel();
  this.placeElement(this.hero,this.position);this.placeElement(this.layer.querySelector('.foreman'),this.npcPoint(this.map.points.foreman));this.placeElement(this.layer.querySelector('.peer'),this.npcPoint(this.map.points.peer));
  this.tick=this.tick.bind(this);this.raf=requestAnimationFrame(this.tick);
 }
 npcPoint(p){return SceneSpatial.npcPoint(p);}
 placeElement(el,p){el.style.left=p[0]+'%';el.style.top=p[1]+'%';if(el.classList.contains('blender-person'))el.style.zIndex=SceneSpatial.depth(p);}
 at(id){return this.place===id&&!this.travelJob;}
 setReduced(value){this.reduced=value;if(value)this.finishTravel();}
 travel(id,done,kind='walk'){
  if(this.reduced){this.setPlace(id);done?.();return;}
  this.motion=kind==='carry'?'carry':'walk';this.motionStart=performance.now();
  const points=[this.position.slice(),this.map.corridors[this.place]||this.position.slice(),this.map.corridors[id],this.map.points[id]];
  this.travelJob={...SceneMotion.plan(points,this.depthData.axes,kind),id,done,start:performance.now()};this.control.hidden=false;this.control.querySelector('button').hidden=kind==='carry';
 }
 finishTravel(){const job=this.travelJob;if(!job)return;if(job.kind==='carry')this.lastCarry=SceneMotion.sample(job,job.duration);this.travelJob=null;this.setPlace(job.id);this.motion='idle';this.control.hidden=true;job.done?.();}
 actionMilliseconds(fallback){return this.travelJob?Math.max(fallback,this.travelJob.duration+60):fallback;}
 paintProps(){if(!this.state)return;const p=SceneMotion.props(this.state,this.lastCarry);const src=`repair-props/stock-${p.stock===3?'full':'used'}.webp`;if(this.props.stock.getAttribute('src')!==src)this.props.stock.src=src;this.props.delivered.hidden=!p.delivered;this.props.brace.hidden=!p.braced;this.layer.dataset.stockCount=p.stock;this.layer.dataset.delivered=p.delivered;this.layer.dataset.braced=p.braced;}
 setPlace(id){if(!this.map.points[id])return;this.place=id;this.position=this.map.points[id].slice();this.placeElement(this.hero,this.position);this.facePlace(id);}
 facePlace(id){const target=['peer','foreman'].includes(id)?this.npcPoint(this.map.points[id]):this.depthData.lookAt?.[id];if(target)this.faceVector(target[0]-this.position[0],target[1]-this.position[1]);}
 faceVector(dx,dy){this.targetDirection=SceneSpatial.direction(dx,dy,this.depthData.axes,this.targetDirection);if(this.reduced)this.direction=this.targetDirection;}
 pose(mode){this.motion=mode;this.motionStart=performance.now();}
 update(s,reduce){
  this.state=s;if(s.pendingTask!=='timber')this.lastCarry=null;this.setReduced(reduce);this.paintProps();
  if(this.scene!==s.scene){this.scene=s.scene;this.sceneStart=performance.now();if(s.scene===0)this.bg.src='expanded-scene/backgrounds/arrival.webp';}
  this.layer.dataset.scene=s.scene;this.layer.classList.toggle('braced',s.stance==='collective'&&(s.job!=='tunnel'||s.repair?.installed));this.layer.classList.toggle('danger',s.scene===1&&s.stance!=='leave'&&!(s.stance==='collective'&&(s.job!=='tunnel'||s.repair?.installed)));this.layer.classList.toggle('departed',s.stance==='leave');
  const peer=this.layer.querySelector('.peer');this.placeElement(peer,this.npcPoint(s.repair?.help?this.map.points.tunnel:this.map.points.peer));
  peer.querySelector('span').textContent=s.repair?.help?'동료 / 함께 보강':s.scene===1?(s.stance==='leave'?'동료 / 잘 가게':s.stance==='collective'?'동료 / 함께 확인':'동료 / 잠깐!'):'동료';
  this.layer.querySelector('.foreman span').textContent=s.scene===1?(s.stance==='collective'?'감독 / 보강부터':s.stance==='leave'?'감독 / 다른 조로':'감독 / 일정이 급해'):'감독';
  const hazard=this.layer.querySelector('.blender-warning'),brace=this.layer.querySelector('.blender-brace');const p=this.map.pins[s.job||'tunnel'];this.placeElement(hazard,[p[0],p[1]+5]);this.placeElement(brace,[p[0]+12,p[1]-4]);hazard.textContent=s.stance==='endure'?'! 위험 남음':s.repair&&!s.repair.installed?'! 보강 준비 / 중단':'! 작업 중단';
  const stamp=[s.scene,s.phase,s.pendingTask,s.history.length].join(':');
  if(stamp!==this.actionStamp){this.actionStamp=stamp;
   if(s.phase==='animating'){
    if(s.pendingTask==='timber'){this.travel('tunnel',null,'carry');}
    else if(s.pendingTask==='help'){this.setPlace('peer');this.pose('talk');}
    else if(s.pendingTask==='install'){this.setPlace('tunnel');this.pose('work');}
    else if(s.scene===0){this.setPlace(s.job);this.pose('work');}
    else if(s.scene===1&&s.stance==='collective'){this.setPlace('foreman');this.pose('talk');}
    else if(s.stance==='leave'||s.scene===2){this.travel(s.future==='settle'?'foreman':s.future==='mutual_aid'?'peer':'gate',null);}
    else this.pose('work');
   }else if(!this.travelJob)this.pose(s.fatigue==='많이 지침'?'rest':'idle');
  }
 }
 tick(now){
  if(!this.layer.isConnected)return;
  let visual=null;
  if(this.travelJob){const j=this.travelJob;visual=SceneMotion.sample(j,now-j.start);this.position=visual.point;if(visual.phase==='move')this.faceVector(...visual.vector);if(j.kind==='carry')this.lastCarry=visual;this.placeElement(this.hero,this.position);this.control.querySelector('span').textContent=visual.phase==='pickup'?'목재를 들어 올리는 중':visual.phase==='lower'?'목재를 내려놓는 중':j.kind==='carry'?'목재를 터널로 운반 중':'선택한 곳으로 이동 중';if(visual.done)this.finishTravel();}
  if(this.reduced)this.direction=this.targetDirection;
  else if(this.direction===this.targetDirection)this.lastTurn=now;
  else if(now-this.lastTurn>=80){this.direction=SceneSpatial.turnStep(this.direction,this.targetDirection);this.lastTurn=now;}
  this.hero.dataset.direction=String(this.direction);
  const counts={idle:16,walk:32,talk:24,work:16,carry:48,rest:24,point:24},durations={walk:1200,talk:1800,work:1800,carry:7200,rest:2500,point:1800,idle:2880};const mode=this.reduced?'idle':this.motion,n=counts[mode],elapsed=now-this.motionStart;
  let frame=Math.floor(elapsed/durations[mode]*n)%n;if(['talk','point','rest'].includes(mode))frame=Math.min(n-1,Math.floor(elapsed/durations[mode]*n));if(this.reduced)frame=0;
  if(mode==='walk'&&visual)frame=Math.floor((visual.distance%1.6)/1.6*32);
  if(mode==='carry'&&visual)frame=Math.min(47,Math.floor((visual.phase==='pickup'?visual.u*.25:visual.phase==='lower'?.8+visual.u*.2:.25+(visual.distance%2)/2*.55)*47));
  if(!this.sprite.paint(mode,frame,this.direction,now,this.reduced)){
  const path=mode==='walk'?`sprites-walk/${this.direction}/${String(frame).padStart(3,'0')}.webp`:`sprites-directions/${this.direction}/${mode}/${String(frame).padStart(3,'0')}.webp`;if(path!==this.lastFrame){this.body.src=path;this.lastFrame=path;}}
  this.paintProps();
  for(const id of ['foreman','peer']){const npc=this.layer.querySelector('.'+id),p=[parseFloat(npc.style.left),parseFloat(npc.style.top)];const dir=SceneSpatial.direction(this.position[0]-p[0],this.position[1]-p[1],this.depthData.axes,0);const img=npc.querySelector('img'),src=`sprites-directions/${dir}/idle/000.webp`;if(img.getAttribute('src')!==src)img.src=src;}
  if(this.scene===2){const f=this.reduced?59:Math.min(59,Math.floor((now-this.sceneStart)/5000*60));const path=`expanded-scene/backgrounds/completed/${String(f).padStart(3,'0')}.webp`;if(this.bg.getAttribute('src')!==path)this.bg.src=path;this.trainMask.hidden=false;const mask=`occlusion/train/${String(f).padStart(3,'0')}.webp`;if(this.trainMask.getAttribute('src')!==mask)this.trainMask.src=mask;}else this.trainMask.hidden=true;
  this.raf=requestAnimationFrame(this.tick);
 }
 settle(){if(this.travelJob)this.finishTravel();this.pose('idle');}
 dispose(){cancelAnimationFrame(this.raf);this.travelJob=null;this.sprite.dispose();this.control.remove();this.layer.remove();}
};
