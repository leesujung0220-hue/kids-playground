/* 끝말잇기 — 내장 한국어 명사 사전(연령별 필터), 두음법칙 안내, AI 대결 */
var WordChain = (function () {
  'use strict';
  var RAW = (typeof WORDCHAIN_DICT !== 'undefined') ? WORDCHAIN_DICT : [];
  var DUEUM = {
    '라': '나', '래': '내', '로': '노', '뢰': '뇌', '루': '누', '르': '느',
    '락': '낙', '록': '녹', '론': '논', '람': '남', '랑': '낭', '룡': '농', '류': '유', '란': '난',
    '려': '여', '례': '예', '료': '요', '리': '이', '립': '입', '림': '임', '린': '인',
    '력': '역', '령': '영', '련': '연', '렬': '열', '렵': '엽', '륜': '윤', '률': '율', '량': '양', '략': '약', '륙': '육',
    '녀': '여', '뇨': '요', '뉴': '유', '니': '이', '년': '연'
  };
  var ALL = [];
  var BY_LEVEL = { 1: [], 2: [], 3: [] };
  (function () {
    for (var i = 0; i < RAW.length; i++) {
      var it = { w: RAW[i][0], m: RAW[i][1], e: RAW[i][2], lv: RAW[i][3] };
      ALL.push(it);
      BY_LEVEL[it.lv].push(it);
    }
  })();

  function nextSyllables(last) {
    var out = [last];
    var d = DUEUM[last];
    if (d && out.indexOf(d) < 0) out.push(d);
    return out;
  }
  function maxLvForLevel(level) { return level === 'smart' ? 3 : (level === 'normal' ? 2 : 1); }
  function maxLvForAge(age) { return age === '9-10' ? 3 : (age === '7-8' ? 2 : 1); }
  function entriesFor(maxLv) {
    var out = [];
    for (var lv = 1; lv <= maxLv; lv++) for (var i = 0; i < BY_LEVEL[lv].length; i++) out.push(BY_LEVEL[lv][i]);
    return out;
  }
  function find(word, dict) {
    for (var i = 0; i < dict.length; i++) if (dict[i].w === word) return dict[i];
    return null;
  }
  /* 받침 유무에 맞는 조사 (을/를) */
  function josa(word, withB, noB) {
    var ch = word.charAt(word.length - 1);
    var code = ch.charCodeAt(0) - 0xAC00;
    if (code < 0 || code > 11171) return noB;
    return (code % 28 > 0) ? withB : noB;
  }

  /* ---------------- 대결 세션 ---------------- */
  function session(opts) {
    opts = opts || {};
    var level = opts.level || 'easy';
    var maxLv = opts.maxLv || maxLvForLevel(level);
    var dict = entriesFor(maxLv);
    var s = {
      game: 'wordchain', level: level, maxLv: maxLv, dict: dict, player: 'p', ai: 'a',
      chain: [], used: {}, turn: 'p', need: '', dueumNote: '', status: 'playing',
      msg: '', hintWord: null, hintList: null, history: [], aiIdle: false, turnCount: 0
    };
    function startsOf(ch) {
      var out = [], i;
      for (i = 0; i < dict.length; i++) if (dict[i].w.charAt(0) === ch && !s.used[dict[i].w]) out.push(dict[i]);
      return out;
    }
    function candidatesFor(last) {
      var sy = nextSyllables(last), out = [], seen = {};
      for (var k = 0; k < sy.length; k++) {
        var arr = startsOf(sy[k]);
        for (var i = 0; i < arr.length; i++) {
          if (seen[arr[i].w]) continue;
          seen[arr[i].w] = 1; out.push(arr[i]);
        }
      }
      return out;
    }
    function setNeed(last) {
      s.need = last;
      var d = DUEUM[last];
      s.dueumNote = '';
      if (d) {
        var has = startsOf(d).length > 0 || candidatesFor(d).length > 0;
        if (has) s.dueumNote = last + '→' + d + ' 로도 이어갈 수 있어요!';
      }
    }
    function playerCanContinue(word) {
      var lastC = word.charAt(word.length - 1);
      var sy = nextSyllables(lastC);
      for (var q = 0; q < dict.length; q++) {
        var w2 = dict[q].w;
        if (w2 === word || s.used[w2]) continue;
        if (sy.indexOf(w2.charAt(0)) >= 0) return true;
      }
      return false;
    }
    function snap() {
      s.history.push({ chain: s.chain.slice(), used: JSON.parse(JSON.stringify(s.used)), turn: s.turn, need: s.need, status: s.status, dueumNote: s.dueumNote, msg: s.msg, turnCount: s.turnCount });
    }
    /* 이 낱말 뒤에 아이가 이어 말할 수 있는 '안전한' 낱말 수 (초보 힌트 3개 보장용) */
    function goodReplyCount(word) {
      var cands = candidatesFor(word.charAt(word.length - 1));
      var c = 0;
      for (var i = 0; i < cands.length; i++) {
        if (cands[i].w === word) continue;
        if (playerCanContinue(cands[i].w)) c++;
      }
      return c;
    }
    function aiSay() {
      /* AI가 낱말 하나를 낸다 */
      var cands = candidatesFor(s.need);
      if (!cands.length) {
        s.status = 'won';
        s.msg = '한방 단어! AI가 이을 낱말이 없어요 🎉';
        return { ok: true, word: null, status: s.status, msg: s.msg };
      }
      var pick = null, i;
      var killers = [], safe = [];
      for (i = 0; i < cands.length; i++) {
        if (playerCanContinue(cands[i].w)) safe.push(cands[i]); else killers.push(cands[i]);
      }
      if (level === 'smart') {
        if (killers.length) pick = killers[Math.floor(BG.rand() * killers.length) % killers.length];
        else {
          /* 상대가 이어갈 수 있는 낱말이 적은 쪽을 고른다 */
          var best = null, bn = 999;
          for (i = 0; i < safe.length; i++) {
            var n = candidatesFor(safe[i].w.charAt(safe[i].w.length - 1)).length;
            if (n < bn) { bn = n; best = safe[i]; }
          }
          pick = best || safe[0];
        }
      } else {
        if (!safe.length) {
          /* 6~8세: AI는 한방 단어를 내지 않는다 → 이을 낱말을 못 찾은 것으로 */
          s.status = 'won';
          s.msg = 'AI가 안전하게 이을 낱말을 못 찾았어요! 🎉';
          return { ok: true, word: null, status: s.status, msg: s.msg };
        }
        /* 초보(5~6)·중급(7~8) 배려: 아이가 이어 말할 낱말이 3개 이상 남는 낱말을 고른다 */
        var rich = safe.filter(function (c) { return goodReplyCount(c.w) >= 3; });
        var safePool = rich.length ? rich : safe;
        if (level === 'easy') {
          /* 아주 쉬운 낱말 위주 */
          var easyPool = safePool.filter(function (c) { return c.lv === 1; });
          var pool = easyPool.length ? easyPool : safePool;
          pick = pool[Math.floor(BG.rand() * pool.length) % pool.length];
        } else {
          pick = safePool[Math.floor(BG.rand() * safePool.length) % safePool.length];
        }
      }
      s.used[pick.w] = true;
      s.chain.push({ by: 'ai', w: pick.w, m: pick.m, e: pick.e });
      s.turnCount++;
      s.need = pick.w.charAt(pick.w.length - 1);
      setNeed(s.need);
      /* 다음 차례(나)가 이을 낱말이 있나 */
      if (!playerCanContinue(pick.w)) {
        s.status = 'lost';
        s.msg = '앗, AI가 이었는데 이어갈 낱말이 없어요… 다시 해 볼까요?';
        return { ok: true, word: pick, status: s.status, msg: s.msg };
      }
      s.turn = 'p';
      s.status = 'playing';
      s.msg = '이제 ‘' + s.need + '’(으)로 시작하는 낱말을 말해요!';
      return { ok: true, word: pick, status: s.status, msg: s.msg };
    }
    s.startAi = function () {
      /* AI가 첫 낱말을 낸다 */
      s.need = '';
      var pool = [];
      for (var i = 0; i < dict.length; i++) {
        if (s.used[dict[i].w]) continue;
        if (dict[i].lv > maxLv) continue;
        if (!playerCanContinue(dict[i].w)) continue;
        if (level === 'easy' && dict[i].lv !== 1) continue;
        if (dict[i].w.length > 3) continue;
        pool.push(dict[i]);
      }
      if (!pool.length) {
        for (var k = 0; k < dict.length; k++) if (!s.used[dict[k].w]) pool.push(dict[k]);
      }
      /* 초보(5~6)·중급(7~8): 첫 낱말도 다음에 이어 말할 낱말이 3개 이상 있는 것으로 */
      if (level !== 'smart') {
        var richStart = pool.filter(function (c) { return goodReplyCount(c.w) >= 3; });
        if (richStart.length) pool = richStart;
      }
      var pick = pool[Math.floor(BG.rand() * pool.length) % pool.length];
      s.used[pick.w] = true;
      s.chain.push({ by: 'ai', w: pick.w, m: pick.m, e: pick.e });
      s.turnCount++;
      s.need = pick.w.charAt(pick.w.length - 1);
      s.turn = 'p'; s.status = 'playing';
      setNeed(s.need);
      s.msg = 'AI가 ‘' + pick.w + '’' + josa(pick.w, '을', '를') + ' 냈어요! ‘' + s.need + '’(으)로 시작하는 낱말을 말해요!';
      return { ok: true, word: pick, status: s.status, msg: s.msg };
    };
    s.submit = function (rawWord) {
      if (s.status !== 'playing') return { ok: false, reason: 'over', msg: '게임이 끝났어요. 다시 시작해요!' };
      if (s.turn !== 'p') return { ok: false, reason: 'wait', msg: '잠시만요…' };
      var word = String(rawWord || '').replace(/\s+/g, '');
      if (!word) return { ok: false, reason: 'empty', msg: '낱말을 하나 써 주세요!' };
      var sy = nextSyllables(s.need);
      if (sy.indexOf(word.charAt(0)) < 0) {
        return { ok: false, reason: 'tail', msg: '‘' + s.need + '’(으)로 시작하는 낱말이어야 해요!' };
      }
      var it = find(word, dict);
      if (!it) return { ok: false, reason: 'unknown', msg: '사전에 없는 낱말이에요. 다른 낱말을 말해 봐요!' };
      if (s.used[word]) return { ok: false, reason: 'dup', msg: '이미 나온 낱말이에요. 다른 낱말을 골라요!' };
      snap();
      s.used[word] = true;
      s.chain.push({ by: 'p', w: word, m: it.m, e: it.e });
      s.turnCount++;
      s.hintWord = null;
      s.hintList = null;
      var last = word.charAt(word.length - 1);
      s.need = last;
      setNeed(last);
      var ai = aiSay();
      if (ai.status !== 'playing') {
        s.msg = ai.msg;
        return { ok: true, status: s.status, msg: s.msg, aiWord: ai.word };
      }
      return { ok: true, status: s.status, msg: s.msg, aiWord: ai.word };
    };
    /* 초보(5~6)·중급(7~8)용 추천 낱말 여러 개: 한방 단어(이어갈 곳 없음) 제외, 아직 안 쓴 낱말,
       두음법칙 글자 포함(nextSyllables), 쉬운 낱말 우선. 누르면 그대로 제출할 수 있다. */
    s.suggest = function (n) {
      if (s.status !== 'playing') return [];
      n = n || 3;
      var cands = candidatesFor(s.need);
      if (!cands.length) return [];
      var safe = cands.filter(function (c) { return playerCanContinue(c.w); });
      var pool = safe.length ? safe : cands;
      pool = pool.slice();
      pool.sort(function (a, b) {
        var am = a.w.length >= 2 ? 0 : 1, bm = b.w.length >= 2 ? 0 : 1;
        return (a.lv - b.lv) || (am - bm) || (a.w.length - b.w.length) || (a.w < b.w ? -1 : 1);
      });
      var win = pool.slice(0, Math.min(pool.length, Math.max(n, Math.min(pool.length, n + 6))));
      for (var i = win.length - 1; i > 0; i--) {
        var j = Math.floor(BG.rand() * (i + 1)) % (i + 1);
        var t = win[i]; win[i] = win[j]; win[j] = t;
      }
      var out = win.slice(0, Math.min(n, win.length)).map(function (c) { return { w: c.w, m: c.m, e: c.e }; });
      s.hintList = out;
      if (out.length) s.hintWord = out[0];
      return out;
    };
    s.hint = function () {
      if (s.status !== 'playing') return null;
      var cands = candidatesFor(s.need);
      if (!cands.length) { s.hintWord = null; s.msg = '이 글자로 시작하는 낱말이 없어요…'; return null; }
      var safe = cands.filter(function (c) { return playerCanContinue(c.w); });
      var pool = safe.length ? safe : cands;
      var multi = pool.filter(function (c) { return c.w.length >= 2; });
      if (multi.length) pool = multi;
      /* 짧고 쉬운 낱말 우선 */
      pool.sort(function (a, b) { return (a.lv - b.lv) || (a.w.length - b.w.length); });
      var top = pool.slice(0, Math.min(4, pool.length));
      var pick = top[Math.floor(BG.rand() * top.length) % top.length];
      s.hintWord = { w: pick.w, m: pick.m, e: pick.e };
      s.msg = '‘' + pick.w + '’ 어때요? ' + pick.e + ' ' + pick.m;
      return s.hintWord;
    };
    s.undo = function () {
      if (!s.history.length) { s.reset(); return true; }
      var h = s.history.pop();
      s.chain = h.chain.slice(); s.used = h.used; s.turn = h.turn; s.need = h.need;
      s.status = h.status; s.dueumNote = h.dueumNote; s.msg = h.msg; s.turnCount = h.turnCount;
      s.hintWord = null; s.hintList = null;
      return true;
    };
    s.reset = function () {
      s.chain = []; s.used = {}; s.turn = 'p'; s.need = ''; s.dueumNote = ''; s.status = 'playing';
      s.msg = ''; s.hintWord = null; s.hintList = null; s.history = []; s.turnCount = 0;
      s.startAi();
    };
    s.reset();
    return s;
  }

  return {
    DUEUM: DUEUM, ALL: ALL, BY_LEVEL: BY_LEVEL,
    nextSyllables: nextSyllables, maxLvForLevel: maxLvForLevel, maxLvForAge: maxLvForAge,
    entriesFor: entriesFor, find: find, session: session,
    count: function () { return ALL.length; }
  };
})();
