/* Original SVG artwork. Reference images inform palette and depth, not copied assets. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const palettes = {
    worker: ['#386d66', '#234c48', '#745039', '#e6cda4'],
    peer: ['#ac7040', '#78472e', '#67513b', '#f0d9b2'],
    foreman: ['#655342', '#3b3631', '#403b34', '#ede0be'],
    driver: ['#345668', '#203849', '#233b4a', '#eddbb6'],
    fireman: ['#8a6548', '#584538', '#493d34', '#d9c6a1'],
    chief: ['#43505b', '#28313c', '#263440', '#ecdbbc']
  };
  function character(kind = 'worker') {
    const [coat, dark, cap, shirt] = palettes[kind] || palettes.worker;
    const uniform = kind === 'driver' || kind === 'chief';
    return `<g class="illustrated-person" stroke-linejoin="round" stroke-linecap="round">
      <ellipse cx="1" cy="2" rx="24" ry="6" fill="#292c27" opacity=".22"/>
      <g class="person-leg leg-left"><path d="M-16-37L-17-8H-4L0-37Z" fill="#3c4541" stroke="#28322f" stroke-width="2"/><path d="M-17-11h13l2 12h-25q-2-7 10-12" fill="#302f2b"/><path d="M-24-1h20" stroke="#8a7b60" stroke-width="2"/></g>
      <g class="person-leg leg-right"><path d="M0-37L5-8h13l-2-29Z" fill="#48534c" stroke="#28322f" stroke-width="2"/><path d="M5-11h13l9 10q1 3-22 2Z" fill="#302f2b"/><path d="M9-1h15" stroke="#8a7b60" stroke-width="2"/></g>
      <g class="person-torso">
        <path d="M-13-77Q0-84 13-77L22-37Q0-29-22-37Z" fill="${coat}" stroke="${dark}" stroke-width="2"/>
        <path d="M-9-78L0-42 10-78Z" fill="${shirt}"/>
        <path d="M-14-78l-7 11 13 5 8 25-3-38M13-78l7 11-13 5-7 25 3-38" fill="${dark}"/>
        <path d="M-17-52h9v9h-9M9-52h9v9H9" fill="none" stroke="#e1c894" stroke-opacity=".55" stroke-width="1.5"/>
        <path d="M-20-38Q0-32 20-38" stroke="#242f2b" stroke-width="4"/><rect x="-3" y="-40" width="6" height="6" rx="1" fill="#c49a51"/>
        <g class="person-arm arm-left"><path d="M-16-73Q-25-71-26-59L-31-43l8 4 12-29" fill="${coat}" stroke="${dark}" stroke-width="2"/><path d="M-31-45l9 4-3 8q-9 1-8-6Z" fill="#d8a579" stroke="#8d654d" stroke-width="1.2"/><path d="M-31-45l9 4" stroke="${shirt}" stroke-width="4"/></g>
        <g class="person-arm arm-right"><path d="M16-73q10 2 10 14l7 16-8 4-13-29" fill="${coat}" stroke="${dark}" stroke-width="2"/><path d="M25-42l8-3 3 8q-1 7-8 5Z" fill="#d8a579" stroke="#8d654d" stroke-width="1.2"/><path d="M25-42l8-3" stroke="${shirt}" stroke-width="4"/></g>
        <path d="M-5-85h10v10l-5 8-5-8Z" fill="#c78e64"/><path d="M-10-78l6-4 4 12-7-2Zm20 0-6-4-4 12 7-2Z" fill="${shirt}"/>
        ${uniform ? '<path d="M-3-70h6l3 14-6 6-6-6Z" fill="#b15e38"/><path d="M9-60h9" stroke="#c8a450" stroke-width="3"/>' : '<path d="M-6-76l12 0-7 10-7-5Z" fill="#a94e31"/>'}
        <g class="person-head"><ellipse cx="-16" cy="-96" rx="4" ry="6" fill="#c78e64"/><ellipse cx="16" cy="-96" rx="4" ry="6" fill="#c78e64"/>
        <path d="M-15-106Q-13-118 4-116q15 1 12 19l-3 12q-11 10-24 0Z" fill="#e3b58b" stroke="#986e50" stroke-width="1.5"/>
        <path d="M9-111q9 7 3 24l-5 5q12-1 10-19Z" fill="#ca9167"/><path d="M-13-103l7-2m12 0 7 2" stroke="#634a36" stroke-width="2"/>
        <ellipse cx="-8" cy="-100" rx="1.5" ry="2" fill="#343b35"/><ellipse cx="8" cy="-100" rx="1.5" ry="2" fill="#343b35"/>
        <path d="M1-99l-2 7h4" fill="none" stroke="#b27b56" stroke-width="1.4"/><path class="person-mouth" d="M-4-87q4 2 8-1" fill="none" stroke="#83513a" stroke-width="1.5"/>
        <path d="M-17-105l-1-7q16-15 34-1l2 8Z" fill="${cap}" stroke="${dark}" stroke-width="2"/>
        <path d="M-17-106q17-5 36 1l7 5q-23 5-43-1Z" fill="${dark}"/>
        <path d="M-13-112q13-5 23-1" fill="none" stroke="#dac196" stroke-opacity=".35" stroke-width="2"/>
        ${uniform ? '<path d="M-15-105q15-4 29 0" stroke="#be9548" stroke-width="3"/><circle cy="-110" r="3" fill="#dbb75d"/>' : ''}</g>
      </g>
    </g>`;
  }
  function node(markup) {
    const holder = document.createElementNS(NS, 'svg');
    holder.innerHTML = markup;
    return holder.firstElementChild;
  }
  function factories() {
    let buildings = '';
    [[25,172,90,68],[120,160,110,80],[335,170,110,60],[450,152,70,78]].forEach(([x,y,w,h],i)=>{
      buildings += `<g><path d="M${x} ${y}h${w}v${h}H${x}Z" fill="${i%2?'#9c7356':'#b18561'}"/><path d="M${x-4} ${y}l${w/2+4}-22 ${w/2+4} 22Z" fill="#655f4d"/>`;
      for(let row=0;row<3;row++)for(let col=0;col<4;col++)buildings+=`<path d="M${x+10+col*20} ${y+12+row*17}h9v11h-9Z" fill="#e1c89a" opacity=".65"/>`;
      buildings += '</g>';
    });
    return `<g class="factoryscape" opacity=".48">${buildings}<path d="M74 178L77 67h13l4 111M195 168l3-116h15l4 116M375 170l4-88h12l4 88" fill="#8c664f"/><path d="M74 69h19M196 54h20M377 84h17" stroke="#635447" stroke-width="6"/><g class="ambient-smoke" fill="#ded8bc"><ellipse cx="83" cy="53" rx="15" ry="13"/><ellipse cx="105" cy="40" rx="24" ry="17"/><ellipse cx="139" cy="29" rx="29" ry="17"/><ellipse cx="203" cy="39" rx="14" ry="13"/><ellipse cx="231" cy="28" rx="25" ry="16"/></g></g>`;
  }
  function decorate(svg, role) {
    const defs=svg.querySelector('defs');
    defs.insertAdjacentHTML('beforeend', `<linearGradient id="art-sky" x2="0" y2="1"><stop stop-color="#aabdb2"/><stop offset="1" stop-color="#f4dfb0"/></linearGradient><linearGradient id="art-dusk" x2="0" y2="1"><stop stop-color="#9d9b96"/><stop offset="1" stop-color="#e3b47f"/></linearGradient><linearGradient id="art-metal" x2="0" y2="1"><stop stop-color="#73988a"/><stop offset=".25" stop-color="#365c53"/><stop offset="1" stop-color="#1e3734"/></linearGradient><pattern id="art-brick" width="32" height="16" patternUnits="userSpaceOnUse"><path d="M0 0h32M0 8h32M16 0v8M0 8v8M32 8v8" fill="none" stroke="#584536" stroke-opacity=".22" stroke-width="1.4"/></pattern>`);
    if(role==='worker') {
      const lodging=svg.querySelector('[data-place=lodging]');
      lodging.before(node(factories()));
      lodging.append(node('<g><path d="M175 204l30-18v74l-30 20Z" fill="#856545"/><path d="M105 153l29-15 71 48-30 18Z" fill="#4b4b41"/><path d="M42 205h132v75H42Z" fill="url(#art-brick)"/><path d="M63 197v-37h16v31" fill="#8c5e42"/><path d="M48 217h28v21H48m91-21h24v21h-24" fill="#d3b572" opacity=".45"/></g>'));
      svg.querySelector('[data-place=tunnel]').append(node('<g><path d="M720 225l-22-18v107l22 1M920 224l27-22v110l-27 3" fill="#696958"/><path d="M720 225a100 100 0 0 1 200 0" fill="none" stroke="#b9ac89" stroke-width="14" stroke-dasharray="16 4"/><path d="M774 300l13-62m79 62-13-62" stroke="#ccb075" stroke-width="4" opacity=".6"/><path d="M795 316l12-44m39 44-12-44" stroke="#777c6c" stroke-width="3"/><circle cx="780" cy="263" r="8" fill="#efbe68" opacity=".35"/><path d="M778 259h5v9h-5Z" fill="#f4d68c"/></g>'));
      svg.querySelector('[data-place=mason]').append(node('<g><path d="M356 253l20-12v36l-20 11" fill="#827e6b"/><path d="M220 253l21-12h135l-20 12" fill="#cbc5a8"/><path d="M235 216l-7-14h18l-4 15m82 22 16-18 9 17" stroke="#75654b" stroke-width="3" fill="#c1b18d"/></g>'));
      svg.querySelector('.railway').before(node('<g class="worksite-detail" fill="#8a795b" stroke="#6d614a" stroke-width="2"><path d="M670 366l12-12 20 4 9 12-18 3Z M718 353l8-10 18 5 3 10Z M380 360l6-7 17 1 8 10Z"/><path d="M28 325l57 12 23-8-59-13Z" fill="#b79362"/><path d="M30 336l56 12 23-8-59-13Z" fill="#947244"/><path d="M930 358h40v29h-40Z" fill="#ab8656"/><path d="M930 358l15-7h39l-14 7m0 0 14-7v28l-14 8" fill="#745a3d"/></g>'));
      [['#player','worker'],['#foreman-figure','foreman'],['#peer-figure','peer']].forEach(([sel,kind])=>replacePerson(svg.querySelector(sel),kind));
    } else {
      svg.querySelector('.driver-landscape').append(node(factories()));
      svg.querySelector('.driver-station').append(node('<g><path d="M240 135l31-20v113l-31 17Z" fill="#775a40"/><path d="M142 53l29-16 100 78-31 20Z" fill="#464c43"/><path d="M41 139h198v106H41Z" fill="url(#art-brick)"/><path d="M58 251h219l-25 12H39Z" fill="#82745b"/></g>'));
      const loco=svg.querySelector('.driver-loco');
      loco.querySelector('path:nth-child(2)').setAttribute('fill','url(#art-metal)');
      let details='<g class="engine-detail" stroke="#c5a461" fill="none"><path d="M304 240h269m-265 41h263" stroke-width="2"/><path d="M391 232v56m69-56v56m70-56v56" stroke-width="5"/><path d="M297 280v-36q-15-16-18 4v45" stroke-width="4"/><path d="M575 178h120" stroke-width="3"/>';
      [340,425,520,640,760,860].forEach((x,i)=>{let r=i===1||i===2?24:18;details+=`<g class="wheel-spokes" style="transform-origin:${x}px 318px" stroke="#b9ac8a" stroke-width="2"><circle cx="${x}" cy="318" r="${r}"/><path d="M${x-r} 318h${2*r}m-${r}-${r}v${2*r}M${x-r*.7} ${318-r*.7}l${r*1.4} ${r*1.4}m0-${r*1.4}-${r*1.4} ${r*1.4}"/></g>`;});
      for(let x=315;x<570;x+=18)details+=`<circle cx="${x}" cy="250" r="1.5" fill="#d0b773" stroke="none"/>`;
      details+='</g>';loco.append(node(details));
      [['.driver-player','driver'],['.driver-fireman','fireman'],['.driver-chief','chief']].forEach(([sel,kind])=>replacePerson(svg.querySelector(sel),kind));
    }
    svg.querySelectorAll('.reaction').forEach(t=>t.setAttribute('y','-135'));
    const player=svg.querySelector('#player,.driver-player');
    player.addEventListener('transitionrun',ev=>{if(ev.target===player&&ev.propertyName==='transform')player.classList.add('walking');});
    ['transitionend','transitioncancel'].forEach(event=>player.addEventListener(event,ev=>{if(ev.target===player)player.classList.remove('walking');}));
  }
  function replacePerson(parent,kind) {
    const use=parent.querySelector('use');
    if(use)use.replaceWith(node(character(kind)));
  }
  function portrait(kind) {
    return `<svg viewBox="-43 -125 86 98" aria-hidden="true" class="speaker-portrait"><rect x="-43" y="-125" width="86" height="98" rx="10" fill="#e5d9be"/><circle cy="-78" r="40" fill="#d5c49d"/>${character(kind)}</svg>`;
  }
  function speaker(host,kind,name,mode='관찰') {
    const panel=host.querySelector('.interaction-panel');
    let card=panel.querySelector('.speaker-card');
    if(!card){card=document.createElement('div');card.className='speaker-card';panel.prepend(card);}
    card.innerHTML=portrait(kind);
    const label=document.createElement('strong');label.textContent=name;
    const detail=document.createElement('span');detail.textContent=mode;
    card.append(label,detail);panel.dataset.mode=mode;
  }
  window.SceneArt={decorate,speaker,portrait,character};
})();
