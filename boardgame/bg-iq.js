/* 키즈 IQ 퍼즐 — 재미있게 푸는 두뇌 퍼즐 6종 생성기 (DOM 없음)
   규칙 찾기(행렬) · 다른 하나 찾기 · 수 규칙(수열) · 거울/회전 그림 · 쌓기나무 세기 · 그림 유추
   ※ 공식 IQ 점수 측정이 아니라 아이들이 재미있게 푸는 놀이형 퍼즐입니다. */
var IQZ = (function () {
  'use strict';

  var ROUND = 5;
  var TABS = [
    { id: 'matrix', icon: '🔷', name: '규칙 찾기', desc: '빈칸 ?에 들어갈 모양 고르기' },
    { id: 'odd', icon: '👀', name: '다른 하나 찾기', desc: '혼자 다른 그림을 콕 찍어요' },
    { id: 'seq', icon: '🔢', name: '수 규칙', desc: '수열 빈칸에 들어갈 숫자' },
    { id: 'mirror', icon: '🪞', name: '거울·회전 그림', desc: '비치거나 돌아간 모양 찾기' },
    { id: 'cubes', icon: '🧊', name: '쌓기나무 세기', desc: '숨은 나무까지 세어 봐요' },
    { id: 'analogy', icon: '🧩', name: '그림 유추', desc: 'A : B = C : ? 짝을 찾아요' }
  ];
  var AGES = ['5-6', '7-8', '9-10'];

  var PAL = ['#E2574C', '#3E7FA8', '#F0A73C', '#4E9C8F', '#B56BA8', '#7FA35A'];
  var COL_KO = ['빨강', '파랑', '노랑', '초록', '보라', '연두'];
  var BASIC_SHAPES = ['circle', 'square', 'triangle', 'star', 'diamond'];
  var SH_KO = { circle: '동그라미', square: '네모', triangle: '세모', star: '별', diamond: '마름모', arrow: '화살표' };
  var COUNT_POS = {
    1: [[0, 0]],
    2: [[-0.62, 0], [0.62, 0]],
    3: [[0, -0.62], [-0.66, 0.5], [0.66, 0.5]],
    4: [[-0.58, -0.58], [0.58, -0.58], [-0.58, 0.58], [0.58, 0.58]],
    5: [[-0.7, -0.55], [0.7, -0.55], [-0.7, 0.55], [0.7, 0.55], [0, 0]],
    6: [[-0.72, -0.5], [0, -0.5], [0.72, -0.5], [-0.72, 0.5], [0, 0.5], [0.72, 0.5]]
  };

  function rnd(rng) { return (typeof rng === 'function' ? rng : BG.rand)(); }
  function ri(n, rng) { return Math.floor(rnd(rng) * n) % n; }
  function f(x) { return Math.round(x * 10) / 10; }
  function shuffle(arr, rng) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rnd(rng) * (i + 1)) % (i + 1);
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function pickOf(arr, rng) { return arr[Math.floor(rnd(rng) * arr.length) % arr.length]; }
  function cloneItem(it) { return { s: it.s, c: it.c, n: it.n, rot: it.rot, sz: it.sz, emoji: it.emoji }; }
  function otherShape(s) {
    var i = BASIC_SHAPES.indexOf(s);
    if (i < 0) i = 0;
    return BASIC_SHAPES[(i + 1) % BASIC_SHAPES.length];
  }
  function pickShapes(k, rng) {
    var arr = BASIC_SHAPES.slice();
    shuffle(arr, rng);
    return arr.slice(0, k);
  }
  function itemKey(it) {
    if (!it) return '';
    if (it.emoji) return 'e:' + it.emoji;
    return [it.s, it.c, it.n || 1, it.rot || 0, it.sz || 1].join('|');
  }

  /* ---------------- 기본 도형 그림 ---------------- */
  function starPts(cx, cy, r) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var ang = (-90 + i * 36) * Math.PI / 180;
      var rr = (i % 2 === 0) ? r : r * 0.46;
      pts.push(f(cx + Math.cos(ang) * rr) + ',' + f(cy + Math.sin(ang) * rr));
    }
    return pts.join(' ');
  }
  function shapeSVG(s, cx, cy, r, color, rot) {
    var deg = ((rot || 0) % 4) * 90;
    var out = '';
    if (s === 'circle') {
      out = '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r) + '" fill="' + color + '"/>';
    } else if (s === 'square') {
      out = '<rect x="' + f(cx - r * 0.9) + '" y="' + f(cy - r * 0.9) + '" width="' + f(r * 1.8) + '" height="' + f(r * 1.8) + '" rx="' + f(r * 0.22) + '" fill="' + color + '"/>';
    } else if (s === 'triangle') {
      out = '<polygon points="' + f(cx) + ',' + f(cy - r) + ' ' + f(cx + r * 0.95) + ',' + f(cy + r * 0.78) + ' ' + f(cx - r * 0.95) + ',' + f(cy + r * 0.78) + '" fill="' + color + '"/>';
    } else if (s === 'diamond') {
      out = '<polygon points="' + f(cx) + ',' + f(cy - r) + ' ' + f(cx + r * 0.8) + ',' + f(cy) + ' ' + f(cx) + ',' + f(cy + r) + ' ' + f(cx - r * 0.8) + ',' + f(cy) + '" fill="' + color + '"/>';
    } else if (s === 'star') {
      out = '<polygon points="' + starPts(cx, cy, r) + '" fill="' + color + '"/>';
    } else if (s === 'arrow') {
      var body = '<polygon points="' + f(cx) + ',' + f(cy - r) + ' ' + f(cx + r * 0.72) + ',' + f(cy - r * 0.15) + ' ' +
        f(cx + r * 0.28) + ',' + f(cy - r * 0.15) + ' ' + f(cx + r * 0.28) + ',' + f(cy + r) + ' ' +
        f(cx - r * 0.28) + ',' + f(cy + r) + ' ' + f(cx - r * 0.28) + ',' + f(cy - r * 0.15) + ' ' +
        f(cx - r * 0.72) + ',' + f(cy - r * 0.15) + '" fill="' + color + '"/>';
      if (deg) out = '<g transform="rotate(' + deg + ' ' + f(cx) + ' ' + f(cy) + ')">' + body + '</g>';
      else out = body;
    }
    return out;
  }
  function itemSVG(it, cx, cy, R) {
    if (!it) return '';
    if (it.emoji) {
      return '<text x="' + f(cx) + '" y="' + f(cy + R * 0.62) + '" text-anchor="middle" font-size="' + f(R * 1.9) + '">' + it.emoji + '</text>';
    }
    var col = PAL[it.c % PAL.length];
    var n = it.n || 1;
    var big = it.sz === 2 ? 1.3 : 1;
    var out = '';
    if (n <= 1) {
      out += shapeSVG(it.s, cx, cy, R * big, col, it.rot || 0);
    } else {
      var pos = COUNT_POS[n] || COUNT_POS[1];
      var rr = R * (n === 2 ? 0.58 : (n === 3 ? 0.52 : (n === 4 ? 0.42 : (n === 5 ? 0.36 : 0.32)))) * big;
      for (var i = 0; i < n; i++) {
        out += shapeSVG(it.s, cx + pos[i][0] * R * 0.95, cy + pos[i][1] * R * 0.95, rr, col, it.rot || 0);
      }
    }
    return out;
  }
  function itemTileSVG(it) {
    var out = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    out += '<rect x="5" y="5" width="90" height="90" rx="18" fill="#FFFCF5" stroke="#E5D6BD" stroke-width="2"/>';
    out += itemSVG(it, 50, 50, 22);
    out += '</svg>';
    return out;
  }

  /* ================= 1. 규칙 찾기 (행렬 퍼즐) ================= */
  function mkGrid(r, c) {
    var g = [];
    for (var y = 0; y < r; y++) { g.push([]); for (var x = 0; x < c; x++) g[y].push(null); }
    return g;
  }
  function matrixSVG(grid, R, C) {
    var cs = 78, gap = 8, pad = 10;
    var W = pad * 2 + C * cs + (C - 1) * gap;
    var H = pad * 2 + R * cs + (R - 1) * gap;
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    for (var y = 0; y < R; y++) {
      for (var x = 0; x < C; x++) {
        var bx = pad + x * (cs + gap), by = pad + y * (cs + gap);
        var it = grid[y][x];
        if (!it) {
          out += '<rect x="' + bx + '" y="' + by + '" width="' + cs + '" height="' + cs + '" rx="16" fill="#FBE3B6" stroke="#F0A73C" stroke-width="3" stroke-dasharray="7 5"/>';
          out += '<text x="' + (bx + cs / 2) + '" y="' + f(by + cs * 0.68) + '" text-anchor="middle" font-size="' + f(cs * 0.6) + '" font-family="Jua,sans-serif" fill="#B5762C">?</text>';
        } else {
          out += '<rect x="' + bx + '" y="' + by + '" width="' + cs + '" height="' + cs + '" rx="16" fill="#FFFCF5" stroke="#E5D6BD" stroke-width="2"/>';
          out += itemSVG(it, bx + cs / 2, by + cs / 2, 24);
        }
      }
    }
    out += '</svg>';
    return out;
  }
  function matrixQuestion(age, rng) {
    var R, C, grid, explain = '', hint = '';
    var y, x;
    if (age === '5-6') {
      R = 2; C = 2; grid = mkGrid(2, 2);
      var v = ri(5, rng);
      var sa = pickOf(BASIC_SHAPES, rng), sb = pickOf(BASIC_SHAPES, rng);
      while (sb === sa) sb = pickOf(BASIC_SHAPES, rng);
      var A = ri(4, rng), B = (A + 1 + ri(3, rng)) % 4;
      if (B === A) B = (A + 1) % 4;
      if (v === 0) {
        for (y = 0; y < 2; y++) for (x = 0; x < 2; x++) grid[y][x] = { s: sa, c: x === 0 ? A : B, n: 1, rot: 0 };
        explain = '세로줄끼리 같은 색이에요. 오른쪽 줄은 ' + COL_KO[B] + '!';
        hint = '같은 세로줄에 있는 그림의 색을 봐요.';
      } else if (v === 1) {
        for (y = 0; y < 2; y++) for (x = 0; x < 2; x++) grid[y][x] = { s: y === 0 ? sa : sb, c: A, n: 1, rot: 0 };
        explain = '가로줄끼리 같은 모양이에요. 아래 줄은 ' + SH_KO[sb] + '!';
        hint = '같은 가로줄에 있는 그림의 모양을 봐요.';
      } else if (v === 2) {
        for (y = 0; y < 2; y++) for (x = 0; x < 2; x++) grid[y][x] = { s: sa, c: A, n: y === 0 ? 1 : 2, rot: 0 };
        explain = '아래 줄은 그림이 2개씩 있어요!';
        hint = '아래 줄에는 그림이 몇 개 있는지 세어 봐요.';
      } else if (v === 3) {
        for (y = 0; y < 2; y++) for (x = 0; x < 2; x++) grid[y][x] = { s: sa, c: A, n: x === 0 ? 1 : 2, rot: 0 };
        explain = '오른쪽 줄은 그림이 2개씩 있어요!';
        hint = '오른쪽 줄에는 그림이 몇 개 있는지 세어 봐요.';
      } else {
        for (y = 0; y < 2; y++) for (x = 0; x < 2; x++) grid[y][x] = { s: sa, c: (A + x + y) % 4, n: 1, rot: 0 };
        explain = '가로로 한 칸씩 색이 바뀌어요. 아래 줄은 한 칸 밀려서 ' + COL_KO[(A + 2) % 4] + ' 차례예요!';
        hint = '왼쪽에서 오른쪽으로 색이 어떻게 바뀌는지 봐요.';
      }
    } else if (age === '7-8') {
      R = 2; C = 3; grid = mkGrid(2, 3);
      var v2 = ri(6, rng);
      var s1 = pickOf(BASIC_SHAPES, rng);
      var A2 = ri(4, rng);
      if (v2 === 0) {
        for (y = 0; y < 2; y++) for (x = 0; x < 3; x++) grid[y][x] = { s: s1, c: (A2 + x + y) % 4, n: 1, rot: 0 };
        explain = '가로로 갈수록 색이 한 칸씩 바뀌고, 아래 줄은 한 칸 밀려요. 빈칸은 ' + COL_KO[(A2 + 3) % 4] + '!';
        hint = '한 줄씩 색이 어떻게 바뀌는지 봐요.';
      } else if (v2 === 1) {
       	var sB = otherShape(s1);
        for (y = 0; y < 2; y++) for (x = 0; x < 3; x++) grid[y][x] = { s: y === 0 ? s1 : sB, c: (A2 + x + y) % 4, n: 1, rot: 0 };
        explain = '아래 줄은 모양이 ' + SH_KO[sB] + '로 바뀌고, 색은 한 칸씩 밀려요.';
        hint = '가로로는 색이, 아래 줄은 모양이 바뀌어요.';
      } else if (v2 === 2) {
        for (y = 0; y < 2; y++) for (x = 0; x < 3; x++) grid[y][x] = { s: s1, c: A2, n: y + x + 1, rot: 0 };
        explain = '오른쪽으로도, 아래로도 한 칸 갈 때마다 1개씩 많아져요. 그래서 4개!';
        hint = '맨 윗줄은 1개, 2개, 3개예요. 다음 줄은 1개씩 늘어나요.';
      } else if (v2 === 3) {
        for (y = 0; y < 2; y++) for (x = 0; x < 3; x++) grid[y][x] = { s: 'arrow', c: A2, n: 1, rot: (y + x) % 4 };
        explain = '오른쪽·아래로 한 칸 갈 때마다 시계 방향으로 90°씩 돌아가요.';
        hint = '화살표가 가리키는 방향을 한 칸씩 따라가 봐요.';
      } else if (v2 === 4) {
        var sB2 = otherShape(s1);
        for (y = 0; y < 2; y++) for (x = 0; x < 3; x++) grid[y][x] = { s: ((x + y) % 2 === 0) ? s1 : sB2, c: A2, n: 1, rot: 0 };
        explain = '모양이 ' + SH_KO[s1] + '와 ' + SH_KO[sB2] + '로 번갈아 나와요!';
        hint = '가로·세로로 모양이 번갈아 나오는지 봐요.';
      } else {
        var sh3 = pickShapes(3, rng);
        var cb = (A2 + 1 + ri(2, rng)) % 4;
        for (y = 0; y < 2; y++) for (x = 0; x < 3; x++) grid[y][x] = { s: sh3[x], c: y === 0 ? A2 : cb, n: 1, rot: 0 };
        explain = '세로줄마다 모양이 같고, 아래 줄은 색이 ' + COL_KO[cb] + '로 바뀌어요!';
        hint = '세로줄의 모양과 가로줄의 색을 따로 봐요.';
      }
    } else {
      R = 3; C = 3; grid = mkGrid(3, 3);
      var v3 = ri(5, rng);
      var A3 = ri(4, rng);
      var s9 = pickOf(BASIC_SHAPES, rng);
      var sh9 = pickShapes(3, rng);
      if (v3 === 0) {
        for (y = 0; y < 3; y++) for (x = 0; x < 3; x++) grid[y][x] = { s: sh9[(y + x) % 3], c: A3, n: 1, rot: 0 };
        explain = '모양이 가로·세로로 한 칸씩 밀려서 나와요. 사선으로 같은 모양이에요!';
        hint = '가로줄마다 모양 순서가 한 칸씩 밀려요.';
      } else if (v3 === 1) {
        for (y = 0; y < 3; y++) for (x = 0; x < 3; x++) grid[y][x] = { s: s9, c: A3, n: y + x + 1, rot: 0 };
        explain = '가로줄과 세로줄이 한 칸 갈 때마다 1개씩 많아져요. 마지막 칸은 5개!';
        hint = '맨 윗줄은 1, 2, 3개예요. 오른쪽으로도 아래로도 1개씩 늘어나요.';
      } else if (v3 === 2) {
        for (y = 0; y < 3; y++) for (x = 0; x < 3; x++) grid[y][x] = { s: 'arrow', c: A3, n: 1, rot: (y + x) % 4 };
        explain = '오른쪽·아래로 한 칸 갈 때마다 시계 방향으로 90°씩 돌아요.';
        hint = '화살표가 한 칸씩 어떻게 돌아가는지 봐요.';
      } else if (v3 === 3) {
        var cbase = ri(4, rng);
        for (y = 0; y < 3; y++) for (x = 0; x < 3; x++) grid[y][x] = { s: s9, c: (cbase + y + x) % 4, n: 1, rot: 0 };
        explain = '색이 한 칸씩 밀려서 나와요. 가로줄·세로줄에 색이 하나씩 달라요.';
        hint = '가로줄과 세로줄에 같은 색이 또 나오지 않아요.';
      } else {
        for (y = 0; y < 3; y++) for (x = 0; x < 3; x++) grid[y][x] = { s: sh9[(y + x) % 3], c: A3, n: y + x + 1, rot: 0 };
        explain = '모양은 사선으로 밀리고, 개수는 한 칸씩 늘어나요!';
        hint = '두 가지를 같이 봐요: 모양 순서와 그림 개수!';
      }
    }
    var ans = grid[R - 1][C - 1];
    var d1 = cloneItem(ans); d1.c = (ans.c + 1) % 4;
    var d2 = cloneItem(ans); d2.s = (ans.s === 'arrow') ? 'circle' : otherShape(ans.s);
    var d3;
    if (ans.s === 'arrow') { d3 = cloneItem(ans); d3.rot = ((ans.rot || 0) + 1) % 4; }
    else { d3 = cloneItem(ans); d3.n = (ans.n >= 2) ? ans.n - 1 : 2; }
    grid[R - 1][C - 1] = null;
    var opts = [ans, d1, d2, d3];
    shuffle(opts, rng);
    var answerIdx = 0, i;
    for (i = 0; i < 4; i++) if (opts[i] === ans) answerIdx = i;
    return {
      sub: 'matrix', age: age,
      prompt: '빈칸 ?에 들어갈 그림은?',
      hint: hint, explain: explain,
      stage: matrixSVG(grid, R, C), optLayout: 'grid2',
      options: opts.map(function (it) { return { html: itemTileSVG(it), key: itemKey(it) }; }),
      answer: answerIdx, solKey: itemKey(ans)
    };
  }

  /* ================= 2. 다른 하나 찾기 ================= */
  var GROUPS = [
    { name: '동물', items: ['🐶', '🐱', '🐰', '🐻', '🦊', '🐼', '🐨', '🐯'] },
    { name: '과일', items: ['🍎', '🍌', '🍇', '🍓', '🍊', '🍉', '🍑', '🍍'] },
    { name: '탈것', items: ['🚗', '🚌', '🚲', '✈️', '🚂', '🚢', '🚕', '🚁'] }
  ];
  function oddQuestion(age, rng) {
    var n = (age === '5-6') ? 4 : 6;
    var variants = (age === '5-6') ? ['color', 'shape'] :
      (age === '7-8' ? ['color', 'shape', 'count', 'rot', 'group'] : ['count', 'rot', 'group', 'size']);
    var v = pickOf(variants, rng);
    var items = [], oddIdx = ri(n, rng), explain = '', hint = '';
    var shape = pickOf(BASIC_SHAPES, rng), col = ri(4, rng);
    var i;
    if (v === 'group') {
      var g1 = ri(3, rng), g2 = (g1 + 1 + ri(2, rng)) % 3;
      if (g2 === g1) g2 = (g1 + 1) % 3;
      var pool1 = shuffle(GROUPS[g1].items.slice(), rng).slice(0, n - 1);
      var oddE = GROUPS[g2].items[ri(GROUPS[g2].items.length, rng)];
      for (i = 0; i < n; i++) items.push({ emoji: i === oddIdx ? oddE : pool1[i < oddIdx ? i : i - 1] });
      explain = '나머지는 모두 ' + GROUPS[g1].name + '인데, 이것만 ' + GROUPS[g2].name + '이에요!';
      hint = '친구들은 모두 어떤 종류인지 생각해 봐요.';
    } else if (v === 'color') {
      var c2 = (col + 1 + ri(3, rng)) % 4;
      if (c2 === col) c2 = (col + 1) % 4;
      for (i = 0; i < n; i++) items.push({ s: shape, c: i === oddIdx ? c2 : col, n: 1, rot: 0 });
      explain = '나머지는 모두 ' + COL_KO[col] + '인데, 이것만 ' + COL_KO[c2] + '이에요!';
      hint = '색깔을 하나씩 비교해 봐요.';
    } else if (v === 'shape') {
      var s2 = otherShape(shape);
      for (i = 0; i < n; i++) items.push({ s: i === oddIdx ? s2 : shape, c: col, n: 1, rot: 0 });
      explain = '나머지는 모두 ' + SH_KO[shape] + '인데, 이것만 ' + SH_KO[s2] + '이에요!';
      hint = '모양을 하나씩 비교해 봐요.';
    } else if (v === 'count') {
      var baseN = 2, oddN = 3;
      for (i = 0; i < n; i++) items.push({ s: shape, c: col, n: i === oddIdx ? oddN : baseN, rot: 0 });
      explain = '나머지는 모두 ' + baseN + '개인데, 이것만 ' + oddN + '개예요!';
      hint = '그림이 몇 개씩 있는지 세어 봐요.';
    } else if (v === 'rot') {
      var r0 = ri(4, rng), r1 = (r0 + 1 + ri(3, rng)) % 4;
      if (r1 === r0) r1 = (r0 + 1) % 4;
      for (i = 0; i < n; i++) items.push({ s: 'arrow', c: col, n: 1, rot: i === oddIdx ? r1 : r0 });
      explain = '나머지 화살표는 모두 같은 쪽을 가리키는데, 이것만 다른 쪽이에요!';
      hint = '화살표가 가리키는 방향을 하나씩 봐요.';
    } else {
      for (i = 0; i < n; i++) items.push({ s: shape, c: col, n: 1, rot: 0, sz: i === oddIdx ? 2 : 1 });
      explain = '나머지는 모두 작은 그림인데, 이것만 크게 그려졌어요!';
      hint = '그림 크기를 하나씩 비교해 봐요.';
    }
    var opts = items.map(function (it) { return { html: itemTileSVG(it), key: itemKey(it) }; });
    return {
      sub: 'odd', age: age,
      prompt: '혼자 다른 그림 하나를 콕 눌러 봐요!',
      hint: hint, explain: explain,
      stage: '', optLayout: n === 4 ? 'grid2' : 'grid3',
      options: opts, answer: oddIdx, solKey: itemKey(items[oddIdx])
    };
  }

  /* ================= 3. 수 규칙 (수열) ================= */
  function seqQuestion(age, rng) {
    var terms = [], ans = 0, explain = '', hint = '';
    var v, st, a, b;
    if (age === '5-6') {
      v = ri(4, rng);
      if (v === 0) {
        st = 1 + ri(5, rng);
        terms = [st, st + 1, st + 2, st + 3]; ans = st + 4;
        explain = '1씩 커지는 수예요. ' + (st + 3) + ' 다음은 ' + ans + '!';
        hint = '하나씩 얼마나 커지는지 봐요.';
      } else if (v === 1) {
        st = 1 + ri(4, rng) * 2;
        terms = [st, st + 2, st + 4, st + 6]; ans = st + 8;
        explain = '2씩 커지는 수예요. ' + (st + 6) + ' + 2 = ' + ans + '!';
        hint = '옆의 두 수가 얼마나 차이 나는지 봐요.';
      } else if (v === 2) {
        st = 8 + ri(4, rng);
        terms = [st, st - 1, st - 2, st - 3]; ans = st - 4;
        explain = '1씩 작아지는 수예요. ' + (st - 3) + ' - 1 = ' + ans + '!';
        hint = '하나씩 얼마나 작아지는지 봐요.';
      } else {
        st = 9 + ri(4, rng);
        terms = [st, st - 2, st - 4, st - 6]; ans = st - 8;
        explain = '2씩 작아지는 수예요. ' + (st - 6) + ' - 2 = ' + ans + '!';
        hint = '옆의 두 수가 얼마나 차이 나는지 봐요.';
      }
    } else if (age === '7-8') {
      v = ri(6, rng);
      if (v === 0) {
        st = 1 + ri(4, rng);
        terms = [st, st + 3, st + 6, st + 9]; ans = st + 12;
        explain = '3씩 커지는 수예요. ' + (st + 9) + ' + 3 = ' + ans + '!';
        hint = '옆의 두 수가 3만큼 차이 나요.';
      } else if (v === 1) {
        st = 1 + ri(3, rng);
        terms = [st, st + 5, st + 10, st + 15]; ans = st + 20;
        explain = '5씩 커지는 수예요. ' + (st + 15) + ' + 5 = ' + ans + '!';
        hint = '다섯씩 뛰어 세어 봐요.';
      } else if (v === 2) {
        st = 14 + ri(4, rng);
        terms = [st, st - 2, st - 4, st - 6]; ans = st - 8;
        explain = '2씩 작아지는 수예요. ' + (st - 6) + ' - 2 = ' + ans + '!';
        hint = '하나씩 얼마나 작아지는지 봐요.';
      } else if (v === 3) {
        st = 10;
        terms = [10, 20, 30, 40]; ans = 50;
        explain = '10씩 커지는 수예요. 40 다음은 50!';
        hint = '10씩 뛰어 세어 봐요.';
      } else if (v === 4) {
        st = 1 + ri(6, rng);
        terms = [st, st + 2, st + 3, st + 5]; ans = st + 6;
        explain = '2씩, 1씩 번갈아 커져요: ' + (st + 5) + ' + 1 = ' + ans + '!';
        hint = '더해지는 수가 2, 1, 2, 1 … 번갈아 나와요.';
      } else {
        st = 2 + ri(2, rng);
        terms = [st, st * 2, st * 4, st * 8]; ans = st * 16;
        explain = '두 배씩 커지는 수예요. ' + (st * 8) + ' × 2 = ' + ans + '!';
        hint = '앞의 수에 2를 곱해 봐요.';
      }
    } else {
      v = ri(6, rng);
      if (v === 0) {
        st = 2 + ri(3, rng);
        terms = [st, st * 2, st * 4, st * 8]; ans = st * 16;
        explain = '두 배씩 커지는 수예요. ' + (st * 8) + ' × 2 = ' + ans + '!';
        hint = '앞의 수에 2를 곱하면 다음 수가 돼요.';
      } else if (v === 1) {
        terms = [1, 3, 9, 27]; ans = 81;
        explain = '세 배씩 커지는 수예요. 27 × 3 = 81!';
        hint = '앞의 수에 3을 곱해 봐요.';
      } else if (v === 2) {
        a = 1 + ri(3, rng); b = a + 1 + ri(3, rng);
        terms = [a, b, a + b, a + 2 * b]; ans = 2 * a + 3 * b;
        explain = '앞의 두 수를 더하면 다음 수가 돼요: ' + (a + b) + ' + ' + (a + 2 * b) + ' = ' + ans + '!';
        hint = '앞의 두 수를 더해 봐요.';
      } else if (v === 3) {
        st = 1 + ri(5, rng);
        terms = [st, st + 2, st + 5, st + 9]; ans = st + 14;
        explain = '더해지는 수가 2, 3, 4… 하나씩 커져요: ' + (st + 9) + ' + 5 = ' + ans + '!';
        hint = '수 사이의 차이를 적어 보면 2, 3, 4…예요.';
      } else if (v === 4) {
        st = 2 + ri(4, rng);
        terms = [st, st + 3, st + 2, st + 5]; ans = st + 4;
        explain = '3을 더하고, 1을 빼고를 번갈아 해요: ' + (st + 5) + ' - 1 = ' + ans + '!';
        hint = '더하기와 빼기가 번갈아 나와요.';
      } else {
        var k = 1 + ri(2, rng);
        terms = [k * k, (k + 1) * (k + 1), (k + 2) * (k + 2), (k + 3) * (k + 3)]; ans = (k + 4) * (k + 4);
        explain = '같은 수를 두 번 곱한 수예요: ' + k + '×' + k + ', ' + (k + 1) + '×' + (k + 1) + ' … 다음은 ' + (k + 4) + '×' + (k + 4) + ' = ' + ans + '!';
        hint = '각 수가 어떤 수를 두 번 곱한 것인지 봐요.';
      }
    }
    var cands = [];
    function addC(x) { if (x > 0 && x !== ans && cands.indexOf(x) < 0) cands.push(x); }
    addC(ans + 1); addC(ans - 1); addC(ans + 2); addC(ans - 2); addC(ans + 3); addC(ans - 3);
    addC(terms[3]);
    shuffle(cands, rng);
    var ds = cands.slice(0, 3);
    var nums = [ans].concat(ds);
    shuffle(nums, rng);
    var answerIdx = 0, i;
    for (i = 0; i < nums.length; i++) if (nums[i] === ans) answerIdx = i;
    var stage = '<div class="seqline">';
    for (i = 0; i < terms.length; i++) stage += '<span class="seqnum">' + terms[i] + '</span><span class="seqcomma">,</span>';
    stage += '<span class="seqblank">?</span></div>';
    return {
      sub: 'seq', age: age,
      prompt: '빈칸에 들어갈 숫자는?',
      hint: hint, explain: explain,
      stage: stage, optLayout: 'grid2',
      options: nums.map(function (x) { return { html: '<span class="qnum">' + x + '</span>', key: String(x) }; }),
      answer: answerIdx, solKey: String(ans)
    };
  }

  /* ================= 4. 거울 · 회전 그림 찾기 ================= */
  function figKey(fig) {
    var c = fig.cells.slice().sort(function (a, b) { return (a[1] * 20 + a[0]) - (b[1] * 20 + b[0]); });
    var out = '';
    for (var i = 0; i < c.length; i++) out += c[i][0] + ',' + c[i][1] + ',' + c[i][2] + ';';
    return out;
  }
  function figTransform(fig, kind) {
    var w = fig.w, h = fig.h, out = [];
    for (var i = 0; i < fig.cells.length; i++) {
      var x = fig.cells[i][0], y = fig.cells[i][1], c = fig.cells[i][2], nx, ny;
      if (kind === 'mirX') { nx = w - 1 - x; ny = y; }
      else if (kind === 'mirY') { nx = x; ny = h - 1 - y; }
      else if (kind === 'rot90') { nx = h - 1 - y; ny = x; }
      else if (kind === 'rot180') { nx = w - 1 - x; ny = h - 1 - y; }
      else if (kind === 'rot270') { nx = y; ny = w - 1 - x; }
      else { nx = x; ny = y; }
      out.push([nx, ny, c]);
    }
    return { w: w, h: h, cells: out };
  }
  function figAllDistinct(fig) {
    var seen = [figKey(fig)];
    var ks = ['mirX', 'mirY', 'rot90', 'rot180', 'rot270'];
    for (var i = 0; i < ks.length; i++) {
      var k = figKey(figTransform(fig, ks[i]));
      if (seen.indexOf(k) >= 0) return false;
      seen.push(k);
    }
    return true;
  }
  function makeFig(n, ncolors, minCells, rng) {
    for (var t = 0; t < 400; t++) {
      var k = minCells + ri(2, rng);
      var cells = [], used = {}, i;
      for (i = 0; i < k; i++) {
        var x = ri(n, rng), y = ri(n, rng), key = x + ',' + y;
        if (used[key]) continue;
        used[key] = 1;
        cells.push([x, y, ri(ncolors, rng)]);
      }
      if (cells.length < minCells) continue;
      var fig = { w: n, h: n, cells: cells };
      if (figAllDistinct(fig)) return fig;
    }
    /* 아주 드문 안전한 기본 그림 */
    var base = [[0, 0, 0], [0, 1, 0], [1, 2, 1], [2, 0, 1]];
    var fb = { w: n, h: n, cells: base };
    return fb;
  }
  function figureInner(fig, size) {
    var pad = size * 0.06, W = size - pad * 2, n = fig.w, cs = W / n;
    var out = '', x, y, i;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      var bx = pad + x * cs, by = pad + y * cs;
      out += '<rect x="' + f(bx + 1) + '" y="' + f(by + 1) + '" width="' + f(cs - 2) + '" height="' + f(cs - 2) + '" rx="' + f(cs * 0.2) + '" fill="#F5E8D5" stroke="#E5D6BD" stroke-width="1"/>';
    }
    for (i = 0; i < fig.cells.length; i++) {
      var c = fig.cells[i];
      out += '<rect x="' + f(pad + c[0] * cs + 2) + '" y="' + f(pad + c[1] * cs + 2) + '" width="' + f(cs - 4) + '" height="' + f(cs - 4) + '" rx="' + f(cs * 0.22) + '" fill="' + PAL[c[2] % PAL.length] + '" stroke="rgba(60,40,20,.35)" stroke-width="1"/>';
    }
    return out;
  }
  function figureSVG(fig) {
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + figureInner(fig, 100) + '</svg>';
  }
  function mirrorStageSVG(fig) {
    var out = '<svg viewBox="0 0 230 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    out += '<g transform="translate(5,5)">' + figureInner(fig, 100) + '</g>';
    out += '<text x="115" y="64" text-anchor="middle" font-size="30" fill="#6D7367">→</text>';
    out += '<rect x="140" y="5" width="88" height="88" rx="16" fill="#FBE3B6" stroke="#F0A73C" stroke-width="2.5" stroke-dasharray="7 5"/>';
    out += '<text x="184" y="66" text-anchor="middle" font-size="46" font-family="Jua,sans-serif" fill="#B5762C">?</text>';
    out += '</svg>';
    return out;
  }
  function mirrorQuestion(age, rng) {
    var n = age === '5-6' ? 3 : (age === '7-8' ? 3 : 4);
    var ncolors = age === '5-6' ? 2 : 3;
    var minCells = age === '5-6' ? 3 : (age === '7-8' ? 4 : 5);
    var fig, mode, modes, others, i;
    var ok = false;
    for (var attempt = 0; attempt < 60 && !ok; attempt++) {
      fig = makeFig(n, ncolors, minCells, rng);
      modes = age === '5-6' ? ['mirX', 'rot180'] : (age === '7-8' ? ['mirX', 'rot90', 'rot180'] : ['mirX', 'rot90', 'rot270', 'rot180']);
      mode = pickOf(modes, rng);
      if (mode === 'mirX') others = ['rot90', 'rot270', 'rot180'];
      else if (mode === 'rot90') others = ['mirX', 'rot270', 'rot180'];
      else if (mode === 'rot270') others = ['mirX', 'rot90', 'rot180'];
      else others = ['mirX', 'mirY', 'rot90'];
      ok = true;
      var ansk0 = figKey(figTransform(fig, mode));
      var tmp = [ansk0];
      for (i = 0; i < others.length; i++) {
        var k0 = figKey(figTransform(fig, others[i]));
        if (tmp.indexOf(k0) >= 0) ok = false;
        tmp.push(k0);
      }
    }
    var ansFig = figTransform(fig, mode);
    var ansKey = figKey(ansFig);
    var opts = [{ fig: ansFig, key: ansKey }];
    for (i = 0; i < others.length; i++) {
      var f2 = figTransform(fig, others[i]), k2 = figKey(f2);
      var dup = false;
      for (var j = 0; j < opts.length; j++) if (opts[j].key === k2) dup = true;
      if (!dup && k2 !== ansKey) opts.push({ fig: f2, key: k2 });
    }
    var guard = 0;
    while (opts.length < 4 && guard < 8) {
      guard++;
      var mf = figTransform(ansFig, 'mirY');
      mf.cells = mf.cells.map(function (c, idx) { return [c[0], c[1], (c[2] + guard) % ncolors]; });
      var mk = figKey(mf);
      var dup2 = false;
      for (j = 0; j < opts.length; j++) if (opts[j].key === mk) dup2 = true;
      if (!dup2 && mk !== ansKey) opts.push({ fig: mf, key: mk });
    }
    shuffle(opts, rng);
    var answerIdx = -1;
    for (i = 0; i < opts.length; i++) if (opts[i].key === ansKey) answerIdx = i;
    var map = {
      mirX: { prompt: '🪞 거울에 비친 모양을 찾아요! (좌우가 바뀌어요)', hint: '거울 앞에 선 것처럼 왼쪽과 오른쪽이 바뀌어요.', explain: '거울에 비치면 왼쪽↔오른쪽이 바뀌어요!' },
      rot90: { prompt: '🔄 오른쪽(시계 방향)으로 90° 돌린 모양은?', hint: '위쪽 색이 오른쪽으로 가요. 시계 방향으로 한 번 돌려 봐요.', explain: '시계 방향으로 90° 돌리면 위→오른쪽→아래→왼쪽 순서로 움직여요.' },
      rot270: { prompt: '🔄 왼쪽(반시계 방향)으로 90° 돌린 모양은?', hint: '위쪽 색이 왼쪽으로 가요. 반시계 방향으로 돌려 봐요.', explain: '반시계 방향으로 90° 돌리면 위→왼쪽→아래→오른쪽 순서로 움직여요.' },
      rot180: { prompt: '🔄 180°(거꾸로) 돌린 모양은?', hint: '위아래와 왼쪽·오른쪽이 모두 바뀌어요. 그림을 위아래로 뒤집어 봐요.', explain: '180° 돌리면 위↔아래, 왼쪽↔오른쪽이 한꺼번에 바뀌어요.' }
    };
    var mm = map[mode];
    return {
      sub: 'mirror', age: age,
      prompt: mm.prompt, hint: mm.hint, explain: mm.explain,
      stage: mirrorStageSVG(fig), optLayout: 'grid2',
      options: opts.map(function (o) { return { html: figureSVG(o.fig), key: o.key }; }),
      answer: answerIdx, solKey: ansKey, _fig: fig, _mode: mode
    };
  }

  /* ================= 5. 쌓기나무 개수 세기 ================= */
  function cubesSVG(heights, W, H) {
    var a = 26, b = 14, e = 26;
    var cubes = [], x, y, z;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) for (z = 0; z < heights[y][x]; z++) cubes.push({ x: x, y: y, z: z, sum: x + y + z });
    cubes.sort(function (p, q) { return p.sum - q.sum; });
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, i;
    for (i = 0; i < cubes.length; i++) {
      var cx = (cubes[i].x - cubes[i].y) * a, cy = (cubes[i].x + cubes[i].y) * b - cubes[i].z * e;
      cubes[i].cx = cx; cubes[i].cy = cy;
      if (cx - a < minX) minX = cx - a;
      if (cx + a > maxX) maxX = cx + a;
      if (cy - b < minY) minY = cy - b;
      if (cy + b + e > maxY) maxY = cy + b + e;
    }
    var pad = 8;
    var vw = maxX - minX + pad * 2, vh = maxY - minY + pad * 2;
    var ox = pad - minX, oy = pad - minY;
    var out = '<svg viewBox="0 0 ' + f(vw) + ' ' + f(vh) + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    for (i = 0; i < cubes.length; i++) {
      var tx = cubes[i].cx + ox, ty = cubes[i].cy + oy;
      out += '<polygon points="' + f(tx) + ',' + f(ty - b) + ' ' + f(tx + a) + ',' + f(ty) + ' ' + f(tx) + ',' + f(ty + b) + ' ' + f(tx - a) + ',' + f(ty) + '" fill="#F7DDA8" stroke="#9C7B4E" stroke-width="1.2" stroke-linejoin="round"/>';
      out += '<polygon points="' + f(tx - a) + ',' + f(ty) + ' ' + f(tx) + ',' + f(ty + b) + ' ' + f(tx) + ',' + f(ty + b + e) + ' ' + f(tx - a) + ',' + f(ty + e) + '" fill="#DDAE6E" stroke="#9C7B4E" stroke-width="1.2" stroke-linejoin="round"/>';
      out += '<polygon points="' + f(tx + a) + ',' + f(ty) + ' ' + f(tx) + ',' + f(ty + b) + ' ' + f(tx) + ',' + f(ty + b + e) + ' ' + f(tx + a) + ',' + f(ty + e) + '" fill="#BF8A4E" stroke="#9C7B4E" stroke-width="1.2" stroke-linejoin="round"/>';
    }
    out += '</svg>';
    return out;
  }
  function cubesQuestion(age, rng) {
    var W, H, maxH, minT, maxT, needH;
    if (age === '5-6') { W = 2; H = 2; maxH = 2; minT = 3; maxT = 6; needH = 2; }
    else if (age === '7-8') { var fp = ri(2, rng); W = fp === 0 ? 2 : 3; H = 2; maxH = 2; minT = 5; maxT = 10; needH = 2; }
    else { W = 3; H = 3; maxH = 3; minT = 7; maxT = 15; needH = 3; }
    var heights = null, total = 0, t, x, y;
    for (t = 0; t < 900; t++) {
      var hh = [], mx = 0, sum = 0;
      for (y = 0; y < H; y++) {
        hh.push([]);
        for (x = 0; x < W; x++) { var v = ri(maxH + 1, rng); hh[y].push(v); if (v > mx) mx = v; sum += v; }
      }
      if (mx !== needH) continue;
      if (sum < minT || sum > maxT) continue;
      heights = hh; total = sum; break;
    }
    if (!heights) {
      if (age === '5-6') { heights = [[2, 1], [1, 0]]; total = 4; }
      else if (age === '7-8') { heights = [[2, 1, 0], [1, 1, 1]]; total = 6; }
      else { heights = [[3, 1, 0], [2, 1, 0], [1, 0, 0]]; total = 8; }
      total = 0;
      for (y = 0; y < heights.length; y++) for (x = 0; x < heights[y].length; x++) total += heights[y][x];
      W = heights[0].length; H = heights.length;
    }
    var lc = [0, 0, 0];
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) for (var z = 0; z < heights[y][x]; z++) lc[z]++;
    var parts = [];
    for (z = 0; z < 3; z++) if (lc[z] > 0) parts.push((z + 1) + '층 ' + lc[z] + '개');
    var explain = parts.join(' + ') + ' = 모두 ' + total + '개예요! 보이지 않는 아래·뒤 나무도 빼먹지 않아요.';
    var hint = '한 층씩 나누어 세어 봐요. 위에 나무가 있으면 그 아래에도 나무가 있어요.';
    var cands = [];
    function addC(v) { if (v > 0 && v !== total && cands.indexOf(v) < 0) cands.push(v); }
    addC(total + 1); addC(total - 1); addC(total + 2); addC(total - 2); addC(total + 3);
    shuffle(cands, rng);
    var ds = cands.slice(0, 3);
    var nums = [total].concat(ds);
    shuffle(nums, rng);
    var answerIdx = 0, i;
    for (i = 0; i < nums.length; i++) if (nums[i] === total) answerIdx = i;
    return {
      sub: 'cubes', age: age,
      prompt: '쌓기나무는 모두 몇 개일까요?',
      hint: hint, explain: explain,
      stage: cubesSVG(heights, W, H), optLayout: 'grid2',
      options: nums.map(function (x2) { return { html: '<span class="qnum">' + x2 + '</span>', key: String(x2) }; }),
      answer: answerIdx, solKey: String(total)
    };
  }

  /* ================= 6. 그림 유추 (A : B = C : ?) ================= */
  var FRIENDS = [
    { a: '🐶', b: '🦴', an: '강아지', bn: '뼈다귀' },
    { a: '🐱', b: '🐟', an: '고양이', bn: '물고기' },
    { a: '🐰', b: '🥕', an: '토끼', bn: '당근' },
    { a: '🐝', b: '🌸', an: '꿀벌', bn: '꽃' },
    { a: '🐭', b: '🧀', an: '생쥐', bn: '치즈' },
    { a: '🐿️', b: '🌰', an: '다람쥐', bn: '도토리' },
    { a: '🐮', b: '🌿', an: '소', bn: '풀' },
    { a: '🐼', b: '🎋', an: '판다', bn: '대나무' },
    { a: '🐵', b: '🍌', an: '원숭이', bn: '바나나' },
    { a: '🐧', b: '🐠', an: '펭귄', bn: '물고기' }
  ];
  function analogyStageSVG(A, B, C) {
    var out = '<svg viewBox="0 0 334 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    var xs = [4, 88, 172, 256], bs = 74, y0 = 11, i;
    var items = [A, B, C];
    for (i = 0; i < 4; i++) {
      if (i === 3) {
        out += '<rect x="' + xs[i] + '" y="' + y0 + '" width="' + bs + '" height="' + bs + '" rx="16" fill="#FBE3B6" stroke="#F0A73C" stroke-width="2.5" stroke-dasharray="6 4"/>';
        out += '<text x="' + (xs[i] + bs / 2) + '" y="' + (y0 + 53) + '" text-anchor="middle" font-size="42" font-family="Jua,sans-serif" fill="#B5762C">?</text>';
      } else {
        out += '<rect x="' + xs[i] + '" y="' + y0 + '" width="' + bs + '" height="' + bs + '" rx="16" fill="#FFFCF5" stroke="#E5D6BD" stroke-width="2"/>';
        out += itemSVG(items[i], xs[i] + bs / 2, y0 + bs / 2, 20);
      }
      if (i < 3) {
        var sym = i === 1 ? '=' : ':';
        out += '<text x="' + (xs[i] + bs + 5) + '" y="' + (y0 + 50) + '" text-anchor="middle" font-size="' + (sym === '=' ? 30 : 34) + '" font-family="Jua,sans-serif" fill="#6D7367">' + sym + '</text>';
      }
    }
    out += '</svg>';
    return out;
  }
  function analogyQuestion(age, rng) {
    var variants = age === '5-6' ? ['friend', 'grow', 'color'] :
      (age === '7-8' ? ['friend', 'grow', 'color', 'flip', 'double', 'add1'] :
        ['growcolor', 'flip2', 'rot90', 'double', 'add2', 'add1']);
    var v = pickOf(variants, rng);
    var A, B, C, D, ds = [], explain = '', hint = '', i;
    if (v === 'friend') {
      var p1, p2, guard = 0;
      do {
        p1 = pickOf(FRIENDS, rng); p2 = pickOf(FRIENDS, rng); guard++;
      } while (guard < 50 && (p1 === p2 || p1.a === p2.a || p1.a === p2.b || p1.b === p2.a || p1.b === p2.b));
      if (p1 === p2) p2 = FRIENDS[(FRIENDS.indexOf(p1) + 1) % FRIENDS.length];
      A = { emoji: p1.a }; B = { emoji: p1.b }; C = { emoji: p2.a }; D = { emoji: p2.b };
      explain = p1.an + '의 짝은 ' + p1.bn + '! 그래서 ' + p2.an + '의 짝은 ' + p2.bn + '이에요.';
      hint = '앞 그림과 뒷 그림이 어떤 짝인지 생각해 봐요.';
      var poolE = [];
      for (i = 0; i < FRIENDS.length; i++) { poolE.push(FRIENDS[i].a); poolE.push(FRIENDS[i].b); }
      shuffle(poolE, rng);
      for (i = 0; i < poolE.length && ds.length < 3; i++) {
        var e = poolE[i];
        if (e === D.emoji || e === C.emoji || e === A.emoji || e === B.emoji) continue;
        var dup = false;
        for (var j = 0; j < ds.length; j++) if (ds[j].emoji === e) dup = true;
        if (!dup) ds.push({ emoji: e });
      }
      while (ds.length < 3) ds.push({ emoji: GROUPS[0].items[ds.length] });
    } else if (v === 'grow') {
      var s1 = pickOf(BASIC_SHAPES, rng), s2 = otherShape(s1), c1 = ri(4, rng);
      A = { s: s1, c: c1, n: 1, rot: 0, sz: 1 };
      B = { s: s1, c: c1, n: 1, rot: 0, sz: 2 };
      C = { s: s2, c: c1, n: 1, rot: 0, sz: 1 };
      D = { s: s2, c: c1, n: 1, rot: 0, sz: 2 };
      ds = [{ s: s2, c: c1, n: 1, rot: 0, sz: 1 }, { s: s1, c: c1, n: 1, rot: 0, sz: 2 }, { s: s2, c: (c1 + 1) % 4, n: 1, rot: 0, sz: 2 }];
      explain = '앞 그림이 뒤에서 커졌어요(작은 것 → 큰 것). 그래서 ' + SH_KO[s2] + '도 크게!';
      hint = '앞 그림과 뒤 그림의 크기를 비교해 봐요.';
    } else if (v === 'color') {
      var s3 = pickOf(BASIC_SHAPES, rng), s4 = otherShape(s3);
      var ca = ri(4, rng), cb2 = (ca + 1 + ri(3, rng)) % 4;
      if (cb2 === ca) cb2 = (ca + 1) % 4;
      var cc = (ca + 2) % 4;
      if (cc === cb2 || cc === ca) cc = (cb2 + 1) % 4;
      if (cc === ca) cc = (cb2 + 2) % 4;
      A = { s: s3, c: ca, n: 1, rot: 0 };
      B = { s: s3, c: cb2, n: 1, rot: 0 };
      C = { s: s4, c: ca, n: 1, rot: 0 };
      D = { s: s4, c: cb2, n: 1, rot: 0 };
      ds = [{ s: s4, c: ca, n: 1, rot: 0 }, { s: s3, c: cb2, n: 1, rot: 0 }, { s: s4, c: cc, n: 1, rot: 0 }];
      explain = '색이 ' + COL_KO[ca] + '에서 ' + COL_KO[cb2] + '(으)로 바뀌어요. 모양은 그대로!';
      hint = '앞 그림과 뒤 그림에서 달라진 것만 찾아봐요.';
    } else if (v === 'flip' || v === 'flip2') {
      var r0 = ri(4, rng), r1 = ri(4, rng);
      var fa = ri(4, rng), fb = (fa + 1 + ri(3, rng)) % 4;
      if (fb === fa) fb = (fa + 1) % 4;
      if (v === 'flip') {
        A = { s: 'arrow', c: fa, n: 1, rot: r0 };
        B = { s: 'arrow', c: fa, n: 1, rot: (r0 + 2) % 4 };
        C = { s: 'arrow', c: fa, n: 1, rot: r1 };
        D = { s: 'arrow', c: fa, n: 1, rot: (r1 + 2) % 4 };
        ds = [{ s: 'arrow', c: fa, n: 1, rot: r1 }, { s: 'arrow', c: fa, n: 1, rot: (r1 + 1) % 4 }, { s: 'arrow', c: fa, n: 1, rot: (r1 + 3) % 4 }];
        explain = '화살표가 반대쪽을 가리키게 바뀌어요(위→아래, 왼쪽→오른쪽).';
        hint = '화살표가 어느 쪽을 가리키는지 비교해 봐요.';
      } else {
        A = { s: 'arrow', c: fa, n: 1, rot: r0 };
        B = { s: 'arrow', c: fb, n: 1, rot: (r0 + 2) % 4 };
        C = { s: 'arrow', c: fa, n: 1, rot: r1 };
        D = { s: 'arrow', c: fb, n: 1, rot: (r1 + 2) % 4 };
        ds = [{ s: 'arrow', c: fa, n: 1, rot: (r1 + 2) % 4 }, { s: 'arrow', c: fb, n: 1, rot: r1 }, { s: 'arrow', c: fb, n: 1, rot: (r1 + 1) % 4 }];
        explain = '방향도 반대로, 색도 ' + COL_KO[fa] + '→' + COL_KO[fb] + ' 로 바뀌어요!';
        hint = '화살표 방향과 색, 두 가지가 함께 바뀌어요.';
      }
    } else if (v === 'rot90') {
      var q0 = ri(4, rng), q1 = ri(4, rng);
      var cq = ri(4, rng);
      A = { s: 'arrow', c: cq, n: 1, rot: q0 };
      B = { s: 'arrow', c: cq, n: 1, rot: (q0 + 1) % 4 };
      C = { s: 'arrow', c: cq, n: 1, rot: q1 };
      D = { s: 'arrow', c: cq, n: 1, rot: (q1 + 1) % 4 };
      ds = [{ s: 'arrow', c: cq, n: 1, rot: q1 }, { s: 'arrow', c: cq, n: 1, rot: (q1 + 2) % 4 }, { s: 'arrow', c: cq, n: 1, rot: (q1 + 3) % 4 }];
      explain = '시계 방향으로 90°씩 돌아갔어요!';
      hint = '화살표가 어느 쪽으로 한 번 돌았는지 봐요.';
    } else if (v === 'double') {
      var s5 = pickOf(BASIC_SHAPES, rng), c5 = ri(4, rng);
      A = { s: s5, c: c5, n: 1, rot: 0 };
      B = { s: s5, c: c5, n: 2, rot: 0 };
      C = { s: s5, c: c5, n: 2, rot: 0 };
      D = { s: s5, c: c5, n: 4, rot: 0 };
      ds = [{ s: s5, c: c5, n: 3, rot: 0 }, { s: s5, c: c5, n: 2, rot: 0 }, { s: s5, c: c5, n: 1, rot: 0 }];
      explain = '개수가 두 배로 늘었어요: 1개 → 2개, 2개 → 4개!';
      hint = '그림 개수가 몇 배가 되었는지 세어 봐요.';
    } else { /* add1 / add2 */
      var stepAdd = (v === 'add2') ? 2 : 1;
      var s6 = pickOf(BASIC_SHAPES, rng), c6 = ri(4, rng);
      var nA = 1, nC = 2 + ri(3, rng);
      if (v === 'add2') { nA = 1 + ri(2, rng); nC = 2 + ri(2, rng); }
      A = { s: s6, c: c6, n: nA, rot: 0 };
      B = { s: s6, c: c6, n: nA + stepAdd, rot: 0 };
      C = { s: s6, c: c6, n: nC, rot: 0 };
      D = { s: s6, c: c6, n: Math.min(6, nC + stepAdd), rot: 0 };
      if (D.n === C.n) D.n = Math.min(6, nC + stepAdd + 1);
      var dn1 = nC, dn2 = Math.max(1, Math.min(6, nC + stepAdd + 1));
      if (dn2 === D.n) dn2 = Math.max(1, dn2 - 1);
      if (dn2 === D.n || dn2 === dn1) dn2 = Math.min(6, dn2 + 2) === D.n ? Math.max(1, dn2 - 3) : dn2;
      var dn3 = nC + stepAdd + 2 <= 6 ? nC + stepAdd + 2 : nC - 1;
      var dlist = [dn1, dn2, dn3];
      var uniq = [];
      for (i = 0; i < dlist.length; i++) {
        if (dlist[i] < 1 || dlist[i] > 6) dlist[i] = ((i + 1) % 3) + 1;
        if (dlist[i] !== D.n && uniq.indexOf(dlist[i]) < 0) uniq.push(dlist[i]);
      }
      var tryN = 1;
      while (uniq.length < 3 && tryN <= 6) { if (tryN !== D.n && uniq.indexOf(tryN) < 0) uniq.push(tryN); tryN++; }
      ds = uniq.slice(0, 3).map(function (nn) { return { s: s6, c: c6, n: nn, rot: 0 }; });
      explain = '그림이 ' + stepAdd + '개씩 늘어요: ' + nA + '개 → ' + (nA + stepAdd) + '개, ' + nC + '개 → ' + D.n + '개!';
      hint = '그림이 몇 개 늘어났는지 세어 봐요.';
    }
    var opts = [D].concat(ds);
    shuffle(opts, rng);
    var answerIdx = 0;
    for (i = 0; i < opts.length; i++) if (opts[i] === D) answerIdx = i;
    return {
      sub: 'analogy', age: age,
      prompt: 'A : B 처럼 C : ? 도 짝을 지어 봐요!',
      hint: hint, explain: explain,
      stage: analogyStageSVG(A, B, C), optLayout: 'grid2',
      options: opts.map(function (it) { return { html: itemTileSVG(it), key: itemKey(it) }; }),
      answer: answerIdx, solKey: itemKey(D)
    };
  }

  /* ================= 검증·라운드 ================= */
  function validate(q) {
    if (!q || !q.options || !q.options.length) return false;
    if (typeof q.answer !== 'number' || q.answer < 0 || q.answer >= q.options.length) return false;
    if (!q.prompt || !q.hint || !q.explain) return false;
    if (!q.solKey || q.options[q.answer].key !== q.solKey) return false;
    var i, seen = {};
    for (i = 0; i < q.options.length; i++) {
      var o = q.options[i];
      if (!o || !o.html || !o.key) return false;
      if (o.html.indexOf('undefined') >= 0 || o.html.indexOf('NaN') >= 0) return false;
      if (seen['k:' + o.key] && q.sub !== 'odd') return false;
      seen['k:' + o.key] = 1;
      if (o.html.indexOf('<svg') >= 0) {
        if (o.html.indexOf('</svg>') < 0) return false;
      }
    }
    if (q.stage && (q.stage.indexOf('undefined') >= 0 || q.stage.indexOf('NaN') >= 0)) return false;
    if (q.sub === 'odd') {
      var cnt = 0;
      for (i = 0; i < q.options.length; i++) if (q.options[i].key === q.solKey) cnt++;
      if (cnt !== 1) return false;
    } else {
      if (q.options.length !== 4) return false;
    }
    return true;
  }
  function makeOne(sub, age, rng) {
    if (sub === 'matrix') return matrixQuestion(age, rng);
    if (sub === 'odd') return oddQuestion(age, rng);
    if (sub === 'seq') return seqQuestion(age, rng);
    if (sub === 'mirror') return mirrorQuestion(age, rng);
    if (sub === 'cubes') return cubesQuestion(age, rng);
    if (sub === 'analogy') return analogyQuestion(age, rng);
    return null;
  }
  function makeRound(sub, age, n, rng) {
    n = n || ROUND;
    var out = [];
    for (var i = 0; i < n; i++) out.push(makeOne(sub, age || '5-6', rng));
    return out;
  }

  return {
    ROUND: ROUND, TABS: TABS, AGES: AGES,
    makeOne: makeOne, makeRound: makeRound, validate: validate, itemKey: itemKey,
    _test: { figKey: figKey, figTransform: figTransform, figAllDistinct: figAllDistinct, FRIENDS: FRIENDS }
  };
})();
