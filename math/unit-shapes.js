/* =====================================================================
   수학 놀이터 — 단원 데이터 모듈: 1-1 · 2단원 「여러 가지 모양」
   새 단원을 추가할 때는 이 파일과 같은 형식의 unit-*.js 를 만들어
   MS_UNITS 에 push 하고 index.html 에 <script> 한 줄만 더하면 됩니다.
   ===================================================================== */
(function () {
  'use strict';
  var registry = (window.MS_UNITS = window.MS_UNITS || []);
  var A = window.MS_ART;

  /* ---------- 시각 자료 헬퍼 (100% 자체 제작 HTML/SVG) ---------- */
  function scene(items, labels) {
    return '<div class="visual-scene">' + A.scene(items, labels) + '</div>';
  }
  function workFrame(id, tag) {
    return '<div class="work-card"><div class="work-tag">' + tag + '</div>' + A.work(id) + '<div class="work-name">' + A.workName(id) + '</div></div>';
  }
  function worksPair(a, b, ta, tb) {
    return '<div class="work-pair">' + workFrame(a, ta || '①') + workFrame(b, tb || '②') + '</div>';
  }
  function singleArt(id, caption) {
    return '<div class="single-art">' + A.art(id) + (caption ? '<span>' + caption + '</span>' : '') + '</div>';
  }
  function trioArts(ids) {
    var h = '<div class="trio">';
    ids.forEach(function (id) { h += '<div class="trio-item">' + A.art(id) + '<span>' + A.ITEMS[id].name + '</span></div>'; });
    return h + '</div>';
  }
  function flatTable() {
    return '<div class="table-wrap"><table class="flat-table"><thead><tr>' +
      '<th>평평한 부분 0개</th><th>평평한 부분 2개</th><th>평평한 부분 6개</th></tr></thead><tbody><tr>' +
      '<td><div class="ft-shape">' + A.shape('ball') + '</div><b>공 모양</b><span>어느 곳도 평평하지 않아요</span></td>' +
      '<td><div class="ft-shape">' + A.shape('cyl') + '</div><b>원기둥 모양</b><span>위·아래 두 면이 평평해요</span></td>' +
      '<td><div class="ft-shape">' + A.shape('box') + '</div><b>상자 모양</b><span>여섯 면이 모두 평평해요</span></td>' +
      '</tr></tbody></table></div>';
  }
  function seqShapes(shapes) {
    var h = '<div class="seq-row">';
    shapes.forEach(function (s, i) {
      if (i) h += '<span class="seq-arrow" aria-hidden="true">→</span>';
      h += '<div class="seq-item">' + A.shape(s) + '</div>';
    });
    h += '<span class="seq-arrow" aria-hidden="true">→</span><div class="seq-item seq-q">?</div></div>';
    return h;
  }
  function seqArts(ids) {
    var h = '<div class="seq-row seq-arts">';
    ids.forEach(function (id, i) {
      if (i) h += '<span class="seq-arrow" aria-hidden="true">→</span>';
      h += '<div class="seq-item">' + A.art(id) + '<span class="seq-name">' + A.ITEMS[id].name + '</span></div>';
    });
    h += '<span class="seq-arrow" aria-hidden="true">→</span><div class="seq-item seq-q">?</div></div>';
    return h;
  }
  var FACES = {
    '민수': { bg: '#BFE3FF', hair: '#2B2622' },
    '소라': { bg: '#FFD9E2', hair: '#7A4A2A' },
    '준호': { bg: '#D6F0C8', hair: '#2B2622' },
    '지우': { bg: '#FFE8B8', hair: '#4A3A2A' },
    '하늘': { bg: '#E2D6FF', hair: '#2B2622' }
  };
  function bubble(who, text) {
    var f = FACES[who] || FACES['민수'];
    var face = '<svg viewBox="0 0 80 80" aria-hidden="true">' +
      '<circle cx="40" cy="40" r="35" fill="' + f.bg + '" class="ln"/>' +
      '<path d="M11 40 C13 16 67 16 69 40 C60 29 47 26 40 26 C33 26 20 29 11 40 Z" fill="' + f.hair + '"/>' +
      '<circle cx="29" cy="43" r="3.4" fill="#2B2622"/><circle cx="51" cy="43" r="3.4" fill="#2B2622"/>' +
      '<path d="M31 54 Q40 61 49 54" stroke="#2B2622" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<circle cx="21" cy="51" r="4.6" fill="#FF8F8F" opacity="0.55"/><circle cx="59" cy="51" r="4.6" fill="#FF8F8F" opacity="0.55"/>' +
      '</svg>';
    return '<div class="bubble-wrap"><div class="bubble-face">' + face + '</div>' +
      '<div class="bubble"><b>' + who + '</b><p>' + text + '</p></div></div>';
  }
  function carSvg() {
    var s = '';
    s += '<rect x="0" y="128" width="240" height="8" rx="4" fill="#D9B98C"/>';
    s += '<rect x="30" y="62" width="180" height="46" rx="12" fill="#8FC7F2" class="ln"/>';
    s += '<rect x="68" y="36" width="98" height="32" rx="9" fill="#BFE3FF" class="ln"/>';
    s += '<rect x="80" y="45" width="30" height="16" rx="4" fill="#FFFFFF" class="ln"/>';
    s += '<rect x="118" y="45" width="30" height="16" rx="4" fill="#FFFFFF" class="ln"/>';
    s += '<rect x="54" y="100" width="36" height="36" rx="4" fill="#FFD27A" class="ln"/>';
    s += '<rect x="150" y="100" width="36" height="36" rx="4" fill="#FFD27A" class="ln"/>';
    s += '<circle cx="72" cy="118" r="6" fill="#F4A940" class="thin"/><circle cx="168" cy="118" r="6" fill="#F4A940" class="thin"/>';
    return '<div class="single-art wide"><svg class="art" viewBox="0 0 240 148" role="img" aria-label="바퀴가 상자 모양인 자동차">' + s + '</svg></div>';
  }

  /* ---------- 미로 데이터 ---------- */
  function makeMaze(rows, rule, solution) {
    var map = { W: 'wall', S: 'start', G: 'goal', B: 'box', C: 'cyl', O: 'ball' };
    var cells = [];
    rows.forEach(function (row, r) {
      row.split('').forEach(function (ch, c) { cells.push({ c: c, r: r, s: map[ch] || 'wall' }); });
    });
    return { cols: rows[0].length, rows: rows.length, rule: rule, solution: solution, cells: cells };
  }
  /* 미로는 '규칙에 맞는 길이 오직 하나'가 되도록 설계했어요.
     (경로 검증: 칸 인접성 · 규칙 순서 · 헷갈리는 옆 칸 없음) */
  var MAZE1 = makeMaze(
    ['GOCCW', 'WOBOW', 'BCBWW', 'SCWWW'],
    ['box', 'cyl', 'ball'],
    [[0, 3], [0, 2], [1, 2], [1, 1], [2, 1], [2, 0], [1, 0], [0, 0]]
  );
  var MAZE2 = makeMaze(
    ['GOCW', 'WOOW', 'COCW', 'SOWW'],
    ['cyl', 'ball'],
    [[0, 3], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0], [0, 0]]
  );
  function ruleRow(rule) {
    var names = { box: '상자 모양', cyl: '원기둥 모양', ball: '공 모양' };
    var h = '<div class="rule-row"><span class="rule-label">길 규칙</span>';
    rule.forEach(function (s, i) {
      if (i) h += '<span class="seq-arrow" aria-hidden="true">→</span>';
      h += '<div class="rule-chip">' + A.shape(s) + '<span>' + names[s] + '</span></div>';
    });
    if (rule.length > 1) h += '<span class="rule-again">… 되풀이</span>';
    return h + '</div>';
  }
  function mazeVisual(maze) {
    return '<div class="maze-wrap">' + ruleRow(maze.rule) + A.maze(maze) + '</div>';
  }
  function realMaze(maze) {
    return {
      cols: maze.cols, rows: maze.rows, rule: maze.rule, solution: maze.solution,
      cells: maze.cells.map(function (c) { return { c: c.c, r: c.r, s: c.s }; })
    };
  }

  /* ---------- 개념 카드 HTML ---------- */
  var conceptFind = function () {
    function cc(shape, name, items) {
      var h = '<div class="cc-card cc-' + shape + '"><div class="cc-art">' + A.shape(shape) + '</div><h3>' + name + '</h3><ul class="cc-list">';
      items.forEach(function (it) { h += '<li>' + A.art(it[0]) + '<span>' + it[1] + '</span></li>'; });
      return h + '</ul></div>';
    }
    var h = '<div class="concept-intro"><b>우리 주변의 물건</b>을 닮은 모양끼리 모아 봐요. 물건은 크게 <em>상자 모양</em>, <em>원기둥 모양</em>, <em>공 모양</em>으로 나눌 수 있어요.</div>';
    h += '<div class="cc-grid">';
    h += cc('box', '상자 모양', [['delivery', '택배 상자'], ['die', '주사위'], ['book', '책']]);
    h += cc('cyl', '원기둥 모양', [['can', '캔'], ['drum', '북'], ['tissueRoll', '두루마리 휴지']]);
    h += cc('ball', '공 모양', [['soccer', '축구공'], ['watermelon', '수박'], ['tangerine', '귤']]);
    h += '</div>';
    h += '<div class="exception-card"><div class="ex-head">어디에도 속하지 않는 모양이 있어요!</div>' +
      '<div class="ex-body"><div class="ex-item">' + A.art('cone') + '<span>고깔모자</span></div>' +
      '<div class="ex-item">' + A.art('horn') + '<span>아이스크림 콘</span></div>' +
      '<p>고깔모자나 아이스크림 콘처럼 <b>뾰족한 뿔 모양</b>은 상자 모양도, 원기둥 모양도, 공 모양도 아니에요.</p></div></div>';
    return h;
  };
  var conceptKnow = function () {
    function row(shape, name, look, roll, stack) {
      return '<tr><th scope="row"><div class="ct-art">' + A.shape(shape) + '</div><span>' + name + '</span></th>' +
        '<td>' + look + '</td><td>' + roll + '</td><td>' + stack + '</td></tr>';
    }
    var h = '<div class="concept-intro">세 가지 모양의 <b>생김새</b>를 살펴보고, <b>굴려 보기</b>와 <b>쌓아 보기</b>를 해 봐요.</div>';
    h += '<div class="table-wrap"><table class="concept-table"><thead><tr><th>모양</th><th>생김새</th><th>굴러가기</th><th>쌓 기</th></tr></thead><tbody>';
    h += row('box', '상자 모양', '면이 평평하고 모서리가 뾰족해요', '잘 안 굴러가요', '잘 쌓여요');
    h += row('cyl', '원기둥 모양', '평평한 면과 둥근 면이 있어요', '눕히면 한 방향으로 굴러가요', '세우면 잘 쌓여요');
    h += row('ball', '공 모양', '어느 곳이나 둥글어요', '어느 방향으로나 잘 굴러가요', '잘 쌓이지 않아요');
    h += '</tbody></table></div>';
    h += '<div class="concept-tip">💡 <b>기억해요!</b> 공 모양은 <u>어느 방향에서 보아도 둥글어요</u>. 원기둥 모양은 눕히면 굴러가지만, 세우면 쌓을 수 있어요.</div>';
    return h;
  };
  var conceptMake = function () {
    var h = '<div class="concept-intro">여러 가지 모양 블록을 이어 붙이면 멋진 작품을 만들 수 있어요. 작품에 <b>어떤 모양이 몇 개</b> 쓰였는지 살펴보아요.</div>';
    h += '<div class="cm-card"><div class="cm-art">' + A.work('robot') + '</div><div class="cm-info"><h3>로봇 작품</h3>' +
      '<div class="cm-chips"><span class="chip-box">상자 모양 3개</span><span class="chip-cyl">원기둥 모양 2개</span><span class="chip-ball">공 모양 1개</span></div>' +
      '<p>이 작품에는 상자·원기둥·공 모양이 <b>모두</b> 쓰였어요. 이렇게 모양별 개수를 세면 사용한 모양과 사용하지 않은 모양을 알 수 있어요.</p></div></div>';
    h += '<ol class="concept-steps"><li>작품에 <b>사용한 모양</b>을 찾아요.</li><li><b>사용하지 않은 모양</b>이 있는지 살펴요.</li><li>모양별 <b>개수</b>를 세어요.</li></ol>';
    return h;
  };

  /* =====================================================================
     문제 목록 (공통 ID — 1일 학습지와 단계별 학습이 같은 문제를 봅니다)
     kind: choice | multi | ox | match | steps | maze
     ===================================================================== */
  var Q = [
    /* ================= 1단계 (1) 여러 가지 모양 찾기 ================= */
    {
      id: 'c1-1', subunit: 's1-1', st: 'sh-find', kind: 'multi', sym: true,
      prompt: '교실에 있는 물건이에요. 장면에서 <b>상자 모양</b>인 물건을 모두 고르세요.',
      visual: function () {
        return scene([
          { art: 'delivery' }, { art: 'soccer' }, { art: 'gift' },
          { art: 'eraser' }, { art: 'tangerine' }, { art: 'milk' }
        ], ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ']);
      },
      opts: [{ art: 'delivery', name: '택배 상자' }, { art: 'soccer', name: '축구공' }, { art: 'gift', name: '선물 상자' }, { art: 'eraser', name: '지우개' }, { art: 'tangerine', name: '귤' }, { art: 'milk', name: '우유팩' }],
      ans: [0, 2, 3, 5],
      explain: '택배 상자, 선물 상자, 지우개, 우유팩이 상자 모양이에요. 상자 모양은 면이 평평하고 모서리가 뾰족해요.',
      wrongHint: '상자 모양은 면이 평평하고 모서리가 뾰족한 물건이에요.'
    },
    {
      id: 'c1-2', subunit: 's1-1', st: 'sh-find', kind: 'choice', sym: true,
      prompt: '상자 모양, 원기둥 모양, 공 모양 <b>어디에도 속하지 않는</b> 물건은 어느 것일까요?',
      opts: [{ art: 'cone', name: '고깔모자' }, { art: 'die', name: '주사위' }, { art: 'can', name: '캔' }, { art: 'soccer', name: '축구공' }],
      ans: 0,
      explain: '고깔모자는 뾰족한 뿔 모양이라 세 가지 모양 어디에도 속하지 않아요.'
    },
    {
      id: 'c1-3', subunit: 's1-1', st: 'sh-find', kind: 'multi', sym: true,
      prompt: '여러 가지 모양으로 나눌 때, <b>상자·원기둥·공 모양 어디에도 속하지 않는</b> 물건을 모두 고르세요.',
      opts: [{ art: 'cone', name: '고깔모자' }, { art: 'horn', name: '아이스크림 콘' }, { art: 'die', name: '주사위' }, { art: 'beachball', name: '비치볼' }, { art: 'tangerine', name: '귤' }],
      ans: [0, 1],
      explain: '고깔모자와 아이스크림 콘은 뾰족한 뿔 모양이에요. 주사위는 상자 모양, 비치볼과 귤은 공 모양이에요.'
    },

    /* ================= 1단계 (2) 여러 가지 모양 알아보기 ================= */
    {
      id: 'c2-1', subunit: 's1-2', st: 'sh-know', kind: 'choice',
      prompt: '비밀 상자 속 물건을 만져 보았어요.<br><span class="quote">“면이 모두 평평하고 모서리가 뾰족해요.”</span><br>어떤 모양일까요?',
      opts: [{ shape: 'cyl', name: '원기둥 모양' }, { shape: 'box', name: '상자 모양' }, { shape: 'ball', name: '공 모양' }],
      ans: 1,
      explain: '면이 평평하고 모서리가 뾰족한 모양은 상자 모양이에요.'
    },
    {
      id: 'c2-2', subunit: 's1-2', st: 'sh-know', kind: 'choice',
      prompt: '비밀 상자 속 물건을 만져 보았어요.<br><span class="quote">“평평한 면과 둥근 면이 함께 있어요. 세워 두면 쌓을 수 있어요.”</span><br>어떤 모양일까요?',
      opts: [{ shape: 'ball', name: '공 모양' }, { shape: 'box', name: '상자 모양' }, { shape: 'cyl', name: '원기둥 모양' }],
      ans: 2,
      explain: '평평한 면과 둥근 면이 함께 있는 모양은 원기둥 모양이에요.'
    },
    {
      id: 'c2-3', subunit: 's1-2', st: 'sh-know', kind: 'choice',
      prompt: '비밀 상자 속 물건을 만져 보았어요.<br><span class="quote">“둥근 부분만 있고, 어느 쪽으로도 잘 굴러가요.”</span><br>어떤 모양일까요?',
      opts: [{ shape: 'box', name: '상자 모양' }, { shape: 'ball', name: '공 모양' }, { shape: 'cyl', name: '원기둥 모양' }],
      ans: 1,
      explain: '둥근 부분만 있어 어느 방향으로나 잘 굴러가는 모양은 공 모양이에요.'
    },
    {
      id: 'c2-4', subunit: 's1-2', st: 'sh-know', kind: 'choice', sym: true,
      prompt: '바닥에 놓고 <b>굴리기 어려운</b> 물건은 어느 것일까요?',
      opts: [{ art: 'soccer', name: '축구공' }, { art: 'can', name: '캔' }, { art: 'book', name: '책' }, { art: 'watermelon', name: '수박' }],
      ans: 2,
      explain: '책은 상자 모양이라 면이 평평해서 잘 굴러가지 않아요.'
    },
    {
      id: 'c2-5', subunit: 's1-2', st: 'sh-know', kind: 'choice',
      prompt: '<b>어느 방향에서 보아도 둥근</b> 모양은 무엇일까요?',
      opts: [{ shape: 'box', name: '상자 모양' }, { shape: 'cyl', name: '원기둥 모양' }, { shape: 'ball', name: '공 모양' }],
      ans: 2,
      explain: '공 모양은 어느 방향에서 보아도 둥글어요.'
    },
    {
      id: 'c2-6', subunit: 's1-2', st: 'sh-know', kind: 'choice', sym: true,
      prompt: '<b>세워 두면 잘 쌓이지만, 눕히면 데굴데굴 굴러가는</b> 물건은 어느 것일까요?',
      opts: [{ art: 'die', name: '주사위' }, { art: 'tissueRoll', name: '두루마리 휴지' }, { art: 'baseball', name: '야구공' }],
      ans: 1,
      explain: '원기둥 모양은 세우면 쌓을 수 있고, 눕히면 한 방향으로 굴러가요.'
    },
    {
      id: 'c2-7', subunit: 's1-2', st: 'sh-know', kind: 'match',
      prompt: '친구들의 설명과 모양을 이어 보세요.',
      match: {
        left: [
          { text: '면이 평평하고 뾰족한 모서리가 있어요.' },
          { text: '세워 두면 쌓을 수 있고, 눕히면 굴러가요.' },
          { text: '어느 방향으로 보아도 둥글고 잘 굴러가요.' }
        ],
        right: [
          { shape: 'ball', text: '공 모양' },
          { shape: 'box', text: '상자 모양' },
          { shape: 'cyl', text: '원기둥 모양' }
        ],
        ans: { 0: 1, 1: 2, 2: 0 }
      },
      explain: '상자 모양 · 원기둥 모양 · 공 모양의 특징을 잘 찾았어요!'
    },

    /* ================= 1단계 (3) 여러 가지 모양으로 만들기 ================= */
    {
      id: 'c3-1', subunit: 's1-3', st: 'sh-make', kind: 'choice',
      prompt: '기차 작품을 만드는 데 <b>사용하지 않은</b> 모양은 무엇일까요?',
      visual: function () { return workFrame('train', '작품'); },
      opts: [{ shape: 'box', name: '상자 모양' }, { shape: 'cyl', name: '원기둥 모양' }, { shape: 'ball', name: '공 모양' }],
      ans: 1,
      explain: '기차는 상자 모양 3개와 공 모양 2개로 만들었어요. 원기둥 모양은 쓰지 않았어요.'
    },
    {
      id: 'c3-2', subunit: 's1-3', st: 'sh-make', kind: 'choice',
      prompt: '탑 작품에 사용한 <b>원기둥 모양</b>은 모두 몇 개일까요?',
      visual: function () { return workFrame('tower', '작품'); },
      opts: [{ name: '2개' }, { name: '3개' }, { name: '4개' }, { name: '5개' }],
      ans: 1,
      explain: '탑은 원기둥 모양 3개와 공 모양 1개로 만들었어요.'
    },
    {
      id: 'c3-3', subunit: 's1-3', st: 'sh-make', kind: 'match',
      prompt: '부품 묶음과 그것으로 만든 작품을 이어 보세요.',
      match: {
        left: [
          { text: '상자 3개, 공 2개' },
          { text: '원기둥 3개, 공 1개' },
          { text: '상자 4개, 원기둥 2개' }
        ],
        right: [
          { work: 'castle', text: '성' },
          { work: 'train', text: '기차' },
          { work: 'tower', text: '탑' }
        ],
        ans: { 0: 1, 1: 2, 2: 0 }
      },
      explain: '부품의 모양과 개수를 세어 보면 어떤 작품인지 알 수 있어요.'
    },

    /* ================= 2단계 (1) 모양 구별하며 찾기 ================= */
    {
      id: 'b1-1', subunit: 's2-1', st: 'sh-find', kind: 'choice', sym: true,
      prompt: '<b>캔</b>과 같은 모양인 물건은 어느 것일까요?',
      visual: function () { return singleArt('can', '캔'); },
      opts: [{ art: 'basketball', name: '농구공' }, { art: 'milk', name: '우유팩' }, { art: 'tissueRoll', name: '두루마리 휴지' }, { art: 'die', name: '주사위' }],
      ans: 2,
      explain: '캔은 원기둥 모양이에요. 두루마리 휴지도 원기둥 모양이에요.'
    },
    {
      id: 'b1-2', subunit: 's2-1', st: 'sh-find', kind: 'choice', sym: true,
      prompt: '<b>상자 모양이 아닌 것</b>은 어느 것일까요?',
      opts: [{ art: 'gift', name: '선물 상자' }, { art: 'eraser', name: '지우개' }, { art: 'cup', name: '종이컵' }, { art: 'die', name: '주사위' }],
      ans: 2,
      explain: '종이컵은 원기둥 모양이에요.'
    },
    {
      id: 'b1-3', subunit: 's2-1', st: 'sh-find', kind: 'choice', sym: true,
      prompt: '<b>나머지 셋과 다른 모양</b>은 어느 것일까요?',
      opts: [{ art: 'soccer', name: '축구공' }, { art: 'baseball', name: '야구공' }, { art: 'watermelon', name: '수박' }, { art: 'can', name: '캔' }],
      ans: 3,
      explain: '축구공, 야구공, 수박은 공 모양이고 캔은 원기둥 모양이에요.'
    },
    {
      id: 'b1-4', subunit: 's2-1', st: 'sh-find', kind: 'multi', sym: true,
      prompt: '<b>공 모양</b>인 물건을 모두 고르세요.',
      opts: [{ art: 'die', name: '주사위' }, { art: 'beachball', name: '비치볼' }, { art: 'melon', name: '멜론' }, { art: 'tissueRoll', name: '두루마리 휴지' }, { art: 'baseball', name: '야구공' }, { art: 'milk', name: '우유팩' }],
      ans: [1, 2, 4],
      explain: '비치볼, 멜론, 야구공이 공 모양이에요.'
    },
    {
      id: 'b1-5', subunit: 's2-1', st: 'sh-find', kind: 'match',
      prompt: '같은 모양끼리 이어 보세요.',
      match: {
        left: [
          { art: 'milk', text: '우유팩' },
          { art: 'drum', text: '북' },
          { art: 'watermelon', text: '수박' }
        ],
        right: [
          { shape: 'cyl', text: '원기둥 모양' },
          { shape: 'box', text: '상자 모양' },
          { shape: 'ball', text: '공 모양' }
        ],
        ans: { 0: 1, 1: 0, 2: 2 }
      },
      explain: '우유팩은 상자 모양, 북은 원기둥 모양, 수박은 공 모양이에요.'
    },
    {
      id: 'b1-6', subunit: 's2-1', st: 'sh-find', kind: 'choice',
      prompt: '장면 속에서 <b>원기둥 모양</b>인 물건은 모두 몇 개일까요?',
      visual: function () {
        return scene([{ art: 'can' }, { art: 'die' }, { art: 'tissueRoll' }, { art: 'drum' }, { art: 'soccer' }, { art: 'candle' }]);
      },
      opts: [{ name: '3개' }, { name: '4개' }, { name: '5개' }, { name: '6개' }],
      ans: 1,
      explain: '캔, 두루마리 휴지, 북, 양초 — 모두 4개예요.'
    },

    /* ================= 2단계 (2) 특징에 따라 모양 분류하기 ================= */
    {
      id: 'b2-1', subunit: 's2-2', st: 'sh-know', kind: 'multi', sym: true,
      prompt: '표를 보고 <b>평평한 부분이 0개</b>인 물건을 모두 고르세요.',
      visual: function () { return flatTable(); },
      opts: [{ art: 'soccer', name: '축구공' }, { art: 'can', name: '캔' }, { art: 'watermelon', name: '수박' }, { art: 'milk', name: '우유팩' }, { art: 'tangerine', name: '귤' }],
      ans: [0, 2, 4],
      explain: '공 모양은 어느 곳도 평평하지 않아 평평한 부분이 0개예요.'
    },
    {
      id: 'b2-2', subunit: 's2-2', st: 'sh-know', kind: 'multi', sym: true,
      prompt: '표를 보고 <b>평평한 부분이 2개</b>인 물건을 모두 고르세요.',
      visual: function () { return flatTable(); },
      opts: [{ art: 'die', name: '주사위' }, { art: 'drum', name: '북' }, { art: 'gift', name: '선물 상자' }, { art: 'candle', name: '양초' }, { art: 'tissueRoll', name: '두루마리 휴지' }],
      ans: [1, 3, 4],
      explain: '원기둥 모양은 위와 아래 두 면이 평평해서 평평한 부분이 2개예요.'
    },
    {
      id: 'b2-3', subunit: 's2-2', st: 'sh-know', kind: 'choice', sym: true,
      prompt: '표를 보고 <b>평평한 부분이 6개</b>인 물건은 어느 것일까요?',
      visual: function () { return flatTable(); },
      opts: [{ art: 'eraser', name: '지우개' }, { art: 'can', name: '캔' }, { art: 'baseball', name: '야구공' }, { art: 'cup', name: '종이컵' }],
      ans: 0,
      explain: '상자 모양은 6개의 면이 모두 평평해요. 지우개가 상자 모양이에요.'
    },
    {
      id: 'b2-4', subunit: 's2-2', st: 'sh-know', kind: 'choice',
      prompt: '종이 구멍으로 모양을 보았어요. 친구들이 한 말 중에서 <b>잘못 말한 친구</b>는 누구일까요?',
      visual: function () { return '<div class="visual-single">' + A.holePeek('cyl') + '</div>'; },
      opts: [{ name: '민수: 구멍 안에 동그란 부분이 보여.' }, { name: '소라: 평평한 부분이 보여.' }, { name: '준호: 뾰족한 모서리가 보여.' }],
      ans: 2,
      explain: '구멍 안에 보이는 것은 원기둥 모양이에요. 원기둥 모양에는 뾰족한 모서리가 없어요.'
    },
    {
      id: 'b2-5', subunit: 's2-2', st: 'sh-know', kind: 'choice',
      prompt: '비슷하게 생긴 두 작품을 비교했어요. <b>서로 다른 부분</b>은 모두 몇 군데일까요?',
      visual: function () { return worksPair('twinA', 'twinB'); },
      opts: [{ name: '1군데' }, { name: '2군데' }, { name: '3군데' }, { name: '4군데' }],
      ans: 1,
      explain: '꼭대기의 상자 모양이 공 모양으로, 오른쪽 아래 공 모양이 원기둥 모양으로 바뀌었어요. 모두 2군데 달라요.'
    },

    /* ================= 2단계 (3) 모양 세고 서술하기 ================= */
    {
      id: 'b3-1', subunit: 's2-3', st: 'sh-count', kind: 'choice',
      prompt: '책, 주사위, 선물 상자는 모두 어떤 모양일까요?',
      visual: function () { return trioArts(['book', 'die', 'gift']); },
      opts: [{ shape: 'cyl', name: '원기둥 모양' }, { shape: 'box', name: '상자 모양' }, { shape: 'ball', name: '공 모양' }],
      ans: 1,
      explain: '책, 주사위, 선물 상자는 모두 상자 모양이에요.'
    },
    {
      id: 'b3-2', subunit: 's2-3', st: 'sh-count', kind: 'steps',
      prompt: '<b>서술형</b> · 정원 작품에 사용한 블록을 세어 봅시다. 빈칸에 알맞은 답을 골라요.',
      visual: function () { return workFrame('garden', '작품'); },
      steps: [
        { q: '① 원기둥 모양은 모두 몇 개일까요?', opts: ['3개', '4개', '5개'], ans: 1 },
        { q: '② 상자 모양은 모두 몇 개일까요?', opts: ['2개', '3개', '4개'], ans: 0 },
        { q: '③ 원기둥 모양은 상자 모양보다 몇 개 더 많을까요?', opts: ['1개', '2개', '3개'], ans: 1 }
      ],
      explain: '원기둥 모양 4개, 상자 모양 2개이므로 4 - 2 = 2개 더 많아요.'
    },
    {
      id: 'b3-3', subunit: 's2-3', st: 'sh-count', kind: 'steps',
      prompt: '<b>서술형</b> · 탑 작품에 사용한 블록을 세어 봅시다. 빈칸에 알맞은 답을 골라요.',
      visual: function () { return workFrame('tower', '작품'); },
      steps: [
        { q: '① 원기둥 모양은 모두 몇 개일까요?', opts: ['2개', '3개', '4개'], ans: 1 },
        { q: '② 공 모양은 모두 몇 개일까요?', opts: ['1개', '2개', '3개'], ans: 0 },
        { q: '③ 원기둥 모양은 공 모양보다 몇 개 더 많을까요?', opts: ['1개', '2개', '3개'], ans: 1 }
      ],
      explain: '원기둥 모양 3개, 공 모양 1개이므로 3 - 1 = 2개 더 많아요.'
    },

    /* ================= 3단계 응용유형 1 ================= */
    {
      id: 'a1-1', subunit: 's3-1', st: 'sh-make', kind: 'choice', label: '응용유형 1',
      prompt: '두 작품 ①과 ②에 <b>공통으로 사용한 모양</b>은 무엇일까요?',
      visual: function () { return worksPair('robot', 'tower'); },
      opts: [{ name: '상자 모양, 원기둥 모양' }, { name: '원기둥 모양, 공 모양' }, { name: '상자 모양, 공 모양' }, { name: '상자 모양, 원기둥 모양, 공 모양' }],
      ans: 1,
      note: '로봇: 상자 3개, 원기둥 2개, 공 1개 / 탑: 원기둥 3개, 공 1개 → 두 작품에 모두 있는 모양은 <b>원기둥 모양과 공 모양</b>!',
      explain: '①에는 상자·원기둥·공, ②에는 원기둥·공이 있어요. 공통은 원기둥 모양, 공 모양!'
    },
    {
      id: 'a1-2', subunit: 's3-1', st: 'sh-make', kind: 'choice', label: '쌍둥이 1-1',
      prompt: '두 작품 ①과 ②에 <b>공통으로 사용한 모양</b>은 무엇일까요?',
      visual: function () { return worksPair('train', 'town'); },
      opts: [{ name: '상자 모양, 원기둥 모양' }, { name: '원기둥 모양, 공 모양' }, { name: '상자 모양, 공 모양' }, { name: '상자 모양, 원기둥 모양, 공 모양' }],
      ans: 2,
      note: '기차: 상자 3개, 공 2개 / 마을: 상자 3개, 원기둥 2개, 공 2개 → 공통은 <b>상자 모양과 공 모양</b>!',
      explain: '마을에는 원기둥도 있지만 기차에는 없어요. 공통은 상자 모양, 공 모양!'
    },
    {
      id: 'a1-3', subunit: 's3-1', st: 'sh-make', kind: 'choice', label: '발전 1-2',
      prompt: '두 작품에 공통으로 사용한 모양은 무엇이고, 두 작품에 그 모양은 <b>모두 몇 개</b>일까요?',
      visual: function () { return worksPair('train', 'castle'); },
      opts: [{ name: '상자 모양, 7개' }, { name: '상자 모양, 5개' }, { name: '공 모양, 2개' }, { name: '원기둥 모양, 2개' }],
      ans: 0,
      note: '기차: 상자 3개, 공 2개 / 성: 상자 4개, 원기둥 2개 → 공통은 <b>상자 모양</b>! 3 + 4 = <b>7개</b>',
      explain: '공통은 상자 모양이고, 3개 + 4개 = 7개예요.'
    },
    {
      id: 'a1-4', subunit: 's3-1', st: 'sh-make', kind: 'choice', label: '발전 1-3',
      prompt: '두 작품에 공통으로 사용한 모양은 무엇이고, 두 작품에 그 모양은 <b>모두 몇 개</b>일까요?',
      visual: function () { return worksPair('wall', 'castle'); },
      opts: [{ name: '상자 모양, 10개' }, { name: '상자 모양, 6개' }, { name: '원기둥 모양, 2개' }, { name: '상자 모양, 4개' }],
      ans: 0,
      note: '벽돌 담: 상자 6개 / 성: 상자 4개, 원기둥 2개 → 공통은 <b>상자 모양</b>! 6 + 4 = <b>10개</b>',
      explain: '공통은 상자 모양이고, 6개 + 4개 = 10개예요.'
    },

    /* ================= 3단계 응용유형 2 ================= */
    {
      id: 'a2-1', subunit: 's3-2', st: 'sh-count', kind: 'choice', label: '응용유형 2',
      prompt: '로봇 작품을 만드는 데 <b>가장 많이 사용한 모양</b>은 무엇일까요?',
      visual: function () { return workFrame('robot', '작품'); },
      opts: [{ name: '상자 모양' }, { name: '원기둥 모양' }, { name: '공 모양' }, { name: '셋 다 같아요' }],
      ans: 0,
      note: '모양별로 세어 봐요. 상자 3개, 원기둥 2개, 공 1개 → 3 > 2 > 1, 가장 많은 모양은 <b>상자 모양</b>!',
      explain: '상자 모양이 3개로 가장 많아요.'
    },
    {
      id: 'a2-2', subunit: 's3-2', st: 'sh-count', kind: 'choice', label: '쌍둥이 2-1',
      prompt: '정원 작품을 만드는 데 <b>가장 많이 사용한 모양</b>은 무엇일까요?',
      visual: function () { return workFrame('garden', '작품'); },
      opts: [{ name: '상자 모양' }, { name: '원기둥 모양' }, { name: '공 모양' }, { name: '셋 다 같아요' }],
      ans: 1,
      note: '정원: 상자 2개, 원기둥 4개, 공 2개 → 가장 많은 모양은 <b>원기둥 모양</b>!',
      explain: '원기둥 모양이 4개로 가장 많아요.'
    },
    {
      id: 'a2-3', subunit: 's3-2', st: 'sh-count', kind: 'choice', label: '발전 2-2',
      prompt: '공원 작품에서 가장 많이 사용한 모양과 가장 적게 사용한 모양의 개수는 <b>몇 개 차이</b>일까요?',
      visual: function () { return workFrame('park', '작품'); },
      opts: [{ name: '1개' }, { name: '2개' }, { name: '3개' }, { name: '4개' }],
      ans: 2,
      note: '공원: 상자 5개, 원기둥 3개, 공 2개 → 가장 많은 상자 5개, 가장 적은 공 2개 → 5 - 2 = <b>3개</b> 차이!',
      explain: '가장 많은 것은 상자 모양 5개, 가장 적은 것은 공 모양 2개로 3개 차이예요.'
    },
    {
      id: 'a2-4', subunit: 's3-2', st: 'sh-count', kind: 'choice', label: '발전 2-3',
      prompt: '두 작품 가와 나를 비교했어요. <b>바르게 말한 친구</b>는 누구일까요?',
      visual: function () { return worksPair('train', 'castle', '가', '나'); },
      opts: [{ name: '지우: 가에는 상자 모양이 4개 있어요.' }, { name: '하늘: 나에는 공 모양이 2개 있어요.' }, { name: '민수: 가가 나보다 상자 모양이 1개 적어요.' }, { name: '소라: 가와 나는 사용한 모양이 같아요.' }],
      ans: 2,
      note: '가(기차): 상자 3개, 공 2개 / 나(성): 상자 4개, 원기둥 2개 → 상자 모양은 가가 3개, 나가 4개라서 가가 <b>1개 적어요</b>!',
      explain: '가에는 상자 모양이 3개, 나에는 4개라서 가가 1개 적어요.'
    },

    /* ================= 3단계 응용유형 3 ================= */
    {
      id: 'a3-1', subunit: 's3-3', st: 'sh-count', kind: 'choice', label: '응용유형 3',
      prompt: '로봇 작품에서 <b>평평한 부분이 있는 모양</b>은 모두 몇 개일까요?',
      visual: function () { return workFrame('robot', '작품'); },
      opts: [{ name: '3개' }, { name: '4개' }, { name: '5개' }, { name: '6개' }],
      ans: 2,
      note: '평평한 부분이 있는 모양은 상자 모양과 원기둥 모양! 상자 3개 + 원기둥 2개 = <b>5개</b>',
      explain: '상자 모양 3개와 원기둥 모양 2개를 합하면 5개예요.'
    },
    {
      id: 'a3-2', subunit: 's3-3', st: 'sh-count', kind: 'choice', label: '쌍둥이 3-1',
      prompt: '마을 작품에서 <b>둥근 부분이 있는 모양</b>은 모두 몇 개일까요?',
      visual: function () { return workFrame('town', '작품'); },
      opts: [{ name: '2개' }, { name: '3개' }, { name: '4개' }, { name: '5개' }],
      ans: 2,
      note: '둥근 부분이 있는 모양은 원기둥 모양과 공 모양! 원기둥 2개 + 공 2개 = <b>4개</b>',
      explain: '원기둥 모양 2개와 공 모양 2개를 합하면 4개예요.'
    },
    {
      id: 'a3-3', subunit: 's3-3', st: 'sh-count', kind: 'choice', label: '발전 3-2',
      prompt: '정원 작품에서 <b>뾰족한 부분이 없는 모양</b>은 모두 몇 개일까요?',
      visual: function () { return workFrame('garden', '작품'); },
      opts: [{ name: '2개' }, { name: '4개' }, { name: '6개' }, { name: '8개' }],
      ans: 2,
      note: '뾰족한 부분이 없는 모양은 원기둥 모양과 공 모양! (상자 모양은 모서리가 뾰족해요.) 원기둥 4개 + 공 2개 = <b>6개</b>',
      explain: '원기둥 모양 4개와 공 모양 2개를 합하면 6개예요.'
    },
    {
      id: 'a3-4', subunit: 's3-3', st: 'sh-count', kind: 'choice', label: '발전 3-3',
      prompt: '공원 작품에서 <b>평평한 부분이 없는 모양</b>은 모두 몇 개일까요?',
      visual: function () { return workFrame('park', '작품'); },
      opts: [{ name: '2개' }, { name: '3개' }, { name: '5개' }, { name: '8개' }],
      ans: 0,
      note: '평평한 부분이 없는 모양은 공 모양뿐이에요. 공원의 공 모양은 <b>2개</b>!',
      explain: '평평한 부분이 없는 모양은 공 모양뿐이라 2개예요.'
    },

    /* ================= 3단계 심화유형 4 ================= */
    {
      id: 'a4-1', subunit: 's3-4', st: 'sh-rule', kind: 'choice', label: '심화유형 4-1',
      prompt: '규칙을 찾아 <b>?</b>에 알맞은 모양을 고르세요.',
      visual: function () { return seqShapes(['box', 'cyl', 'ball', 'box', 'cyl']); },
      opts: [{ shape: 'box', name: '상자 모양' }, { shape: 'cyl', name: '원기둥 모양' }, { shape: 'ball', name: '공 모양' }],
      ans: 2,
      note: '상자 → 원기둥 → 공, 이 순서가 되풀이돼요. 원기둥 다음에는 <b>공 모양</b>!',
      explain: '상자 → 원기둥 → 공 순서가 되풀이되므로 다음은 공 모양이에요.'
    },
    {
      id: 'a4-2', subunit: 's3-4', st: 'sh-rule', kind: 'maze', label: '심화유형 4-2',
      prompt: '규칙에 따라 길을 따라가 <b>도착 깃발</b>을 찾아요. <b>상자 → 원기둥 → 공</b> 순서대로 이어지는 칸을 눌러요.',
      maze: realMaze(MAZE1),
      visual: function () { return mazeVisual(MAZE1); },
      note: '출발 칸에서는 <b>상자 모양</b> 칸으로 가요. 그다음은 원기둥, 그다음은 공! 상자 → 원기둥 → 공을 되풀이하며 도착 깃발을 찾아요.',
      explain: '상자 → 원기둥 → 공 → 상자 → 원기둥 → 공 → 도착! 규칙을 잘 찾았어요.'
    },
    {
      id: 'a4-3', subunit: 's3-4', st: 'sh-rule', kind: 'choice', label: '심화유형 4-3',
      prompt: '규칙을 찾아 <b>?</b>에 알맞은 모양을 고르세요.',
      visual: function () { return seqShapes(['box', 'cyl', 'ball', 'ball', 'box', 'cyl']); },
      opts: [{ shape: 'cyl', name: '원기둥 모양' }, { shape: 'ball', name: '공 모양' }, { shape: 'box', name: '상자 모양' }],
      ans: 1,
      note: '상자 → 원기둥 → 공 → 공, 이 네 개가 되풀이돼요. 상자 → 원기둥 다음에는 <b>공 모양</b>!',
      explain: '상자 → 원기둥 → 공 → 공 순서가 되풀이되므로 다음은 공 모양이에요.'
    },
    {
      id: 'a4-4', subunit: 's3-4', st: 'sh-rule', kind: 'maze', label: '심화유형 4-4',
      prompt: '규칙에 따라 길을 따라가 <b>도착 깃발</b>을 찾아요. <b>원기둥 → 공</b> 순서대로 이어지는 칸을 눌러요.',
      maze: realMaze(MAZE2),
      visual: function () { return mazeVisual(MAZE2); },
      note: '원기둥 → 공 → 원기둥 → 공… 두 모양이 번갈아 나와요. 도착 깃발이 보이면 그 칸을 눌러요.',
      explain: '원기둥 → 공 → 원기둥 → 공 → 원기둥 → 도착! 규칙을 잘 찾았어요.'
    },

    /* ================= 4단계 Level 1 ================= */
    {
      id: 'e1-1', subunit: 's4-1', st: 'sh-eval1', kind: 'choice', sym: true,
      prompt: '<b>상자 모양</b>인 물건은 어느 것일까요?',
      opts: [{ art: 'watermelon', name: '수박' }, { art: 'milk', name: '우유팩' }, { art: 'can', name: '캔' }, { art: 'baseball', name: '야구공' }],
      ans: 1,
      explain: '우유팩은 상자 모양이에요.'
    },
    {
      id: 'e1-2', subunit: 's4-1', st: 'sh-eval1', kind: 'choice', sym: true,
      prompt: '<b>원기둥 모양</b>인 물건은 어느 것일까요?',
      opts: [{ art: 'gift', name: '선물 상자' }, { art: 'beachball', name: '비치볼' }, { art: 'candle', name: '양초' }, { art: 'book', name: '책' }],
      ans: 2,
      explain: '양초는 원기둥 모양이에요.'
    },
    {
      id: 'e1-3', subunit: 's4-1', st: 'sh-eval1', kind: 'choice', sym: true,
      prompt: '<b>공 모양</b>인 물건은 어느 것일까요?',
      opts: [{ art: 'die', name: '주사위' }, { art: 'tangerine', name: '귤' }, { art: 'tissueRoll', name: '두루마리 휴지' }, { art: 'eraser', name: '지우개' }],
      ans: 1,
      explain: '귤은 공 모양이에요.'
    },
    {
      id: 'e1-4', subunit: 's4-1', st: 'sh-eval1', kind: 'match',
      prompt: '물건과 모양을 이어 보세요.',
      match: {
        left: [{ art: 'milk', text: '우유팩' }, { art: 'can', text: '캔' }, { art: 'watermelon', text: '수박' }],
        right: [{ shape: 'ball', text: '공 모양' }, { shape: 'cyl', text: '원기둥 모양' }, { shape: 'box', text: '상자 모양' }],
        ans: { 0: 2, 1: 1, 2: 0 }
      },
      explain: '우유팩-상자 모양, 캔-원기둥 모양, 수박-공 모양이에요.'
    },
    {
      id: 'e1-5', subunit: 's4-1', st: 'sh-eval1', kind: 'choice',
      prompt: '장면 속에서 <b>상자 모양</b>인 물건은 모두 몇 개일까요?',
      visual: function () {
        return scene([{ art: 'die' }, { art: 'book' }, { art: 'can' }, { art: 'gift' }, { art: 'delivery' }, { art: 'basketball' }]);
      },
      opts: [{ name: '3개' }, { name: '4개' }, { name: '5개' }, { name: '6개' }],
      ans: 1,
      explain: '주사위, 책, 선물 상자, 택배 상자 — 모두 4개예요.'
    },
    {
      id: 'e1-6', subunit: 's4-1', st: 'sh-eval1', kind: 'multi', sym: true,
      prompt: '<b>상자 모양</b>인 물건을 모두 고르세요.',
      opts: [{ art: 'book', name: '책' }, { art: 'can', name: '캔' }, { art: 'die', name: '주사위' }, { art: 'baseball', name: '야구공' }, { art: 'brick', name: '벽돌' }],
      ans: [0, 2, 4],
      explain: '책, 주사위, 벽돌이 상자 모양이에요.'
    },
    {
      id: 'e1-7', subunit: 's4-1', st: 'sh-eval1', kind: 'choice',
      prompt: '축구공, 수박, 귤의 <b>공통점</b>으로 알맞은 것은 무엇일까요?',
      visual: function () { return trioArts(['soccer', 'watermelon', 'tangerine']); },
      opts: [{ name: '면이 모두 평평해요.' }, { name: '어느 방향으로나 잘 굴러가요.' }, { name: '세워 두면 잘 쌓여요.' }, { name: '뾰족한 모서리가 있어요.' }],
      ans: 1,
      explain: '공 모양은 어느 방향으로나 잘 굴러가요.'
    },
    {
      id: 'e1-8', subunit: 's4-1', st: 'sh-eval1', kind: 'choice',
      prompt: '규칙에 따라 <b>다음에 올 물건의 모양</b>을 고르세요.',
      visual: function () { return seqArts(['die', 'can', 'watermelon', 'die', 'can']); },
      opts: [{ shape: 'cyl', name: '원기둥 모양' }, { shape: 'ball', name: '공 모양' }, { shape: 'box', name: '상자 모양' }],
      ans: 1,
      explain: '주사위(상자) → 캔(원기둥) → 수박(공) 순서가 되풀이돼요. 다음은 공 모양이에요.'
    },
    {
      id: 'e1-9', subunit: 's4-1', st: 'sh-eval1', kind: 'steps',
      prompt: '<b>서술형</b> · 장면 속 물건 중에서 <b>한 방향으로만 잘 굴러가는</b> 물건은 모두 몇 개일까요?',
      visual: function () {
        return scene([{ art: 'can' }, { art: 'soccer' }, { art: 'drum' }, { art: 'die' }, { art: 'tissueRoll' }, { art: 'book' }]);
      },
      steps: [
        { q: '① 한 방향으로만 잘 굴러가는 모양은 무엇일까요?', opts: ['상자 모양', '원기둥 모양', '공 모양'], ans: 1 },
        { q: '② 그 모양인 물건은 장면에 모두 몇 개 있을까요?', opts: ['2개', '3개', '4개'], ans: 1 }
      ],
      explain: '한 방향으로만 굴러가는 모양은 원기둥 모양이에요. 캔, 북, 두루마리 휴지 — 모두 3개예요.'
    },
    {
      id: 'e1-10', subunit: 's4-1', st: 'sh-eval1', kind: 'steps',
      prompt: '<b>서술형</b> · 두 작품 ①과 ②에 사용한 <b>원기둥 모양</b>은 <b>상자 모양</b>보다 모두 몇 개 더 많을까요?',
      visual: function () { return worksPair('robot', 'garden'); },
      steps: [
        { q: '① 두 작품에 사용한 원기둥 모양은 모두 몇 개일까요?', opts: ['5개', '6개', '7개'], ans: 1 },
        { q: '② 두 작품에 사용한 상자 모양은 모두 몇 개일까요?', opts: ['4개', '5개', '6개'], ans: 1 },
        { q: '③ 원기둥 모양은 상자 모양보다 몇 개 더 많을까요?', opts: ['1개', '2개', '3개'], ans: 0 }
      ],
      explain: '원기둥 모양 2+4=6개, 상자 모양 3+2=5개이므로 6 - 5 = 1개 더 많아요.'
    },

    /* ================= 4단계 Level 2 ================= */
    {
      id: 'e2-1', subunit: 's4-2', st: 'sh-eval2', kind: 'ox',
      prompt: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.',
      visual: function () { return bubble('민수', '상자 모양은 모서리가 뾰족해서 잘 굴러가.'); },
      ans: 'X',
      explain: '상자 모양은 모서리가 뾰족하지만 면이 평평해서 잘 굴러가지 않아요.'
    },
    {
      id: 'e2-2', subunit: 's4-2', st: 'sh-eval2', kind: 'ox',
      prompt: '친구의 말이 <b>맞으면 O</b>, <b>틀리면 X</b>를 눌러요.',
      visual: function () { return bubble('소라', '원기둥 모양은 세워서 쌓을 수 있어.'); },
      ans: 'O',
      explain: '원기둥 모양은 세우면 위가 평평해서 다른 물건을 잘 올릴 수 있어요.'
    },
    {
      id: 'e2-3', subunit: 's4-2', st: 'sh-eval2', kind: 'multi', sym: true,
      prompt: '<b>상자 모양이 아닌</b> 물건을 모두 고르세요.',
      opts: [{ art: 'die', name: '주사위' }, { art: 'can', name: '캔' }, { art: 'watermelon', name: '수박' }, { art: 'book', name: '책' }, { art: 'brick', name: '벽돌' }],
      ans: [1, 2],
      explain: '주사위, 책, 벽돌은 상자 모양이에요. 캔은 원기둥 모양, 수박은 공 모양이라 상자 모양이 아니에요.'
    },
    {
      id: 'e2-4', subunit: 's4-2', st: 'sh-eval2', kind: 'choice',
      prompt: '가림막 뒤에 있는 모양의 윗부분만 보여요. <b>뾰족한 모서리</b>가 보인다면 원래 모양은 무엇일까요?',
      visual: function () { return '<div class="visual-single">' + A.peek('box') + '</div>'; },
      opts: [{ shape: 'cyl', name: '원기둥 모양' }, { shape: 'ball', name: '공 모양' }, { shape: 'box', name: '상자 모양' }],
      ans: 2,
      explain: '뾰족한 모서리와 평평한 면이 보이므로 상자 모양이에요.'
    },
    {
      id: 'e2-5', subunit: 's4-2', st: 'sh-eval2', kind: 'choice',
      prompt: '가림막 뒤에 있는 모양의 윗부분만 보여요. <b>어느 곳도 평평하지 않고 둥글다면</b> 원래 모양은 무엇일까요?',
      visual: function () { return '<div class="visual-single">' + A.peek('ball') + '</div>'; },
      opts: [{ shape: 'ball', name: '공 모양' }, { shape: 'cyl', name: '원기둥 모양' }, { shape: 'box', name: '상자 모양' }],
      ans: 0,
      explain: '평평한 부분 없이 어느 곳이나 둥글면 공 모양이에요.'
    },
    {
      id: 'e2-6', subunit: 's4-2', st: 'sh-eval2', kind: 'choice', sym: true,
      prompt: '<b>평평한 부분이 2개</b>인 물건은 어느 것일까요?',
      opts: [{ art: 'die', name: '주사위' }, { art: 'can', name: '캔' }, { art: 'watermelon', name: '수박' }, { art: 'book', name: '책' }],
      ans: 1,
      explain: '캔은 원기둥 모양이라 위와 아래 두 면이 평평해요.'
    },
    {
      id: 'e2-7', subunit: 's4-2', st: 'sh-eval2', kind: 'choice', sym: true,
      prompt: '<b>뾰족한 부분과 평평한 부분이 모두 있는</b> 물건은 어느 것일까요?',
      opts: [{ art: 'watermelon', name: '수박' }, { art: 'drum', name: '북' }, { art: 'die', name: '주사위' }, { art: 'can', name: '캔' }],
      ans: 2,
      explain: '주사위는 상자 모양이라 평평한 면과 뾰족한 모서리가 모두 있어요.'
    },
    {
      id: 'e2-8', subunit: 's4-2', st: 'sh-eval2', kind: 'choice', sym: true,
      prompt: '<b>상자 모양 2개와 원기둥 모양 4개</b>로 만든 작품은 어느 것일까요?',
      opts: [{ work: 'castle', name: '성' }, { work: 'fence', name: '울타리' }, { work: 'train', name: '기차' }, { work: 'robot', name: '로봇' }],
      ans: 1,
      explain: '울타리는 상자 모양 2개와 원기둥 모양 4개로 만들었어요.'
    },
    {
      id: 'e2-9', subunit: 's4-2', st: 'sh-eval2', kind: 'choice',
      prompt: '로봇 작품을 똑같이 <b>2개</b> 만들려고 해요. 필요한 <b>상자 모양</b>은 모두 몇 개일까요?',
      visual: function () { return workFrame('robot', '작품 1개') ; },
      opts: [{ name: '3개' }, { name: '5개' }, { name: '6개' }, { name: '9개' }],
      ans: 2,
      explain: '로봇 1개에는 상자 모양이 3개 필요해요. 2개를 만들면 3 + 3 = 6개예요.'
    },
    {
      id: 'e2-10', subunit: 's4-2', st: 'sh-eval2', kind: 'choice',
      prompt: '<b>심화 서술형</b> · 자동차 바퀴를 <b>상자 모양</b> 블록으로 만들었어요. 이 자동차를 바닥에서 밀면 어떻게 될까요?',
      visual: function () { return carSvg(); },
      opts: [{ name: '데굴데굴 잘 굴러간다.' }, { name: '바퀴가 네모나서 굴러가지 않고 멈춰 있다.' }, { name: '공 모양 바퀴보다 더 잘 굴러간다.' }, { name: '거꾸로 서서 잘 굴러간다.' }],
      ans: 1,
      explain: '상자 모양은 굴러가지 않아요. 바퀴가 상자 모양이면 자동차가 데굴데굴 굴러가지 못해요.'
    }
  ];

  /* ---------- 수학 정합성 검증 명세(chk) — 자동 검증 스크립트가 정답을 다시 계산합니다 ---------- */
  var SHAPE_CAT = {
    box: ['delivery', 'gift', 'die', 'book', 'milk', 'eraser', 'brick', 'tissueBox'],
    cyl: ['can', 'tissueRoll', 'drum', 'cup', 'candle', 'canister'],
    ball: ['soccer', 'basketball', 'baseball', 'beachball', 'watermelon', 'melon', 'tangerine', 'marble'],
    other: ['cone', 'horn']
  };
  var SH_CHK = {
    'c1-1': { t: 'shapeMulti', cat: 'box' },
    'c1-2': { t: 'shapePick', cat: 'other' },
    'c1-3': { t: 'shapeMulti', cat: 'other' },
    'c2-1': { t: 'shapePickName', cat: 'box' },
    'c2-2': { t: 'shapePickName', cat: 'cyl' },
    'c2-3': { t: 'shapePickName', cat: 'ball' },
    'c2-4': { t: 'shapePick', cat: 'box' },
    'c2-5': { t: 'shapePickName', cat: 'ball' },
    'c2-6': { t: 'shapePick', cat: 'cyl' },
    'c2-7': { t: 'free' },
    'c3-1': { t: 'workNotUsed', work: 'train' },
    'c3-2': { t: 'workCount', work: 'tower', shape: 'cyl' },
    'c3-3': { t: 'free' },
    'b1-1': { t: 'shapePick', cat: 'cyl' },
    'b1-2': { t: 'shapePickNot', cat: 'box' },
    'b1-3': { t: 'shapeOdd' },
    'b1-4': { t: 'shapeMulti', cat: 'ball' },
    'b1-5': { t: 'matchShape' },
    'b1-6': { t: 'free' },
    'b2-1': { t: 'flatMulti', n: 0 },
    'b2-2': { t: 'flatMulti', n: 2 },
    'b2-3': { t: 'flatPick', n: 6 },
    'b2-4': { t: 'free' },
    'b2-5': { t: 'free' },
    'b3-1': { t: 'shapePickName', cat: 'box' },
    'b3-2': { t: 'workSteps', work: 'garden', steps: [{ shape: 'cyl' }, { shape: 'box' }, { diff: ['cyl', 'box'] }] },
    'b3-3': { t: 'workSteps', work: 'tower', steps: [{ shape: 'cyl' }, { shape: 'ball' }, { diff: ['cyl', 'ball'] }] },
    'a1-1': { t: 'workCommon', works: ['robot', 'tower'] },
    'a1-2': { t: 'workCommon', works: ['train', 'town'] },
    'a1-3': { t: 'workCommonCount', works: ['train', 'castle'] },
    'a1-4': { t: 'workCommonCount', works: ['wall', 'castle'] },
    'a2-1': { t: 'workPick', work: 'robot', pick: 'most' },
    'a2-2': { t: 'workPick', work: 'garden', pick: 'most' },
    'a2-3': { t: 'workDiff', work: 'park' },
    'a2-4': { t: 'free' },
    'a3-1': { t: 'workFlat', work: 'robot' },
    'a3-2': { t: 'workRound', work: 'town' },
    'a3-3': { t: 'workNoPoint', work: 'garden' },
    'a3-4': { t: 'workCount', work: 'park', shape: 'ball' },
    'a4-1': { t: 'seqNext', seq: ['box', 'cyl', 'ball', 'box', 'cyl'] },
    'a4-2': { t: 'maze' },
    'a4-3': { t: 'seqNext', seq: ['box', 'cyl', 'ball', 'ball', 'box', 'cyl'] },
    'a4-4': { t: 'maze' },
    'e1-1': { t: 'shapePick', cat: 'box' },
    'e1-2': { t: 'shapePick', cat: 'cyl' },
    'e1-3': { t: 'shapePick', cat: 'ball' },
    'e1-4': { t: 'matchShape' },
    'e1-5': { t: 'free' },
    'e1-6': { t: 'shapeMulti', cat: 'box' },
    'e1-7': { t: 'free' },
    'e1-8': { t: 'seqNextCat', seq: ['die', 'can', 'watermelon', 'die', 'can'] },
    'e1-9': { t: 'free' },
    'e1-10': { t: 'worksSteps', works: ['robot', 'garden'], steps: [{ sum: 'cyl' }, { sum: 'box' }, { diff: ['cyl', 'box'] }] },
    'e2-1': { t: 'free' },
    'e2-2': { t: 'free' },
    'e2-3': { t: 'shapeMultiNot', cat: 'box' },
    'e2-4': { t: 'shapePickName', cat: 'box' },
    'e2-5': { t: 'shapePickName', cat: 'ball' },
    'e2-6': { t: 'shapePick', cat: 'cyl' },
    'e2-7': { t: 'shapePick', cat: 'box' },
    'e2-8': { t: 'workPickCounts', box: 2, cyl: 4, ball: 0 },
    'e2-9': { t: 'workTimes', work: 'robot', shape: 'box', times: 2 },
    'e2-10': { t: 'free' }
  };
  Q.forEach(function (q) { if (!q.chk) q.chk = SH_CHK[q.id] || { t: 'free' }; });

  /* =====================================================================
     단원 등록 (UNITS 레지스트리)
     ===================================================================== */
  registry.push({
    id: 'shapes',
    gradeLabel: '1-1',
    unitLabel: '2단원',
    title: '여러 가지 모양',
    badge: '1-1 · 2단원 여러 가지 모양',
    icon: '📦',
    openingQuestion: '이것들 중 잘 굴러가는 것은 무엇일까?',
    subtitle: '초등 1학년 1학기 수학',
    intro: '상자·원기둥·공 모양을 찾고, 분류하고, 블록 작품으로 세어 보는 4단계 학습',
    stages: [
      {
        id: 's1', no: 1, title: '교과서 개념 익히기', short: '개념', color: 'orange',
        desc: '개념 카드로 세 가지 모양의 특징을 배우고, 개념 확인 문제를 풀어요.',
        subunits: [
          { id: 's1-1', code: '(1)', title: '여러 가지 모양 찾기', concept: { html: conceptFind } },
          { id: 's1-2', code: '(2)', title: '여러 가지 모양 알아보기', concept: { html: conceptKnow } },
          { id: 's1-3', code: '(3)', title: '여러 가지 모양으로 만들기', concept: { html: conceptMake } }
        ]
      },
      {
        id: 's2', no: 2, title: '기본기 다지기', short: '기본기', color: 'green',
        desc: '모양을 구별하고, 특징에 따라 분류하고, 세어 보는 기본기를 다져요.',
        subunits: [
          { id: 's2-1', code: '기본 1', title: '모양 구별하며 찾기' },
          { id: 's2-2', code: '기본 2', title: '특징에 따라 모양 분류하기' },
          { id: 's2-3', code: '기본 3', title: '모양 세고 서술하기' }
        ]
      },
      {
        id: 's3', no: 3, title: '응용력 기르기', short: '응용력', color: 'teal',
        desc: '응용유형 1~3과 심화유형 4를 쌍둥이·발전 문제로 차근차근 풀어요.',
        subunits: [
          { id: 's3-1', code: '응용 1', title: '공통인 모양 찾기' },
          { id: 's3-2', code: '응용 2', title: '가장 많거나 적은 모양' },
          { id: 's3-3', code: '응용 3', title: '특징이 있는 모양의 개수' },
          { id: 's3-4', code: '심화 4', title: '규칙을 찾아 길 찾기' }
        ]
      },
      {
        id: 's4', no: 4, title: '단원 평가', short: '단원평가', color: 'navy',
        desc: 'Level 1과 Level 2로 이 단원을 마무리해요.',
        subunits: [
          { id: 's4-1', code: 'Level 1', title: '단원 평가 Level 1' },
          { id: 's4-2', code: 'Level 2', title: '단원 평가 Level 2' }
        ]
      }
    ],
    days: [
      { id: 'd1', label: 'Day 1', title: '모양 찾기 · 모양 알아보기', subunits: ['s1-1', 's1-2'], minutes: 13, tip: '고깔모자처럼 어디에도 속하지 않는 뿔 모양도 있어요.' },
      { id: 'd2', label: 'Day 2', title: '모양으로 만들기 · 모양 구별하기', subunits: ['s1-3', 's2-1'], minutes: 13, tip: '작품에 쓰인 모양과 개수를 세어 봐요.' },
      { id: 'd3', label: 'Day 3', title: '특징에 따라 모양 분류하기', subunits: ['s2-2', 's2-3'], minutes: 13, tip: '평평한 부분의 수를 세면 모양을 구별할 수 있어요.' },
      { id: 'd4', label: 'Day 4', title: '응용유형 1·2 — 공통 모양과 개수', subunits: ['s3-1', 's3-2'], minutes: 12, tip: '두 작품에 모두 쓰인 모양을 찾아봐요.' },
      { id: 'd5', label: 'Day 5', title: '응용유형 3 · 심화유형 4 — 특징과 규칙', subunits: ['s3-3', 's3-4'], minutes: 14, tip: '규칙을 찾으면 미로도 척척 지나갈 수 있어요.' },
      { id: 'd6', label: 'Day 6', title: '단원 평가 Level 1', subunits: ['s4-1'], minutes: 12, tip: '지금까지 배운 것을 확인해요.' },
      { id: 'd7', label: 'Day 7', title: '단원 평가 Level 2', subunits: ['s4-2'], minutes: 14, tip: '한 단계 더 깊이 생각하며 도전해요.' }
    ],
    questions: Q
  });
})();
