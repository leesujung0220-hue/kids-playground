/* 탱그램 — 그림 실루엣(집·배·물고기·고양이·로켓·나비), 조각 고르기·회전(90°)·뒤집기·탭하면 자동 스냅 */
var Tangram = (function () {
  'use strict';
  var COLORS = ['#E8894A', '#3E7FA8', '#7FA35A', '#D4A72C', '#B56BA8', '#4E9C8F', '#C4553F'];

  function parseMap(def) {
    var w = def.w, h = def.h, mask = [], byCh = {}, order = [], x, y;
    for (var i = 0; i < w * h; i++) mask.push(0);
    for (y = 0; y < h; y++) {
      var row = def.map[y];
      for (x = 0; x < w; x++) {
        var ch = row.charAt(x);
        if (!ch || ch === '.' || ch === ' ') continue;
        mask[y * w + x] = 1;
        if (!byCh[ch]) { byCh[ch] = { letter: ch, cells: [] }; order.push(ch); }
        byCh[ch].cells.push([x, y]);
      }
    }
    var pieces = [];
    for (i = 0; i < order.length; i++) pieces.push(byCh[order[i]]);
    return { w: w, h: h, mask: mask, pieces: pieces };
  }
  function norm(cells) {
    var mnx = Infinity, mny = Infinity, i;
    for (i = 0; i < cells.length; i++) {
      if (cells[i][0] < mnx) mnx = cells[i][0];
      if (cells[i][1] < mny) mny = cells[i][1];
    }
    var out = [];
    for (i = 0; i < cells.length; i++) out.push([cells[i][0] - mnx, cells[i][1] - mny]);
    out.sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; });
    return out;
  }
  function rot90(cells) {
    var out = [];
    for (var i = 0; i < cells.length; i++) out.push([-cells[i][1], cells[i][0]]);
    return norm(out);
  }
  function flipH(cells) {
    var out = [];
    for (var i = 0; i < cells.length; i++) out.push([-cells[i][0], cells[i][1]]);
    return norm(out);
  }
  function shapeOf(base, rot, flip) {
    var c = norm(base);
    for (var i = 0; i < (rot || 0) % 4; i++) c = rot90(c);
    if (flip) c = flipH(c);
    return c;
  }
  function centroid(cells) {
    var sx = 0, sy = 0;
    for (var i = 0; i < cells.length; i++) { sx += cells[i][0]; sy += cells[i][1]; }
    return [sx / cells.length, sy / cells.length];
  }
  function sameCells(a, b) {
    if (a.length !== b.length) return false;
    var na = norm(a), nb = norm(b);
    for (var i = 0; i < na.length; i++) if (na[i][0] !== nb[i][0] || na[i][1] !== nb[i][1]) return false;
    return true;
  }

  /* ---------------- 퍼즐 세션 ---------------- */
  function taskSession(kind, def) {
    var pm = parseMap(def);
    var w = pm.w, h = pm.h, mask = pm.mask;
    var s = {
      game: 'tangram', kind: kind, id: def.id, title: def.title, tip: def.tip, goalText: def.goal,
      w: w, h: h, cols: w, rows: h, boardKind: 'tangram', mask: mask, name: def.name, emoji: def.emoji,
      pieces: [], sel: -1, glow: [], solved: false, msg: '', lastWrong: false, hints: 0, history: []
    };
    s.reset = function () {
      s.pieces = [];
      for (var i = 0; i < pm.pieces.length; i++) {
        var base = pm.pieces[i].cells;
        s.pieces.push({
          idx: i, letter: pm.pieces[i].letter, base: norm(base), sol: base.slice(),
          rot: 0, flip: false, placed: null, color: COLORS[i % COLORS.length]
        });
      }
      s.sel = -1; s.glow = []; s.solved = false; s.msg = ''; s.lastWrong = false; s.hints = 0; s.history = [];
    };
    function occupied(x, y) {
      for (var i = 0; i < s.pieces.length; i++) {
        var p = s.pieces[i];
        if (!p.placed) continue;
        for (var j = 0; j < p.placed.length; j++) if (p.placed[j][0] === x && p.placed[j][1] === y) return true;
      }
      return false;
    }
    function curShape(p) { return shapeOf(p.base, p.rot, p.flip); }
    s.select = function (idx) {
      if (s.solved) return { ok: false, msg: '' };
      if (idx < 0 || idx >= s.pieces.length) return { ok: false, msg: '' };
      var p = s.pieces[idx];
      if (p.placed) { s.msg = '이미 그림에 넣은 조각이에요!'; return { ok: false, msg: s.msg }; }
      s.sel = idx; s.glow = [];
      s.msg = p.emoji ? '' : '회전·뒤집기로 돌린 뒤 그림 안 빈 곳을 눌러요!';
      return { ok: true, msg: '조각을 골랐어요. 회전(↻)이나 뒤집기(⇄)로 돌린 뒤 그림 안을 눌러요!' };
    };
    s.rotate = function () {
      if (s.sel < 0) { s.msg = '먼저 조각을 눌러 골라요!'; return { ok: false, msg: s.msg }; }
      var p = s.pieces[s.sel];
      p.rot = (p.rot + 1) % 4;
      s.msg = '조각을 돌렸어요!';
      return { ok: true, msg: s.msg, cells: curShape(p) };
    };
    s.flip = function () {
      if (s.sel < 0) { s.msg = '먼저 조각을 눌러 골라요!'; return { ok: false, msg: s.msg }; }
      var p = s.pieces[s.sel];
      p.flip = !p.flip;
      s.msg = '조각을 뒤집었어요!';
      return { ok: true, msg: s.msg, cells: curShape(p) };
    };
    /* 탭한 칸에 조각을 자동 스냅: 조각의 어느 칸이든 탭 칸에 맞춰 보고, 칸이 모두 그림 안·빈 곳이면 착! */
    s.tap = function (x, y) {
      if (s.solved) return { ok: false, msg: '이미 완성했어요!' };
      if (s.sel < 0) {
        s.msg = '먼저 아래에서 조각을 눌러 골라요!';
        return { ok: false, msg: s.msg };
      }
      var p = s.pieces[s.sel];
      if (p.placed) return { ok: false, msg: '' };
      var sh = curShape(p), cen = centroid(sh);
      var cands = [];
      for (var a = 0; a < sh.length; a++) {
        var ox = x - sh[a][0], oy = y - sh[a][1];
        var ok = true, abs = [];
        for (var k = 0; k < sh.length; k++) {
          var tx = sh[k][0] + ox, ty = sh[k][1] + oy;
          if (tx < 0 || ty < 0 || tx >= w || ty >= h || !mask[ty * w + tx] || occupied(tx, ty)) { ok = false; break; }
          abs.push([tx, ty]);
        }
        if (ok) {
          var d = Math.abs(sh[a][0] - cen[0]) + Math.abs(sh[a][1] - cen[1]);
          cands.push({ d: d, abs: abs });
        }
      }
      if (!cands.length) {
        s.lastWrong = true;
        s.msg = '그림 안 빈 곳에만 놓을 수 있어요! 회전(↻)이나 뒤집기(⇄)로 모양을 바꿔 볼까요?';
        return { ok: false, msg: s.msg };
      }
      cands.sort(function (p1, p2) {
        var m1 = sameCells(p1.abs, p.sol) ? 0 : 1, m2 = sameCells(p2.abs, p.sol) ? 0 : 1;
        if (m1 !== m2) return m1 - m2;
        return p1.d - p2.d;
      });
      s.history.push({ idx: s.sel, rot: p.rot, flip: p.flip, prevSel: s.sel });
      p.placed = cands[0].abs;
      p.rot = 0; p.flip = false;
      s.glow = []; /* 조각을 놓으면 힌트 점선 해제 */
      s.lastWrong = false;
      /* 다음 조각 자동 선택 */
      var next = -1;
      for (var q = 0; q < s.pieces.length; q++) if (!s.pieces[q].placed) { next = q; break; }
      if (next < 0) {
        s.solved = true; s.sel = -1; s.glow = [];
        s.msg = '그림을 완성했어요! ⭐';
        return { ok: true, solved: true, msg: s.msg, cells: cands[0].abs };
      }
      s.sel = next;
      s.msg = '착! 잘 붙었어요. 다음 조각을 이어서 맞춰요!';
      return { ok: true, msg: s.msg, cells: cands[0].abs };
    };
    s.undo = function () {
      if (!s.history.length) { s.reset(); return true; }
      var hst = s.history.pop();
      var p = s.pieces[hst.idx];
      p.placed = null; p.rot = hst.rot; p.flip = hst.flip;
      s.sel = hst.idx; s.solved = false; s.msg = ''; s.glow = [];
      return true;
    };
    s.hint = function () {
      if (s.solved) return s.msg;
      var idx = s.sel;
      if (idx < 0 || s.pieces[idx].placed) {
        for (var i = 0; i < s.pieces.length; i++) if (!s.pieces[i].placed) { idx = i; break; }
      }
      if (idx < 0) return s.msg;
      s.sel = idx;
      var p = s.pieces[idx];
      s.glow = p.sol.map(function (c) { return [c[0], c[1]]; });
      s.hints++;
      s.msg = '반짝이는 점선 자리에 이 조각이 들어가요!';
      return s.msg;
    };
    s.cell = function (x, y) {
      var i = y * w + x;
      var inShape = !!mask[i], pieceColor = null, glow = false;
      for (var k = 0; k < s.pieces.length; k++) {
        var p = s.pieces[k];
        if (!p.placed) continue;
        for (var j = 0; j < p.placed.length; j++) if (p.placed[j][0] === x && p.placed[j][1] === y) pieceColor = p.color;
      }
      for (var g = 0; g < s.glow.length; g++) if (s.glow[g][0] === x && s.glow[g][1] === y) glow = true;
      return { inShape: inShape, color: pieceColor, glow: glow && !pieceColor };
    };
    s.remaining = function () {
      var n = 0;
      for (var i = 0; i < s.pieces.length; i++) if (!s.pieces[i].placed) n++;
      return n;
    };
    s.reset();
    return s;
  }

  function defs() {
    var out = [];
    var data = (typeof TANGRAM_PUZZLES !== 'undefined') ? TANGRAM_PUZZLES : {};
    var ages = ['5-6', '7-8', '9-10'];
    for (var a = 0; a < ages.length; a++) {
      var list = data[ages[a]] || [];
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        var cnt = parseMap(p).pieces.length;
        out.push({
          id: p.id, age: p.age, w: p.w, h: p.h, map: p.map, name: p.name, emoji: p.emoji,
          title: p.emoji + ' ' + p.name + ' (' + cnt + '조각)',
          tip: '아래에서 조각을 누르고, 회전(↻)·뒤집기(⇄)로 돌린 뒤 ' + p.name + ' 그림 안 빈 곳을 눌러요. 딱 맞는 자리에 착 붙어요!',
          goal: p.name + ' 그림을 완성하면 성공!'
        });
      }
    }
    return { missions: [], puzzles: out };
  }

  return {
    COLORS: COLORS, parseMap: parseMap, norm: norm, rot90: rot90, flipH: flipH, shapeOf: shapeOf, centroid: centroid,
    sameCells: sameCells, taskSession: taskSession, defs: defs
  };
})();

if (typeof Tasks !== 'undefined' && Tasks.register) {
  (function () {
    var d = Tangram.defs();
    Tasks.register('tangram', {
      missions: d.missions, puzzles: d.puzzles,
      create: function (kind, def) { return Tangram.taskSession(kind, def); }
    });
  })();
}
