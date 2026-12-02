(function(root){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function worldLength(a,b,axes){const dx=b[0]-a[0],dy=b[1]-a[1],det=axes.x[0]*axes.y[1]-axes.y[0]*axes.x[1];return Math.hypot((axes.y[1]*dx-axes.y[0]*dy)/det,(-axes.x[1]*dx+axes.x[0]*dy)/det);}
function plan(points,axes,kind='walk'){
 const lengths=points.slice(1).map((p,i)=>worldLength(points[i],p,axes)),total=lengths.reduce((a,b)=>a+b,0);
 const speed=kind==='carry'?.85:1.65,ramp=Math.min(.18,total/speed),moveMs=(total/speed+ramp)*1000;
 const pickupMs=kind==='carry'?1600:0,dropMs=kind==='carry'?1400:0;
 return {points,lengths,total,speed,ramp,moveMs,pickupMs,dropMs,duration:pickupMs+moveMs+dropMs,kind};
}
function sample(job,elapsed){
 elapsed=clamp(elapsed,0,job.duration);let phase='move',u=0,distance=0;
 if(elapsed<job.pickupMs){phase='pickup';u=elapsed/job.pickupMs;}
 else if(elapsed>=job.pickupMs+job.moveMs){phase=job.kind==='carry'?'lower':'done';distance=job.total;u=job.dropMs?(elapsed-job.pickupMs-job.moveMs)/job.dropMs:1;}
 else{
  const t=(elapsed-job.pickupMs)/1000,T=job.moveMs/1000,a=job.ramp,v=job.speed;
  distance=t<a?.5*v*t*t/a:t>T-a?job.total-.5*v*(T-t)**2/a:v*(t-a/2);
 }
 distance=clamp(distance,0,job.total);let remaining=distance,k=0;
 while(k<job.lengths.length-1&&remaining>job.lengths[k])remaining-=job.lengths[k++];
 const a=job.points[k],b=job.points[k+1],f=job.lengths[k]>1e-8?clamp(remaining/job.lengths[k],0,1):1;
 return {phase,u,distance,done:elapsed>=job.duration,point:[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],vector:[b[0]-a[0],b[1]-a[1]]};
}
function props(state,visual){
 const r=state.repair,pending=state.phase==='animating'&&state.pendingTask==='timber';
 const picked=pending&&visual&&(visual.phase!=='pickup'||visual.u>=.48);
 const lowered=pending&&visual&&visual.phase==='lower'&&visual.u>=.70;
 return {stock:r?.timber||picked?2:3,delivered:!r?.installed&&(r?.timber||lowered)?1:0,braced:!!r?.installed};
}
const api={worldLength,plan,sample,props};if(typeof module!=='undefined')module.exports=api;else root.SceneMotion=api;
})(typeof window==='undefined'?globalThis:window);
