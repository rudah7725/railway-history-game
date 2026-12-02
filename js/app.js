/*
 * 화면 코드. 문구와 선택지는 data/ 폴더의 데이터에서 읽는다.
 * 화면 흐름: 시작 → 역할 선택 → 장면(여러 개) → 결과
 */
(function () {
  'use strict';

  var DATA = window.RAILWAY_DATA;
  var assetRoot = new URL('../', document.currentScript.src);
  function asset(path) { return new URL(path, assetRoot).href; }
  var app = document.getElementById('app');

  var state = window.BranchModel.create(null);
  var roleVisual = null;

  /* ---------- 작은 도구 ---------- */

  // el('div', { class: 'x', onclick: fn }, [자식...])
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value === null || value === undefined || value === false) return;
        if (key.indexOf('on') === 0) node.addEventListener(key.slice(2), value);
        else if (key === 'text') node.textContent = value;
        else node.setAttribute(key, value === true ? '' : value);
      });
    }
    [].concat(children || []).forEach(function (child) {
      if (child === null || child === undefined || child === false) return;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  }

  function matches(cond) {
    if (!cond) return true;
    var value = state.flags[cond.flag];
    if (cond.in) return cond.in.indexOf(value) !== -1;
    if (cond.notIn) return cond.notIn.indexOf(value) === -1;
    return true;
  }

  function paragraphs(list) {
    return list
      .filter(function (item) { return typeof item === 'string' || matches(item.when); })
      .map(function (item) { return el('p', { text: typeof item === 'string' ? item : item.text }); });
  }

  function show(screenName, content) {
    if (roleVisual) { roleVisual.dispose(); roleVisual = null; }
    app.setAttribute('data-screen', screenName);
    app.replaceChildren(content);
    window.scrollTo(0, 0);
    var heading = app.querySelector('h1, h2');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  }

  function draftBadge() {
    return el('p', { class: 'draft-badge' }, [
      el('strong', { text: DATA.meta.draftNotice }),
      el('span', { text: DATA.meta.draftDetail })
    ]);
  }

  function railDivider() {
    return el('div', { class: 'rail', 'aria-hidden': 'true' });
  }

  function currentScenario() {
    return DATA.scenarios[state.roleId];
  }

  function roleById(id) {
    return DATA.roles.filter(function (r) { return r.id === id; })[0];
  }

  /* ---------- 1. 시작 화면 ---------- */

  function showStart() {
    show('start', el('section', { class: 'screen opening' }, [
      el('div', { class: 'opening-scene' }, [
        el('img', { class: 'opening-landscape', src: asset('assets/blender-roles/driver/2.webp'), alt: '', 'aria-hidden': 'true', fetchpriority: 'high' }),
        el('div', { class: 'opening-copy' }, [
          el('p', { class: 'opening-era', text: '19세기 영국, 철도가 놓이던 마을' }),
          el('h1', { class: 'opening-title', 'aria-label': DATA.meta.title }, [el('span', { text: 'Railway' }), el('span', { text: '7가지 관점' })]),
          el('p', { class: 'opening-line', text: '기차가 들어오는 마을에서 당신의 하루를 시작하세요.' }),
          el('button', { class: 'btn opening-start', 'data-action': 'start', onclick: showRoles }, ['이야기 시작하기', el('span', { 'aria-hidden': 'true', text: '→' })]),
          el('p', { class: 'opening-hint', text: '일곱 인물 중 한 명을 골라 보세요.' })
        ]),
        el('div', { class: 'opening-cast', 'aria-hidden': 'true' }, ['farmer', 'worker', 'driver'].map(function (role) {
          return el('img', { class: 'opening-person opening-' + role, src: asset(role==='worker'?'assets/tripo-worker-v1/portrait.webp':'assets/cast-mixamo-v1/'+role+'/portrait.webp'), alt: '', decoding: 'async' });
        }))
      ]),
      el('div', { class: 'opening-bottom' }, [
        el('ol', { class: 'opening-steps', 'aria-label': '게임 진행 방법' }, [
          el('li', null, [el('span', { text: '01' }), el('strong', { text: '사람을 만나고' }), el('p', { text: '일터를 둘러보고 이야기를 듣습니다.' })]),
          el('li', null, [el('span', { text: '02' }), el('strong', { text: '내 길을 고르고' }), el('p', { text: '그 사람의 사정에 맞춰 선택합니다.' })]),
          el('li', null, [el('span', { text: '03' }), el('strong', { text: '하루를 돌아봅니다' }), el('p', { text: '선택과 생각을 기록으로 남깁니다.' })])
        ]),
        el('details', { class: 'opening-about' }, [el('summary', { text: '이 이야기에 관하여' }), el('p', { text: DATA.meta.draftDetail })])
      ])
    ]));
  }

  /* ---------- 2. 역할 선택 화면 ---------- */

  function showRoles() {
    var cast = {
      worker: { name: '톰', place: '철도 공사장', line: '이 공사가 끝나면, 다음 일은 어디서 구하지?', pose: '0/work/008', tone: 'teal' },
      driver: { name: '엘리스', place: '기관차와 승강장', line: '시간은 맞춰야겠고, 앞은 잘 보이지 않는군.', pose: '0/point/006', tone: 'blue' },
      manager: { name: '모건', place: '노선 계획실', line: '지도 위의 이 선을 어디로 이어야 할까?', pose: '0/talk/006', tone: 'slate' },
      factory: { name: '테일러', place: '공장과 화물 마당', line: '먼 곳의 주문까지, 우리 공장이 감당할 수 있을까?', pose: '0/idle/000', tone: 'rust' },
      farmer: { name: '리', place: '철길 옆 들판', line: '기차가 지나가도 이 밭에서 살아야 하니까.', pose: '0/point/007', tone: 'olive' },
      coach: { name: '파커', place: '마구간과 역 앞길', line: '기차에서 내린 손님은 누가 집까지 데려다줄까?', pose: '0/talk/004', tone: 'ochre' },
      shop: { name: '그린', place: '역 앞 작은 가게', line: '새 손님들은 우리 가게에서 무엇을 찾을까?', pose: '0/talk/008', tone: 'wine' }
    };
    var cards = DATA.roles.map(function (role, index) {
      var ready = role.playable && DATA.scenarios[role.id], person = cast[role.id];
      var scene = role.id === 'worker' ? 'experiments/blender-site-v6/expanded-scene/backgrounds/arrival.webp' : 'assets/blender-roles/' + role.id + '/0.webp';
      return el('li', { class: 'cast-card tone-' + person.tone }, [
        el('button', {
          class: 'cast-pick', 'data-action': 'role', 'data-role': role.id,
          disabled: !ready, 'aria-label': person.name + ', ' + role.name + ' 역할로 시작하기',
          onclick: ready ? function () { startRole(role.id); } : null
        }, [
          el('div', { class: 'cast-picture', 'aria-hidden': 'true' }, [
            el('img', { class: 'cast-setting', src: asset(scene), alt: '', decoding: 'async' }),
            el('span', { class: 'cast-number', text: '0' + (index + 1) }),
            el('span', { class: 'cast-place', text: person.place }),
            el('img', { class: 'cast-person', src: asset(role.id==='worker'?'assets/tripo-worker-v1/portrait.webp':'assets/cast-mixamo-v1/'+role.id+'/portrait.webp'), alt: '', decoding: 'async' })
          ]),
          el('div', { class: 'cast-copy' }, [
            el('span', { class: 'cast-job', text: role.name }),
            el('h3', { text: person.name }),
            el('p', { class: 'cast-line', text: '“' + person.line + '”' }),
            el('span', { class: 'cast-enter' }, [ready ? '이 사람의 하루로' : '준비 중', el('span', { 'aria-hidden': 'true', text: '↗' })])
          ])
        ])
      ]);
    });
    show('roles', el('section', { class: 'screen roles cast-screen' }, [
      el('header', { class: 'cast-hero' }, [
        el('img', { class: 'cast-village', src: asset('assets/blender-roles/driver/2.webp'), alt: '', 'aria-hidden': 'true', fetchpriority: 'high' }),
        el('div', { class: 'cast-hero-copy' }, [
          el('p', { class: 'cast-era', text: 'RAILWAY  /  19세기 영국' }),
          el('h2', { text: '누구의 자리에 서 볼까요?' }),
          el('p', { text: '기차가 들어오는 마을. 일곱 사람의 하루가 시작됩니다.' })
        ]),
        el('span', { class: 'cast-stamp', 'aria-hidden': 'true' }, [el('strong', { text: '7' }), '개의 이야기'])
      ]),
      el('div', { class: 'cast-platform' }, [
        el('div', { class: 'cast-platform-head' }, [
          el('p', { text: '함께할 사람을 골라 주세요.' }),
          el('button', { class: 'btn btn-ghost', 'data-action': 'home', onclick: showStart, text: '처음으로' })
        ]),
        el('ul', { class: 'cast-grid', 'aria-label': '일곱 인물' }, cards)
      ])
    ]));
  }

  /* ---------- 3. 장면 ---------- */

  function startRole(roleId) {
    state = window.BranchModel.create(roleId);
    if (roleId === 'worker') { window.WorkerGame.start(app, DATA.scenarios.worker, showRoles); return; }
    if (roleId === 'driver') { window.DriverGame.start(app, DATA.scenarios.driver, showRoles); return; }
    showScene();
  }

  function progress(scenario, activeIndex) {
    var steps = scenario.scenes.map(function (scene) { return scene.title; }).concat(['결과']);
    return el('ol', { class: 'progress', 'aria-label': '진행 상황' }, steps.map(function (label, i) {
      var status = i < activeIndex ? 'done' : (i === activeIndex ? 'current' : 'todo');
      return el('li', { class: 'station ' + status, 'aria-current': i === activeIndex ? 'step' : null }, [
        el('span', { class: 'dot', 'aria-hidden': 'true' }),
        el('span', { class: 'station-label', text: label })
      ]);
    }));
  }

  function showScene() {
    var scenario = currentScenario();
    var scene = scenario.scenes[state.sceneIndex];
    if (state.phase !== 'explore') return;

    var visible = scene.choices.filter(function (c) { return matches(c.showIf); });
    var resultSlot = el('div', { class: 'result-slot' });

    var buttons = visible.map(function (choice) {
      var enabled = matches(choice.enableIf);
      return el('li', null, [
        el('button', {
          class: 'choice' + (enabled ? '' : ' is-locked'),
          'data-action': 'choose',
          'data-choice': choice.id,
          disabled: !enabled,
          onclick: enabled ? function (event) { choose(choice, event.currentTarget, resultSlot); } : null
        }, [
          el('span', { class: 'choice-label', text: choice.label }),
          el('span', { class: 'choice-detail', text: choice.detail }),
          enabled ? null : el('span', { class: 'choice-locked', text: '선택할 수 없음 / ' + choice.lockedReason })
        ])
      ]);
    });

    var art = el('div', { class: 'role-scene' });
    art.className = 'role-scene-host';
    var noteText = el('p', { class: 'observation-text', 'aria-live': 'polite', text: '물건을 살펴보거나 사람에게 말을 걸어 보세요. 둘 다 둘러본 뒤 결정해도 됩니다.' });
    var observations = el('section', { class: 'role-observations', 'aria-label': '현장 살펴보기' }, [
      el('h3', { text: '현장 살펴보기' }),
      el('div', { class: 'actions' }, scene.observations.map(function (note) {
        return el('button', { class: 'btn btn-ghost', 'data-observe': note.id, 'aria-pressed': 'false', text: note.title, onclick: function (event) {
          if (roleVisual && roleVisual.job) return;
          var button = event.currentTarget;
          var complete = function () {
            if (!window.BranchModel.observe(state, scenario, note.id)) return;
            button.setAttribute('aria-pressed', 'true');
            noteText.textContent = note.text;
            setSceneBusy(false);
          };
          setSceneBusy(true);
          roleVisual.play(note.id === 'o0' ? 'left' : 'right', note.id === 'o0' ? 'point' : 'talk', complete);
        } });
      })), noteText
    ]);
    show('scene', el('section', { class: 'screen scene' }, [
      progress(scenario, state.sceneIndex),
      el('p', { class: 'eyebrow' }, [
        roleById(state.roleId).name + ' / ' + scenario.character
      ]),
      el('h2', null, [
        el('span', { class: 'step', text: scene.step }),
        scene.title
      ]),
      el('p', { class: 'setting', text: scenario.setting }),
      art,
      state.history.length ? el('p', { class: 'prior-choice', text: '앞서 고른 길: ' + state.history[state.history.length - 1].choice.label }) : null,
      el('div', { class: 'situation' }, paragraphs(scene.intro)),
      observations,
      el('p', { class: 'question', text: scene.question }),
      el('ul', { class: 'choices' }, buttons),
      resultSlot,
      el('details', { class: 'research-note' }, [el('summary', { text: '이 장면과 역사 자료' }), el('p', { text: '창작 시나리오입니다. 이 역할에 연결된 검증된 사료는 아직 없습니다.' }), el('ul', null, scenario.researchNotes.map(function (text) { return el('li', { text: text }); }))]),
      el('button', { class: 'btn btn-ghost', 'data-action': 'roles', onclick: showRoles, text: '역할 선택으로 돌아가기' })
    ]));
    roleVisual = new window.RoleBlenderScene(art, state.roleId, state.sceneIndex);
  }

  function setSceneBusy(busy) {
    app.querySelectorAll('[data-observe]').forEach(function (b) { b.disabled = busy || state.phase !== 'explore'; });
    app.querySelectorAll('.choice').forEach(function (b) {
      var choice = currentScenario().scenes[state.sceneIndex].choices.find(function (c) { return c.id === b.dataset.choice; });
      b.disabled = busy || state.phase !== 'explore' || !matches(choice.enableIf);
    });
  }

  function choose(choice, button, resultSlot) {
    if (roleVisual && roleVisual.job) return;
    var scenario = currentScenario();
    if (!window.BranchModel.choose(state, scenario, choice.id)) return;
    app.querySelectorAll('[data-observe]').forEach(function (b) { b.disabled = true; });

    app.querySelectorAll('.choice').forEach(function (b) {
      b.disabled = true;
      if (b !== button) b.classList.add('is-faded');
    });
    button.classList.add('is-chosen');
    roleVisual.play(choice.id.endsWith('c0') ? 'right' : 'left', choice.id.endsWith('c0') ? 'talk' : 'point', function () { renderChoice(choice, resultSlot); });
  }

  function renderChoice(choice, resultSlot) {
    var scenario = currentScenario();
    var isLast = state.sceneIndex === scenario.scenes.length - 1;
    var card = el('div', { class: 'outcome', 'data-outcome': choice.id }, [
      el('h3', { text: '그 뒤의 일' }),
      el('p', { class: 'outcome-text', text: choice.result }),
      el('div', { class: 'ledger' }, [
        el('div', { class: 'ledger-col gains' }, [
          el('h4', { text: '얻은 것' }),
          el('ul', null, choice.gains.map(function (g) { return el('li', { text: g }); }))
        ]),
        el('div', { class: 'ledger-col burdens' }, [
          el('h4', { text: '감수한 것' }),
          el('ul', null, choice.burdens.map(function (b) { return el('li', { text: b }); }))
        ])
      ]),
      el('button', {
        class: 'btn btn-primary',
        'data-action': 'next',
        onclick: nextScene,
        text: isLast ? '결과 보기' : '다음 장면으로'
      })
    ]);
    resultSlot.replaceChildren(card);
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function nextScene() {
    var next = window.BranchModel.next(state, currentScenario());
    if (next === 'ending') showResult();
    else if (next === 'scene') showScene();
  }

  /* ---------- 4. 결과 화면 ---------- */

  function showResult() {
    var scenario = currentScenario();

    var valueCounts = {};
    var valueOrder = [];
    var burdens = [];
    state.history.forEach(function (h) {
      (h.choice.values || []).forEach(function (v) {
        if (!valueCounts[v]) { valueCounts[v] = 0; valueOrder.push(v); }
        valueCounts[v] += 1;
      });
      h.choice.burdens.forEach(function (b) { burdens.push(b); });
    });
    valueOrder.sort(function (a, b) { return valueCounts[b] - valueCounts[a]; });

    var path = el('ol', { class: 'path' }, state.history.map(function (h) {
      return el('li', null, [
        el('span', { class: 'path-step', text: h.scene.step + ' / ' + h.scene.title }),
        el('strong', { class: 'path-choice', text: h.choice.label }),
        el('span', { class: 'path-result', text: h.choice.result })
      ]);
    }));

    var reflection = el('textarea', { id: 'role-reflection', rows: '4', placeholder: '누가 기회를 얻고, 누가 부담을 떠안았나요?' });
    show('result', el('section', { class: 'screen result' }, [
      progress(scenario, scenario.scenes.length),
      el('p', { class: 'eyebrow', text: roleById(state.roleId).name + ' / ' + scenario.character }),
      el('h2', { text: '당신이 걸어온 길' }),
      path,
      railDivider(),
      el('div', { class: 'summary-grid' }, [
        el('div', { class: 'summary-box' }, [
          el('h3', { text: '내가 중요하게 여긴 것' }),
          el('ul', { class: 'chips' }, valueOrder.map(function (v) {
            return el('li', { class: 'chip' }, [v, valueCounts[v] > 1 ? el('span', { class: 'chip-count', text: ' ×' + valueCounts[v] }) : null]);
          }))
        ]),
        el('div', { class: 'summary-box' }, [
          el('h3', { text: '남은 걱정' }),
          el('ul', { class: 'burden-list' }, burdens.map(function (b) { return el('li', { text: b }); }))
        ])
      ]),
      el('div', { class: 'no-answer' }, [
        el('h3', { text: '하루를 돌아보며' }),
        el('div', null, scenario.ending.noSingleAnswer.map(function (t) { return el('p', { text: t }); }))
      ]),
      el('div', { class: 'reflect' }, [
        el('h3', { text: '생각해 볼 질문' }),
        el('ul', null, scenario.ending.questions.map(function (q) { return el('li', { text: q }); }))
      ]),
      el('section', { class: 'role-notebook' }, [
        el('h3', { text: '나의 관찰과 생각' }),
        el('ul', null, state.observations.map(function (n) { return el('li', { text: (n.scene + 1) + '장 / ' + n.title + ': ' + n.text }); })),
        state.observations.length ? null : el('p', { text: '이번에는 따로 살펴본 것이 없습니다.' }),
        el('label', { for: 'role-reflection', text: '내 생각 기록하기' }), reflection,
        el('p', { text: '다른 화면으로 이동하면 기록이 초기화됩니다. 보관하려면 아래에서 내려받으세요.' }),
        el('button', { class: 'btn btn-primary', 'data-action': 'download', text: '선택과 생각 내려받기 (.txt)', onclick: function () {
          var url = URL.createObjectURL(new Blob(['\ufeff' + window.BranchModel.report(state, scenario, reflection.value)], { type: 'text/plain;charset=utf-8' }));
          var link = el('a', { href: url, download: 'railway-' + state.roleId + '-record.txt' });
          document.body.appendChild(link); link.click(); link.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        } })
      ]),
      el('div', { class: 'actions' }, [
        el('button', { class: 'btn btn-primary', 'data-action': 'restart', onclick: function () { startRole(state.roleId); }, text: '다시 시작하기' }),
        el('button', { class: 'btn btn-ghost', 'data-action': 'roles', onclick: showRoles, text: '역할 선택으로 돌아가기' })
      ])
    ]));
  }

  showStart();
})();


