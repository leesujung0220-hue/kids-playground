/* 가로세로 낱말게임 — 낱말 교차 배치, 칸 탭 → 힌트, 글자 조각 탭/직접 입력, 교차 일치 검사 */
var Crossword = (function () {
  'use strict';

  function parseSet(def) {
    var w = def.w, h = def.h, cells = [], words = [], i;
    for (i = 0; i < w * h; i++) cells.push({ ans: '', across: -1, down: -1, num: 0 });
    for (i = 0; i < def.words.length; i++) {
      var wd = def.words[i];
      var idxs = [];
      for (var k = 0; k < wd.w.length; k++) {
        var x = wd.d === 'A' ? wd.x + k : wd.x;
        var y = wd.d === 'D' ? wd.y + k : wd.y;
        var ci = y * w + x;
        idxs.push(ci);
        cells[ci].ans = wd.w.charAt(k);
        if (wd.d === 'A') cells[ci].across = i; else cells[ci].down = i;
      }
      words.push({ idx: i, w: wd.w, x: wd.x, y: wd.y, d: wd.d, e: wd.e, c: wd.c, cells: idxs, n: wd.w.length });
    }
    /* 번호 매기기 */
    var num = 0;
    for (var y2 = 0; y2 < h; y2++) {
      for (var x2 = 0; x2 < w; x2++) {
        var c = cells[y2 * w + x2];
        if (!c.ans) continue;
        var startsA = c.across >= 0 && (x2 === 0 || cells[y2 * w + x2 - 1].across !== c.across);
        var startsD = c.down >= 0 && (y2 === 0 || cells[(y2 - 1) * w + x2].down !== c.down);
        if (startsA || startsD) { num++; c.num = num; }
      }
    }
    return { w: w, h: h, cells: cells, words: words };
  }
  function cellWord(def0, i, ci) { return def0.words[i].cells[ci]; }

  /* ---------------- 퍼즐 세션 ---------------- */
  function taskSession(kind, def) {
    var pm = parseSet(def);
    var w = pm.w, h = pm.h, baseCells = pm.cells, wordsDef = pm.words;
    var s = {
      game: 'crossword', kind: kind, id: def.id, title: def.title, tip: def.tip, goalText: def.goal,
      w: w, h: h, cols: w, rows: h, boardKind: 'crossword', name: def.name,
      letters: [], wordSolved: [], selCell: -1, selWord: -1, tiles: [], solved: false,
      msg: '', lastWrong: false, hints: 0, history: []
    };
    s.reset = function () {
      s.letters = [];
      for (var i = 0; i < w * h; i++) s.letters.push('');
      s.wordSolved = [];
      for (var j = 0; j < wordsDef.length; j++) s.wordSolved.push(false);
      s.selCell = -1; s.selWord = -1; s.tiles = []; s.solved = false; s.msg = ''; s.lastWrong = false; s.hints = 0; s.history = [];
    };
    function tileSet(wordIdx) {
      if (wordIdx < 0) return [];
      var word = wordsDef[wordIdx].w, arr = [];
      for (var i = 0; i < word.length; i++) arr.push(word.charAt(i));
      /* 섞기 (같은 글자도 여러 장) */
      for (var k = arr.length - 1; k > 0; k--) {
        var r = Math.floor(BG.rand() * (k + 1)) % (k + 1);
        var t = arr[k]; arr[k] = arr[r]; arr[r] = t;
      }
      return arr;
    }
    function wordAt(ci) {
      var c = baseCells[ci];
      return { a: c.across, d: c.down };
    }
    function allSolvedCheck() {
      for (var i = 0; i < s.wordSolved.length; i++) if (!s.wordSolved[i]) return false;
      return true;
    }
    function refreshWords() {
      for (var i = 0; i < wordsDef.length; i++) {
        if (s.wordSolved[i]) continue;
        var wd = wordsDef[i], ok = true;
        for (var k = 0; k < wd.cells.length; k++) {
          if (s.letters[wd.cells[k]] !== wd.w.charAt(k)) { ok = false; break; }
        }
        if (ok) s.wordSolved[i] = true;
      }
    }
    s.tap = function (x, y) {
      if (s.solved) return { ok: false, msg: '이미 다 풀었어요!' };
      if (x < 0 || y < 0 || x >= w || y >= h) return { ok: false, msg: '' };
      var ci = y * w + x;
      var c = baseCells[ci];
      if (!c.ans) { s.msg = '이 칸은 낱말이 없어요.'; return { ok: false, msg: s.msg }; }
      var ww = wordAt(ci);
      var cur = s.selWord;
      var curUse = -1;
      if (cur >= 0) {
        for (var k = 0; k < wordsDef[cur].cells.length; k++) if (wordsDef[cur].cells[k] === ci) curUse = cur;
      }
      var next = -1;
      if (curUse >= 0) {
        /* 같은 낱말 안: 가로↔세로가 겹치는 칸이면 방향을 바꾼다 */
        if (curUse === ww.a && ww.d >= 0) next = ww.d;
        else if (curUse === ww.d && ww.a >= 0) next = ww.a;
        else next = curUse;
      } else {
        next = ww.a >= 0 ? ww.a : ww.d;
      }
      s.selCell = ci; s.selWord = next; s.tiles = tileSet(next);
      var wd = wordsDef[next];
      s.msg = wd.e + ' ' + wd.c + ' (' + wd.w.length + '글자' + (wd.d === 'A' ? '·가로' : '·세로') + ')';
      return { ok: true, msg: s.msg, word: next };
    };
    s.typeLetter = function (ch) {
      if (s.solved) return { ok: false, msg: '이미 다 풀었어요!' };
      if (s.selCell < 0) { s.msg = '칸을 먼저 눌러 골라요!'; return { ok: false, msg: s.msg }; }
      var ci = s.selCell, c = baseCells[ci];
      if (!c.ans) return { ok: false, msg: '' };
      s.history.push({ letters: s.letters.slice(), selCell: s.selCell, wordSolved: s.wordSolved.slice(), hints: s.hints });
      s.letters[ci] = ch;
      s.lastWrong = false;
      if (ch !== c.ans) {
        s.lastWrong = true;
        s.msg = '앵? 그 글자가 아니에요. 다른 글자를 골라 봐요!';
        return { ok: false, msg: s.msg, bad: true };
      }
      refreshWords();
      if (allSolvedCheck()) {
        s.solved = true; s.msg = '낱말을 모두 채웠어요! ⭐'; s.selCell = -1; s.selWord = -1; s.tiles = [];
        return { ok: true, solved: true, msg: s.msg };
      }
      var wd = wordsDef[s.selWord];
      var allDone = true;
      for (var i = 0; i < wd.cells.length; i++) if (s.letters[wd.cells[i]] !== wd.w.charAt(i)) allDone = false;
      if (allDone) {
        s.msg = '낱말 완성! ' + wd.e + ' ' + wd.w;
        s.selWord = -1; s.selCell = -1; s.tiles = [];
        return { ok: true, wordDone: true, msg: s.msg };
      }
      /* 낱말 안의 다음 빈 칸으로 */
      var start = -1;
      for (var k = 0; k < wd.cells.length; k++) if (wd.cells[k] === ci) start = k;
      for (var d = 1; d <= wd.cells.length; d++) {
        var kn = (start + d) % wd.cells.length;
        if (!s.letters[wd.cells[kn]]) { s.selCell = wd.cells[kn]; break; }
      }
      s.msg = '좋아요! 이어서 채워 봐요.';
      return { ok: true, msg: s.msg };
    };
    s.hint = function () {
      if (s.solved) return s.msg;
      var wi = s.selWord, ci = -1;
      if (wi < 0) {
        for (var i = 0; i < wordsDef.length; i++) if (!s.wordSolved[i]) { wi = i; break; }
        if (wi < 0) return s.msg;
        s.selWord = wi; s.tiles = tileSet(wi);
      }
      var wd = wordsDef[wi];
      if (s.selCell >= 0 && wd.cells.indexOf(s.selCell) >= 0 && s.letters[s.selCell] !== wd.w.charAt(wd.cells.indexOf(s.selCell))) ci = s.selCell;
      if (ci < 0) for (var k = 0; k < wd.cells.length; k++) if (s.letters[wd.cells[k]] !== wd.w.charAt(k)) { ci = wd.cells[k]; break; }
      if (ci < 0) return s.msg;
      s.history.push({ letters: s.letters.slice(), selCell: s.selCell, wordSolved: s.wordSolved.slice(), hints: s.hints });
      var pos = wd.cells.indexOf(ci);
      s.letters[ci] = wd.w.charAt(pos);
      s.hints++;
      refreshWords();
      if (allSolvedCheck()) {
        s.solved = true; s.msg = '낱말을 모두 채웠어요! ⭐'; s.selCell = -1; s.selWord = -1; s.tiles = [];
        return s.msg;
      }
      s.msg = '힌트로 한 글자를 채워 줬어요!';
      if (s.wordSolved[wi]) { s.selWord = -1; s.selCell = -1; s.tiles = []; s.msg = '낱말 완성! ' + wd.e + ' ' + wd.w; }
      return s.msg;
    };
    s.undo = function () {
      if (!s.history.length) { s.reset(); return true; }
      var h = s.history.pop();
      s.letters = h.letters.slice(); s.selCell = h.selCell; s.wordSolved = h.wordSolved.slice(); s.hints = h.hints;
      s.solved = false; s.msg = ''; s.lastWrong = false;
      if (s.selWord >= 0) s.tiles = tileSet(s.selWord);
      return true;
    };
    s.cell = function (x, y) {
      var ci = y * w + x, c = baseCells[ci];
      var inWord = s.selWord >= 0 && wordsDef[s.selWord].cells.indexOf(ci) >= 0;
      var ch = s.letters[ci] || '';
      return {
        block: !c.ans, ans: c.ans, ch: ch, num: c.num || 0,
        sel: s.selCell === ci, inWord: inWord,
        bad: !!(ch && ch !== c.ans),
        done: !!(ch && ch === c.ans)
      };
    };
    s.words = function () { return wordsDef; };
    s.wordSolvedState = function () { return s.wordSolved.slice(); };
    s.reset();
    return s;
  }

  function defs() {
    var out = [];
    var data = (typeof CROSSWORD_SETS !== 'undefined') ? CROSSWORD_SETS : {};
    var ages = ['5-6', '7-8', '9-10'];
    for (var a = 0; a < ages.length; a++) {
      var list = data[ages[a]] || [];
      for (var i = 0; i < list.length; i++) {
        var st = list[i];
        out.push({
          id: st.id, age: st.age, w: st.w, h: st.h, name: st.name, words: st.words,
          title: '📝 ' + st.name,
          tip: '칸을 누르면 아래에 힌트가 나와요. 보기 글자 조각을 누르거나 직접 글자를 써서 낱말을 채워요!',
          goal: '가로·세로 낱말을 모두 채우면 성공!'
        });
      }
    }
    return { missions: [], puzzles: out };
  }

  return {
    parseSet: parseSet, taskSession: taskSession, defs: defs
  };
})();

if (typeof Tasks !== 'undefined' && Tasks.register) {
  (function () {
    var d = Crossword.defs();
    Tasks.register('crossword', {
      missions: d.missions, puzzles: d.puzzles,
      create: function (kind, def) { return Crossword.taskSession(kind, def); }
    });
  })();
}
