/* =====================================================================
   수학 놀이터 — 단원 데이터 모듈: 초1-2 · 6단원 「덧셈과 뺄셈(3)」
   2022 개정 초등수학 1학년 2학기
   받아올림·받아내림이 없는 (몇십몇)±(몇), (몇십)±(몇십), (몇십몇)±(몇십몇)
   → 세로셈·가로셈 → 덧셈과 뺄셈 혼합 문장제
   ===================================================================== */
(function () {
  'use strict';
  var registry = (window.MS_UNITS = window.MS_UNITS || []);
  var G = window.MS_G12_ART;
  var NV = window.MS_ART.NV;
  var K = window.MS_G12_KIT;
  var Q = K.choice, OX = K.ox, MU = K.multi, ST = K.steps;

  function bubble(bg, hair, who, text) {
    var face = '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35" fill="' + bg + '" class="ln"/>' +
      '<path d="M11 40 C13 16 67 16 69 40 C60 29 47 26 40 26 C33 26 20 29 11 40 Z" fill="' + hair + '"/>' +
      '<circle cx="29" cy="43" r="3.4" fill="#2B2622"/><circle cx="51" cy="43" r="3.4" fill="#2B2622"/>' +
      '<path d="M31 54 Q40 61 49 54" stroke="#2B2622" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
    return '<div class="bubble-wrap"><div class="bubble-face">' + face + '</div>' +
      '<div class="bubble"><b>' + who + '</b><p>' + text + '</p></div></div>';
  }

  /* ---------- 개념 카드 ---------- */
  function concept1() {
    var h = '<div class="concept-intro">(몇십몇)+(몇)은 <em>세로셈</em>으로 나타내면 자리를 헷갈리지 않아요. 일의 자리끼리, 십의 자리끼리 자리를 맞추고 <b>일의 자리부터</b> 더해요.</div>';
    h += '<div class="nv-two"><div class="nv-cap"><b>세로셈 — 자리를 맞추어 써요</b>' + G.vertical(34, '+', 5, { reveal: true }) + '</div>' +
      '<div class="nv-cap"><b>가로셈</b>' + '<div class="eq-line"><span class="eq-cell">34</span><span class="eq-cell op">+</span><span class="eq-cell">5</span><span class="eq-cell op">=</span><span class="eq-cell">39</span></div>' + '</div></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 34 + 5에서 5는 <u>일의 자리</u>에 써야 해요. 4 + 5 = 9이므로 답은 39예요.</div>';
    return h;
  }
  function concept2() {
    var h = '<div class="concept-intro">(몇십몇)−(몇)도 <em>세로셈</em>으로 나타내고 <b>일의 자리부터</b> 빼요. 받아내림이 없으면 그대로 빼면 돼요.</div>';
    h += '<div class="nv-two"><div class="nv-cap"><b>세로셈 — 일의 자리부터 빼요</b>' + G.vertical(47, '-', 5, { reveal: true }) + '</div>' +
      '<div class="nv-cap"><b>가로셈</b>' + '<div class="eq-line"><span class="eq-cell">47</span><span class="eq-cell op">−</span><span class="eq-cell">5</span><span class="eq-cell op">=</span><span class="eq-cell">42</span></div>' + '</div></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 47 − 5에서 5는 일의 자리에 맞추어요. 7 − 5 = 2이므로 답은 42예요.</div>';
    return h;
  }
  function concept3() {
    var h = '<div class="concept-intro">(몇십)+(몇십), (몇십)−(몇십)은 <em>십의 자리 숫자끼리</em> 계산해요. 40 + 30은 10이 4개와 3개를 모으는 것과 같아요.</div>';
    h += '<div class="nv-two"><div class="nv-cap"><b>40 + 30 — 10이 4개 + 3개 = 7개</b>' + '<div class="eq-line"><span class="eq-cell">40</span><span class="eq-cell op">+</span><span class="eq-cell">30</span><span class="eq-cell op">=</span><span class="eq-cell">70</span></div>' + '</div>' +
      '<div class="nv-cap"><b>80 − 50 — 10이 8개 − 5개 = 3개</b>' + '<div class="eq-line"><span class="eq-cell">80</span><span class="eq-cell op">−</span><span class="eq-cell">50</span><span class="eq-cell op">=</span><span class="eq-cell">30</span></div>' + '</div></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 40 + 30은 4 + 3 = 7을 먼저 계산해 70이라고 해요. 80 − 50은 8 − 5 = 3을 계산해 30이에요.</div>';
    return h;
  }
  function concept4() {
    var h = '<div class="concept-intro">(몇십몇)+(몇십몇)은 <b>일의 자리끼리</b>, <b>십의 자리끼리</b> 자리를 맞추어 더해요. 받아올림이 없으면 십의 자리 숫자끼리, 일의 자리 숫자끼리 그대로 더하면 돼요.</div>';
    h += '<div class="nv-two"><div class="nv-cap"><b>세로셈</b>' + G.vertical(23, '+', 45, { reveal: true }) + '</div>' +
      '<div class="nv-cap"><b>가로셈</b>' + '<div class="eq-line"><span class="eq-cell">23</span><span class="eq-cell op">+</span><span class="eq-cell">45</span><span class="eq-cell op">=</span><span class="eq-cell">68</span></div>' + '</div></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 23 + 45에서 일의 자리 3 + 5 = 8, 십의 자리 2 + 4 = 6이므로 답은 68이에요.</div>';
    return h;
  }
  function concept5() {
    var h = '<div class="concept-intro">(몇십몇)−(몇십몇)도 <b>일의 자리끼리</b>, <b>십의 자리끼리</b> 자리를 맞추어 빼요.</div>';
    h += '<div class="nv-two"><div class="nv-cap"><b>세로셈</b>' + G.vertical(76, '-', 42, { reveal: true }) + '</div>' +
      '<div class="nv-cap"><b>가로셈</b>' + '<div class="eq-line"><span class="eq-cell">76</span><span class="eq-cell op">−</span><span class="eq-cell">42</span><span class="eq-cell op">=</span><span class="eq-cell">34</span></div>' + '</div></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 76 − 42에서 일의 자리 6 − 2 = 4, 십의 자리 7 − 4 = 3이므로 답은 34예요.</div>';
    return h;
  }
  function concept6() {
    var h = '<div class="concept-intro">문제를 읽고 <b>더하는지 빼는지</b> 잘 찾아 식을 세워요. 더하고 나서 빼거나, 빼고 나서 더하는 문제도 있어요.</div>';
    h += '<div class="nv-pill"><b>사과 43개</b><span>20개를 팔고, 12개를 더 팔았어요 → 43 − 20 − 12 = 11개</span></div>';
    h += '<div class="nv-stack"><div class="eq-line"><span class="eq-cell">43</span><span class="eq-cell op">−</span><span class="eq-cell">20</span><span class="eq-cell op">=</span><span class="eq-cell">23</span></div>' +
      '<div class="eq-line"><span class="eq-cell">23</span><span class="eq-cell op">−</span><span class="eq-cell">12</span><span class="eq-cell op">=</span><span class="eq-cell">11</span></div></div>';
    h += '<div class="nv-pill"><b>리본 25자루와 끈 14자루</b><span>"모두 몇 자루"를 물으면 → 25 + 14 = 39자루</span></div>';
    h += '<div class="nv-pill"><b>책 85권 중 52권 빌려주고 30권 더 받음</b><span>85 − 52 = 33, 33 + 30 = 63권</span></div>';
    h += '<div class="table-wrap"><table class="flat-table"><thead><tr><th>문제의 낱말</th><th>어떤 계산?</th></tr></thead><tbody>' +
      '<tr><td><b>모두 몇 개</b></td><td><b>더하기 (+)</b></td></tr>' +
      '<tr><td><b>남은 것, 먹었어요</b></td><td><b>빼기 (−)</b></td></tr>' +
      '<tr><td><b>더 받았어요, 더 만들었어요</b></td><td><b>더하기 (+)</b></td></tr></tbody></table></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> "모두 몇 개", "더 많아지면"은 <u>덧셈</u>, "남은", "먹었어요", "주었어요"는 <u>뺄셈</u>으로 생각해요. 두 번 계산하는 문제는 <u>차례대로</u> 식을 세워요.</div>';
    return h;
  }

  /* =====================================================================
     문제 목록 (52문항)
     ===================================================================== */
  var qs = [];

  /* ---------- 1단계 개념 확인 (6소단원 × 3 = 18) ---------- */
  qs.push(
    Q({ id: 'c1-1', sub: 'g12u6-c1', st: 'g12-as3-add1', q: '세로셈을 보고 <b>34 + 5</b>를 계산하면 얼마일까요?', v: G.vertical(34, '+', 5), c: '39', w: ['38', '40', '37'], p: 1, ex: '일의 자리 4 + 5 = 9, 십의 자리 3은 그대로 — 답은 39예요.', chk: { t: 'vertical', a: 34, op: '+', b: 5 } }),
    Q({ id: 'c1-2', sub: 'g12u6-c1', st: 'g12-as3-add1', q: '세로셈의 빈 자리 답을 구하세요. <b>52 + 6</b>은 얼마일까요?', v: G.vertical(52, '+', 6), c: '58', w: ['57', '59', '68'], p: 0, ex: '일의 자리 2 + 6 = 8이므로 답은 58이에요.', chk: { t: 'vertical', a: 52, op: '+', b: 6 } }),
    Q({ id: 'c1-3', sub: 'g12u6-c1', st: 'g12-as3-add1', q: '<b>63 + 4</b>를 계산하면 얼마일까요?', c: '67', w: ['66', '68', '97'], p: 2, ex: '일의 자리 3 + 4 = 7, 십의 자리 6은 그대로 — 답은 67이에요.', chk: { t: 'expr', a: 63, op: '+', b: 4 } }),

    Q({ id: 'c2-1', sub: 'g12u6-c2', st: 'g12-as3-sub1', q: '세로셈을 보고 <b>47 − 5</b>를 계산하면 얼마일까요?', v: G.vertical(47, '-', 5), c: '42', w: ['41', '43', '52'], p: 0, ex: '일의 자리 7 − 5 = 2, 십의 자리 4는 그대로 — 답은 42예요.', chk: { t: 'vertical', a: 47, op: '-', b: 5 } }),
    Q({ id: 'c2-2', sub: 'g12u6-c2', st: 'g12-as3-sub1', q: '세로셈의 빈 자리 답을 구하세요. <b>68 − 6</b>은 얼마일까요?', v: G.vertical(68, '-', 6), c: '62', w: ['61', '63', '72'], p: 2, ex: '일의 자리 8 − 6 = 2이므로 답은 62예요.', chk: { t: 'vertical', a: 68, op: '-', b: 6 } }),
    Q({ id: 'c2-3', sub: 'g12u6-c2', st: 'g12-as3-sub1', q: '<b>75 − 3</b>을 계산하면 얼마일까요?', c: '72', w: ['71', '73', '42'], p: 1, ex: '일의 자리 5 − 3 = 2, 십의 자리 7은 그대로 — 답은 72예요.', chk: { t: 'expr', a: 75, op: '-', b: 3 } }),

    Q({ id: 'c3-1', sub: 'g12u6-c3', st: 'g12-as3-tens', q: '<b>40 + 30</b>을 계산하면 얼마일까요?', c: '70', w: ['60', '80', '30'], p: 0, ex: '10이 4개와 3개를 모으면 7개이므로 70이에요.', chk: { t: 'expr', a: 40, op: '+', b: 30 } }),
    Q({ id: 'c3-2', sub: 'g12u6-c3', st: 'g12-as3-tens', q: '<b>80 − 50</b>을 계산하면 얼마일까요?', c: '30', w: ['40', '20', '50'], p: 1, ex: '10이 8개에서 5개를 빼면 3개이므로 30이에요.', chk: { t: 'expr', a: 80, op: '-', b: 50 } }),
    Q({ id: 'c3-3', sub: 'g12u6-c3', st: 'g12-as3-tens', q: '10이 5개와 10이 3개를 모으면 얼마일까요?', c: '80', w: ['70', '90', '53'], p: 2, ex: '10이 5개는 50, 10이 3개는 30이므로 50 + 30 = 80이에요.', chk: { t: 'expr', a: 50, op: '+', b: 30 } }),

    Q({ id: 'c4-1', sub: 'g12u6-c4', st: 'g12-as3-add2', q: '세로셈을 보고 <b>23 + 45</b>를 계산하면 얼마일까요?', v: G.vertical(23, '+', 45), c: '68', w: ['67', '69', '78'], p: 0, ex: '일의 자리 3 + 5 = 8, 십의 자리 2 + 4 = 6이므로 답은 68이에요.', chk: { t: 'vertical', a: 23, op: '+', b: 45 } }),
    Q({ id: 'c4-2', sub: 'g12u6-c4', st: 'g12-as3-add2', q: '세로셈의 빈 자리 답을 구하세요. <b>54 + 31</b>은 얼마일까요?', v: G.vertical(54, '+', 31), c: '85', w: ['84', '86', '75'], p: 2, ex: '일의 자리 4 + 1 = 5, 십의 자리 5 + 3 = 8이므로 답은 85예요.', chk: { t: 'vertical', a: 54, op: '+', b: 31 } }),
    Q({ id: 'c4-3', sub: 'g12u6-c4', st: 'g12-as3-add2', q: '<b>36 + 52</b>를 계산하면 얼마일까요?', c: '88', w: ['87', '89', '78'], p: 1, ex: '일의 자리 6 + 2 = 8, 십의 자리 3 + 5 = 8이므로 답은 88이에요.', chk: { t: 'expr', a: 36, op: '+', b: 52 } }),

    Q({ id: 'c5-1', sub: 'g12u6-c5', st: 'g12-as3-sub2', q: '세로셈을 보고 <b>76 − 42</b>를 계산하면 얼마일까요?', v: G.vertical(76, '-', 42), c: '34', w: ['33', '35', '44'], p: 0, ex: '일의 자리 6 − 2 = 4, 십의 자리 7 − 4 = 3이므로 답은 34예요.', chk: { t: 'vertical', a: 76, op: '-', b: 42 } }),
    Q({ id: 'c5-2', sub: 'g12u6-c5', st: 'g12-as3-sub2', q: '세로셈의 빈 자리 답을 구하세요. <b>85 − 63</b>은 얼마일까요?', v: G.vertical(85, '-', 63), c: '22', w: ['21', '23', '32'], p: 1, ex: '일의 자리 5 − 3 = 2, 십의 자리 8 − 6 = 2이므로 답은 22예요.', chk: { t: 'vertical', a: 85, op: '-', b: 63 } }),
    Q({ id: 'c5-3', sub: 'g12u6-c5', st: 'g12-as3-sub2', q: '<b>97 − 56</b>을 계산하면 얼마일까요?', c: '41', w: ['40', '42', '51'], p: 2, ex: '일의 자리 7 − 6 = 1, 십의 자리 9 − 5 = 4이므로 답은 41이에요.', chk: { t: 'expr', a: 97, op: '-', b: 56 } }),

    Q({ id: 'c6-1', sub: 'g12u6-c6', st: 'g12-as3-story', q: '사과가 43개 있었어요. 오전에 20개를 팔고, 오후에 12개를 더 팔았어요. 남은 사과는 몇 개일까요?', c: '11개', w: ['10개', '12개', '31개'], p: 0, ex: '43 − 20 = 23, 23 − 12 = 11이므로 11개가 남아요.', chk: { t: 'expr3', a: 43, op1: '-', b: 20, op2: '-', c: 12 } }),
    Q({ id: 'c6-2', sub: 'g12u6-c6', st: 'g12-as3-story', q: '리본이 25자루, 끈이 14자루 있어요. 모두 몇 자루일까요?', c: '39자루', w: ['38자루', '40자루', '29자루'], p: 1, ex: '25 + 14 = 39이므로 모두 39자루예요.', chk: { t: 'expr', a: 25, op: '+', b: 14 } }),
    Q({ id: 'c6-3', sub: 'g12u6-c6', st: 'g12-as3-story', q: '상자에 연필이 47자루 있었어요. 20자루를 꺼내고, 다시 12자루를 넣었어요. 지금 상자에 있는 연필은 몇 자루일까요?', c: '39자루', w: ['38자루', '40자루', '37자루'], p: 0, ex: '47 − 20 = 27, 27 + 12 = 39이므로 39자루예요.', chk: { t: 'expr3', a: 47, op1: '-', b: 20, op2: '+', c: 12 } })
  );

  /* ---------- 2단계 기본기 (3소단원 × 4 = 12) ---------- */
  qs.push(
    Q({ id: 'b1-1', sub: 'g12u6-b1', st: 'g12-as3-add1', q: '세로셈의 빈 자리 답을 구하세요. <b>62 + 7</b>은 얼마일까요?', v: G.vertical(62, '+', 7), c: '69', w: ['68', '70', '59'], p: 0, ex: '일의 자리 2 + 7 = 9이므로 답은 69예요.', chk: { t: 'vertical', a: 62, op: '+', b: 7 } }),
    Q({ id: 'b1-2', sub: 'g12u6-b1', st: 'g12-as3-add1', q: '세로셈의 빈 자리 답을 구하세요. <b>46 + 3</b>은 얼마일까요?', v: G.vertical(46, '+', 3), c: '49', w: ['48', '50', '39'], p: 1, ex: '일의 자리 6 + 3 = 9이므로 답은 49예요.', chk: { t: 'vertical', a: 46, op: '+', b: 3 } }),
    Q({ id: 'b1-3', sub: 'g12u6-b1', st: 'g12-as3-sub1', q: '세로셈의 빈 자리 답을 구하세요. <b>58 − 4</b>는 얼마일까요?', v: G.vertical(58, '-', 4), c: '54', w: ['53', '55', '44'], p: 2, ex: '일의 자리 8 − 4 = 4이므로 답은 54예요.', chk: { t: 'vertical', a: 58, op: '-', b: 4 } }),
    Q({ id: 'b1-4', sub: 'g12u6-b1', st: 'g12-as3-sub1', q: '세로셈의 빈 자리 답을 구하세요. <b>79 − 6</b>은 얼마일까요?', v: G.vertical(79, '-', 6), c: '73', w: ['72', '74', '63'], p: 0, ex: '일의 자리 9 − 6 = 3이므로 답은 73이에요.', chk: { t: 'vertical', a: 79, op: '-', b: 6 } }),

    Q({ id: 'b2-1', sub: 'g12u6-b2', st: 'g12-as3-tens', q: '<b>30 + 40</b>을 계산하면 얼마일까요?', c: '70', w: ['60', '80', '10'], p: 1, ex: '10이 3개와 4개를 모으면 7개이므로 70이에요.', chk: { t: 'expr', a: 30, op: '+', b: 40 } }),
    Q({ id: 'b2-2', sub: 'g12u6-b2', st: 'g12-as3-tens', q: '<b>60 + 20</b>을 계산하면 얼마일까요?', c: '80', w: ['70', '90', '40'], p: 2, ex: '10이 6개와 2개를 모으면 8개이므로 80이에요.', chk: { t: 'expr', a: 60, op: '+', b: 20 } }),
    Q({ id: 'b2-3', sub: 'g12u6-b2', st: 'g12-as3-tens', q: '<b>70 − 40</b>을 계산하면 얼마일까요?', c: '30', w: ['40', '20', '50'], p: 1, ex: '10이 7개에서 4개를 빼면 3개이므로 30이에요.', chk: { t: 'expr', a: 70, op: '-', b: 40 } }),
    Q({ id: 'b2-4', sub: 'g12u6-b2', st: 'g12-as3-tens', q: '<b>80 − 20</b>을 계산하면 얼마일까요?', c: '60', w: ['50', '70', '40'], p: 2, ex: '10이 8개에서 2개를 빼면 6개이므로 60이에요.', chk: { t: 'expr', a: 80, op: '-', b: 20 } }),

    Q({ id: 'b3-1', sub: 'g12u6-b3', st: 'g12-as3-add2', q: '세로셈의 빈 자리 답을 구하세요. <b>42 + 35</b>는 얼마일까요?', v: G.vertical(42, '+', 35), c: '77', w: ['76', '78', '87'], p: 0, ex: '일의 자리 2 + 5 = 7, 십의 자리 4 + 3 = 7이므로 답은 77이에요.', chk: { t: 'vertical', a: 42, op: '+', b: 35 } }),
    Q({ id: 'b3-2', sub: 'g12u6-b3', st: 'g12-as3-add2', q: '세로셈의 빈 자리 답을 구하세요. <b>51 + 48</b>은 얼마일까요?', v: G.vertical(51, '+', 48), c: '99', w: ['98', '89', '91'], p: 1, ex: '일의 자리 1 + 8 = 9, 십의 자리 5 + 4 = 9이므로 답은 99예요.', chk: { t: 'vertical', a: 51, op: '+', b: 48 } }),
    Q({ id: 'b3-3', sub: 'g12u6-b3', st: 'g12-as3-sub2', q: '세로셈의 빈 자리 답을 구하세요. <b>67 − 34</b>는 얼마일까요?', v: G.vertical(67, '-', 34), c: '33', w: ['32', '34', '43'], p: 0, ex: '일의 자리 7 − 4 = 3, 십의 자리 6 − 3 = 3이므로 답은 33이에요.', chk: { t: 'vertical', a: 67, op: '-', b: 34 } }),
    Q({ id: 'b3-4', sub: 'g12u6-b3', st: 'g12-as3-sub2', q: '세로셈의 빈 자리 답을 구하세요. <b>88 − 56</b>은 얼마일까요?', v: G.vertical(88, '-', 56), c: '32', w: ['31', '33', '42'], p: 1, ex: '일의 자리 8 − 6 = 2, 십의 자리 8 − 5 = 3이므로 답은 32예요.', chk: { t: 'vertical', a: 88, op: '-', b: 56 } })
  );

  /* ---------- 3단계 응용·심화 (3소단원 × 4 = 12) ---------- */
  qs.push(
    Q({ id: 'a1-1', sub: 'g12u6-a1', st: 'g12-as3-add1', q: '세로셈의 <b>□</b>에 알맞은 수는 무엇일까요?', v: G.vertical(63, '+', 4, { blank: 'ones' }), c: '7', w: ['6', '8', '67'], p: 0, ex: '일의 자리 3 + 4 = 7이므로 □는 7이에요.', chk: { t: 'verticalPart', a: 63, op: '+', b: 4, part: 'ones' } }),
    Q({ id: 'a1-2', sub: 'g12u6-a1', st: 'g12-as3-sub1', q: '세로셈의 <b>□</b>에 알맞은 수는 무엇일까요?', v: G.vertical(58, '-', 3, { blank: 'ones' }), c: '5', w: ['4', '6', '55'], p: 2, ex: '일의 자리 8 − 3 = 5이므로 □는 5예요.', chk: { t: 'verticalPart', a: 58, op: '-', b: 3, part: 'ones' } }),
    Q({ id: 'a1-3', sub: 'g12u6-a1', st: 'g12-as3-add2', q: '<b>□ + 24 = 57</b>에서 □ 안에 들어갈 수는 무엇일까요?', c: '33', w: ['32', '34', '81'], p: 1, ex: '57 − 24 = 33이므로 □는 33이에요.', chk: { t: 'expr', a: 57, op: '-', b: 24 } }),
    Q({ id: 'a1-4', sub: 'g12u6-a1', st: 'g12-as3-sub2', q: '<b>62 − □ = 41</b>에서 □ 안에 들어갈 수는 무엇일까요?', c: '21', w: ['20', '22', '31'], p: 0, ex: '62 − 41 = 21이므로 □는 21이에요.', chk: { t: 'expr', a: 62, op: '-', b: 41 } }),

    Q({ id: 'a2-1', sub: 'g12u6-a2', st: 'g12-as3-add2', q: '계산 결과가 <b>56</b>인 덧셈식은 어느 것일까요?', c: '23 + 33', w: ['24 + 31', '35 + 22', '41 + 16'], p: 2, ex: '23 + 33 = 56이에요. 24 + 31 = 55, 35 + 22 = 57, 41 + 16 = 57이에요.', chk: { t: 'exprPick', op: '+', target: 56 } }),
    Q({ id: 'a2-2', sub: 'g12u6-a2', st: 'g12-as3-sub2', q: '계산 결과가 <b>24</b>인 뺄셈식은 어느 것일까요?', c: '58 - 34', w: ['59 - 34', '57 - 35', '56 - 31'], p: 0, ex: '58 − 34 = 24예요. 59 − 34 = 25, 57 − 35 = 22, 56 − 31 = 25예요.', chk: { t: 'exprPick', op: '-', target: 24 } }),
    Q({ id: 'a2-3', sub: 'g12u6-a2', st: 'g12-as3-add2', q: '<b>□ + 32 = 79</b>에서 □ 안에 들어갈 수는 무엇일까요?', c: '47', w: ['46', '48', '111'], p: 2, ex: '79 − 32 = 47이므로 □는 47이에요.', chk: { t: 'expr', a: 79, op: '-', b: 32 } }),
    MU({ id: 'a2-4', sub: 'g12u6-a2', st: 'g12-as3-add2', q: '계산 결과가 <b>40보다 큰</b> 덧셈식을 모두 고르세요.', opts: ['23 + 15', '31 + 14', '22 + 11', '40 + 6'], ans: [1, 3], ex: '23 + 15 = 38, 31 + 14 = 45, 22 + 11 = 33, 40 + 6 = 46이에요. 40보다 큰 것은 31 + 14와 40 + 6이에요.', chk: { t: 'predExpr', op: '+', cmp: 'gt', target: 40, pool: [[23, 15], [31, 14], [22, 11], [40, 6]] } }),

    Q({ id: 'a3-1', sub: 'g12u6-a3', st: 'g12-as3-story', q: '버스에 24명이 타고 있었어요. 정류장에서 15명이 더 타고, 다음 정류장에서 12명이 내렸어요. 버스에 남은 사람은 몇 명일까요?', c: '27명', w: ['26명', '28명', '51명'], p: 1, ex: '24 + 15 = 39, 39 − 12 = 27이므로 27명이에요.', chk: { t: 'expr3', a: 24, op1: '+', b: 15, op2: '-', c: 12 } }),
    Q({ id: 'a3-2', sub: 'g12u6-a3', st: 'g12-as3-story', q: '도서관에 책이 85권 있었어요. 52권을 빌려주고, 오후에 30권을 더 받았어요. 지금 도서관에 있는 책은 몇 권일까요?', c: '63권', w: ['62권', '64권', '3권'], p: 0, ex: '85 − 52 = 33, 33 + 30 = 63이므로 63권이에요.', chk: { t: 'expr3', a: 85, op1: '-', b: 52, op2: '+', c: 30 } }),
    Q({ id: 'a3-3', sub: 'g12u6-a3', st: 'g12-as3-story', q: '세 수 21, 34, 42 중에서 <b>가장 큰 수와 가장 작은 수의 합</b>은 얼마일까요?', c: '63', w: ['62', '64', '76'], p: 2, ex: '가장 큰 수는 42, 가장 작은 수는 21이에요. 42 + 21 = 63이에요.', chk: { t: 'sumMaxMin', pool: [21, 34, 42] } }),
    Q({ id: 'a3-4', sub: 'g12u6-a3', st: 'g12-as3-story', q: '어떤 수에서 23을 더했더니 58이 되었어요. 어떤 수는 무엇일까요?', c: '35', w: ['34', '36', '81'], p: 0, ex: '58 − 23 = 35이므로 어떤 수는 35예요.', chk: { t: 'expr', a: 58, op: '-', b: 23 } })
  );

  /* ---------- 4단계 단원 평가 Level 1 (5) ---------- */
  qs.push(
    Q({ id: 'e1-1', sub: 'g12u6-e1', st: 'g12-as3-add1', q: '세로셈의 빈 자리 답을 구하세요. <b>45 + 3</b>은 얼마일까요?', v: G.vertical(45, '+', 3), c: '48', w: ['47', '49', '75'], p: 1, ex: '일의 자리 5 + 3 = 8이므로 답은 48이에요.', chk: { t: 'vertical', a: 45, op: '+', b: 3 } }),
    Q({ id: 'e1-2', sub: 'g12u6-e1', st: 'g12-as3-sub1', q: '세로셈의 빈 자리 답을 구하세요. <b>76 − 5</b>는 얼마일까요?', v: G.vertical(76, '-', 5), c: '71', w: ['70', '72', '31'], p: 0, ex: '일의 자리 6 − 5 = 1이므로 답은 71이에요.', chk: { t: 'vertical', a: 76, op: '-', b: 5 } }),
    Q({ id: 'e1-3', sub: 'g12u6-e1', st: 'g12-as3-tens', q: '<b>50 + 40</b>을 계산하면 얼마일까요?', c: '90', w: ['80', '100', '10'], p: 2, ex: '10이 5개와 4개를 모으면 9개이므로 90이에요.', chk: { t: 'expr', a: 50, op: '+', b: 40 } }),
    Q({ id: 'e1-4', sub: 'g12u6-e1', st: 'g12-as3-add2', q: '세로셈의 빈 자리 답을 구하세요. <b>34 + 52</b>는 얼마일까요?', v: G.vertical(34, '+', 52), c: '86', w: ['85', '87', '76'], p: 1, ex: '일의 자리 4 + 2 = 6, 십의 자리 3 + 5 = 8이므로 답은 86이에요.', chk: { t: 'vertical', a: 34, op: '+', b: 52 } }),
    Q({ id: 'e1-5', sub: 'g12u6-e1', st: 'g12-as3-sub2', q: '세로셈의 빈 자리 답을 구하세요. <b>89 − 47</b>은 얼마일까요?', v: G.vertical(89, '-', 47), c: '42', w: ['41', '43', '52'], p: 0, ex: '일의 자리 9 − 7 = 2, 십의 자리 8 − 4 = 4이므로 답은 42예요.', chk: { t: 'vertical', a: 89, op: '-', b: 47 } })
  );

  /* ---------- 4단계 단원 평가 Level 2 (5) ---------- */
  qs.push(
    OX({ id: 'e2-1', sub: 'g12u6-e2', st: 'g12-as3-add2', q: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.', v: bubble('#FFF3CE', '#2B2622', '소라', '63 + 24 = 87이야.'), a: 'O', ex: '일의 자리 3 + 4 = 7, 십의 자리 6 + 2 = 8이므로 87이에요. 맞아요!', chk: { t: 'oxExpr', a: 63, op: '+', b: 24, claim: 87 } }),
    OX({ id: 'e2-2', sub: 'g12u6-e2', st: 'g12-as3-sub1', q: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.', v: bubble('#BFE3FF', '#2B2622', '민수', '58 − 30 = 38이야.'), a: 'X', ex: '일의 자리 8 − 0 = 8, 십의 자리 5 − 3 = 2이므로 28이에요. 38이 아니에요.', chk: { t: 'oxExpr', a: 58, op: '-', b: 30, claim: 38 } }),
    ST({ id: 'e2-3', sub: 'g12u6-e2', st: 'g12-as3-story', q: '<b>서술형</b> · 가게에 빵이 46개 있었어요. 오전에 22개를 팔고, 오후에 13개를 더 만들었어요.',
      steps: [
        { q: '① 오전에 팔고 남은 빵은 몇 개일까요?', opts: ['24개', '23개', '25개'], ans: 0 },
        { q: '② 지금 가게에 있는 빵은 모두 몇 개일까요?', opts: ['37개', '36개', '38개'], ans: 0 },
        { q: '③ 빵 30개를 더 만들면 모두 몇 개일까요?', opts: ['67개', '66개', '68개'], ans: 0 }
      ],
      ex: '46 − 22 = 24, 24 + 13 = 37, 37 + 30 = 67이에요.',
      chk: { t: 'steps', steps: [{ t: 'expr', a: 46, op: '-', b: 22 }, { t: 'expr3', a: 46, op1: '-', b: 22, op2: '+', c: 13 }, { t: 'expr', a: 37, op: '+', b: 30 }] } }),
    Q({ id: 'e2-4', sub: 'g12u6-e2', st: 'g12-as3-add2', q: '<b>35 + 42</b>와 계산 결과가 <b>같은 식</b>은 어느 것일까요?', c: '42 + 35', w: ['43 + 35', '35 + 24', '40 + 35'], p: 1, ex: '42 + 35 = 77이에요. 43 + 35 = 78, 35 + 24 = 59, 40 + 35 = 75예요.', chk: { t: 'exprSame', target: [35, '+', 42], exprs: [[42, '+', 35], [43, '+', 35], [35, '+', 24], [40, '+', 35]] } }),
    MU({ id: 'e2-5', sub: 'g12u6-e2', st: 'g12-as3-add2', q: '계산 결과가 <b>50보다 작은</b> 덧셈식을 모두 고르세요.', opts: ['31 + 12', '42 + 14', '22 + 31', '15 + 22'], ans: [0, 3], ex: '31 + 12 = 43, 42 + 14 = 56, 22 + 31 = 53, 15 + 22 = 37이에요. 50보다 작은 것은 31 + 12와 15 + 22예요.', chk: { t: 'predExpr', op: '+', cmp: 'lt', target: 50, pool: [[31, 12], [42, 14], [22, 31], [15, 22]] } })
  );

  /* ---------- 단원 등록 ---------- */
  registry.push({
    id: 'g12_u6',
    gradeLabel: '1-2',
    unitLabel: '6단원',
    title: '덧셈과 뺄셈(3)',
    badge: '1-2 · 6단원 덧셈과 뺄셈(3)',
    icon: '📏',
    openingQuestion: '두 자리 수의 덧셈과 뺄셈은 어떻게 할까?',
    subtitle: '초등 1학년 2학기 수학',
    intro: '받아올림·받아내림 없는 (몇십몇)±(몇), (몇십)±(몇십), (몇십몇)±(몇십몇) 세로셈과 혼합 문장제',
    stages: [
      {
        id: 'g12u6s1', no: 1, title: '교과서 개념 익히기', short: '개념', color: 'orange',
        desc: '개념 카드로 (몇십몇)+(몇), (몇십몇)−(몇), (몇십)±(몇십), (몇십몇)±(몇십몇) 세로셈과 혼합 문장제를 배워요.',
        subunits: [
          { id: 'g12u6-c1', code: '(1)', title: '(몇십몇) + (몇)', concept: { html: concept1 } },
          { id: 'g12u6-c2', code: '(2)', title: '(몇십몇) − (몇)', concept: { html: concept2 } },
          { id: 'g12u6-c3', code: '(3)', title: '(몇십) + (몇십), (몇십) − (몇십)', concept: { html: concept3 } },
          { id: 'g12u6-c4', code: '(4)', title: '(몇십몇) + (몇십몇)', concept: { html: concept4 } },
          { id: 'g12u6-c5', code: '(5)', title: '(몇십몇) − (몇십몇)', concept: { html: concept5 } },
          { id: 'g12u6-c6', code: '(6)', title: '덧셈과 뺄셈 혼합 문장제', concept: { html: concept6 } }
        ]
      },
      {
        id: 'g12u6s2', no: 2, title: '기본기 다지기', short: '기본기', color: 'green',
        desc: '세로셈으로 (몇십몇)±(몇), (몇십)±(몇십), (몇십몇)±(몇십몇)을 차근차근 연습해요.',
        subunits: [
          { id: 'g12u6-b1', code: '기본 1', title: '(몇십몇) ± (몇) 세로셈' },
          { id: 'g12u6-b2', code: '기본 2', title: '(몇십) ± (몇십)' },
          { id: 'g12u6-b3', code: '기본 3', title: '(몇십몇) ± (몇십몇) 세로셈' }
        ]
      },
      {
        id: 'g12u6s3', no: 3, title: '응용력 기르기', short: '응용력', color: 'teal',
        desc: '세로셈의 빈칸과 모르는 수 찾기, 조건에 맞는 식 고르기, 혼합 문장제를 해결해요.',
        subunits: [
          { id: 'g12u6-a1', code: '응용 1', title: '세로셈 빈칸과 모르는 수' },
          { id: 'g12u6-a2', code: '응용 2', title: '조건에 맞는 식 찾기·비교' },
          { id: 'g12u6-a3', code: '심화 3', title: '혼합 문장제와 추론' }
        ]
      },
      {
        id: 'g12u6s4', no: 4, title: '단원 평가', short: '단원평가', color: 'navy',
        desc: 'Level 1과 Level 2로 이 단원을 마무리해요.',
        subunits: [
          { id: 'g12u6-e1', code: 'Level 1', title: '단원 평가 Level 1' },
          { id: 'g12u6-e2', code: 'Level 2', title: '단원 평가 Level 2' }
        ]
      }
    ],
    days: [
      { id: 'd1', label: 'Day 1', title: '(몇십몇)+(몇) · (몇십몇)−(몇)', subunits: ['g12u6-c1', 'g12u6-c2'], minutes: 10, tip: '일의 자리끼리 자리를 맞추어 써요.' },
      { id: 'd2', label: 'Day 2', title: '(몇십)±(몇십) · (몇십몇)+(몇십몇)', subunits: ['g12u6-c3', 'g12u6-c4'], minutes: 10, tip: '십의 자리 숫자끼리 계산해요.' },
      { id: 'd3', label: 'Day 3', title: '(몇십몇)−(몇십몇) · 혼합 문장제', subunits: ['g12u6-c5', 'g12u6-c6'], minutes: 10, tip: '더하는지 빼는지 낱말을 찾아요.' },
      { id: 'd4', label: 'Day 4', title: '(몇십몇)±(몇) · (몇십)±(몇십)', subunits: ['g12u6-b1', 'g12u6-b2'], minutes: 12, tip: '일의 자리부터 차례대로 계산해요.' },
      { id: 'd5', label: 'Day 5', title: '(몇십몇)±(몇십몇) · 세로셈 빈칸', subunits: ['g12u6-b3', 'g12u6-a1'], minutes: 12, tip: '□는 거꾸로 계산해서 구해요.' },
      { id: 'd6', label: 'Day 6', title: '조건에 맞는 식 · 혼합 문장제', subunits: ['g12u6-a2', 'g12u6-a3'], minutes: 12, tip: '차례로 계산해요.' },
      { id: 'd7', label: 'Day 7', title: '단원 평가 Level 1 · Level 2', subunits: ['g12u6-e1', 'g12u6-e2'], minutes: 12, tip: '배운 것을 스스로 확인해요.' }
    ],
    questions: qs
  });
})();
