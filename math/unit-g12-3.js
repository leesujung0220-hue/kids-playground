/* =====================================================================
   수학 놀이터 — 단원 데이터 모듈: 초1-2 · 3단원 「모양과 시각」
   2022 개정 초등수학 1학년 2학기
   평면 모양(네모·세모·동그라미) 찾기 → 입체 모양 본뜨기 → 꾸민 그림에서 도형 세기
   → 몇 시(정각) → 몇 시 30분(짧은바늘은 두 숫자 사이 한가운데) → 시계 바늘과 시간의 흐름
   모든 시계는 각도를 계산해 SVG로 직접 그립니다. (분침 = 분×6°, 시침 = 시×30° + 분×0.5°)
   ===================================================================== */
(function () {
  'use strict';
  var registry = (window.MS_UNITS = window.MS_UNITS || []);
  var G = window.MS_G12_ART;
  var NV = window.MS_ART.NV;
  var K = window.MS_G12_KIT;
  var Q = K.choice, OX = K.ox, MA = K.match, ST = K.steps;

  function bubble(bg, hair, who, text) {
    var face = '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35" fill="' + bg + '" class="ln"/>' +
      '<path d="M11 40 C13 16 67 16 69 40 C60 29 47 26 40 26 C33 26 20 29 11 40 Z" fill="' + hair + '"/>' +
      '<circle cx="29" cy="43" r="3.4" fill="#2B2622"/><circle cx="51" cy="43" r="3.4" fill="#2B2622"/>' +
      '<path d="M31 54 Q40 61 49 54" stroke="#2B2622" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
    return '<div class="bubble-wrap"><div class="bubble-face">' + face + '</div>' +
      '<div class="bubble"><b>' + who + '</b><p>' + text + '</p></div></div>';
  }
  function two(a, b) { return '<div class="nv-two">' + a + b + '</div>'; }
  function cap(title, inner) { return '<div class="nv-cap"><b>' + title + '</b>' + inner + '</div>'; }

  /* 흩어 놓은 도형 목록 (문제와 검증이 같은 목록을 씁니다) */
  var SC1 = ['circle', 'rect', 'triangle', 'circle', 'rect'];                 /* 동그라미 2, 네모 2, 세모 1 */
  var SC2 = ['triangle', 'circle', 'rect', 'triangle', 'circle', 'circle'];   /* 동그라미 3, 세모 2, 네모 1 */
  var SC_SHAPE = { circle: 'circle', rect: 'rect', triangle: 'tri' };
  function scatterHtml(list) {
    return G.shapeScatter(list.map(function (s) { return { s: s === 'triangle' ? 'tri' : s }; })).html;
  }
  function cnt(list, s) { return list.filter(function (x) { return x === s; }).length; }

  /* ---------- 개념 카드 ---------- */
  function concept1() {
    var h = '<div class="concept-intro">평면 모양에는 <em>네모</em>, <em>세모</em>, <em>동그라미</em>가 있어요. 모양마다 생긴 특징이 달라요.</div>';
    h += '<div class="trio">' +
      '<div class="trio-item">' + G.flatShape('rect', '#FFD27A', 58) + '<span>네모</span><span>뾰족한 곳 4개</span></div>' +
      '<div class="trio-item">' + G.flatShape('tri', '#FF8A8A', 58) + '<span>세모</span><span>뾰족한 곳 3개</span></div>' +
      '<div class="trio-item">' + G.flatShape('circle', '#5BB8F5', 58) + '<span>동그라미</span><span>뾰족한 곳 0개</span></div>' +
      '</div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 네모는 뾰족한 곳이 <u>4개</u>, 세모는 <u>3개</u>예요. 동그라미는 뾰족한 곳이 없이 <u>둥글어요</u>.</div>';
    return h;
  }
  function concept2() {
    var h = '<div class="concept-intro">입체 모양을 종이 위에 대고 그대로 그리면 <em>평면 모양</em>이 나와요. 이것을 <b>본뜨기</b>라고 해요.</div>';
    h += '<div class="nv-nlist">' +
      '<div class="nv-pill"><b>상자 모양</b><span>종이에 본뜨면 <u>네모</u>가 그려져요.</span></div>' +
      '<div class="nv-pill"><b>원기둥 모양</b><span>밑면을 본뜨면 <u>동그라미</u>가 그려져요.</span></div>' +
      '<div class="nv-pill"><b>공 모양</b><span>종이 위에서 굴리면 <u>동그라미</u>가 그려져요.</span></div></div>';
    h += G.trace('box') + G.trace('cyl');
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 상자 모양을 본뜨면 <u>네모</u>, 원기둥 모양의 밑면을 본뜨면 <u>동그라미</u>가 나와요.</div>';
    return h;
  }
  function concept3() {
    var h = '<div class="concept-intro">여러 가지 모양으로 꾸민 그림에서 <em>네모·세모·동그라미</em>가 각각 몇 개인지 세어 보세요. 그림을 이루는 모양을 하나씩 짚으며 세면 빠뜨리지 않아요.</div>';
    h += G.scene('house').html;
    h += '<div class="nv-pill"><b>집 그림</b><span>세모 1개(지붕) · 동그라미 1개(해) · 네모 4개(몸체, 문, 창 2개)</span></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 모양별로 표시하며 세어 보면 몇 개인지 정확히 알 수 있어요.</div>';
    return h;
  }
  function concept4() {
    var h = '<div class="concept-intro"><b>몇 시</b>는 짧은바늘(시침)이 가리키는 숫자로 읽어요. 정각일 때 긴바늘(분침)은 항상 <em>12</em>를 가리켜요.</div>';
    h += two(cap('짧은바늘은 3, 긴바늘은 12 → 3시', G.clock(3, 0)), cap('짧은바늘은 12, 긴바늘은 12 → 12시', G.clock(12, 0)));
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 짧은바늘이 가리키는 숫자가 <u>몇 시</u>예요. 3시는 "세 시"라고 읽어요.</div>';
    return h;
  }
  function concept5() {
    var h = '<div class="concept-intro"><b>몇 시 30분</b>이면 긴바늘은 항상 <em>6</em>을 가리켜요. 짧은바늘은 두 숫자 <b>사이 한가운데</b>에 있어요.</div>';
    h += two(cap('3시 30분 — 짧은바늘은 3과 4 사이 한가운데', G.clock(3, 30)), cap('8시 30분 — 짧은바늘은 8과 9 사이 한가운데', G.clock(8, 30)));
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 3시 30분일 때 짧은바늘은 3에 있지 않고 <u>3과 4 사이 한가운데</u>에 있어요. 긴바늘이 6을 가리키면 30분이에요.</div>';
    return h;
  }
  function concept6() {
    var h = '<div class="concept-intro">시계에는 <b>짧은바늘(시침)</b>과 <b>긴바늘(분침)</b>이 있어요. 1시간은 60분이고, 30분이 지나면 긴바늘이 12에서 6으로 가요.</div>';
    h += two(cap('10시 — 긴바늘은 12', G.clock(10, 0)), cap('10시 30분 — 긴바늘은 6', G.clock(10, 30)));
    h += '<div class="table-wrap"><table class="flat-table"><thead><tr><th>지금 시각</th><th>30분 후</th><th>1시간 후</th></tr></thead><tbody>' +
      '<tr><td><b>2시</b></td><td><b>2시 30분</b></td><td><b>3시</b></td></tr>' +
      '<tr><td><b>7시 30분</b></td><td><b>8시</b></td><td><b>8시 30분</b></td></tr>' +
      '<tr><td><b>11시 30분</b></td><td><b>12시</b></td><td><b>12시 30분</b></td></tr></tbody></table></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 30분은 1시간의 반이에요. 30분이 지나면 긴바늘이 12에서 6으로 반 바퀴 돌아요.</div>';
    return h;
  }

  /* =====================================================================
     문제 목록 (52문항)
     ===================================================================== */
  var qs = [];

  /* ---------- 1단계 개념 확인 (6소단원 × 3 = 18) ---------- */
  qs.push(
    Q({ id: 'c1-1', sub: 'g12u3-c1', st: 'g12-sh-find', q: '뾰족한 곳이 <b>3개</b> 있는 평면 모양은 무엇일까요?', c: '세모', w: ['네모', '동그라미'], p: 1, ex: '세모는 뾰족한 곳(꼭짓점)이 3개예요. 네모는 4개, 동그라미는 없어요.', chk: { t: 'text', v: '세모' } }),
    Q({ id: 'c1-2', sub: 'g12u3-c1', st: 'g12-sh-count', q: '그림에서 <b>네모</b>는 모두 몇 개일까요?', v: scatterHtml(SC1), c: '2개', w: ['1개', '3개', '4개'], p: 2, ex: '그림에서 네모는 2개예요.', chk: { t: 'scatterCount', shape: 'rect', items: SC1, n: cnt(SC1, 'rect') } }),
    Q({ id: 'c1-3', sub: 'g12u3-c1', st: 'g12-sh-find', q: '동그라미의 특징을 바르게 말한 것은 어느 것일까요?', c: '뾰족한 곳이 없이 둥글어요', w: ['뾰족한 곳이 4개예요', '뾰족한 곳이 3개예요'], p: 0, ex: '동그라미는 뾰족한 곳이 없이 둥글어요.', chk: { t: 'text', v: '뾰족한 곳이 없이 둥글어요' } }),

    Q({ id: 'c2-1', sub: 'g12u3-c2', st: 'g12-sh-trace', q: '상자 모양을 종이 위에 본뜨면 어떤 모양이 그려질까요?', v: G.trace('box', { hideOut: true }), c: '네모', w: ['세모', '동그라미'], p: 0, ex: '상자 모양의 면은 네모이므로 종이에 본뜨면 네모가 그려져요.', chk: { t: 'traceOut', solid: 'box', out: 'rect' } }),
    Q({ id: 'c2-2', sub: 'g12u3-c2', st: 'g12-sh-trace', q: '원기둥 모양의 밑면을 종이 위에 본뜨면 어떤 모양이 그려질까요?', v: G.trace('cyl', { hideOut: true }), c: '동그라미', w: ['네모', '세모'], p: 1, ex: '원기둥의 밑면은 동그라미이므로 본뜨면 동그라미가 그려져요.', chk: { t: 'traceOut', solid: 'cyl', out: 'circle' } }),
    Q({ id: 'c2-3', sub: 'g12u3-c2', st: 'g12-sh-trace', q: '공 모양을 종이 위에서 굴리면 어떤 모양이 그려질까요?', v: G.trace('ball', { hideOut: true }), c: '동그라미', w: ['네모', '세모'], p: 2, ex: '공 모양은 어느 방향으로 굴려도 동그라미가 그려져요.', chk: { t: 'traceOut', solid: 'ball', out: 'circle' } }),

    Q({ id: 'c3-1', sub: 'g12u3-c3', st: 'g12-sh-count', q: '집 그림에서 <b>세모</b>는 모두 몇 개일까요?', v: G.scene('house').html, c: '1개', w: ['2개', '3개', '0개'], p: 0, ex: '지붕이 세모 1개예요. 세모는 모두 1개예요.', chk: { t: 'shapeCount', scene: 'house', shape: 'tri', n: 1 } }),
    Q({ id: 'c3-2', sub: 'g12u3-c3', st: 'g12-sh-count', q: '집 그림에서 <b>네모</b>는 모두 몇 개일까요?', v: G.scene('house').html, c: '4개', w: ['3개', '5개', '2개'], p: 1, ex: '몸체, 문, 창 2개 — 네모는 모두 4개예요.', chk: { t: 'shapeCount', scene: 'house', shape: 'rect', n: 4 } }),
    Q({ id: 'c3-3', sub: 'g12u3-c3', st: 'g12-sh-count', q: '물고기 그림에서 <b>동그라미</b>는 모두 몇 개일까요?', v: G.scene('fish').html, c: '4개', w: ['3개', '5개', '2개'], p: 2, ex: '물고기 몸통, 눈, 물방울 2개 — 동그라미는 모두 4개예요.', chk: { t: 'shapeCount', scene: 'fish', shape: 'circle', n: 4 } }),

    Q({ id: 'c4-1', sub: 'g12u3-c4', st: 'g12-sh-clock', q: '시계가 나타내는 시각은 몇 시일까요?', v: G.clock(5, 0), c: '5시', w: ['4시', '6시', '12시'], p: 1, ex: '짧은바늘이 5를 가리키고 긴바늘이 12를 가리키므로 5시예요.', chk: { t: 'clock', h: 5, m: 0, ask: 'say' } }),
    Q({ id: 'c4-2', sub: 'g12u3-c4', st: 'g12-sh-clock', q: '시계가 나타내는 시각은 몇 시일까요?', v: G.clock(11, 0), c: '11시', w: ['1시', '10시', '12시'], p: 0, ex: '짧은바늘이 11을 가리키고 긴바늘이 12를 가리키므로 11시예요.', chk: { t: 'clock', h: 11, m: 0, ask: 'say' } }),
    Q({ id: 'c4-3', sub: 'g12u3-c4', st: 'g12-sh-clock', q: '<b>2시</b>일 때 짧은바늘과 긴바늘이 가리키는 숫자를 바르게 말한 것은 어느 것일까요?', c: '짧은바늘 2, 긴바늘 12', w: ['짧은바늘 12, 긴바늘 2', '짧은바늘 2, 긴바늘 6'], p: 0, ex: '정각일 때 짧은바늘은 시를 가리키는 2, 긴바늘은 12를 가리켜요.', chk: { t: 'text', v: '짧은바늘 2, 긴바늘 12' } }),

    Q({ id: 'c5-1', sub: 'g12u3-c5', st: 'g12-sh-clock', q: '시계가 나타내는 시각은 몇 시 몇 분일까요?', v: G.clock(3, 30), c: '3시 30분', w: ['3시', '4시 30분', '6시 3분'], p: 1, ex: '긴바늘이 6을 가리키면 30분이에요. 짧은바늘은 3과 4 사이 한가운데 있으므로 3시 30분이에요.', chk: { t: 'clock', h: 3, m: 30, ask: 'say' } }),
    Q({ id: 'c5-2', sub: 'g12u3-c5', st: 'g12-sh-clock', q: '시계가 나타내는 시각은 몇 시 몇 분일까요?', v: G.clock(8, 30), c: '8시 30분', w: ['8시', '9시 30분', '6시 8분'], p: 2, ex: '긴바늘이 6을 가리키고 짧은바늘은 8과 9 사이 한가운데 있으므로 8시 30분이에요.', chk: { t: 'clock', h: 8, m: 30, ask: 'say' } }),
    Q({ id: 'c5-3', sub: 'g12u3-c5', st: 'g12-sh-clockhand', q: '<b>2시 30분</b>일 때 짧은바늘의 위치를 바르게 말한 것은 어느 것일까요?', v: G.clock(2, 30), c: '2와 3 사이 한가운데', w: ['2 위', '3 위', '12 위'], p: 0, ex: '2시 30분이면 짧은바늘은 2와 3 사이 한가운데에 있어요.', chk: { t: 'clockBetween', h: 2, m: 30 } }),

    Q({ id: 'c6-1', sub: 'g12u3-c6', st: 'g12-sh-clockhand', q: '시계가 <b>9시</b>일 때 긴바늘이 가리키는 숫자는 몇일까요?', v: G.clock(9, 0), c: '12', w: ['9', '6', '3'], p: 1, ex: '정각일 때 긴바늘(분침)은 항상 12를 가리켜요.', chk: { t: 'clock', h: 9, m: 0, ask: 'minuteNum' } }),
    Q({ id: 'c6-2', sub: 'g12u3-c6', st: 'g12-sh-clockhand', q: '시계가 <b>4시 30분</b>일 때 긴바늘이 가리키는 숫자는 몇일까요?', v: G.clock(4, 30), c: '6', w: ['4', '12', '30'], p: 0, ex: '30분일 때 긴바늘(분침)은 6을 가리켜요.', chk: { t: 'clock', h: 4, m: 30, ask: 'minuteNum' } }),
    Q({ id: 'c6-3', sub: 'g12u3-c6', st: 'g12-sh-clockhand', q: '시계가 나타내는 시각에서 <b>1시간 후</b>는 몇 시일까요?', v: G.clock(6, 0), c: '7시', w: ['6시', '8시', '5시'], p: 2, ex: '6시에서 1시간 후는 7시예요.', chk: { t: 'clock', h: 6, m: 0, ask: 'after1h' } })
  );

  /* ---------- 2단계 기본기 (3소단원 × 4 = 12) ---------- */
  qs.push(
    Q({ id: 'b1-1', sub: 'g12u3-b1', st: 'g12-sh-count', q: '그림에서 <b>동그라미</b>는 모두 몇 개일까요?', v: scatterHtml(SC2), c: '3개', w: ['2개', '4개', '1개'], p: 0, ex: '그림에서 동그라미는 3개예요.', chk: { t: 'scatterCount', shape: 'circle', items: SC2, n: cnt(SC2, 'circle') } }),
    Q({ id: 'b1-2', sub: 'g12u3-b1', st: 'g12-sh-count', q: '그림에서 <b>세모</b>는 모두 몇 개일까요?', v: scatterHtml(SC2), c: '2개', w: ['1개', '3개', '4개'], p: 1, ex: '그림에서 세모는 2개예요.', chk: { t: 'scatterCount', shape: 'tri', items: SC2, n: cnt(SC2, 'triangle') } }),
    Q({ id: 'b1-3', sub: 'g12u3-b1', st: 'g12-sh-count', q: '기차 그림에서 <b>네모</b>는 모두 몇 개일까요?', v: G.scene('train').html, c: '4개', w: ['3개', '5개', '6개'], p: 2, ex: '엔진 몸통, 굴뚝, 객차, 창 — 네모는 모두 4개예요.', chk: { t: 'shapeCount', scene: 'train', shape: 'rect', n: 4 } }),
    Q({ id: 'b1-4', sub: 'g12u3-b1', st: 'g12-sh-find', q: '네모 모양이 <b>아닌 것</b>은 어느 것일까요?', c: '공', w: ['책상', '칠판', '창문'], p: 0, ex: '공은 동그라미 모양이에요. 책상, 칠판, 창문은 네모 모양이에요.', chk: { t: 'text', v: '공' } }),

    Q({ id: 'b2-1', sub: 'g12u3-b2', st: 'g12-sh-count', q: '로봇 그림에서 <b>네모</b>는 모두 몇 개일까요?', v: G.scene('robot').html, c: '7개', w: ['6개', '8개', '5개'], p: 0, ex: '머리, 입, 몸통, 팔 2개, 다리 2개 — 네모는 모두 7개예요.', chk: { t: 'shapeCount', scene: 'robot', shape: 'rect', n: 7 } }),
    Q({ id: 'b2-2', sub: 'g12u3-b2', st: 'g12-sh-count', q: '로봇 그림에서 <b>동그라미</b>는 모두 몇 개일까요?', v: G.scene('robot').html, c: '4개', w: ['3개', '5개', '2개'], p: 1, ex: '눈 2개, 단추 2개 — 동그라미는 모두 4개예요.', chk: { t: 'shapeCount', scene: 'robot', shape: 'circle', n: 4 } }),
    Q({ id: 'b2-3', sub: 'g12u3-b2', st: 'g12-sh-count', q: '기차 그림에서 <b>동그라미</b>는 모두 몇 개일까요?', v: G.scene('train').html, c: '5개', w: ['4개', '6개', '3개'], p: 2, ex: '연기 2개, 바퀴 3개 — 동그라미는 모두 5개예요.', chk: { t: 'shapeCount', scene: 'train', shape: 'circle', n: 5 } }),
    Q({ id: 'b2-4', sub: 'g12u3-b2', st: 'g12-sh-trace', q: '상자 모양을 종이에 본뜬 것으로 바른 것은 어느 것일까요?', v: G.trace('box', { hideOut: true }), c: '네모', w: ['세모', '동그라미'], p: 2, ex: '상자 모양을 본뜨면 네모가 그려져요.', chk: { t: 'traceOut', solid: 'box', out: 'rect' } }),

    Q({ id: 'b3-1', sub: 'g12u3-b3', st: 'g12-sh-clock', q: '시계가 나타내는 시각은 몇 시일까요?', v: G.clock(7, 0), c: '7시', w: ['6시', '8시', '12시'], p: 0, ex: '짧은바늘이 7을 가리키고 긴바늘이 12를 가리키므로 7시예요.', chk: { t: 'clock', h: 7, m: 0, ask: 'say' } }),
    Q({ id: 'b3-2', sub: 'g12u3-b3', st: 'g12-sh-clock', q: '시계가 나타내는 시각은 몇 시 몇 분일까요?', v: G.clock(10, 30), c: '10시 30분', w: ['10시', '11시 30분', '6시 10분'], p: 1, ex: '긴바늘이 6을 가리키고 짧은바늘은 10과 11 사이 한가운데 있으므로 10시 30분이에요.', chk: { t: 'clock', h: 10, m: 30, ask: 'say' } }),
    Q({ id: 'b3-3', sub: 'g12u3-b3', st: 'g12-sh-clock', q: '시계가 나타내는 시각은 몇 시 몇 분일까요?', v: G.clock(12, 30), c: '12시 30분', w: ['12시', '1시 30분', '6시 12분'], p: 2, ex: '긴바늘이 6을 가리키고 짧은바늘은 12와 1 사이 한가운데 있으므로 12시 30분이에요.', chk: { t: 'clock', h: 12, m: 30, ask: 'say' } }),
    Q({ id: 'b3-4', sub: 'g12u3-b3', st: 'g12-sh-clockhand', q: '<b>6시 30분</b>을 바르게 나타낸 시계의 바늘은 어느 것일까요?', c: '긴바늘 6, 짧은바늘 6과 7 사이', w: ['긴바늘 12, 짧은바늘 6', '긴바늘 6, 짧은바늘 7', '긴바늘 12, 짧은바늘 6과 7 사이'], p: 3, ex: '6시 30분이면 긴바늘은 6을 가리키고, 짧은바늘은 6과 7 사이 한가운데에 있어요.', chk: { t: 'text', v: '긴바늘 6, 짧은바늘 6과 7 사이' } })
  );

  /* ---------- 3단계 응용·심화 (3소단원 × 4 = 12) ---------- */
  qs.push(
    Q({ id: 'a1-1', sub: 'g12u3-a1', st: 'g12-sh-count', q: '꽃 그림에서 <b>동그라미</b>는 모두 몇 개일까요?', v: G.scene('flower').html, c: '6개', w: ['5개', '7개', '4개'], p: 0, ex: '꽃잎 5개와 꽃 가운데 1개 — 동그라미는 모두 6개예요.', chk: { t: 'shapeCount', scene: 'flower', shape: 'circle', n: 6 } }),
    Q({ id: 'a1-2', sub: 'g12u3-a1', st: 'g12-sh-count', q: '꽃 그림에서 <b>네모</b>는 모두 몇 개일까요?', v: G.scene('flower').html, c: '3개', w: ['2개', '4개', '6개'], p: 2, ex: '줄기, 화분 윗부분, 화분 — 네모는 모두 3개예요.', chk: { t: 'shapeCount', scene: 'flower', shape: 'rect', n: 3 } }),
    Q({ id: 'a1-3', sub: 'g12u3-a1', st: 'g12-sh-count', q: '로켓 그림에서 <b>세모</b>는 모두 몇 개일까요?', v: G.scene('rocket').html, c: '4개', w: ['3개', '5개', '2개'], p: 1, ex: '코 1개, 날개 2개, 불꽃 1개 — 세모는 모두 4개예요.', chk: { t: 'shapeCount', scene: 'rocket', shape: 'tri', n: 4 } }),
    Q({ id: 'a1-4', sub: 'g12u3-a1', st: 'g12-sh-count', q: '로켓 그림에서 <b>동그라미</b>는 모두 몇 개일까요?', v: G.scene('rocket').html, c: '4개', w: ['3개', '5개', '2개'], p: 3, ex: '창문 1개와 별 3개 — 동그라미는 모두 4개예요.', chk: { t: 'shapeCount', scene: 'rocket', shape: 'circle', n: 4 } }),

    Q({ id: 'a2-1', sub: 'g12u3-a2', st: 'g12-sh-clockhand', q: '지금은 <b>2시</b>예요. <b>30분 후</b>는 몇 시 몇 분일까요?', v: G.clock(2, 0), c: '2시 30분', w: ['3시', '3시 30분', '12시 30분'], p: 0, ex: '2시에서 30분이 지나면 2시 30분이에요. 긴바늘이 12에서 6으로 가요.', chk: { t: 'clock', h: 2, m: 0, ask: 'after30' } }),
    Q({ id: 'a2-2', sub: 'g12u3-a2', st: 'g12-sh-clockhand', q: '지금은 <b>5시</b>예요. <b>1시간 후</b>는 몇 시일까요?', v: G.clock(5, 0), c: '6시', w: ['4시', '5시 30분', '7시'], p: 1, ex: '5시에서 1시간이 지나면 6시예요.', chk: { t: 'clock', h: 5, m: 0, ask: 'after1h' } }),
    Q({ id: 'a2-3', sub: 'g12u3-a2', st: 'g12-sh-clockhand', q: '지금은 <b>7시 30분</b>이에요. <b>30분 후</b>는 몇 시일까요?', v: G.clock(7, 30), c: '8시', w: ['7시', '8시 30분', '6시 30분'], p: 2, ex: '7시 30분에서 30분이 지나면 8시예요. 30분 + 30분 = 1시간이에요.', chk: { t: 'clock', h: 7, m: 30, ask: 'after30' } }),
    Q({ id: 'a2-4', sub: 'g12u3-a2', st: 'g12-sh-clockhand', q: '지금은 <b>11시 30분</b>이에요. <b>1시간 후</b>는 몇 시 몇 분일까요?', v: G.clock(11, 30), c: '12시 30분', w: ['11시 30분', '1시 30분', '12시'], p: 0, ex: '11시 30분에서 1시간이 지나면 12시 30분이에요.', chk: { t: 'clock', h: 11, m: 30, ask: 'after1h' } }),

    Q({ id: 'a3-1', sub: 'g12u3-a3', st: 'g12-sh-make', q: '집 그림에서 <b>네모와 세모</b>는 모두 몇 개일까요?', v: G.scene('house').html, c: '5개', w: ['4개', '6개', '3개'], p: 1, ex: '네모 4개와 세모 1개를 합하면 5개예요.', chk: { t: 'shapeCount2', scene: 'house', shapes: ['rect', 'tri'], n: 5 } }),
    Q({ id: 'a3-2', sub: 'g12u3-a3', st: 'g12-sh-make', q: '물고기 그림에서 <b>네모와 세모</b>는 모두 몇 개일까요?', v: G.scene('fish').html, c: '4개', w: ['3개', '5개', '6개'], p: 0, ex: '네모 2개(바닥, 수초)와 세모 2개(꼬리, 등지느러미)를 합하면 4개예요.', chk: { t: 'shapeCount2', scene: 'fish', shapes: ['rect', 'tri'], n: 4 } }),
    Q({ id: 'a3-3', sub: 'g12u3-a3', st: 'g12-sh-clockhand', q: '시계가 나타내는 시각보다 <b>1시간 후</b>는 몇 시 몇 분일까요?', v: G.clock(4, 30), c: '5시 30분', w: ['4시 30분', '5시', '6시 30분'], p: 2, ex: '4시 30분에서 1시간이 지나면 5시 30분이에요.', chk: { t: 'clock', h: 4, m: 30, ask: 'after1h' } }),
    ST({ id: 'a3-4', sub: 'g12u3-a3', st: 'g12-sh-make', q: '<b>서술형</b> · 로봇 그림을 보고 물음에 답하세요.', v: G.scene('robot').html,
      steps: [
        { q: '① 네모는 모두 몇 개일까요?', opts: ['6개', '7개', '8개'], ans: 1 },
        { q: '② 동그라미는 모두 몇 개일까요?', opts: ['3개', '4개', '5개'], ans: 1 },
        { q: '③ 네모는 동그라미보다 몇 개 더 많을까요?', opts: ['2개', '3개', '4개'], ans: 1 }
      ],
      ex: '네모 7개, 동그라미 4개예요. 7 − 4 = 3이므로 네모가 3개 더 많아요.',
      chk: { t: 'steps', steps: [{ t: 'shapeCount', scene: 'robot', shape: 'rect', n: 7 }, { t: 'shapeCount', scene: 'robot', shape: 'circle', n: 4 }, { t: 'num', v: 3 }] } })
  );

  /* ---------- 4단계 단원 평가 Level 1 (5) ---------- */
  qs.push(
    Q({ id: 'e1-1', sub: 'g12u3-e1', st: 'g12-sh-clock', q: '시계가 나타내는 시각은 몇 시일까요?', v: G.clock(1, 0), c: '1시', w: ['11시', '2시', '12시'], p: 0, ex: '짧은바늘이 1을 가리키고 긴바늘이 12를 가리키므로 1시예요.', chk: { t: 'clock', h: 1, m: 0, ask: 'say' } }),
    Q({ id: 'e1-2', sub: 'g12u3-e1', st: 'g12-sh-clock', q: '시계가 나타내는 시각은 몇 시 몇 분일까요?', v: G.clock(6, 30), c: '6시 30분', w: ['6시', '7시 30분', '12시 30분'], p: 2, ex: '긴바늘이 6을 가리키고 짧은바늘은 6과 7 사이 한가운데 있으므로 6시 30분이에요.', chk: { t: 'clock', h: 6, m: 30, ask: 'say' } }),
    Q({ id: 'e1-3', sub: 'g12u3-e1', st: 'g12-sh-trace', q: '원기둥 모양의 밑면을 본뜨면 어떤 모양이 그려질까요?', v: G.trace('cyl', { hideOut: true }), c: '동그라미', w: ['네모', '세모'], p: 1, ex: '원기둥의 밑면은 동그라미이므로 동그라미가 그려져요.', chk: { t: 'traceOut', solid: 'cyl', out: 'circle' } }),
    Q({ id: 'e1-4', sub: 'g12u3-e1', st: 'g12-sh-count', q: '기차 그림에서 <b>세모</b>는 모두 몇 개일까요?', v: G.scene('train').html, c: '1개', w: ['0개', '2개', '3개'], p: 0, ex: '깃발이 세모 1개예요.', chk: { t: 'shapeCount', scene: 'train', shape: 'tri', n: 1 } }),
    OX({ id: 'e1-5', sub: 'g12u3-e1', st: 'g12-sh-find', q: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.', v: bubble('#FFF3CE', '#2B2622', '가영', '네모는 뾰족한 곳이 4개야.'), a: 'O', ex: '네모는 꼭짓점(뾰족한 곳)이 4개예요. 맞아요!', chk: { t: 'ox', truth: true } })
  );

  /* ---------- 4단계 단원 평가 Level 2 (5) ---------- */
  qs.push(
    OX({ id: 'e2-1', sub: 'g12u3-e2', st: 'g12-sh-find', q: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.', v: bubble('#BFE3FF', '#2B2622', '민수', '동그라미는 뾰족한 곳이 3개야.'), a: 'X', ex: '동그라미는 뾰족한 곳이 없이 둥글어요. 뾰족한 곳이 3개인 것은 세모예요.', chk: { t: 'ox', truth: false } }),
    Q({ id: 'e2-2', sub: 'g12u3-e2', st: 'g12-sh-count', q: '꽃 그림에서 <b>세모</b>는 모두 몇 개일까요?', v: G.scene('flower').html, c: '2개', w: ['1개', '3개', '4개'], p: 1, ex: '잎 2개가 세모예요.', chk: { t: 'shapeCount', scene: 'flower', shape: 'tri', n: 2 } }),
    Q({ id: 'e2-3', sub: 'g12u3-e2', st: 'g12-sh-clockhand', q: '시계가 <b>8시 30분</b>일 때 짧은바늘은 어디에 있을까요?', v: G.clock(8, 30), c: '8과 9 사이 한가운데', w: ['8 위', '9 위', '12 위'], p: 0, ex: '8시 30분이면 짧은바늘은 8과 9 사이 한가운데에 있어요.', chk: { t: 'clockBetween', h: 8, m: 30 } }),
    MA({ id: 'e2-4', sub: 'g12u3-e2', st: 'g12-sh-find', q: '모양과 그 이름을 바르게 이어 보세요.',
      left: [{ text: '□' }, { text: '△' }, { text: '○' }],
      right: [{ text: '동그라미' }, { text: '세모' }, { text: '네모' }],
      ans: { 0: 2, 1: 1, 2: 0 },
      ex: '□는 네모, △는 세모, ○는 동그라미예요.',
      chk: { t: 'matchText', pairs: [['□', '네모'], ['△', '세모'], ['○', '동그라미']] } }),
    ST({ id: 'e2-5', sub: 'g12u3-e2', st: 'g12-sh-clockhand', q: '<b>서술형</b> · 시계가 가리키는 시각을 보고 물음에 답하세요.', v: G.clock(7, 0),
      steps: [
        { q: '① 지금은 몇 시일까요?', opts: ['6시', '7시', '8시'], ans: 1 },
        { q: '② 30분 후는 몇 시 몇 분일까요?', opts: ['7시 30분', '8시', '6시 30분'], ans: 0 },
        { q: '③ 1시간 후는 몇 시일까요?', opts: ['8시', '7시 30분', '9시'], ans: 0 }
      ],
      ex: '지금은 7시예요. 30분 후는 7시 30분, 1시간 후는 8시예요.',
      chk: { t: 'steps', steps: [{ t: 'clock', h: 7, m: 0, ask: 'say' }, { t: 'clock', h: 7, m: 0, ask: 'after30' }, { t: 'clock', h: 7, m: 0, ask: 'after1h' }] } })
  );

  /* ---------- 단원 등록 ---------- */
  registry.push({
    id: 'g12_u3',
    gradeLabel: '1-2',
    unitLabel: '3단원',
    title: '모양과 시각',
    badge: '1-2 · 3단원 모양과 시각',
    icon: '🕒',
    openingQuestion: '시계는 몇 시를 가리키고 있을까?',
    subtitle: '초등 1학년 2학기 수학',
    intro: '평면 모양 찾기와 입체 모양 본뜨기, 도형 세기, 몇 시와 몇 시 30분 시계 읽기',
    stages: [
      {
        id: 'g12u3s1', no: 1, title: '교과서 개념 익히기', short: '개념', color: 'orange',
        desc: '개념 카드로 네모·세모·동그라미 찾기, 입체 모양 본뜨기, 도형 세기, 몇 시와 몇 시 30분을 배워요.',
        subunits: [
          { id: 'g12u3-c1', code: '(1)', title: '평면 모양 찾기', concept: { html: concept1 } },
          { id: 'g12u3-c2', code: '(2)', title: '입체 모양 본뜨기', concept: { html: concept2 } },
          { id: 'g12u3-c3', code: '(3)', title: '꾸민 그림에서 도형 세기', concept: { html: concept3 } },
          { id: 'g12u3-c4', code: '(4)', title: '몇 시 알기', concept: { html: concept4 } },
          { id: 'g12u3-c5', code: '(5)', title: '몇 시 30분 알기', concept: { html: concept5 } },
          { id: 'g12u3-c6', code: '(6)', title: '시계 바늘과 시간의 흐름', concept: { html: concept6 } }
        ]
      },
      {
        id: 'g12u3s2', no: 2, title: '기본기 다지기', short: '기본기', color: 'green',
        desc: '평면 모양 구별과 도형 세기, 본뜨기, 시계 읽기를 차근차근 익혀요.',
        subunits: [
          { id: 'g12u3-b1', code: '기본 1', title: '평면 모양 구별·찾기' },
          { id: 'g12u3-b2', code: '기본 2', title: '도형 개수 세기·본뜨기' },
          { id: 'g12u3-b3', code: '기본 3', title: '몇 시·몇 시 30분 읽기' }
        ]
      },
      {
        id: 'g12u3s3', no: 3, title: '응용력 기르기', short: '응용력', color: 'teal',
        desc: '그림에서 여러 도형 세기와 시계를 보고 30분 후·1시간 후 시각을 구해요.',
        subunits: [
          { id: 'g12u3-a1', code: '응용 1', title: '꾸민 그림의 도형 세기' },
          { id: 'g12u3-a2', code: '응용 2', title: '30분 후·1시간 후 시각' },
          { id: 'g12u3-a3', code: '심화 3', title: '도형 비교와 시각 추론' }
        ]
      },
      {
        id: 'g12u3s4', no: 4, title: '단원 평가', short: '단원평가', color: 'navy',
        desc: 'Level 1과 Level 2로 이 단원을 마무리해요.',
        subunits: [
          { id: 'g12u3-e1', code: 'Level 1', title: '단원 평가 Level 1' },
          { id: 'g12u3-e2', code: 'Level 2', title: '단원 평가 Level 2' }
        ]
      }
    ],
    days: [
      { id: 'd1', label: 'Day 1', title: '평면 모양 찾기 · 입체 모양 본뜨기', subunits: ['g12u3-c1', 'g12u3-c2'], minutes: 10, tip: '모양마다 뾰족한 곳의 수를 세어 봐요.' },
      { id: 'd2', label: 'Day 2', title: '꾸민 그림에서 도형 세기 · 몇 시', subunits: ['g12u3-c3', 'g12u3-c4'], minutes: 10, tip: '정각일 때 긴바늘은 12를 가리켜요.' },
      { id: 'd3', label: 'Day 3', title: '몇 시 30분 · 시계 바늘과 시간의 흐름', subunits: ['g12u3-c5', 'g12u3-c6'], minutes: 10, tip: '30분이면 짧은바늘은 두 숫자 사이 한가운데!' },
      { id: 'd4', label: 'Day 4', title: '모양 구별 · 도형 세기와 본뜨기', subunits: ['g12u3-b1', 'g12u3-b2'], minutes: 12, tip: '그림 속 도형을 하나씩 짚으며 세요.' },
      { id: 'd5', label: 'Day 5', title: '시계 읽기 · 그림의 도형 세기', subunits: ['g12u3-b3', 'g12u3-a1'], minutes: 12, tip: '긴바늘이 12면 정각, 6이면 30분이에요.' },
      { id: 'd6', label: 'Day 6', title: '30분 후·1시간 후 · 도형 비교', subunits: ['g12u3-a2', 'g12u3-a3'], minutes: 12, tip: '1시간은 60분, 30분은 1시간의 반이에요.' },
      { id: 'd7', label: 'Day 7', title: '단원 평가 Level 1 · Level 2', subunits: ['g12u3-e1', 'g12u3-e2'], minutes: 12, tip: '배운 것을 스스로 확인해요.' }
    ],
    questions: qs
  });
})();
