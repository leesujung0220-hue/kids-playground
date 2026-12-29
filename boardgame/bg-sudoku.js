/* 키즈 스도쿠 — 4×4 / 6×6 / 9×9, 줄·열·상자 중복 판정, 힌트, 풀이 검증 */
var Sudoku = (function () {
  'use strict';

  function parse(str) {
    var a = [];
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      a.push(ch === '.' || ch === '0' ? 0 : parseInt(ch, 10));
    }
    return a;
  }
  function boxPos(i, size, br, bc) {
    var r = Math.floor(i / size), c = i % size;
    return { r: r, c: c, br: Math.floor(r / br), bc: Math.floor(c / bc) };
  }
  function sameBox(i, j, size, br, bc) {
    var a = boxPos(i, size, br, bc), b = boxPos(j, size, br, bc);
    return a.br === b.br && a.bc === b.bc;
  }
  function peers(i, size, br, bc) {
    var out = [], r = Math.floor(i / size), c = i % size, k;
    for (k = 0; k < size; k++) {
      if (k * size + c !== i) out.push(k * size + c);
      if (r * size + k !== i) out.push(r * size + k);
    }
    for (k = 0; k < size * size; k++) if (k !== i && sameBox(i, k, size, br, bc) && out.indexOf(k) < 0) out.push(k);
    return out;
  }
  /* 값이 있는 칸 중 같은 줄·열·상자에 같은 숫자가 겹치는 칸 목록 (boolean 배열) */
  function conflicts(b, size, br, bc) {
    var bad = [], i;
    for (i = 0; i < b.length; i++) bad.push(false);
    var seenRow = {}, seenCol = {}, seenBox = {};
    for (i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      var r = Math.floor(i / size), c = i % size, bp = boxPos(i, size, br, bc);
      var kr = r + ':' + b[i], kc = c + ':' + b[i], kb = bp.br + ':' + bp.bc + ':' + b[i];
      if (seenRow[kr] !== undefined) { bad[i] = true; bad[seenRow[kr]] = true; } else seenRow[kr] = i;
      if (seenCol[kc] !== undefined) { bad[i] = true; bad[seenCol[kc]] = true; } else seenCol[kc] = i;
      if (seenBox[kb] !== undefined) { bad[i] = true; bad[seenBox[kb]] = true; } else seenBox[kb] = i;
    }
    return bad;
  }
  function hasConflictAt(b, size, br, bc, i) {
    if (!b[i]) return false;
    var p = peers(i, size, br, bc);
    for (var k = 0; k < p.length; k++) if (b[p[k]] === b[i]) return true;
    return false;
  }
  function isComplete(b, size, br, bc) {
    for (var i = 0; i < b.length; i++) if (!b[i]) return false;
    var bad = conflicts(b, size, br, bc);
    for (var j = 0; j < bad.length; j++) if (bad[j]) return false;
    return true;
  }

  /* 풀이 세기(최대 limit 개) — 테스트에서 유일해 검증용 */
  function solveCount(grid, size, br, bc, limit) {
    limit = limit || 2;
    var g = grid.slice(), sols = [];
    function okAt(i, v) {
      var p = peers(i, size, br, bc);
      for (var k = 0; k < p.length; k++) if (g[p[k]] === v) return false;
      return true;
    }
    function rec() {
      if (sols.length >= limit) return;
      var best = -1, bestOpts = null;
      for (var i = 0; i < g.length; i++) {
        if (g[i]) continue;
        var opts = [];
        for (var v = 1; v <= size; v++) if (okAt(i, v)) opts.push(v);
        if (!opts.length) return;
        if (!bestOpts || opts.length < bestOpts.length) { best = i; bestOpts = opts; if (opts.length === 1) break; }
      }
      if (best < 0) { sols.push(g.slice()); return; }
      for (var q = 0; q < bestOpts.length; q++) {
        g[best] = bestOpts[q];
        rec();
        g[best] = 0;
        if (sols.length >= limit) return;
      }
    }
    rec();
    return sols;
  }
  function checkSolution(puzzle, solution, size, br, bc) {
    var p = parse(puzzle), s = parse(solution);
    if (p.length !== s.length) return false;
    for (var i = 0; i < p.length; i++) {
      if (p[i] && p[i] !== s[i]) return false;
      if (s[i] < 1 || s[i] > size) return false;
    }
    return isComplete(s, size, br, bc);
  }

  /* ---------------- 퍼즐 세션 ---------------- */
  function taskSession(kind, def) {
    var size = def.size, br = def.br, bc = def.bc;
    var s = {
      game: 'sudoku', kind: kind, id: def.id, title: def.title, tip: def.tip, goalText: def.goal,
      size: size, br: br, bc: bc, boardKind: 'sudoku', b: [], given: [], sol: parse(def.s),
      sel: -1, bad: [], hintMark: {}, solved: false, msg: '', lastWrong: false, hints: 0, history: []
    };
    s.reset = function () {
      s.b = parse(def.p); s.given = [];
      for (var i = 0; i < s.b.length; i++) s.given.push(s.b[i] ? 1 : 0);
      s.sel = -1; s.bad = conflicts(s.b, size, br, bc); s.hintMark = {};
      s.solved = false; s.msg = ''; s.lastWrong = false; s.hints = 0; s.history = [];
    };
    function snap() { s.history.push({ b: s.b.slice(), sel: s.sel, bad: s.bad.slice(), hintMark: JSON.parse(JSON.stringify(s.hintMark)), hints: s.hints, solved: s.solved }); }
    s.tap = function (x, y) {
      if (s.solved) return { ok: false, msg: '이미 다 채웠어요!' };
      if (x < 0 || y < 0 || x >= size || y >= size) return { ok: false, msg: '' };
      var i = y * size + x;
      s.sel = i;
      if (s.given[i]) { s.msg = '이 칸은 처음부터 숫자가 있어요. 빈 칸을 눌러요!'; return { ok: true, msg: s.msg, given: true }; }
      s.msg = '아래 숫자 버튼을 눌러 넣어요!';
      return { ok: true, msg: s.msg };
    };
    s.input = function (num) {
      if (s.solved) return { ok: false, msg: '이미 다 채웠어요!' };
      if (s.sel < 0) { s.msg = '빈 칸을 먼저 눌러요!'; return { ok: false, msg: s.msg }; }
      if (s.given[s.sel]) { s.msg = '이 칸은 처음부터 숫자가 있어요. 다른 칸을 눌러요!'; return { ok: false, msg: s.msg }; }
      if (!(num >= 1 && num <= size)) return { ok: false, msg: '' };
      snap();
      s.b[s.sel] = num;
      s.bad = conflicts(s.b, size, br, bc);
      if (s.bad[s.sel]) {
        s.lastWrong = true;
        s.msg = '같은 줄이나 상자에 ' + num + '이(가) 있어요! 다른 숫자를 넣어 봐요.';
        return { ok: false, msg: s.msg, bad: true };
      }
      s.lastWrong = false;
      var filled = s.sel;
      if (isComplete(s.b, size, br, bc)) {
        s.solved = true; s.msg = '스도쿠를 다 풀었어요! ⭐'; s.sel = -1;
        return { ok: true, solved: true, msg: s.msg };
      }
      /* 다음 빈 칸으로 넘어가요 */
      var next = -1;
      for (var k = 1; k <= size * size; k++) {
        var j = (filled + k) % (size * size);
        if (!s.b[j]) { next = j; break; }
      }
      s.sel = next;
      s.msg = '좋아요! 다음 빈 칸을 채워 봐요.';
      return { ok: true, msg: s.msg, next: next };
    };
    s.hint = function () {
      if (s.solved) return s.msg;
      var i = (s.sel >= 0 && !s.b[s.sel] && !s.given[s.sel]) ? s.sel : -1;
      if (i < 0) for (var k = 0; k < s.b.length; k++) if (!s.b[k]) { i = k; break; }
      if (i < 0) return s.msg;
      snap();
      s.b[i] = s.sol[i];
      s.given[i] = 1;
      s.hintMark[i] = 1;
      s.hints++;
      s.bad = conflicts(s.b, size, br, bc);
      if (isComplete(s.b, size, br, bc)) {
        s.solved = true; s.msg = '스도쿠를 다 풀었어요! ⭐'; s.sel = -1;
        return s.msg;
      }
      s.msg = '힌트로 한 칸을 채워 줬어요!';
      return s.msg;
    };
    s.undo = function () {
      if (!s.history.length) { s.reset(); return true; }
      var h = s.history.pop();
      s.b = h.b.slice(); s.sel = h.sel; s.bad = h.bad.slice(); s.hintMark = h.hintMark; s.hints = h.hints;
      s.solved = h.solved; s.msg = ''; s.lastWrong = false;
      return true;
    };
    s.cell = function (x, y) {
      var i = y * size + x;
      return {
        n: s.b[i], given: !!s.given[i], sel: s.sel === i,
        bad: !!(s.bad[i] && !s.given[i]), badGiven: !!(s.bad[i] && s.given[i]),
        hint: !!s.hintMark[i]
      };
    };
    s.reset();
    return s;
  }

  function defs() {
    var out = [];
    var list = (typeof SUDOKU_PUZZLES !== 'undefined') ? SUDOKU_PUZZLES : [];
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      var tip = p.size === 4 ? '빈 칸을 눌러 1~4 중 맞는 숫자를 아래 버튼으로 넣어요. 같은 줄·칸·상자에 같은 숫자는 안 돼요!'
        : (p.size === 6 ? '빈 칸을 눌러 1~6 중 맞는 숫자를 넣어요. 같은 줄·칸·상자에 같은 숫자는 안 돼요!'
          : '빈 칸을 눌러 1~9 숫자를 넣어요. 같은 줄·칸·상자에 같은 숫자가 없어야 해요!');
      out.push({
        id: p.id, age: p.age, size: p.size, br: p.br, bc: p.bc, p: p.p, s: p.s,
        title: p.name, tip: tip, goal: '모든 칸을 채우면 성공!'
      });
    }
    return { missions: [], puzzles: out };
  }

  return {
    parse: parse, boxPos: boxPos, peers: peers, conflicts: conflicts, hasConflictAt: hasConflictAt,
    isComplete: isComplete, solveCount: solveCount, checkSolution: checkSolution,
    taskSession: taskSession, defs: defs
  };
})();

if (typeof Tasks !== 'undefined' && Tasks.register) {
  (function () {
    var d = Sudoku.defs();
    Tasks.register('sudoku', {
      missions: d.missions, puzzles: d.puzzles,
      create: function (kind, def) { return Sudoku.taskSession(kind, def); }
    });
  })();
}
