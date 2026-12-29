/* 고블렛(Gobblet) — 3×3, 작은·중간·큰 컵 2개씩, 큰 컵으로 작은 컵 덮기·맨 위 컵 옮기기·3목 */
var Gobblet = (function () {
  'use strict';
  var N = 3, P1 = 1, P2 = 2;
  var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  var SIZES = [1, 2, 3];

  function emptyCells() { var c = []; for (var i = 0; i < N * N; i++) c.push([]); return c; }
  function newHand() { return { 1: { 1: 2, 2: 2, 3: 2 }, 2: { 1: 2, 2: 2, 3: 2 } }; }
  function opp(c) { return c === P1 ? P2 : P1; }
  function ix(x, y) { return y * N + x; }
  function inB(x, y) { return x >= 0 && y >= 0 && x < N && y < N; }
  function top(cell) { return cell && cell.length ? cell[cell.length - 1] : null; }
  function cloneCells(cells) {
    var out = [];
    for (var i = 0; i < cells.length; i++) {
      var st = [];
      for (var j = 0; j < cells[i].length; j++) st.push({ s: cells[i][j].s, c: cells[i][j].c });
      out.push(st);
    }
    return out;
  }
  function cloneState(st) { return { cells: cloneCells(st.cells), hand: { 1: { 1: st.hand[1][1], 2: st.hand[1][2], 3: st.hand[1][3] }, 2: { 1: st.hand[2][1], 2: st.hand[2][2], 3: st.hand[2][3] } }, turn: st.turn }; }
  function freshState() { return { cells: emptyCells(), hand: newHand(), turn: P1 }; }

  /* 그 칸에 size 컵을 올릴 수 있나 (빈 칸이거나 맨 위 컵보다 커야 한다) */
  function canStack(cell, size) {
    var t = top(cell);
    return !t || t.s < size;
  }

  /* 보이는 맨 위 컵으로 3목 */
  function winner(cells) {
    for (var i = 0; i < LINES.length; i++) {
      var L = LINES[i], c = null, ok = true;
      for (var j = 0; j < 3; j++) {
        var t = top(cells[L[j]]);
        if (!t) { ok = false; break; }
        if (c === null) c = t.c; else if (t.c !== c) { ok = false; break; }
      }
      if (ok) return { color: c, line: L.slice() };
    }
    return null;
  }

  /* color 차례에 둘 수 있는 모든 수 */
  function legalMoves(st) {
    var out = [], color = st.turn, i, j;
    for (var si = 0; si < SIZES.length; si++) {
      var size = SIZES[si];
      if (!st.hand[color][size]) continue;
      for (i = 0; i < 9; i++) if (canStack(st.cells[i], size)) out.push({ t: 'hand', s: size, to: i });
    }
    for (i = 0; i < 9; i++) {
      var t = top(st.cells[i]);
      if (!t || t.c !== color) continue;
      for (j = 0; j < 9; j++) {
        if (j === i) continue;
        if (canStack(st.cells[j], t.s)) out.push({ t: 'move', from: i, to: j, s: t.s });
      }
    }
    return out;
  }

  function applyMove(st, mv) {
    var ns = cloneState(st), color = st.turn;
    if (mv.t === 'hand') {
      ns.hand[color][mv.s]--;
      ns.cells[mv.to].push({ s: mv.s, c: color });
    } else {
      var cup = ns.cells[mv.from].pop();
      ns.cells[mv.to].push(cup);
    }
    ns.turn = opp(color);
    return ns;
  }
  function moveKey(mv) { return mv.t + ':' + (mv.from === undefined ? '' : mv.from) + '>' + mv.to + ':' + mv.s; }

  function hasImmediateWin(st, color) {
    var st2 = cloneState(st); st2.turn = color;
    var mv = legalMoves(st2);
    for (var i = 0; i < mv.length; i++) {
      var ns = applyMove(st2, mv[i]);
      var w = winner(ns.cells);
      if (w && w.color === color) return true;
    }
    return false;
  }
  function winningMoves(st, color) {
    var out = [], st2 = cloneState(st); st2.turn = color;
    var mv = legalMoves(st2);
    for (var i = 0; i < mv.length; i++) {
      var ns = applyMove(st2, mv[i]);
      var w = winner(ns.cells);
      if (w && w.color === color) out.push(mv[i]);
    }
    return out;
  }

  /* 보이는 맨 위 컵 기준 모양 점수 */
  function evaluate(cells, me) {
    var s = 0;
    for (var i = 0; i < LINES.length; i++) {
      var L = LINES[i], m = 0, y = 0;
      for (var j = 0; j < 3; j++) {
        var t = top(cells[L[j]]);
        if (!t) continue;
        if (t.c === me) m++; else y++;
      }
      if (m === 3) s += 100000;
      else if (m === 2 && y === 0) s += 42;
      else if (m === 1 && y === 0) s += 4;
      if (y === 3) s -= 100000;
      else if (y === 2 && m === 0) s -= 46;
      else if (y === 1 && m === 0) s -= 4;
    }
    return s;
  }

  /* AI 한 수: level 'easy' | 'normal' | 'smart' */
  function aiMove(st, level, rng) {
    rng = rng || BG.rand;
    var me = st.turn, you = opp(me);
    var moves = legalMoves(st);
    if (!moves.length) return null;
    function pick(arr) { return arr[Math.floor(rng() * arr.length) % arr.length]; }

    var wins = winningMoves(st, me);
    if (wins.length) {
      if (!(level === 'easy' && rng() > 0.8)) return pick(wins);
    }
    var oppNow = legalMoves(cloneTurn(st, you));
    var oppWinNow = false;
    for (var o = 0; o < oppNow.length; o++) {
      var ons = applyMove(cloneTurn(st, you), oppNow[o]);
      var ow = winner(ons.cells);
      if (ow && ow.color === you) { oppWinNow = true; break; }
    }
    if (level === 'easy') {
      if (oppWinNow && rng() < 0.35) {
        var safeE = [];
        for (var e = 0; e < moves.length; e++) {
          var ens = applyMove(st, moves[e]);
          if (winner(ens.cells)) continue;
          if (!hasImmediateWin(cloneTurn(ens, you), you)) safeE.push(moves[e]);
        }
        if (safeE.length) return pick(safeE);
      }
      var pref = [], rest = [];
      for (var q = 0; q < moves.length; q++) {
        var qns = applyMove(st, moves[q]);
        var qw = winner(qns.cells);
        if (qw && qw.color === you) continue; /* 상대를 도와주는 수는 안 둠 */
        if (evaluate(qns.cells, me) > evaluate(st.cells, me)) pref.push(moves[q]); else rest.push(moves[q]);
      }
      var pool = (pref.length && rng() < 0.6) ? pref : rest;
      if (!pool.length) pool = moves;
      return pick(pool);
    }

    var best = null, bs = -1e9;
    for (var i = 0; i < moves.length; i++) {
      var mv = moves[i];
      var ns = applyMove(st, mv);
      var w = winner(ns.cells);
      if (w && w.color === you) continue; /* 내가 덮어서 상대 3목을 만들어 주는 수는 금지 */
      var sc = evaluate(ns.cells, me) - evaluate(st.cells, me) * 0.5;
      var oppWinNext = hasImmediateWin(cloneTurn(ns, you), you);
      if (w && w.color === me) sc = 1e9;
      if (oppWinNext) sc -= 100000;
      if (mv.to === 4) sc += 6;
      if (mv.t === 'move') sc += 2;
      if (level === 'smart' && !oppWinNext && sc < 1e8) {
        /* 2수 앞: 상대의 가장 좋은 응수를 빼 준다 */
        var st2 = cloneTurn(ns, you);
        var om = legalMoves(st2), obest = -1e9;
        for (var k = 0; k < om.length && k < 24; k++) {
          var ons2 = applyMove(st2, om[k]);
          var ow2 = winner(ons2.cells);
          if (ow2 && ow2.color === you) { obest = 1e9; break; }
          var vv = evaluate(ons2.cells, you);
          if (vv > obest) obest = vv;
        }
        if (obest > -1e8) sc -= obest * 0.9;
      }
      sc += rng() * 1.5;
      if (sc > bs) { bs = sc; best = mv; }
    }
    if (!best) return pick(moves);
    return best;
  }
  function cloneTurn(st, color) { var c = cloneState(st); c.turn = color; return c; }

  /* ---------------- AI 대결 세션 ---------------- */
  function session(opts) {
    opts = opts || {};
    var level = opts.level || 'easy';
    var s = {
      game: 'gobblet', level: level, player: P1, ai: P2, turn: P1,
      cells: emptyCells(), hand: newHand(), status: 'playing', history: [], last: null, count: 0
    };
    function snap() {
      s.history.push({ cells: cloneCells(s.cells), hand: JSON.parse(JSON.stringify(s.hand)), turn: s.turn, status: s.status, last: s.last, count: s.count });
    }
    function stateOf(turn) { return { cells: s.cells, hand: s.hand, turn: turn === undefined ? s.turn : turn }; }
    function after(mv, moverColor) {
      var w = winner(s.cells);
      s.last = { from: mv.t === 'move' ? mv.from : -1, to: mv.to, size: mv.s, color: moverColor };
      s.count++;
      if (w) {
        s.status = w.color === s.player ? 'won' : 'lost';
        s.winLine = w.line;
        return;
      }
      s.turn = opp(moverColor);
      var next = stateOf(s.turn);
      if (!legalMoves(next).length) {
        if (s.hand[s.turn][1] + s.hand[s.turn][2] + s.hand[s.turn][3] === 0 && s.hand[opp(s.turn)][1] + s.hand[opp(s.turn)][2] + s.hand[opp(s.turn)][3] === 0) s.status = 'draw';
      }
    }
    s.placeFromHand = function (size, x, y) {
      if (s.status !== 'playing') return { ok: false, reason: 'over' };
      if (s.turn !== s.player) return { ok: false, reason: 'wait' };
      if (!inB(x, y)) return { ok: false, reason: 'out' };
      if (!s.hand[s.player][size]) return { ok: false, reason: 'nohand' };
      var i = ix(x, y);
      if (!canStack(s.cells[i], size)) return { ok: false, reason: 'toosmall' };
      snap();
      var mv = { t: 'hand', s: size, to: i };
      s.hand[s.player][size]--;
      s.cells[i].push({ s: size, c: s.player });
      after(mv, s.player);
      return { ok: true, status: s.status };
    };
    s.moveCup = function (fx, fy, tx, ty) {
      if (s.status !== 'playing') return { ok: false, reason: 'over' };
      if (s.turn !== s.player) return { ok: false, reason: 'wait' };
      if (!inB(fx, fy) || !inB(tx, ty)) return { ok: false, reason: 'out' };
      var fi = ix(fx, fy), ti = ix(tx, ty);
      if (fi === ti) return { ok: false, reason: 'same' };
      var t = top(s.cells[fi]);
      if (!t || t.c !== s.player) return { ok: false, reason: 'notmine' };
      if (!canStack(s.cells[ti], t.s)) return { ok: false, reason: 'toosmall' };
      snap();
      var mv = { t: 'move', from: fi, to: ti, s: t.s };
      var cup = s.cells[fi].pop();
      s.cells[ti].push(cup);
      after(mv, s.player);
      return { ok: true, status: s.status };
    };
    s.aiStep = function () {
      if (s.status !== 'playing' || s.turn !== s.ai) return false;
      var mv = aiMove(stateOf(s.ai), level);
      if (!mv) { s.status = 'draw'; return false; }
      snap();
      if (mv.t === 'hand') {
        s.hand[s.ai][mv.s]--;
        s.cells[mv.to].push({ s: mv.s, c: s.ai });
      } else {
        var cup = s.cells[mv.from].pop();
        s.cells[mv.to].push(cup);
      }
      after(mv, s.ai);
      return true;
    };
    s.undo = function () {
      if (!s.history.length) return false;
      while (s.history.length) {
        var h = s.history.pop();
        if (h.turn === s.player) {
          s.cells = cloneCells(h.cells); s.hand = JSON.parse(JSON.stringify(h.hand));
          s.turn = h.turn; s.status = h.status; s.last = h.last; s.count = h.count; s.winLine = null;
          return true;
        }
      }
      return false;
    };
    s.reset = function () {
      s.cells = emptyCells(); s.hand = newHand(); s.turn = s.player; s.status = 'playing';
      s.history = []; s.last = null; s.count = 0; s.winLine = null;
    };
    s.topAt = function (x, y) { return top(s.cells[ix(x, y)]); };
    return s;
  }

  /* ---------------- 미션 세션 ---------------- */
  function taskSession(kind, def) {
    var s = {
      game: 'gobblet', kind: kind, id: def.id, title: def.title, tip: def.tip, goalText: def.goal,
      size: N, boardKind: 'gobblet', cells: emptyCells(), hand: newHand(), turn: P1,
      sel: null, handSel: null, glow: [], marks: {}, solved: false, msg: '', lastWrong: false, hintUsed: false, history: []
    };
    s.reset = function () {
      s.cells = emptyCells(); s.hand = newHand(); s.turn = P1;
      var base = def.base || [];
      for (var i = 0; i < base.length; i++) {
        var b = base[i], ci = ix(b.x, b.y);
        s.cells[ci].push({ s: b.s, c: b.c });
        s.hand[b.c][b.s] = Math.max(0, s.hand[b.c][b.s] - 1);
      }
      s.sel = null; s.handSel = null; s.glow = []; /* 자동 힌트 없음 — 💡 힌트 버튼(s.hint)을 눌렀을 때만 반짝인다 */
      s.marks = {}; s.solved = false; s.msg = ''; s.lastWrong = false;
      s.history = []; s.last = null;
    };
    function hintIdx() {
      var out = [], h = def.hint || [];
      for (var i = 0; i < h.length; i++) out.push(h[i][1] * 3 + h[i][0]);
      return out;
    }
    function snap() { s.history.push({ cells: cloneCells(s.cells), hand: JSON.parse(JSON.stringify(s.hand)), sel: s.sel, handSel: s.handSel }); }
    function targetsFor(size, fromIdx) {
      var out = [];
      for (var i = 0; i < 9; i++) {
        if (fromIdx !== undefined && fromIdx !== null && i === fromIdx) continue;
        if (canStack(s.cells[i], size)) out.push(i);
      }
      return out;
    }
    function stateNow() { return { cells: s.cells, hand: s.hand, turn: P1 }; }
    function finishMove(mv) {
      snap();
      if (mv.t === 'hand') {
        s.hand[P1][mv.s]--;
        s.cells[mv.to].push({ s: mv.s, c: P1 });
        s.last = { from: -1, to: mv.to, size: mv.s, color: P1 };
      } else {
        var cup = s.cells[mv.from].pop();
        s.cells[mv.to].push(cup);
        s.last = { from: mv.from, to: mv.to, size: mv.s, color: P1 };
      }
      s.sel = null; s.handSel = null; s.glow = [];
      var ok = false;
      try { ok = !!def.judge(s, mv); } catch (e) { ok = false; }
      if (ok) {
        s.solved = true; s.lastWrong = false; s.msg = '참 잘했어요! ⭐';
        return { ok: true, solved: true, msg: s.msg };
      }
      s.lastWrong = true;
      var h = s.history.pop(); /* 되돌릴 때 지금 상태의 직전으로 */
      if (kind === 'puzzle') {
        s.cells = cloneCells(h.cells); s.hand = JSON.parse(JSON.stringify(h.hand));
        s.msg = def.wrong || '조금 달라요. 다시 생각해 볼까요?';
        return { ok: false, solved: false, msg: s.msg };
      }
      if (h) s.history.push(h);
      s.msg = def.wrong || '아직이에요. 한 번 더 생각해 봐요!';
      return { ok: true, solved: false, msg: s.msg };
    }
    s.selectHand = function (size) {
      if (s.solved) return { ok: false, msg: '' };
      if (!s.hand[P1][size]) return { ok: false, msg: '그 컵은 다 썼어요' };
      s.handSel = size; s.sel = null;
      s.glow = targetsFor(size, null);
      s.msg = '놓을 칸을 눌러요!';
      return { ok: true, msg: s.msg, glow: s.glow };
    };
    s.placeFromHand = function (size, x, y) {
      if (s.solved) return { ok: false, msg: '이미 성공했어요!' };
      if (!s.hand[P1][size]) return { ok: false, msg: '그 컵은 다 썼어요' };
      var i = ix(x, y);
      if (!canStack(s.cells[i], size)) return { ok: false, msg: '그 칸엔 더 큰 컵 위에만 놓을 수 있어요' };
      return finishMove({ t: 'hand', s: size, to: i });
    };
    s.moveCup = function (fx, fy, tx, ty) {
      if (s.solved) return { ok: false, msg: '이미 성공했어요!' };
      var fi = ix(fx, fy), ti = ix(tx, ty);
      if (fi === ti) return { ok: false, msg: '' };
      var t = top(s.cells[fi]);
      if (!t || t.c !== P1) return { ok: false, msg: '내 맨 위 컵만 옮길 수 있어요' };
      if (!canStack(s.cells[ti], t.s)) return { ok: false, msg: '더 작은 컵 위로는 옮길 수 없어요' };
      return finishMove({ t: 'move', from: fi, to: ti, s: t.s });
    };
    s.tap = function (x, y) {
      if (s.solved) return { ok: false, msg: '이미 성공했어요!' };
      var i = ix(x, y);
      if (s.handSel) {
        var r = s.placeFromHand(s.handSel, x, y);
        if (!r.ok && r.msg) { s.msg = r.msg; s.lastWrong = true; }
        return r;
      }
      if (s.sel !== null) {
        if (s.sel === i) { s.sel = null; s.glow = []; s.msg = ''; return { ok: true, msg: '' }; }
        var t = top(s.cells[i]);
        if (t && t.c === P1) { /* 다른 내 컵을 골라 다시 */
          s.sel = i; s.glow = targetsFor(t.s, i); s.msg = '옮길 칸을 눌러요!';
          return { ok: true, msg: s.msg };
        }
        var r2 = s.moveCup(Math.floor(s.sel % 3), Math.floor(s.sel / 3), x, y);
        if (!r2.ok && r2.msg) { s.msg = r2.msg; s.lastWrong = true; }
        return r2;
      }
      var t2 = top(s.cells[i]);
      if (t2 && t2.c === P1) {
        s.sel = i; s.glow = targetsFor(t2.s, i);
        s.msg = '이 컵을 옮길 칸을 눌러요!';
        return { ok: true, msg: s.msg, select: true };
      }
      s.msg = '내 컵(초록)을 누르거나, 위의 내 컵을 눌러 놓아요!';
      return { ok: false, msg: s.msg };
    };
    s.undo = function () {
      if (!s.history.length) { s.reset(); return true; }
      var h = s.history.pop();
      s.cells = cloneCells(h.cells); s.hand = JSON.parse(JSON.stringify(h.hand));
      s.sel = null; s.handSel = null; s.glow = []; s.solved = false; s.msg = ''; s.lastWrong = false;
      return true;
    };
    s.hint = function () {
      s.hintUsed = true;
      s.glow = hintIdx();
      if (def.hintHand) s.handSel = def.hintHand;
      s.msg = def.hintMsg || '반짝이는 칸을 눌러 봐요!';
      return s.msg;
    };
    s.reset();
    return s;
  }

  /* ---------------- 미션 정의 ---------------- */
  function defs() {
    var missions = [
      {
        id: 'm1', title: '큰 컵으로 덮어요',
        tip: '초록 컵은 내 컵, 주황 컵은 AI 컵이에요. 큰 컵을 눌러서 AI의 작은 컵 위에 덮어 보세요!',
        goal: '큰 컵으로 작은 컵을 덮으면 성공!',
        base: [{ x: 1, y: 1, s: 1, c: 2 }],
        answers: [{ h: 3, x: 1, y: 1 }],
        judge: function (s) {
          var c = s.cells[ix(1, 1)];
          return c.length === 2 && c[0].c === 2 && c[1].c === 1 && c[1].s === 3;
        },
        hint: [[1, 1]], hintHand: 3, hintMsg: '큰 컵(3)을 누르고 가운데 칸을 눌러요!',
        wrong: '더 큰 컵으로만 덮을 수 있어요. 큰 컵을 눌러 보세요.'
      },
      {
        id: 'm2', title: '컵을 옮겨 3목 만들기',
        tip: '계속 세 개를 만들려면 컵의 자리를 바꿔야 해요. 아래쪽 내 큰 컵을 눌러 윗줄 빈 칸으로 옮겨요!',
        goal: '컵을 옮겨 3개를 나란히 만들면 성공!',
        base: [{ x: 0, y: 0, s: 2, c: 1 }, { x: 1, y: 0, s: 1, c: 1 }, { x: 1, y: 1, s: 3, c: 1 }, { x: 0, y: 2, s: 2, c: 2 }, { x: 2, y: 2, s: 1, c: 2 }],
        answers: [{ from: [1, 1], to: [2, 0] }],
        judge: function (s) { var w = winner(s.cells); return !!(w && w.color === 1); },
        hint: [[2, 0]], hintMsg: '아래 내 큰 컵을 눌러 오른쪽 위 빈 칸으로 옮겨요!',
        wrong: '내 맨 위 컵을 옮겨서 윗줄에 세 개를 만들어 봐요.'
      },
      {
        id: 'm3', title: 'AI 2목 막기',
        tip: 'AI 컵 두 개가 나란히! 그대로 두면 AI가 세 번째 칸에 컵을 놓아서 이겨요. 내 큰 컵으로 덮어 막아 보세요!',
        goal: 'AI가 3목을 만들지 못하게 막으면 성공!',
        base: [{ x: 0, y: 0, s: 2, c: 2 }, { x: 1, y: 0, s: 1, c: 2 }],
        answers: [{ h: 3, x: 0, y: 0 }, { h: 3, x: 1, y: 0 }, { h: 2, x: 1, y: 0 }],
        judge: function (s) { return !hasImmediateWin({ cells: s.cells, hand: s.hand, turn: 2 }, 2); },
        hint: [[0, 0], [1, 0]], hintHand: 3, hintMsg: '큰 컵을 눌러 AI 컵 위에 덮어요!',
        wrong: 'AI 컵을 더 큰 내 컵으로 덮어 막아야 해요.'
      }
    ];
    return { missions: missions, puzzles: [] };
  }

  return {
    N: N, P1: P1, P2: P2, LINES: LINES, SIZES: SIZES,
    emptyCells: emptyCells, newHand: newHand, ix: ix, inB: inB, top: top, opp: opp,
    cloneCells: cloneCells, cloneState: cloneState, freshState: freshState,
    canStack: canStack, winner: winner, legalMoves: legalMoves, applyMove: applyMove, moveKey: moveKey,
    hasImmediateWin: hasImmediateWin, winningMoves: winningMoves, evaluate: evaluate,
    aiMove: aiMove, session: session, taskSession: taskSession, defs: defs
  };
})();

if (typeof Tasks !== 'undefined' && Tasks.register) {
  (function () {
    var d = Gobblet.defs();
    Tasks.register('gobblet', {
      missions: d.missions, puzzles: d.puzzles,
      create: function (kind, def) { return Gobblet.taskSession(kind, def); }
    });
  })();
}
