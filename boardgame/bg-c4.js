/* 사목(Connect 4) — 중력 낙하·4목 판정·AI·대국 세션·미션·퍼즐 (DOM 없음) */
var C4 = (function () {
  'use strict';
  var EMPTY = 0, P1 = 1, P2 = 2;
  var DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];

  function board(cols, rows) { var b = []; for (var i = 0; i < cols * rows; i++) b.push(0); return b; }
  function inB(cols, rows, x, y) { return x >= 0 && y >= 0 && x < cols && y < rows; }
  function at(b, cols, rows, x, y) { return inB(cols, rows, x, y) ? b[y * cols + x] : -1; }
  function opp(c) { return c === P1 ? P2 : P1; }

  /* 떨어질 가장 아래 빈 칸 (위는 0, 아래가 rows-1) */
  function dropRow(b, cols, rows, x) {
    if (x < 0 || x >= cols) return -1;
    for (var y = rows - 1; y >= 0; y--) if (b[y * cols + x] === 0) return y;
    return -1;
  }
  function legalCols(b, cols, rows) {
    var out = [];
    for (var x = 0; x < cols; x++) if (dropRow(b, cols, rows, x) >= 0) out.push(x);
    return out;
  }
  function isFull(b) { for (var i = 0; i < b.length; i++) if (b[i] === 0) return false; return true; }

  /* (x,y)를 지나는 4목 칸들, 없으면 null */
  function winAt(b, cols, rows, x, y, color) {
    for (var d = 0; d < DIRS.length; d++) {
      var dx = DIRS[d][0], dy = DIRS[d][1], cells = [[x, y]];
      var cx = x + dx, cy = y + dy;
      while (at(b, cols, rows, cx, cy) === color) { cells.push([cx, cy]); cx += dx; cy += dy; }
      cx = x - dx; cy = y - dy;
      while (at(b, cols, rows, cx, cy) === color) { cells.unshift([cx, cy]); cx -= dx; cy -= dy; }
      if (cells.length >= 4) return cells;
    }
    return null;
  }
  function hasWin(b, cols, rows, color) {
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++)
      if (b[y * cols + x] === color && winAt(b, cols, rows, x, y, color)) return true;
    return false;
  }
  /* 한 줄에 같은 색이 가장 길게 이어진 수 */
  function maxRun(b, cols, rows, color) {
    var best = 0;
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
      if (b[y * cols + x] !== color) continue;
      for (var d = 0; d < DIRS.length; d++) {
        var dx = DIRS[d][0], dy = DIRS[d][1];
        if (at(b, cols, rows, x - dx, y - dy) === color) continue;
        var len = 0, cx = x, cy = y;
        while (at(b, cols, rows, cx, cy) === color) { len++; cx += dx; cy += dy; }
        if (len > best) best = len;
      }
    }
    return best;
  }
  /* color 가 한 수로 이기는 열들 */
  function winCols(b, cols, rows, color) {
    var out = [];
    for (var x = 0; x < cols; x++) {
      var y = dropRow(b, cols, rows, x);
      if (y < 0) continue;
      b[y * cols + x] = color;
      if (winAt(b, cols, rows, x, y, color)) out.push(x);
      b[y * cols + x] = 0;
    }
    return out;
  }

  function place(b, cols, rows, x, color) {
    var y = dropRow(b, cols, rows, x);
    if (y < 0) return { ok: false, reason: 'full' };
    b[y * cols + x] = color;
    return { ok: true, y: y };
  }

  /* 이 자리에 color 를 놓으면 얻는 모양 점수 */
  function shapeScore(b, cols, rows, x, color) {
    var y = dropRow(b, cols, rows, x);
    if (y < 0) return 0;
    b[y * cols + x] = color;
    var s = 0;
    for (var d = 0; d < DIRS.length; d++) {
      var dx = DIRS[d][0], dy = DIRS[d][1];
      var cnt = 1, open = 0;
      var cx = x + dx, cy = y + dy;
      while (at(b, cols, rows, cx, cy) === color) { cnt++; cx += dx; cy += dy; }
      if (at(b, cols, rows, cx, cy) === 0) open++;
      cx = x - dx; cy = y - dy;
      while (at(b, cols, rows, cx, cy) === color) { cnt++; cx -= dx; cy -= dy; }
      if (at(b, cols, rows, cx, cy) === 0) open++;
      var v = cnt >= 4 ? 100000 : (cnt === 3 ? (open >= 2 ? 300 : 70) : (cnt === 2 ? (open >= 2 ? 30 : 8) : 1));
      s += v;
    }
    b[y * cols + x] = 0;
    return s;
  }

  /* AI 한 수: level 'easy' | 'normal' | 'smart' */
  function aiMove(b, cols, rows, color, level, rng) {
    rng = rng || BG.rand;
    var you = opp(color);
    var colsL = legalCols(b, cols, rows);
    if (!colsL.length) return null;
    var mid = (cols - 1) / 2;

    var wins = winCols(b, cols, rows, color);
    if (wins.length) {
      if (!(level === 'easy' && rng() > 0.72)) return wins[Math.floor(rng() * wins.length) % wins.length];
    }
    var blocks = winCols(b, cols, rows, you);
    if (blocks.length) {
      var bp = level === 'easy' ? 0.35 : (level === 'normal' ? 0.93 : 1);
      if (rng() < bp) return blocks[Math.floor(rng() * blocks.length) % blocks.length];
    }
    if (level === 'easy') {
      var pref = colsL.slice().sort(function (a, c) { return Math.abs(a - mid) - Math.abs(c - mid); });
      var pool = pref.slice(0, Math.max(2, Math.ceil(pref.length * 0.7)));
      return pool[Math.floor(rng() * pool.length) % pool.length];
    }
    var best = colsL[0], bs = -1e9;
    for (var i = 0; i < colsL.length; i++) {
      var x = colsL[i], y = dropRow(b, cols, rows, x);
      var my = shapeScore(b, cols, rows, x, color);
      var blk = shapeScore(b, cols, rows, x, you);
      var sc;
      if (level === 'smart') {
        b[y * cols + x] = color;
        var oppCols = legalCols(b, cols, rows), oppBest = 0;
        for (var q = 0; q < oppCols.length; q++) {
          var ox = oppCols[q], oy = dropRow(b, cols, rows, ox);
          b[oy * cols + ox] = you;
          if (winAt(b, cols, rows, ox, oy, you)) oppBest = 1e6;
          else {
            /* 내가 다음에 이길 수 있는 자리도 같이 센다 */
            var ov = shapeScore(b, cols, rows, ox, you);
            if (ov > oppBest) oppBest = ov;
          }
          b[oy * cols + ox] = 0;
        }
        b[y * cols + x] = 0;
        sc = my * 1.15 - oppBest * 0.9 - blk * 0.1 + (cols - Math.abs(x - mid)) * 2 + rng() * 1.5;
        if (oppBest >= 1e6) sc -= 5000;
      } else {
        sc = my * 1.0 + blk * 0.9 + (cols - Math.abs(x - mid)) * 2 + rng() * 2;
      }
      if (sc > bs) { bs = sc; best = x; }
    }
    return best;
  }

  /* ---------------- AI 대결 세션 ---------------- */
  function session(opts) {
    opts = opts || {};
    var cols = opts.cols || 7, rows = opts.rows || 6;
    var level = opts.level || 'easy';
    var s = {
      game: 'c4', cols: cols, rows: rows, level: level, player: P1, ai: P2,
      b: board(cols, rows), turn: P1, status: 'playing', last: null, winCells: null,
      history: [], count: 0
    };
    function snap() {
      s.history.push({ b: s.b.slice(), turn: s.turn, status: s.status, last: s.last, winCells: s.winCells ? s.winCells.slice() : null, count: s.count });
    }
    s.place = function (x) {
      if (s.status !== 'playing') return { ok: false, reason: 'over' };
      if (s.turn !== s.player) return { ok: false, reason: 'wait' };
      var y = dropRow(s.b, cols, rows, x);
      if (y < 0) return { ok: false, reason: 'full' };
      snap();
      s.b[y * cols + x] = s.turn; s.last = [x, y]; s.count++;
      var w = winAt(s.b, cols, rows, x, y, s.turn);
      if (w) { s.winCells = w; s.status = 'won'; }
      else if (isFull(s.b)) s.status = 'draw';
      else s.turn = s.ai;
      return { ok: true, win: !!w, status: s.status, y: y, x: x };
    };
    s.aiStep = function () {
      if (s.status !== 'playing' || s.turn !== s.ai) return false;
      var x = aiMove(s.b, cols, rows, s.ai, level);
      if (x === null || x === undefined) { s.status = 'draw'; return false; }
      var y = dropRow(s.b, cols, rows, x);
      snap();
      s.b[y * cols + x] = s.ai; s.last = [x, y]; s.count++;
      var w = winAt(s.b, cols, rows, x, y, s.ai);
      if (w) { s.winCells = w; s.status = 'lost'; }
      else if (isFull(s.b)) s.status = 'draw';
      else s.turn = s.player;
      return true;
    };
    s.undo = function () {
      if (!s.history.length) return false;
      while (s.history.length) {
        var h = s.history.pop();
        if (h.turn === s.player) {
          s.b = h.b.slice(); s.turn = h.turn; s.status = h.status; s.last = h.last;
          s.winCells = h.winCells; s.count = h.count;
          return true;
        }
      }
      return false;
    };
    s.reset = function () {
      s.b = board(cols, rows); s.turn = s.player; s.status = 'playing';
      s.last = null; s.winCells = null; s.history = []; s.count = 0;
    };
    return s;
  }

  /* ---------------- 미션·퍼즐 세션 ---------------- */
  function taskSession(kind, def) {
    var cols = def.cols || 7, rows = def.rows || 6;
    var s = {
      game: 'c4', kind: kind, id: def.id, title: def.title, tip: def.tip, goalText: def.goal,
      cols: cols, rows: rows, boardKind: 'c4', b: board(cols, rows), glow: [], marks: {}, last: null,
      info: {}, solved: false, msg: '', lastWrong: false, hintUsed: false, history: []
    };
    s.reset = function () {
      s.b = board(cols, rows);
      var base = def.base || [];
      for (var i = 0; i < base.length; i++) s.b[base[i][1] * cols + base[i][0]] = base[i][2];
      s.glow = []; /* 자동 힌트 없음 — 💡 힌트 버튼(s.hint)을 눌렀을 때만 반짝인다 */
      s.marks = {}; s.last = null; s.solved = false; s.msg = ''; s.lastWrong = false;
      s.info = { lastX: -1, lastY: -1, tries: 0 };
      s.history = [];
    };
    function snap() { s.history.push({ b: s.b.slice(), last: s.last, info: JSON.parse(JSON.stringify(s.info)) }); }
    s.cell = function (x, y) {
      var gl = false;
      for (var i = 0; i < s.glow.length; i++) if (s.glow[i] === x) gl = true;
      return {
        v: s.b[y * cols + x], glow: gl && s.b[y * cols + x] === 0 && dropRow(s.b, cols, rows, x) === y,
        mark: s.marks[x + ',' + y] || '', last: !!s.last && s.last[0] === x && s.last[1] === y
      };
    };
    s.tap = function (x, y) {
      if (s.solved) return { ok: false, msg: '이미 성공했어요!' };
      var col = x;
      if (col < 0 || col >= cols) return { ok: false, msg: '' };
      var row = dropRow(s.b, cols, rows, col);
      if (row < 0) return { ok: false, msg: '이 줄은 꽉 찼어요! 다른 줄을 눌러요' };
      var h = { b: s.b.slice(), last: s.last, info: JSON.parse(JSON.stringify(s.info)) };
      s.glow = []; /* 한 수 두면 힌트 반짝임 해제 */
      s.b[row * cols + col] = P1;
      s.last = [col, row];
      s.info.lastX = col; s.info.lastY = row; s.info.tries++;
      var ok = false;
      try { ok = !!def.judge(s, { x: col, y: row }); } catch (e) { ok = false; }
      if (ok) {
        s.solved = true; s.lastWrong = false; s.msg = '참 잘했어요! ⭐'; s.glow = [];
        return { ok: true, solved: true, msg: s.msg };
      }
      s.lastWrong = true;
      if (kind === 'puzzle') {
        /* 퍼즐은 한 번 시도하고 원래대로 되돌려 준다 */
        s.b = h.b.slice(); s.last = h.last; s.info = h.info;
        s.marks[col + ',' + row] = 'no';
        s.msg = def.wrong || '조금 달라요. 다른 줄을 생각해 볼까요?';
        return { ok: false, solved: false, msg: s.msg };
      }
      s.history.push(h);
      s.msg = def.wrong || '아직이에요. 한 번 더 생각해 봐요!';
      return { ok: true, solved: false, msg: s.msg };
    };
    s.undo = function () {
      if (!s.history.length) { s.reset(); return true; }
      var h = s.history.pop();
      s.b = h.b.slice(); s.last = h.last; s.info = h.info; s.solved = false; s.msg = ''; s.marks = {}; s.glow = [];
      return true;
    };
    s.hint = function () {
      s.hintUsed = true;
      s.glow = (def.hint || []).slice();
      s.msg = '반짝이는 줄을 눌러 봐요!';
      return s.msg;
    };
    s.reset();
    return s;
  }

  /* ---------------- 미션·퍼즐 정의 ---------------- */
  var KINDS = { mission: 'mission', puzzle: 'puzzle' };
  function defs() {
    var missions = [
      {
        id: 'm1', title: '아래로 똑 떨어진다!',
        tip: '줄을 누르면 돌이 바닥까지 똑 떨어져요. 아래 줄에 내 돌 3개를 나란히 채워 보세요!',
        goal: '가로로 3개를 이으면 성공!', base: [],
        answers: [[1, 2, 3]],
        judge: function (s) { return maxRun(s.b, s.cols, s.rows, P1) >= 3; },
        hint: [1, 2, 3], wrong: '같은 줄에 3개가 나란히 되게 놓아 봐요.'
      },
      {
        id: 'm2', title: '가로로 네 개',
        tip: '내 돌이 세 개 있어요. 오른쪽 빈 줄에 하나만 떨어뜨리면 가로 4개!',
        goal: '가로 4개를 이으면 성공!',
        base: [[0, 5, P1], [1, 5, P1], [2, 5, P1], [0, 4, P2]],
        answers: [[3]],
        judge: function (s, mv) { return !!winAt(s.b, s.cols, s.rows, mv.x, mv.y, P1); },
        hint: [3], wrong: '이어지는 줄 옆에 놓아야 4개가 돼요.'
      },
      {
        id: 'm3', title: '비스듬히 네 개',
        tip: '계단처럼 놓인 내 돌 3개! 비스듬한 줄이 이어지게 한 줄을 골라요.',
        goal: '대각선 4개를 이으면 성공!',
        base: [[1, 5, P1], [2, 5, P2], [2, 4, P1], [3, 5, P2], [3, 4, P2], [3, 3, P1], [4, 5, P2], [4, 4, P2], [4, 3, P2], [0, 5, P2]],
        answers: [[4]],
        judge: function (s, mv) { return !!winAt(s.b, s.cols, s.rows, mv.x, mv.y, P1); },
        hint: [4], wrong: '비스듬한 줄이 이어지는 줄을 찾아봐요.'
      },
      {
        id: 'm4', title: '상대 3개 막기',
        tip: '파란 돌이 세 개예요! 이대로 두면 AI가 네 개를 이어요. 그 줄을 막아 보세요.',
        goal: 'AI가 이기지 못하게 막으면 성공!',
        base: [[3, 5, P2], [4, 5, P2], [5, 5, P2], [2, 5, P1], [0, 5, P1]],
        answers: [[6]],
        judge: function (s) { return winCols(s.b, s.cols, s.rows, P2).length === 0; },
        hint: [6], wrong: 'AI가 이어질 수 있는 줄을 막아야 해요!'
      }
    ];
    var puzzles = [
      {
        id: 'p1', title: '한 수로 이기기 (가로)',
        tip: '내 돌이 세 개! 빈 줄에 하나만 떨어뜨리면 이겨요. 어느 줄일까요?',
        goal: '가로 4개로 이기면 성공!',
        base: [[0, 5, P1], [1, 5, P1], [2, 5, P1], [0, 4, P2], [1, 4, P2]],
        answers: [[3]],
        judge: function (s, mv) { return !!winAt(s.b, s.cols, s.rows, mv.x, mv.y, P1); },
        hint: [3], wrong: '가로 줄이 이어지는 곳에 놓아야 해요.'
      },
      {
        id: 'p2', title: '한 수로 이기기 (세로)',
        tip: '한 줄에 내 돌이 세 개 쌓였어요. 그 줄에 또 떨어뜨리면 세로 4개!',
        goal: '세로 4개로 이기면 성공!',
        base: [[4, 5, P1], [4, 4, P1], [4, 3, P1], [0, 5, P2], [1, 5, P2]],
        answers: [[4]],
        judge: function (s, mv) { return !!winAt(s.b, s.cols, s.rows, mv.x, mv.y, P1); },
        hint: [4], wrong: '같은 줄 위에 떨어뜨려야 세로로 이어져요.'
      },
      {
        id: 'p3', title: '한 수로 이기기 (대각선)',
        tip: '비스듬한 내 돌 세 개! 네 번째 자리에 떨어뜨릴 줄은 어디일까요?',
        goal: '대각선 4개로 이기면 성공!',
        base: [[1, 5, P1], [2, 5, P2], [2, 4, P1], [3, 5, P2], [3, 4, P2], [3, 3, P1], [4, 5, P2], [4, 4, P2], [4, 3, P2]],
        answers: [[4]],
        judge: function (s, mv) { return !!winAt(s.b, s.cols, s.rows, mv.x, mv.y, P1); },
        hint: [4], wrong: '비스듬한 줄이 이어지는 줄을 찾아봐요.'
      },
      {
        id: 'p4', title: 'AI 네 개 막기',
        tip: 'AI 돌 세 개가 나란히! 이대로 두면 AI가 이겨요. 그 줄을 막아 주세요.',
        goal: 'AI가 이기지 못하게 막으면 성공!',
        base: [[4, 5, P2], [5, 5, P2], [6, 5, P2], [0, 5, P1], [1, 5, P1]],
        answers: [[3]],
        judge: function (s) { return winCols(s.b, s.cols, s.rows, P2).length === 0; },
        hint: [3], wrong: 'AI 돌 옆의 빈 줄을 막아야 해요!'
      }
    ];
    return { missions: missions, puzzles: puzzles };
  }

  return {
    EMPTY: EMPTY, P1: P1, P2: P2, DIRS: DIRS,
    board: board, at: at, dropRow: dropRow, legalCols: legalCols, isFull: isFull,
    winAt: winAt, hasWin: hasWin, maxRun: maxRun, winCols: winCols, place: place,
    shapeScore: shapeScore, aiMove: aiMove, session: session, taskSession: taskSession,
    defs: defs
  };
})();

if (typeof Tasks !== 'undefined' && Tasks.register) {
  (function () {
    var d = C4.defs();
    Tasks.register('c4', {
      missions: d.missions, puzzles: d.puzzles,
      create: function (kind, def) { return C4.taskSession(kind, def); }
    });
  })();
}
