/* Shared state for the five branching roles; no DOM or random outcomes. */
(function(root){
'use strict';
function create(roleId){return {roleId,sceneIndex:0,flags:{},history:[],chosen:null,phase:'explore',observations:[]};}
function matches(flags,condition){
 if(!condition)return true;
 if(condition.in)return condition.in.includes(flags[condition.flag]);
 if(condition.notIn)return !condition.notIn.includes(flags[condition.flag]);
 return false;
}
function observe(s,d,id){
 if(s.phase!=='explore')return false;
 const note=d.scenes[s.sceneIndex]?.observations?.find(x=>x.id===id);
 if(!note)return false;
 if(!s.observations.some(x=>x.scene===s.sceneIndex&&x.id===id))s.observations.push({scene:s.sceneIndex,...note});
 return true;
}
function choose(s,d,id){
 if(s.phase!=='explore')return false;
 const scene=d.scenes[s.sceneIndex],choice=scene?.choices.find(c=>c.id===id);
 if(!choice||!matches(s.flags,choice.showIf)||!matches(s.flags,choice.enableIf))return false;
 Object.assign(s.flags,choice.set);s.chosen=choice;s.history.push({scene,choice});s.phase='aftermath';return true;
}
function next(s,d){
 if(s.phase!=='aftermath')return false;
 if(s.sceneIndex===d.scenes.length-1){s.phase='ending';return 'ending';}
 s.sceneIndex++;s.chosen=null;s.phase='explore';return 'scene';
}
function report(s,d,reflection=''){
 return ['Railway: 7가지 관점',d.character,'가상 시나리오 / 역사 자료 검증 전',
 ...s.history.map(h=>h.scene.title+'\n선택: '+h.choice.label+'\n결과: '+h.choice.result+'\n기회: '+h.choice.gains.join(' / ')+'\n부담: '+h.choice.burdens.join(' / ')),
 '살펴본 내용',...s.observations.map(n=>`${n.scene+1}장 / ${n.title}: ${n.text}`),'내 생각',reflection].join('\n\n');
}
const api={create,matches,observe,choose,next,report};
if(typeof module!=='undefined')module.exports=api;else root.BranchModel=api;
})(typeof window==='undefined'?globalThis:window);
