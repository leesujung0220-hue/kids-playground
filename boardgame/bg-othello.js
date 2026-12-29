/* 오셀로(리버시) — 8방향 뒤집기·합법 수·패스·종료·AI·대국 세션 */
var Othello = (function () {
  'use strict';
  var N = 8;
  var EMPTY = 0, BLACK = 1, WHITE = 2;
  var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  var DIRNAME = ['가로', '가로', '세로', '세로', '대각선', '대각선', '대각선', '대각선'];

  function board(n) { n = n || N; var b = []; for (var i = 0; i < n * n; i++) b.push(0); return b; }
  function inB(n, x, y) { return x >= 0 && y >= 0 && x < n && y < n; }
  function at(b, n, x, y) { return inB(n, x, y) ? b[y * n + x] : -1; }
  function opp(c) { return c === BLACK ? WHITE : BLACK; }

  function init(n) {
    n = n || N;
    var b = board(n), m = n / 2;
    b[(m - 1) * n + (m - 1)] = WHITE;
    b[m * n + m] = WHITE;
    b[(m - 1) * n + m] = BLACK;
    b[m * n + (m - 1)] = BLACK;
    return b;
  }

  /* 한 방향으로 뒤집히는 칸들 */
  function flipsDir(b, n, x, y, dx, dy, color) {
    var you = opp(color), out = [];
    var cx = x + dx, cy = y + dy;
    while (inB(n, cx, cy) && b[cy * n + cx] === you) { out.push(cy * n + cx); cx += dx; cy += dy; }
    if (!out.length) return [];
    if (inB(n, cx, cy) && b[cy * n + cx] === color) return out;
    return [];
  }

  function flipsAt(b, n, x, y, color) {
    if (!inB(n, x, y) || b[y * n + x] !== EMPTY) return null;
    var all = [], dirs = 0;
    for (var i = 0; i < DIRS.length; i++) {
      var f = flipsDir(b, n, x, y, DIRS[i][0], DIRS[i][1], color);
      if (f.length) { dirs++; for (var j = 0; j < f.length; j++) all.push(f[j]); }
    }
    if (!all.length) return null;
    return { x: x, y: y, flips: all, dirs: dirs, dirIdx: dirNamesOf(b, n, x, y, color) };
  }
  function dirNamesOf(b, n, x, y, color) {
    var out = [];
    for (var i = 0; i < DIRS.length; i++) if (flipsDir(b, n, x, y, DIRS[i][0], DIRS[i][1], color).length) out.push(DIRNAME[i]);
    return out;
  }

  function legalMoves(b, n, color) {
    n = n || N;
    var out = [];
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var m = flipsAt(b, n, x, y, color);
      if (m) out.push(m);
    }
    return out;
  }

  function apply(b, n, x, y, color) {
    n = n || N;
    var m = flipsAt(b, n, x, y, color);
    if (!m) return null;
    var nb = b.slice();
    nb[y * n + x] = color;
    for (var i = 0; i < m.flips.length; i++) nb[m.flips[i]] = color;
    return { b: nb, flips: m.flips, dirs: m.dirs };
  }

  function count(b) {
    var c = { black: 0, white: 0, empty: 0 };
    for (var i = 0; i < b.length; i++) {
      if (b[i] === BLACK) c.black++;
      else if (b[i] === WHITE) c.white++;
      else c.empty++;
    }
    return c;
  }

  /* 코너 가중치 (AI) */
  var W = [
    [100, -22, 12, 6, 6, 12, -22, 100],
    [-22, -45, -4, -2, -2, -4, -45, -22],
    [12, -4, 4, 1, 1, 4, -4, 12],
    [6, -2, 1, 0, 0, 1, -2, 6],
    [6, -2, 1, 0, 0, 1, -2, 6],
    [12, -4, 4, 1, 1, 4, -4, 12],
    [-22, -45, -4, -2, -2, -4, -45, -22],
    [100, -22, 12, 6, 6, 12, -22, 100]
  ];

  /* 똑똑한 AI(9~10세): 코너를 차지하고, 상대에게 코너를 내주지 않으며 한 수 뒤를 본다 */
  function aiSmart(b, n, color, moves, rng) {
    var you = opp(color);
    var best = null, bs = -1e9;
    for (var j = 0; j < moves.length; j++) {
      var m = moves[j];
      var after = apply(b, n, m.x, m.y, color);
      var nb = after.b;
      var sc = (n === 8 ? W[m.y][m.x] : 0) * 1.3 + m.flips.length * 0.5;
      var oppMoves = legalMoves(nb, n, you);
      sc -= oppMoves.length * 4;
      var oppBest = 0, cornerGive = 0;
      for (var k = 0; k < oppMoves.length; k++) {
        var om = oppMoves[k];
        var wv = (n === 8 ? W[om.y][om.x] : 0) + om.flips.length * 0.4;
        if (wv > oppBest) oppBest = wv;
        if ((om.x === 0 || om.x === n - 1) && (om.y === 0 || om.y === n - 1)) cornerGive++;
      }
      sc -= oppBest * 0.65 + cornerGive * 55;
      sc += rng() * 0.8;
      if (sc > bs) { bs = sc; best = m; }
    }
    return best ? { x: best.x, y: best.y } : null;
  }

  function aiMove(b, n, color, level, rng) {
    n = n || N;
    rng = rng || BG.rand;
    var moves = legalMoves(b, n, color);
    if (!moves.length) return null;
    if (level === 'smart') return aiSmart(b, n, color, moves, rng);
    if (level !== 'normal') {
      var maxF = 0;
      for (var i = 0; i < moves.length; i++) maxF = Math.max(maxF, moves[i].flips.length);
      var good = moves.filter(function (m) { return m.flips.length >= Math.max(1, maxF - 1); });
      var pick = good[Math.floor(rng() * good.length) % good.length];
      return { x: pick.x, y: pick.y };
    }
    var best = null, bs = -1e9;
    for (var j = 0; j < moves.length; j++) {
      var m = moves[j];
      var sc = W[m.y][m.x] * 1.0 + m.flips.length * 1.5;
      var after = apply(b, n, m.x, m.y, color);
      var next = legalMoves(after.b, n, opp(color)).length;
      sc -= next * 3;
      sc += rng() * 2;
      if (sc > bs) { bs = sc; best = m; }
    }
    return best ? { x: best.x, y: best.y } : null;
  }

  /* ---------------- 대국 세션 ---------------- */
  function session(opts) {
    opts = opts || {};
    var level = opts.level || 'easy';
    var s = {
      n: N, level: level, player: BLACK, ai: WHITE,
      b: init(N), turn: BLACK, status: 'playing', history: [], last: null, lastFlips: [],
      message: '', passNote: ''
    };
    function hasMove(color) { return legalMoves(s.b, N, color).length > 0; }
    function settle() {
      /* 턴 넘기기 + 자동 패스 + 종료 판정 */
      for (var guard = 0; guard < 3; guard++) {
        if (hasMove(s.turn)) return;
        if (!hasMove(opp(s.turn))) { finish(); return; }
        s.passNote = (s.turn === s.player ? '놓을 곳이 없어서 한 번 쉬어요' : 'AI 가 한 번 쉬어요');
        s.turn = opp(s.turn);
      }
    }
    function finish() {
      var c = count(s.b);
      s.finalCount = c;
      s.status = c.black > c.white ? 'won' : (c.black === c.white ? 'draw' : 'lost');
    }
    function doApply(x, y, color) {
      var r = apply(s.b, N, x, y, color);
      if (!r) return null;
      s.b = r.b;
      s.last = [x, y];
      s.lastFlips = r.flips;
      s.turn = opp(color);
      settle();
      return r;
    }
    s.legal = function (color) { return legalMoves(s.b, N, color || s.turn); };
    s.counts = function () { return count(s.b); };
    s.place = function (x, y) {
      if (s.status !== 'playing') return { ok: false, reason: 'over' };
      if (s.turn !== s.player) return { ok: false, reason: 'wait' };
      var m = flipsAt(s.b, N, x, y, s.player);
      if (!m) return { ok: false, reason: 'illegal' };
      s.history.push({ b: s.b.slice(), turn: s.turn, status: s.status, last: s.last, passNote: s.passNote });
      s.passNote = '';
      var r = doApply(x, y, s.player);
      return { ok: true, flips: r.flips.length, status: s.status };
    };
    s.aiStep = function () {
      if (s.status !== 'playing' || s.turn !== s.ai) return false;
      var mv = aiMove(s.b, N, s.ai, level);
      if (!mv) { settle(); return false; }
      s.history.push({ b: s.b.slice(), turn: s.turn, status: s.status, last: s.last, passNote: s.passNote });
      s.passNote = '';
      doApply(mv.x, mv.y, s.ai);
      return true;
    };
    s.undo = function () {
      if (!s.history.length) return false;
      while (s.history.length) {
        var h = s.history.pop();
        if (h.turn === s.player) {
          s.b = h.b.slice(); s.turn = h.turn; s.status = h.status; s.last = h.last;
          s.lastFlips = []; s.passNote = h.passNote || '';
          return true;
        }
      }
      return false;
    };
    s.reset = function () {
      s.b = init(N); s.turn = BLACK; s.status = 'playing';
      s.history = []; s.last = null; s.lastFlips = []; s.passNote = ''; s.finalCount = null;
    };
    settle();
    return s;
  }

  return {
    N: N, EMPTY: EMPTY, BLACK: BLACK, WHITE: WHITE, DIRS: DIRS,
    board: board, init: init, inB: inB, at: at, opp: opp,
    flipsDir: flipsDir, flipsAt: flipsAt, legalMoves: legalMoves,
    apply: apply, count: count, aiMove: aiMove, session: session, W: W
  };
})();
