/* 수학 놀이터 · 여러 가지 모양 — 인라인 SVG 일러스트 모음 (외부 요청 0건, 100% 자체 제작) */
(function (global) {
  'use strict';
  var uid = 0;

  /* ---------- 작은 SVG 헬퍼 ---------- */
  function at(cls) { return cls === null ? '' : ' class="' + (cls || 'ln') + '"'; }
  function ell(cx, cy, rx, ry, fill, cls) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + at(cls) + '/>';
  }
  function cir(cx, cy, r, fill, cls) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '"' + at(cls) + '/>';
  }
  function rec(x, y, w, h, rx, fill, cls) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="' + fill + '"' + at(cls) + '/>';
  }
  function pol(pts, fill, cls) {
    return '<polygon points="' + pts + '" fill="' + fill + '"' + at(cls) + '/>';
  }
  function pth(d, fill, cls) {
    return '<path d="' + d + '" fill="' + fill + '"' + at(cls) + '/>';
  }
  function lin(x1, y1, x2, y2, stroke, w, extra) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linecap="round"' + (extra ? ' ' + extra : '') + '/>';
  }
  function dot(cx, cy, r, fill, cls) { return cir(cx, cy, r, fill, cls === undefined ? 'thin' : cls); }

  /* ---------- 입체(비스듬) 상자 ---------- */
  function obox(x, y, w, h, d, cf, ct, cs) {
    var ox = d * 0.5, oy = -d * 0.5;
    var top = pol([x, y, x + w, y, x + w + ox, y + oy, x + ox, y + oy].join(' '), ct, 'ln');
    var side = pol([x + w, y, x + w + ox, y + oy, x + w + ox, y + h + oy, x + w, y + h].join(' '), cs, 'ln');
    var front = rec(x, y, w, h, 0, cf, 'ln');
    return top + side + front;
  }
  function oboxTopD(x, y, w, d, pt, fill, cls) {
    var ox = d * 0.5, oy = -d * 0.5;
    // map point in (u along front width 0..1, v along depth 0..1) to top face
    var px = x + u_(pt[0]) * w + u_(pt[1]) * ox;
    var py = y + u_(pt[0]) * 0 + u_(pt[1]) * oy + (pt[2] || 0) * 0;
    return { x: px, y: py };
  }
  function u_(v) { return v; }
  function topPt(x, y, w, d, u, v) {
    var ox = d * 0.5, oy = -d * 0.5;
    return [x + u * w + v * ox, y + v * oy];
  }

  /* ---------- 원기둥 ---------- */
  function ocyl(cx, ty, by, rx, ry, cf, ct, cs) {
    var d = 'M' + (cx - rx) + ' ' + ty + ' L' + (cx - rx) + ' ' + by + ' A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + by + ' L' + (cx + rx) + ' ' + ty + ' Z';
    var body = pth(d, cf, 'ln');
    var sx = cx + rx * 0.15;
    var shadeD = 'M' + sx + ' ' + ty + ' L' + sx + ' ' + (by + ry * 0.985) + ' A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + by + ' L' + (cx + rx) + ' ' + ty + ' Z';
    var shade = '<path d="' + shadeD + '" fill="' + cs + '" opacity="0.5"/>';
    var top = ell(cx, ty, rx, ry, ct, 'ln');
    var outline = pth(d, 'none', 'ln');
    return body + shade + top + outline;
  }

  /* ---------- 공(구) ---------- */
  function sphereParts(cx, cy, r, fill, shade) {
    var clip = '__ID__';
    var head = '<clipPath id="' + clip + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 1) + '"/></clipPath>'
      + cir(cx, cy, r, fill, 'ln')
      + '<g clip-path="url(#' + clip + ')">'
      + '<path d="M' + (cx - r - 1) + ' ' + (cy + r * 0.30) + ' A' + r + ' ' + r + ' 0 0 0 ' + (cx + r + 1) + ' ' + (cy + r * 0.30) + ' L' + (cx + r + 1) + ' ' + (cy + r + 2) + ' L' + (cx - r - 1) + ' ' + (cy + r + 2) + ' Z" fill="' + shade + '" opacity="0.45"/>';
    var foot = '</g>'
      + cir(cx, cy, r, 'none', 'ln')
      + '<ellipse cx="' + (cx - r * 0.33) + '" cy="' + (cy - r * 0.42) + '" rx="' + (r * 0.24) + '" ry="' + (r * 0.13) + '" fill="#FFFFFF" opacity="0.6" transform="rotate(-28 ' + cx + ' ' + cy + ')"/>';
    return { head: head, foot: foot };
  }

  /* ================= 물건 정의 ================= */
  var ITEMS = {};
  function def(id, name, shape, inner) { ITEMS[id] = { id: id, name: name, shape: shape, inner: inner }; }

  /* ---------- 상자 모양 물건 ---------- */
  def('delivery', '택배 상자', 'box', (function () {
    var s = obox(20, 48, 62, 50, 24, '#D9A56B', '#EFC793', '#B9854E');
    s += pol('48,48 60,48 72,36 60,36', '#C08145', 'thin');
    s += rec(48, 48, 12, 50, 0, '#C08145', 'thin');
    s += rec(26, 60, 18, 13, 2, '#FFFDF5', 'thin');
    s += '<path d="M30 64 h10 M30 68.5 h7" fill="none" stroke="#8A6A48" stroke-width="1.7" stroke-linecap="round"/>';
    return s;
  })());

  def('gift', '선물 상자', 'box', (function () {
    var s = obox(20, 48, 62, 50, 24, '#F2788C', '#FFA9B6', '#D25870');
    s += pol('48,48 58,48 70,36 60,36', '#FFD75E', 'thin');
    s += rec(48, 48, 10, 50, 0, '#FFD75E', 'thin');
    s += '<path d="M20 68 h62" stroke="#FFD75E" stroke-width="10" fill="none"/>';
    s += lin(20, 68, 82, 68, '#8A6A1E', 1.6);
    s += lin(20, 78, 82, 78, '#8A6A1E', 1.6);
    s += lin(48, 48, 48, 98, '#8A6A1E', 1.6);
    s += lin(58, 48, 58, 98, '#8A6A1E', 1.6);
    s += '<path d="M60 36 C48 22 36 30 48 38 Z" fill="#FFD75E" class="ln"/>';
    s += '<path d="M60 36 C72 22 84 30 72 38 Z" fill="#FFD75E" class="ln"/>';
    s += cir(60, 36, 5, '#F7C231', 'ln');
    return s;
  })());

  def('die', '주사위', 'box', (function () {
    var s = obox(26, 44, 56, 52, 24, '#FFFFFF', '#FFFFFF', '#E3E5EC');
    // 앞면 눈 3개
    s += dot(42, 58, 5, '#3B4A68', 'none');
    s += dot(54, 70, 5, '#3B4A68', 'none');
    s += dot(66, 82, 5, '#3B4A68', 'none');
    // 윗면 눈 2개
    s += dot(55, 42, 4.2, '#3B4A68', 'none');
    s += dot(67, 37, 4.2, '#3B4A68', 'none');
    // 옆면 눈 1개
    s += dot(88, 60, 4.6, '#3B4A68', 'none');
    return s;
  })());

  def('book', '책', 'box', (function () {
    var s = '';
    // 윗면(표지)
    s += pol('20,52 82,52 94,40 32,40', '#5B9BE0', 'ln');
    s += pol('30,48 74,48 80,43 36,43', '#FFFDF5', 'none');
    // 앞면(책장)
    s += rec(20, 52, 62, 42, 0, '#FFFDF4', 'ln');
    s += '<path d="M24 62 H78 M24 71 H78 M24 80 H78" fill="none" stroke="#C9B893" stroke-width="1.8" stroke-linecap="round"/>';
    s += rec(20, 88, 62, 6, 0, '#3C78BE', 'ln');
    // 옆면
    s += pol('82,52 94,40 94,82 82,94', '#EFE4CC', 'ln');
    s += '<path d="M86 56 L90 53 M86 66 L90 63 M86 76 L90 73" fill="none" stroke="#C9B893" stroke-width="1.7" stroke-linecap="round"/>';
    return s;
  })());

  def('milk', '우유팩', 'box', (function () {
    var s = obox(26, 46, 54, 52, 22, '#FFFFFF', '#EAF3FF', '#D3E2F4');
    s += rec(26, 54, 54, 15, 0, '#5B9BE0', 'thin');
    s += cir(53, 61.5, 5, '#FFFFFF', 'none');
    s += pol('26,46 36,36 90,36 80,46', '#FFFFFF', 'ln');
    s += lin(36, 36, 86, 36, '#4A3A2A', 2);
    s += lin(44, 50, 76, 50, '#A9C6E8', 2);
    s += '<path d="M36 80 h20 M36 87 h13" fill="none" stroke="#B8CBE0" stroke-width="2.2" stroke-linecap="round"/>';
    return s;
  })());

  def('eraser', '지우개', 'box', (function () {
    var s = obox(22, 52, 58, 38, 22, '#FFA3BB', '#FFC7D4', '#E8809A');
    s += rec(38, 52, 26, 38, 0, '#6FB3EE', 'ln');
    s += cir(51, 71, 7, '#FFFFFF', 'none');
    return s;
  })());

  def('brick', '벽돌', 'box', (function () {
    var s = obox(20, 52, 64, 36, 22, '#C8553D', '#E27A5F', '#A53E2A');
    s += cir(38, 70, 5.5, '#7A3325', 'thin');
    s += cir(66, 70, 5.5, '#7A3325', 'thin');
    s += lin(20, 82, 84, 82, '#9A3722', 1.6);
    return s;
  })());

  def('tissueBox', '휴지 상자', 'box', (function () {
    var s = obox(22, 58, 60, 38, 22, '#7CC6A4', '#A8E0C4', '#5BA787');
    s += '<path d="M50 50 C46 28 58 22 62 36 C67 24 78 30 74 50 C66 54 58 54 50 50 Z" fill="#FFFFFF" class="ln"/>';
    s += ell(62, 50, 16, 5.5, '#3E7F63', 'thin');
    s += '<path d="M56 50 C54 40 58 36 61 44 C64 36 70 40 68 50" fill="#FFFFFF" class="ln"/>';
    return s;
  })());

  /* ---------- 원기둥 모양 물건 ---------- */
  def('can', '캔', 'cyl', (function () {
    var s = ocyl(60, 40, 88, 26, 10, '#DCE3EA', '#EEF2F6', '#9AA8B8');
    s += rec(34, 56, 52, 24, 0, '#E2574C', 'thin');
    s += cir(60, 68, 7.5, '#FFF3D6', 'thin');
    s += '<path d="M60 64.5 c2.5 2 3.5 3.5 3.5 5.2 a3.5 3.5 0 0 1 -7 0 c0 -1.7 1 -3.2 3.5 -5.2 Z" fill="#F2A33A"/>';
    s += lin(35, 56, 85, 56, '#8E2E26', 1.5);
    s += lin(35, 80, 85, 80, '#8E2E26', 1.5);
    s += ell(60, 40, 19, 6.8, '#C8D1DB', 'thin');
    return s;
  })());

  def('tissueRoll', '두루마리 휴지', 'cyl', (function () {
    var s = ocyl(60, 40, 88, 26, 10, '#FFFFFF', '#F6F2E9', '#DCD3C2');
    s += ell(60, 40, 9.5, 3.8, '#B9AB94', 'thin');
    s += '<path d="M74 50 C88 54 88 68 78 74 L78 90 C70 88 70 76 72 68" fill="#FFFFFF" class="ln"/>';
    s += '<path d="M44 52 C40 62 42 72 40 82 M52 56 C49 65 51 75 49 84" fill="none" stroke="#C9BEA9" stroke-width="1.8" stroke-linecap="round"/>';
    s += '<path d="M80 78 h8 M80 84 h6" fill="none" stroke="#C9BEA9" stroke-width="1.7" stroke-linecap="round"/>';
    return s;
  })());

  def('drum', '북', 'cyl', (function () {
    var s = ocyl(60, 40, 88, 26, 10, '#E2574C', '#FFF2D6', '#B83A31');
    s += '<path d="M34 50 A26 10 0 0 0 86 50 L86 58 A26 10 0 0 1 34 58 Z" fill="#FFF2D6" class="ln"/>';
    s += '<path d="M34 80 A26 10 0 0 0 86 80 L86 88 A26 10 0 0 1 34 88 Z" fill="#FFF2D6" class="ln"/>';
    s += '<path d="M36 68 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l6 4" fill="none" stroke="#FFE9B8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
    s += ell(60, 40, 26, 10, '#FFF2D6', 'ln');
    s += ell(60, 40, 17, 6.2, '#F7E2B4', 'thin');
    return s;
  })());

  def('cup', '종이컵', 'cyl', (function () {
    var s = '<path d="M34 36 L42 88 A18 6.8 0 0 0 78 88 L86 36 Z" fill="#FFFFFF" class="ln"/>';
    s += '<path d="M36 48 L37.6 58 A24 8.6 0 0 0 82.4 58 L84 48 A24 8.6 0 0 1 36 48 Z" fill="#F2788C" opacity="0.9"/>';
    s += '<path d="M40 70 A21 7.6 0 0 0 80 70" fill="none" stroke="#9BB8DC" stroke-width="2" stroke-linecap="round"/>';
    s += ell(60, 36, 26, 9.4, '#F2F5F9', 'ln');
    s += ell(60, 36, 20, 6.8, '#CED8E4', 'thin');
    return s;
  })());

  def('candle', '양초', 'cyl', (function () {
    var s = ocyl(60, 52, 90, 18, 7, '#FFF3C4', '#FFE9A8', '#E3C56F');
    s += '<path d="M44 56 C42 66 46 68 48 62 C48 58 46 56 44 56 Z" fill="#FFF9E0" class="ln"/>';
    s += '<path d="M74 56 C76 68 72 72 70 64 C70 60 72 57 74 56 Z" fill="#FFF9E0" class="ln"/>';
    s += lin(60, 52, 60, 44, '#4A3A2A', 2.4);
    s += '<path d="M60 44 C51 36 55 25 60 18 C65 25 69 36 60 44 Z" fill="#FFB02E" class="ln"/>';
    s += '<path d="M60 40 C56 36 57 31 60 27 C63 31 64 36 60 40 Z" fill="#FFE66D" class="none"/>';
    s += ell(60, 52, 18, 7, '#FFE9A8', 'ln');
    return s;
  })());

  def('canister', '간식 통', 'cyl', (function () {
    var s = ocyl(60, 40, 88, 26, 10, '#FFB84D', '#FFD98A', '#E0962A');
    s += '<path d="M34 40 L34 52 A26 10 0 0 0 86 52 L86 40 Z" fill="#E2574C" class="ln"/>';
    s += ell(60, 40, 26, 10, '#F27E70', 'ln');
    s += ell(60, 40, 17, 6.2, '#FFA79D', 'thin');
    s += cir(48, 68, 4, '#FFF3D6', 'none');
    s += cir(60, 72, 4, '#FFF3D6', 'none');
    s += cir(72, 68, 4, '#FFF3D6', 'none');
    return s;
  })());

  /* ---------- 공 모양 물건 ---------- */
  def('soccer', '축구공', 'ball', (function () {
    var sp = sphereParts(60, 60, 42, '#FFFFFF', '#C9D2DD');
    var s = sp.head;
    s += pol('60,50 71,58 67,71 53,71 49,58', '#3B4A68', 'none');
    s += '<path d="M60 50 L60 34 M71 58 L86 52 M67 71 L78 84 M53 71 L42 84 M49 58 L34 52" fill="none" stroke="#3B4A68" stroke-width="2.4" stroke-linecap="round"/>';
    s += pol('56,28 64,28 66,36 60,40 54,36', '#3B4A68', 'none');
    s += pol('82,44 89,50 86,59 78,57 77,49', '#3B4A68', 'none');
    s += pol('86,76 78,84 69,82 69,74 77,70', '#3B4A68', 'none');
    s += pol('34,76 42,84 51,82 51,74 43,70', '#3B4A68', 'none');
    s += pol('38,44 31,50 34,59 42,57 43,49', '#3B4A68', 'none');
    s += sp.foot;
    return s;
  })());

  def('basketball', '농구공', 'ball', (function () {
    var sp = sphereParts(60, 60, 42, '#F08A3C', '#B85A18');
    var s = sp.head;
    s += '<path d="M18 60 H102 M60 18 C44 34 44 86 60 102 M60 18 C76 34 76 86 60 102" fill="none" stroke="#7A3A12" stroke-width="2.6" stroke-linecap="round"/>';
    s += '<path d="M22 40 C40 48 80 48 98 40 M22 80 C40 72 80 72 98 80" fill="none" stroke="#7A3A12" stroke-width="2.4" stroke-linecap="round"/>';
    s += sp.foot;
    return s;
  })());

  def('baseball', '야구공', 'ball', (function () {
    var sp = sphereParts(60, 60, 42, '#FFFFFF', '#CDD5DE');
    var s = sp.head;
    s += '<path d="M34 26 C50 46 50 74 34 94 M86 26 C70 46 70 74 86 94" fill="none" stroke="#D64545" stroke-width="2.4" stroke-linecap="round"/>';
    s += '<path d="M40 36 l6 -3 M43 44 l6 -3 M45 52 l7 -2 M46 61 l7 0 M45 70 l7 2 M43 78 l6 3 M40 86 l6 3" fill="none" stroke="#D64545" stroke-width="1.8" stroke-linecap="round"/>';
    s += '<path d="M80 36 l-6 -3 M77 44 l-6 -3 M75 52 l-7 -2 M74 61 l-7 0 M75 70 l-7 2 M77 78 l-6 3 M80 86 l-6 3" fill="none" stroke="#D64545" stroke-width="1.8" stroke-linecap="round"/>';
    s += sp.foot;
    return s;
  })());

  def('beachball', '비치볼', 'ball', (function () {
    var sp = sphereParts(60, 60, 42, '#FFFFFF', '#B8C4D4');
    var s = sp.head;
    s += '<g clip-path="url(#__ID__)">';
    s += '<path d="M60 18 C40 40 40 80 60 102 L30 102 C10 70 20 30 44 14 Z" fill="#FF6B6B"/>';
    s += '<path d="M60 18 C80 40 80 80 60 102 L90 102 C110 70 100 30 76 14 Z" fill="#5BB8F5"/>';
    s += '<path d="M60 18 C48 46 48 74 60 102 L48 102 C34 76 36 42 52 16 Z" fill="#FFD75E"/>';
    s += '<path d="M60 18 C72 46 72 74 60 102 L72 102 C86 76 84 42 68 16 Z" fill="#7BD389"/>';
    s += '</g>';
    s += sp.foot;
    return s;
  })());

  def('watermelon', '수박', 'ball', (function () {
    var sp = sphereParts(60, 60, 42, '#5DBB63', '#2E7E3A');
    var s = sp.head;
    s += '<g clip-path="url(#__ID__)">';
    s += '<path d="M30 18 C36 44 34 78 22 96" fill="none" stroke="#2E7E3A" stroke-width="6" stroke-linecap="round"/>';
    s += '<path d="M50 16 C56 44 54 80 44 104" fill="none" stroke="#2E7E3A" stroke-width="6" stroke-linecap="round"/>';
    s += '<path d="M72 16 C78 44 76 82 66 104" fill="none" stroke="#2E7E3A" stroke-width="6" stroke-linecap="round"/>';
    s += '<path d="M92 26 C96 48 94 74 86 94" fill="none" stroke="#2E7E3A" stroke-width="6" stroke-linecap="round"/>';
    s += '</g>';
    s += '<path d="M60 18 C58 12 54 9 50 8" fill="none" stroke="#6B5A2A" stroke-width="3" stroke-linecap="round"/>';
    s += sp.foot;
    return s;
  })());

  def('melon', '멜론', 'ball', (function () {
    var sp = sphereParts(60, 60, 42, '#D3DF8A', '#9AAE54');
    var s = sp.head;
    s += '<g clip-path="url(#__ID__)">';
    s += '<path d="M22 40 C42 54 78 54 98 40 M20 60 C42 74 78 74 100 60 M24 80 C44 92 76 92 96 80 M40 22 C34 44 34 78 40 100 M60 18 C54 44 54 78 60 102 M80 22 C86 44 86 78 80 100" fill="none" stroke="#A9BA62" stroke-width="1.8" stroke-linecap="round"/>';
    s += '</g>';
    s += '<path d="M60 18 C60 12 58 9 55 8" fill="none" stroke="#7C7A3A" stroke-width="3" stroke-linecap="round"/>';
    s += sp.foot;
    return s;
  })());

  def('tangerine', '귤', 'ball', (function () {
    var sp = sphereParts(60, 62, 41, '#FF9A3D', '#C2681C');
    var s = sp.head;
    s += '<path d="M58 24 C56 18 58 14 60 12" fill="none" stroke="#6B5A2A" stroke-width="3" stroke-linecap="round"/>';
    s += '<path d="M60 20 C68 10 80 10 82 17 C74 24 66 24 60 20 Z" fill="#5BAE5A" class="ln"/>';
    s += '<path d="M34 78 a30 30 0 0 0 52 0" fill="none" stroke="#C2681C" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 5" opacity="0.7"/>';
    s += sp.foot;
    return s;
  })());

  def('marble', '구슬', 'ball', (function () {
    var sp = sphereParts(60, 60, 42, '#6FC3F7', '#2C7DB8');
    var s = sp.head;
    s += '<g clip-path="url(#__ID__)">';
    s += '<path d="M28 78 C44 50 70 44 94 38 L98 52 C74 58 56 66 40 92 Z" fill="#FFFFFF" opacity="0.85"/>';
    s += '<path d="M44 94 C62 68 78 62 102 58 L102 70 C84 74 72 80 58 100 Z" fill="#FFD75E" opacity="0.9"/>';
    s += '</g>';
    s += sp.foot;
    return s;
  })());

  /* ---------- 어디에도 속하지 않는 모양 (예외) ---------- */
  def('cone', '고깔모자', 'other', (function () {
    var s = '';
    s += pol('60,22 100,94 20,94', '#7C6BE0', 'ln');
    s += '<path d="M46 50 L74 50 M36 68 L84 68 M30 82 L90 82" stroke="#FFFFFF" stroke-width="5" fill="none"/>';
    s += ell(60, 94, 40, 12, '#5E4DC4', 'ln');
    s += ell(60, 94, 40, 12, 'none', 'ln');
    s += '<path d="M20 94 A40 12 0 0 0 100 94" fill="none" stroke="#3E2F94" stroke-width="2.6"/>';
    s += cir(60, 20, 8, '#FFD75E', 'ln');
    return s;
  })());

  def('horn', '아이스크림 콘', 'other', (function () {
    var s = '';
    s += pol('38,40 82,40 60,100', '#E9B96E', 'ln');
    s += '<path d="M44 50 L76 78 M52 44 L80 66 M40 62 L68 86 M50 72 L64 88" stroke="#B9853F" stroke-width="2" fill="none" stroke-linecap="round"/>';
    s += '<path d="M38 40 L76 66 M82 40 L44 66" stroke="#B9853F" stroke-width="2" fill="none" stroke-linecap="round"/>';
    s += ell(60, 40, 23, 8, '#F5D08C', 'ln');
    s += ell(60, 40, 14, 4.8, '#E1B467', 'thin');
    return s;
  })());

  /* ================= 도형 아이콘 (상자 / 원기둥 / 공) ================= */
  function shapeInner(shape) {
    if (shape === 'box') {
      var top = pol('60,16 104,42 60,68 16,42', '#FFD27A', 'ln');
      var left = pol('16,42 60,68 60,114 16,88', '#E8912A', 'ln');
      var right = pol('60,68 104,42 104,88 60,114', '#F4A940', 'ln');
      return top + left + right;
    }
    if (shape === 'cyl') {
      return ocyl(60, 32, 92, 34, 13, '#5FB6EF', '#B5E0FB', '#2F86C4');
    }
    // ball
    var sp = sphereParts(60, 62, 44, '#FF8A8A', '#C74A4A');
    return sp.head + sp.foot;
  }
  function shapeSvg(shape) {
    var inner = shapeInner(shape).replace(/__ID__/g, 'msc' + (++uid));
    var label = shape === 'box' ? '상자 모양' : shape === 'cyl' ? '원기둥 모양' : '공 모양';
    return '<svg class="art" viewBox="0 0 120 120" role="img" aria-label="' + label + '">' + inner + '</svg>';
  }

  /* ================= 물건 SVG ================= */
  function itemInner(id) {
    var it = ITEMS[id];
    if (!it) return '';
    return it.inner.replace(/__ID__/g, 'msc' + (++uid));
  }
  function art(id, cls) {
    var it = ITEMS[id];
    if (!it) return '';
    return '<svg class="art' + (cls ? ' ' + cls : '') + '" viewBox="0 0 120 120" role="img" aria-label="' + it.name + '">' + itemInner(id) + '</svg>';
  }
  function artOf(spec, cls) {
    // spec: {art} or {shape}
    if (spec.art) return art(spec.art, cls);
    if (spec.shape) return shapeSvg(spec.shape);
    return '';
  }

  /* ================= 등각투영 3D 블록 작품 ================= */
  var WORKS = {
    robot: {
      name: '로봇', blocks: [
        { s: 'box', x: 1, y: 1, z: 0 }, { s: 'box', x: 1, y: 1, z: 1 }, { s: 'box', x: 1, y: 1, z: 2 },
        { s: 'cyl', x: -1, y: 1, z: 1 }, { s: 'cyl', x: 3, y: 1, z: 1 },
        { s: 'ball', x: 1, y: 1, z: 3 }
      ]
    },
    tower: {
      name: '탑', blocks: [
        { s: 'cyl', x: 1, y: 1, z: 0 }, { s: 'cyl', x: 1, y: 1, z: 1 }, { s: 'cyl', x: 1, y: 1, z: 2 },
        { s: 'ball', x: 1, y: 1, z: 3 }
      ]
    },
    train: {
      name: '기차', blocks: [
        { s: 'box', x: 0, y: 1, z: 0 }, { s: 'box', x: 1, y: 1, z: 0 }, { s: 'box', x: 2, y: 1, z: 0 },
        { s: 'ball', x: 0, y: 0, z: 0 }, { s: 'ball', x: 2, y: 0, z: 0 }
      ]
    },
    town: {
      name: '마을', blocks: [
        { s: 'box', x: 0, y: 1, z: 0 }, { s: 'box', x: 1, y: 1, z: 0 }, { s: 'box', x: 2, y: 1, z: 0 },
        { s: 'cyl', x: 0, y: 1, z: 1 }, { s: 'cyl', x: 2, y: 1, z: 1 },
        { s: 'ball', x: 1, y: 1, z: 1 }, { s: 'ball', x: 1, y: 1, z: 2 }
      ]
    },
    castle: {
      name: '성', blocks: [
        { s: 'box', x: 0, y: 2, z: 0 }, { s: 'box', x: 1, y: 2, z: 0 }, { s: 'box', x: 2, y: 2, z: 0 }, { s: 'box', x: 1, y: 2, z: 1 },
        { s: 'cyl', x: 0, y: 2, z: 1 }, { s: 'cyl', x: 2, y: 2, z: 1 }
      ]
    },
    garden: {
      name: '정원', blocks: [
        { s: 'cyl', x: 0, y: 1, z: 0 }, { s: 'cyl', x: 0, y: 1, z: 1 },
        { s: 'box', x: 1, y: 1, z: 0 }, { s: 'box', x: 1, y: 1, z: 1 },
        { s: 'ball', x: 1, y: 1, z: 2 }, { s: 'ball', x: 1, y: 1, z: 3 },
        { s: 'cyl', x: 2, y: 1, z: 0 }, { s: 'cyl', x: 2, y: 1, z: 1 }
      ]
    },
    park: {
      name: '공원', blocks: [
        { s: 'box', x: 0, y: 1, z: 0 }, { s: 'cyl', x: 0, y: 1, z: 1 }, { s: 'cyl', x: 0, y: 1, z: 2 }, { s: 'ball', x: 0, y: 1, z: 3 },
        { s: 'box', x: 1, y: 1, z: 0 }, { s: 'box', x: 1, y: 1, z: 1 }, { s: 'box', x: 1, y: 1, z: 2 },
        { s: 'box', x: 2, y: 1, z: 0 }, { s: 'cyl', x: 2, y: 1, z: 1 }, { s: 'ball', x: 2, y: 1, z: 2 }
      ]
    },
    wall: {
      name: '벽돌 담', blocks: [
        { s: 'box', x: 0, y: 2, z: 0 }, { s: 'box', x: 1, y: 2, z: 0 }, { s: 'box', x: 2, y: 2, z: 0 },
        { s: 'box', x: 0, y: 2, z: 1 }, { s: 'box', x: 1, y: 2, z: 1 }, { s: 'box', x: 2, y: 2, z: 1 }
      ]
    },
    fence: {
      name: '울타리', blocks: [
        { s: 'cyl', x: 0, y: 1, z: 0 }, { s: 'cyl', x: 0, y: 1, z: 1 },
        { s: 'box', x: 1, y: 1, z: 0 }, { s: 'box', x: 1, y: 1, z: 1 },
        { s: 'cyl', x: 2, y: 1, z: 0 }, { s: 'cyl', x: 2, y: 1, z: 1 }
      ]
    },
    twinA: {
      name: '작품 ①', blocks: [
        { s: 'box', x: 1, y: 1, z: 0 }, { s: 'box', x: 1, y: 1, z: 1 }, { s: 'box', x: 1, y: 1, z: 2 },
        { s: 'cyl', x: -1, y: 1, z: 0 }, { s: 'ball', x: 3, y: 1, z: 0 }
      ]
    },
    twinB: {
      name: '작품 ②', blocks: [
        { s: 'box', x: 1, y: 1, z: 0 }, { s: 'box', x: 1, y: 1, z: 1 }, { s: 'ball', x: 1, y: 1, z: 2 },
        { s: 'cyl', x: -1, y: 1, z: 0 }, { s: 'cyl', x: 3, y: 1, z: 0 }
      ]
    }
  };

  function workCounts(id) {
    var c = { box: 0, cyl: 0, ball: 0 };
    WORKS[id].blocks.forEach(function (b) { c[b.s] += 1; });
    return c;
  }

  function workSvg(id) {
    var w = WORKS[id];
    var blocks = w.blocks.slice().sort(function (a, b) {
      var sa = a.x + a.y + a.z, sb = b.x + b.y + b.z;
      if (sa !== sb) return sa - sb;
      if (a.z !== b.z) return b.z - a.z;
      return (a.x - a.y) - (b.x - b.y);
    });
    var DX = 30, DY = 15, CH = 30, CX = 120, BASE = 146;
    var parts = [];
    blocks.forEach(function (b) {
      var px = CX + (b.x - b.y) * DX;
      var py = BASE + (b.x + b.y) * DY - b.z * CH;
      if (b.s === 'box') {
        var ty = py - CH;
        parts.push(pol([px, ty - DY, px + DX, ty, px, ty + DY, px - DX, ty].join(' '), '#FFD27A', 'ln'));
        parts.push(pol([px - DX, ty, px, ty + DY, px, ty + DY + CH, px - DX, ty + CH].join(' '), '#E8912A', 'ln'));
        parts.push(pol([px, ty + DY, px + DX, ty, px + DX, ty + CH, px, ty + DY + CH].join(' '), '#F4A940', 'ln'));
      } else if (b.s === 'cyl') {
        var rx = 25, ry = 11;
        var cy = py - CH;
        var d = 'M' + (px - rx) + ' ' + cy + ' L' + (px - rx) + ' ' + py + ' A' + rx + ' ' + ry + ' 0 0 0 ' + (px + rx) + ' ' + py + ' L' + (px + rx) + ' ' + cy + ' Z';
        parts.push(pth(d, '#5FB6EF', 'ln'));
        parts.push('<path d="M' + (px + rx * 0.15) + ' ' + cy + ' L' + (px + rx * 0.15) + ' ' + (py + ry * 0.985) + ' A' + rx + ' ' + ry + ' 0 0 0 ' + (px + rx) + ' ' + py + ' L' + (px + rx) + ' ' + cy + ' Z" fill="#2F86C4" opacity="0.5"/>');
        parts.push(ell(px, cy, rx, ry, '#B5E0FB', 'ln'));
        parts.push(pth(d, 'none', 'ln'));
      } else {
        var r = 24;
        var sy = py - r;
        var sp = sphereParts(px, sy, r, '#FF8A8A', '#C74A4A');
        parts.push(sp.head + sp.foot);
      }
    });
    return '<svg class="art work" viewBox="0 0 240 236" role="img" aria-label="' + w.name + ' 블록 작품">' + parts.join('').replace(/__ID__/g, 'msc' + (++uid)) + '</svg>';
  }

  /* ================= 장면 (선반 위 물건들) ================= */
  function sceneSvg(items, labels) {
    var s = '';
    s += rec(4, 4, 352, 242, 22, '#FFF3DA', 'ln');
    s += '<path d="M16 108 H344 M16 228 H344" stroke="#D9B98C" stroke-width="9" stroke-linecap="round"/>';
    s += '<path d="M16 108 H344 M16 228 H344" stroke="#B8935F" stroke-width="2" stroke-linecap="round" opacity="0.6"/>';
    var cols = [22, 134, 246];
    items.forEach(function (it, i) {
      var row = i < 3 ? 0 : 1;
      var col = i % 3;
      var x = cols[col];
      var y = row === 0 ? 22 : 142;
      var inner = it.art ? itemInner(it.art) : shapeInner(it.shape).replace(/__ID__/g, 'msc' + (++uid));
      s += '<g transform="translate(' + x + ',' + y + ') scale(0.8)">' + inner + '</g>';
      if (labels && labels[i]) {
        s += cir(x + 6, y + 6, 15, '#FFFFFF', 'ln');
        s += '<text x="' + (x + 6) + '" y="' + (y + 12) + '" text-anchor="middle" font-family="Jua, Pretendard, sans-serif" font-size="18" fill="#2B2622">' + labels[i] + '</text>';
      }
    });
    return '<svg class="art scene" viewBox="0 0 360 250" role="img" aria-label="물건들이 놓인 장면">' + s + '</svg>';
  }

  /* ================= 가림막 뒤 일부만 보이는 모양 ================= */
  function peekSvg(kind) {
    var s = '';
    if (kind === 'box') {
      var DX = 56, DY = 28, CH = 58, cx = 120, by = 118;
      var ty = by - CH;
      s += pol([cx, ty - DY, cx + DX, ty, cx, ty + DY, cx - DX, ty].join(' '), '#FFD27A', 'ln');
      s += pol([cx - DX, ty, cx, ty + DY, cx, ty + DY + CH, cx - DX, ty + CH].join(' '), '#E8912A', 'ln');
      s += pol([cx, ty + DY, cx + DX, ty, cx + DX, ty + CH, cx, ty + DY + CH].join(' '), '#F4A940', 'ln');
    } else if (kind === 'cyl') {
      var d = 'M56 56 L56 118 A64 23 0 0 0 184 118 L184 56 Z';
      s += pth(d, '#5FB6EF', 'ln');
      s += '<path d="M126 56 L126 140 A64 23 0 0 0 184 118 L184 56 Z" fill="#2F86C4" opacity="0.5"/>';
      s += ell(120, 56, 64, 23, '#B5E0FB', 'ln');
      s += pth(d, 'none', 'ln');
    } else {
      var sp = sphereParts(120, 100, 62, '#FF8A8A', '#C74A4A');
      s += sp.head + sp.foot;
    }
    s += '<path d="M2 96 Q30 88 60 96 T120 96 T180 96 T238 96 L238 150 L2 150 Z" fill="#E7CFA9" class="ln"/>';
    s += '<path d="M28 108 L20 140 M88 108 L80 140 M152 108 L160 140 M212 108 L220 140" fill="none" stroke="#C9AC80" stroke-width="2.4" stroke-linecap="round"/>';
    s += '<path d="M2 96 Q30 88 60 96 T120 96 T180 96 T238 96" fill="none" stroke="#4A3A2A" stroke-width="2.6" stroke-linecap="round"/>';
    return '<svg class="art peek" viewBox="0 0 240 150" role="img" aria-label="가림막 뒤로 일부만 보이는 모양">' + s.replace(/__ID__/g, 'msc' + (++uid)) + '</svg>';
  }

  /* ================= 종이 구멍으로 들여다본 모양 ================= */
  function holePeekSvg(kind) {
    var s = '';
    s += rec(10, 8, 220, 164, 16, '#FFFDF7', 'ln');
    s += cir(120, 90, 54, '#EAF5FB', 'ln');
    var clip = 'msc' + (++uid);
    s += '<clipPath id="' + clip + '"><circle cx="120" cy="90" r="52"/></clipPath>';
    s += '<g clip-path="url(#' + clip + ')">';
    if (kind === 'cyl') {
      var d = 'M54 82 L54 150 A66 22 0 0 0 186 150 L186 82 Z';
      s += rec(50, 20, 140, 150, 0, '#EAF5FB', 'none');
      s += pth(d, '#5FB6EF', 'ln');
      s += ell(120, 82, 66, 22, '#B5E0FB', 'ln');
      s += ell(120, 82, 44, 14, '#9FD4F7', 'thin');
      s += pth(d, 'none', 'ln');
    } else if (kind === 'box') {
      s += pol('120,44 196,86 120,128 44,86', '#FFD27A', 'ln');
      s += pol('44,86 120,128 120,170 44,128', '#E8912A', 'ln');
      s += pol('120,128 196,86 196,128 120,170', '#F4A940', 'ln');
      s += '<path d="M120 44 L120 128" stroke="#4A3A2A" stroke-width="2.6" fill="none"/>';
    } else {
      var sp = sphereParts(120, 100, 62, '#FF8A8A', '#C74A4A');
      s += sp.head + sp.foot;
    }
    s += '</g>';
    s += cir(120, 90, 54, 'none', 'ln');
    s += '<path d="M30 34 q10 -8 22 -10" stroke="#D8C7A6" stroke-width="3" fill="none" stroke-linecap="round"/>';
    // 구멍 위에 손잡이 모양 종이 테두리
    s += '<path d="M66 90 A54 54 0 0 1 174 90" fill="none" stroke="#C9A66B" stroke-width="3" stroke-dasharray="4 7" stroke-linecap="round"/>';
    return '<svg class="art peek" viewBox="0 0 240 180" role="img" aria-label="종이 구멍으로 보이는 부분">' + s.replace(/__ID__/g, clip) + '</svg>';
  }

  /* ================= 미로 ================= */
  /* maze: {rule:[shape...], cols, rows, start:{c,r}, goal:{c,r}, cells:[{c,r,s:'box'|'cyl'|'ball'|'wall'|'goal', path:n|null}]} */
  function mazeSvg(maze) {
    var cols = maze.cols, rows = maze.rows;
    var cell = 62, gap = 8, pad = 10;
    var W = pad * 2 + cols * cell + (cols - 1) * gap;
    var H = pad * 2 + rows * cell + (rows - 1) * gap;
    var s = rec(0, 0, W, H, 18, '#FFF8E8', 'ln');
    var trail = [];
    var pos = {};
    maze.cells.forEach(function (cell0) {
      var x = pad + cell0.c * (cell + gap);
      var y = pad + cell0.r * (cell + gap);
      pos[cell0.c + ',' + cell0.r] = { x: x, y: y };
      if (cell0.s === 'wall') {
        s += rec(x, y, cell, cell, 12, '#E4D7BE', 'ln');
        s += '<path d="M' + (x + 12) + ' ' + (y + cell / 2) + ' L' + (x + cell - 12) + ' ' + (y + cell / 2) + '" stroke="#C2B08F" stroke-width="2.4" stroke-linecap="round"/>';
      } else if (cell0.s === 'goal') {
        s += '<g class="mz-cell mz-goal" data-c="' + cell0.c + '" data-r="' + cell0.r + '" role="button" tabindex="0" aria-label="도착">';
        s += rec(x, y, cell, cell, 12, '#FFE7A8', 'ln');
        s += lin(x + 22, y + cell - 14, x + 22, y + 14, '#7A5A2A', 3.2);
        s += pol((x + 22) + ',' + (y + 14) + ' ' + (x + 44) + ',' + (y + 21) + ' ' + (x + 22) + ',' + (y + 30), '#E2574C', 'ln');
        s += '<text x="' + (x + cell / 2) + '" y="' + (y + cell - 7) + '" text-anchor="middle" font-family="Jua, sans-serif" font-size="12" fill="#7A5A2A">도착</text>';
        s += '</g>';
      } else if (cell0.s === 'start') {
        s += '<g class="mz-cell mz-start" data-c="' + cell0.c + '" data-r="' + cell0.r + '" role="button" tabindex="0" aria-label="출발">';
        s += rec(x, y, cell, cell, 12, '#D9F0D0', 'ln');
        s += '<text x="' + (x + cell / 2) + '" y="' + (y + cell / 2 + 7) + '" text-anchor="middle" font-family="Jua, sans-serif" font-size="18" fill="#2F6A1E">출발</text>';
        s += '</g>';
      } else if (cell0.s === 'num') {
        s += '<g class="mz-cell" data-c="' + cell0.c + '" data-r="' + cell0.r + '" data-v="' + cell0.v + '" role="button" tabindex="0" aria-label="' + cell0.v + ' 칸">';
        s += rec(x, y, cell, cell, 12, '#FFFDF7', 'ln');
        s += '<text x="' + (x + cell / 2) + '" y="' + (y + cell / 2 + 10) + '" text-anchor="middle" font-family="Jua, Pretendard, sans-serif" font-size="28" fill="#2B2622">' + cell0.v + '</text>';
        s += '</g>';
      } else {
        s += '<g class="mz-cell" data-c="' + cell0.c + '" data-r="' + cell0.r + '" role="button" tabindex="0" aria-label="' + (cell0.s === 'box' ? '상자 모양 칸' : cell0.s === 'cyl' ? '원기둥 모양 칸' : '공 모양 칸') + '">';
        s += rec(x, y, cell, cell, 12, '#FFFDF7', 'ln');
        s += '<g transform="translate(' + (x + 3) + ',' + (y + 3) + ') scale(0.467)">' + shapeInner(cell0.s) + '</g>';
        s += '</g>';
      }
    });
    s += '<g class="mz-trail"></g>';
    return '<svg class="art maze" id="mazeSvg" viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="모양 규칙 미로">' + s.replace(/__ID__/g, 'msc' + (++uid)) + '</svg>';
  }

  /* ================= 큰 도형 강조 카드용 (개념 표) ================= */
  function bigShape(shape) { return shapeSvg(shape); }

  /* =====================================================================
     수 놀이터 시각 자료 (1단원 · 3단원 · 4단원 · 5단원 공용) — 100% 자체 SVG
     모든 그림은 데이터(개수·길이·무게·넓이·물 높이·묶음 수)에서 바로 그려요.
     data-* 속성에 데이터를 함께 남겨 자동 검증 스크립트가 대조합니다.
     ===================================================================== */
  var NV = {};
  var FONT_J = 'Jua, Pretendard, sans-serif';

  /* ---------- 셀 수 있는 작은 물건 (중심 0,0 · 반지름 약 16) ---------- */
  function starPts(r1, r2, n) {
    var p = [];
    for (var i = 0; i < n * 2; i++) {
      var a = Math.PI / n * i - Math.PI / 2, r = i % 2 ? r2 : r1;
      p.push((Math.cos(a) * r).toFixed(1) + ',' + (Math.sin(a) * r).toFixed(1));
    }
    return p.join(' ');
  }
  var NV_ITEM = {
    apple: { name: '사과', draw: function () {
      return '<path d="M0 -5 C-6 -12 -16 -7 -16 1 C-16 9 -8 16 0 14 C8 16 16 9 16 1 C16 -7 6 -12 0 -5 Z" fill="#E8503F" class="ln"/>' +
        '<path d="M0 -5 L0 -13" stroke="#6B4A2A" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M1 -11 C6 -18 13 -14 10 -10 C7 -7 3 -9 1 -11 Z" fill="#5DAE5A" class="ln"/>' +
        '<ellipse cx="-7" cy="0" rx="3" ry="5" fill="#FFFFFF" opacity="0.45"/>';
    } },
    marble: { name: '구슬', draw: function () {
      return cir(0, 0, 14, '#6FC3F7', 'ln') +
        '<path d="M-9 6 C-2 -8 6 -9 11 -5" fill="none" stroke="#FFFFFF" stroke-width="3" opacity="0.7" stroke-linecap="round"/>' +
        cir(-5, -5, 3.2, '#FFFFFF', 'none');
    } },
    star: { name: '별', draw: function () {
      return pol(starPts(16, 7, 5), '#F7C231', 'ln');
    } },
    flower: { name: '꽃', draw: function () {
      var s = '';
      for (var i = 0; i < 5; i++) {
        var a = Math.PI * 2 / 5 * i - Math.PI / 2;
        s += cir((Math.cos(a) * 9).toFixed(1), (Math.sin(a) * 9).toFixed(1), 7.5, '#FF8FA8', 'ln');
      }
      return s + cir(0, 0, 6, '#FFD75E', 'ln');
    } },
    fish: { name: '물고기', draw: function () {
      return pol('-12,0 -22,-10 -22,10', '#F2A33A', 'ln') + ell(0, 0, 15, 10, '#5BB8F5', 'ln') +
        cir(7, -2.5, 2.4, '#2B2622', 'none') +
        '<path d="M-4 -3 C0 -7 5 -7 9 -3" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.7"/>';
    } },
    chick: { name: '병아리', draw: function () {
      return cir(0, 2, 14, '#FFD75E', 'ln') +
        '<path d="M-8 9 C-4 14 2 14 5 9" fill="none" stroke="#E8A91F" stroke-width="2.4" stroke-linecap="round"/>' +
        cir(5, -2, 2.4, '#2B2622', 'none') + pol('13,1 22,4 13,7', '#F28A2E', 'ln') +
        pol('-3,-11 -1,-19 3,-12', '#FFD75E', 'ln');
    } },
    berry: { name: '딸기', draw: function () {
      return '<path d="M0 -6 C-12 -10 -15 0 -8 8 C-4 13 -1 15 0 16 C1 15 4 13 8 8 C15 0 12 -10 0 -6 Z" fill="#E8503F" class="ln"/>' +
        pol('-9,-8 0,-4 9,-8 0,-13', '#5DAE5A', 'ln') + cir(-4, 3, 1.3, '#FFE9B8', 'none') +
        cir(4, 4, 1.3, '#FFE9B8', 'none') + cir(0, 9, 1.3, '#FFE9B8', 'none');
    } },
    balloon: { name: '풍선', draw: function () {
      return ell(0, -3, 12, 15, '#FF7A7A', 'ln') + pol('-3,11 3,11 0,15', '#E8503F', 'ln') +
        '<path d="M0 15 C4 21 -4 25 0 31" fill="none" stroke="#6B6156" stroke-width="2" stroke-linecap="round"/>';
    } },
    block: { name: '블록', draw: function () {
      return rec(-13, -13, 26, 26, 4, '#F4A940', 'ln') + rec(-8, -8, 9, 9, 2, '#FFD27A', 'none');
    } },
    candy: { name: '사탕', draw: function () {
      return pol('-10,0 -19,-8 -19,8', '#FF9FB8', 'ln') + pol('10,0 19,-8 19,8', '#FF9FB8', 'ln') +
        cir(0, 0, 11, '#FF7A9A', 'ln') +
        '<path d="M-5 -3 C-1 3 3 -3 6 2" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>';
    } },
    cherry: { name: '체리', draw: function () {
      return '<path d="M-7 3 C-5 -8 0 -12 4 -16 M8 4 C7 -6 5 -12 4 -16" fill="none" stroke="#6B4A2A" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M4 -16 C9 -19 14 -16 12 -12 C9 -11 6 -13 4 -16 Z" fill="#5DAE5A" class="ln"/>' +
        cir(-7, 8, 8, '#D63B4A', 'ln') + cir(8, 9, 8, '#D63B4A', 'ln');
    } },
    egg: { name: '달걀', draw: function () {
      return '<path d="M0 -16 C10 -16 14 -2 14 4 C14 11 8 16 0 16 C-8 16 -14 11 -14 4 C-14 -2 -10 -16 0 -16 Z" fill="#FFF6E2" class="ln"/>';
    } }
  };
  NV.items = NV_ITEM;

  function nvGlyph(item, x, y, s, cnt, grp) {
    var it = NV_ITEM[item] || NV_ITEM.apple;
    return '<g' + (cnt ? ' class="nv-cnt"' : '') + ' data-item="' + item + '"' +
      (grp !== undefined ? ' data-grp="' + grp + '"' : '') +
      ' transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') scale(' + (s || 1) + ')">' + it.draw() + '</g>';
  }
  function nvWrap(inner, W, extraClass) {
    var w = Math.min(W, 430);
    return '<div class="visual-scene nv-box' + (extraClass ? ' ' + extraClass : '') + '" style="max-width:' + w + 'px">' + inner + '</div>';
  }
  function nvTxt(x, y, size, fill, txt, extra) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="' + FONT_J + '" font-size="' + size + '" fill="' + fill + '"' + (extra || '') + '>' + txt + '</text>';
  }
  function nvNum(x, y, size, txt, fill) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="' + FONT_J + '" font-size="' + size + '" fill="' + (fill || '#2B2622') + '" stroke="#FFFDF7" stroke-width="3.2" paint-order="stroke" stroke-linejoin="round">' + txt + '</text>';
  }

  /* ---------- 개수만큼 늘어놓은 그림 (사과·구슬·동물 등) ---------- */
  NV.count = function (item, n, opts) {
    opts = opts || {};
    var per = opts.per || (n <= 5 ? Math.max(n, 1) : Math.ceil(n / 2));
    if (per > 5) per = 5;
    var rows = Math.ceil(n / per);
    if (rows < 1) rows = 1;
    var sp = 46, padX = 16, padY = 16;
    var W = padX * 2 + per * sp - 4, H = padY * 2 + rows * 50 - 6;
    var s = rec(1, 1, W - 2, H - 2, 18, '#FFF7E6', 'ln');
    for (var i = 0; i < n; i++) {
      var r = Math.floor(i / per), c = i % per;
      s += nvGlyph(item, padX + 21 + c * sp, padY + 20 + r * 50, 1, true);
    }
    var nm = (NV_ITEM[item] || {}).name || '';
    var svg = '<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="count" data-n="' + n + '" data-item="' + item + '" role="img" aria-label="' + nm + ' ' + n + '개"' + (opts.raw ? ' width="' + W + '" height="' + H + '"' : '') + '>' + s + '</svg>';
    return opts.raw ? svg : nvWrap(svg, W);
  };

  /* ---------- 여러 묶음 (가·나·다 안에 들어 있는 개수) ---------- */
  NV.countGroups = function (groups, opts) {
    opts = opts || {};
    var per = opts.per || 5;
    var boxes = [], maxW = 0, totH = 0;
    groups.forEach(function (g) {
      var n = g.n, p = Math.min(per, Math.max(n, 1)), rows = Math.ceil(n / p);
      var w = 18 * 2 + p * 46 - 4, h = 14 * 2 + rows * 50 - 6;
      boxes.push({ w: w, h: h, p: p, rows: rows });
      if (w > maxW) maxW = w;
      totH += h + 10;
    });
    var W = maxW, H = totH - 10, y = 0, s = '';
    groups.forEach(function (g, gi) {
      var b = boxes[gi];
      s += rec(1, y + 1, b.w - 2, b.h - 2, 16, '#FFF7E6', 'ln');
      for (var i = 0; i < g.n; i++) {
        var r = Math.floor(i / b.p), c = i % b.p;
        s += nvGlyph(g.item || opts.item || 'apple', 18 + 21 + c * 46, y + 14 + 20 + r * 50, 1, true, gi);
      }
      if (g.label) {
        s += cir(22, y + 22, 16, '#FFFFFF', 'ln');
        s += nvTxt(22, y + 29, 18, '#2B2622', g.label);
      }
      y += b.h + 10;
    });
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="groups" data-ns="' + groups.map(function (g) { return g.n; }).join(',') + '" role="img" aria-label="여러 묶음의 개수">' + s + '</svg>', W);
  };

  /* ---------- 수직선 (점프 화살표·표시 포함) ---------- */
  NV.numberLine = function (o) {
    o = o || {};
    var min = o.min || 0, max = o.max || 9;
    var hops = o.hops || [];
    var W = 420, H = hops.length ? 132 : 92;
    var x0 = 24, x1 = W - 24, y = hops.length ? 92 : 56;
    var dx = (x1 - x0) / (max - min);
    function X(v) { return x0 + (v - min) * dx; }
    var s = '<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '" stroke="#2B2622" stroke-width="2.8" stroke-linecap="round"/>';
    var fs = dx >= 34 ? 18 : dx >= 24 ? 15 : 12;
    for (var v = min; v <= max; v++) {
      var x = X(v);
      s += '<line x1="' + x + '" y1="' + (y - 7) + '" x2="' + x + '" y2="' + (y + 7) + '" stroke="#2B2622" stroke-width="2.4" stroke-linecap="round"/>';
      var hid = o.hide && o.hide.indexOf(v) >= 0;
      s += nvNum(x, y + fs + 12, fs, hid ? '?' : String(v), hid ? '#B5540B' : '#2B2622');
    }
    (o.marks || []).forEach(function (m) {
      var x = X(m.v);
      s += cir(x, y, 9, m.fill || '#0E7A71', 'none');
      if (m.label) s += nvNum(x, y - 22, 16, m.label, m.fill || '#0E7A71');
    });
    hops.forEach(function (h) {
      var xa = X(h.a), xb = X(h.b), mx = (xa + xb) / 2;
      var col = h.color || '#B5540B';
      var d = 'M' + xa + ' ' + (y - 12) + ' Q' + mx + ' ' + (y - 62) + ' ' + xb + ' ' + (y - 12);
      s += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="3.6" stroke-linecap="round"/>';
      var dir = xb >= xa ? 1 : -1;
      s += pol((xb) + ',' + (y - 12) + ' ' + (xb - dir * 12) + ',' + (y - 19) + ' ' + (xb - dir * 12) + ',' + (y - 5), col, 'none');
      if (h.label) s += nvNum(mx, y - 44, 20, h.label, col);
    });
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="line" data-min="' + min + '" data-max="' + max + '" role="img" aria-label="수직선">' + s + '</svg>', W);
  };

  /* ---------- 수 배열 띠 (빈칸은 null) ---------- */
  NV.strip = function (nums, opts) {
    opts = opts || {};
    var cell = 44, gap = 6, pad = 6, n = nums.length;
    var W = pad * 2 + n * cell + (n - 1) * gap, H = 62;
    var s = '';
    nums.forEach(function (v, i) {
      var x = pad + i * (cell + gap);
      var blank = (v === null || v === undefined);
      s += rec(x, 7, cell, 48, 12, blank ? '#FFF0DC' : '#FFFDF7', 'ln');
      if (blank) s += '<rect x="' + (x + 3) + '" y="10" width="' + (cell - 6) + '" height="42" rx="9" fill="none" stroke="#EFBE86" stroke-width="2" stroke-dasharray="4 4"/>';
      s += nvTxt(x + cell / 2, 39, 22, blank ? '#B5540B' : '#2B2622', blank ? '?' : String(v));
    });
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="strip" data-vals="' + nums.map(function (v) { return v === null || v === undefined ? '' : v; }).join(',') + '" role="img" aria-label="수 배열 띠">' + s + '</svg>', W, 'nv-mid');
  };

  /* ---------- 숫자 카드 ---------- */
  NV.numCards = function (vals, opts) {
    opts = opts || {};
    var w = 62, h = 78, gap = 14, pad = 6, n = vals.length;
    var W = pad * 2 + n * w + (n - 1) * gap, H = h + 12;
    var s = '';
    vals.forEach(function (v, i) {
      var x = pad + i * (w + gap);
      var blank = (v === null || v === undefined || v === '?');
      s += rec(x, 6, w, h, 12, blank ? '#FFF0DC' : (opts.fill || '#FFFDF7'), 'ln');
      s += '<rect x="' + (x + 4) + '" y="10" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="8" fill="none" stroke="' + (opts.edge || '#D6C09A') + '" stroke-width="2" stroke-dasharray="5 4"/>';
      s += nvTxt(x + w / 2, 58, 36, blank ? '#B5540B' : '#2B2622', blank ? '?' : String(v));
    });
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="cards" data-vals="' + vals.join(',') + '" role="img" aria-label="숫자 카드">' + s + '</svg>', W, 'nv-mid');
  };

  /* ---------- 모으기와 가르기 나무 (위 = 전체, 아래 둘 = 부분) ---------- */
  NV.tree = function (whole, left, right, opts) {
    opts = opts || {};
    function node(cx, cy, val, hide, fill) {
      var t = hide || val === null || val === undefined ? '?' : String(val);
      return cir(cx, cy, 30, fill, 'ln') + nvTxt(cx, cy + 10, 28, hide ? '#B5540B' : '#2B2622', t);
    }
    var s = '<path d="M120 72 L64 102 M120 72 L176 102" fill="none" stroke="#2B2622" stroke-width="3" stroke-linecap="round"/>';
    s += node(120, 44, whole, opts.hideTop, '#FFE7A8');
    s += node(64, 132, left, opts.hideLeft, '#D6EEFA');
    s += node(176, 132, right, opts.hideRight, '#E4F3D3');
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 240 172" data-nv="tree" data-whole="' + (whole === null ? '' : whole) + '" data-l="' + (left === null ? '' : left) + '" data-r="' + (right === null ? '' : right) + '" role="img" aria-label="모으기와 가르기 나무">' + s + '</svg>', 240, 'nv-mid');
  };

  /* ---------- 두 묶음을 모으기 (＋) / 한 묶음에서 덜어 내기 (－) ---------- */
  NV.combine = function (a, b, item, opts) {
    opts = opts || {};
    var ia = item || 'apple';
    var perA = Math.max(1, Math.min(5, a)), rowsA = Math.max(1, Math.ceil(a / perA));
    var perB = Math.max(1, Math.min(5, b)), rowsB = Math.max(1, Math.ceil(b / perB));
    var wA = 30 + perA * 44, hA = 18 + rowsA * 48;
    var wB = 30 + perB * 44, hB = 18 + rowsB * 48;
    var signR = 26, W = wA + signR * 2 + 8 + wB, H = Math.max(hA, hB);
    var s = rec(1, 1, wA, hA, 16, '#FFF7E6', 'ln') + rec(W - wB - 1, 1, wB, hB, 16, '#FFF7E6', 'ln');
    for (var i = 0; i < a; i++) s += nvGlyph(ia, 24 + (i % perA) * 44, 22 + Math.floor(i / perA) * 48, 0.95, true, 0);
    for (var j = 0; j < b; j++) s += nvGlyph(ia, W - wB + 22 + (j % perB) * 44, 22 + Math.floor(j / perB) * 48, 0.95, true, 1);
    s += cir(wA + signR + 4, H / 2, 20, '#FFE7A8', 'ln') + nvTxt(wA + signR + 4, H / 2 + 10, 32, '#B5540B', '+');
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="combine" data-a="' + a + '" data-b="' + b + '" data-item="' + ia + '" role="img" aria-label="' + a + '개와 ' + b + '개를 모으기">' + s + '</svg>', W);
  };
  NV.take = function (a, b, item, opts) {
    opts = opts || {};
    var ia = item || 'apple';
    var per = a <= 5 ? a : Math.ceil(a / 2);
    var rows = Math.ceil(a / per);
    var W = 32 + per * 46, H = 32 + rows * 50;
    var s = rec(1, 1, W - 2, H - 2, 16, '#FFF7E6', 'ln');
    for (var i = 0; i < a; i++) {
      var r = Math.floor(i / per), c = i % per;
      var x = 16 + 23 + c * 46, y = 16 + 20 + r * 50;
      var out = i >= a - b;
      s += nvGlyph(ia, x, y, 0.95, true, out ? 1 : 0);
      if (out) {
        s += '<circle cx="' + x + '" cy="' + y + '" r="20" fill="#FFFFFF" opacity="0.62"/>';
        s += '<path d="M' + (x - 15) + ' ' + (y - 15) + ' L' + (x + 15) + ' ' + (y + 15) + ' M' + (x + 15) + ' ' + (y - 15) + ' L' + (x - 15) + ' ' + (y + 15) + '" stroke="#B3301F" stroke-width="4" stroke-linecap="round"/>';
      }
    }
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="take" data-a="' + a + '" data-b="' + b + '" data-item="' + ia + '" role="img" aria-label="' + a + '개 중 ' + b + '개를 덜어 내기">' + s + '</svg>', W);
  };

  /* ---------- 길이 비교 (모눈 위 연필·리본·끈) ---------- */
  NV.pencils = function (items, opts) {
    opts = opts || {};
    var kind = opts.kind || 'pencil';
    var U = 26, left = 62, pad = 14, rowH = 58;
    var maxLen = 0;
    items.forEach(function (it) { if (it.len > maxLen) maxLen = it.len; });
    var W = left + maxLen * U + 22, H = pad * 2 + items.length * rowH - 14;
    var s = rec(1, 1, W - 2, H - 2, 16, '#FFFDF7', 'ln');
    for (var g = 0; g <= maxLen; g++) {
      var gx = left + g * U;
      s += '<line x1="' + gx + '" y1="' + (pad + 4) + '" x2="' + gx + '" y2="' + (H - pad - 2) + '" stroke="#E3D2B4" stroke-width="1.6" stroke-dasharray="3 4"/>';
    }
    items.forEach(function (it, i) {
      var cy = pad + 22 + i * rowH;
      var col = it.color || ['#F2A33A', '#5BB8F5', '#7BD389', '#FF8FA8'][i % 4];
      s += nvTxt(24, cy + 8, 22, '#2B2622', it.label);
      var L = it.len * U;
      if (kind === 'pencil') {
        s += rec(left, cy - 7, L - 18, 14, 3, col, 'ln');
        s += pol((left + L - 18) + ',' + (cy - 7) + ' ' + (left + L) + ',' + cy + ' ' + (left + L - 18) + ',' + (cy + 7), '#F5D9B0', 'ln');
        s += pol((left + L - 4) + ',' + (cy - 2) + ' ' + (left + L) + ',' + cy + ' ' + (left + L - 4) + ',' + (cy + 2), '#2B2622', 'none');
        s += rec(left - 9, cy - 7, 10, 14, 3, '#FF8FA8', 'ln');
        s += rec(left, cy - 7, 6, 14, 0, '#C9CDD4', 'ln');
      } else if (kind === 'ribbon') {
        s += rec(left, cy - 9, L, 18, 6, col, 'ln');
        s += '<path d="M' + (left + 4) + ' ' + (cy - 4) + ' H' + (left + L - 4) + '" stroke="#FFFFFF" stroke-width="2.4" opacity="0.55" stroke-dasharray="6 5"/>';
      } else {
        s += '<path d="M' + left + ' ' + cy + ' H' + (left + L) + '" stroke="' + col + '" stroke-width="6" stroke-linecap="round" fill="none"/>';
        s += cir(left, cy, 6, col, 'ln') + cir(left + L, cy, 6, col, 'ln');
      }
    });
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="pencils" data-vals="' + items.map(function (it) { return it.len; }).join(',') + '" data-labels="' + items.map(function (it) { return it.label; }).join(',') + '" role="img" aria-label="길이 비교">' + s + '</svg>', W, 'nv-box');
  };

  /* ---------- 구부러진 줄 길이 비교 (모눈 한 칸 = 1) ---------- */
  NV.ropes = function (items, opts) {
    opts = opts || {};
    var U = 24, pad = 16, rowGap = 16;
    var xs = [], ys = [], rowsInfo = [], W = 0, totalH = pad;
    var maxCols = 0;
    items.forEach(function (it) {
      var dirs = it.path.split(''), x = 0, y = 0, minX = 0, maxX = 0, minY = 0, maxY = 0, pts = [[0, 0]];
      dirs.forEach(function (d) {
        if (d === 'R') x++; else if (d === 'L') x--; else if (d === 'D') y++; else if (d === 'U') y--;
        pts.push([x, y]);
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      });
      rowsInfo.push({ pts: pts, minX: minX, maxX: maxX, minY: minY, maxY: maxY, n: dirs.length, label: it.label, color: it.color });
      maxCols = Math.max(maxCols, maxX - minX + 1);
    });
    var left = 58, chartW = maxCols * U;
    W = left + chartW + 20;
    var s = rec(1, 1, 10, 10, 0, 'none', null); // placeholder keeps structure simple
    s = '';
    var yCur = pad;
    var gridH = 0;
    var body = '';
    rowsInfo.forEach(function (info, i) {
      var hCells = info.maxY - info.minY + 1;
      var rowH = hCells * U + 26;
      var ox = left + (-info.minX) * U + U / 2;
      var oy = yCur + 14 + (-info.minY) * U + U / 2;
      body += nvTxt(24, oy + 8, 22, '#2B2622', info.label);
      // grid for this row
      for (var c = 0; c <= maxCols; c++) {
        var gx = left + c * U;
        body += '<line x1="' + gx + '" y1="' + (yCur + 6) + '" x2="' + gx + '" y2="' + (yCur + 6 + hCells * U + 4) + '" stroke="#E3D2B4" stroke-width="1.5" stroke-dasharray="3 4"/>';
      }
      for (var r = 0; r <= hCells; r++) {
        var gy = yCur + 6 + r * U;
        body += '<line x1="' + left + '" y1="' + gy + '" x2="' + (left + chartW) + '" y2="' + gy + '" stroke="#E3D2B4" stroke-width="1.5" stroke-dasharray="3 4"/>';
      }
      var d = info.pts.map(function (p, k) {
        return (k ? 'L' : 'M') + (ox + p[0] * U).toFixed(1) + ' ' + (oy + p[1] * U).toFixed(1);
      }).join(' ');
      body += '<path d="' + d + '" fill="none" stroke="' + (info.color || '#0E7A71') + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
      body += cir(ox + info.pts[0][0] * U, oy + info.pts[0][1] * U, 6.5, info.color || '#0E7A71', 'ln');
      var lp = info.pts[info.pts.length - 1];
      body += cir(ox + lp[0] * U, oy + lp[1] * U, 6.5, info.color || '#0E7A71', 'ln');
      yCur += rowH + rowGap;
    });
    var H = yCur - rowGap + pad - 4;
    s = rec(1, 1, W - 2, H - 2, 16, '#FFFDF7', 'ln') + body;
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="ropes" data-vals="' + rowsInfo.map(function (r) { return r.n; }).join(',') + '" data-labels="' + rowsInfo.map(function (r) { return r.label; }).join(',') + '" role="img" aria-label="구부러진 줄 길이 비교">' + s + '</svg>', W);
  };

  /* ---------- 양팔저울 (무게가 다르면 기울어요) ---------- */
  NV.scale = function (cfg) {
    var L = cfg.left, R = cfg.right;
    var lw = Number(L.weight), rw = Number(R.weight);
    var heavy = lw > rw ? 'L' : rw > lw ? 'R' : '=';
    var deg = heavy === 'L' ? -10 : heavy === 'R' ? 10 : 0;
    var cx = 150, cy = 44, half = 96;
    var rad = deg * Math.PI / 180;
    function rot(px, py) {
      var dx = px - cx, dy = py - cy;
      return [cx + dx * Math.cos(rad) - dy * Math.sin(rad), cy + dx * Math.sin(rad) + dy * Math.cos(rad)];
    }
    var le = rot(cx - half, cy), re = rot(cx + half, cy);
    var s = '';
    // 받침대
    s += pol('150,58 176,150 124,150', '#C9B08A', 'ln');
    s += rec(100, 148, 100, 12, 6, '#B8935F', 'ln');
    // 기둥
    s += lin(cx, cy, cx, 56, '#8A6A48', 5);
    s += cir(cx, cy, 7, '#8A6A48', 'ln');
    // 대
    s += '<line x1="' + le[0].toFixed(1) + '" y1="' + le[1].toFixed(1) + '" x2="' + re[0].toFixed(1) + '" y2="' + re[1].toFixed(1) + '" stroke="#8A6A48" stroke-width="7" stroke-linecap="round"/>';
    function pan(pt, obj, label) {
      var px = pt[0], py = pt[1], drop = 40;
      var o = '';
      o += lin(px - 24, py, px - 24, py + drop, '#8A6A48', 2.4) + lin(px + 24, py, px + 24, py + drop, '#8A6A48', 2.4);
      o += '<path d="M' + (px - 44) + ' ' + (py + drop) + ' A44 12 0 0 0 ' + (px + 44) + ' ' + (py + drop) + ' Z" fill="#D9C3A0" class="ln"/>';
      o += ell(px, py + drop, 44, 9, '#EADBC1', 'ln');
      // 물건
      var kind = obj.art || 'block';
      var col = kind === 'ball' ? '#FF8A8A' : kind === 'apple' ? '#E8503F' : kind === 'bag' ? '#8FD0A0' : kind === 'book' ? '#5B9BE0' : '#F4A940';
      if (kind === 'ball' || kind === 'apple') {
        o += cir(px, py + drop - 16, 17, col, 'ln');
        if (kind === 'apple') o += '<path d="M' + px + ' ' + (py + drop - 32) + ' l0 -7" stroke="#6B4A2A" stroke-width="3" stroke-linecap="round"/>';
        else o += '<path d="M' + (px - 12) + ' ' + (py + drop - 20) + ' C' + (px - 4) + ' ' + (py + drop - 30) + ' ' + (px + 6) + ' ' + (py + drop - 30) + ' ' + (px + 12) + ' ' + (py + drop - 22) + '" fill="none" stroke="#FFFFFF" stroke-width="2.4" opacity="0.7"/>';
      } else if (kind === 'book') {
        o += rec(px - 20, py + drop - 30, 40, 30, 3, col, 'ln') + rec(px - 14, py + drop - 24, 28, 6, 2, '#FFFDF5', 'none');
      } else if (kind === 'bag') {
        o += '<path d="M' + (px - 18) + ' ' + (py + drop - 14) + ' q0 -26 18 -26 q18 0 18 26 Z" fill="' + col + '" class="ln"/>';
      } else {
        o += rec(px - 17, py + drop - 32, 34, 32, 4, col, 'ln') + rec(px - 10, py + drop - 25, 12, 10, 2, '#FFD27A', 'none');
      }
      if (label) o += '<circle cx="' + (px - 56) + '" cy="' + (py + drop + 2) + '" r="15" fill="#FFFFFF" class="ln"/>' + nvTxt(px - 56, py + drop + 8, 17, '#2B2622', label);
      return o;
    }
    s += pan(le, L, L.label) + pan(re, R, R.label);
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 300 190" data-nv="scale" data-heavy="' + heavy + '" data-lw="' + lw + '" data-rw="' + rw + '" data-ll="' + (L.label || '') + '" data-rl="' + (R.label || '') + '" role="img" aria-label="양팔저울">' + s + '</svg>', 300, 'nv-mid');
  };

  /* ---------- 넓이 비교 (모눈 색종이) ---------- */
  NV.areas = function (items, opts) {
    opts = opts || {};
    var U = 24, left = 56, pad = 14, rowGap = 14;
    var maxW = 0, maxH = 0;
    items.forEach(function (it) { if (it.w > maxW) maxW = it.w; if (it.h > maxH) maxH = it.h; });
    var W = left + maxW * U + 22;
    var yCur = pad, body = '';
    items.forEach(function (it, i) {
      var col = it.color || ['#FFD27A', '#8FD0F0', '#A8E0A0', '#FFA9B6'][i % 4];
      var rowH = it.h * U + 22;
      body += nvTxt(26, yCur + it.h * U / 2 + 10, 22, '#2B2622', it.label);
      for (var r = 0; r < it.h; r++) {
        for (var c = 0; c < it.w; c++) {
          body += rec(left + c * U, yCur + r * U, U, U, 0, col, 'ln');
        }
      }
      yCur += rowH + rowGap;
    });
    var H = yCur - rowGap + pad;
    var s = rec(1, 1, W - 2, H - 2, 16, '#FFFDF7', 'ln') + body;
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="areas" data-areas="' + items.map(function (it) { return it.w * it.h; }).join(',') + '" data-labels="' + items.map(function (it) { return it.label; }).join(',') + '" role="img" aria-label="색종이 넓이 비교">' + s + '</svg>', W);
  };

  /* ---------- 담을 수 있는 양 : 같은 크기의 컵 ---------- */
  NV.cups = function (items, opts) {
    opts = opts || {};
    var n = items.length, cw = 62, gap = 18, pad = 12, top = 22, ch = 92;
    var W = pad * 2 + n * cw + (n - 1) * gap, H = top + ch + 40;
    var s = rec(1, 1, W - 2, H - 2, 16, '#FFFDF7', 'ln');
    items.forEach(function (it, i) {
      var x = pad + i * (cw + gap) + cw / 2, y0 = top + 4, y1 = y0 + ch;
      // 컵 몸통
      s += '<path d="M' + (x - 26) + ' ' + y0 + ' L' + (x - 20) + ' ' + y1 + ' L' + (x + 20) + ' ' + y1 + ' L' + (x + 26) + ' ' + y0 + ' Z" fill="#FFFFFF" class="ln"/>';
      var lv = Math.max(0, Math.min(1, Number(it.level)));
      if (lv > 0) {
        var wy = y1 - (y1 - (y0 + 6)) * lv;
        var halfTop = 26 - (26 - 20) * ((wy - y0) / (y1 - y0));
        s += '<path d="M' + (x - halfTop + 1.5) + ' ' + wy.toFixed(1) + ' L' + (x - 20) + ' ' + (y1 - 1) + ' L' + (x + 20) + ' ' + (y1 - 1) + ' L' + (x + halfTop - 1.5) + ' ' + wy.toFixed(1) + ' Z" fill="' + (it.color || '#6FC3F7') + '" class="ln"/>';
      }
      s += '<path d="M' + (x - 26) + ' ' + y0 + ' L' + (x - 20) + ' ' + y1 + ' L' + (x + 20) + ' ' + y1 + ' L' + (x + 26) + ' ' + y0 + ' Z" fill="none" class="ln"/>';
      s += ell(x, y0, 26, 6, '#F2F5F9', 'ln');
      if (it.label) s += nvTxt(x, y1 + 26, 22, '#2B2622', it.label);
    });
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="cups" data-vals="' + items.map(function (it) { return it.level; }).join(',') + '" data-labels="' + items.map(function (it) { return it.label; }).join(',') + '" role="img" aria-label="컵에 담긴 물의 양 비교">' + s + '</svg>', W);
  };

  /* ---------- 담을 수 있는 양 : 그릇의 크기(컵 단위 눈금) ---------- */
  NV.vessels = function (items, opts) {
    opts = opts || {};
    var U = 26, base = 150, pad = 14;
    var gap = 16, cellW = 104;
    var W = pad * 2 + items.length * cellW + (items.length - 1) * gap, H = base + 46;
    var s = rec(1, 1, W - 2, H - 2, 16, '#FFFDF7', 'ln');
    items.forEach(function (it, i) {
      var cx = pad + i * (cellW + gap) + 40;
      var cap = Number(it.cap), h = cap * U;
      var top = base - h;
      var shape = it.shape || 'jug';
      var fill = it.fill === undefined ? 1 : it.fill;
      if (shape === 'bottle') {
        s += '<path d="M' + (cx - 12) + ' ' + (top - 14) + ' H' + (cx + 12) + ' V' + (top + 6) + ' Q' + (cx + 28) + ' ' + (top + 16) + ' ' + (cx + 28) + ' ' + (top + 34) + ' V' + base + ' H' + (cx - 28) + ' V' + (top + 34) + ' Q' + (cx - 28) + ' ' + (top + 16) + ' ' + (cx - 12) + ' ' + (top + 6) + ' Z" fill="#FFFFFF" class="ln"/>';
      } else if (shape === 'bowl') {
        s += '<path d="M' + (cx - 44) + ' ' + top + ' Q' + (cx - 42) + ' ' + base + ' ' + cx + ' ' + base + ' Q' + (cx + 42) + ' ' + base + ' ' + (cx + 44) + ' ' + top + ' Z" fill="#FFFFFF" class="ln"/>';
        s += ell(cx, top, 44, 8, '#F2F5F9', 'ln');
      } else {
        s += '<path d="M' + (cx - 34) + ' ' + top + ' V' + base + ' H' + (cx + 34) + ' V' + top + '" fill="#FFFFFF" class="ln"/>';
        s += '<path d="M' + (cx + 34) + ' ' + (top + 12) + ' q22 8 0 18" fill="none" stroke="#2B2622" stroke-width="2.6" stroke-linecap="round"/>';
        s += ell(cx, top, 34, 7, '#F2F5F9', 'ln');
      }
      // 눈금 (1컵씩)
      for (var k = 1; k <= cap; k++) {
        var ty = base - k * U;
        s += lin(cx + 30, ty, cx + 46, ty, '#8A6A48', 2);
        s += nvTxt(cx + 61, ty + 6, 15, '#6B6156', k + '컵');
      }
      if (it.label) s += nvTxt(cx, base + 28, 22, '#2B2622', it.label);
    });
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="vessels" data-caps="' + items.map(function (it) { return it.cap; }).join(',') + '" data-labels="' + items.map(function (it) { return it.label; }).join(',') + '" role="img" aria-label="그릇에 담을 수 있는 양 비교">' + s + '</svg>', W);
  };

  /* ---------- 10개씩 묶은 다발 + 낱개 (10의 자리 · 1의 자리) ---------- */
  NV.tenSticks = function (tens, ones, opts) {
    opts = opts || {};
    var bw = 52, bh = 96, gap = 12, pad = 14, ogap = 8;
    var W = pad * 2 + Math.max(1, tens) * (bw + gap) - gap + (ones > 0 ? 16 + ones * ogap + 8 : 0) + 10;
    if (tens === 0) W = pad * 2 + (ones || 1) * ogap + 16;
    var H = pad * 2 + bh + 22;
    var s = rec(1, 1, W - 2, H - 2, 16, '#FFF7E6', 'ln');
    var x = pad + 4;
    // 다발 그리기: 막대 10개를 묶음
    for (var t = 0; t < tens; t++) {
      var bx = x + t * (bw + gap);
      for (var k = 0; k < 10; k++) {
        s += lin(bx + 5 + k * 4.4, pad + 8, bx + 5 + k * 4.4, pad + 8 + bh - 16, k % 2 ? '#F2A33A' : '#FFB84D', 3);
      }
      s += rec(bx - 2, pad + 8 + bh / 2 - 9, bw, 16, 5, '#E2574C', 'ln');
      s += lin(bx, pad + 8, bx + bw, pad + 8, '#8A6A48', 2);
    }
    if (tens > 0) x += tens * (bw + gap) + 6;
    // 낱개 막대
    for (var o = 0; o < ones; o++) {
      s += lin(x + o * ogap + 4, pad + 40, x + o * ogap + 4, pad + 8 + bh - 16, '#5BB8F5', 4);
    }
    if (opts.labels !== false) {
      if (tens > 0) s += nvTxt(pad + 4 + (tens * (bw + gap) - gap) / 2, H - 12, 15, '#B5540B', tens + '묶음 = ' + (tens * 10));
      if (ones > 0) s += nvTxt(W - pad - 14, H - 12, 15, '#1B5E92', ones + '개');
    }
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="tensticks" data-tens="' + tens + '" data-ones="' + ones + '" role="img" aria-label="10개씩 ' + tens + '묶음과 낱개 ' + ones + '개">' + s + '</svg>', W);
  };

  /* ---------- 10프레임(두 줄 다섯 칸) ---------- */
  NV.tenFrames = function (tens, ones, opts) {
    opts = opts || {};
    var cell = 30, fw = cell * 5, fh = cell * 2, gap = 18, pad = 14;
    var frames = tens + (ones > 0 ? 1 : 0);
    if (frames === 0) frames = 1;
    var W = pad * 2 + frames * fw + (frames - 1) * gap, H = pad * 2 + fh + 18;
    var s = rec(1, 1, W - 2, H - 2, 16, '#FFFDF7', 'ln');
    for (var f = 0; f < frames; f++) {
      var fx = pad + f * (fw + gap), fy = pad;
      var filled = f < tens ? 10 : ones;
      for (var i = 0; i < 10; i++) {
        var r = Math.floor(i / 5), c = i % 5;
        var cx = fx + c * cell + cell / 2, cy = fy + r * cell + cell / 2;
        s += rec(fx + c * cell, fy + r * cell, cell, cell, 4, '#FFF7E6', 'ln');
        if (i < filled) s += cir(cx, cy, 10, f < tens ? '#E8503F' : '#5BB8F5', 'ln');
      }
    }
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="tenframes" data-tens="' + tens + '" data-ones="' + ones + '" role="img" aria-label="10프레임 ' + tens + '판과 낱개 ' + ones + '개">' + s + '</svg>', W);
  };

  /* ---------- 계란판 (10칸) ---------- */
  NV.eggCarton = function (n, opts) {
    opts = opts || {};
    var cell = 40, pad = 14, W = pad * 2 + 5 * cell, H = pad * 2 + 2 * cell + 4;
    var s = rec(1, 1, W - 2, H - 2, 14, '#E9E1D2', 'ln');
    for (var i = 0; i < 10; i++) {
      var r = Math.floor(i / 5), c = i % 5;
      var cx = pad + c * cell + cell / 2, cy = pad + r * cell + cell / 2;
      s += ell(cx, cy, 15, 15, i < n ? '#FFF6E2' : '#D5CBB8', 'ln');
      if (i < n) s += '<ellipse cx="' + (cx - 5) + '" cy="' + (cy - 5) + '" rx="4" ry="3" fill="#FFFFFF" opacity="0.8"/>';
    }
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="eggcarton" data-n="' + n + '" role="img" aria-label="계란판에 든 달걀 ' + n + '개">' + s + '</svg>', W, 'nv-mid');
  };

  /* ---------- 1~50 수 배열표 (10칸씩) ---------- */
  NV.chart50 = function (cfg) {
    cfg = cfg || {};
    var from = cfg.from || 1, to = cfg.to || 50, cols = cfg.cols || 10;
    var nums = [];
    for (var v = from; v <= to; v++) nums.push(v);
    var rows = Math.ceil(nums.length / cols);
    var cw = cols === 10 ? 32 : 36, chh = 30, pad = 8;
    var W = pad * 2 + cols * cw, H = pad * 2 + rows * chh;
    var missing = cfg.missing || [], hi = cfg.highlight || [];
    var s = rec(1, 1, W - 2, H - 2, 12, '#FFFDF7', 'ln');
    nums.forEach(function (v, i) {
      var r = Math.floor(i / cols), c = i % cols;
      var x = pad + c * cw, y = pad + r * chh;
      var miss = missing.indexOf(v) >= 0, h = hi.indexOf(v) >= 0;
      var fill = miss ? '#FFF0DC' : h ? '#FFE7A8' : '#FFFDF7';
      s += rec(x, y, cw, chh, 4, fill, 'ln');
      if (miss) s += '<rect x="' + (x + 3) + '" y="' + (y + 3) + '" width="' + (cw - 6) + '" height="' + (chh - 6) + '" rx="3" fill="none" stroke="#EFBE86" stroke-width="1.8" stroke-dasharray="3 3"/>';
      s += nvTxt(x + cw / 2, y + 21, 16, miss ? '#B5540B' : '#2B2622', miss ? '?' : String(v));
    });
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="chart" data-from="' + from + '" data-to="' + to + '" data-missing="' + missing.join(',') + '" role="img" aria-label="' + from + '부터 ' + to + '까지 수 배열표">' + s + '</svg>', W, 'nv-mid');
  };

  /* ---------- 두 자리 수 숫자 카드 (십의 자리 · 일의 자리) ---------- */
  NV.twoDigit = function (tens, ones, opts) {
    opts = opts || {};
    var w = 70, h = 86, gap = 10, pad = 8;
    var W = pad * 2 + w * 2 + gap, H = h + 54;
    var s = '';
    var hideT = opts.hideTens || tens === null || tens === undefined;
    var hideO = opts.hideOnes || ones === null || ones === undefined;
    s += rec(pad, 24, w, h, 12, hideT ? '#FFF0DC' : '#DCEBFA', 'ln');
    s += rec(pad + w + gap, 24, w, h, 12, hideO ? '#FFF0DC' : '#FFE9CC', 'ln');
    s += nvTxt(pad + w / 2, 19, 15, '#1B5E92', '십의 자리');
    s += nvTxt(pad + w + gap + w / 2, 19, 15, '#B5540B', '일의 자리');
    s += nvTxt(pad + w / 2, 80, 40, hideT ? '#B5540B' : '#2B2622', hideT ? '?' : String(tens));
    s += nvTxt(pad + w + gap + w / 2, 80, 40, hideO ? '#B5540B' : '#2B2622', hideO ? '?' : String(ones));
    return nvWrap('<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" data-nv="twodigit" data-tens="' + (hideT ? '' : tens) + '" data-ones="' + (hideO ? '' : ones) + '" role="img" aria-label="두 자리 숫자 카드">' + s + '</svg>', W, 'nv-mid');
  };

  /* ---------- 자릿값 표 (개념 설명용 HTML) ---------- */
  NV.placeTable = function (tens, ones) {
    return '<div class="table-wrap"><table class="flat-table"><thead><tr><th>십의 자리</th><th>일의 자리</th></tr></thead><tbody><tr>' +
      '<td><b>' + tens + '</b><span>' + tens + '묶음 → ' + (tens * 10) + '</span></td>' +
      '<td><b>' + ones + '</b><span>낱개 ' + ones + '개</span></td></tr>' +
      '<tr><td colspan="2"><b>' + (tens * 10 + ones) + '</b><span>' + tens + '십 ' + ones + ' → ' + (tens * 10 + ones) + '</span></td></tr>' +
      '</tbody></table></div>';
  };

  NV.glyph = nvGlyph;
  NV.itemName = function (id) { return (NV_ITEM[id] || {}).name || ''; };
  NV.wrap = nvWrap;
  NV.txt = nvTxt;
  NV.countSvg = function (item, n, opts) { opts = opts || {}; opts.raw = true; return NV.count(item, n, opts); };


  global.MS_ART = {
    ITEMS: ITEMS,
    WORKS: WORKS,
    art: art,
    artOf: artOf,
    shape: shapeSvg,
    shapeInner: shapeInner,
    itemInner: itemInner,
    work: workSvg,
    workCounts: workCounts,
    workName: function (id) { return WORKS[id].name; },
    scene: sceneSvg,
    peek: peekSvg,
    holePeek: holePeekSvg,
    maze: mazeSvg,
    bigShape: bigShape,
    NV: NV
  };
})(typeof window !== 'undefined' ? window : globalThis);
