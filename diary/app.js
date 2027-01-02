/* ============================================================
   🌱 새싹 그림일기 — app.js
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
  const HAND_W = 1024, HAND_H = 512;
  const TITLE_W = 1024, TITLE_H = 102, TITLE_COLS = 10;
  const DEFAULT_BG = '#FFFDF7';
  const APP_NAME = '새싹 그림일기';
  const RING_SVG = '<svg class="w-ring" viewBox="0 0 48 48" aria-hidden="true"><path d="M40 13 C 35 4, 16 3.5, 7.5 14 C 0 24, 6 40, 21 43 C 35 45.5, 46 34, 42.5 19.5 C 41 13, 37 8, 31 6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>';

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
    { name: '검정', c: '#40342E' },
    { name: '빨강', c: '#E84A4A' },
    { name: '주황', c: '#F28C28' },
    { name: '노랑', c: '#E9B81F' },
    { name: '초록', c: '#3FA65C' },
    { name: '하늘', c: '#3D9BE9' },
    { name: '보라', c: '#8E63D6' },
    { name: '분홍', c: '#F062A6' }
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
  /* 손글씨 눈금 종이 · 칸 크기 · 펜 */
  const HAND_PAPERS = [
    { id: 'grid', label: '네모 칸' },
    { id: 'cross', label: '십자 보조선' },
    { id: 'line', label: '줄 노트' }
  ];
  const HAND_GRIDS = [
    { id: '6x9', cols: 6, rows: 9, label: '아주 크게' },
    { id: '8x7', cols: 8, rows: 7, label: '크게' },
    { id: '10x5', cols: 10, rows: 5, label: '보통' },
    { id: '12x6', cols: 12, rows: 6, label: '넉넉' },
    { id: '12x9', cols: 12, rows: 9, label: '길게' }
  ];
  const HAND_UNIT = 1024; /* 손글씨 좌표는 가로 폭(1024) 기준으로 정규화해 저장해요 */
  const HAND_COLORS = [
    { name: '검정', c: '#2E261F' },
    { name: '갈색', c: '#6B4A2F' },
    { name: '남색', c: '#26406E' },
    { name: '빨강', c: '#C9352F' }
  ];
  const HAND_SIZES = [
    { id: 'thin', label: '얇게', w: 4 },
    { id: 'mid', label: '중간', w: 8 },
    { id: 'thick', label: '굵게', w: 14 }
  ];
  const HAND_ERASER_SIZE = 46;
  /* 육하원칙 줄노트 5줄 라벨 (마지막 줄은 '문장 합치기' 칸) */
  const HEX_ROWS = [
    { label: '언제', fill: '#FFD9E2', stroke: '#E58AA2', text: '#8A3350' },
    { label: '어디서', fill: '#FFE0C4', stroke: '#E8965A', text: '#8A4A12' },
    { label: '누구와', fill: '#FFF4B8', stroke: '#DDBB45', text: '#7A5E10' },
    { label: '무엇을', fill: '#D8F1C9', stroke: '#7DBB69', text: '#2F6A2C' },
    { label: '느낌', fill: '#D2EAFA', stroke: '#72A9D8', text: '#1F4E78' }
  ];
  const HEX_SUMMARY = { label: '문장 합치기', lines: ['문장', '합치기'], fill: '#E9DDF8', stroke: '#A98BD0', text: '#4E3576' };
  const HEX_LABEL_W = 196;
  const GUIDE_SECS = [
    { id: 'when', label: '언제' },
    { id: 'where', label: '어디서' },
    { id: 'who', label: '누구와' },
    { id: 'what', label: '무엇을' },
    { id: 'feel', label: '느낌' },
    { id: 'sentence', label: '문장 합치기' }
  ];
  const DEFAULT_GUIDE_ROWS = { when: 1, where: 1, who: 1, what: 1, feel: 2, sentence: 2 };
  const GUIDE_MAX_ROWS = 8;
  const PLAIN_MIN_ROWS = 3;    /* 🌈 라벨 OFF 일반 눈금 종이: 최소 3줄 ~ 최대 20줄 */
  const PLAIN_MAX_ROWS = 20;
  const TITLE_MAX_ROWS = 20;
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
  /* 기분은 여러 개 고를 수 있어요 — 모르는 값·중복은 걸러요 */
  function cleanMoods(raw) {
    const out = [];
    const src = Array.isArray(raw) ? raw : [];
    for (let i = 0; i < src.length && out.length < 6; i++) {
      const id = src[i];
      if (moodById(id) && out.indexOf(id) < 0) out.push(id);
    }
    return out;
  }
  function entryMoodIds(e) {
    if (!e) return [];
    const list = cleanMoods(e.moods);
    if (list.length) return list;
    return moodById(e.mood) ? [e.mood] : [];
  }
  function entryMoodDefs(e) {
    return entryMoodIds(e).map(function (id) { return moodById(id); }).filter(function (m) { return !!m; });
  }
  function handPaperById(id) {
    for (let i = 0; i < HAND_PAPERS.length; i++) if (HAND_PAPERS[i].id === id) return HAND_PAPERS[i];
    return null;
  }
  function handGridById(id) {
    for (let i = 0; i < HAND_GRIDS.length; i++) if (HAND_GRIDS[i].id === id) return HAND_GRIDS[i];
    return null;
  }
  function clampRows(v, def, max) {
    const n = Number(v);
    if (!isFinite(n)) return def;
    return Math.max(1, Math.min(max, Math.round(n)));
  }
  function cleanGuideRows(raw) {
    const out = {};
    const src = (raw && typeof raw === 'object') ? raw : {};
    for (let i = 0; i < GUIDE_SECS.length; i++) {
      const id = GUIDE_SECS[i].id;
      out[id] = clampRows(src[id], DEFAULT_GUIDE_ROWS[id], GUIDE_MAX_ROWS);
    }
    return out;
  }

  /* ---------------- 요소 캐시 ---------------- */
  const el = {};
  function cacheEls() {
    [
      'screen-calendar', 'screen-editor', 'screen-preview', 'screen-backup',
      'btnBackup', 'streakNum', 'totalNum', 'btnTodayWrite',
      'calPrev', 'calNext', 'calMonth', 'calTodayJump', 'calGrid',
      'recentList', 'recentEmpty', 'recentMore',
      'btnEdBack', 'edDateTitle', 'edDateSub', 'saveBadge', 'edSheetDate',
      'weatherChips', 'moodChips',
      'tabDraw', 'tabPhoto', 'panelDraw', 'panelPhoto',
      'canvasWrap', 'drawCanvas', 'canvasHint', 'stickerList', 'palette',
      'toolPen', 'toolEraser', 'toolPastel', 'toolPaint', 'sizeGroup', 'btnUndo', 'btnClear', 'bgList', 'btnDrawGrid',
      'drawTools', 'drPalmBoth', 'drPalmPen', 'drPalette',
      'photoEmpty', 'btnPickPhoto', 'photoInput', 'photoPreviewWrap', 'photoPreview',
      'btnRotatePhoto', 'btnChangePhoto', 'btnDeletePhoto',
      'promptBubble', 'promptText', 'legacyBody', 'fieldNote',
      'titleCanvas', 'titleHint', 'titleWrap',
      'handPanel', 'handWrap', 'handTools',
      'handCanvas', 'handHint', 'btnUseGuide', 'handPaperChips', 'handGridRow', 'handGridChips', 'guideAdds', 'btnTitleAdd', 'btnTitleSub',
      'plainRowBar', 'plainRowCount', 'btnPlainRowAdd', 'btnPlainRowSub',
      'handPalette', 'handPen', 'handEraser', 'handSizeGroup', 'handUndo', 'handClear',
      'btnPalmBoth', 'btnPalmPen',
      'guidePeek', 'btnPeekToggle', 'peekBody', 'peekScroll', 'guidePeekCanvas',
      'btnRead', 'readStatus', 'readUnsupported', 'readBubble', 'readTextDiv', 'btnReadClear',
      'btnStrokePractice', 'strokeModal', 'btnStrokeClose', 'btnStrokeSound', 'strokeBgm', 'strokeSub', 'strokeInputRow', 'strokeInput', 'btnStrokeStart',
      'strokeChips', 'strokeWordNow', 'strokeCanvas', 'strokeMsg', 'btnStrokeDemo', 'btnStrokeRedo', 'btnStrokePrev', 'btnStrokeNext',
      'strokeDone', 'strokeStars', 'strokeDoneTitle', 'strokeDoneSub', 'btnStrokeAgain',
      'dhRec', 'dhSearch', 'dhTopics', 'dhScenes', 'stepCards', 'guideLayer', 'btnShowSteps', 'btnTrace',
      'stepDock', 'dockEmpty', 'btnDockPick', 'drawHelper', 'dockBody', 'btnDockToggle', 'drawStage',
      'autoSceneBar', 'btnAutoScene', 'autoSceneState', 'btnAutoSceneShuffle', 'autoSceneDesc',
      'btnDice',
      'btnSave', 'btnPreview', 'btnDelete',
      'btnPvBack', 'printArea', 'diaryCard', 'pvDate', 'pvWeather', 'pvPicWrap', 'pvPic',
      'pvTitleRow', 'pvTitle', 'pvTitleImg', 'pvHandWrap', 'pvHand', 'pvBodyRow', 'pvBody', 'pvMoodRow', 'pvTags',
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
    read: { rec: null, listening: false, baseText: '', typed: '' }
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
        brush: (op.brush === 'pastel' || op.brush === 'paint') ? op.brush : 'crayon',
        points: pts
      };
    }
    return null;
  }

  function cleanHandOp(op, normalize) {
    if (!op || typeof op !== 'object') return null;
    if (!Array.isArray(op.points)) return null;
    const pts = [];
    for (let i = 0; i < op.points.length && pts.length < 6000; i++) {
      const p = op.points[i];
      if (Array.isArray(p) && p.length >= 2 && isFinite(p[0]) && isFinite(p[1])) {
        if (normalize) pts.push([Math.round((Number(p[0]) / HAND_UNIT) * 100000) / 100000, Math.round((Number(p[1]) / HAND_UNIT) * 100000) / 100000]);
        else pts.push([Number(p[0]), Number(p[1])]);
      }
    }
    if (!pts.length) return null;
    return {
      type: 'stroke',
      color: /^#[0-9a-fA-F]{6}$/.test(op.color || '') ? op.color : HAND_COLORS[0].c,
      size: (Number(op.size) > 0 ? Math.min(70, Number(op.size)) : 8),
      eraser: !!op.eraser,
      points: pts
    };
  }

  function sanitizeEntry(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const date = String(raw.date || '');
    if (!isValidKey(date)) return null;
    const str = function (v) { return typeof v === 'string' ? v : ''; };
    const url = function (v) { return (typeof v === 'string' && /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(v)) ? v : ''; };
    const moodIds = (Array.isArray(raw.moods) && raw.moods.length) ? cleanMoods(raw.moods) : (moodById(raw.mood) ? [raw.mood] : []);
    const entry = {
      date: date,
      title: str(raw.title).slice(0, 120),
      body: str(raw.body).slice(0, 40000),
      weather: weatherById(raw.weather) ? raw.weather : '',
      moods: moodIds,
      mood: moodIds[0] || '',
      artMode: raw.artMode === 'photo' ? 'photo' : 'draw',
      drawingDataUrl: url(raw.drawingDataUrl),
      photoDataUrl: url(raw.photoDataUrl),
      stickers: Array.isArray(raw.stickers) ? raw.stickers.filter(function (s) { return typeof s === 'string' && s.length <= 8; }).slice(0, 80) : [],
      updatedAt: (typeof raw.updatedAt === 'string' && raw.updatedAt) ? raw.updatedAt : new Date().toISOString()
    };
    if (typeof raw.drawBg === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.drawBg)) entry.drawBg = raw.drawBg;
    entry.drawGrid = !!raw.drawGrid;
    if (Array.isArray(raw.drawOps)) {
      const ops = [];
      for (let i = 0; i < raw.drawOps.length && ops.length < 400; i++) {
        const c = cleanOp(raw.drawOps[i]);
        if (c) ops.push(c);
      }
      if (ops.length) entry.drawOps = ops;
    }
    /* 손글씨 원고지 */
    entry.writeMode = raw.writeMode === 'text' ? 'text' : (raw.writeMode === 'hand' ? 'hand' : '');
    entry.useGuide = (typeof raw.useGuide === 'boolean') ? raw.useGuide : (raw.handPaper === 'hex');
    entry.handPaper = (raw.handPaper === 'cross' || raw.handPaper === 'line') ? raw.handPaper : 'grid';
    entry.handGrid = handGridById(raw.handGrid) ? raw.handGrid : '10x5';
    entry.handDataUrl = url(raw.handDataUrl);
    entry.handNorm = true;
    if (Array.isArray(raw.handOps)) {
      /* 예전 픽셀 좌표(1024×512)로 저장된 글씨는 1024 기준 정규화 좌표로 바꿔요 */
      let legacyPx = false;
      if (raw.handNorm !== true) {
        for (let i = 0; i < raw.handOps.length && !legacyPx; i++) {
          const op = raw.handOps[i];
          if (op && Array.isArray(op.points)) {
            for (let k = 0; k < op.points.length; k++) {
              const p = op.points[k];
              if (Array.isArray(p) && (Math.abs(Number(p[0])) > 4 || Math.abs(Number(p[1])) > 4)) { legacyPx = true; break; }
            }
          }
        }
      }
      const hops = [];
      for (let i = 0; i < raw.handOps.length && hops.length < 1600; i++) {
        const c = cleanHandOp(raw.handOps[i], legacyPx);
        if (c) hops.push(c);
      }
      if (hops.length) entry.handOps = hops;
    }
    /* 손글씨 제목 */
    entry.titleDataUrl = url(raw.titleDataUrl);
    entry.titleRows = clampRows(raw.titleRows, 1, TITLE_MAX_ROWS);
    if (Array.isArray(raw.titleOps)) {
      const tops = [];
      for (let i = 0; i < raw.titleOps.length && tops.length < 200; i++) {
        const c = cleanHandOp(raw.titleOps[i]);
        if (c) tops.push(c);
      }
      if (tops.length) entry.titleOps = tops;
    }
    /* 언제·어디서 라벨 줄 수 */
    entry.guideRows = cleanGuideRows(raw.guideRows);
    entry.plainRows = (Number(raw.plainRows) > 0) ? Math.max(PLAIN_MIN_ROWS, Math.min(PLAIN_MAX_ROWS, Math.round(Number(raw.plainRows)))) : 0;
    /* 손글씨 읽어보기 글 */
    entry.readText = str(raw.readText).slice(0, 600);
    /* 🪄 자동 그림 그려주기 ON/OFF 와 '다른 느낌으로' 씨앗값 */
    entry.autoSceneOn = !!raw.autoSceneOn;
    entry.autoSceneSeed = (isFinite(Number(raw.autoSceneSeed)) && Number(raw.autoSceneSeed) > 0) ? Math.min(99999, Math.floor(Number(raw.autoSceneSeed))) : 0;
    /* 단계별 그림 도우미에서 고른 그림 */
    if (Array.isArray(raw.drawIds)) {
      const dids = [];
      for (let i = 0; i < raw.drawIds.length && dids.length < 3; i++) {
        const id = raw.drawIds[i];
        if (typeof id === 'string' && dids.indexOf(id) < 0 && drawElementById(id)) dids.push(id);
      }
      if (dids.length) entry.drawIds = dids;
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
    const ms = entryMoodDefs(e);
    if (ms.length) return ms.map(function (m) { return m.emoji; }).join('');
    const w = weatherById(e.weather); if (w) return w.emoji;
    return '📝';
  }
  function entryThumb(e) {
    if (!e) return '';
    if (e.artMode === 'photo' && e.photoDataUrl) return e.photoDataUrl;
    if (e.drawingDataUrl) return e.drawingDataUrl;
    if (e.handDataUrl) return e.handDataUrl;
    return e.photoDataUrl || '';
  }
  function entryTitle(e) {
    const t = String(e.title || '').trim();
    if (t) return t;
    const b = String(e.body || '').trim().split('\n')[0] || '';
    if (b.trim()) return b.trim().slice(0, 24);
    const r = String(e.readText || '').trim();
    if (r) return r.slice(0, 24);
    if (e.handDataUrl || (e.handOps && e.handOps.length)) return '손글씨 일기';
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
      let stampHtml = '';
      if (e) {
        const ms = entryMoodDefs(e), w = weatherById(e.weather);
        label += ', 일기 있음';
        if (ms.length) label += ' (' + ms.map(function (m) { return m.label; }).join(', ') + ')';
        else if (w) label += ' (' + w.label + ')';
        const stampText = ms.length ? ms.slice(0, 2).map(function (m) { return m.emoji; }).join('') : entryStamp(e);
        stampHtml = '<span class="cal-stamp' + (ms.length > 1 ? ' is-two' : '') + '" aria-hidden="true">' + esc(stampText) + '</span>';
      } else {
        label += ', 일기 없음';
      }
      cells.push(
        '<button type="button" class="' + cls.join(' ') + '" data-date="' + key + '"' + (future ? ' disabled' : '') +
        ' aria-label="' + esc(label) + '">' +
          '<span class="cal-num">' + d + '</span>' +
          stampHtml +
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
      const snip = String(e.body || '').trim().replace(/\s+/g, ' ').slice(0, 40) || String(e.readText || '').trim().slice(0, 40) || (e.handDataUrl ? '✍️ 손글씨로 쓴 그림일기' : '');
      const titleHtml = (e.titleDataUrl && !String(e.title || '').trim())
        ? '<img class="recent-title-img" src="' + e.titleDataUrl + '" alt="' + esc(entryTitle(e)) + '">'
        : esc(entryTitle(e));
      return '<button type="button" class="recent-item" data-date="' + e.date + '">' +
        '<span class="recent-thumb">' + (th ? '<img src="' + th + '" alt="">' : '🖼️') + '</span>' +
        '<span class="recent-info">' +
          '<span class="recent-title">' + titleHtml + '</span>' +
          '<span class="recent-date">' + esc(shortDate(e.date)) + '</span>' +
          (snip ? '<span class="recent-snip">' + esc(snip) + '</span>' : '') +
        '</span>' +
        '<span class="recent-emoji' + (entryMoodDefs(e).length > 1 ? ' is-multi' : '') + '" aria-hidden="true">' + esc(em) + '</span>' +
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

  /* 그림판 배경 레이어(종이색 + 모눈) — 지우개는 이 배경을 그대로 되살려요 */
  let drawBgCache = { key: '', canvas: null };
  let drawPatCache = { ctx: null, key: '', pat: null };
  function drawBgLayer(bg, grid) {
    const key = bg + (grid ? '|grid' : '');
    if (drawBgCache.key === key && drawBgCache.canvas) return drawBgCache.canvas;
    const c = document.createElement('canvas');
    c.width = CANVAS_W; c.height = CANVAS_H;
    const x = c.getContext('2d');
    x.fillStyle = bg;
    x.fillRect(0, 0, CANVAS_W, CANVAS_H);
    if (grid) {
      const step = 64;
      x.save();
      x.strokeStyle = 'rgba(90, 120, 150, 0.36)';
      x.lineWidth = 2;
      x.beginPath();
      for (let gx = step; gx < CANVAS_W; gx += step) { x.moveTo(gx, 0); x.lineTo(gx, CANVAS_H); }
      for (let gy = step; gy < CANVAS_H; gy += step) { x.moveTo(0, gy); x.lineTo(CANVAS_W, gy); }
      x.stroke();
      x.restore();
    }
    drawBgCache = { key: key, canvas: c };
    return c;
  }
  function drawEraserFill(x, bg, grid) {
    const key = bg + (grid ? '|grid' : '');
    if (drawPatCache.ctx === x && drawPatCache.key === key && drawPatCache.pat) return drawPatCache.pat;
    const pat = x.createPattern(drawBgLayer(bg, grid), 'no-repeat') || bg;
    drawPatCache = { ctx: x, key: key, pat: pat };
    return pat;
  }

  /* ---------------- 🪄 자동 그림 그려주기 (일기 내용 → 동화책풍 장면 배경) ---------------- */
  let autoSceneCache = { key: '', canvas: null, desc: '', spec: null };
  function autoSceneSourceKey(ed) {
    if (!ed) return '';
    return [ed.title || '', ed.body || '', ed.readText || '', ed.weather || '', (ed.moods || []).join(','), (ed.drawIds || []).join(','), Math.max(0, Math.floor(Number(ed.autoSceneSeed) || 0))].join('|');
  }
  /* auto-scene.js 엔진에 일기 내용과 app.js의 그림 주제 사전(DRAW_ELEMENTS·DRAW_SCENES·drawKeyIndex)을 넘겨 장면을 만들어요 */
  function getAutoScene(ed) {
    const A = window.DiaryAutoScene;
    if (!ed || !A) return null;
    const key = autoSceneSourceKey(ed);
    if (autoSceneCache.key === key && autoSceneCache.canvas) return autoSceneCache;
    try {
      const res = A.compose({
        title: ed.title || '', body: ed.body || '', readText: ed.readText || '',
        weather: ed.weather || '', moods: ed.moods || [], drawIds: ed.drawIds || [],
        seed: Math.max(0, Math.floor(Number(ed.autoSceneSeed) || 0)),
        elements: DRAW_ELEMENTS, scenes: DRAW_SCENES, keyIndex: drawKeyIndex
      });
      autoSceneCache = { key: key, canvas: res && res.canvas ? res.canvas : null, desc: (res && res.desc) || '', spec: (res && res.spec) || null };
    } catch (e) {
      autoSceneCache = { key: key, canvas: null, desc: '', spec: null };
    }
    return autoSceneCache;
  }
  /* 지우개는 '종이 배경(+자동 장면)'을 되살려요 — 자동 그림 위에 그린 것을 지우면 장면이 그대로 드러나요 */
  function eraserFillComposite(x, ed) {
    const bg = (ed && ed.drawBg) || DEFAULT_BG, grid = !!(ed && ed.drawGrid);
    const sc = (ed && ed.autoSceneOn) ? getAutoScene(ed) : null;
    const sceneCv = sc && sc.canvas ? sc.canvas : null;
    if (!sceneCv) return drawEraserFill(x, bg, grid);
    const key = bg + (grid ? '|grid' : '') + '|auto:' + autoSceneCache.key;
    if (drawPatCache.ctx === x && drawPatCache.key === key && drawPatCache.pat) return drawPatCache.pat;
    const c = document.createElement('canvas');
    c.width = CANVAS_W; c.height = CANVAS_H;
    const xx = c.getContext('2d');
    xx.drawImage(drawBgLayer(bg, grid), 0, 0);
    xx.drawImage(sceneCv, 0, 0);
    const pat = x.createPattern(c, 'no-repeat') || bg;
    drawPatCache = { ctx: x, key: key, pat: pat };
    return pat;
  }
  function renderAutoSceneUI() {
    const ed = state.editor;
    if (!ed || !el.btnAutoScene) return;
    const on = !!ed.autoSceneOn;
    el.btnAutoScene.classList.toggle('is-on', on);
    el.btnAutoScene.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (el.autoSceneBar) el.autoSceneBar.classList.toggle('is-on', on);
    if (el.autoSceneState) el.autoSceneState.textContent = on ? 'ON' : 'OFF';
    if (el.btnAutoSceneShuffle) el.btnAutoSceneShuffle.hidden = !on;
    if (el.autoSceneDesc) {
      const sc = on ? getAutoScene(ed) : null;
      const desc = (sc && sc.desc) || '';
      el.autoSceneDesc.hidden = !desc;
      el.autoSceneDesc.textContent = desc;
    }
  }
  /* 글·날씨·기분·그림 주제가 바뀌면 자동 장면도 바로 새로 그려요 (그리는 중인 내 손그림 drawOps는 그대로!) */
  function refreshAutoSceneIfStale(ed) {
    if (!ed || !ed.autoSceneOn) return false;
    if (autoSceneSourceKey(ed) === autoSceneCache.key) return false;
    getAutoScene(ed);
    renderCanvas();
    updateCanvasHint();
    renderAutoSceneUI();
    return true;
  }
  function setAutoSceneOn(on, opts) {
    const ed = state.editor;
    if (!ed) return;
    ed.autoSceneOn = !!on;
    renderCanvas();
    updateCanvasHint();
    renderAutoSceneUI();
    markDirty();
    if (opts && opts.toast) toast(opts.toast);
  }
  function shuffleAutoScene() {
    const ed = state.editor;
    if (!ed || !ed.autoSceneOn) return;
    ed.autoSceneSeed = (Math.max(0, Math.floor(Number(ed.autoSceneSeed) || 0)) + 1) % 6;
    renderCanvas();
    updateCanvasHint();
    renderAutoSceneUI();
    markDirty();
    toast('다른 느낌으로 다시 그려 줬어요! 🔄');
  }

  /* ---------------- 🖌️ 그림 브러시 3종: 크레파스(기본·고운 획) / 파스텔(보송보송) / 물감(촉촉 번짐) ---------------- */
  function brushSeedOf(op) {
    const p = (op.points && op.points[0]) || [0, 0];
    const h = (Math.round(p[0] * 7) * 73856093) ^ (Math.round(p[1] * 13) * 19349663) ^ ((op.brush === 'pastel' ? 17 : 53) * 83492791);
    return (h >>> 0) || 1;
  }
  function brushRand(seed, i) {
    let x = (seed + Math.imul(i + 1, 0x9E3779B1)) >>> 0;
    x ^= x >>> 15; x = Math.imul(x, 0x85EBCA6B) >>> 0; x ^= x >>> 13; x = Math.imul(x, 0xC2B2AE35) >>> 0; x ^= x >>> 16;
    return (x >>> 0) / 4294967296;
  }
  /* op의 i번째 점으로 이어지는 한 구간(첫 점 i=0은 시작 점)을 브러시 질감으로 그려요.
     점 순서·좌표만으로 결과가 정해져서 그리는 중(paintIncrement)과 다시 그릴 때(renderCanvas·저장)가 똑같아요. */
  function paintBrushSeg(x, op, i) {
    const pts = op.points;
    const p = pts[i];
    if (!p) return;
    const r = Math.max(2, op.size * (op.brush === 'paint' ? 0.85 : 0.62));
    const seed = brushSeedOf(op);
    const prev = i > 0 ? pts[i - 1] : null;
    const dx = prev ? p[0] - prev[0] : 0, dy = prev ? p[1] - prev[1] : 0;
    const dist = prev ? Math.hypot(dx, dy) : 0;
    const gap = Math.max(1.2, r * (op.brush === 'paint' ? 0.62 : 0.78));
    const n = Math.max(1, Math.min(24, Math.ceil(dist / gap)));
    x.save();
    x.fillStyle = op.color;
    x.strokeStyle = op.color;
    x.globalCompositeOperation = 'source-over';
    if (op.brush === 'pastel') {
      /* 🫧 파스텔: 보송보송한 분필 느낌 — 넓고 옅은 바탕 획(globalAlpha 0.30) + globalAlpha 0.48 알갱이·비산 입자 */
      const lw = Math.max(4, op.size * 1.15);
      x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round';
      x.globalAlpha = 0.30;
      if (!prev) { x.beginPath(); x.arc(p[0], p[1], lw / 2, 0, Math.PI * 2); x.fill(); }
      else { x.beginPath(); x.moveTo(prev[0], prev[1]); x.lineTo(p[0], p[1]); x.stroke(); }
      const gap2 = Math.max(1.5, r * 0.5);
      const n2 = Math.max(1, Math.min(24, Math.ceil(dist / gap2)));
      for (let k = (prev ? 1 : 0); k <= (prev ? n2 : 1); k++) {
        const t = prev ? k / n2 : 0;
        const cx = prev ? prev[0] + dx * t : p[0];
        const cy = prev ? prev[1] + dy * t : p[1];
        const s1 = brushRand(seed, i * 41 + k * 9), s2 = brushRand(seed, i * 41 + k * 9 + 1), s3 = brushRand(seed, i * 41 + k * 9 + 2);
        x.globalAlpha = 0.48;
        x.beginPath(); x.arc(cx + (s1 - 0.5) * r * 1.5, cy + (s2 - 0.5) * r * 1.5, r * (0.24 + 0.22 * s3), 0, Math.PI * 2); x.fill();
        /* 바깥으로 톡톡 튀는 작은 입자 2개 */
        x.globalAlpha = 0.32;
        const s4 = brushRand(seed, i * 41 + k * 9 + 3), s5 = brushRand(seed, i * 41 + k * 9 + 4);
        x.beginPath(); x.arc(cx + (s4 - 0.5) * r * 2.1, cy + (s5 - 0.5) * r * 2.1, r * 0.17, 0, Math.PI * 2); x.fill();
        x.beginPath(); x.arc(cx + (s5 - 0.5) * r * 1.9, cy + (s4 - 0.5) * r * 1.9, r * 0.13, 0, Math.PI * 2); x.fill();
      }
    } else {
      /* 🎨 물감: globalAlpha 0.32 — 넓은 원형 브러시 + shadowBlur 은은한 번짐 (겹쳐 칠할수록 색이 깊어져요) */
      x.globalAlpha = 0.32;
      x.shadowColor = op.color;
      x.shadowBlur = r * 1.15;
      x.shadowOffsetX = 0; x.shadowOffsetY = 0;
      for (let k = 0; k <= n; k++) {
        const t = n ? k / n : 0;
        const cx = prev ? prev[0] + dx * t : p[0];
        const cy = prev ? prev[1] + dy * t : p[1];
        const s1 = brushRand(seed, i * 29 + k * 5);
        const wob = (s1 - 0.5) * r * 0.22;
        x.beginPath(); x.arc(cx + wob, cy - wob * 0.6, r * (0.82 + s1 * 0.16), 0, Math.PI * 2); x.fill();
      }
    }
    x.restore();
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
    if (!op.eraser && op.brush && op.brush !== 'crayon') {
      /* 파스텔·물감은 알갱이/번짐 점으로 그려요 */
      for (let i = 0; i < pts.length; i++) paintBrushSeg(x, op, i);
      return;
    }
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
    const layer = drawBgLayer(ed.drawBg || DEFAULT_BG, !!ed.drawGrid);
    x.drawImage(layer, 0, 0);
    /* 🪄 자동 그림: 내가 그린 그림(drawOps)보다 아래 깔리는 배경 레이어 — 끄면 사라지고 내 그림은 그대로 */
    if (ed.autoSceneOn) {
      const sc = getAutoScene(ed);
      if (sc && sc.canvas) x.drawImage(sc.canvas, 0, 0);
    }
    if (ed.baseImage && ed.baseImage.complete && ed.baseImage.naturalWidth) {
      try { x.drawImage(ed.baseImage, 0, 0, c.width, c.height); } catch (e) {}
    }
    const fill = eraserFillComposite(x, ed);
    for (let i = 0; i < ed.ops.length; i++) drawOp(x, ed.ops[i], fill);
  }

  function paintIncrement(op, n) {
    const ed = state.editor;
    const x = getCtx();
    const pts = op.points;
    if (!op.eraser && op.brush && op.brush !== 'crayon') {
      /* 파스텔·물감: 새 점으로 이어지는 구간만 같은 질감으로 채워요 */
      paintBrushSeg(x, op, n - 1);
      return;
    }
    x.save();
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.lineWidth = op.size;
    const col = op.eraser ? eraserFillComposite(x, ed) : op.color;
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
    const guide = !!(ed.drawIds && ed.drawIds.length && ed.traceGuide);
    const autoSc = ed.autoSceneOn ? getAutoScene(ed) : null;
    const autoOn = !!(autoSc && autoSc.canvas);
    const empty = !ed.ops.length && !ed.baseImage && !autoOn;
    el.canvasHint.classList.toggle('is-hidden', !empty || guide);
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

  /* ---------------- 손글씨 원고지 (캔버스) ---------------- */
  let handCtx2d = null;
  let handActivePointer = null;
  let handLayerCache = {};
  let handPatCache = { ctx: null, key: '', pat: null };

  function getHandCtx() {
    if (!handCtx2d) handCtx2d = el.handCanvas.getContext('2d');
    return handCtx2d;
  }

  function handLabelFont(px) {
    return '400 ' + px + 'px JuaDiary, "Malgun Gothic", "Noto Sans KR", sans-serif';
  }

  function drawPaperGrid(x, paper, x0, y0, w, h, cols, rows) {
    const cw = w / cols, ch = h / rows;
    x.save();
    if (paper === 'grid' || paper === 'cross') {
      x.strokeStyle = paper === 'grid' ? '#8E8275' : '#B5A998';
      x.lineWidth = paper === 'grid' ? 3 : 2.5;
      x.beginPath();
      for (let i = 1; i < cols; i++) { x.moveTo(x0 + i * cw, y0); x.lineTo(x0 + i * cw, y0 + h); }
      for (let j = 1; j < rows; j++) { x.moveTo(x0, y0 + j * ch); x.lineTo(x0 + w, y0 + j * ch); }
      x.stroke();
      if (paper === 'grid') {
        x.strokeStyle = '#8E8275';
        x.lineWidth = 3;
        x.strokeRect(x0 + 1.5, y0 + 1.5, w - 3, h - 3);
      }
      if (paper === 'cross') {
        x.strokeStyle = 'rgba(140, 152, 136, 0.55)';
        x.lineWidth = 2.5;
        x.setLineDash([7, 9]);
        x.beginPath();
        for (let i = 0; i < cols; i++) { const cx = x0 + (i + 0.5) * cw; x.moveTo(cx, y0); x.lineTo(cx, y0 + h); }
        for (let j = 0; j < rows; j++) { const cy = y0 + (j + 0.5) * ch; x.moveTo(x0, cy); x.lineTo(x0 + w, cy); }
        x.stroke();
      }
    } else if (paper === 'line') {
      x.strokeStyle = '#B6A48C';
      x.lineWidth = 3;
      x.beginPath();
      for (let j = 1; j < rows; j++) { const py = y0 + j * ch; x.moveTo(x0, py); x.lineTo(x0 + w, py); }
      x.stroke();
      x.strokeStyle = '#DDCEB6';
      x.lineWidth = 2.5;
      x.setLineDash([12, 10]);
      x.beginPath();
      for (let j = 0; j < rows; j++) { const py = y0 + (j + 0.5) * ch; x.moveTo(x0, py); x.lineTo(x0 + w, py); }
      x.stroke();
    }
    x.restore();
  }

  /* 🌈 언제·어디서 라벨 열 + 문장 합치기 칸 (눈금 종이와 따로 켜고 끄기) */
  function guideRowCount(ed, id) {
    const src = (ed && ed.guideRows) || {};
    return clampRows(src[id], DEFAULT_GUIDE_ROWS[id], GUIDE_MAX_ROWS);
  }

  function guideLayout(gridId, ed) {
    const g = handGridById(gridId) || HAND_GRIDS[2];
    const cell = (HAND_W - HEX_LABEL_W) / g.cols;
    let y = 0;
    const secs = [];
    for (let i = 0; i < GUIDE_SECS.length; i++) {
      const gs = GUIDE_SECS[i];
      const rows = guideRowCount(ed, gs.id);
      const hh = rows * cell;
      secs.push({ id: gs.id, label: gs.label, rows: rows, top: y, height: hh, bottom: y + hh });
      y += hh;
    }
    const totalH = Math.max(60, Math.round(y));
    return { cell: cell, secs: secs, topH: secs[4].bottom, totalH: totalH };
  }

  function plainRowCount(ed) {
    const g = handGridById(ed && ed.handGrid) || HAND_GRIDS[2];
    const v = Number(ed && ed.plainRows) || 0;
    if (!v) return g.rows;
    return Math.max(PLAIN_MIN_ROWS, Math.min(PLAIN_MAX_ROWS, Math.round(v)));
  }

  function handCanvasHeight(gridId, useGuide, ed) {
    const g = handGridById(gridId) || HAND_GRIDS[2];
    if (useGuide) return guideLayout(g.id, ed).totalH;
    return Math.round(plainRowCount(ed) * (HAND_W / g.cols));
  }

  function syncHandCanvasSize(ed) {
    const want = handCanvasHeight(ed.handGrid, !!ed.useGuide, ed);
    if (el.handCanvas.width !== HAND_W) el.handCanvas.width = HAND_W;
    if (el.handCanvas.height !== want) el.handCanvas.height = want;
  }

  function drawGuideLabelColumn(x, paper, lay) {
    const cell = lay.cell;
    const lineCol = paper === 'grid' ? '#8E8275' : (paper === 'cross' ? '#B5A998' : '#B6A48C');
    const ry = Math.max(16, Math.min(32, cell * 0.32));
    x.save();
    x.strokeStyle = lineCol;
    x.lineWidth = 3;
    x.beginPath();
    for (let i = 0; i < lay.secs.length; i++) {
      const py = lay.secs[i].bottom;
      if (py < lay.totalH - 1) { x.moveTo(0, py); x.lineTo(HEX_LABEL_W, py); }
    }
    x.moveTo(HEX_LABEL_W, 0); x.lineTo(HEX_LABEL_W, lay.topH);
    x.stroke();
    for (let i = 0; i < 5; i++) {
      const r = HEX_ROWS[i];
      const sec = lay.secs[i];
      const cx = HEX_LABEL_W / 2, cy = sec.top + sec.height / 2;
      const long = r.label.length >= 3;
      const rx = long ? ry * 1.62 : ry * 1.28;
      x.beginPath(); x.ellipse(cx, cy, rx, ry, -0.04, 0, Math.PI * 2);
      x.fillStyle = r.fill; x.fill();
      x.strokeStyle = r.stroke; x.lineWidth = 3.5; x.stroke();
      x.fillStyle = r.text;
      x.font = handLabelFont(Math.round(ry * (long ? 0.82 : 0.95)));
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(r.label, cx, cy + 1);
    }
    /* 맨 아래: 문장 합치기 라벨 (2줄: 문장 / 합치기) */
    const sum = lay.secs[5];
    const cy2 = sum.top + sum.height / 2;
    const ry2 = Math.min(44, Math.max(22, sum.height * 0.30));
    const rx2 = Math.min(HEX_LABEL_W / 2 - 6, Math.max(ry2 * 1.62, 54));
    x.beginPath(); x.ellipse(HEX_LABEL_W / 2, cy2, rx2, ry2, -0.04, 0, Math.PI * 2);
    x.fillStyle = HEX_SUMMARY.fill; x.fill();
    x.strokeStyle = HEX_SUMMARY.stroke; x.lineWidth = 3.5; x.stroke();
    x.fillStyle = HEX_SUMMARY.text;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const sumLines = HEX_SUMMARY.lines || [HEX_SUMMARY.label];
    const fs = Math.max(11, Math.round(Math.min(ry2 * 0.58, (rx2 * 1.5) / 3.3)));
    x.font = handLabelFont(fs);
    const gap = fs * 1.02;
    for (let k = 0; k < sumLines.length; k++) {
      const off = sumLines.length > 1 ? ((k === 0 ? -gap / 2 : gap / 2)) : 0;
      x.fillText(sumLines[k], HEX_LABEL_W / 2, cy2 + off + 1);
    }
    x.restore();
  }

  function handRowsSig(gridId, ed) {
    const lay = guideLayout(gridId, ed);
    return lay.secs.map(function (sec) { return sec.rows; }).join('-');
  }

  function handLayer(paper, gridId, useGuide, ed) {
    const g = handGridById(gridId) || HAND_GRIDS[2];
    const lay = useGuide ? guideLayout(g.id, ed) : null;
    const pRows = useGuide ? 0 : plainRowCount(ed);
    const key = paper + '|' + g.id + (lay ? '|g' + lay.secs.map(function (sec) { return sec.rows; }).join('-') : '|p' + pRows);
    if (handLayerCache[key]) return handLayerCache[key];
    const h = lay ? lay.totalH : Math.round(pRows * (HAND_W / g.cols));
    const c = document.createElement('canvas');
    c.width = HAND_W; c.height = h;
    const x = c.getContext('2d');
    x.fillStyle = '#FFFDF7';
    x.fillRect(0, 0, HAND_W, h);
    if (lay) {
      const gx = HEX_LABEL_W, gw = HAND_W - HEX_LABEL_W;
      /* 문장 합치기 칸까지 위와 똑같은 눈금 종이(네모 칸·십자 보조선·줄 노트)로 그려요 */
      const totalRows = Math.max(1, Math.round(lay.totalH / lay.cell));
      drawPaperGrid(x, paper, gx, 0, gw, lay.totalH, g.cols, totalRows);
      drawGuideLabelColumn(x, paper, lay);
    } else {
      drawPaperGrid(x, paper, 0, 0, HAND_W, h, g.cols, pRows);
    }
    handLayerCache[key] = c;
    return c;
  }

  function handEraserFill(x, paper, gridId, useGuide, ed) {
    const g = handGridById(gridId) || HAND_GRIDS[2];
    const key = paper + '|' + g.id + (useGuide ? '|g' + handRowsSig(g.id, ed) : '|p' + plainRowCount(ed));
    if (handPatCache.ctx === x && handPatCache.key === key && handPatCache.pat) return handPatCache.pat;
    const pat = x.createPattern(handLayer(paper, gridId, useGuide, ed), 'no-repeat') || '#FFFDF7';
    handPatCache = { ctx: x, key: key, pat: pat };
    return pat;
  }

  /* 직선(라벨 OFF) 눈금 종이의 ＋줄 / −줄 버튼 — useGuide=false일 때만 캔버스 아래에 보여요 */
  function refreshPlainRowUI() {
    const ed = state.editor;
    if (!el.plainRowBar) return;
    const plain = !!(ed && !ed.useGuide);
    el.plainRowBar.hidden = !plain;
    if (!plain) return;
    const n = plainRowCount(ed);
    el.plainRowCount.textContent = n + '줄';
    const disAdd = n >= PLAIN_MAX_ROWS;
    const disSub = n <= PLAIN_MIN_ROWS;
    [el.btnPlainRowAdd, el.btnPlainRowAdd].forEach(function (b) { if (b) { b.disabled = disAdd; b.classList.toggle('is-dis', disAdd); } });
    [el.btnPlainRowSub, el.btnPlainRowSub].forEach(function (b) { if (b) { b.disabled = disSub; b.classList.toggle('is-dis', disSub); } });
  }

  function addPlainRow() {
    const ed = state.editor;
    if (!ed || ed.useGuide) return;
    const cur = plainRowCount(ed);
    if (cur >= PLAIN_MAX_ROWS) { toast('더 이상 줄을 늘릴 수 없어요. (최대 ' + PLAIN_MAX_ROWS + '줄)'); return; }
    const g = handGridById(ed.handGrid) || HAND_GRIDS[2];
    const cell = HAND_W / g.cols;
    ed.plainRows = cur + 1;
    renderHandCanvas();
    updateHandHint();
    refreshPlainRowUI();
    refreshHandToolsVisibility();
    markDirty();
  }

  async function removePlainRow() {
    const ed = state.editor;
    if (!ed || ed.useGuide) return;
    const cur = plainRowCount(ed);
    if (cur <= PLAIN_MIN_ROWS) { toast('더 이상 줄을 줄일 수 없어요. (최소 ' + PLAIN_MIN_ROWS + '줄)'); return; }
    const g = handGridById(ed.handGrid) || HAND_GRIDS[2];
    const cell = HAND_W / g.cols;
    const rowTop = (cur - 1) * cell - 1;
    let hit = 0;
    for (let i = 0; i < ed.handOps.length; i++) {
      const op = ed.handOps[i];
      let minY = Infinity;
      for (let k = 0; k < op.points.length; k++) { const py = op.points[k][1] * HAND_UNIT; if (py < minY) minY = py; }
      if (minY >= rowTop) hit++;
    }
    if (hit) {
      const ok = await askConfirm({ emoji: '➖', title: '이 줄에 쓴 글씨도 사라져요', msg: '맨 아래 줄에 쓴 글씨 ' + hit + '개가 줄과 함께 지워져요. 줄을 없앨까요?', okLabel: '줄 없애기', okClass: 'danger' });
      if (!ok || state.editor !== ed) return;
    }
    ed.handOps = ed.handOps.filter(function (op) {
      let minY = Infinity;
      for (let k = 0; k < op.points.length; k++) { const py = op.points[k][1] * HAND_UNIT; if (py < minY) minY = py; }
      return minY < rowTop;
    });
    if (ed.handCur && ed.handOps.indexOf(ed.handCur) < 0) ed.handCur = null;
    ed.plainRows = cur - 1;
    renderHandCanvas();
    updateHandHint();
    refreshPlainRowUI();
    refreshHandToolsVisibility();
    markDirty();
  }

  /* 🌈 항목별 ＋/−줄 버튼 (캔버스 위 라벨 칸 모서리에 겹쳐 놓아요) */
  function renderGuideAdds() {
    const ed = state.editor;
    if (!el.guideAdds) return;
    if (!ed || !ed.useGuide) { el.guideAdds.hidden = true; el.guideAdds.innerHTML = ''; return; }
    const lay = guideLayout(ed.handGrid, ed);
    const leftPct = ((HEX_LABEL_W / 2) / HAND_W * 100).toFixed(3);
    let html = '';
    for (let i = 0; i < lay.secs.length; i++) {
      const sec = lay.secs[i];
      const canAdd = sec.rows < GUIDE_MAX_ROWS;
      const canSub = sec.rows > 1;
      /* 칸 크기와 상관없이 그 항목 라벨(동그라미) 바로 밑 중앙에 ＋ − 나란히 */
      const ry = (i === 5) ? Math.min(44, Math.max(22, sec.height * 0.30)) : Math.max(16, Math.min(32, lay.cell * 0.32));
      const labelBottom = sec.top + sec.height / 2 + ry;
      html += '<div class="guide-add-pair" style="left:' + leftPct + '%;top:' + (labelBottom / lay.totalH * 100).toFixed(3) + '%;">' +
        '<button type="button" class="guide-add' + (canAdd ? '' : ' is-dis') + '" data-gsec="' + sec.id + '" data-gact="add"' + (canAdd ? '' : ' disabled') +
        ' aria-label="' + esc(sec.label) + ' 줄 늘리기" title="' + esc(sec.label) + ' 줄 +1">＋</button>' +
        '<button type="button" class="guide-add' + (canSub ? '' : ' is-dis') + '" data-gsec="' + sec.id + '" data-gact="sub"' + (canSub ? '' : ' disabled') +
        ' aria-label="' + esc(sec.label) + ' 줄 줄이기" title="' + esc(sec.label) + ' 줄 −1">−</button>' +
        '</div>';
    }
    el.guideAdds.innerHTML = html;
    el.guideAdds.hidden = false;
  }

  function addGuideRow(secId) {
    const ed = state.editor;
    if (!ed || !ed.useGuide) return;
    const cur = guideRowCount(ed, secId);
    if (cur >= GUIDE_MAX_ROWS) { toast('더 이상 줄을 늘릴 수 없어요.'); return; }
    const lay = guideLayout(ed.handGrid, ed);
    let sec = null;
    for (let i = 0; i < lay.secs.length; i++) if (lay.secs[i].id === secId) sec = lay.secs[i];
    if (!sec) return;
    const cutPx = sec.bottom - 1;
    const delta = lay.cell / HAND_UNIT;
    /* 이 항목보다 아래에 이미 쓴 글씨를 한 줄만큼 아래로 밀어 항목 행 위치를 그대로 지켜요 */
    for (let i = 0; i < ed.handOps.length; i++) {
      const op = ed.handOps[i];
      let minY = Infinity;
      for (let k = 0; k < op.points.length; k++) { const py = op.points[k][1] * HAND_UNIT; if (py < minY) minY = py; }
      if (minY >= cutPx) {
        for (let k = 0; k < op.points.length; k++) op.points[k][1] = Math.round((op.points[k][1] + delta) * 100000) / 100000;
      }
    }
    ed.guideRows = cleanGuideRows(ed.guideRows);
    ed.guideRows[secId] = cur + 1;
    renderHandCanvas();
    updateHandHint();
    markDirty();
  }

  async function removeGuideRow(secId) {
    const ed = state.editor;
    if (!ed || !ed.useGuide) return;
    const cur = guideRowCount(ed, secId);
    if (cur <= 1) { toast('더 이상 줄을 줄일 수 없어요.'); return; }
    const lay = guideLayout(ed.handGrid, ed);
    let sec = null;
    for (let i = 0; i < lay.secs.length; i++) if (lay.secs[i].id === secId) sec = lay.secs[i];
    if (!sec) return;
    const cell = lay.cell;
    const rowTop = sec.bottom - cell - 1; /* 없어지는 맨 아래 줄의 윗선 */
    const belowTop = sec.bottom - 1;      /* 이 선 아래는 다음 항목 — 한 줄만큼 위로 당겨요 */
    let hit = 0;
    for (let i = 0; i < ed.handOps.length; i++) {
      const op = ed.handOps[i];
      let minY = Infinity;
      for (let k = 0; k < op.points.length; k++) { const py = op.points[k][1] * HAND_UNIT; if (py < minY) minY = py; }
      if (minY >= rowTop && minY < belowTop) hit++;
    }
    if (hit) {
      const ok = await askConfirm({ emoji: '➖', title: '이 줄에 쓴 글씨도 사라져요', msg: '맨 아래 줄에 쓴 글씨 ' + hit + '개가 줄과 함께 지워져요. 줄을 없앨까요?', okLabel: '줄 없애기', okClass: 'danger' });
      if (!ok || state.editor !== ed) return;
    }
    const delta = cell / HAND_UNIT;
    const keep = [];
    for (let i = 0; i < ed.handOps.length; i++) {
      const op = ed.handOps[i];
      let minY = Infinity;
      for (let k = 0; k < op.points.length; k++) { const py = op.points[k][1] * HAND_UNIT; if (py < minY) minY = py; }
      if (minY >= belowTop) {
        for (let k = 0; k < op.points.length; k++) op.points[k][1] = Math.round((op.points[k][1] - delta) * 100000) / 100000;
        keep.push(op);
      } else if (minY < rowTop) {
        keep.push(op);
      }
    }
    ed.handOps = keep;
    if (ed.handCur && keep.indexOf(ed.handCur) < 0) ed.handCur = null;
    ed.guideRows = cleanGuideRows(ed.guideRows);
    ed.guideRows[secId] = cur - 1;
    renderHandCanvas();
    updateHandHint();
    markDirty();
  }

  /* unit: 좌표 배율 — 손글씨 원고지는 정규화 좌표(×1024), 제목 캔버스는 픽셀(×1) */
  function drawHandOp(x, op, eraserFill, unit) {
    const pts = op.points;
    if (!pts || !pts.length) return;
    const S = unit || 1;
    x.save();
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.lineWidth = op.size;
    const col = op.eraser ? eraserFill : op.color;
    x.strokeStyle = col;
    x.fillStyle = col;
    if (pts.length === 1) {
      x.beginPath();
      x.arc(pts[0][0] * S, pts[0][1] * S, op.size / 2, 0, Math.PI * 2);
      x.fill();
    } else {
      x.beginPath();
      x.moveTo(pts[0][0] * S, pts[0][1] * S);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2 * S;
        const my = (pts[i][1] + pts[i + 1][1]) / 2 * S;
        x.quadraticCurveTo(pts[i][0] * S, pts[i][1] * S, mx, my);
      }
      x.lineTo(pts[pts.length - 1][0] * S, pts[pts.length - 1][1] * S);
      x.stroke();
    }
    x.restore();
  }

  function renderHandCanvas() {
    const ed = state.editor;
    if (!ed) return;
    syncHandCanvasSize(ed);
    const c = el.handCanvas;
    const x = getHandCtx();
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, c.width, c.height);
    x.drawImage(handLayer(ed.handPaper, ed.handGrid, !!ed.useGuide, ed), 0, 0);
    const ef = handEraserFill(x, ed.handPaper, ed.handGrid, !!ed.useGuide, ed);
    for (let i = 0; i < ed.handOps.length; i++) drawHandOp(x, ed.handOps[i], ef, HAND_UNIT);
    renderGuideAdds();
    renderGuidePeek();
  }

  /* ---------------- 👀 위 글 보며 쓰기 (문장 합치기 칸이 화면에 보일 때만 · 초슬림 전체 축소) ---------------- */
  let peekCollapsed = false;
  let peekRaf = 0;
  let peekShown = false;   /* 지금 화면에 떠 있는지 — 경계에서 깜빡이지 않게 판단 기준을 조금 달리해요 */

  function guidePeekCropH(ed) {
    /* 미리보기로 보여 줄 부분 = 언제·어디서·누구와·무엇을·느낌 (문장 합치기 위까지) */
    const lay = guideLayout(ed.handGrid, ed);
    return Math.max(1, Math.round(lay.topH));
  }

  /* 지금 스크롤 위치에서 '문장 합치기' 칸이 화면에 보이는지 — handCanvas 안 문장 합치기 섹션의 y범위와 화면을 비교해요 */
  function guidePeekInView(ed) {
    const c = el.handCanvas;
    if (!c || !c.height || !c.getBoundingClientRect) return false;
    const r = c.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    const lay = guideLayout(ed.handGrid, ed);
    const sec = lay.secs[5];
    const k = r.height / c.height;
    const secTop = r.top + sec.top * k;
    const secBottom = r.top + sec.bottom * k;
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;
    if (vh <= 0) return false;
    /* 문장 합치기 윗선이 화면 위쪽 60% 선까지 올라오면 보이고(이미 떠 있으면 66%까지 버팀),
       문장 합치기 칸이 도구막대 위로 완전히 지나가면 숨겨요. 제목·언제~느낌(위쪽)과 ③ 그림 그리기(아래쪽)에서는 자동 숨김! */
    const line = vh * (peekShown ? 0.66 : 0.60);
    let topLine = 60;
    if (el.handTools) {
      const t = el.handTools.getBoundingClientRect();
      if (t.height > 0) topLine = t.bottom + 4;
    }
    return secTop <= line && secBottom > topLine;
  }

  /* 미리보기 상자를 손글씨 칸과 같은 너비·가로 위치로 맞춰요 — 켜고 꺼도 글씨 칸이 밀리지 않아요 */
  function syncGuidePeekBox() {
    const g = el.guidePeek, w = el.handWrap;
    if (!g || !w) return;
    const r = w.getBoundingClientRect();
    if (r.width > 0) {
      g.style.left = r.left.toFixed(2) + 'px';
      g.style.width = r.width.toFixed(2) + 'px';
    }
  }

  function renderGuidePeek() {
    const ed = state.editor;
    if (!el.guidePeek) return;
    if (!ed || state.screen !== 'editor') {
      peekShown = false;
      el.guidePeek.hidden = true;
      return;
    }
    /* 위 글 보며 쓰기는 문장 합치기 칸이 화면에 보일 때만! (라벨 OFF·③ 그림 구간이면 숨김) */
    const show = !!ed.useGuide && !htHidden && guidePeekInView(ed);
    peekShown = show;
    el.guidePeek.hidden = !show;
    if (!show) return;
    syncGuidePeekBox();
    const cropH = guidePeekCropH(ed);
    el.guidePeek.classList.toggle('is-collapsed', peekCollapsed);
    el.btnPeekToggle.textContent = peekCollapsed ? '펼치기 ▾' : '접기 ▴';
    el.btnPeekToggle.setAttribute('aria-expanded', peekCollapsed ? 'false' : 'true');
    const c = el.guidePeekCanvas;
    if (c.width !== HAND_W || c.height !== cropH) { c.width = HAND_W; c.height = cropH; }
    if (!peekCollapsed) {
      const scroller = el.peekScroll;
      const body = el.peekBody || scroller;
      const availW = Math.max(80, Math.floor(body.clientWidth || 300));
      let availH = 65;
      try {
        const cs = getComputedStyle(scroller);
        const mh = parseFloat(cs.maxHeight);
        const bw = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
        if (mh > 0) availH = Math.max(40, Math.floor(mh - bw));
      } catch (e) {}
      /* 가로(fitWidth)·세로(fitHeight)를 모두 만족하는 배율 — 언제~느낌 전체가 내부 스크롤 없이 한눈에 쏙 들어가요 */
      const scale = Math.min(availW / HAND_W, availH / cropH);
      c.style.width = Math.max(1, Math.round(HAND_W * scale)) + 'px';
      c.style.height = Math.max(1, Math.round(cropH * scale)) + 'px';
    }
    const x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, c.width, c.height);
    const srcH = Math.min(cropH, el.handCanvas.height);
    if (srcH > 0 && el.handCanvas.width === HAND_W) {
      x.drawImage(el.handCanvas, 0, 0, HAND_W, srcH, 0, 0, HAND_W, srcH);
    }
  }

  function scheduleGuidePeek() {
    if (peekRaf) return;
    peekRaf = requestAnimationFrame(function () { peekRaf = 0; renderGuidePeek(); });
  }

  /* ---------------- 🧰 화면 위 플로팅 막대 (손글씨 구간=손글씨 도구막대 / 그림 구간=그림 전용 막대) ---------------- */
  let htHidden = false;    /* ③ 그림 그리기 구간으로 내려오면 손글씨 도구막대를 잠시 숨겨요 (그림판을 가리지 않게) */
  let barRaf = 0;

  function setHandToolsHidden(hide) {
    hide = !!hide;
    if (hide === htHidden) return;
    htHidden = hide;
    document.documentElement.classList.toggle('ht-tools-hidden', htHidden);
  }

  /* 지금 스크롤 위치가 ③ 그림 그리기 구간인지 — 그림 도우미(#drawStage) 윗선이 화면 위로 올라왔는지로 판단해요 */
  function setDrawToolsHidden(hide) {
    hide = !!hide;
    if (!el.drawTools) return;
    el.drawTools.hidden = hide;
  }
  function refreshHandToolsVisibility() {
    const ed = state.editor;
    if (!ed || state.screen !== 'editor' || !el.handTools) { setHandToolsHidden(false); setDrawToolsHidden(true); return; }
    const stage = el.drawStage || el.panelDraw;
    let inDraw = false;
    if (stage && stage.getBoundingClientRect) {
      const r = stage.getBoundingClientRect();
      if (r.height > 0) {
        const vh = window.innerHeight || document.documentElement.clientHeight || 0;
        /* 그림 구간에 들어가면 숨기고(화면 위 30% 선), 위로 되돌아오면(36% 선) 다시 보여요 */
        const line = vh * (htHidden ? 0.36 : 0.30);
        inDraw = r.top < line;
      }
    }
    setHandToolsHidden(inDraw);
    /* 그림 구간에서는 손글씨 막대 대신 그림 전용 플로팅 막대가 화면 맨 위에 따라와요 (두 겹 침 없음) */
    const drawOn = inDraw && ed.artMode !== 'photo' && !(el.panelDraw && el.panelDraw.hidden);
    setDrawToolsHidden(!drawOn);
  }

  function scheduleBars() {
    if (barRaf) return;
    barRaf = requestAnimationFrame(function () { barRaf = 0; refreshHandToolsVisibility(); renderGuidePeek(); });
  }

  /* ---------------- 🖊️ 펜만 / 👆 펜+손 (손바닥 잡티 방지 입력 모드) ---------------- */
  const PALM_MODE_KEY = 'diary_palm_mode';
  const PEN_SEEN_KEY = 'diary_pen_seen';
  let palmMode = 'both';   /* 'both' = 펜+손 (기본), 'pen' = 펜만 (touch 완전 무시) */
  let penSeen = false;     /* 이 기기에서 S펜이 한 번이라도 감지됐는지 (안내 토스트를 한 번만) */

  function palmBlocks(ev) {
    const pt = ev && ev.pointerType;
    if (pt === 'pen' || pt === 'mouse') return false;
    if (palmMode === 'pen') return true; /* 펜만: 손가락·손바닥 터치 완전히 무시 */
    /* 펜+손: 아주 넓은 손바닥 접촉(면적 큼)만 가볍게 무시 — 글씨·마침표 점은 그대로 남아요 */
    const w = Number(ev && ev.width) || 0;
    const h = Number(ev && ev.height) || 0;
    return (w > 26 || h > 26);
  }

  function refreshPalmUI() {
    /* 펜만 모드에선 캔버스 touch-action을 pinch-zoom으로 열어 두 손가락 확대·축소를 허용해요 */
    document.documentElement.classList.toggle('palm-pen', palmMode === 'pen');
    [el.btnPalmBoth, el.drPalmBoth].forEach(function (b) {
      if (!b) return;
      b.classList.toggle('is-on', palmMode === 'both');
      b.setAttribute('aria-pressed', palmMode === 'both' ? 'true' : 'false');
    });
    [el.btnPalmPen, el.drPalmPen].forEach(function (b) {
      if (!b) return;
      b.classList.toggle('is-on', palmMode === 'pen');
      b.setAttribute('aria-pressed', palmMode === 'pen' ? 'true' : 'false');
    });
  }

  function setPalmMode(mode, silent) {
    palmMode = (mode === 'pen') ? 'pen' : 'both';
    try { localStorage.setItem(PALM_MODE_KEY, palmMode); } catch (e) {}
    refreshPalmUI();
    if (!silent) toast(palmMode === 'pen' ? '🖊️ 펜만: 펜으로만 써요! 손바닥이 닿아도 점이 안 찍혀요.' : '👆 펜+손: 펜과 손가락 모두로 써요!');
  }

  function loadPalmPrefs() {
    try {
      palmMode = localStorage.getItem(PALM_MODE_KEY) === 'pen' ? 'pen' : 'both';
      penSeen = localStorage.getItem(PEN_SEEN_KEY) === '1';
    } catch (e) { palmMode = 'both'; }
    refreshPalmUI();
  }

  function notePenPointer(ev) {
    if (!ev || ev.pointerType !== 'pen' || penSeen) return;
    penSeen = true;
    try { localStorage.setItem(PEN_SEEN_KEY, '1'); } catch (e) {}
    /* 모드를 강제로 바꾸지 않고 가볍게 한 번만 안내해요 */
    if (palmMode !== 'pen') toast("S펜이 감지됐어요! 잡티가 찍히면 '펜만'을 눌러 보세요");
  }

  /* 펜만 모드: 캔버스 위에서 두 손가락으로 쓸어 내리면 화면을 스크롤하고, 두 손가락을 벌리거나 오므리면 핀치 확대·축소를 브라우저에 그대로 맡겨요 */
  function bindPalmTouchScroll(cv) {
    if (!cv) return;
    let anchor = null;
    function avg(ts, axis) { let v = 0; for (let i = 0; i < ts.length; i++) v += ts[i][axis]; return v / ts.length; }
    function spread(ts) { const dx = ts[0].clientX - ts[1].clientX, dy = ts[0].clientY - ts[1].clientY; return Math.hypot(dx, dy); }
    cv.addEventListener('touchstart', function (ev) {
      anchor = null;
      if (palmMode !== 'pen' || !ev.touches || ev.touches.length < 2) return;
      anchor = { x: avg(ev.touches, 'clientX'), y: avg(ev.touches, 'clientY'), scroll: window.scrollY, d0: Math.max(1, spread(ev.touches)), pinch: false };
      /* touchstart는 막지 않아요 — 두 손가락 핀치 확대는 브라우저가 그대로 처리해요 */
    }, { passive: true });
    cv.addEventListener('touchmove', function (ev) {
      if (palmMode !== 'pen' || !anchor || !ev.touches || ev.touches.length < 2) return;
      if (anchor.pinch) return; /* 핀치 확대·축소 중: preventDefault하지 않아 브라우저 핀치 줌이 자연스럽게 동작해요 */
      const d = spread(ev.touches);
      if (Math.abs(d - anchor.d0) > Math.max(10, anchor.d0 * 0.08)) { anchor.pinch = true; return; }
      try { ev.preventDefault(); } catch (e) {}
      const dy = anchor.y - avg(ev.touches, 'clientY');
      window.scrollTo(0, Math.max(0, anchor.scroll + dy));
    }, { passive: false });
    cv.addEventListener('touchend', function (ev) { if (!ev.touches || ev.touches.length < 2) anchor = null; });
    cv.addEventListener('touchcancel', function () { anchor = null; });
  }

  /* 화면 위에 고정된 도구막대 높이를 --ht-tools-h에 반영 (줄바꿈될 때도 자동) */
  let handToolsRO = null;
  function syncHandToolsHeight() {
    if (!el.handTools) return;
    const h = el.handTools.offsetHeight;
    if (h > 0) document.documentElement.style.setProperty('--ht-tools-h', h + 'px');
    scheduleBars();
  }

  function paintHandIncrement(op, n) {
    const ed = state.editor;
    const x = getHandCtx();
    const pts = op.points;
    const S = HAND_UNIT;
    x.save();
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.lineWidth = op.size;
    const col = op.eraser ? handEraserFill(x, ed.handPaper, ed.handGrid, !!ed.useGuide, ed) : op.color;
    x.strokeStyle = col;
    x.fillStyle = col;
    if (n === 1) {
      x.beginPath();
      x.arc(pts[0][0] * S, pts[0][1] * S, op.size / 2, 0, Math.PI * 2);
      x.fill();
    } else if (n === 2) {
      x.beginPath();
      x.moveTo(pts[0][0] * S, pts[0][1] * S);
      x.lineTo(pts[1][0] * S, pts[1][1] * S);
      x.stroke();
    } else {
      const p0 = pts[n - 3], p1 = pts[n - 2], p2 = pts[n - 1];
      const m1x = (p0[0] + p1[0]) / 2 * S, m1y = (p0[1] + p1[1]) / 2 * S;
      const m2x = (p1[0] + p2[0]) / 2 * S, m2y = (p1[1] + p2[1]) / 2 * S;
      x.beginPath();
      x.moveTo(m1x, m1y);
      x.quadraticCurveTo(p1[0] * S, p1[1] * S, m2x, m2y);
      x.stroke();
    }
    x.restore();
  }

  function handPos(ev) {
    const c = el.handCanvas;
    const r = c.getBoundingClientRect();
    const sx = c.width / (r.width || 1);
    const sy = c.height / (r.height || 1);
    let px = (ev.clientX - r.left) * sx;
    let py = (ev.clientY - r.top) * sy;
    px = Math.max(0, Math.min(c.width, px));
    py = Math.max(0, Math.min(c.height, py));
    return { x: px, y: py };
  }

  function addHandPoint(op, x, y) {
    const S = HAND_UNIT;
    const pts = op.points;
    if (pts.length) {
      const last = pts[pts.length - 1];
      const dx = x - last[0] * S, dy = y - last[1] * S;
      if (dx * dx + dy * dy < 1.4) return;
    }
    pts.push([Math.round((x / S) * 100000) / 100000, Math.round((y / S) * 100000) / 100000]);
    paintHandIncrement(op, pts.length);
  }

  function updateHandHint() {
    const ed = state.editor;
    if (!ed) return;
    const empty = !ed.handOps.length;
    el.handHint.classList.toggle('is-hidden', !empty);
    if (empty) {
      el.handHint.textContent = ed.handTool === 'eraser'
        ? '지우고 싶은 곳을 문질러 보세요!'
        : (ed.useGuide ? '육하원칙 가이드에 맞춰 차례대로, 마지막엔 문장 합치기로! 🌈' : '여기에 손가락으로 써 보세요! ✍️');
    }
  }

  function updateTitleHint() {
    const ed = state.editor;
    if (!ed) return;
    const empty = !ed.titleOps.length;
    el.titleHint.classList.toggle('is-hidden', !empty);
    if (empty) {
      el.titleHint.textContent = ed.handTool === 'eraser' ? '지우고 싶은 곳을 문질러 보세요!' : '제목도 손가락으로 쏙! ✏️';
    }
  }

  function refreshActiveFieldUI() {
    const ed = state.editor;
    if (!ed) return;
    const isTitle = ed.activeField === 'title';
    if (el.handWrap) el.handWrap.classList.toggle('is-active', !isTitle);
    if (el.titleWrap) el.titleWrap.classList.toggle('is-active', isTitle);
    if (el.fieldNote) el.fieldNote.textContent = isTitle ? '✏️ 지금 쓰는 칸: 제목 (위쪽 네모 칸)' : '✏️ 지금 쓰는 칸: 원고지';
  }

  function undoHand() {
    const ed = state.editor;
    if (!ed) return;
    if (ed.activeField === 'title') {
      if (ed.titleCur) return;
      if (ed.titleOps.length) {
        ed.titleOps.pop();
        renderTitleCanvas();
        updateTitleHint();
        markDirty();
      } else {
        toast('되돌릴 제목 글씨가 없어요.');
      }
      return;
    }
    if (ed.handCur) return;
    if (ed.handOps.length) {
      ed.handOps.pop();
      renderHandCanvas();
      updateHandHint();
      markDirty();
    } else {
      toast('되돌릴 글씨가 없어요.');
    }
  }

  async function clearHand() {
    const ed = state.editor;
    if (!ed) return;
    if (ed.activeField === 'title') {
      if (!ed.titleOps.length) { toast('지울 제목 글씨가 없어요.'); return; }
      const okT = await askConfirm({ emoji: '🗑', title: '제목에 쓴 글씨를 모두 지울까요?', msg: '제목 칸에 쓴 글씨가 통째로 사라져요.', okLabel: '지우기', okClass: 'danger' });
      if (!okT || state.editor !== ed) return;
      ed.titleOps = [];
      ed.titleCur = null;
      renderTitleCanvas();
      updateTitleHint();
      markDirty();
      toast('제목 글씨를 모두 지웠어요.');
      return;
    }
    if (!ed.handOps.length) { toast('지울 글씨가 없어요.'); return; }
    const ok = await askConfirm({ emoji: '🗑', title: '쓴 글씨를 모두 지울까요?', msg: '눈금 종이에 쓴 글씨가 통째로 사라져요.', okLabel: '지우기', okClass: 'danger' });
    if (!ok || state.editor !== ed) return;
    ed.handOps = [];
    ed.handCur = null;
    renderHandCanvas();
    updateHandHint();
    markDirty();
    toast('쓴 글씨를 모두 지웠어요.');
  }

  /* ---------------- 손글씨 제목 (네모 칸, 줄 추가 가능) ---------------- */
  let titleCtx2d = null;
  let titleActivePointer = null;
  let titleLayerCv = null;
  let titleLayerKey = '';
  let titlePatCache = { ctx: null, pat: null, key: '' };
  const TITLE_REF_CELL = TITLE_W / TITLE_COLS; /* 102.4 — 제목 좌표의 기준 칸 높이(정규화 기준) */

  function getTitleCtx() {
    if (!titleCtx2d) titleCtx2d = el.titleCanvas.getContext('2d');
    return titleCtx2d;
  }
  /* 제목 칸은 본문 칸 크기(handGrid cols)와 똑같이 — 아주 크게(6칸)면 제목 칸도 큼직하게 */
  function titleCols(ed) {
    const g = ed ? handGridById(ed.handGrid) : null;
    return g ? g.cols : TITLE_COLS;
  }
  function titleCell(ed) { return TITLE_W / titleCols(ed); }
  /* 제목 좌표의 y는 기준 칸(102.4px) 단위로 저장해요 — 칸이 커지면 y만 같은 비율로 커져요 */
  function titleYScale(ed) { return titleCell(ed) / TITLE_REF_CELL; }
  function titleRowCount(ed) {
    return clampRows(ed && ed.titleRows, 1, TITLE_MAX_ROWS);
  }
  function titleCanvasHeight(rows, ed) {
    const cell = ed ? titleCell(ed) : TITLE_REF_CELL;
    return Math.round((rows || 1) * cell);
  }
  function syncTitleCanvasSize(ed) {
    const want = titleCanvasHeight(titleRowCount(ed), ed);
    if (el.titleCanvas.width !== TITLE_W) el.titleCanvas.width = TITLE_W;
    if (el.titleCanvas.height !== want) el.titleCanvas.height = want;
  }
  function titleLayer(rows, cols) {
    rows = rows || 1;
    cols = cols || TITLE_COLS;
    const key = rows + 'x' + cols;
    if (titleLayerCv && titleLayerKey === key) return titleLayerCv;
    const cw = TITLE_W / cols;
    const h = Math.round(rows * cw);
    const c = document.createElement('canvas');
    c.width = TITLE_W; c.height = h;
    const x = c.getContext('2d');
    x.fillStyle = '#FFFDF7';
    x.fillRect(0, 0, TITLE_W, h);
    x.strokeStyle = '#8E8275';
    x.lineWidth = 3;
    x.beginPath();
    for (let i = 1; i < cols; i++) { x.moveTo(Math.round(i * cw), 0); x.lineTo(Math.round(i * cw), h); }
    for (let j = 1; j < rows; j++) { x.moveTo(0, Math.round(j * cw)); x.lineTo(TITLE_W, Math.round(j * cw)); }
    x.stroke();
    x.strokeRect(1.5, 1.5, TITLE_W - 3, h - 3);
    titleLayerCv = c;
    titleLayerKey = key;
    return c;
  }
  function titleEraserFill(x, rows, cols) {
    const key = (rows || 1) + 'x' + (cols || TITLE_COLS);
    if (titlePatCache.ctx === x && titlePatCache.pat && titlePatCache.key === key) return titlePatCache.pat;
    const pat = x.createPattern(titleLayer(rows, cols), 'no-repeat') || '#FFFDF7';
    titlePatCache = { ctx: x, pat: pat, key: key };
    return pat;
  }
  function refreshTitleRowBtns(ed) {
    const rows = titleRowCount(ed);
    if (el.btnTitleAdd) {
      const full = rows >= TITLE_MAX_ROWS;
      el.btnTitleAdd.disabled = full;
      el.btnTitleAdd.classList.toggle('is-dis', full);
    }
    if (el.btnTitleSub) {
      const one = rows <= 1;
      el.btnTitleSub.disabled = one;
      el.btnTitleSub.classList.toggle('is-dis', one);
    }
  }
  function drawTitleOp(x, op, eraserFill, ys) {
    const pts = op.points;
    if (!pts || !pts.length) return;
    x.save();
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.lineWidth = op.size;
    const col = op.eraser ? eraserFill : op.color;
    x.strokeStyle = col;
    x.fillStyle = col;
    if (pts.length === 1) {
      x.beginPath();
      x.arc(pts[0][0], pts[0][1] * ys, op.size / 2, 0, Math.PI * 2);
      x.fill();
    } else {
      x.beginPath();
      x.moveTo(pts[0][0], pts[0][1] * ys);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2;
        const my = (pts[i][1] + pts[i + 1][1]) / 2 * ys;
        x.quadraticCurveTo(pts[i][0], pts[i][1] * ys, mx, my);
      }
      x.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1] * ys);
      x.stroke();
    }
    x.restore();
  }
  function renderTitleCanvas() {
    const ed = state.editor;
    if (!ed) return;
    syncTitleCanvasSize(ed);
    const rows = titleRowCount(ed);
    const cols = titleCols(ed);
    const ys = titleYScale(ed);
    const c = el.titleCanvas;
    const x = getTitleCtx();
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, c.width, c.height);
    x.drawImage(titleLayer(rows, cols), 0, 0);
    const ef = titleEraserFill(x, rows, cols);
    for (let i = 0; i < ed.titleOps.length; i++) drawTitleOp(x, ed.titleOps[i], ef, ys);
    refreshTitleRowBtns(ed);
  }
  function addTitleRow() {
    const ed = state.editor;
    if (!ed) return;
    const cur = titleRowCount(ed);
    if (cur >= TITLE_MAX_ROWS) { toast('제목은 더 이상 줄을 늘릴 수 없어요.'); return; }
    ed.titleRows = cur + 1;
    renderTitleCanvas();
    updateTitleHint();
    markDirty();
  }
  async function removeTitleRow() {
    const ed = state.editor;
    if (!ed) return;
    const cur = titleRowCount(ed);
    if (cur <= 1) { toast('제목은 더 이상 줄을 줄일 수 없어요.'); return; }
    const rowTop = (cur - 1) * TITLE_REF_CELL - 1; /* 없어지는 맨 아래 줄의 윗선(제목 좌표 기준) */
    let hit = 0;
    for (let i = 0; i < ed.titleOps.length; i++) {
      const op = ed.titleOps[i];
      let minY = Infinity;
      for (let k = 0; k < op.points.length; k++) { if (op.points[k][1] < minY) minY = op.points[k][1]; }
      if (minY >= rowTop) hit++;
    }
    if (hit) {
      const ok = await askConfirm({ emoji: '➖', title: '제목 맨 아래 줄에 쓴 글씨도 사라져요', msg: '맨 아래 줄에 쓴 제목 글씨 ' + hit + '개가 줄과 함께 지워져요. 줄을 없앨까요?', okLabel: '줄 없애기', okClass: 'danger' });
      if (!ok || state.editor !== ed) return;
    }
    const keep = [];
    for (let i = 0; i < ed.titleOps.length; i++) {
      const op = ed.titleOps[i];
      let minY = Infinity;
      for (let k = 0; k < op.points.length; k++) { if (op.points[k][1] < minY) minY = op.points[k][1]; }
      if (minY < rowTop) keep.push(op);
    }
    ed.titleOps = keep;
    if (ed.titleCur && keep.indexOf(ed.titleCur) < 0) ed.titleCur = null;
    ed.titleRows = cur - 1;
    renderTitleCanvas();
    updateTitleHint();
    markDirty();
  }
  function paintTitleIncrement(op, n) {
    const ed = state.editor;
    const x = getTitleCtx();
    const pts = op.points;
    const ys = titleYScale(ed);
    x.save();
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.lineWidth = op.size;
    const col = op.eraser ? titleEraserFill(x, titleRowCount(ed), titleCols(ed)) : op.color;
    x.strokeStyle = col;
    x.fillStyle = col;
    if (n === 1) {
      x.beginPath();
      x.arc(pts[0][0], pts[0][1] * ys, op.size / 2, 0, Math.PI * 2);
      x.fill();
    } else if (n === 2) {
      x.beginPath();
      x.moveTo(pts[0][0], pts[0][1] * ys);
      x.lineTo(pts[1][0], pts[1][1] * ys);
      x.stroke();
    } else {
      const p0 = pts[n - 3], p1 = pts[n - 2], p2 = pts[n - 1];
      x.beginPath();
      x.moveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 * ys);
      x.quadraticCurveTo(p1[0], p1[1] * ys, (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 * ys);
      x.stroke();
    }
    x.restore();
  }
  function titlePos(ev) {
    const c = el.titleCanvas;
    const r = c.getBoundingClientRect();
    const sx = c.width / (r.width || 1);
    const sy = c.height / (r.height || 1);
    let px = (ev.clientX - r.left) * sx;
    let py = (ev.clientY - r.top) * sy;
    px = Math.max(0, Math.min(c.width, px));
    py = Math.max(0, Math.min(c.height, py));
    return { x: px, y: py };
  }
  function addTitlePoint(op, x, y) {
    const ed = state.editor;
    const ys = (state.editor && titleYScale(state.editor)) || 1;
    const cy = y / ys; /* 기준 칸 단위로 저장 */
    const pts = op.points;
    if (pts.length) {
      const last = pts[pts.length - 1];
      const dx = x - last[0], dy = cy - last[1];
      if (dx * dx + dy * dy < 1.2) return;
    }
    pts.push([Math.round(x * 10) / 10, Math.round(cy * 10) / 10]);
    paintTitleIncrement(op, pts.length);
  }

  /* ---------------- 💡 단계별 그림 도우미 (6세용 4단계 그림 + 장면 조합) ---------------- */
  const DRAW_ELEMENTS = [
    { id: 'hippo', name: '하마', emoji: '🦛', keys: ['하마'], steps: [
      '<ellipse cx="58" cy="24" rx="16" ry="12"/><circle cx="47" cy="13" r="4"/><circle cx="69" cy="13" r="4"/>',
      '<ellipse cx="50" cy="48" rx="24" ry="15"/>',
      '<rect x="30" y="56" width="11" height="13" rx="4"/><rect x="59" y="56" width="11" height="13" rx="4"/>',
      '<circle cx="53" cy="20" r="1.7" fill="currentColor" stroke="none"/><circle cx="63" cy="20" r="1.7" fill="currentColor" stroke="none"/><circle cx="55" cy="28" r="1.5" fill="currentColor" stroke="none"/><circle cx="61" cy="28" r="1.5" fill="currentColor" stroke="none"/><path d="M52 31 q 6 4 12 0"/><path d="M33 69 v-4 M38 69 v-4 M62 69 v-4 M67 69 v-4"/><path d="M74 46 q 8 3 5 10"/>'
    ] },
    { id: 'cat', name: '고양이', emoji: '🐱', keys: ['고양이', '야옹', '냐옹', '고양'], steps: [
      '<circle cx="50" cy="30" r="16"/><path d="M36 20 L34 7 L48 14"/><path d="M64 20 L66 7 L52 14"/>',
      '<ellipse cx="50" cy="56" rx="18" ry="12"/>',
      '<path d="M67 58 q 16 -2 14 -18"/><ellipse cx="39" cy="68" rx="6" ry="3.5"/><ellipse cx="61" cy="68" rx="6" ry="3.5"/>',
      '<circle cx="44" cy="29" r="1.8" fill="currentColor" stroke="none"/><circle cx="56" cy="29" r="1.8" fill="currentColor" stroke="none"/><path d="M48 34 h4 l-2 2.5 z"/><path d="M50 38 q -3 3 -6 1 M50 38 q 3 3 6 1"/><path d="M34 31 h-8 M34 35 h-8 M66 31 h8 M66 35 h8"/>'
    ] },
    { id: 'dog', name: '강아지', emoji: '🐶', keys: ['강아지', '멍멍', '댕댕'], steps: [
      '<circle cx="50" cy="29" r="15"/><ellipse cx="33" cy="30" rx="5" ry="10"/><ellipse cx="67" cy="30" rx="5" ry="10"/>',
      '<ellipse cx="50" cy="56" rx="19" ry="12"/>',
      '<rect x="35" y="62" width="9" height="10" rx="4"/><rect x="56" y="62" width="9" height="10" rx="4"/><path d="M68 52 q 11 -4 8 -14"/>',
      '<circle cx="44" cy="28" r="1.8" fill="currentColor" stroke="none"/><circle cx="56" cy="28" r="1.8" fill="currentColor" stroke="none"/><ellipse cx="50" cy="34" rx="3.2" ry="2.4" fill="currentColor" stroke="none"/><path d="M50 37 q -3 4 -7 1 M50 37 q 3 4 7 1"/><path d="M50 40 q 0 4 3 3.5"/>'
    ] },
    { id: 'rabbit', name: '토끼', emoji: '🐰', keys: ['토끼'], steps: [
      '<circle cx="50" cy="36" r="14"/><ellipse cx="42" cy="14" rx="5" ry="14"/><ellipse cx="58" cy="14" rx="5" ry="14"/>',
      '<ellipse cx="50" cy="58" rx="15" ry="12"/>',
      '<circle cx="67" cy="62" r="5"/><ellipse cx="39" cy="69" rx="7" ry="3.5"/><ellipse cx="61" cy="69" rx="7" ry="3.5"/>',
      '<circle cx="45" cy="35" r="1.7" fill="currentColor" stroke="none"/><circle cx="55" cy="35" r="1.7" fill="currentColor" stroke="none"/><path d="M48 39 h4 l-2 2 z"/><path d="M50 42 q -3 3 -6 1 M50 42 q 3 3 6 1"/><path d="M42 15 v15 M58 15 v15"/>'
    ] },
    { id: 'bear', name: '곰', emoji: '🐻', keys: ['곰'], steps: [
      '<circle cx="50" cy="30" r="16"/><circle cx="35" cy="16" r="6"/><circle cx="65" cy="16" r="6"/>',
      '<ellipse cx="50" cy="56" rx="19" ry="13"/>',
      '<ellipse cx="29" cy="52" rx="6" ry="9"/><ellipse cx="71" cy="52" rx="6" ry="9"/><ellipse cx="39" cy="68" rx="7" ry="4"/><ellipse cx="61" cy="68" rx="7" ry="4"/>',
      '<ellipse cx="50" cy="35" rx="7" ry="5.5"/><ellipse cx="50" cy="33" rx="2.6" ry="1.8" fill="currentColor" stroke="none"/><circle cx="44" cy="26" r="1.7" fill="currentColor" stroke="none"/><circle cx="56" cy="26" r="1.7" fill="currentColor" stroke="none"/><path d="M50 36 v2 M50 38 q -3 2 -5 0 M50 38 q 3 2 5 0"/>'
    ] },
    { id: 'dino', name: '공룡', emoji: '🦕', keys: ['공룡', '티라노', '랩터'], steps: [
      '<ellipse cx="46" cy="44" rx="22" ry="13"/><path d="M25 44 q -13 2 -18 11"/>',
      '<path d="M62 40 Q 66 22 76 20"/><ellipse cx="78" cy="18" rx="10" ry="8"/>',
      '<rect x="32" y="52" width="11" height="15" rx="4"/><rect x="52" y="52" width="11" height="15" rx="4"/><path d="M34 32 l5 -6 l4 6 l5 -7 l4 7 l5 -4"/>',
      '<circle cx="82" cy="15" r="1.6" fill="currentColor" stroke="none"/><path d="M74 21 q 4 3 8 0"/><circle cx="42" cy="46" r="2.4"/><circle cx="52" cy="42" r="2"/><path d="M35 66 v-3 M39 66 v-3 M55 66 v-3 M59 66 v-3"/>'
    ] },
    { id: 'fish', name: '물고기', emoji: '🐟', keys: ['물고기', '붕어', '금붕어', '어항', '낚시', '수족관'], steps: [
      '<ellipse cx="44" cy="38" rx="22" ry="14"/>',
      '<path d="M66 38 L84 27 L84 49 Z"/>',
      '<path d="M42 24 Q 50 11 58 24"/><path d="M38 52 Q 45 62 54 52"/>',
      '<circle cx="32" cy="34" r="2" fill="currentColor" stroke="none"/><path d="M28 41 q 4 3 8 0"/><path d="M48 32 q 5 4 0 8 M56 32 q 5 4 0 8"/><circle cx="14" cy="22" r="3"/><circle cx="8" cy="30" r="2"/>'
    ] },
    { id: 'butterfly', name: '나비', emoji: '🦋', keys: ['나비'], steps: [
      '<path d="M50 26 V 54"/><circle cx="50" cy="23" r="3.5"/>',
      '<path d="M50 34 C 36 14, 14 16, 18 32 C 21 44, 40 43, 50 38 Z"/><path d="M50 34 C 64 14, 86 16, 82 32 C 79 44, 60 43, 50 38 Z"/>',
      '<path d="M50 40 C 40 46, 26 50, 31 61 C 36 69, 47 60, 50 51 Z"/><path d="M50 40 C 60 46, 74 50, 69 61 C 64 69, 53 60, 50 51 Z"/>',
      '<path d="M48 21 q -5 -7 -9 -8 M52 21 q 5 -7 9 -8"/><circle cx="32" cy="29" r="3.5"/><circle cx="68" cy="29" r="3.5"/><circle cx="40" cy="56" r="2.2"/><circle cx="60" cy="56" r="2.2"/>'
    ] },
    { id: 'bird', name: '새', emoji: '🐤', keys: ['새', '참새', '비둘기', '병아리', '둥지'], steps: [
      '<ellipse cx="46" cy="40" rx="18" ry="14"/>',
      '<circle cx="62" cy="25" r="10"/><path d="M72 25 l10 3 l-10 3 z"/>',
      '<path d="M40 33 q 13 6 3 18 q 14 -2 14 -13"/><path d="M28 41 l-15 -6 l5 10 l-5 8 z"/>',
      '<circle cx="65" cy="23" r="1.6" fill="currentColor" stroke="none"/><path d="M44 54 v8 M44 62 l-4 3 M44 60 l4 3 M54 54 v8 M54 62 l-4 3 M54 60 l4 3"/>'
    ] },
    { id: 'car', name: '자동차', emoji: '🚗', keys: ['자동차', '드라이브', '차를', '차 타'], steps: [
      '<rect x="12" y="38" width="76" height="18" rx="6"/>',
      '<path d="M28 38 L36 23 H 64 L76 38"/>',
      '<circle cx="31" cy="58" r="8"/><circle cx="69" cy="58" r="8"/>',
      '<path d="M40 36 L43 27 H 50 V 36 Z M56 36 V 27 H 61 L68 36 Z"/><circle cx="84" cy="45" r="2.6" fill="currentColor" stroke="none"/><path d="M46 46 v6"/>'
    ] },
    { id: 'bus', name: '버스', emoji: '🚌', keys: ['버스'], steps: [
      '<rect x="10" y="20" width="80" height="34" rx="8"/>',
      '<rect x="17" y="26" width="14" height="12" rx="2"/><rect x="35" y="26" width="14" height="12" rx="2"/><rect x="53" y="26" width="14" height="12" rx="2"/><rect x="73" y="26" width="11" height="12" rx="2"/>',
      '<circle cx="28" cy="56" r="8"/><circle cx="72" cy="56" r="8"/>',
      '<rect x="53" y="40" width="14" height="14" rx="2"/><circle cx="85" cy="48" r="2.6" fill="currentColor" stroke="none"/><path d="M14 50 h30"/>'
    ] },
    { id: 'plane', name: '비행기', emoji: '✈️', keys: ['비행기', '공항'], steps: [
      '<ellipse cx="52" cy="40" rx="36" ry="8"/>',
      '<path d="M46 40 L28 64 H 46 L64 42"/>',
      '<path d="M18 37 L12 20 H 24 L30 37"/>',
      '<circle cx="44" cy="38" r="2"/><circle cx="54" cy="38" r="2"/><circle cx="64" cy="38" r="2"/><circle cx="74" cy="39" r="2"/><path d="M40 46 l4 6 M50 46 l4 6"/>'
    ] },
    { id: 'rocket', name: '로켓', emoji: '🚀', keys: ['로켓', '우주', '별똥별'], steps: [
      '<path d="M50 8 C 60 18, 64 34, 60 56 H 40 C 36 34, 40 18, 50 8 Z"/>',
      '<path d="M40 44 L28 58 L40 56"/><path d="M60 44 L72 58 L60 56"/>',
      '<circle cx="50" cy="28" r="6"/><path d="M42 47 H 58"/>',
      '<path d="M44 59 Q 50 72 56 59"/><path d="M22 16 l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2 z"/><circle cx="82" cy="20" r="2"/><circle cx="78" cy="44" r="1.6"/>'
    ] },
    { id: 'house', name: '집', emoji: '🏠', keys: ['집', '아파트'], steps: [
      '<rect x="24" y="38" width="52" height="30"/>',
      '<path d="M16 40 L50 16 L84 40"/>',
      '<rect x="42" y="50" width="14" height="18" rx="2"/>',
      '<rect x="62" y="20" width="8" height="14"/><rect x="28" y="44" width="11" height="10" rx="1.5"/><path d="M33.5 44 v10 M28 49 h11"/><circle cx="52" cy="60" r="1.4" fill="currentColor" stroke="none"/><path d="M10 68 H 90"/>'
    ] },
    { id: 'tree', name: '나무', emoji: '🌳', keys: ['나무', '숲', '공원', '산책'], steps: [
      '<rect x="45" y="38" width="10" height="30" rx="2"/><path d="M45 52 L36 44 M55 48 L64 40"/>',
      '<circle cx="50" cy="27" r="17"/>',
      '<circle cx="32" cy="35" r="11"/><circle cx="68" cy="35" r="11"/>',
      '<circle cx="42" cy="22" r="2.6" fill="currentColor" stroke="none"/><circle cx="58" cy="30" r="2.6" fill="currentColor" stroke="none"/><circle cx="70" cy="34" r="2.6" fill="currentColor" stroke="none"/><path d="M20 68 H 80"/>'
    ] },
    { id: 'flower', name: '꽃', emoji: '🌷', keys: ['꽃', '꽃밭', '꽃다발', '장미', '해바라기'], steps: [
      '<path d="M50 68 V 34"/>',
      '<path d="M50 56 q -14 -1 -17 -11 q 14 0 17 11 z"/><path d="M50 50 q 14 -1 17 -11 q -14 0 -17 11 z"/>',
      '<circle cx="50" cy="15" r="8"/><circle cx="38" cy="24" r="8"/><circle cx="62" cy="24" r="8"/><circle cx="43" cy="37" r="8"/><circle cx="57" cy="37" r="8"/>',
      '<circle cx="50" cy="27" r="7"/><circle cx="47" cy="26" r="1.2" fill="currentColor" stroke="none"/><circle cx="53" cy="26" r="1.2" fill="currentColor" stroke="none"/><path d="M47 30 q 3 2.5 6 0"/><path d="M22 68 H 78"/>'
    ] },
    { id: 'snowman', name: '눈사람', emoji: '☃️', keys: ['눈사람', '눈싸움', '눈밭', '눈썰매'], steps: [
      '<circle cx="50" cy="54" r="16"/>',
      '<circle cx="50" cy="34" r="12"/><circle cx="50" cy="17" r="9"/>',
      '<path d="M38 34 L22 25 M22 25 l-5 -4 M22 25 l-5 4"/><path d="M62 34 L78 25 M78 25 l5 -4 M78 25 l5 4"/>',
      '<circle cx="47" cy="16" r="1.4" fill="currentColor" stroke="none"/><circle cx="53" cy="16" r="1.4" fill="currentColor" stroke="none"/><path d="M50 19 l8 2.5 l-8 2 z" fill="currentColor" stroke="none"/><circle cx="50" cy="32" r="1.6" fill="currentColor" stroke="none"/><circle cx="50" cy="40" r="1.6" fill="currentColor" stroke="none"/><path d="M39 25 q 11 5 22 0"/><rect x="41" y="5" width="18" height="5" rx="1.5"/><rect x="44" y="0" width="12" height="6" rx="1.5"/>'
    ] },
    { id: 'suncloud', name: '해·구름', emoji: '🌤️', keys: ['해님', '햇님', '구름', '하늘', '무지개', '태양'], steps: [
      '<circle cx="32" cy="24" r="12"/>',
      '<path d="M32 7 v-4 M32 41 v4 M15 24 h-4 M49 24 h4 M20 12 l-3 -3 M44 12 l3 -3 M20 36 l-3 3 M44 36 l3 3"/>',
      '<path d="M46 56 C 38 56 37 46 45 45 C 45 35 59 33 63 41 C 70 36 80 42 78 49 C 86 50 86 56 78 56 H 46 Z"/>',
      '<circle cx="28" cy="22" r="1.6" fill="currentColor" stroke="none"/><circle cx="36" cy="22" r="1.6" fill="currentColor" stroke="none"/><path d="M28 28 q 4 4 8 0"/><path d="M52 49 q 6 4 12 0"/>'
    ] },
    { id: 'cake', name: '케이크', emoji: '🎂', keys: ['케이크', '생일', '촛불'], steps: [
      '<rect x="24" y="44" width="52" height="17" rx="3"/><path d="M14 62 H 86"/>',
      '<rect x="33" y="30" width="34" height="14" rx="3"/>',
      '<path d="M42 30 V 18 M50 30 V 15 M58 30 V 18"/>',
      '<circle cx="42" cy="14" r="2.2" fill="currentColor" stroke="none"/><circle cx="50" cy="11" r="2.2" fill="currentColor" stroke="none"/><circle cx="58" cy="14" r="2.2" fill="currentColor" stroke="none"/><path d="M33 35 q 4 4 8 0 q 4 4 9 0 q 4 4 9 0 q 4 4 8 0"/>'
    ] },
    { id: 'icecream', name: '아이스크림', emoji: '🍦', keys: ['아이스크림', '빙수'], steps: [
      '<path d="M37 34 L50 68 L63 34 Z"/>',
      '<circle cx="50" cy="29" r="13"/>',
      '<circle cx="50" cy="15" r="9"/>',
      '<path d="M42 42 L58 54 M58 42 L42 54 M44 36 L56 46 M56 36 L44 46"/><circle cx="50" cy="4" r="3"/>'
    ] },
    { id: 'person', name: '웃는 아이', emoji: '😊', keys: ['친구', '동생', '언니', '오빠', '가족', '할머니', '할아버지', '웃었', '웃음', '신나', '기뻤', '좋았', '재밌'], steps: [
      '<circle cx="50" cy="20" r="12"/>',
      '<path d="M41 32 L33 56 H 67 L59 32 Z"/>',
      '<path d="M41 37 L25 45 M59 37 L75 45"/><path d="M44 56 V 68 M56 56 V 68"/>',
      '<path d="M38 15 q 12 -14 24 0"/><circle cx="45" cy="19" r="1.6" fill="currentColor" stroke="none"/><circle cx="55" cy="19" r="1.6" fill="currentColor" stroke="none"/><path d="M45 24 q 5 5 10 0"/><path d="M38 68 h9 M53 68 h9"/>'
    ] },
    { id: 'balloon', name: '하트 풍선', emoji: '🎈', keys: ['풍선', '놀이공원'], steps: [
      '<path d="M52 26 C 47 15 32 15 32 28 C 32 39 45 46 52 53 C 59 46 72 39 72 28 C 72 15 57 15 52 26 Z"/>',
      '<path d="M52 53 q -6 8 0 13 q 6 5 -3 8"/>',
      '<path d="M80 40 C 78 35 70 35 70 41 C 70 46 76 49 80 53 C 84 49 90 46 90 41 C 90 35 82 35 80 40 Z"/>',
      '<path d="M23 28 q 2 4 0 6 M26 22 q 3 2 4 5"/><path d="M52 57 l-6 -4 v 8 z M52 57 l6 -4 v 8 z"/><path d="M78 23 l1.5 3 l3 1.5 l-3 1.5 l-1.5 3 l-1.5 -3 l-3 -1.5 l3 -1.5 z"/>'
    ] },
    { id: 'bowl', name: '밥그릇', emoji: '🥣', keys: ['밥', '사료', '간식', '먹이', '먹었', '먹어', '우유', '물그릇'], steps: [
      '<path d="M22 40 H 78 C 78 54 66 62 50 62 C 34 62 22 54 22 40 Z"/>',
      '<ellipse cx="50" cy="40" rx="28" ry="6"/>',
      '<circle cx="40" cy="37" r="3"/><circle cx="49" cy="34" r="3"/><circle cx="58" cy="37" r="3"/><circle cx="45" cy="40" r="2.6"/><circle cx="54" cy="40" r="2.6"/>',
      '<path d="M34 62 H 66"/><path d="M30 48 q 4 6 10 8"/><path d="M76 22 l1.5 3 l3 1.5 l-3 1.5 l-1.5 3 l-1.5 -3 l-3 -1.5 l3 -1.5 z"/>'
    ] },
    { id: 'heart', name: '하트', emoji: '💖', keys: ['하트', '사랑', '행복', '설렜', '고마워', '안아', '뽀뽀'], steps: [
      '<path d="M50 28 C 44 14 24 15 24 31 C 24 45 40 54 50 63 C 60 54 76 45 76 31 C 76 15 56 14 50 28 Z"/>',
      '<path d="M20 16 C 17 10 9 11 9 17 C 9 23 15 26 20 31 C 25 26 31 23 31 17 C 31 11 23 10 20 16 Z"/>',
      '<path d="M80 22 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 z"/>',
      '<path d="M36 30 q 3 6 1 11"/><circle cx="82" cy="48" r="2"/><circle cx="14" cy="48" r="2"/><circle cx="78" cy="60" r="2"/>'
    ] },
    { id: 'sparkle', name: '반짝별', emoji: '✨', keys: ['반짝', '신기', '멋졌', '예뻤', '최고', '축하'], steps: [
      '<path d="M50 14 l6 16 l16 6 l-16 6 l-6 16 l-6 -16 l-16 -6 l16 -6 z"/>',
      '<path d="M20 12 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 z"/>',
      '<path d="M80 42 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 z"/>',
      '<circle cx="44" cy="34" r="1.5" fill="currentColor" stroke="none"/><circle cx="56" cy="34" r="1.5" fill="currentColor" stroke="none"/><path d="M44 40 q 6 5 12 0"/><circle cx="78" cy="14" r="2"/><circle cx="16" cy="52" r="2"/>'
    ] },
    /* 👨👩🧒 가족 얼굴 3종 + 🧱 레고 블록 (4단계 따라 그리기) */
    { id: 'dadface', name: '아빠 얼굴', emoji: '👨', keys: ['아빠'], steps: [
      '<circle cx="50" cy="36" r="21"/>',
      '<path d="M29 34 Q 29 13 50 13 Q 71 13 71 34 Q 62 26 50 26 Q 38 26 29 34 Z"/>',
      '<circle cx="28" cy="38" r="4"/><circle cx="72" cy="38" r="4"/><path d="M43 57 v6 M57 57 v6"/><path d="M29 72 q 21 -15 42 0"/>',
      '<path d="M40 32 q 4 -3 8 0 M52 32 q 4 -3 8 0"/><circle cx="44" cy="38" r="1.8" fill="currentColor" stroke="none"/><circle cx="56" cy="38" r="1.8" fill="currentColor" stroke="none"/><path d="M50 41 q -2 4 1 5"/><path d="M43 50 q 7 5 14 0"/>'
    ] },
    { id: 'momface', name: '엄마 얼굴', emoji: '👩', keys: ['엄마'], steps: [
      '<circle cx="50" cy="36" r="21"/>',
      '<path d="M30 32 Q 30 12 50 12 Q 70 12 70 32"/><path d="M30 32 Q 23 46 27 62"/><path d="M70 32 Q 77 46 73 62"/>',
      '<circle cx="30" cy="38" r="4"/><circle cx="70" cy="38" r="4"/><path d="M43 57 v6 M57 57 v6"/><path d="M29 72 q 21 -15 42 0"/>',
      '<circle cx="44" cy="38" r="1.8" fill="currentColor" stroke="none"/><circle cx="56" cy="38" r="1.8" fill="currentColor" stroke="none"/><path d="M39 35 l4 -2 M61 35 l-4 -2"/><circle cx="38" cy="46" r="2.4"/><circle cx="62" cy="46" r="2.4"/><path d="M43 50 q 7 6 14 0"/>'
    ] },
    { id: 'kidface', name: '아이 얼굴', emoji: '🧒', keys: ['나', '아이', '내가'], steps: [
      '<circle cx="50" cy="40" r="20"/>',
      '<path d="M30 37 Q 30 16 50 16 Q 70 16 70 37 Q 64 28 57 28 Q 52 22 46 28 Q 38 28 30 37 Z"/>',
      '<circle cx="29" cy="42" r="4"/><circle cx="71" cy="42" r="4"/><path d="M44 60 v5 M56 60 v5"/><path d="M30 72 q 20 -14 40 0"/>',
      '<circle cx="43" cy="42" r="2.2" fill="currentColor" stroke="none"/><circle cx="57" cy="42" r="2.2" fill="currentColor" stroke="none"/><circle cx="38" cy="49" r="2.6"/><circle cx="62" cy="49" r="2.6"/><path d="M44 52 q 6 6 12 0"/>'
    ] },
    { id: 'lego', name: '레고 블록', emoji: '🧱', keys: ['레고', '블록', '블럭'], steps: [
      '<rect x="14" y="46" width="72" height="22" rx="3"/><rect x="21" y="39" width="11" height="7" rx="2"/><rect x="37" y="39" width="11" height="7" rx="2"/><rect x="53" y="39" width="11" height="7" rx="2"/><rect x="69" y="39" width="11" height="7" rx="2"/>',
      '<rect x="26" y="26" width="40" height="20" rx="3"/><rect x="32" y="19" width="11" height="7" rx="2"/><rect x="49" y="19" width="11" height="7" rx="2"/>',
      '<rect x="38" y="9" width="24" height="17" rx="3"/><rect x="45" y="3" width="10" height="6" rx="2"/>',
      '<circle cx="25" cy="57" r="4"/><circle cx="36" cy="57" r="4"/><circle cx="47" cy="57" r="4"/><circle cx="34" cy="36" r="3"/><path d="M72 52 l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2 z"/>'
    ] }
  ];

  const DRAW_SCENES = [
    { id: 'catmeal', name: '고양이 밥 주기', emoji: '🐱', ids: ['cat', 'bowl', 'person'], guide: '왼쪽에 고양이, 가운데 밥그릇, 오른쪽에 웃는 내 얼굴을 그려 봐요!' },
    { id: 'park', name: '공원 나들이', emoji: '🏞️', ids: ['tree', 'flower', 'person'], guide: '왼쪽에 나무, 가운데 꽃, 오른쪽에 웃는 내 얼굴을 그려 봐요!' },
    { id: 'birthday', name: '생일 축하', emoji: '🎂', ids: ['cake', 'balloon', 'person'], guide: '왼쪽에 케이크, 가운데 하트 풍선, 오른쪽에 웃는 내 얼굴을 그려 봐요!' },
    { id: 'snowman', name: '눈사람 만들기', emoji: '☃️', ids: ['snowman', 'person', 'sparkle'], guide: '왼쪽에 눈사람, 가운데 웃는 내 얼굴, 오른쪽에 반짝별을 그려 봐요!' },
    { id: 'cartrip', name: '자동차 여행', emoji: '🚗', ids: ['car', 'tree', 'suncloud'], guide: '왼쪽에 자동차, 가운데 나무, 오른쪽에 해와 구름을 그려 봐요!' },
    { id: 'home', name: '우리 집과 가족', emoji: '🏠', ids: ['house', 'person', 'heart'], guide: '왼쪽에 우리 집, 가운데 웃는 우리 가족, 오른쪽에 하트를 그려 봐요!' },
    { id: 'legoplay', name: '레고 놀이', emoji: '🧱', ids: ['dadface', 'lego', 'kidface'], guide: '왼쪽에 아빠, 오른쪽에 나, 가운데에 알록달록 레고 블록을 그려 봐요!' }
  ];

  function drawElementById(id) {
    for (let i = 0; i < DRAW_ELEMENTS.length; i++) if (DRAW_ELEMENTS[i].id === id) return DRAW_ELEMENTS[i];
    return null;
  }
  function drawSceneById(id) {
    for (let i = 0; i < DRAW_SCENES.length; i++) if (DRAW_SCENES[i].id === id) return DRAW_SCENES[i];
    return null;
  }
  function drawStepsSvg(e, upTo, allDark) {
    let out = '';
    for (let i = 0; i <= upTo; i++) {
      const col = allDark ? '#3A2F25' : (i === upTo ? '#E67E1F' : '#C6BCAD');
      out += '<g style="color:' + col + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + e.steps[i] + '</g>';
    }
    return out;
  }
  function scenePlacements(n) {
    if (n <= 1) return [{ cx: 50, cy: 37.5, s: 1 }];
    if (n === 2) return [{ cx: 27, cy: 38, s: 0.52 }, { cx: 73, cy: 38, s: 0.52 }];
    return [{ cx: 18, cy: 38, s: 0.40 }, { cx: 50, cy: 40, s: 0.42 }, { cx: 82, cy: 38, s: 0.40 }];
  }
  function sceneArtSvg(ids, outline) {
    const els = [];
    for (let i = 0; i < ids.length; i++) { const e = drawElementById(ids[i]); if (e) els.push(e); }
    const pl = scenePlacements(els.length);
    let out = '';
    for (let i = 0; i < els.length; i++) {
      const tf = 'translate(' + pl[i].cx + ' ' + pl[i].cy + ') scale(' + pl[i].s + ') translate(-50 -37.5)';
      if (outline) {
        const sw = (0.85 / pl[i].s).toFixed(2);
        const da = (2.4 / pl[i].s).toFixed(2), db = (2.0 / pl[i].s).toFixed(2);
        out += '<g transform="' + tf + '" style="color:transparent" fill="none" stroke="#8E99A6" stroke-width="' + sw + '" stroke-dasharray="' + da + ' ' + db + '" stroke-linecap="round" stroke-linejoin="round" opacity="0.5">' + els[i].steps.join('') + '</g>';
      } else {
        const sw = (2.4 / pl[i].s).toFixed(2);
        out += '<g transform="' + tf + '" style="color:#3A2F25" fill="none" stroke="currentColor" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round">' + els[i].steps.join('') + '</g>';
      }
    }
    return out;
  }
  function composeDrawGuide(ids) {
    const names = [];
    for (let i = 0; i < ids.length; i++) { const e = drawElementById(ids[i]); if (e) names.push(e.name); }
    if (!names.length) return '';
    if (names.length === 1) return names[0] + ' 4단계를 차례로 따라 그려 봐요!';
    if (names.length === 2) return '왼쪽에 ' + names[0] + ', 오른쪽에 ' + names[1] + ' — 크게 두 개를 그려 봐요!';
    return '왼쪽에 ' + names[0] + ', 가운데 ' + names[1] + ', 오른쪽에 ' + names[2] + ' — 이렇게 그려 봐요!';
  }
  function drawGuideFor(ids) {
    for (let i = 0; i < DRAW_SCENES.length; i++) {
      const s = DRAW_SCENES[i];
      if (s.ids.length === ids.length && s.ids.every(function (id, k) { return ids[k] === id; })) return s.guide;
    }
    return composeDrawGuide(ids);
  }
  /* 낱말 경계를 살펴야 하는 키워드: '나'(하나·만나·나비처럼 다른 낱말 속 글자에 걸리지 않게), '아이'(아이스크림 제외), '새'(새로·새벽·새싹 제외) */
  function drawKeyIndex(text, key) {
    if (!key) return -1;
    if (key === '나') {
      const re = /(^|[^가-힣])나(?=$|[^가-힣]|는|랑|와|도|를|가|만|한테|에게|처럼|보다|야|아|요|서|부터|까지)/;
      const m = re.exec(text);
      return m ? m.index + m[1].length : -1;
    }
    let from = 0;
    while (true) {
      const p = text.indexOf(key, from);
      if (p < 0) return -1;
      if (key === '아이' && text.substr(p, 5) === '아이스크림') { from = p + 2; continue; }
      if (key === '새' && /^새(로|벽|싹|우|해|것|끼)/.test(text.substr(p, 2))) { from = p + 1; continue; }
      return p;
    }
  }
  /* 감정·분위기 낱말(웃는 아이·하트·반짝별)은 실제 사물이 있을 때 뒤로 밀어요 */
  function drawIsDeco(id) { return id === 'person' || id === 'heart' || id === 'sparkle'; }
  function computeDrawRec(ed) {
    const text = ((ed.title || '') + ' ' + (ed.body || '') + ' ' + (ed.readText || '')).replace(/\s+/g, ' ');
    const out = { combos: [], single: null, matched: [], picks: [], scene: null, guide: '' };
    if (!text.trim()) return out;
    const matched = [];
    for (let i = 0; i < DRAW_ELEMENTS.length; i++) {
      const e = DRAW_ELEMENTS[i];
      let pos = -1;
      for (let k = 0; k < e.keys.length; k++) {
        /* 조사·어미가 붙어도 낱말 줄기가 들어 있으면 찾아요 (아빠와·집에서·고양이에게·레고를·먹었다 …) */
        const p = drawKeyIndex(text, e.keys[k]);
        if (p >= 0 && (pos < 0 || p < pos)) pos = p;
      }
      if (pos >= 0) matched.push({ el: e, pos: pos });
    }
    matched.sort(function (a, b) { return a.pos - b.pos; });
    out.matched = matched.map(function (m) { return m.el; });
    if (!out.matched.length) return out;
    out.single = out.matched[0];
    const hasId = function (id) { return out.matched.some(function (e) { return e.id === id; }); };
    /* 장면 예시에 속한 요소가 2개 이상 나오면 그 장면을 추천해요 (예: 아빠와 레고 → 🧱 레고 놀이) — 사물·사람 요소에 점수를 더 줘요 */
    let best = null, bestScore = -1;
    for (let i = 0; i < DRAW_SCENES.length; i++) {
      const sc = DRAW_SCENES[i];
      let cnt = 0, w = 0, firstPos = 1e9;
      for (let k = 0; k < sc.ids.length; k++) {
        if (!hasId(sc.ids[k])) continue;
        cnt++;
        w += drawIsDeco(sc.ids[k]) ? 1 : 2;
        const m = matched.find(function (x) { return x.el.id === sc.ids[k]; });
        if (m && m.pos < firstPos) firstPos = m.pos;
      }
      if (cnt >= 2) {
        const score = w * 1000 + cnt * 100 - firstPos;
        if (score > bestScore) { bestScore = score; best = sc; }
      }
    }
    out.scene = best;
    /* 일기에 나온 실제 사물·사람 요소를 앞에 두고 최대 3개 (웃는 아이·하트·반짝별 같은 분위기 요소는 실제 요소가 있으면 빼요)
       장면이 골라지면 그 장면에 나오는 요소를 먼저 담아요 (예: 나·아빠·집·블록 → 나·아빠·블록) */
    const real = out.matched.filter(function (e) { return !drawIsDeco(e.id); });
    let pool = real.length ? real : out.matched;
    if (best) {
      const inScene = pool.filter(function (e) { return best.ids.indexOf(e.id) >= 0; });
      const others = pool.filter(function (e) { return best.ids.indexOf(e.id) < 0; });
      pool = inScene.concat(others);
    }
    out.picks = pool.slice(0, 3);
    const pickIds = out.picks.map(function (e) { return e.id; });
    if (best) {
      out.combos.push({ ids: best.ids.slice(), guide: best.guide, sceneId: best.id });
      out.guide = '일기에 나온 ' + out.picks.map(function (e) { return e.name; }).join(' · ') + ' — ' + best.guide;
    } else if (out.picks.length >= 2) {
      out.combos.push({ ids: pickIds.slice(), guide: composeDrawGuide(pickIds) });
      out.guide = out.combos[0].guide;
    } else {
      out.guide = composeDrawGuide([pickIds[0]]);
    }
    return out;
  }
  function renderDrawRec() {
    const ed = state.editor;
    if (!ed) return;
    const rec = computeDrawRec(ed);
    const parts = [];
    const isOnIds = function (ids) {
      return ed.drawIds.length === ids.length && ids.every(function (id, k) { return ed.drawIds[k] === id; });
    };
    if (rec.matched.length) {
      parts.push('<div class="dh-rectitle">✨ 일기 추천!</div>');
      const chips = [];
      /* 매칭된 요소들로 만든 장면 카드 — 누르면 바로 4단계 그림 힌트·밑그림이 붙어요 */
      if (rec.scene) {
        const on = isOnIds(rec.scene.ids);
        chips.push('<button type="button" class="dh-combo dh-rec-scene' + (on ? ' is-on' : '') + '" data-scene="' + rec.scene.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + rec.scene.emoji + ' ' + esc(rec.scene.name) + ' <span class="dh-rec-tag">(장면)</span></button>');
      }
      for (let i = 0; i < rec.picks.length; i++) {
        const e = rec.picks[i];
        const on = ed.drawIds.length === 1 && ed.drawIds[0] === e.id;
        const only = !rec.scene && rec.picks.length === 1;
        chips.push('<button type="button" class="dh-combo dh-rec-el' + (on ? ' is-on' : '') + '" data-element="' + e.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + e.emoji + ' ' + esc(e.name) + (only ? ' 그리기' : '') + '</button>');
      }
      parts.push('<div class="dh-recchips">' + chips.join('') + '</div>');
      let guide = rec.guide;
      if (rec.scene && isOnIds(rec.scene.ids)) guide = rec.scene.guide;
      for (let i = 0; i < rec.picks.length; i++) {
        if (ed.drawIds.length === 1 && ed.drawIds[0] === rec.picks[i].id) guide = composeDrawGuide([rec.picks[i].id]);
      }
      parts.push('<div class="dh-guide">' + esc(guide) + '</div>');
    }
    el.dhRec.innerHTML = parts.join('');
    el.dhRec.hidden = !parts.length;
  }
  let stepsCollapsed = false; /* 💡 4단계 그림 힌트 바 접기 상태 (새 주제·장면을 고르면 다시 펌침) */
  function applyStepDockUI() {
    const ed = state.editor;
    if (!el.stepDock) return;
    const ids = (ed && ed.drawIds) || [];
    const collapsed = stepsCollapsed && ids.length > 0;
    el.stepDock.classList.toggle('is-collapsed', collapsed);
    if (el.btnDockToggle) {
      el.btnDockToggle.textContent = collapsed ? '펼치기 ▾' : '접기 ▴';
      el.btnDockToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    }
  }
  function renderStepCards() {
    const ed = state.editor;
    if (!ed) return;
    const ids = ed.drawIds || [];
    if (el.dockEmpty) el.dockEmpty.hidden = ids.length > 0;
    if (el.stepDock) el.stepDock.classList.toggle('is-empty', ids.length === 0);
    applyStepDockUI();
    if (!ids.length || !ed.showSteps) { el.stepCards.hidden = true; el.stepCards.innerHTML = ''; return; }
    el.stepCards.hidden = false;
    if (ids.length === 1) {
      const e = drawElementById(ids[0]);
      if (!e) { el.stepCards.hidden = true; return; }
      el.stepCards.classList.remove('is-scene');
      let html = '';
      for (let k = 0; k < 4; k++) {
        const final = k === 3;
        html += '<div class="step-card' + (final ? ' is-final' : '') + '">' +
          '<span class="step-num">' + (final ? '🎉 완성!' : (k + 1) + '단계') + '</span>' +
          '<svg viewBox="0 0 100 75" role="img" aria-label="' + esc(e.name) + ' ' + (k + 1) + '단계">' + drawStepsSvg(e, k, final) + '</svg>' +
        '</div>';
      }
      el.stepCards.innerHTML = html;
      return;
    }
    el.stepCards.classList.add('is-scene');
    /* 장면: 완성 장면 + 각 요소별 4단계를 한 줄 가로 스크롤 띠로 컴팩트하게 (그림판을 가리지 않게) */
    let html = '<div class="scene-guide">' + esc(drawGuideFor(ids)) + '</div>';
    html += '<div class="scene-strip">';
    html += '<div class="step-card scene-card"><span class="step-num">🎉 장면 완성!</span>' +
      '<svg viewBox="0 0 100 75" role="img" aria-label="장면 구성 그림">' + sceneArtSvg(ids, false) + '</svg></div>';
    for (let i = 0; i < ids.length; i++) {
      const e = drawElementById(ids[i]);
      if (!e) continue;
      let cards = '';
      for (let k = 0; k < 4; k++) {
        const final = k === 3;
        cards += '<div class="step-card' + (final ? ' is-final' : '') + '">' +
          '<span class="step-num">' + (final ? '완성' : (k + 1)) + '</span>' +
          '<svg viewBox="0 0 100 75" role="img" aria-label="' + esc(e.name) + ' ' + (k + 1) + '단계">' + drawStepsSvg(e, k, final) + '</svg></div>';
      }
      html += '<div class="scene-el"><span class="scene-el-name">' + e.emoji + ' ' + esc(e.name) + '</span><div class="scene-el-cards">' + cards + '</div></div>';
    }
    html += '</div>';
    el.stepCards.innerHTML = html;
  }

  /* 그림 주제를 고르면 힌트 바가 화면에 보이도록 살짝 스크롤해 줘요 (그림 구간에서는 위 도구막대가 숨겨져 화면 맨 위가 비어 있어요) */
  function ensureStepDockVisible() {
    if (!el.stepDock) return;
    const r = el.stepDock.getBoundingClientRect();
    const topPad = 14;
    let stickyTop = topPad;
    if (!htHidden && el.handTools) {
      const t = el.handTools.getBoundingClientRect();
      if (t.height > 0) stickyTop = Math.max(topPad, t.bottom + 8);
    }
    if (r.top < stickyTop - 1 || r.bottom > window.innerHeight - 30) {
      const y = Math.max(0, window.scrollY + r.top - stickyTop - 4);
      try { window.scrollTo({ top: y, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, y); }
    }
  }
  function renderGuideLayer() {
    const ed = state.editor;
    if (!ed) return;
    const ids = (ed.drawIds || []).filter(function (id) { return !!drawElementById(id); });
    const show = ids.length > 0 && !!ed.traceGuide;
    /* SVG 요소는 .hidden 속성을 반영하지 않으므로 hidden 속성을 직접 다룹니다 */
    if (show) el.guideLayer.removeAttribute('hidden');
    else el.guideLayer.setAttribute('hidden', '');
    el.guideLayer.innerHTML = show ? sceneArtSvg(ids, true) : '';
  }
  function renderDrawHelper() {
    const ed = state.editor;
    if (!ed) return;
    const ids = (ed.drawIds || []).filter(function (id) { return !!drawElementById(id); });
    ed.drawIds = ids;
    const hasSel = ids.length > 0;
    el.btnShowSteps.classList.toggle('is-on', !!ed.showSteps);
    el.btnShowSteps.setAttribute('aria-pressed', ed.showSteps ? 'true' : 'false');
    el.btnTrace.disabled = !hasSel;
    el.btnTrace.classList.toggle('is-on', !!(hasSel && ed.traceGuide));
    el.btnTrace.setAttribute('aria-pressed', (hasSel && ed.traceGuide) ? 'true' : 'false');
    renderDrawRec();
    const q = String(ed.topicFilter || '').trim();
    const list = DRAW_ELEMENTS.filter(function (e) { return !q || e.name.indexOf(q) >= 0; });
    el.dhTopics.innerHTML = list.length ? list.map(function (e) {
      const on = ids.length === 1 && ids[0] === e.id;
      return '<button type="button" class="chip dh-chip' + (on ? ' is-on' : '') + '" data-element="' + e.id + '" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="chip-emoji" aria-hidden="true">' + e.emoji + '</span>' + esc(e.name) + '</button>';
    }).join('') : '<span class="dh-none">앗, 찾는 그림이 없어요. 다른 낱말로 찾아보세요!</span>';
    el.dhScenes.innerHTML = '<span class="dh-sublabel">🎬 장면 예시</span>' + DRAW_SCENES.map(function (s) {
      const on = ids.length === s.ids.length && s.ids.every(function (id, k) { return ids[k] === id; });
      return '<button type="button" class="chip dh-chip dh-scene-chip' + (on ? ' is-on' : '') + '" data-scene="' + s.id + '" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="chip-emoji" aria-hidden="true">' + s.emoji + '</span>' + esc(s.name) + '</button>';
    }).join('');
    renderStepCards();
    renderGuideLayer();
  }
  function setDrawSelection(ids, autoTrace) {
    const ed = state.editor;
    if (!ed) return;
    const clean = [];
    for (let i = 0; i < ids.length && clean.length < 3; i++) {
      if (drawElementById(ids[i]) && clean.indexOf(ids[i]) < 0) clean.push(ids[i]);
    }
    ed.drawIds = clean;
    if (clean.length && autoTrace) ed.traceGuide = true;
    if (!clean.length) ed.traceGuide = false;
    if (clean.length) stepsCollapsed = false; /* 새 주제·장면·추천을 고르면 힌트 바를 자동으로 펌쳐요 */
    renderDrawHelper();
    updateCanvasHint();
    markDirty();
    if (clean.length) ensureStepDockVisible();
  }

  /* ---------------- 🎤 내가 쓴 일기 읽어보기 (손글씨 → 그림 추천) ---------------- */
  function readSupported() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }
  function setupRead() {
    if (!el.btnRead) return;
    const ok = readSupported();
    el.btnRead.disabled = !ok;
    el.readUnsupported.hidden = ok;
  }
  function stopRead() {
    if (!state.read.listening) return;
    const rec = state.read.rec;
    try { if (rec && typeof rec.stop === 'function') rec.stop(); } catch (e) {}
    /* onend가 늦게 오거나 오지 않는 브라우저(삼성 인터넷 등)에서도 버튼이 바로 완료 상태로 돌아오게 */
    endReadUI();
    setTimeout(function () {
      try { if (rec && typeof rec.abort === 'function') rec.abort(); } catch (e) {}
    }, 350);
  }
  function endReadUI() {
    state.read.listening = false;
    state.read.rec = null;
    el.readStatus.hidden = true;
    el.btnRead.textContent = '🎤 내가 쓴 일기 읽어보기';
    el.btnRead.classList.remove('is-listening');
  }
  function showReadBubble() {
    const ed = state.editor;
    if (!ed) return;
    const txt = String(ed.readText || '');
    const show = !!txt.trim();
    el.readBubble.hidden = !show;
    el.readTextDiv.textContent = show ? txt : '';
  }
  /* 🎤 음성 인식 결과 안전 병합 — Android Chrome은 continuous 모드에서 e.results[i] 마다
     이전 문장까지 누적 포함한 transcript를 보내요(그걸 += 로 이어 붙이면 어절이 기하급수적으로 중복).
     · 누적 문장이면 긴 최신 문장으로 교체(startsWith), 이미 들어간 문장·조각이면 건너뜀(동일·포함 관계)
     · 앞·뒤가 겹치면(예: "오늘" + "오늘 오후에") 겹친 부분을 빼고 이어 붙임 */
  function speechNorm(s) {
    return String(s || '').replace(/\s+/g, ' ').trim();
  }
  function dedupePrefixOverlap(acc, t) {
    acc = speechNorm(acc);
    t = speechNorm(t);
    if (!t) return acc;
    if (!acc) return t;
    if (t === acc) return acc;                 /* 똑같은 문장이 또 오면 건너뜀 */
    if (t.indexOf(acc) === 0) return t;        /* Android 누적 문장 → 최신 누적으로 교체 */
    if (acc.indexOf(t) >= 0) return acc;       /* 이미 들어간 문장·포함 관계면 건너뜀 */
    const max = Math.min(acc.length, t.length);
    for (let k = max; k >= 2; k--) {
      if (acc.slice(-k) === t.slice(0, k)) return speechNorm(acc + t.slice(k));
    }
    if (t.indexOf(acc) === 0) return t;
    return acc + ' ' + t;
  }
  function mergeSpeechResults(results) {
    let finalText = '', interim = '';
    if (!results || !results.length) return { finalText: '', interim: '' };
    for (let i = 0; i < results.length; i++) {
      const r = results[i];
      const alt = r && r[0] ? r[0] : null;
      if (!alt) continue;
      const t = speechNorm(alt.transcript);
      if (!t) continue;
      if (r.isFinal) finalText = dedupePrefixOverlap(finalText, t);
      else interim = t;                        /* 안 끝난 조각은 마지막 것만 사용(누적 포함이어도 OK) */
    }
    let tail = '';
    if (interim) {
      let it = interim;
      if (finalText && it.indexOf(finalText) === 0) it = it.slice(finalText.length).trim();
      else if (finalText && (finalText.indexOf(it) >= 0 || (it && finalText.slice(-it.length) === it))) it = '';
      tail = speechNorm(it);
    }
    return { finalText: finalText, interim: tail };
  }
  function mergeSpeechWithBase(baseText, merged) {
    const base = speechNorm(baseText);
    const m = merged || { finalText: '', interim: '' };
    const spoken = speechNorm(m.finalText + (m.interim ? (m.finalText ? ' ' : '') + m.interim : ''));
    if (!spoken) return base;
    if (!base) return spoken;
    if (base === spoken || base.indexOf(spoken) >= 0) return base;  /* 이미 읽은 일기에 들어간 말이면 건너뜀 */
    if (spoken.indexOf(base) === 0) return spoken;
    return speechNorm(base + ' ' + spoken);
  }
  try { window.DiarySpeechMerge = { mergeSpeechResults: mergeSpeechResults, mergeSpeechWithBase: mergeSpeechWithBase, dedupePrefixOverlap: dedupePrefixOverlap }; } catch (e) {}

  function toggleRead() {
    const ed = state.editor;
    if (!ed) return;
    if (state.read.listening) { stopRead(); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast('이 브라우저에서는 읽어보기를 쓸 수 없어요.'); return; }
    let rec;
    try { rec = new SR(); } catch (e) { toast('읽어보기를 시작할 수 없어요.'); return; }
    rec.lang = 'ko-KR';
    rec.continuous = true;
    rec.interimResults = true;
    state.read.baseText = ed.readText || '';
    state.read.typed = '';
    state.read.rec = rec;
    state.read.listening = true;
    el.btnRead.textContent = '⏹️ 다 읽었어요';
    el.btnRead.classList.add('is-listening');
    el.readStatus.hidden = false;
    rec.onresult = function (ev) {
      /* ev.results 전체를 매번 안전하게 병합 → Android Chrome 누적 transcript 중복 0 */
      const merged = mergeSpeechResults(ev.results);
      state.read.typed = merged.finalText;
      const composed = mergeSpeechWithBase(state.read.baseText, merged).slice(0, 600);
      const cur = state.editor;
      if (cur) {
        cur.readText = composed;
        showReadBubble();
        renderDrawRec();
        markDirty();
      }
    };
    rec.onerror = function (ev) {
      const code = ev && ev.error;
      if (code === 'not-allowed' || code === 'service-not-allowed') toast('마이크 사용을 허락해 주세요.');
      else if (code === 'network') toast('인터넷이 없어 읽어보기를 쓸 수 없어요.');
      else if (code && code !== 'aborted' && code !== 'no-speech') toast('읽어보기가 잠시 멈췄어요.');
    };
    rec.onend = function () { endReadUI(); };
    try { rec.start(); }
    catch (e) { endReadUI(); toast('읽어보기를 시작할 수 없어요.'); }
  }

  /* ---------------- ✍️ 내 일기 글자 획순 연습하기 (읽어보기 결과 → 일기 글자 획순 따라쓰기) ----------------
     · 글자 뽑기: 2027-01-02부터 띄어쓰기(어절) 단위 — window.DiaryHangulStrokes.extractWords 로 낱말을 나누고 낱말 속 글자를 순서대로 연습해요
       (띄어쓰기도 같이 공부하도록 [난] [오늘] [학교에] [있다] 처럼 낱말 칩 묶음으로 보여 주고, 지금 낱말(낱말 N/M · 글자 강조)을 위에 알려 줘요)
     · 2027-01-02 v33: 한 낱말(어절)의 모든 글자를 한 연습장 화면에 나란히 보여 줘요 — 오늘=[오][늘], 학교에=[학][교][에] · 4글자는 2×2 · 5글자 이상은 3칸씩 여러 줄
       (지금 글자 칸은 노란 획+번호 · 마친 칸은 진한 먹색+초록 체크 · 아직 칸은 연한 회색 획 · 낱말을 다 쓰면 '🎉 ‘오늘’ 완성!' 후 다음 낱말 →)
     · 획 좌표: window.DiaryHangulStrokes.strokesFor(글자) → 0~1000 정사각형 상자 안 획 배열
     · 판정: window.DiaryHangulStrokes.validateStroke (실제 경로를 따라 그어야 통과, 콕 찍기는 거부)
     · 펜+손 / 펜만 모드 동일: palmBlocks(ev) 로 펜만 모드에선 손가락·손바닥 터치를 무시해요 */
  const SC_SIZE = 1000;
  const STROKE_INK = '#1E3A8A';      /* 지금 긋는 선: 진한 파랑 잉크 */
  const STROKE_GHOST_MS = 650;        /* 실패한 선이 부드럽게 사라지는 시간 */
  const strokeState = {
    open: false, chars: [], done: [], words: [], idx: 0, strokeIdx: 0,
    ink: null, drawing: false, pointerId: null, demo: null,
    penSeen: false, ghost: null
  };

  function strokeEngineOk() {
    return !!(window.DiaryHangulStrokes && window.DiaryHangulStrokes.strokesFor);
  }

  function setStrokeMsg(text, tone) {
    if (!el.strokeMsg) return;
    el.strokeMsg.textContent = text || '';
    el.strokeMsg.classList.toggle('is-good', tone === 'good');
    el.strokeMsg.classList.toggle('is-bad', tone === 'bad');
  }

  function showStrokeInput(show) {
    if (!el.strokeInputRow) return;
    el.strokeInputRow.hidden = !show;
    if (show) {
      el.strokeInput.value = '';
      setTimeout(function () { try { el.strokeInput.focus(); } catch (e) {} }, 60);
    }
  }

  function openStrokePractice(text) {
    if (!strokeEngineOk()) { toast('획순 연습을 불러오지 못했어요.'); return; }
    stopRead();
    stopStrokeDemo();
    stopStrokeGhost();
    strokeState.open = true;
    strokeState.ink = null; strokeState.drawing = false; strokeState.pointerId = null;
    strokeState.penSeen = false;   /* S펜이 먼저 나타나면(호버 포함) 그때부터 손바닥 터치만 무시해요 */
    strokeState.chars = []; strokeState.done = []; strokeState.words = []; strokeState.idx = 0; strokeState.strokeIdx = 0;
    el.strokeModal.hidden = false;
    el.strokeDone.hidden = true;
    el.strokeChips.innerHTML = '';
    renderStrokeWordNow();
    el.strokeSub.textContent = '일기에 쓴 글자를 획순대로 따라 써 보세요!';
    refreshStrokeSoundBtn();
    strokeBgmPlay();   /* 연습하러 들어오면 실로폰 노래가 반갑게 시작해요 (닫으면 자동 정지) */
    const t = String(text || '').trim();
    if (!t) {
      /* 읽은 일기가 없을 때: 직접 낱말을 입력해 연습 */
      showStrokeInput(true);
      setStrokeMsg('연습할 낱말을 적어 주세요! 예: 오후에 21층', '');
      renderStrokeCanvas();
      return;
    }
    showStrokeInput(false);
    startStrokeText(t);
  }

  function startStrokeText(text) {
    const D = window.DiaryHangulStrokes;
    if (!D) return;
    /* 2027-01-02: 띄어쓰기(어절) 단위로 낱말을 나눠 [난] [오늘] [학교에] [있다] 처럼 묶어요 */
    const words = (typeof D.extractWords === 'function') ? D.extractWords(text) : [];
    const list = [], wordList = [];
    for (let w = 0; w < words.length; w++) {
      const wd = words[w], from = list.length;
      for (let j = 0; j < wd.chars.length; j++) {
        const d = D.strokesFor(wd.chars[j]);
        if (d && d.strokes && d.strokes.length) list.push({ ch: wd.chars[j], data: d, wi: wordList.length, wj: j, word: wd.word });
      }
      if (list.length > from) wordList.push({ word: wd.word, from: from, to: list.length });
    }
    if (!list.length) { toast('한글이나 숫자를 넣어 주세요!'); return; }
    showStrokeInput(false);
    stopStrokeDemo();
    stopStrokeGhost();
    clearNextWordGlow();
    strokeState.chars = list;
    strokeState.done = list.map(function () { return false; });
    strokeState.words = wordList;
    strokeState.idx = 0; strokeState.strokeIdx = 0;
    strokeState.ink = null; strokeState.drawing = false; strokeState.pointerId = null;
    el.strokeDone.hidden = true;
    el.strokeSub.textContent = '일기 낱말 ' + wordList.length + '개 · ' + list.length + '글자 (띄어쓰기 순서대로!)';
    renderStrokeChips();
    setStrokeMsg('노란 획을 따라 손가락으로 그어 보세요!', '');
    renderStrokeCanvas();
  }

  function closeStrokePractice() {
    stopStrokeDemo();
    stopStrokeGhost();
    clearNextWordGlow();
    strokeBgmPause();   /* 모달을 닫으면 실로폰 노래도 바로 멈춰요 */
    strokeState.open = false;
    strokeState.drawing = false; strokeState.pointerId = null; strokeState.ink = null;
    if (el.strokeModal) el.strokeModal.hidden = true;
    if (el.strokeDone) el.strokeDone.hidden = true;
    if (el.strokeInputRow) el.strokeInputRow.hidden = true;
  }

  function strokeChipHtml(i) {
    const c = strokeState.chars[i];
    const isCur = i === strokeState.idx;
    const cls = 'stroke-chip' + (strokeState.done[i] ? ' is-done' : '') + (isCur ? ' is-current' : '');
    return '<button type="button" class="' + cls + '" data-chi="' + i + '" aria-pressed="' + (isCur ? 'true' : 'false') + '" aria-label="' + esc(c.ch) + (strokeState.done[i] ? ' 완료' : '') + '">' +
      (strokeState.done[i] ? '<span class="chip-check" aria-hidden="true">✅</span>' : '') + esc(c.ch) + '</button>';
  }

  function strokeWordDone(wd) {
    if (!wd || wd.to <= wd.from) return false;
    for (let i = wd.from; i < wd.to; i++) if (!strokeState.done[i]) return false;
    return true;
  }

  /* 2027-01-02: 한 낱말(어절)의 모든 글자를 한 연습장 화면에 나란히 보여 줘요 — 오늘=[오][늘], 학교에=[학][교][에]
     · 3글자까지는 한 줄, 4글자는 2×2, 5글자 이상은 한 줄 3칸씩 여러 줄로 줄바꿈해요(390px 폰에서도 넘침 없음)
     · 지금 글자 칸은 노란 획+번호로 반짝이고, 마친 글자 칸은 진한 먹색+초록 체크, 아직 안 쓴 칸은 연한 회색 획이에요 */
  function strokeWordIndexAt(i) {
    const it = strokeState.chars[i];
    return (it && it.wi !== undefined && it.wi !== null) ? it.wi : -1;
  }
  function strokeCurrentWord() {
    const words = strokeState.words || [];
    const wi = strokeWordIndexAt(strokeState.idx);
    if (wi < 0 || !words[wi]) return null;
    return { wi: wi, wd: words[wi] };
  }
  function strokeLayout() {
    const words = strokeState.words || [];
    const it = strokeState.chars[strokeState.idx];
    if (!it || !words.length) return { cols: 1, rows: 1, n: 1, from: 0, to: 1, wordIdx: -1, k: 0, col: 0, row: 0 };
    const wi = (it.wi !== undefined && it.wi !== null) ? it.wi : 0;
    const wd = words[wi];
    if (!wd) return { cols: 1, rows: 1, n: 1, from: 0, to: 1, wordIdx: -1, k: 0, col: 0, row: 0 };
    const n = Math.max(1, wd.to - wd.from);
    let cols, rows;
    if (n <= 3) { cols = n; rows = 1; }
    else if (n === 4) { cols = 2; rows = 2; }
    else { cols = 3; rows = Math.ceil(n / 3); }
    const k = Math.max(0, Math.min(n - 1, strokeState.idx - wd.from));
    return { cols: cols, rows: rows, n: n, from: wd.from, to: wd.to, wordIdx: wi, k: k, col: k % cols, row: Math.floor(k / cols) };
  }
  function clearNextWordGlow() {
    if (el.btnStrokeNext) el.btnStrokeNext.classList.remove('is-next-glow');
  }

  function renderStrokeChips() {
    const box = el.strokeChips;
    if (!box) return;
    const words = strokeState.words || [];
    if (!strokeState.chars.length) { box.innerHTML = ''; renderStrokeWordNow(); return; }
    let h = '';
    if (words.length) {
      h += '<div class="stroke-words">';
      for (let w = 0; w < words.length; w++) {
        const wd = words[w];
        const curW = strokeState.idx >= wd.from && strokeState.idx < wd.to;
        const doneW = strokeWordDone(wd);
        if (w) h += '<span class="stroke-space" aria-hidden="true">␣</span>';
        h += '<span class="stroke-word' + (curW ? ' is-current-word' : '') + (doneW ? ' is-done-word' : '') + '" data-wi="' + w + '" aria-label="낱말 ' + esc(wd.word) + '">';
        for (let i = wd.from; i < wd.to; i++) h += strokeChipHtml(i);
        h += '</span>';
      }
      h += '</div>';
    } else {
      for (let i = 0; i < strokeState.chars.length; i++) h += strokeChipHtml(i);
    }
    box.innerHTML = h;
    renderStrokeWordNow();
    const cur = box.querySelector('.is-current');
    if (cur && cur.getBoundingClientRect && box.getBoundingClientRect) {
      const br = box.getBoundingClientRect(), cr = cur.getBoundingClientRect();
      if (cr.left < br.left + 8 || cr.right > br.right - 8) {
        box.scrollLeft += (cr.left + cr.width / 2) - (br.left + br.width / 2);
      }
    }
  }

  /* 지금 연습하는 낱말 안내 — 예: 낱말 3/4 · ‘학교에’ · 학 교 [에] (지금 글자에 불이 켜져요) */
  function renderStrokeWordNow() {
    const box = el.strokeWordNow;
    if (!box) return;
    const words = strokeState.words || [];
    const it = strokeState.chars[strokeState.idx];
    if (!words.length || !it) { box.hidden = true; box.innerHTML = ''; return; }
    const wi = (it.wi !== undefined) ? it.wi : 0;
    const wd = words[wi] || words[0];
    let h = '<span class="swn-count">낱말 <b>' + (wi + 1) + '</b>/' + words.length + '</span>';
    h += '<span class="swn-word">‘' + esc(wd.word) + '’</span>';
    h += '<span class="swn-syls" aria-hidden="true">';
    for (let i = wd.from; i < wd.to; i++) {
      const c = strokeState.chars[i];
      h += '<span class="swn-syl' + (i === strokeState.idx ? ' is-on' : '') + (strokeState.done[i] ? ' is-done' : '') + '">' + esc(c.ch) + '</span>';
    }
    h += '</span>';
    box.innerHTML = h;
    box.hidden = false;
  }

  function nextStrokeIndex(from) {
    for (let i = from; i < strokeState.chars.length; i++) if (!strokeState.done[i]) return i;
    for (let i = 0; i < strokeState.chars.length; i++) if (!strokeState.done[i]) return i;
    return -1;
  }

  function gotoStrokeChar(i) {
    if (!strokeState.chars.length || i < 0 || i >= strokeState.chars.length) return;
    stopStrokeDemo();
    stopStrokeGhost();
    clearNextWordGlow();
    strokeState.idx = i; strokeState.strokeIdx = 0;
    strokeState.ink = null; strokeState.drawing = false; strokeState.pointerId = null;
    const it = strokeState.chars[i];
    const where = (strokeState.words && strokeState.words.length && it.word) ? (' · 낱말 ‘' + it.word + '’ ' + (it.wj + 1) + '번째 글자') : '';
    setStrokeMsg('「' + it.ch + '」 ' + it.data.strokes.length + '획' + where + ' · 노란 획을 따라 그어 보세요!', '');
    renderStrokeChips();
    renderStrokeCanvas();
  }

  /* 낱말(어절) 단위 이동 — ← 이전 낱말 · 다음 낱말 → */
  function gotoStrokeWord(wi) {
    const words = strokeState.words || [];
    if (!strokeState.chars.length || !words.length) return;
    if (wi < 0 || wi >= words.length) return;
    const wd = words[wi];
    if (!wd || wd.from >= strokeState.chars.length) return;
    stopStrokeDemo();
    stopStrokeGhost();
    clearNextWordGlow();
    strokeState.idx = wd.from; strokeState.strokeIdx = 0;
    strokeState.ink = null; strokeState.drawing = false; strokeState.pointerId = null;
    const it = strokeState.chars[strokeState.idx];
    setStrokeMsg('낱말 ‘' + wd.word + '’ · 「' + it.ch + '」 ' + it.data.strokes.length + '획부터 차례대로 써 보세요!', '');
    renderStrokeChips();
    renderStrokeCanvas();
  }

  /* ↺ 다시 쓰기 — 지금 낱말(어절)을 처음부터 다시 */
  function redoStrokeChar() {
    if (!strokeState.chars.length) return;
    stopStrokeDemo();
    stopStrokeGhost();
    clearNextWordGlow();
    strokeState.ink = null; strokeState.drawing = false; strokeState.pointerId = null;
    const cur = strokeCurrentWord();
    if (cur) {
      const wd = cur.wd;
      for (let i = wd.from; i < wd.to; i++) strokeState.done[i] = false;
      strokeState.idx = wd.from; strokeState.strokeIdx = 0;
      el.strokeDone.hidden = true;
      setStrokeMsg('낱말 ‘' + wd.word + '’을 처음부터 다시 써 볼까요? 노란 획을 따라 그어 보세요!', '');
    } else {
      strokeState.strokeIdx = 0;
      if (strokeState.done[strokeState.idx]) strokeState.done[strokeState.idx] = false;
      el.strokeDone.hidden = true;
      setStrokeMsg('처음부터 다시 써 볼까요? 노란 획을 따라 그어 보세요!', '');
    }
    renderStrokeChips();
    renderStrokeCanvas();
  }

  function restartStrokePractice() {
    if (!strokeState.chars.length) return;
    stopStrokeDemo();
    stopStrokeGhost();
    clearNextWordGlow();
    strokeState.done = strokeState.chars.map(function () { return false; });
    strokeState.idx = 0; strokeState.strokeIdx = 0;
    strokeState.ink = null; strokeState.drawing = false; strokeState.pointerId = null;
    el.strokeDone.hidden = true;
    renderStrokeChips();
    setStrokeMsg('처음부터 다시! 노란 획을 따라 그어 보세요!', '');
    renderStrokeCanvas();
  }

  function showStrokeCelebration() {
    const emo = ['⭐', '✨', '🌟', '⭐', '✨', '🌟', '⭐', '✨'];
    let h = '';
    for (let i = 0; i < emo.length; i++) {
      const left = 6 + ((i * 12.5) % 86);
      const top = 6 + ((i * 37) % 64);
      h += '<span class="stroke-star" style="left:' + left + '%;top:' + top + '%;animation-delay:' + (i * 0.12).toFixed(2) + 's">' + emo[i] + '</span>';
    }
    el.strokeStars.innerHTML = h;
    el.strokeDoneTitle.textContent = (strokeState.words && strokeState.words.length)
      ? ('🎉 축하해요! 낱말 ' + strokeState.words.length + '개, 글자 ' + strokeState.chars.length + '개를 모두 다 썼어요!')
      : ('🎉 축하해요! 일기 글자 ' + strokeState.chars.length + '개를 모두 다 썼어요!');
    el.strokeDoneSub.textContent = '획순이 아주 멋져요! ⭐';
    el.strokeDone.hidden = false;
  }

  /* ----- 연습장 캔버스 그리기 (2027-01-02: 한 낱말의 모든 글자 칸을 한 화면에) ----- */
  function strokeRoundRect(x, rx, ry, rw, rh, r) {
    x.beginPath();
    x.moveTo(rx + r, ry);
    x.arcTo(rx + rw, ry, rx + rw, ry + rh, r);
    x.arcTo(rx + rw, ry + rh, rx, ry + rh, r);
    x.arcTo(rx, ry + rh, rx, ry, r);
    x.arcTo(rx, ry, rx + rw, ry, r);
    x.closePath();
  }
  function strokeCellPaper(x, bg) {
    x.fillStyle = bg || '#FFFDF7';
    x.fillRect(0, 0, SC_SIZE, SC_SIZE);
    x.save();
    /* 십자 보조선 (가운데 세로·가로, 아주 연하게) */
    x.strokeStyle = '#E3D7C2'; x.lineWidth = 5; x.setLineDash([18, 18]);
    x.beginPath();
    x.moveTo(500, 0); x.lineTo(500, SC_SIZE);
    x.moveTo(0, 500); x.lineTo(SC_SIZE, 500);
    x.stroke();
    x.restore();
  }
  /* 칸이 작을수록 획·번호를 조금 더 굵게 그려서 폰 화면에서도 또렷하게 보여요 */
  function strokeCellScale(L) {
    const c = (L && L.cols) || 1;
    return c <= 1 ? 1 : (c === 2 ? 1.5 : 2.0);
  }

  function drawStrokeShape(x, pts, width, color, dash) {
    if (!pts || !pts.length) return;
    x.save();
    x.lineCap = 'round'; x.lineJoin = 'round';
    x.lineWidth = width; x.strokeStyle = color; x.fillStyle = color;
    if (dash) x.setLineDash(dash);
    if (pts.length === 1) {
      x.beginPath(); x.arc(pts[0][0], pts[0][1], width / 2, 0, Math.PI * 2); x.fill();
    } else {
      x.beginPath();
      x.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
      x.stroke();
    }
    x.restore();
  }

  /* 획 번호 동그라미는 캔버스에 그려요 — 별도 DOM·터치 영역이 없어 터치를 절대 가로채지 않아요(pointer-events 없음과 같음).
     크기는 칸 수에 맞춰 키우고, 획 시작점에서 진행 반대·횃 위쪽으로 살짝 비켜 놓아 획을 가리지 않아요 */
  function strokeBadgePos(stroke, cols) {
    const c = cols || 1;
    const r = 30 * c, B = r + 14;
    const p0 = stroke[0];
    let q = stroke[stroke.length - 1] || p0;
    for (let i = 1; i < stroke.length; i++) {
      if (Math.hypot(stroke[i][0] - p0[0], stroke[i][1] - p0[1]) >= 70) { q = stroke[i]; break; }
    }
    let dx = q[0] - p0[0], dy = q[1] - p0[1];
    const L = Math.hypot(dx, dy) || 1;
    dx /= L; dy /= L;
    const back = 44 * c, side = 40 * c;
    const cands = [
      [p0[0] - dx * back + dy * side, p0[1] - dy * back - dx * side],
      [p0[0] - dx * back - dy * side, p0[1] - dy * back + dx * side],
      [p0[0] + dy * side, p0[1] - dx * side],
      [p0[0] - dy * side, p0[1] + dx * side]
    ];
    let best = null;
    for (let i = 0; i < cands.length; i++) {
      const cand = cands[i];
      if (cand[0] < B || cand[0] > SC_SIZE - B || cand[1] < B || cand[1] > SC_SIZE - B) continue;
      if (!best || cand[1] < best[1] - 1) best = cand;   /* 화면 위쪽에 놓인 후보 우선 */
    }
    if (best) return best;
    return [Math.max(B, Math.min(SC_SIZE - B, p0[0])), Math.max(B, Math.min(SC_SIZE - B, p0[1]))];
  }
  function drawStrokeBadge(x, px, py, num, cols) {
    const c = cols || 1;
    const r = 30 * c;
    x.save();
    x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2);
    x.fillStyle = '#D9482B'; x.fill();
    x.lineWidth = 6 * (c <= 1 ? 1 : (c === 2 ? 1.3 : 1.6)); x.strokeStyle = '#FFFDF7'; x.stroke();
    x.fillStyle = '#FFFDF7';
    const fs = (String(num).length > 1 ? 30 : 36) * c;
    x.font = '400 ' + fs + 'px JuaDiary, "Malgun Gothic", "Noto Sans KR", sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(String(num), px, py + 2 * c);
    x.restore();
  }
  /* 마친 글자 칸의 작은 초록 체크 */
  function drawStrokeCheck(x, cols) {
    const c = cols || 1;
    const r = 70 * (c <= 1 ? 1 : (c === 2 ? 1.35 : 1.7));
    const cx = SC_SIZE - r - 34, cy = r + 34;
    x.save();
    x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2);
    x.fillStyle = '#1FB45A'; x.fill();
    x.lineWidth = Math.max(6, r * 0.09); x.strokeStyle = '#FFFDF7'; x.stroke();
    x.strokeStyle = '#FFFFFF'; x.lineWidth = Math.round(r * 0.2); x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(cx - r * 0.42, cy + r * 0.02);
    x.lineTo(cx - r * 0.1, cy + r * 0.34);
    x.lineTo(cx + r * 0.44, cy - r * 0.3);
    x.stroke();
    x.restore();
  }
  /* 칸 테두리 — 지금 칸=주황 반짝 테두리 · 마친 칸=초록 테두리 · 아직 칸=연한 베이지 테두리 */
  function strokeCellFrame(x, ox, oy, state, L) {
    const c = (L && L.cols) || 1;
    const w = c <= 1 ? 10 : (c === 2 ? 16 : 22);
    const inset = w / 2 + 2;
    x.save();
    strokeRoundRect(x, ox + inset, oy + inset, SC_SIZE - inset * 2, SC_SIZE - inset * 2, 46);
    if (state === 'active') {
      x.strokeStyle = 'rgba(230,126,31,.28)';
      x.lineWidth = w * 2.4;
      x.stroke();
      strokeRoundRect(x, ox + inset, oy + inset, SC_SIZE - inset * 2, SC_SIZE - inset * 2, 46);
      x.strokeStyle = '#E67E1F'; x.lineWidth = w; x.stroke();
    } else if (state === 'done') {
      x.strokeStyle = '#7DBB69'; x.lineWidth = w * 0.9; x.stroke();
    } else {
      x.strokeStyle = '#E6D9C2'; x.lineWidth = Math.max(5, w * 0.6); x.stroke();
    }
    x.restore();
  }

  /* 칸 하나 그리기 — state: 'active' | 'done' | 'upcoming' (좌표는 칸 안 0~1000) */
  function strokeCellRender(x, gi, item, L, state, demoFrame) {
    const c = L.cols || 1;
    const s = strokeCellScale(L);
    const strokes = item.data.strokes;
    if (state === 'done') {
      strokeCellPaper(x, '#F4FBF5');
      for (let i = 0; i < strokes.length; i++) drawStrokeShape(x, strokes[i], 46 * s, '#3A2F25', null);
      if (strokeState.done[gi]) drawStrokeCheck(x, c);
      return;
    }
    if (state === 'upcoming') {
      strokeCellPaper(x, '#FFFDF7');
      for (let i = 0; i < strokes.length; i++) drawStrokeShape(x, strokes[i], 46 * s, '#E7DDCB', null);
      return;
    }
    /* 지금 쓰는 칸 */
    strokeCellPaper(x, '#FFFDF7');
    if (demoFrame) {
      for (let i = 0; i < strokes.length; i++) drawStrokeShape(x, strokes[i], 46 * s, '#E7DDCB', null);
      const demo = demoFrame.demo, t = demoFrame.t;
      let total = 0;
      for (let i = 0; i < demo.list.length; i++) total += demo.list[i].length;
      let remain = t * total;
      for (let k = 0; k < demo.list.length && remain > 0; k++) {
        const st = demo.list[k];
        const take = Math.min(st.length, Math.ceil(remain) + 1);
        drawStrokeShape(x, st.slice(0, take), 46 * s, '#3D9BE9', null);
        if (remain < st.length) {
          const tip = st[Math.max(0, take - 1)];
          x.beginPath(); x.arc(tip[0], tip[1], 36 * Math.min(2, c), 0, Math.PI * 2);
          x.fillStyle = '#E67E1F'; x.fill();
          x.lineWidth = 8 * s; x.strokeStyle = '#FFFDF7'; x.stroke();
        }
        remain -= st.length;
      }
      return;
    }
    const cur = strokeState.strokeIdx;
    /* 아직 안 쓴 획: 아주 연한 회색 (한자 획순처럼) */
    for (let i = cur + 1; i < strokes.length; i++) drawStrokeShape(x, strokes[i], 46 * s, '#E7DDCB', null);
    /* 완료한 획: 진한 먹색 */
    for (let i = 0; i < Math.min(cur, strokes.length); i++) drawStrokeShape(x, strokes[i], 46 * s, '#3A2F25', null);
    /* 지금 칠 획: 또렷한 노란 획 + 살짝 비켜 놓은 작은 번호 동그라미 */
    if (cur < strokes.length) {
      drawStrokeShape(x, strokes[cur], 56 * s, 'rgba(245,185,66,.38)', null);
      drawStrokeShape(x, strokes[cur], 46 * s, '#F2B538', null);
      const bp = strokeBadgePos(strokes[cur], c);
      drawStrokeBadge(x, bp[0], bp[1], cur + 1, c);
    }
    /* 아직 통과 못 한 뒤라면 빨간 점선 길잡이를 획 위에 보여 줘요 */
    const gh0 = strokeState.ghost;
    const ghostLive0 = !!(gh0 && gh0.pts && gh0.pts.length && gh0.idx === gi && gh0.strokeIdx === strokeState.strokeIdx);
    if (cur < strokes.length && ghostLive0 && !strokeState.drawing) {
      drawStrokeShape(x, strokes[cur], 18 * s, 'rgba(217,72,43,.88)', [24 * s, 18 * s]);
    }
    /* 손가락·S펜으로 지금 긋고 있는 선: 진한 파랑 잉크가 실시간으로 따라와요 */
    const ink = strokeState.ink;
    if (ink && ink.length) strokeInkLine(x, ink, 40 * s, STROKE_INK, 'rgba(30,58,138,.35)');
    /* 방금 아쉬워서 통과 못 한 선: 잠깐 빨간 선으로 보였다가 부드럽게 사라져요 */
    const gh = strokeState.ghost;
    if (gh && gh.pts && gh.pts.length && gh.idx === gi && gh.strokeIdx === strokeState.strokeIdx) {
      const now = (window.performance && performance.now) ? performance.now() : Date.now();
      const t = Math.max(0, Math.min(1, (now - gh.t0) / STROKE_GHOST_MS));
      const a = Math.sqrt(Math.max(0, 1 - t)) * 0.9;
      if (a > 0.01) strokeInkLine(x, gh.pts, 38 * s, 'rgba(194,74,58,' + a.toFixed(3) + ')', 0);
    }
  }

  /* 연습장 판 전체(지금 낱말의 모든 글자 칸) 그리기. demoFrame 이 있으면 지금 칸에 시범 애니메이션 */
  function paintStrokeBoard(demoFrame) {
    const c = el.strokeCanvas;
    if (!c) return;
    const L = strokeLayout();
    const W = L.cols * SC_SIZE, H = L.rows * SC_SIZE;
    if (c.width !== W) c.width = W;
    if (c.height !== H) c.height = H;
    const wrap = c.parentElement;
    if (wrap) {
      wrap.style.aspectRatio = L.cols + ' / ' + L.rows;
      const maxByCols = L.cols <= 1 ? 430 : (L.cols === 2 ? 640 : 700);
      const vhCap = Math.max(220, ((typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : 844) - 282);
      const maxByHeight = vhCap * L.cols / L.rows;
      wrap.style.maxWidth = Math.round(Math.max(240, Math.min(maxByCols, maxByHeight))) + 'px';
    }
    const x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, W, H);
    x.fillStyle = '#FFFDF7'; x.fillRect(0, 0, W, H);
    if (!strokeState.chars.length || L.wordIdx < 0) return;
    for (let k = 0; k < L.n; k++) {
      const gi = L.from + k;
      const item = strokeState.chars[gi];
      if (!item) continue;
      const ox = (k % L.cols) * SC_SIZE, oy = Math.floor(k / L.cols) * SC_SIZE;
      const isActive = gi === strokeState.idx;
      const strokesLen = (item.data && item.data.strokes ? item.data.strokes.length : 0);
      /* 마지막 획까지 다 쓴 칸(낱말 완성 포함)은 초록 테두리+체크로 마무리 */
      const finished = isActive && strokeState.done[gi] && strokeState.strokeIdx >= strokesLen;
      const state = (isActive && !finished) ? 'active' : (strokeState.done[gi] ? 'done' : 'upcoming');
      x.save();
      x.beginPath(); x.rect(ox, oy, SC_SIZE, SC_SIZE); x.clip();
      x.translate(ox, oy);
      strokeCellRender(x, gi, item, L, state, (isActive && state === 'active') ? demoFrame : null);
      x.restore();
      strokeCellFrame(x, ox, oy, state, L);
    }
  }

  function renderStrokeCanvas() { paintStrokeBoard(null); }

  /* 부드러운 곡선 잉크 선 (점이 1개면 동그란 점) */
  function strokeInkLine(x, pts, width, color, glow) {
    if (!pts || !pts.length) return;
    x.save();
    x.lineCap = 'round'; x.lineJoin = 'round';
    x.lineWidth = width; x.strokeStyle = color; x.fillStyle = color;
    if (glow) { x.shadowColor = glow; x.shadowBlur = 12; }
    if (pts.length === 1) {
      x.beginPath(); x.arc(pts[0].x, pts[0].y, width / 2, 0, Math.PI * 2); x.fill();
    } else {
      x.beginPath();
      x.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
        x.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      const L = pts[pts.length - 1];
      x.lineTo(L.x, L.y);
      x.stroke();
    }
    x.restore();
  }

  function stopStrokeDemo() {
    if (!strokeState.demo) return;
    const d = strokeState.demo;
    strokeState.demo = null;
    if (d.raf) cancelAnimationFrame(d.raf);
  }

  function drawStrokeDemoFrame(demo, t) { paintStrokeBoard({ demo: demo, t: t }); }

  function playStrokeDemo() {
    if (!strokeState.open) return;
    const item = strokeState.chars[strokeState.idx];
    if (!item) return;
    stopStrokeDemo();
    const strokes = item.data.strokes;
    const startAt = strokeState.strokeIdx < strokes.length ? strokeState.strokeIdx : 0;
    const list = strokes.slice(startAt);
    if (!list.length) return;
    let totalPts = 0;
    for (let i = 0; i < list.length; i++) totalPts += list[i].length;
    const dur = Math.max(900, Math.min(6000, totalPts * 26));
    const demo = { raf: 0, t0: (window.performance && performance.now ? performance.now() : Date.now()), dur: dur, list: list };
    strokeState.demo = demo;
    strokeState.ink = null; strokeState.drawing = false; strokeState.pointerId = null;
    setStrokeMsg('👀 시범을 잘 보세요! 획순대로 써요.', '');
    function frame(now) {
      if (strokeState.demo !== demo || !strokeState.open) return;
      const t = Math.min(1, (now - demo.t0) / demo.dur);
      drawStrokeDemoFrame(demo, t);
      if (t < 1) {
        demo.raf = requestAnimationFrame(frame);
      } else {
        strokeState.demo = null;
        renderStrokeCanvas();
        setStrokeMsg('이제 따라 써 볼까요? 노란 획을 따라 그어 보세요!', '');
      }
    }
    demo.raf = requestAnimationFrame(frame);
  }

  /* ---------------- 🎵 획순 연습장 전용 실로폰 소리 (Web Audio 합성 · 목소리 없음 · 오프라인) ---------------- */
  const STROKE_BGM_KEY = 'diary_stroke_bgm';
  const STROKE_BGM_VOL = 0.28;
  let strokeAudioCtx = null;
  /* 도·레·미·파·솔·라·시·도 (C5~C6) — 획 번호가 올라갈수록 음이 계단처럼 올라가요 */
  const XYLO_SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
  function strokeBgmOn() {
    try { return localStorage.getItem(STROKE_BGM_KEY) !== '0'; } catch (e) { return true; }
  }
  function strokeAudioCtxGet() {
    if (!strokeBgmOn()) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      if (!strokeAudioCtx) strokeAudioCtx = new AC();
      if (strokeAudioCtx.state === 'suspended' && strokeAudioCtx.resume) strokeAudioCtx.resume();
      return strokeAudioCtx;
    } catch (e) { return null; }
  }
  /* 실로폰 한 음: 맑은 기본음 + 짧은 배음 두 개(2.76배·5.4배)가 번쩍하고 사라져요 */
  function xyloNote(ctx, freq, t0, dur, vol) {
    try {
      const parts = [[1, 1], [2.76, 0.26], [5.4, 0.09]];
      for (let i = 0; i < parts.length; i++) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq * parts[i][0], t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0003, vol * parts[i][1]), t0 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * (i === 0 ? 1 : 0.45));
        o.connect(g); g.connect(ctx.destination);
        o.start(t0); o.stop(t0 + dur + 0.04);
      }
    } catch (e) {}
  }
  /* 한 획 통과: 딩동♪ — 획 번호가 올라갈수록 도→레→미→파… 높은 음 */
  function playStrokePassSound(n) {
    const ctx = strokeAudioCtxGet();
    if (!ctx) return;
    try {
      const k = Math.max(0, Math.min(1, (Number(n) || 1) - 1));
      const i = ((Number(n) || 1) - 1) % XYLO_SCALE.length;
      const t = (ctx.currentTime || 0) + 0.01;
      const f = XYLO_SCALE[i] * (Number(n) > 8 ? 1 : 1);
      xyloNote(ctx, f, t, 0.26, 0.24);
      xyloNote(ctx, f * 1.5, t + 0.10, 0.30, 0.2);   /* 딩-동(완전5도 위) */
    } catch (e) {}
  }
  /* 글자 하나 완성: 따라라란~! 경쾌한 아르페지오 */
  function playCharDoneSound() {
    const ctx = strokeAudioCtxGet();
    if (!ctx) return;
    try {
      const t = (ctx.currentTime || 0) + 0.01;
      const seq = [523.25, 659.25, 783.99, 1046.5];
      for (let i = 0; i < seq.length; i++) xyloNote(ctx, seq[i], t + i * 0.085, i === seq.length - 1 ? 0.5 : 0.24, 0.24);
      xyloNote(ctx, 1318.5, t + 0.34, 0.5, 0.16);
    } catch (e) {}
  }
  /* 콕 찍기·짧은 선: 부드러운 통~ */
  function playStrokeThudSound() {
    const ctx = strokeAudioCtxGet();
    if (!ctx) return;
    try {
      const t = (ctx.currentTime || 0) + 0.01;
      xyloNote(ctx, 196.0, t, 0.30, 0.22);
      xyloNote(ctx, 146.83, t + 0.06, 0.36, 0.18);
    } catch (e) {}
  }
  /* 모든 글자 완주: 신나는 팡파레 */
  function playStrokeFanfareSound() {
    const ctx = strokeAudioCtxGet();
    if (!ctx) return;
    try {
      const t = (ctx.currentTime || 0) + 0.01;
      const run = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      for (let i = 0; i < run.length; i++) xyloNote(ctx, run[i], t + i * 0.085, 0.22, 0.23);
      const t2 = t + run.length * 0.085 + 0.02;
      const chord = [1046.5, 1318.5, 1568.0, 2093.0];
      for (let j = 0; j < chord.length; j++) xyloNote(ctx, chord[j], t2 + j * 0.03, 0.7, 0.19);
      xyloNote(ctx, 2093.0, t2 + 0.22, 0.5, 0.15);
    } catch (e) {}
  }
  function refreshStrokeSoundBtn() {
    if (!el.btnStrokeSound) return;
    const on = strokeBgmOn();
    el.btnStrokeSound.textContent = on ? '🔊' : '🔇';
    el.btnStrokeSound.setAttribute('aria-pressed', on ? 'true' : 'false');
    el.btnStrokeSound.classList.toggle('is-off', !on);
  }
  function strokeBgmPause() {
    const a = el.strokeBgm;
    if (!a) return;
    try { if (!a.paused) a.pause(); } catch (e) {}
  }
  function strokeBgmPlay() {
    const a = el.strokeBgm;
    if (!a) return;
    if (!strokeState.open || !strokeBgmOn()) { strokeBgmPause(); return; }
    try { a.volume = STROKE_BGM_VOL; } catch (e) {}
    if (!a.paused) return;
    try {
      const pr = a.play();
      if (pr && pr.catch) pr.catch(function () {});   /* 자동 재생이 막히면 연습장 첫 터치 때 다시 시도해요 */
    } catch (e) {}
  }
  function toggleStrokeSound() {
    let next = true;
    try {
      next = !strokeBgmOn();
      localStorage.setItem(STROKE_BGM_KEY, next ? '1' : '0');
    } catch (e) {}
    refreshStrokeSoundBtn();
    if (next) { strokeBgmPlay(); playStrokePassSound(1); }
    else strokeBgmPause();
  }

  /* ------- 연습장 캔버스 포인터 -----
     · 좌표: 1000×1000 정사각형을 getBoundingClientRect() 기준으로 0~1000 변환 (DPR·스크롤·확대 모두 자동 반영, touch-action:none)
     · 한자 놀이터의 획순 따라쓰기처럼 이 모달 안에서는 펜·손가락을 늘 모두 받아요
       ('펜만' 모드는 일기장 손글씨·그림판에만 적용 — 모달에서는 펜만 모드여도 손가락으로 쓸 수 있어요)
     · 먼저 닿은 하나만 그리고(pointerId 고정) 그리는 중 다른 손가락·손바닥은 무시해요 */
  function strokeTouchBlocked(ev) {
    return false;   /* 모달 안에서는 펜·손가락·마우스 모두 허용 (한자 획순과 동일) */
  }

  /* 2027-01-02: 캔버스에는 지금 낱말의 글자 칸이 여러 개 나란히 있어요. 좌표는 지금 칸(col·row) 안의 0~1000으로 바꿔요 */
  function strokePointerGlobal(ev) {
    const c = el.strokeCanvas;
    const r = c.getBoundingClientRect();
    const L = strokeLayout();
    const gx = (ev.clientX - r.left) / (r.width || 1) * (L.cols * SC_SIZE);
    const gy = (ev.clientY - r.top) / (r.height || 1) * (L.rows * SC_SIZE);
    return { gx: gx, gy: gy, L: L };
  }
  function strokeCanvasPos(ev) {
    const pg = strokePointerGlobal(ev);
    const L = pg.L;
    const lx = pg.gx - L.col * SC_SIZE, ly = pg.gy - L.row * SC_SIZE;
    return { x: Math.max(0, Math.min(SC_SIZE, lx)), y: Math.max(0, Math.min(SC_SIZE, ly)) };
  }
  /* 지금 차례인 글자 칸(노란 획) 위에 손가락을 냐았는지 — 다른 칸을 눌렀으면 짧게 알려 줘요 */
  function strokePointerInActiveCell(ev) {
    const pg = strokePointerGlobal(ev);
    const L = pg.L;
    const lx = pg.gx - L.col * SC_SIZE, ly = pg.gy - L.row * SC_SIZE;
    const M = 140;
    if (lx >= -M && lx <= SC_SIZE + M && ly >= -M && ly <= SC_SIZE + M) return true;
    if (!strokeState.chars.length || L.wordIdx < 0) return false;
    const hitCol = Math.floor(pg.gx / SC_SIZE), hitRow = Math.floor(pg.gy / SC_SIZE);
    const hitK = hitRow * L.cols + hitCol;
    if (hitCol >= 0 && hitCol < L.cols && hitK >= 0 && hitK < L.n && hitK !== L.k) {
      const curIt = strokeState.chars[strokeState.idx];
      if (curIt) setStrokeMsg('지금은 「' + curIt.ch + '」 차례예요! 노란 획을 따라 그어 보세요.', '');
    }
    return false;
  }

  function onStrokePointerDown(ev) {
    if (!strokeState.open) return;
    if (ev.pointerType === 'pen') strokeState.penSeen = true;
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    if (strokeTouchBlocked(ev)) return;
    const item = strokeState.chars[strokeState.idx];
    if (!item || strokeState.strokeIdx >= item.data.strokes.length) return;
    if (strokeState.drawing) return;   /* 이미 긋고 있는 선이 있으면 다른 손가락은 무시 */
    if (!strokePointerInActiveCell(ev)) return;
    ev.preventDefault();
    if (strokeState.demo) { stopStrokeDemo(); renderStrokeCanvas(); }
    strokeBgmPlay();   /* 노래가 자동 재생으로 막혔을 때는 첫 터치에 다시 시작 */
    stopStrokeGhost();
    try { el.strokeCanvas.setPointerCapture(ev.pointerId); } catch (e) {}
    strokeState.pointerId = ev.pointerId;
    strokeState.drawing = true;
    strokeState.ink = [strokeCanvasPos(ev)];
    setStrokeMsg('', '');
    renderStrokeCanvas();
  }

  function onStrokePointerMove(ev) {
    if (ev.pointerType === 'pen' && !strokeState.penSeen) strokeState.penSeen = true;  /* S펜 호버 감지 */
    if (!strokeState.open || !strokeState.drawing || ev.pointerId !== strokeState.pointerId) return;
    ev.preventDefault();
    const list = strokeState.ink;
    if (!list) return;
    let evs = [ev];
    if (typeof ev.getCoalescedEvents === 'function') {
      try { const ce = ev.getCoalescedEvents(); if (ce && ce.length) evs = ce; } catch (e) {}
    }
    for (let i = 0; i < evs.length; i++) {
      const p = strokeCanvasPos(evs[i]);
      const last = list[list.length - 1];
      if (!last || Math.hypot(p.x - last.x, p.y - last.y) >= 2.5) list.push(p);
    }
    renderStrokeCanvas();
  }

  function strokeFailMessage(reason) {
    if (reason === 'dot') return '콕 찍으면 안 돼요! 노란 획을 쭉 따라 그어 보세요.';
    if (reason === 'short') return '아쉬워요! 조금만 더 길게 노란 획을 따라 그어 보세요.';
    if (reason === 'start') return '아쉬워요! 노란 획의 시작 동그라미(①)부터 그어 보세요.';
    if (reason === 'end') return '아쉬워요! 노란 획 끝까지 따라가 보세요. 조금만 더!';
    if (reason === 'cover') return '아쉬워요! 노란 획을 조금만 더 따라가 볼까요?';
    if (reason === 'off') return '아쉬워요! 노란 획에 조금만 더 가깝게 그어 보세요.';
    if (reason === 'direction') return '아쉬워요! 시작 동그라미(①)에서 순서대로 따라 그어 보세요.';
    if (reason === 'wander') return '아쉬워요! 노란 획만 따라 한 번에 쭉 그어 보세요.';
    return '아쉬워요! 노란 획을 따라 다시 그어 보세요.';
  }

  /* 실패한 선은 잠깐 빨간 선으로 남았다가 부드럽게 사라져요 — "그었는데 아무 일도 안 생김" 느낌 방지 */
  function stopStrokeGhost() {
    const g = strokeState.ghost;
    if (!g) return;
    strokeState.ghost = null;
    if (g.raf) cancelAnimationFrame(g.raf);
  }
  function startStrokeGhost(pts) {
    stopStrokeGhost();
    if (!pts || !pts.length) return;
    const g = {
      pts: pts.slice(),
      idx: strokeState.idx, strokeIdx: strokeState.strokeIdx,
      t0: (window.performance && performance.now) ? performance.now() : Date.now(),
      raf: 0
    };
    strokeState.ghost = g;
    function step(now) {
      if (strokeState.ghost !== g) return;
      const t = (now - g.t0) / STROKE_GHOST_MS;
      renderStrokeCanvas();
      if (t < 1) g.raf = requestAnimationFrame(step);
      else { if (strokeState.ghost === g) strokeState.ghost = null; renderStrokeCanvas(); }
    }
    g.raf = requestAnimationFrame(step);
  }

  function finishStrokeAttempt(ev, cancelled) {
    if (!strokeState.drawing) return;
    if (ev && ev.pointerId !== undefined && strokeState.pointerId !== null && ev.pointerId !== strokeState.pointerId) return;
    strokeState.drawing = false; strokeState.pointerId = null;
    const item = strokeState.chars[strokeState.idx];
    const drawn = strokeState.ink || [];
    strokeState.ink = null;
    if (!item) { renderStrokeCanvas(); return; }
    if (cancelled) {
      if (drawn.length) startStrokeGhost(drawn);
      renderStrokeCanvas();
      setStrokeMsg('선이 잠깐 끊겼어요. 다시 쭉— 그어 보세요!', '');
      return;
    }
    const strokes = item.data.strokes;
    const cur = strokeState.strokeIdx;
    const D = window.DiaryHangulStrokes;
    let res = { ok: false, reason: 'bad' };
    if (D && cur < strokes.length) {
      if (typeof D.validateStrokeDetail === 'function') res = D.validateStrokeDetail(drawn, strokes[cur]) || res;
      else res = { ok: !!(D.validateStroke && D.validateStroke(drawn, strokes[cur])), reason: 'bad' };
    }
    if (res.ok) {
      strokeState.strokeIdx = cur + 1;
      if (strokeState.strokeIdx >= strokes.length) {
        strokeState.done[strokeState.idx] = true;
        renderStrokeChips();
        const allDone = strokeState.done.length > 0 && strokeState.done.every(Boolean);
        if (allDone) {
          playStrokeFanfareSound();
          clearNextWordGlow();
          renderStrokeCanvas();
          setStrokeMsg('🎉 마지막 글자까지 다 썼어요!', 'good');
          showStrokeCelebration();
          return;
        }
        playCharDoneSound();
        var wdNow = (strokeState.words && strokeState.words.length && item.wi !== undefined) ? strokeState.words[item.wi] : null;
        const finishedIdx = strokeState.idx;
        if (wdNow && strokeWordDone(wdNow)) {
          /* 2027-01-02: 낱말(어절) 완성 — 같은 화면에 낱말 전체가 완성된 채로 남고, '다음 낱말 →'을 누르면 이어서 써요 */
          renderStrokeCanvas();
          setStrokeMsg('🎉 ‘' + wdNow.word + '’ 완성! ‘다음 낱말 →’을 눌러 이어서 써 보세요!', 'good');
          if (el.btnStrokeNext) el.btnStrokeNext.classList.add('is-next-glow');
          return;
        }
        renderStrokeCanvas();
        setStrokeMsg('🎉 ‘' + item.ch + '’ 완성! 이어서 ‘' + (item.word || '') + '’의 다음 글자를 써 보세요!', 'good');
        /* 같은 낱말 안의 다음 글자 칸으로 바로 넘어가요(오 → 늘). 낱말이 바뀌면 넘어가지 않고 위에서 멈춰요 */
        setTimeout(function () {
          if (!strokeState.open || strokeState.idx !== finishedIdx) return;
          if (!wdNow) return;
          let nxt = -1;
          for (let i = finishedIdx + 1; i < wdNow.to; i++) if (!strokeState.done[i]) { nxt = i; break; }
          if (nxt < 0) for (let i = wdNow.from; i < finishedIdx; i++) if (!strokeState.done[i]) { nxt = i; break; }
          if (nxt >= 0) gotoStrokeChar(nxt);
        }, 900);
      } else {
        playStrokePassSound(strokeState.strokeIdx);
        renderStrokeCanvas();
        setStrokeMsg('좋아요! ' + (strokeState.strokeIdx + 1) + '번 획을 써 보세요.', 'good');
      }
    } else {
      playStrokeThudSound();
      if (drawn.length) startStrokeGhost(drawn);
      renderStrokeCanvas();
      setStrokeMsg(strokeFailMessage(res.reason), 'bad');
    }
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
    if (ed.autoSceneOn) refreshAutoSceneIfStale(ed);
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
      const out = { type: 'stroke', color: op.color, size: op.size, eraser: !!op.eraser, points: op.points.map(function (p) { return [p[0], p[1]]; }) };
      if (op.brush) out.brush = op.brush;
      return out;
    });
  }

  function buildEntry(ed) {
    if (ed.autoSceneOn) renderCanvas(); /* 자동 장면이 아직 안 그려졌어도 저장 그림에 꼭 들어가게 */
    const autoSc = ed.autoSceneOn ? getAutoScene(ed) : null;
    const autoOn = !!(autoSc && autoSc.canvas);
    const hasDrawing = ed.ops.length > 0 || !!ed.baseImage || autoOn;
    let durl = '';
    if (hasDrawing) {
      try { durl = el.drawCanvas.toDataURL('image/png'); } catch (e) { durl = ''; }
    }
    const hasHand = ed.handOps.length > 0;
    let hurl = '';
    if (hasHand) {
      try { hurl = el.handCanvas.toDataURL('image/png'); } catch (e) { hurl = ''; }
    }
    const hasTitle = ed.titleOps.length > 0;
    let turl = '';
    if (hasTitle) {
      try { turl = el.titleCanvas.toDataURL('image/png'); } catch (e) { turl = ''; }
    }
    const stickers = [];
    for (let i = 0; i < ed.ops.length; i++) if (ed.ops[i].type === 'stamp') stickers.push(ed.ops[i].emoji);
    const moodIds = cleanMoods(ed.moods);
    return {
      date: ed.date,
      title: ed.title || '',
      body: ed.body || '',
      weather: ed.weather || '',
      moods: moodIds,
      mood: moodIds[0] || '',
      artMode: ed.artMode === 'photo' ? 'photo' : 'draw',
      drawingDataUrl: durl,
      photoDataUrl: ed.photoDataUrl || '',
      stickers: stickers,
      updatedAt: new Date().toISOString(),
      drawBg: ed.drawBg || DEFAULT_BG,
      drawGrid: !!ed.drawGrid,
      drawOps: ed.ops.length ? compactOps(ed.ops) : [],
      writeMode: 'hand',
      useGuide: !!ed.useGuide,
      handPaper: (ed.handPaper === 'cross' || ed.handPaper === 'line') ? ed.handPaper : 'grid',
      handGrid: ed.handGrid || '10x5',
      handOps: hasHand ? compactOps(ed.handOps) : [],
      handNorm: true,
      handDataUrl: hurl,
      titleOps: hasTitle ? compactOps(ed.titleOps) : [],
      titleDataUrl: turl,
      titleRows: clampRows(ed.titleRows, 1, TITLE_MAX_ROWS),
      guideRows: cleanGuideRows(ed.guideRows),
      plainRows: (Number(ed.plainRows) > 0 ? Math.max(PLAIN_MIN_ROWS, Math.min(PLAIN_MAX_ROWS, Math.round(Number(ed.plainRows)))) : 0),
      readText: ed.readText || '',
      drawIds: (ed.drawIds || []).slice(0, 3),
      autoSceneOn: !!ed.autoSceneOn,
      autoSceneSeed: Math.max(0, Math.floor(Number(ed.autoSceneSeed) || 0))
    };
  }

  function entryHasContent(e) {
    return !!(String(e.title || '').trim() || String(e.body || '').trim() || String(e.readText || '').trim() ||
      e.drawingDataUrl || e.photoDataUrl || e.handDataUrl || (e.handOps && e.handOps.length) ||
      e.titleDataUrl || (e.titleOps && e.titleOps.length) || e.weather || e.mood || (e.moods && e.moods.length) || e.autoSceneOn);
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

  /* 크레파스·파스텔·물감 어느 브러시든 바로 색을 고르는 팔레트 (검정이 맨 왼쪽 첫 번째) */
  function drawPaletteHtml(label) {
    return PALETTE.map(function (p) {
      return '<button type="button" class="color-btn" data-color="' + p.c + '" style="--c:' + p.c + '" aria-label="' + esc(p.name) + ' ' + esc(label) + '" title="' + esc(p.name) + '"></button>';
    }).join('');
  }

  /* ---------------- 편집 화면 ---------------- */
  function buildStaticUI() {
    el.weatherChips.innerHTML = '<span class="chips-label sheet-wlabel">날씨</span>' + WEATHERS.map(function (w) {
      return '<button type="button" class="wbtn" data-weather="' + w.id + '" aria-label="' + esc(w.label) + '" aria-pressed="false">' + w.emoji + RING_SVG + '</button>';
    }).join('');
    el.moodChips.innerHTML = MOODS.map(function (m) {
      return '<button type="button" class="chip" data-mood="' + m.id + '" aria-pressed="false"><span class="chip-emoji" aria-hidden="true">' + m.emoji + '</span>' + esc(m.label) + '</button>';
    }).join('');
    el.palette.innerHTML = drawPaletteHtml('크레파스');
    if (el.drPalette) el.drPalette.innerHTML = drawPaletteHtml('그림 색');
    el.sizeGroup.innerHTML = SIZES.map(function (s) {
      return '<button type="button" class="tool-btn" data-size="' + s.w + '">' + s.label + '</button>';
    }).join('');
    el.stickerList.innerHTML = STICKERS.map(function (s) {
      return '<button type="button" class="sticker-btn" data-sticker="' + s + '" aria-label="스티커 ' + s + '">' + s + '</button>';
    }).join('');
    el.bgList.innerHTML = BG_COLORS.map(function (b) {
      return '<button type="button" class="bg-btn" data-bg="' + b.c + '" style="--c:' + b.c + '" aria-label="종이색 ' + esc(b.name) + '" title="' + esc(b.name) + '"></button>';
    }).join('');
    el.handPaperChips.innerHTML = HAND_PAPERS.map(function (p) {
      return '<button type="button" class="chip" data-paper="' + p.id + '" aria-pressed="false">' + esc(p.label) + '</button>';
    }).join('');
    el.handGridChips.innerHTML = HAND_GRIDS.map(function (g) {
      const cells = g.cols * g.rows;
      return '<button type="button" class="chip grid-chip" data-grid="' + g.id + '" aria-pressed="false" aria-label="' + esc(g.label) + ' ' + g.cols + '칸 × ' + g.rows + '줄, ' + cells + '칸">' +
        '<span class="gc-name">' + esc(g.label) + '</span><span class="gc-sub">' + g.cols + '×' + g.rows + ' · ' + cells + '칸</span></button>';
    }).join('');
    el.handPalette.innerHTML = HAND_COLORS.map(function (p) {
      return '<button type="button" class="color-btn" data-hcolor="' + p.c + '" style="--c:' + p.c + '" aria-label="' + esc(p.name) + ' 펜" title="' + esc(p.name) + '"></button>';
    }).join('');
    el.handSizeGroup.innerHTML = HAND_SIZES.map(function (s) {
      return '<button type="button" class="tool-btn" data-hsize="' + s.w + '">' + s.label + '</button>';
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
    /* 그림/사진 탭을 바꾸면 그림 전용 플로팅 막대도 바로 꾸어 줘요 */
    try { scheduleBars(); } catch (e) {}
  }

  function refreshToolUI() {
    const ed = state.editor;
    if (!ed) return;
    const brush = ed.brush || 'crayon';
    [el.palette, el.drPalette].forEach(function (pal) {
      if (!pal) return;
      pal.querySelectorAll('.color-btn').forEach(function (b) { b.classList.toggle('is-on', ed.tool === 'pen' && b.dataset.color === ed.color); });
    });
    el.toolPen.classList.toggle('is-on', ed.tool === 'pen' && brush === 'crayon');
    if (el.toolPastel) el.toolPastel.classList.toggle('is-on', ed.tool === 'pen' && brush === 'pastel');
    if (el.toolPaint) el.toolPaint.classList.toggle('is-on', ed.tool === 'pen' && brush === 'paint');
    el.toolEraser.classList.toggle('is-on', ed.tool === 'eraser');
    el.sizeGroup.querySelectorAll('.tool-btn').forEach(function (b) { b.classList.toggle('is-on', Number(b.dataset.size) === ed.size); });
    el.stickerList.querySelectorAll('.sticker-btn').forEach(function (b) { b.classList.toggle('is-on', ed.tool === 'stamp' && b.dataset.sticker === ed.stampEmoji); });
    el.bgList.querySelectorAll('.bg-btn').forEach(function (b) { b.classList.toggle('is-on', b.dataset.bg === ed.drawBg); });
    if (el.btnDrawGrid) {
      el.btnDrawGrid.classList.toggle('is-on', !!ed.drawGrid);
      el.btnDrawGrid.setAttribute('aria-pressed', ed.drawGrid ? 'true' : 'false');
    }
  }

  function refreshHandToolUI() {
    const ed = state.editor;
    if (!ed) return;
    el.handPalette.querySelectorAll('.color-btn').forEach(function (b) { b.classList.toggle('is-on', ed.handTool === 'pen' && b.dataset.hcolor === ed.handColor); });
    el.handPen.classList.toggle('is-on', ed.handTool === 'pen');
    el.handEraser.classList.toggle('is-on', ed.handTool === 'eraser');
    el.handSizeGroup.querySelectorAll('.tool-btn').forEach(function (b) { b.classList.toggle('is-on', Number(b.dataset.hsize) === ed.handSize); });
    el.handPaperChips.querySelectorAll('.chip').forEach(function (b) {
      const on = b.dataset.paper === ed.handPaper;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    el.handGridChips.querySelectorAll('.chip').forEach(function (b) {
      const on = b.dataset.grid === ed.handGrid;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (el.btnUseGuide) {
      el.btnUseGuide.classList.toggle('is-on', !!ed.useGuide);
      el.btnUseGuide.setAttribute('aria-pressed', ed.useGuide ? 'true' : 'false');
    }
    if (el.handGridRow) el.handGridRow.hidden = false;
    refreshPlainRowUI();
  }

  function refreshEditorUI() {
    const ed = state.editor;
    if (!ed) return;
    const d = parseKey(ed.date);
    el.edDateTitle.textContent = titleDate(ed.date);
    el.edDateSub.textContent = WEEKDAYS[d.getDay()] + (ed.date === todayKey() ? ' · 오늘' : ' · 지난 날');
    el.edSheetDate.textContent = prettyDate(ed.date);
    const leg = String(ed.body || '');
    el.legacyBody.hidden = !leg.trim();
    el.legacyBody.textContent = leg.trim() ? leg : '';
    el.weatherChips.querySelectorAll('.wbtn').forEach(function (c) {
      const on = c.dataset.weather === ed.weather;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    el.moodChips.querySelectorAll('.chip').forEach(function (c) {
      const on = (ed.moods || []).indexOf(c.dataset.mood) >= 0;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    setArtModeUI(ed.artMode);
    refreshToolUI();
    refreshHandToolUI();
    renderPhotoPanel();
    renderTitleCanvas();
    updateTitleHint();
    renderHandCanvas();
    updateHandHint();
    refreshActiveFieldUI();
    showReadBubble();
    el.dhSearch.value = ed.topicFilter || '';
    renderDrawHelper();
    renderAutoSceneUI();
    el.btnDelete.hidden = !ed.exists;
    el.promptBubble.hidden = true;
    if (ed.exists) setSaveBadge('saved', false); else setSaveBadge('hidden');
  }

  function openEditor(key) {
    stopRead();
    const existing = state.entries.get(key) || null;
    const ed = {
      date: key,
      exists: !!existing,
      title: existing ? (existing.title || '') : '',
      body: existing ? (existing.body || '') : '',
      weather: existing ? (existing.weather || '') : '',
      moods: existing ? entryMoodIds(existing) : [],
      artMode: (existing && existing.artMode === 'photo') ? 'photo' : 'draw',
      ops: [],
      drawBg: (existing && existing.drawBg) ? existing.drawBg : DEFAULT_BG,
      drawGrid: !!(existing && existing.drawGrid),
      baseImage: null,
      photoDataUrl: existing ? (existing.photoDataUrl || '') : '',
      tool: 'pen',
      color: PALETTE[0].c,
      size: SIZES[1].w,
      stampEmoji: null,
      brush: 'crayon',
      cur: null,
      writeMode: 'hand',
      useGuide: existing ? !!existing.useGuide : true,
      handPaper: (existing && (existing.handPaper === 'cross' || existing.handPaper === 'line')) ? existing.handPaper : 'grid',
      handGrid: (existing && handGridById(existing.handGrid)) ? existing.handGrid : '10x5',
      handOps: [],
      handTool: 'pen',
      handColor: HAND_COLORS[0].c,
      handSize: HAND_SIZES[1].w,
      handCur: null,
      titleOps: [],
      titleCur: null,
      titleRows: existing ? clampRows(existing.titleRows, 1, TITLE_MAX_ROWS) : 1,
      guideRows: cleanGuideRows(existing ? existing.guideRows : null),
      plainRows: (existing && Number(existing.plainRows) > 0) ? Math.max(PLAIN_MIN_ROWS, Math.min(PLAIN_MAX_ROWS, Math.round(Number(existing.plainRows)))) : 0,
      activeField: 'body',
      readText: existing ? (existing.readText || '') : '',
      drawIds: (existing && Array.isArray(existing.drawIds)) ? existing.drawIds.filter(function (id) { return !!drawElementById(id); }).slice(0, 3) : [],
      showSteps: true,
      traceGuide: false,
      topicFilter: '',
      autoSceneOn: !!(existing && existing.autoSceneOn),
      autoSceneSeed: (existing && isFinite(Number(existing.autoSceneSeed)) && Number(existing.autoSceneSeed) > 0) ? Math.min(99999, Math.floor(Number(existing.autoSceneSeed))) : 0,
      rev: 0, dirty: false, saveTimer: null, saving: false, errToastShown: false,
      lastSavedAt: existing ? existing.updatedAt : null
    };
    if (existing && Array.isArray(existing.handOps) && existing.handOps.length) {
      const hops = [];
      for (let i = 0; i < existing.handOps.length; i++) { const c = cleanHandOp(existing.handOps[i]); if (c) hops.push(c); }
      ed.handOps = hops;
    }
    if (existing && Array.isArray(existing.titleOps) && existing.titleOps.length) {
      const tops = [];
      for (let i = 0; i < existing.titleOps.length; i++) { const c = cleanHandOp(existing.titleOps[i]); if (c) tops.push(c); }
      ed.titleOps = tops;
    }
    if (existing && Array.isArray(existing.drawOps) && existing.drawOps.length) {
      const ops = [];
      for (let i = 0; i < existing.drawOps.length; i++) { const c = cleanOp(existing.drawOps[i]); if (c) ops.push(c); }
      ed.ops = ops;
    } else if (existing && existing.drawingDataUrl && !ed.autoSceneOn) {
      /* 자동 그림 ON인 일기는 저장된 그림 대신 글 내용으로 장면을 다시 그려요 (손그림은 drawOps에 그대로 있어요) */
      const img = new Image();
      img.onload = function () { if (state.editor === ed) { renderCanvas(); updateCanvasHint(); } };
      img.src = existing.drawingDataUrl;
      ed.baseImage = img;
    }
    state.editor = ed;
    refreshEditorUI();
    renderCanvas();
    updateCanvasHint();
    renderTitleCanvas();
    updateTitleHint();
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
    el.pvWeather.innerHTML = '<span class="sc-wlabel">날씨</span>' + WEATHERS.map(function (w) {
      const on = entry.weather === w.id;
      return '<span class="sc-w' + (on ? ' is-on' : '') + '" role="img" aria-label="' + esc(w.label) + (on ? ' (오늘 날씨)' : '') + '">' + w.emoji + (on ? RING_SVG : '') + '</span>';
    }).join('');
    const src = pickEntryImage(entry);
    if (src) {
      if (el.pvPic.getAttribute('src') !== src) el.pvPic.src = src;
      el.pvPicWrap.hidden = false;
    } else {
      el.pvPic.removeAttribute('src');
      el.pvPicWrap.hidden = true;
    }
    const title = String(entry.title || '').trim();
    const titleImg = entry.titleDataUrl || '';
    if (titleImg) {
      if (el.pvTitleImg.getAttribute('src') !== titleImg) el.pvTitleImg.src = titleImg;
      el.pvTitleImg.hidden = false;
    } else {
      el.pvTitleImg.removeAttribute('src');
      el.pvTitleImg.hidden = true;
    }
    if (title) {
      el.pvTitle.textContent = title;
      el.pvTitle.hidden = false;
    } else {
      el.pvTitle.textContent = '';
      el.pvTitle.hidden = true;
    }
    el.pvTitleRow.hidden = !(titleImg || title);
    const hand = entry.handDataUrl || '';
    if (hand) {
      if (el.pvHand.getAttribute('src') !== hand) el.pvHand.src = hand;
      el.pvHandWrap.hidden = false;
    } else {
      el.pvHand.removeAttribute('src');
      el.pvHandWrap.hidden = true;
    }
    const body = String(entry.body || '').replace(/\r\n/g, '\n');
    const hasBody = !!body.trim();
    if (hasBody) {
      el.pvBodyRow.hidden = false;
      el.pvBody.textContent = body;
      el.pvBody.classList.remove('card-empty');
      /* 🖨️ 긴 글은 인쇄 1페이지에 들어가도록 글자 크기를 단계적으로 줄여요 */
      const blen = body.trim().length;
      el.pvBody.classList.toggle('is-long', blen > 280);
      el.pvBody.classList.toggle('is-xlong', blen > 560);
      el.pvBody.classList.toggle('is-xxlong', blen > 900);
    } else if (!src && !title && !titleImg && !hand) {
      el.pvBodyRow.hidden = false;
      el.pvBody.textContent = '아직 내용이 없어요.';
      el.pvBody.classList.add('card-empty');
      el.pvBody.classList.remove('is-long', 'is-xlong', 'is-xxlong');
    } else {
      el.pvBodyRow.hidden = true;
      el.pvBody.textContent = '';
      el.pvBody.classList.remove('card-empty', 'is-long', 'is-xlong', 'is-xxlong');
    }
    const mlist = entryMoodDefs(entry);
    if (mlist.length) {
      el.pvTags.innerHTML = mlist.map(function (m, i) {
        return '<span class="card-tag">' + m.emoji + (i === 0 ? ' 오늘 기분 · ' : ' ') + esc(m.label) + '</span>';
      }).join('');
      el.pvMoodRow.hidden = false;
    } else {
      el.pvTags.innerHTML = '';
      el.pvMoodRow.hidden = true;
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

  const PNG_DATE_FONT = '400 46px JuaDiary, Jua, "Malgun Gothic", "Noto Sans KR", sans-serif';
  const PNG_BODY_FONT = '500 40px "Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';
  const PNG_EMOJI_FONT = '48px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", JuaDiary, sans-serif';
  const PNG_FOOT_FONT = '400 32px JuaDiary, "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Malgun Gothic", sans-serif';

  function juaFont(px) {
    return '400 ' + px + 'px JuaDiary, Jua, "Malgun Gothic", "Noto Sans KR", sans-serif';
  }

  async function ensureJuaLoaded() {
    try {
      if (document.fonts && document.fonts.load) {
        await document.fonts.load('400 48px JuaDiary', '새싹 그림일기 2027년 1월 1일 언제 어디서 누구와 무엇을 느낌 문장 합치기');
      }
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
    } catch (e) {}
  }

  function drawGrassPng(x, x0, y0, w, h) {
    x.save();
    x.beginPath(); x.rect(x0, y0, w, h); x.clip();
    x.fillStyle = '#FFFDF7'; x.fillRect(x0, y0, w, h);
    /* 뒷동산 */
    x.fillStyle = '#D8EEBE';
    x.beginPath();
    x.moveTo(x0, y0 + h * 0.52);
    x.quadraticCurveTo(x0 + w * 0.16, y0 + h * 0.16, x0 + w * 0.36, y0 + h * 0.46);
    x.quadraticCurveTo(x0 + w * 0.56, y0 + h * 0.10, x0 + w * 0.78, y0 + h * 0.44);
    x.quadraticCurveTo(x0 + w * 0.90, y0 + h * 0.30, x0 + w, y0 + h * 0.42);
    x.lineTo(x0 + w, y0 + h); x.lineTo(x0, y0 + h); x.closePath(); x.fill();
    /* 앞 잔디 */
    x.fillStyle = '#A7D77E';
    x.beginPath();
    x.moveTo(x0, y0 + h * 0.70);
    x.quadraticCurveTo(x0 + w * 0.26, y0 + h * 0.48, x0 + w * 0.52, y0 + h * 0.66);
    x.quadraticCurveTo(x0 + w * 0.78, y0 + h * 0.50, x0 + w, y0 + h * 0.64);
    x.lineTo(x0 + w, y0 + h); x.lineTo(x0, y0 + h); x.closePath(); x.fill();
    const base = y0 + h;
    function tree(cx) {
      x.fillStyle = '#8B6A4A'; x.fillRect(cx - 4, base - 34, 8, 30);
      x.fillStyle = '#6FBF73'; x.beginPath(); x.arc(cx, base - 44, 22, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#7FCC80'; x.beginPath(); x.arc(cx - 16, base - 34, 13, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#5FAE63'; x.beginPath(); x.arc(cx + 16, base - 34, 13, 0, Math.PI * 2); x.fill();
    }
    function sprout(cx) {
      x.strokeStyle = '#3E8E4B'; x.lineWidth = 4; x.lineCap = 'round';
      x.beginPath(); x.moveTo(cx, base - 2); x.lineTo(cx, base - 20); x.stroke();
      x.fillStyle = '#4DA45A';
      x.beginPath(); x.ellipse(cx - 11, base - 22, 12, 6, -0.5, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.ellipse(cx + 11, base - 22, 12, 6, 0.5, 0, Math.PI * 2); x.fill();
    }
    function flower(cx, c1, c2) {
      x.fillStyle = c1; x.beginPath(); x.arc(cx, base - 6, 6, 0, Math.PI * 2); x.fill();
      x.fillStyle = c2; x.beginPath(); x.arc(cx, base - 6, 2.6, 0, Math.PI * 2); x.fill();
    }
    tree(x0 + 46); tree(x0 + w - 46);
    sprout(x0 + w * 0.22); sprout(x0 + w * 0.46); sprout(x0 + w * 0.72);
    flower(x0 + w * 0.34, '#FFD45C', '#F08C3A');
    flower(x0 + w * 0.60, '#FFB3C7', '#E86A8C');
    flower(x0 + w * 0.85, '#BFD9FF', '#5B8ED6');
    x.restore();
  }

  async function buildDiaryPng(entry) {
    await ensureJuaLoaded();
    const W = 1080;
    const MX = 26;
    const padX = 44;
    const frameX = MX, frameW = W - MX * 2;
    const innerX = frameX + padX;
    const innerW = frameW - padX * 2;
    const dateStr = prettyDate(entry.date);
    const moodList = entryMoodDefs(entry);
    const src = pickEntryImage(entry);
    let img = null;
    if (src) { try { img = await loadImage(src); } catch (e) { img = null; } }
    let handImg = null;
    if (entry.handDataUrl) { try { handImg = await loadImage(entry.handDataUrl); } catch (e) { handImg = null; } }
    let titleImg = null;
    if (entry.titleDataUrl) { try { titleImg = await loadImage(entry.titleDataUrl); } catch (e) { titleImg = null; } }

    const meas = document.createElement('canvas').getContext('2d');
    const titleRaw = String(entry.title || '').trim().replace(/\s+/g, ' ');
    const bodyText = String(entry.body || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
    meas.font = PNG_BODY_FONT;
    const bodyLines = bodyText ? wrapCanvasText(meas, bodyText, innerW) : [];

    let imgW = 0, imgH = 0;
    if (img && img.naturalWidth) {
      const maxH = 660;
      const s = Math.min(innerW / img.naturalWidth, maxH / img.naturalHeight);
      imgW = Math.round(img.naturalWidth * s);
      imgH = Math.round(img.naturalHeight * s);
    }
    const handDrawW = innerW;
    let handDrawH = 0;
    if (handImg && handImg.naturalWidth) {
      handDrawH = Math.round(innerW * handImg.naturalHeight / handImg.naturalWidth);
    }

    /* 제목 — 손글씨 제목 그림(titleDataUrl)이 있으면 그대로, 없으면 글자(예전 일기)로 */
    const hasTitleImg = !!(titleImg && titleImg.naturalWidth);
    const hasTitleRow = hasTitleImg || !!titleRaw;
    let titleSize = 46, titleText = titleRaw, labW = 0;
    if (hasTitleRow) {
      meas.font = juaFont(42);
      labW = meas.measureText('제목: ').width;
      if (!hasTitleImg && titleRaw) {
        const avail = innerW - labW - 4;
        let size = 46;
        meas.font = juaFont(size);
        while (size > 26 && meas.measureText(titleText).width > avail) { size -= 2; meas.font = juaFont(size); }
        if (meas.measureText(titleText).width > avail) {
          const chars = Array.from(titleText);
          while (chars.length > 1 && meas.measureText(chars.join('') + '…').width > avail) chars.pop();
          titleText = chars.join('') + '…';
        }
        titleSize = size;
      }
    }
    let tImgW = 0, tImgH = 0;
    if (hasTitleImg) {
      const avail = innerW - labW - 6;
      /* 제목 칸 한 줄 높이(76px)를 그대로 유지 — ＋줄로 늘린 만큼 그림이 길어져요 */
      const s = 76 / (1024 / 10);
      tImgW = Math.round(titleImg.naturalWidth * s);
      tImgH = Math.round(titleImg.naturalHeight * s);
      if (tImgW > avail) { const k = avail / tImgW; tImgW = Math.round(tImgW * k); tImgH = Math.round(tImgH * k); }
    }

    /* 기분 배지 — 고른 기분을 모두 한 줄에, 넘치면 다음 줄로 */
    let moodH = 0;
    if (moodList.length) {
      meas.font = juaFont(34);
      let mx = 0, mln = 1;
      for (let i = 0; i < moodList.length; i++) {
        const mm = moodList[i];
        const mtxt = mm.emoji + '  ' + (i === 0 ? '오늘 기분 · ' : '') + mm.label;
        const mpw = Math.min(innerW, meas.measureText(mtxt).width + 44);
        if (mx > 0 && mx + mpw > innerW) { mln++; mx = 0; }
        mx += mpw + 12;
      }
      moodH = mln * 50 + (mln - 1) * 10 + 26;
    }

    /* 행 높이 계산 */
    const HEAD_H = 94;
    const PIC_H = img ? imgH + 28 : 0;
    const TITLE_H = hasTitleRow ? (hasTitleImg ? Math.max(88, tImgH + 16) : 82) : 0;
    const HAND_ROW_H = handImg ? handDrawH + 22 : 0;
    const BODY_H = bodyLines.length ? bodyLines.length * 62 + 34 : 0;
    const MOOD_H = moodH;
    const GRASS_H = 96;
    const frameTop = MX;
    const frameH = HEAD_H + PIC_H + TITLE_H + HAND_ROW_H + BODY_H + MOOD_H + GRASS_H;
    const frameBottom = frameTop + frameH;
    const H = frameBottom + MX + 64;

    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');

    x.fillStyle = '#FFFDF7';
    x.fillRect(0, 0, W, H);

    /* 프레임 안 (둥근 모서리로 자름) */
    x.save();
    roundRectPath(x, frameX, frameTop, frameW, frameH, 26);
    x.clip();
    x.fillStyle = '#FFFDF7';
    x.fillRect(frameX, frameTop, frameW, frameH);

    let y = frameTop;
    const dividers = [];

    /* 1행: 날짜 + 날씨(고른 날씨에 동그라미) */
    x.fillStyle = '#2E261F';
    x.textAlign = 'left';
    x.textBaseline = 'middle';
    x.font = PNG_DATE_FONT;
    x.fillText(dateStr, innerX, y + HEAD_H / 2);

    const iconSlot = 54;
    const iconsW = WEATHERS.length * iconSlot;
    meas.font = juaFont(36);
    const wLabelW = meas.measureText('날씨').width;
    const wStart = frameX + frameW - padX - iconsW - wLabelW - 8;
    x.font = juaFont(36);
    x.fillStyle = '#2E261F';
    x.textAlign = 'left';
    x.fillText('날씨', wStart, y + HEAD_H / 2 + 2);
    for (let i = 0; i < WEATHERS.length; i++) {
      const cx = frameX + frameW - padX - iconsW + i * iconSlot + iconSlot / 2;
      const cy = y + HEAD_H / 2;
      x.font = PNG_EMOJI_FONT;
      x.textAlign = 'center';
      x.fillStyle = '#2E261F';
      x.fillText(WEATHERS[i].emoji, cx, cy + 2);
      if (entry.weather === WEATHERS[i].id) {
        x.save();
        x.strokeStyle = '#E67E1F';
        x.lineWidth = 5;
        x.lineCap = 'round';
        x.beginPath();
        x.ellipse(cx, cy, 27, 25, -0.12, 0.15 * Math.PI, 2.02 * Math.PI);
        x.stroke();
        x.restore();
      }
    }
    y += HEAD_H;
    dividers.push(y);

    /* 2행: 큰 그림 칸 (그림판/사진) */
    if (img) {
      const bx = innerX + Math.round((innerW - imgW) / 2), by = y + 14;
      x.save();
      roundRectPath(x, innerX, by - 2, innerW, imgH + 4, 12);
      x.clip();
      x.fillStyle = '#FFF8EA';
      x.fillRect(innerX, by - 2, innerW, imgH + 4);
      x.drawImage(img, bx, by, imgW, imgH);
      x.restore();
      y += PIC_H;
      dividers.push(y);
    }

    /* 3행: 제목 */
    if (hasTitleRow) {
      x.textAlign = 'left';
      x.textBaseline = 'middle';
      x.fillStyle = '#2E261F';
      x.font = juaFont(42);
      const titleLabY = hasTitleImg
        ? (y + Math.round((TITLE_H - tImgH) / 2) + Math.min(tImgH, 76) / 2 + 1)
        : (y + TITLE_H / 2 + 1);
      x.fillText('제목:', innerX, titleLabY);
      if (hasTitleImg) {
        const ix = Math.round(innerX + labW), iy = Math.round(y + (TITLE_H - tImgH) / 2);
        x.save();
        roundRectPath(x, ix, iy, tImgW, tImgH, 8);
        x.clip();
        x.fillStyle = '#FFFDF7';
        x.fillRect(ix, iy, tImgW, tImgH);
        x.drawImage(titleImg, ix, iy, tImgW, tImgH);
        x.restore();
        x.strokeStyle = '#D9CCB6';
        x.lineWidth = 2;
        roundRectPath(x, ix, iy, tImgW, tImgH, 8);
        x.stroke();
      } else {
        x.font = juaFont(titleSize);
        x.fillText(titleText, innerX + labW, y + TITLE_H / 2 + 1);
      }
      y += TITLE_H;
      dividers.push(y);
    }

    /* 4행: 손글씨 원고지 (눈금 종이 + 아이 글씨) */
    if (handImg) {
      const by = y + 11;
      x.save();
      roundRectPath(x, innerX, by, handDrawW, handDrawH, 12);
      x.clip();
      x.fillStyle = '#FFFDF7';
      x.fillRect(innerX, by, handDrawW, handDrawH);
      x.drawImage(handImg, innerX, by, handDrawW, handDrawH);
      x.restore();
      x.strokeStyle = '#D9CCB6';
      x.lineWidth = 2.5;
      roundRectPath(x, innerX, by, handDrawW, handDrawH, 12);
      x.stroke();
      y += HAND_ROW_H;
      dividers.push(y);
    }

    /* 5행: 키보드로 쓴 글 */
    if (bodyLines.length) {
      x.textAlign = 'left';
      x.textBaseline = 'top';
      x.fillStyle = '#3A2F25';
      x.font = PNG_BODY_FONT;
      let ty = y + 18;
      for (let i = 0; i < bodyLines.length; i++) {
        x.fillText(bodyLines[i].replace(/\s+$/, ''), innerX, ty);
        ty += 62;
      }
      y += BODY_H;
      dividers.push(y);
    }

    /* 6행: 오늘 기분 (고른 기분을 모두 배지로) */
    if (moodList.length) {
      x.font = juaFont(34);
      const ph = 50;
      let px = innerX, py = y + 13;
      for (let i = 0; i < moodList.length; i++) {
        const mm = moodList[i];
        const txt = mm.emoji + '  ' + (i === 0 ? '오늘 기분 · ' : '') + mm.label;
        const tw = x.measureText(txt).width;
        const pw = Math.min(innerW, tw + 44);
        if (px > innerX && px + pw > innerX + innerW) { px = innerX; py += ph + 10; }
        roundRectPath(x, px, py, pw, ph, 25);
        x.fillStyle = '#FFF1D8';
        x.fill();
        x.strokeStyle = '#F0CFA0';
        x.lineWidth = 3;
        x.stroke();
        x.fillStyle = '#7A4A12';
        x.textAlign = 'left';
        x.textBaseline = 'middle';
        x.fillText(txt, px + 22, py + ph / 2 + 2);
        px += pw + 12;
      }
      y += MOOD_H;
      dividers.push(y);
    }

    /* 하단 잔디·새싹 */
    drawGrassPng(x, frameX, y, frameW, GRASS_H);
    x.restore();

    /* 행 구분선 */
    x.strokeStyle = '#4A3E35';
    x.lineWidth = 3;
    for (let i = 0; i < dividers.length; i++) {
      const dy = Math.round(dividers[i]);
      x.beginPath();
      x.moveTo(frameX, dy);
      x.lineTo(frameX + frameW, dy);
      x.stroke();
    }

    /* 그림일기장 박스 테두리 */
    x.strokeStyle = '#4A3E35';
    x.lineWidth = 5;
    roundRectPath(x, frameX, frameTop, frameW, frameH, 26);
    x.stroke();

    /* 푸터 */
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = '#B29C80';
    x.font = PNG_FOOT_FONT;
    x.fillText('🌱 새싹 그림일기', W / 2, frameBottom + 38);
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
    try { data = JSON.parse(text); } catch (e) { return { error: '파일을 읽을 수 없어요. 새싹 그림일기 백업 파일(.json)이 맞나요?' }; }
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
    if (strokeState.open) closeStrokePractice();
    window.scrollTo(0, 0);
    if (name === 'editor') { peekShown = false; setHandToolsHidden(false); setDrawToolsHidden(true); syncHandToolsHeight(); scheduleBars(); }
    else { peekShown = false; setHandToolsHidden(false); setDrawToolsHidden(true); renderGuidePeek(); }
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
      return;
    }
    if (route.name === 'preview' && isValidKey(route.date)) {
      const entry = state.entries.get(route.date);
      if (entry) {
        stopRead();
        renderPreview(entry);
        showScreen('preview');
        return;
      }
    }
    if (route.name === 'backup') {
      stopRead();
      renderBackup();
      showScreen('backup');
      return;
    }
    if (route.name !== 'calendar') {
      try { history.replaceState(null, '', '#calendar'); } catch (e) {}
    }
    stopRead();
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
      const btn = ev.target.closest ? ev.target.closest('.wbtn') : null;
      const ed = state.editor;
      if (!btn || !ed) return;
      const id = btn.dataset.weather;
      ed.weather = (ed.weather === id) ? '' : id;
      el.weatherChips.querySelectorAll('.wbtn').forEach(function (c) {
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
      if (!Array.isArray(ed.moods)) ed.moods = [];
      const mi = ed.moods.indexOf(id);
      if (mi >= 0) ed.moods.splice(mi, 1); else ed.moods.push(id);
      el.moodChips.querySelectorAll('.chip').forEach(function (c) {
        const on = ed.moods.indexOf(c.dataset.mood) >= 0;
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
    function onDrawColorPick(ev) {
      const btn = ev.target.closest ? ev.target.closest('.color-btn') : null;
      const ed = state.editor;
      if (!btn || !ed) return;
      ed.color = btn.dataset.color;
      ed.tool = 'pen';
      refreshToolUI();
      updateCanvasHint();
    }
    el.palette.addEventListener('click', onDrawColorPick);
    if (el.drPalette) el.drPalette.addEventListener('click', onDrawColorPick);
    el.toolPen.addEventListener('click', function () {
      const ed = state.editor; if (!ed) return;
      ed.tool = 'pen'; ed.brush = 'crayon'; refreshToolUI(); updateCanvasHint();
    });
    if (el.toolPastel) el.toolPastel.addEventListener('click', function () {
      const ed = state.editor; if (!ed) return;
      ed.tool = 'pen'; ed.brush = 'pastel'; refreshToolUI(); updateCanvasHint();
    });
    if (el.toolPaint) el.toolPaint.addEventListener('click', function () {
      const ed = state.editor; if (!ed) return;
      ed.tool = 'pen'; ed.brush = 'paint'; refreshToolUI(); updateCanvasHint();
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
    el.btnDrawGrid.addEventListener('click', function () {
      const ed = state.editor; if (!ed) return;
      ed.drawGrid = !ed.drawGrid;
      refreshToolUI();
      renderCanvas();
      markDirty();
    });

    // 캔버스 포인터
    el.drawCanvas.addEventListener('pointerdown', function (ev) {
      const ed = state.editor;
      if (!ed || state.screen !== 'editor') return;
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      if (palmBlocks(ev)) return;
      ev.preventDefault();
      try { el.drawCanvas.setPointerCapture(ev.pointerId); } catch (e) {}
      activePointer = ev.pointerId;
      const p = canvasPos(ev);
      if (ed.tool === 'stamp' && ed.stampEmoji) { placeStamp(ed, p.x, p.y); return; }
      const op = { type: 'stroke', color: ed.color, size: ed.size, eraser: ed.tool === 'eraser', brush: (ed.tool === 'eraser' ? 'crayon' : (ed.brush || 'crayon')), points: [] };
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

    // 손글씨 도구
    el.btnUseGuide.addEventListener('click', function () {
      const ed = state.editor; if (!ed) return;
      ed.useGuide = !ed.useGuide;
      refreshHandToolUI();
      renderHandCanvas();
      updateHandHint();
      refreshHandToolsVisibility();
      markDirty();
    });
    if (el.btnPlainRowAdd) el.btnPlainRowAdd.addEventListener('click', addPlainRow);
    if (el.btnPlainRowSub) el.btnPlainRowSub.addEventListener('click', removePlainRow);
    el.handPaperChips.addEventListener('click', function (ev) {
      const btn = ev.target.closest ? ev.target.closest('.chip') : null;
      const ed = state.editor;
      if (!btn || !ed) return;
      if (ed.handPaper !== btn.dataset.paper) {
        ed.handPaper = btn.dataset.paper;
        refreshHandToolUI();
        renderHandCanvas();
        updateHandHint();
        markDirty();
      }
    });
    el.handGridChips.addEventListener('click', function (ev) {
      const btn = ev.target.closest ? ev.target.closest('.chip') : null;
      const ed = state.editor;
      if (!btn || !ed) return;
      if (ed.handGrid !== btn.dataset.grid) {
        ed.handGrid = btn.dataset.grid;
        refreshHandToolUI();
        renderHandCanvas();
        renderTitleCanvas();
        updateHandHint();
        markDirty();
      }
    });
    el.handPalette.addEventListener('click', function (ev) {
      const btn = ev.target.closest ? ev.target.closest('.color-btn') : null;
      const ed = state.editor;
      if (!btn || !ed) return;
      ed.handColor = btn.dataset.hcolor;
      ed.handTool = 'pen';
      refreshHandToolUI();
      updateHandHint();
    });
    el.handPen.addEventListener('click', function () {
      const ed = state.editor; if (!ed) return;
      ed.handTool = 'pen'; refreshHandToolUI(); updateHandHint();
    });
    el.handEraser.addEventListener('click', function () {
      const ed = state.editor; if (!ed) return;
      ed.handTool = 'eraser'; refreshHandToolUI(); updateHandHint();
    });
    el.handSizeGroup.addEventListener('click', function (ev) {
      const btn = ev.target.closest ? ev.target.closest('.tool-btn') : null;
      const ed = state.editor;
      if (!btn || !ed) return;
      ed.handSize = Number(btn.dataset.hsize);
      refreshHandToolUI();
    });
    el.handUndo.addEventListener('click', undoHand);
    el.handClear.addEventListener('click', clearHand);
    if (el.btnPalmBoth) el.btnPalmBoth.addEventListener('click', function () { if (palmMode !== 'both') setPalmMode('both'); });
    if (el.btnPalmPen) el.btnPalmPen.addEventListener('click', function () { if (palmMode !== 'pen') setPalmMode('pen'); });
    if (el.drPalmBoth) el.drPalmBoth.addEventListener('click', function () { if (palmMode !== 'both') setPalmMode('both'); });
    if (el.drPalmPen) el.drPalmPen.addEventListener('click', function () { if (palmMode !== 'pen') setPalmMode('pen'); });
    /* S펜이 화면 어디에든 닿으면 한 번만 가볍게 안내 (모드는 바꾸지 않아요) */
    document.addEventListener('pointerdown', function (ev) { notePenPointer(ev); }, true);
    bindPalmTouchScroll(el.handCanvas);
    bindPalmTouchScroll(el.titleCanvas);
    bindPalmTouchScroll(el.drawCanvas);

    // 손글씨 캔버스 포인터
    el.handCanvas.addEventListener('pointerdown', function (ev) {
      const ed = state.editor;
      if (!ed || state.screen !== 'editor') return;
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      if (palmBlocks(ev)) return;
      ev.preventDefault();
      try { el.handCanvas.setPointerCapture(ev.pointerId); } catch (e) {}
      if (ed.activeField !== 'body') { ed.activeField = 'body'; refreshActiveFieldUI(); }
      handActivePointer = ev.pointerId;
      const p = handPos(ev);
      const op = {
        type: 'stroke',
        color: ed.handColor,
        size: ed.handTool === 'eraser' ? HAND_ERASER_SIZE : ed.handSize,
        eraser: ed.handTool === 'eraser',
        points: []
      };
      ed.handOps.push(op);
      ed.handCur = op;
      addHandPoint(op, p.x, p.y);
      updateHandHint();
    });
    el.handCanvas.addEventListener('pointermove', function (ev) {
      const ed = state.editor;
      if (!ed || !ed.handCur || ev.pointerId !== handActivePointer) return;
      ev.preventDefault();
      let evs = [ev];
      if (typeof ev.getCoalescedEvents === 'function') {
        try { const ce = ev.getCoalescedEvents(); if (ce && ce.length) evs = ce; } catch (e) {}
      }
      for (let i = 0; i < evs.length; i++) {
        const p = handPos(evs[i]);
        addHandPoint(ed.handCur, p.x, p.y);
      }
      scheduleGuidePeek(); /* 위 글 보며 쓰기 미리보기도 실시간으로 따라 그려요 */
    });
    function endHandStroke(ev) {
      const ed = state.editor;
      if (!ed || !ed.handCur) { handActivePointer = null; return; }
      if (ev && ev.pointerId !== undefined && handActivePointer !== null && ev.pointerId !== handActivePointer) return;
      const op = ed.handCur;
      ed.handCur = null;
      handActivePointer = null;
      if (!op.points.length) {
        const i = ed.handOps.indexOf(op);
        if (i >= 0) ed.handOps.splice(i, 1);
      }
      renderHandCanvas();
      updateHandHint();
      markDirty();
    }
    el.handCanvas.addEventListener('pointerup', endHandStroke);
    el.handCanvas.addEventListener('pointercancel', endHandStroke);

    // 손글씨 제목 캔버스 포인터
    el.titleCanvas.addEventListener('pointerdown', function (ev) {
      const ed = state.editor;
      if (!ed || state.screen !== 'editor') return;
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      if (palmBlocks(ev)) return;
      ev.preventDefault();
      try { el.titleCanvas.setPointerCapture(ev.pointerId); } catch (e) {}
      if (ed.activeField !== 'title') { ed.activeField = 'title'; refreshActiveFieldUI(); }
      titleActivePointer = ev.pointerId;
      const p = titlePos(ev);
      const op = {
        type: 'stroke',
        color: ed.handColor,
        size: ed.handTool === 'eraser' ? 40 : ed.handSize,
        eraser: ed.handTool === 'eraser',
        points: []
      };
      ed.titleOps.push(op);
      ed.titleCur = op;
      addTitlePoint(op, p.x, p.y);
      updateTitleHint();
    });
    el.titleCanvas.addEventListener('pointermove', function (ev) {
      const ed = state.editor;
      if (!ed || !ed.titleCur || ev.pointerId !== titleActivePointer) return;
      ev.preventDefault();
      let evs = [ev];
      if (typeof ev.getCoalescedEvents === 'function') {
        try { const ce = ev.getCoalescedEvents(); if (ce && ce.length) evs = ce; } catch (e) {}
      }
      for (let i = 0; i < evs.length; i++) {
        const p = titlePos(evs[i]);
        addTitlePoint(ed.titleCur, p.x, p.y);
      }
    });
    function endTitleStroke(ev) {
      const ed = state.editor;
      if (!ed || !ed.titleCur) { titleActivePointer = null; return; }
      if (ev && ev.pointerId !== undefined && titleActivePointer !== null && ev.pointerId !== titleActivePointer) return;
      const op = ed.titleCur;
      ed.titleCur = null;
      titleActivePointer = null;
      if (!op.points.length) {
        const i = ed.titleOps.indexOf(op);
        if (i >= 0) ed.titleOps.splice(i, 1);
      }
      renderTitleCanvas();
      updateTitleHint();
      markDirty();
    }
    el.titleCanvas.addEventListener('pointerup', endTitleStroke);
    el.titleCanvas.addEventListener('pointercancel', endTitleStroke);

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

    // 오늘의 글감
    el.btnDice.addEventListener('click', rollPrompt);

    // 🎤 내가 쓴 일기 읽어보기
    el.btnRead.addEventListener('click', toggleRead);
    el.btnTitleAdd.addEventListener('click', addTitleRow);
    el.btnTitleSub.addEventListener('click', removeTitleRow);
    el.guideAdds.addEventListener('click', function (ev) {
      const btn = ev.target.closest ? ev.target.closest('[data-gsec]') : null;
      if (!btn || btn.disabled) return;
      if (btn.dataset.gact === 'sub') removeGuideRow(btn.dataset.gsec);
      else addGuideRow(btn.dataset.gsec);
    });
    el.btnReadClear.addEventListener('click', function () {
      const ed = state.editor; if (!ed) return;
      ed.readText = '';
      showReadBubble();
      renderDrawRec();
      markDirty();
      toast('읽은 일기를 지웠어요.');
    });

    // 👀 위 글 보며 쓰기 — 접기 / 펼치기
    if (el.btnPeekToggle) {
      el.btnPeekToggle.addEventListener('click', function () {
        peekCollapsed = !peekCollapsed;
        renderGuidePeek();
      });
    }

    // ✍️ 내 일기 글자 획순 연습하기
    if (el.btnStrokePractice) {
      el.btnStrokePractice.addEventListener('click', function () {
        const ed = state.editor;
        openStrokePractice(ed ? (ed.readText || '') : '');
      });
    }
    if (el.strokeModal) {
      el.btnStrokeClose.addEventListener('click', closeStrokePractice);
      el.btnStrokeStart.addEventListener('click', function () { startStrokeText(el.strokeInput.value); });
      el.strokeInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); startStrokeText(el.strokeInput.value); }
      });
      el.strokeChips.addEventListener('click', function (ev) {
        const btn = ev.target.closest ? ev.target.closest('[data-chi]') : null;
        if (!btn) return;
        gotoStrokeChar(Number(btn.dataset.chi));
      });
      el.btnStrokeDemo.addEventListener('click', playStrokeDemo);
      el.btnStrokeRedo.addEventListener('click', redoStrokeChar);
      el.btnStrokePrev.addEventListener('click', function () {
        const wi = strokeWordIndexAt(strokeState.idx);
        if (wi > 0) gotoStrokeWord(wi - 1);
        else toast('첫 낱말이에요!');
      });
      el.btnStrokeNext.addEventListener('click', function () {
        const words = strokeState.words || [];
        const wi = strokeWordIndexAt(strokeState.idx);
        if (words.length && wi >= 0 && wi < words.length - 1) gotoStrokeWord(wi + 1);
        else if (!words.length && strokeState.idx < strokeState.chars.length - 1) gotoStrokeChar(strokeState.idx + 1);
        else toast('마지막 낱말이에요!');
      });
      el.btnStrokeAgain.addEventListener('click', restartStrokePractice);
      el.strokeCanvas.addEventListener('pointerdown', onStrokePointerDown);
      el.strokeCanvas.addEventListener('pointermove', onStrokePointerMove);
      el.strokeCanvas.addEventListener('pointerup', function (ev) { finishStrokeAttempt(ev, false); });
      el.strokeCanvas.addEventListener('pointercancel', function (ev) { finishStrokeAttempt(ev, true); });
      el.strokeCanvas.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
      if (el.btnStrokeSound) el.btnStrokeSound.addEventListener('click', toggleStrokeSound);
      window.addEventListener('resize', function () { if (strokeState.open) renderStrokeCanvas(); });
    }

    // 🪄 자동 그림 그려주기 ON/OFF · 다른 느낌으로
    if (el.btnAutoScene) {
      el.btnAutoScene.addEventListener('click', function () {
        const ed = state.editor; if (!ed) return;
        const next = !ed.autoSceneOn;
        setAutoSceneOn(next, { toast: next ? '일기 내용에 맞춰 그림을 그려 줬어요! 🪄 위에 덧칠해도 돼요!' : '자동 그림을 껐어요. 내가 그린 그림은 그대로 있어요!' });
      });
    }
    if (el.btnAutoSceneShuffle) el.btnAutoSceneShuffle.addEventListener('click', shuffleAutoScene);

    // 💡 단계별 그림 도우미
    el.btnShowSteps.addEventListener('click', function () {
      const ed = state.editor; if (!ed) return;
      ed.showSteps = !ed.showSteps;
      renderDrawHelper();
    });
    el.btnTrace.addEventListener('click', function () {
      const ed = state.editor; if (!ed) return;
      if (!ed.drawIds || !ed.drawIds.length) return;
      ed.traceGuide = !ed.traceGuide;
      renderDrawHelper();
      updateCanvasHint();
      markDirty();
    });
    el.dhSearch.addEventListener('input', function () {
      const ed = state.editor; if (!ed) return;
      ed.topicFilter = el.dhSearch.value || '';
      renderDrawHelper();
    });
    if (el.btnDockPick) {
      el.btnDockPick.addEventListener('click', function () {
        if (!el.drawHelper) return;
        try { el.drawHelper.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        catch (e) { el.drawHelper.scrollIntoView(); }
        el.dhTopics.classList.remove('is-flash');
        void el.dhTopics.offsetWidth;
        el.dhTopics.classList.add('is-flash');
      });
    }
    if (el.btnDockToggle) {
      el.btnDockToggle.addEventListener('click', function () {
        stepsCollapsed = !stepsCollapsed;
        applyStepDockUI();
      });
    }
    el.dhTopics.addEventListener('click', function (ev) {
      const btn = ev.target.closest ? ev.target.closest('[data-element]') : null;
      const ed = state.editor;
      if (!btn || !ed) return;
      const id = btn.dataset.element;
      if (ed.drawIds.length === 1 && ed.drawIds[0] === id) setDrawSelection([], false);
      else setDrawSelection([id], true);
    });
    el.dhScenes.addEventListener('click', function (ev) {
      const btn = ev.target.closest ? ev.target.closest('[data-scene]') : null;
      const ed = state.editor;
      if (!btn || !ed) return;
      const s = drawSceneById(btn.dataset.scene);
      if (!s) return;
      const on = ed.drawIds.length === s.ids.length && s.ids.every(function (id, k) { return ed.drawIds[k] === id; });
      if (on) setDrawSelection([], false);
      else setDrawSelection(s.ids.slice(), true);
    });
    el.dhRec.addEventListener('click', function (ev) {
      const btn = ev.target.closest ? ev.target.closest('[data-combo],[data-element],[data-scene]') : null;
      const ed = state.editor;
      if (!btn || !ed) return;
      if (btn.dataset.scene) {
        const s = drawSceneById(btn.dataset.scene);
        if (!s) return;
        const on = ed.drawIds.length === s.ids.length && s.ids.every(function (id, k) { return ed.drawIds[k] === id; });
        if (on) setDrawSelection([], false);
        else setDrawSelection(s.ids.slice(), true);
        return;
      }
      if (btn.dataset.element) {
        const id = btn.dataset.element;
        if (ed.drawIds.length === 1 && ed.drawIds[0] === id) setDrawSelection([], false);
        else setDrawSelection([id], true);
        return;
      }
      const idx = Number(btn.dataset.combo);
      const rec = computeDrawRec(ed);
      const c = rec.combos[idx];
      if (!c) return;
      const on = ed.drawIds.length === c.ids.length && c.ids.every(function (id, k) { return ed.drawIds[k] === id; });
      if (on) setDrawSelection([], false);
      else setDrawSelection(c.ids.slice(), true);
    });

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
    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      if (!el.confirmOverlay.hidden) { closeConfirm(false); return; }
      if (strokeState.open) closeStrokePractice();
    });

    // 날짜가 바뀌면 달력 다시 그리기 (앱을 오래 열어 둔 경우)
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) return;
      if (state.screen === 'calendar') renderCalendar();
    });

    window.addEventListener('hashchange', function () { applyRoute(); });
    window.addEventListener('resize', function () { syncHandToolsHeight(); scheduleBars(); });
    /* 스크롤할 때마다 지금 구간(손글씨/그림)에 맞는 막대로 바까요 */
    window.addEventListener('scroll', scheduleBars, { passive: true });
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
    loadPalmPrefs();
    bindEvents();
    syncHandToolsHeight();
    if (window.ResizeObserver && el.handTools) {
      try { handToolsRO = new ResizeObserver(syncHandToolsHeight); handToolsRO.observe(el.handTools); } catch (e) {}
    }
    const now = new Date();
    state.calYear = now.getFullYear();
    state.calMonth = now.getMonth();
    try { await ensureJuaLoaded(); } catch (e) {}
    setupRead();
    await loadAllEntries();
    renderCalendar();
    await applyRoute();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
