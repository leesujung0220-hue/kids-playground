/* =====================================================================
   수학 놀이터 — 앱 엔진 (UNITS 레지스트리 기반 렌더러)
   · 저장 키는 모두 ms_* (localStorage). 처음 열 때는 아무것도 쓰지 않아요.
   · 단계별 학습과 1일 학습지는 같은 문제 ID(ms_q_<단원>_<문제>)를 공유해
     진도·오답·점수·출석이 자동으로 연동됩니다.
   ===================================================================== */
(function () {
  'use strict';
  var A = window.MS_ART;
  var UNITS = window.MS_UNITS || [];
  /* 준비 중 단원 안내 데이터 슬롯 (units-planned.js) — 지금은 홈 '단원 선택' 카드만 써요 */
  var PLANNED = window.MS_UNITS_PLANNED || [];
  var SYMS = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ'];
  var SHAPE_NAME = { box: '상자 모양', cyl: '원기둥 모양', ball: '공 모양' };
  var COLOR_CLASS = { orange: 'c-orange', green: 'c-green', teal: 'c-teal', navy: 'c-navy' };
  var SCREENS = ['home', 'sem', 'unit', 'daily', 'stages', 'concept', 'quiz', 'result', 'wrong', 'att', 'stickers', 'settings'];
  var K = {
    score: 'ms_score_total', bank: 'ms_wrongbank', tickets: 'ms_tickets',
    start: 'ms_start_date', pin: 'ms_parent_pin', sound: 'ms_sound_off', cur: 'ms_cur_unit',
    types: 'ms_type_stats', bgm: 'ms_bgm_on', sem: 'ms_cur_sem', stickers: 'ms_stickers'
  };

  /* ---------- 저장 헬퍼 ---------- */
  var ls = window.localStorage;
  function getLS(k) { try { return ls.getItem(k); } catch (e) { return null; } }
  function setLS(k, v) { try { ls.setItem(k, String(v)); } catch (e) {} }
  function delLS(k) { try { ls.removeItem(k); } catch (e) {} }
  function getNum(k) { var n = Number(getLS(k)); return isFinite(n) && n > 0 ? Math.floor(n) : 0; }
  function ssGet(k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { window.sessionStorage.setItem(k, String(v)); } catch (e) {} }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(id) { return document.getElementById(id); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function parseYMD(s) { var p = String(s).split('-'); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12, 0, 0); }
  function todayStr() { return ymd(new Date()); }
  function fmtKoDate(ds) { var d = parseYMD(ds); return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; }
  function nowHM() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function fmtNum(n) { return String(Math.floor(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function closestEl(el, sel) {
    while (el && el !== document) {
      if (el.matches && el.matches(sel)) return el;
      el = el.parentNode;
    }
    return null;
  }

  /* ---------- 단원 / 문제 인덱스 ---------- */
  var unitMap = {};
  var unitQ = {};
  var unitSub = {};
  UNITS.forEach(function (u) { unitMap[u.id] = u; });
  /* ---------- 학기(초등수학 1-1 · 1-2) — 2027-01-01 개편: 홈에서 학기 카드를 고르면 단원 선택 화면으로 들어가요 ----------
     학기 목록은 등록된 단원(gradeLabel)에서 자동으로 모아요 — 2-1, 2-2 단원을 더하면 학기 카드도 저절로 늘어나요. */
  var SEM_META = {
    '1-1': { emoji: '📘', name: '초등수학 1-1' },
    '1-2': { emoji: '📗', name: '초등수학 1-2' }
  };
  function semOf(u) { return (u && u.gradeLabel) || '1-1'; }
  function unitsOf(sem) { return UNITS.filter(function (u) { return semOf(u) === sem; }); }
  var SEM_LIST = [];
  UNITS.forEach(function (u) { var s = semOf(u); if (SEM_LIST.indexOf(s) < 0) SEM_LIST.push(s); });
  SEM_LIST.sort();
  function semMeta(sem) {
    var m = SEM_META[sem];
    return m || { emoji: '📙', name: '초등수학 ' + sem };
  }
  function semStats(sem) {
    var list = unitsOf(sem), total = 0, answered = 0;
    list.forEach(function (u) {
      prep(u);
      var pr = progress(u, u.questions.map(function (q) { return q.id; }));
      total += pr.total; answered += pr.answered;
    });
    return { units: list.length, total: total, answered: answered, pct: total ? Math.round(answered / total * 100) : 0 };
  }
  function prep(unit) {
    if (unitQ[unit.id]) return;
    var qm = {}, sm = {}, list = [];
    unit.questions.forEach(function (q, i) { qm[q.id] = q; list.push(q); });
    unit.stages.forEach(function (st) {
      st.subunits.forEach(function (sb) { sm[sb.id] = { sub: sb, stage: st }; });
    });
    unitQ[unit.id] = qm; unitSub[unit.id] = sm;
  }
  function qOf(unit, qid) { prep(unit); return unitQ[unit.id][qid]; }
  function subInfo(unit, sid) { prep(unit); return unitSub[unit.id][sid]; }
  function subQids(unit, sid) { return unit.questions.filter(function (q) { return q.subunit === sid; }).map(function (q) { return q.id; }); }
  function subLabelText(info) { var sb = info.sub; return sb.title.indexOf(sb.code) >= 0 ? sb.title : sb.code + ' ' + sb.title; }
  function stageQids(unit, st) { var out = []; st.subunits.forEach(function (sb) { out = out.concat(subQids(unit, sb.id)); }); return out; }
  function dayQids(unit, day) { var out = []; day.subunits.forEach(function (sid) { out = out.concat(subQids(unit, sid)); }); return out; }
  function stageOf(unit, st) { return st; }

  /* ---------- 진행 상황 (문제별 최신 결과 → 단계·소단원·Day 자동 연동) ---------- */
  function qKey(unit, qid) { return 'ms_q_' + unit.id + '_' + qid; }
  function qStat(unit, qid) { var v = getLS(qKey(unit, qid)); return v === '1' ? 1 : v === '0' ? 0 : -1; }
  function progress(unit, qids) {
    var answered = 0, ok = 0;
    qids.forEach(function (id) { var s = qStat(unit, id); if (s >= 0) { answered++; if (s === 1) ok++; } });
    var total = qids.length;
    var pct = total ? Math.round(answered / total * 100) : 0;
    var stars = 0;
    if (total && answered === total) { var r = ok / total; stars = r >= 1 ? 3 : r >= 0.7 ? 2 : 1; }
    return { total: total, answered: answered, ok: ok, pct: pct, done: total > 0 && answered === total, stars: stars };
  }
  function daysDone(unit) {
    var n = 0;
    unit.days.forEach(function (d) { if (progress(unit, dayQids(unit, d)).done) n++; });
    return n;
  }
  function recommendedDay(unit) {
    for (var i = 0; i < unit.days.length; i++) { if (!progress(unit, dayQids(unit, unit.days[i])).done) return unit.days[i]; }
    return unit.days[unit.days.length - 1];
  }
  function starsHtml(n) {
    var h = '<span class="stars" aria-label="별 ' + n + '개">';
    for (var i = 1; i <= 3; i++) h += '<span class="' + (i <= n ? 'on' : 'off') + '">' + (i <= n ? '★' : '☆') + '</span>';
    return h + '</span>';
  }

  /* ---------- 점수 · 티켓 ---------- */
  function totalScore() { return getNum(K.score); }
  function ticketList() {
    try { var a = JSON.parse(getLS(K.tickets) || '[]'); return Array.isArray(a) ? a.filter(function (t) { return t && t.goal; }) : []; } catch (e) { return []; }
  }
  function saveTickets(list) { setLS(K.tickets, JSON.stringify(list)); }
  function checkNewTickets() {
    var total = totalScore(), list = ticketList(), have = {}, added = [];
    list.forEach(function (t) { have[t.goal] = 1; });
    for (var g = 1000; g <= total; g += 1000) {
      if (!have[g]) {
        var t = { goal: g, code: 'MATH-' + g + '-' + (1000 + Math.floor(Math.random() * 9000)), at: todayStr() };
        list.push(t); added.push(t);
      }
    }
    if (added.length) { saveTickets(list); added.forEach(function (t) { state.ticketQueue.push(t); }); showNextTicket(); }
  }

  /* ---------- 오답 은행 ---------- */
  function bankList() {
    try { var a = JSON.parse(getLS(K.bank) || '[]'); return Array.isArray(a) ? a.filter(function (e) { return e && e.u && e.q; }) : []; } catch (e) { return []; }
  }
  function saveBank(list) { setLS(K.bank, JSON.stringify(list)); }
  function bankCount() { return validBankEntries().length; }
  function validBankEntries() {
    return bankList().filter(function (e) { var u = unitMap[e.u]; return !!(u && qOf(u, e.q)); });
  }
  function addBank(unitId, qid) {
    var list = bankList();
    for (var i = 0; i < list.length; i++) { if (list[i].u === unitId && list[i].q === qid) return; }
    var maxSeq = 0; list.forEach(function (e) { if (e.seq > maxSeq) maxSeq = e.seq; });
    list.push({ u: unitId, q: qid, seq: maxSeq + 1, at: todayStr() });
    saveBank(list);
  }
  function removeBank(unitId, qid) {
    var list = bankList().filter(function (e) { return !(e.u === unitId && e.q === qid); });
    saveBank(list);
  }

  /* ---------- 약점 보강: 유형별 오답 통계 (ms_type_stats) ----------
     · 첫 로드 때는 아무것도 쓰지 않아요. 틀리거나 맞힐 때만 기록합니다.
     · 같은 유형을 2번 이상 틀리면 '약점', 연속 3번 맞히면 '약점 극복!' (카운트 리셋) */
  function skillsMap() { return window.MS_SKILLS || {}; }
  function skillLabel(st) { var m = skillsMap()[st]; return m ? m.label : st; }
  function readTypeStats() {
    try { var o = JSON.parse(getLS(K.types) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; }
  }
  function saveTypeStats(o) { setLS(K.types, JSON.stringify(o)); }
  function recordType(st, correct) {
    if (!st) return null;
    var stats = readTypeStats();
    var s = stats[st] || { wrong: 0, streak: 0, ok: 0, total: 0, mastered: false, masteredAt: '' };
    s.wrong = Number(s.wrong) || 0; s.streak = Number(s.streak) || 0; s.ok = Number(s.ok) || 0; s.total = Number(s.total) || 0;
    s.total++;
    var ev = null;
    if (!correct) {
      s.wrong++; s.streak = 0; s.mastered = false; s.masteredAt = ''; ev = 'wrong';
    } else {
      s.ok++;
      if (s.wrong > 0) {
        s.streak++;
        if (s.streak >= 3) { s.wrong = 0; s.streak = 0; s.mastered = true; s.masteredAt = todayStr(); ev = 'mastered'; }
      }
    }
    stats[st] = s;
    saveTypeStats(stats);
    return ev;
  }
  function weakSkills(sem) {
    var stats = readTypeStats(), out = [];
    for (var st in stats) {
      if (Object.prototype.hasOwnProperty.call(stats, st) && stats[st] && Number(stats[st].wrong) >= 2) {
        var m = skillsMap()[st] || {};
        out.push({ st: st, label: skillLabel(st), wrong: Number(stats[st].wrong), unit: m.unit || '' });
      }
    }
    if (sem) out = out.filter(function (w) { var u = unitMap[w.unit]; return !!(u && semOf(u) === sem); });
    out.sort(function (a, b) { return b.wrong - a.wrong; });
    return out;
  }
  function masteredSkills(sem) {
    var stats = readTypeStats(), out = [];
    for (var st in stats) {
      if (Object.prototype.hasOwnProperty.call(stats, st) && stats[st] && stats[st].mastered && (skillsMap()[st])) {
        var m = skillsMap()[st] || {};
        var u = unitMap[m.unit];
        if (sem && !(u && semOf(u) === sem)) continue;
        out.push({ st: st, label: skillLabel(st), at: stats[st].masteredAt || '' });
      }
    }
    return out.slice(0, 4);
  }
  function weakCardHtml(sem) {
    var weak = weakSkills(sem || null);
    if (!weak.length) return '';
    var h = '<section class="weak-card" aria-label="약점 보강">' +
      '<div class="weak-head"><span class="weak-emoji" aria-hidden="true">🎯</span>' +
      '<div class="weak-ht"><b>약점 보강</b><span class="weak-sub">같은 유형을 2번 넘게 틀렸어요. 새 문제로 다시 연습해요!</span></div></div>' +
      '<div class="weak-list">';
    weak.slice(0, 3).forEach(function (w) {
      h += '<button type="button" class="weak-item" data-drill="' + esc(w.st) + '">' +
        '<span class="wi-main"><span class="wi-name">' + esc(w.label) + '</span>' +
        '<span class="wi-cnt">오답 ' + w.wrong + '번</span></span>' +
        '<span class="wi-go">3문제 더 풀기 →</span></button>';
    });
    h += '</div><p class="weak-note">같은 유형을 <b>연속 3문제</b> 맞히면 <b>약점 극복!</b>이 돼요.</p></section>';
    return h;
  }
  function masteredHtml(sem) {
    var ms = masteredSkills(sem || null);
    if (!ms.length) return '';
    var h = '<div class="mastered-strip" role="status"><span class="ms-badge">🏅 약점 극복!</span>';
    ms.forEach(function (m) { h += '<span class="ms-chip">' + esc(m.label) + '</span>'; });
    return h + '</div>';
  }

  /* ---------- 날짜별 학습 기록 ---------- */
  function newLog() { return { att: 0, at: '', ok: 0, bad: 0, rev: 0, revbad: 0, grad: 0, pts: 0, subs: {} }; }
  function readDayLog(date) {
    var raw = getLS('ms_log_' + date), o = null;
    if (raw) { try { o = JSON.parse(raw); } catch (e) { o = null; } }
    var base = newLog();
    if (!o || typeof o !== 'object') return base;
    base.att = o.att === 1 ? 1 : 0;
    base.at = typeof o.at === 'string' ? o.at : '';
    ['ok', 'bad', 'rev', 'revbad', 'grad', 'pts'].forEach(function (k) { var n = Number(o[k]); base[k] = isFinite(n) && n > 0 ? Math.floor(n) : 0; });
    if (o.subs && typeof o.subs === 'object') {
      for (var k2 in o.subs) { if (Object.prototype.hasOwnProperty.call(o.subs, k2)) base.subs[k2] = Math.floor(Number(o.subs[k2]) || 0); }
    }
    return base;
  }
  function saveDayLog(date, log) { if (date) setLS('ms_log_' + date, JSON.stringify(log)); }
  function isAtt(date) { return readDayLog(date).att === 1; }
  function ensureStart(date) { if (!getLS(K.start)) setLS(K.start, date); }
  function logDateKeys() {
    var out = [];
    try { for (var i = 0; i < ls.length; i++) { var k = ls.key(i); if (k && k.indexOf('ms_log_') === 0) out.push(k.slice(7)); } } catch (e) {}
    return out;
  }

  /* ---------- 소리 (AudioContext 확인 후 사용) ---------- */
  var audioCtx = null;
  function soundOn() { return getLS(K.sound) !== '1'; }
  function playSound(kind) {
    if (!soundOn()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended' && audioCtx.resume) audioCtx.resume();
      var t = audioCtx.currentTime + 0.01;
      function tone(type, f0, f1, start, dur, vol) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(f0, start);
        if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, start + dur);
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(vol, start + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(start); o.stop(start + dur + 0.03);
      }
      if (kind === 'ok') { tone('sine', 660, 660, t, 0.09, 0.13); tone('sine', 990, 990, t + 0.09, 0.14, 0.13); }
      else if (kind === 'no') { tone('triangle', 300, 190, t, 0.22, 0.13); }
      else if (kind === 'stamp') { tone('sine', 520, 800, t, 0.13, 0.14); }
      else if (kind === 'ticket') { tone('sine', 660, 660, t, 0.1, 0.13); tone('sine', 880, 880, t + 0.1, 0.1, 0.13); tone('sine', 1320, 1320, t + 0.2, 0.22, 0.13); }
      else if (kind === 'sticker') { tone('sine', 784, 784, t, 0.09, 0.13); tone('sine', 988, 988, t + 0.09, 0.09, 0.13); tone('sine', 1319, 1319, t + 0.18, 0.2, 0.13); }
    } catch (e) {}
  }

  /* ---------- 🎵 문제 풀 때 나오는 동요 (효과음과 따로 관리 · ms_bgm_on, 기본 켜짐) ----------
     · body 맨 위 <audio id="bgmAudio" src="./math-song.mp3" loop preload="none"> 하나만 써서
       홈 ↔ 문제 풀이 화면을 옮겨도 노래가 끊기지 않아요.
     · 브라우저 자동재생 정책 때문에 첫 터치·클릭·키 입력 때 play() 를 다시 시도해요. */
  var BGM_VOLUME = 0.35;
  function bgmOn() { return getLS(K.bgm) !== '0'; }
  function bgmLabel() { return bgmOn() ? '🎵 노래 켜짐' : '🔇 노래 꺼짐'; }
  function bgmBtnHtml(extraCls) {
    var on = bgmOn();
    return '<button type="button" class="bgm-btn' + (extraCls ? ' ' + extraCls : '') + (on ? '' : ' off') + '" data-bgm-btn aria-label="문제 풀 때 노래 ' + (on ? '끄기' : '켜기') + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + bgmLabel() + '</button>';
  }
  function bgmSetBtnText(el) {
    if (!el) return;
    var on = bgmOn();
    el.textContent = bgmLabel();
    if (el.setAttribute) el.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (el.classList) el.classList.toggle('off', !on);
  }
  /* 2027-01-01: 노래는 문제 푸는 화면(quiz)에서만 재생해요.
     · 홈(home)·1일 학습지 목록(daily)·단계별(stages)·개념(concept)·오답 목록(wrong)·출석부(att)·점수/설정(settings)·결과(result)에서는 자동 일시정지.
     · 노래 ON/OFF 토글 상태(ms_bgm_on)는 그대로 유지해요 (끄면 문제 화면에서도 안 나옴). */
  function bgmStudyScreen() { return !!(state && state.screen === 'quiz'); }
  function bgmPause() {
    var a = $('bgmAudio'); if (!a) return;
    try { if (!a.paused) a.pause(); } catch (e) {}
  }
  function bgmPlay() {
    var a = $('bgmAudio'); if (!a) return;
    try { a.volume = BGM_VOLUME; } catch (e) {}
    if (!bgmOn() || !bgmStudyScreen() || !a.paused) return;
    try {
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () {});
    } catch (e) {}
  }
  function bgmApply() {
    var a = $('bgmAudio'); if (!a) return;
    try { a.volume = BGM_VOLUME; } catch (e) {}
    if (bgmOn() && bgmStudyScreen()) bgmPlay();
    else bgmPause();
  }
  function toggleBgm() {
    setLS(K.bgm, bgmOn() ? '0' : '1');
    bgmApply();
    var nodes = document.querySelectorAll('[data-bgm-btn]');
    for (var i = 0; i < nodes.length; i++) bgmSetBtnText(nodes[i]);
  }
  var bgmGestureBound = false;
  function bgmBindGesture() {
    if (bgmGestureBound) return;
    bgmGestureBound = true;
    var kick = function () { if (bgmOn() && bgmStudyScreen()) bgmPlay(); };   /* 문제 화면일 때만 첫 터치 재생 */
    ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(function (ev) {
      try { document.addEventListener(ev, kick, { passive: true }); }
      catch (e) { try { document.addEventListener(ev, kick, false); } catch (e2) {} }
    });
  }

  /* =====================================================================
     🧸 스티커 도감 (39종 · 4테마)
     · 데이터는 ms-stickers.js(window.MS_STICKERS), 조건 판달은 기존 기록만 읽어요.
     · 새 저장 키는 ms_stickers 하나뿐 — { 스티커ID: 'YYYY-MM-DD' } 맵.
     · 이미 쌓인 기록으로 달성된 스티커는 앱 로드/도감 진입 때 소급 지급해요.
     ===================================================================== */
  function stickerDef() { return window.MS_STICKERS || { themes: [] }; }
  function stickerAll() {
    var out = [];
    (stickerDef().themes || []).forEach(function (th) { (th.items || []).forEach(function (it) { out.push(it); }); });
    return out;
  }
  function stickerTotal() { return stickerAll().length; }
  function readStickerMap() {
    try { var o = JSON.parse(getLS(K.stickers) || '{}'); return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {}; } catch (e) { return {}; }
  }
  function saveStickerMap(m) { setLS(K.stickers, JSON.stringify(m)); }
  function stickerOwnedCount() {
    var map = readStickerMap(), n = 0;
    stickerAll().forEach(function (it) { if (map[it.id]) n++; });
    return n;
  }
  function stickerStats() {
    var s = {
      score: totalScore(), okCount: 0, answered: 0, attDays: 0, attStreak: 0, reviewOk: 0, gradTotal: 0,
      weakDrill: 0, masteredCount: 0, bank: bankCount(), unitCleared: 0, unitTotal: UNITS.length,
      sem11Cleared: 0, sem12Cleared: 0, sem11Total: 0, sem12Total: 0, dayDone: {}, weekFull: 0, shapesDone: false
    };
    UNITS.forEach(function (u) {
      prep(u);
      var sem = semOf(u);
      if (sem === '1-1') s.sem11Total++; else if (sem === '1-2') s.sem12Total++;
      var pr = progress(u, u.questions.map(function (q) { return q.id; }));
      s.okCount += pr.ok; s.answered += pr.answered;
      if (pr.done) {
        s.unitCleared++;
        if (sem === '1-1') s.sem11Cleared++; else if (sem === '1-2') s.sem12Cleared++;
        if (u.id === 'shapes') s.shapesDone = true;
      }
      var all7 = true;
      u.days.forEach(function (d) {
        if (!progress(u, dayQids(u, d)).done) { all7 = false; return; }
        var m = /(\d+)/.exec(d.label || '');
        var n = m ? Number(m[1]) : 0;
        if (n >= 1 && n <= 7) s.dayDone[n] = (s.dayDone[n] || 0) + 1;
      });
      if (all7) s.weekFull++;
    });
    var attDates = [];
    logDateKeys().forEach(function (ds) {
      var lg = readDayLog(ds);
      if (lg.att === 1) { s.attDays++; attDates.push(ds); }
      s.reviewOk += lg.rev;
      s.gradTotal += lg.grad;
      for (var k in lg.subs) {
        if (Object.prototype.hasOwnProperty.call(lg.subs, k) && k.indexOf('🎯') === 0) s.weakDrill += lg.subs[k];
      }
    });
    attDates.sort();
    var best = 0, run = 0, prev = null;
    attDates.forEach(function (ds) {
      if (prev) {
        var diff = Math.round((parseYMD(ds) - parseYMD(prev)) / 86400000);
        run = (diff === 1) ? run + 1 : 1;
      } else run = 1;
      if (run > best) best = run;
      prev = ds;
    });
    s.attStreak = best;
    var ts = readTypeStats();
    for (var st in ts) {
      if (Object.prototype.hasOwnProperty.call(ts, st) && ts[st] && ts[st].mastered) s.masteredCount++;
    }
    return s;
  }
  function collectStickers() {
    var map = readStickerMap(), s = null, out = [], changed = false, at = todayStr();
    (stickerDef().themes || []).forEach(function (th) {
      (th.items || []).forEach(function (it) {
        if (map[it.id]) return;
        if (!s) s = stickerStats();
        var ok = false;
        try { ok = !!(it.check && it.check(s)); } catch (e) { ok = false; }
        if (ok) { map[it.id] = at; out.push(it); changed = true; }
      });
    });
    if (changed) saveStickerMap(map);
    return out;
  }
  var stkToastQueue = [], stkToastTimer = 0, stkToastOn = false;
  function pumpStickerToast() {
    if (stkToastOn) return;
    var el = $('stickerToast'); if (!el) return;
    var it = stkToastQueue.shift(); if (!it) return;
    stkToastOn = true;
    el.innerHTML = '<span class="st-tx">🎉 새 스티커 획득!</span><span class="st-name">' + it.emoji + ' ' + esc(it.name) + '</span>';
    el.classList.add('show');
    if (stkToastTimer) window.clearTimeout(stkToastTimer);
    stkToastTimer = window.setTimeout(function () {
      stkToastTimer = 0;
      el.classList.remove('show');
      window.setTimeout(function () { stkToastOn = false; pumpStickerToast(); }, 300);
    }, 2800);
  }
  function queueStickerToasts(list) {
    if (!list || !list.length) return;
    list.forEach(function (it) { stkToastQueue.push(it); });
    pumpStickerToast();
  }
  function checkStickers(silent) {
    var got = collectStickers();
    if (got.length && !silent) { playSound('sticker'); queueStickerToasts(got); }
    return got;
  }
  function shortKoDate(ds) {
    var d = parseYMD(ds);
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
  }

  /* ---------- 토스트 · 모달 ---------- */
  var toastTimer = 0;
  function toast(msg) {
    var el = $('toast'); if (!el) return;
    el.textContent = msg; el.classList.add('show');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove('show'); toastTimer = 0; }, 2000);
  }
  function openModal(html) {
    state.modalOpen = true;
    var root = $('modalRoot');
    root.innerHTML = '<div class="modal-backdrop" id="modalBackdrop"></div><div class="modal-card" role="dialog" aria-modal="true">' + html + '</div>';
    root.hidden = false;
    document.body.classList.add('modal-open');
    var bd = $('modalBackdrop'); if (bd) bd.addEventListener('click', closeModal);
  }
  function closeModal() {
    state.modalOpen = false;
    var root = $('modalRoot'); root.hidden = true; root.innerHTML = '';
    document.body.classList.remove('modal-open');
    if (state.ticketQueue.length) { showNextTicket(); return; }
    var f = state.deferred; state.deferred = null;
    if (f) f();
  }
  function showNextTicket() {
    if (state.modalOpen || !state.ticketQueue.length) return;
    var t = state.ticketQueue.shift();
    playSound('ticket');
    openModal(
      '<div class="ticket-card"><div class="tk-emoji" aria-hidden="true">🎉</div>' +
      '<h3>' + fmtNum(t.goal) + '점 달성!</h3>' +
      '<div class="tk-code">' + esc(t.code) + '</div>' +
      '<p>엄마한테 보여 줘!<br>보상이 있을 거야!</p>' +
      '<button type="button" class="btn btn-primary btn-block" id="ticketOkBtn">확인</button></div>'
    );
    $('ticketOkBtn').addEventListener('click', closeModal);
  }

  /* ---------- 상태 ---------- */
  var state = {
    unit: null,
    screen: 'home',
    returnTo: 'stages',
    concept: null,
    quiz: null,
    qs: null,
    result: null,
    attMonth: null,
    modalOpen: false,
    deferred: null,
    ticketQueue: [],
    advTimer: 0,
    sem: '1-1'
  };

  function show(name) {
    state.screen = name;
    SCREENS.forEach(function (s) {
      var el = $('screen-' + s);
      if (el) el.hidden = (s !== name);
    });
    bgmApply();   /* 2027-01-01: 문제 풀이 화면(quiz)에서만 노래 재생 · 다른 화면은 자동 일시정지 */
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function refreshScoreLabels() {
    var els = document.querySelectorAll('.score-pill .sp-num');
    for (var i = 0; i < els.length; i++) els[i].textContent = fmtNum(totalScore()) + '점';
    var hs = $('homeScore'); if (hs) hs.textContent = '⭐ ' + fmtNum(totalScore()) + '점';
  }
  function topbarHtml(title, sub, back) {
    return '<div class="topbar">' +
      '<button type="button" class="back-btn" data-nav="' + (back || 'home') + '" aria-label="뒤로 가기">←</button>' +
      '<div class="tb-text"><h2 class="tb-title">' + esc(title) + '</h2><p class="tb-sub">' + esc(sub || '') + '</p></div>' +
      '<span class="score-pill">⭐ <span class="sp-num">' + fmtNum(totalScore()) + '점</span></span>' +
      bgmBtnHtml() +
      '</div>';
  }
  /* 학기 선택 화면·단원 학습 화면 상단 — 글자 많은 제목이 뭉개지지 않게 ← 뒤로 칩 + 제목 두 줄 구성 */
  function navHeaderHtml(back, backLabel, titleHtml, sub) {
    return '<div class="nav-top">' +
      '<button type="button" class="back-chip" data-nav="' + back + '">← ' + esc(backLabel) + '</button>' +
      '<span class="score-pill">⭐ <span class="sp-num">' + fmtNum(totalScore()) + '점</span></span>' +
      '</div>' +
      '<h2 class="screen-title">' + titleHtml + '</h2>' +
      (sub ? '<p class="screen-sub">' + esc(sub) + '</p>' : '');
  }
  function stageTabsHtml(unit, activeStageId, indicatorOnly) {
    var h = '<div class="stage-tabs' + (indicatorOnly ? ' indicator' : '') + '" role="tablist" aria-label="학습 단계">';
    unit.stages.forEach(function (st) {
      var cls = 'stab ' + COLOR_CLASS[st.color] + (st.id === activeStageId ? ' active' : '');
      if (indicatorOnly) h += '<div class="' + cls + '"><b>' + st.no + '단계</b><span>' + esc(st.short) + '</span></div>';
      else h += '<button type="button" class="' + cls + '" data-stab="' + st.id + '"><b>' + st.no + '단계</b><span>' + esc(st.short) + '</span></button>';
    });
    return h + '</div>';
  }

  /* =====================================================================
     홈 화면
     ===================================================================== */
  function unitStats(u) {
    prep(u);
    var pr = progress(u, u.questions.map(function (q) { return q.id; }));
    return { done: daysDone(u), total: u.days.length, pr: pr };
  }
  function dayMeta(unit) {
    var mn = 99, mx = 0, tmin = 99, tmax = 0;
    unit.days.forEach(function (d) {
      var n = dayQids(unit, d).length;
      if (n < mn) mn = n; if (n > mx) mx = n;
      if (d.minutes < tmin) tmin = d.minutes; if (d.minutes > tmax) tmax = d.minutes;
    });
    return { q: (mn === mx ? mn + '문항' : mn + '~' + mx + '문항'), min: (tmin === tmax ? tmin + '분' : tmin + '~' + tmax + '분') };
  }
  function renderHome() {
    var bank = bankCount();
    var attToday = isAtt(todayStr());
    var h = '';
    h += '<header class="hero">';
    h += '<div class="hero-top"><span class="app-name">📐 수학 놀이터</span>' +
      '<span class="score-pill" id="homeScore">⭐ ' + fmtNum(totalScore()) + '점</span>' +
      '<button type="button" class="icon-btn" id="soundBtn" aria-label="소리 켜기 또는 끄기">' + (soundOn() ? '🔊' : '🔇') + '</button></div>';
    h += '<div class="hero-tools">' + bgmBtnHtml() + '</div>';
    h += '</header>';

    /* 2027-01-01 개편: 홈에는 학기 카드(초등수학 1-1 / 1-2) 두 개만 크게 — 단원 카드는 학기 화면으로 완전히 분리 */
    h += '<section class="sem-pick" aria-label="학기 선택">' +
      '<div class="sem-head"><span class="section-label">학기 선택</span><span class="sem-hint">학기를 누르면 단원을 골라요</span></div>' +
      '<div class="sem-grid">';
    SEM_LIST.forEach(function (sem) {
      var meta = semMeta(sem), st = semStats(sem), on = sem === state.sem;
      h += '<button type="button" class="sem-card' + (on ? ' active' : '') + '" data-sem="' + sem + '" aria-label="' + esc(meta.name) + ' 단원 선택">' +
        '<span class="sc-emoji" aria-hidden="true">' + meta.emoji + '</span>' +
        '<span class="sc-name">' + esc(meta.name) + '</span>' +
        '<span class="sc-meta">' + st.units + '개 단원 · ' + st.total + '문제</span>' +
        '<span class="prog-bar sm"><i style="width:' + st.pct + '%"></i></span>' +
        '<span class="sc-done">완료 ' + st.answered + '/' + st.total + '</span>' +
        '<span class="sc-go">단원 선택 →</span>' +
        '</button>';
    });
    h += '</div></section>';

    h += weakCardHtml(null);
    h += masteredHtml(null);

    /* 2027-01-01: 홈 하단 4개 컴팩트 타일 — 폰 2×2 · 460px 이상 4×1 (한자 놀이터와 같은 균형) */
    var stkOwned = stickerOwnedCount(), stkTotal = stickerTotal();
    h += '<div class="home-tiles">' +
      '<button type="button" class="home-tile" data-nav="wrong"><span class="ht-icon" aria-hidden="true">📕</span><span class="ht-title">오답 모아 풀기</span><span class="ht-sub' + (bank ? ' alert' : '') + '">' + (bank ? bank + '문제' : '오답 없음') + '</span></button>' +
      '<button type="button" class="home-tile" data-nav="att"><span class="ht-icon" aria-hidden="true">🗓️</span><span class="ht-title">출석부</span><span class="ht-sub">' + (attToday ? '오늘 출석 완료' : '안 찍었어요') + '</span></button>' +
      '<button type="button" class="home-tile" data-nav="settings"><span class="ht-icon" aria-hidden="true">⭐</span><span class="ht-title">점수 · 설정</span><span class="ht-sub">1,000점 보상 티켓</span></button>' +
      '<button type="button" class="home-tile" data-nav="stickers"><span class="ht-icon" aria-hidden="true">🧸</span><span class="ht-title">스티커 도감</span><span class="ht-sub">' + stkOwned + '/' + stkTotal + '</span></button>' +
      '</div>';

    var el = $('screen-home'); el.innerHTML = h;
    var sb = $('soundBtn'); if (sb) sb.addEventListener('click', toggleSound);
  }
  function toggleSound() {
    setLS(K.sound, soundOn() ? '1' : '0');
    if (state.screen === 'home') renderHome();
    else if (state.screen === 'settings') renderSettings();
    toast(soundOn() ? '소리를 켰어요' : '소리를 껐어요');
  }

  /* =====================================================================
     학기 선택 화면 (초등수학 1-1 · 1-2) — 그 학기의 단원 카드 목록
     ===================================================================== */
  function renderSem() {
    var sem = state.sem;
    if (SEM_LIST.indexOf(sem) < 0) sem = SEM_LIST[0];
    var meta = semMeta(sem), st = semStats(sem);
    var h = navHeaderHtml('home', '홈으로', meta.emoji + ' ' + esc(meta.name),
      st.units + '개 단원 · ' + st.total + '문제 · 완료 ' + st.answered + '/' + st.total);
    h += '<div class="unit-list">';
    unitsOf(sem).forEach(function (u) {
      prep(u);
      var us = unitStats(u), pr = us.pr, done = pr.done;
      h += '<button type="button" class="unit-card' + (done ? ' done' : '') + '" data-unit="' + u.id + '">' +
        '<span class="uc-no">' + esc(u.unitLabel) + '</span>' +
        '<span class="uc-main">' +
          '<span class="uc-title">' + esc(u.title) + '</span>' +
          '<span class="uc-meta">' + pr.answered + '/' + pr.total + ' · ' + us.done + '/' + us.total + '일' +
            (done ? ' · <b class="uc-ok">✔ 완료</b>' : '') + '</span>' +
          '<span class="prog-bar sm"><i style="width:' + pr.pct + '%"></i></span>' +
        '</span>' +
        '<span class="uc-go" aria-hidden="true">' + (done ? '🏆' : '→') + '</span>' +
        '</button>';
    });
    h += '</div>';
    $('screen-sem').innerHTML = h;
  }

  /* =====================================================================
     단원 학습 화면 — 7일 진행 바 + 1일 학습지(주황) · 단계별 학습(남색)
     ===================================================================== */
  function renderUnit() {
    var unit = state.unit; prep(unit);
    var total7 = unit.days.length, done7 = daysDone(unit);
    var allDone = done7 === total7;
    var rec = recommendedDay(unit);
    var dm = dayMeta(unit);
    var h = navHeaderHtml('sem', '단원 목록', '초' + esc(unit.badge), '문제 ' + unit.questions.length + '개 · ' + unit.stages.length + '단계');
    h += '<section class="week-progress" aria-label="7일 학습 진행">' +
      '<div class="wp-head"><b>📅 ' + total7 + '일 중 <em>' + done7 + '일</em> 완료' + (allDone ? ' · 🎉 완주!' : '') + '</b><span>' + total7 + '일 코스 · 문제 ' + unit.questions.length + '개</span></div>' +
      '<span class="prog-bar"><i style="width:' + Math.round(done7 / total7 * 100) + '%"></i></span>' +
      (allDone ? '<p class="wp-note">' + total7 + '일을 모두 끝냈어요! 이제 <b>오답 모아 풀기</b>로 틀린 문제를 마무리해요.</p>' : '') + '</section>';

    h += '<button type="button" class="main-btn daily" data-nav="daily">' +
      '<span class="mb-emoji" aria-hidden="true">📅</span>' +
      '<span class="mb-body"><span class="mb-title">1일 학습지 <small>(' + total7 + '일 완성)</small></span>' +
      '<span class="mb-sub">하루 ' + dm.q + ' · 약 ' + dm.min + '</span>' +
      '<span class="mb-today">' + (allDone ? '🎉 ' + total7 + '일 완주! 오답 복습으로 마무리해요' : '오늘 추천: ' + esc(rec.label) + ' · ' + esc(rec.title)) + '</span></span>' +
      '<span class="mb-arrow" aria-hidden="true">→</span></button>';

    h += '<button type="button" class="main-btn stages" data-nav="stages">' +
      '<span class="mb-emoji" aria-hidden="true">📚</span>' +
      '<span class="mb-body"><span class="mb-title">단계별 학습</span>' +
      '<span class="mb-sub">개념 · 기본기 · 응용력 · 단원평가</span>' +
      '<span class="mb-today">' + unit.stages.length + '단계 · ' + unit.stages.reduce(function (n, s) { return n + s.subunits.length; }, 0) + '개 소단원</span></span>' +
      '<span class="mb-arrow" aria-hidden="true">→</span></button>';

    $('screen-unit').innerHTML = h;
  }

  /* ---------- 학기 카드(홈) → 학기 선택 화면 — 그 학기에서 마지막으로 보던 단원(없으면 첫 단원)을 기억해요 ---------- */
  function setSem(sem) {
    if (SEM_LIST.indexOf(sem) < 0) return;
    var list = unitsOf(sem);
    if (!list.length) return;
    state.sem = sem;
    ssSet(K.sem, sem);
    var saved = ssGet(K.cur + '_' + sem);
    if (sem === '1-1' && !saved) saved = ssGet(K.cur);
    state.unit = (saved && unitMap[saved] && semOf(unitMap[saved]) === sem) ? unitMap[saved] : list[0];
    prep(state.unit);
    ssSet(K.cur + '_' + sem, state.unit.id);
    if (sem === '1-1') ssSet(K.cur, state.unit.id);
    navTo('sem');
  }
  /* ---------- 단원 카드(학기 화면) → 단원 학습 화면 ---------- */
  function selectUnit(id) {
    if (!unitMap[id]) return;
    state.unit = unitMap[id]; prep(state.unit);
    state.sem = semOf(state.unit);
    ssSet(K.sem, state.sem);
    ssSet(K.cur + '_' + state.sem, id);
    if (state.sem === '1-1') ssSet(K.cur, id);   /* 기존 초1-1 저장 키 그대로 유지 */
    navTo('unit');
  }

  /* =====================================================================
     1일 학습지
     ===================================================================== */
  function renderDaily() {
    var unit = state.unit; prep(unit);
    var total7 = unit.days.length, done7 = daysDone(unit);
    var allDone = done7 === total7;
    var rec = recommendedDay(unit);
    var dm = dayMeta(unit);
    var h = topbarHtml('1일 학습지', unit.badge + ' · ' + total7 + '일 완성', 'unit');
    h += '<section class="week-progress"><div class="wp-head"><b>' + total7 + '일 중 <em>' + done7 + '일</em> 완료' + (allDone ? ' · 🎉 완주!' : '') + '</b><span>하루 ' + dm.q + ' · 약 ' + dm.min + '</span></div>' +
      '<span class="prog-bar"><i style="width:' + Math.round(done7 / total7 * 100) + '%"></i></span>' +
      (allDone ? '<p class="wp-note">' + total7 + '일을 모두 끝냈어요! 원하는 Day를 다시 풀거나 <b>오답 모아 풀기</b>로 마무리해요.</p>' : '') + '</section>';
    h += '<p class="lead">하루에 한 장씩 차근차근 풀어요. 여기서 푼 문제는 <b>단계별 학습</b> 진도와 오답에도 그대로 쌓여요.</p>';
    h += '<div class="day-grid">';
    unit.days.forEach(function (day) {
      var qids = dayQids(unit, day);
      var pr = progress(unit, qids);
      var isRec = !allDone && rec && rec.id === day.id;
      h += '<button type="button" class="day-card' + (pr.done ? ' done' : '') + (isRec ? ' rec' : '') + '" data-dayid="' + day.id + '">';
      h += '<span class="dc-top"><span class="dc-label">' + esc(day.label) + '</span>' + (isRec ? '<span class="dc-rec">오늘 추천</span>' : '') + '<span class="dc-check">' + (pr.done ? '✔ 완료' : '') + '</span></span>';
      h += '<span class="dc-title">' + esc(day.title) + '</span>';
      h += '<span class="dc-meta">' + qids.length + '문항 · 약 ' + day.minutes + '분</span>';
      h += '<span class="dc-tip">' + esc(day.tip) + '</span>';
      h += '<span class="dc-prog"><span class="prog-bar"><i style="width:' + pr.pct + '%"></i></span><span class="dc-num">' + pr.answered + '/' + pr.total + '</span>' + starsHtml(pr.stars) + '</span>';
      h += '</button>';
    });
    h += '</div>';
    $('screen-daily').innerHTML = h;
  }
  function startDay(dayId) {
    var unit = state.unit;
    var day = unit.days.filter(function (d) { return d.id === dayId; })[0];
    if (!day) return;
    startQuiz(unit, dayQids(unit, day), {
      title: '1일 학습지 · ' + day.label,
      label: day.label + ' · ' + day.title,
      from: 'daily'
    });
  }

  /* =====================================================================
     단계별 학습
     ===================================================================== */
  function renderStages() {
    var unit = state.unit; prep(unit);
    var h = topbarHtml('단계별 학습', unit.badge, 'unit');
    h += stageTabsHtml(unit, null, false);
    unit.stages.forEach(function (st) {
      var allIds = stageQids(unit, st);
      var pr = progress(unit, allIds);
      h += '<section class="stage-card ' + COLOR_CLASS[st.color] + '" id="stageCard_' + st.id + '">';
      h += '<div class="sc-head"><div class="sc-headline"><span class="sc-no">' + st.no + '단계</span><h2>' + esc(st.title) + '</h2></div>' +
        '<div class="sc-pr">' + starsHtml(pr.stars) + '<span>' + pr.answered + '/' + pr.total + '문제' + (pr.done ? ' · ✔ 완료' : '') + '</span></div></div>';
      h += '<p class="sc-desc">' + esc(st.desc) + '</p>';
      h += '<div class="sub-list">';
      st.subunits.forEach(function (sb) {
        var qids = subQids(unit, sb.id);
        var p = progress(unit, qids);
        h += '<button type="button" class="sub-row" data-sub="' + sb.id + '">';
        h += '<span class="sr-code">' + esc(sb.code) + '</span>';
        h += '<span class="sr-main"><span class="sr-title">' + esc(sb.title) + '</span>' +
          '<span class="sr-meta">' + qids.length + '문항 · ' + p.answered + '/' + qids.length + ' · ' + starsHtml(p.stars) + (p.done ? ' · <b class="sr-done">✔ 완료</b>' : '') + '</span>' +
          '<span class="prog-bar sm"><i style="width:' + p.pct + '%"></i></span></span>';
        h += '<span class="sr-go">' + (sb.concept ? '개념·문제' : (p.done ? '다시 풀기' : '풀기')) + ' →</span>';
        h += '</button>';
      });
      h += '</div></section>';
    });
    $('screen-stages').innerHTML = h;
  }
  function openSubunit(sid) {
    var unit = state.unit; prep(unit);
    var info = subInfo(unit, sid); if (!info) return;
    if (info.sub.concept) {
      state.concept = { sid: sid };
      state.returnTo = 'stages';
      renderConcept(); show('concept');
    } else {
      startQuiz(unit, subQids(unit, sid), {
        title: info.stage.no + '단계 · ' + info.stage.short,
        label: subLabelText(info),
        from: 'stages'
      });
    }
  }

  /* =====================================================================
     개념 화면 (개념이 있는 소단원 탭)
     ===================================================================== */
  function conceptStage(unit) {
    for (var i = 0; i < unit.stages.length; i++) {
      var st = unit.stages[i];
      for (var j = 0; j < st.subunits.length; j++) { if (st.subunits[j].concept) return st; }
    }
    return unit.stages[0];
  }
  function renderConcept() {
    var unit = state.unit; prep(unit);
    var st = conceptStage(unit);
    var sid = state.concept && state.concept.sid ? state.concept.sid : st.subunits[0].id;
    state.concept = { sid: sid };
    var info = subInfo(unit, sid);
    var qids = subQids(unit, sid);
    var h = topbarHtml(st.no + '단계 · ' + st.short, unit.badge, state.returnTo || 'stages');
    h += '<div class="subtabs" role="tablist" aria-label="소단원 개념">';
    st.subunits.forEach(function (sb) {
      if (!sb.concept) return;
      h += '<button type="button" class="subtab' + (sb.id === sid ? ' active' : '') + '" data-concept-tab="' + sb.id + '">' + esc(sb.code) + ' ' + esc(sb.title) + '</button>';
    });
    h += '</div>';
    h += '<article class="concept-body">' + info.sub.concept.html() + '</article>';
    h += '<div class="concept-foot"><button type="button" class="btn btn-primary ' + COLOR_CLASS[st.color] + ' btn-block" id="conceptQuizBtn">개념 확인 문제 풀기 · ' + qids.length + '문항 →</button></div>';
    $('screen-concept').innerHTML = h;
    var btn = $('conceptQuizBtn');
    if (btn) btn.addEventListener('click', function () {
      startQuiz(unit, qids, {
        title: st.no + '단계 · ' + st.short,
        label: subLabelText(info),
        from: state.returnTo || 'stages'
      });
    });
  }

  /* =====================================================================
     퀴즈 엔진
     ===================================================================== */
  function startQuiz(unit, qids, opts) {
    opts = opts || {};
    state.quiz = {
      mode: opts.mode || 'quiz',
      from: opts.from || 'home',
      title: opts.title || '학습',
      label: opts.label || '',
      items: qids.map(function (id) { return { u: unit.id, q: id }; }),
      idx: 0,
      results: [],
      mastered: false,
      autoDrilled: {}, autoQ: {}, autoCount: 0
    };
    show('quiz');
    renderQuestion();
  }
  function startReview(entries) {
    state.quiz = {
      mode: 'review',
      from: 'wrong',
      title: '오답 모아 풀기',
      label: '첫 시도에 맞히면 오답에서 졸업!',
      items: entries.map(function (e) { return { u: e.u, q: e.q }; }),
      idx: 0,
      results: [],
      mastered: false,
      autoDrilled: {}, autoQ: {}, autoCount: 0
    };
    show('quiz');
    renderQuestion();
  }
  /* 약점 보강: 같은 유형의 새 변형 문제 3개를 그 자리에서 만들어 바로 출제 */
  function startDrill(st) {
    var D = window.MS_DRILL;
    if (!D || !D.skills || !D.skills[st]) return;
    var meta = D.skills[st], unit = unitMap[meta.unit];
    if (!unit) return;
    var list = D.make(st, 3);
    if (!list.length) { toast('새 문제를 만들지 못했어요'); return; }
    state.quiz = {
      mode: 'drill', from: state.screen === 'wrong' ? 'wrong' : 'home',
      title: '🎯 약점 보강', label: skillLabel(st) + ' · 새 문제 ' + list.length + '개',
      items: list.map(function (q) { return { u: meta.unit, q: q.id }; }),
      drill: list, st: st, idx: 0, results: [], mastered: false
    };
    show('quiz');
    renderQuestion();
  }
  /* ---------- 🎯 약점 보강 자동 출제 ----------
     아이는 '약점 보강' 버튼을 누르지 않아요. 그래서 세션 도중 같은 유형을 또 틀려
     ms_type_stats[st].wrong 이 2 이상이 되는 순간, MS_DRILL.make(st, 3)으로 만든 새 변형 3문제를
     지금 세션 큐(quiz.items) 맨 뒤에 저절로 넣어 세션이 끝날 때까지 반드시 풀게 해요.
     · 한 세션에서 같은 유형은 딱 한 번만 (quiz.autoDrilled[st]) — 계속 틀려도 문제가 끝없이 늘지 않아요.
     · 자동 문제는 id 가 dr-… 이고 quiz.autoQ 에 보관해요. 채점은 수동 약점 보강과 같은 규칙
       (첫 시도 판정 · 정답 +1점 · 오답 0점 · 오답 은행 미저장 · 유형 통계 streak/mastered 반영). */
  var AUTO_DRILL_N = 3;
  function autoQOf(quiz, item) { return (quiz && item && item.auto && quiz.autoQ) ? quiz.autoQ[item.q] : null; }
  function maybeAutoDrill(st, quiz) {
    if (!quiz || !st || quiz.mode === 'drill') return 0;
    if (quiz.mode !== 'quiz' && quiz.mode !== 'review') return 0;
    var D = window.MS_DRILL;
    if (!D || typeof D.make !== 'function' || !D.skills || !D.skills[st]) return 0;
    var ts = readTypeStats()[st];
    if (!ts || (Number(ts.wrong) || 0) < 2) return 0;
    if (!quiz.autoDrilled) quiz.autoDrilled = {};
    if (quiz.autoDrilled[st]) return 0;              /* 같은 세션·같은 유형은 한 번만 넣어요 */
    var meta = D.skills[st], unit = unitMap[meta.unit];
    if (!unit) return 0;
    quiz.autoDrilled[st] = true;
    var list = [];
    try { list = D.make(st, AUTO_DRILL_N) || []; } catch (e) { list = []; }
    if (!list.length) return 0;
    if (!quiz.autoQ) quiz.autoQ = {};
    list.forEach(function (dq, i) {
      dq.auto = true;
      dq.label = '약점 보강 자동 ' + (i + 1);
      quiz.autoQ[dq.id] = dq;
      quiz.items.push({ u: meta.unit, q: dq.id, auto: true, st: st });
    });
    quiz.autoCount = (quiz.autoCount || 0) + list.length;
    toast('같은 유형을 두 번 틀려서 연습 문제 ' + list.length + '개를 뒤에 넣었어요!');
    return list.length;
  }
  function curItem() { return state.quiz.items[state.quiz.idx]; }
  function curUnit() { return unitMap[curItem().u]; }
  function curQ() {
    var quiz = state.quiz;
    if (quiz && quiz.mode === 'drill' && quiz.drill) return quiz.drill[quiz.idx];
    var item = curItem(), aq = autoQOf(quiz, item);
    if (aq) return aq;
    return qOf(curUnit(), item.q);
  }

  function optName(o) {
    if (o.name) return o.name;
    if (o.shape) return SHAPE_NAME[o.shape];
    if (o.art && A.ITEMS[o.art]) return A.ITEMS[o.art].name;
    if (o.work) return A.workName(o.work);
    return '';
  }
  function optArtHtml(o, cls) {
    if (o.work) return '<span class="opt-art work"><svg class="art work" viewBox="0 0 240 236" role="img" aria-label="' + esc(o.work) + '">' + A.work(o.work).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</svg></span>';
    if (o.art) return '<span class="opt-art">' + A.art(o.art) + '</span>';
    if (o.shape) return '<span class="opt-art">' + A.shape(o.shape) + '</span>';
    return '';
  }
  function hasArt(o) { return !!(o.art || o.shape || o.work); }
  function optLabel(q, i) { var o = q.opts[i]; var sym = q.sym ? (SYMS[i] || '') : (o.sym || ''); return (sym ? sym + '. ' : '') + optName(o); }
  function kindName(q) {
    return { choice: '고르기', multi: '모두 고르기', ox: 'O / X', match: '선 잇기', steps: '서술형', maze: '미로' }[q.kind] || '';
  }

  function newQuestionState(q) {
    return {
      answered: false,
      multi: [],
      match: { pairs: {}, selLeft: null },
      stepsSel: q.kind === 'steps' ? q.steps.map(function () { return null; }) : [],
      maze: q.kind === 'maze' ? { visited: [q.maze.solution[0]], done: false, cells: q.maze.cells } : null
    };
  }

  function renderQuestion() {
    var quiz = state.quiz; if (!quiz) return;
    var item = quiz.items[quiz.idx];
    var unit = unitMap[item.u]; prep(unit);
    var autoQ = autoQOf(quiz, item);
    var q = (quiz.mode === 'drill' && quiz.drill) ? quiz.drill[quiz.idx] : (autoQ || qOf(unit, item.q));
    state.qs = newQuestionState(q);
    var info = subInfo(unit, q.subunit);
    var stage = info ? info.stage : null;
    var total = quiz.items.length;
    var pct = Math.round(quiz.idx / total * 100);

    var h = '';
    h += '<div class="topbar">' +
      '<button type="button" class="back-btn" data-nav="' + quiz.from + '" aria-label="그만 풀기">←</button>' +
      '<div class="tb-text"><h2 class="tb-title">' + esc(quiz.title) + '</h2><p class="tb-sub">' + esc(quiz.label) + '</p></div>' +
      '<span class="score-pill">⭐ <span class="sp-num">' + fmtNum(totalScore()) + '점</span></span>' +
      bgmBtnHtml() +
      '</div>';
    if (autoQ) {
      h += '<div class="auto-badge" role="status"><span class="ab-emoji" aria-hidden="true">🎯</span>' +
        '<span class="ab-text"><b>약점 보강 자동 출제</b><span class="ab-sub">' + esc(skillLabel(q.st)) + ' · 아까 틀린 유형이에요</span></span></div>';
    }
    if (quiz.mode === 'quiz' && stage && !autoQ) h += stageTabsHtml(unit, stage.id, true);
    h += '<div class="qprog"><div class="qprog-row"><span>문제 <b>' + (quiz.idx + 1) + '</b> / ' + total + '</span>' +
      '<span>' + esc(q.label || subLabelText(info)) + '</span></div>' +
      '<span class="prog-bar sm"><i style="width:' + pct + '%"></i></span></div>';

    /* 2027-01-02: 태블릿 가로(landscape)에서 왼쪽(문제 배지·질문·그림) | 오른쪽(보기·확인) 2단으로 펼쳐지도록 두 묶음으로 감싸요.
       세로(portrait)에서는 CSS(display:contents)로 예전처럼 위→아래로 그대로 이어져요. */
    h += '<article class="qcard' + (quiz.mode === 'review' ? ' review' : '') + (autoQ ? ' auto' : '') + '" id="qCard" data-qid="' + esc(q.id) + '" data-kind="' + esc(q.kind) + '">';
    h += '<div class="q-left"><div class="q-tagrow">';
    if (!autoQ && quiz.mode === 'review' && info) h += '<span class="q-tag">' + esc(info.stage.no + '단계 ' + subLabelText(info)) + '</span>';
    else if (q.label) h += '<span class="q-tag' + (autoQ ? ' auto' : '') + '">' + esc(q.label) + '</span>';
    h += '<span class="q-tag kind">' + kindName(q) + '</span></div>';
    h += '<p class="q-prompt">' + q.prompt + '</p>';
    if (q.visual) h += '<div class="q-visual">' + q.visual() + '</div>';
    h += '</div>';
    h += '<div class="q-right">' + renderBody(q) + '<div class="feedback" id="feedback" aria-live="polite"></div></div>';
    h += '</article>';
    $('screen-quiz').innerHTML = h;
    bindQuestion(q);
    refreshScoreLabels();
  }

  function renderBody(q) {
    var h = '';
    if (q.kind === 'choice' || q.kind === 'multi') {
      var allArt = q.opts.every(hasArt);
      if (allArt) {
        var cols = (q.opts.length <= 3 ? ' cols-3' : '') + ' opt-n' + q.opts.length;
        h += '<div class="opt-grid' + cols + '">';
        q.opts.forEach(function (o, i) { h += optButtonHtml(q, i); });
        h += '</div>';
      } else {
        h += '<div class="opt-list">';
        q.opts.forEach(function (o, i) { h += optButtonHtml(q, i); });
        h += '</div>';
      }
      if (q.kind === 'multi') {
        h += '<div class="q-actions"><button type="button" class="btn btn-primary btn-block" id="confirmBtn" disabled>확인</button>' +
          '<p class="match-help">고른 답을 모두 확인한 뒤 <b>확인</b>을 눌러요.</p></div>';
      }
    } else if (q.kind === 'ox') {
      h += '<div class="ox-row">' +
        '<button type="button" class="ox-btn o" data-ox="O" aria-label="맞아요 O">O</button>' +
        '<button type="button" class="ox-btn x" data-ox="X" aria-label="틀려요 X">X</button></div>';
    } else if (q.kind === 'match') {
      h += matchHtml(q);
      h += '<div class="q-actions"><button type="button" class="btn btn-primary btn-block" id="confirmBtn" disabled>확인</button></div>';
    } else if (q.kind === 'steps') {
      h += stepsHtml(q);
      h += '<div class="q-actions"><button type="button" class="btn btn-primary btn-block" id="confirmBtn" disabled>확인</button></div>';
    } else if (q.kind === 'maze') {
      h += '<div class="q-actions"><button type="button" class="btn btn-ghost btn-block" id="mazeReset">처음 칸으로 되돌리기</button></div>';
    }
    if (q.note) {
      h += '<div class="note-zone"><button type="button" class="note-toggle" id="noteToggle" aria-expanded="false">💡 핵심 NOTE 보기</button>' +
        '<div class="note-box" id="noteBox" hidden>' + q.note + '</div></div>';
    }
    return h;
  }
  function optButtonHtml(q, i) {
    var o = q.opts[i];
    var art = optArtHtml(o);
    var sym = q.sym ? (SYMS[i] || '') : (o.sym || '');
    var cls = 'opt ' + (art ? 'tile' : 'text');
    var h = '<button type="button" class="' + cls + '" data-i="' + i + '" aria-pressed="false">';
    if (sym) h += '<span class="opt-sym">' + sym + '</span>';
    if (art) h += art;
    h += '<span class="opt-name">' + esc(optName(o)) + '</span></button>';
    return h;
  }
  function matchItemInner(it) {
    var art = '';
    if (it.work) art = '<span class="mi-art">' + A.work(it.work) + '</span>';
    else if (it.art) art = '<span class="mi-art">' + A.art(it.art) + '</span>';
    else if (it.shape) art = '<span class="mi-art">' + A.shape(it.shape) + '</span>';
    return art + '<span class="mi-text">' + esc(it.text || '') + '</span>';
  }
  function matchHtml(q) {
    var m = q.match, h = '<div class="match-wrap" id="matchWrap"><svg class="match-lines" id="matchLines" aria-hidden="true"></svg>';
    h += '<div class="match-col left">';
    m.left.forEach(function (it, i) { h += '<button type="button" class="m-item left" data-side="L" data-i="' + i + '">' + matchItemInner(it) + '</button>'; });
    h += '</div><div class="match-col right">';
    m.right.forEach(function (it, j) { h += '<button type="button" class="m-item right" data-side="R" data-i="' + j + '">' + matchItemInner(it) + '</button>'; });
    h += '</div></div><p class="match-help">왼쪽을 누르고 이어 줄 오른쪽을 눌러요. 다시 이으려면 왼쪽을 다시 누르면 돼요.</p>';
    return h;
  }
  function stepsHtml(q) {
    var h = '<div class="steps">';
    q.steps.forEach(function (st, si) {
      h += '<div class="step" data-step="' + si + '"><div class="step-q">' + st.q + '</div><div class="chip-row">';
      st.opts.forEach(function (op, oi) {
        h += '<button type="button" class="chip step-chip" data-step="' + si + '" data-opt="' + oi + '" aria-pressed="false">' + esc(op) + '</button>';
      });
      h += '</div></div>';
    });
    return h + '</div>';
  }

  /* ---------- 퀴즈 이벤트 바인딩 ---------- */
  function bindQuestion(q) {
    var root = $('screen-quiz');
    var nt = $('noteToggle');
    if (nt) nt.addEventListener('click', function () {
      var box = $('noteBox'); if (!box) return;
      var open = box.hidden;
      box.hidden = !open;
      nt.setAttribute('aria-expanded', open ? 'true' : 'false');
      nt.textContent = open ? '💡 핵심 NOTE 접기' : '💡 핵심 NOTE 보기';
    });
    if (q.kind === 'choice') {
      var opts = root.querySelectorAll('.opt[data-i]');
      for (var i = 0; i < opts.length; i++) opts[i].addEventListener('click', onChoiceClick);
    } else if (q.kind === 'ox') {
      var oxs = root.querySelectorAll('.ox-btn');
      for (var j = 0; j < oxs.length; j++) oxs[j].addEventListener('click', onOxClick);
    } else if (q.kind === 'multi') {
      var mopts = root.querySelectorAll('.opt[data-i]');
      for (var k = 0; k < mopts.length; k++) mopts[k].addEventListener('click', onMultiClick);
      var cb = $('confirmBtn'); if (cb) cb.addEventListener('click', submitMulti);
    } else if (q.kind === 'match') {
      bindMatch(q);
      var cm = $('confirmBtn'); if (cm) cm.addEventListener('click', submitMatch);
    } else if (q.kind === 'steps') {
      var chips = root.querySelectorAll('.step-chip');
      for (var c = 0; c < chips.length; c++) chips[c].addEventListener('click', onStepChipClick);
      var cs = $('confirmBtn'); if (cs) cs.addEventListener('click', submitSteps);
    } else if (q.kind === 'maze') {
      initMaze(q);
    }
  }

  /* ---------- 고르기 / O·X ---------- */
  function onChoiceClick(ev) {
    var q = curQ(); if (state.qs.answered) return;
    var i = Number(ev.currentTarget.getAttribute('data-i'));
    var correct = (i === q.ans);
    var opts = document.querySelectorAll('#screen-quiz .opt[data-i]');
    for (var k = 0; k < opts.length; k++) {
      var n = opts[k], idx = Number(n.getAttribute('data-i'));
      n.disabled = true;
      if (idx === q.ans) n.classList.add('ok');
      else if (idx === i) n.classList.add('no');
      else n.classList.add('dim');
    }
    judge(correct);
  }
  function onOxClick(ev) {
    var q = curQ(); if (state.qs.answered) return;
    var val = ev.currentTarget.getAttribute('data-ox');
    var correct = (val === q.ans);
    var btns = document.querySelectorAll('#screen-quiz .ox-btn');
    for (var k = 0; k < btns.length; k++) {
      var n = btns[k], v = n.getAttribute('data-ox');
      n.disabled = true;
      if (v === q.ans) n.classList.add('ok');
      else if (v === val) n.classList.add('no');
      else n.classList.add('dim');
    }
    judge(correct);
  }

  /* ---------- 모두 고르기 ---------- */
  function onMultiClick(ev) {
    var q = curQ(); if (state.qs.answered) return;
    var i = Number(ev.currentTarget.getAttribute('data-i'));
    var arr = state.qs.multi, pos = arr.indexOf(i);
    if (pos >= 0) arr.splice(pos, 1); else arr.push(i);
    ev.currentTarget.classList.toggle('sel', pos < 0);
    ev.currentTarget.setAttribute('aria-pressed', pos < 0 ? 'true' : 'false');
    var cb = $('confirmBtn'); if (cb) cb.disabled = arr.length === 0;
  }
  function submitMulti() {
    var q = curQ(); if (state.qs.answered) return;
    var sel = state.qs.multi.slice().sort(function (a, b) { return a - b; });
    var ans = q.ans.slice().sort(function (a, b) { return a - b; });
    var correct = sel.length === ans.length && sel.every(function (v, i) { return v === ans[i]; });
    var opts = document.querySelectorAll('#screen-quiz .opt[data-i]');
    for (var k = 0; k < opts.length; k++) {
      var n = opts[k], idx = Number(n.getAttribute('data-i'));
      n.disabled = true;
      var inAns = ans.indexOf(idx) >= 0, inSel = sel.indexOf(idx) >= 0;
      if (inAns) n.classList.add('ok');
      else if (inSel) n.classList.add('no');
      else n.classList.add('dim');
      n.classList.remove('sel');
    }
    var cb = $('confirmBtn'); if (cb) cb.disabled = true;
    judge(correct);
  }

  /* ---------- 선 잇기 ---------- */
  function bindMatch(q) {
    var items = document.querySelectorAll('#screen-quiz .m-item');
    for (var k = 0; k < items.length; k++) {
      items[k].addEventListener('click', function (ev) {
        if (state.qs.answered) return;
        var n = ev.currentTarget;
        var side = n.getAttribute('data-side'), i = Number(n.getAttribute('data-i'));
        var ms = state.qs.match;
        if (side === 'L') {
          ms.selLeft = (ms.selLeft === i) ? null : i;
        } else {
          if (ms.selLeft === null) return;
          for (var key in ms.pairs) { if (Object.prototype.hasOwnProperty.call(ms.pairs, key) && ms.pairs[key] === i) delete ms.pairs[key]; }
          ms.pairs[ms.selLeft] = i;
          ms.selLeft = null;
        }
        paintMatch(q);
      });
    }
    window.setTimeout(function () { if (state.qs && !state.qs.answered) paintMatch(q); }, 0);
  }
  function paintMatch(q) {
    var ms = state.qs.match;
    var lefts = document.querySelectorAll('#screen-quiz .m-item[data-side="L"]');
    var rights = document.querySelectorAll('#screen-quiz .m-item[data-side="R"]');
    var usedR = {};
    for (var lk in ms.pairs) { if (Object.prototype.hasOwnProperty.call(ms.pairs, lk)) usedR[ms.pairs[lk]] = 1; }
    for (var i = 0; i < lefts.length; i++) {
      var ln = lefts[i];
      ln.classList.toggle('sel', ms.selLeft === i);
      ln.classList.toggle('paired', ms.pairs[i] !== undefined);
    }
    for (var j = 0; j < rights.length; j++) rights[j].classList.toggle('paired', !!usedR[j]);
    var cb = $('confirmBtn');
    if (cb && !state.qs.answered) cb.disabled = Object.keys(ms.pairs).length < q.match.left.length;
    if (!state.qs.answered) drawMatchLines(q);
  }
  function drawMatchLines(q) {
    var wrap = $('matchWrap'), svg = $('matchLines');
    if (!wrap || !svg) return;
    var wr = wrap.getBoundingClientRect();
    var w = Math.max(1, Math.round(wr.width)), h = Math.max(1, Math.round(wr.height));
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.setAttribute('width', w); svg.setAttribute('height', h);
    var ms = state.qs.match, answered = state.qs.answered, out = '';
    function edge(el, side) {
      var r = el.getBoundingClientRect();
      return { x: (side === 'L' ? r.right : r.left) - wr.left, y: r.top + r.height / 2 - wr.top };
    }
    function curve(a, b, col, width, dash) {
      var mx = (a.x + b.x) / 2;
      return '<path d="M' + a.x + ' ' + a.y + ' C' + mx + ' ' + a.y + ' ' + mx + ' ' + b.y + ' ' + b.x + ' ' + b.y + '" fill="none" stroke="' + col + '" stroke-width="' + width + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>';
    }
    q.match.left.forEach(function (_, i) {
      var le = document.querySelector('#screen-quiz .m-item[data-side="L"][data-i="' + i + '"]');
      if (!le) return;
      var lj = ms.pairs[i];
      if (lj !== undefined) {
        var re = document.querySelector('#screen-quiz .m-item[data-side="R"][data-i="' + lj + '"]');
        if (re) {
          var good = lj === q.match.ans[i];
          var col = answered ? (good ? '#1E7A50' : '#B3301F') : '#2F6FB5';
          out += curve(edge(le, 'L'), edge(re, 'R'), col, answered ? 5 : 4, answered && !good ? '7 6' : '');
        }
      }
      if (answered && lj !== q.match.ans[i]) {
        var re2 = document.querySelector('#screen-quiz .m-item[data-side="R"][data-i="' + q.match.ans[i] + '"]');
        if (re2) out += curve(edge(le, 'L'), edge(re2, 'R'), '#1E7A50', 4, '2 6');
      }
    });
    svg.innerHTML = out;
  }
  function submitMatch() {
    var q = curQ(); if (state.qs.answered) return;
    var ms = state.qs.match;
    var allOk = q.match.left.every(function (_, i) { return ms.pairs[i] === q.match.ans[i]; });
    var lefts = document.querySelectorAll('#screen-quiz .m-item[data-side="L"]');
    var rights = document.querySelectorAll('#screen-quiz .m-item[data-side="R"]');
    for (var i = 0; i < lefts.length; i++) {
      var okL = ms.pairs[i] === q.match.ans[i];
      lefts[i].disabled = true;
      lefts[i].classList.remove('sel');
      lefts[i].classList.add(okL ? 'ok' : 'no');
      var rj = ms.pairs[i];
      if (rj !== undefined && rights[rj]) { rights[rj].disabled = true; rights[rj].classList.add(okL ? 'ok' : 'no'); }
    }
    for (var j = 0; j < rights.length; j++) {
      rights[j].disabled = true;
      if (!rights[j].classList.contains('ok') && !rights[j].classList.contains('no')) rights[j].classList.add('dim');
    }
    var cb = $('confirmBtn'); if (cb) cb.disabled = true;
    judge(allOk);
    drawMatchLines(q);
  }

  /* ---------- 서술형 단계 ---------- */
  function onStepChipClick(ev) {
    var q = curQ(); if (state.qs.answered) return;
    var si = Number(ev.currentTarget.getAttribute('data-step'));
    var oi = Number(ev.currentTarget.getAttribute('data-opt'));
    state.qs.stepsSel[si] = oi;
    var chips = document.querySelectorAll('#screen-quiz .step-chip[data-step="' + si + '"]');
    for (var k = 0; k < chips.length; k++) {
      var on = Number(chips[k].getAttribute('data-opt')) === oi;
      chips[k].classList.toggle('sel', on);
      chips[k].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var allSel = state.qs.stepsSel.every(function (v) { return v !== null; });
    var cb = $('confirmBtn'); if (cb) cb.disabled = !allSel;
  }
  function submitSteps() {
    var q = curQ(); if (state.qs.answered) return;
    var allOk = true;
    for (var si = 0; si < q.steps.length; si++) {
      var st = q.steps[si], sel = state.qs.stepsSel[si];
      if (sel !== st.ans) allOk = false;
      var chips = document.querySelectorAll('#screen-quiz .step-chip[data-step="' + si + '"]');
      for (var k = 0; k < chips.length; k++) {
        var oi = Number(chips[k].getAttribute('data-opt'));
        chips[k].disabled = true;
        chips[k].classList.remove('sel');
        if (oi === st.ans) chips[k].classList.add('ok');
        else if (oi === sel) chips[k].classList.add('no');
      }
    }
    var cb = $('confirmBtn'); if (cb) cb.disabled = true;
    judge(allOk);
  }

  /* ---------- 미로 ---------- */
  function mazeCenter(c, r) { return { x: 10 + c * 70 + 31, y: 10 + r * 70 + 31 }; }
  function initMaze(q) {
    var svg = $('mazeSvg'); if (!svg) return;
    var maze = q.maze, mz = state.qs.maze;
    var goal = maze.solution[maze.solution.length - 1];
    function cellEl(c, r) { return svg.querySelector('.mz-cell[data-c="' + c + '"][data-r="' + r + '"]'); }
    function poly(pts, attrs) {
      return '<polyline points="' + pts.map(function (p) { return p.x + ',' + p.y; }).join(' ') + '" fill="none" ' + attrs + '/>';
    }
    function paint() {
      var cells = svg.querySelectorAll('.mz-cell');
      for (var i = 0; i < cells.length; i++) cells[i].classList.remove('cur', 'bad');
      var cur = mz.visited[mz.visited.length - 1];
      var ce = cellEl(cur[0], cur[1]); if (ce) ce.classList.add('cur');
      var g = svg.querySelector('.mz-trail'); if (!g) return;
      g.innerHTML = mz.visited.length > 1 ? poly(mz.visited.map(function (p) { return mazeCenter(p[0], p[1]); }), 'stroke="#0E7A71" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"') : '';
    }
    function onCell(c, r) {
      if (state.qs.answered || mz.done) return;
      for (var v = 0; v < mz.visited.length; v++) { if (mz.visited[v][0] === c && mz.visited[v][1] === r) return; }
      var cur = mz.visited[mz.visited.length - 1];
      if (Math.abs(cur[0] - c) + Math.abs(cur[1] - r) !== 1) return;
      var nextIdx = mz.visited.length;
      var exp = maze.solution[nextIdx];
      if (exp && exp[0] === c && exp[1] === r) {
        mz.visited.push([c, r]);
        var isGoal = (c === goal[0] && r === goal[1]);
        paint();
        if (isGoal) {
          mz.done = true;
          var ge = cellEl(c, r); if (ge) ge.classList.add('done');
          judge(true);
        }
      } else {
        var be = cellEl(c, r); if (be) be.classList.add('bad');
        var g = svg.querySelector('.mz-trail');
        if (g) g.innerHTML += poly(maze.solution.map(function (p) { return mazeCenter(p[0], p[1]); }), 'stroke="#1E7A50" stroke-width="4" stroke-dasharray="8 6" stroke-linecap="round" stroke-linejoin="round"');
        judge(false);
      }
    }
    function handle(ev) {
      var g = closestEl(ev.target, '.mz-cell');
      if (!g) return;
      onCell(Number(g.getAttribute('data-c')), Number(g.getAttribute('data-r')));
    }
    svg.addEventListener('click', handle);
    svg.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); handle(ev); }
    });
    var reset = $('mazeReset');
    if (reset) reset.addEventListener('click', function () {
      if (state.qs.answered || mz.done) return;
      mz.visited = [maze.solution[0]];
      paint();
    });
    paint();
  }

  /* ---------- 정답 판정 · 점수 · 기록 ---------- */
  function correctAnswerText(q) {
    if (q.kind === 'choice') return optLabel(q, q.ans);
    if (q.kind === 'ox') return q.ans;
    if (q.kind === 'multi') return q.ans.map(function (i) { return optLabel(q, i); }).join(', ');
    if (q.kind === 'match') {
      return q.match.left.map(function (it, i) {
        var r = q.match.right[q.match.ans[i]];
        return (it.text || ('왼쪽 ' + (i + 1))) + ' → ' + (r.text || ('오른쪽 ' + (q.match.ans[i] + 1)));
      }).join(' / ');
    }
    if (q.kind === 'steps') return q.steps.map(function (st, i) { return (i + 1) + ') ' + st.opts[st.ans]; }).join('  ');
    if (q.kind === 'maze') {
      var cells = {};
      q.maze.cells.forEach(function (c) { cells[c.c + ',' + c.r] = c; });
      var names = { box: '상자', cyl: '원기둥', ball: '공', goal: '도착' };
      var seq = q.maze.solution.slice(1).map(function (p) {
        var c0 = cells[p[0] + ',' + p[1]] || {};
        if (c0.s === 'num') return String(c0.v);
        return names[c0.s] || '';
      });
      return seq.join(' → ');
    }
    return '';
  }

  function judge(correct) {
    var qs = state.qs; if (!qs || qs.answered) return;
    qs.answered = true;
    var quiz = state.quiz, item = curItem(), unit = unitMap[item.u], q = curQ();
    var date = todayStr(), log = readDayLog(date);
    ensureStart(date);
    var pts = 0, ev = null;
    var isAuto = !!autoQOf(quiz, item);
    if (quiz.mode === 'drill' || isAuto) {
      /* 약점 보강(수동 카드·자동 출제): 일반 규칙과 같은 첫 시도 판정·점수(+1/0). 오답 은행에는 넣지 않고 유형 통계에만 기록 */
      if (correct) { log.ok++; pts = 1; } else { log.bad++; }
      var dlab = (isAuto ? '🎯 약점 보강 자동 · ' : '🎯 약점 보강 · ') + skillLabel(q.st);
      log.subs[dlab] = (log.subs[dlab] || 0) + 1;
      ev = recordType(q.st, correct);
      if (ev === 'mastered') { quiz.mastered = true; quiz.masteredSt = q.st; toast('🏅 약점 극복! ' + skillLabel(q.st)); }
    } else if (quiz.mode === 'review') {
      if (correct) { setLS(qKey(unit, item.q), '1'); log.rev++; log.grad++; removeBank(item.u, item.q); pts = 1; }
      else { log.revbad++; }
      ev = recordType(q.st, correct);
      if (ev === 'mastered') { quiz.mastered = true; quiz.masteredSt = q.st; toast('🏅 약점 극복! ' + skillLabel(q.st)); }
    } else {
      setLS(qKey(unit, item.q), correct ? '1' : '0');
      if (correct) { log.ok++; pts = 1; }
      else { log.bad++; addBank(item.u, item.q); }
      var info = subInfo(unit, q.subunit);
      if (info) {
        var lab = info.stage.no + '단계 ' + subLabelText(info);
        log.subs[lab] = (log.subs[lab] || 0) + 1;
      }
      ev = recordType(q.st, correct);
      if (ev === 'mastered') { quiz.mastered = true; quiz.masteredSt = q.st; toast('🏅 약점 극복! ' + skillLabel(q.st)); }
    }
    if (pts > 0) { setLS(K.score, totalScore() + pts); log.pts += pts; }
    saveDayLog(date, log);
    quiz.results.push({ u: item.u, q: item.q, ok: correct, auto: isAuto });
    /* 🎯 약점 보강 자동 출제: 이 답으로 그 유형의 오답이 2번 이상이 됐으면 새 변형 3문제를 지금 세션 뒤에 넣어요 */
    if (!correct && !isAuto) maybeAutoDrill(q.st, quiz);
    playSound(correct ? 'ok' : 'no');
    showFeedback(correct);
    refreshScoreLabels();
    checkNewTickets();
    checkStickers();   /* 새 스티커가 열리면 🎉 토스트 */
    scheduleAdvance(correct ? 1000 : 1300);
  }

  function showFeedback(correct) {
    var q = curQ(), fb = $('feedback'); if (!fb) return;
    var quiz = state.quiz;
    if (correct) {
      fb.className = 'feedback ok';
      fb.innerHTML = '<b>' + (quiz.mode === 'review' ? '정답이에요! 오답에서 졸업!' : '정답이에요!') + ' ⭐ +1점</b>' + (q.explain ? '<span>' + q.explain + '</span>' : '');
    } else {
      fb.className = 'feedback no';
      fb.innerHTML = '<b>아쉬워요!</b><span>정답은 <em>' + esc(correctAnswerText(q)) + '</em></span>' + (q.explain ? '<span>' + q.explain + '</span>' : '');
    }
  }

  function scheduleAdvance(ms) {
    if (state.advTimer) window.clearTimeout(state.advTimer);
    state.advTimer = window.setTimeout(function () {
      state.advTimer = 0;
      if (state.modalOpen) { state.deferred = advanceQuestion; return; }
      advanceQuestion();
    }, ms);
  }
  function advanceQuestion() {
    if (!state.quiz || state.screen !== 'quiz') return;
    var quiz = state.quiz;
    quiz.idx++;
    if (quiz.idx >= quiz.items.length) finishSession();
    else renderQuestion();
  }

  /* ---------- 세션 마무리 ---------- */
  function finishSession() {
    var quiz = state.quiz;
    var total = quiz.results.length;
    var ok = quiz.results.filter(function (r) { return r.ok; }).length;
    var date = todayStr(), log = readDayLog(date);
    ensureStart(date);
    var stamped = false;
    if (total > 0 && log.att !== 1) {
      log.att = 1; log.at = nowHM(); log.pts += 1; stamped = true;
      setLS(K.score, totalScore() + 1);
      playSound('stamp');
    }
    saveDayLog(date, log);
    refreshScoreLabels();
    checkNewTickets();
    checkStickers();   /* 출석 도장으로 열리는 스티커 */
    state.result = {
      mode: quiz.mode, title: quiz.title, label: quiz.label, from: quiz.from,
      total: total, ok: ok, stamped: stamped, grad: quiz.results.filter(function (r) { return r.ok; }).length,
      mastered: !!quiz.mastered, stLabel: quiz.st ? skillLabel(quiz.st) : (quiz.masteredSt ? skillLabel(quiz.masteredSt) : ''),
      autoCount: quiz.autoCount || 0
    };
    renderResult();
    show('result');
  }

  function renderResult() {
    var r = state.result; if (!r) return;
    var unit = state.unit;
    var ratio = r.total ? r.ok / r.total : 0;
    var stars = ratio >= 1 ? 3 : ratio >= 0.7 ? 2 : 1;
    var title, msg;
    if (r.mode === 'drill') {
      title = r.mastered ? '약점 극복!' : (r.ok === r.total ? '약점 보강 완료!' : (r.ok > 0 ? '한 걸음 나아갔어요!' : '한 번 더 도전해요!'));
      msg = r.mastered ? '같은 유형을 연속 3문제 맞혀서 약점을 극복했어요! 약점 목록에서 사라져요.' : (r.ok === r.total ? '새 변형 문제를 모두 맞혔어요!' : '틀린 문제의 핵심을 다시 보고 도전해요.');
    } else if (r.mode === 'review') {
      title = r.ok > 0 ? '오답 복습 완료!' : '오답 복습을 마쳤어요';
      msg = r.ok > 0 ? r.ok + '개 문제를 첫 시도에 맞혀 오답에서 졸업했어요!' : '아직 남은 오답이 있어요. 핵심 NOTE를 다시 읽고 도전해요!';
    } else if (stars === 3) { title = '완벽해요!'; msg = '모든 문제를 한 번에 맞혔어요!'; }
    else if (stars === 2) { title = '아주 잘했어요!'; msg = '조금만 더 다듬으면 완벽해져요.'; }
    else { title = '끝까지 풀었어요!'; msg = '틀린 문제는 오답 모아 풀기에서 다시 풀어 봐요.'; }

    var bank = bankCount();
    var h = topbarHtml(r.title, r.label, r.from);
    h += '<div class="result-card">';
    if (r.mode === 'drill') {
      h += '<div class="res-stars">' + (r.mastered ? '🏅' : '🎯') + '</div>';
    } else if (r.mode === 'review') {
      h += '<div class="res-stars">' + (r.ok > 0 ? '🎓' : '💪') + '</div>';
    } else {
      h += '<div class="res-stars">' + starsHtmlDisplay(stars) + '</div>';
    }
    h += '<h2 class="res-title">' + esc(title) + '</h2>';
    h += '<p class="res-msg">' + esc(msg) + '</p>';
    if (r.mode === 'drill' && r.mastered) h += '<div class="res-stamp">🏅 약점 극복! ' + esc(r.stLabel || '') + '</div>';
    h += '<div class="res-grid">' +
      '<div class="res-cell"><b>' + r.ok + '</b><span>맞힘</span></div>' +
      '<div class="res-cell"><b>' + (r.total - r.ok) + '</b><span>틀림</span></div>' +
      '<div class="res-cell"><b>' + bank + '</b><span>남은 오답</span></div>' +
      '<div class="res-cell"><b>' + (r.mode === 'review' ? r.ok : r.ok) + '</b><span>' + (r.mode === 'review' ? '졸업' : '얻은 점수') + '</span></div>' +
      '</div>';
    h += '<div class="res-stamp' + (r.stamped ? '' : ' off') + '">' + (r.stamped ? '✔ 출석 도장 찍음 · +1점!' : '오늘 출석 도장은 이미 찍었어요') + '</div>';
    if (r.autoCount && r.mode !== 'drill') h += '<div class="res-auto">🎯 약점 보강 자동 출제 ' + r.autoCount + '문제를 이어서 풀었어요</div>';
    if (r.mastered && r.mode !== 'drill' && r.stLabel) h += '<div class="res-auto ok">🏅 약점 극복! ' + esc(r.stLabel) + '</div>';
    h += '<div class="res-actions">';
    if (r.mode === 'drill') {
      var wk = weakSkills();
      h += '<button type="button" class="btn btn-primary btn-block" data-nav="home">홈으로</button>';
      if (wk.length) h += '<button type="button" class="btn btn-ghost btn-block" data-nav="wrong">아직 남은 약점 보기 · ' + wk.length + '개</button>';
    } else if (r.mode === 'review') {
      h += '<button type="button" class="btn btn-primary btn-block" data-nav="home">홈으로</button>';
      if (bank > 0) h += '<button type="button" class="btn btn-ghost btn-block" id="resRetry">남은 오답 다시 풀기 · ' + bank + '개</button>';
      h += '<button type="button" class="btn btn-ghost btn-block" data-nav="wrong">오답 목록 보기</button>';
    } else {
      h += '<button type="button" class="btn btn-primary btn-block" id="resRetry">다시 풀기</button>';
      if (bank > 0) h += '<button type="button" class="btn btn-ghost btn-block" data-nav="wrong">오답 모아 풀기 · ' + bank + '개</button>';
      h += '<button type="button" class="btn btn-ghost btn-block" data-nav="' + r.from + '">' + backLabel(r.from) + '</button>';
    }
    h += '</div></div>';
    $('screen-result').innerHTML = h;
    var retry = $('resRetry');
    if (retry) retry.addEventListener('click', retrySession);
  }
  function starsHtmlDisplay(n) {
    var h = '';
    for (var i = 1; i <= 3; i++) h += '<span class="' + (i <= n ? '' : 'off') + '">' + (i <= n ? '★' : '☆') + '</span>';
    return h;
  }
  function backLabel(from) {
    return { daily: '1일 학습지로 돌아가기', stages: '단계별 학습으로 돌아가기', home: '홈으로', wrong: '오답 목록으로', concept: '개념으로 돌아가기' }[from] || '돌아가기';
  }
  function retrySession() {
    var quiz = state.quiz; if (!quiz) return;
    if (quiz.mode === 'review') {
      var entries = validBankEntries();
      if (!entries.length) { navTo('wrong'); return; }
      startReview(entries); return;
    }
    quiz.idx = 0; quiz.results = [];
    /* 다시 풀기: 자동으로 넣었던 약점 보강 문제는 빼고 원래 문제로만 다시 풀어요 */
    if (quiz.autoQ) {
      quiz.items = quiz.items.filter(function (it) { return !it.auto; });
      quiz.autoQ = {}; quiz.autoDrilled = {}; quiz.autoCount = 0; quiz.mastered = false; quiz.masteredSt = '';
    }
    show('quiz');
    renderQuestion();
  }

  /* =====================================================================
     오답 모아 풀기
     ===================================================================== */
  function renderWrong() {
    var entries = validBankEntries();
    var h = topbarHtml('오답 모아 풀기', '첫 시도에 맞혀야 오답에서 졸업해요', 'home');
    h += weakCardHtml(null);
    if (!entries.length) {
      h += '<div class="empty-card"><div class="empty-emoji" aria-hidden="true">🎉</div><h3>오답이 없어요!</h3><p>지금까지 푼 문제를 모두 잘 풀었어요.<br>새로운 문제를 풀다 틀리면 여기에 모여요.</p>' +
        '<button type="button" class="btn btn-primary" data-nav="daily">1일 학습지 풀러 가기</button></div>';
    } else {
      h += '<div class="wrong-head"><b>남은 오답 <em>' + entries.length + '개</em></b><span class="lead">첫 시도에 맞히면 오답에서 졸업해요. 틀린 문제는 핵심을 다시 보고 도전해요!</span></div>';
      h += '<div class="wrong-list">';
      entries.forEach(function (e) {
        var unit = unitMap[e.u], q = qOf(unit, e.q), info = subInfo(unit, q.subunit);
        var hasArt = q.opts && q.opts[0] && (q.opts[0].art || q.opts[0].shape);
        var thumb = hasArt ? (q.opts[0].art ? A.art(q.opts[0].art) : A.shape(q.opts[0].shape)) : '<span class="wi-icon" aria-hidden="true">' + esc(unit.icon || '📘') + '</span>';
        var plain = q.prompt.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
        h += '<div class="wrong-item"><div class="wi-art">' + thumb + '</div><div class="wi-body">' +
          '<span class="wi-tag">' + (info ? esc(unit.unitLabel + ' · ' + info.stage.no + '단계 ' + subLabelText(info)) : '') + '</span>' +
          '<span class="wi-text">' + esc(plain) + '</span></div></div>';
      });
      h += '</div>';
      h += '<button type="button" class="btn btn-primary btn-block" id="reviewStartBtn">오답 ' + entries.length + '개 다시 풀기 →</button>';
    }
    $('screen-wrong').innerHTML = h;
    var b = $('reviewStartBtn');
    if (b) b.addEventListener('click', function () { startReview(validBankEntries()); });
  }

  /* =====================================================================
     출석부 + 학습 보고
     ===================================================================== */
  function renderAtt() {
    var now = new Date(), ty = now.getFullYear(), tm = now.getMonth();
    var today = todayStr();
    var atMax = state.attMonth && state.attMonth.y === ty && state.attMonth.m === tm;
    if (!state.attMonth) state.attMonth = { y: ty, m: tm };
    else if (state.attMonth.y > ty || (state.attMonth.y === ty && state.attMonth.m > tm)) state.attMonth = { y: ty, m: tm };
    var am = state.attMonth;
    var first = new Date(am.y, am.m, 1, 12);
    var lastDay = new Date(am.y, am.m + 1, 0, 12).getDate();
    var startRaw = getLS(K.start);
    var startKey = startRaw || '';
    var h = topbarHtml('출석부', '학습한 날에 도장이 찍혀요 · 하루 +1점', 'home');
    h += '<div class="cal-nav"><button type="button" class="cal-arrow" id="calPrev" aria-label="이전 달">◀</button>' +
      '<h3 class="cal-title">' + am.y + '년 ' + (am.m + 1) + '월</h3>' +
      '<button type="button" class="cal-arrow" id="calNext" aria-label="다음 달"' + (am.y === ty && am.m === tm ? ' disabled' : '') + '>▶</button></div>';
    h += '<div class="cal-grid">';
    ['일', '월', '화', '수', '목', '금', '토'].forEach(function (d, i) {
      h += '<div class="cal-head' + (i === 0 ? ' sun' : i === 6 ? ' sat' : '') + '">' + d + '</div>';
    });
    for (var b = 0; b < first.getDay(); b++) h += '<div class="cal-cell blank" aria-hidden="true"></div>';
    for (var d = 1; d <= lastDay; d++) {
      var ds = ymd(new Date(am.y, am.m, d, 12));
      var isToday = ds === today, isFuture = ds > today;
      var att = isAtt(ds);
      var missed = !att && !isFuture && ds !== today && startKey && ds >= startKey;
      var cls = 'cal-cell';
      if (isToday) cls += ' today';
      if (att) cls += ' att';
      else if (missed) cls += ' miss';
      if (isFuture) cls += ' future';
      var mark = att ? '★' : (missed ? '×' : '');
      h += '<button type="button" class="' + cls + '" data-calday="' + ds + '"' + (isFuture ? ' disabled' : '') + ' aria-label="' + fmtKoDate(ds) + (att ? ' 출석' : missed ? ' 출석 안 함' : '') + '">' +
        '<span class="cal-num">' + d + '</span><span class="cal-mark" aria-hidden="true">' + mark + '</span></button>';
    }
    h += '</div>';
    h += '<div class="cal-legend"><span>★ 출석한 날</span><span>× 출석하지 않은 날</span><span>날짜를 누르면 학습 보고</span></div>';
    var attToday = isAtt(today);
    h += '<div class="att-stamp">' + (attToday ? '<div class="stamped">✔ 오늘 출석 도장을 찍었어요!</div>' : '<button type="button" class="btn btn-primary btn-block" id="stampBtn">오늘 출석 도장 찍기 · +1점</button>') +
      '<p class="lead">학습을 마치면 출석 도장이 자동으로 찍혀요. 하루에 한 번 +1점을 받아요.</p></div>';
    $('screen-att').innerHTML = h;
    var prev = $('calPrev'), next = $('calNext');
    if (prev) prev.addEventListener('click', function () { shiftMonth(-1); });
    if (next) next.addEventListener('click', function () { shiftMonth(1); });
    var sb = $('stampBtn');
    if (sb) sb.addEventListener('click', function () {
      var ok = stampToday();
      if (ok) { toast('출석 도장을 찍었어요! +1점'); renderAtt(); refreshScoreLabels(); }
    });
  }
  function shiftMonth(delta) {
    var am = state.attMonth; var d = new Date(am.y, am.m + delta, 1, 12);
    var now = new Date();
    if (d.getFullYear() > now.getFullYear() || (d.getFullYear() === now.getFullYear() && d.getMonth() > now.getMonth())) return;
    state.attMonth = { y: d.getFullYear(), m: d.getMonth() };
    renderAtt();
  }
  function stampToday() {
    var date = todayStr(), log = readDayLog(date);
    if (log.att === 1) return false;
    ensureStart(date);
    log.att = 1; log.at = nowHM(); log.pts += 1;
    setLS(K.score, totalScore() + 1);
    saveDayLog(date, log);
    playSound('stamp');
    checkNewTickets();
    checkStickers();   /* 출석 도장으로 열리는 스티커 */
    return true;
  }

  function buildSummary(date, log, bank) {
    var subs = Object.keys(log.subs);
    var lines = [];
    lines.push('[' + fmtKoDate(date) + ' 학습 보고]');
    lines.push('· 출석: ' + (log.att ? '찍음' + (log.at ? ' (' + log.at + ')' : '') : '안 함'));
    lines.push('· 맞힘: ' + log.ok + '문제');
    lines.push('· 틀림: ' + log.bad + '문제');
    lines.push('· 오답 복습: ' + log.rev + '문제');
    lines.push('· 졸업: ' + log.grad + '개');
    lines.push('· 남은 오답: ' + bank + '개');
    lines.push('· 오늘 점수: +' + log.pts + '점');
    lines.push('· 공부한 내용: ' + (subs.length ? subs.join(', ') : '없음'));
    return lines.join('\n');
  }
  function openDayReport(ds) {
    var log = readDayLog(ds), bank = bankCount();
    var subs = Object.keys(log.subs);
    var summary = buildSummary(ds, log, bank);
    var rows = [
      ['출석', log.att ? '✔ 찍음' + (log.at ? ' (' + log.at + ')' : '') : '—'],
      ['맞힘', log.ok + '문제'],
      ['틀림', log.bad + '문제'],
      ['오답 복습', log.rev + '문제'],
      ['졸업', log.grad + '개'],
      ['남은 오답', bank + '개'],
      ['오늘 점수', '+' + log.pts + '점']
    ];
    var h = '<button type="button" class="modal-close-x" id="modalCloseX" aria-label="닫기">✕</button>' +
      '<h3 class="modal-title">' + fmtKoDate(ds) + ' 학습 보고</h3>' +
      '<div class="report-rows">';
    rows.forEach(function (r) { h += '<div class="report-row"><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b></div>'; });
    h += '<div class="report-row"><span>공부한 내용</span><b>' + esc(subs.length ? subs.join(', ') : '—') + '</b></div></div>';
    h += '<pre class="report-pre" id="reportPre">' + esc(summary) + '</pre>';
    h += '<p class="copy-hint" id="copyHint">위 요약을 <b>길게 눌러</b> 복사할 수 있어요.</p>';
    h += '<div class="modal-actions"><button type="button" class="btn btn-primary" id="copySummary">요약 복사</button>' +
      '<button type="button" class="btn btn-ghost" id="modalClose">닫기</button></div>';
    openModal(h);
    $('modalCloseX').addEventListener('click', closeModal);
    $('modalClose').addEventListener('click', closeModal);
    $('copySummary').addEventListener('click', function () {
      copyText(summary, function (ok) {
        if (ok) { selectReportText(); toast('요약을 복사했어요!'); return; }
        if (selectReportText()) toast('요약을 선택했어요. 길게 눌러 복사해 주세요.');
        else toast('위 요약을 길게 눌러 복사해 주세요');
      });
    });
  }
  function selectReportText() {
    var pre = $('reportPre');
    try {
      if (pre && window.getSelection && document.createRange) {
        var r = document.createRange(); r.selectNodeContents(pre);
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        return true;
      }
    } catch (e) {}
    return false;
  }
  /* 미니앱 화면에는 클립보드 객체가 없어서, 예전 방식(execCommand)으로 한 번 시도하고
     안 되면 요약 글을 선택해 주어 길게 눌러 복사할 수 있게 합니다. */
  function copyText(text, cb) {
    cb(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '0'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  /* =====================================================================
     🧸 스티커 도감 화면
     ===================================================================== */
  function openStickerPop(id) {
    var item = null, theme = null;
    (stickerDef().themes || []).forEach(function (th) {
      (th.items || []).forEach(function (it) { if (it.id === id) { item = it; theme = th; } });
    });
    if (!item) return;
    var map = readStickerMap(), at = map[item.id];
    var h = '<button type="button" class="modal-close-x" id="modalCloseX" aria-label="닫기">✕</button>' +
      '<div class="stk-pop">' +
        '<div class="stk-pop-emoji' + (at ? ' pop' : '') + '">' +
          (at
            ? '<span class="stk-spark s1" aria-hidden="true">✨</span><span class="stk-spark s2" aria-hidden="true">✨</span><span class="stk-spark s3" aria-hidden="true">✨</span><span aria-hidden="true">' + item.emoji + '</span>'
            : '<span aria-hidden="true" style="filter:grayscale(1) opacity(.3)">' + item.emoji + '</span><span class="stk-lock" aria-hidden="true" style="font-size:34px">🔒</span>') +
        '</div>' +
        '<h3 class="modal-title">' + (at ? item.emoji + ' ' + esc(item.name) : '🔒 ' + esc(item.name)) + '</h3>' +
        (at ? '<p class="stk-pop-date">' + fmtKoDate(at) + '에 만났어요! ✨</p>' : '<p class="stk-pop-q">어떻게 얻을까요?</p>') +
        '<div class="stk-pop-cond"><b>얻는 방법</b><br>' + esc(item.cond) + '</div>' +
        '<p class="stk-pop-state">' + esc((theme ? theme.emoji + ' ' + theme.name : '') + ' · ' + (at ? '모은 스티커 ✓' : '아직 못 모았어요')) + '</p>' +
        (at ? '' : '<button type="button" class="btn btn-primary btn-block" id="stkPopOk">알겠어요!</button>') +
      '</div>';
    openModal(h);
    if (at) playSound('ok');
    $('modalCloseX').addEventListener('click', closeModal);
    var ok = $('stkPopOk'); if (ok) ok.addEventListener('click', closeModal);
  }
  function renderStickers() {
    checkStickers(true);   /* 도감에 들어오면 이미 달성한 스티커를 소급 지급 */
    var map = readStickerMap(), total = stickerTotal(), owned = stickerOwnedCount();
    var pct = total ? Math.round(owned / total * 100) : 0;
    var h = '<div class="nav-top">' +
      '<button type="button" class="back-chip" data-nav="home">← 홈으로</button>' +
      '<span class="score-pill">⭐ <span class="sp-num">' + fmtNum(totalScore()) + '점</span></span></div>';
    h += '<h2 class="screen-title">🧸 스티커 도감</h2>';
    h += '<section class="stk-progress" aria-label="스티커 진행률">' +
      '<div class="stk-pg-head"><b><em>' + owned + '</em> / ' + total + '개 모았어요!</b><span>' + pct + '%</span></div>' +
      '<span class="prog-bar"><i style="width:' + pct + '%"></i></span></section>';
    h += '<p class="lead">스티커를 누르면 어떻게 얻은 건지 볼 수 있어요. 아직 못 모은 스티커는 🔒로 보여요!</p>';
    (stickerDef().themes || []).forEach(function (th) {
      var items = th.items || [], own = 0;
      items.forEach(function (it) { if (map[it.id]) own++; });
      h += '<section class="stk-theme" aria-label="' + esc(th.name) + ' 스티커">' +
        '<div class="stk-th-head"><h3>' + th.emoji + ' ' + esc(th.name) + '</h3>' +
        '<span class="stk-th-sub">' + esc(th.sub || '') + '</span>' +
        '<span class="stk-th-count">' + own + '/' + items.length + '</span></div>' +
        '<div class="stk-grid">';
      items.forEach(function (it) {
        var at = map[it.id];
        h += '<button type="button" class="stk-card' + (at ? '' : ' locked') + '" data-sticker="' + esc(it.id) + '" aria-label="' + esc((at ? '모은 스티커 ' : '아직 못 모은 스티커 ') + it.name) + '">' +
          '<span class="stk-emoji-wrap"><span class="stk-emoji" aria-hidden="true">' + it.emoji + '</span>' +
          (at ? '' : '<span class="stk-lock" aria-hidden="true">🔒</span>') + '</span>' +
          '<span class="stk-name">' + esc(it.name) + '</span>' +
          (at ? '<span class="stk-date">' + esc(shortKoDate(at)) + '</span>' : '') +
          '</button>';
      });
      h += '</div></section>';
    });
    $('screen-stickers').innerHTML = h;
  }

  /* =====================================================================
     점수 · 설정 (부모 PIN은 저장값 ms_parent_pin — 코드에 하드코딩하지 않음)
     ===================================================================== */
  function renderSettings() {
    var total = totalScore();
    var prevGoal = Math.floor(total / 1000) * 1000;
    var nextGoal = prevGoal + 1000;
    var toNext = nextGoal - total;
    var pct = Math.round((total - prevGoal) / 1000 * 100);
    var tickets = ticketList().slice().sort(function (a, b) { return a.goal - b.goal; });
    var hasPin = !!getLS(K.pin);
    var h = topbarHtml('점수 · 설정', '점수와 보상 티켓을 확인해요', 'home');
    h += '<section class="set-card"><h3>⭐ 내 점수</h3><div class="big-score">' + fmtNum(total) + '점</div>' +
      '<span class="prog-bar"><i style="width:' + pct + '%"></i></span>' +
      '<div class="next-ticket">다음 보상 티켓(' + fmtNum(nextGoal) + '점)까지 <b>' + fmtNum(toNext) + '점</b> 남았어요!</div>' +
      '<div class="rule-note">맞히면 +1점 · 틀리면 0점 · 출석 도장 +1점<br>1,000점마다 보상 티켓이 생겨요. 티켓을 엄마한테 보여 줘!</div></section>';

    h += '<section class="set-card"><h3>🎟️ 받은 보상 티켓</h3>';
    if (!tickets.length) h += '<p class="lead">아직 받은 티켓이 없어요. 문제를 맞혀 점수를 모아 보세요!</p>';
    else {
      h += '<ul class="ticket-list">';
      tickets.forEach(function (t) { h += '<li><b>' + fmtNum(t.goal) + '점 달성 티켓</b><span>코드 ' + esc(t.code) + ' · ' + esc(t.at) + '</span></li>'; });
      h += '</ul>';
    }
    h += '</section>';

    h += '<section class="set-card"><h3>📖 학습 규칙</h3><div class="rule-note">· 문제는 <b>건너뛰기 없이</b> 답을 고르거나 확인을 눌러야 넘어가요.<br>' +
      '· <b>첫 시도에 틀리면 바로 오답</b>이에요. 정답을 초록으로 보여 주고, 약 1.3초 뒤 다음 문제로 넘어가요.<br>' +
      '· 틀린 문제는 <b>오답 모아 풀기</b>에 쌓이고, 그곳에서 <b>첫 시도에 맞혀야</b> 오답에서 졸업해요.<br>' +
      '· 같은 유형을 <b>2번 넘게 틀리면</b> 풀던 세션 뒤에 <b>🎯 약점 보강 자동 출제</b> 새 변형 문제 3개가 저절로 들어와요. (한 세션에 같은 유형은 한 번만) 홈과 오답 화면에 뜨는 <b>🎯 약점 보강</b> 카드의 <b>3문제 더 풀기</b>로 따로 풀 수도 있어요.<br>' +
      '· 같은 유형을 <b>연속 3문제</b> 맞히면 <b>약점 극복!</b> 배지가 생기고 횟수가 초기화돼요.<br>' +
      '· 1일 학습지와 단계별 학습은 <b>같은 문제</b>를 봐서 진도·오답·점수가 함께 쌓여요.</div></section>';

    h += '<section class="set-card"><h3>🔊 소리</h3><div class="set-actions">' +
      '<button type="button" class="btn btn-ghost btn-block" id="soundToggleBtn">' + (soundOn() ? '🔊 소리 켜짐 · 끄기' : '🔇 소리 꺼짐 · 켜기') + '</button>' +
      bgmBtnHtml('btn btn-ghost btn-block bgm-block') +
      '</div><p class="pin-note">효과음과 노래는 따로 켜고 끌 수 있어요. 노래는 문제를 푸는 동안 부드러운 볼륨(35%)으로 계속 나와요.</p></section>';

    h += '<section class="set-card"><h3>👩‍👦 부모님 설정</h3>';
    if (!hasPin) {
      h += '<p class="pin-note">점수와 기록을 처음으로 되돌리려면 부모님만 아는 숫자 4자리 비밀번호를 먼저 만들어 주세요. 비밀번호는 이 기기의 저장값(ms_parent_pin)에만 저장되고, 코드에는 들어 있지 않아요.</p>' +
        '<div class="set-actions"><button type="button" class="btn btn-ghost btn-block" id="setupPinBtn">부모님 비밀번호 만들기</button></div>';
    } else {
      h += '<p class="pin-note">점수 · 오답 · 진도 · 출석 기록 · 🧸 스티커 도감을 모두 지우고 처음으로 되돌릴 수 있어요. 부모님 비밀번호를 입력해야 지워져요.</p>' +
        '<div class="set-actions"><button type="button" class="btn btn-danger btn-block" id="resetBtn">점수 · 오답 · 진도 처음으로</button>' +
        '<button type="button" class="btn btn-ghost btn-block" id="changePinBtn">부모님 비밀번호 바꾸기</button></div>';
    }
    h += '</section>';

    $('screen-settings').innerHTML = h;
    var st = $('soundToggleBtn'); if (st) st.addEventListener('click', toggleSound);
    var sp = $('setupPinBtn'); if (sp) sp.addEventListener('click', openPinSetup);
    var rb = $('resetBtn'); if (rb) rb.addEventListener('click', openResetConfirm);
    var cp = $('changePinBtn'); if (cp) cp.addEventListener('click', openChangePin);
  }

  function digitsOnly(input) {
    input.addEventListener('input', function () {
      var v = input.value.replace(/[^0-9]/g, '').slice(0, 4);
      if (v !== input.value) input.value = v;
    });
  }
  function openPinSetup() {
    openModal(
      '<h3 class="modal-title">부모님 비밀번호 만들기</h3>' +
      '<p class="pin-note">숫자 4자리로 정해 주세요. 이 미니앱의 저장값(ms_parent_pin)에만 저장돼요.</p>' +
      '<div class="field"><label for="pinA">새 비밀번호 (숫자 4자리)</label><input id="pinA" class="pin-input" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div>' +
      '<div class="field"><label for="pinB">한 번 더 입력</label><input id="pinB" class="pin-input" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div>' +
      '<div class="field-err" id="pinErr" role="alert"></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" id="pinCancel">취소</button>' +
      '<button type="button" class="btn btn-primary" id="pinSave">저장</button></div>'
    );
    digitsOnly($('pinA')); digitsOnly($('pinB'));
    $('pinCancel').addEventListener('click', closeModal);
    $('pinSave').addEventListener('click', function () {
      var a = $('pinA').value, b = $('pinB').value, err = $('pinErr');
      if (!/^[0-9]{4}$/.test(a)) { err.textContent = '숫자 4자리로 입력해 주세요.'; return; }
      if (a !== b) { err.textContent = '두 번 입력한 비밀번호가 달라요.'; return; }
      setLS(K.pin, a);
      closeModal();
      toast('부모님 비밀번호를 만들었어요');
      if (state.screen === 'settings') renderSettings();
    });
  }
  function openChangePin() {
    openModal(
      '<h3 class="modal-title">부모님 비밀번호 바꾸기</h3>' +
      '<div class="field"><label for="pinOld">지금 비밀번호</label><input id="pinOld" class="pin-input" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div>' +
      '<div class="field"><label for="pinNew">새 비밀번호 (숫자 4자리)</label><input id="pinNew" class="pin-input" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div>' +
      '<div class="field"><label for="pinNew2">새 비밀번호 한 번 더</label><input id="pinNew2" class="pin-input" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div>' +
      '<div class="field-err" id="pinErr" role="alert"></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" id="pinCancel">취소</button>' +
      '<button type="button" class="btn btn-primary" id="pinSave">바꾸기</button></div>'
    );
    digitsOnly($('pinOld')); digitsOnly($('pinNew')); digitsOnly($('pinNew2'));
    $('pinCancel').addEventListener('click', closeModal);
    $('pinSave').addEventListener('click', function () {
      var oldV = $('pinOld').value, a = $('pinNew').value, b = $('pinNew2').value, err = $('pinErr');
      if (oldV !== getLS(K.pin)) { err.textContent = '지금 비밀번호가 달라요.'; return; }
      if (!/^[0-9]{4}$/.test(a)) { err.textContent = '새 비밀번호는 숫자 4자리로 정해 주세요.'; return; }
      if (a !== b) { err.textContent = '새 비밀번호를 두 번 입력한 값이 달라요.'; return; }
      setLS(K.pin, a);
      closeModal();
      toast('비밀번호를 바꿨어요');
    });
  }
  function openResetConfirm() {
    if (!getLS(K.pin)) { openPinSetup(); return; }
    openModal(
      '<h3 class="modal-title">점수 · 오답 · 진도 처음으로</h3>' +
      '<p class="pin-note">지금까지의 <b>점수, 보상 티켓, 오답, 약점 유형 기록, 문제별 진도, 출석 기록, 🧸 스티커 도감</b>을 모두 지우고 처음으로 되돌려요. (부모님 비밀번호와 소리 설정은 그대로 남아요.)</p>' +
      '<div class="field"><label for="pinIn">부모님 비밀번호</label><input id="pinIn" class="pin-input" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div>' +
      '<div class="field-err" id="pinErr" role="alert"></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" id="resetCancel">취소</button>' +
      '<button type="button" class="btn btn-danger" id="resetGo">지우기</button></div>'
    );
    digitsOnly($('pinIn'));
    $('resetCancel').addEventListener('click', closeModal);
    $('resetGo').addEventListener('click', function () {
      var v = $('pinIn').value;
      if (v !== getLS(K.pin)) { $('pinErr').textContent = '비밀번호가 달라요. 다시 입력해 주세요.'; return; }
      doResetAll();
    });
  }
  function doResetAll() {
    var keys = [];
    try { for (var i = 0; i < ls.length; i++) { var k = ls.key(i); if (k && k.indexOf('ms_') === 0 && k !== K.pin && k !== K.sound) keys.push(k); } } catch (e) {}
    keys.forEach(function (k) { delLS(k); });
    state.attMonth = null;
    state.ticketQueue = [];
    closeModal();
    toast('모두 처음으로 되돌렸어요');
    refreshScoreLabels();
    if (state.screen === 'settings') renderSettings();
    else navTo('home');
  }

  /* =====================================================================
     화면 이동 · 전역 이벤트
     ===================================================================== */
  function navTo(name) {
    if (name === 'sem') { renderSem(); show('sem'); }
    else if (name === 'unit') { renderUnit(); show('unit'); }
    else if (name === 'daily') { renderDaily(); show('daily'); }
    else if (name === 'stages') { renderStages(); show('stages'); }
    else if (name === 'wrong') { renderWrong(); show('wrong'); }
    else if (name === 'att') { renderAtt(); show('att'); }
    else if (name === 'stickers') { renderStickers(); show('stickers'); }
    else if (name === 'settings') { renderSettings(); show('settings'); }
    else if (name === 'concept') { renderConcept(); show('concept'); }
    else { renderHome(); show('home'); }
  }

  function onGlobalClick(ev) {
    var t = ev.target;
    var b0 = closestEl(t, '[data-bgm-btn]');
    if (b0) { ev.preventDefault(); toggleBgm(); return; }
    var n1 = closestEl(t, '[data-nav]');
    if (n1) { ev.preventDefault(); navTo(n1.getAttribute('data-nav')); return; }
    var n2 = closestEl(t, '[data-dayid]');
    if (n2) { startDay(n2.getAttribute('data-dayid')); return; }
    var n3 = closestEl(t, '[data-sub]');
    if (n3) { openSubunit(n3.getAttribute('data-sub')); return; }
    var n4 = closestEl(t, '[data-stab]');
    if (n4) {
      var card = $('stageCard_' + n4.getAttribute('data-stab'));
      if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    var n5 = closestEl(t, '[data-concept-tab]');
    if (n5) { state.concept = { sid: n5.getAttribute('data-concept-tab') }; renderConcept(); return; }
    var n6 = closestEl(t, '[data-calday]');
    if (n6) { openDayReport(n6.getAttribute('data-calday')); return; }
    var nStk = closestEl(t, '[data-sticker]');
    if (nStk) { openStickerPop(nStk.getAttribute('data-sticker')); return; }
    var nS = closestEl(t, '[data-sem]');
    if (nS) { ev.preventDefault(); setSem(nS.getAttribute('data-sem')); return; }
    var n7 = closestEl(t, '[data-unit]');
    if (n7) { selectUnit(n7.getAttribute('data-unit')); return; }
    var n8 = closestEl(t, '[data-drill]');
    if (n8) { startDrill(n8.getAttribute('data-drill')); return; }
  }

  function onResize() {
    if (state.screen === 'quiz' && state.quiz && state.qs && !state.qs.answered) {
      var q = curQ(); if (q && q.kind === 'match') drawMatchLines(q);
    }
  }
  function onKeydown(ev) {
    if (ev.key === 'Escape' && state.modalOpen) { closeModal(); }
  }

  function init() {
    if (!UNITS.length) { document.body.innerHTML = '<p style="padding:24px">등록된 단원이 없어요.</p>'; return; }
    UNITS.forEach(prep);
    var savedSem = ssGet(K.sem);
    if (SEM_LIST.indexOf(savedSem) < 0) {
      var savedU = ssGet(K.cur);
      savedSem = (savedU && unitMap[savedU]) ? semOf(unitMap[savedU]) : '1-1';
    }
    if (!unitsOf(savedSem).length) savedSem = '1-1';
    state.sem = savedSem;
    var saved = ssGet(K.cur + '_' + savedSem) || (savedSem === '1-1' ? ssGet(K.cur) : null);
    state.unit = (saved && unitMap[saved] && semOf(unitMap[saved]) === savedSem) ? unitMap[saved] : unitsOf(savedSem)[0];
    document.addEventListener('click', onGlobalClick);
    document.addEventListener('keydown', onKeydown);
    window.addEventListener('resize', onResize);
    bgmBindGesture();
    bgmApply();
    checkStickers(true);   /* 앱 로드 때 이미 쌓인 기록으로 스티커 소급 지급 (조용히) */
    navTo('home');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
