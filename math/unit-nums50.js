/* =====================================================================
   수학 놀이터 — 단원 데이터 모듈: 1-1 · 5단원 「50까지의 수」
   10 알아보기 → 십몇 → 10개씩 묶어 세기 → 50까지의 수 → 크기 비교
   수 읽기는 교과서대로 십일~십구, 이십, 삼십, 사십, 오십으로 씁니다.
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
  function multiPool(pool, pred) {
    var opts = pool.map(function (v) { return { name: String(v) }; });
    var ans = [];
    pool.forEach(function (v, i) { if (pred(v)) ans.push(i); });
    return { opts: opts, ans: ans };
  }
  function sticks(t, o) { return NV.tenSticks(t, o); }
  function bubble(bg, hair, who, text) {
    var face = '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35" fill="' + bg + '" class="ln"/>' +
      '<path d="M11 40 C13 16 67 16 69 40 C60 29 47 26 40 26 C33 26 20 29 11 40 Z" fill="' + hair + '"/>' +
      '<circle cx="29" cy="43" r="3.4" fill="#2B2622"/><circle cx="51" cy="43" r="3.4" fill="#2B2622"/>' +
      '<path d="M31 54 Q40 61 49 54" stroke="#2B2622" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
    return '<div class="bubble-wrap"><div class="bubble-face">' + face + '</div>' +
      '<div class="bubble"><b>' + who + '</b><p>' + text + '</p></div></div>';
  }
  var READ = { 10: '십', 11: '십일', 12: '십이', 13: '십삼', 14: '십사', 15: '십오', 16: '십육', 17: '십칠', 18: '십팔', 19: '십구', 20: '이십', 30: '삼십', 40: '사십', 50: '오십' };

  /* ---------- 개념 카드 ---------- */
  function concept10() {
    var h = '<div class="concept-intro">9개에 1개를 더 모으면 <em>10</em>이에요. 10개를 <b>한 묶음</b>으로 묶으면 세기 편해요.</div>';
    h += '<div class="nv-two"><div class="nv-cap"><b>9개 + 1개 = 10개</b>' + NV.count('apple', 10) + '</div>' +
      '<div class="nv-cap"><b>10프레임 가득</b>' + NV.tenFrames(1, 0) + '</div></div>';
    h += '<div class="nv-two"><div class="nv-cap"><b>계란판 가득 = 10개</b>' + NV.eggCarton(10) + '</div>' +
      '<div class="nv-cap"><b>10개 묶음 1개</b>' + NV.tenSticks(1, 0) + '</div></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 10은 <u>십</u>이라고 읽어요. 하나씩 세면 10개, 두 개씩 세면 5번이에요.</div>';
    return h;
  }
  function conceptTeen() {
    var h = '<div class="concept-intro">10개 묶음 1개와 낱개가 몇 개 있으면 <b>십몇</b>이에요. 10과 몇을 모은 수예요.</div>';
    h += '<div class="nv-two"><div class="nv-cap"><b>10개 묶음 1개 + 낱개 4개 = 14</b>' + NV.tenSticks(1, 4) + '</div>' +
      '<div class="nv-cap"><b>숫자 카드로 보기</b>' + NV.twoDigit(1, 4) + '</div></div>';
    h += '<div class="table-wrap"><table class="flat-table"><thead><tr><th>수</th><th>읽기</th><th>수</th><th>읽기</th></tr></thead><tbody>' +
      '<tr><td><b>11</b></td><td><b>십일</b></td><td><b>16</b></td><td><b>십육</b></td></tr>' +
      '<tr><td><b>12</b></td><td><b>십이</b></td><td><b>17</b></td><td><b>십칠</b></td></tr>' +
      '<tr><td><b>13</b></td><td><b>십삼</b></td><td><b>18</b></td><td><b>십팔</b></td></tr>' +
      '<tr><td><b>14</b></td><td><b>십사</b></td><td><b>19</b></td><td><b>십구</b></td></tr>' +
      '<tr><td><b>15</b></td><td><b>십오</b></td><td><b>20</b></td><td><b>이십</b></td></tr></tbody></table></div>';
    h += NV.placeTable(1, 4);
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 14에서 <u>1은 10개 묶음 1개</u>, <u>4는 낱개 4개</u>를 나타내요.</div>';
    return h;
  }
  function conceptBond() {
    var h = '<div class="concept-intro">십몇은 <b>10과 몇</b>으로 갈라지고, 10과 몇을 모으면 <b>십몇</b>이 돼요.</div>';
    h += '<div class="nv-two"><div class="nv-cap"><b>10과 3을 모으면 13</b>' + NV.tree(13, 10, 3) + '</div>' +
      '<div class="nv-cap"><b>17은 10과 7</b>' + NV.tree(17, 10, 7) + '</div></div>';
    h += '<div class="table-wrap"><table class="flat-table"><thead><tr><th>모으기</th><th>가르기</th></tr></thead><tbody>' +
      '<tr><td><b>10 + 2 = 12</b></td><td><b>12 → 10과 2</b></td></tr>' +
      '<tr><td><b>10 + 6 = 16</b></td><td><b>16 → 10과 6</b></td></tr>' +
      '<tr><td><b>10 + 9 = 19</b></td><td><b>19 → 10과 9</b></td></tr></tbody></table></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 10이 되려면 <u>10의 친구</u>가 필요해요. 7의 친구는 3이에요. 7 + 3 = 10!</div>';
    return h;
  }
  function conceptBundle() {
    var h = '<div class="concept-intro">10개를 한 묶음으로 묶어 세면 <b>10, 20, 30, 40, 50</b>이에요. 10이 2개면 20, 3개면 30이에요.</div>';
    h += '<div class="nv-nlist">';
    [1, 2, 3, 4, 5].forEach(function (t) {
      h += '<div class="nv-nrow"><b>' + (t * 10) + '</b><span class="nw">' + READ[t * 10] + '</span><div class="nv-nrow-art">' + NV.tenSticks(t, 0, { labels: false }) + '</div></div>';
    });
    h += '</div>';
    h += NV.strip([10, 20, 30, 40, 50]);
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 10개씩 묶음이 하나 늘면 수는 <u>10씩 커져요</u>. 10개씩 뛰어 세기: 10, 20, 30, 40, 50!</div>';
    return h;
  }

  /* =====================================================================
     문제 목록 (50문항)
     ===================================================================== */
  var Q = [
    /* ---------- 1단계 개념 확인 (4소단원 × 3 = 12) ---------- */
    {
      id: 'c1-1', subunit: 'f1-1', kind: 'choice', st: 'n50-ten',
      prompt: '10프레임 가득 채운 모양이 나타내는 수는 무엇일까요?',
      visual: function () { return NV.tenFrames(1, 0); },
      opts: mkNum(10, [9, 11, 12], 1, '').opts, ans: 1,
      explain: '10프레임 한 판이 가득 차면 10이에요.',
      chk: { t: 'framesValue' }
    },
    {
      id: 'c1-2', subunit: 'f1-1', kind: 'choice', st: 'n50-ten',
      prompt: '계란판에 달걀이 가득 들어 있어요. 달걀은 모두 몇 개일까요?',
      visual: function () { return NV.eggCarton(10); },
      opts: mkNum(10, [9, 12, 5], 2).opts, ans: 2,
      explain: '계란판 한 판에는 달걀이 10개 들어 있어요.',
      chk: { t: 'egg', n: 10 }
    },
    {
      id: 'c1-3', subunit: 'f1-1', kind: 'choice', st: 'n50-ten',
      prompt: '사과가 9개 있어요. 1개를 더 넣으면 모두 몇 개가 될까요?',
      visual: function () { return NV.combine(9, 1, 'apple'); },
      opts: mkNum(10, [8, 9, 11], 0).opts, ans: 0,
      explain: '9개에 1개를 더 넣으면 10개가 돼요. 9 + 1 = 10',
      chk: { t: 'expr', a: 9, op: '+', b: 1 }
    },
    {
      id: 'c2-1', subunit: 'f1-2', kind: 'choice', st: 'n50-teen',
      prompt: '10개 묶음 1개와 낱개 3개는 모두 몇일까요?',
      visual: function () { return sticks(1, 3); },
      opts: mkNum(13, [3, 10, 31], 1, '').opts, ans: 1,
      explain: '10과 3을 모은 수는 13이에요.',
      chk: { t: 'sticksValue' }
    },
    {
      id: 'c2-2', subunit: 'f1-2', kind: 'choice', st: 'n50-teen',
      prompt: '이 수를 바르게 읽은 것은 어느 것일까요?',
      visual: function () { return NV.twoDigit(1, 5); },
      opts: mk('십오', ['십사', '십육', '이십오'], 0).opts, ans: 0,
      explain: '15는 "십오"라고 읽어요.',
      chk: { t: 'text', v: '십오' }
    },
    {
      id: 'c2-3', subunit: 'f1-2', kind: 'choice', st: 'n50-teen',
      prompt: '10과 7을 모은 수를 <b>숫자</b>로 바르게 쓴 것은 어느 것일까요?',
      visual: function () { return NV.tenSticks(1, 7); },
      opts: mk('17', ['71', '18', '70'], 2).opts, ans: 2,
      explain: '10과 7을 모은 수는 17이에요.',
      chk: { t: 'text', v: '17' }
    },
    {
      id: 'c3-1', subunit: 'f1-3', kind: 'choice', st: 'n50-bond',
      prompt: '13은 10과 몇으로 가를 수 있을까요?',
      visual: function () { return NV.tree(13, 10, null, { hideRight: true }); },
      opts: mkNum(3, [2, 4, 10], 2, '').opts, ans: 2,
      explain: '13은 10과 3으로 가를 수 있어요.',
      chk: { t: 'tree', ask: 'right' }
    },
    {
      id: 'c3-2', subunit: 'f1-3', kind: 'choice', st: 'n50-bond',
      prompt: '10과 6을 모으면 몇일까요?',
      visual: function () { return NV.tree(null, 10, 6, { hideTop: true }); },
      opts: mkNum(16, [6, 10, 61], 0, '').opts, ans: 0,
      explain: '10과 6을 모으면 16이에요.',
      chk: { t: 'tree', ask: 'top' }
    },
    {
      id: 'c3-3', subunit: 'f1-3', kind: 'choice', st: 'n50-bond',
      prompt: '18을 8과 몇으로 가를 수 있을까요?',
      visual: function () { return NV.tree(18, null, 8, { hideLeft: true }); },
      opts: mkNum(10, [8, 9, 11], 1, '').opts, ans: 1,
      explain: '18은 10과 8로 가를 수 있어요. 답은 10이에요.',
      chk: { t: 'tree', ask: 'left' }
    },
    {
      id: 'c4-1', subunit: 'f1-4', kind: 'choice', st: 'n50-ten',
      prompt: '10개씩 묶음이 3개예요. 모두 몇 개일까요?',
      visual: function () { return sticks(3, 0); },
      opts: mkNum(30, [3, 13, 40], 0, '').opts, ans: 0,
      explain: '10개씩 묶음 3개는 30개예요. 10, 20, 30!',
      chk: { t: 'sticksValue' }
    },
    {
      id: 'c4-2', subunit: 'f1-4', kind: 'choice', st: 'n50-ten',
      prompt: '10개씩 묶음이 4개면 모두 몇 개일까요?',
      visual: function () { return sticks(4, 0); },
      opts: mkNum(40, [4, 14, 50], 2, '').opts, ans: 2,
      explain: '10개씩 묶음 4개는 40개예요. 10, 20, 30, 40!',
      chk: { t: 'sticksValue' }
    },
    {
      id: 'c4-3', subunit: 'f1-4', kind: 'choice', st: 'n50-order',
      prompt: '수 배열의 빈칸에 알맞은 수는 무엇일까요?',
      visual: function () { return NV.strip([10, 20, 30, null, 50]); },
      opts: mkNum(40, [35, 45, 60], 1, '').opts, ans: 1,
      explain: '10, 20, 30, 40, 50 — 10씩 커져요. 빈칸은 40이에요.',
      chk: { t: 'stripNext' }
    },

    /* ---------- 2단계 기본기 (3소단원 × 4 = 12) ---------- */
    {
      id: 'b1-1', subunit: 'f2-1', kind: 'choice', st: 'n50-count',
      prompt: '10개씩 묶음 4개와 낱개 6개는 모두 몇일까요?',
      visual: function () { return sticks(4, 6); },
      opts: mkNum(46, [40, 45, 64], 0, '').opts, ans: 0,
      explain: '10개씩 4묶음은 40, 낱개 6개를 더하면 46이에요.',
      chk: { t: 'sticksValue' }
    },
    {
      id: 'b1-2', subunit: 'f2-1', kind: 'choice', st: 'n50-count',
      prompt: '이 수를 바르게 읽은 것은 어느 것일까요?',
      visual: function () { return NV.twoDigit(4, 0); },
      opts: mk('사십', ['삼십', '사', '오십'], 1).opts, ans: 1,
      explain: '40은 "사십"이라고 읽어요.',
      chk: { t: 'text', v: '사십' }
    },
    {
      id: 'b1-3', subunit: 'f2-1', kind: 'choice', st: 'n50-count',
      prompt: '10개씩 묶음 2개와 낱개 7개예요. 수를 <b>숫자</b>로 바르게 쓴 것은?',
      visual: function () { return sticks(2, 7); },
      opts: mk('27', ['72', '20', '17'], 2).opts, ans: 2,
      explain: '10개씩 2묶음은 20, 낱개 7개를 더하면 27이에요.',
      chk: { t: 'sticksValue', asText: true, expect: '27' }
    },
    {
      id: 'b1-4', subunit: 'f2-1', kind: 'choice', st: 'n50-order',
      prompt: '수 배열의 빈칸에 알맞은 수는 무엇일까요?',
      visual: function () { return NV.strip([25, 26, null, 28, 29]); },
      opts: mkNum(27, [24, 26, 28], 1, '').opts, ans: 1,
      explain: '25, 26, 27, 28, 29 — 1씩 커져요. 빈칸은 27이에요.',
      chk: { t: 'stripNext' }
    },
    {
      id: 'b2-1', subunit: 'f2-2', kind: 'choice', st: 'n50-order',
      prompt: '수 배열의 빈칸에 알맞은 수는 무엇일까요?',
      visual: function () { return NV.strip([37, 38, null, 40, 41]); },
      opts: mkNum(39, [36, 38, 40], 0, '').opts, ans: 0,
      explain: '37, 38, 39, 40, 41 — 1씩 커져요. 빈칸은 39예요.',
      chk: { t: 'stripNext' }
    },
    {
      id: 'b2-2', subunit: 'f2-2', kind: 'choice', st: 'n50-order',
      prompt: '<b>49 바로 다음</b>에 오는 수는 무엇일까요?',
      opts: mkNum(50, [48, 51, 40], 2, '').opts, ans: 2,
      explain: '49 다음에 오는 수는 50이에요. 49 + 1 = 50',
      chk: { t: 'expr', a: 49, op: '+', b: 1 }
    },
    {
      id: 'b2-3', subunit: 'f2-2', kind: 'choice', st: 'n50-order',
      prompt: '<b>30보다 10만큼 큰 수</b>는 무엇일까요?',
      opts: mkNum(40, [20, 31, 50], 1, '').opts, ans: 1,
      explain: '30보다 10만큼 큰 수는 40이에요.',
      chk: { t: 'expr', a: 30, op: '+', b: 10 }
    },
    {
      id: 'b2-4', subunit: 'f2-2', kind: 'choice', st: 'n50-chart',
      prompt: '수 배열표의 빈칸에 알맞은 수는 무엇일까요?',
      visual: function () { return NV.chart50({ from: 1, to: 50, missing: [35] }); },
      opts: mkNum(35, [34, 36, 45], 0, '').opts, ans: 0,
      explain: '35는 34 다음에 오고, 36 바로 앞에 있는 수예요.',
      chk: { t: 'chartBlank' }
    },
    {
      id: 'b3-1', subunit: 'f2-3', kind: 'choice', st: 'n50-cmp',
      prompt: '<b>36과 32</b> 중에서 더 큰 수는 어느 것일까요?',
      opts: mk('36', ['32', '두 수는 같다'], 1).opts, ans: 1,
      explain: '36은 32보다 큰 수예요. 36 > 32',
      chk: { t: 'maxNum', a: 36, b: 32 }
    },
    {
      id: 'b3-2', subunit: 'f2-3', kind: 'choice', st: 'n50-cmp',
      prompt: '두 수의 크기를 <b>바르게</b> 비교한 것은 어느 것일까요?',
      opts: mk('27 < 31', ['45 < 39', '18 > 25', '50 < 49'], 3).opts, ans: 3,
      explain: '27 < 31만 바른 비교예요. 45 > 39, 18 < 25, 50 > 49가 맞아요.',
      chk: { t: 'cmpSign', exprs: [[45, '<', 39], [18, '>', 25], [50, '<', 49], [27, '<', 31]] }
    },
    {
      id: 'b3-3', subunit: 'f2-3', kind: 'match', st: 'n50-count',
      prompt: '수와 바르게 읽은 말을 이어 보세요.',
      match: {
        left: [{ text: '13' }, { text: '24' }, { text: '40' }, { text: '50' }],
        right: [{ text: '이십사' }, { text: '오십' }, { text: '십삼' }, { text: '사십' }],
        ans: { 0: 2, 1: 0, 2: 3, 3: 1 }
      },
      explain: '13은 십삼, 24는 이십사, 40은 사십, 50은 오십이라고 읽어요.',
      chk: { t: 'matchText', pairs: [['13', '십삼'], ['24', '이십사'], ['40', '사십'], ['50', '오십']] }
    },
    {
      id: 'b3-4', subunit: 'f2-3', kind: 'steps', st: 'n50-count',
      prompt: '<b>서술형</b> · 10개씩 묶은 막대와 낱개 막대를 보고 물음에 답하세요.',
      visual: function () { return sticks(3, 5); },
      steps: [
        { q: '① 10개씩 묶음은 모두 몇 묶음일까요?', opts: ['2묶음', '3묶음', '4묶음'], ans: 1 },
        { q: '② 낱개 막대는 모두 몇 개일까요?', opts: ['4개', '5개', '6개'], ans: 1 },
        { q: '③ 모두 몇 개일까요?', opts: ['30개', '34개', '35개'], ans: 2 }
      ],
      explain: '10개씩 3묶음은 30, 낱개 5개를 더하면 35개예요.',
      chk: { t: 'steps', steps: [{ t: 'tens' }, { t: 'ones' }, { t: 'sticksValue' }] }
    },

    /* ---------- 3단계 응용력 (4소단원 × 4 = 16) ---------- */
    {
      id: 'a1-1', subunit: 'f3-1', kind: 'choice', st: 'n50-comp', label: '응용유형 1',
      prompt: '10프레임에 구슬이 7개 있어요. 10개를 가득 채우려면 구슬이 <b>몇 개 더</b> 필요할까요?',
      visual: function () { return NV.tenFrames(0, 7); },
      opts: mkNum(3, [2, 4, 7], 2).opts, ans: 2,
      note: '7과 모아서 10이 되는 수는 <b>7의 친구</b>예요. 7 + <b>3</b> = 10!',
      explain: '7 + 3 = 10이므로 구슬 3개가 더 필요해요.',
      chk: { t: 'comp10' }
    },
    {
      id: 'a1-2', subunit: 'f3-1', kind: 'choice', st: 'n50-comp', label: '쌍둥이 1-1',
      prompt: '<b>8과 몇</b>을 모으면 10이 될까요?',
      opts: mkNum(2, [1, 3, 8], 1).opts, ans: 1,
      note: '8의 친구는 <b>2</b>예요. 8 + 2 = 10!',
      explain: '8 + 2 = 10이므로 2예요.',
      chk: { t: 'comp10', a: 8 }
    },
    {
      id: 'a1-3', subunit: 'f3-1', kind: 'choice', st: 'n50-comp', label: '발전 1-2',
      prompt: '13은 10과 몇일까요?',
      visual: function () { return NV.twoDigit(1, 3); },
      opts: mkNum(3, [1, 10, 13], 0, '').opts, ans: 0,
      note: '13에서 10을 덜어 내면 3이 남아요. 13 - 10 = <b>3</b>!',
      explain: '13은 10과 3이에요.',
      chk: { t: 'expr', a: 13, op: '-', b: 10 }
    },
    {
      id: 'a1-4', subunit: 'f3-1', kind: 'choice', st: 'n50-comp', label: '발전 1-3',
      prompt: '<b>15에서 10을 빼면</b> 몇일까요?',
      visual: function () { return NV.tree(15, 10, null, { hideRight: true }); },
      opts: mkNum(5, [4, 10, 25], 1, '').opts, ans: 1,
      note: '15는 10과 5예요. 그러므로 15 - 10 = <b>5</b>!',
      explain: '15 - 10 = 5예요.',
      chk: { t: 'expr', a: 15, op: '-', b: 10 }
    },
    {
      id: 'a2-1', subunit: 'f3-2', kind: 'choice', st: 'n50-chart', label: '응용유형 2',
      prompt: '1부터 50까지의 수 배열표예요. <b>빈칸</b>에 알맞은 수는 무엇일까요?',
      visual: function () { return NV.chart50({ from: 1, to: 50, missing: [42] }); },
      opts: mkNum(42, [41, 43, 52], 1, '').opts, ans: 1,
      note: '빈칸은 41의 오른쪽, 43의 왼쪽에 있어요. 41 다음 수는 <b>42</b>, 43 앞의 수는 <b>42</b>!',
      explain: '41 다음에 오고 43 앞에 오는 수는 42예요.',
      chk: { t: 'chartBlank' }
    },
    {
      id: 'a2-2', subunit: 'f3-2', kind: 'choice', st: 'n50-chart', label: '쌍둥이 2-1',
      prompt: '1부터 50까지의 수 배열표예요. <b>빈칸</b>에 알맞은 수는 무엇일까요?',
      visual: function () { return NV.chart50({ from: 1, to: 50, missing: [17] }); },
      opts: mkNum(17, [16, 18, 27], 0, '').opts, ans: 0,
      note: '빈칸은 16의 오른쪽, 18의 왼쪽에 있어요. 16 다음 수는 <b>17</b>!',
      explain: '16 다음에 오고 18 앞에 오는 수는 17이에요.',
      chk: { t: 'chartBlank' }
    },
    {
      id: 'a2-3', subunit: 'f3-2', kind: 'choice', st: 'n50-chart', label: '발전 2-2',
      prompt: '수 배열표의 <b>두 빈칸</b>에 들어갈 수를 작은 것부터 차례로 고르세요.',
      visual: function () { return NV.chart50({ from: 1, to: 50, missing: [24, 25] }); },
      opts: mk('24, 25', ['25, 26', '23, 24', '24, 26'], 2).opts, ans: 2,
      note: '24의 자리와 25의 자리가 비어 있어요. 23 다음은 <b>24</b>, 그다음은 <b>25</b>!',
      explain: '두 빈칸에 들어갈 수는 24, 25예요.',
      chk: { t: 'chartMissing', vals: [24, 25] }
    },
    {
      id: 'a2-4', subunit: 'f3-2', kind: 'multi', st: 'n50-chart', label: '발전 2-3',
      prompt: '수 배열표에서 <b>빈칸</b>에 들어갈 수를 <b>모두</b> 고르세요.',
      visual: function () { return NV.chart50({ from: 1, to: 50, missing: [13, 31] }); },
      opts: [{ name: '13' }, { name: '31' }, { name: '30' }, { name: '14' }], ans: [0, 1],
      note: '12 다음은 <b>13</b>, 30 다음은 <b>31</b>! 빈칸은 두 곳이에요.',
      explain: '빈칸에 들어갈 수는 13과 31이에요.',
      chk: { t: 'chartMissingMulti', vals: [13, 31] }
    },
    {
      id: 'a3-1', subunit: 'f3-3', kind: 'choice', st: 'n50-card', label: '응용유형 3',
      prompt: '숫자 카드 2장을 <b>한 번씩만</b> 써서 두 자리 수를 만들 때, <b>가장 큰 수</b>는?',
      visual: function () { return NV.numCards([4, 7]); },
      opts: mk('74', ['47', '77', '44'], 2).opts, ans: 2,
      note: '가장 큰 수를 만들려면 <b>큰 수를 십의 자리</b>에 놓아요. 7을 십의 자리에, 4를 일의 자리에 → <b>74</b>!',
      explain: '7을 십의 자리에 놓은 74가 가장 커요.',
      chk: { t: 'cardTwo', cards: [4, 7], pick: 'max' }
    },
    {
      id: 'a3-2', subunit: 'f3-3', kind: 'choice', st: 'n50-card', label: '쌍둥이 3-1',
      prompt: '숫자 카드 2장을 한 번씩만 써서 만들 수 있는 <b>가장 큰 두 자리 수</b>는?',
      visual: function () { return NV.numCards([2, 8]); },
      opts: mk('82', ['28', '88', '22'], 0).opts, ans: 0,
      note: '큰 수 8을 십의 자리에 놓아요. 8을 십의 자리에, 2를 일의 자리에 → <b>82</b>!',
      explain: '8을 십의 자리에 놓은 82가 가장 커요.',
      chk: { t: 'cardTwo', cards: [2, 8], pick: 'max' }
    },
    {
      id: 'a3-3', subunit: 'f3-3', kind: 'choice', st: 'n50-card', label: '발전 3-2',
      prompt: '숫자 카드 2장을 한 번씩만 써서 만들 수 있는 <b>가장 작은 두 자리 수</b>는?',
      visual: function () { return NV.numCards([6, 3]); },
      opts: mk('36', ['63', '33', '66'], 1).opts, ans: 1,
      note: '가장 작은 수를 만들려면 <b>작은 수를 십의 자리</b>에 놓아요. 3을 십의 자리에, 6을 일의 자리에 → <b>36</b>!',
      explain: '3을 십의 자리에 놓은 36이 가장 작아요.',
      chk: { t: 'cardTwo', cards: [6, 3], pick: 'min' }
    },
    {
      id: 'a3-4', subunit: 'f3-3', kind: 'choice', st: 'n50-card', label: '발전 3-3',
      prompt: '숫자 카드 <b>3장</b> 중에서 2장을 골라 두 자리 수를 만들 때, <b>가장 큰 수</b>는?',
      visual: function () { return NV.numCards([3, 5, 8]); },
      opts: mk('85', ['83', '58', '88'], 3).opts, ans: 3,
      note: '가장 큰 수 2개는 8과 5예요. 8을 십의 자리에, 5를 일의 자리에 → <b>85</b>!',
      explain: '가장 큰 두 수 8과 5로 만들면 85예요.',
      chk: { t: 'cardTwoPick', cards: [3, 5, 8], pick: 'max' }
    },
    {
      id: 'a4-1', subunit: 'f3-4', kind: 'multi', st: 'n50-cond', label: '심화유형 4',
      prompt: '10부터 50까지의 수 중에서 <b>30보다 큰 수</b>를 모두 고르세요.',
      opts: multiPool([25, 30, 34, 41, 50], function (v) { return v > 30; }).opts,
      ans: multiPool([25, 30, 34, 41, 50], function (v) { return v > 30; }).ans,
      note: '30보다 큰 수는 30의 오른쪽에 있는 수예요. 34, 41, 50! 30은 30보다 크지 않아요.',
      explain: '30보다 큰 수는 34, 41, 50이에요.',
      chk: { t: 'pred', pred: 'gt', x: 30, pool: [25, 30, 34, 41, 50] }
    },
    {
      id: 'a4-2', subunit: 'f3-4', kind: 'multi', st: 'n50-cond', label: '심화 4-1',
      prompt: '<b>십의 자리 숫자가 3</b>인 수를 모두 고르세요.',
      opts: multiPool([13, 30, 34, 39, 43], function (v) { return Math.floor(v / 10) === 3; }).opts,
      ans: multiPool([13, 30, 34, 39, 43], function (v) { return Math.floor(v / 10) === 3; }).ans,
      note: '십의 자리 숫자가 3이면 30, 31, 32, … 39예요. 보기 중에서는 <b>30, 34, 39</b>!',
      explain: '십의 자리 숫자가 3인 수는 30, 34, 39예요. 13과 43은 십의 자리 숫자가 1과 4예요.',
      chk: { t: 'tensDigit', d: 3, pool: [13, 30, 34, 39, 43] }
    },
    {
      id: 'a4-3', subunit: 'f3-4', kind: 'multi', st: 'n50-cond', label: '심화 4-2',
      prompt: '<b>일의 자리 숫자가 7</b>인 수를 모두 고르세요.',
      opts: multiPool([17, 27, 37, 74, 47], function (v) { return v % 10 === 7; }).opts,
      ans: multiPool([17, 27, 37, 74, 47], function (v) { return v % 10 === 7; }).ans,
      note: '일의 자리 숫자가 7이면 끝자리가 7이에요. <b>17, 27, 37, 47</b>! 74는 일의 자리가 4예요.',
      explain: '일의 자리 숫자가 7인 수는 17, 27, 37, 47이에요.',
      chk: { t: 'onesDigit', d: 7, pool: [17, 27, 37, 74, 47] }
    },
    {
      id: 'a4-4', subunit: 'f3-4', kind: 'choice', st: 'n50-cond', label: '심화 4-3',
      prompt: '<b>20보다 크고 30보다 작은 수</b>는 모두 몇 개일까요?',
      opts: mkNum(9, [8, 10, 11], 1).opts, ans: 1,
      note: '21, 22, 23, 24, 25, 26, 27, 28, 29 — 하나씩 세어 보면 모두 <b>9개</b>!',
      explain: '20보다 크고 30보다 작은 수는 21~29로 모두 9개예요.',
      chk: { t: 'betweenCount', lo: 20, hi: 30 }
    },

    /* ---------- 4단계 단원 평가 Level 1 (5) ---------- */
    {
      id: 'e1-1', subunit: 'f4-1', kind: 'choice', st: 'n50-count',
      prompt: '10개씩 묶음 3개와 낱개 8개는 모두 몇일까요?',
      visual: function () { return sticks(3, 8); },
      opts: mkNum(38, [30, 35, 83], 1, '').opts, ans: 1,
      explain: '10개씩 3묶음은 30, 낱개 8개를 더하면 38이에요.',
      chk: { t: 'sticksValue' }
    },
    {
      id: 'e1-2', subunit: 'f4-1', kind: 'choice', st: 'n50-teen',
      prompt: '이 수를 바르게 읽은 것은 어느 것일까요?',
      visual: function () { return NV.twoDigit(1, 6); },
      opts: mk('십육', ['십칠', '십오', '육십'], 0).opts, ans: 0,
      explain: '16은 "십육"이라고 읽어요.',
      chk: { t: 'text', v: '십육' }
    },
    {
      id: 'e1-3', subunit: 'f4-1', kind: 'choice', st: 'n50-order',
      prompt: '<b>45 바로 다음</b>에 오는 수는 무엇일까요?',
      opts: mkNum(46, [44, 47, 55], 2, '').opts, ans: 2,
      explain: '45 다음에 오는 수는 46이에요.',
      chk: { t: 'expr', a: 45, op: '+', b: 1 }
    },
    {
      id: 'e1-4', subunit: 'f4-1', kind: 'ox', st: 'n50-ten',
      prompt: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.',
      visual: function () { return bubble('#BFE3FF', '#2B2622', '민수', '40은 10이 4개인 수야.'); },
      ans: 'O',
      explain: '10개씩 묶음 4개는 40이에요. 맞아요!',
      chk: { t: 'ox', v: 'O' }
    },
    {
      id: 'e1-5', subunit: 'f4-1', kind: 'match', st: 'n50-count',
      prompt: '수와 바르게 읽은 말을 이어 보세요.',
      match: {
        left: [{ text: '12' }, { text: '25' }, { text: '30' }, { text: '47' }],
        right: [{ text: '삼십' }, { text: '사십칠' }, { text: '십이' }, { text: '이십오' }],
        ans: { 0: 2, 1: 3, 2: 0, 3: 1 }
      },
      explain: '12는 십이, 25는 이십오, 30은 삼십, 47은 사십칠이라고 읽어요.',
      chk: { t: 'matchText', pairs: [['12', '십이'], ['25', '이십오'], ['30', '삼십'], ['47', '사십칠']] }
    },

    /* ---------- 4단계 단원 평가 Level 2 (5) ---------- */
    {
      id: 'e2-1', subunit: 'f4-2', kind: 'ox', st: 'n50-cmp',
      prompt: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.',
      visual: function () { return bubble('#FFD9E2', '#7A4A2A', '소라', '49는 50보다 큰 수야.'); },
      ans: 'X',
      explain: '49는 50보다 작은 수예요. 49 < 50 이므로 틀렸어요.',
      chk: { t: 'oxCmp', a: 49, op: '>', b: 50 }
    },
    {
      id: 'e2-2', subunit: 'f4-2', kind: 'ox', st: 'n50-comp',
      prompt: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.',
      visual: function () { return bubble('#D6F0C8', '#2B2622', '준호', '26에서 10을 빼면 16이야.'); },
      ans: 'O',
      explain: '26은 10과 16이에요. 26 - 10 = 16이 맞아요!',
      chk: { t: 'oxExpr', a: 26, op: '-', b: 10, res: 16 }
    },
    {
      id: 'e2-3', subunit: 'f4-2', kind: 'choice', st: 'n50-cmp',
      prompt: '형은 구슬이 <b>28개</b>, 동생은 구슬이 <b>31개</b> 있어요. 구슬이 더 많은 사람은 누구일까요?',
      opts: mk('동생', ['형', '두 사람이 같다'], 1).opts, ans: 1,
      explain: '31 > 28 이므로 동생의 구슬이 더 많아요.',
      chk: { t: 'cmpNames', a: 28, b: 31, names: ['형', '동생'] }
    },
    {
      id: 'e2-4', subunit: 'f4-2', kind: 'steps', st: 'n50-count',
      prompt: '<b>서술형</b> · 10개씩 묶은 막대와 낱개 막대를 보고 물음에 답하세요.',
      visual: function () { return sticks(3, 6); },
      steps: [
        { q: '① 10개씩 묶음은 모두 몇 묶음일까요?', opts: ['2묶음', '3묶음', '4묶음'], ans: 1 },
        { q: '② 낱개 막대는 모두 몇 개일까요?', opts: ['5개', '6개', '7개'], ans: 1 },
        { q: '③ 모두 몇 개일까요?', opts: ['35개', '36개', '63개'], ans: 1 }
      ],
      explain: '10개씩 3묶음은 30, 낱개 6개를 더하면 36개예요.',
      chk: { t: 'steps', steps: [{ t: 'tens' }, { t: 'ones' }, { t: 'sticksValue' }] }
    },
    {
      id: 'e2-5', subunit: 'f4-2', kind: 'choice', st: 'n50-cond',
      prompt: '<b>24보다 크고 26보다 작은 수</b>는 무엇일까요?',
      opts: mkNum(25, [23, 26, 27], 0, '').opts, ans: 0,
      explain: '24보다 크고 26보다 작은 수는 25예요.',
      chk: { t: 'between', lo: 24, hi: 26 }
    }
  ];

  /* ---------- 단원 등록 ---------- */
  registry.push({
    id: 'nums50',
    gradeLabel: '1-1',
    unitLabel: '5단원',
    title: '50까지의 수',
    badge: '1-1 · 5단원 50까지의 수',
    icon: '🔟',
    openingQuestion: '10개씩 묶어 세면 얼마나 될까?',
    subtitle: '초등 1학년 1학기 수학',
    intro: '10 묶음과 십몇, 50까지의 수와 크기 비교를 배우는 4단계 학습',
    stages: [
      {
        id: 'f1', no: 1, title: '교과서 개념 익히기', short: '개념', color: 'orange',
        desc: '개념 카드로 10 알아보기, 십몇, 모으기와 가르기, 10개씩 묶어 세기를 배우고 확인해요.',
        subunits: [
          { id: 'f1-1', code: '(1)', title: '10 알아보기', concept: { html: concept10 } },
          { id: 'f1-2', code: '(2)', title: '십몇', concept: { html: conceptTeen } },
          { id: 'f1-3', code: '(3)', title: '모으기와 가르기', concept: { html: conceptBond } },
          { id: 'f1-4', code: '(4)', title: '10개씩 묶어 세기', concept: { html: conceptBundle } }
        ]
      },
      {
        id: 'f2', no: 2, title: '기본기 다지기', short: '기본기', color: 'green',
        desc: '50까지 수 세기, 수 순서, 크기 비교, 선 잇기와 서술형을 풀어요.',
        subunits: [
          { id: 'f2-1', code: '기본 1', title: '50까지 수 세고 읽고 쓰기' },
          { id: 'f2-2', code: '기본 2', title: '수의 순서' },
          { id: 'f2-3', code: '기본 3', title: '크기 비교 · 선 잇기 · 서술형' }
        ]
      },
      {
        id: 'f3', no: 3, title: '응용력 기르기', short: '응용력', color: 'teal',
        desc: '10의 보수와 십몇 가르기, 빈칸 수 배열표, 숫자 카드 두 자리 수, 조건에 맞는 수를 풀어요.',
        subunits: [
          { id: 'f3-1', code: '응용 1', title: '10의 보수와 십몇 가르기' },
          { id: 'f3-2', code: '응용 2', title: '빈칸 뚫린 수 배열표 추론' },
          { id: 'f3-3', code: '응용 3', title: '숫자 카드로 두 자리 수 만들기' },
          { id: 'f3-4', code: '심화 4', title: '조건에 맞는 수 모두 고르기' }
        ]
      },
      {
        id: 'f4', no: 4, title: '단원 평가', short: '단원평가', color: 'navy',
        desc: 'Level 1과 Level 2로 이 단원을 마무리해요.',
        subunits: [
          { id: 'f4-1', code: 'Level 1', title: '단원 평가 Level 1' },
          { id: 'f4-2', code: 'Level 2', title: '단원 평가 Level 2' }
        ]
      }
    ],
    days: [
      { id: 'd1', label: 'Day 1', title: '10 알아보기 · 십몇', subunits: ['f1-1', 'f1-2'], minutes: 10, tip: '9개에 1개를 더하면 10, 10과 몇은 십몇이에요.' },
      { id: 'd2', label: 'Day 2', title: '모으기와 가르기 · 10개씩 묶어 세기', subunits: ['f1-3', 'f1-4'], minutes: 10, tip: '10개씩 묶으면 10, 20, 30, 40, 50!' },
      { id: 'd3', label: 'Day 3', title: '50까지 수 세기 · 수의 순서', subunits: ['f2-1', 'f2-2'], minutes: 11, tip: '10개씩 묶음은 십의 자리, 낱개는 일의 자리예요.' },
      { id: 'd4', label: 'Day 4', title: '크기 비교·서술형 · 10의 보수', subunits: ['f2-3', 'f3-1'], minutes: 12, tip: '10의 친구를 찾으면 십몇을 금방 갈라요.' },
      { id: 'd5', label: 'Day 5', title: '빈칸 수 배열표 · 숫자 카드', subunits: ['f3-2', 'f3-3'], minutes: 13, tip: '빈칸은 앞의 수와 뒤의 수를 함께 봐요.' },
      { id: 'd6', label: 'Day 6', title: '조건에 맞는 수 모두 고르기', subunits: ['f3-4'], minutes: 10, tip: '십의 자리와 일의 자리 숫자를 하나씩 확인해요.' },
      { id: 'd7', label: 'Day 7', title: '단원 평가 Level 1 · Level 2', subunits: ['f4-1', 'f4-2'], minutes: 12, tip: '배운 것을 스스로 확인해요.' }
    ],
    questions: Q
  });
})();
