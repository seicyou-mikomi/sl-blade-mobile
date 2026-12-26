/*! SL BLADE – 모바일 터치 조작 · 화면 보조 모듈 (index.html에서 ui.js 뒤에 로드) */
(function () {
  'use strict';

  var doc = document;
  var win = window;
  var body = doc.body;
  var $ = function (id) { return doc.getElementById(id); };
  function safe(fn, fallback) { try { return fn(); } catch (e) { return fallback; } }
  function gm() { return safe(function () { return mode; }, 'title'); }

  var mq = function (q) { return !!(win.matchMedia && win.matchMedia(q).matches); };
  var hasTouch = mq('(pointer: coarse)') || mq('(hover: none)') || ('ontouchstart' in win) || (navigator.maxTouchPoints || 0) > 0;

  var PREF_KEY = 'sl-blade-mobile-controls-v1';
  var pref = safe(function () { return win.localStorage.getItem(PREF_KEY); }, null);
  var enabled = pref === null ? hasTouch : pref === '1';

  var hudEl = $('hud');
  var navEl = hudEl ? hudEl.querySelector('nav') : null;
  if (!hudEl || !navEl || !body) return;

  /* ── 1. HUD 상단 설정/토글 버튼 ── */
  var toggleBtn = doc.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.id = 'mctl-toggle';
  toggleBtn.className = 'mctl-toggle';
  toggleBtn.title = '모바일 터치 조작 켜기/끄기';
  toggleBtn.setAttribute('aria-label', '모바일 터치 조작 켜기/끄기');
  toggleBtn.setAttribute('aria-pressed', 'false');
  toggleBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7.4 8h9.2a3.9 3.9 0 0 1 3.9 4.5l-.6 3.6a2.6 2.6 0 0 1-5 1L13.7 16h-3.4l-1.2 1.1a2.6 2.6 0 0 1-5-1L3.5 12.5A3.9 3.9 0 0 1 7.4 8Z"/><path d="M8 11v3M6.5 12.5h3M15.7 11.8h.01M17.5 13.3h.01"/></svg>';
  navEl.appendChild(toggleBtn);

  /* ── 2. 터치 컨트롤 DOM ── */
  var ICON = {
    blade: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 3.5h6v6l-11 11-6-6 11-11ZM3.2 20.8l4.2-4.2M14.2 6.2l3.6 3.6"/></svg>',
    dodge: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 17c5 1 9-2 11-7M12 8l4-2 1 4M3 12c3 0 5-1 6-3M5 6h5M15 19h5"/></svg>',
    hook: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3v9a5 5 0 0 0 10 0v-2M12 3a2 2 0 1 1-4 0M6 14c1 5 4 7 8 7"/></svg>'
  };

  var root = doc.createElement('div');
  root.id = 'mctl';
  root.className = 'mctl';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML =
    '<div id="mctl-joy" class="mc-joy" role="group" aria-label="이동 조이스틱">' +
      '<div class="joy-base">' +
        '<i class="joy-tick up"></i><i class="joy-tick right"></i><i class="joy-tick down"></i><i class="joy-tick left"></i>' +
        '<div class="joy-knob"></div>' +
      '</div>' +
    '</div>' +
    '<div id="mctl-actions" role="group" aria-label="전투 동작"></div>' +
    '<div id="mctl-quick" role="group" aria-label="빠른 동작"></div>' +
    '<button type="button" id="mctl-fish" class="mc-fish" aria-label="찌 감기 (누르고 있기)">' +
      '<span class="mc-fish-ico">' + ICON.hook + '</span>' +
      '<span class="mc-fish-txt"><b>찌 감기</b><small>느낌표가 뜨면 누르고, 버틸 땐 손 떼기</small></span>' +
    '</button>';

  function mkAct(id, code, inner, sub, cls, aria) {
    var b = doc.createElement('button');
    b.type = 'button';
    b.id = id;
    b.className = 'mc-btn mc-act ' + (cls || '');
    b.dataset.code = code;
    b.setAttribute('aria-label', aria);
    b.title = aria;
    b.innerHTML = inner + '<span class="mc-sub">' + (sub || '') + '</span><span class="mc-cd"></span>';
    return b;
  }
  function mkQuick(code, main, sub, opts) {
    opts = opts || {};
    var b = doc.createElement('button');
    b.type = 'button';
    b.className = 'mc-btn mc-q' + (opts.cls ? ' ' + opts.cls : '');
    b.dataset.code = code;
    if (opts.id) b.id = opts.id;
    b.setAttribute('aria-label', opts.aria || (sub + ' (' + main + ')'));
    b.title = opts.title || opts.aria || (sub + ' (' + main + ')');
    b.innerHTML = '<span class="mc-main">' + main + '</span><span class="mc-sub">' + sub + '</span>' +
      (opts.badge ? '<span class="mc-badge">0</span>' : '');
    return b;
  }

  var actionsEl = root.querySelector('#mctl-actions');
  var attackBtn = mkAct('mc-attack', 'Space', '<span class="mc-glyph">' + ICON.blade + '</span>', '공격', 'mc-attack', '가까운 적 공격 (Space, 누르고 있으면 계속)');
  var eBtn = mkAct('mc-e', 'KeyE', '<span class="mc-main">E</span>', '기술1', 'mc-skill', '기술 1 (E)');
  var rBtn = mkAct('mc-r', 'KeyR', '<span class="mc-main">R</span>', '기술2', 'mc-skill', '기술 2 (R)');
  var tBtn = mkAct('mc-t', 'KeyT', '<span class="mc-main">T</span>', '기술3', 'mc-skill', '기술 3 (T)');
  var qBtn = mkAct('mc-q', 'KeyQ', '<span class="mc-main">Q</span>', '필살기', 'mc-skill mc-ult', '필살기 (Q, 마력 100)');
  var dodgeBtn = mkAct('mc-dodge', 'ShiftLeft', '<span class="mc-glyph">' + ICON.dodge + '</span>', '회피', 'mc-dodge', '회피 (Shift)');
  var fBtn = mkAct('mc-f', 'KeyF', '<span class="mc-main">F</span>', '상호작용', 'mc-interact', '상호작용 (F)');
  [attackBtn, eBtn, rBtn, tBtn, qBtn, dodgeBtn, fBtn].forEach(function (b) { actionsEl.appendChild(b); });

  var quickEl = root.querySelector('#mctl-quick');
  var qrow1 = doc.createElement('div'); qrow1.className = 'mc-qrow';
  var qrow2 = doc.createElement('div'); qrow2.className = 'mc-qrow';
  var swapBtns = [
    mkQuick('Digit1', '1', '교대', { id: 'mc-swap0', cls: 'mc-swap', aria: '동료 1 교대 (1)' }),
    mkQuick('Digit2', '2', '교대', { id: 'mc-swap1', cls: 'mc-swap', aria: '동료 2 교대 (2)' }),
    mkQuick('Digit3', '3', '교대', { id: 'mc-swap2', cls: 'mc-swap', aria: '동료 3 교대 (3)' })
  ];
  var potBtn = mkQuick('Digit4', '4', '체력', { id: 'mc-pot', cls: 'mc-pot', badge: true, aria: '체력 물약 (4)' });
  var mpBtn = mkQuick('Digit5', '5', '마나', { id: 'mc-mpot', cls: 'mc-pot mc-mpot', badge: true, aria: '마나 물약 (5)' });
  var mountBtn = mkQuick('KeyV', 'V', '탈것', { id: 'mc-mount', aria: '탈것 타기/내리기 (V)' });
  var fireBtn = mkQuick('KeyB', 'B', '모닥불', { id: 'mc-fire', aria: '모닥불 피우기 (B)' });
  var musicBtn = mkQuick('KeyN', 'N', '악기', { id: 'mc-music', aria: '악기 연주 (N)' });
  var tameBtn = mkQuick('KeyG', 'G', '길들이기', { id: 'mc-tame', aria: '길들이기 (G)' });
  [swapBtns[0], swapBtns[1], swapBtns[2], potBtn, mpBtn].forEach(function (b) { qrow1.appendChild(b); });
  [mountBtn, fireBtn, musicBtn, tameBtn].forEach(function (b) { qrow2.appendChild(b); });
  quickEl.appendChild(qrow1); quickEl.appendChild(qrow2);
  var potBadge = potBtn.querySelector('.mc-badge');
  var mpBadge = mpBtn.querySelector('.mc-badge');
  var fishBtn = root.querySelector('#mctl-fish');

  hudEl.appendChild(root);

  /* ── 3. 키 입력 보내기 ── */
  var vkeys = safe(function () { return keys; }, null);
  var KEY_FALLBACK = {
    Space: ' ', ShiftLeft: 'Shift', KeyE: 'e', KeyR: 'r', KeyT: 't', KeyQ: 'q', KeyF: 'f',
    KeyG: 'g', KeyV: 'v', KeyB: 'b', KeyN: 'n',
    Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4', Digit5: '5',
    KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd'
  };
  function fireKey(code, down) {
    var ev = new KeyboardEvent(down ? 'keydown' : 'keyup', {
      code: code, key: KEY_FALLBACK[code] || '', bubbles: true, cancelable: true, view: win
    });
    win.dispatchEvent(ev);
  }

  /* 이동 키는 game.js의 keys 객체를 직접 갱신한다 (방향키 키다운 부작용 없음) */
  var heldMove = {};
  function setHeldKeys(codes) {
    var vk = vkeys || safe(function () { return keys; }, null);
    for (var c in heldMove) {
      if (heldMove[c] && codes.indexOf(c) === -1) {
        heldMove[c] = false;
        if (vk) vk[c] = 0; else fireKey(c, false);
      }
    }
    for (var i = 0; i < codes.length; i++) {
      var c2 = codes[i];
      if (!heldMove[c2]) {
        heldMove[c2] = true;
        if (vk) vk[c2] = 1; else fireKey(c2, true);
      }
    }
  }
  var SECT = [
    ['KeyD'], ['KeyD', 'KeyS'], ['KeyS'], ['KeyS', 'KeyA'],
    ['KeyA'], ['KeyA', 'KeyW'], ['KeyW'], ['KeyW', 'KeyD']
  ];
  var joySector = -1;
  function setSector(s) {
    if (s === joySector) return;
    joySector = s;
    setHeldKeys(s < 0 ? [] : SECT[s]);
  }

  /* ── 4. 조이스틱 ── */
  var joy = root.querySelector('#mctl-joy');
  var joyBase = joy.querySelector('.joy-base');
  var knob = joy.querySelector('.joy-knob');
  var joyPid = null, joyCx = 0, joyCy = 0, joyR = 1;
  var DEAD = 0.16, TRAVEL = 0.56, HYST = 0.12;

  function joyDown(e) {
    if (joyPid !== null) return;
    var r = joyBase.getBoundingClientRect();
    joyCx = r.left + r.width / 2;
    joyCy = r.top + r.height / 2;
    joyR = Math.max(24, r.width / 2);
    joyPid = e.pointerId;
    try { joy.setPointerCapture(e.pointerId); } catch (_) {}
    joy.classList.add('active');
    e.preventDefault(); e.stopPropagation();
    joyMove(e);
  }
  function joyMove(e) {
    if (e.pointerId !== joyPid) return;
    e.preventDefault(); e.stopPropagation();
    var dx = e.clientX - joyCx, dy = e.clientY - joyCy;
    var len = Math.sqrt(dx * dx + dy * dy);
    var maxR = joyR * TRAVEL;
    var cl = Math.min(len, maxR);
    knob.style.transform = len ? 'translate(' + (dx / len * cl).toFixed(1) + 'px,' + (dy / len * cl).toFixed(1) + 'px)' : '';
    if (len < joyR * DEAD) { setSector(-1); return; }
    var ang = Math.atan2(dy, dx);
    var sector = Math.round(ang / (Math.PI / 4));
    sector = ((sector % 8) + 8) % 8;
    if (joySector >= 0) {
      var d = ang - joySector * Math.PI / 4;
      var diff = Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
      if (diff <= Math.PI / 8 + HYST) sector = joySector;
    }
    setSector(sector);
  }
  function resetJoy() {
    joyPid = null;
    joy.classList.remove('active');
    knob.style.transform = '';
    setSector(-1);
  }
  function joyUp(e) {
    if (joyPid === null) return;
    if (e && e.pointerId !== undefined && e.pointerId !== joyPid) return;
    try { joy.releasePointerCapture(joyPid); } catch (_) {}
    resetJoy();
  }
  joy.addEventListener('pointerdown', joyDown);
  joy.addEventListener('pointermove', joyMove);
  joy.addEventListener('pointerup', joyUp);
  joy.addEventListener('pointercancel', joyUp);
  joy.addEventListener('lostpointercapture', function (e) { if (joyPid !== null) joyUp(e); });

  /* ── 5. 버튼(홀드/탭) ── */
  var bound = [];
  function bindButton(btn, code, isHold, minHold) {
    var st = { btn: btn, code: code, pid: null, downAt: 0, timer: 0, isDown: false };
    function press(e) {
      if (st.pid !== null) return;
      st.pid = e.pointerId;
      st.downAt = performance.now();
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      btn.classList.add('down');
      if (st.timer) { clearTimeout(st.timer); st.timer = 0; }
      if (!st.isDown) { st.isDown = true; fireKey(code, true); }
      e.preventDefault(); e.stopPropagation();
    }
    function finish() {
      st.timer = 0;
      if (!st.isDown) return;
      st.isDown = false;
      fireKey(code, false);
    }
    function release(e) {
      if (e && e.pointerId !== undefined && st.pid !== null && e.pointerId !== st.pid) return;
      if (st.pid === null && !st.isDown) return;
      st.pid = null;
      btn.classList.remove('down');
      var left = (minHold || 0) - (performance.now() - st.downAt);
      if (isHold && left > 0) {
        if (st.timer) clearTimeout(st.timer);
        st.timer = setTimeout(finish, left);
      } else finish();
    }
    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('lostpointercapture', function (e) { if (st.pid !== null) release(e); });
    btn.addEventListener('click', function (e) { e.preventDefault(); });
    st.forceRelease = function () {
      if (st.timer) { clearTimeout(st.timer); st.timer = 0; }
      if (st.isDown) { st.isDown = false; fireKey(code, false); }
      st.pid = null; btn.classList.remove('down');
    };
    bound.push(st);
  }
  root.querySelectorAll('.mc-btn').forEach(function (btn) {
    var code = btn.dataset.code;
    var hold = (btn === attackBtn);           // Space: 누르고 있으면 계속 공격 (탭도 최소 90ms 유지)
    bindButton(btn, code, hold, hold ? 90 : 0);
  });
  bindButton(fishBtn, 'Space', true, 0);      // 낚시: 누르는 동안 fishPress(1), 떼면 fishPress(0)

  function releaseAll() {
    for (var i = 0; i < bound.length; i++) bound[i].forceRelease();
    heldMove = {};
    setHeldKeys([]);
    resetJoy();
  }

  /* 컨트롤 위의 포인터 이동이 window의 pointermove(ptrT)를 갱신하지 않게 막는다 */
  root.addEventListener('pointermove', function (e) { e.stopPropagation(); });
  ['contextmenu', 'selectstart', 'dragstart'].forEach(function (ev) {
    root.addEventListener(ev, function (e) { e.preventDefault(); });
  });
  doc.addEventListener('contextmenu', function (e) {
    if (!enabled) return;
    var t = e.target;
    if (t && t.closest && t.closest('#hud, #mctl')) e.preventDefault();
  });

  /* ── 6. HUD 상태 반영(쿨타임 · 교대 · 상호작용 · 낚시) ── */
  var lastPoll = 0;
  function setTxt(el, txt) { if (el && el.textContent !== txt) el.textContent = txt; }
  function pollHud(isFish) {
    var now = performance.now();
    if (now - lastPoll < 90) return;
    lastPoll = now;

    var act = $('act');
    var actOn = !!(act && !act.hidden);
    fBtn.classList.toggle('hot', actOn);
    var actSpan = actOn ? act.querySelector('span') : null;
    setTxt(fBtn.querySelector('.mc-sub'), actSpan && actSpan.textContent ? actSpan.textContent : '상호작용');

    var B4v = safe(function () { return B4; }, null);
    var skillBtns = [eBtn, rBtn, tBtn, qBtn];
    var skillFallback = ['기술1', '기술2', '기술3', '필살기'];
    for (var j = 0; j < 4; j++) {
      var src = B4v && B4v[j];
      if (!src) { skillBtns[j].classList.add('off'); continue; }
      skillBtns[j].classList.toggle('off', src.classList.contains('off'));
      skillBtns[j].classList.toggle('full', src.classList.contains('full'));
      var cd = src.children[1] ? src.children[1].textContent : '';
      skillBtns[j].classList.toggle('cooling', !!cd);
      setTxt(skillBtns[j].querySelector('.mc-cd'), cd);
      var nm = src.querySelector('em b');
      setTxt(skillBtns[j].querySelector('.mc-sub'), nm && nm.textContent ? nm.textContent : skillFallback[j]);
    }

    var dg = safe(function () { return dgB; }, null);
    if (dg) {
      dodgeBtn.classList.toggle('off', dg.classList.contains('off'));
      var dgi = dg.querySelector('i');
      var dcd = dgi ? dgi.textContent : '';
      dodgeBtn.classList.toggle('cooling', !!dcd);
      setTxt(dodgeBtn.querySelector('.mc-cd'), dcd);
    }

    var pb = safe(function () { return potB; }, null);
    if (pb) {
      var pc = pb.firstElementChild ? pb.firstElementChild.textContent : '0';
      setTxt(potBadge, pc);
      potBtn.classList.toggle('off', !pc || pc === '0');
    }
    var mb = safe(function () { return mpB; }, null);
    if (mb) {
      var mc = mb.firstElementChild ? mb.firstElementChild.textContent : '0';
      setTxt(mpBadge, mc);
      mpBtn.classList.toggle('off', !mc || mc === '0');
    }

    var tb = safe(function () { return TB; }, null) || [];
    for (var k = 0; k < 3; k++) {
      var b = swapBtns[k], t = tb[k];
      b.classList.toggle('off', !t);
      b.classList.toggle('on', !!(t && t.classList.contains('on')));
      b.classList.toggle('ko', !!(t && t.classList.contains('ko')));
      var tname = t ? t.querySelector('b') : null;
      setTxt(b.querySelector('.mc-sub'), t ? (tname && tname.textContent ? tname.textContent : '교대') : '—');
    }

    var mnt = $('mnt');
    var riding = hudEl.classList.contains('riding');
    mountBtn.classList.toggle('off', !!(mnt && mnt.hidden));
    mountBtn.classList.toggle('on', riding);

    var hint = $('hint');
    var ht = hint ? hint.textContent : '';
    tameBtn.classList.toggle('hot', !!(ht && ht.indexOf('길들이기') >= 0));

    if (isFish) {
      var f = safe(function () { return F; }, null);
      var bite = !!(f && f.ph === 'bite');
      var run = !!(f && f.ph === 'reel' && f.run);
      var reel = !!(f && f.ph === 'reel');
      fishBtn.classList.toggle('bite', bite);
      fishBtn.classList.toggle('run', run);
      fishBtn.classList.toggle('reel', reel);
      setTxt(fishBtn.querySelector('b'), bite ? '지금! 누르기' : run ? '손 떼기!' : reel ? '꾹 누르기' : '찌 감기');
      setTxt(fishBtn.querySelector('small'),
        bite ? '느낌표가 떴어요. 지금 누르세요' :
        run ? '물고기가 버텨요. 손을 떼세요' :
        reel ? '지금이에요. 누르고 있으세요' : '느낌표가 뜨면 누르고, 버틸 땐 손 떼기');
    }
  }

  /* ── 7. 표시 상태(플레이 중일 때만) ── */
  var active = false;
  var lastVisible = false;
  function update() {
    var m = gm();
    var hudOn = !hudEl.hidden && !hudEl.classList.contains('off');
    var fishMode = false, show = false;
    if (enabled && hudOn) {
      if (m === 'play') show = true;
      else if (m === 'fish') {
        var catchEl = $('catch');
        if (!catchEl || catchEl.hidden) { show = true; fishMode = true; }
      }
    }
    if (show !== active) {
      active = show;
      root.classList.toggle('on', show);
      root.setAttribute('aria-hidden', show ? 'false' : 'true');
      if (!show) releaseAll();
    }
    root.classList.toggle('mode-fish', show && fishMode);
    root.classList.toggle('riding', hudEl.classList.contains('riding'));
    if (show) pollHud(fishMode);
    if (show !== lastVisible) lastVisible = show;
    win.requestAnimationFrame(update);
  }

  /* ── 8. 켜기/끄기 + 설정 창 옵션 ── */
  function setEnabled(v, persist) {
    enabled = !!v;
    if (persist !== false) safe(function () { win.localStorage.setItem(PREF_KEY, enabled ? '1' : '0'); });
    body.classList.toggle('mctl-on', enabled);
    toggleBtn.classList.toggle('on', enabled);
    toggleBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    var opt = $('mctl-opt');
    if (opt) opt.checked = enabled;
    if (!enabled) {
      active = false;
      root.classList.remove('on', 'mode-fish', 'riding');
      root.setAttribute('aria-hidden', 'true');
      releaseAll();
    }
    updateRotateHint();
  }
  toggleBtn.addEventListener('click', function (e) {
    e.preventDefault(); e.stopPropagation();
    setEnabled(!enabled);
    toggleBtn.blur();
    safe(function () { toast(enabled ? '모바일 터치 조작을 켰어요' : '모바일 터치 조작을 껐어요'); });
  });

  var menuEl = $('menu');
  function injectMenuOption() {
    if (!menuEl || $('mctl-opt')) return;
    var host = menuEl.querySelector('.two > div') || menuEl.querySelector('.pg0') || menuEl;
    if (!host) return;
    var lab = doc.createElement('label');
    lab.className = 'row mctl-row';
    lab.innerHTML = '<span>모바일 터치 조작<br><small class="mut">가상 조이스틱과 터치 버튼 보여 주기</small></span><input type="checkbox" id="mctl-opt">';
    host.appendChild(lab);
    var cb = lab.querySelector('#mctl-opt');
    cb.checked = enabled;
    cb.addEventListener('change', function () { setEnabled(cb.checked); });
  }
  if (menuEl) {
    try { new MutationObserver(function () { injectMenuOption(); }).observe(menuEl, { childList: true }); } catch (_) {}
    injectMenuOption();
  }

  /* ── 9. 세로 화면 안내 ── */
  var rot = doc.createElement('div');
  rot.id = 'rotate-hint';
  rot.setAttribute('role', 'dialog');
  rot.setAttribute('aria-label', '가로 화면 안내');
  rot.setAttribute('aria-hidden', 'true');
  rot.innerHTML =
    '<div class="rh-card">' +
      '<div class="rh-phone"><i></i></div>' +
      '<b>가로 화면으로 돌려 주세요</b>' +
      '<p>SL BLADE는 가로 화면에 맞춰져 있어요. 기기를 옆으로 돌리면 넓게 플레이할 수 있어요.</p>' +
      '<button type="button" id="rh-close">이대로 계속하기</button>' +
    '</div>';
  body.appendChild(rot);
  var rhClose = rot.querySelector('#rh-close');
  var rotDismissed = false;
  function isPortrait() {
    return (win.matchMedia && win.matchMedia('(orientation: portrait)').matches) || win.innerHeight > win.innerWidth;
  }
  function updateRotateHint() {
    var smallOrTouch = hasTouch || win.innerWidth < 760;
    var show = smallOrTouch && isPortrait() && !rotDismissed;
    rot.classList.toggle('show', show);
    rot.setAttribute('aria-hidden', show ? 'false' : 'true');
  }
  rhClose.addEventListener('click', function (e) {
    e.preventDefault(); rotDismissed = true; updateRotateHint();
  });
  var wasPortrait = isPortrait();
  function onViewportChange() {
    var p = isPortrait();
    if (p !== wasPortrait) { wasPortrait = p; if (!p) rotDismissed = false; }
    updateRotateHint();
  }
  win.addEventListener('resize', onViewportChange);
  win.addEventListener('orientationchange', function () {
    wasPortrait = isPortrait(); rotDismissed = false;
    setTimeout(updateRotateHint, 60);
  });

  /* iOS Safari 핀치 확대 방지 */
  doc.addEventListener('gesturestart', function (e) { e.preventDefault(); }, { passive: false });
  doc.addEventListener('dblclick', function (e) { if (enabled) e.preventDefault(); }, { passive: false });

  win.addEventListener('blur', releaseAll);
  doc.addEventListener('visibilitychange', function () { if (doc.hidden) releaseAll(); });

  /* 시작 */
  setEnabled(enabled, false);
  updateRotateHint();
  win.requestAnimationFrame(update);

  win.__slMobile = {
    setEnabled: function (v) { setEnabled(v); },
    isEnabled: function () { return enabled; },
    isActive: function () { return active; },
    root: root,
    toggleBtn: toggleBtn
  };
})();
