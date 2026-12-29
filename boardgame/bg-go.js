/* 바둑 — 활로(숨구멍)·따먹기·자살수·패·계가·AI·대국 세션 */
var Go = (function () {
  'use strict';
  var EMPTY = 0, BLACK = 1, WHITE = 2;
  var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  function board(n) { var b = []; for (var i = 0; i < n * n; i++) b.push(0); return b; }
  function ix(n, x, y) { return y * n + x; }
  function inB(n, x, y) { return x >= 0 && y >= 0 && x < n && y < n; }
  function at(b, n, x, y) { return inB(n, x, y) ? b[y * n + x] : -1; }
  function opp(c) { return c === BLACK ? WHITE : BLACK; }
  function key(b) { return b.join(','); }
  function clone(b) { return b.slice(); }

  /* 같은 색이 이어진 돌들 + 숨구멍(활로) */
  function group(b, n, x, y) {
    var c = at(b, n, x, y);
    if (c !== BLACK && c !== WHITE) return { color: 0, stones: [], libs: [] };
    var seen = {}, stones = [], libs = [], libSeen = {};
    var stack = [[x, y]];
    seen[ix(n, x, y)] = 1;
    while (stack.length) {
      var p = stack.pop();
      stones.push(ix(n, p[0], p[1]));
      for (var i = 0; i < 4; i++) {
        var nx = p[0] + DIRS[i][0], ny = p[1] + DIRS[i][1];
        if (!inB(n, nx, ny)) continue;
        var v = b[ny * n + nx], k = ny * n + nx;
        if (v === EMPTY) {
          if (!libSeen[k]) { libSeen[k] = 1; libs.push(k); }
        } else if (v === c && !seen[k]) {
          seen[k] = 1; stack.push([nx, ny]);
        }
      }
    }
    return { color: c, stones: stones, libs: libs };
  }

  function libertiesOf(b, n, x, y) { return group(b, n, x, y).libs; }

  /* 한 수 두기(새 상태 반환). 자살수·패·이미 돌 있는 곳 거부 */
  function tryMove(st, x, y) {
    var n = st.n, b = clone(st.b), color = st.turn;
    if (!inB(n, x, y)) return { ok: false, reason: 'out' };
    if (b[ix(n, x, y)] !== EMPTY) return { ok: false, reason: 'taken' };
    b[ix(n, x, y)] = color;
    var you = opp(color), captured = [];
    for (var i = 0; i < 4; i++) {
      var nx = x + DIRS[i][0], ny = y + DIRS[i][1];
      if (!inB(n, nx, ny) || b[ny * n + nx] !== you) continue;
      var g = group(b, n, nx, ny);
      if (g.libs.length === 0) {
        for (var j = 0; j < g.stones.length; j++) {
          var k = g.stones[j];
          if (b[k] !== EMPTY) { b[k] = EMPTY; captured.push(k); }
        }
      }
    }
    var mine = group(b, n, x, y);
    if (mine.libs.length === 0 && captured.length === 0) return { ok: false, reason: 'suicide' };
    var nk = key(b);
    if (st.koKey && nk === st.koKey) return { ok: false, reason: 'ko' };
    return {
      ok: true, reason: '', captured: captured, color: color,
      state: { n: n, b: b, turn: you, koKey: key(st.b), last: [x, y] }
    };
  }

  function legalMoves(st) {
    var out = [], n = st.n;
    for (var y = 0; y < n; y++) {
      for (var x = 0; x < n; x++) {
        if (st.b[y * n + x] !== EMPTY) continue;
        var r = tryMove(st, x, y);
        if (r.ok) out.push([x, y]);
      }
    }
    return out;
  }

  /* 집(영역) 계산 — 중국식 간단 셈: 돌 + 자기만 둘러싼 빈칸 */
  function areaScore(b, n) {
    var seen = {}, black = 0, white = 0;
    for (var i = 0; i < n * n; i++) {
      if (b[i] === BLACK) black++;
      else if (b[i] === WHITE) white++;
    }
    for (var y = 0; y < n; y++) {
      for (var x = 0; x < n; x++) {
        var k = y * n + x;
        if (b[k] !== EMPTY || seen[k]) continue;
        var stack = [[x, y]], region = [], border = {};
        seen[k] = 1;
        while (stack.length) {
          var p = stack.pop();
          region.push(p);
          for (var d = 0; d < 4; d++) {
            var nx = p[0] + DIRS[d][0], ny = p[1] + DIRS[d][1];
            if (!inB(n, nx, ny)) continue;
            var kk = ny * n + nx, v = b[kk];
            if (v === EMPTY) {
              if (!seen[kk]) { seen[kk] = 1; stack.push([nx, ny]); }
            } else border[v] = 1;
          }
        }
        if (border[BLACK] && !border[WHITE]) black += region.length;
        else if (border[WHITE] && !border[BLACK]) white += region.length;
      }
    }
    return { black: black, white: white };
  }

  /* 자기 집 한 칸(눈)인가 — AI 가 자기 집을 메우지 않도록 */
  function isOwnEye(b, n, x, y, color) {
    if (b[ix(n, x, y)] !== EMPTY) return false;
    for (var i = 0; i < 4; i++) {
      var nx = x + DIRS[i][0], ny = y + DIRS[i][1];
      if (!inB(n, nx, ny)) return false;
      if (b[ny * n + nx] !== color) return false;
    }
    return true;
  }

  function stonesNear(b, n, x, y, d) {
    d = d || 2;
    for (var j = -d; j <= d; j++) {
      for (var i = -d; i <= d; i++) {
        if (!i && !j) continue;
        if (at(b, n, x + i, y + j) > 0) return true;
      }
    }
    return false;
  }

  function moveScore(st, x, y, rng) {
    var n = st.n, color = st.turn, you = opp(color), b = st.b;
    var r = tryMove(st, x, y);
    if (!r.ok) return -1e9;
    var sc = r.captured.length * 40;
    /* 내가 살아나는가 */
    var nb = r.state.b;
    var mine = group(nb, n, x, y);
    if (mine.libs.length === 1) sc -= 18;
    if (mine.libs.length >= 2) sc += 6;
    /* 옆 상대 돌을 잡기 직전으로 만드는가 */
    for (var i = 0; i < 4; i++) {
      var nx = x + DIRS[i][0], ny = y + DIRS[i][1];
      if (!inB(n, nx, ny) || nb[ny * n + nx] !== you) continue;
      var g = group(nb, n, nx, ny);
      if (g.libs.length === 1) sc += 14;
      else if (g.libs.length === 2) sc += 4;
    }
    sc += stonesNear(b, n, x, y, 2) ? 4 : -3;
    sc += (rng ? rng() : BG.rand()) * 4;
    return sc;
  }

  function aiMove(st, level, rng) {
    rng = rng || BG.rand;
    var legal = [], n = st.n;
    for (var y = 0; y < n; y++) {
      for (var x = 0; x < n; x++) {
        if (st.b[y * n + x] !== EMPTY) continue;
        if (isOwnEye(st.b, n, x, y, st.turn)) continue; /* 내 집은 안 메운다 */
        var r = tryMove(st, x, y);
        if (!r.ok) continue;
        legal.push([x, y, r]);
      }
    }
    if (!legal.length) return null;
    if (level !== 'normal') {
      var near = legal.filter(function (m) { return stonesNear(st.b, n, m[0], m[1], 2); });
      var pool = near.length ? near : legal;
      return rng_pick(pool, rng);
    }
    var best = null, bs = -1e9;
    for (var i = 0; i < legal.length; i++) {
      var m = legal[i];
      var sc = moveScore(st, m[0], m[1], rng);
      if (sc > bs) { bs = sc; best = m; }
    }
    return best;
  }
  function rng_pick(arr, rng) {
    var r = (rng || BG.rand)();
    var m = arr[Math.floor(r * arr.length) % arr.length];
    return [m[0], m[1]];
  }

  /* ---------------- 대국 세션 ---------------- */
  /* mode: 'capture' (5돌 먼저 따내기) | 'area' (중국식 간단 계가) */
  function session(opts) {
    opts = opts || {};
    var n = opts.size || 9;
    var mode = opts.mode || 'capture';
    var target = opts.target || 5;
    var level = opts.level || 'easy';
    var s = {
      n: n, mode: mode, target: target, level: level,
      player: BLACK, ai: WHITE,
      st: { n: n, b: board(n), turn: BLACK, koKey: null, last: null },
      capMe: 0, capAi: 0, passes: 0, status: 'playing',
      history: [], capturedFlash: [], last: null, message: ''
    };
    Object.defineProperty(s, 'b', { get: function () { return s.st.b; } });
    Object.defineProperty(s, 'turn', { get: function () { return s.st.turn; } });
    function snap() {
      s.history.push({
        st: { n: s.st.n, b: clone(s.st.b), turn: s.st.turn, koKey: s.st.koKey, last: s.st.last },
        capMe: s.capMe, capAi: s.capAi, passes: s.passes, status: s.status
      });
    }
    function afterMove(res) {
      s.st = res.state;
      s.last = res.state.last;
      s.capturedFlash = res.captured.slice();
      s.passes = 0;
      if (res.color === s.player) s.capMe += res.captured.length;
      else s.capAi += res.captured.length;
      if (mode === 'capture') {
        if (s.capMe >= target) s.status = 'won';
        else if (s.capAi >= target) s.status = 'lost';
      }
    }
    s.place = function (x, y) {
      if (s.status !== 'playing') return { ok: false, reason: 'over' };
      var res = tryMove(s.st, x, y);
      if (!res.ok) return res;
      snap();
      afterMove(res);
      return { ok: true, captured: res.captured, status: s.status };
    };
    s.pass = function () {
      if (s.status !== 'playing') return { ok: false, reason: 'over' };
      snap();
      s.passes++;
      s.capturedFlash = [];
      s.st = { n: n, b: clone(s.st.b), turn: opp(s.st.turn), koKey: null, last: null };
      if (mode === 'area' && s.passes >= 2) {
        var sc = areaScore(s.st.b, n);
        s.finalScore = sc;
        s.status = sc.black > sc.white ? 'won' : (sc.black === sc.white ? 'draw' : 'lost');
      }
      return { ok: true, status: s.status };
    };
    s.aiStep = function () {
      if (s.status !== 'playing' || s.st.turn !== s.ai) return false;
      var mv = aiMove(s.st, level);
      if (!mv) { s.pass(); return true; }
      var res = tryMove(s.st, mv[0], mv[1]);
      if (!res.ok) return false;
      snap();
      afterMove(res);
      return true;
    };
    s.undo = function () {
      if (!s.history.length) return false;
      var h;
      while (s.history.length) {
        h = s.history.pop();
        if (h.st.turn === s.player) {
          s.st = { n: h.st.n, b: clone(h.st.b), turn: h.st.turn, koKey: h.st.koKey, last: h.st.last };
          s.capMe = h.capMe; s.capAi = h.capAi; s.passes = h.passes; s.status = h.status;
          s.last = h.st.last; s.capturedFlash = [];
          return true;
        }
      }
      return false;
    };
    s.score = function () { return areaScore(s.st.b, n); };
    s.reset = function () {
      s.st = { n: n, b: board(n), turn: BLACK, koKey: null, last: null };
      s.capMe = 0; s.capAi = 0; s.passes = 0; s.status = 'playing';
      s.history = []; s.capturedFlash = []; s.last = null; s.finalScore = null;
    };
    return s;
  }

  return {
    EMPTY: EMPTY, BLACK: BLACK, WHITE: WHITE, DIRS: DIRS,
    board: board, at: at, inB: inB, ix: ix, opp: opp, key: key, clone: clone,
    group: group, libertiesOf: libertiesOf, tryMove: tryMove, legalMoves: legalMoves,
    areaScore: areaScore, isOwnEye: isOwnEye, stonesNear: stonesNear,
    moveScore: moveScore, aiMove: aiMove, session: session
  };
})();
