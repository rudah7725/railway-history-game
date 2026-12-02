/* 기존 시작/역할 화면에 연결되는 SVG 현장 체험. 외부 자산 및 API 없음. */
(function(){
'use strict';
const M=window.WorkerModel;
let notes=[];let bridge=null,traveling=false;
let host,D,back,s,selected=null,timer=null,epoch=0,reduce=false,player=[85,465];
const sites={foreman:{name:'감독',n:'①',x:17,y:66,kind:'talk'},peer:{name:'동료',n:'②',x:43,y:67,kind:'talk'},tunnel:{name:'터널 입구',n:'③',x:82,y:43,kind:'look'},embankment:{name:'제방',n:'④',x:61,y:57,kind:'look'},mason:{name:'석공 작업대',n:'⑤',x:30,y:44,kind:'look'},lodging:{name:'숙소',n:'⑥',x:10,y:35,kind:'look'},tools:{name:'도구',n:'⑦',x:54,y:86,kind:'look'},gate:{name:'출입길',n:'⑧',x:88,y:88,kind:'look'}};
const walk={foreman:[220,350],peer:[395,355],tunnel:[770,305],embankment:[595,350],mason:[305,300],lodging:[120,285],tools:[505,475],gate:[875,475]};
Object.entries(window.BlenderPositions.pins).forEach(([id,p])=>{sites[id].x=p[0];sites[id].y=p[1];});
function e(tag,attrs={},children=[]){const n=document.createElement(tag);Object.entries(attrs).forEach(([k,v])=>{if(k==='text')n.textContent=v;else if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else if(v!==false&&v!=null)n.setAttribute(k,v===true?'':v);});[].concat(children).forEach(c=>{if(c!=null)n.append(typeof c==='string'?document.createTextNode(c):c);});return n;}
function button(label,fn,attrs={}){return e('button',{type:'button',class:'btn btn-ghost',onclick:fn,...attrs},label);}
function q(sel){return host.querySelector(sel);}
function art(){return `<svg class="site-art" viewBox="0 0 1000 580" role="img" aria-label="공사 현장"><title>공사 현장</title>
<defs>
 <pattern id="papergrain" width="13" height="13" patternUnits="userSpaceOnUse"><path d="M2 4h2M9 10h1" stroke="#756343" opacity=".12"/></pattern>
 <pattern id="sleepers" width="35" height="22" patternUnits="userSpaceOnUse"><path d="M8 0v22" stroke="#786348" stroke-width="10"/></pattern>
 <symbol id="person" viewBox="-24 -72 48 76"><path d="M-8-19L-13 0M8-19L13 0" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><path d="M-12-45L-15-23H15L12-45Z" fill="currentColor"/><path class="arm" d="M-12-42L-25-24M12-42L25-24" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><circle cy="-57" r="10" fill="#d4b58b" stroke="#40382e" stroke-width="2"/><path d="M-13-62H13L8-70H-8Z" fill="#40382e"/></symbol>
</defs>
<rect class="sky" width="1000" height="580" fill="#e9dfc4"/>
<circle class="sun" cx="720" cy="80" r="32" fill="#c99848"/>
<path d="M0 190Q160 45 345 185Q500 52 655 155Q865 15 1000 160V400H0Z" fill="#b5b398"/>
<path d="M0 235Q165 138 345 230Q530 130 730 205Q910 120 1000 193V430H0Z" fill="#95987d"/>
<path d="M0 310Q330 220 630 280L1000 230V580H0Z" fill="#c7b38c"/>
<path d="M0 530Q240 390 500 470T1000 470" stroke="#e4cf9f" stroke-width="60" fill="none"/>
<g stroke="#655a42" stroke-width="3"><path d="M15 170v100m-10-45 10-20 23 5M950 120v130m-20-60 20-25 28 9"/><path d="M5 172l10-45 30 50ZM917 147l32-65 40 72Z" fill="#69795f"/></g>
<g data-place="lodging"><path d="M42 200H175V280H42Z" fill="#b4966c" stroke="#554937" stroke-width="3"/><path d="M30 201L105 153 189 201Z" fill="#6e6553" stroke="#554937" stroke-width="3"/><path d="M95 231h30v49M52 216h25v22M140 216h23v22" fill="#514a3a"/><path d="M50 249h37m45 0h35" stroke="#8c7354" stroke-width="3"/></g>
<g data-place="mason"><path d="M220 288h136v-35H220Z" fill="#b1ac95" stroke="#514c42" stroke-width="3"/><path d="M235 260v26m39-26v26m38-26v26M225 275h125" stroke="#777260"/><path class="scaffold" d="M230 245V175M340 245V175M218 185H351M230 200L340 240" stroke="#65513b" stroke-width="7" fill="none"/><path d="M240 243h42l-8-27h-27Z" fill="#9f9e8d" stroke="#514c42" stroke-width="2"/></g>
<g data-place="embankment"><path d="M470 345L564 251 675 259 727 345Z" fill="#a78d65" stroke="#6f5d45" stroke-width="3"/><path d="M515 327L585 264" stroke="#d8c598" stroke-width="18"/><g class="cart"><path d="M560 282h58l-10 25h-38Z" fill="#785e3e" stroke="#433c31" stroke-width="3"/><circle cx="575" cy="310" r="9" fill="#403c32"/><circle cx="606" cy="310" r="9" fill="#403c32"/><path d="M615 286l25-9" stroke="#433c31" stroke-width="4"/></g></g>
<g data-place="tunnel"><path d="M720 315V225a100 100 0 0 1 200 0v90Z" fill="#989681" stroke="#514b3c" stroke-width="4"/><path d="M750 315v-85a70 70 0 0 1 140 0v85Z" fill="#353c35"/><path class="prop" d="M767 310V220H873V310" stroke="#a58756" stroke-width="10" fill="none"/><path d="M725 220h24m142 0h24m-177-31 20 13m132-13-20 13m-83-46 8 19m40-20-5 20" stroke="#514b3c" stroke-width="3"/></g>
<g stroke="#dbc181" stroke-width="9" fill="none"><path class="repair repair-tunnel" d="M768 310L870 224"/><path class="repair repair-embankment" d="M515 325L586 264"/><path class="repair repair-mason" d="M230 240L340 200"/></g>
<g class="railway"><path d="M-10 398H1010" stroke="#847458" stroke-width="38"/><rect x="0" y="386" width="1000" height="24" fill="url(#sleepers)"/><path d="M0 389H1000M0 407H1000" stroke="#41453e" stroke-width="4"/></g>
<path class="unfinished" d="M495 381H1000V416H495" fill="#c7b38c"/><path class="unfinished" d="M535 420l120 18m-85-10 120 18" stroke="#524e41" stroke-width="5"/>
<g class="train" transform="translate(-250 384)"><g fill="#354c43" stroke="#293b34" stroke-width="3"><path d="M0-18h170v-45h-51v-29H77v50H0Z"/><path d="M6-65h65v42H6Z"/><path d="M15-67v-25h19v25Z"/><path d="M180-60h95v44h-95Z" fill="#897146"/><path d="M192-50h20v19h-20Zm33 0h20v19h-20Z" fill="#e9dbad"/></g><path d="M89-80h18v25H89Z" fill="#e9dbad"/><g fill="#373c37" stroke="#b7a47b" stroke-width="3"><circle cx="24" cy="-9" r="14"/><circle cx="69" cy="-9" r="14"/><circle cx="125" cy="-9" r="17"/><circle cx="197" cy="-9" r="12"/><circle cx="258" cy="-9" r="12"/></g><path d="M24-9h102" stroke="#b7a47b" stroke-width="4"/><g class="steam" fill="#f5ecd6" opacity=".7"><circle cx="17" cy="-110" r="13"/><circle cx="-7" cy="-127" r="19"/><circle cx="-40" cy="-138" r="24"/></g></g>
<g class="repair-timber-stock" fill="#b18a52" stroke="#5f4930" stroke-width="3"><path d="M470 510h100v12H470zM480 525h100v12H480z"/></g>
<g class="repair-timber-delivered" fill="#b18a52" stroke="#5f4930" stroke-width="3"><path d="M700 335h95v12h-95zM710 350h95v12h-95z"/></g>
<g class="tools-art" stroke="#564936" stroke-width="5"><path d="M490 492l35-61m-21 9 35 19M537 486v-43"/><path d="M528 483h20l-3 14h-14Z" fill="#6d7167"/></g>
<g class="gate-art" stroke="#6d5941" stroke-width="5"><path d="M919 455v-75m-24 20h48m-24-20 20 14"/><path d="M900 415h45"/></g>
<g id="foreman-figure" style="color:#4e4940" transform="translate(170 350)"><use href="#person" x="-24" y="-72" width="48" height="76"/><path d="M21-35h16v24H21Z" fill="#ddd0af" stroke="#574a37"/><text class="reaction" y="-90" text-anchor="middle">…</text></g>
<g id="peer-figure" style="color:#7d593a" transform="translate(430 350)"><use href="#person" x="-24" y="-72" width="48" height="76"/><path class="wave" d="M12-40L27-66" stroke="#7d593a" stroke-width="7"/><text class="reaction" y="-90" text-anchor="middle">…</text></g>
<g id="player" style="transform:translate(85px,465px);color:#355c57"><ellipse cy="5" rx="23" ry="6" fill="#504d3c" opacity=".25"/><g class="body"><path class="carried-timber" d="M-65-45h130v14H-65Z" fill="#bd955a" stroke="#60482c" stroke-width="3"/><use href="#person" x="-24" y="-72" width="48" height="76"/><path class="pick" d="M15-30L37-62m-15 0 23 7" stroke="#5c4c32" stroke-width="4"/><path class="bag" d="M-25-28h17v20h-17Z" fill="#a57642" stroke="#443e30" stroke-width="2"/></g><text y="27" text-anchor="middle" font-size="16" fill="#294d49" font-weight="bold">톰 (나)</text></g>
<g class="hazard-mark"><path d="M660 166l-19 34h38Z" fill="#a64e32"/><text x="660" y="194" fill="#fff3d7" text-anchor="middle" font-size="25">!</text></g>
<rect width="1000" height="580" fill="url(#papergrain)" pointer-events="none"/>
</svg>`;}
function start(container,data,onBack){bridge?.dispose();bridge=null;traveling=false;epoch++;clearTimeout(timer);host=container;D=data;back=onBack;s=M.create();notes=[];selected=null;player=[85,465];reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;host.dataset.screen='worker';
 const stage=e('div',{class:'stage',id:'world'});stage.innerHTML=art();SceneArt.decorate(stage.querySelector("svg"),"worker");stage.querySelector('svg').setAttribute('aria-label','숙소, 작업장, 사람들과 철길이 있는 공사 현장');stage.querySelector('title').textContent='톰이 일하는 가상의 철도 공사장';
 stage.querySelector('svg').setAttribute('aria-hidden','true');
 stage.append(e('div',{class:'hotspots','role':'group','aria-label':'현장의 사람과 장소'},Object.entries(sites).map(([id,t])=>button(`${t.n} ${t.name}`,()=>open(id),{class:'pin','data-target':id,style:`left:${t.x}%;top:${t.y}%`,'aria-label':`${t.name} ${t.kind==='talk'?'대화':'살펴보기'}`}))));
 const shell=e('section',{class:'world-shell'},[
 e('header',{class:'world-header'},[e('div',{},[e('p',{class:'eyebrow',text:'Railway: 7가지 관점 / 노동자의 기록'}),e('h2',{id:'chapter'})]),e('div',{class:'world-controls'},[e('label',{class:'motion-label'},[e('input',{type:'checkbox',id:'reduce-motion',onchange:ev=>{reduce=ev.target.checked;updateMotion();if(s.phase==='animating')finishAnimation();}}),' 동작 줄이기']),button('역할 선택',()=>{epoch++;clearTimeout(timer);bridge?.dispose();traveling=false;s=M.create();back();},{'data-action':'roles'})])]),
 e('ol',{class:'chapter-line'},D.scenes.map((sc,i)=>e('li',{'data-step':i,text:`0${i+1} ${sc.title}`}))),
 e('nav',{id:'wayfinding',class:'wayfinding','aria-label':'다음 행동 안내'}),
 e('div',{class:'goal-bar'},[e('strong',{text:'지금 할 일'}),e('span',{id:'objective'})]),
 e('div',{class:'world-layout'},[e('div',{class:'stage-column'},[e('div',{class:'scene-meta'},[e('span',{id:'clock'}),e('span',{text:'가상 시나리오 / 탐색 중 시간은 흐르지 않습니다'})]),stage,e('div',{class:'legend',text:'사람, 장소를 선택하면 이동합니다. 하단에서 관찰, 대화, 행동을 진행하세요.'}),e('div',{id:'state-strip',class:'state-strip','aria-live':'polite'})]),e('aside',{class:'interaction-panel','aria-label':'관찰과 행동'},[e('div',{id:'dialog','aria-live':'polite'}),e('div',{id:'animation-controls'},[button('애니메이션 건너뛰기',finishAnimation,{'data-action':'skip',class:'btn btn-primary'})])])]),
 e('details',{class:'fieldnotes'},[e('summary',{text:'내 관찰 수첩'}),e('div',{id:'notebook'})]),evidencePanel(),research(),e('p',{class:'fiction-note',text:'인물, 대사, 사건과 선택 결과는 비교 체험을 위한 가상 설정입니다. 실제 역사에서 같은 결과가 보장되었다는 뜻은 아닙니다.'})]);
 host.replaceChildren(shell);bridge=new BlenderScene(stage);q('#reduce-motion').checked=reduce;update();intro();q('#chapter').setAttribute('tabindex','-1');q('#chapter').focus({preventScroll:true});window.scrollTo(0,0);
}
function evidencePanel(){const d=D.evidence;return e('details',{class:'evidence-panel'},[e('summary',{text:'근거 보기 / '+d.status}),e('p',{text:d.claim}),e('p',{text:d.limitation}),e('p',{text:'조사할 질문: '+d.question}),e('p',{text:'확인한 사료: 아직 없음. 분류 기준: 사료로 확인 / 연구에 근거한 해석 / 게임용 가정.'})]);}
function taskActive(){return s.scene===1&&s.repair&&!s.repair.verified;}
function taskGoal(){const r=s.repair;if(r.installed)return '터널 입구에서 바뀐 현장을 확인하세요.';return '터널 관찰 / 도구에서 목재 운반 / 동료에게 도움 요청을 마친 뒤 터널에서 보강하세요. 준비 순서는 자유입니다.';}
function taskPanel(id){const r=s.repair,box=q('#dialog');box.append(e('h3',{text:'현장 과제 / 터널 보강'}),e('p',{text:'굴착은 멈춰 있습니다. 준비 행동은 피로를 추가하지 않습니다.'}),e('ul',{class:'task-checklist'},[[s.seen[1].includes('tunnel'),'흔들리는 지지대 관찰'],[r.timber,'목재를 터널 입구로 운반'],[r.help,'동료의 도움 확보'],[r.installed,'보강 작업'],[r.verified,'변화 확인']].map(([done,t])=>e('li',{text:(done?'✓ 완료 / ':'○ 남음 / ')+t}))));
 const ids=id==='tools'?['timber']:id==='peer'?['help']:id==='tunnel'?[r.installed?'verify':'install']:[];
 ids.forEach(key=>{box.append(button(D.repairTask[key].label,()=>taskAct(key),{class:'btn btn-primary','data-task':key,disabled:!M.taskAllowed(s,key)}));});
 if(id==='tunnel'&&!r.installed&&!M.taskAllowed(s,'install'))box.append(e('p',{text:'먼저 목재 운반과 동료 도움 요청을 마쳐 주세요.'}));
 if(!ids.length)box.append(e('p',{text:taskGoal()}));
}
function taskAct(id){if(traveling||!M.taskChoose(s,id))return;player=id==='help'?walk.peer:walk.tunnel;update();SceneArt.speaker(host,'worker','톰 (나)','행동');q('#dialog').replaceChildren(e('h3',{text:D.repairTask[id].label}),e('p',{text:'현장의 변화를 살펴보세요.'}));const token=epoch;timer=setTimeout(()=>{if(token===epoch)finishAnimation();},reduce?0:bridge.actionMilliseconds(id==='timber'?0:2200));}
function research(){return e('details',{class:'research'},[e('summary',{text:'자료 안내 / 무엇을 더 확인해야 할까요?'}),e('p',{text:'역사 자료 조사 전의 초안입니다. 실제 사료로 확인한 출처는 아직 없습니다. 대사는 창작이며 역사적 인용문이 아닙니다.'}),...D.scenes.map(sc=>e('div',{},[e('h3',{text:sc.title}),e('ul',{},sc.researchNotes.map(t=>e('li',{text:t}))),e('p',{text:`확인한 출처: ${sc.sources.length?'자료 데이터 참조':'아직 없음'}`} )])),e('ul',{},D.researchNotes.map(t=>e('li',{text:t}))) ]);}
function updateMotion(){bridge?.setReduced(reduce);q('.world-shell')?.classList.toggle('reduced',reduce);}
function update(){
 bridge?.update(s,reduce);
 const sc=D.scenes[s.scene],world=q('#world');q('#chapter').textContent=sc.title;q('#clock').textContent=sc.time;
 q('#objective').textContent=s.phase==='animating'?'선택한 행동을 하고 있습니다. 기다리거나 애니메이션을 건너뛰세요.':s.phase==='aftermath'?'변화한 현장을 확인하고 다음으로 이동하세요.':taskActive()?taskGoal():sc.goal;
 q('.world-shell').dataset.phase=s.phase;
 host.querySelectorAll('[data-step]').forEach(n=>{n.classList.toggle('current',Number(n.dataset.step)===s.scene);n.setAttribute('aria-current',Number(n.dataset.step)===s.scene?'step':'false');});
 world.dataset.work=s.job||'';world.className='stage'+(s.scene===1?' evening':'')+(s.scene===2?' completed':'')+(s.scene===1&&s.stance!=='collective'?' danger':'')+(s.stance==='collective'&&(s.job!=='tunnel'||s.repair?.installed)?' braced':'')+(s.stance==='leave'?' departed':'')+(s.phase==='animating'?' moving':'');
 q('#player').classList.toggle('working',s.phase==='animating'&&((s.scene===0)||(s.scene===1&&['endure','ground'].includes(s.stance))));
 world.classList.toggle('repair-active',!!taskActive());
 world.classList.toggle('repair-carrying',s.pendingTask==='timber');
 world.classList.toggle('repair-delivered',!!s.repair?.timber);
 world.classList.toggle('repair-help',!!s.repair?.help);
 world.classList.toggle('repair-installing',s.pendingTask==='install');
 q('#player').classList.toggle('weary',s.fatigue==='많이 지침');
 q('#player').style.transform=`translate(${player[0]}px,${player[1]}px)`;
 q('[data-target=peer]').style.left=sites.peer.x+'%';
 q('#peer-figure').setAttribute('transform',s.scene===1&&s.repair?.help?'translate(825 330)':s.scene===1&&s.stance==='collective'?'translate(265 350)':'translate(430 350)');
 q('#foreman-figure .reaction').textContent=s.scene===1?(s.stance==='collective'?'보강부터':s.stance==='leave'?'다른 조로':s.stance==='endure'?'작업 재개':'일정이 급해'):s.scene===2?'모집 소식':'일을 찾나?';
 q('#peer-figure .reaction').textContent=s.scene===1?(s.stance==='collective'?'함께 확인':s.stance==='leave'?'잘 가게':s.stance==='ground'?'아래서 보세':'잠깐!'):s.scene===2?(s.support?'소식을 나누세':'이야기 좀 할까?'):'처음 왔나?';
 const job=s.future?D.futures[s.future].job:s.stance==='leave'?'현장을 떠남':s.job?D.jobs[s.job].name:'일자리 찾는 중';
 q('#state-strip').replaceChildren(...[job,s.fatigue,s.support?'연락할 동료가 있음':'아직 동료와 낯섦'].map(t=>e('span',{text:t})));
 q('#notebook').replaceChildren(...notes.map(n=>e('article',{class:'note-entry'},[e('strong',{text:`${n.scene+1}장 / ${n.kind==='talk'?'대화':n.kind==='action'?'행동':'관찰'} / ${sites[n.id].name}`}),e('p',{text:n.text})])));
 if(!q('#notebook').children.length)q('#notebook').textContent='아직 살펴본 곳이 없습니다. 순서는 자유롭게 정하세요.';
 host.querySelectorAll('.pin').forEach(n=>{n.disabled=s.phase!=='explore';n.classList.toggle('selected',n.dataset.target===selected);n.setAttribute('aria-pressed',String(n.dataset.target===selected));n.classList.toggle('visited',s.seen[s.scene].includes(n.dataset.target)||s.talked[s.scene].includes(n.dataset.target));});
 host.querySelectorAll('.scene-marker').forEach(n=>n.classList.toggle('selected',n.dataset.place===selected));
 q('#animation-controls').hidden=s.phase!=='animating';
 const routes=taskActive()?[['tunnel','터널 관찰, 보강 확인'],['tools','목재 가져오기'],['peer','동료 도움 요청']]:s.scene===0?[['foreman','일자리 설명 듣기'],['tunnel','터널 살펴보기'],['embankment','제방 살펴보기'],['mason','석공 작업대 살펴보기']]:s.scene===1?[[s.job,'문제가 생긴 곳'],['foreman','보강 요구하기'],['tools','작업 이어가기'],['gate','떠날 길 살펴보기']]:[['foreman','보수 일 알아보기'],['peer','동료와 구직 상담'],['gate','다른 길 알아보기']];
 q('#wayfinding').replaceChildren(e('span',{text:'어디로 갈까요?'}),...routes.map(([id,label])=>button(label,()=>{open(id);q('#dialog').scrollIntoView({block:'nearest',behavior:'instant'});},{disabled:s.phase!=='explore'})));updateMotion();
}
function intro(){SceneArt.speaker(host,'worker','톰 (나)','현장 탐색');q('#dialog').replaceChildren(e('p',{class:'panel-kicker',text:'현장 탐색'}),e('h3',{text:s.scene===0?'어디부터 가 볼까?':s.scene===1?'일손이 멈췄다':'같은 자리, 다른 풍경'}),e('p',{text:s.scene===0?'감독에게 말을 걸거나 작업장을 먼저 살펴보세요. 모든 곳을 들를 필요는 없습니다.':s.scene===1?D.jobs[s.job].problem:s.stance==='leave'?'일을 떠난 뒤, 짐을 정리하러 공사장 입구에 잠시 돌아왔다. 철길은 그사이 완성되었다.':'선로가 이어지고 열차가 지나간다. 하지만 공사 계약은 끝나간다.'}),e('p',{class:'next-hint',text:s.scene===0?'③④⑤ 작업장을 클릭하면 일을 시작할 수 있습니다.':s.scene===1?'① 감독: 개선 요구 / ⑦ 도구: 계속 일하기 / ⑧ 출입길: 떠나기':'① 감독: 보수 일 / ② 동료: 함께 구직 / ⑧ 출입길: 이동'}));}
function open(id){if(s.phase!=='explore'||traveling)return;
 if(!bridge.at(id)&&!reduce){traveling=true;const token=epoch;q('.world-shell').classList.add('scene-traveling');host.querySelectorAll('.pin,#wayfinding button,#dialog button').forEach(b=>b.disabled=true);bridge.travel(id,()=>{if(token!==epoch)return;traveling=false;q('.world-shell').classList.remove('scene-traveling');open(id);});return;}
 bridge.setPlace(id);
selected=id;player=id==='peer'&&s.scene===1&&s.repair?.help?[780,350]:walk[id];if(sites[id].kind==='look'){M.observe(s,id);WorkerRecord.add(notes,s.scene,'look',id,observation(id));}update();panel(id,false);q('.interaction-panel').scrollIntoView({block:'nearest',behavior:'instant'});}
function dialogue(id){if(taskActive())return id==='foreman'?'굴착은 멈춰 두겠네. 목재와 도울 사람을 준비하고 현장을 다시 확인하게.':s.repair.help?'준비됐네. 터널 입구에서 함께 보강하세.':'도움이 필요하면 요청하게. 목재를 먼저 가져와도 좋네.';return D.dialogue(s,id);}
function observation(id){if(taskActive()&&id==='tunnel'&&!s.repair.installed)return '흔들리는 지지대를 확인했다. 굴착을 멈추고 보강 준비를 하고 있다.';if(taskActive()&&id==='tools')return s.repair.timber?'준비한 목재는 터널 입구에 있다.':'터널 입구로 옮길 목재가 준비되어 있다.';if(taskActive()&&id==='tunnel'&&s.repair.installed)return '지지대가 추가됐다. 굴착은 아직 멈춘 상태다. 바뀐 현장을 확인하자.';return D.observation(s,id);}
function panel(id,spoken){SceneArt.speaker(host,id==='foreman'?'foreman':id==='peer'?'peer':'worker',id==='foreman'?'현장 감독':id==='peer'?'동료 노동자':'톰 (나)',spoken?'대화':sites[id].kind==='talk'?'대화 준비':'관찰');const box=q('#dialog'),t=sites[id];box.replaceChildren(e('p',{class:'panel-kicker',text:t.kind==='talk'?'대화':'관찰'}),e('h3',{text:`${t.n} ${t.name}`}),e('p',{text:t.kind==='talk'?(spoken?dialogue(id):'말을 걸어 현장 이야기를 들어보세요.'):observation(id)}));
 if(t.kind==='talk')box.append(button(spoken?'다시 이야기 듣기':'말 걸기',()=>{if(!M.talk(s,id))return;bridge?.pose('talk');WorkerRecord.add(notes,s.scene,'talk',id,dialogue(id));update();panel(id,true);},{'data-talk':id}));
 box.append(evidencePanel());
 if(taskActive()){taskPanel(id);return;}
 if(s.scene===0&&D.jobs[id])offer(id,`이곳에서 일 시작 / ${D.jobs[id].name}`,D.jobs[id]);
 if(s.scene===1){if(id==='foreman'){offer('collective',s.support?'동료와 함께 보강을 요구한다':'문제를 알리고 보강을 요구한다',D.responses.collective);if(s.seen[1].includes(s.job))box.append(e('p',{class:'evidence',text:`게임 속 관찰: ${D.jobs[s.job].evidence}`}));}if(id==='tools'||id===s.job)offer('endure',D.responses.endure.label,D.responses.endure);if(id==='gate'||id==='lodging')offer('leave',D.responses.leave.label,D.responses.leave);if(id==='peer'&&s.job==='mason')offer('ground',D.responses.ground.label,D.responses.ground);}
 if(s.scene===2){if(id==='foreman')offer('settle',D.futures.settle.label,D.futures.settle,s.stance==='leave'?'최근 작업을 확인할 수 없어 감독이 소개하지 못합니다. 출입길에서 다른 모집을 알아볼 수 있습니다.':!s.talked[2].includes('foreman')?'먼저 감독에게 말을 걸어 소개받을 수 있는지 확인하세요.':null);if(id==='peer')offer('mutual_aid',D.futures.mutual_aid.label,D.futures.mutual_aid,!s.talked[2].includes('peer')?'먼저 말을 걸어 연락을 이어 갈지 이야기하세요.':null);if(id==='gate'||id==='tools')offer('follow',D.futures.follow.label,D.futures.follow);if(id==='gate'||id==='lodging')offer('home',D.futures.home.label,D.futures.home);}
}
function offer(id,label,data,locked){q('#dialog').append(e('div',{class:'action-offer'},[e('p',{class:'panel-kicker',text:'행동 / 선택하면 한 가지를 골라 보세요'}),e('p',{class:'tradeoff gain',text:`얻는 것: ${data.gain}`}),e('p',{class:'tradeoff cost',text:`감수할 것: ${data.burden}`}),button(label,()=>act(id),{class:'btn btn-primary','data-choice':id,disabled:!!locked}),locked?e('p',{class:'lock-reason',text:locked}):null]));}
function act(id){if(traveling||!M.choose(s,id))return;SceneArt.speaker(host,'worker','톰 (나)','행동');selected=null;player=s.scene===0?walk[id]:s.scene===1?(id==='collective'?walk.foreman:id==='leave'?walk.gate:id==='ground'?walk.mason:walk[s.job]):id==='settle'?walk.foreman:id==='mutual_aid'?walk.peer:walk.gate;
 update();q('#dialog').replaceChildren(e('p',{class:'panel-kicker',text:'행동 중'}),e('h3',{text:s.scene===0?'첫 작업을 시작한다':s.scene===1?'결정이 현장을 바꾼다':'다음 길을 향해'}),e('p',{text:'현장의 위치와 사람들의 반응을 살펴보세요.'}));const token=epoch;timer=setTimeout(()=>{if(token===epoch)finishAnimation();},reduce?0:bridge.actionMilliseconds(2400));}
function finishAnimation(){if(s.phase!=='animating')return;bridge?.settle();const task=s.pendingTask;if(!M.finish(s))return;
 if(task)WorkerRecord.add(notes,s.scene,'action','tunnel',D.repairTask[task].result);
 if(taskActive()){clearTimeout(timer);update();panel(task==='help'?'peer':task?'tunnel':'foreman',false);if(task)q('#dialog').prepend(e('p',{class:'task-result',role:'status',text:D.repairTask[task].result}));return;}SceneArt.speaker(host,'worker','톰 (나)','행동 이후');clearTimeout(timer);update();const last=s.history[s.history.length-1],data=s.scene===0?D.jobs[last.id]:s.scene===1?D.responses[last.id]:D.futures[last.id];q('#dialog').replaceChildren(e('p',{class:'panel-kicker',text:'현장의 변화'}),e('h3',{text:s.scene===0?'첫날의 일이 끝났다':s.scene===1?'이 선택 뒤에 남은 것':'다음 생계를 향해'}),e('p',{text:data.result}),s.scene===1&&s.stance==='collective'?e('p',{text:D.jobs[s.job].repair}):'',e('p',{class:'tradeoff gain',text:`얻는 것: ${data.gain}`}),e('p',{class:'tradeoff cost',text:`감수할 것: ${data.burden}`}),button(s.scene===2?'내가 걸어온 길 보기':'시간을 보내고 다음 장면으로',advance,{class:'btn btn-primary','data-action':'next'}));}
function advance(){if(!M.next(s))return;selected=null;if(s.phase==='ending'){ending();return;}player=s.scene===1?walk[s.job]:s.stance==='leave'?walk.gate:[400,475];update();intro();q('#chapter').focus({preventScroll:true});}
function portrait(after){return `<svg viewBox="0 0 260 150" role="img" aria-label="${after?'공사 이후 톰':'처음 도착한 톰'}"><rect width="260" height="150" fill="#e5d9be"/><path d="M0 132H260M0 141H260" stroke="#8c7856" stroke-width="3" ${after?'':'stroke-dasharray="12 12"'}/><g transform="translate(125 127)">${SceneArt.character('worker')}</g>${after&&s.support?'<g transform="translate(205 127) scale(.8)">'+SceneArt.character('peer')+'</g>':''}${after&&s.fatigue==='많이 지침'?'<text x="12" y="25" fill="#873e28" font-size="14">지친 몸</text>':''}</svg>`;}
function reflectionPanel(){
 const field=e('textarea',{id:'reflection',rows:'4',maxlength:'3000',placeholder:'예: 일을 계속하는 대신 무엇을 포기했나? 다른 선택을 했다면 무엇이 달랐을까?'});
 const status=e('p',{role:'status',class:'download-status'});
 return e('section',{class:'reflection-panel'},[e('h3',{text:'내 선택을 돌아보기'}),e('label',{for:'reflection',text:'톰에게 철도는 어떤 기회와 부담이었나요? (선택 사항)'}),field,e('p',{class:'fiction-note',text:'작성 내용은 전송되지 않습니다. 새로고침하거나 다시 시작하면 사라지므로 필요하면 기록을 내려받으세요.'}),button('체험 기록 내려받기 (.txt)',()=>{
 const blob=new Blob(['\ufeff'+WorkerRecord.report(s,D,notes,field.value)],{type:'text/plain;charset=utf-8'});
 const url=URL.createObjectURL(blob);const link=e('a',{href:url,download:'철도-나의-체험-기록.txt'});document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='기록 파일 다운로드를 요청했습니다. 브라우저의 다운로드 목록을 확인하세요.';
 },{class:'btn btn-primary'}),status]);
}
function ending(){bridge?.dispose();bridge=null;epoch++;clearTimeout(timer);host.dataset.screen='result';const before=e('div',{class:'compare-card'});before.innerHTML=portrait(false);before.append(e('h3',{text:'처음 / 낯선 현장'}),e('p',{text:'일자리 없음 / 일을 시작하기 전 / 아는 동료 없음'}));const after=e('div',{class:'compare-card'});after.innerHTML=portrait(true);after.append(e('h3',{text:'마지막 / 완성된 철길'}),e('p',{text:`${D.futures[s.future].job} / ${s.fatigue} / ${s.support?'연락할 동료가 있음':'다음 관계를 찾아야 함'}`}));host.replaceChildren(e('section',{class:'screen world-ending'},[e('p',{class:'eyebrow',text:'톰의 기록 / 가상 시나리오'}),e('h2',{text:'철길이 남았다. 내 삶에는 무엇이 남았을까?'}),e('div',{class:'comparison'},[before,after]),e('ol',{class:'journey'},s.history.map(h=>{let d=h.scene===0?D.jobs[h.id]:h.scene===1?D.responses[h.id]:D.futures[h.id];return e('li',{},[e('strong',{text:`${D.scenes[h.scene].title} / ${d.name||d.label}`}),e('p',{text:d.result}),e('p',{class:'tradeoff gain',text:`얻는 것: ${d.gain}`}),e('p',{class:'tradeoff cost',text:`감수할 것: ${d.burden}`})]);})),e('p',{class:'ending-question',text:D.ending.question}),e('p',{text:'누가 더 옳았는지 점수를 매기지 않습니다. 공사가 끝났다는 사실과 노동자의 생계가 안정되었다는 것은 같은 일이 아닙니다.'}),s.repair?.verified?e('p',{class:'task-result',text:'현장 과제 완료 / 목재를 옮기고 동료와 보강한 뒤 변화를 확인했습니다. 위험이 모두 해소되거나 채용이 보장된 것은 아닙니다.'}):null,evidencePanel(),reflectionPanel(),e('div',{class:'actions'},[button('다시 시작하기',()=>start(host,D,back),{class:'btn btn-primary','data-action':'restart'}),button('역할 선택으로',()=>{s=M.create();back();},{'data-action':'roles'})]),research()]));window.scrollTo(0,0);const heading=q('h2');heading.tabIndex=-1;heading.focus({preventScroll:true});}
window.WorkerGame={start};
})();
