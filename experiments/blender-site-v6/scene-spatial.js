(function(root){
 'use strict';
 function direction(dx,dy,axes,fallback=0){
  if(Math.hypot(dx,dy)<.03)return fallback;
  const a=axes.x[0],b=axes.y[0],c=axes.x[1],d=axes.y[1],det=a*d-b*c;
  if(Math.abs(det)<1e-9)return fallback;
  const x=(d*dx-b*dy)/det,y=(-c*dx+a*dy)/det;
  return (Math.round(Math.atan2(y,x)/(Math.PI/4))+8)%8;
 }
 function depth(point){return 100+Math.round(point[1]*10);}
 function npcPoint(point){return [point[0]-2.8,point[1]-1.6];}
 // Advance through adjacent views on the shortest arc, including the 7/0 seam.
 function turnStep(current,target){
  const delta=(target-current+8)%8;
  return delta===0?current:(current+(delta<=4?1:-1)+8)%8;
 }
 const api={direction,depth,npcPoint,turnStep};
 if(typeof module!=='undefined')module.exports=api;else root.SceneSpatial=api;
})(typeof window==='undefined'?globalThis:window);
