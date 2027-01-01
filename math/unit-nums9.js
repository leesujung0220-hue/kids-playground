/* =====================================================================
   수학 놀이터 — 단원 데이터 모듈: 1-1 · 1단원 「9까지의 수」
   4단계 흐름: 개념 익히기 → 기본기 다지기 → 응용력 기르기 → 단원 평가(Lv1·Lv2)
   모든 문제·그림은 2022 개정 초등 1-1 교육과정 흐름으로 새로 설계했습니다.
   각 문항의 chk 는 수학 정합성 자동 검증 스크립트가 정답을 다시 계산할 때 씁니다.
   ===================================================================== */
(function () {
  'use strict';
  var registry = (window.MS_UNITS = window.MS_UNITS || []);
  var A = window.MS_ART;
  var NV = A.NV;

  /* ---------- 보기 만들기 헬퍼 ---------- */
  /* correct(정답 보기) + wrongs(오답 보기)를 pos 자리에 정답이 오도록 배치 */
  function mk(correct, wrongs, pos) {
    var q = wrongs.slice(), out = [], n = q.length + 1;
    for (var i = 0; i < n; i++) out.push({ name: i === pos ? correct : q.shift() });
    return { opts: out, ans: pos };
  }
  /* 수 보기: correct + wrongs (숫자 배열) → '3개' 같은 문자열 */
  function mkNum(correct, wrongs, pos, suffix) {
    var suf = suffix === undefined ? '개' : suffix;
    return mk(String(correct) + suf, wrongs.map(function (v) { return String(v) + suf; }), pos);
  }
  /* 모두 고르기: pool 중 pred를 만족하는 수가 정답 */
  function multiPool(pool, pred, suffix) {
    var suf = suffix === undefined ? '' : suffix;
    var opts = pool.map(function (v) { return { name: String(v) + suf }; });
    var ans = [];
    pool.forEach(function (v, i) { if (pred(v)) ans.push(i); });
    return { opts: opts, ans: ans };
  }
  /* 그룹 개수 그림 + 보기 라벨 */
  function grp(labels, ns, item) {
    return NV.countGroups(labels.map(function (l, i) { return { label: l, n: ns[i], item: item }; }));
  }
  function strip(nums) { return NV.strip(nums); }
  function line(o) { return NV.numberLine(o); }

  /* ---------- 개념 카드 ---------- */
  function numRow(n, word, item) {
    return '<div class="nv-nrow"><b>' + n + '</b><span class="nw">' + word + '</span><div class="nv-nrow-art">' + NV.countSvg(item, n) + '</div></div>';
  }
  function concept1() {
    var rows = [[1, '하나'], [2, '둘'], [3, '셋'], [4, '넷'], [5, '다섯']], items = ['apple', 'apple', 'berry', 'berry', 'apple'];
    var h = '<div class="concept-intro">물건을 <b>하나씩 짚으며</b> 세어 보고, 그 수를 <em>하나, 둘, 셋, 넷, 다섯</em>이라고 읽어요. 마지막으로 센 수가 <b>모두 몇 개</b>인지 나타내는 수예요.</div>';
    h += '<div class="nv-nlist">';
    rows.forEach(function (r, i) { h += numRow(r[0], r[1], items[i]); });
    h += '</div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 셀 때는 빠뜨리거나 두 번 세지 않도록 <u>손가락으로 하나씩 짚으며</u> 세요.</div>';
    return h;
  }
  function concept2() {
    var rows = [[6, '여섯'], [7, '일곱'], [8, '여덟'], [9, '아홉']], items = ['marble', 'chick', 'fish', 'star'];
    var h = '<div class="concept-intro">6부터 9까지의 수도 하나씩 짚으며 세요. <em>여섯, 일곱, 여덟, 아홉</em>이라고 읽어요.</div>';
    h += '<div class="nv-nlist">';
    rows.forEach(function (r, i) { h += numRow(r[0], r[1], items[i]); });
    h += '</div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 5개에 1개를 더 넣으면 6개, 또 1개를 더 넣으면 7개가 돼요.</div>';
    return h;
  }
  function concept3() {
    var h = '<div class="concept-intro">수를 <b>차례대로</b> 늘어놓으면 1부터 9까지 1씩 커져요. 이 순서를 <em>수의 순서</em>라고 해요.</div>';
    h += NV.numberLine({ min: 0, max: 9, marks: [{ v: 1, label: '1', fill: '#B5540B' }, { v: 9, label: '9', fill: '#0E7A71' }] });
    h += '<div class="table-wrap"><table class="flat-table"><thead><tr><th>앞의 수</th><th>1만큼 큰 수</th><th>뒤의 수</th></tr></thead><tbody>' +
      '<tr><td><b>1</b></td><td><b>2</b></td><td><b>3</b></td></tr>' +
      '<tr><td><b>4</b></td><td><b>5</b></td><td><b>6</b></td></tr>' +
      '<tr><td><b>7</b></td><td><b>8</b></td><td><b>9</b></td></tr></tbody></table></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 1, 2, 3, 4, 5, 6, 7, 8, 9처럼 <u>1씩 커지는 순서</u>가 수의 순서예요. 거꾸로 세면 9, 8, 7, … 1이 돼요.</div>';
    return h;
  }
  function concept4() {
    var h = '<div class="concept-intro"><b>1만큼 큰 수</b>는 오른쪽으로 한 칸 간 수이고, <b>1만큼 작은 수</b>는 왼쪽으로 한 칸 간 수예요.</div>';
    h += NV.numberLine({ min: 0, max: 9, hops: [{ a: 4, b: 5, label: '+1' }] });
    h += NV.numberLine({ min: 0, max: 9, hops: [{ a: 4, b: 3, label: '-1', color: '#0E7A71' }] });
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 4보다 1만큼 큰 수는 <u>5</u>, 4보다 1만큼 작은 수는 <u>3</u>이에요.</div>';
    return h;
  }
  function concept5() {
    var h = '<div class="concept-intro">아무것도 없을 때는 <em>0</em>이라고 써요. 0은 <b>1보다 1만큼 작은 수</b>예요.</div>';
    h += '<div class="trio">' +
      '<div class="trio-item">' + NV.countSvg('apple', 0) + '<span>0개 (아무것도 없어요)</span></div>' +
      '<div class="trio-item">' + NV.countSvg('apple', 1) + '<span>1개</span></div>' +
      '<div class="trio-item">' + NV.countSvg('apple', 2) + '<span>2개</span></div>' +
      '</div>';
    h += NV.numberLine({ min: 0, max: 9, marks: [{ v: 0, label: '0', fill: '#B5540B' }] });
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 아무것도 없는 것은 <u>0</u>, 하나 있는 것은 <u>1</u>이에요. 0도 수예요.</div>';
    return h;
  }
  function concept6() {
    var h = '<div class="concept-intro">두 수의 크기를 비교할 때는 <b>더 많은 쪽</b>이 큰 수예요. 같으면 <b>같다</b>고 해요.</div>';
    h += '<div class="visual-scene">' + NV.countGroups([{ label: '가', n: 4, item: 'apple' }, { label: '나', n: 6, item: 'apple' }]) + '</div>';
    h += '<div class="table-wrap"><table class="flat-table"><thead><tr><th>기호</th><th>읽기</th><th>뜻</th></tr></thead><tbody>' +
      '<tr><td><b>4 &lt; 6</b></td><td><b>4는 6보다 작다</b></td><td>4가 6보다 적어요</td></tr>' +
      '<tr><td><b>6 &gt; 4</b></td><td><b>6은 4보다 크다</b></td><td>6이 4보다 많아요</td></tr>' +
      '<tr><td><b>5 = 5</b></td><td><b>5와 5는 같다</b></td><td>두 수가 똑같아요</td></tr></tbody></table></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 입이 <u>더 큰 수</u> 쪽으로 벌어져요. 6 &gt; 4 에서 입이 6을 향하고 있어요.</div>';
    return h;
  }

  /* ---------- 수의 순서 규칙 미로 (수 칸) ---------- */
  /* 숫자 칸 미로: 출발(1) → 1씩 커지는 수 → 도착. 길은 하나뿐입니다. */
  var MAZE_NUM = (function () {
    var raw = [
      [6, 7, 8, 'G', 2],
      [5, 4, 9, 7, 3],
      [6, 3, 3, 8, 7],
      ['S', 2, 1, 2, 9]
    ];
    var cells = [];
    raw.forEach(function (row, r) {
      row.forEach(function (v, c) {
        if (v === 'S') cells.push({ c: c, r: r, s: 'start' });
        else if (v === 'G') cells.push({ c: c, r: r, s: 'goal' });
        else cells.push({ c: c, r: r, s: 'num', v: v });
      });
    });
    return {
      cols: 5, rows: 4, rule: 'num',
      solution: [[0, 3], [1, 3], [1, 2], [1, 1], [0, 1], [0, 0], [1, 0], [2, 0], [3, 0]],
      cells: cells
    };
  })();
  function mazeVisual(maze) {
    var rule = '<div class="rule-row"><span class="rule-label">길 규칙</span>' +
      '<div class="rule-chip"><span>1</span></div><span class="seq-arrow" aria-hidden="true">→</span>' +
      '<div class="rule-chip"><span>2</span></div><span class="seq-arrow" aria-hidden="true">→</span>' +
      '<div class="rule-chip"><span>3</span></div><span class="rule-again">… 1씩 커지는 수</span></div>';
    return '<div class="maze-wrap">' + rule + A.maze(maze) + '</div>';
  }
  function bubble(bg, hair, who, text) {
    var face = '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35" fill="' + bg + '" class="ln"/>' +
      '<path d="M11 40 C13 16 67 16 69 40 C60 29 47 26 40 26 C33 26 20 29 11 40 Z" fill="' + hair + '"/>' +
      '<circle cx="29" cy="43" r="3.4" fill="#2B2622"/><circle cx="51" cy="43" r="3.4" fill="#2B2622"/>' +
      '<path d="M31 54 Q40 61 49 54" stroke="#2B2622" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
    return '<div class="bubble-wrap"><div class="bubble-face">' + face + '</div>' +
      '<div class="bubble"><b>' + who + '</b><p>' + text + '</p></div></div>';
  }

  /* =====================================================================
     문제 목록 (52문항)
     ===================================================================== */
  var Q = [
    /* ================= 1단계 · 개념 확인 (6소단원 × 3 = 18) ================= */
    {
      id: 'c1-1', subunit: 'n1-1', kind: 'choice', st: 'n9-count',
      prompt: '사과는 모두 몇 개일까요?',
      visual: function () { return NV.count('apple', 3); },
      opts: mkNum(3, [2, 4, 5], 2).opts, ans: 2,
      explain: '하나, 둘, 셋 — 사과는 모두 3개예요.',
      chk: { t: 'count', item: 'apple', n: 3 }
    },
    {
      id: 'c1-2', subunit: 'n1-1', kind: 'choice', st: 'n9-count',
      prompt: '병아리는 모두 몇 마리일까요?',
      visual: function () { return NV.count('chick', 5); },
      opts: mkNum(5, [3, 4, 6], 1, '마리').opts, ans: 1,
      explain: '하나, 둘, 셋, 넷, 다섯 — 병아리는 모두 5마리예요.',
      chk: { t: 'count', item: 'chick', n: 5 }
    },
    {
      id: 'c1-3', subunit: 'n1-1', kind: 'choice', st: 'n9-read',
      prompt: '이 수를 바르게 읽은 것은 어느 것일까요?',
      visual: function () { return NV.numCards([4]); },
      opts: mk('넷', ['하나', '둘', '다섯'], 1).opts, ans: 1,
      explain: '4는 "넷"이라고 읽어요.',
      chk: { t: 'text', v: '넷' }
    },
    {
      id: 'c2-1', subunit: 'n1-2', kind: 'choice', st: 'n9-count',
      prompt: '딸기는 모두 몇 개일까요?',
      visual: function () { return NV.count('berry', 7); },
      opts: mkNum(7, [5, 6, 8], 1).opts, ans: 1,
      explain: '하나씩 짚으며 세면 딸기는 모두 7개예요.',
      chk: { t: 'count', item: 'berry', n: 7 }
    },
    {
      id: 'c2-2', subunit: 'n1-2', kind: 'choice', st: 'n9-count',
      prompt: '물고기는 모두 몇 마리일까요?',
      visual: function () { return NV.count('fish', 9); },
      opts: mkNum(9, [7, 8, 10], 0, '마리').opts, ans: 0,
      explain: '하나씩 짚으며 세면 물고기는 모두 9마리예요.',
      chk: { t: 'count', item: 'fish', n: 9 }
    },
    {
      id: 'c2-3', subunit: 'n1-2', kind: 'choice', st: 'n9-read',
      prompt: '이 수를 바르게 읽은 것은 어느 것일까요?',
      visual: function () { return NV.numCards([8]); },
      opts: mk('여덟', ['여섯', '일곱', '아홉'], 2).opts, ans: 2,
      explain: '8은 "여덟"이라고 읽어요.',
      chk: { t: 'text', v: '여덟' }
    },
    {
      id: 'c3-1', subunit: 'n1-3', kind: 'choice', st: 'n9-order',
      prompt: '수 배열의 빈칸에 알맞은 수는 무엇일까요?',
      visual: function () { return strip([1, 2, null, 4, 5]); },
      opts: mkNum(3, [2, 4, 6], 1, '').opts, ans: 1,
      explain: '1, 2, 3, 4, 5 — 2 다음에 오는 수는 3이에요.',
      chk: { t: 'stripNext' }
    },
    {
      id: 'c3-2', subunit: 'n1-3', kind: 'choice', st: 'n9-order',
      prompt: '수 배열의 빈칸에 알맞은 수는 무엇일까요?',
      visual: function () { return strip([4, 5, 6, null, 8]); },
      opts: mkNum(7, [6, 8, 9], 0, '').opts, ans: 0,
      explain: '4, 5, 6, 7, 8 — 6 다음에 오는 수는 7이에요.',
      chk: { t: 'stripNext' }
    },
    {
      id: 'c3-3', subunit: 'n1-3', kind: 'choice', st: 'n9-order',
      prompt: '7 바로 다음에 오는 수는 무엇일까요?',
      visual: function () { return line({ min: 0, max: 9, marks: [{ v: 7, label: '7', fill: '#B5540B' }] }); },
      opts: mkNum(8, [6, 9, 5], 2, '').opts, ans: 2,
      explain: '7 다음에 오는 수는 7보다 1만큼 큰 수, 8이에요.',
      chk: { t: 'expr', a: 7, op: '+', b: 1 }
    },
    {
      id: 'c4-1', subunit: 'n1-4', kind: 'choice', st: 'n9-pm1',
      prompt: '5보다 1만큼 큰 수는 무엇일까요?',
      visual: function () { return line({ min: 0, max: 9, hops: [{ a: 5, b: 6, label: '+1' }] }); },
      opts: mkNum(6, [4, 5, 7], 1, '').opts, ans: 1,
      explain: '5보다 1만큼 큰 수는 오른쪽으로 한 칸 간 6이에요.',
      chk: { t: 'expr', a: 5, op: '+', b: 1 }
    },
    {
      id: 'c4-2', subunit: 'n1-4', kind: 'choice', st: 'n9-pm1',
      prompt: '8보다 1만큼 작은 수는 무엇일까요?',
      visual: function () { return line({ min: 0, max: 9, hops: [{ a: 8, b: 7, label: '-1', color: '#0E7A71' }] }); },
      opts: mkNum(7, [6, 8, 9], 2, '').opts, ans: 2,
      explain: '8보다 1만큼 작은 수는 왼쪽으로 한 칸 간 7이에요.',
      chk: { t: 'expr', a: 8, op: '-', b: 1 }
    },
    {
      id: 'c4-3', subunit: 'n1-4', kind: 'choice', st: 'n9-pm1',
      prompt: '4보다 1만큼 큰 수는 무엇일까요?',
      visual: function () { return line({ min: 0, max: 9, marks: [{ v: 4, label: '4', fill: '#B5540B' }] }); },
      opts: mkNum(5, [3, 4, 6], 0, '').opts, ans: 0,
      explain: '4보다 1만큼 큰 수는 5예요.',
      chk: { t: 'expr', a: 4, op: '+', b: 1 }
    },
    {
      id: 'c5-1', subunit: 'n1-5', kind: 'choice', st: 'n9-zero',
      prompt: '바구니에 병아리가 한 마리도 없어요. 병아리의 수를 숫자로 어떻게 쓸까요?',
      visual: function () { return NV.count('chick', 0); },
      opts: mkNum(0, [1, 2, 3], 1, '마리').opts, ans: 1,
      explain: '아무것도 없을 때는 0이라고 써요. 답은 0마리예요.',
      chk: { t: 'num', v: 0 }
    },
    {
      id: 'c5-2', subunit: 'n1-5', kind: 'choice', st: 'n9-zero',
      prompt: '수직선에서 가장 왼쪽에 있는 수는 무엇일까요?',
      visual: function () { return line({ min: 0, max: 9, marks: [{ v: 0, label: '?', fill: '#B5540B' }], hide: [0] }); },
      opts: mkNum(0, [1, 2, 9], 2, '').opts, ans: 2,
      explain: '수직선의 가장 왼쪽, 1보다 1만큼 작은 수는 0이에요.',
      chk: { t: 'lineMin' }
    },
    {
      id: 'c5-3', subunit: 'n1-5', kind: 'choice', st: 'n9-pm1',
      prompt: '1보다 1만큼 작은 수는 무엇일까요?',
      visual: function () { return line({ min: 0, max: 9, hops: [{ a: 1, b: 0, label: '-1', color: '#0E7A71' }] }); },
      opts: mkNum(0, [1, 2, 3], 0, '').opts, ans: 0,
      explain: '1보다 1만큼 작은 수는 0이에요.',
      chk: { t: 'expr', a: 1, op: '-', b: 1 }
    },
    {
      id: 'c6-1', subunit: 'n1-6', kind: 'choice', st: 'n9-cmp',
      prompt: '사과가 더 많은 쪽은 어느 것일까요?',
      visual: function () { return grp(['가', '나'], [4, 6], 'apple'); },
      opts: mk('나', ['가'], 1).opts, ans: 1,
      explain: '가에는 4개, 나에는 6개예요. 6 > 4 이므로 나가 더 많아요.',
      chk: { t: 'arg', ns: [4, 6], labels: ['가', '나'], pick: 'max' }
    },
    {
      id: 'c6-2', subunit: 'n1-6', kind: 'choice', st: 'n9-cmp',
      prompt: '<b>5 &gt; 3</b> 이 뜻하는 것은 무엇일까요?',
      opts: mk('5는 3보다 크다', ['5는 3보다 작다', '5와 3은 같다', '5에서 3을 뺀다'], 2).opts, ans: 2,
      explain: '기호의 입이 벌어진 쪽이 큰 수예요. 5 > 3 은 5가 3보다 크다는 뜻이에요.',
      chk: { t: 'text', v: '5는 3보다 크다' }
    },
    {
      id: 'c6-3', subunit: 'n1-6', kind: 'choice', st: 'n9-cmp',
      prompt: '두 수의 크기를 <b>바르게</b> 비교한 것은 어느 것일까요?',
      opts: mk('5 > 3', ['6 > 8', '9 < 7', '2 > 4'], 0).opts, ans: 0,
      explain: '5 > 3만 바른 비교예요. 6 < 8, 9 > 7, 2 < 4가 맞아요.',
      chk: { t: 'cmpSign', exprs: [[5, '>', 3], [6, '>', 8], [9, '<', 7], [2, '>', 4]] }
    },

    /* ================= 2단계 · 기본기 다지기 (3소단원 × 4 = 12) ================= */
    {
      id: 'b1-1', subunit: 'n2-1', kind: 'choice', st: 'n9-count',
      prompt: '별은 모두 몇 개일까요?',
      visual: function () { return NV.count('star', 6); },
      opts: mkNum(6, [5, 7, 8], 0).opts, ans: 0,
      explain: '하나씩 짚으며 세면 별은 모두 6개예요.',
      chk: { t: 'count', item: 'star', n: 6 }
    },
    {
      id: 'b1-2', subunit: 'n2-1', kind: 'choice', st: 'n9-count',
      prompt: '병아리가 <b>3마리</b>인 곳은 어디일까요?',
      visual: function () { return grp(['가', '나', '다'], [2, 5, 3], 'chick'); },
      opts: mk('다', ['가', '나'], 1).opts, ans: 1,
      explain: '가: 2마리, 나: 5마리, 다: 3마리 — 병아리가 3마리인 곳은 다예요.',
      chk: { t: 'argEq', ns: [2, 5, 3], v: 3, labels: ['가', '나', '다'] }
    },
    {
      id: 'b1-3', subunit: 'n2-1', kind: 'choice', st: 'n9-order',
      prompt: '수 배열의 빈칸에 알맞은 수는 무엇일까요?',
      visual: function () { return strip([null, 2, 3, 4, 5]); },
      opts: mkNum(1, [0, 2, 6], 2, '').opts, ans: 2,
      explain: '2보다 1만큼 작은 수가 빈칸에 들어가요. 답은 1이에요.',
      chk: { t: 'stripNext' }
    },
    {
      id: 'b1-4', subunit: 'n2-1', kind: 'choice', st: 'n9-count',
      prompt: '사과는 모두 몇 개일까요?',
      visual: function () { return NV.count('apple', 8); },
      opts: mkNum(8, [6, 7, 9], 1).opts, ans: 1,
      explain: '하나씩 짚으며 세면 사과는 모두 8개예요.',
      chk: { t: 'count', item: 'apple', n: 8 }
    },
    {
      id: 'b2-1', subunit: 'n2-2', kind: 'multi', st: 'n9-multi',
      prompt: '<b>5보다 큰 수</b>를 모두 고르세요.',
      opts: multiPool([3, 4, 6, 8, 9], function (v) { return v > 5; }).opts,
      ans: multiPool([3, 4, 6, 8, 9], function (v) { return v > 5; }).ans,
      explain: '5보다 큰 수는 6, 8, 9예요. 3과 4는 5보다 작아요.',
      chk: { t: 'pred', pred: 'gt', x: 5, pool: [3, 4, 6, 8, 9] }
    },
    {
      id: 'b2-2', subunit: 'n2-2', kind: 'multi', st: 'n9-multi',
      prompt: '<b>7보다 작은 수</b>를 모두 고르세요.',
      opts: multiPool([2, 6, 7, 8, 9], function (v) { return v < 7; }).opts,
      ans: multiPool([2, 6, 7, 8, 9], function (v) { return v < 7; }).ans,
      explain: '7보다 작은 수는 2와 6이에요. 7은 7보다 작지 않아요.',
      chk: { t: 'pred', pred: 'lt', x: 7, pool: [2, 6, 7, 8, 9] }
    },
    {
      id: 'b2-3', subunit: 'n2-2', kind: 'multi', st: 'n9-app',
      prompt: '사과가 <b>6개보다 많은</b> 곳을 모두 고르세요.',
      visual: function () { return grp(['가', '나', '다'], [6, 4, 7], 'apple'); },
      opts: [{ name: '가' }, { name: '나' }, { name: '다' }], ans: [2],
      explain: '가: 6개, 나: 4개, 다: 7개 — 6개보다 많은 곳은 다예요.',
      chk: { t: 'predLabels', ns: [6, 4, 7], labels: ['가', '나', '다'], pred: 'gt', x: 6 }
    },
    {
      id: 'b2-4', subunit: 'n2-2', kind: 'multi', st: 'n9-multi',
      prompt: '<b>8보다 작은 수</b>를 모두 고르세요.',
      opts: multiPool([5, 6, 7, 9, 0], function (v) { return v < 8; }).opts,
      ans: multiPool([5, 6, 7, 9, 0], function (v) { return v < 8; }).ans,
      explain: '8보다 작은 수는 5, 6, 7, 0이에요. 9는 8보다 커요.',
      chk: { t: 'pred', pred: 'lt', x: 8, pool: [5, 6, 7, 9, 0] }
    },
    {
      id: 'b3-1', subunit: 'n2-3', kind: 'match', st: 'n9-read',
      prompt: '수와 바르게 읽은 말을 이어 보세요.',
      match: {
        left: [{ text: '3' }, { text: '5' }, { text: '7' }],
        right: [{ text: '다섯' }, { text: '일곱' }, { text: '셋' }],
        ans: { 0: 2, 1: 0, 2: 1 }
      },
      explain: '3은 셋, 5는 다섯, 7은 일곱이라고 읽어요.',
      chk: { t: 'matchWords', pairs: [['3', '셋'], ['5', '다섯'], ['7', '일곱']] }
    },
    {
      id: 'b3-2', subunit: 'n2-3', kind: 'match', st: 'n9-read',
      prompt: '수와 바르게 읽은 말을 이어 보세요.',
      match: {
        left: [{ text: '4' }, { text: '6' }, { text: '8' }],
        right: [{ text: '여덟' }, { text: '넷' }, { text: '여섯' }],
        ans: { 0: 1, 1: 2, 2: 0 }
      },
      explain: '4는 넷, 6은 여섯, 8은 여덟이라고 읽어요.',
      chk: { t: 'matchWords', pairs: [['4', '넷'], ['6', '여섯'], ['8', '여덟']] }
    },
    {
      id: 'b3-3', subunit: 'n2-3', kind: 'steps', st: 'n9-count',
      prompt: '<b>서술형</b> · 두 접시에 담긴 사과를 살펴보고 물음에 답하세요.',
      visual: function () { return grp(['가', '나'], [5, 3], 'apple'); },
      steps: [
        { q: '① 가 접시에는 사과가 몇 개 있을까요?', opts: ['3개', '4개', '5개'], ans: 2 },
        { q: '② 나 접시에는 사과가 몇 개 있을까요?', opts: ['2개', '3개', '4개'], ans: 1 },
        { q: '③ 사과가 더 많은 접시는 어느 것일까요?', opts: ['가', '나'], ans: 0 }
      ],
      explain: '가: 5개, 나: 3개예요. 5 > 3 이므로 사과가 더 많은 접시는 가예요.',
      chk: { t: 'steps', steps: [{ t: 'grp', i: 0 }, { t: 'grp', i: 1 }, { t: 'text', v: '가' }] }
    },
    {
      id: 'b3-4', subunit: 'n2-3', kind: 'steps', st: 'n9-order',
      prompt: '<b>서술형</b> · 수 배열을 보고 빈칸에 알맞은 수를 차례로 구하세요.',
      visual: function () { return strip([1, 2, null, 4, null, 6]); },
      steps: [
        { q: '① 첫 번째 빈칸에 알맞은 수는?', opts: ['2', '3', '5'], ans: 1 },
        { q: '② 두 번째 빈칸에 알맞은 수는?', opts: ['3', '5', '6'], ans: 1 },
        { q: '③ 6 다음에 오는 수는?', opts: ['5', '7', '8'], ans: 1 }
      ],
      explain: '수 배열은 1씩 커져요. 빈칸은 3과 5이고, 6 다음 수는 7이에요.',
      chk: { t: 'steps', steps: [{ t: 'expr', a: 2, op: '+', b: 1 }, { t: 'expr', a: 4, op: '+', b: 1 }, { t: 'expr', a: 6, op: '+', b: 1 }], strip: [1, 2, null, 4, null, 6] }
    },

    /* ================= 3단계 · 응용력 기르기 (3소단원 × 4 = 12) ================= */
    {
      id: 'a1-1', subunit: 'n3-1', kind: 'choice', st: 'n9-app', label: '응용유형 1',
      prompt: '세 사람의 풍선을 세어 보았어요. 풍선이 <b>가장 많은</b> 사람은 누구일까요?',
      visual: function () { return grp(['가', '나', '다'], [6, 4, 7], 'balloon'); },
      opts: mk('다', ['가', '나'], 1).opts, ans: 1,
      note: '가: 6개, 나: 4개, 다: 7개예요. 7 > 6 > 4 이므로 <b>가장 많은</b> 사람은 <b>다</b>!',
      explain: '7개인 다가 가장 많아요.',
      chk: { t: 'arg', ns: [6, 4, 7], labels: ['가', '나', '다'], pick: 'max' }
    },
    {
      id: 'a1-2', subunit: 'n3-1', kind: 'choice', st: 'n9-app', label: '쌍둥이 1-1',
      prompt: '세 곳의 구슬을 세어 보았어요. 구슬이 <b>가장 많은</b> 곳은 어디일까요?',
      visual: function () { return grp(['가', '나', '다'], [5, 8, 3], 'marble'); },
      opts: mk('나', ['가', '다'], 0).opts, ans: 0,
      note: '가: 5개, 나: 8개, 다: 3개예요. 8 > 5 > 3 이므로 <b>가장 많은</b> 곳은 <b>나</b>!',
      explain: '8개인 나가 가장 많아요.',
      chk: { t: 'arg', ns: [5, 8, 3], labels: ['가', '나', '다'], pick: 'max' }
    },
    {
      id: 'a1-3', subunit: 'n3-1', kind: 'choice', st: 'n9-app', label: '발전 1-2',
      prompt: '세 곳의 별을 세어 보았어요. 별이 <b>가장 적은</b> 곳은 어디일까요?',
      visual: function () { return grp(['가', '나', '다'], [9, 5, 7], 'star'); },
      opts: mk('나', ['가', '다'], 2).opts, ans: 2,
      note: '가: 9개, 나: 5개, 다: 7개예요. 5 < 7 < 9 이므로 <b>가장 적은</b> 곳은 <b>나</b>!',
      explain: '5개인 나가 가장 적어요.',
      chk: { t: 'arg', ns: [9, 5, 7], labels: ['가', '나', '다'], pick: 'min' }
    },
    {
      id: 'a1-4', subunit: 'n3-1', kind: 'choice', st: 'n9-app', label: '발전 1-3',
      prompt: '가와 다의 별은 몇 개 차이가 날까요?',
      visual: function () { return grp(['가', '나', '다'], [9, 5, 7], 'star'); },
      opts: mkNum(2, [1, 3, 4], 0).opts, ans: 0,
      note: '가: 9개, 다: 7개예요. 하나씩 짝지어 보면 가에 2개가 더 남아요. 9 - 7 = <b>2개</b> 차이!',
      explain: '9개와 7개는 2개 차이가 나요.',
      chk: { t: 'diffGrp', i: 0, j: 2 }
    },
    {
      id: 'a2-1', subunit: 'n3-2', kind: 'multi', st: 'n9-card', label: '응용유형 2',
      prompt: '숫자 카드가 4장 있어요. 카드 중에서 <b>6보다 작은 수</b>를 모두 고르세요.',
      visual: function () { return NV.numCards([0, 3, 6, 9]); },
      opts: multiPool([0, 3, 6, 9], function (v) { return v < 6; }).opts,
      ans: multiPool([0, 3, 6, 9], function (v) { return v < 6; }).ans,
      note: '6보다 작은 수는 6의 왼쪽에 있는 수예요. 카드 중에서는 <b>0과 3</b>!',
      explain: '6보다 작은 수는 0과 3이에요. 6은 6보다 작지 않고, 9는 더 커요.',
      chk: { t: 'pred', pred: 'lt', x: 6, pool: [0, 3, 6, 9], cards: [0, 3, 6, 9] }
    },
    {
      id: 'a2-2', subunit: 'n3-2', kind: 'choice', st: 'n9-card', label: '쌍둥이 2-1',
      prompt: '숫자 카드 3장 중에서 <b>가장 큰 수</b>와 <b>가장 작은 수</b>는 몇 만큼 차이가 날까요?',
      visual: function () { return NV.numCards([1, 4, 7]); },
      opts: mkNum(6, [5, 7, 8], 1).opts, ans: 1,
      note: '가장 큰 수는 7, 가장 작은 수는 1이에요. 7 - 1 = <b>6</b>만큼 차이가 나요.',
      explain: '7 - 1 = 6이에요.',
      chk: { t: 'cardDiff', cards: [1, 4, 7] }
    },
    {
      id: 'a2-3', subunit: 'n3-2', kind: 'choice', st: 'n9-card', label: '발전 2-2',
      prompt: '어떤 수보다 <b>1만큼 큰 수</b>가 8이에요. 어떤 수는 무엇일까요?',
      visual: function () { return NV.numCards([null, 8]); },
      opts: mkNum(7, [6, 8, 9], 0, '').opts, ans: 0,
      note: '어떤 수보다 1만큼 큰 수가 8이면, 어떤 수는 8보다 1만큼 <b>작은 수</b>예요. 8 - 1 = <b>7</b>!',
      explain: '8보다 1만큼 작은 수는 7이에요.',
      chk: { t: 'expr', a: 8, op: '-', b: 1 }
    },
    {
      id: 'a2-4', subunit: 'n3-2', kind: 'choice', st: 'n9-card', label: '발전 2-3',
      prompt: '어떤 수보다 <b>1만큼 작은 수</b>가 4예요. 어떤 수는 무엇일까요?',
      visual: function () { return NV.numCards([null, 4]); },
      opts: mkNum(5, [3, 4, 6], 2, '').opts, ans: 2,
      note: '어떤 수보다 1만큼 작은 수가 4이면, 어떤 수는 4보다 1만큼 <b>큰 수</b>예요. 4 + 1 = <b>5</b>!',
      explain: '4보다 1만큼 큰 수는 5예요.',
      chk: { t: 'expr', a: 4, op: '+', b: 1 }
    },
    {
      id: 'a3-1', subunit: 'n3-3', kind: 'maze', st: 'n9-order', label: '심화유형 3',
      prompt: '출발 칸의 수는 <b>1</b>이에요. <b>1씩 커지는 수</b> 순서대로 칸을 눌러 도착 깃발을 찾아가세요.',
      maze: MAZE_NUM,
      visual: function () { return mazeVisual(MAZE_NUM); },
      note: '출발 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 도착! 지금 칸의 수보다 <b>1만큼 큰 수</b> 칸으로만 가요.',
      explain: '1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 도착! 수의 순서를 잘 따라갔어요.',
      chk: { t: 'numMaze', step: 1 }
    },
    {
      id: 'a3-2', subunit: 'n3-3', kind: 'multi', st: 'n9-multi', label: '심화유형 3-1',
      prompt: '0부터 9까지의 수 중에서 <b>4보다 크고 7보다 작은</b> 수를 모두 고르세요.',
      opts: multiPool([1, 4, 5, 6, 7, 9], function (v) { return v > 4 && v < 7; }).opts,
      ans: multiPool([1, 4, 5, 6, 7, 9], function (v) { return v > 4 && v < 7; }).ans,
      note: '4보다 큰 수: 5, 6, 7, 8, 9 / 그중 7보다 작은 수: <b>5, 6</b>!',
      explain: '4보다 크고 7보다 작은 수는 5와 6이에요.',
      chk: { t: 'range', lo: 4, hi: 7, pool: [1, 4, 5, 6, 7, 9] }
    },
    {
      id: 'a3-3', subunit: 'n3-3', kind: 'multi', st: 'n9-multi', label: '심화 3-2',
      prompt: '어떤 수는 <b>3보다 크고 6보다 작습니다</b>. 이 수가 될 수 있는 수를 모두 고르세요.',
      opts: multiPool([2, 3, 4, 5, 6, 7], function (v) { return v > 3 && v < 6; }).opts,
      ans: multiPool([2, 3, 4, 5, 6, 7], function (v) { return v > 3 && v < 6; }).ans,
      note: '3보다 큰 수: 4, 5, 6, 7 / 그중 6보다 작은 수: <b>4, 5</b>!',
      explain: '3보다 크고 6보다 작은 수는 4와 5예요.',
      chk: { t: 'range', lo: 3, hi: 6, pool: [2, 3, 4, 5, 6, 7] }
    },
    {
      id: 'a3-4', subunit: 'n3-3', kind: 'choice', st: 'n9-multi', label: '심화 3-3',
      prompt: '1부터 9까지의 수 중에서 <b>5보다 큰 수</b>는 모두 몇 개일까요?',
      visual: function () { return NV.chart50({ from: 1, to: 9, cols: 9, highlight: [6, 7, 8, 9] }); },
      opts: mkNum(4, [3, 5, 6], 2).opts, ans: 2,
      note: '5보다 큰 수는 6, 7, 8, 9예요. 하나, 둘, 셋, 넷 — 모두 <b>4개</b>!',
      explain: '5보다 큰 수는 6, 7, 8, 9로 모두 4개예요.',
      chk: { t: 'rangeCount', lo: 5, hi: 9 }
    },

    /* ================= 4단계 · 단원 평가 Level 1 (5) ================= */
    {
      id: 'e1-1', subunit: 'n4-1', kind: 'choice', st: 'n9-count',
      prompt: '사과는 모두 몇 개일까요?',
      visual: function () { return NV.count('apple', 6); },
      opts: mkNum(6, [5, 7, 8], 1).opts, ans: 1,
      explain: '하나씩 짚으며 세면 사과는 모두 6개예요.',
      chk: { t: 'count', item: 'apple', n: 6 }
    },
    {
      id: 'e1-2', subunit: 'n4-1', kind: 'choice', st: 'n9-pm1',
      prompt: '<b>8보다 1만큼 작은 수</b>는 무엇일까요?',
      opts: mkNum(7, [6, 8, 9], 0, '').opts, ans: 0,
      explain: '8보다 1만큼 작은 수는 7이에요.',
      chk: { t: 'expr', a: 8, op: '-', b: 1 }
    },
    {
      id: 'e1-3', subunit: 'n4-1', kind: 'choice', st: 'n9-cmp',
      prompt: '<b>5보다 큰 수</b>는 어느 것일까요?',
      opts: mkNum(7, [3, 4, 5], 2, '').opts, ans: 2,
      explain: '5보다 큰 수는 7이에요. 3, 4, 5는 5보다 크지 않아요.',
      chk: { t: 'predPick', pred: 'gt', x: 5, pool: [3, 4, 5, 7] }
    },
    {
      id: 'e1-4', subunit: 'n4-1', kind: 'ox', st: 'n9-zero',
      prompt: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.',
      visual: function () { return NV.count('apple', 0); },
      ans: 'O',
      explain: '아무것도 없을 때는 0이라고 써요. 맞아요!',
      chk: { t: 'ox', v: 'O' }
    },
    {
      id: 'e1-5', subunit: 'n4-1', kind: 'match', st: 'n9-read',
      prompt: '수와 바르게 읽은 말을 이어 보세요.',
      match: {
        left: [{ text: '2' }, { text: '4' }, { text: '6' }, { text: '9' }],
        right: [{ text: '넷' }, { text: '아홉' }, { text: '둘' }, { text: '여섯' }],
        ans: { 0: 2, 1: 0, 2: 3, 3: 1 }
      },
      explain: '2는 둘, 4는 넷, 6은 여섯, 9는 아홉이라고 읽어요.',
      chk: { t: 'matchWords', pairs: [['2', '둘'], ['4', '넷'], ['6', '여섯'], ['9', '아홉']] }
    },

    /* ================= 4단계 · 단원 평가 Level 2 (5) ================= */
    {
      id: 'e2-1', subunit: 'n4-2', kind: 'ox', st: 'n9-cmp',
      prompt: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.',
      visual: function () { return bubble('#BFE3FF', '#2B2622', '민수', '5보다 1만큼 큰 수는 4야.'); },
      ans: 'X',
      explain: '5보다 1만큼 큰 수는 6이에요. 4는 5보다 1만큼 작은 수이므로 틀렸어요.',
      chk: { t: 'ox', v: 'X' }
    },
    {
      id: 'e2-2', subunit: 'n4-2', kind: 'ox', st: 'n9-cmp',
      prompt: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.',
      visual: function () { return bubble('#FFD9E2', '#7A4A2A', '소라', '9는 7보다 큰 수야.'); },
      ans: 'O',
      explain: '9는 7보다 큰 수예요. 맞아요!',
      chk: { t: 'oxCmp', a: 9, op: '>', b: 7 }
    },
    {
      id: 'e2-3', subunit: 'n4-2', kind: 'choice', st: 'n9-app',
      prompt: '어느 날 가영이는 사과를 <b>4개</b>, 준호는 <b>3개</b> 먹었어요. 사과를 더 많이 먹은 사람은 누구일까요?',
      visual: function () { return grp(['가영', '준호'], [4, 3], 'apple'); },
      opts: mk('가영', ['준호', '둘 다 같다'], 1).opts, ans: 1,
      explain: '가영: 4개, 준호: 3개 — 4 > 3 이므로 가영이가 더 많이 먹었어요.',
      chk: { t: 'arg', ns: [4, 3], labels: ['가영', '준호'], pick: 'max' }
    },
    {
      id: 'e2-4', subunit: 'n4-2', kind: 'steps', st: 'n9-count',
      prompt: '<b>서술형</b> · 두 접시의 별을 살펴보고 물음에 답하세요.',
      visual: function () { return grp(['가', '나'], [5, 3], 'star'); },
      steps: [
        { q: '① 별이 더 많은 접시는 어느 것일까요?', opts: ['가', '나'], ans: 0 },
        { q: '② 두 접시의 별은 모두 몇 개일까요?', opts: ['7개', '8개', '9개'], ans: 1 },
        { q: '③ 가의 별은 나의 별보다 몇 개 더 많을까요?', opts: ['1개', '2개', '3개'], ans: 1 }
      ],
      explain: '가: 5개, 나: 3개예요. 5 + 3 = 8개, 5 - 3 = 2개 더 많아요.',
      chk: { t: 'steps', steps: [{ t: 'text', v: '가' }, { t: 'grpSum' }, { t: 'grpDiff', i: 0, j: 1 }] }
    },
    {
      id: 'e2-5', subunit: 'n4-2', kind: 'multi', st: 'n9-multi',
      prompt: '<b>4 &lt; □ &lt; 8</b> 에 들어갈 수 있는 수를 모두 고르세요.',
      opts: multiPool([3, 4, 5, 6, 7, 8], function (v) { return v > 4 && v < 8; }).opts,
      ans: multiPool([3, 4, 5, 6, 7, 8], function (v) { return v > 4 && v < 8; }).ans,
      explain: '4보다 크고 8보다 작은 수는 5, 6, 7이에요.',
      chk: { t: 'range', lo: 4, hi: 8, pool: [3, 4, 5, 6, 7, 8] }
    }
  ];

  /* ---------- 단원 등록 ---------- */
  registry.push({
    id: 'nums9',
    gradeLabel: '1-1',
    unitLabel: '1단원',
    title: '9까지의 수',
    badge: '1-1 · 1단원 9까지의 수',
    icon: '🔢',
    openingQuestion: '물건이 모두 몇 개일까?',
    subtitle: '초등 1학년 1학기 수학',
    intro: '1부터 9까지 세고, 읽고, 순서와 크기를 비교하는 4단계 학습',
    stages: [
      {
        id: 'n1', no: 1, title: '교과서 개념 익히기', short: '개념', color: 'orange',
        desc: '개념 카드로 1~9까지의 수, 수의 순서, 1만큼 큰·작은 수, 0, 크기 비교를 배우고 개념 확인 문제를 풀어요.',
        subunits: [
          { id: 'n1-1', code: '(1)', title: '1~5까지의 수', concept: { html: concept1 } },
          { id: 'n1-2', code: '(2)', title: '6~9까지의 수', concept: { html: concept2 } },
          { id: 'n1-3', code: '(3)', title: '수의 순서', concept: { html: concept3 } },
          { id: 'n1-4', code: '(4)', title: '1만큼 큰 수·1만큼 작은 수', concept: { html: concept4 } },
          { id: 'n1-5', code: '(5)', title: '0 알기', concept: { html: concept5 } },
          { id: 'n1-6', code: '(6)', title: '크기 비교', concept: { html: concept6 } }
        ]
      },
      {
        id: 'n2', no: 2, title: '기본기 다지기', short: '기본기', color: 'green',
        desc: '개수 세기, 기호 모두 고르기, 선 잇기, 서술형으로 기본기를 다져요.',
        subunits: [
          { id: 'n2-1', code: '기본 1', title: '개수 세고 수로 쓰기' },
          { id: 'n2-2', code: '기본 2', title: '조건에 맞는 수 모두 고르기' },
          { id: 'n2-3', code: '기본 3', title: '선 잇기와 서술형' }
        ]
      },
      {
        id: 'n3', no: 3, title: '응용력 기르기', short: '응용력', color: 'teal',
        desc: '응용유형 1·2와 심화유형 3을 쌍둥이·발전 문제로 차근차근 풀어요.',
        subunits: [
          { id: 'n3-1', code: '응용 1', title: '가장 많거나 가장 적은 것' },
          { id: 'n3-2', code: '응용 2', title: '숫자 카드로 수 찾기와 순서 추론' },
          { id: 'n3-3', code: '심화 3', title: '1씩 커지는 수 미로와 조건에 맞는 수' }
        ]
      },
      {
        id: 'n4', no: 4, title: '단원 평가', short: '단원평가', color: 'navy',
        desc: 'Level 1과 Level 2로 이 단원을 마무리해요.',
        subunits: [
          { id: 'n4-1', code: 'Level 1', title: '단원 평가 Level 1' },
          { id: 'n4-2', code: 'Level 2', title: '단원 평가 Level 2' }
        ]
      }
    ],
    days: [
      { id: 'd1', label: 'Day 1', title: '1~5까지의 수 · 6~9까지의 수', subunits: ['n1-1', 'n1-2'], minutes: 10, tip: '하나씩 짚으며 세면 빠뜨리지 않아요.' },
      { id: 'd2', label: 'Day 2', title: '수의 순서 · 1만큼 큰 수와 작은 수', subunits: ['n1-3', 'n1-4'], minutes: 10, tip: '수를 차례대로 늘어놓으면 1씩 커져요.' },
      { id: 'd3', label: 'Day 3', title: '0 알기 · 크기 비교', subunits: ['n1-5', 'n1-6'], minutes: 10, tip: '아무것도 없을 때는 0이라고 써요.' },
      { id: 'd4', label: 'Day 4', title: '개수 세기 · 조건에 맞는 수 모두 고르기', subunits: ['n2-1', 'n2-2'], minutes: 12, tip: '크거나 작은 조건을 잘 읽고 모두 골라요.' },
      { id: 'd5', label: 'Day 5', title: '선 잇기·서술형 · 가장 많은 것 찾기', subunits: ['n2-3', 'n3-1'], minutes: 12, tip: '세 곳의 수를 각각 세어 보고 비교해요.' },
      { id: 'd6', label: 'Day 6', title: '숫자 카드 조합 · 1씩 커지는 수 미로', subunits: ['n3-2', 'n3-3'], minutes: 12, tip: '지금 수보다 1만큼 큰 수 칸으로만 가요.' },
      { id: 'd7', label: 'Day 7', title: '단원 평가 Level 1 · Level 2', subunits: ['n4-1', 'n4-2'], minutes: 12, tip: '배운 것을 스스로 확인해요.' }
    ],
    questions: Q
  });
})();
