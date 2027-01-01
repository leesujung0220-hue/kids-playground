/* =====================================================================
   수학 놀이터 — 단원 데이터 모듈: 초1-2 · 5단원 「규칙 찾기」
   2022 개정 초등수학 1학년 2학기
   색·모양 반복 패턴 → 그림·기호 반복 → 수 배열 규칙(커짐·작아짐)
   → 수 배열표 규칙(가로·세로) → 수 배열표 규칙(대각선) → 여러 방법으로 규칙 나타내기
   ===================================================================== */
(function () {
  'use strict';
  var registry = (window.MS_UNITS = window.MS_UNITS || []);
  var G = window.MS_G12_ART;
  var NV = window.MS_ART.NV;
  var K = window.MS_G12_KIT;
  var Q = K.choice, OX = K.ox, MU = K.multi, MA = K.match, ST = K.steps;

  function bubble(bg, hair, who, text) {
    var face = '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35" fill="' + bg + '" class="ln"/>' +
      '<path d="M11 40 C13 16 67 16 69 40 C60 29 47 26 40 26 C33 26 20 29 11 40 Z" fill="' + hair + '"/>' +
      '<circle cx="29" cy="43" r="3.4" fill="#2B2622"/><circle cx="51" cy="43" r="3.4" fill="#2B2622"/>' +
      '<path d="M31 54 Q40 61 49 54" stroke="#2B2622" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
    return '<div class="bubble-wrap"><div class="bubble-face">' + face + '</div>' +
      '<div class="bubble"><b>' + who + '</b><p>' + text + '</p></div></div>';
  }
  function eqLine(s) {
    return '<div class="eq-line">' + s.split(' ').map(function (t) {
      var op = (t === '+' || t === '-' || t === '=');
      return '<span class="eq-cell' + (op ? ' op' : '') + '">' + (t === '-' ? '−' : t) + '</span>';
    }).join('') + '</div>';
  }

  /* ---------- 패턴 조각 (색 + 모양) ---------- */
  var RED = '#FF8A8A', BLU = '#5BB8F5', YEL = '#FFD34D', GRN = '#7BD389', PUR = '#C69BF0';
  function pc(s, c, n) { return { s: s, c: c, cname: n }; }
  var rCir = pc('circle', RED, '빨간 '), bCir = pc('circle', BLU, '파란 '), yCir = pc('circle', YEL, '노란 '), gCir = pc('circle', GRN, '초록 ');
  var rSq = pc('square', RED, '빨간 '), bSq = pc('square', BLU, '파란 '), ySq = pc('square', YEL, '노란 '), gSq = pc('square', GRN, '초록 ');
  var rTri = pc('triangle', RED, '빨간 '), bTri = pc('triangle', BLU, '파란 '), yTri = pc('triangle', YEL, '노란 ');
  var yStar = pc('star', YEL, '노란 '), bStar = pc('star', BLU, '파란 '), rHeart = pc('heart', RED, '빨간 ');
  /* 주기(cycle)를 n칸으로 늘어놓고 blank 칸을 빈칸으로 뺀 패턴 문제 */
  function patQ(cycle, len, blank) {
    var cells = [], keys = [];
    for (var i = 0; i < len; i++) {
      var c = cycle[i % cycle.length];
      keys.push(G.patKey(c));
      cells.push(i === blank ? null : c);
    }
    return {
      v: G.pattern(cells, { blank: blank }),
      chk: { t: 'pattern', keys: keys, cycle: cycle.length, blank: blank, label: G.patLabel(cycle[blank % cycle.length]) }
    };
  }

  /* ---------- 개념 카드 ---------- */
  function concept1() {
    var h = '<div class="concept-intro">같은 모양이나 색이 <em>반복되는 규칙</em>을 찾아보세요. <b>몇 개씩 반복되는지</b> 찾으면 빈칸에 올 모양을 알 수 있어요.</div>';
    h += '<div class="nv-cap"><b>2개씩 반복 — 빨간 동그라미, 파란 네모</b>' + G.pattern([rCir, bSq, rCir, bSq, rCir, bSq]) + '</div>';
    h += '<div class="nv-cap"><b>3개씩 반복 — 빨간 동그라미, 빨간 동그라미, 파란 네모</b>' + G.pattern([rCir, rCir, bSq, rCir, rCir, bSq]) + '</div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 반복되는 묶음(예: 빨간 동그라미, 파란 네모)을 찾은 뒤, 그 묶음을 계속 이어 그려요.</div>';
    return h;
  }
  function concept2() {
    var h = '<div class="concept-intro">그림뿐 아니라 <em>기호(□, △, ○)</em>나 <em>숫자</em>로도 반복 규칙을 나타낼 수 있어요.</div>';
    h += '<div class="nv-cap"><b>그림 무늬</b>' + G.pattern([yStar, rHeart, gCir, yStar, rHeart, gCir]) + '</div>';
    h += '<div class="nv-pill"><b>같은 규칙</b><span>★ ♥ ● → □ △ ○ → 1, 2, 3</span></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 모양은 달라도 <u>반복되는 순서</u>가 같으면 같은 규칙이에요.</div>';
    return h;
  }
  function concept3() {
    var h = '<div class="concept-intro">수를 늘어놓았을 때 <em>얼마씩 커지거나 작아지는지</em> 살펴보세요. 옆에 있는 두 수의 차가 항상 같으면 규칙이 있는 거예요.</div>';
    h += '<div class="nv-cap"><b>2씩 커지는 수 — 4, 6, 8, 10, 12</b>' + NV.strip([4, 6, 8, 10, 12]) + '</div>';
    h += '<div class="nv-cap"><b>3씩 작아지는 수 — 30, 27, 24, 21, 18</b>' + NV.strip([30, 27, 24, 21, 18]) + '</div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 6 − 4 = 2, 8 − 6 = 2, 10 − 8 = 2처럼 <u>차가 항상 2</u>예요. 그래서 2씩 커지는 수예요.</div>';
    return h;
  }
  function concept4() {
    var vals = [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10], [11, 12, 13, 14, 15], [16, 17, 18, 19, 20]];
    var h = '<div class="concept-intro">수 배열표에서는 <b>가로(오른쪽)</b>와 <b>세로(아래)</b> 방향으로 얼마씩 커지는지 봐요.</div>';
    h += G.numChart({ rows: 4, cols: 5, vals: vals, blanks: [], aria: '1부터 20까지 수 배열표' });
    h += '<div class="nv-pill"><b>가로</b><span>오른쪽으로 한 칸 갈 때마다 1씩 커져요.</span></div>';
    h += '<div class="nv-pill"><b>세로</b><span>아래로 한 칸 갈 때마다 5씩 커져요.</span></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 빈칸이 있으면 <u>왼쪽 수 + 오른쪽으로 커지는 수</u>, 또는 <u>위의 수 + 아래로 커지는 수</u>로 구해요.</div>';
    return h;
  }
  function concept5() {
    var vals = [[1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6], [4, 5, 6, 7]];
    var h = '<div class="concept-intro">수 배열표에서 <em>대각선(↘)</em> 방향으로 놓인 수들의 규칙도 찾아보세요.</div>';
    h += G.numChart({ rows: 4, cols: 4, vals: vals, blanks: [], hi: [[0, 0], [1, 1], [2, 2], [3, 3]], aria: '대각선 규칙이 있는 수 배열표' });
    h += '<div class="nv-pill"><b>↘ 대각선</b><span>1, 3, 5, 7 — 2씩 커져요.</span></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 오른쪽으로 1씩 커지고 아래로 1씩 커지면, 오른쪽 아래 대각선으로는 <u>1 + 1 = 2씩</u> 커져요.</div>';
    return h;
  }
  function concept6() {
    var h = '<div class="concept-intro">같은 규칙을 <b>색</b>, <b>모양</b>, <b>기호</b>, <b>숫자</b> 등 <em>여러 방법</em>으로 나타낼 수 있어요.</div>';
    h += '<div class="nv-cap"><b>★ ★ ♥ 가 반복되는 규칙</b>' + G.pattern([yStar, yStar, rHeart, yStar, yStar, rHeart]) + '</div>';
    h += eqLine('□ □ ○ □ □ ○') + eqLine('1 1 2 1 1 2');
    h += '<div class="concept-tip">💡 <b>기억해요!</b> ★ ★ ♥가 반복되면 기호로 <u>□ □ ○</u>, 숫자로 <u>1 1 2</u>라고 나타낼 수 있어요.</div>';
    return h;
  }

  /* =====================================================================
     문제 목록 (52문항)
     ===================================================================== */
  var qs = [];
  var p;
  p = patQ([rCir, bSq], 6, 4);
  qs.push(
    Q({ id: 'c1-1', sub: 'g12u5-c1', st: 'g12-rule-pattern', q: '빈칸에 알맞은 모양은 무엇일까요?', v: p.v, c: '빨간 동그라미', w: ['파란 네모', '빨간 네모', '파란 동그라미'], p: 1, ex: '빨간 동그라미, 파란 네모가 돌아가며 반복돼요. 빈칸은 빨간 동그라미예요.', chk: p.chk })
  );
  p = patQ([rCir, rCir, bSq], 9, 5);
  qs.push(
    Q({ id: 'c1-2', sub: 'g12u5-c1', st: 'g12-rule-pattern', q: '빈칸에 알맞은 모양은 무엇일까요?', v: p.v, c: '파란 네모', w: ['빨간 동그라미', '빨간 네모', '파란 동그라미'], p: 0, ex: '빨간 동그라미 2개와 파란 네모 1개가 3개씩 반복돼요. 빈칸은 파란 네모예요.', chk: p.chk })
  );
  p = patQ([yStar, rHeart, gCir], 6, 5);
  qs.push(
    Q({ id: 'c1-3', sub: 'g12u5-c1', st: 'g12-rule-pattern', q: '빈칸에 알맞은 모양은 무엇일까요?', v: p.v, c: '초록 동그라미', w: ['노란 별', '빨간 하트', '빨간 동그라미'], p: 2, ex: '노란 별, 빨간 하트, 초록 동그라미가 3개씩 반복돼요. 빈칸은 초록 동그라미예요.', chk: p.chk })
  );

  p = patQ([rCir, yTri, bSq, yTri], 8, 6);
  qs.push(
    Q({ id: 'c2-1', sub: 'g12u5-c2', st: 'g12-rule-pic', q: '빈칸에 알맞은 모양은 무엇일까요?', v: p.v, c: '파란 네모', w: ['노란 세모', '빨간 동그라미', '파란 동그라미'], p: 1, ex: '빨간 동그라미, 노란 세모, 파란 네모, 노란 세모가 4개씩 반복돼요. 빈칸은 파란 네모예요.', chk: p.chk })
  );
  p = patQ([bTri, yCir, yCir], 7, 5);
  qs.push(
    Q({ id: 'c2-2', sub: 'g12u5-c2', st: 'g12-rule-pic', q: '빈칸에 알맞은 모양은 무엇일까요?', v: p.v, c: '노란 동그라미', w: ['파란 세모', '빨간 동그라미', '노란 세모'], p: 2, ex: '파란 세모 1개와 노란 동그라미 2개가 3개씩 반복돼요. 빈칸은 노란 동그라미예요.', chk: p.chk })
  );
  p = patQ([rHeart, bCir, bCir, bCir], 8, 5);
  qs.push(
    Q({ id: 'c2-3', sub: 'g12u5-c2', st: 'g12-rule-pic', q: '빈칸에 알맞은 모양은 무엇일까요?', v: p.v, c: '파란 동그라미', w: ['빨간 하트', '빨간 동그라미', '파란 하트'], p: 0, ex: '빨간 하트 1개와 파란 동그라미 3개가 4개씩 반복돼요. 빈칸은 파란 동그라미예요.', chk: p.chk })
  );

  qs.push(
    Q({ id: 'c3-1', sub: 'g12u5-c3', st: 'g12-rule-seq', q: '수의 배열 규칙을 찾고 빈칸에 알맞은 수는 무엇일까요?', v: NV.strip([5, 7, 9, null, 13]), c: '11', w: ['10', '12', '13'], p: 1, ex: '5, 7, 9는 2씩 커져요. 9 + 2 = 11이에요.', chk: { t: 'seq', vals: [5, 7, 9, 11, 13], blank: 3 } }),
    Q({ id: 'c3-2', sub: 'g12u5-c3', st: 'g12-rule-seq', q: '수의 배열 규칙을 찾고 빈칸에 알맞은 수는 무엇일까요?', v: NV.strip([30, 27, null, 21, 18]), c: '24', w: ['23', '25', '27'], p: 0, ex: '30, 27, 24, 21, 18은 3씩 작아져요. 빈칸은 24예요.', chk: { t: 'seq', vals: [30, 27, 24, 21, 18], blank: 2 } }),
    Q({ id: 'c3-3', sub: 'g12u5-c3', st: 'g12-rule-seq', q: '<b>2씩 커지는 수의 배열</b>은 어느 것일까요?', c: '4, 6, 8, 10, 12', w: ['4, 7, 10, 13, 16', '4, 8, 12, 16, 20'], p: 2, ex: '4, 6, 8, 10, 12는 옆에 있는 두 수의 차가 2로 같아요.', chk: { t: 'seqPick', step: 2, opts: [[4, 6, 8, 10, 12], [4, 7, 10, 13, 16], [4, 8, 12, 16, 20]] } })
  );

  var C4 = [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10], [11, 12, 13, 14, 15], [16, 17, 18, 19, 20]];
  qs.push(
    Q({ id: 'c4-1', sub: 'g12u5-c4', st: 'g12-rule-chart', q: '수 배열표에서 빈칸에 알맞은 수는 무엇일까요?', v: G.numChart({ rows: 4, cols: 5, vals: C4, blanks: [[2, 3]] }), c: '14', w: ['13', '15', '19'], p: 2, ex: '오른쪽으로 1씩 커져요. 13 다음 수는 14예요.', chk: { t: 'matrix', rows: 4, cols: 5, vals: C4, blank: [2, 3] } }),
    Q({ id: 'c4-2', sub: 'g12u5-c4', st: 'g12-rule-chart', q: '오른쪽으로 갈수록 2씩 커지는 수 배열표예요. 빈칸에 알맞은 수는 무엇일까요?', v: G.numChart({ rows: 3, cols: 5, vals: [[2, 4, 6, 8, 10], [12, 14, 16, 18, 20], [22, 24, 26, 28, 30]], blanks: [[1, 2]] }), c: '16', w: ['14', '18', '20'], p: 0, ex: '14 다음에 2만큼 큰 수는 16이에요. 아래로는 10씩 커져요.', chk: { t: 'matrix', rows: 3, cols: 5, vals: [[2, 4, 6, 8, 10], [12, 14, 16, 18, 20], [22, 24, 26, 28, 30]], blank: [1, 2] } }),
    Q({ id: 'c4-3', sub: 'g12u5-c4', st: 'g12-rule-chart', q: '아래로 갈수록 5씩 커지는 수 배열표예요. 빈칸에 알맞은 수는 무엇일까요?', v: G.numChart({ rows: 4, cols: 4, vals: [[3, 4, 5, 6], [8, 9, 10, 11], [13, 14, 15, 16], [18, 19, 20, 21]], blanks: [[3, 1]] }), c: '19', w: ['18', '20', '21'], p: 0, ex: '14에서 아래로 5만큼 가면 14 + 5 = 19예요.', chk: { t: 'matrix', rows: 4, cols: 4, vals: [[3, 4, 5, 6], [8, 9, 10, 11], [13, 14, 15, 16], [18, 19, 20, 21]], blank: [3, 1] } })
  );

  var C5 = [[1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6], [4, 5, 6, 7]];
  var C5B = [[2, 4, 6, 8], [4, 6, 8, 10], [6, 8, 10, 12]];
  qs.push(
    Q({ id: 'c5-1', sub: 'g12u5-c5', st: 'g12-rule-chart', q: '오른쪽과 아래로 각각 1씩 커지는 수 배열표예요. 빈칸에 알맞은 수는 무엇일까요?', v: G.numChart({ rows: 4, cols: 4, vals: C5, blanks: [[2, 2]], hi: [[0, 0], [1, 1], [2, 2], [3, 3]] }), c: '5', w: ['4', '6', '7'], p: 2, ex: '왼쪽의 4에서 오른쪽으로 1만큼 큰 수는 5예요. 위의 4보다 1만큼 큰 수도 5예요.', chk: { t: 'matrix', rows: 4, cols: 4, vals: C5, blank: [2, 2] } }),
    Q({ id: 'c5-2', sub: 'g12u5-c5', st: 'g12-rule-chart', q: '오른쪽과 아래로 각각 2씩 커지는 수 배열표예요. 빈칸에 알맞은 수는 무엇일까요?', v: G.numChart({ rows: 3, cols: 4, vals: C5B, blanks: [[1, 2]], hi: [[0, 0], [1, 1], [2, 2]] }), c: '8', w: ['6', '10', '12'], p: 1, ex: '왼쪽의 6에서 2만큼 큰 수는 8이에요. 대각선으로는 4씩 커져요.', chk: { t: 'matrix', rows: 3, cols: 4, vals: C5B, blank: [1, 2] } }),
    Q({ id: 'c5-3', sub: 'g12u5-c5', st: 'g12-rule-chart', q: '수 배열표에서 색칠한 <b>↘ 대각선</b>의 수 1, 3, 5, 7은 몇씩 커지나요?', v: G.numChart({ rows: 4, cols: 4, vals: C5, blanks: [], hi: [[0, 0], [1, 1], [2, 2], [3, 3]] }), c: '2씩', w: ['1씩', '3씩', '4씩'], p: 0, ex: '1, 3, 5, 7은 2씩 커져요. 오른쪽으로 1, 아래로 1씩 커지므로 대각선은 2씩 커져요.', chk: { t: 'diagStep', vals: C5, diag: [[0, 0], [1, 1], [2, 2], [3, 3]] } })
  );

  qs.push(
    Q({ id: 'c6-1', sub: 'g12u5-c6', st: 'g12-rule-rep', q: '<b>★ ★ ♥ ★ ★ ♥</b>가 반복되는 규칙을 <b>□와 ○</b>로 나타내려고 해요. 바르게 나타낸 것은 어느 것일까요?', v: G.pattern([yStar, yStar, rHeart, yStar, yStar, rHeart]), c: '□ □ ○ □ □ ○', w: ['□ ○ ○ □ ○ ○', '□ □ ○ ○ □ □'], p: 1, ex: '별 2개와 하트 1개가 반복되므로 □ □ ○가 반복되게 나타내요.', chk: { t: 'text', v: '□ □ ○ □ □ ○' } }),
    Q({ id: 'c6-2', sub: 'g12u5-c6', st: 'g12-rule-rep', q: '동그라미 2개와 세모 1개가 반복되는 무늬를 <b>숫자</b>로 나타내려고 해요. 바르게 나타낸 것은 어느 것일까요?', v: G.pattern([yCir, yCir, rTri, yCir, yCir, rTri]), c: '1, 1, 2, 1, 1, 2', w: ['1, 2, 1, 2, 1, 2', '1, 1, 1, 2, 2, 2'], p: 0, ex: '동그라미를 1, 세모를 2라고 하면 1, 1, 2가 반복돼요.', chk: { t: 'text', v: '1, 1, 2, 1, 1, 2' } }),
    Q({ id: 'c6-3', sub: 'g12u5-c6', st: 'g12-rule-rep', q: '<b>★ ♥ ★ ♥ ★ ♥</b>처럼 두 가지 모양이 번갈아 반복돼요. 이 규칙을 <b>색</b>으로 나타낸 것으로 알맞은 것은?', v: G.pattern([{ s: 'star', c: YEL }, { s: 'heart', c: BLU }, { s: 'star', c: YEL }, { s: 'heart', c: BLU }, { s: 'star', c: YEL }, { s: 'heart', c: BLU }]), c: '빨강, 파랑, 빨강, 파랑, …', w: ['빨강, 빨강, 파랑, 파랑, …', '빨강, 파랑, 파랑, 빨강, …'], p: 2, ex: '별과 하트가 하나씩 번갈아 반복되므로 빨강, 파랑, 빨강, 파랑, …으로 나타낼 수 있어요.', chk: { t: 'text', v: '빨강, 파랑, 빨강, 파랑, …' } })
  );

  /* ---------- 2단계 기본기 (3소단원 × 4 = 12) ---------- */
  p = patQ([bCir, rTri], 6, 4);
  qs.push(
    Q({ id: 'b1-1', sub: 'g12u5-b1', st: 'g12-rule-pattern', q: '빈칸에 알맞은 모양은 무엇일까요?', v: p.v, c: '파란 동그라미', w: ['빨간 세모', '파란 세모', '빨간 동그라미'], p: 1, ex: '파란 동그라미, 빨간 세모가 2개씩 반복돼요. 빈칸은 파란 동그라미예요.', chk: p.chk })
  );
  p = patQ([gSq, yStar, rCir], 9, 8);
  qs.push(
    Q({ id: 'b1-2', sub: 'g12u5-b1', st: 'g12-rule-pattern', q: '빈칸에 알맞은 모양은 무엇일까요?', v: p.v, c: '빨간 동그라미', w: ['초록 네모', '노란 별', '빨간 별'], p: 0, ex: '초록 네모, 노란 별, 빨간 동그라미가 3개씩 반복돼요. 빈칸은 빨간 동그라미예요.', chk: p.chk })
  );
  p = patQ([rHeart, bCir, bCir, yStar], 8, 6);
  qs.push(
    Q({ id: 'b1-3', sub: 'g12u5-b1', st: 'g12-rule-pattern', q: '빈칸에 알맞은 모양은 무엇일까요?', v: p.v, c: '파란 동그라미', w: ['빨간 하트', '노란 별', '파란 별'], p: 2, ex: '빨간 하트, 파란 동그라미 2개, 노란 별이 4개씩 반복돼요. 빈칸은 파란 동그라미예요.', chk: p.chk })
  );
  p = patQ([rTri, ySq, ySq], 9, 7);
  qs.push(
    Q({ id: 'b1-4', sub: 'g12u5-b1', st: 'g12-rule-pattern', q: '빈칸에 알맞은 모양은 무엇일까요?', v: p.v, c: '노란 네모', w: ['빨간 세모', '노란 세모', '빨간 네모'], p: 0, ex: '빨간 세모 1개와 노란 네모 2개가 3개씩 반복돼요. 빈칸은 노란 네모예요.', chk: p.chk })
  );

  qs.push(
    Q({ id: 'b2-1', sub: 'g12u5-b2', st: 'g12-rule-seq', q: '수의 배열 규칙을 찾고 빈칸에 알맞은 수는 무엇일까요?', v: NV.strip([2, 4, 6, null, 10]), c: '8', w: ['7', '9', '10'], p: 0, ex: '2, 4, 6은 2씩 커져요. 6 + 2 = 8이에요.', chk: { t: 'seq', vals: [2, 4, 6, 8, 10], blank: 3 } }),
    Q({ id: 'b2-2', sub: 'g12u5-b2', st: 'g12-rule-seq', q: '수의 배열 규칙을 찾고 빈칸에 알맞은 수는 무엇일까요?', v: NV.strip([40, 36, 32, null, 24]), c: '28', w: ['27', '29', '30'], p: 2, ex: '40, 36, 32는 4씩 작아져요. 32 − 4 = 28이에요.', chk: { t: 'seq', vals: [40, 36, 32, 28, 24], blank: 3 } }),
    Q({ id: 'b2-3', sub: 'g12u5-b2', st: 'g12-rule-seq', q: '수의 배열 규칙을 찾고 빈칸에 알맞은 수는 무엇일까요?', v: NV.strip([3, 7, 11, null, 19]), c: '15', w: ['14', '16', '19'], p: 1, ex: '3, 7, 11은 4씩 커져요. 11 + 4 = 15예요.', chk: { t: 'seq', vals: [3, 7, 11, 15, 19], blank: 3 } }),
    Q({ id: 'b2-4', sub: 'g12u5-b2', st: 'g12-rule-seq', q: '<b>5씩 커지는 수의 배열</b>에서 10 다음에 오는 수는 무엇일까요?', c: '15', w: ['14', '16', '20'], p: 2, ex: '10 + 5 = 15예요.', chk: { t: 'expr', a: 10, op: '+', b: 5 } })
  );

  var B3A = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]];
  var B3B = [[10, 20, 30, 40], [11, 21, 31, 41], [12, 22, 32, 42]];
  qs.push(
    Q({ id: 'b3-1', sub: 'g12u5-b3', st: 'g12-rule-chart', q: '수 배열표에서 빈칸에 알맞은 수는 무엇일까요?', v: G.numChart({ rows: 3, cols: 4, vals: B3A, blanks: [[1, 2]] }), c: '7', w: ['6', '8', '11'], p: 0, ex: '오른쪽으로 1씩 커져요. 6 다음 수는 7이에요.', chk: { t: 'matrix', rows: 3, cols: 4, vals: B3A, blank: [1, 2] } }),
    Q({ id: 'b3-2', sub: 'g12u5-b3', st: 'g12-rule-chart', q: '아래로 갈수록 1씩 커지는 수 배열표예요. 빈칸에 알맞은 수는 무엇일까요?', v: G.numChart({ rows: 3, cols: 4, vals: B3B, blanks: [[2, 1]] }), c: '22', w: ['21', '23', '32'], p: 1, ex: '21에서 아래로 1만큼 가면 22예요.', chk: { t: 'matrix', rows: 3, cols: 4, vals: B3B, blank: [2, 1] } }),
    MA({ id: 'b3-3', sub: 'g12u5-b3', st: 'g12-rule-seq', q: '수의 배열의 규칙을 찾아 빈칸에 알맞은 수를 이어 보세요.',
      left: [{ text: '1, 3, 5, 7, □' }, { text: '10, 20, 30, □' }, { text: '20, 18, 16, □' }, { text: '5, 10, 15, □' }],
      right: [{ text: '14' }, { text: '20' }, { text: '9' }, { text: '40' }],
      ans: { 0: 2, 1: 3, 2: 0, 3: 1 },
      ex: '1, 3, 5, 7, 9(2씩 커짐) · 10, 20, 30, 40(10씩 커짐) · 20, 18, 16, 14(2씩 작아짐) · 5, 10, 15, 20(5씩 커짐)',
      chk: { t: 'matchSeq', pairs: [[[1, 3, 5, 7, 9], '9'], [[10, 20, 30, 40], '40'], [[20, 18, 16, 14], '14'], [[5, 10, 15, 20], '20']] } }),
    ST({ id: 'b3-4', sub: 'g12u5-b3', st: 'g12-rule-seq', q: '<b>서술형</b> · 두 수의 배열을 보고 물음에 답하세요.', v: NV.strip([6, 12, 18, null, 30]) + NV.strip([50, 45, 40, null, 30]),
      steps: [
        { q: '① 첫째 배열에서 늘어나는 수는 몇씩일까요?', opts: ['6씩', '5씩', '3씩'], ans: 0 },
        { q: '② 첫째 배열의 빈칸에 알맞은 수는?', opts: ['23', '24', '25'], ans: 1 },
        { q: '③ 둘째 배열의 빈칸에 알맞은 수는?', opts: ['34', '35', '36'], ans: 1 }
      ],
      ex: '첫째 배열은 6씩 커져요: 6, 12, 18, 24, 30 → 빈칸은 24예요. 둘째 배열은 5씩 작아져요: 50, 45, 40, 35, 30 → 빈칸은 35예요.',
      chk: { t: 'steps', steps: [{ t: 'seqStep', vals: [6, 12, 18, 24, 30] }, { t: 'seq', vals: [6, 12, 18, 24, 30], blank: 3 }, { t: 'seq', vals: [50, 45, 40, 35, 30], blank: 3 }] } })
  );

  /* ---------- 3단계 응용·심화 (3소단원 × 4 = 12) ---------- */
  p = patQ([bStar, rCir, rCir, ySq], 8, 6);
  qs.push(
    Q({ id: 'a1-1', sub: 'g12u5-a1', st: 'g12-rule-pattern', q: '빈칸에 알맞은 모양은 무엇일까요?', v: p.v, c: '빨간 동그라미', w: ['파란 별', '노란 네모', '파란 동그라미'], p: 3, ex: '파란 별, 빨간 동그라미 2개, 노란 네모가 4개씩 반복돼요. 빈칸은 빨간 동그라미예요.', chk: p.chk })
  );
  p = patQ([rHeart, yStar, yStar], 9, 6);
  qs.push(
    Q({ id: 'a1-2', sub: 'g12u5-a1', st: 'g12-rule-pattern', q: '빈칸에 알맞은 모양은 무엇일까요?', v: p.v, c: '빨간 하트', w: ['노란 별', '노란 하트', '빨간 별'], p: 1, ex: '빨간 하트 1개와 노란 별 2개가 3개씩 반복돼요. 빈칸은 빨간 하트예요.', chk: p.chk })
  );
  qs.push(
    Q({ id: 'a1-3', sub: 'g12u5-a1', st: 'g12-rule-pattern', q: '동그라미, 세모가 번갈아 반복되는 무늬예요. <b>10번째</b>에 오는 모양은 무엇일까요?', v: G.pattern([{ s: 'circle', c: BLU }, { s: 'triangle', c: RED }, { s: 'circle', c: BLU }, { s: 'triangle', c: RED }, { s: 'circle', c: BLU }, { s: 'triangle', c: RED }]), c: '세모', w: ['동그라미'], p: 0, ex: '홀수 번째는 동그라미, 짝수 번째는 세모예요. 10은 짝수이므로 10번째는 세모예요.', chk: { t: 'cyclePick', cycle: ['circle', 'triangle'], pos: 10 } }),
    Q({ id: 'a1-4', sub: 'g12u5-a1', st: 'g12-rule-pattern', q: '세모, 네모, 네모가 반복되는 무늬예요. <b>8번째</b>에 오는 모양은 무엇일까요?', v: G.pattern([{ s: 'triangle', c: RED }, { s: 'square', c: BLU }, { s: 'square', c: BLU }, { s: 'triangle', c: RED }, { s: 'square', c: BLU }, { s: 'square', c: BLU }]), c: '네모', w: ['세모', '동그라미'], p: 1, ex: '세모, 네모, 네모가 3개씩 반복돼요. 8번째는 7번째(세모) 다음이므로 네모예요. (8 = 3×2 + 2)', chk: { t: 'cyclePick', cycle: ['triangle', 'square', 'square'], pos: 8 } })
  );

  var A2A = [[1, 2, 3, 4, 5], [4, 5, 6, 7, 8], [7, 8, 9, 10, 11], [10, 11, 12, 13, 14]];
  var A2B = [[1, 3, 5, 7], [3, 5, 7, 9], [5, 7, 9, 11], [7, 9, 11, 13]];
  var A2C = [[20, 30, 40, 50], [19, 29, 39, 49], [18, 28, 38, 48]];
  var A2D = [[5, 10, 15, 20], [10, 15, 20, 25], [15, 20, 25, 30], [20, 25, 30, 35]];
  qs.push(
    Q({ id: 'a2-1', sub: 'g12u5-a2', st: 'g12-rule-chart', q: '오른쪽으로 1씩, 아래로 3씩 커지는 수 배열표예요. 빈칸에 알맞은 수는 무엇일까요?', v: G.numChart({ rows: 4, cols: 5, vals: A2A, blanks: [[2, 3]] }), c: '10', w: ['9', '11', '13'], p: 0, ex: '9 다음 수는 10이에요. 위의 7보다 3만큼 큰 수라서 10이에요.', chk: { t: 'matrix', rows: 4, cols: 5, vals: A2A, blank: [2, 3] } }),
    Q({ id: 'a2-2', sub: 'g12u5-a2', st: 'g12-rule-chart', q: '오른쪽으로 2씩, 아래로 2씩 커지는 수 배열표예요. 빈칸에 알맞은 수는 무엇일까요?', v: G.numChart({ rows: 4, cols: 4, vals: A2B, blanks: [[3, 2]] }), c: '11', w: ['9', '12', '13'], p: 2, ex: '9 다음 수는 11이에요. 2씩 커져요.', chk: { t: 'matrix', rows: 4, cols: 4, vals: A2B, blank: [3, 2] } }),
    Q({ id: 'a2-3', sub: 'g12u5-a2', st: 'g12-rule-chart', q: '오른쪽으로 10씩 커지고 아래로 1씩 작아지는 수 배열표예요. 빈칸에 알맞은 수는 무엇일까요?', v: G.numChart({ rows: 3, cols: 4, vals: A2C, blanks: [[1, 2]] }), c: '39', w: ['29', '49', '38'], p: 1, ex: '29 다음 수는 39예요. 40보다 1만큼 작은 수예요.', chk: { t: 'matrix', rows: 3, cols: 4, vals: A2C, blank: [1, 2] } }),
    Q({ id: 'a2-4', sub: 'g12u5-a2', st: 'g12-rule-chart', q: '오른쪽과 아래로 각각 5씩 커지는 수 배열표예요. 빈칸에 알맞은 수는 무엇일까요?', v: G.numChart({ rows: 4, cols: 4, vals: A2D, blanks: [[3, 3]] }), c: '35', w: ['30', '40', '25'], p: 0, ex: '30에서 오른쪽으로 5만큼 큰 수는 35예요. 대각선으로는 10씩 커져요.', chk: { t: 'matrix', rows: 4, cols: 4, vals: A2D, blank: [3, 3] } })
  );

  qs.push(
    Q({ id: 'a3-1', sub: 'g12u5-a3', st: 'g12-rule-rep', q: '<b>★ ★ ○ ★ ★ ○</b>가 반복되는 규칙을 기호로 바르게 나타낸 것은 어느 것일까요?', v: G.pattern([yStar, yStar, bCir, yStar, yStar, bCir]), c: '△ △ □ △ △ □', w: ['△ △ △ □ □ □', '△ □ △ □ △ □'], p: 2, ex: '별 2개와 동그라미 1개가 반복되므로 △ △ □가 반복되게 나타내요.', chk: { t: 'text', v: '△ △ □ △ △ □' } }),
    Q({ id: 'a3-2', sub: 'g12u5-a3', st: 'g12-rule-rep', q: '<b>♥ ★ ♥ ★</b>가 반복되는 규칙을 숫자로 나타내면 어느 것일까요?', v: G.pattern([rHeart, yStar, rHeart, yStar]), c: '1, 2, 1, 2', w: ['1, 1, 2, 2', '1, 2, 2, 1'], p: 0, ex: '하트를 1, 별을 2라고 하면 1, 2, 1, 2가 반복돼요.', chk: { t: 'text', v: '1, 2, 1, 2' } }),
    Q({ id: 'a3-3', sub: 'g12u5-a3', st: 'g12-rule-rep', q: '무늬가 어떤 규칙으로 반복되는지 바르게 말한 것은 어느 것일까요?', v: G.pattern([rSq, rSq, bTri, rSq, rSq, bTri]), c: '빨간 네모 2개, 파란 세모 1개가 반복돼요', w: ['빨간 네모 1개, 파란 세모 2개가 반복돼요', '빨간 세모 2개, 파란 네모 1개가 반복돼요'], p: 1, ex: '빨간 네모 2개와 파란 세모 1개가 3개씩 반복돼요.', chk: { t: 'text', v: '빨간 네모 2개, 파란 세모 1개가 반복돼요' } }),
    Q({ id: 'a3-4', sub: 'g12u5-a3', st: 'g12-rule-rep', q: '규칙을 여러 방법으로 나타낸 것으로 <b>바르지 않은 것</b>은 어느 것일까요?', v: G.pattern([rCir, rCir, bTri, rCir, rCir, bTri]), c: '숫자로 나타내기: 1, 2, 1', w: ['색으로 나타내기: 빨강, 빨강, 파랑', '모양으로 나타내기: ○, ○, △'], p: 2, ex: '동그라미를 1, 세모를 2라고 하면 1, 1, 2가 반복돼요. 1, 2, 1은 바르지 않아요.', chk: { t: 'text', v: '숫자로 나타내기: 1, 2, 1' } })
  );

  /* ---------- 4단계 단원 평가 Level 1 (5) ---------- */
  p = patQ([bStar, bStar, rCir], 6, 3);
  qs.push(
    Q({ id: 'e1-1', sub: 'g12u5-e1', st: 'g12-rule-pattern', q: '빈칸에 알맞은 모양은 무엇일까요?', v: p.v, c: '파란 별', w: ['빨간 동그라미', '빨간 별', '파란 동그라미'], p: 2, ex: '파란 별 2개와 빨간 동그라미 1개가 3개씩 반복돼요. 빈칸은 첫째 자리이므로 파란 별이에요.', chk: p.chk }),
    Q({ id: 'e1-2', sub: 'g12u5-e1', st: 'g12-rule-seq', q: '수의 배열 규칙을 찾고 빈칸에 알맞은 수는 무엇일까요?', v: NV.strip([11, 22, 33, null, 55]), c: '44', w: ['43', '45', '66'], p: 2, ex: '11, 22, 33은 11씩 커져요. 33 + 11 = 44예요.', chk: { t: 'seq', vals: [11, 22, 33, 44, 55], blank: 3 } }),
    Q({ id: 'e1-3', sub: 'g12u5-e1', st: 'g12-rule-chart', q: '수 배열표에서 빈칸에 알맞은 수는 무엇일까요?', v: G.numChart({ rows: 3, cols: 4, vals: [[5, 10, 15, 20], [6, 11, 16, 21], [7, 12, 17, 22]], blanks: [[1, 1]] }), c: '11', w: ['10', '12', '16'], p: 0, ex: '10 다음 수는 11이에요. 6보다 5만큼 큰 수예요.', chk: { t: 'matrix', rows: 3, cols: 4, vals: [[5, 10, 15, 20], [6, 11, 16, 21], [7, 12, 17, 22]], blank: [1, 1] } }),
    Q({ id: 'e1-4', sub: 'g12u5-e1', st: 'g12-rule-seq', q: '<b>3씩 작아지는 수의 배열</b>은 어느 것일까요?', c: '18, 15, 12, 9', w: ['18, 16, 14, 12', '18, 15, 11, 8'], p: 1, ex: '18, 15, 12, 9는 옆에 있는 두 수의 차가 3으로 같아요.', chk: { t: 'seqPick', step: -3, opts: [[18, 15, 12, 9], [18, 16, 14, 12], [18, 15, 11, 8]] } })
  );
  p = patQ([rHeart, yCir, yCir], 6, 4);
  qs.push(
    Q({ id: 'e1-5', sub: 'g12u5-e1', st: 'g12-rule-pattern', q: '빈칸에 알맞은 모양은 무엇일까요?', v: p.v, c: '노란 동그라미', w: ['빨간 하트', '노란 하트', '빨간 동그라미'], p: 0, ex: '빨간 하트 1개와 노란 동그라미 2개가 3개씩 반복돼요. 빈칸은 노란 동그라미예요.', chk: p.chk })
  );

  /* ---------- 4단계 단원 평가 Level 2 (5) ---------- */
  var E2C = [[1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6], [4, 5, 6, 7]];
  qs.push(
    OX({ id: 'e2-1', sub: 'g12u5-e2', st: 'g12-rule-seq', q: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.', v: bubble('#FFF3CE', '#2B2622', '가영', '1, 2, 3, 4, 5는 1씩 커지는 수의 배열이야.'), a: 'O', ex: '1, 2, 3, 4, 5는 옆의 두 수의 차가 1로 모두 같아요. 맞아요!', chk: { t: 'oxSeq', vals: [1, 2, 3, 4, 5], claimStep: 1 } }),
    OX({ id: 'e2-2', sub: 'g12u5-e2', st: 'g12-rule-seq', q: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.', v: bubble('#BFE3FF', '#2B2622', '민수', '20, 18, 16, 14는 2씩 커지는 수의 배열이야.'), a: 'X', ex: '20, 18, 16, 14는 2씩 작아지는 수의 배열이에요. 커지는 것이 아니므로 틀렸어요.', chk: { t: 'oxSeq', vals: [20, 18, 16, 14], claimStep: 2 } }),
    Q({ id: 'e2-3', sub: 'g12u5-e2', st: 'g12-rule-chart', q: '오른쪽과 아래로 각각 1씩 커지는 수 배열표예요. 빈칸에 알맞은 수는 무엇일까요?', v: G.numChart({ rows: 4, cols: 4, vals: E2C, blanks: [[1, 3]] }), c: '5', w: ['4', '6', '8'], p: 1, ex: '4 다음 수는 5예요. 왼쪽 4보다 1만큼 큰 수예요.', chk: { t: 'matrix', rows: 4, cols: 4, vals: E2C, blank: [1, 3] } }),
    ST({ id: 'e2-4', sub: 'g12u5-e2', st: 'g12-rule-pattern', q: '<b>서술형</b> · 무늬를 보고 물음에 답하세요.', v: G.pattern([bStar, rCir, rCir, bStar, rCir, rCir]),
      steps: [
        { q: '① 몇 개가 반복되나요?', opts: ['2개', '3개', '4개'], ans: 1 },
        { q: '② 반복되는 규칙을 바르게 말한 것은?', opts: ['별 1개, 동그라미 2개', '별 2개, 동그라미 1개', '별 1개, 동그라미 1개'], ans: 0 },
        { q: '③ 10번째에 오는 모양은?', opts: ['별', '동그라미'], ans: 0 }
      ],
      ex: '별 1개와 동그라미 2개가 3개씩 반복돼요. 10번째는 3개씩 3묶음(9개)이 지난 뒤 첫째이므로 별이에요.',
      chk: { t: 'steps', steps: [{ t: 'num', v: 3 }, { t: 'text', v: '별 1개, 동그라미 2개' }, { t: 'cyclePick', cycle: ['star', 'circle', 'circle'], pos: 10 }] } }),
    MU({ id: 'e2-5', sub: 'g12u5-e2', st: 'g12-rule-seq', q: '3, 6, 9, 12, □, □ — 규칙에 맞게 이어질 수를 모두 고르세요.', opts: ['15', '16', '18', '21'], ans: [0, 2], ex: '3씩 커지는 배열이므로 12 다음은 15, 그 다음은 18이에요.', chk: { t: 'multiVals', v: [15, 18] } })
  );

  /* ---------- 단원 등록 ---------- */
  registry.push({
    id: 'g12_u5',
    gradeLabel: '1-2',
    unitLabel: '5단원',
    title: '규칙 찾기',
    badge: '1-2 · 5단원 규칙 찾기',
    icon: '🔁',
    openingQuestion: '무늬와 수에는 어떤 규칙이 숨어 있을까?',
    subtitle: '초등 1학년 2학기 수학',
    intro: '색·모양 반복 패턴, 수의 배열 규칙, 수 배열표의 가로·세로·대각선 규칙 찾기',
    stages: [
      {
        id: 'g12u5s1', no: 1, title: '교과서 개념 익히기', short: '개념', color: 'orange',
        desc: '개념 카드로 반복 패턴, 수 배열 규칙, 수 배열표의 가로·세로·대각선 규칙, 여러 방법으로 규칙 나타내기를 배워요.',
        subunits: [
          { id: 'g12u5-c1', code: '(1)', title: '색과 모양의 반복 규칙', concept: { html: concept1 } },
          { id: 'g12u5-c2', code: '(2)', title: '그림과 기호의 반복 규칙', concept: { html: concept2 } },
          { id: 'g12u5-c3', code: '(3)', title: '수 배열에서 규칙 찾기', concept: { html: concept3 } },
          { id: 'g12u5-c4', code: '(4)', title: '수 배열표 — 가로·세로 규칙', concept: { html: concept4 } },
          { id: 'g12u5-c5', code: '(5)', title: '수 배열표 — 대각선 규칙', concept: { html: concept5 } },
          { id: 'g12u5-c6', code: '(6)', title: '여러 방법으로 규칙 나타내기', concept: { html: concept6 } }
        ]
      },
      {
        id: 'g12u5s2', no: 2, title: '기본기 다지기', short: '기본기', color: 'green',
        desc: '반복 무늬의 빈칸 찾기, 수 배열 규칙, 수 배열표 규칙을 선 잇기와 서술형으로 다져요.',
        subunits: [
          { id: 'g12u5-b1', code: '기본 1', title: '반복 무늬의 빈칸 찾기' },
          { id: 'g12u5-b2', code: '기본 2', title: '수 배열 규칙 — 커짐·작아짐' },
          { id: 'g12u5-b3', code: '기본 3', title: '수 배열표·선 잇기·서술형' }
        ]
      },
      {
        id: 'g12u5s3', no: 3, title: '응용력 기르기', short: '응용력', color: 'teal',
        desc: '패턴의 몇 번째 모양 찾기, 여러 규칙이 섞인 수 배열표 추론, 여러 방법으로 나타내기를 길러요.',
        subunits: [
          { id: 'g12u5-a1', code: '응용 1', title: '패턴 응용 — 몇 번째 모양' },
          { id: 'g12u5-a2', code: '응용 2', title: '수 배열표 추론' },
          { id: 'g12u5-a3', code: '심화 3', title: '여러 방법으로 규칙 나타내기' }
        ]
      },
      {
        id: 'g12u5s4', no: 4, title: '단원 평가', short: '단원평가', color: 'navy',
        desc: 'Level 1과 Level 2로 이 단원을 마무리해요.',
        subunits: [
          { id: 'g12u5-e1', code: 'Level 1', title: '단원 평가 Level 1' },
          { id: 'g12u5-e2', code: 'Level 2', title: '단원 평가 Level 2' }
        ]
      }
    ],
    days: [
      { id: 'd1', label: 'Day 1', title: '색·모양 반복 규칙 · 그림·기호 반복 규칙', subunits: ['g12u5-c1', 'g12u5-c2'], minutes: 10, tip: '몇 개씩 반복되는지 먼저 찾아요.' },
      { id: 'd2', label: 'Day 2', title: '수 배열 규칙 · 수 배열표 가로·세로 규칙', subunits: ['g12u5-c3', 'g12u5-c4'], minutes: 10, tip: '옆의 두 수의 차를 구해요.' },
      { id: 'd3', label: 'Day 3', title: '수 배열표 대각선 규칙 · 여러 방법으로 나타내기', subunits: ['g12u5-c5', 'g12u5-c6'], minutes: 10, tip: '같은 규칙을 색·모양·숫자로 바꿔 나타내요.' },
      { id: 'd4', label: 'Day 4', title: '반복 무늬 빈칸 · 수 배열 규칙', subunits: ['g12u5-b1', 'g12u5-b2'], minutes: 12, tip: '커지는 수는 더하고 작아지는 수는 빼요.' },
      { id: 'd5', label: 'Day 5', title: '수 배열표·서술형 · 패턴 응용', subunits: ['g12u5-b3', 'g12u5-a1'], minutes: 12, tip: '몇 번째는 (번째 − 1)을 반복 수로 나눈 나머지를 봐요.' },
      { id: 'd6', label: 'Day 6', title: '수 배열표 추론 · 규칙 나타내기', subunits: ['g12u5-a2', 'g12u5-a3'], minutes: 12, tip: '가로와 세로가 각각 얼마씩 변하는지 확인해요.' },
      { id: 'd7', label: 'Day 7', title: '단원 평가 Level 1 · Level 2', subunits: ['g12u5-e1', 'g12u5-e2'], minutes: 12, tip: '배운 것을 스스로 확인해요.' }
    ],
    questions: qs
  });
})();
