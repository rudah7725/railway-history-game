(function(root){
'use strict';
const spatial=typeof module!=='undefined'?require('../experiments/blender-site-v6/scene-spatial.js'):root.SceneSpatial;
const motion=typeof module!=='undefined'?require('../experiments/blender-site-v6/scene-motion.js'):root.SceneMotion;
const durations={talk:2200,point:2100,rest:2800};
function turnCount(a,b){const d=(b-a+8)%8;return Math.min(d,8-d);}
function turn(a,b,t){const steps=Math.floor(Math.max(0,t)/100);for(let i=0;i<steps&&a!==b;i++)a=spatial.turnStep(a,b);return a;}
function plan(from,to,look,axes,direction,mode='point'){
 const walk=motion.plan([from.slice(),to.slice()],axes);
 const facing=walk.total>.001?spatial.direction(to[0]-from[0],to[1]-from[1],axes,direction):direction;
 const finalDirection=spatial.direction(look[0]-to[0],look[1]-to[1],axes,facing);
 const turnMs=turnCount(direction,facing)*100,alignMs=turnCount(facing,finalDirection)*100;
 const moveMs=walk.total>.001?walk.duration:0,actionMs=durations[mode]||2100;
 return {from:from.slice(),to:to.slice(),walk,direction,facing,finalDirection,turnMs,moveMs,alignMs,actionMs,mode,duration:turnMs+moveMs+alignMs+actionMs+160};
}
function sample(j,t){
 t=Math.max(0,t);let phase='turn',point=j.from.slice(),direction=turn(j.direction,j.facing,t),mode='idle',frame=0,distance=0;
 if(t>=j.turnMs&&t<j.turnMs+j.moveMs){phase='walk';const v=motion.sample(j.walk,t-j.turnMs);point=v.point;distance=v.distance;direction=j.facing;mode='walk';frame=Math.floor((distance%1.6)/1.6*32);}
 else if(t>=j.turnMs+j.moveMs){point=j.to.slice();distance=j.walk.total;const local=t-j.turnMs-j.moveMs;
  if(local<j.alignMs){phase='align';direction=turn(j.facing,j.finalDirection,local);}
  else{direction=j.finalDirection;const action=local-j.alignMs;if(action<j.actionMs){phase='gesture';mode=j.mode;frame=Math.min(23,Math.floor(action/j.actionMs*24));}else phase='settle';}
 }
 return {phase,point,direction,mode,frame,distance,done:t>=j.duration};
}
const api={plan,sample,turnCount};if(typeof module!=='undefined')module.exports=api;else root.RoleMotion=api;
})(typeof window==='undefined'?globalThis:window);
