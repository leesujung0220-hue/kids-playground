/* 체스 — 합법 수 엔진(체크·체크메이트·스테일메이트·승급)·평가·AI·대국 세션 */
var Chess = (function () {
  'use strict';
  var VAL = { p: 1, n: 3, b: 3.2, r: 5, q: 9, k: 0 };
  var NAMES = { p: '폰', n: '나이트', b: '비숍', r: '룩', q: '퀸', k: '킹' };

  function emptyBoard() { var b = []; for (var i = 0; i < 64; i++) b.push(0); return b; }
  function ix(x, y) { return y * 8 + x; }
  function inB(x, y) { return x >= 0 && y >= 0 && x < 8 && y < 8; }
  function pieceAt(st, x, y) { return inB(x, y) ? st.b[ix(x, y)] : 0; }
  function isWhite(p) { return !!p && p === p.toUpperCase(); }
  function colorOf(p) { return p ? (isWhite(p) ? 'w' : 'b') : null; }
  function other(c) { return c === 'w' ? 'b' : 'w'; }

  function start() {
    var b = emptyBoard();
    var back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    for (var x = 0; x < 8; x++) {
      b[ix(x, 0)] = back[x];
      b[ix(x, 1)] = 'p';
      b[ix(x, 6)] = 'P';
      b[ix(x, 7)] = back[x].toUpperCase();
    }
    return { b: b, turn: 'w', last: null, capturedPiece: 0, capturedSquare: null };
  }
  function cloneState(st) {
    return {
      b: st.b.slice(), turn: st.turn,
      last: st.last ? { from: { x: st.last.from.x, y: st.last.from.y }, to: { x: st.last.to.x, y: st.last.to.y } } : null,
      capturedPiece: st.capturedPiece || 0, capturedSquare: st.capturedSquare || null
    };
  }

  /* 규칙상 갈 수 있는 칸(체크 무시) */
  function movesRaw(st, x, y) {
    var p = pieceAt(st, x, y);
    if (!p) return [];
    var white = isWhite(p), t = p.toLowerCase(), out = [];
    function add(nx, ny) {
      if (!inB(nx, ny)) return;
      var q = st.b[ix(nx, ny)];
      if (q) { if (isWhite(q) !== white) out.push({ x: nx, y: ny, capture: true }); }
      else out.push({ x: nx, y: ny, capture: false });
    }
    if (t === 'p') {
      var dir = white ? -1 : 1, startY = white ? 6 : 1;
      var one = y + dir;
      if (inB(x, one) && !st.b[ix(x, one)]) {
        out.push({ x: x, y: one, capture: false });
        var two = y + 2 * dir;
        if (y === startY && inB(x, two) && !st.b[ix(x, two)]) out.push({ x: x, y: two, capture: false });
      }
      var dd = [[-1, dir], [1, dir]];
      for (var i = 0; i < 2; i++) {
        var nx = x + dd[i][0], ny = y + dd[i][1];
        if (!inB(nx, ny)) continue;
        var q = st.b[ix(nx, ny)];
        if (q && isWhite(q) !== white) out.push({ x: nx, y: ny, capture: true });
      }
    } else if (t === 'n') {
      var kn = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
      for (var k = 0; k < 8; k++) add(x + kn[k][0], y + kn[k][1]);
    } else if (t === 'k') {
      for (var a = -1; a <= 1; a++) for (var bq = -1; bq <= 1; bq++) if (a || bq) add(x + a, y + bq);
    } else {
      var dirs;
      if (t === 'r') dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      else if (t === 'b') dirs = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
      else dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      for (var d = 0; d < dirs.length; d++) {
        var cx = x + dirs[d][0], cy = y + dirs[d][1];
        while (inB(cx, cy)) {
          var qq = st.b[ix(cx, cy)];
          if (!qq) out.push({ x: cx, y: cy, capture: false });
          else {
            if (isWhite(qq) !== white) out.push({ x: cx, y: cy, capture: true });
            break;
          }
          cx += dirs[d][0]; cy += dirs[d][1];
        }
      }
    }
    return out;
  }

  /* 공격 칸(폰은 대각선만) */
  function attackSquares(st, x, y) {
    var p = pieceAt(st, x, y);
    if (!p) return [];
    if (p.toLowerCase() === 'p') {
      var dir = isWhite(p) ? -1 : 1, out = [];
      for (var i = -1; i <= 1; i += 2) {
        var nx = x + i, ny = y + dir;
        if (inB(nx, ny)) out.push([nx, ny]);
      }
      return out;
    }
    var mv = movesRaw(st, x, y), res = [];
    for (var j = 0; j < mv.length; j++) res.push([mv[j].x, mv[j].y]);
    return res;
  }

  function findKing(st, color) {
    var k = color === 'w' ? 'K' : 'k';
    for (var i = 0; i < 64; i++) if (st.b[i] === k) return { x: i % 8, y: Math.floor(i / 8) };
    return null;
  }

  function inCheck(st, color) {
    var king = findKing(st, color);
    if (!king) return false;
    var foe = other(color);
    for (var y = 0; y < 8; y++) {
      for (var x = 0; x < 8; x++) {
        var p = st.b[ix(x, y)];
        if (!p || colorOf(p) !== foe) continue;
        var atk = attackSquares(st, x, y);
        for (var i = 0; i < atk.length; i++) if (atk[i][0] === king.x && atk[i][1] === king.y) return true;
      }
    }
    return false;
  }

  function apply(st, from, to, promo) {
    var ns = cloneState(st);
    var p = ns.b[ix(from.x, from.y)];
    var cap = ns.b[ix(to.x, to.y)];
    ns.b[ix(from.x, from.y)] = 0;
    var placed = p;
    if (p && p.toLowerCase() === 'p' && (to.y === 0 || to.y === 7)) {
      var pc = (promo || 'q').toLowerCase();
      placed = isWhite(p) ? pc.toUpperCase() : pc;
    }
    ns.b[ix(to.x, to.y)] = placed;
    ns.turn = other(st.turn);
    ns.last = { from: { x: from.x, y: from.y }, to: { x: to.x, y: to.y } };
    ns.capturedPiece = cap || 0;
    ns.capturedSquare = cap ? { x: to.x, y: to.y } : null;
    return ns;
  }

  function legalMovesFrom(st, x, y) {
    var p = pieceAt(st, x, y);
    if (!p) return [];
    var color = colorOf(p), mv = movesRaw(st, x, y), out = [];
    for (var i = 0; i < mv.length; i++) {
      var ns = apply(st, { x: x, y: y }, { x: mv[i].x, y: mv[i].y }, 'q');
      if (!inCheck(ns, color)) out.push(mv[i]);
    }
    return out;
  }

  function allLegalMoves(st, color) {
    var c = color || st.turn, out = [];
    for (var y = 0; y < 8; y++) {
      for (var x = 0; x < 8; x++) {
        var p = st.b[ix(x, y)];
        if (!p || colorOf(p) !== c) continue;
        var mv = legalMovesFrom(st, x, y);
        for (var i = 0; i < mv.length; i++) out.push({ from: { x: x, y: y }, to: { x: mv[i].x, y: mv[i].y }, capture: mv[i].capture, piece: p });
      }
    }
    return out;
  }

  function statusOf(st) {
    var mv = allLegalMoves(st, st.turn);
    if (mv.length) return 'playing';
    return inCheck(st, st.turn) ? 'checkmate' : 'stalemate';
  }

  function material(st, color) {
    var s = 0;
    for (var i = 0; i < 64; i++) {
      var p = st.b[i];
      if (!p) continue;
      var v = VAL[p.toLowerCase()] || 0;
      s += (colorOf(p) === color ? v : -v);
    }
    return s;
  }

  /* 이 쪽이 지금 잡을 수 있는 가장 큰 기물 값 (말 생성 없이 빠르게) */
  function bestCaptureGain(st, color) {
    var best = 0;
    for (var i = 0; i < 64; i++) {
      var p = st.b[i];
      if (!p || colorOf(p) !== color) continue;
      var x = i % 8, y = Math.floor(i / 8);
      var mv = movesRaw(st, x, y);
      for (var j = 0; j < mv.length; j++) {
        if (!mv[j].capture) continue;
        var q = st.b[ix(mv[j].x, mv[j].y)];
        var v = VAL[q.toLowerCase()] || 0;
        if (v > best) best = v;
      }
    }
    return best;
  }

  function centerBonus(st, color) {
    var b = 0;
    for (var i = 0; i < 64; i++) {
      var p = st.b[i];
      if (!p || colorOf(p) !== color) continue;
      var x = i % 8, y = Math.floor(i / 8);
      var dc = Math.abs(x - 3.5) + Math.abs(y - 3.5);
      b += (7 - dc) * 0.06;
    }
    return b;
  }

  /* 한 수 뒤 상대가 가장 크게 잡아올 것까지 본 점수 */
  function moveScoreFor(st, mv, color) {
    var ns = apply(st, mv.from, mv.to, 'q');
    if (inCheck(ns, ns.turn)) {
      var replies = allLegalMoves(ns, ns.turn);
      if (!replies.length) return 10000;      /* 체크메이트! */
    }
    var v = material(ns, color) + centerBonus(ns, color);
    v -= bestCaptureGain(ns, ns.turn) * (mv.capture ? 0.9 : 0.75);
    if (mv.piece && mv.piece.toLowerCase() === 'p' && (mv.to.y === 0 || mv.to.y === 7)) v += 8; /* 승급 */
    return v;
  }

  /* 똑똑한 AI(9~10세): 기물 가치 + 중앙 + 한 수 뒤 상대 최선의 응수를 보는 2수 앞 평가 */
  function aiSmart(st, color, rng) {
    var mv = allLegalMoves(st, color);
    if (!mv.length) return null;
    var scored = [];
    for (var q = 0; q < mv.length; q++) scored.push({ mv: mv[q], s: moveScoreFor(st, mv[q], color) });
    scored.sort(function (a, b) { return b.s - a.s; });
    var top = scored.slice(0, 5);
    var sbest = null, sbs = -1e9;
    for (var t = 0; t < top.length; t++) {
      var mm = top[t].mv;
      var ns = apply(st, mm.from, mm.to, 'q');
      if (inCheck(ns, ns.turn)) {
        var rep0 = allLegalMoves(ns, ns.turn);
        if (!rep0.length) return { from: mm.from, to: mm.to, promo: 'q' };
      }
      var opp = allLegalMoves(ns, ns.turn);
      if (!opp.length) continue; /* 스테일메이트는 피한다 */
      var caps = [], quiets = [];
      for (var r = 0; r < opp.length; r++) (opp[r].capture ? caps : quiets).push(opp[r]);
      var probe = caps.concat(quiets).slice(0, 12);
      var oppBest = -1e9;
      for (var r2 = 0; r2 < probe.length; r2++) {
        var v2 = moveScoreFor(ns, probe[r2], ns.turn);
        if (v2 > oppBest) oppBest = v2;
      }
      if (caps.length && probe.length && caps.length > probe.length) {
        /* 캡처가 많으면 캡처만이라도 다 본다 */
        for (var r3 = 0; r3 < caps.length && r3 < 16; r3++) {
          var v3 = moveScoreFor(ns, caps[r3], ns.turn);
          if (v3 > oppBest) oppBest = v3;
        }
      }
      var val = -oppBest + top[t].s * 0.08 + rng() * 0.01;
      if (val > sbs) { sbs = val; sbest = mm; }
    }
    return sbest ? { from: sbest.from, to: sbest.to, promo: 'q' } : null;
  }

  function aiMove(st, level, rng) {
    rng = rng || BG.rand;
    var mv = allLegalMoves(st, st.turn);
    if (!mv.length) return null;
    var color = st.turn;
    if (level === 'smart') return aiSmart(st, color, rng);
    if (level !== 'normal') {
      var caps = mv.filter(function (m) { return m.capture; });
      var pool = (caps.length && rng() < 0.55) ? caps : mv;
      var pick = pool[Math.floor(rng() * pool.length) % pool.length];
      return { from: pick.from, to: pick.to, promo: 'q' };
    }
    var best = null, bs = -1e9;
    for (var i = 0; i < mv.length; i++) {
      var v = moveScoreFor(st, mv[i], color) + rng() * 0.01;
      if (v > bs) { bs = v; best = mv[i]; }
    }
    return best ? { from: best.from, to: best.to, promo: 'q' } : null;
  }

  /* ---------------- 대국 세션 ---------------- */
  function session(opts) {
    opts = opts || {};
    var level = opts.level || 'easy';
    var s = {
      level: level, player: 'w', ai: 'b', st: start(),
      status: 'playing', history: [], message: '', needPromo: null
    };
    function syncStatus() {
      var stt = statusOf(s.st);
      if (stt === 'checkmate') s.status = (s.st.turn === s.ai) ? 'won' : 'lost';
      else if (stt === 'stalemate') s.status = 'draw';
      else s.status = 'playing';
      s.checkNow = inCheck(s.st, s.st.turn);
    }
    s.legalFrom = function (x, y) { return legalMovesFrom(s.st, x, y); };
    s.inCheck = function (c) { return inCheck(s.st, c || s.st.turn); };
    s.move = function (from, to, promo) {
      if (s.status !== 'playing') return { ok: false, reason: 'over' };
      if (s.st.turn !== s.player) return { ok: false, reason: 'wait' };
      var legal = s.legalFrom(from.x, from.y);
      var ok = false;
      for (var i = 0; i < legal.length; i++) if (legal[i].x === to.x && legal[i].y === to.y) ok = true;
      if (!ok) return { ok: false, reason: 'illegal' };
      var p = pieceAt(s.st, from.x, from.y);
      if (p.toLowerCase() === 'p' && (to.y === 0 || to.y === 7) && !promo) {
        return { ok: false, reason: 'promote' };
      }
      s.history.push(cloneState(s.st));
      s.st = apply(s.st, from, to, promo || 'q');
      syncStatus();
      return { ok: true, status: s.status };
    };
    s.aiStep = function () {
      if (s.status !== 'playing' || s.st.turn !== s.ai) return false;
      var mv = aiMove(s.st, level);
      if (!mv) { syncStatus(); return false; }
      s.history.push(cloneState(s.st));
      s.st = apply(s.st, mv.from, mv.to, mv.promo || 'q');
      syncStatus();
      return true;
    };
    s.undo = function () {
      if (!s.history.length) return false;
      while (s.history.length) {
        var h = s.history.pop();
        if (h.turn === s.player) {
          s.st = h;
          s.status = 'playing';
          syncStatus();
          return true;
        }
      }
      return false;
    };
    s.reset = function () {
      s.st = start(); s.history = []; s.status = 'playing'; s.needPromo = null; syncStatus();
    };
    syncStatus();
    return s;
  }

  return {
    VAL: VAL, NAMES: NAMES, start: start, cloneState: cloneState, ix: ix, inB: inB,
    pieceAt: pieceAt, isWhite: isWhite, colorOf: colorOf, other: other,
    movesRaw: movesRaw, attackSquares: attackSquares, findKing: findKing, inCheck: inCheck,
    apply: apply, legalMovesFrom: legalMovesFrom, allLegalMoves: allLegalMoves,
    statusOf: statusOf, material: material, bestCaptureGain: bestCaptureGain, moveScoreFor: moveScoreFor,
    aiMove: aiMove, session: session, emptyBoard: emptyBoard
  };
})();
