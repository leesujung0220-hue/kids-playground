/* ============================================================
   📔 나의 그림일기 — app.js
   저장: IndexedDB(kids_diary_db / entries) + localStorage 폴백
   화면: 달력(calendar) · 쓰기(editor) · 카드(preview) · 백업(backup)
   주소: #calendar · #editor/YYYY-MM-DD · #preview/YYYY-MM-DD · #backup
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- 상수 ---------------- */
  const DB_NAME = 'kids_diary_db';
  const STORE = 'entries';
  const LS_KEY = 'kids_diary_fallback_v1';
  const LS_LAST_BACKUP = 'kids_diary_last_backup';
  const CANVAS_W = 1024, CANVAS_H = 768;
  const DEFAULT_BG = '#FFFDF7';
  const APP_NAME = '나의 그림일기';

  const WEATHERS = [
    { id: 'sunny', emoji: '☀️', label: '맑음' },
    { id: 'cloudy', emoji: '⛅', label: '구름' },
    { id: 'rain', emoji: '🌧️', label: '비' },
    { id: 'snow', emoji: '❄️', label: '눈' },
    { id: 'wind', emoji: '🍃', label: '바람' }
  ];
  const MOODS = [
    { id: 'excited', emoji: '🤩', label: '신나요' },
    { id: 'happy', emoji: '😊', label: '행복' },
    { id: 'calm', emoji: '😌', label: '평온' },
    { id: 'sad', emoji: '😢', label: '속상' },
    { id: 'surprised', emoji: '😲', label: '깜짝' },
    { id: 'tired', emoji: '😪', label: '피곤' }
  ];
  const PALETTE = [
    { name: '빨강', c: '#E84A4A' },
    { name: '주황', c: '#F28C28' },
    { name: '노랑', c: '#E9B81F' },
    { name: '초록', c: '#3FA65C' },
    { name: '하늘', c: '#3D9BE9' },
    { name: '보라', c: '#8E63D6' },
    { name: '분홍', c: '#F062A6' },
    { name: '검정', c: '#40342E' }
  ];
  const SIZES = [
    { id: 'thin', label: '얇게', w: 5 },
    { id: 'mid', label: '중간', w: 12 },
    { id: 'thick', label: '굵게', w: 26 }
  ];
  const STICKERS = ['⭐', '❤️', '🌈', '🌸', '🐱', '🐶', '🎈', '☀️'];
  const BG_COLORS = [
    { name: '아이보리', c: '#FFFDF7' },
    { name: '하늘', c: '#DDEEFF' },
    { name: '분홍', c: '#FFE1EA' },
    { name: '민트', c: '#DDF5E4' },
    { name: '노랑', c: '#FFF3C4' },
    { name: '보라', c: '#ECE4FF' }
  ];
  const PROMPTS = [
    '오늘 제일 맛있었던 건 뭐였나요?',
    '오늘 나를 웃게 한 일은?',
    '오늘 제일 신기했던 일은?',
    '오늘 누구와 제일 많이 놀았나요?',
    '오늘 하늘은 어떤 색이었나요?',
    '오늘 제일 재미있었던 놀이는?',
    '오늘 새로 배운 것은?',
    '오늘 내가 친절하게 해 준 일은?',
    '오늘 제일 좋았던 장난감이나 책은?',
    '오늘 어디에 갔나요? 거기서 무엇을 봤나요?',
    '오늘 먹은 것 중에 다시 먹고 싶은 것은?',
    '오늘 기분은 어땠나요? 왜 그랬을까요?',
    '오늘 누구에게 고맙다고 말했나요?',
    '오늘 가장 멋지다고 생각한 것은?',
    '오늘 바깥에서 본 동물이나 식물은?',
    '오늘 내가 잘한 일은 무엇인가요?',
    '오늘 내일은 무엇을 하고 싶나요?',
    '오늘 가족과 함께한 일은?',
    '오늘 내 마음이 따뜻해진 순간은?',
    '오늘 어떤 냄새를 맡았나요?',
    '오늘 가장 큰 소리는 무엇이었나요?',
    '오늘 내가 만든 것이나 그린 것은?',
    '오늘 어렵다고 느낀 일은?',
    '오늘 제일 웃긴 표정은 어떤 표정이었나요?',
    '오늘 누군가 나를 도와줬나요?',
    '오늘 가장 좋아하는 노래나 동요는?',
    '오늘 밤하늘에 무엇이 보였나요?',
    '오늘 길에서 무엇을 보았나요?',
    '오늘 내가 되고 싶은 것은?',
    '오늘 제일 아끼는 내 물건은?'
  ];
  const WEEKDAYS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];

  /* ---------------- 작은 도우미 ---------------- */
  const $ = function (id) { return document.getElementById(id); };
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dateKey(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function parseKey(k) {
    const p = String(k).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function addDays(d, n) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() + n);
    return x;
  }
  function todayKey() { return dateKey(new Date()); }
  function isValidKey(k) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(k))) return false;
    const d = parseKey(k);
    return !isNaN(d.getTime()) && dateKey(d) === k;
  }
  function prettyDate(k) {
    const d = parseKey(k);
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + WEEKDAYS[d.getDay()];
  }
  function titleDate(k) {
    const d = parseKey(k);
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
  }
  function shortDate(k) {
    const d = parseKey(k);
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + WEEKDAYS[d.getDay()];
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function weatherById(id) {
    for (let i = 0; i < WEATHERS.length; i++) if (WEATHERS[i].id === id) return WEATHERS[i];
    return null;
  }
  function moodById(id) {
    for (let i = 0; i < MOODS.length; i++) if (MOODS[i].id === id) return MOODS[i];
    return null;
  }

  /* ---------------- 요소 캐시 ---------------- */
  const el = {};
  function cacheEls() {
    [
      'screen-calendar', 'screen-editor', 'screen-preview', 'screen-backup',
      'btnBackup', 'streakNum', 'totalNum', 'btnTodayWrite',
      'calPrev', 'calNext', 'calMonth', 'calTodayJump', 'calGrid',
      'recentList', 'recentEmpty', 'recentMore',
      'btnEdBack', 'edDateTitle', 'edDateSub', 'saveBadge',
      'weatherChips', 'moodChips',
      'tabDraw', 'tabPhoto', 'panelDraw', 'panelPhoto',
      'canvasWrap', 'drawCanvas', 'canvasHint', 'stickerList', 'palette',
      'toolPen', 'toolEraser', 'sizeGroup', 'btnUndo', 'btnClear', 'bgList',
      'photoEmpty', 'btnPickPhoto', 'photoInput', 'photoPreviewWrap', 'photoPreview',
      'btnRotatePhoto', 'btnChangePhoto', 'btnDeletePhoto',
      'titleInput', 'promptBubble', 'promptText', 'bodyInput',
      'btnDice', 'btnMic', 'micStatus',
      'btnSave', 'btnPreview', 'btnDelete',
      'btnPvBack', 'printArea', 'diaryCard', 'pvDate', 'pvTags', 'pvPicWrap', 'pvPic', 'pvTitle', 'pvBody',
      'btnSavePng', 'btnPrint', 'btnPvEdit',
      'btnBkBack', 'bkCount', 'bkLast', 'btnBackupSave', 'btnBackupLoad', 'restoreInput', 'restorePreview', 'btnClearAll',
      'confirmOverlay', 'confirmEmoji', 'confirmTitle', 'confirmMsg', 'confirmCancel', 'confirmOk', 'toast'
    ].forEach(function (id) { el[id] = $(id); });
  }

  /* ---------------- 상태 ---------------- */
  const state = {
    entries: new Map(),
    mode: 'idb',
    screen: 'calendar',
    calYear: 0,
    calMonth: 0,
    editor: null,
    currentPreviewDate: null,
    pendingRestore: null,
    routeSeq: 0,
    mic: { rec: null, listening: false, baseText: '', typed: '' }
  };

  /* ---------------- 저장소 (IndexedDB + localStorage 폴백) ---------------- */
  let idb = null;
  let lsMap = null;
  let commitChain = Promise.resolve();

  function openIDB() {
    return new Promise(function (resolve, reject) {
      if (!('indexedDB' in window)) { reject(new Error('no indexedDB')); return; }
      let req;
      try { req = window.indexedDB.open(DB_NAME, 1); } catch (e) { reject(e); return; }
      req.onupgradeneeded = function () {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'date' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('idb open failed')); };
      req.onblocked = function () { reject(new Error('idb blocked')); };
    });
  }
  function idbGetAll() {
    return new Promise(function (resolve, reject) {
      let tx;
      try { tx = idb.transaction(STORE, 'readonly'); } catch (e) { reject(e); return; }
      const rq = tx.objectStore(STORE).getAll();
      rq.onsuccess = function () { resolve(rq.result || []); };
      rq.onerror = function () { reject(rq.error || new Error('getAll failed')); };
    });
  }
  function idbPut(entry) {
    return new Promise(function (resolve, reject) {
      let tx;
      try { tx = idb.transaction(STORE, 'readwrite'); } catch (e) { reject(e); return; }
      tx.objectStore(STORE).put(entry);
      tx.oncomplete = function () { resolve(true); };
      tx.onerror = function () { reject(tx.error || new Error('put failed')); };
      tx.onabort = function () { reject(tx.error || new Error('put aborted')); };
    });
  }
  function idbDelete(date) {
    return new Promise(function (resolve, reject) {
      let tx;
      try { tx = idb.transaction(STORE, 'readwrite'); } catch (e) { reject(e); return; }
      tx.objectStore(STORE).delete(date);
      tx.oncomplete = function () { resolve(true); };
      tx.onerror = function () { reject(tx.error || new Error('delete failed')); };
      tx.onabort = function () { reject(tx.error || new Error('delete aborted')); };
    });
  }
  function idbClear() {
    return new Promise(function (resolve, reject) {
      let tx;
      try { tx = idb.transaction(STORE, 'readwrite'); } catch (e) { reject(e); return; }
      tx.objectStore(STORE).clear();
      tx.oncomplete = function () { resolve(true); };
      tx.onerror = function () { reject(tx.error || new Error('clear failed')); };
      tx.onabort = function () { reject(tx.error || new Error('clear aborted')); };
    });
  }

  function lsLoad() {
    if (lsMap) return lsMap;
    try { lsMap = JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; } catch (e) { lsMap = {}; }
    return lsMap;
  }
  function lsSaveEntry(entry) {
    const m = lsLoad();
    m[entry.date] = entry;
    localStorage.setItem(LS_KEY, JSON.stringify(m));
    lsMap = m;
  }
  function lsDelete(date) {
    const m = lsLoad();
    delete m[date];
    try { localStorage.setItem(LS_KEY, JSON.stringify(m)); } catch (e) {}
    lsMap = m;
  }
  function lsClearAll() {
    lsMap = {};
    try { localStorage.removeItem(LS_KEY); } catch (e) {}
  }

  async function loadAllEntries() {
    let list = [];
    try {
      idb = await openIDB();
      list = await idbGetAll();
      state.mode = 'idb';
      // 예전에 localStorage 폴백으로 저장된 일기가 있으면 IndexedDB로 옮겨요.
      const leftover = lsLoad();
      const keys = Object.keys(leftover);
      if (keys.length) {
        for (let i = 0; i < keys.length; i++) {
          const k = keys[i];
          if (!list.some(function (e) { return e && e.date === k; })) {
            try { await idbPut(leftover[k]); list.push(leftover[k]); } catch (e) { /* 무시 */ }
          }
        }
        const stillThere = keys.filter(function (k) { return !list.some(function (e) { return e && e.date === k; }); });
        if (!stillThere.length) { lsMap = null; try { localStorage.removeItem(LS_KEY); } catch (e) {} }
      }
    } catch (e) {
      idb = null;
      state.mode = 'ls';
      const m = lsLoad();
      list = Object.keys(m).map(function (k) { return m[k]; });
    }
    state.entries.clear();
    for (let i = 0; i < list.length; i++) {
      const e = sanitizeEntry(list[i]);
      if (e) state.entries.set(e.date, e);
    }
  }

  async function storePut(entry) {
    if (state.mode === 'idb' && idb) {
      try { await idbPut(entry); return true; }
      catch (e) {
        try { lsSaveEntry(entry); return true; } catch (e2) { return false; }
      }
    }
    try { lsSaveEntry(entry); return true; } catch (e) { return false; }
  }
  async function storeDelete(date) {
    if (state.mode === 'idb' && idb) {
      try { await idbDelete(date); } catch (e) { /* 아래 localStorage 정리 계속 */ }
    }
    lsDelete(date);
  }
  async function storeClearAll() {
    if (state.mode === 'idb' && idb) {
      try { await idbClear(); } catch (e) { /* 계속 */ }
    }
    lsClearAll();
  }

  /* ---------------- 데이터 정리 ---------------- */
  function cleanOp(op) {
    if (!op || typeof op !== 'object') return null;
    if (op.type === 'stamp' && typeof op.emoji === 'string' && op.emoji && isFinite(op.x) && isFinite(op.y)) {
      return { type: 'stamp', emoji: op.emoji.slice(0, 8), x: Number(op.x), y: Number(op.y), size: (Number(op.size) > 0 ? Math.min(240, Number(op.size)) : 96) };
    }
    if (op.type === 'stroke' && Array.isArray(op.points)) {
      const pts = [];
      for (let i = 0; i < op.points.length && pts.length < 4000; i++) {
        const p = op.points[i];
        if (Array.isArray(p) && p.length >= 2 && isFinite(p[0]) && isFinite(p[1])) pts.push([Number(p[0]), Number(p[1])]);
      }
      if (!pts.length) return null;
      return {
        type: 'stroke',
        color: /^#[0-9a-fA-F]{6}$/.test(op.color || '') ? op.color : '#40342E',
        size: (Number(op.size) > 0 ? Math.min(120, Number(op.size)) : 12),
        eraser: !!op.eraser,
        points: pts
      };
    }
    return null;
  }

  function sanitizeEntry(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const date = String(raw.date || '');
    if (!isValidKey(date)) return null;
    const str = function (v) { return typeof v === 'string' ? v : ''; };
    const url = function (v) { return (typeof v === 'string' && /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(v)) ? v : ''; };
    const entry = {
      date: date,
      title: str(raw.title).slice(0, 120),
      body: str(raw.body).slice(0, 40000),
      weather: weatherById(raw.weather) ? raw.weather : '',
      mood: moodById(raw.mood) ? raw.mood : '',
      artMode: raw.artMode === 'photo' ? 'photo' : 'draw',
      drawingDataUrl: url(raw.drawingDataUrl),
      photoDataUrl: url(raw.photoDataUrl),
      stickers: Array.isArray(raw.stickers) ? raw.stickers.filter(function (s) { return typeof s === 'string' && s.length <= 8; }).slice(0, 80) : [],
      updatedAt: (typeof raw.updatedAt === 'string' && raw.updatedAt) ? raw.updatedAt : new Date().toISOString()
    };
    if (typeof raw.drawBg === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.drawBg)) entry.drawBg = raw.drawBg;
    if (Array.isArray(raw.drawOps)) {
      const ops = [];
      for (let i = 0; i < raw.drawOps.length && ops.length < 400; i++) {
        const c = cleanOp(raw.drawOps[i]);
        if (c) ops.push(c);
      }
      if (ops.length) entry.drawOps = ops;
    }
    return entry;
  }

  /* ---------------- 토스트 · 확인창 ---------------- */
  let toastTimer = null;
  function toast(msg) {
    if (!msg || !el.toast) return;
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.classList.remove('show'); }, 2400);
  }

  let confirmResolver = null;
  function askConfirm(opts) {
    return new Promise(function (resolve) {
      confirmResolver = resolve;
      el.confirmEmoji.textContent = opts.emoji || '🤔';
      el.confirmTitle.textContent = opts.title || '';
      el.confirmMsg.textContent = opts.msg || '';
      el.confirmOk.textContent = opts.okLabel || '확인';
      el.confirmOk.className = 'btn ' + (opts.okClass || 'danger');
      el.confirmCancel.textContent = opts.cancelLabel || '취소';
      el.confirmOverlay.hidden = false;
      setTimeout(function () { try { el.confirmCancel.focus(); } catch (e) {} }, 40);
    });
  }
  function closeConfirm(result) {
    if (!confirmResolver) return;
    const r = confirmResolver;
    confirmResolver = null;
    el.confirmOverlay.hidden = true;
    r(result);
  }

  /* ---------------- 달력 · 최근 일기 ---------------- */
  function computeStreak() {
    const t = todayKey();
    let d = parseKey(t);
    if (!state.entries.has(t)) d = addDays(d, -1);
    let n = 0;
    while (state.entries.has(dateKey(d))) { n++; d = addDays(d, -1); }
    return n;
  }
  function entryStamp(e) {
    const m = moodById(e.mood); if (m) return m.emoji;
    const w = weatherById(e.weather); if (w) return w.emoji;
    return '📝';
  }
  function entryThumb(e) {
    if (!e) return '';
    if (e.artMode === 'photo' && e.photoDataUrl) return e.photoDataUrl;
    return e.drawingDataUrl || e.photoDataUrl || '';
  }
  function entryTitle(e) {
    const t = String(e.title || '').trim();
    if (t) return t;
    const b = String(e.body || '').trim().split('\n')[0] || '';
    if (b.trim()) return b.trim().slice(0, 24);
    return '그림일기';
  }

  function renderCalendar() {
    el.streakNum.textContent = computeStreak();
    el.totalNum.textContent = state.entries.size;
    const tk = todayKey();
    const hasToday = state.entries.has(tk);
    el.btnTodayWrite.textContent = hasToday ? '📖 오늘 일기 보기·고치기' : '✏️ 오늘 일기 쓰기';

    el.calMonth.textContent = state.calYear + '년 ' + (state.calMonth + 1) + '월';
    const now = new Date();
    const isThisMonth = (state.calYear === now.getFullYear() && state.calMonth === now.getMonth());
    el.calTodayJump.hidden = isThisMonth;
    el.calNext.disabled = isThisMonth;

    const first = new Date(state.calYear, state.calMonth, 1);
    const startDay = first.getDay();
    const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startDay; i++) cells.push('<span class="cal-day is-empty" aria-hidden="true"></span>');
    for (let d = 1; d <= daysInMonth; d++) {
      const key = state.calYear + '-' + pad2(state.calMonth + 1) + '-' + pad2(d);
      const dow = new Date(state.calYear, state.calMonth, d).getDay();
      const e = state.entries.get(key);
      const future = key > tk;
      const cls = ['cal-day'];
      if (dow === 0) cls.push('is-sun');
      if (dow === 6) cls.push('is-sat');
      if (key === tk) cls.push('is-today');
      if (e) cls.push('has-entry');
      if (future) cls.push('is-future');
      let label = (state.calMonth + 1) + '월 ' + d + '일 ' + WEEKDAYS[dow];
      if (e) {
        const m = moodById(e.mood), w = weatherById(e.weather);
        label += ', 일기 있음';
        if (m) label += ' (' + m.label + ')';
        else if (w) label += ' (' + w.label + ')';
      } else {
        label += ', 일기 없음';
      }
      cells.push(
        '<button type="button" class="' + cls.join(' ') + '" data-date="' + key + '"' + (future ? ' disabled' : '') +
        ' aria-label="' + esc(label) + '">' +
          '<span class="cal-num">' + d + '</span>' +
          (e ? '<span class="cal-stamp" aria-hidden="true">' + esc(entryStamp(e)) + '</span>' : '') +
        '</button>'
      );
    }
    el.calGrid.innerHTML = cells.join('');
    renderRecent();
  }

  function renderRecent() {
    const list = Array.from(state.entries.values()).sort(function (a, b) { return a.date < b.date ? 1 : (a.date > b.date ? -1 : 0); });
    const top = list.slice(0, 10);
    el.recentEmpty.hidden = list.length > 0;
    el.recentMore.hidden = list.length <= 10;
    if (list.length > 10) el.recentMore.textContent = '최근 10편을 보여 줘요. 지난 일기는 달력에서 날짜를 눌러 열 수 있어요.';
    if (!top.length) { el.recentList.innerHTML = ''; return; }
    el.recentList.innerHTML = top.map(function (e) {
      const th = entryThumb(e);
      const em = entryStamp(e);
      const snip = String(e.body || '').trim().replace(/\s+/g, ' ').slice(0, 40);
      return '<button type="button" class="recent-item" data-date="' + e.date + '">' +
        '<span class="recent-thumb">' + (th ? '<img src="' + th + '" alt="">' : '🖼️') + '</span>' +
        '<span class="recent-info">' +
          '<span class="recent-title">' + esc(entryTitle(e)) + '</span>' +
          '<span class="recent-date">' + esc(shortDate(e.date)) + '</span>' +
          (snip ? '<span class="recent-snip">' + esc(snip) + '</span>' : '') +
        '</span>' +
        '<span class="recent-emoji" aria-hidden="true">' + esc(em) + '</span>' +
      '</button>';
    }).join('');
  }

  /* ---------------- 그림판 (캔버스) ---------------- */
  let ctx2d = null;
  let activePointer = null;

  function getCtx() {
    if (!ctx2d) ctx2d = el.drawCanvas.getContext('2d');
    return ctx2d;
  }

  function drawOp(x, op, bg) {
    if (op.type === 'stamp') {
      x.save();
      x.font = op.size + 'px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Noto Sans Symbols 2", sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(op.emoji, op.x, op.y);
      x.restore();
      return;
    }
    const pts = op.points;
    if (!pts || !pts.length) return;
    x.save();
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.lineWidth = op.size;
    const col = op.eraser ? bg : op.color;
    x.strokeStyle = col;
    x.fillStyle = col;
    if (pts.length === 1) {
      x.beginPath();
      x.arc(pts[0][0], pts[0][1], op.size / 2, 0, Math.PI * 2);
      x.fill();
    } else {
      x.beginPath();
      x.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2;
        const my = (pts[i][1] + pts[i + 1][1]) / 2;
        x.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
      }
      x.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
      x.stroke();
    }
    x.restore();
  }

  function renderCanvas() {
    const ed = state.editor;
    if (!ed) return;
    const c = el.drawCanvas;
    const x = getCtx();
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = ed.drawBg || DEFAULT_BG;
    x.fillRect(0, 0, c.width, c.height);
    if (ed.baseImage && ed.baseImage.complete && ed.baseImage.naturalWidth) {
      try { x.drawImage(ed.baseImage, 0, 0, c.width, c.height); } catch (e) {}
    }
    for (let i = 0; i < ed.ops.length; i++) drawOp(x, ed.ops[i], ed.drawBg || DEFAULT_BG);
  }

  function paintIncrement(op, n) {
    const ed = state.editor;
    const x = getCtx();
    const pts = op.points;
    x.save();
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.lineWidth = op.size;
    const col = op.eraser ? ed.drawBg : op.color;
    x.strokeStyle = col;
    x.fillStyle = col;
    if (n === 1) {
      x.beginPath();
      x.arc(pts[0][0], pts[0][1], op.size / 2, 0, Math.PI * 2);
      x.fill();
    } else if (n === 2) {
      x.beginPath();
      x.moveTo(pts[0][0], pts[0][1]);
      x.lineTo(pts[1][0], pts[1][1]);
      x.stroke();
    } else {
      const p0 = pts[n - 3], p1 = pts[n - 2], p2 = pts[n - 1];
      const m1x = (p0[0] + p1[0]) / 2, m1y = (p0[1] + p1[1]) / 2;
      const m2x = (p1[0] + p2[0]) / 2, m2y = (p1[1] + p2[1]) / 2;
      x.beginPath();
      x.moveTo(m1x, m1y);
      x.quadraticCurveTo(p1[0], p1[1], m2x, m2y);
      x.stroke();
    }
    x.restore();
  }

  function canvasPos(ev) {
    const c = el.drawCanvas;
    const r = c.getBoundingClientRect();
    const sx = c.width / (r.width || 1);
    const sy = c.height / (r.height || 1);
    let px = (ev.clientX - r.left) * sx;
    let py = (ev.clientY - r.top) * sy;
    px = Math.max(0, Math.min(c.width, px));
    py = Math.max(0, Math.min(c.height, py));
    return { x: px, y: py };
  }

  function addStrokePoint(op, x, y) {
    const pts = op.points;
    if (pts.length) {
      const last = pts[pts.length - 1];
      const dx = x - last[0], dy = y - last[1];
      if (dx * dx + dy * dy < 1.6) return;
    }
    pts.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
    paintIncrement(op, pts.length);
  }

  function updateCanvasHint() {
    const ed = state.editor;
    if (!ed) return;
    const empty = !ed.ops.length && !ed.baseImage;
    el.canvasHint.classList.toggle('is-hidden', !empty);
    if (empty) {
      el.canvasHint.textContent = ed.tool === 'stamp' ? '붙이고 싶은 곳을 톡 누르세요!' : (ed.tool === 'eraser' ? '지우고 싶은 곳을 문질러 보세요!' : '손가락으로 그려 보세요! 🖍️');
    }
  }

  function placeStamp(ed, x, y) {
    if (!ed.stampEmoji) return;
    ed.ops.push({ type: 'stamp', emoji: ed.stampEmoji, x: Math.round(x), y: Math.round(y), size: 96 });
    renderCanvas();
    updateCanvasHint();
    markDirty();
  }

  function undoStroke() {
    const ed = state.editor;
    if (!ed || ed.cur) return;
    if (ed.ops.length) {
      ed.ops.pop();
      renderCanvas();
      updateCanvasHint();
      markDirty();
    } else if (ed.baseImage) {
      toast('이 그림은 더 되돌릴 수 없어요.');
    } else {
      toast('되돌릴 그림이 없어요.');
    }
  }

  async function clearDrawing() {
    const ed = state.editor;
    if (!ed) return;
    if (!ed.ops.length && !ed.baseImage) { toast('지울 그림이 없어요.'); return; }
    const ok = await askConfirm({ emoji: '🗑', title: '그림을 모두 지울까요?', msg: '이 그림이 통째로 사라져요.', okLabel: '지우기', okClass: 'danger' });
    if (!ok || state.editor !== ed) return;
    ed.ops = [];
    ed.cur = null;
    ed.baseImage = null;
    renderCanvas();
    updateCanvasHint();
    markDirty();
    toast('그림을 모두 지웠어요.');
  }

  /* ---------------- 사진 ---------------- */
  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      const img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error('image load failed')); };
      img.src = src;
    });
  }
  function resizeImage(file, maxSide, quality) {
    return new Promise(function (resolve, reject) {
      let url;
      try { url = URL.createObjectURL(file); } catch (e) { reject(e); return; }
      const img = new Image();
      img.onload = function () {
        try {
          const w0 = img.naturalWidth || img.width;
          const h0 = img.naturalHeight || img.height;
          if (!w0 || !h0) { URL.revokeObjectURL(url); reject(new Error('empty image')); return; }
          const scale = Math.min(1, maxSide / Math.max(w0, h0));
          const w = Math.max(1, Math.round(w0 * scale));
          const h = Math.max(1, Math.round(h0 * scale));
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          const x = c.getContext('2d');
          x.fillStyle = '#FFFFFF';
          x.fillRect(0, 0, w, h);
          x.drawImage(img, 0, 0, w, h);
          const out = c.toDataURL('image/jpeg', quality);
          URL.revokeObjectURL(url);
          if (out.indexOf('data:image/') !== 0) reject(new Error('encode failed'));
          else resolve(out);
        } catch (err) { URL.revokeObjectURL(url); reject(err); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('decode failed')); };
      img.src = url;
    });
  }

  function renderPhotoPanel() {
    const ed = state.editor;
    if (!ed) return;
    const has = !!ed.photoDataUrl;
    el.photoEmpty.hidden = has;
    el.photoPreviewWrap.hidden = !has;
    if (has) {
      if (el.photoPreview.getAttribute('src') !== ed.photoDataUrl) el.photoPreview.src = ed.photoDataUrl;
    } else {
      el.photoPreview.removeAttribute('src');
    }
  }

  async function handlePhotoFile(file) {
    const ed = state.editor;
    if (!ed) return;
    if (!file || !file.type || file.type.indexOf('image/') !== 0) { toast('사진 파일을 골라 주세요 🙂'); return; }
    toast('사진을 준비하고 있어요…');
    try {
      const dataUrl = await resizeImage(file, 1024, 0.82);
      if (state.editor !== ed) return;
      ed.photoDataUrl = dataUrl;
      ed.artMode = 'photo';
      renderPhotoPanel();
      setArtModeUI('photo');
      markDirty();
      toast('사진을 붙였어요! 📷');
    } catch (e) {
      toast('사진을 불러오지 못했어요. 다른 사진을 골라 주세요.');
    }
  }

  async function rotatePhoto() {
    const ed = state.editor;
    if (!ed || !ed.photoDataUrl) return;
    try {
      const img = await loadImage(ed.photoDataUrl);
      if (state.editor !== ed) return;
      const w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
      const c = document.createElement('canvas');
      c.width = h0; c.height = w0;
      const x = c.getContext('2d');
      x.fillStyle = '#FFFFFF';
      x.fillRect(0, 0, c.width, c.height);
      x.translate(c.width, 0);
      x.rotate(Math.PI / 2);
      x.drawImage(img, 0, 0, w0, h0);
      // 혹시 아주 큰 사진이면 다시 1024px 이하로 줄여요.
      let out;
      if (Math.max(c.width, c.height) > 1024) {
        const s = 1024 / Math.max(c.width, c.height);
        const c2 = document.createElement('canvas');
        c2.width = Math.round(c.width * s); c2.height = Math.round(c.height * s);
        c2.getContext('2d').drawImage(c, 0, 0, c2.width, c2.height);
        out = c2.toDataURL('image/jpeg', 0.82);
      } else {
        out = c.toDataURL('image/jpeg', 0.82);
      }
      ed.photoDataUrl = out;
      renderPhotoPanel();
      markDirty();
      toast('사진을 돌렸어요! 🔄');
    } catch (e) {
      toast('사진을 돌리지 못했어요.');
    }
  }

  /* ---------------- 자동 저장 ---------------- */
  function setSaveBadge(mode, pop) {
    const b = el.saveBadge;
    if (mode === 'hidden') { b.hidden = true; return; }
    b.hidden = false;
    b.classList.remove('is-saving', 'is-error', 'pop');
    if (mode === 'saving') {
      b.classList.add('is-saving');
      b.textContent = '💾 저장 중…';
    } else if (mode === 'error') {
      b.classList.add('is-error');
      b.textContent = '⚠ 저장 실패';
    } else {
      b.textContent = '✓ 저장됨';
      if (pop) { void b.offsetWidth; b.classList.add('pop'); }
    }
  }

  function markDirty() {
    const ed = state.editor;
    if (!ed) return;
    ed.rev++;
    ed.dirty = true;
    setSaveBadge('saving');
    clearTimeout(ed.saveTimer);
    ed.saveTimer = setTimeout(function () {
      ed.saveTimer = null;
      saveEditor(false, ed);
    }, 600);
  }

  function compactOps(ops) {
    return ops.map(function (op) {
      if (op.type === 'stamp') return { type: 'stamp', emoji: op.emoji, x: op.x, y: op.y, size: op.size };
      return { type: 'stroke', color: op.color, size: op.size, eraser: !!op.eraser, points: op.points.map(function (p) { return [p[0], p[1]]; }) };
    });
  }

  function buildEntry(ed) {
    const hasDrawing = ed.ops.length > 0 || !!ed.baseImage;
    let durl = '';
    if (hasDrawing) {
      try { durl = el.drawCanvas.toDataURL('image/png'); } catch (e) { durl = ''; }
    }
    const stickers = [];
    for (let i = 0; i < ed.ops.length; i++) if (ed.ops[i].type === 'stamp') stickers.push(ed.ops[i].emoji);
    return {
      date: ed.date,
      title: ed.title || '',
      body: ed.body || '',
      weather: ed.weather || '',
      mood: ed.mood || '',
      artMode: ed.artMode === 'photo' ? 'photo' : 'draw',
      drawingDataUrl: durl,
      photoDataUrl: ed.photoDataUrl || '',
      stickers: stickers,
      updatedAt: new Date().toISOString(),
      drawBg: ed.drawBg || DEFAULT_BG,
      drawOps: ed.ops.length ? compactOps(ed.ops) : []
    };
  }

  function entryHasContent(e) {
    return !!(String(e.title || '').trim() || String(e.body || '').trim() || e.drawingDataUrl || e.photoDataUrl || e.weather || e.mood);
  }

  function saveEditor(manual, ed) {
    ed = ed || state.editor;
    if (!ed) return Promise.resolve({ ok: false, skipped: true, entry: null });
    if (ed.saveTimer) { clearTimeout(ed.saveTimer); ed.saveTimer = null; }
    const entry = buildEntry(ed);
    const rev = ed.rev;
    if (!ed.exists && !entryHasContent(entry)) {
      ed.dirty = false;
      if (state.editor === ed) setSaveBadge('hidden');
      if (manual) toast('아직 아무것도 없어요. 그림이나 글을 써 보세요! ✏️');
      return Promise.resolve({ ok: true, skipped: true, entry: null });
    }
    ed.saving = true;
    if (state.editor === ed) setSaveBadge('saving');
    const job = commitChain.then(async function () {
      let ok = false;
      try { ok = await storePut(entry); } catch (e) { ok = false; }
      if (ok) {
        state.entries.set(entry.date, entry);
        ed.exists = true;
        ed.lastSavedAt = entry.updatedAt;
      }
      ed.saving = false;
      const unchanged = (ed.rev === rev);
      if (ok && unchanged) ed.dirty = false;
      if (state.editor === ed) {
        el.btnDelete.hidden = !ed.exists;
        if (ok) {
          if (unchanged) setSaveBadge('saved', true);
          else setSaveBadge('saving');
        } else {
          setSaveBadge('error');
        }
      }
      if (!ok && (manual || !ed.errToastShown)) {
        ed.errToastShown = true;
        toast('저장하지 못했어요. 저장 공간을 확인해 주세요.');
      }
      return { ok: ok, entry: entry, skipped: false };
    });
    commitChain = job.then(function () {}, function () {});
    return job;
  }

  async function onSaveClick() {
    const ed = state.editor;
    if (!ed) return;
    const r = await saveEditor(true, ed);
    if (r && r.ok && !r.skipped) {
      toast('일기를 저장했어요! ✓');
      el.btnSave.textContent = '✓ 저장했어요!';
      setTimeout(function () { el.btnSave.textContent = '✓ 저장하기'; }, 1400);
    }
  }

  async function onPreviewClick() {
    const ed = state.editor;
    if (!ed) return;
    const entry = buildEntry(ed);
    if (!ed.exists && !entryHasContent(entry)) { toast('먼저 그림이나 글을 써 보세요! ✏️'); return; }
    await saveEditor(true, ed);
    navigate('preview/' + ed.date);
  }

  async function onDeleteClick() {
    const ed = state.editor;
    if (!ed) return;
    const ok = await askConfirm({
      emoji: '🗑', title: '이 날의 일기를 지울까요?',
      msg: shortDate(ed.date) + '에 쓴 일기가 사라져요.\n되돌릴 수 없어요!',
      okLabel: '지우기', okClass: 'danger'
    });
    if (!ok || state.editor !== ed) return;
    if (ed.saveTimer) { clearTimeout(ed.saveTimer); ed.saveTimer = null; }
    ed.dirty = false;
    await storeDelete(ed.date);
    state.entries.delete(ed.date);
    ed.exists = false;
    state.editor = null;
    toast('일기를 지웠어요.');
    navigate('calendar');
  }

  /* ---------------- 편집 화면 ---------------- */
  function buildStaticUI() {
    el.weatherChips.innerHTML = WEATHERS.map(function (w) {
      return '<button type="button" class="chip" data-weather="' + w.id + '" aria-pressed="false"><span class="chip-emoji" aria-hidden="true">' + w.emoji + '</span>' + esc(w.label) + '</button>';
    }).join('');
    el.moodChips.innerHTML = MOODS.map(function (m) {
      return '<button type="button" class="chip" data-mood="' + m.id + '" aria-pressed="false"><span class="chip-emoji" aria-hidden="true">' + m.emoji + '</span>' + esc(m.label) + '</button>';
    }).join('');
    el.palette.innerHTML = PALETTE.map(function (p) {
      return '<button type="button" class="color-btn" data-color="' + p.c + '" style="--c:' + p.c + '" aria-label="' + esc(p.name) + ' 크레파스" title="' + esc(p.name) + '"></button>';
    }).join('');
    el.sizeGroup.innerHTML = SIZES.map(function (s) {
      return '<button type="button" class="tool-btn" data-size="' + s.w + '">' + s.label + '</button>';
    }).join('');
    el.stickerList.innerHTML = STICKERS.map(function (s) {
      return '<button type="button" class="sticker-btn" data-sticker="' + s + '" aria-label="스티커 ' + s + '">' + s + '</button>';
    }).join('');
    el.bgList.innerHTML = BG_COLORS.map(function (b) {
      return '<button type="button" class="bg-btn" data-bg="' + b.c + '" style="--c:' + b.c + '" aria-label="종이색 ' + esc(b.name) + '" title="' + esc(b.name) + '"></button>';
    }).join('');
  }

  function setArtModeUI(mode) {
    const draw = mode !== 'photo';
    el.tabDraw.classList.toggle('is-on', draw);
    el.tabDraw.setAttribute('aria-selected', draw ? 'true' : 'false');
    el.tabPhoto.classList.toggle('is-on', !draw);
    el.tabPhoto.setAttribute('aria-selected', !draw ? 'true' : 'false');
    el.panelDraw.hidden = !draw;
    el.panelPhoto.hidden = draw;
  }

  function refreshToolUI() {
    const ed = state.editor;
    if (!ed) return;
    el.palette.querySelectorAll('.color-btn').forEach(function (b) { b.classList.toggle('is-on', ed.tool === 'pen' && b.dataset.color === ed.color); });
    el.toolPen.classList.toggle('is-on', ed.tool === 'pen');
    el.toolEraser.classList.toggle('is-on', ed.tool === 'eraser');
    el.sizeGroup.querySelectorAll('.tool-btn').forEach(function (b) { b.classList.toggle('is-on', Number(b.dataset.size) === ed.size); });
    el.stickerList.querySelectorAll('.sticker-btn').forEach(function (b) { b.classList.toggle('is-on', ed.tool === 'stamp' && b.dataset.sticker === ed.stampEmoji); });
    el.bgList.querySelectorAll('.bg-btn').forEach(function (b) { b.classList.toggle('is-on', b.dataset.bg === ed.drawBg); });
  }

  function autoGrowBody() {
    const t = el.bodyInput;
    if (!t) return;
    t.style.height = 'auto';
    const h = Math.max(t.scrollHeight + 2, 220);
    t.style.height = h + 'px';
  }

  function refreshEditorUI() {
    const ed = state.editor;
    if (!ed) return;
    const d = parseKey(ed.date);
    el.edDateTitle.textContent = titleDate(ed.date);
    el.edDateSub.textContent = WEEKDAYS[d.getDay()] + (ed.date === todayKey() ? ' · 오늘' : ' · 지난 날');
    el.titleInput.value = ed.title;
    el.bodyInput.value = ed.body;
    el.weatherChips.querySelectorAll('.chip').forEach(function (c) {
      const on = c.dataset.weather === ed.weather;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    el.moodChips.querySelectorAll('.chip').forEach(function (c) {
      const on = c.dataset.mood === ed.mood;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    setArtModeUI(ed.artMode);
    refreshToolUI();
    renderPhotoPanel();
    el.btnDelete.hidden = !ed.exists;
    el.promptBubble.hidden = true;
    if (ed.exists) setSaveBadge('saved', false); else setSaveBadge('hidden');
    autoGrowBody();
  }

  function openEditor(key) {
    stopMic();
    const existing = state.entries.get(key) || null;
    const ed = {
      date: key,
      exists: !!existing,
      title: existing ? (existing.title || '') : '',
      body: existing ? (existing.body || '') : '',
      weather: existing ? (existing.weather || '') : '',
      mood: existing ? (existing.mood || '') : '',
      artMode: (existing && existing.artMode === 'photo') ? 'photo' : 'draw',
      ops: [],
      drawBg: (existing && existing.drawBg) ? existing.drawBg : DEFAULT_BG,
      baseImage: null,
      photoDataUrl: existing ? (existing.photoDataUrl || '') : '',
      tool: 'pen',
      color: PALETTE[0].c,
      size: SIZES[1].w,
      stampEmoji: null,
      cur: null,
      rev: 0, dirty: false, saveTimer: null, saving: false, errToastShown: false,
      lastSavedAt: existing ? existing.updatedAt : null
    };
    if (existing && Array.isArray(existing.drawOps) && existing.drawOps.length) {
      const ops = [];
      for (let i = 0; i < existing.drawOps.length; i++) { const c = cleanOp(existing.drawOps[i]); if (c) ops.push(c); }
      ed.ops = ops;
    } else if (existing && existing.drawingDataUrl) {
      const img = new Image();
      img.onload = function () { if (state.editor === ed) { renderCanvas(); updateCanvasHint(); } };
      img.src = existing.drawingDataUrl;
      ed.baseImage = img;
    }
    state.editor = ed;
    refreshEditorUI();
    renderCanvas();
    updateCanvasHint();
  }

  /* ---------------- 미리보기 · PNG · 인쇄 ---------------- */
  function pickEntryImage(e) {
    if (!e) return '';
    if (e.artMode === 'photo' && e.photoDataUrl) return e.photoDataUrl;
    if (e.drawingDataUrl) return e.drawingDataUrl;
    if (e.photoDataUrl) return e.photoDataUrl;
    return '';
  }

  function renderPreview(entry) {
    state.currentPreviewDate = entry.date;
    el.pvDate.textContent = prettyDate(entry.date);
    const tags = [];
    const w = weatherById(entry.weather);
    const m = moodById(entry.mood);
    if (w) tags.push('<span class="card-tag">' + w.emoji + ' ' + esc(w.label) + '</span>');
    if (m) tags.push('<span class="card-tag">' + m.emoji + ' ' + esc(m.label) + '</span>');
    el.pvTags.innerHTML = tags.join('');
    const src = pickEntryImage(entry);
    if (src) {
      if (el.pvPic.getAttribute('src') !== src) el.pvPic.src = src;
      el.pvPicWrap.hidden = false;
    } else {
      el.pvPic.removeAttribute('src');
      el.pvPicWrap.hidden = true;
    }
    const title = String(entry.title || '').trim();
    if (title) { el.pvTitle.textContent = title; el.pvTitle.hidden = false; }
    else { el.pvTitle.textContent = ''; el.pvTitle.hidden = true; }
    const body = String(entry.body || '').replace(/\r\n/g, '\n');
    if (body.trim()) {
      el.pvBody.textContent = body;
      el.pvBody.classList.remove('card-empty');
    } else if (!src && !title) {
      el.pvBody.textContent = '아직 내용이 없어요.';
      el.pvBody.classList.add('card-empty');
    } else {
      el.pvBody.textContent = '';
      el.pvBody.classList.remove('card-empty');
    }
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { try { URL.revokeObjectURL(url); a.remove(); } catch (e) {} }, 2500);
  }

  function roundRectPath(x, rx, ry, w, h, r) {
    if (typeof x.roundRect === 'function') { x.beginPath(); x.roundRect(rx, ry, w, h, r); return; }
    r = Math.min(r, w / 2, h / 2);
    x.beginPath();
    x.moveTo(rx + r, ry);
    x.arcTo(rx + w, ry, rx + w, ry + h, r);
    x.arcTo(rx + w, ry + h, rx, ry + h, r);
    x.arcTo(rx, ry + h, rx, ry, r);
    x.arcTo(rx, ry, rx + w, ry, r);
    x.closePath();
  }

  function wrapCanvasText(x, text, maxWidth) {
    const out = [];
    const paras = String(text).split('\n');
    for (let pi = 0; pi < paras.length; pi++) {
      const para = paras[pi];
      if (!para) { out.push(''); continue; }
      let line = '';
      const chars = Array.from(para);
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        const test = line + ch;
        if (x.measureText(test).width > maxWidth && line.length > 0) {
          let br = -1;
          for (let k = line.length - 1; k >= 0; k--) { if (line[k] === ' ') { br = k; break; } }
          if (br > 0 && ch !== ' ') {
            out.push(line.slice(0, br));
            line = line.slice(br + 1) + ch;
          } else {
            out.push(line);
            line = (ch === ' ') ? '' : ch;
          }
        } else {
          line = test;
        }
      }
      out.push(line);
    }
    return out;
  }

  const PNG_DATE_FONT = '400 56px JuaDiary, Jua, "Malgun Gothic", "Noto Sans KR", sans-serif';
  const PNG_TITLE_FONT = '400 64px JuaDiary, Jua, "Malgun Gothic", "Noto Sans KR", sans-serif';
  const PNG_BODY_FONT = '500 44px "Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';
  const PNG_TAG_FONT = '46px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", JuaDiary, "Malgun Gothic", "Noto Sans KR", sans-serif';
  const PNG_FOOT_FONT = '400 34px JuaDiary, "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Malgun Gothic", sans-serif';

  async function ensureJuaLoaded() {
    try {
      if (document.fonts && document.fonts.load) {
        await document.fonts.load('400 48px JuaDiary', '나의 그림일기 2027년 1월 1일');
      }
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
    } catch (e) {}
  }

  async function buildDiaryPng(entry) {
    await ensureJuaLoaded();
    const W = 1080;
    const pad = 76;
    const innerW = W - pad * 2;
    const dateStr = prettyDate(entry.date);
    const wDef = weatherById(entry.weather), mDef = moodById(entry.mood);
    const tags = [];
    if (wDef) tags.push(wDef.emoji + ' ' + wDef.label);
    if (mDef) tags.push(mDef.emoji + ' ' + mDef.label);
    const src = pickEntryImage(entry);
    let img = null;
    if (src) { try { img = await loadImage(src); } catch (e) { img = null; } }

    const meas = document.createElement('canvas').getContext('2d');
    const titleText = String(entry.title || '').trim();
    const bodyText = String(entry.body || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
    meas.font = PNG_TITLE_FONT;
    const titleLines = titleText ? wrapCanvasText(meas, titleText, innerW).slice(0, 5) : [];
    meas.font = PNG_BODY_FONT;
    const bodyLines = bodyText ? wrapCanvasText(meas, bodyText, innerW) : [];

    let imgW = 0, imgH = 0;
    if (img && img.naturalWidth) {
      const maxH = 880;
      const s = Math.min(innerW / img.naturalWidth, maxH / img.naturalHeight);
      imgW = Math.round(img.naturalWidth * s);
      imgH = Math.round(img.naturalHeight * s);
    }

    const headTop = 70, headH = 70;
    // 날짜와 날씨·기분이 한 줄에 나란히 들어가면 같은 줄에, 넘치면 태그를 아래 줄에 놓아 겹치지 않게 해요.
    meas.font = PNG_DATE_FONT;
    const dateW = meas.measureText(dateStr).width;
    const tagsStr = tags.join('   ');
    meas.font = PNG_TAG_FONT;
    const tagsW = tags.length ? meas.measureText(tagsStr).width : 0;
    const useTagRow = tags.length > 0 && (dateW + 44 + tagsW > innerW);
    const tagRowH = useTagRow ? 64 : 0;
    const lineY = headTop + headH + tagRowH + 14;
    let contentH = lineY + 42;
    if (img) contentH += imgH + 46;
    if (titleLines.length) contentH += titleLines.length * 86 + 20;
    if (bodyLines.length) contentH += bodyLines.length * 72;
    const H = Math.max(Math.round(contentH + 150), 780);

    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');

    x.fillStyle = '#FFFDF7';
    x.fillRect(0, 0, W, H);
    x.strokeStyle = '#EADBC2';
    x.lineWidth = 5;
    roundRectPath(x, 28, 28, W - 56, H - 56, 40);
    x.stroke();

    x.textBaseline = 'middle';
    x.textAlign = 'left';
    x.fillStyle = '#3A2A1E';
    x.font = PNG_DATE_FONT;
    x.fillText(dateStr, pad, headTop + headH / 2);
    if (tags.length) {
      x.fillStyle = '#8A5312';
      x.font = PNG_TAG_FONT;
      if (useTagRow) {
        x.textAlign = 'left';
        x.fillText(tagsStr, pad, headTop + headH + 2 + 30);
      } else {
        x.textAlign = 'right';
        x.fillText(tagsStr, W - pad, headTop + headH / 2 + 4);
      }
    }
    x.save();
    x.strokeStyle = '#E4D3B6';
    x.lineWidth = 5;
    x.setLineDash([16, 14]);
    x.beginPath();
    x.moveTo(pad, lineY);
    x.lineTo(W - pad, lineY);
    x.stroke();
    x.restore();

    let y = lineY + 42;
    if (img) {
      const bx = pad, bw = innerW, bh = imgH;
      x.save();
      roundRectPath(x, bx, y, bw, bh, 30);
      x.clip();
      x.fillStyle = '#FFF8EA';
      x.fillRect(bx, y, bw, bh);
      x.drawImage(img, bx + Math.round((bw - imgW) / 2), y + Math.round((bh - imgH) / 2), imgW, imgH);
      x.restore();
      x.strokeStyle = '#E7D5B8';
      x.lineWidth = 5;
      roundRectPath(x, bx, y, bw, bh, 30);
      x.stroke();
      y += bh + 46;
    }
    x.textAlign = 'left';
    x.textBaseline = 'top';
    if (titleLines.length) {
      x.fillStyle = '#2B2219';
      x.font = PNG_TITLE_FONT;
      for (let i = 0; i < titleLines.length; i++) { x.fillText(titleLines[i], pad, y); y += 86; }
      y += 20;
    }
    if (bodyLines.length) {
      x.fillStyle = '#3A2F25';
      x.font = PNG_BODY_FONT;
      for (let i = 0; i < bodyLines.length; i++) { x.fillText(bodyLines[i].replace(/\s+$/, ''), pad, y); y += 72; }
    }
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = '#B29C80';
    x.font = PNG_FOOT_FONT;
    x.fillText('📔 나의 그림일기', W / 2, H - 76);
    return c;
  }

  async function onSavePngClick() {
    const entry = state.entries.get(state.currentPreviewDate);
    if (!entry) { toast('일기를 찾을 수 없어요.'); return; }
    const btn = el.btnSavePng;
    if (btn.disabled) return;
    const oldText = btn.textContent;
    btn.disabled = true;
    btn.textContent = '🎨 그림일기를 그리는 중…';
    try {
      const c = await buildDiaryPng(entry);
      const blob = await new Promise(function (resolve) {
        try { c.toBlob(function (b) { resolve(b); }, 'image/png'); } catch (e) { resolve(null); }
      });
      if (!blob) throw new Error('blob failed');
      downloadBlob(blob, '그림일기-' + entry.date + '.png');
      toast('그림일기 이미지를 저장했어요! 📸');
    } catch (e) {
      toast('이미지를 만들지 못했어요. 다시 한 번 눌러 주세요.');
    } finally {
      btn.disabled = false;
      btn.textContent = oldText;
    }
  }

  /* ---------------- 백업 · 복원 ---------------- */
  function getLastBackup() {
    try { return localStorage.getItem(LS_LAST_BACKUP) || ''; } catch (e) { return ''; }
  }
  function setLastBackup(iso) {
    try { localStorage.setItem(LS_LAST_BACKUP, iso); } catch (e) {}
  }
  function fmtDateTime(iso) {
    if (!iso) return '아직 없음';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '아직 없음';
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function renderBackup() {
    el.bkCount.textContent = state.entries.size + '편';
    el.bkLast.textContent = fmtDateTime(getLastBackup());
  }

  function buildBackupObject() {
    const entries = Array.from(state.entries.values()).sort(function (a, b) { return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0); });
    return {
      app: APP_NAME,
      format: 'kids-diary-backup',
      version: 1,
      exportedAt: new Date().toISOString(),
      count: entries.length,
      entries: entries
    };
  }

  function onBackupSave() {
    if (!state.entries.size) { toast('아직 저장할 일기가 없어요.'); return; }
    try {
      const json = JSON.stringify(buildBackupObject(), null, 1);
      const blob = new Blob([json], { type: 'application/json' });
      downloadBlob(blob, 'my-diary-backup-' + todayKey() + '.json');
      setLastBackup(new Date().toISOString());
      renderBackup();
      toast('백업 파일을 저장했어요! 💾');
    } catch (e) {
      toast('백업 파일을 만들지 못했어요. 잠시 뒤 다시 해 주세요.');
    }
  }

  function readFileText(file) {
    if (typeof file.text === 'function') return file.text();
    return new Promise(function (resolve, reject) {
      const r = new FileReader();
      r.onload = function () { resolve(String(r.result || '')); };
      r.onerror = function () { reject(r.error || new Error('read fail')); };
      r.readAsText(file);
    });
  }

  function parseBackupText(text) {
    let data;
    try { data = JSON.parse(text); } catch (e) { return { error: '파일을 읽을 수 없어요. 나의 그림일기 백업 파일(.json)이 맞나요?' }; }
    let list = null;
    if (Array.isArray(data)) list = data;
    else if (data && Array.isArray(data.entries)) list = data.entries;
    if (!list) return { error: '이 파일에는 일기 목록이 없어요.' };
    const out = [];
    const seen = {};
    let skipped = 0;
    for (let i = 0; i < list.length; i++) {
      const e = sanitizeEntry(list[i]);
      if (e && !seen[e.date]) { seen[e.date] = true; out.push(e); }
      else skipped++;
    }
    if (!out.length) return { error: '불러올 수 있는 일기가 없어요.' };
    out.sort(function (a, b) { return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0); });
    return { entries: out, skipped: skipped };
  }

  async function onRestoreFile(file) {
    if (!file) return;
    if (file.size > 300 * 1024 * 1024) { toast('파일이 너무 커요. 백업 파일을 확인해 주세요.'); return; }
    try {
      const text = await readFileText(file);
      const res = parseBackupText(text);
      if (res.error) {
        state.pendingRestore = null;
        el.restorePreview.hidden = true;
        toast(res.error);
        return;
      }
      state.pendingRestore = res;
      renderRestorePreview(res);
    } catch (e) {
      toast('파일을 읽지 못했어요. 다시 골라 주세요.');
    }
  }

  function renderRestorePreview(res) {
    const list = res.entries;
    const first = list[0].date, last = list[list.length - 1].date;
    let existing = 0, fresh = 0;
    for (let i = 0; i < list.length; i++) { if (state.entries.has(list[i].date)) existing++; else fresh++; }
    const range = (first === last) ? prettyDate(first) : (titleDate(first) + ' ~ ' + titleDate(last));
    let html = '';
    html += '<h3>📂 이 백업 파일에서 <b>' + list.length + '편</b>의 일기를 찾았어요!</h3>';
    html += '<p>기간: ' + esc(range) + (res.skipped ? ' · 건너뛴 항목 ' + res.skipped + '개' : '') + '</p>';
    html += '<p>지금 기기에 이미 있는 날짜 ' + existing + '편 · 새로 추가할 날짜 ' + fresh + '편</p>';
    html += '<div class="restore-btns">';
    html += '<button type="button" class="btn primary" id="btnRestoreMerge"' + (fresh === 0 ? ' disabled' : '') + '>➕ 합치기' + (fresh ? ' — 새 날짜 ' + fresh + '편 추가' : ' — 새로 추가할 일기가 없어요') + '</button>';
    html += '<button type="button" class="btn accent" id="btnRestoreOverwrite">🔄 덮어쓰기 — 지금 ' + state.entries.size + '편 → 백업 ' + list.length + '편</button>';
    html += '<button type="button" class="btn soft" id="btnRestoreCancel">취소</button>';
    html += '</div>';
    el.restorePreview.innerHTML = html;
    el.restorePreview.hidden = false;
    const bm = $('btnRestoreMerge'), bo = $('btnRestoreOverwrite'), bc = $('btnRestoreCancel');
    if (bm) bm.addEventListener('click', restoreMerge);
    if (bo) bo.addEventListener('click', restoreOverwrite);
    if (bc) bc.addEventListener('click', function () { state.pendingRestore = null; el.restorePreview.hidden = true; });
  }

  async function restoreMerge() {
    const res = state.pendingRestore;
    if (!res) return;
    let added = 0, kept = 0;
    for (let i = 0; i < res.entries.length; i++) {
      const e = res.entries[i];
      if (state.entries.has(e.date)) { kept++; continue; }
      const ok = await storePut(e);
      if (ok) { state.entries.set(e.date, e); added++; }
    }
    state.pendingRestore = null;
    state.editor = null;
    el.restorePreview.hidden = true;
    renderBackup();
    toast(added + '편을 불러왔어요!' + (kept ? ' (' + kept + '편은 이미 있어서 그대로)' : ''));
    navigate('calendar');
  }

  async function restoreOverwrite() {
    const res = state.pendingRestore;
    if (!res) return;
    const ok = await askConfirm({
      emoji: '🔄', title: '이 백업으로 덮어쓸까요?',
      msg: '지금 기기의 일기 ' + state.entries.size + '편이 모두 사라지고,\n백업 파일의 일기 ' + res.entries.length + '편으로 바뀌어요.',
      okLabel: '덮어쓰기', okClass: 'danger'
    });
    if (!ok || state.pendingRestore !== res) return;
    await storeClearAll();
    state.entries.clear();
    let n = 0;
    for (let i = 0; i < res.entries.length; i++) {
      const e = res.entries[i];
      const okPut = await storePut(e);
      if (okPut) { state.entries.set(e.date, e); n++; }
    }
    state.pendingRestore = null;
    state.editor = null;
    el.restorePreview.hidden = true;
    renderBackup();
    toast('백업에서 ' + n + '편을 되살렸어요! ✨');
    navigate('calendar');
  }

  async function onClearAllClick() {
    if (!state.entries.size) { toast('지울 일기가 없어요.'); return; }
    const ok = await askConfirm({
      emoji: '🧹', title: '정말 모든 일기를 지울까요?',
      msg: '이 기기에 저장된 일기 ' + state.entries.size + '편이 모두 사라져요.\n되돌릴 수 없어요! (백업 파일이 있으면 다시 불러올 수 있어요.)',
      okLabel: '모두 지우기', okClass: 'danger'
    });
    if (!ok) return;
    await storeClearAll();
    state.entries.clear();
    state.editor = null;
    state.pendingRestore = null;
    el.restorePreview.hidden = true;
    renderBackup();
    toast('모든 일기를 지웠어요.');
  }

  /* ---------------- 말로 쓰기 (SpeechRecognition) ---------------- */
  function micSupported() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }
  function setupMic() {
    if (!micSupported()) { el.btnMic.hidden = true; return; }
    el.btnMic.hidden = false;
  }
  function stopMic() {
    if (!state.mic.listening) return;
    try { if (state.mic.rec) state.mic.rec.stop(); } catch (e) {}
  }
  function endMicUI() {
    state.mic.listening = false;
    state.mic.rec = null;
    el.micStatus.hidden = true;
    el.btnMic.textContent = '🎤 말로 쓰기';
  }
  function toggleMic() {
    const ed = state.editor;
    if (!ed) return;
    if (state.mic.listening) { stopMic(); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    let rec;
    try { rec = new SR(); } catch (e) { toast('말로 쓰기를 시작할 수 없어요.'); return; }
    rec.lang = 'ko-KR';
    rec.continuous = true;
    rec.interimResults = true;
    state.mic.baseText = el.bodyInput.value;
    state.mic.typed = '';
    state.mic.rec = rec;
    state.mic.listening = true;
    el.btnMic.textContent = '⏹️ 말로 쓰기 멈추기';
    el.micStatus.hidden = false;
    rec.onresult = function (ev) {
      let interim = '', final = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const r = ev.results[i];
        if (r.isFinal) final += r[0].transcript;
        else interim += r[0].transcript;
      }
      if (final) state.mic.typed += final;
      let spoken = (state.mic.typed + interim).replace(/^\s+/, '');
      const base = String(state.mic.baseText || '').replace(/\s+$/, '');
      const composed = base ? (base + (spoken ? ' ' + spoken : '')) : spoken;
      const cur = state.editor;
      if (cur) {
        cur.body = composed;
        if (el.bodyInput.value !== composed) {
          el.bodyInput.value = composed;
          autoGrowBody();
          markDirty();
        }
      }
    };
    rec.onerror = function (ev) {
      const code = ev && ev.error;
      if (code === 'not-allowed' || code === 'service-not-allowed') toast('마이크 사용을 허락해 주세요.');
      else if (code === 'network') toast('인터넷이 없어 말로 쓰기를 쓸 수 없어요.');
      else if (code && code !== 'aborted' && code !== 'no-speech') toast('말로 쓰기가 잠시 멈췄어요.');
    };
    rec.onend = function () { endMicUI(); };
    try { rec.start(); }
    catch (e) { endMicUI(); toast('말로 쓰기를 시작할 수 없어요.'); }
  }

  /* ---------------- 라우터 · 화면 전환 ---------------- */
  function parseHash() {
    const raw = String(location.hash || '').replace(/^#\/?/, '');
    if (!raw) return { name: 'calendar', date: '' };
    const parts = raw.split('/');
    return { name: parts[0], date: parts[1] ? decodeURIComponent(parts[1]) : '' };
  }
  function navigate(hash) {
    const target = '#' + hash;
    if (location.hash === target) applyRoute();
    else location.hash = target;
  }
  function showScreen(name) {
    state.screen = name;
    const names = ['calendar', 'editor', 'preview', 'backup'];
    for (let i = 0; i < names.length; i++) {
      const s = $('screen-' + names[i]);
      if (s) s.hidden = (names[i] !== name);
    }
    window.scrollTo(0, 0);
  }

  async function applyRoute() {
    const seq = ++state.routeSeq;
    const route = parseHash();
    const current = state.editor;
    if (current && (route.name !== 'editor' || route.date !== current.date)) {
      if (current.saveTimer || current.dirty || current.saving) {
        await saveEditor(false, current);
        if (seq !== state.routeSeq) return;
      }
    }
    if (route.name === 'editor' && isValidKey(route.date)) {
      if (!state.editor || state.editor.date !== route.date) {
        showScreen('editor');
        openEditor(route.date);
      } else {
        showScreen('editor');
        refreshEditorUI();
        renderCanvas();
        updateCanvasHint();
      }
      autoGrowBody();
      return;
    }
    if (route.name === 'preview' && isValidKey(route.date)) {
      const entry = state.entries.get(route.date);
      if (entry) {
        stopMic();
        renderPreview(entry);
        showScreen('preview');
        return;
      }
    }
    if (route.name === 'backup') {
      stopMic();
      renderBackup();
      showScreen('backup');
      return;
    }
    if (route.name !== 'calendar') {
      try { history.replaceState(null, '', '#calendar'); } catch (e) {}
    }
    stopMic();
    showScreen('calendar');
    renderCalendar();
  }

  /* ---------------- 이벤트 연결 ---------------- */
  function bindEvents() {
    // 달력
    el.calPrev.addEventListener('click', function () {
      state.calMonth--; if (state.calMonth < 0) { state.calMonth = 11; state.calYear--; }
      renderCalendar();
    });
    el.calNext.addEventListener('click', function () {
      const now = new Date();
      if (state.calYear === now.getFullYear() && state.calMonth === now.getMonth()) return;
      state.calMonth++; if (state.calMonth > 11) { state.calMonth = 0; state.calYear++; }
      renderCalendar();
    });
    el.calTodayJump.addEventListener('click', function () {
      const now = new Date();
      state.calYear = now.getFullYear(); state.calMonth = now.getMonth();
      renderCalendar();
    });
    el.calGrid.addEventListener('click', function (ev) {
      const btn = ev.target.closest ? ev.target.closest('.cal-day') : null;
      if (!btn || !btn.dataset.date || btn.disabled) return;
      navigate('editor/' + btn.dataset.date);
    });
    el.recentList.addEventListener('click', function (ev) {
      const btn = ev.target.closest ? ev.target.closest('.recent-item') : null;
      if (!btn || !btn.dataset.date) return;
      navigate('editor/' + btn.dataset.date);
    });
    el.btnTodayWrite.addEventListener('click', function () { navigate('editor/' + todayKey()); });
    el.btnBackup.addEventListener('click', function () { navigate('backup'); });

    // 편집 화면 — 상단/날씨/기분
    el.btnEdBack.addEventListener('click', function () { navigate('calendar'); });
    el.weatherChips.addEventListener('click', function (ev) {
      const btn = ev.target.closest ? ev.target.closest('.chip') : null;
      const ed = state.editor;
      if (!btn || !ed) return;
      const id = btn.dataset.weather;
      ed.weather = (ed.weather === id) ? '' : id;
      el.weatherChips.querySelectorAll('.chip').forEach(function (c) {
        const on = c.dataset.weather === ed.weather;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      markDirty();
    });
    el.moodChips.addEventListener('click', function (ev) {
      const btn = ev.target.closest ? ev.target.closest('.chip') : null;
      const ed = state.editor;
      if (!btn || !ed) return;
      const id = btn.dataset.mood;
      ed.mood = (ed.mood === id) ? '' : id;
      el.moodChips.querySelectorAll('.chip').forEach(function (c) {
        const on = c.dataset.mood === ed.mood;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      markDirty();
    });

    // 그림 영역 탭
    el.tabDraw.addEventListener('click', function () {
      const ed = state.editor; if (!ed) return;
      // 화면에 보이는 그림이 곧 그림판 그림이에요.
      if (ed.artMode !== 'draw') { ed.artMode = 'draw'; setArtModeUI('draw'); markDirty(); }
    });
    el.tabPhoto.addEventListener('click', function () {
      const ed = state.editor; if (!ed) return;
      if (ed.artMode !== 'photo') { ed.artMode = 'photo'; setArtModeUI('photo'); markDirty(); }
    });

    // 그림판 도구
    el.palette.addEventListener('click', function (ev) {
      const btn = ev.target.closest ? ev.target.closest('.color-btn') : null;
      const ed = state.editor;
      if (!btn || !ed) return;
      ed.color = btn.dataset.color;
      ed.tool = 'pen';
      refreshToolUI();
      updateCanvasHint();
    });
    el.toolPen.addEventListener('click', function () {
      const ed = state.editor; if (!ed) return;
      ed.tool = 'pen'; refreshToolUI(); updateCanvasHint();
    });
    el.toolEraser.addEventListener('click', function () {
      const ed = state.editor; if (!ed) return;
      ed.tool = 'eraser'; refreshToolUI(); updateCanvasHint();
    });
    el.sizeGroup.addEventListener('click', function (ev) {
      const btn = ev.target.closest ? ev.target.closest('.tool-btn') : null;
      const ed = state.editor;
      if (!btn || !ed) return;
      ed.size = Number(btn.dataset.size);
      refreshToolUI();
    });
    el.stickerList.addEventListener('click', function (ev) {
      const btn = ev.target.closest ? ev.target.closest('.sticker-btn') : null;
      const ed = state.editor;
      if (!btn || !ed) return;
      ed.tool = 'stamp';
      ed.stampEmoji = btn.dataset.sticker;
      refreshToolUI();
      updateCanvasHint();
    });
    el.btnUndo.addEventListener('click', undoStroke);
    el.btnClear.addEventListener('click', clearDrawing);
    el.bgList.addEventListener('click', function (ev) {
      const btn = ev.target.closest ? ev.target.closest('.bg-btn') : null;
      const ed = state.editor;
      if (!btn || !ed) return;
      ed.drawBg = btn.dataset.bg;
      el.bgList.querySelectorAll('.bg-btn').forEach(function (b) { b.classList.toggle('is-on', b.dataset.bg === ed.drawBg); });
      renderCanvas();
      markDirty();
    });

    // 캔버스 포인터
    el.drawCanvas.addEventListener('pointerdown', function (ev) {
      const ed = state.editor;
      if (!ed || state.screen !== 'editor') return;
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      ev.preventDefault();
      try { el.drawCanvas.setPointerCapture(ev.pointerId); } catch (e) {}
      activePointer = ev.pointerId;
      const p = canvasPos(ev);
      if (ed.tool === 'stamp' && ed.stampEmoji) { placeStamp(ed, p.x, p.y); return; }
      const op = { type: 'stroke', color: ed.color, size: ed.size, eraser: ed.tool === 'eraser', points: [] };
      ed.ops.push(op);
      ed.cur = op;
      addStrokePoint(op, p.x, p.y);
    });
    el.drawCanvas.addEventListener('pointermove', function (ev) {
      const ed = state.editor;
      if (!ed || !ed.cur || ev.pointerId !== activePointer) return;
      ev.preventDefault();
      let evs = [ev];
      if (typeof ev.getCoalescedEvents === 'function') {
        try { const ce = ev.getCoalescedEvents(); if (ce && ce.length) evs = ce; } catch (e) {}
      }
      for (let i = 0; i < evs.length; i++) {
        const p = canvasPos(evs[i]);
        addStrokePoint(ed.cur, p.x, p.y);
      }
    });
    function endStroke(ev) {
      const ed = state.editor;
      if (!ed || !ed.cur) { activePointer = null; return; }
      if (ev && ev.pointerId !== undefined && activePointer !== null && ev.pointerId !== activePointer) return;
      const op = ed.cur;
      ed.cur = null;
      activePointer = null;
      if (!op.points.length) {
        const i = ed.ops.indexOf(op);
        if (i >= 0) ed.ops.splice(i, 1);
      }
      renderCanvas();
      updateCanvasHint();
      markDirty();
    }
    el.drawCanvas.addEventListener('pointerup', endStroke);
    el.drawCanvas.addEventListener('pointercancel', endStroke);

    // 사진
    el.btnPickPhoto.addEventListener('click', function () { el.photoInput.click(); });
    el.btnChangePhoto.addEventListener('click', function () { el.photoInput.click(); });
    el.photoInput.addEventListener('change', function () {
      const f = el.photoInput.files && el.photoInput.files[0];
      el.photoInput.value = '';
      if (f) handlePhotoFile(f);
    });
    el.btnRotatePhoto.addEventListener('click', rotatePhoto);
    el.btnDeletePhoto.addEventListener('click', function () {
      const ed = state.editor; if (!ed) return;
      ed.photoDataUrl = '';
      renderPhotoPanel();
      markDirty();
      toast('사진을 뺐어요.');
    });

    // 글쓰기
    el.titleInput.addEventListener('input', function () {
      const ed = state.editor; if (!ed) return;
      ed.title = el.titleInput.value;
      markDirty();
    });
    el.bodyInput.addEventListener('input', function () {
      const ed = state.editor; if (!ed) return;
      ed.body = el.bodyInput.value;
      autoGrowBody();
      markDirty();
    });
    el.btnDice.addEventListener('click', rollPrompt);
    el.btnMic.addEventListener('click', toggleMic);

    // 저장/보기/삭제
    el.btnSave.addEventListener('click', onSaveClick);
    el.btnPreview.addEventListener('click', onPreviewClick);
    el.btnDelete.addEventListener('click', onDeleteClick);

    // 미리보기
    el.btnPvBack.addEventListener('click', function () { navigate('editor/' + state.currentPreviewDate); });
    el.btnPvEdit.addEventListener('click', function () { navigate('editor/' + state.currentPreviewDate); });
    el.btnSavePng.addEventListener('click', onSavePngClick);
    el.btnPrint.addEventListener('click', function () { window.print(); });

    // 백업
    el.btnBkBack.addEventListener('click', function () { navigate('calendar'); });
    el.btnBackupSave.addEventListener('click', onBackupSave);
    el.btnBackupLoad.addEventListener('click', function () { el.restoreInput.value = ''; el.restoreInput.click(); });
    el.restoreInput.addEventListener('change', function () {
      const f = el.restoreInput.files && el.restoreInput.files[0];
      el.restoreInput.value = '';
      if (f) onRestoreFile(f);
    });
    el.btnClearAll.addEventListener('click', onClearAllClick);

    // 확인창
    el.confirmOk.addEventListener('click', function () { closeConfirm(true); });
    el.confirmCancel.addEventListener('click', function () { closeConfirm(false); });
    el.confirmOverlay.addEventListener('click', function (ev) { if (ev.target === el.confirmOverlay) closeConfirm(false); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !el.confirmOverlay.hidden) closeConfirm(false); });

    // 날짜가 바뀌면 달력 다시 그리기 (앱을 오래 열어 둔 경우)
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) return;
      if (state.screen === 'calendar') renderCalendar();
    });

    window.addEventListener('hashchange', function () { applyRoute(); });
  }

  let diceLast = -1;
  function rollPrompt() {
    let i = Math.floor(Math.random() * PROMPTS.length);
    if (PROMPTS.length > 1 && i === diceLast) i = (i + 1) % PROMPTS.length;
    diceLast = i;
    el.promptText.textContent = PROMPTS[i];
    el.promptBubble.hidden = false;
  }

  /* ---------------- 시작 ---------------- */
  async function init() {
    cacheEls();
    buildStaticUI();
    bindEvents();
    const now = new Date();
    state.calYear = now.getFullYear();
    state.calMonth = now.getMonth();
    setupMic();
    await loadAllEntries();
    renderCalendar();
    await applyRoute();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
