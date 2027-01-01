/* =====================================================================
   수학 놀이터 — 약점 보강(ms-drill)
   · MS_SKILLS : 유형(스킬) 사전 — 유형 이름·단원·소단원
   · GEN       : 단원별 핵심 유형의 새 변형 문제를 그 자리에서 만들어 내는 오프라인 생성기
                 (숫자·사물·보기 순서를 새로 뽑아 매번 다른 문제를 만듭니다)
   · make(st, n): 생성기가 있으면 새 변형 n문제, 없으면 기존 문제 은행의 같은 유형 문제를
                  보기 순서까지 섞어 변형해 n문제를 돌려줍니다.
   외부 요청 0건 — 모두 이 파일 안에서 계산합니다.
   ===================================================================== */
(function (global) {
  'use strict';
  var A = global.MS_ART, NV = A.NV;

  var SKILLS = {
    /* 2단원 여러 가지 모양 */
    'sh-find': { label: '여러 가지 모양 찾기', unit: 'shapes', sub: 's2-1' },
    'sh-know': { label: '모양의 특징 알기', unit: 'shapes', sub: 's2-2' },
    'sh-make': { label: '블록 작품으로 모양 세기', unit: 'shapes', sub: 's3-1' },
    'sh-count': { label: '모양 세고 비교하기', unit: 'shapes', sub: 's2-3' },
    'sh-rule': { label: '규칙 찾아 길 찾기', unit: 'shapes', sub: 's3-4', alt: 'sh-count' },
    'sh-eval1': { label: '단원 평가 Level 1 (모양)', unit: 'shapes', sub: 's4-1' },
    'sh-eval2': { label: '단원 평가 Level 2 (모양)', unit: 'shapes', sub: 's4-2' },
    /* 1단원 9까지의 수 */
    'n9-count': { label: '개수 세기', unit: 'nums9', sub: 'n2-1' },
    'n9-read': { label: '수 읽기', unit: 'nums9', sub: 'n2-3' },
    'n9-order': { label: '수의 순서', unit: 'nums9', sub: 'n2-1' },
    'n9-pm1': { label: '1만큼 큰 수·작은 수', unit: 'nums9', sub: 'n1-4' },
    'n9-zero': { label: '0 알기', unit: 'nums9', sub: 'n1-5' },
    'n9-cmp': { label: '크기 비교', unit: 'nums9', sub: 'n2-2' },
    'n9-multi': { label: '조건에 맞는 수 모두 고르기', unit: 'nums9', sub: 'n2-2' },
    'n9-app': { label: '가장 많거나 적은 것 찾기', unit: 'nums9', sub: 'n3-1' },
    'n9-card': { label: '숫자 카드로 수 찾기', unit: 'nums9', sub: 'n3-2' },
    /* 3단원 덧셈과 뺄셈 */
    'as-moa': { label: '모으기와 가르기', unit: 'addsub', sub: 's1-1' },
    'as-story': { label: '이야기로 식 만들기', unit: 'addsub', sub: 's1-3' },
    'as-add': { label: '덧셈하기', unit: 'addsub', sub: 's2-1' },
    'as-sub': { label: '뺄셈하기', unit: 'addsub', sub: 's2-2' },
    'as-zero': { label: '0이 있는 덧셈과 뺄셈', unit: 'addsub', sub: 's2-3' },
    'as-mixed': { label: '덧셈과 뺄셈을 함께', unit: 'addsub', sub: 's2-4' },
    'as-read': { label: '식 읽기와 짝꿍 식', unit: 'addsub', sub: 's1-4' },
    'as-card': { label: '숫자 카드로 가장 큰 합·차', unit: 'addsub', sub: 's3-2' },
    /* 4단원 비교하기 */
    'cmp-length': { label: '길이 비교', unit: 'compare', sub: 'p1-1' },
    'cmp-weight': { label: '무게 비교', unit: 'compare', sub: 'p1-2' },
    'cmp-area': { label: '넓이 비교', unit: 'compare', sub: 'p1-3' },
    'cmp-volume': { label: '담을 수 있는 양 비교', unit: 'compare', sub: 'p1-4' },
    'cmp-rule': { label: '비교 방법과 도구', unit: 'compare', sub: 'p2-3' },
    'cmp-curve': { label: '구부러진 줄 길이 비교', unit: 'compare', sub: 'p3-1' },
    'cmp-chain': { label: '양팔저울로 무게 순서 추론', unit: 'compare', sub: 'p3-2' },
    'cmp-pour': { label: '그릇에 담을 수 있는 양·옮겨 붓기', unit: 'compare', sub: 'p3-3' },
    /* 5단원 50까지의 수 */
    'n50-ten': { label: '10 알아보기·10개씩 묶어 세기', unit: 'nums50', sub: 'f1-4' },
    'n50-teen': { label: '십몇 알기', unit: 'nums50', sub: 'f1-2' },
    'n50-bond': { label: '모으기와 가르기 (십몇)', unit: 'nums50', sub: 'f1-3' },
    'n50-count': { label: '50까지 수 세고 읽고 쓰기', unit: 'nums50', sub: 'f2-1' },
    'n50-order': { label: '수의 순서 (50까지)', unit: 'nums50', sub: 'f2-2' },
    'n50-cmp': { label: '크기 비교 (50까지)', unit: 'nums50', sub: 'f2-3' },
    'n50-comp': { label: '10의 보수와 십몇 가르기', unit: 'nums50', sub: 'f3-1' },
    'n50-chart': { label: '수 배열표 추론', unit: 'nums50', sub: 'f3-2' },
    'n50-card': { label: '숫자 카드로 두 자리 수 만들기', unit: 'nums50', sub: 'f3-3' },
    'n50-cond': { label: '조건에 맞는 수 모두 고르기', unit: 'nums50', sub: 'f3-4' }
  };

  /* ---------- 무작위 도우미 ---------- */
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pickOne(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) {
    arr = arr.slice();
    for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  }
  function wrongs(correct, cand, n, min, max) {
    min = min === undefined ? 0 : min; max = max === undefined ? 100 : max;
    var out = [], c = shuffle(cand);
    for (var i = 0; i < c.length && out.length < n; i++) {
      var s = String(c[i]);
      if (c[i] === correct || c[i] < min || c[i] > max) continue;
      if (out.indexOf(s) >= 0) continue;
      out.push(s);
    }
    return out;
  }
  function numWrongs(correct, n, min, max) {
    return wrongs(correct, [correct - 1, correct + 1, correct - 2, correct + 2, correct + 3, correct - 3], n, min, max);
  }
  function mc(correctName, wrongNames) {
    var arr = wrongNames.slice(), n = arr.length + 1, pos = Math.floor(Math.random() * n), out = [];
    for (var i = 0; i < n; i++) out.push({ name: i === pos ? correctName : arr.shift() });
    return { opts: out, ans: pos };
  }
  function numQ(prompt, visual, correct, wrongNames, explain, chk, suffix) {
    var m = mc(String(correct) + (suffix || ''), wrongNames.map(function (w) { return w + (suffix || ''); }));
    return { kind: 'choice', prompt: prompt, visual: visual, opts: m.opts, ans: m.ans, explain: explain, chk: chk };
  }
  function txtQ(prompt, visual, correct, wrongNames, explain, chk) {
    var m = mc(correct, wrongNames);
    return { kind: 'choice', prompt: prompt, visual: visual, opts: m.opts, ans: m.ans, explain: explain, chk: chk };
  }
  function multiQ(prompt, visual, pool, pred, explain, chk) {
    var opts = pool.map(function (v) { return { name: String(v) }; }), ans = [];
    pool.forEach(function (v, i) { if (pred(v)) ans.push(i); });
    return { kind: 'multi', prompt: prompt, visual: visual, opts: opts, ans: ans, explain: explain, chk: chk };
  }
  function labelQ(prompt, visual, labels, ns, targetIdx, explain, chk) {
    var wrongsL = labels.filter(function (_, i) { return i !== targetIdx; });
    var m = mc(labels[targetIdx], wrongsL);
    return { kind: 'choice', prompt: prompt, visual: visual, opts: m.opts, ans: m.ans, explain: explain, chk: chk };
  }
  function shuffleOptsKeepAns(q) {
    // 보기 순서 섞기 (정답 인덱스·매칭도 함께 옮김)
    var c = Object.assign({}, q);
    if (q.chk && q.chk.t === 'cmpSign') return c; // 보기 순서가 chk 식 순서와 짝을 이루므로 그대로 사용
    if ((q.kind === 'choice' || q.kind === 'multi') && q.opts) {
      var perm = shuffle(q.opts.map(function (_, i) { return i; }));
      c.opts = perm.map(function (i) { return q.opts[i]; });
      if (q.kind === 'choice') c.ans = perm.indexOf(q.ans);
      else c.ans = q.ans.map(function (a) { return perm.indexOf(a); }).sort(function (a, b) { return a - b; });
    } else if (q.kind === 'match' && q.match) {
      var permR = shuffle(q.match.right.map(function (_, i) { return i; }));
      var newRight = permR.map(function (i) { return q.match.right[i]; });
      var newAns = {};
      Object.keys(q.match.ans).forEach(function (k) { newAns[k] = permR.indexOf(q.match.ans[k]); });
      c.match = { left: q.match.left.slice(), right: newRight, ans: newAns };
    } else if (q.kind === 'steps' && q.steps) {
      c.steps = q.steps.map(function (st) {
        var permS = shuffle(st.opts.map(function (_, i) { return i; }));
        return { q: st.q, opts: permS.map(function (i) { return st.opts[i]; }), ans: permS.indexOf(st.ans) };
      });
    }
    return c;
  }

  /* =====================================================================
     새 변형 문제 생성기 (단원별 핵심 유형)
     ===================================================================== */
  var GEN = {};

  /* ---------- 1단원 9까지의 수 ---------- */
  var N9_ITEMS = [['apple', '사과', '개', '는'], ['marble', '구슬', '개', '은'], ['star', '별', '개', '은'], ['fish', '물고기', '마리', '는'], ['chick', '병아리', '마리', '는'], ['berry', '딸기', '개', '는'], ['flower', '꽃', '송이', '은'], ['cherry', '체리', '개', '는']];
  GEN['n9-count'] = function () {
    var it = pickOne(N9_ITEMS), n = rnd(2, 9);
    var w = [];
    while (w.length < 3) { var x = rnd(0, 10); if (x !== n && w.indexOf(String(x)) < 0) w.push(String(x)); }
    return numQ('★ ' + it[1] + it[3] + ' 모두 몇 ' + it[2] + '일까요?', function () { return NV.count(it[0], n); }, n, w, it[1] + it[3] + ' 모두 ' + n + it[2] + '예요.', { t: 'count', item: it[0], n: n }, it[2]);
  };
  var N9_WORDS = ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
  GEN['n9-read'] = function () {
    var n = rnd(1, 9), word = N9_WORDS[n - 1];
    var wrong = shuffle(N9_WORDS.filter(function (w) { return w !== word; })).slice(0, 3);
    return txtQ('★ 이 수를 바르게 읽은 것은 어느 것일까요?', function () { return NV.numCards([n]); }, word, wrong, n + '은 "' + word + '"이라고 읽어요.', { t: 'text', v: word });
  };
  GEN['n9-order'] = function () {
    var start = rnd(1, 5), nums = [start, start + 1, start + 2, start + 3, start + 4], blank = rnd(0, 4);
    var expect = nums[blank], arr = nums.slice(); arr[blank] = null;
    var w = numWrongs(expect, 3, 0, 9);
    return numQ('★ 수 배열의 빈칸에 알맞은 수는 무엇일까요?', function () { return NV.strip(arr); }, expect, w, nums.join(', ') + ' — ' + expect + '이 빈칸에 들어가요.', { t: 'stripNext' });
  };
  GEN['n9-pm1'] = function () {
    var big = Math.random() < 0.5, a = big ? rnd(1, 8) : rnd(2, 9), v = big ? a + 1 : a - 1;
    var w = numWrongs(v, 3, 0, 9);
    var hop = big ? { a: a, b: v, label: '+1' } : { a: a, b: v, label: '-1', color: '#0E7A71' };
    return numQ('★ ' + a + '보다 1만큼 ' + (big ? '큰' : '작은') + ' 수는 무엇일까요?', function () { return NV.numberLine({ min: 0, max: 9, hops: [hop] }); }, v, w, a + '보다 1만큼 ' + (big ? '큰' : '작은') + ' 수는 ' + v + '이에요.', { t: 'expr', a: a, op: big ? '+' : '-', b: 1 });
  };
  GEN['n9-zero'] = function () {
    var a = rnd(1, 9), t = rnd(0, 3), v, expr, visual;
    if (t === 0) { v = a; expr = [a, '+', 0]; visual = function () { return NV.combine(a, 0, 'apple'); }; }
    else if (t === 1) { v = a; expr = [a, '-', 0]; visual = null; }
    else if (t === 2) { v = 0; expr = [a, '-', a]; visual = function () { return NV.take(a, a, 'berry'); }; }
    else { v = a; expr = [0, '+', a]; visual = function () { return NV.combine(0, a, 'egg'); }; }
    var w = numWrongs(v, 3, 0, 10);
    if (t === 2) w = wrongs(v, [a, 1, 2], 3, 1, 10);
    return numQ('★ ' + expr[0] + ' ' + expr[1] + ' ' + expr[2] + ' = ?', visual, v, w, expr.join(' ') + ' = ' + v + '이에요.', { t: 'expr', a: expr[0], op: expr[1], b: expr[2] });
  };
  GEN['n9-cmp'] = function () {
    var t = rnd(0, 2);
    if (t === 0) {
      var x = rnd(2, 7);
      var good = x + pickOne([1, 2]);
      var poolU = [x, x - 1, good, Math.max(0, x - 2)];
      return numQ('★ <b>' + x + '보다 큰 수</b>는 어느 것일까요?', null, good, poolU.filter(function (v) { return v !== good; }).map(String), x + '보다 큰 수는 ' + good + '이에요.', { t: 'predPick', pred: 'gt', x: x, pool: poolU });
    } else if (t === 1) {
      var x1 = rnd(2, 8), pool1 = [x1 - 2, x1 - 1, x1, x1 + 1, x1 + 2].filter(function (v) { return v >= 0 && v <= 9; });
      return multiQ('★ <b>' + x1 + '보다 작은 수</b>를 모두 고르세요.', null, pool1, function (v) { return v < x1; }, x1 + '보다 작은 수를 모두 골라요.', { t: 'pred', pred: 'lt', x: x1, pool: pool1 });
    }
    var it = pickOne([['apple', '사과'], ['marble', '구슬'], ['star', '별']]);
    var ns = shuffle([rnd(2, 9), rnd(2, 9), rnd(2, 9)]);
    if (ns[0] === ns[1] || ns[1] === ns[2] || ns[0] === ns[2]) ns = [3, 6, 8];
    var labels = ['가', '나', '다'];
    var maxI = ns.indexOf(Math.max.apply(null, ns));
    return labelQ('★ ' + it[1] + '가 <b>더 많은</b> 곳은 어디일까요?', function () { return NV.countGroups(labels.map(function (l, i) { return { label: l, n: ns[i], item: it[0] }; })); }, labels, ns, maxI, '가: ' + ns[0] + '개, 나: ' + ns[1] + '개, 다: ' + ns[2] + '개 — 가장 많은 곳은 ' + labels[maxI] + '예요.', { t: 'arg', ns: ns, labels: labels, pick: 'max' });
  };
  GEN['n9-multi'] = function () {
    var lo = rnd(1, 5), hi = lo + rnd(2, 3);
    var pool = [lo - 1, lo, lo + 1, hi - 1, hi, hi + 1].filter(function (v, i, a) { return v >= 0 && v <= 9 && a.indexOf(v) === i; });
    return multiQ('★ <b>' + lo + ' &lt; □ &lt; ' + hi + '</b> 에 들어갈 수를 모두 고르세요.', null, pool, function (v) { return v > lo && v < hi; }, lo + '보다 크고 ' + hi + '보다 작은 수를 골라요.', { t: 'range', lo: lo, hi: hi, pool: pool });
  };
  GEN['n9-app'] = function () {
    var it = pickOne([['balloon', '풍선'], ['star', '별'], ['marble', '구슬'], ['berry', '딸기']]);
    var ns = shuffle([rnd(2, 9), rnd(2, 9), rnd(2, 9)]);
    if (ns[0] === ns[1] || ns[1] === ns[2] || ns[0] === ns[2]) ns = [4, 8, 6];
    var labels = ['가', '나', '다'], isMax = Math.random() < 0.5;
    var target = isMax ? ns.indexOf(Math.max.apply(null, ns)) : ns.indexOf(Math.min.apply(null, ns));
    return labelQ('★ ' + it[1] + '가 <b>가장 ' + (isMax ? '많은' : '적은') + '</b> 곳은 어디일까요?', function () { return NV.countGroups(labels.map(function (l, i) { return { label: l, n: ns[i], item: it[0] }; })); }, labels, ns, target, '가: ' + ns[0] + ', 나: ' + ns[1] + ', 다: ' + ns[2] + ' — 가장 ' + (isMax ? '많은' : '적은') + ' 곳은 ' + labels[target] + '예요.', { t: 'arg', ns: ns, labels: labels, pick: isMax ? 'max' : 'min' });
  };
  GEN['n9-card'] = function () {
    var t = rnd(0, 2);
    if (t === 0) {
      var x = rnd(3, 6);
      var low = pickOne([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (v) { return v < x; }));
      var others = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (v) { return v !== x && v !== low; })).slice(0, 2);
      var pool = shuffle([x, low].concat(others));
      return multiQ('★ 숫자 카드 중에서 <b>' + x + '보다 작은 수</b>를 모두 고르세요.', function () { return NV.numCards(pool); }, pool, function (v) { return v < x; }, x + '보다 작은 수를 모두 골라요.', { t: 'pred', pred: 'lt', x: x, pool: pool });
    } else if (t === 1) {
      var cs = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort(function (a, b) { return a - b; });
      var diff = cs[2] - cs[0];
      return numQ('★ 숫자 카드 3장 중에서 <b>가장 큰 수</b>와 <b>가장 작은 수</b>는 몇 만큼 차이가 날까요?', function () { return NV.numCards(cs); }, diff, numWrongs(diff, 3, 0, 10), cs[2] + ' - ' + cs[0] + ' = ' + diff + '이에요.', { t: 'cardDiff', cards: cs });
    }
    var v = rnd(2, 9), big = Math.random() < 0.5, a = big ? v - 1 : v + 1;
    if (a < 0 || a > 9) a = big ? 4 : 6;
    v = big ? a + 1 : a - 1;
    return numQ('★ 어떤 수보다 1만큼 ' + (big ? '큰' : '작은') + ' 수가 ' + v + '예요. 어떤 수는 무엇일까요?', function () { return NV.numCards([null, v]); }, a, numWrongs(a, 3, 0, 9), v + (big ? ' - 1 = ' : ' + 1 = ') + a + '이에요.', { t: 'expr', a: v, op: big ? '-' : '+', b: 1 });
  };

  /* ---------- 3단원 덧셈과 뺄셈 ---------- */
  GEN['as-moa'] = function () {
    var t = rnd(0, 2);
    if (t === 0) { // 모으기
      var a = rnd(1, 4), b = rnd(1, 9 - a), whole = a + b;
      return numQ('★ ' + a + '와 ' + b + '를 <b>모으면</b> 몇일까요?', function () { return NV.tree(null, a, b, { hideTop: true }); }, whole, numWrongs(whole, 3, 0, 9), a + ' + ' + b + ' = ' + whole + '이에요.', { t: 'tree', ask: 'top' });
    }
    var w = rnd(3, 9), l = rnd(1, w - 1), r = w - l;
    if (t === 1) return numQ('★ ' + w + '를 ' + l + '과 몇으로 <b>가를</b> 수 있을까요?', function () { return NV.tree(w, l, null, { hideRight: true }); }, r, numWrongs(r, 3, 0, 9), w + '은 ' + l + '과 ' + r + '로 가를 수 있어요.', { t: 'tree', ask: 'right' });
    return numQ('★ ' + w + '를 몇과 ' + r + '으로 가를 수 있을까요?', function () { return NV.tree(w, null, r, { hideLeft: true }); }, l, numWrongs(l, 3, 0, 9), w + '은 ' + l + '과 ' + r + '로 가를 수 있어요.', { t: 'tree', ask: 'left' });
  };
  GEN['as-add'] = function () {
    var a = rnd(1, 8), b = rnd(1, 9 - a), v = a + b;
    var items = [['apple', '사과'], ['marble', '구슬'], ['block', '블록'], ['star', '별'], ['flower', '꽃']];
    var it = pickOne(items);
    return numQ('★ ' + it[1] + ' ' + a + '개와 ' + b + '개를 모으면 모두 몇 개일까요?', function () { return NV.combine(a, b, it[0]); }, v, numWrongs(v, 3, 0, 10), a + ' + ' + b + ' = ' + v + '이에요.', { t: 'expr', a: a, op: '+', b: b });
  };
  GEN['as-sub'] = function () {
    var a = rnd(2, 9), b = rnd(1, a - 1), v = a - b;
    var items = [['apple', '사과'], ['balloon', '풍선'], ['berry', '딸기'], ['cherry', '체리'], ['chick', '병아리']];
    var it = pickOne(items);
    var kindS = Math.random() < 0.5;
    if (kindS) return numQ('★ ' + it[1] + ' ' + a + '개 중에서 ' + b + '개가 없어졌어요. 남은 ' + it[1] + '는 몇 개일까요?', function () { return NV.take(a, b, it[0]); }, v, numWrongs(v, 3, 0, 10), a + ' - ' + b + ' = ' + v + '이에요.', { t: 'expr', a: a, op: '-', b: b });
    return numQ('★ <b>' + a + ' - ' + b + '</b> 를 계산하세요.', function () { return NV.numberLine({ min: 0, max: 9, hops: [{ a: a, b: v, label: '-' + b, color: '#0E7A71' }] }); }, v, numWrongs(v, 3, 0, 10), a + ' - ' + b + ' = ' + v + '이에요.', { t: 'expr', a: a, op: '-', b: b });
  };
  GEN['as-zero'] = function () {
    var a = rnd(1, 9), t = rnd(0, 3), v, x, op, b;
    if (t === 0) { x = a; op = '+'; b = 0; v = a; } else if (t === 1) { x = a; op = '-'; b = 0; v = a; }
    else if (t === 2) { x = a; op = '-'; b = a; v = 0; } else { x = 0; op = '+'; b = a; v = a; }
    var w = (t === 2) ? wrongs(v, [a, 1, 2], 3, 1, 10) : numWrongs(v, 3, 0, 10);
    return numQ('★ <b>' + x + ' ' + op + ' ' + b + '</b> 을 계산하세요.', null, v, w, x + ' ' + op + ' ' + b + ' = ' + v + '이에요.', { t: 'expr', a: x, op: op, b: b });
  };
  GEN['as-story'] = function () {
    var items = [['apple', '사과'], ['candy', '사탕'], ['marble', '구슬'], ['block', '블록'], ['flower', '꽃']];
    var it = pickOne(items), plus = Math.random() < 0.5;
    if (plus) {
      var a = rnd(1, 8), b = rnd(1, 9 - a), v = a + b;
      return numQ('★ 접시에 ' + it[1] + '가 ' + a + '개 있었어요. ' + b + '개를 더 놓았어요. 모두 몇 개일까요?', function () { return NV.combine(a, b, it[0]); }, v, numWrongs(v, 3, 0, 10), a + ' + ' + b + ' = ' + v + '개예요.', { t: 'expr', a: a, op: '+', b: b });
    }
    var a2 = rnd(2, 9), b2 = rnd(1, a2 - 1), v2 = a2 - b2;
    return numQ('★ ' + it[1] + '가 ' + a2 + '개 있었어요. ' + b2 + '개를 먹었어요. 남은 ' + it[1] + '는 몇 개일까요?', function () { return NV.take(a2, b2, it[0]); }, v2, numWrongs(v2, 3, 0, 10), a2 + ' - ' + b2 + ' = ' + v2 + '개예요.', { t: 'expr', a: a2, op: '-', b: b2 });
  };
  GEN['as-mixed'] = function () {
    var t = rnd(0, 2);
    if (t === 0) {
      var b = rnd(1, 6), c = rnd(b + 1, 9), a = c - b;
      return numQ('★ 어떤 수에 ' + b + '를 더했더니 ' + c + '가 되었어요. 어떤 수는 무엇일까요?', function () { return NV.numberLine({ min: 0, max: 9, hops: [{ a: b, b: c, label: '+' + b }] }); }, a, numWrongs(a, 3, 0, 10), c + ' - ' + b + ' = ' + a + '이에요.', { t: 'expr', a: c, op: '-', b: b });
    }
    if (t === 1) {
      var b1 = rnd(1, 6), c1 = rnd(1, 8), a1 = c1 + b1;
      if (a1 > 9) { b1 = 1; a1 = c1 + 1; }
      return numQ('★ 어떤 수에서 ' + b1 + '를 뺐더니 ' + c1 + '가 되었어요. 어떤 수는 무엇일까요?', function () { return NV.numberLine({ min: 0, max: 9, hops: [{ a: a1, b: c1, label: '-' + b1, color: '#0E7A71' }] }); }, a1, numWrongs(a1, 3, 0, 10), c1 + ' + ' + b1 + ' = ' + a1 + '이에요.', { t: 'expr', a: c1, op: '+', b: b1 });
    }
    var x = rnd(4, 9), y = rnd(1, x - 1), s = x + y;
    return numQ('★ <b>' + x + ' + ' + y + ' = ' + s + '</b> 이에요. 같은 두 수 ' + x + '과 ' + y + '로 만든 <b>뺄셈식</b>의 답은?', function () { return null; }, x - y, numWrongs(x - y, 3, 0, 9), x + ' - ' + y + ' = ' + (x - y) + '이에요.', { t: 'expr', a: x, op: '-', b: y });
  };
  GEN['as-card'] = function () {
    // 4장 카드: 가장 큰 두 수의 합이 9 이하가 되게 뽑기
    var cards;
    do { cards = shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4).sort(function (a, b) { return a - b; }); } while (cards[2] + cards[3] > 9);
    var maxSum = cards[3] + cards[2], minSum = cards[0] + cards[1], maxDiff = cards[3] - cards[0];
    var gap = 99, minDiff = 99;
    for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) { gap = cards[j] - cards[i]; if (gap < minDiff) minDiff = gap; }
    var modes = ['maxSum', 'minSum', 'maxDiff', 'minDiff'], mode = pickOne(modes);
    var v = { maxSum: maxSum, minSum: minSum, maxDiff: maxDiff, minDiff: minDiff }[mode];
    var text = { maxSum: '가장 큰 합', minSum: '가장 작은 합', maxDiff: '가장 큰 차', minDiff: '가장 작은 차' }[mode];
    var chk;
    if (mode === 'maxSum' || mode === 'minSum') chk = { t: 'cardPair', cards: cards, pick: mode };
    else chk = { t: 'cardPair', cards: cards, pick: mode, noSumLimit: true };
    return numQ('★ 숫자 카드 4장 중에서 <b>2장</b>을 골라 ' + (mode.indexOf('Sum') > 0 ? '더할 때' : '뺄 때') + ', <b>' + text + '</b>은 얼마일까요?', function () { return NV.numCards(cards); }, v, numWrongs(v, 3, 0, 12), text + '은 ' + v + '이에요.', chk);
  };
  GEN['as-read'] = function () {
    var plus = Math.random() < 0.5, a, b, c;
    if (plus) { a = rnd(1, 8); b = rnd(1, 9 - a); c = a + b; }
    else { a = rnd(3, 9); b = rnd(1, a - 2); c = a - b; }
    var op = plus ? '+' : '-', oth = plus ? '-' : '+';
    var p1 = plus ? '는' : '은', p2 = plus ? ' 더하기 ' : ' 빼기 ', p3 = plus ? ' 빼기 ' : ' 더하기 ';
    var correct = a + p2 + b + p1 + c + '과 같습니다';
    var d1 = a + p2 + b + p1 + (c + 1) + '과 같습니다';
    var d2 = a + p3 + b + p1 + c + '과 같습니다';
    var d3 = b + p2 + a + p1 + c + '과 같습니다';
    var ds = [d1, d2, d3].filter(function (x, i, arr) { return x !== correct && arr.indexOf(x) === i; });
    if (ds.length < 3) ds.push(a + '과 ' + b + '의 차는 ' + (c + 2) + '입니다');
    return txtQ('★ <b>' + a + ' ' + op + ' ' + b + ' = ' + c + '</b> 을 바르게 읽은 것은 어느 것일까요?', null, correct, ds.slice(0, 3), correct.replace('과 같습니다', '') + '라고 읽어요.', { t: 'text', v: correct });
  };

  /* ---------- 4단원 비교하기 ---------- */
  function uniqLens(n, min, max) {
    var out = [];
    while (out.length < n) { var v = rnd(min, max); if (out.indexOf(v) < 0) out.push(v); }
    return out;
  }
  GEN['cmp-length'] = function () {
    var lens = uniqLens(3, 1, 8), labels = ['가', '나', '다'], isMax = Math.random() < 0.5;
    var target = isMax ? lens.indexOf(Math.max.apply(null, lens)) : lens.indexOf(Math.min.apply(null, lens));
    var kind = Math.random() < 0.5 ? 'pencil' : 'ribbon';
    return labelQ('★ ' + (kind === 'pencil' ? '연필' : '리본') + '을 나란히 놓았어요. <b>가장 ' + (isMax ? '긴' : '짧은') + '</b> 것은 어느 것일까요?', function () { return NV.pencils(labels.map(function (l, i) { return { label: l, len: lens[i] }; }), { kind: kind }); }, labels, lens, target, '가: ' + lens[0] + ', 나: ' + lens[1] + ', 다: ' + lens[2] + '칸 — 가장 ' + (isMax ? '긴' : '짧은') + ' 것은 ' + labels[target] + '이에요.', { t: 'argPick', ns: 'pencils', labels: labels, pick: isMax ? 'max' : 'min' });
  };
  GEN['cmp-weight'] = function () {
    var wl = rnd(1, 6), wr = rnd(1, 6);
    if (wl === wr) wr = wl === 6 ? 5 : wl + 1;
    var arts = ['ball', 'book', 'apple', 'bag', 'block'];
    var la = pickOne(arts), ra = pickOne(arts.filter(function (x) { return x !== la; }));
    var heavy = wl > wr ? '가' : '나', isHeavy = Math.random() < 0.5;
    var target = isHeavy ? (wl > wr ? 0 : 1) : (wl < wr ? 0 : 1);
    return labelQ('★ 양팔저울을 보세요. <b>' + (isHeavy ? '무거운' : '가벼운') + ' 것</b>은 어느 것일까요?', function () { return NV.scale({ left: { label: '가', art: la, weight: wl }, right: { label: '나', art: ra, weight: wr } }); }, ['가', '나'], [wl, wr], target, (wl > wr ? '가' : '나') + ' 쪽이 더 무거워요.', { t: 'scalePick', pick: isHeavy ? 'heavy' : 'light' });
  };
  GEN['cmp-area'] = function () {
    var dims = [];
    while (dims.length < 3) { var w = rnd(1, 4), h = rnd(1, 3), a = w * h; if (dims.every(function (d) { return d.w * d.h !== a; })) dims.push({ w: w, h: h }); }
    var labels = ['가', '나', '다'], vals = dims.map(function (d) { return d.w * d.h; }), isMax = Math.random() < 0.5;
    var target = isMax ? vals.indexOf(Math.max.apply(null, vals)) : vals.indexOf(Math.min.apply(null, vals));
    return labelQ('★ 모눈 위의 색종이 중에서 <b>가장 ' + (isMax ? '넓은' : '좁은') + '</b> 것은 어느 것일까요?', function () { return NV.areas(labels.map(function (l, i) { return { label: l, w: dims[i].w, h: dims[i].h }; })); }, labels, vals, target, '가: ' + vals[0] + ', 나: ' + vals[1] + ', 다: ' + vals[2] + '칸 — 가장 ' + (isMax ? '넓은' : '좁은') + ' 것은 ' + labels[target] + '이에요.', { t: 'argPick', ns: 'areas', labels: labels, pick: isMax ? 'max' : 'min' });
  };
  GEN['cmp-volume'] = function () {
    var t = rnd(0, 2);
    if (t === 0) {
      var lv = uniqLens(3, 1, 9).map(function (v) { return v / 10; }), labels = ['가', '나', '다'], isMax = Math.random() < 0.5;
      var target = isMax ? lv.indexOf(Math.max.apply(null, lv)) : lv.indexOf(Math.min.apply(null, lv));
      return labelQ('★ 같은 크기의 컵에 물을 담았어요. <b>물이 가장 ' + (isMax ? '많은' : '적은') + ' 컵</b>은?', function () { return NV.cups(labels.map(function (l, i) { return { label: l, level: lv[i] }; })); }, labels, lv, target, '물높이가 가장 ' + (isMax ? '높은' : '낮은') + ' 컵은 ' + labels[target] + '예요.', { t: 'argPick', ns: 'cups', labels: labels, pick: isMax ? 'max' : 'min' });
    }
    var shapes = ['bottle', 'jug', 'bowl'], caps = uniqLens(3, 2, 6), labels2 = ['가', '나', '다'];
    var kinds = shuffle(shapes).slice(0, 3);
    if (t === 1) {
      var isMax2 = Math.random() < 0.5;
      var target2 = isMax2 ? caps.indexOf(Math.max.apply(null, caps)) : caps.indexOf(Math.min.apply(null, caps));
      return labelQ('★ 눈금은 같은 크기의 컵으로 몇 컵 담기는지 나타내요. <b>물을 가장 ' + (isMax2 ? '많이' : '적게') + ' 담을 수 있는 그릇</b>은?', function () { return NV.vessels(labels2.map(function (l, i) { return { label: l, shape: kinds[i], cap: caps[i] }; })); }, labels2, caps, target2, '가: ' + caps[0] + '컵, 나: ' + caps[1] + '컵, 다: ' + caps[2] + '컵이에요.', { t: 'argPick', ns: 'vessels', labels: labels2, pick: isMax2 ? 'max' : 'min' });
    }
    var cap = rnd(2, 6);
    return numQ('★ 그릇에 물을 가득 담았어요. 같은 크기의 컵에 한 컵씩 옮겨 담으면 <b>몇 컵</b>이 될까요?', function () { return NV.vessels([{ label: '가', shape: pickOne(['bottle', 'jug', 'bowl']), cap: cap }]); }, cap, numWrongs(cap, 3, 0, 8), '눈금을 세어 보면 ' + cap + '컵이에요.', { t: 'vesselCap', i: 0, suffix: '컵' }, '컵');
  };
  GEN['cmp-curve'] = function () {
    function path(L) {
      var s = '';
      for (var i = 0; i < L; i++) s += Math.random() < 0.62 ? 'R' : 'D';
      // 맨 앞은 R로 시작해 모양이 안정되게
      if (s[0] !== 'R') s = 'R' + s.slice(1);
      return s;
    }
    var L1 = rnd(3, 7), L2 = rnd(3, 7);
    while (L2 === L1) L2 = rnd(3, 7);
    var p1 = path(L1), p2 = path(L2);
    var labels = ['가', '나'], isMax = Math.random() < 0.5;
    var target = isMax ? (L1 > L2 ? 0 : 1) : (L1 < L2 ? 0 : 1);
    return labelQ('★ 모눈 한 칸을 1이라고 할 때, <b>더 ' + (isMax ? '긴' : '짧은') + ' 줄</b>은 어느 것일까요?', function () { return NV.ropes([{ label: '가', path: p1, color: '#0E7A71' }, { label: '나', path: p2, color: '#B5540B' }]); }, labels, [L1, L2], target, '가는 ' + L1 + '칸, 나는 ' + L2 + '칸이에요.', { t: 'argPick', ns: 'ropes', labels: labels, pick: isMax ? 'max' : 'min' });
  };
  GEN['cmp-chain'] = function () {
    var order = shuffle(['가', '나', '다']);
    var asks = ['max', 'min', 'order'], ask = pickOne(asks);
    var w = { '가': 0, '나': 0, '다': 0 };
    order.forEach(function (l, i) { w[l] = 3 - i; });
    function vis() {
      var h = '<div class="nv-stack">';
      for (var i = 0; i < 2; i++) h += '<div class="nv-chain-row">' + NV.scale({ left: { label: order[i], art: 'ball', weight: w[order[i]] }, right: { label: order[i + 1], art: 'ball', weight: w[order[i + 1]] } }) + '</div>';
      return h + '</div>';
    }
    if (ask === 'order') {
      var correct = order.join(', ');
      var cand = [order.slice().reverse().join(', '), [order[1], order[0], order[2]].join(', '), [order[0], order[2], order[1]].join(', ')];
      return txtQ('★ 무게가 <b>무거운 것부터</b> 차례대로 늘어놓은 것은?', vis, correct, cand, '저울을 이어 보면 ' + correct + ' 순서예요.', { t: 'chain', order: order, ask: 'order' });
    }
    var target = ask === 'max' ? 0 : 2, labels = ['가', '나', '다'];
    var tIdx = labels.indexOf(order[target]);
    var wrongL = labels.filter(function (_, i) { return i !== tIdx; });
    var m = mc(order[target], wrongL);
    return { kind: 'choice', prompt: '★ 양팔저울로 재었어요. <b>가장 ' + (ask === 'max' ? '무거운' : '가벼운') + ' 수박</b>은?', visual: vis, opts: m.opts, ans: m.ans, explain: '무게 순서는 ' + order.join(' > ') + '예요.', chk: { t: 'chain', order: order, ask: ask } };
  };
  GEN['cmp-pour'] = function () {
    var t = rnd(0, 3);
    var shapes = ['bottle', 'jug', 'bowl'];
    if (t === 0) {
      var cap = rnd(2, 6);
      return numQ('★ 그릇에 물을 가득 담았어요. 같은 크기의 컵에 한 컵씩 옮겨 담으면 <b>몇 컵</b>이 될까요?', function () { return NV.vessels([{ label: '가', shape: pickOne(shapes), cap: cap }]); }, cap, numWrongs(cap, 3, 0, 8), '눈금을 세어 보면 ' + cap + '컵이에요.', { t: 'vesselCap', i: 0, suffix: '컵' }, '컵');
    }
    if (t === 1) {
      var caps = uniqLens(3, 2, 6), labels = ['가', '나', '다'], kinds = shuffle(shapes).slice(0, 3);
      var isMax = Math.random() < 0.5;
      var target = isMax ? caps.indexOf(Math.max.apply(null, caps)) : caps.indexOf(Math.min.apply(null, caps));
      return labelQ('★ 눈금은 같은 크기의 컵으로 몇 컵 담기는지 나타내요. <b>물을 가장 ' + (isMax ? '많이' : '적게') + ' 담을 수 있는 그릇</b>은?', function () { return NV.vessels(labels.map(function (l, i) { return { label: l, shape: kinds[i], cap: caps[i] }; })); }, labels, caps, target, '가: ' + caps[0] + '컵, 나: ' + caps[1] + '컵, 다: ' + caps[2] + '컵이에요.', { t: 'argPick', ns: 'vessels', labels: labels, pick: isMax ? 'max' : 'min' });
    }
    if (t === 2) {
      var caps2 = uniqLens(3, 2, 6), labels2 = ['가', '나', '다'], kinds2 = shuffle(shapes).slice(0, 3);
      var ti = rnd(0, 2);
      return labelQ('★ 같은 크기의 컵으로 물을 <b>' + caps2[ti] + '컵</b> 담을 수 있는 그릇은 어느 것일까요?', function () { return NV.vessels(labels2.map(function (l, i) { return { label: l, shape: kinds2[i], cap: caps2[i] }; })); }, labels2, caps2, ti, caps2[ti] + '컵 담을 수 있는 그릇은 ' + labels2[ti] + '예요.', { t: 'vesselEq', v: caps2[ti] });
    }
    var big = rnd(2, 3), small = rnd(1, big - 1), bigCap = big * small, times = big;
    // bigCap을 smallCap으로 나누면 times번 — cap 범위를 넘지 않게 작은 캡 사용
    bigCap = Math.min(bigCap, 6);
    if (bigCap % small !== 0) { small = 2; bigCap = 6; times = 3; }
    times = bigCap / small;
    return numQ('★ 가 병에는 물이 <b>' + bigCap + '컵</b>, 나 컵에는 <b>' + small + '컵</b>이 들어가요. 가 병의 물을 나 컵에 가득 담아 옮기면 <b>몇 번</b> 만에 다 옮길까요?', function () { return NV.vessels([{ label: '가', shape: 'bottle', cap: bigCap }, { label: '나', shape: 'cup', cap: small }]); }, times, numWrongs(times, 3, 1, 6), bigCap + '컵을 ' + small + '컵씩 나누면 ' + times + '번이에요.', { t: 'vesselDiv', i: 0, j: 1, suffix: '번' }, '번');
  };

  /* ---------- 5단원 50까지의 수 ---------- */
  GEN['n50-ten'] = function () {
    var t = rnd(0, 1), tens = rnd(1, 5);
    if (t === 0) return numQ('★ 10개씩 묶음이 ' + tens + '개예요. 모두 몇 개일까요?', function () { return NV.tenSticks(tens, 0); }, tens * 10, wrongs(tens * 10, [tens, tens * 10 - 10, tens * 10 + 10, tens * 10 + 1], 3, 1, 60), '10개씩 ' + tens + '묶음은 ' + (tens * 10) + '개예요.', { t: 'sticksValue' }, '개');
    var a = rnd(1, 9);
    return numQ('★ ' + a + '개에 1개를 더 넣으면 모두 몇 개가 될까요?', function () { return NV.combine(a, 1, 'apple'); }, a + 1, wrongs(a + 1, [a, a + 2, a - 1], 3, 1, 11), a + ' + 1 = ' + (a + 1) + '이에요.', { t: 'expr', a: a, op: '+', b: 1 }, '개');
  };
  var READ50 = { 11: '십일', 12: '십이', 13: '십삼', 14: '십사', 15: '십오', 16: '십육', 17: '십칠', 18: '십팔', 19: '십구', 20: '이십', 30: '삼십', 40: '사십', 50: '오십' };
  GEN['n50-teen'] = function () {
    var o = rnd(1, 9), v = 10 + o, t = rnd(0, 2);
    if (t === 0) return numQ('★ 10개 묶음 1개와 낱개 ' + o + '개는 모두 몇일까요?', function () { return NV.tenSticks(1, o); }, v, wrongs(v, [o, 10, v + 1, v - 1, o * 10 + 1], 3, 1, 30), '10과 ' + o + '을 모으면 ' + v + '이에요.', { t: 'sticksValue' }, '');
    if (t === 1) {
      var word = READ50[v], others = shuffle(['십일', '십이', '십삼', '십사', '십오', '십육', '십칠', '십팔', '십구', '이십'].filter(function (w) { return w !== word; })).slice(0, 3);
      return txtQ('★ 이 수를 바르게 읽은 것은 어느 것일까요?', function () { return NV.twoDigit(1, o); }, word, others, v + '은 "' + word + '"라고 읽어요.', { t: 'text', v: word });
    }
    return txtQ('★ 10과 ' + o + '을 모은 수를 <b>숫자</b>로 바르게 쓴 것은?', function () { return NV.tenSticks(1, o); }, String(v), wrongs(v, [o * 10 + 1, v + 1, v - 1, v + 2], 3, 1, 30).map(function (x) { return String(x); }), '10과 ' + o + '을 모은 수는 ' + v + '이에요.', { t: 'text', v: String(v) });
  };
  GEN['n50-bond'] = function () {
    var o = rnd(1, 9), w = 10 + o, t = rnd(0, 2);
    if (t === 0) return numQ('★ ' + w + '은 10과 몇으로 가를 수 있을까요?', function () { return NV.tree(w, 10, null, { hideRight: true }); }, o, numWrongs(o, 3, 0, 10), w + '은 10과 ' + o + '으로 가를 수 있어요.', { t: 'tree', ask: 'right' }, '');
    if (t === 1) return numQ('★ 10과 ' + o + '을 모으면 몇일까요?', function () { return NV.tree(null, 10, o, { hideTop: true }); }, w, wrongs(w, [o, 10, w + 1 === 20 ? 19 : w + 1, w - 1], 3, 1, 25), '10과 ' + o + '을 모으면 ' + w + '이에요.', { t: 'tree', ask: 'top' }, '');
    return numQ('★ ' + w + '을 ' + o + '과 몇으로 가를 수 있을까요?', function () { return NV.tree(w, null, o, { hideLeft: true }); }, 10, wrongs(10, [o, 9, 11, 12], 3, 1, 15), w + '은 10과 ' + o + '으로 가를 수 있어요.', { t: 'tree', ask: 'left' }, '');
  };
  GEN['n50-count'] = function () {
    var tens = rnd(2, 5), ones = rnd(1, 9), v = tens * 10 + ones, t = rnd(0, 1);
    if (t === 0) return numQ('★ 10개씩 묶음 ' + tens + '개와 낱개 ' + ones + '개는 모두 몇일까요?', function () { return NV.tenSticks(tens, ones); }, v, wrongs(v, [tens * 10, v + 1, v - 1, ones * 10 + tens], 3, 1, 60), '10개씩 ' + tens + '묶음은 ' + (tens * 10) + ', 낱개 ' + ones + '개를 더하면 ' + v + '이에요.', { t: 'sticksValue' }, '');
    var word = READ50[tens * 10] || '사십';
    var tt = rnd(0, 1);
    if (tt === 0) {
      var others = shuffle(['이십', '삼십', '사십', '오십'].filter(function (x) { return x !== word; })).slice(0, 3);
      return txtQ('★ 이 수를 바르게 읽은 것은 어느 것일까요?', function () { return NV.twoDigit(tens, 0); }, word, others, (tens * 10) + '은 "' + word + '"라고 읽어요.', { t: 'text', v: word });
    }
    return numQ('★ 10개씩 묶음 ' + tens + '개와 낱개 ' + ones + '개를 <b>숫자</b>로 바르게 쓰면?', function () { return NV.tenSticks(tens, ones); }, v, wrongs(v, [tens * 10, ones * 10 + tens, v + 1, v - 1], 3, 1, 60), '10개씩 ' + tens + '묶음은 ' + (tens * 10) + ', 낱개 ' + ones + '개를 더하면 ' + v + '이에요.', { t: 'sticksValue' }, '');
  };
  GEN['n50-order'] = function () {
    if (Math.random() < 0.55) {
      var start = rnd(1, 44), nums = [start, start + 1, start + 2, start + 3, start + 4], blank = rnd(0, 4), expect = nums[blank];
      var arr = nums.slice(); arr[blank] = null;
      return numQ('★ 수 배열의 빈칸에 알맞은 수는 무엇일까요?', function () { return NV.strip(arr); }, expect, numWrongs(expect, 3, 1, 50), nums.join(', ') + ' — 빈칸에 들어갈 수는 ' + expect + '이에요.', { t: 'stripNext' }, '');
    }
    var t = rnd(0, 1), a = rnd(2, 48), v;
    if (t === 0) { v = a + 1; return numQ('★ <b>' + a + ' 바로 다음</b>에 오는 수는 무엇일까요?', null, v, numWrongs(v, 3, 1, 50), a + ' 다음에 오는 수는 ' + v + '이에요.', { t: 'expr', a: a, op: '+', b: 1 }, ''); }
    var base = rnd(1, 4) * 10; v = base + 10;
    return numQ('★ <b>' + base + '보다 10만큼 큰 수</b>는 무엇일까요?', null, v, wrongs(v, [base - 10, base + 1, base + 20, base + 2, v - 1], 3, 1, 50), base + '보다 10만큼 큰 수는 ' + v + '이에요.', { t: 'expr', a: base, op: '+', b: 10 }, '');
  };
  GEN['n50-cmp'] = function () {
    var a = rnd(11, 49), b = rnd(11, 49);
    while (b === a) b = rnd(11, 49);
    if (Math.random() < 0.5) {
      var big = Math.max(a, b), small = Math.min(a, b);
      return numQ('★ <b>' + big + '과 ' + small + '</b> 중에서 더 큰 수는 어느 것일까요?', null, big, [String(small), '두 수는 같다'], big + ' > ' + small + '이므로 ' + big + '이 더 커요.', { t: 'maxNum', a: big, b: small }, '');
    }
    var ops = ['<', '>'];
    var a2 = rnd(11, 49), b2 = rnd(11, 49);
    while (b2 === a2) b2 = rnd(11, 49);
    var sgn = a2 < b2 ? '<' : '>';
    var correct = a2 + ' ' + sgn + ' ' + b2;
    var used = {}; used[correct] = 1;
    var items = [[correct, [a2, sgn, b2]]];
    var flipSgn = sgn === '<' ? '>' : '<';
    var flip = a2 + ' ' + flipSgn + ' ' + b2;
    if (!used[flip]) { used[flip] = 1; items.push([flip, [a2, flipSgn, b2]]); }
    var tries = 0;
    while (items.length < 4 && tries < 80) {
      tries++;
      var x = rnd(11, 49), y = rnd(11, 49);
      if (x === y) continue;
      var sg = x < y ? '>' : '<';
      var txt = x + ' ' + sg + ' ' + y;
      if (used[txt]) continue;
      used[txt] = 1; items.push([txt, [x, sg, y]]);
    }
    items = shuffle(items);
    var ansIdx = 0;
    items.forEach(function (it, i) { if (it[0] === correct) ansIdx = i; });
    return {
      kind: 'choice', prompt: '★ 두 수의 크기를 <b>바르게</b> 비교한 것은 어느 것일까요?', visual: null,
      opts: items.map(function (it) { return { name: it[0] }; }), ans: ansIdx,
      explain: correct + '가 바른 비교예요.',
      chk: { t: 'cmpSign', exprs: items.map(function (it) { return it[1]; }) }
    };
  };
  GEN['n50-comp'] = function () {
    var a = rnd(1, 9), t = rnd(0, 2);
    if (t === 0) return numQ('★ 10프레임에 구슬이 ' + a + '개 있어요. 10개를 가득 채우려면 <b>몇 개 더</b> 필요할까요?', function () { return NV.tenFrames(0, a); }, 10 - a, numWrongs(10 - a, 3, 0, 10), a + ' + ' + (10 - a) + ' = 10이에요.', { t: 'comp10' }, '개');
    if (t === 1) return numQ('★ <b>' + a + '과 몇</b>을 모으면 10이 될까요?', null, 10 - a, numWrongs(10 - a, 3, 0, 10), a + ' + ' + (10 - a) + ' = 10이에요.', { t: 'comp10', a: a }, '');
    var o = rnd(1, 9), w = 10 + o;
    return numQ('★ <b>' + w + '에서 10을 빼면</b> 몇일까요?', function () { return NV.tree(w, 10, null, { hideRight: true }); }, o, numWrongs(o, 3, 0, 10), w + '은 10과 ' + o + '이므로 ' + w + ' - 10 = ' + o + '이에요.', { t: 'expr', a: w, op: '-', b: 10 }, '');
  };
  GEN['n50-chart'] = function () {
    var m = rnd(2, 49);
    return numQ('★ 1부터 50까지의 수 배열표예요. <b>빈칸</b>에 알맞은 수는 무엇일까요?', function () { return NV.chart50({ from: 1, to: 50, missing: [m] }); }, m, numWrongs(m, 3, 1, 50), '빈칸은 ' + (m - 1) + ' 다음, ' + (m + 1) + ' 앞에 있는 수예요. 답은 ' + m + '.', { t: 'chartBlank' }, '');
  };
  GEN['n50-card'] = function () {
    var d = uniqLens(2, 1, 9), isMax = Math.random() < 0.5;
    var hi = Math.max.apply(null, d), lo = Math.min.apply(null, d);
    var v = isMax ? hi * 10 + lo : lo * 10 + hi, other = isMax ? lo * 10 + hi : hi * 10 + lo;
    if (Math.random() < 0.3) {
      var d3 = uniqLens(3, 1, 9).sort(function (a, b) { return a - b; }), mx = d3[2] * 10 + d3[1];
      return numQ('★ 숫자 카드 <b>3장</b> 중에서 2장을 골라 두 자리 수를 만들 때, <b>가장 큰 수</b>는?', function () { return NV.numCards(d3); }, mx, wrongs(mx, [d3[2] * 10 + d3[0], d3[1] * 10 + d3[2], d3[0] * 10 + d3[2], mx + 10], 3, 10, 99), '가장 큰 두 수 ' + d3[2] + '와 ' + d3[1] + '로 만들면 ' + mx + '예요.', { t: 'cardTwoPick', cards: d3, pick: 'max' }, '');
    }
    var wd = [other, hi * 10 + hi, lo * 10 + lo, v + 10, v - 10].filter(function (x) { return x !== v && x >= 10 && x <= 99; });
    return numQ('★ 숫자 카드 2장을 한 번씩만 써서 만들 수 있는 <b>가장 ' + (isMax ? '큰' : '작은') + ' 두 자리 수</b>는?', function () { return NV.numCards(d); }, v, wrongs(v, wd, 3, 10, 99), '가장 ' + (isMax ? '큰' : '작은') + ' 두 자리 수는 ' + v + '예요.', { t: 'cardTwo', cards: d, pick: isMax ? 'max' : 'min' }, '');
  };
  GEN['n50-cond'] = function () {
    var t = rnd(0, 2);
    if (t === 0) {
      var d = rnd(1, 4), pool = [];
      while (pool.length < 5) { var v = rnd(11, 49); if (pool.indexOf(v) < 0) pool.push(v); }
      if (!pool.some(function (x) { return Math.floor(x / 10) === d; })) pool[0] = d * 10 + rnd(1, 9);
      return multiQ('★ <b>십의 자리 숫자가 ' + d + '</b>인 수를 모두 고르세요.', null, pool, function (x) { return Math.floor(x / 10) === d; }, '십의 자리 숫자가 ' + d + '인 수를 모두 골라요.', { t: 'tensDigit', d: d, pool: pool });
    }
    if (t === 1) {
      var d2 = rnd(1, 8), pool2 = [];
      while (pool2.length < 5) { var v2 = rnd(11, 49); if (pool2.indexOf(v2) < 0) pool2.push(v2); }
      if (!pool2.some(function (x) { return x % 10 === d2; })) pool2[0] = rnd(1, 4) * 10 + d2;
      return multiQ('★ <b>일의 자리 숫자가 ' + d2 + '</b>인 수를 모두 고르세요.', null, pool2, function (x) { return x % 10 === d2; }, '일의 자리 숫자가 ' + d2 + '인 수를 모두 골라요.', { t: 'onesDigit', d: d2, pool: pool2 });
    }
    var x = rnd(15, 40), pool3 = [x - 3, x, x + 2, x + 7, x - 8].filter(function (v) { return v > 10 && v <= 50; });
    return multiQ('★ 10부터 50까지의 수 중에서 <b>' + x + '보다 큰 수</b>를 모두 고르세요.', null, pool3, function (v) { return v > x; }, x + '보다 큰 수를 모두 골라요.', { t: 'pred', pred: 'gt', x: x, pool: pool3 });
  };

  /* =====================================================================
     최종 문제 만들기 · 변형 문제 뽑기
     ===================================================================== */
  var seq = 0;
  function finalize(g, st, meta, i) {
    seq++;
    return {
      id: 'dr-' + st + '-' + seq + '-' + Date.now().toString(36),
      subunit: meta.sub, st: st, kind: g.kind, drill: true,
      prompt: g.prompt, visual: g.visual || null, opts: g.opts, ans: g.ans,
      steps: g.steps, match: g.match, maze: g.maze,
      explain: g.explain, note: g.note || null,
      label: '약점 보강 ' + (i + 1),
      chk: g.chk
    };
  }
  function bankFor(st) {
    var out = [];
    (global.MS_UNITS || []).forEach(function (u) {
      u.questions.forEach(function (q) { if (q.st === st) out.push(q); });
    });
    return out;
  }
  function make(st, count) {
    count = count || 3;
    var meta = SKILLS[st];
    if (!meta) return [];
    var qs = [], keys = {}, prompts = {}, gen = GEN[st], tries = 0;
    if (gen) {
      while (qs.length < count && tries < 80) {
        tries++;
        var g;
        try { g = gen(); } catch (e) { g = null; }
        if (!g) break;
        var key = g.prompt + '|' + (g.opts ? g.opts.map(function (o) { return o.name; }).join(',') : '') + '|' + (g.chk ? JSON.stringify(g.chk) : '');
        if (keys[key]) continue;
        // 같은 문제 문장이 연속으로 겹치지 않도록 다양하게 뽑아요 (공간이 좁으면 40번 뒤에는 허용)
        if (prompts[g.prompt] && tries < 40) continue;
        keys[key] = 1;
        prompts[g.prompt] = 1;
        qs.push(finalize(g, st, meta, qs.length));
      }
    }
    if (qs.length < count) {
      var bank = shuffle(bankFor(st));
      var i = 0, guard = 0;
      while (qs.length < count && guard < 40) {
        guard++;
        var src = bank.length ? bank[i % bank.length] : null;
        i++;
        if (src) {
          var clone = shuffleOptsKeepAns(src);
          var k2 = 'bank|' + src.id + '|' + (clone.opts ? clone.opts.map(function (o) { return o.name; }).join(',') : '') + '|' + (clone.match ? JSON.stringify(clone.match.ans) : '');
          if (keys[k2] && bank.length >= count && guard < bank.length * 2) continue;
          keys[k2] = 1;
          qs.push(finalize(clone, st, meta, qs.length));
        } else if (meta.alt && GEN[meta.alt]) {
          var ag = GEN[meta.alt]();
          if (ag) qs.push(finalize(ag, st, meta, qs.length));
          else break;
        } else break;
      }
    }
    return qs;
  }

  global.MS_SKILLS = SKILLS;
  global.MS_DRILL = {
    skills: SKILLS,
    GEN: GEN,
    make: make,
    bankFor: bankFor,
    shuffleOptsKeepAns: shuffleOptsKeepAns,
    skillLabel: function (st) { return (SKILLS[st] || {}).label || st; },
    unitOf: function (st) { return (SKILLS[st] || {}).unit || null; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
