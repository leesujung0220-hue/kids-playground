/* 오목 — 판정·위협·AI·대국 세션 (DOM 없음, quickjs 테스트 가능) */
var Omok = (function () {
  'use strict';
  var EMPTY = 0, BLACK = 1, WHITE = 2;
  var DIRS = [
    { k: 'h', d: [1, 0] },   /* 가로 */
    { k: 'v', d: [0, 1] },   /* 세로 */
    { k: 'd1', d: [1, 1] },  /* ↘ 대각 */
    { k: 'd2', d: [1, -1] }  /* ↗ 대각 */
  ];

  function board(n) { var b = []; for (var i = 0; i < n * n; i++) b.push(0); return b; }
  function clone(b) { return b.slice(); }
  function ix(n, x, y) { return y * n + x; }
  function inB(n, x, y) { return x >= 0 && y >= 0 && x < n && y < n; }
  function at(b, n, x, y) { return inB(n, x, y) ? b[y * n + x] : -1; }
  function set(b, n, x, y, c) { if (inB(n, x, y)) b[y * n + x] = c; }
  function colorOf(c) { return c === BLACK ? 'black' : 'white'; }
  function opp(c) { return c === BLACK ? WHITE : BLACK; }

  /* (x,y)를 지나는 한 줄에서 같은 색이 이어진 칸들 */
  function runCells(b, n, x, y, dx, dy, color) {
    var cells = [[x, y]], cx, cy;
    cx = x + dx; cy = y + dy;
    while (inB(n, cx, cy) && at(b, n, cx, cy) === color) { cells.push([cx, cy]); cx += dx; cy += dy; }
    cx = x - dx; cy = y - dy;
    while (inB(n, cx, cy) && at(b, n, cx, cy) === color) { cells.unshift([cx, cy]); cx -= dx; cy -= dy; }
    return cells;
  }

  /* 마지막에 놓은 (x,y)로 5목이 되었으면 그 칸들, 아니면 null */
  function winLine(b, n, x, y, color, dirKey) {
    for (var i = 0; i < DIRS.length; i++) {
      var D = DIRS[i];
      if (dirKey && D.k !== dirKey) continue;
      var cells = runCells(b, n, x, y, D.d[0], D.d[1], color);
      if (cells.length >= 5) return cells;
    }
    return null;
  }

  /* 보드 어디든 color 로 5목이 있나 */
  function hasLine(b, n, color, dirKey) {
    for (var i = 0; i < DIRS.length; i++) {
      var D = DIRS[i];
      if (dirKey && D.k !== dirKey) continue;
      var dx = D.d[0], dy = D.d[1];
      for (var y = 0; y < n; y++) {
        for (var x = 0; x < n; x++) {
          if (at(b, n, x, y) !== color) continue;
          if (at(b, n, x - dx, y - dy) === color) continue; /* 줄의 시작만 센다 */
          var len = 1;
          while (at(b, n, x + len * dx, y + len * dy) === color) len++;
          if (len >= 5) return true;
        }
      }
    }
    return false;
  }

  /* color 가 한 수로 이기는 자리들 */
  function winningPoints(b, n, color) {
    var out = [];
    for (var y = 0; y < n; y++) {
      for (var x = 0; x < n; x++) {
        if (at(b, n, x, y) !== EMPTY) continue;
        var near = false;
        for (var i = 0; i < DIRS.length; i++) {
          var D = DIRS[i];
          if (at(b, n, x + D.d[0], y + D.d[1]) === color || at(b, n, x - D.d[0], y - D.d[1]) === color) near = true;
        }
        if (!near) continue;
        set(b, n, x, y, color);
        var w = winLine(b, n, x, y, color);
        set(b, n, x, y, EMPTY);
        if (w) out.push([x, y]);
      }
    }
    return out;
  }

  /* color 가 한 수로 '양쪽이 열린 4'를 만드는 자리들 (열린 3 막기 판정용) */
  function openFourPoints(b, n, color) {
    var out = [];
    for (var y = 0; y < n; y++) {
      for (var x = 0; x < n; x++) {
        if (at(b, n, x, y) !== EMPTY) continue;
        set(b, n, x, y, color);
        var made = false;
        for (var i = 0; i < DIRS.length && !made; i++) {
          var D = DIRS[i], dx = D.d[0], dy = D.d[1];
          var cells = runCells(b, n, x, y, dx, dy, color);
          if (cells.length === 4) {
            var f = cells[cells.length - 1], back = cells[0];
            if (at(b, n, f[0] + dx, f[1] + dy) === EMPTY && at(b, n, back[0] - dx, back[1] - dy) === EMPTY) made = true;
          }
        }
        set(b, n, x, y, EMPTY);
        if (made) out.push([x, y]);
      }
    }
    return out;
  }

  /* 한 칸의 모양 점수 (AI 휴리스틱) */
  function shapeScore(len, openEnds) {
    if (len >= 5) return 1000000;
    if (len === 4) return openEnds >= 2 ? 50000 : (openEnds === 1 ? 9000 : 0);
    if (len === 3) return openEnds >= 2 ? 4200 : (openEnds === 1 ? 600 : 0);
    if (len === 2) return openEnds >= 2 ? 320 : (openEnds === 1 ? 60 : 0);
    return openEnds > 0 ? 10 : 0;
  }
  function pointScore(b, n, x, y, color) {
    var total = 0;
    for (var i = 0; i < DIRS.length; i++) {
      var dx = DIRS[i].d[0], dy = DIRS[i].d[1];
      var f = 0, fx = x + dx, fy = y + dy;
      while (inB(n, fx, fy) && at(b, n, fx, fy) === color) { f++; fx += dx; fy += dy; }
      var g = 0, gx = x - dx, gy = y - dy;
      while (inB(n, gx, gy) && at(b, n, gx, gy) === color) { g++; gx -= dx; gy -= dy; }
      var open = 0;
      if (inB(n, fx, fy) && at(b, n, fx, fy) === EMPTY) open++;
      if (inB(n, gx, gy) && at(b, n, gx, gy) === EMPTY) open++;
      total += shapeScore(f + g + 1, open);
    }
    return total;
  }

  function candidates(b, n, dist) {
    var out = [], d = dist || 2;
    for (var y = 0; y < n; y++) {
      for (var x = 0; x < n; x++) {
        if (at(b, n, x, y) !== EMPTY) continue;
        var near = false;
        for (var j = -d; j <= d && !near; j++) {
          for (var i = -d; i <= d; i++) {
            if (!i && !j) continue;
            if (at(b, n, x + i, y + j) > 0) { near = true; break; }
          }
        }
        if (near) out.push([x, y]);
      }
    }
    return out;
  }

  /* 똑똑한 AI(9~10세): 한 수 앞을 더 보고, 열린 4·이중 위협을 노린다 */
  function aiSmart(b, n, me, you, cands, mid, rng) {
    var myOF = openFourPoints(b, n, me);
    var yourOF = openFourPoints(b, n, you);
    function inPts(pts, p) {
      for (var i = 0; i < pts.length; i++) if (pts[i][0] === p[0] && pts[i][1] === p[1]) return true;
      return false;
    }
    var best = null, bs = -1e9;
    for (var c = 0; c < cands.length; c++) {
      var p = cands[c], x = p[0], y = p[1];
      var atk = pointScore(b, n, x, y, me);
      var def = pointScore(b, n, x, y, you);
      set(b, n, x, y, me);
      var myThreats = winningPoints(b, n, me).length;
      var oppWins = winningPoints(b, n, you).length;
      var oc = candidates(b, n, 2), oppBest = 0;
      for (var k = 0; k < oc.length; k++) {
        if (oc[k][0] === x && oc[k][1] === y) continue;
        var v = pointScore(b, n, oc[k][0], oc[k][1], you);
        if (v > oppBest) oppBest = v;
      }
      set(b, n, x, y, EMPTY);
      var dc = Math.abs(x - mid) + Math.abs(y - mid);
      var sc = atk * 1.0 + def * 1.05 + (n - dc) * 4 - oppBest * 0.55;
      if (inPts(myOF, p)) sc += 9000;
      if (inPts(yourOF, p)) sc += 7000;
      sc += myThreats * 6000 - oppWins * 9000;
      sc += rng() * 30;
      if (sc > bs) { bs = sc; best = p; }
    }
    return best;
  }

  /* AI 한 수: level 'easy' | 'normal' | 'smart' */
  function aiMove(b, n, color, level, rng) {
    rng = rng || BG.rand;
    var me = color, you = opp(color);
    var mid = Math.floor(n / 2);
    var empty = 0;
    for (var i = 0; i < n * n; i++) if (b[i] === EMPTY) empty++;
    if (!empty) return null;

    var mine = winningPoints(b, n, me);
    if (mine.length) return mine[Math.floor(rng() * mine.length) % mine.length];

    var yours = winningPoints(b, n, you);
    if (yours.length) {
      if (level !== 'easy' || rng() < 0.8) return yours[Math.floor(rng() * yours.length) % yours.length];
    }

    var cands = candidates(b, n, 2);
    if (!cands.length) {
      return at(b, n, mid, mid) === EMPTY ? [mid, mid] : null;
    }
    if (level === 'smart') return aiSmart(b, n, me, you, cands, mid, rng);
    var best = null, bestScore = -1;
    for (var c = 0; c < cands.length; c++) {
      var p = cands[c];
      var atk = pointScore(b, n, p[0], p[1], me);
      var def = pointScore(b, n, p[0], p[1], you);
      var sc;
      if (level === 'normal') {
        var dc = Math.abs(p[0] - mid) + Math.abs(p[1] - mid);
        sc = atk * 1.15 + def * 0.95 + (n - dc) * 3;
      } else {
        sc = atk * 0.35 + def * 0.5 + rng() * 220;
      }
      if (sc > bestScore) { bestScore = sc; best = p; }
    }
    return best;
  }

  /* ---------------- 대국 세션 ---------------- */
  function session(opts) {
    opts = opts || {};
    var n = opts.size || 9;
    var level = opts.level || 'easy';
    var s = {
      n: n, level: level, b: board(n), player: BLACK, ai: WHITE,
      turn: BLACK, status: 'playing', last: null, winCells: null, history: [], count: 0
    };
    function snap() {
      s.history.push({ b: clone(s.b), turn: s.turn, status: s.status, last: s.last, winCells: s.winCells, count: s.count });
    }
    function restore(h) {
      s.b = clone(h.b); s.turn = h.turn; s.status = h.status; s.last = h.last; s.winCells = h.winCells; s.count = h.count;
    }
    s.snapshot = snap;
    s.place = function (x, y) {
      if (s.status !== 'playing') return { ok: false, reason: 'over' };
      if (!inB(n, x, y)) return { ok: false, reason: 'out' };
      if (at(s.b, n, x, y) !== EMPTY) return { ok: false, reason: 'taken' };
      snap();
      set(s.b, n, x, y, s.turn);
      s.last = [x, y];
      s.count++;
      var w = winLine(s.b, n, x, y, s.turn);
      if (w) {
        s.winCells = w;
        s.status = (s.turn === s.player) ? 'won' : 'lost';
      } else {
        s.turn = opp(s.turn);
      }
      return { ok: true, win: !!w, status: s.status };
    };
    s.aiStep = function () {
      if (s.status !== 'playing' || s.turn !== s.ai) return false;
      var mv = aiMove(s.b, n, s.ai, level);
      if (!mv) { s.status = 'draw'; return false; }
      return s.place(mv[0], mv[1]).ok;
    };
    s.undo = function () {
      if (!s.history.length) return false;
      var h;
      while (s.history.length) {
        h = s.history.pop();
        if (h.turn === s.player) { restore(h); return true; }
      }
      return false;
    };
    s.reset = function () {
      s.b = board(n); s.turn = s.player; s.status = 'playing';
      s.last = null; s.winCells = null; s.history = []; s.count = 0;
    };
    return s;
  }

  return {
    EMPTY: EMPTY, BLACK: BLACK, WHITE: WHITE, DIRS: DIRS,
    board: board, clone: clone, at: at, set: set, inB: inB, ix: ix,
    runCells: runCells, winLine: winLine, hasLine: hasLine,
    winningPoints: winningPoints, openFourPoints: openFourPoints,
    pointScore: pointScore, candidates: candidates, aiMove: aiMove,
    session: session, colorOf: colorOf, opp: opp
  };
})();
