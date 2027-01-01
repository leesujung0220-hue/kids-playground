/* =====================================================================
   수학 놀이터 — 약점 보강 변형 생성기 (초1-2 · g12_u1 ~ g12_u6)
   · ms-drill.js 뒤에 로드되어 MS_SKILLS 와 MS_DRILL.GEN 에 초1-2 유형 35개를 더합니다.
   · 모든 유형이 오프라인 변형 생성기(GEN)를 가져 자동 약점 보강(3문제)이 실제로 동작해요.
   · 생성 문항에는 chk 가 함께 들어 있어 수학 정합성 검증 스크립트로 다시 확인할 수 있어요.
   외부 요청 0건 — 모두 이 파일 안에서 계산합니다.
   ===================================================================== */
(function (global) {
  'use strict';
  var G = global.MS_G12_ART;
  var NV = global.MS_ART.NV;

  /* ---------- 무작위 도우미 ---------- */
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pickOne(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) {
    arr = arr.slice();
    for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  }
  function mc(correctName, wrongNames) {
    var arr = shuffle(wrongNames), n = arr.length + 1, pos = Math.floor(Math.random() * n), out = [];
    for (var i = 0; i < n; i++) out.push({ name: i === pos ? correctName : arr.shift() });
    return { opts: out, ans: pos };
  }
  /* 오답 숫자 후보: 정답과 같지 않고 min~max 안, 중복 없이 n개 */
  function wrongNums(correct, cand, n, min, max) {
    var out = [], seen = {}, list = shuffle(cand);
    for (var i = 0; i < list.length && out.length < n; i++) {
      var v = list[i];
      if (v === correct || v < min || v > max || seen[v]) continue;
      seen[v] = 1; out.push(v);
    }
    var k = 1;
    while (out.length < n && k < 30) {
      var alt = correct + (k % 2 ? k : -k) * (k <= 2 ? 1 : (k <= 4 ? 1 : 10));
      if (alt !== correct && alt >= min && alt <= max && !seen[alt]) { seen[alt] = 1; out.push(alt); }
      k++;
    }
    return out;
  }
  function numQ(prompt, vis, correct, wrongs, explain, chk, suffix) {
    var suf = suffix || '';
    var m = mc(String(correct) + suf, wrongs.map(function (w) { return typeof w === 'string' ? w : String(w) + suf; }));
    return { kind: 'choice', prompt: prompt, visual: vis ? function () { return vis; } : null, opts: m.opts, ans: m.ans, explain: explain, chk: chk };
  }
  function txtQ(prompt, vis, correct, wrongs, explain, chk) {
    var m = mc(correct, wrongs);
    return { kind: 'choice', prompt: prompt, visual: vis ? function () { return vis; } : null, opts: m.opts, ans: m.ans, explain: explain, chk: chk };
  }
  function oxQ(prompt, vis, ans, explain, chk) {
    return { kind: 'ox', prompt: prompt, visual: vis ? function () { return vis; } : null, ans: ans, explain: explain, chk: chk };
  }
  function uniqW(correct, cand, n) {
    var out = [];
    for (var i = 0; i < cand.length && out.length < n; i++) {
      var c = String(cand[i]);
      if (c === String(correct) || out.indexOf(c) >= 0) continue;
      out.push(c);
    }
    return out;
  }

  /* ---------- 읽기 도우미 (1~100) ---------- */
  var TEN_READ = ['', '십', '이십', '삼십', '사십', '오십', '육십', '칠십', '팔십', '구십'];
  var ONE_READ = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  function readNum(n) {
    if (n === 100) return '백';
    if (n < 10) return ONE_READ[n];
    var t = Math.floor(n / 10), o = n % 10;
    if (t === 1) return '십' + ONE_READ[o];
    return TEN_READ[t] + ONE_READ[o];
  }
  function sayClock(h, m) { return h + '시' + (m ? ' ' + m + '분' : ''); }
  function afterClock(h, m, add) {
    var nm = m + add, nh = h;
    if (nm >= 60) { nm -= 60; nh += 1; }
    nh = ((nh - 1) % 12) + 1;
    return { h: nh, m: nm };
  }
  function clockVowel(h) { return h === 2 || h === 4 || h === 5 || h === 9 || h === 12; }   /* 받침 없음 → '와' */

  /* =====================================================================
     유형(스킬) 목록 — 초1-2 35개
     ===================================================================== */
  var SK = {
    'g12-n100-ten': { label: '100까지의 수 — 10개씩 묶어 세기', unit: 'g12_u1', sub: 'g12u1-c1' },
    'g12-n100-read': { label: '100까지의 수 — 수 읽기·자리', unit: 'g12_u1', sub: 'g12u1-c2' },
    'g12-n100-hundred': { label: '100까지의 수 — 100 알아보기', unit: 'g12_u1', sub: 'g12u1-c3' },
    'g12-n100-order': { label: '100까지의 수 — 수의 순서', unit: 'g12_u1', sub: 'g12u1-c4' },
    'g12-n100-cmp': { label: '100까지의 수 — 크기 비교', unit: 'g12_u1', sub: 'g12u1-c5' },
    'g12-n100-parity': { label: '100까지의 수 — 짝수와 홀수', unit: 'g12_u1', sub: 'g12u1-c6' },
    'g12-n100-card': { label: '100까지의 수 — 숫자 카드', unit: 'g12_u1', sub: 'g12u1-a3' },
    'g12-as1-add3': { label: '덧셈과 뺄셈(1) — 세 수의 덧셈', unit: 'g12_u2', sub: 'g12u2-c1' },
    'g12-as1-sub3': { label: '덧셈과 뺄셈(1) — 세 수의 뺄셈', unit: 'g12_u2', sub: 'g12u2-c2' },
    'g12-as1-comp10': { label: '덧셈과 뺄셈(1) — 10이 되는 더하기', unit: 'g12_u2', sub: 'g12u2-c3' },
    'g12-as1-sub10': { label: '덧셈과 뺄셈(1) — 10에서 빼기', unit: 'g12_u2', sub: 'g12u2-c4' },
    'g12-as1-make10': { label: '덧셈과 뺄셈(1) — 10을 만들어 세 수 더하기', unit: 'g12_u2', sub: 'g12u2-c5' },
    'g12-as1-story': { label: '덧셈과 뺄셈(1) — 이야기 문제', unit: 'g12_u2', sub: 'g12u2-a3' },
    'g12-sh-clock': { label: '모양과 시각 — 몇 시·몇 시 30분', unit: 'g12_u3', sub: 'g12u3-c4' },
    'g12-sh-clockhand': { label: '모양과 시각 — 바늘과 시간의 흐름', unit: 'g12_u3', sub: 'g12u3-c6' },
    'g12-sh-find': { label: '모양과 시각 — 평면 모양 찾기', unit: 'g12_u3', sub: 'g12u3-c1' },
    'g12-sh-count': { label: '모양과 시각 — 도형 개수 세기', unit: 'g12_u3', sub: 'g12u3-c3' },
    'g12-sh-trace': { label: '모양과 시각 — 입체 모양 본뜨기', unit: 'g12_u3', sub: 'g12u3-c2' },
    'g12-sh-make': { label: '모양과 시각 — 도형 비교와 활용', unit: 'g12_u3', sub: 'g12u3-a3' },
    'g12-as2-up': { label: '덧셈과 뺄셈(2) — 받아올림 있는 덧셈', unit: 'g12_u4', sub: 'g12u4-c1' },
    'g12-as2-down': { label: '덧셈과 뺄셈(2) — 받아내림 있는 뺄셈', unit: 'g12_u4', sub: 'g12u4-c3' },
    'g12-as2-table': { label: '덧셈과 뺄셈(2) — 표 규칙', unit: 'g12_u4', sub: 'g12u4-c6' },
    'g12-as2-same': { label: '덧셈과 뺄셈(2) — 합·차가 같은 식', unit: 'g12_u4', sub: 'g12u4-c6' },
    'g12-as2-story': { label: '덧셈과 뺄셈(2) — 이야기 문제', unit: 'g12_u4', sub: 'g12u4-a3' },
    'g12-rule-pattern': { label: '규칙 찾기 — 색·모양 반복 패턴', unit: 'g12_u5', sub: 'g12u5-c1' },
    'g12-rule-pic': { label: '규칙 찾기 — 그림·기호 반복 패턴', unit: 'g12_u5', sub: 'g12u5-c2' },
    'g12-rule-seq': { label: '규칙 찾기 — 수 배열 규칙', unit: 'g12_u5', sub: 'g12u5-c3' },
    'g12-rule-chart': { label: '규칙 찾기 — 수 배열표 규칙', unit: 'g12_u5', sub: 'g12u5-c4' },
    'g12-rule-rep': { label: '규칙 찾기 — 여러 방법으로 규칙 나타내기', unit: 'g12_u5', sub: 'g12u5-c6' },
    'g12-as3-add1': { label: '덧셈과 뺄셈(3) — (몇십몇)+(몇)', unit: 'g12_u6', sub: 'g12u6-c1' },
    'g12-as3-sub1': { label: '덧셈과 뺄셈(3) — (몇십몇)−(몇)', unit: 'g12_u6', sub: 'g12u6-c2' },
    'g12-as3-tens': { label: '덧셈과 뺄셈(3) — (몇십)±(몇십)', unit: 'g12_u6', sub: 'g12u6-c3' },
    'g12-as3-add2': { label: '덧셈과 뺄셈(3) — (몇십몇)+(몇십몇)', unit: 'g12_u6', sub: 'g12u6-c4' },
    'g12-as3-sub2': { label: '덧셈과 뺄셈(3) — (몇십몇)−(몇십몇)', unit: 'g12_u6', sub: 'g12u6-c5' },
    'g12-as3-story': { label: '덧셈과 뺄셈(3) — 혼합 문장제', unit: 'g12_u6', sub: 'g12u6-a3' }
  };

  var GEN = {};

  /* =====================================================================
     1단원 100까지의 수
     ===================================================================== */
  GEN['g12-n100-ten'] = function () {
    var t = rnd(0, 2);
    if (t === 0) {
      var tens = rnd(6, 9);
      return numQ('★ 10개씩 묶음이 ' + tens + '개예요. 모두 몇 개일까요?', G.tens(tens, 0), tens * 10,
        wrongNums(tens * 10, [tens, tens * 10 + 10, tens * 10 - 10, tens * 10 + 1], 3, 1, 100),
        '10개씩 ' + tens + '묶음은 ' + (tens * 10) + '개예요.', { t: 'tensVal', tens: tens, ones: 0 });
    }
    if (t === 1) {
      var a = rnd(2, 8), b = rnd(1, 9), v = a * 10 + b;
      return numQ('★ 10개씩 묶음 ' + a + '개와 낱개 ' + b + '개는 모두 몇일까요?', G.tens(a, b), v,
        wrongNums(v, [a * 10, b * 10 + a, v + 1, v - 1], 3, 1, 100),
        '10개씩 ' + a + '묶음은 ' + (a * 10) + ', 낱개 ' + b + '개를 더하면 ' + v + '이에요.', { t: 'tensVal', tens: a, ones: b });
    }
    var base = rnd(2, 8) * 10;
    return numQ('★ ' + base + '보다 10만큼 큰 수는 무엇일까요?', null, base + 10,
      wrongNums(base + 10, [base - 10, base + 1, base + 20, base + 9], 3, 1, 100),
      base + '에서 10만큼 더 가면 ' + (base + 10) + '이에요.', { t: 'expr', a: base, op: '+', b: 10 });
  };

  GEN['g12-n100-read'] = function () {
    var t = rnd(0, 2);
    var n = rnd(11, 99);
    if (t === 0) {
      var word = readNum(n), tt = Math.floor(n / 10), oo = n % 10;
      var cand = [];
      for (var i = 0; i < 4; i++) {
        var nt = rnd(1, 9), no = rnd(0, 9);
        cand.push(readNum(nt * 10 + no));
      }
      return txtQ('★ 이 수를 바르게 읽은 것은 어느 것일까요?', NV.twoDigit(tt, oo), word, uniqW(word, cand, 3),
        n + '은 "' + word + '"라고 읽어요.', { t: 'text', v: word });
    }
    if (t === 1) {
      var tens = rnd(1, 9), ones = rnd(0, 9), v = tens * 10 + ones;
      var reading = readNum(v);
      return numQ('★ "' + reading + '"을 숫자로 바르게 쓴 것은 어느 것일까요?', null, v,
        wrongNums(v, [ones * 10 + tens, v + 1, v - 1, v + 10, v - 10], 3, 10, 99),
        '"' + reading + '"은 ' + v + '이에요.', { t: 'num', v: v });
    }
    var d = rnd(1, 9), o = rnd(1, 9), num = d * 10 + o, which = Math.random() < 0.5 ? 'tens' : 'ones';
    var ans = which === 'tens' ? d : o;
    return numQ('★ ' + num + '에서 <b>' + (which === 'tens' ? '십의 자리 숫자' : '일의 자리 숫자') + '</b>는 몇일까요?', NV.twoDigit(d, o), ans,
      wrongNums(ans, [which === 'tens' ? o : d, ans + 1, ans - 1, num], 3, 0, 9),
      num + '에서 ' + (which === 'tens' ? '십의 자리 숫자는 ' + d : '일의 자리 숫자는 ' + o) + '예요.', { t: 'num', v: ans });
  };

  GEN['g12-n100-hundred'] = function () {
    var t = rnd(0, 2);
    if (t === 0) {
      return numQ('★ 99 다음에 오는 수는 무엇일까요?', NV.strip([97, 98, 99, null]), 100,
        wrongNums(100, [98, 101, 90, 99], 3, 1, 110), '99보다 1만큼 큰 수는 100이에요.', { t: 'expr', a: 99, op: '+', b: 1 });
    }
    if (t === 1) {
      return numQ('★ 10개씩 묶음이 10개예요. 모두 몇 개일까요?', G.tens(10, 0), 100,
        wrongNums(100, [10, 90, 110, 99], 3, 1, 110), '10개씩 10묶음은 100개예요.', { t: 'tensVal', tens: 10, ones: 0 });
    }
    return numQ('★ 100은 10이 몇 개 모인 수일까요?', null, 10,
      [9, 20, 100], '100은 10이 10개 모인 수예요.', { t: 'num', v: 10 }, '개');
  };

  GEN['g12-n100-order'] = function () {
    var t = rnd(0, 2);
    if (t === 0) {
      var start = rnd(11, 90), step = pickOne([1, 1, 2]), vals = [start, start + step, start + 2 * step, start + 3 * step, start + 4 * step];
      if (vals[4] > 99) { step = 1; vals = [start, start + 1, start + 2, start + 3, start + 4]; }
      var blank = rnd(1, 4), expect = vals[blank], arr = vals.slice(); arr[blank] = null;
      return numQ('★ 수의 순서에 맞게 빈칸에 알맞은 수는 무엇일까요?', NV.strip(arr), expect,
        wrongNums(expect, [expect - 1, expect + 1, expect - step, expect + step], 3, 1, 99),
        vals.join(', ') + ' — ' + step + '씩 커지는 순서예요. 빈칸은 ' + expect + '이에요.', { t: 'seq', vals: vals, blank: blank });
    }
    if (t === 1) {
      var big = Math.random() < 0.5, a = big ? rnd(11, 98) : rnd(12, 99), v = big ? a + 1 : a - 1;
      return numQ('★ ' + a + '보다 1만큼 ' + (big ? '큰' : '작은') + ' 수는 무엇일까요?', null, v,
        wrongNums(v, [a, big ? a + 2 : a - 2, big ? a - 1 : a + 1], 3, 1, 100),
        a + '보다 1만큼 ' + (big ? '큰' : '작은') + ' 수는 ' + v + '이에요.', { t: 'expr', a: a, op: big ? '+' : '-', b: 1 });
    }
    var lo = rnd(11, 90), gap = rnd(3, 5), hi = lo + gap;
    return numQ('★ ' + lo + '과 ' + hi + ' 사이에 있는 수는 모두 몇 개일까요?', null, gap - 1,
      wrongNums(gap - 1, [gap - 2, gap, gap + 1, gap - 1 + 3], 3, 1, 6),
      lo + '과 ' + hi + ' 사이에는 모두 ' + (gap - 1) + '개가 있어요.', { t: 'countBetween', lo: lo, hi: hi }, '개');
  };

  GEN['g12-n100-cmp'] = function () {
    var t = rnd(0, 2);
    if (t === 0) {
      var ta = rnd(3, 9), tb = rnd(1, ta - 1), a = ta * 10 + rnd(1, 9), b = tb * 10 + rnd(1, 9);
      var wantMax = Math.random() < 0.5, big = Math.max(a, b), small = Math.min(a, b), ans = wantMax ? big : small, other = wantMax ? small : big;
      return txtQ('★ ' + a + '와 ' + b + ' 중에서 더 ' + (wantMax ? '큰' : '작은') + ' 수는 어느 것일까요?', null, String(ans), [String(other), '같다'],
        '십의 자리 숫자를 비교하면 ' + (wantMax ? big + ' > ' + small : small + ' < ' + big) + '이에요.',
        wantMax ? { t: 'pickMax', a: a, b: b } : { t: 'pickMin', a: a, b: b });
    }
    if (t === 1) {
      var ts = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort(function (x, y) { return x - y; });
      var pool = ts.map(function (x) { return x * 10 + rnd(1, 9); });
      var isMax = Math.random() < 0.5, tgt = isMax ? Math.max.apply(null, pool) : Math.min.apply(null, pool);
      var wrongs = pool.filter(function (v) { return v !== tgt; }).map(String);
      return txtQ('★ 세 수 ' + pool.join(', ') + ' 중에서 가장 ' + (isMax ? '큰' : '작은') + ' 수는 어느 것일까요?', null, String(tgt), wrongs,
        '십의 자리 숫자가 가장 ' + (isMax ? '큰' : '작은') + ' 수는 ' + tgt + '이에요.', isMax ? { t: 'maxPick', pool: pool } : { t: 'minPick', pool: pool });
    }
    var x = rnd(11, 98), y = rnd(11, 98);
    while (Math.floor(x / 10) === Math.floor(y / 10) || x === y) { x = rnd(11, 98); y = rnd(11, 98); }
    var ok = x < y, correct = x + (ok ? ' < ' : ' > ') + y, wrong = x + (ok ? ' > ' : ' < ') + y;
    return txtQ('★ ' + x + '와 ' + y + '를 바르게 비교한 것은 어느 것일까요?', null, correct, [wrong, x + ' = ' + y],
      '십의 자리 숫자를 비교하면 ' + correct + '예요.', { t: 'text', v: correct });
  };

  GEN['g12-n100-parity'] = function () {
    var t = rnd(0, 2);
    if (t === 0) {
      var n = rnd(21, 98);
      return oxQ('★ ' + n + '은 짝수일까요? 2개씩 짝지어 떨어지면 O, 한 개가 남으면 X를 눌러요.', null,
        n % 2 === 0 ? 'O' : 'X', n + '은 일의 자리 숫자가 ' + (n % 10) + '인 ' + (n % 2 === 0 ? '짝수예요.' : '홀수예요.'),
        { t: 'oxEvenOdd', n: n, ask: 'even' });
    }
    if (t === 1) {
      var want = Math.random() < 0.5 ? 'even' : 'odd';
      var pool = [];
      var good = want === 'even' ? rnd(5, 45) * 2 : rnd(5, 45) * 2 + 1;
      pool.push(good);
      while (pool.length < 4) {
        var v = want === 'even' ? rnd(5, 45) * 2 + 1 : rnd(5, 45) * 2;
        if (pool.indexOf(v) < 0) pool.push(v);
      }
      pool = shuffle(pool);
      var ansName = String(good), wrongs = pool.filter(function (x) { return x !== good; }).map(String);
      return txtQ('★ 다음 중 <b>' + (want === 'even' ? '짝수' : '홀수') + '</b>는 어느 것일까요?', null, ansName, wrongs,
        good + '은 2개씩 짝지었을 때 ' + (want === 'even' ? '짝이 모두 맞아요.' : '한 개가 남아요.'), { t: 'parityPick', pool: pool, want: want });
    }
    var m = rnd(11, 99), word = m % 2 === 0 ? '짝수' : '홀수';
    return txtQ('★ ' + m + '은 짝수일까요, 홀수일까요?', null, word, [word === '짝수' ? '홀수' : '짝수'],
      m + '은 일의 자리 숫자가 ' + (m % 10) + '이므로 ' + word + '예요.', { t: 'parityWord', n: m });
  };

  GEN['g12-n100-card'] = function () {
    var d = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2).sort(function (a, b) { return a - b; });
    var isMax = Math.random() < 0.5;
    var v = isMax ? d[1] * 10 + d[0] : d[0] * 10 + d[1], other = isMax ? d[0] * 10 + d[1] : d[1] * 10 + d[0];
    return numQ('★ 숫자 카드 2장을 한 번씩만 써서 만들 수 있는 <b>가장 ' + (isMax ? '큰' : '작은') + ' 두 자리 수</b>는?', NV.numCards(d), v,
      wrongNums(v, [other, d[1] * 10 + d[1], d[0] * 10 + d[0], v + 10, v - 10], 3, 10, 99),
      '가장 ' + (isMax ? '큰' : '작은') + ' 두 자리 수는 ' + v + '예요.', { t: 'cardMax', cards: d, pick: isMax ? 'max' : 'min' });
  };

  /* =====================================================================
     2단원 덧셈과 뺄셈(1)
     ===================================================================== */
  GEN['g12-as1-add3'] = function () {
    var t = rnd(0, 2);
    if (t === 0) {
      var a = rnd(1, 4), b = rnd(1, 5), c = rnd(1, Math.max(1, 10 - a - b));
      while (a + b + c > 10) c = rnd(1, Math.max(1, 10 - a - b));
      var v = a + b + c;
      return numQ('★ <b>' + a + ' + ' + b + ' + ' + c + '</b>를 계산하면 얼마일까요?', G.chain3(a, '+', b, '+', c), v,
        wrongNums(v, [v - 1, v + 1, v - 2, v + 2], 3, 0, 12), a + ' + ' + b + ' = ' + (a + b) + ', ' + (a + b) + ' + ' + c + ' = ' + v + '이에요.', { t: 'expr3', a: a, op1: '+', b: b, op2: '+', c: c });
    }
    if (t === 1) {
      var a1 = rnd(1, 9), b1 = 10 - a1, c1 = rnd(1, 9), v1 = 10 + c1;
      return numQ('★ <b>' + a1 + ' + ' + b1 + ' + ' + c1 + '</b>를 계산하면 얼마일까요?', G.arch10(a1, b1, c1), v1,
        wrongNums(v1, [v1 - 1, v1 + 1, v1 - 2, c1], 3, 0, 19), a1 + ' + ' + b1 + ' = 10, 10 + ' + c1 + ' = ' + v1 + '이에요.', { t: 'expr3', a: a1, op1: '+', b: b1, op2: '+', c: c1 });
    }
    var b2 = rnd(1, 9), c2 = 10 - b2, a2 = rnd(1, 9);
    while (a2 + b2 === 10) a2 = rnd(1, 9);
    var v2 = a2 + 10;
    return numQ('★ <b>' + a2 + ' + ' + b2 + ' + ' + c2 + '</b>를 계산하면 얼마일까요?', G.arch10(a2, b2, c2), v2,
      wrongNums(v2, [v2 - 1, v2 + 1, v2 - 2, a2], 3, 0, 19), b2 + ' + ' + c2 + ' = 10, ' + a2 + ' + 10 = ' + v2 + '이에요.', { t: 'expr3', a: a2, op1: '+', b: b2, op2: '+', c: c2 });
  };

  GEN['g12-as1-sub3'] = function () {
    var a = rnd(5, 10), b = rnd(1, a - 2), c = rnd(1, a - b), v = a - b - c;
    return numQ('★ <b>' + a + ' − ' + b + ' − ' + c + '</b>를 계산하면 얼마일까요?', G.chain3(a, '-', b, '-', c), v,
      wrongNums(v, [v - 1, v + 1, v + 2, a - b], 3, 0, 10), a + ' − ' + b + ' = ' + (a - b) + ', ' + (a - b) + ' − ' + c + ' = ' + v + '이에요.', { t: 'expr3', a: a, op1: '-', b: b, op2: '-', c: c });
  };

  GEN['g12-as1-comp10'] = function () {
    var t = rnd(0, 2), a = rnd(1, 9), v = 10 - a;
    if (t === 0) {
      return numQ('★ <b>' + a + ' + □ = 10</b>에서 □ 안에 알맞은 수는 무엇일까요?', null, v,
        wrongNums(v, [v - 1, v + 1, a, a + 1], 3, 0, 10), a + '의 친구는 ' + v + '예요. ' + a + ' + ' + v + ' = 10이에요.', { t: 'comp10', a: a });
    }
    if (t === 1) {
      return numQ('★ 10프레임에 구슬이 ' + a + '개 있어요. 10개가 되려면 몇 개 더 있어야 할까요?', NV.tenFrames(0, a), v,
        wrongNums(v, [v - 1, v + 1, a], 3, 0, 10), a + ' + ' + v + ' = 10이므로 ' + v + '개 더 있어야 해요.', { t: 'comp10', a: a }, '개');
    }
    return numQ('★ <b>' + a + '과 ' + v + '을 모으면</b> 얼마일까요?', null, 10,
      uniqW(10, [9, 11, a, a + 1], 3), a + ' + ' + v + ' = 10이에요.', { t: 'expr', a: a, op: '+', b: v });
  };

  GEN['g12-as1-sub10'] = function () {
    var t = rnd(0, 2), b = rnd(1, 9), v = 10 - b;
    if (t === 0) {
      return numQ('★ 구슬 10개 중에서 ' + b + '개를 덜어 내면 몇 개가 남을까요?', NV.take(10, b, 'marble'), v,
        wrongNums(v, [v - 1, v + 1, b], 3, 0, 10), '10 − ' + b + ' = ' + v + '이에요.', { t: 'sub10', b: b });
    }
    if (t === 1) {
      return numQ('★ <b>10 − ' + b + '</b>를 계산하면 얼마일까요?', null, v,
        wrongNums(v, [v - 1, v + 1, b], 3, 0, 10), '10 − ' + b + ' = ' + v + '이에요.', { t: 'sub10', b: b });
    }
    return numQ('★ 10에서 어떤 수를 뺐더니 ' + v + '이 남았어요. 뺀 수는 무엇일까요?', null, b,
      wrongNums(b, [b - 1, b + 1, v], 3, 1, 9), '10 − ' + b + ' = ' + v + '이므로 뺀 수는 ' + b + '이에요.', { t: 'expr', a: 10, op: '-', b: v });
  };

  GEN['g12-as1-make10'] = function () {
    var t = rnd(0, 2);
    if (t === 0) {
      var a = rnd(1, 9), b = 10 - a, c = rnd(1, 9), v = 10 + c;
      return numQ('★ <b>' + a + ' + ' + b + ' + ' + c + '</b>에서 앞의 두 수 ' + a + '과 ' + b + '를 먼저 더하면 10이에요. 10 + ' + c + '는 얼마일까요?',
        G.arch10(a, b, c), v, wrongNums(v, [v - 1, v + 1, c], 3, 10, 19), a + ' + ' + b + ' = 10, 10 + ' + c + ' = ' + v + '이에요.', { t: 'expr3', a: a, op1: '+', b: b, op2: '+', c: c });
    }
    if (t === 1) {
      var b1 = rnd(1, 9), c1 = 10 - b1, a1 = rnd(1, 9);
      while (a1 + b1 === 10) a1 = rnd(1, 9);
      var v1 = a1 + 10;
      return numQ('★ <b>' + a1 + ' + ' + b1 + ' + ' + c1 + '</b>에서 뒤의 두 수 ' + b1 + '과 ' + c1 + '을 먼저 더하면 10이에요. ' + a1 + ' + 10은 얼마일까요?',
        G.arch10(a1, b1, c1), v1, wrongNums(v1, [v1 - 1, v1 + 1, a1], 3, 10, 19), b1 + ' + ' + c1 + ' = 10, ' + a1 + ' + 10 = ' + v1 + '이에요.', { t: 'expr3', a: a1, op1: '+', b: b1, op2: '+', c: c1 });
    }
    var x = rnd(1, 9), y = 10 - x, z = rnd(1, 9);
    if (x === y) { x = 3; y = 7; }
    while (y + z === 10 || x + z === 10) z = rnd(1, 9);
    var correct = x + ' + ' + y;
    return txtQ('★ <b>' + x + ' + ' + y + ' + ' + z + '</b>을 계산할 때, 먼저 더해서 10이 되는 두 수를 바르게 묶은 것은 어느 것일까요?', null, correct, [y + ' + ' + z, x + ' + ' + z],
      x + ' + ' + y + ' = 10이므로 ' + x + '과 ' + y + '를 먼저 묶어요. 10 + ' + z + ' = ' + (10 + z) + '이에요.', { t: 'text', v: correct });
  };

  GEN['g12-as1-story'] = function () {
    var t = rnd(0, 2);
    if (t === 0) {
      var a = rnd(1, 9), b = 10 - a, c = rnd(1, 9), v = 10 + c;
      var it = pickOne([['사과', '개'], ['귤', '개'], ['구슬', '개'], ['별', '개']]);
      return numQ('★ ' + it[0] + '가 ' + a + it[1] + ', ' + b + it[1] + ' 있어요. ' + it[0] + ' ' + c + it[1] + '를 더 모으면 모두 몇 ' + it[1] + '일까요?', null, v,
        wrongNums(v, [v - 1, v + 1, c], 3, 10, 19), a + ' + ' + b + ' = 10, 10 + ' + c + ' = ' + v + '이에요.', { t: 'expr3', a: a, op1: '+', b: b, op2: '+', c: c }, it[1]);
    }
    if (t === 1) {
      var s = rnd(5, 10), x = rnd(1, s - 2), y = rnd(1, s - x), v1 = s - x - y;
      var it2 = pickOne([['사탕', '개'], ['딸기', '개'], ['쿠키', '개']]);
      return numQ('★ ' + it2[0] + '가 ' + s + it2[1] + ' 있었어요. ' + x + it2[1] + '를 먹고, ' + y + it2[1] + '를 더 먹었어요. 남은 ' + it2[0] + '는 몇 ' + it2[1] + '일까요?', null, v1,
        wrongNums(v1, [v1 - 1, v1 + 1, v1 + 2], 3, 0, 10), s + ' − ' + x + ' = ' + (s - x) + ', ' + (s - x) + ' − ' + y + ' = ' + v1 + '이에요.', { t: 'expr3', a: s, op1: '-', b: x, op2: '-', c: y }, it2[1]);
    }
    var add = rnd(1, 9), ans = 10 - add;
    return numQ('★ 어떤 수에 ' + add + '을 더했더니 10이 되었어요. 어떤 수는 무엇일까요?', null, ans,
      wrongNums(ans, [ans - 1, ans + 1, 10 + add], 3, 0, 19), ans + ' + ' + add + ' = 10이므로 어떤 수는 ' + ans + '이에요.', { t: 'comp10', a: add });
  };

  /* =====================================================================
     3단원 모양과 시각
     ===================================================================== */
  GEN['g12-sh-clock'] = function () {
    var h = rnd(1, 12), m = pickOne([0, 30]);
    var say = sayClock(h, m);
    var wrongs;
    if (m === 0) {
      wrongs = uniqW(say, [sayClock((h % 12) + 1, 0), sayClock(((h + 10) % 12) + 1, 0), '12시', sayClock(h, 30)], 3);
    } else {
      wrongs = uniqW(say, [sayClock(h, 0), sayClock((h % 12) + 1, 30), '6시 ' + h + '분', sayClock(((h + 10) % 12) + 1, 30)], 3);
    }
    return txtQ('★ 시계가 나타내는 시각은 몇 시 몇 분일까요?', G.clock(h, m), say, wrongs,
      (m === 0 ? '짧은바늘은 ' + h + ', 긴바늘은 12를 가리키므로 ' + say + '예요.' : '긴바늘은 6, 짧은바늘은 ' + h + '과 ' + ((h % 12) + 1) + ' 사이 한가운데이므로 ' + say + '예요.'),
      { t: 'clock', h: h, m: m, ask: 'say' });
  };

  GEN['g12-sh-clockhand'] = function () {
    var t = rnd(0, 3), h = rnd(1, 12), m = pickOne([0, 30]);
    if (t === 0) {
      var num = m === 0 ? '12' : '6';
      return txtQ('★ 시계가 ' + sayClock(h, m) + '일 때 <b>긴바늘</b>이 가리키는 숫자는 몇일까요?', G.clock(h, m), num,
        uniqW(num, [String(h), m === 0 ? '6' : '12', '30'], 3),
        (m === 0 ? '정각일 때 긴바늘은 12를 가리켜요.' : '30분일 때 긴바늘은 6을 가리켜요.'), { t: 'clock', h: h, m: m, ask: 'minuteNum' });
    }
    if (t === 1) {
      var r = afterClock(h, m, 30), ans = sayClock(r.h, r.m), candA = [sayClock(h, m)];
      [60, 90, 150, 180].forEach(function (off) { var q = afterClock(h, m, off); candA.push(sayClock(q.h, q.m)); });
      return txtQ('★ 지금은 ' + sayClock(h, m) + '이에요. <b>30분 후</b>는 몇 시 몇 분일까요?', G.clock(h, m), ans,
        uniqW(ans, candA, 3),
        sayClock(h, m) + '에서 30분이 지나면 ' + ans + '이에요.', { t: 'clock', h: h, m: m, ask: 'after30' });
    }
    if (t === 2) {
      var r1 = afterClock(h, m, 60), ans1 = sayClock(r1.h, r1.m), candB = [sayClock(h, m)];
      [30, 90, 120, 180].forEach(function (off) { var q = afterClock(h, m, off); candB.push(sayClock(q.h, q.m)); });
      return txtQ('★ 지금은 ' + sayClock(h, m) + '이에요. <b>1시간 후</b>는 몇 시 몇 분일까요?', G.clock(h, m), ans1,
        uniqW(ans1, candB, 3),
        sayClock(h, m) + '에서 1시간이 지나면 ' + ans1 + '이에요.', { t: 'clock', h: h, m: m, ask: 'after1h' });
    }
    var nxt = (h % 12) + 1, part = clockVowel(h) ? '와' : '과';
    var correct = h + part + ' ' + nxt + ' 사이 한가운데';
    return txtQ('★ 시계가 ' + sayClock(h, 30) + '일 때 짧은바늘은 어디에 있을까요?', G.clock(h, 30), correct,
      uniqW(correct, [h + ' 위', nxt + ' 위', '12 위'], 3),
      sayClock(h, 30) + '이면 짧은바늘은 ' + h + '과 ' + nxt + ' 사이 한가운데에 있어요.', { t: 'clockBetween', h: h, m: 30 });
  };

  GEN['g12-sh-find'] = function () {
    var shapes = [
      { n: '네모', p: 4, d: '뾰족한 곳이 4개예요' },
      { n: '세모', p: 3, d: '뾰족한 곳이 3개예요' },
      { n: '동그라미', p: 0, d: '뾰족한 곳이 없이 둥글어요' }
    ];
    var s = pickOne(shapes), t = rnd(0, 1);
    if (t === 0) {
      var wrongs = shapes.filter(function (x) { return x.n !== s.n; }).map(function (x) { return x.n; });
      return txtQ('★ 뾰족한 곳이 <b>' + s.p + '개</b>인 평면 모양은 무엇일까요?', null, s.n, wrongs,
        s.n + '는 ' + s.d + '.', { t: 'text', v: s.n });
    }
    var wrongs2 = shapes.filter(function (x) { return x.n !== s.n; }).map(function (x) { return x.d; });
    return txtQ('★ <b>' + s.n + '</b>의 특징을 바르게 말한 것은 어느 것일까요?', null, s.d, wrongs2,
      s.n + '는 ' + s.d + '.', { t: 'text', v: s.d });
  };

  var SCENE_LIST = ['house', 'robot', 'train', 'fish', 'flower', 'rocket'];
  var SHAPE_KO = { rect: '네모', tri: '세모', circle: '동그라미' };

  GEN['g12-sh-count'] = function () {
    var scene = pickOne(SCENE_LIST), sc = G.sceneCounts(scene), t = rnd(0, 1);
    if (t === 0) {
      var shape = pickOne(['rect', 'tri', 'circle']), n = sc[shape];
      return numQ('★ 그림에서 <b>' + SHAPE_KO[shape] + '</b>는 모두 몇 개일까요?', G.scene(scene).html, n,
        wrongNums(n, [n - 1, n + 1, n + 2, n - 2], 3, 0, 12), scene + ' 그림에서 ' + SHAPE_KO[shape] + '는 ' + n + '개예요.', { t: 'shapeCount', scene: scene, shape: shape, n: n }, '개');
    }
    var pair = shuffle(['rect', 'tri', 'circle']).slice(0, 2), sum = sc[pair[0]] + sc[pair[1]];
    return numQ('★ 그림에서 <b>' + SHAPE_KO[pair[0]] + '와 ' + SHAPE_KO[pair[1]] + '</b>는 모두 몇 개일까요?', G.scene(scene).html, sum,
      wrongNums(sum, [sum - 1, sum + 1, sum + 2, Math.abs(sc[pair[0]] - sc[pair[1]])], 3, 0, 14),
      SHAPE_KO[pair[0]] + ' ' + sc[pair[0]] + '개와 ' + SHAPE_KO[pair[1]] + ' ' + sc[pair[1]] + '개를 합하면 ' + sum + '개예요.', { t: 'shapeCount2', scene: scene, shapes: pair, n: sum }, '개');
  };

  GEN['g12-sh-trace'] = function () {
    var solid = pickOne(['box', 'cyl', 'ball']);
    var prompt = solid === 'box' ? '★ 상자 모양을 종이 위에 본뜨면 어떤 모양이 그려질까요?' :
      solid === 'cyl' ? '★ 원기둥 모양의 밑면을 종이 위에 본뜨면 어떤 모양이 그려질까요?' : '★ 공 모양을 종이 위에서 굴리면 어떤 모양이 그려질까요?';
    var correct = solid === 'box' ? '네모' : '동그라미';
    return txtQ(prompt, G.trace(solid, { hideOut: true }), correct, ['네모', '세모', '동그라미'].filter(function (x) { return x !== correct; }),
      solid === 'box' ? '상자 모양을 본뜨면 네모가 그려져요.' : solid === 'cyl' ? '원기둥의 밑면은 동그라미예요.' : '공 모양을 굴리면 동그라미가 그려져요.',
      { t: 'traceOut', solid: solid, out: solid === 'box' ? 'rect' : 'circle' });
  };

  GEN['g12-sh-make'] = function () {
    var scene = pickOne(SCENE_LIST), sc = G.sceneCounts(scene);
    if (Math.random() < 0.5) {
      var pair = shuffle(['rect', 'tri', 'circle']).slice(0, 2), sum = sc[pair[0]] + sc[pair[1]];
      return numQ('★ 그림에서 <b>' + SHAPE_KO[pair[0]] + '와 ' + SHAPE_KO[pair[1]] + '</b>는 모두 몇 개일까요?', G.scene(scene).html, sum,
        wrongNums(sum, [sum - 1, sum + 1, sum + 2, Math.abs(sc[pair[0]] - sc[pair[1]])], 3, 0, 14),
        SHAPE_KO[pair[0]] + ' ' + sc[pair[0]] + '개와 ' + SHAPE_KO[pair[1]] + ' ' + sc[pair[1]] + '개를 합하면 ' + sum + '개예요.', { t: 'shapeCount2', scene: scene, shapes: pair, n: sum }, '개');
    }
    var pairs = [['rect', 'circle'], ['circle', 'tri'], ['rect', 'tri'], ['circle', 'rect'], ['tri', 'circle']];
    var pr = null;
    for (var i = 0; i < pairs.length; i++) { if (sc[pairs[i][0]] > sc[pairs[i][1]]) { pr = pairs[i]; break; } }
    if (!pr) return GEN['g12-sh-count']();
    var a = pr[0], b = pr[1], d = sc[a] - sc[b];
    return numQ('★ 그림에서 <b>' + SHAPE_KO[a] + '</b>는 <b>' + SHAPE_KO[b] + '</b>보다 몇 개 더 많을까요?', G.scene(scene).html, d,
      wrongNums(d, [d - 1, d + 1, d + 2, sc[a] + sc[b]], 3, 0, 12),
      SHAPE_KO[a] + ' ' + sc[a] + '개, ' + SHAPE_KO[b] + ' ' + sc[b] + '개이므로 ' + d + '개 더 많아요.', { t: 'shapeDiff', scene: scene, a: a, b: b, n: d }, '개');
  };

  /* =====================================================================
     4단원 덧셈과 뺄셈(2)
     ===================================================================== */
  GEN['g12-as2-up'] = function () {
    var a = rnd(6, 9), need = 10 - a, rest = rnd(1, 9 - need), b = need + rest, sum = a + b;
    var t = rnd(0, 2);
    if (t === 0) {
      return numQ('★ <b>' + a + ' + ' + b + '</b>를 계산할 때, ' + b + '를 ' + need + '와 몇으로 가를까요?', G.splitAdd(a, b, { maskRest: true }), rest,
        wrongNums(rest, [rest - 1, rest + 1, b, need], 3, 1, 9), a + ' + ' + need + ' = 10이므로 ' + b + '를 ' + need + '와 ' + rest + '로 갈라요.', { t: 'splitRest', a: a, b: b });
    }
    if (t === 1) {
      return numQ('★ <b>' + a + ' + ' + b + '</b>를 계산하면 얼마일까요?', G.splitAdd(a, b), sum,
        wrongNums(sum, [sum - 1, sum + 1, sum - 2, sum + 2], 3, 11, 18), a + ' + ' + need + ' = 10, 10 + ' + rest + ' = ' + sum + '이에요.', { t: 'expr', a: a, op: '+', b: b });
    }
    return numQ('★ <b>' + a + ' + □ = ' + sum + '</b>에서 □ 안에 들어갈 수는 무엇일까요?', null, b,
      wrongNums(b, [b - 1, b + 1, sum + a, rest], 3, 2, 9), sum + ' − ' + a + ' = ' + b + '이므로 □는 ' + b + '이에요.', { t: 'expr', a: sum, op: '-', b: a });
  };

  GEN['g12-as2-down'] = function () {
    var o = rnd(1, 8), a = 10 + o, b = rnd(o + 1, 9), res = a - b, x = 10 - b, diff = b - o;
    var t = rnd(0, 3);
    if (t === 0) {
      return numQ('★ <b>' + a + ' − ' + b + '</b>를 계산할 때, ' + b + '는 ' + o + '와 몇으로 가를 수 있을까요?', G.splitSub(a, b, 'to10', { mask: ['diff', 'res'] }), diff,
        wrongNums(diff, [diff - 1, diff + 1, b, o], 3, 1, 9), a + ' − ' + o + ' = 10, 10 − ' + diff + ' = ' + res + '이에요.', { t: 'splitDiff', a: a, b: b });
    }
    if (t === 1) {
      return numQ('★ <b>' + a + ' − ' + b + '</b>를 계산할 때, ' + a + '에서 몇을 빼면 10이 될까요?', G.splitSub(a, b, 'to10', { mask: ['o', 'diff', 'res'] }), o,
        wrongNums(o, [o - 1, o + 1, b, diff], 3, 1, 9), a + '에서 ' + o + '를 빼면 10이 돼요.', { t: 'to10', a: a });
    }
    if (t === 2) {
      return numQ('★ <b>' + a + ' − ' + b + '</b>를 10에서 빼기로 계산할 때, 10에서 ' + b + '를 빼면 얼마일까요?', G.splitSub(a, b, 'from10', { mask: ['x', 'res'] }), x,
        wrongNums(x, [x - 1, x + 1, res, o], 3, 1, 9), '10 − ' + b + ' = ' + x + ', ' + x + ' + ' + o + ' = ' + res + '이에요.', { t: 'sub10', b: b });
    }
    return numQ('★ <b>' + a + ' − ' + b + '</b>를 계산하면 얼마일까요?', null, res,
      wrongNums(res, [res - 1, res + 1, res - 2, b], 3, 1, 9), a + ' − ' + o + ' = 10, 10 − ' + diff + ' = ' + res + '이에요.', { t: 'expr', a: a, op: '-', b: b });
  };

  GEN['g12-as2-table'] = function () {
    if (Math.random() < 0.5) {
      var n = rnd(4, 5), a0 = rnd(1, 10 - n), h = [], vals = [], r, c;
      for (var i = 0; i < n; i++) h.push(a0 + i);
      for (r = 0; r < n; r++) { var row = []; for (c = 0; c < n; c++) row.push((a0 + r) + (a0 + c)); vals.push(row); }
      var br = rnd(0, n - 1), bc = rnd(0, n - 1), blanks = [[br, bc]], ans = vals[br][bc];
      return numQ('★ 덧셈표에서 빈칸에 알맞은 수는 무엇일까요?', G.numChart({ rows: n, cols: n, headRow: h, headCol: h, vals: vals, blanks: blanks, aria: '덧셈표' }), ans,
        wrongNums(ans, [ans - 1, ans + 1, ans - 2, ans + 2], 3, 2, 20),
        '빈칸은 ' + (a0 + br) + '과 ' + (a0 + bc) + '이 만나는 곳이에요. ' + (a0 + br) + ' + ' + (a0 + bc) + ' = ' + ans + '이에요.',
        { t: 'matrix', rows: n, cols: n, vals: vals, blank: [br, bc] });
    }
    var m = rnd(4, 5), aStart = rnd(9, 12), bStart = rnd(1, 3);
    var hc = [], hr = [], vs = [];
    for (var k = 0; k < m; k++) { hc.push(aStart + k); hr.push(bStart + k); }
    var minV = aStart - (bStart + m - 1);
    if (minV < 0) { bStart = 1; hr = []; for (k = 0; k < m; k++) hr.push(bStart + k); }
    for (r = 0; r < m; r++) { var row2 = []; for (c = 0; c < m; c++) row2.push(hc[r] - hr[c]); vs.push(row2); }
    var br2 = rnd(0, m - 1), bc2 = rnd(0, m - 1), ans2 = vs[br2][bc2];
    return numQ('★ 뺄셈표에서 빈칸에 알맞은 수는 무엇일까요?', G.numChart({ rows: m, cols: m, headRow: hr, headCol: hc, vals: vs, blanks: [[br2, bc2]], aria: '뺄셈표' }), ans2,
      wrongNums(ans2, [ans2 - 1, ans2 + 1, ans2 - 2, ans2 + 2], 3, 0, 20),
      '빈칸은 ' + hc[br2] + '에서 ' + hr[bc2] + '를 빼는 곳이에요. ' + hc[br2] + ' − ' + hr[bc2] + ' = ' + ans2 + '이에요.',
      { t: 'matrix', rows: m, cols: m, vals: vs, blank: [br2, bc2] });
  };

  GEN['g12-as2-same'] = function () {
    var plus = Math.random() < 0.5, op = plus ? '+' : '-', target;
    var used = {}, opts = [];
    function makeExpr(a, b) { return a + ' ' + op + ' ' + b; }
    function val(a, b) { return plus ? a + b : a - b; }
    var ca, cb;
    if (plus) { target = rnd(11, 17); ca = rnd(2, 9); cb = target - ca; if (cb < 1 || cb > 9) { ca = rnd(target - 9, 9); cb = target - ca; } }
    else { target = rnd(4, 9); ca = rnd(target + 2, Math.min(18, target + 9)); cb = ca - target; }
    opts.push(makeExpr(ca, cb)); used[makeExpr(ca, cb)] = 1;
    var guard = 0;
    while (opts.length < 4 && guard < 200) {
      guard++;
      var a, b;
      if (plus) { a = rnd(2, 9); b = rnd(2, 9); if (a + b < 10) continue; }
      else { a = rnd(11, 18); b = rnd(2, 9); }
      var v = val(a, b);
      if (v === target) continue;
      var s = makeExpr(a, b);
      if (used[s]) continue;
      // 다른 오답과 값·문자열이 겹치지 않게
      if (opts.some(function (o) { var p = o.split(' '); return val(parseInt(p[0], 10), parseInt(p[2], 10)) === v; })) continue;
      used[s] = 1; opts.push(s);
    }
    if (opts.length < 4) return GEN['g12-as2-same']();
    opts = shuffle(opts);
    var correct = makeExpr(ca, cb);
    return txtQ('★ 계산 결과가 <b>' + target + '</b>인 ' + (plus ? '덧셈식' : '뺄셈식') + '은 어느 것일까요?', null, correct,
      opts.filter(function (o) { return o !== correct; }),
      correct + ' = ' + target + '이에요.', { t: 'exprPick', op: op, target: target });
  };

  GEN['g12-as2-story'] = function () {
    var it = pickOne([['사과', '개'], ['귤', '개'], ['구슬', '개'], ['사탕', '개'], ['연필', '자루']]);
    if (Math.random() < 0.5) {
      var a = rnd(5, 9), b = rnd(11 - a, 9), sum = a + b;
      return numQ('★ 상자에 ' + it[0] + '가 ' + a + it[1] + ', ' + b + it[1] + ' 있어요. 모두 몇 ' + it[1] + '일까요?', null, sum,
        wrongNums(sum, [sum - 1, sum + 1, sum - 10, Math.abs(a - b)], 3, 11, 18), a + ' + ' + b + ' = ' + sum + '이에요.', { t: 'expr', a: a, op: '+', b: b }, it[1]);
    }
    var o = rnd(1, 8), total = 10 + o, take = rnd(o + 1, 9), left = total - take;
    return numQ('★ ' + it[0] + '가 ' + total + it[1] + ' 있었어요. 그중 ' + take + it[1] + '를 먹었어요. 남은 ' + it[0] + '는 몇 ' + it[1] + '일까요?', null, left,
      wrongNums(left, [left - 1, left + 1, total + take, take], 3, 1, 9), total + ' − ' + take + ' = ' + left + '이에요.', { t: 'expr', a: total, op: '-', b: take }, it[1]);
  };

  /* =====================================================================
     5단원 규칙 찾기
     ===================================================================== */
  var PAT_COLORS = [['#FF8A8A', '빨간 '], ['#5BB8F5', '파란 '], ['#FFD34D', '노란 '], ['#7BD389', '초록 '], ['#C69BF0', '보라 ']];
  function patCells(shapes, count) {
    var out = [], used = {};
    while (out.length < count) {
      var s = pickOne(shapes), c = pickOne(PAT_COLORS), key = s + ':' + c[0];
      if (used[key]) continue;
      used[key] = 1; out.push({ s: s, c: c[0], cname: c[1] });
    }
    return out;
  }
  function genPattern(shapes, cycLen) {
    var pool = patCells(shapes, 8);
    var cyc = pool.slice(0, cycLen), len = rnd(6, 9), blank = rnd(1, len - 2);
    var cells = [], keys = [];
    for (var i = 0; i < len; i++) {
      var cc = cyc[i % cycLen]; keys.push(G.patKey(cc)); cells.push(i === blank ? null : cc);
    }
    var correct = G.patLabel(cyc[blank % cycLen]);
    var wrongs = [], seen = {}; seen[correct] = 1;
    pool.forEach(function (c) { var l = G.patLabel(c); if (!seen[l]) { seen[l] = 1; wrongs.push(l); } });
    wrongs = shuffle(wrongs).slice(0, 3);
    return txtQ('★ 빈칸에 알맞은 모양은 무엇일까요?', G.pattern(cells, { blank: blank }), correct, wrongs,
      G.patLabel(cyc[0]) + '부터 ' + cycLen + '개씩 반복되는 무늬예요. 빈칸은 ' + correct + '예요.',
      { t: 'pattern', keys: keys, cycle: cycLen, blank: blank, label: correct });
  }
  GEN['g12-rule-pattern'] = function () { return genPattern(['circle', 'square', 'triangle'], rnd(1, 1) === 0 ? 2 : 3); };
  GEN['g12-rule-pic'] = function () { return genPattern(['star', 'heart', 'diamond', 'circle', 'triangle'], pickOne([3, 4])); };

  GEN['g12-rule-seq'] = function () {
    if (Math.random() < 0.7) {
      var up = Math.random() < 0.6, step = rnd(2, 5), start, vals = [];
      if (up) { start = rnd(1, 40); if (start + 4 * step > 99) start = 99 - 4 * step; for (var i = 0; i < 5; i++) vals.push(start + i * step); }
      else { start = rnd(4 * step + 2, 99); for (var j = 0; j < 5; j++) vals.push(start - j * step); }
      var blank = rnd(1, 4), expect = vals[blank], arr = vals.slice(); arr[blank] = null;
      return numQ('★ 수의 배열 규칙을 찾고 빈칸에 알맞은 수는 무엇일까요?', NV.strip(arr), expect,
        wrongNums(expect, [expect - 1, expect + 1, expect - step, expect + step], 3, 1, 99),
        vals.join(', ') + ' — ' + step + '씩 ' + (up ? '커져요' : '작아져요') + '. 빈칸은 ' + expect + '이에요.', { t: 'seq', vals: vals, blank: blank });
    }
    var st = rnd(2, 5), a = rnd(5, 70), v = a + st;
    return numQ('★ <b>' + st + '씩 커지는 수의 배열</b>에서 ' + a + ' 다음에 오는 수는 무엇일까요?', null, v,
      wrongNums(v, [a + st + 1, a + st - 1, a + 1, a + st * 2], 3, 1, 99), a + ' + ' + st + ' = ' + v + '이에요.', { t: 'expr', a: a, op: '+', b: st });
  };

  GEN['g12-rule-chart'] = function () {
    var dr = pickOne([1, 2, 3, 5, 10]), dd = pickOne([1, 2, 3, 5, 10]);
    var rows = rnd(3, 4), cols = rnd(4, 5), start = rnd(1, 15);
    if (start + (cols - 1) * dr + (rows - 1) * dd > 99) { dr = 1; dd = 1; start = rnd(1, 15); }
    var vals = [], r, c;
    for (r = 0; r < rows; r++) { var row = []; for (c = 0; c < cols; c++) row.push(start + c * dr + r * dd); vals.push(row); }
    var br = rnd(0, rows - 1), bc = rnd(0, cols - 1), ans = vals[br][bc];
    return numQ('★ 오른쪽으로 ' + dr + '씩, 아래로 ' + dd + '씩 커지는 수 배열표예요. 빈칸에 알맞은 수는 무엇일까요?',
      G.numChart({ rows: rows, cols: cols, vals: vals, blanks: [[br, bc]], aria: '수 배열표' }), ans,
      wrongNums(ans, [ans - 1, ans + 1, ans - dr, ans + dr, ans - dd, ans + dd], 3, 1, 99),
      '빈칸은 ' + rows + '째 줄 ' + (cols) + '칸 규칙으로 구해요. 답은 ' + ans + '이에요.', { t: 'matrix', rows: rows, cols: cols, vals: vals, blank: [br, bc] });
  };

  var REP_SYMS = [
    { ch: '□', shape: 'square' }, { ch: '○', shape: 'circle' }, { ch: '△', shape: 'triangle' }, { ch: '◇', shape: 'diamond' }
  ];
  GEN['g12-rule-rep'] = function () {
    var sy = shuffle(REP_SYMS).slice(0, 2);
    var k1 = rnd(1, 3), k2 = rnd(1, 3);
    if (k1 === k2) k2 = k1 === 1 ? 2 : 1;
    var cyc = [];
    for (var i = 0; i < k1; i++) cyc.push(sy[0]);
    for (var j = 0; j < k2; j++) cyc.push(sy[1]);
    var seq = cyc.concat(cyc), correct = seq.map(function (x) { return x.ch; }).join(' ');
    var alt1 = []; for (var p = 0; p < k2; p++) alt1.push(sy[0]); for (var q = 0; q < k1; q++) alt1.push(sy[1]);
    var wrong1 = alt1.concat(alt1).map(function (x) { return x.ch; }).join(' ');
    var wrong2 = seq.map(function (x, idx) { return idx % 2 === 0 ? sy[0].ch : sy[1].ch; }).join(' ');
    var cells = seq.map(function (x) { return { s: x.shape, c: '#FFD34D' }; });
    var wrongs = uniqW(correct, [wrong1, wrong2], 3);
    if (wrongs.length < 2) return GEN['g12-rule-rep']();
    return txtQ('★ 그림과 같은 규칙을 기호로 바르게 나타낸 것은 어느 것일까요?', G.pattern(cells), correct, wrongs,
      sy[0].ch + ' ' + k1 + '개와 ' + sy[1].ch + ' ' + k2 + '개가 반복돼요.', { t: 'text', v: correct });
  };

  /* =====================================================================
     6단원 덧셈과 뺄셈(3)
     ===================================================================== */
  GEN['g12-as3-add1'] = function () {
    var tens = rnd(1, 9), ones = rnd(1, 8), a = tens * 10 + ones, b = rnd(1, 9 - ones), v = a + b;
    if (Math.random() < 0.6) {
      return numQ('★ 세로셈의 빈 자리 답을 구하세요. <b>' + a + ' + ' + b + '</b>는 얼마일까요?', G.vertical(a, '+', b), v,
        wrongNums(v, [v - 1, v + 1, a + b + 10], 3, 10, 99), '일의 자리 ' + ones + ' + ' + b + ' = ' + (ones + b) + '이므로 답은 ' + v + '이에요.', { t: 'vertical', a: a, op: '+', b: b });
    }
    return numQ('★ <b>' + a + ' + ' + b + '</b>를 계산하면 얼마일까요?', null, v,
      wrongNums(v, [v - 1, v + 1, v - 10], 3, 10, 99), '일의 자리 ' + ones + ' + ' + b + ' = ' + (ones + b) + '이므로 답은 ' + v + '이에요.', { t: 'expr', a: a, op: '+', b: b });
  };

  GEN['g12-as3-sub1'] = function () {
    var tens = rnd(1, 9), ones = rnd(1, 9), a = tens * 10 + ones, b = rnd(1, ones), v = a - b;
    if (Math.random() < 0.6) {
      return numQ('★ 세로셈의 빈 자리 답을 구하세요. <b>' + a + ' − ' + b + '</b>는 얼마일까요?', G.vertical(a, '-', b), v,
        wrongNums(v, [v - 1, v + 1, v - 10], 3, 10, 99), '일의 자리 ' + ones + ' − ' + b + ' = ' + (ones - b) + '이므로 답은 ' + v + '이에요.', { t: 'vertical', a: a, op: '-', b: b });
    }
    return numQ('★ <b>' + a + ' − ' + b + '</b>를 계산하면 얼마일까요?', null, v,
      wrongNums(v, [v - 1, v + 1, v + 10], 3, 10, 99), '일의 자리 ' + ones + ' − ' + b + ' = ' + (ones - b) + '이므로 답은 ' + v + '이에요.', { t: 'expr', a: a, op: '-', b: b });
  };

  GEN['g12-as3-tens'] = function () {
    var t = rnd(0, 2);
    if (t === 0) {
      var t1 = rnd(1, 4), t2 = rnd(1, 9 - t1), a = t1 * 10, b = t2 * 10;
      return numQ('★ <b>' + a + ' + ' + b + '</b>를 계산하면 얼마일까요?', null, a + b,
        wrongNums(a + b, [a + b - 10, a + b + 10, a + b - 20], 3, 10, 90), '10이 ' + t1 + '개와 ' + t2 + '개를 모으면 ' + (t1 + t2) + '개이므로 ' + (a + b) + '이에요.', { t: 'expr', a: a, op: '+', b: b });
    }
    if (t === 1) {
      var u1 = rnd(2, 9), u2 = rnd(1, u1 - 1), x = u1 * 10, y = u2 * 10;
      return numQ('★ <b>' + x + ' − ' + y + '</b>를 계산하면 얼마일까요?', null, x - y,
        wrongNums(x - y, [x - y - 10, x - y + 10, x - y + 20], 3, 10, 90), '10이 ' + u1 + '개에서 ' + u2 + '개를 빼면 ' + (u1 - u2) + '개이므로 ' + (x - y) + '이에요.', { t: 'expr', a: x, op: '-', b: y });
    }
    var w1 = rnd(1, 4), w2 = rnd(1, 9 - w1);
    return numQ('★ 10이 ' + w1 + '개와 10이 ' + w2 + '개를 모으면 얼마일까요?', null, (w1 + w2) * 10,
      wrongNums((w1 + w2) * 10, [(w1 + w2) * 10 - 10, (w1 + w2) * 10 + 10, w1 + w2], 3, 10, 90),
      '10이 ' + w1 + '개는 ' + (w1 * 10) + ', 10이 ' + w2 + '개는 ' + (w2 * 10) + '이므로 ' + ((w1 + w2) * 10) + '이에요.', { t: 'expr', a: w1 * 10, op: '+', b: w2 * 10 });
  };

  GEN['g12-as3-add2'] = function () {
    var t1 = rnd(1, 4), t2 = rnd(1, 9 - t1), o1 = rnd(1, 8), o2 = rnd(1, 9 - o1);
    var a = t1 * 10 + o1, b = t2 * 10 + o2, v = a + b;
    if (Math.random() < 0.6) {
      return numQ('★ 세로셈의 빈 자리 답을 구하세요. <b>' + a + ' + ' + b + '</b>는 얼마일까요?', G.vertical(a, '+', b), v,
        wrongNums(v, [v - 1, v + 1, v - 10], 3, 20, 99), '일의 자리 ' + o1 + ' + ' + o2 + ' = ' + (o1 + o2) + ', 십의 자리 ' + t1 + ' + ' + t2 + ' = ' + (t1 + t2) + '이므로 답은 ' + v + '이에요.', { t: 'vertical', a: a, op: '+', b: b });
    }
    return numQ('★ <b>' + a + ' + ' + b + '</b>를 계산하면 얼마일까요?', null, v,
      wrongNums(v, [v - 1, v + 1, v - 10], 3, 20, 99), '일의 자리 ' + o1 + ' + ' + o2 + ' = ' + (o1 + o2) + ', 십의 자리 ' + t1 + ' + ' + t2 + ' = ' + (t1 + t2) + '이므로 답은 ' + v + '이에요.', { t: 'expr', a: a, op: '+', b: b });
  };

  GEN['g12-as3-sub2'] = function () {
    var t1 = rnd(2, 9), t2 = rnd(1, t1 - 1), o1 = rnd(1, 9), o2 = rnd(0, o1);
    var a = t1 * 10 + o1, b = t2 * 10 + o2, v = a - b;
    if (Math.random() < 0.6) {
      return numQ('★ 세로셈의 빈 자리 답을 구하세요. <b>' + a + ' − ' + b + '</b>는 얼마일까요?', G.vertical(a, '-', b), v,
        wrongNums(v, [v - 1, v + 1, v - 10], 3, 10, 89), '일의 자리 ' + o1 + ' − ' + o2 + ' = ' + (o1 - o2) + ', 십의 자리 ' + t1 + ' − ' + t2 + ' = ' + (t1 - t2) + '이므로 답은 ' + v + '이에요.', { t: 'vertical', a: a, op: '-', b: b });
    }
    return numQ('★ <b>' + a + ' − ' + b + '</b>를 계산하면 얼마일까요?', null, v,
      wrongNums(v, [v - 1, v + 1, v + 10], 3, 10, 89), '일의 자리 ' + o1 + ' − ' + o2 + ' = ' + (o1 - o2) + ', 십의 자리 ' + t1 + ' − ' + t2 + ' = ' + (t1 - t2) + '이므로 답은 ' + v + '이에요.', { t: 'expr', a: a, op: '-', b: b });
  };

  GEN['g12-as3-story'] = function () {
    var s = rnd(24, 59);
    var onesS = s % 10, tensS = Math.floor(s / 10);
    var bt = rnd(1, Math.min(3, 9 - tensS)), bo = rnd(1, Math.min(5, 9 - onesS));
    var b = bt * 10 + bo, s1 = s + b, c, v, op2;
    var canSub = onesS + bo >= 1 && (s1 % 10) >= 1;
    if (canSub && Math.random() < 0.5) {
      c = rnd(1, s1 % 10);            /* 받아내림 없이 빼기 */
      v = s1 - c; op2 = '-';
    } else {
      var co = rnd(1, 9 - (s1 % 10)), ct = rnd(1, 9 - Math.floor(s1 / 10));
      c = ct * 10 + co;               /* 받아올림 없이 더하기 */
      v = s1 + c; op2 = '+';
    }
    if (op2 === '-') {
      if (Math.random() < 0.5) {
        return numQ('★ 버스에 ' + s + '명이 타고 있었어요. 정류장에서 ' + b + '명이 더 타고, 다음 정류장에서 ' + c + '명이 내렸어요. 버스에 있는 사람은 모두 몇 명일까요?', null, v,
          wrongNums(v, [v - 1, v + 1, v + 10, v - 10], 3, 1, 99), s + ' + ' + b + ' = ' + s1 + ', ' + s1 + ' − ' + c + ' = ' + v + '이에요.',
          { t: 'expr3', a: s, op1: '+', b: b, op2: '-', c: c }, '명');
      }
      return numQ('★ 도서관에 책이 ' + s + '권 있었어요. ' + b + '권이 더 들어오고, ' + c + '권을 빌려갔어요. 지금 도서관에 있는 책은 몇 권일까요?', null, v,
        wrongNums(v, [v - 1, v + 1, v + 10, v - 10], 3, 1, 99), s + ' + ' + b + ' = ' + s1 + ', ' + s1 + ' − ' + c + ' = ' + v + '이에요.',
        { t: 'expr3', a: s, op1: '+', b: b, op2: '-', c: c }, '권');
    }
    return numQ('★ 가게에 빵이 ' + s + '개 있었어요. ' + b + '개가 더 들어오고, ' + c + '개를 더 만들었어요. 지금 가게에 있는 빵은 모두 몇 개일까요?', null, v,
      wrongNums(v, [v - 1, v + 1, v + 10, v - 10], 3, 1, 99), s + ' + ' + b + ' = ' + s1 + ', ' + s1 + ' + ' + c + ' = ' + v + '이에요.',
      { t: 'expr3', a: s, op1: '+', b: b, op2: '+', c: c }, '개');
  };

  /* =====================================================================
     MS_SKILLS · MS_DRILL.GEN 에 합치기 (ms-drill.js 의 같은 객체 참조)
     ===================================================================== */
  if (global.MS_SKILLS) {
    for (var k in SK) { if (Object.prototype.hasOwnProperty.call(SK, k)) global.MS_SKILLS[k] = SK[k]; }
  } else {
    global.MS_SKILLS = SK;
  }
  if (global.MS_DRILL && global.MS_DRILL.GEN) {
    for (var g in GEN) { if (Object.prototype.hasOwnProperty.call(GEN, g)) global.MS_DRILL.GEN[g] = GEN[g]; }
    if (!global.MS_DRILL.skills) global.MS_DRILL.skills = global.MS_SKILLS;
  }
  global.MS_DRILL_G12 = { skills: SK, GEN: GEN };
})(typeof window !== 'undefined' ? window : globalThis);
