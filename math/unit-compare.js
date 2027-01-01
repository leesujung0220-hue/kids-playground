/* =====================================================================
   수학 놀이터 — 단원 데이터 모듈: 1-1 · 4단원 「비교하기」
   길이 · 무게 · 넓이 · 담을 수 있는 양을 기준을 맞추어 비교해요.
   모든 비교 그림은 데이터(길이·무게·넓이·물 높이)에서 바로 그려요.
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
  function pencils(items) { return NV.pencils(items, { kind: 'pencil' }); }
  function ribbons(items) { return NV.pencils(items, { kind: 'ribbon' }); }
  function ropes(items) { return NV.ropes(items); }
  function areas(items) {
    var cols = ['#FFD27A', '#8FD0F0', '#A8E0A0', '#FFA9B6'];
    return NV.areas(items.map(function (it, i) { return { label: it.label, w: it.w, h: it.h, color: cols[i % 4] }; }));
  }
  function cups(items) { return NV.cups(items.map(function (it) { return { label: it.label, level: it.level, color: '#6FC3F7' }; })); }
  function vessels(items) { return NV.vessels(items); }
  function scale(l, lb, r, rb) { return NV.scale({ left: { label: l, art: lb || 'ball', weight: 5 }, right: { label: r, art: rb || 'book', weight: 3 } }); }
  /* 무게 순서(order: 무거운 것부터)에서 양팔저울 두 개를 만들어요. */
  function chain(order, ask) {
    var n = order.length, w = {};
    order.forEach(function (l, i) { w[l] = n - i; });
    var h = '<div class="nv-stack">';
    for (var i = 0; i < n - 1; i++) {
      h += '<div class="nv-chain-row">' + NV.scale({
        left: { label: order[i], art: 'ball', weight: w[order[i]] },
        right: { label: order[i + 1], art: 'ball', weight: w[order[i + 1]] }
      }) + '</div>';
    }
    return h + '</div>';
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
  function conceptLength() {
    var h = '<div class="concept-intro">길이를 비교할 때는 <b>한쪽 끝을 맞추어</b> 놓고 반대쪽 끝을 봐요. 반대쪽 끝이 더 멀리 있는 것이 <em>더 긴 것</em>이에요.</div>';
    h += pencils([{ label: '가', len: 4 }, { label: '나', len: 6 }, { label: '다', len: 5 }]);
    h += '<div class="table-wrap"><table class="flat-table"><thead><tr><th>비교하는 말</th><th>뜻</th></tr></thead><tbody>' +
      '<tr><td><b>더 길다</b></td><td><b>반대쪽 끝이 더 멀리 있어요</b></td></tr>' +
      '<tr><td><b>더 짧다</b></td><td><b>반대쪽 끝이 더 가까워요</b></td></tr></tbody></table></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 나(6칸) &gt; 다(5칸) &gt; 가(4칸) — 가장 긴 것은 나, 가장 짧은 것은 가예요.</div>';
    return h;
  }
  function conceptWeight() {
    var h = '<div class="concept-intro">무게를 비교할 때는 <b>양팔저울</b>을 써요. <em>아래로 내려간 쪽</em>이 더 무거운 것이에요.</div>';
    h += '<div class="nv-two"><div class="nv-cap"><b>가가 더 무거워요</b>' + NV.scale({ left: { label: '가', art: 'ball', weight: 5 }, right: { label: '나', art: 'book', weight: 3 } }) + '</div>' +
      '<div class="nv-cap"><b>나가 더 가벼워요</b>' + NV.scale({ left: { label: '가', art: 'block', weight: 2 }, right: { label: '나', art: 'apple', weight: 4 } }) + '</div></div>';
    h += '<div class="table-wrap"><table class="flat-table"><thead><tr><th>비교하는 말</th><th>뜻</th></tr></thead><tbody>' +
      '<tr><td><b>더 무겁다</b></td><td><b>저울 접시가 아래로 내려가요</b></td></tr>' +
      '<tr><td><b>더 가볍다</b></td><td><b>저울 접시가 위로 올라가요</b></td></tr></tbody></table></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 양팔저울은 무거운 쪽으로 <u>기울고</u>, 아래로 내려간 쪽이 더 무거워요.</div>';
    return h;
  }
  function conceptArea() {
    var h = '<div class="concept-intro"><b>넓이</b>는 물건이 차지하는 <b>자리의 크기</b>예요. 같은 크기의 모양으로 덮어 세어 보거나 겹쳐 보며 비교해요.</div>';
    h += areas([{ label: '가', w: 3, h: 2 }, { label: '나', w: 4, h: 2 }, { label: '다', w: 2, h: 2 }]);
    h += '<div class="table-wrap"><table class="flat-table"><thead><tr><th>색종이</th><th>모눈 칸 수</th></tr></thead><tbody>' +
      '<tr><td><b>가</b></td><td><b>3 × 2 = 6칸</b></td></tr>' +
      '<tr><td><b>나</b></td><td><b>4 × 2 = 8칸</b></td></tr>' +
      '<tr><td><b>다</b></td><td><b>2 × 2 = 4칸</b></td></tr></tbody></table></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 모눈 칸 수가 더 많은 색종이가 <u>더 넓어요</u>. 나(8칸) &gt; 가(6칸) &gt; 다(4칸)!</div>';
    return h;
  }
  function conceptVolume() {
    var h = '<div class="concept-intro"><b>담을 수 있는 양</b>은 그릇에 <b>얼마나 많이 들어가는지</b>예요. 같은 크기의 컵에 <b>옮겨 담아</b> 컵의 수를 세어 비교해요.</div>';
    h += cups([{ label: '가', level: 0.9 }, { label: '나', level: 0.5 }, { label: '다', level: 0.7 }]);
    h += vessels([{ label: '가', shape: 'bottle', cap: 3 }, { label: '나', shape: 'jug', cap: 5 }]);
    h += '<div class="table-wrap"><table class="flat-table"><thead><tr><th>비교하는 말</th><th>뜻</th></tr></thead><tbody>' +
      '<tr><td><b>더 많이 담긴다</b></td><td><b>컵에 옮겼을 때 컵 수가 더 많아요</b></td></tr>' +
      '<tr><td><b>더 적게 담긴다</b></td><td><b>컵에 옮겼을 때 컵 수가 더 적어요</b></td></tr></tbody></table></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 그릇 크기가 다르면 <u>같은 크기의 컵</u>으로 옮겨 담아 세어 봐요.</div>';
    return h;
  }

  /* =====================================================================
     문제 목록 (47문항)
     ===================================================================== */
  var Q = [
    /* ---------- 1단계 개념 확인 (4소단원 × 3 = 12) ---------- */
    {
      id: 'c1-1', subunit: 'p1-1', kind: 'choice', st: 'cmp-length',
      prompt: '연필을 나란히 놓았어요. <b>가장 긴 연필</b>은 어느 것일까요?',
      visual: function () { return pencils([{ label: '가', len: 4 }, { label: '나', len: 6 }, { label: '다', len: 5 }]); },
      opts: mk('나', ['가', '다'], 2).opts, ans: 2,
      explain: '가: 4칸, 나: 6칸, 다: 5칸이에요. 가장 긴 연필은 나예요.',
      chk: { t: 'argPick', ns: 'pencils', labels: ['가', '나', '다'], pick: 'max' }
    },
    {
      id: 'c1-2', subunit: 'p1-1', kind: 'choice', st: 'cmp-length',
      prompt: '연필을 나란히 놓았어요. <b>가장 짧은 연필</b>은 어느 것일까요?',
      visual: function () { return pencils([{ label: '가', len: 4 }, { label: '나', len: 6 }, { label: '다', len: 5 }]); },
      opts: mk('가', ['나', '다'], 0).opts, ans: 0,
      explain: '가: 4칸, 나: 6칸, 다: 5칸이에요. 가장 짧은 연필은 가예요.',
      chk: { t: 'argPick', ns: 'pencils', labels: ['가', '나', '다'], pick: 'min' }
    },
    {
      id: 'c1-3', subunit: 'p1-1', kind: 'choice', st: 'cmp-length',
      prompt: '두 물건의 길이를 바르게 비교하려면 어떻게 해야 할까요?',
      opts: mk('한쪽 끝을 맞추어 놓고 비교한다', ['아무렇게나 놓고 본다', '더 굵은 것을 고른다', '색이 더 진한 것을 고른다'], 1).opts, ans: 1,
      explain: '길이는 한쪽 끝을 맞추어 놓고 반대쪽 끝을 비교해요.',
      chk: { t: 'text', v: '한쪽 끝을 맞추어 놓고 비교한다' }
    },
    {
      id: 'c2-1', subunit: 'p1-2', kind: 'choice', st: 'cmp-weight',
      prompt: '양팔저울을 보세요. <b>무거운 것</b>은 어느 것일까요?',
      visual: function () { return NV.scale({ left: { label: '가', art: 'ball', weight: 5 }, right: { label: '나', art: 'book', weight: 3 } }); },
      opts: mk('가', ['나'], 0).opts, ans: 0,
      explain: '가 쪽 접시가 아래로 내려갔어요. 더 무거운 것은 가예요.',
      chk: { t: 'scalePick', pick: 'heavy' }
    },
    {
      id: 'c2-2', subunit: 'p1-2', kind: 'choice', st: 'cmp-weight',
      prompt: '양팔저울을 보세요. <b>가벼운 것</b>은 어느 것일까요?',
      visual: function () { return NV.scale({ left: { label: '가', art: 'block', weight: 2 }, right: { label: '나', art: 'apple', weight: 4 } }); },
      opts: mk('가', ['나'], 1).opts, ans: 1,
      explain: '가 쪽 접시가 위로 올라갔어요. 더 가벼운 것은 가예요.',
      chk: { t: 'scalePick', pick: 'light' }
    },
    {
      id: 'c2-3', subunit: 'p1-2', kind: 'choice', st: 'cmp-weight',
      prompt: '양팔저울에서 <b>무거운 쪽</b>은 어느 쪽으로 기울어질까요?',
      opts: mk('아래로 내려간 쪽', ['위로 올라간 쪽', '기울지 않는다', '가운데로 모인다'], 3).opts, ans: 3,
      explain: '양팔저울은 무거운 쪽으로 기울어져요. 아래로 내려간 쪽이 무거운 것이에요.',
      chk: { t: 'text', v: '아래로 내려간 쪽' }
    },
    {
      id: 'c3-1', subunit: 'p1-3', kind: 'choice', st: 'cmp-area',
      prompt: '모눈 위에 놓인 색종이를 보세요. <b>가장 넓은 색종이</b>는 어느 것일까요?',
      visual: function () { return areas([{ label: '가', w: 3, h: 2 }, { label: '나', w: 4, h: 2 }, { label: '다', w: 2, h: 2 }]); },
      opts: mk('나', ['가', '다'], 1).opts, ans: 1,
      explain: '가: 6칸, 나: 8칸, 다: 4칸이에요. 가장 넓은 색종이는 나예요.',
      chk: { t: 'argPick', ns: 'areas', labels: ['가', '나', '다'], pick: 'max' }
    },
    {
      id: 'c3-2', subunit: 'p1-3', kind: 'choice', st: 'cmp-area',
      prompt: '모눈 위에 놓인 색종이를 보세요. <b>가장 좁은 색종이</b>는 어느 것일까요?',
      visual: function () { return areas([{ label: '가', w: 3, h: 2 }, { label: '나', w: 4, h: 2 }, { label: '다', w: 2, h: 2 }]); },
      opts: mk('다', ['가', '나'], 2).opts, ans: 2,
      explain: '가: 6칸, 나: 8칸, 다: 4칸이에요. 가장 좁은 색종이는 다예요.',
      chk: { t: 'argPick', ns: 'areas', labels: ['가', '나', '다'], pick: 'min' }
    },
    {
      id: 'c3-3', subunit: 'p1-3', kind: 'choice', st: 'cmp-area',
      prompt: '넓이를 비교할 때 <b>알맞은 방법</b>은 어느 것일까요?',
      opts: mk('같은 크기의 모양으로 덮어 세어 본다', ['무게를 달아 본다', '높이만 잰다', '색을 비교한다'], 2).opts, ans: 2,
      explain: '넓이는 같은 크기의 모양으로 덮어 세거나 겹쳐 보며 비교해요.',
      chk: { t: 'text', v: '같은 크기의 모양으로 덮어 세어 본다' }
    },
    {
      id: 'c4-1', subunit: 'p1-4', kind: 'choice', st: 'cmp-volume',
      prompt: '같은 크기의 컵에 물을 담았어요. <b>물이 가장 많은 컵</b>은 어느 것일까요?',
      visual: function () { return cups([{ label: '가', level: 0.9 }, { label: '나', level: 0.5 }, { label: '다', level: 0.7 }]); },
      opts: mk('가', ['나', '다'], 2).opts, ans: 2,
      explain: '물높이가 가장 높은 컵은 가예요.',
      chk: { t: 'argPick', ns: 'cups', labels: ['가', '나', '다'], pick: 'max' }
    },
    {
      id: 'c4-2', subunit: 'p1-4', kind: 'choice', st: 'cmp-volume',
      prompt: '같은 크기의 컵에 물을 담았어요. <b>물이 가장 적은 컵</b>은 어느 것일까요?',
      visual: function () { return cups([{ label: '가', level: 0.9 }, { label: '나', level: 0.5 }, { label: '다', level: 0.7 }]); },
      opts: mk('나', ['가', '다'], 1).opts, ans: 1,
      explain: '물높이가 가장 낮은 컵은 나예요.',
      chk: { t: 'argPick', ns: 'cups', labels: ['가', '나', '다'], pick: 'min' }
    },
    {
      id: 'c4-3', subunit: 'p1-4', kind: 'choice', st: 'cmp-volume',
      prompt: '그릇에 <b>담을 수 있는 양</b>을 비교하는 방법으로 알맞은 것은?',
      opts: mk('같은 크기의 컵에 옮겨 담아 컵의 수를 센다', ['그릇의 색깔을 본다', '손으로 흔들어 본다', '그릇을 거꾸로 뒤집어 본다'], 0).opts, ans: 0,
      explain: '담을 수 있는 양은 같은 크기의 컵에 옮겨 담아 컵의 수를 세어 비교해요.',
      chk: { t: 'text', v: '같은 크기의 컵에 옮겨 담아 컵의 수를 센다' }
    },

    /* ---------- 2단계 기본기 (3소단원 × 4 = 12) ---------- */
    {
      id: 'b1-1', subunit: 'p2-1', kind: 'choice', st: 'cmp-length',
      prompt: '리본을 나란히 놓았어요. <b>가장 긴 리본</b>은 어느 것일까요?',
      visual: function () { return ribbons([{ label: '가', len: 3 }, { label: '나', len: 7 }, { label: '다', len: 5 }, { label: '라', len: 4 }]); },
      opts: mk('나', ['가', '다', '라'], 0).opts, ans: 0,
      explain: '3칸, 7칸, 5칸, 4칸 중에서 가장 긴 리본은 7칸인 나예요.',
      chk: { t: 'argPick', ns: 'pencils', labels: ['가', '나', '다', '라'], pick: 'max' }
    },
    {
      id: 'b1-2', subunit: 'p2-1', kind: 'choice', st: 'cmp-length',
      prompt: '연필을 나란히 놓았어요. <b>가장 짧은 연필</b>은 어느 것일까요?',
      visual: function () { return pencils([{ label: '가', len: 6 }, { label: '나', len: 4 }, { label: '다', len: 8 }]); },
      opts: mk('나', ['가', '다'], 2).opts, ans: 2,
      explain: '가: 6칸, 나: 4칸, 다: 8칸이에요. 가장 짧은 연필은 나예요.',
      chk: { t: 'argPick', ns: 'pencils', labels: ['가', '나', '다'], pick: 'min' }
    },
    {
      id: 'b1-3', subunit: 'p2-1', kind: 'choice', st: 'cmp-area',
      prompt: '모눈 위의 색종이 중에서 <b>가장 넓은 것</b>은 어느 것일까요?',
      visual: function () { return areas([{ label: '가', w: 4, h: 2 }, { label: '나', w: 3, h: 3 }, { label: '다', w: 5, h: 1 }]); },
      opts: mk('나', ['가', '다'], 0).opts, ans: 0,
      explain: '가: 8칸, 나: 9칸, 다: 5칸이에요. 가장 넓은 것은 나예요.',
      chk: { t: 'argPick', ns: 'areas', labels: ['가', '나', '다'], pick: 'max' }
    },
    {
      id: 'b1-4', subunit: 'p2-1', kind: 'choice', st: 'cmp-area',
      prompt: '모눈 위의 색종이 중에서 <b>가장 좁은 것</b>은 어느 것일까요?',
      visual: function () { return areas([{ label: '가', w: 3, h: 1 }, { label: '나', w: 2, h: 2 }, { label: '다', w: 4, h: 2 }]); },
      opts: mk('가', ['나', '다'], 1).opts, ans: 1,
      explain: '가: 3칸, 나: 4칸, 다: 8칸이에요. 가장 좁은 것은 가예요.',
      chk: { t: 'argPick', ns: 'areas', labels: ['가', '나', '다'], pick: 'min' }
    },
    {
      id: 'b2-1', subunit: 'p2-2', kind: 'choice', st: 'cmp-weight',
      prompt: '양팔저울을 보세요. <b>무거운 것</b>은 어느 것일까요?',
      visual: function () { return NV.scale({ left: { label: '가', art: 'ball', weight: 4 }, right: { label: '나', art: 'bag', weight: 6 } }); },
      opts: mk('나', ['가'], 1).opts, ans: 1,
      explain: '나 쪽 접시가 아래로 내려갔어요. 더 무거운 것은 나예요.',
      chk: { t: 'scalePick', pick: 'heavy' }
    },
    {
      id: 'b2-2', subunit: 'p2-2', kind: 'choice', st: 'cmp-weight',
      prompt: '양팔저울을 보세요. <b>가벼운 것</b>은 어느 것일까요?',
      visual: function () { return NV.scale({ left: { label: '가', art: 'book', weight: 5 }, right: { label: '나', art: 'apple', weight: 2 } }); },
      opts: mk('나', ['가'], 0).opts, ans: 0,
      explain: '나 쪽 접시가 위로 올라갔어요. 더 가벼운 것은 나예요.',
      chk: { t: 'scalePick', pick: 'light' }
    },
    {
      id: 'b2-3', subunit: 'p2-2', kind: 'choice', st: 'cmp-volume',
      prompt: '같은 크기의 컵 세 개에 물을 담았어요. <b>물이 가장 많이 담긴 컵</b>은?',
      visual: function () { return cups([{ label: '가', level: 0.8 }, { label: '나', level: 0.4 }, { label: '다', level: 0.6 }]); },
      opts: mk('가', ['나', '다'], 1).opts, ans: 1,
      explain: '물높이가 가장 높은 가 컵에 물이 가장 많이 담겼어요.',
      chk: { t: 'argPick', ns: 'cups', labels: ['가', '나', '다'], pick: 'max' }
    },
    {
      id: 'b2-4', subunit: 'p2-2', kind: 'choice', st: 'cmp-volume',
      prompt: '그릇 옆의 눈금은 <b>같은 크기의 컵</b>으로 몇 컵까지 담기는지 나타내요. <b>가장 많이 담을 수 있는 그릇</b>은?',
      visual: function () { return vessels([{ label: '가', shape: 'bottle', cap: 3 }, { label: '나', shape: 'jug', cap: 5 }, { label: '다', shape: 'bowl', cap: 4 }]); },
      opts: mk('나', ['가', '다'], 0).opts, ans: 0,
      explain: '가: 3컵, 나: 5컵, 다: 4컵 — 가장 많이 담을 수 있는 그릇은 나예요.',
      chk: { t: 'argPick', ns: 'vessels', labels: ['가', '나', '다'], pick: 'max' }
    },
    {
      id: 'b3-1', subunit: 'p2-3', kind: 'match', st: 'cmp-rule',
      prompt: '무엇을 비교하는지 알맞게 이어 보세요.',
      match: {
        left: [{ text: '연필의 길이' }, { text: '사과의 무게' }, { text: '색종이의 넓이' }],
        right: [{ text: '무게' }, { text: '넓이' }, { text: '길이' }],
        ans: { 0: 2, 1: 0, 2: 1 }
      },
      explain: '연필은 길이, 사과는 무게, 색종이는 넓이를 비교해요.',
      chk: { t: 'matchText', pairs: [['연필의 길이', '길이'], ['사과의 무게', '무게'], ['색종이의 넓이', '넓이']] }
    },
    {
      id: 'b3-2', subunit: 'p2-3', kind: 'match', st: 'cmp-rule',
      prompt: '비교하는 말과 어울리는 도구를 이어 보세요.',
      match: {
        left: [{ text: '더 무겁다' }, { text: '더 길다' }, { text: '더 넓다' }],
        right: [{ text: '모눈으로 덮어 세어요' }, { text: '자로 재어요' }, { text: '양팔저울을 써요' }],
        ans: { 0: 2, 1: 1, 2: 0 }
      },
      explain: '무게는 양팔저울, 길이는 자, 넓이는 모눈으로 비교해요.',
      chk: { t: 'matchText', pairs: [['더 무겁다', '양팔저울을 써요'], ['더 길다', '자로 재어요'], ['더 넓다', '모눈으로 덮어 세어요']] }
    },
    {
      id: 'b3-3', subunit: 'p2-3', kind: 'steps', st: 'cmp-length',
      prompt: '<b>서술형</b> · 연필 세 자루를 보고 물음에 답하세요.',
      visual: function () { return pencils([{ label: '가', len: 4 }, { label: '나', len: 7 }, { label: '다', len: 5 }]); },
      steps: [
        { q: '① 가장 긴 연필은 어느 것일까요?', opts: ['가', '나', '다'], ans: 1 },
        { q: '② 가장 짧은 연필은 어느 것일까요?', opts: ['가', '나', '다'], ans: 0 },
        { q: '③ 가장 긴 연필과 가장 짧은 연필은 몇 칸 차이일까요?', opts: ['2칸', '3칸', '4칸'], ans: 1 }
      ],
      explain: '나(7칸)가 가장 길고 가(4칸)가 가장 짧아요. 7 - 4 = 3칸 차이예요.',
      chk: { t: 'steps', steps: [{ t: 'pickMax', ns: 'pencils', labels: ['가', '나', '다'] }, { t: 'pickMin', ns: 'pencils', labels: ['가', '나', '다'] }, { t: 'expr', a: 7, op: '-', b: 4, suffix: '칸' }] }
    },
    {
      id: 'b3-4', subunit: 'p2-3', kind: 'steps', st: 'cmp-area',
      prompt: '<b>서술형</b> · 모눈 색종이 두 장을 보고 물음에 답하세요.',
      visual: function () { return areas([{ label: '가', w: 3, h: 2 }, { label: '나', w: 4, h: 2 }]); },
      steps: [
        { q: '① 가 색종이는 모눈 몇 칸일까요?', opts: ['5칸', '6칸', '7칸'], ans: 1 },
        { q: '② 나 색종이는 모눈 몇 칸일까요?', opts: ['6칸', '7칸', '8칸'], ans: 2 },
        { q: '③ 더 넓은 색종이는 어느 것일까요?', opts: ['가', '나'], ans: 1 }
      ],
      explain: '가: 6칸, 나: 8칸이에요. 8 > 6 이므로 더 넓은 색종이는 나예요.',
      chk: { t: 'steps', steps: [{ t: 'area', i: 0 }, { t: 'area', i: 1 }, { t: 'text', v: '나' }] }
    },

    /* ---------- 3단계 응용력 (3소단원 × 4 = 12) ---------- */
    {
      id: 'a1-1', subunit: 'p3-1', kind: 'choice', st: 'cmp-curve', label: '응용유형 1',
      prompt: '모눈 위에 줄을 놓았어요. 모눈 한 칸을 1이라고 할 때, <b>더 긴 줄</b>은 어느 것일까요?',
      visual: function () { return ropes([{ label: '가', path: 'RRDDRR', color: '#0E7A71' }, { label: '나', path: 'RRRRR', color: '#B5540B' }]); },
      opts: mk('가', ['나', '두 줄의 길이가 같다'], 2).opts, ans: 2,
      note: '구부러진 줄도 <b>한 칸씩 세어</b> 보면 돼요. 가는 6칸, 나는 5칸 → <b>가</b>가 더 길어요!',
      explain: '가는 6칸, 나는 5칸이에요. 6 > 5 이므로 가가 더 길어요.',
      chk: { t: 'argPick', ns: 'ropes', labels: ['가', '나'], pick: 'max' }
    },
    {
      id: 'a1-2', subunit: 'p3-1', kind: 'choice', st: 'cmp-curve', label: '쌍둥이 1-1',
      prompt: '모눈 위의 두 줄을 비교했어요. <b>더 긴 줄</b>은 어느 것일까요?',
      visual: function () { return ropes([{ label: '가', path: 'RDRDR', color: '#0E7A71' }, { label: '나', path: 'RRRR', color: '#B5540B' }]); },
      opts: mk('가', ['나', '두 줄의 길이가 같다'], 0).opts, ans: 0,
      note: '가: 계단처럼 놓인 줄도 한 칸씩 세면 5칸, 나: 4칸 → <b>가</b>가 더 길어요!',
      explain: '가는 5칸, 나는 4칸이에요. 가가 더 길어요.',
      chk: { t: 'argPick', ns: 'ropes', labels: ['가', '나'], pick: 'max' }
    },
    {
      id: 'a1-3', subunit: 'p3-1', kind: 'choice', st: 'cmp-curve', label: '발전 1-2',
      prompt: '모눈 위의 줄 세 개 중에서 <b>가장 짧은 줄</b>은 어느 것일까요?',
      visual: function () { return ropes([{ label: '가', path: 'RRR', color: '#0E7A71' }, { label: '나', path: 'RRRD', color: '#B5540B' }, { label: '다', path: 'RRRRR', color: '#44761D' }]); },
      opts: mk('가', ['나', '다'], 1).opts, ans: 1,
      note: '가: 3칸, 나: 4칸, 다: 5칸 → 가장 짧은 줄은 <b>가</b>!',
      explain: '가: 3칸, 나: 4칸, 다: 5칸이에요. 가장 짧은 줄은 가예요.',
      chk: { t: 'argPick', ns: 'ropes', labels: ['가', '나', '다'], pick: 'min' }
    },
    {
      id: 'a1-4', subunit: 'p3-1', kind: 'choice', st: 'cmp-curve', label: '발전 1-3',
      prompt: '나 줄은 가 줄보다 몇 칸 더 길까요?',
      visual: function () { return ropes([{ label: '가', path: 'RRRR', color: '#0E7A71' }, { label: '나', path: 'RRRRR', color: '#B5540B' }]); },
      opts: mkNum(1, [2, 3, 4], 1, '칸').opts, ans: 1,
      note: '가: 4칸, 나: 5칸 → 5 - 4 = <b>1칸</b> 더 길어요!',
      explain: '나 5칸 - 가 4칸 = 1칸이에요.',
      chk: { t: 'ropeDiff', i: 1, j: 0, suffix: '칸' }
    },
    {
      id: 'a2-1', subunit: 'p3-2', kind: 'choice', st: 'cmp-chain', label: '응용유형 2',
      prompt: '수박 가, 나, 다를 양팔저울로 재었어요. <b>가장 무거운 수박</b>은 어느 것일까요?',
      visual: function () { return chain(['가', '나', '다']); },
      opts: mk('가', ['나', '다'], 2).opts, ans: 2,
      note: '저울 ①: 가가 나보다 무거워요. 저울 ②: 나가 다보다 무거워요. 그러므로 가 > 나 > 다 → 가장 무거운 것은 <b>가</b>!',
      explain: '가 > 나 > 다 이므로 가장 무거운 수박은 가예요.',
      chk: { t: 'chain', order: ['가', '나', '다'], ask: 'max' }
    },
    {
      id: 'a2-2', subunit: 'p3-2', kind: 'choice', st: 'cmp-chain', label: '쌍둥이 2-1',
      prompt: '수박 가, 나, 다를 양팔저울로 재었어요. <b>가장 무거운 수박</b>은 어느 것일까요?',
      visual: function () { return chain(['다', '가', '나']); },
      opts: mk('다', ['가', '나'], 1).opts, ans: 1,
      note: '저울 ①: 다가 가보다 무거워요. 저울 ②: 가가 나보다 무거워요. 그러므로 다 > 가 > 나 → 가장 무거운 것은 <b>다</b>!',
      explain: '다 > 가 > 나 이므로 가장 무거운 수박은 다예요.',
      chk: { t: 'chain', order: ['다', '가', '나'], ask: 'max' }
    },
    {
      id: 'a2-3', subunit: 'p3-2', kind: 'choice', st: 'cmp-chain', label: '발전 2-2',
      prompt: '수박 가, 나, 다를 양팔저울로 재었어요. <b>가장 가벼운 수박</b>은 어느 것일까요?',
      visual: function () { return chain(['나', '다', '가']); },
      opts: mk('가', ['나', '다'], 0).opts, ans: 0,
      note: '저울 ①: 나가 다보다 무거워요. 저울 ②: 다가 가보다 무거워요. 그러므로 나 > 다 > 가 → 가장 가벼운 것은 <b>가</b>!',
      explain: '나 > 다 > 가 이므로 가장 가벼운 수박은 가예요.',
      chk: { t: 'chain', order: ['나', '다', '가'], ask: 'min' }
    },
    {
      id: 'a2-4', subunit: 'p3-2', kind: 'choice', st: 'cmp-chain', label: '발전 2-3',
      prompt: '수박 가, 나, 다를 양팔저울로 재었어요. 무게가 <b>무거운 것부터</b> 차례대로 늘어놓은 것은?',
      visual: function () { return chain(['가', '다', '나']); },
      opts: mk('가, 다, 나', ['나, 다, 가', '다, 가, 나', '가, 나, 다'], 1).opts, ans: 1,
      note: '저울 ①: 가가 다보다 무거워요. 저울 ②: 다가 나보다 무거워요. 그러므로 가 > 다 > 나 → <b>가, 다, 나</b> 순서!',
      explain: '가 > 다 > 나 이므로 무거운 것부터 가, 다, 나 순서예요.',
      chk: { t: 'chain', order: ['가', '다', '나'], ask: 'order' }
    },
    {
      id: 'a3-1', subunit: 'p3-3', kind: 'choice', st: 'cmp-pour', label: '심화유형 3',
      prompt: '병에 물을 가득 담았어요. 같은 크기의 컵에 한 컵씩 옮겨 담으면 <b>몇 컵</b>이 될까요?',
      visual: function () { return vessels([{ label: '가', shape: 'bottle', cap: 4 }]); },
      opts: mkNum(4, [3, 5, 6], 1, '컵').opts, ans: 1,
      note: '병 옆의 눈금을 세어 보세요. 1컵, 2컵, 3컵, <b>4컵</b>까지 표시되어 있어요!',
      explain: '병의 눈금이 4컵까지 있으므로 4컵이에요.',
      chk: { t: 'vesselCap', i: 0, suffix: '컵' }
    },
    {
      id: 'a3-2', subunit: 'p3-3', kind: 'choice', st: 'cmp-pour', label: '심화 3-1',
      prompt: '그릇 옆의 눈금은 같은 크기의 컵으로 몇 컵까지 담기는지 나타내요. <b>물을 가장 많이 담을 수 있는 그릇</b>은?',
      visual: function () { return vessels([{ label: '가', shape: 'bottle', cap: 4 }, { label: '나', shape: 'jug', cap: 6 }, { label: '다', shape: 'bowl', cap: 3 }]); },
      opts: mk('나', ['가', '다'], 2).opts, ans: 2,
      note: '가: 4컵, 나: 6컵, 다: 3컵 → 가장 많이 담을 수 있는 그릇은 <b>나</b>!',
      explain: '나 그릇은 6컵까지 담을 수 있어 가장 많아요.',
      chk: { t: 'argPick', ns: 'vessels', labels: ['가', '나', '다'], pick: 'max' }
    },
    {
      id: 'a3-3', subunit: 'p3-3', kind: 'choice', st: 'cmp-pour', label: '심화 3-2',
      prompt: '같은 크기의 컵으로 물을 <b>5컵</b> 담을 수 있는 그릇은 어느 것일까요?',
      visual: function () { return vessels([{ label: '가', shape: 'jug', cap: 3 }, { label: '나', shape: 'bowl', cap: 5 }, { label: '다', shape: 'bottle', cap: 4 }]); },
      opts: mk('나', ['가', '다'], 0).opts, ans: 0,
      note: '가: 3컵, 나: 5컵, 다: 4컵 → 5컵 담을 수 있는 그릇은 <b>나</b>!',
      explain: '나 그릇은 5컵까지 담을 수 있어요.',
      chk: { t: 'vesselEq', v: 5 }
    },
    {
      id: 'a3-4', subunit: 'p3-3', kind: 'choice', st: 'cmp-pour', label: '심화 3-3',
      prompt: '가 병에는 물이 <b>4컵</b>, 나 컵에는 <b>2컵</b>이 들어가요. 가 병의 물을 나 컵에 가득 담아 옮기면 <b>몇 번</b> 만에 다 옮길 수 있을까요?',
      visual: function () { return vessels([{ label: '가', shape: 'bottle', cap: 4 }, { label: '나', shape: 'cup', cap: 2 }]); },
      opts: mkNum(2, [1, 3, 4], 2, '번').opts, ans: 2,
      note: '4컵을 2컵씩 옮기면: 1번(2컵) + 2번(2컵) = 4컵 → <b>2번</b> 만에 다 옮겨요!',
      explain: '4컵을 2컵씩 나누면 2번이에요. 2 + 2 = 4',
      chk: { t: 'vesselDiv', i: 0, j: 1, suffix: '번' }
    },

    /* ---------- 4단계 · 단원 평가 Level 1 (5) ---------- */
    {
      id: 'e1-1', subunit: 'p4-1', kind: 'choice', st: 'cmp-length',
      prompt: '연필 세 자루 중에서 <b>가장 긴 연필</b>은 어느 것일까요?',
      visual: function () { return pencils([{ label: '가', len: 5 }, { label: '나', len: 3 }, { label: '다', len: 6 }]); },
      opts: mk('다', ['가', '나'], 0).opts, ans: 0,
      explain: '가: 5칸, 나: 3칸, 다: 6칸이에요. 가장 긴 연필은 다예요.',
      chk: { t: 'argPick', ns: 'pencils', labels: ['가', '나', '다'], pick: 'max' }
    },
    {
      id: 'e1-2', subunit: 'p4-1', kind: 'choice', st: 'cmp-weight',
      prompt: '양팔저울을 보세요. <b>무거운 것</b>은 어느 것일까요?',
      visual: function () { return NV.scale({ left: { label: '가', art: 'bag', weight: 5 }, right: { label: '나', art: 'apple', weight: 2 } }); },
      opts: mk('가', ['나'], 1).opts, ans: 1,
      explain: '가 쪽 접시가 아래로 내려갔어요. 더 무거운 것은 가예요.',
      chk: { t: 'scalePick', pick: 'heavy' }
    },
    {
      id: 'e1-3', subunit: 'p4-1', kind: 'choice', st: 'cmp-area',
      prompt: '모눈 색종이 중에서 <b>가장 좁은 것</b>은 어느 것일까요?',
      visual: function () { return areas([{ label: '가', w: 2, h: 3 }, { label: '나', w: 4, h: 2 }, { label: '다', w: 1, h: 3 }]); },
      opts: mk('다', ['가', '나'], 1).opts, ans: 1,
      explain: '가: 6칸, 나: 8칸, 다: 3칸이에요. 가장 좁은 것은 다예요.',
      chk: { t: 'argPick', ns: 'areas', labels: ['가', '나', '다'], pick: 'min' }
    },
    {
      id: 'e1-4', subunit: 'p4-1', kind: 'ox', st: 'cmp-rule',
      prompt: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.',
      visual: function () { return bubble('#D6F0C8', '#2B2622', '준호', '무게를 비교할 때는 양팔저울을 사용할 수 있어.'); },
      ans: 'O',
      explain: '무게는 양팔저울로 비교해요. 맞아요!',
      chk: { t: 'ox', v: 'O' }
    },
    {
      id: 'e1-5', subunit: 'p4-1', kind: 'choice', st: 'cmp-volume',
      prompt: '같은 크기의 컵에 물을 담았어요. <b>물이 가장 적은 컵</b>은 어느 것일까요?',
      visual: function () { return cups([{ label: '가', level: 0.9 }, { label: '나', level: 0.6 }, { label: '다', level: 0.3 }]); },
      opts: mk('다', ['가', '나'], 0).opts, ans: 0,
      explain: '물높이가 가장 낮은 다 컵에 물이 가장 적게 담겼어요.',
      chk: { t: 'argPick', ns: 'cups', labels: ['가', '나', '다'], pick: 'min' }
    },

    /* ---------- 4단계 · 단원 평가 Level 2 (6) ---------- */
    {
      id: 'e2-1', subunit: 'p4-2', kind: 'ox', st: 'cmp-length',
      prompt: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.',
      visual: function () { return bubble('#FFE8B8', '#4A3A2A', '지우', '길이가 다른 두 연필은 한쪽 끝을 맞추지 않고 비교해도 정확해.'); },
      ans: 'X',
      explain: '길이는 한쪽 끝을 맞추어 놓고 비교해야 정확해요. 틀렸어요!',
      chk: { t: 'ox', v: 'X' }
    },
    {
      id: 'e2-2', subunit: 'p4-2', kind: 'ox', st: 'cmp-volume',
      prompt: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.',
      visual: function () { return bubble('#E2D6FF', '#2B2622', '하늘', '그릇의 크기가 다르면 같은 크기의 컵에 옮겨 담아 물의 양을 비교해.'); },
      ans: 'O',
      explain: '그릇 크기가 다를 때는 같은 크기의 컵에 옮겨 담아 비교해요. 맞아요!',
      chk: { t: 'ox', v: 'O' }
    },
    {
      id: 'e2-3', subunit: 'p4-2', kind: 'choice', st: 'cmp-curve',
      prompt: '세 친구가 가진 리본의 길이를 모눈으로 재었어요. <b>가장 긴 리본</b>을 가진 친구는?',
      visual: function () { return ropes([{ label: '가', path: 'RRRRRR', color: '#0E7A71' }, { label: '나', path: 'RRRRRRRRR', color: '#B5540B' }, { label: '다', path: 'RRRRRRR', color: '#44761D' }]); },
      opts: mk('나', ['가', '다'], 2).opts, ans: 2,
      explain: '가: 6칸, 나: 9칸, 다: 7칸이에요. 가장 긴 리본은 나예요.',
      chk: { t: 'argPick', ns: 'ropes', labels: ['가', '나', '다'], pick: 'max' }
    },
    {
      id: 'e2-4', subunit: 'p4-2', kind: 'multi', st: 'cmp-pour',
      prompt: '그릇 옆의 눈금은 같은 크기의 컵으로 몇 컵까지 담기는지 나타내요. <b>3컵보다 많이 담을 수 있는 그릇</b>을 모두 고르세요.',
      visual: function () { return vessels([{ label: '가', shape: 'bottle', cap: 4 }, { label: '나', shape: 'jug', cap: 5 }, { label: '다', shape: 'bowl', cap: 2 }]); },
      opts: [{ name: '가' }, { name: '나' }, { name: '다' }], ans: [0, 1],
      explain: '가: 4컵, 나: 5컵, 다: 2컵이에요. 3컵보다 많이 담을 수 있는 그릇은 가와 나예요.',
      chk: { t: 'rangeVessel', x: 3, caps: [4, 5, 2], labels: ['가', '나', '다'] }
    },
    {
      id: 'e2-5', subunit: 'p4-2', kind: 'steps', st: 'cmp-length',
      prompt: '<b>서술형</b> · 연필 세 자루를 보고 물음에 답하세요.',
      visual: function () { return pencils([{ label: '가', len: 7 }, { label: '나', len: 4 }, { label: '다', len: 5 }]); },
      steps: [
        { q: '① 가장 긴 연필은 어느 것일까요?', opts: ['가', '나', '다'], ans: 0 },
        { q: '② 가장 짧은 연필은 어느 것일까요?', opts: ['가', '나', '다'], ans: 1 },
        { q: '③ 가장 긴 연필과 가장 짧은 연필은 몇 칸 차이일까요?', opts: ['2칸', '3칸', '4칸'], ans: 1 }
      ],
      explain: '가(7칸)가 가장 길고 나(4칸)가 가장 짧아요. 7 - 4 = 3칸 차이예요.',
      chk: { t: 'steps', steps: [{ t: 'pickMax', ns: 'pencils', labels: ['가', '나', '다'] }, { t: 'pickMin', ns: 'pencils', labels: ['가', '나', '다'] }, { t: 'expr', a: 7, op: '-', b: 4, suffix: '칸' }] }
    },
    {
      id: 'e2-6', subunit: 'p4-2', kind: 'choice', st: 'cmp-pour',
      prompt: '가 병에는 물이 <b>4컵</b> 들어가고, 나 컵에는 <b>2컵</b> 들어가요. 가 병의 물을 나 컵에 가득 담아 옮기면 <b>몇 컵</b>이 될까요?',
      visual: function () { return vessels([{ label: '가', shape: 'bottle', cap: 4 }, { label: '나', shape: 'cup', cap: 2 }]); },
      opts: mkNum(2, [1, 3, 4], 1, '컵').opts, ans: 1,
      explain: '4컵을 2컵씩 담으면 2번이에요. 즉 2컵이 돼요.',
      chk: { t: 'vesselDiv', i: 0, j: 1, suffix: '컵' }
    }
  ];

  /* ---------- 단원 등록 ---------- */
  registry.push({
    id: 'compare',
    gradeLabel: '1-1',
    unitLabel: '4단원',
    title: '비교하기',
    badge: '1-1 · 4단원 비교하기',
    icon: '⚖️',
    openingQuestion: '어느 것이 더 길고, 더 무거울까?',
    subtitle: '초등 1학년 1학기 수학',
    intro: '길이·무게·넓이·담을 수 있는 양을 비교하고 응용하는 4단계 학습',
    stages: [
      {
        id: 'c1', no: 1, title: '교과서 개념 익히기', short: '개념', color: 'orange',
        desc: '개념 카드로 길이, 무게, 넓이, 담을 수 있는 양을 비교하는 방법을 배우고 확인해요.',
        subunits: [
          { id: 'p1-1', code: '(1)', title: '길이 비교', concept: { html: conceptLength } },
          { id: 'p1-2', code: '(2)', title: '무게 비교', concept: { html: conceptWeight } },
          { id: 'p1-3', code: '(3)', title: '넓이 비교', concept: { html: conceptArea } },
          { id: 'p1-4', code: '(4)', title: '담을 수 있는 양 비교', concept: { html: conceptVolume } }
        ]
      },
      {
        id: 'c2', no: 2, title: '기본기 다지기', short: '기본기', color: 'green',
        desc: '가장 긴·짧은 것, 무거운·가벼운 것, 넓은·좁은 것, 많이·적게 담기는 것을 찾아요.',
        subunits: [
          { id: 'p2-1', code: '기본 1', title: '가장 긴 것·짧은 것, 넓은 것·좁은 것' },
          { id: 'p2-2', code: '기본 2', title: '무거운 것·가벼운 것, 많이 담기는 것' },
          { id: 'p2-3', code: '기본 3', title: '선 잇기와 서술형' }
        ]
      },
      {
        id: 'c3', no: 3, title: '응용력 기르기', short: '응용력', color: 'teal',
        desc: '구부러진 줄, 양팔저울 두 번 재기, 그릇 옮겨 붓기를 차근차근 풀어요.',
        subunits: [
          { id: 'p3-1', code: '응용 1', title: '구부러진 줄 길이 비교' },
          { id: 'p3-2', code: '응용 2', title: '양팔저울로 무게 순서 추론' },
          { id: 'p3-3', code: '심화 3', title: '그릇에 담을 수 있는 양 · 옮겨 붓기' }
        ]
      },
      {
        id: 'c4', no: 4, title: '단원 평가', short: '단원평가', color: 'navy',
        desc: 'Level 1과 Level 2로 이 단원을 마무리해요.',
        subunits: [
          { id: 'p4-1', code: 'Level 1', title: '단원 평가 Level 1' },
          { id: 'p4-2', code: 'Level 2', title: '단원 평가 Level 2' }
        ]
      }
    ],
    days: [
      { id: 'd1', label: 'Day 1', title: '길이 비교 · 무게 비교', subunits: ['p1-1', 'p1-2'], minutes: 10, tip: '한쪽 끝을 맞추고, 양팔저울은 아래로 내려간 쪽을 봐요.' },
      { id: 'd2', label: 'Day 2', title: '넓이 비교 · 담을 수 있는 양 비교', subunits: ['p1-3', 'p1-4'], minutes: 10, tip: '모눈 칸 수와 같은 컵의 수로 비교해요.' },
      { id: 'd3', label: 'Day 3', title: '가장 긴 것·짧은 것 · 무거운 것·가벼운 것', subunits: ['p2-1', 'p2-2'], minutes: 12, tip: '세 가지를 세어 보고 가장 큰 것·작은 것을 찾아요.' },
      { id: 'd4', label: 'Day 4', title: '선 잇기·서술형 · 구부러진 줄 길이', subunits: ['p2-3', 'p3-1'], minutes: 12, tip: '구부러진 줄도 한 칸씩 세어요.' },
      { id: 'd5', label: 'Day 5', title: '양팔저울 무게 순서 · 그릇 옮겨 붓기', subunits: ['p3-2', 'p3-3'], minutes: 13, tip: '저울을 이어 보면 무게 순서를 알 수 있어요.' },
      { id: 'd6', label: 'Day 6', title: '단원 평가 Level 1', subunits: ['p4-1'], minutes: 10, tip: '배운 것을 스스로 확인해요.' },
      { id: 'd7', label: 'Day 7', title: '단원 평가 Level 2', subunits: ['p4-2'], minutes: 12, tip: '한 단계 더 깊이 생각하며 도전해요.' }
    ],
    questions: Q
  });
})();
