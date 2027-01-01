/* =====================================================================
   수학 놀이터 — 단원 데이터 모듈: 1-1 · 3단원 「덧셈과 뺄셈」
   합과 차가 9 이하인 범위에서 모으기·가르기 → 덧셈·뺄셈 → 응용 → 평가로 이어져요.
   ===================================================================== */
(function () {
  'use strict';
  var registry = (window.MS_UNITS = window.MS_UNITS || []);
  var A = window.MS_ART;
  var NV = A.NV;

  function mk(correct, wrongs, pos) {
    var q = wrongs.slice(), out = [], n = q.length + 1;
    for (var i = 0; i < n; i++) out.push({ name: i === pos ? correct : q.shift() });
    return { opts: out, ans: pos };
  }
  function mkNum(correct, wrongs, pos, suffix) {
    var suf = suffix === undefined ? '' : suffix;
    return mk(String(correct) + suf, wrongs.map(function (v) { return String(v) + suf; }), pos);
  }
  function grp(labels, ns, items) {
    return NV.countGroups(labels.map(function (l, i) { return { label: l, n: ns[i], item: items[i] || items[0] }; }));
  }
  function grp1(labels, ns, item) { return grp(labels, ns, labels.map(function () { return item; })); }

  /* 식 상자 (□ 빈칸 포함) */
  function eq(parts) {
    var h = '<div class="eq-line">';
    parts.forEach(function (p) {
      var isOp = ('+ - = × ÷'.indexOf(p) >= 0 || p === '□');
      if (p === '□') h += '<span class="eq-cell q">□</span>';
      else if (isOp) h += '<span class="eq-cell op">' + p + '</span>';
      else h += '<span class="eq-cell">' + p + '</span>';
    });
    return h + '</div>';
  }
  /* 수직선 점프 그림 */
  function jump(start, end) {
    var label = (end > start ? '+' : '-') + Math.abs(end - start);
    return NV.numberLine({ min: 0, max: 9, hops: [{ a: start, b: end, label: label, color: end > start ? '#B5540B' : '#0E7A71' }] });
  }
  function bubble(bg, hair, who, text) {
    var face = '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35" fill="' + bg + '" class="ln"/>' +
      '<path d="M11 40 C13 16 67 16 69 40 C60 29 47 26 40 26 C33 26 20 29 11 40 Z" fill="' + hair + '"/>' +
      '<circle cx="29" cy="43" r="3.4" fill="#2B2622"/><circle cx="51" cy="43" r="3.4" fill="#2B2622"/>' +
      '<path d="M31 54 Q40 61 49 54" stroke="#2B2622" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
    return '<div class="bubble-wrap"><div class="bubble-face">' + face + '</div>' +
      '<div class="bubble"><b>' + who + '</b><p>' + text + '</p></div></div>';
  }

  /* ---------- 개념 카드 ---------- */
  function conceptMoa1() {
    var h = '<div class="concept-intro">두 수를 <b>하나로 합치는 것</b>이 <em>모으기</em>, 하나의 수를 <b>두 수로 나누는 것</b>이 <em>가르기</em>예요.</div>';
    h += '<div class="nv-two"><div class="nv-cap"><b>모으기</b>' + NV.tree(5, 3, 2) + '<p>3과 2를 모으면 5</p></div>' +
      '<div class="nv-cap"><b>가르기</b>' + NV.tree(4, 1, 3) + '<p>4를 1과 3으로 가르기</p></div></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 모으기는 두 수를 <u>더하는 것</u>이에요. 5는 1과 4, 2와 3으로 가를 수 있어요.</div>';
    return h;
  }
  function conceptMoa2() {
    var h = '<div class="concept-intro">6부터 9까지의 수도 두 수를 모으거나 갈라 볼 수 있어요.</div>';
    h += '<div class="nv-nlist">' +
      '<div class="nv-pill"><b>6</b><span>0과 6 · 1과 5 · 2와 4 · 3과 3</span></div>' +
      '<div class="nv-pill"><b>7</b><span>1과 6 · 2와 5 · 3과 4</span></div>' +
      '<div class="nv-pill"><b>8</b><span>2와 6 · 3과 5 · 4와 4</span></div>' +
      '<div class="nv-pill"><b>9</b><span>3과 6 · 4와 5 · 5와 4</span></div></div>';
    h += '<div class="nv-two"><div class="nv-cap"><b>모으기</b>' + NV.tree(null, 4, 5) + '<p>4와 5를 모으면?</p></div>' +
      '<div class="nv-cap"><b>가르기</b>' + NV.tree(8, 5, null) + '<p>8을 5와 ?로 가르기</p></div></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 모은 수와 가른 두 수는 <u>같은 전체</u>를 나타내요.</div>';
    return h;
  }
  function conceptStory() {
    var h = '<div class="concept-intro">그림을 보고 <b>이야기</b>를 만들고, 이야기에 맞는 <b>식</b>을 세워요.</div>';
    h += '<div class="cm-card"><div class="cm-art">' + NV.combine(3, 2, 'apple') + '</div><div class="cm-info"><h3>더하는 이야기</h3>' +
      '<p>사과가 3개 있었어요. 엄마가 2개를 더 놓았어요. 사과는 모두 몇 개일까요?</p><div class="cm-chips"><span class="chip-box">3 + 2 = 5</span></div></div></div>';
    h += '<div class="cm-card"><div class="cm-art">' + NV.take(5, 2, 'berry') + '</div><div class="cm-info"><h3>빼는 이야기</h3>' +
      '<p>딸기가 5개 있었어요. 2개를 먹었어요. 남은 딸기는 몇 개일까요?</p><div class="cm-chips"><span class="chip-ball">5 - 2 = 3</span></div></div></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> <u>더 놓으면</u>, <u>모으면</u>, <u>모두 몇 개</u>는 덧셈이에요. <u>먹으면</u>, <u>주면</u>, <u>남은 것</u>은 뺄셈이에요.</div>';
    return h;
  }
  function conceptAdd() {
    var h = '<div class="concept-intro">두 수를 모으는 것을 <b>덧셈</b>이라고 하고, <em>+</em> 기호를 써요. <b>3 + 2 = 5</b>는 <u>3 더하기 2는 5와 같습니다</u>라고 읽어요.</div>';
    h += NV.combine(3, 2, 'marble');
    h += eq(['3', '+', '2', '=', '5']);
    h += '<div class="table-wrap"><table class="flat-table"><thead><tr><th>식</th><th>읽기</th></tr></thead><tbody>' +
      '<tr><td><b>2 + 4 = 6</b></td><td><b>2 더하기 4는 6과 같습니다</b></td></tr>' +
      '<tr><td><b>1 + 7 = 8</b></td><td><b>1 더하기 7은 8과 같습니다</b></td></tr></tbody></table></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> + 는 두 수를 <u>모으는</u> 기호, = 는 양쪽 수가 <u>같다</u>는 기호예요.</div>';
    return h;
  }
  function conceptSub() {
    var h = '<div class="concept-intro">한 수에서 다른 수를 <b>덜어 내는 것</b>을 <em>뺄셈</em>이라고 하고, <em>-</em> 기호를 써요. <b>5 - 2 = 3</b>은 <u>5 빼기 2는 3과 같습니다</u>라고 읽어요.</div>';
    h += NV.take(5, 2, 'balloon');
    h += eq(['5', '-', '2', '=', '3']);
    h += '<div class="table-wrap"><table class="flat-table"><thead><tr><th>식</th><th>읽기</th></tr></thead><tbody>' +
      '<tr><td><b>7 - 3 = 4</b></td><td><b>7 빼기 3은 4와 같습니다</b></td></tr>' +
      '<tr><td><b>9 - 5 = 4</b></td><td><b>9 빼기 5는 4와 같습니다</b></td></tr></tbody></table></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 뺄셈은 <u>처음 수에서 덜어 낸 수를 빼면 남은 수</u>가 돼요.</div>';
    return h;
  }

  /* =====================================================================
     문제 목록 (53문항)
     ===================================================================== */
  var Q = [
    /* ---------- 1단계 개념 확인 (5소단원 × 3 = 15) ---------- */
    {
      id: 'c1-1', subunit: 's1-1', kind: 'choice', st: 'as-moa',
      prompt: '3과 2를 <b>모으면</b> 몇일까요?',
      visual: function () { return NV.tree(null, 3, 2, { hideTop: true }); },
      opts: mkNum(5, [4, 6, 7], 1).opts, ans: 1,
      explain: '3과 2를 모으면 5예요.',
      chk: { t: 'tree', ask: 'top' }
    },
    {
      id: 'c1-2', subunit: 's1-1', kind: 'choice', st: 'as-moa',
      prompt: '4를 1과 3으로 <b>가르었어요</b>. □ 안에 알맞은 수는 무엇일까요?',
      visual: function () { return NV.tree(4, 1, null, { hideRight: true }); },
      opts: mkNum(3, [2, 4, 5], 0).opts, ans: 0,
      explain: '4는 1과 3으로 가를 수 있어요. 답은 3이에요.',
      chk: { t: 'tree', ask: 'right' }
    },
    {
      id: 'c1-3', subunit: 's1-1', kind: 'choice', st: 'as-moa',
      prompt: '2와 2를 모으면 몇일까요?',
      visual: function () { return NV.combine(2, 2, 'cherry'); },
      opts: mkNum(4, [2, 3, 5], 2).opts, ans: 2,
      explain: '2와 2를 모으면 4예요.',
      chk: { t: 'expr', a: 2, op: '+', b: 2 }
    },
    {
      id: 'c2-1', subunit: 's1-2', kind: 'choice', st: 'as-moa',
      prompt: '8을 5와 몇으로 가를 수 있을까요?',
      visual: function () { return NV.tree(8, 5, null, { hideRight: true }); },
      opts: mkNum(3, [2, 4, 5], 1).opts, ans: 1,
      explain: '8은 5와 3으로 가를 수 있어요. 5 + 3 = 8',
      chk: { t: 'tree', ask: 'right' }
    },
    {
      id: 'c2-2', subunit: 's1-2', kind: 'choice', st: 'as-moa',
      prompt: '4와 3을 모으면 몇일까요?',
      visual: function () { return NV.tree(null, 4, 3, { hideTop: true }); },
      opts: mkNum(7, [6, 8, 9], 2).opts, ans: 2,
      explain: '4와 3을 모으면 7이에요.',
      chk: { t: 'tree', ask: 'top' }
    },
    {
      id: 'c2-3', subunit: 's1-2', kind: 'choice', st: 'as-moa',
      prompt: '9를 2와 몇으로 가를 수 있을까요?',
      visual: function () { return NV.tree(9, 2, null, { hideRight: true }); },
      opts: mkNum(7, [6, 8, 5], 0).opts, ans: 0,
      explain: '9는 2와 7로 가를 수 있어요. 2 + 7 = 9',
      chk: { t: 'tree', ask: 'right' }
    },
    {
      id: 'c3-1', subunit: 's1-3', kind: 'choice', st: 'as-story',
      prompt: '접시에 사과가 3개 있었어요. 엄마가 2개를 더 놓았어요. 사과는 모두 몇 개일까요?',
      visual: function () { return NV.combine(3, 2, 'apple'); },
      opts: mkNum(5, [1, 4, 6], 1).opts, ans: 1,
      explain: '3개에 2개를 더 놓으면 3 + 2 = 5개예요.',
      chk: { t: 'expr', a: 3, op: '+', b: 2 }
    },
    {
      id: 'c3-2', subunit: 's1-3', kind: 'choice', st: 'as-story',
      prompt: '사과가 5개 있었어요. 2개를 먹었어요. 남은 사과는 몇 개일까요?',
      visual: function () { return NV.take(5, 2, 'apple'); },
      opts: mkNum(3, [2, 4, 7], 0).opts, ans: 0,
      explain: '5개에서 2개를 먹으면 5 - 2 = 3개가 남아요.',
      chk: { t: 'expr', a: 5, op: '-', b: 2 }
    },
    {
      id: 'c3-3', subunit: 's1-3', kind: 'choice', st: 'as-story',
      prompt: '사탕이 4개와 3개 있어요. 모두 몇 개인지 구하는 <b>식</b>은 어느 것일까요?',
      visual: function () { return NV.combine(4, 3, 'candy'); },
      opts: mk('4 + 3', ['4 - 3', '3 - 4', '4 + 4'], 1).opts, ans: 1,
      explain: '4개와 3개를 모으면 4 + 3 = 7개예요.',
      chk: { t: 'text', v: '4 + 3' }
    },
    {
      id: 'c4-1', subunit: 's1-4', kind: 'choice', st: 'as-add',
      prompt: '구슬이 2개와 4개 있어요. 모두 몇 개일까요?',
      visual: function () { return NV.combine(2, 4, 'marble'); },
      opts: mkNum(6, [2, 4, 8], 2).opts, ans: 2,
      explain: '2 + 4 = 6이에요.',
      chk: { t: 'expr', a: 2, op: '+', b: 4 }
    },
    {
      id: 'c4-2', subunit: 's1-4', kind: 'choice', st: 'as-read',
      prompt: '<b>3 + 4 = 7</b> 을 바르게 읽은 것은 어느 것일까요?',
      opts: mk('3 더하기 4는 7과 같습니다', ['3 빼기 4는 7과 같습니다', '3과 4는 7보다 큽니다', '3에서 4를 뺍니다'], 0).opts, ans: 0,
      explain: '3 + 4 = 7은 "3 더하기 4는 7과 같습니다"라고 읽어요.',
      chk: { t: 'text', v: '3 더하기 4는 7과 같습니다' }
    },
    {
      id: 'c4-3', subunit: 's1-4', kind: 'choice', st: 'as-add',
      prompt: '덧셈식을 계산해 보세요. □ 안에 알맞은 수는 무엇일까요?',
      visual: function () { return eq(['2', '+', '5', '=', '□']); },
      opts: mkNum(7, [3, 6, 8], 1).opts, ans: 1,
      explain: '2 + 5 = 7이에요.',
      chk: { t: 'expr', a: 2, op: '+', b: 5 }
    },
    {
      id: 'c5-1', subunit: 's1-5', kind: 'choice', st: 'as-sub',
      prompt: '풍선이 6개 있었어요. 2개가 날아갔어요. 남은 풍선은 몇 개일까요?',
      visual: function () { return NV.take(6, 2, 'balloon'); },
      opts: mkNum(4, [3, 5, 8], 0).opts, ans: 0,
      explain: '6 - 2 = 4개가 남아요.',
      chk: { t: 'expr', a: 6, op: '-', b: 2 }
    },
    {
      id: 'c5-2', subunit: 's1-5', kind: 'choice', st: 'as-read',
      prompt: '<b>8 - 3 = 5</b> 를 바르게 읽은 것은 어느 것일까요?',
      opts: mk('8 빼기 3은 5와 같습니다', ['8 더하기 3은 5와 같습니다', '3 빼기 8은 5와 같습니다', '8은 3보다 5만큼 큽니다'], 3).opts, ans: 3,
      explain: '8 - 3 = 5는 "8 빼기 3은 5와 같습니다"라고 읽어요.',
      chk: { t: 'text', v: '8 빼기 3은 5와 같습니다' }
    },
    {
      id: 'c5-3', subunit: 's1-5', kind: 'choice', st: 'as-sub',
      prompt: '뺄셈식을 계산해 보세요. □ 안에 알맞은 수는 무엇일까요?',
      visual: function () { return eq(['7', '-', '4', '=', '□']); },
      opts: mkNum(3, [2, 4, 11], 2).opts, ans: 2,
      explain: '7 - 4 = 3이에요.',
      chk: { t: 'expr', a: 7, op: '-', b: 4 }
    },

    /* ---------- 2단계 기본기 (4소단원 × 4 = 16) ---------- */
    {
      id: 'b1-1', subunit: 's2-1', kind: 'choice', st: 'as-add',
      prompt: '수직선을 보고 <b>4 + 3</b> 을 계산하세요.',
      visual: function () { return jump(4, 7); },
      opts: mkNum(7, [5, 6, 8], 1).opts, ans: 1,
      explain: '4에서 오른쪽으로 3칸 가면 7이에요. 4 + 3 = 7',
      chk: { t: 'expr', a: 4, op: '+', b: 3 }
    },
    {
      id: 'b1-2', subunit: 's2-1', kind: 'choice', st: 'as-add',
      prompt: '<b>2 + 6</b> 을 계산하세요.',
      visual: function () { return NV.combine(2, 6, 'block'); },
      opts: mkNum(8, [4, 6, 9], 0).opts, ans: 0,
      explain: '2 + 6 = 8이에요.',
      chk: { t: 'expr', a: 2, op: '+', b: 6 }
    },
    {
      id: 'b1-3', subunit: 's2-1', kind: 'choice', st: 'as-add',
      prompt: '<b>5 + 4</b> 를 계산하세요.',
      visual: function () { return NV.combine(5, 4, 'star'); },
      opts: mkNum(9, [1, 8, 10], 2).opts, ans: 2,
      explain: '5 + 4 = 9예요.',
      chk: { t: 'expr', a: 5, op: '+', b: 4 }
    },
    {
      id: 'b1-4', subunit: 's2-1', kind: 'choice', st: 'as-add',
      prompt: '<b>1 + 8</b> 을 계산하세요.',
      opts: mkNum(9, [7, 8, 10], 1).opts, ans: 1,
      explain: '1 + 8 = 9예요.',
      chk: { t: 'expr', a: 1, op: '+', b: 8 }
    },
    {
      id: 'b2-1', subunit: 's2-2', kind: 'choice', st: 'as-sub',
      prompt: '수직선을 보고 <b>8 - 3</b> 을 계산하세요.',
      visual: function () { return jump(8, 5); },
      opts: mkNum(5, [4, 6, 11], 0).opts, ans: 0,
      explain: '8에서 왼쪽으로 3칸 가면 5예요. 8 - 3 = 5',
      chk: { t: 'expr', a: 8, op: '-', b: 3 }
    },
    {
      id: 'b2-2', subunit: 's2-2', kind: 'choice', st: 'as-sub',
      prompt: '<b>9 - 5</b> 를 계산하세요.',
      visual: function () { return NV.take(9, 5, 'flower'); },
      opts: mkNum(4, [3, 5, 14], 2).opts, ans: 2,
      explain: '9 - 5 = 4예요.',
      chk: { t: 'expr', a: 9, op: '-', b: 5 }
    },
    {
      id: 'b2-3', subunit: 's2-2', kind: 'choice', st: 'as-sub',
      prompt: '<b>7 - 6</b> 을 계산하세요.',
      visual: function () { return NV.take(7, 6, 'cherry'); },
      opts: mkNum(1, [2, 6, 13], 1).opts, ans: 1,
      explain: '7 - 6 = 1이에요.',
      chk: { t: 'expr', a: 7, op: '-', b: 6 }
    },
    {
      id: 'b2-4', subunit: 's2-2', kind: 'match', st: 'as-sub',
      prompt: '식을 계산해서 답과 이어 보세요.',
      match: {
        left: [{ text: '6 - 4' }, { text: '9 - 6' }, { text: '8 - 3' }, { text: '7 - 1' }],
        right: [{ text: '3' }, { text: '5' }, { text: '2' }, { text: '6' }],
        ans: { 0: 2, 1: 0, 2: 1, 3: 3 }
      },
      explain: '6 - 4 = 2, 9 - 6 = 3, 8 - 3 = 5, 7 - 1 = 6이에요.',
      chk: { t: 'matchExpr' }
    },
    {
      id: 'b3-1', subunit: 's2-3', kind: 'choice', st: 'as-zero',
      prompt: '<b>3 + 0</b> 을 계산하세요.',
      visual: function () { return NV.combine(3, 0, 'egg'); },
      opts: mkNum(3, [0, 2, 4], 1).opts, ans: 1,
      explain: '0을 더하면 아무것도 늘지 않아요. 3 + 0 = 3',
      chk: { t: 'expr', a: 3, op: '+', b: 0 }
    },
    {
      id: 'b3-2', subunit: 's2-3', kind: 'choice', st: 'as-zero',
      prompt: '<b>5 - 0</b> 을 계산하세요.',
      opts: mkNum(5, [0, 4, 6], 2).opts, ans: 2,
      explain: '0을 빼면 아무것도 줄지 않아요. 5 - 0 = 5',
      chk: { t: 'expr', a: 5, op: '-', b: 0 }
    },
    {
      id: 'b3-3', subunit: 's2-3', kind: 'choice', st: 'as-zero',
      prompt: '<b>0 + 6</b> 을 계산하세요.',
      visual: function () { return NV.combine(0, 6, 'egg'); },
      opts: mkNum(6, [0, 5, 7], 0).opts, ans: 0,
      explain: '0에 6을 더하면 6이에요. 0 + 6 = 6',
      chk: { t: 'expr', a: 0, op: '+', b: 6 }
    },
    {
      id: 'b3-4', subunit: 's2-3', kind: 'choice', st: 'as-zero',
      prompt: '<b>4 - 4</b> 를 계산하세요.',
      visual: function () { return NV.take(4, 4, 'chick'); },
      opts: mkNum(0, [1, 4, 8], 1).opts, ans: 1,
      explain: '있는 것을 모두 빼면 아무것도 없어요. 4 - 4 = 0',
      chk: { t: 'expr', a: 4, op: '-', b: 4 }
    },
    {
      id: 'b4-1', subunit: 's2-4', kind: 'choice', st: 'as-mixed',
      prompt: '나뭇가지에 새가 6마리 있었어요. 2마리가 날아갔어요. 남은 새를 구하는 <b>식</b>은 어느 것일까요?',
      visual: function () { return NV.take(6, 2, 'chick'); },
      opts: mk('6 - 2', ['6 + 2', '2 - 6', '6 + 6'], 2).opts, ans: 2,
      explain: '날아간 것은 덜어 내는 것이므로 6 - 2 = 4예요.',
      chk: { t: 'text', v: '6 - 2' }
    },
    {
      id: 'b4-2', subunit: 's2-4', kind: 'steps', st: 'as-mixed',
      prompt: '<b>서술형</b> · 상자에 연필이 3자루 있었어요. 4자루를 더 넣었어요.',
      visual: function () { return NV.combine(3, 4, 'block'); },
      steps: [
        { q: '① 더 넣었으므로 어떤 계산을 해야 할까요?', opts: ['더하기', '빼기'], ans: 0 },
        { q: '② 알맞은 식은 어느 것일까요?', opts: ['3 + 4', '4 - 3', '3 - 4'], ans: 0 },
        { q: '③ 연필은 모두 몇 자루일까요?', opts: ['6자루', '7자루', '8자루'], ans: 1 }
      ],
      explain: '더 넣었으므로 3 + 4 = 7자루예요.',
      chk: { t: 'steps', steps: [{ t: 'text', v: '더하기' }, { t: 'text', v: '3 + 4' }, { t: 'expr', a: 3, op: '+', b: 4 }] }
    },
    {
      id: 'b4-3', subunit: 's2-4', kind: 'choice', st: 'as-mixed',
      prompt: '<b>6 + 2 = 8</b> 이에요. 같은 두 수 6과 2로 만든 <b>뺄셈식</b>의 답은 얼마일까요?',
      visual: function () { return eq(['6', '+', '2', '=', '8']); },
      opts: mkNum(4, [2, 6, 8], 2).opts, ans: 2,
      explain: '6과 2로 만든 뺄셈식은 6 - 2 = 4예요.',
      chk: { t: 'expr', a: 6, op: '-', b: 2 }
    },
    {
      id: 'b4-4', subunit: 's2-4', kind: 'choice', st: 'as-mixed',
      prompt: '<b>4 + 3 = 7</b> 과 짝이 되는 뺄셈식은 어느 것일까요?',
      opts: mk('7 - 3 = 4', ['4 - 3 = 1', '7 + 3 = 10', '4 + 3 = 7'], 0).opts, ans: 0,
      explain: '4 + 3 = 7과 짝이 되는 뺄셈식은 7 - 3 = 4예요.',
      chk: { t: 'text', v: '7 - 3 = 4' }
    },

    /* ---------- 3단계 응용력 (3소단원 × 4 = 12) ---------- */
    {
      id: 'a1-1', subunit: 's3-1', kind: 'choice', st: 'as-mixed', label: '응용유형 1',
      prompt: '어머니께서 사과 4개를 사 오셨어요. 지금 접시에 있는 사과는 모두 7개예요. 원래 접시에 있던 사과는 몇 개일까요?',
      visual: function () { return jump(7, 3); },
      opts: mkNum(3, [4, 10, 11], 0).opts, ans: 0,
      note: '지금 사과 7개는 <b>원래 있던 사과 + 사 온 사과 4개</b>예요. 그러므로 7에서 4를 빼요. 7 - 4 = <b>3개</b>!',
      explain: '7 - 4 = 3이므로 원래 있던 사과는 3개예요.',
      chk: { t: 'expr', a: 7, op: '-', b: 4 }
    },
    {
      id: 'a1-2', subunit: 's3-1', kind: 'choice', st: 'as-add', label: '쌍둥이 1-1',
      prompt: '형은 구슬이 3개, 동생은 구슬이 5개 있어요. 두 사람의 구슬은 모두 몇 개일까요?',
      visual: function () { return grp1(['형', '동생'], [3, 5], 'marble'); },
      opts: mkNum(8, [2, 7, 9], 2).opts, ans: 2,
      note: '형의 3개와 동생의 5개를 <b>모아요</b>. 3 + 5 = <b>8개</b>!',
      explain: '3 + 5 = 8이므로 모두 8개예요.',
      chk: { t: 'grpSum' }
    },
    {
      id: 'a1-3', subunit: 's3-1', kind: 'choice', st: 'as-mixed', label: '발전 1-2',
      prompt: '어떤 수에 3을 더했더니 8이 되었어요. 어떤 수는 무엇일까요?',
      visual: function () { return lineQ(); },
      opts: mkNum(5, [3, 8, 11], 1, '').opts, ans: 1,
      note: '□ + 3 = 8 에서 □는 8보다 3만큼 <b>작은 수</b>예요. 8 - 3 = <b>5</b>!',
      explain: '8 - 3 = 5이므로 어떤 수는 5예요.',
      chk: { t: 'expr', a: 8, op: '-', b: 3 }
    },
    {
      id: 'a1-4', subunit: 's3-1', kind: 'choice', st: 'as-mixed', label: '발전 1-3',
      prompt: '어떤 수에서 2를 뺐더니 5가 되었어요. 어떤 수는 무엇일까요?',
      visual: function () { return eq(['□', '-', '2', '=', '5']); },
      opts: mkNum(7, [3, 5, 8], 0, '').opts, ans: 0,
      note: '□ - 2 = 5 에서 □는 5보다 2만큼 <b>큰 수</b>예요. 5 + 2 = <b>7</b>!',
      explain: '5 + 2 = 7이므로 어떤 수는 7이에요.',
      chk: { t: 'expr', a: 5, op: '+', b: 2 }
    },
    {
      id: 'a2-1', subunit: 's3-2', kind: 'choice', st: 'as-card', label: '응용유형 2',
      prompt: '숫자 카드 4장 중에서 <b>2장</b>을 골라 더할 때, <b>가장 큰 합</b>은 얼마일까요?',
      visual: function () { return NV.numCards([1, 2, 3, 5]); },
      opts: mkNum(8, [5, 6, 7], 1, '').opts, ans: 1,
      note: '가장 큰 합을 만들려면 <b>가장 큰 두 수</b>를 골라요. 5와 3을 더하면 5 + 3 = <b>8</b>!',
      explain: '가장 큰 두 수 5와 3을 더하면 8이에요.',
      chk: { t: 'cardPair', cards: [1, 2, 3, 5], pick: 'maxSum' }
    },
    {
      id: 'a2-2', subunit: 's3-2', kind: 'choice', st: 'as-card', label: '쌍둥이 2-1',
      prompt: '숫자 카드 4장 중에서 <b>2장</b>을 골라 더할 때, <b>가장 작은 합</b>은 얼마일까요?',
      visual: function () { return NV.numCards([1, 2, 3, 5]); },
      opts: mkNum(3, [4, 5, 6], 2, '').opts, ans: 2,
      note: '가장 작은 합을 만들려면 <b>가장 작은 두 수</b>를 골라요. 1과 2를 더하면 1 + 2 = <b>3</b>!',
      explain: '가장 작은 두 수 1과 2를 더하면 3이에요.',
      chk: { t: 'cardPair', cards: [1, 2, 3, 5], pick: 'minSum' }
    },
    {
      id: 'a2-3', subunit: 's3-2', kind: 'choice', st: 'as-card', label: '발전 2-2',
      prompt: '숫자 카드 4장 중에서 <b>2장</b>을 골라 뺄 때, <b>가장 큰 차</b>는 얼마일까요?',
      visual: function () { return NV.numCards([2, 4, 5, 8]); },
      opts: mkNum(6, [3, 4, 7], 0, '').opts, ans: 0,
      note: '가장 큰 차를 만들려면 <b>가장 큰 수에서 가장 작은 수</b>를 빼요. 8 - 2 = <b>6</b>!',
      explain: '8 - 2 = 6이에요.',
      chk: { t: 'cardPair', cards: [2, 4, 5, 8], pick: 'maxDiff' }
    },
    {
      id: 'a2-4', subunit: 's3-2', kind: 'choice', st: 'as-card', label: '발전 2-3',
      prompt: '숫자 카드 4장 중에서 <b>2장</b>을 골라 뺄 때, <b>가장 작은 차</b>는 얼마일까요?',
      visual: function () { return NV.numCards([1, 3, 4, 6]); },
      opts: mkNum(1, [2, 3, 5], 1, '').opts, ans: 1,
      note: '가장 작은 차를 만들려면 <b>이웃한 두 수</b>를 골라요. 4와 3을 빼면 4 - 3 = <b>1</b>!',
      explain: '4 - 3 = 1이에요. 1보다 작은 차는 없어요.',
      chk: { t: 'cardPair', cards: [1, 3, 4, 6], pick: 'minDiff' }
    },
    {
      id: 'a3-1', subunit: 's3-3', kind: 'choice', st: 'as-mixed', label: '심화유형 3',
      prompt: '빈칸에 알맞은 수는 무엇일까요?',
      visual: function () { return eq(['□', '+', '3', '=', '7']); },
      opts: mkNum(4, [3, 5, 10], 0, '').opts, ans: 0,
      note: '□ + 3 = 7 → □는 7보다 3만큼 작은 수예요. 7 - 3 = <b>4</b>!',
      explain: '7 - 3 = 4예요.',
      chk: { t: 'expr', a: 7, op: '-', b: 3 }
    },
    {
      id: 'a3-2', subunit: 's3-3', kind: 'choice', st: 'as-mixed', label: '심화 3-1',
      prompt: '빈칸에 알맞은 수는 무엇일까요?',
      visual: function () { return eq(['8', '-', '□', '=', '2']); },
      opts: mkNum(6, [4, 5, 10], 2, '').opts, ans: 2,
      note: '8 - □ = 2 → □는 8에서 2를 뺀 수예요. 8 - 2 = <b>6</b>!',
      explain: '8 - 2 = 6이에요.',
      chk: { t: 'expr', a: 8, op: '-', b: 2 }
    },
    {
      id: 'a3-3', subunit: 's3-3', kind: 'choice', st: 'as-story', label: '심화 3-2',
      prompt: '상자에 구슬 3개, 풍선 2개, 블록 4개가 들어 있어요. 모두 몇 개일까요?',
      visual: function () { return grp(['구슬', '풍선', '블록'], [3, 2, 4], ['marble', 'balloon', 'block']); },
      opts: mkNum(9, [7, 8, 10], 1).opts, ans: 1,
      note: '3 + 2 = 5, 5 + 4 = 9 — 차례대로 모으면 <b>9개</b>!',
      explain: '3 + 2 + 4 = 9개예요.',
      chk: { t: 'grpSum' }
    },
    {
      id: 'a3-4', subunit: 's3-3', kind: 'choice', st: 'as-story', label: '심화 3-3',
      prompt: '접시에 사과가 9개 있었어요. 아침에 3개를 먹고, 점심에 2개를 더 먹었어요. 남은 사과는 몇 개일까요?',
      visual: function () { return NV.take(9, 5, 'apple'); },
      opts: mkNum(4, [3, 5, 6], 0).opts, ans: 0,
      note: '먹은 사과는 3 + 2 = 5개예요. 9개에서 5개를 빼면 9 - 5 = <b>4개</b>!',
      explain: '9 - 3 - 2 = 4개예요.',
      chk: { t: 'expr3', a: 9, ops: ['-', '-'], bs: [3, 2] }
    },

    /* ---------- 4단계 단원 평가 Level 1 (5) ---------- */
    {
      id: 'e1-1', subunit: 's4-1', kind: 'choice', st: 'as-add',
      prompt: '<b>3 + 6</b> 을 계산하세요.',
      opts: mkNum(9, [3, 8, 10], 1).opts, ans: 1,
      explain: '3 + 6 = 9예요.',
      chk: { t: 'expr', a: 3, op: '+', b: 6 }
    },
    {
      id: 'e1-2', subunit: 's4-1', kind: 'choice', st: 'as-sub',
      prompt: '<b>7 - 3</b> 을 계산하세요.',
      opts: mkNum(4, [3, 5, 10], 2).opts, ans: 2,
      explain: '7 - 3 = 4예요.',
      chk: { t: 'expr', a: 7, op: '-', b: 3 }
    },
    {
      id: 'e1-3', subunit: 's4-1', kind: 'choice', st: 'as-zero',
      prompt: '<b>5 + 0</b> 을 계산하세요.',
      opts: mkNum(5, [0, 4, 6], 0).opts, ans: 0,
      explain: '5 + 0 = 5예요.',
      chk: { t: 'expr', a: 5, op: '+', b: 0 }
    },
    {
      id: 'e1-4', subunit: 's4-1', kind: 'ox', st: 'as-add',
      prompt: '식이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.',
      visual: function () { return eq(['4', '+', '5', '=', '9']); },
      ans: 'O',
      explain: '4 + 5 = 9가 맞아요!',
      chk: { t: 'oxExpr', a: 4, op: '+', b: 5, res: 9 }
    },
    {
      id: 'e1-5', subunit: 's4-1', kind: 'match', st: 'as-read',
      prompt: '식을 계산해서 답과 이어 보세요.',
      match: {
        left: [{ text: '2 + 3' }, { text: '8 - 5' }, { text: '4 + 4' }, { text: '9 - 2' }],
        right: [{ text: '3' }, { text: '7' }, { text: '5' }, { text: '8' }],
        ans: { 0: 2, 1: 0, 2: 3, 3: 1 }
      },
      explain: '2 + 3 = 5, 8 - 5 = 3, 4 + 4 = 8, 9 - 2 = 7이에요.',
      chk: { t: 'matchExpr' }
    },

    /* ---------- 4단계 단원 평가 Level 2 (5) ---------- */
    {
      id: 'e2-1', subunit: 's4-2', kind: 'ox', st: 'as-zero',
      prompt: '식이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.',
      visual: function () { return eq(['6', '-', '0', '=', '0']); },
      ans: 'X',
      explain: '6 - 0 = 6이에요. 0을 빼면 아무것도 줄지 않아요.',
      chk: { t: 'oxExpr', a: 6, op: '-', b: 0, res: 0 }
    },
    {
      id: 'e2-2', subunit: 's4-2', kind: 'ox', st: 'as-zero',
      prompt: '식이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.',
      visual: function () { return eq(['9', '+', '0', '=', '9']); },
      ans: 'O',
      explain: '9 + 0 = 9가 맞아요!',
      chk: { t: 'oxExpr', a: 9, op: '+', b: 0, res: 9 }
    },
    {
      id: 'e2-3', subunit: 's4-2', kind: 'choice', st: 'as-story',
      prompt: '하늘이는 구슬을 5개 가지고 있었어요. 친구에게 3개를 주었어요. 남은 구슬은 몇 개일까요?',
      visual: function () { return NV.take(5, 3, 'marble'); },
      opts: mkNum(2, [3, 5, 8], 1).opts, ans: 1,
      explain: '5개에서 3개를 주었으므로 5 - 3 = 2개가 남아요.',
      chk: { t: 'expr', a: 5, op: '-', b: 3 }
    },
    {
      id: 'e2-4', subunit: 's4-2', kind: 'steps', st: 'as-mixed',
      prompt: '<b>서술형</b> · 두 접시의 사과를 보고 물음에 답하세요.',
      visual: function () { return grp1(['가', '나'], [4, 3], 'apple'); },
      steps: [
        { q: '① 가 접시의 사과는 몇 개일까요?', opts: ['3개', '4개', '5개'], ans: 1 },
        { q: '② 나 접시의 사과는 몇 개일까요?', opts: ['2개', '3개', '4개'], ans: 1 },
        { q: '③ 두 접시의 사과는 모두 몇 개일까요?', opts: ['6개', '7개', '8개'], ans: 1 }
      ],
      explain: '가: 4개, 나: 3개 → 4 + 3 = 7개예요.',
      chk: { t: 'steps', steps: [{ t: 'grp', i: 0 }, { t: 'grp', i: 1 }, { t: 'grpSum' }] }
    },
    {
      id: 'e2-5', subunit: 's4-2', kind: 'choice', st: 'as-mixed',
      prompt: '어떤 수보다 3만큼 큰 수가 9예요. 어떤 수는 무엇일까요?',
      opts: mkNum(6, [3, 12, 5], 2, '').opts, ans: 2,
      explain: '9보다 3만큼 작은 수예요. 9 - 3 = 6',
      chk: { t: 'expr', a: 9, op: '-', b: 3 }
    }
  ];
  function lineQ() { return NV.numberLine({ min: 0, max: 9, hops: [{ a: 8, b: 5, label: '-3', color: '#0E7A71' }] }); }

  /* ---------- 단원 등록 ---------- */
  registry.push({
    id: 'addsub',
    gradeLabel: '1-1',
    unitLabel: '3단원',
    title: '덧셈과 뺄셈',
    badge: '1-1 · 3단원 덧셈과 뺄셈',
    icon: '➕',
    openingQuestion: '모으면 얼마나 될까?',
    subtitle: '초등 1학년 1학기 수학',
    intro: '모으기·가르기부터 덧셈·뺄셈, 숫자 카드 응용까지 4단계 학습',
    stages: [
      {
        id: 'a1', no: 1, title: '교과서 개념 익히기', short: '개념', color: 'orange',
        desc: '모으기와 가르기, 이야기 만들기, 덧셈과 뺄셈의 뜻을 개념 카드로 배우고 확인해요.',
        subunits: [
          { id: 's1-1', code: '(1)', title: '모으기와 가르기 (1)', concept: { html: conceptMoa1 } },
          { id: 's1-2', code: '(2)', title: '모으기와 가르기 (2)', concept: { html: conceptMoa2 } },
          { id: 's1-3', code: '(3)', title: '이야기 만들기', concept: { html: conceptStory } },
          { id: 's1-4', code: '(4)', title: '덧셈 알아보기', concept: { html: conceptAdd } },
          { id: 's1-5', code: '(5)', title: '뺄셈 알아보기', concept: { html: conceptSub } }
        ]
      },
      {
        id: 'a2', no: 2, title: '기본기 다지기', short: '기본기', color: 'green',
        desc: '덧셈하기, 뺄셈하기, 0이 있는 덧셈과 뺄셈, 덧셈과 뺄셈을 함께 풀어요.',
        subunits: [
          { id: 's2-1', code: '기본 1', title: '덧셈하기' },
          { id: 's2-2', code: '기본 2', title: '뺄셈하기' },
          { id: 's2-3', code: '기본 3', title: '0이 있는 덧셈과 뺄셈' },
          { id: 's2-4', code: '기본 4', title: '덧셈과 뺄셈을 함께' }
        ]
      },
      {
        id: 'a3', no: 3, title: '응용력 기르기', short: '응용력', color: 'teal',
        desc: '응용유형 1·2와 심화유형 3을 쌍둥이·발전 문제로 차근차근 풀어요.',
        subunits: [
          { id: 's3-1', code: '응용 1', title: '덧셈·뺄셈 모르는 수 찾기' },
          { id: 's3-2', code: '응용 2', title: '숫자 카드로 가장 큰 합·차 만들기' },
          { id: 's3-3', code: '심화 3', title: '빈칸 식 추론과 3수 이야기' }
        ]
      },
      {
        id: 'a4', no: 4, title: '단원 평가', short: '단원평가', color: 'navy',
        desc: 'Level 1과 Level 2로 이 단원을 마무리해요.',
        subunits: [
          { id: 's4-1', code: 'Level 1', title: '단원 평가 Level 1' },
          { id: 's4-2', code: 'Level 2', title: '단원 평가 Level 2' }
        ]
      }
    ],
    days: [
      { id: 'd1', label: 'Day 1', title: '모으기와 가르기 (1)·(2)', subunits: ['s1-1', 's1-2'], minutes: 10, tip: '모은 수와 가른 두 수는 같은 전체를 나타내요.' },
      { id: 'd2', label: 'Day 2', title: '이야기 만들기 · 덧셈 알아보기', subunits: ['s1-3', 's1-4'], minutes: 10, tip: '+ 기호는 모으는 기호, = 기호는 같다는 기호예요.' },
      { id: 'd3', label: 'Day 3', title: '뺄셈 알아보기 · 덧셈하기', subunits: ['s1-5', 's2-1'], minutes: 11, tip: '수직선에서 오른쪽으로 가면 더해져요.' },
      { id: 'd4', label: 'Day 4', title: '뺄셈하기 · 0이 있는 덧셈과 뺄셈', subunits: ['s2-2', 's2-3'], minutes: 12, tip: '0을 더하거나 빼면 수가 그대로예요.' },
      { id: 'd5', label: 'Day 5', title: '덧셈과 뺄셈을 함께 · 모르는 수 찾기', subunits: ['s2-4', 's3-1'], minutes: 12, tip: '장면에 맞는 식을 먼저 생각해요.' },
      { id: 'd6', label: 'Day 6', title: '숫자 카드로 합·차 만들기 · 빈칸 식 추론', subunits: ['s3-2', 's3-3'], minutes: 13, tip: '가장 큰 합은 가장 큰 두 수를 골라요.' },
      { id: 'd7', label: 'Day 7', title: '단원 평가 Level 1 · Level 2', subunits: ['s4-1', 's4-2'], minutes: 12, tip: '배운 것을 스스로 확인해요.' }
    ],
    questions: Q
  });
})();
