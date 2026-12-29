/* 기억력 게임 — 짝 맞추기 카드 · 반짝 순서 따라 누르기 · 뭐가 사라졌을까 (DOM 없음) */
var MEMG = (function () {
  'use strict';

  var TABS = [
    { id: 'match', icon: '🃏', name: '짝 맞추기 카드', desc: '카드를 뒤집어 같은 그림 짝 찾기' },
    { id: 'simon', icon: '✨', name: '반짝 순서 누르기', desc: '순서대로 반짝! 똑같이 눌러요' },
    { id: 'miss', icon: '🫥', name: '뭐가 사라졌을까?', desc: '외운 그림 중 사라진 것 찾기' }
  ];

  var POOL = [
    '🍎', '🍌', '🍓', '🍇', '🍊', '🍉', '🐶', '🐱', '🐰', '🐻', '🐼', '🦊', '🐥', '🐟', '🦋', '🌸',
    '🌻', '⭐', '🍩', '🍪', '🎈', '🚗', '🚀', '⚽', '🎨', '🎁', '🍦', '🍭', '🐸', '🦁', '🐮', '🐷',
    '🐵', '🦄', '🌈', '☀️', '🍋', '🍒', '🥕', '🌽', '🧸', '🪁', '🎵', '🍔', '🍕', '🍰'
  ];

  function rnd(rng) { return (typeof rng === 'function' ? rng : BG.rand)(); }
  function ri(n, rng) { return Math.floor(rnd(rng) * n) % n; }
  function shuffle(arr, rng) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rnd(rng) * (i + 1)) % (i + 1);
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  /* ---------------- 최고 기록 저장 (bg_mem_best_<종류>_<나이>) ---------------- */
  function bestKey(kind, age) { return 'bg_mem_best_' + kind + '_' + age; }
  function bestGet(kind, age) {
    var v = BG.rawGet(bestKey(kind, age));
    if (v === null || v === '' || v === undefined) return 0;
    var n = parseInt(v, 10);
    return isNaN(n) ? 0 : n;
  }
  function bestSet(kind, age, val, mode) {
    var cur = bestGet(kind, age);
    var isNew = false;
    if (!cur) { isNew = true; cur = val; }
    else if (mode === 'min') { if (val < cur) { cur = val; isNew = true; } }
    else { if (val > cur) { cur = val; isNew = true; } }
    BG.rawSet(bestKey(kind, age), String(cur));
    return { best: cur, isNew: isNew };
  }
  function bestLabel(kind, age) {
    var b = bestGet(kind, age);
    if (!b) return '';
    if (kind === 'match') return '최고 ' + b + '번';
    if (kind === 'simon') return '최고 ' + b + '칸';
    return '최고 ' + b + '/5';
  }

  /* ---------------- 1. 짝 맞추기 카드 ---------------- */
  function matchSession(opts) {
    opts = opts || {};
    var age = opts.age || '5-6';
    var cols = age === '5-6' ? 3 : 4;
    var rows = age === '5-6' ? 4 : (age === '7-8' ? 4 : 5);
    var pairs = (cols * rows) / 2;
    var rng = opts.rng;
    var pool = POOL.slice();
    shuffle(pool, rng);
    var chosen = pool.slice(0, pairs);
    var cards = [], i;
    for (i = 0; i < pairs; i++) {
      cards.push({ emoji: chosen[i], pair: i });
      cards.push({ emoji: chosen[i], pair: i });
    }
    shuffle(cards, rng);
    var s = {
      game: 'match', age: age, cols: cols, rows: rows, pairs: pairs, cards: cards,
      open: [], matched: {}, matchedCount: 0, tries: 0, mismatch: null, peek: false, done: false, msg: ''
    };
    s.isUp = function (i) {
      if (s.peek) return true;
      if (s.matched[i]) return true;
      if (s.open.indexOf(i) >= 0) return true;
      if (s.mismatch && (s.mismatch[0] === i || s.mismatch[1] === i)) return true;
      return false;
    };
    s.tap = function (i) {
      if (s.done) return { ok: false, done: true };
      if (i < 0 || i >= s.cards.length) return { ok: false };
      if (s.peek) return { ok: false, peek: true };
      if (s.mismatch) s.mismatch = null;
      if (s.matched[i] || s.open.indexOf(i) >= 0) return { ok: false };
      if (s.open.length >= 2) s.open = [];
      s.open.push(i);
      if (s.open.length === 1) return { ok: true, first: i };
      var a = s.open[0], b = s.open[1];
      s.tries++;
      if (s.cards[a].pair === s.cards[b].pair) {
        s.matched[a] = 1; s.matched[b] = 1; s.matchedCount++;
        s.open = [];
        if (s.matchedCount >= s.pairs) {
          s.done = true;
          return { ok: true, match: true, pair: [a, b], done: true, tries: s.tries };
        }
        return { ok: true, match: true, pair: [a, b], done: false, tries: s.tries };
      }
      s.mismatch = [a, b];
      s.open = [];
      return { ok: true, match: false, pair: [a, b], tries: s.tries };
    };
    s.cover = function () { s.mismatch = null; return true; };
    s.reset = function () { return matchSession(opts); };
    return s;
  }

  /* ---------------- 2. 반짝 순서 따라 누르기 (사이먼) ---------------- */
  function simonSession(opts) {
    opts = opts || {};
    var age = opts.age || '5-6';
    var n = age === '5-6' ? 4 : (age === '7-8' ? 6 : 9);
    var cols = age === '5-6' ? 2 : 3;
    var rows = age === '5-6' ? 2 : (age === '7-8' ? 2 : 3);
    var rng = opts.rng;
    var s = {
      game: 'simon', age: age, n: n, cols: cols, rows: rows,
      seq: [], state: 'idle', step: 0, round: 0, best: 0, lit: -1, msg: ''
    };
    s.addStep = function () {
      var idx = ri(n, rng);
      if (s.seq.length && n > 1) {
        var guard = 0;
        while (idx === s.seq[s.seq.length - 1] && guard < 12) { idx = ri(n, rng); guard++; }
      }
      s.seq.push(idx);
      s.round = s.seq.length;
      s.step = 0;
      s.state = 'watch';
      return s.seq.slice();
    };
    s.beginInput = function () { s.state = 'input'; s.step = 0; return s.step; };
    s.press = function (idx) {
      if (s.state !== 'input') return { ok: false, ignored: true };
      if (s.seq[s.step] !== idx) {
        s.state = 'over';
        return { ok: false, over: true, at: s.step, length: s.seq.length - 1, best: s.best };
      }
      s.step++;
      if (s.step >= s.seq.length) {
        s.state = 'roundDone';
        if (s.seq.length > s.best) s.best = s.seq.length;
        return { ok: true, complete: true, length: s.seq.length, best: s.best };
      }
      return { ok: true, complete: false, step: s.step };
    };
    s.reset = function () { s.seq = []; s.state = 'idle'; s.step = 0; s.round = 0; s.best = 0; s.lit = -1; s.msg = ''; };
    return s;
  }

  /* ---------------- 3. 뭐가 사라졌을까? ---------------- */
  function missSession(opts) {
    opts = opts || {};
    var age = opts.age || '5-6';
    var shownN = age === '5-6' ? 4 : (age === '7-8' ? 6 : 8);
    var k = age === '9-10' ? 2 : 1;
    var rounds = 5;
    var rng = opts.rng;
    var s = {
      game: 'miss', age: age, shownN: shownN, k: k, rounds: rounds, round: 0, phase: 'idle', score: 0,
      shown: [], after: [], missing: [], options: [], picked: [], answered: false, lastCorrect: null, msg: ''
    };
    function newRound() {
      s.round++;
      var pool = shuffle(POOL.slice(), rng);
      s.shown = pool.slice(0, shownN);
      var idxs = [], i;
      for (i = 0; i < shownN; i++) idxs.push(i);
      shuffle(idxs, rng);
      var missIdx = idxs.slice(0, k);
      s.missing = missIdx.map(function (q) { return s.shown[q]; });
      s.after = s.shown.map(function (e, q) { return missIdx.indexOf(q) >= 0 ? null : e; });
      var decoys = [];
      for (i = 0; i < pool.length && decoys.length < (4 - k); i++) {
        if (s.shown.indexOf(pool[i]) < 0 && decoys.indexOf(pool[i]) < 0) decoys.push(pool[i]);
      }
      s.options = shuffle(s.missing.concat(decoys), rng);
      s.picked = [];
      s.answered = false;
      s.lastCorrect = null;
      s.phase = 'show';
      s.msg = '그림을 잘 보고 외워 두세요!';
      return s.shown.slice();
    }
    s.start = function () { s.round = 0; s.score = 0; newRound(); return s.shown.slice(); };
    s.toAsk = function () {
      if (s.phase === 'show') { s.phase = 'ask'; s.msg = '사라진 그림을 찾아 보세요!'; }
      return s.phase;
    };
    s.choose = function (optIdx) {
      if (s.phase !== 'ask' || s.answered) return { ok: false };
      if (optIdx < 0 || optIdx >= s.options.length) return { ok: false };
      var emoji = s.options[optIdx], i;
      if (s.k === 1) {
        s.answered = true;
        var ok = emoji === s.missing[0];
        if (ok) s.score++;
        s.lastCorrect = ok; s.phase = 'done';
        return { ok: ok, done: true, missing: s.missing.slice(), score: s.score };
      }
      if (s.picked.indexOf(optIdx) >= 0) return { ok: false, ignored: true };
      s.picked.push(optIdx);
      if (s.picked.length < s.k) return { ok: true, partial: true, picked: s.picked.slice() };
      s.answered = true;
      var got = s.picked.map(function (q) { return s.options[q]; });
      var ok2 = true;
      for (i = 0; i < s.k; i++) if (s.missing.indexOf(got[i]) < 0) ok2 = false;
      if (ok2) s.score++;
      s.lastCorrect = ok2; s.phase = 'done';
      return { ok: ok2, done: true, missing: s.missing.slice(), score: s.score, picked: s.picked.slice() };
    };
    s.next = function () {
      if (s.phase !== 'done') return { ok: false };
      if (s.round >= s.rounds) return { ok: true, finished: true, score: s.score };
      newRound();
      return { ok: true, finished: false };
    };
    return s;
  }

  return {
    TABS: TABS, POOL: POOL,
    bestKey: bestKey, bestGet: bestGet, bestSet: bestSet, bestLabel: bestLabel,
    matchSession: matchSession, simonSession: simonSession, missSession: missSession
  };
})();
