/* =====================================================================
   수학 놀이터 — 단원 데이터 모듈: 초1-2 · 4단원 「덧셈과 뺄셈(2)」
   2022 개정 초등수학 1학년 2학기
   받아올림 있는 (몇)+(몇) — 10 만들어 더하기(가르기)
   받아내림 있는 (십몇)−(몇) — 10이 되도록 빼기 / 10에서 빼기
   여러 가지 덧셈·뺄셈 — 표 규칙, 합·차가 같은 식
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
  function addVals(a0, b0, n) {
    var vals = [];
    for (var r = 0; r < n; r++) { var row = []; for (var c = 0; c < n; c++) row.push((a0 + r) + (b0 + c)); vals.push(row); }
    return vals;
  }
  function subVals(aList, bList) {
    return aList.map(function (a) { return bList.map(function (b) { return a - b; }); });
  }
  function headList(a0, n) { var out = []; for (var i = 0; i < n; i++) out.push(a0 + i); return out; }
  function addChart(a0, n, blanks) {
    var vals = addVals(a0, a0, n), h = headList(a0, n);
    return G.numChart({ rows: n, cols: n, headRow: h, headCol: h, vals: vals, blanks: blanks, aria: '덧셈표' });
  }
  function subChart(aList, bList, blanks) {
    return G.numChart({ rows: aList.length, cols: bList.length, headRow: bList, headCol: aList, vals: subVals(aList, bList), blanks: blanks, aria: '뺄셈표' });
  }
  var T5 = addVals(1, 1, 5);         /* 1..5 + 1..5 */
  var SA = [11, 12, 13, 14, 15], SB = [2, 3, 4, 5, 6];
  var TS = subVals(SA, SB);          /* 11..15 − 2..6 */

  /* ---------- 개념 카드 ---------- */
  function concept1() {
    var h = '<div class="concept-intro">(몇)+(몇)에서 답이 10보다 크면 <em>받아올림</em>이 있어요. 더하는 수를 <b>10이 되는 수</b>와 나머지로 갈라서 먼저 10을 만들어요.</div>';
    h += G.splitAdd(8, 5, { reveal: true });
    h += eqLine('8 + 2 = 10') + eqLine('10 + 3 = 13');
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 8 + 5는 5를 <u>2와 3</u>으로 가르고, 8 + 2 = 10, 10 + 3 = 13으로 계산해요.</div>';
    return h;
  }
  function concept2() {
    var h = '<div class="concept-intro">받아올림이 있는 (몇)+(몇)을 계산할 때는 <b>앞의 수를 10으로 만드는 수</b>를 찾는 것이 첫걸음이에요.</div>';
    h += G.splitAdd(7, 6, { reveal: true });
    h += eqLine('7 + 3 = 10') + eqLine('10 + 3 = 13');
    h += '<div class="table-wrap"><table class="flat-table"><thead><tr><th>식</th><th>가르기</th><th>답</th></tr></thead><tbody>' +
      '<tr><td><b>9 + 4</b></td><td><b>1과 3</b></td><td><b>13</b></td></tr>' +
      '<tr><td><b>8 + 6</b></td><td><b>2와 4</b></td><td><b>14</b></td></tr>' +
      '<tr><td><b>7 + 5</b></td><td><b>3과 2</b></td><td><b>12</b></td></tr></tbody></table></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 10 - 앞의 수만큼을 더하는 수에서 떼어 내면 10이 돼요. 9는 1, 8은 2, 7은 3이 필요해요.</div>';
    return h;
  }
  function concept3() {
    var h = '<div class="concept-intro">(십몇)−(몇)에서 일의 자리 숫자보다 빼는 수가 크면 <em>받아내림</em>이 있어요. 먼저 <b>10이 되도록 빼기</b>를 해요.</div>';
    h += G.splitSub(14, 6, 'to10', {});
    h += eqLine('14 - 4 = 10') + eqLine('10 - 2 = 8');
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 14 − 6은 6을 <u>4와 2</u>로 가르고, 14 − 4 = 10, 10 − 2 = 8로 계산해요.</div>';
    return h;
  }
  function concept4() {
    var h = '<div class="concept-intro"><b>10에서 빼기</b>로 받아내림을 계산할 수도 있어요. 십몇을 10과 나머지로 가르고, 10에서 먼저 빼요.</div>';
    h += G.splitSub(13, 8, 'from10', {});
    h += eqLine('10 - 8 = 2') + eqLine('2 + 3 = 5');
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 13 − 8은 13을 <u>10과 3</u>으로 가르고, 10 − 8 = 2, 2 + 3 = 5로 계산해요.</div>';
    return h;
  }
  function concept5() {
    var h = '<div class="concept-intro">받아내림이 있는 뺄셈은 <b>10이 되도록 빼기</b>와 <b>10에서 빼기</b>, 두 가지 방법으로 계산할 수 있어요. 답은 두 방법이 같아요.</div>';
    h += '<div class="nv-two">' +
      '<div class="nv-cap"><b>10이 되도록 빼기 — 12 − 5</b>' + G.splitSub(12, 5, 'to10', {}) + '</div>' +
      '<div class="nv-cap"><b>10에서 빼기 — 12 − 5</b>' + G.splitSub(12, 5, 'from10', {}) + '</div></div>';
    h += eqLine('12 - 2 = 10, 10 - 3 = 7') + eqLine('10 - 5 = 5, 5 + 2 = 7');
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 12 − 5는 어떤 방법으로 계산해도 <u>7</u>이에요.</div>';
    return h;
  }
  function concept6() {
    var h = '<div class="concept-intro">덧셈표와 뺄셈표에도 규칙이 있어요. 표에서 규칙을 찾으면 <b>빈칸의 수</b>를 쉽게 구해요. 또 <em>합이 같은 식</em>, <em>차가 같은 식</em>을 만들어 볼 수 있어요.</div>';
    h += addChart(1, 5, [[2, 3]]);
    h += '<div class="nv-pill"><b>합이 같은 식</b><span>8 + 5 = 13, 9 + 4 = 13, 7 + 6 = 13</span></div>';
    h += '<div class="nv-pill"><b>차가 같은 식</b><span>14 − 6 = 8, 15 − 7 = 8, 13 − 5 = 8</span></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 덧셈표에서 오른쪽·아래로 한 칸 가면 수가 <u>1씩 커져요</u>. 뺄셈표에서 빼는 수가 1씩 커지면 답은 <u>1씩 작아져요</u>.</div>';
    return h;
  }

  /* =====================================================================
     문제 목록 (52문항)
     ===================================================================== */
  var qs = [];

  /* ---------- 1단계 개념 확인 (6소단원 × 3 = 18) ---------- */
  qs.push(
    Q({ id: 'c1-1', sub: 'g12u4-c1', st: 'g12-as2-up', q: '<b>8 + 5</b>를 계산하려고 해요. 8은 2를 더하면 10이 돼요. 5를 2와 몇으로 가르면 될까요?', v: G.splitAdd(8, 5, { hideRest: true }), c: '3', w: ['2', '4', '5'], p: 1, ex: '5를 2와 3으로 가르면 8 + 2 = 10, 10 + 3 = 13이 돼요.', chk: { t: 'splitRest', a: 8, b: 5 } }),
    Q({ id: 'c1-2', sub: 'g12u4-c1', st: 'g12-as2-up', q: '<b>8 + 5</b>를 계산하면 얼마일까요?', v: G.splitAdd(8, 5, { hideRest: true }), c: '13', w: ['12', '14', '15'], p: 0, ex: '8 + 2 = 10, 10 + 3 = 13이에요.', chk: { t: 'expr', a: 8, op: '+', b: 5 } }),
    Q({ id: 'c1-3', sub: 'g12u4-c1', st: 'g12-as2-up', q: '<b>7 + 6</b>을 계산할 때, 6을 3과 몇으로 가를까요?', v: G.splitAdd(7, 6, { hideRest: true }), c: '3', w: ['2', '4', '5'], p: 2, ex: '7 + 3 = 10이므로 6을 3과 3으로 갈라요. 10 + 3 = 13이에요.', chk: { t: 'splitRest', a: 7, b: 6 } }),

    Q({ id: 'c2-1', sub: 'g12u4-c2', st: 'g12-as2-up', q: '<b>9 + 4</b>를 계산하면 얼마일까요?', c: '13', w: ['12', '14', '15'], p: 1, ex: '9 + 1 = 10, 10 + 3 = 13이에요.', chk: { t: 'expr', a: 9, op: '+', b: 4 } }),
    Q({ id: 'c2-2', sub: 'g12u4-c2', st: 'g12-as2-up', q: '<b>6 + 8</b>을 계산하면 얼마일까요?', v: G.splitAdd(6, 8), c: '14', w: ['13', '15', '12'], p: 0, ex: '6 + 4 = 10, 10 + 4 = 14예요. 8을 4와 4로 갈라요.', chk: { t: 'expr', a: 6, op: '+', b: 8 } }),
    Q({ id: 'c2-3', sub: 'g12u4-c2', st: 'g12-as2-up', q: '<b>5 + 7 = 12</b>예요. <b>9 + 7</b>은 얼마일까요?', c: '16', w: ['15', '17', '14'], p: 2, ex: '9 + 1 = 10, 7을 1과 6으로 가르면 10 + 6 = 16이에요.', chk: { t: 'expr', a: 9, op: '+', b: 7 } }),

    Q({ id: 'c3-1', sub: 'g12u4-c3', st: 'g12-as2-down', q: '<b>14 − 6</b>을 계산할 때, 14에서 4를 빼면 10이에요. 6은 4와 몇으로 가를 수 있을까요?', v: G.splitSub(14, 6, 'to10', { mask: ['diff', 'res'] }), c: '2', w: ['3', '4', '1'], p: 0, ex: '6은 4와 2로 갈라져요. 14 − 4 = 10, 10 − 2 = 8이에요.', chk: { t: 'splitDiff', a: 14, b: 6 } }),
    Q({ id: 'c3-2', sub: 'g12u4-c3', st: 'g12-as2-down', q: '<b>14 − 6</b>에서 14 − 4 = 10이에요. <b>10 − 2</b>는 얼마일까요?', v: G.splitSub(14, 6, 'to10', { mask: ['res'] }), c: '8', w: ['7', '9', '6'], p: 1, ex: '10 − 2 = 8이므로 14 − 6 = 8이에요.', chk: { t: 'expr', a: 14, op: '-', b: 6 } }),
    Q({ id: 'c3-3', sub: 'g12u4-c3', st: 'g12-as2-down', q: '<b>13 − 8</b>을 계산할 때, 13에서 몇을 빼면 10이 될까요?', v: G.splitSub(13, 8, 'to10', { mask: ['o', 'diff', 'res'] }), c: '3', w: ['2', '5', '8'], p: 2, ex: '13에서 3을 빼면 10이 돼요. 8은 3과 5로 갈라지고 10 − 5 = 5예요.', chk: { t: 'to10', a: 13 } }),

    Q({ id: 'c4-1', sub: 'g12u4-c4', st: 'g12-as2-down', q: '<b>13 − 8</b>을 10에서 빼기로 계산하려고 해요. <b>10에서 8을 빼면</b> 얼마일까요?', v: G.splitSub(13, 8, 'from10', { mask: ['x', 'res'] }), c: '2', w: ['3', '5', '4'], p: 0, ex: '10 − 8 = 2예요. 13을 10과 3으로 갈랐어요.', chk: { t: 'sub10', b: 8 } }),
    Q({ id: 'c4-2', sub: 'g12u4-c4', st: 'g12-as2-down', q: '<b>13 − 8</b>에서 10 − 8 = 2예요. <b>2 + 3</b>은 얼마일까요?', v: G.splitSub(13, 8, 'from10', { mask: ['res'] }), c: '5', w: ['4', '6', '3'], p: 1, ex: '2 + 3 = 5이므로 13 − 8 = 5예요.', chk: { t: 'expr', a: 13, op: '-', b: 8 } }),
    Q({ id: 'c4-3', sub: 'g12u4-c4', st: 'g12-as2-down', q: '<b>15 − 7</b>을 10에서 빼기로 계산할 때, <b>10에서 7을 빼면</b> 얼마일까요?', v: G.splitSub(15, 7, 'from10', { mask: ['x', 'res'] }), c: '3', w: ['2', '4', '5'], p: 2, ex: '10 − 7 = 3이에요. 15를 10과 5로 갈라서 3 + 5 = 8이에요.', chk: { t: 'sub10', b: 7 } }),

    Q({ id: 'c5-1', sub: 'g12u4-c5', st: 'g12-as2-down', q: '<b>12 − 5</b>를 계산하면 얼마일까요?', c: '7', w: ['6', '8', '9'], p: 0, ex: '12 − 2 = 10, 10 − 3 = 7이에요. 10 − 5 = 5, 5 + 2 = 7로 계산해도 같아요.', chk: { t: 'expr', a: 12, op: '-', b: 5 } }),
    Q({ id: 'c5-2', sub: 'g12u4-c5', st: 'g12-as2-down', q: '<b>16 − 9</b>를 계산하면 얼마일까요?', c: '7', w: ['6', '8', '5'], p: 2, ex: '16 − 6 = 10, 10 − 3 = 7이에요. 10 − 9 = 1, 1 + 6 = 7로 계산해도 같아요.', chk: { t: 'expr', a: 16, op: '-', b: 9 } }),
    Q({ id: 'c5-3', sub: 'g12u4-c5', st: 'g12-as2-down', q: '<b>17 − 8 = 9</b>예요. <b>14 − 8</b>은 얼마일까요?', c: '6', w: ['7', '5', '8'], p: 1, ex: '14 − 4 = 10, 10 − 4 = 6이에요.', chk: { t: 'expr', a: 14, op: '-', b: 8 } }),

    Q({ id: 'c6-1', sub: 'g12u4-c6', st: 'g12-as2-table', q: '덧셈표에서 빈칸에 알맞은 수는 무엇일까요?', v: addChart(1, 5, [[2, 3]]), c: '7', w: ['6', '8', '9'], p: 1, ex: '빈칸은 3과 4가 만나는 곳이에요. 3 + 4 = 7이에요.', chk: { t: 'matrix', rows: 5, cols: 5, vals: T5, blank: [2, 3] } }),
    Q({ id: 'c6-2', sub: 'g12u4-c6', st: 'g12-as2-table', q: '뺄셈표에서 빈칸에 알맞은 수는 무엇일까요?', v: subChart(SA, SB, [[1, 2]]), c: '8', w: ['7', '9', '6'], p: 0, ex: '빈칸은 12에서 4를 빼는 곳이에요. 12 − 4 = 8이에요.', chk: { t: 'matrix', rows: 5, cols: 5, vals: TS, blank: [1, 2] } }),
    Q({ id: 'c6-3', sub: 'g12u4-c6', st: 'g12-as2-same', q: '<b>합이 12</b>가 되는 덧셈식은 어느 것일까요?', c: '7 + 5', w: ['6 + 5', '8 + 5', '9 + 4'], p: 2, ex: '7 + 5 = 12예요. 6 + 5 = 11, 8 + 5 = 13, 9 + 4 = 13이에요.', chk: { t: 'exprPick', op: '+', target: 12 } })
  );

  /* ---------- 2단계 기본기 (3소단원 × 4 = 12) ---------- */
  qs.push(
    Q({ id: 'b1-1', sub: 'g12u4-b1', st: 'g12-as2-up', q: '<b>8 + 7</b>을 계산할 때, 7을 2와 몇으로 가를까요?', v: G.splitAdd(8, 7, { maskRest: true }), c: '5', w: ['4', '6', '3'], p: 0, ex: '8 + 2 = 10이므로 7을 2와 5로 갈라요. 10 + 5 = 15예요.', chk: { t: 'splitRest', a: 8, b: 7 } }),
    Q({ id: 'b1-2', sub: 'g12u4-b1', st: 'g12-as2-up', q: '<b>7 + 5</b>를 계산하면 얼마일까요?', c: '12', w: ['11', '13', '10'], p: 1, ex: '7 + 3 = 10, 10 + 2 = 12예요.', chk: { t: 'expr', a: 7, op: '+', b: 5 } }),
    Q({ id: 'b1-3', sub: 'g12u4-b1', st: 'g12-as2-up', q: '<b>9 + 8</b>을 계산하면 얼마일까요?', c: '17', w: ['16', '18', '15'], p: 2, ex: '9 + 1 = 10, 10 + 7 = 17이에요.', chk: { t: 'expr', a: 9, op: '+', b: 8 } }),
    Q({ id: 'b1-4', sub: 'g12u4-b1', st: 'g12-as2-up', q: '<b>6 + 7</b>을 계산하면 얼마일까요?', c: '13', w: ['12', '14', '15'], p: 0, ex: '6 + 4 = 10, 10 + 3 = 13이에요.', chk: { t: 'expr', a: 6, op: '+', b: 7 } }),

    Q({ id: 'b2-1', sub: 'g12u4-b2', st: 'g12-as2-down', q: '<b>14 − 8</b>을 계산할 때, 8은 4와 몇으로 가를 수 있을까요?', v: G.splitSub(14, 8, 'to10', { mask: ['diff', 'res'] }), c: '4', w: ['3', '5', '6'], p: 1, ex: '8은 4와 4로 갈라져요. 14 − 4 = 10, 10 − 4 = 6이에요.', chk: { t: 'splitDiff', a: 14, b: 8 } }),
    Q({ id: 'b2-2', sub: 'g12u4-b2', st: 'g12-as2-down', q: '<b>16 − 9</b>를 10에서 빼기로 계산할 때, <b>10에서 9를 빼면</b> 얼마일까요?', v: G.splitSub(16, 9, 'from10', { mask: ['x', 'res'] }), c: '1', w: ['2', '3', '7'], p: 2, ex: '10 − 9 = 1이에요. 16을 10과 6으로 갈라서 1 + 6 = 7이에요.', chk: { t: 'sub10', b: 9 } }),
    Q({ id: 'b2-3', sub: 'g12u4-b2', st: 'g12-as2-down', q: '<b>15 − 6</b>을 계산하면 얼마일까요?', c: '9', w: ['8', '7', '10'], p: 0, ex: '15 − 5 = 10, 10 − 1 = 9예요.', chk: { t: 'expr', a: 15, op: '-', b: 6 } }),
    Q({ id: 'b2-4', sub: 'g12u4-b2', st: 'g12-as2-down', q: '<b>18 − 9</b>를 계산하면 얼마일까요?', c: '9', w: ['8', '10', '7'], p: 1, ex: '18 − 8 = 10, 10 − 1 = 9예요. 18은 9의 2배예요.', chk: { t: 'expr', a: 18, op: '-', b: 9 } }),

    Q({ id: 'b3-1', sub: 'g12u4-b3', st: 'g12-as2-table', q: '덧셈표에서 빈칸에 알맞은 수는 무엇일까요?', v: addChart(1, 5, [[3, 1]]), c: '6', w: ['5', '7', '8'], p: 2, ex: '빈칸은 4와 2가 만나는 곳이에요. 4 + 2 = 6이에요.', chk: { t: 'matrix', rows: 5, cols: 5, vals: T5, blank: [3, 1] } }),
    Q({ id: 'b3-2', sub: 'g12u4-b3', st: 'g12-as2-same', q: '<b>차가 7</b>이 되는 뺄셈식은 어느 것일까요?', c: '15 − 8', w: ['14 − 8', '16 − 8', '13 − 7'], p: 1, ex: '15 − 8 = 7이에요. 14 − 8 = 6, 16 − 8 = 8, 13 − 7 = 6이에요.', chk: { t: 'exprPick', op: '-', target: 7 } }),
    MA({ id: 'b3-3', sub: 'g12u4-b3', st: 'g12-as2-up', q: '식과 답을 바르게 이어 보세요.',
      left: [{ text: '8 + 6' }, { text: '15 - 9' }, { text: '9 + 7' }, { text: '12 - 5' }],
      right: [{ text: '6' }, { text: '7' }, { text: '14' }, { text: '16' }],
      ans: { 0: 2, 1: 0, 2: 3, 3: 1 },
      ex: '8 + 6 = 14, 15 − 9 = 6, 9 + 7 = 16, 12 − 5 = 7이에요.',
      chk: { t: 'matchExpr', pairs: [['8 + 6', '14'], ['15 - 9', '6'], ['9 + 7', '16'], ['12 - 5', '7']] } }),
    ST({ id: 'b3-4', sub: 'g12u4-b3', st: 'g12-as2-down', q: '<b>서술형</b> · 연필이 9자루와 6자루 있어요.',
      steps: [
        { q: '① 연필은 모두 몇 자루일까요?', opts: ['14자루', '15자루', '16자루'], ans: 1 },
        { q: '② 15자루 중에서 8자루를 친구에게 주었어요. 남은 연필은 몇 자루일까요?', opts: ['6자루', '7자루', '8자루'], ans: 1 },
        { q: '③ 남은 7자루에 5자루를 더 받으면 모두 몇 자루일까요?', opts: ['12자루', '13자루', '11자루'], ans: 0 }
      ],
      ex: '9 + 6 = 15, 15 − 8 = 7, 7 + 5 = 12예요.',
      chk: { t: 'steps', steps: [{ t: 'expr', a: 9, op: '+', b: 6 }, { t: 'expr', a: 15, op: '-', b: 8 }, { t: 'expr', a: 7, op: '+', b: 5 }] } })
  );

  /* ---------- 3단계 응용·심화 (3소단원 × 4 = 12) ---------- */
  qs.push(
    Q({ id: 'a1-1', sub: 'g12u4-a1', st: 'g12-as2-up', q: '<b>□ + 8 = 15</b>에서 □ 안에 들어갈 수는 무엇일까요?', c: '7', w: ['6', '8', '23'], p: 0, ex: '15 − 8 = 7이므로 □는 7이에요. 7 + 8 = 15예요.', chk: { t: 'expr', a: 15, op: '-', b: 8 } }),
    Q({ id: 'a1-2', sub: 'g12u4-a1', st: 'g12-as2-up', q: '<b>7 + □ = 13</b>에서 □ 안에 들어갈 수는 무엇일까요?', c: '6', w: ['5', '7', '20'], p: 2, ex: '13 − 7 = 6이므로 □는 6이에요.', chk: { t: 'expr', a: 13, op: '-', b: 7 } }),
    Q({ id: 'a1-3', sub: 'g12u4-a1', st: 'g12-as2-up', q: '<b>8 + □ = 17</b>에서 □ 안에 들어갈 수는 무엇일까요?', c: '9', w: ['8', '10', '25'], p: 1, ex: '17 − 8 = 9이므로 □는 9예요.', chk: { t: 'expr', a: 17, op: '-', b: 8 } }),
    MU({ id: 'a1-4', sub: 'g12u4-a1', st: 'g12-as2-up', q: '계산 결과가 <b>13</b>인 덧셈식을 모두 고르세요.', opts: ['7 + 6', '8 + 5', '6 + 8', '9 + 5'], ans: [0, 1], ex: '7 + 6 = 13, 8 + 5 = 13이에요. 6 + 8 = 14, 9 + 5 = 14예요.', chk: { t: 'predExpr', op: '+', cmp: 'eq', target: 13, pool: [[7, 6], [8, 5], [6, 8], [9, 5]] } }),

    Q({ id: 'a2-1', sub: 'g12u4-a2', st: 'g12-as2-down', q: '<b>□ − 7 = 8</b>에서 □ 안에 들어갈 수는 무엇일까요?', c: '15', w: ['14', '16', '1'], p: 1, ex: '8 + 7 = 15이므로 □는 15예요. 15 − 7 = 8이에요.', chk: { t: 'expr', a: 8, op: '+', b: 7 } }),
    Q({ id: 'a2-2', sub: 'g12u4-a2', st: 'g12-as2-down', q: '<b>14 − □ = 6</b>에서 □ 안에 들어갈 수는 무엇일까요?', c: '8', w: ['7', '9', '20'], p: 0, ex: '14 − 6 = 8이므로 □는 8이에요.', chk: { t: 'expr', a: 14, op: '-', b: 6 } }),
    Q({ id: 'a2-3', sub: 'g12u4-a2', st: 'g12-as2-down', q: '<b>17 − □ = 9</b>에서 □ 안에 들어갈 수는 무엇일까요?', c: '8', w: ['7', '9', '26'], p: 2, ex: '17 − 9 = 8이므로 □는 8이에요.', chk: { t: 'expr', a: 17, op: '-', b: 9 } }),
    MU({ id: 'a2-4', sub: 'g12u4-a2', st: 'g12-as2-down', q: '계산 결과가 <b>8</b>인 뺄셈식을 모두 고르세요.', opts: ['15 - 7', '13 - 6', '16 - 8', '14 - 5'], ans: [0, 2], ex: '15 − 7 = 8, 16 − 8 = 8이에요. 13 − 6 = 7, 14 − 5 = 9예요.', chk: { t: 'predExpr', op: '-', cmp: 'eq', target: 8, pool: [[15, 7], [13, 6], [16, 8], [14, 5]] } }),

    Q({ id: 'a3-1', sub: 'g12u4-a3', st: 'g12-as2-story', q: '상자에 사과가 8개, 귤이 6개 있어요. 과일은 모두 몇 개일까요?', c: '14개', w: ['13개', '15개', '2개'], p: 0, ex: '8 + 6 = 14이므로 과일은 모두 14개예요.', chk: { t: 'expr', a: 8, op: '+', b: 6 } }),
    Q({ id: 'a3-2', sub: 'g12u4-a3', st: 'g12-as2-story', q: '사탕이 15개 있었어요. 그중 8개를 먹었어요. 남은 사탕은 몇 개일까요?', c: '7개', w: ['8개', '6개', '23개'], p: 2, ex: '15 − 8 = 7이므로 7개가 남아요.', chk: { t: 'expr', a: 15, op: '-', b: 8 } }),
    Q({ id: 'a3-3', sub: 'g12u4-a3', st: 'g12-as2-same', q: '<b>9 + 4 = 13</b>과 계산 결과가 <b>같은 식</b>은 어느 것일까요?', c: '4 + 9', w: ['9 + 5', '8 + 6', '7 + 5'], p: 0, ex: '4 + 9 = 13이에요. 9 + 5 = 14, 8 + 6 = 14, 7 + 5 = 12예요.', chk: { t: 'exprSame', target: [9, '+', 4], exprs: [[4, '+', 9], [9, '+', 5], [8, '+', 6], [7, '+', 5]] } }),
    Q({ id: 'a3-4', sub: 'g12u4-a3', st: 'g12-as2-same', q: '<b>17 − 8 = 9</b>와 계산 결과가 <b>같은 식</b>은 어느 것일까요?', c: '16 − 7', w: ['15 − 7', '18 − 8', '14 − 6'], p: 1, ex: '16 − 7 = 9예요. 15 − 7 = 8, 18 − 8 = 10, 14 − 6 = 8이에요.', chk: { t: 'exprSame', target: [17, '-', 8], exprs: [[16, '-', 7], [15, '-', 7], [18, '-', 8], [14, '-', 6]] } })
  );

  /* ---------- 4단계 단원 평가 Level 1 (5) ---------- */
  qs.push(
    Q({ id: 'e1-1', sub: 'g12u4-e1', st: 'g12-as2-up', q: '<b>8 + 9</b>를 계산하면 얼마일까요?', c: '17', w: ['16', '18', '15'], p: 2, ex: '8 + 2 = 10, 10 + 7 = 17이에요.', chk: { t: 'expr', a: 8, op: '+', b: 9 } }),
    Q({ id: 'e1-2', sub: 'g12u4-e1', st: 'g12-as2-down', q: '<b>14 − 6</b>을 계산하면 얼마일까요?', c: '8', w: ['7', '9', '6'], p: 0, ex: '14 − 4 = 10, 10 − 2 = 8이에요.', chk: { t: 'expr', a: 14, op: '-', b: 6 } }),
    Q({ id: 'e1-3', sub: 'g12u4-e1', st: 'g12-as2-up', q: '<b>9 + 6</b>을 계산할 때, 6을 1과 몇으로 가를까요?', v: G.splitAdd(9, 6, { maskRest: true }), c: '5', w: ['4', '6', '7'], p: 1, ex: '9 + 1 = 10이므로 6을 1과 5로 갈라요. 10 + 5 = 15예요.', chk: { t: 'splitRest', a: 9, b: 6 } }),
    Q({ id: 'e1-4', sub: 'g12u4-e1', st: 'g12-as2-table', q: '덧셈표에서 빈칸에 알맞은 수는 무엇일까요?', v: addChart(1, 5, [[1, 2]]), c: '5', w: ['4', '6', '7'], p: 0, ex: '빈칸은 2와 3이 만나는 곳이에요. 2 + 3 = 5예요.', chk: { t: 'matrix', rows: 5, cols: 5, vals: T5, blank: [1, 2] } }),
    OX({ id: 'e1-5', sub: 'g12u4-e1', st: 'g12-as2-up', q: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.', v: bubble('#FFD9E2', '#7A4A2A', '소라', '8 + 7 = 16이야.'), a: 'X', ex: '8 + 2 = 10, 10 + 5 = 15이므로 답은 15예요. 16이 아니에요.', chk: { t: 'oxExpr', a: 8, op: '+', b: 7, claim: 16 } })
  );

  /* ---------- 4단계 단원 평가 Level 2 (5) ---------- */
  qs.push(
    OX({ id: 'e2-1', sub: 'g12u4-e2', st: 'g12-as2-down', q: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.', v: bubble('#D6EEFA', '#2B2622', '민수', '13 − 5 = 8이야.'), a: 'O', ex: '13 − 3 = 10, 10 − 2 = 8이에요. 맞아요!', chk: { t: 'oxExpr', a: 13, op: '-', b: 5, claim: 8 } }),
    MU({ id: 'e2-2', sub: 'g12u4-e2', st: 'g12-as2-same', q: '계산 결과가 <b>12</b>인 덧셈식을 모두 고르세요.', opts: ['5 + 7', '6 + 7', '8 + 4', '9 + 4'], ans: [0, 2], ex: '5 + 7 = 12, 8 + 4 = 12예요. 6 + 7 = 13, 9 + 4 = 13이에요.', chk: { t: 'predExpr', op: '+', cmp: 'eq', target: 12, pool: [[5, 7], [6, 7], [8, 4], [9, 4]] } }),
    ST({ id: 'e2-3', sub: 'g12u4-e2', st: 'g12-as2-story', q: '<b>서술형</b> · 빨간 구슬 8개와 파란 구슬 7개가 있어요.',
      steps: [
        { q: '① 구슬은 모두 몇 개일까요?', opts: ['14개', '15개', '16개'], ans: 1 },
        { q: '② 그중 9개를 주었어요. 남은 구슬은 몇 개일까요?', opts: ['5개', '6개', '7개'], ans: 1 },
        { q: '③ 남은 구슬에 8개를 더 모으면 모두 몇 개일까요?', opts: ['13개', '14개', '15개'], ans: 1 }
      ],
      ex: '8 + 7 = 15, 15 − 9 = 6, 6 + 8 = 14예요.',
      chk: { t: 'steps', steps: [{ t: 'expr', a: 8, op: '+', b: 7 }, { t: 'expr', a: 15, op: '-', b: 9 }, { t: 'expr', a: 6, op: '+', b: 8 }] } }),
    Q({ id: 'e2-4', sub: 'g12u4-e2', st: 'g12-as2-up', q: '어떤 수에 <b>7을 더했더니 14</b>가 되었어요. 어떤 수는 무엇일까요?', c: '7', w: ['6', '8', '21'], p: 2, ex: '14 − 7 = 7이므로 어떤 수는 7이에요.', chk: { t: 'expr', a: 14, op: '-', b: 7 } }),
    Q({ id: 'e2-5', sub: 'g12u4-e2', st: 'g12-as2-table', q: '뺄셈표에서 빈칸에 알맞은 수는 무엇일까요?', v: subChart(SA, SB, [[0, 2]]), c: '7', w: ['6', '8', '9'], p: 1, ex: '빈칸은 11에서 4를 빼는 곳이에요. 11 − 4 = 7이에요.', chk: { t: 'matrix', rows: 5, cols: 5, vals: TS, blank: [0, 2] } })
  );

  /* ---------- 단원 등록 ---------- */
  registry.push({
    id: 'g12_u4',
    gradeLabel: '1-2',
    unitLabel: '4단원',
    title: '덧셈과 뺄셈(2)',
    badge: '1-2 · 4단원 덧셈과 뺄셈(2)',
    icon: '🧮',
    openingQuestion: '받아올림과 받아내림은 어떻게 할까?',
    subtitle: '초등 1학년 2학기 수학',
    intro: '받아올림 있는 덧셈, 받아내림 있는 뺄셈, 표 규칙과 합·차가 같은 식',
    stages: [
      {
        id: 'g12u4s1', no: 1, title: '교과서 개념 익히기', short: '개념', color: 'orange',
        desc: '개념 카드로 10 만들어 더하기, 10이 되도록 빼기, 10에서 빼기, 표 규칙과 합·차가 같은 식을 배워요.',
        subunits: [
          { id: 'g12u4-c1', code: '(1)', title: '10을 만들어 더하기', concept: { html: concept1 } },
          { id: 'g12u4-c2', code: '(2)', title: '받아올림이 있는 덧셈', concept: { html: concept2 } },
          { id: 'g12u4-c3', code: '(3)', title: '10이 되도록 빼기', concept: { html: concept3 } },
          { id: 'g12u4-c4', code: '(4)', title: '10에서 빼기', concept: { html: concept4 } },
          { id: 'g12u4-c5', code: '(5)', title: '받아내림이 있는 뺄셈', concept: { html: concept5 } },
          { id: 'g12u4-c6', code: '(6)', title: '여러 가지 덧셈·뺄셈', concept: { html: concept6 } }
        ]
      },
      {
        id: 'g12u4s2', no: 2, title: '기본기 다지기', short: '기본기', color: 'green',
        desc: '받아올림 있는 덧셈과 받아내림 있는 뺄셈을 반복해서 익히고, 표·선 잇기·서술형으로 다져요.',
        subunits: [
          { id: 'g12u4-b1', code: '기본 1', title: '받아올림이 있는 덧셈' },
          { id: 'g12u4-b2', code: '기본 2', title: '받아내림이 있는 뺄셈' },
          { id: 'g12u4-b3', code: '기본 3', title: '표 규칙·합과 차·서술형' }
        ]
      },
      {
        id: 'g12u4s3', no: 3, title: '응용력 기르기', short: '응용력', color: 'teal',
        desc: '모르는 수 찾기, 조건에 맞는 식 모두 고르기, 이야기 문제와 같은 결과의 식을 찾아요.',
        subunits: [
          { id: 'g12u4-a1', code: '응용 1', title: '받아올림 덧셈 응용' },
          { id: 'g12u4-a2', code: '응용 2', title: '받아내림 뺄셈 응용' },
          { id: 'g12u4-a3', code: '심화 3', title: '이야기 문제와 같은 식' }
        ]
      },
      {
        id: 'g12u4s4', no: 4, title: '단원 평가', short: '단원평가', color: 'navy',
        desc: 'Level 1과 Level 2로 이 단원을 마무리해요.',
        subunits: [
          { id: 'g12u4-e1', code: 'Level 1', title: '단원 평가 Level 1' },
          { id: 'g12u4-e2', code: 'Level 2', title: '단원 평가 Level 2' }
        ]
      }
    ],
    days: [
      { id: 'd1', label: 'Day 1', title: '10을 만들어 더하기 · 받아올림 덧셈', subunits: ['g12u4-c1', 'g12u4-c2'], minutes: 10, tip: '앞의 수를 10으로 만드는 수를 먼저 찾아요.' },
      { id: 'd2', label: 'Day 2', title: '10이 되도록 빼기 · 10에서 빼기', subunits: ['g12u4-c3', 'g12u4-c4'], minutes: 10, tip: '10이 되도록 먼저 빼는 방법과 10에서 빼는 방법이 있어요.' },
      { id: 'd3', label: 'Day 3', title: '받아내림 뺄셈 · 표 규칙과 합·차', subunits: ['g12u4-c5', 'g12u4-c6'], minutes: 10, tip: '표에서 규칙을 찾으면 빈칸을 쉽게 구해요.' },
      { id: 'd4', label: 'Day 4', title: '받아올림 덧셈 · 받아내림 뺄셈', subunits: ['g12u4-b1', 'g12u4-b2'], minutes: 12, tip: '가르기와 빼기를 차근차근 해요.' },
      { id: 'd5', label: 'Day 5', title: '표·합과 차·서술형 · 받아올림 응용', subunits: ['g12u4-b3', 'g12u4-a1'], minutes: 12, tip: '합이 같은 식은 두 수를 바꾸어 더해도 같아요.' },
      { id: 'd6', label: 'Day 6', title: '받아내림 응용 · 이야기 문제', subunits: ['g12u4-a2', 'g12u4-a3'], minutes: 12, tip: '□를 구할 때는 거꾸로 생각해요.' },
      { id: 'd7', label: 'Day 7', title: '단원 평가 Level 1 · Level 2', subunits: ['g12u4-e1', 'g12u4-e2'], minutes: 12, tip: '배운 것을 스스로 확인해요.' }
    ],
    questions: qs
  });
})();
