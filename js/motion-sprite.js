/* Shared Blender pose atlas renderer. Keep the previous decoded pose while loading. */
(function(){
const root=new URL('../assets/motion-v2/',document.currentScript.src),game=new URL('../',document.currentScript.src),cache=new Map();
const counts={walk:32,idle:16,talk:24,point:24,rest:24};
const workerRoot=new URL('../assets/tripo-worker-v1/sprites/',document.currentScript.src);
const workerCounts={...counts,work:16,carry:48};
function load(src){if(!cache.has(src)){const img=new Image();img.src=src;cache.set(src,img);}return cache.get(src);}
class MotionSprite{
 useWorker(){this.worker=true;return this;}
 useRole(role){if(!['driver','manager','factory','farmer','coach','shop'].includes(role))throw new Error('Unknown actor role: '+role);this.role=role;this.roleRoot=new URL('assets/cast-mixamo-v1/'+role+'/',game);return this;}
 dispose(){const prefix=this.roleRoot?.href||(this.worker?workerRoot.href:null);if(prefix)for(const src of cache.keys())if(src.startsWith(prefix))cache.delete(src);}
 constructor(parent,original){this.original=original;this.canvas=document.createElement('canvas');this.canvas.width=this.canvas.height=256;this.canvas.className='motion-body';this.canvas.setAttribute('aria-hidden','true');this.canvas.hidden=true;parent.insertBefore(this.canvas,original);this.ctx=this.canvas.getContext('2d');this.previous=document.createElement('canvas');this.previous.width=this.previous.height=256;this.previousCtx=this.previous.getContext('2d');this.mode=null;}
 paint(mode,frame,direction,now,reduced=false){
  const available=this.worker?workerCounts:counts;
  if(!available[mode]){this.canvas.hidden=true;this.original.hidden=false;this.mode=null;return false;}
  const n=available[mode];frame=Math.max(0,Math.min(n-1,frame));
  const atlas=this.worker||this.role||mode!=='walk';
  const src=this.role?new URL(direction+'-'+mode+'.webp',this.roleRoot).href:this.worker?new URL(direction+'-'+mode+'.webp',workerRoot).href:mode==='walk'?new URL(`experiments/blender-site-v6/sprites-walk/${direction}/${String(frame).padStart(3,'0')}.webp`,game).href:new URL(direction+'-'+mode+'.webp',root).href,img=load(src);
  if(!img.complete||!img.naturalWidth)return true;
  frame=Math.max(0,Math.min(n-1,frame));
  if(this.mode!==mode){this.previousCtx.clearRect(0,0,256,256);if(!this.canvas.hidden)this.previousCtx.drawImage(this.canvas,0,0);else if(this.original.complete&&this.original.naturalWidth)this.previousCtx.drawImage(this.original,0,0,256,256);this.transition=now;this.mode=mode;}
  this.canvas.hidden=false;this.original.hidden=true;const blend=reduced?1:Math.min(1,(now-this.transition)/120);
  this.ctx.clearRect(0,0,256,256);this.ctx.globalAlpha=blend;this.ctx.drawImage(img,atlas?(frame%8)*256:0,atlas?Math.floor(frame/8)*256:0,256,256,0,0,256,256);
  if(blend<1){this.ctx.globalAlpha=1-blend;this.ctx.drawImage(this.previous,0,0);}this.ctx.globalAlpha=1;
  return true;
 }
 preload(direction,modes){if(this.worker||this.role){for(const mode of modes||Object.keys(this.worker?workerCounts:counts))load(new URL(direction+'-'+mode+'.webp',this.roleRoot||workerRoot).href);return;}for(const mode of ['idle','talk','point','rest'])load(new URL(direction+'-'+mode+'.webp',root).href);for(let frame=0;frame<32;frame++)load(new URL(`experiments/blender-site-v6/sprites-walk/${direction}/${String(frame).padStart(3,'0')}.webp`,game).href);}
}
window.MotionSprite=MotionSprite;
})();
