/* =====================================================================
   수학 놀이터 — 초1-2 (2022 개정) 전용 인라인 SVG 일러스트 모음
   · 10개씩 묶음/낱개, 1~100 수 배열표, 0~100 수직선, 아날로그 시계(각도 정밀),
     도형 그림 장면, 입체 본뜨기, 반복 패턴, 수 배열표, 세로셈, 10 만들기 아치,
     받아올림·받아내림 가르기/빼기 도식, 짝짓기(짝수·홀수)
   · 외부 요청 0건 · 모든 그림 자체 제작 · window.MS_G12_ART 로 노출
   ===================================================================== */
(function (global) {
  'use strict';
  var A = global.MS_ART || {};
  var NV = A.NV || {};
  var FONT = 'Jua, Pretendard, sans-serif';
  var INK = '#2B2622', PAPER = '#FFFDF7', PAPER2 = '#FFF7E6', LINEC = '#E6D6B8', LINE2 = '#D6C09A';
  var ORANGE = '#B5540B', TEAL = '#0E7A71', NAVY = '#2A3F73', GREEN = '#44761D';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function T(x, y, size, fill, text, anchor, extra) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" font-family="' + FONT + '" font-size="' + size + '" fill="' + (fill || INK) + '"' + (extra || '') + '>' + text + '</text>';
  }
  function R(x, y, w, h, rx, fill, cls) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="' + fill + '"' + (cls === null ? '' : ' class="' + (cls || 'ln') + '"') + '/>';
  }
  function C(cx, cy, r, fill, cls) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '"' + (cls === null ? '' : ' class="' + (cls || 'ln') + '"') + '/>';
  }
  function P(pts, fill, cls) {
    return '<polygon points="' + pts + '" fill="' + fill + '"' + (cls === null ? '' : ' class="' + (cls || 'ln') + '"') + '/>';
  }
  function L(x1, y1, x2, y2, stroke, w, extra) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linecap="round"' + (extra ? ' ' + extra : '') + '/>';
  }
  function PATH(d, fill, cls, extra) {
    return '<path d="' + d + '" fill="' + fill + '"' + (cls === null ? '' : ' class="' + (cls || 'ln') + '"') + (extra ? ' ' + extra : '') + '/>';
  }
  function box(inner, W, H, aria, opts) {
    opts = opts || {};
    var w = Math.min(W, 430);
    return '<div class="visual-scene nv-box' + (opts.cls ? ' ' + opts.cls : '') + '" style="max-width:' + w + 'px">' +
      '<svg class="art nv-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(aria || '그림') + '"' + (opts.attrs ? ' ' + opts.attrs : '') + '>' + inner + '</svg></div>';
  }
  function eqCellHtml(s) { return '<span class="eq-cell">' + esc(s) + '</span>'; }

  /* =====================================================================
     1) 10개씩 묶음 + 낱개 (0~100)
     ===================================================================== */
  function tens(t, o, opts) {
    opts = opts || {};
    t = Math.max(0, Math.min(10, Number(t) || 0));
    o = Math.max(0, Math.min(9, Number(o) || 0));
    var bw = 34, bh = 70, bgap = 7, rowGap = 8, pad = 12;
    var perRow = t > 5 ? 5 : Math.max(t, 1);
    var rows = t > 0 ? Math.ceil(t / perRow) : 0;
    var bundlesW = t > 0 ? perRow * (bw + bgap) - bgap : 0;
    var stickGap = 8, stickW = o > 0 ? o * stickGap - (stickGap - 5) : 0;
    var gap2 = (t > 0 && o > 0) ? 16 : 0;
    var innerW = bundlesW + gap2 + stickW;
    var W = pad * 2 + innerW;
    var H = pad * 2 + (rows > 0 ? rows * (bh + rowGap) - rowGap : bh) + 20;
    var s = R(1, 1, W - 2, H - 2, 16, PAPER2, 'ln');
    var baseY = pad + (rows > 0 ? rows * (bh + rowGap) - rowGap : bh);
    if (t > 0) {
      for (var k = 0; k < t; k++) {
        var bx = pad + (k % perRow) * (bw + bgap);
        var by = pad + Math.floor(k / perRow) * (bh + rowGap);
        for (var i = 0; i < 10; i++) {
          s += L((bx + 4 + i * 3).toFixed(1), by + 4, (bx + 4 + i * 3).toFixed(1), by + bh - 4, i % 2 ? '#F2A33A' : '#FFB84D', 2.2);
        }
        s += R(bx - 2, by + bh / 2 - 7, bw + 4, 14, 5, '#E2574C', 'ln');
      }
      if (opts.labels === true) s += T(pad + bundlesW / 2, H - 7, 12.5, ORANGE, '10개씩 ' + t + '묶음 = ' + (t * 10));
    }
    if (o > 0) {
      var sx = pad + bundlesW + gap2;
      for (var j = 0; j < o; j++) {
        var lx = sx + j * stickGap + 3;
        s += L(lx, baseY - bh + 12, lx, baseY - 2, '#5BB8F5', 4.6);
      }
      if (opts.labels === true) s += T(sx + stickW / 2, H - 7, 12.5, '#1B5E92', '낱개 ' + o + '개');
    }
    return box(s, W, H, (t ? '10개씩 ' + t + '묶음 ' : '') + (o ? '낱개 ' + o + '개' : ''), { attrs: 'data-g12="tens" data-tens="' + t + '" data-ones="' + o + '"' });
  }

  /* =====================================================================
     2) 1~100 수 배열표 (10칸씩)
     ===================================================================== */
  function chart100(cfg) {
    cfg = cfg || {};
    var missing = cfg.missing || [], hi = cfg.highlight || [];
    var cw = 27, chh = 25, pad = 7, cols = 10;
    var W = pad * 2 + cols * cw, H = pad * 2 + 10 * chh;
    var s = R(1, 1, W - 2, H - 2, 12, PAPER, 'ln');
    for (var v = 1; v <= 100; v++) {
      var i = v - 1, r = Math.floor(i / cols), c = i % cols;
      var x = pad + c * cw, y = pad + r * chh;
      var miss = missing.indexOf(v) >= 0, h = hi.indexOf(v) >= 0;
      s += R(x, y, cw, chh, 3, miss ? '#FFF0DC' : h ? '#FFE7A8' : '#FFFDF7', 'ln');
      s += '<rect data-n="' + v + '" data-miss="' + (miss ? 1 : 0) + '" x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + (cw - 4) + '" height="' + (chh - 4) + '" rx="2" fill="none" stroke="' + (miss ? '#EFBE86' : 'none') + '" stroke-width="1.6"' + (miss ? ' stroke-dasharray="3 3"' : '') + '/>';
      s += T(x + cw / 2, y + 17.5, 12.5, miss ? ORANGE : INK, miss ? '?' : String(v));
    }
    return box(s, W, H, '1부터 100까지의 수 배열표', { cls: 'nv-mid', attrs: 'data-g12="chart100" data-missing="' + missing.join(',') + '"' });
  }

  /* =====================================================================
     3) 수직선 (0~100 · 라벨 간격 지정)
     ===================================================================== */
  function numLine(cfg) {
    cfg = cfg || {};
    var min = cfg.min === undefined ? 0 : cfg.min, max = cfg.max === undefined ? 100 : cfg.max;
    var step = cfg.step || 1, labelStep = cfg.labelStep || step;
    var hops = cfg.hops || [], marks = cfg.marks || [], hide = cfg.hide || [];
    var W = cfg.W || 420;
    var H = hops.length ? 136 : 94;
    var x0 = 24, x1 = W - 24, y = hops.length ? 96 : 58;
    var dx = (x1 - x0) / (max - min);
    function X(v) { return x0 + (v - min) * dx; }
    var s = L(x0, y, x1, y, INK, 2.8);
    for (var v = min; v <= max; v += step) {
      var x = X(v);
      var major = ((v - min) % labelStep === 0);
      s += L(x, y - (major ? 7 : 4), x, y + (major ? 7 : 4), INK, major ? 2.4 : 1.5);
      if (major) {
        var hid = hide.indexOf(v) >= 0;
        s += T(x, y + 26, dx * labelStep >= 30 ? 15 : 12.5, hid ? ORANGE : INK, hid ? '?' : String(v));
      }
    }
    marks.forEach(function (m) {
      var mx = X(m.v);
      s += C(mx, y, 8, m.fill || TEAL, null);
      if (m.label) s += T(mx, y - 18, 15, m.fill || TEAL, m.label);
    });
    hops.forEach(function (h) {
      var xa = X(h.a), xb = X(h.b), mx = (xa + xb) / 2;
      var col = h.color || ORANGE;
      var lift = Math.min(70, 34 + Math.abs(xb - xa) * 0.25);
      var d = 'M' + xa.toFixed(1) + ' ' + (y - 12) + ' Q' + mx.toFixed(1) + ' ' + (y - 12 - lift) + ' ' + xb.toFixed(1) + ' ' + (y - 12);
      s += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="3.4" stroke-linecap="round"/>';
      var dir = xb >= xa ? 1 : -1;
      s += P(xb.toFixed(1) + ',' + (y - 12) + ' ' + (xb - dir * 11).toFixed(1) + ',' + (y - 19) + ' ' + (xb - dir * 11).toFixed(1) + ',' + (y - 5), col, null);
      if (h.label) s += T(mx, y - 22 - lift * 0.72, 17, col, h.label);
    });
    return box(s, W, H, cfg.aria || '수직선', { attrs: 'data-g12="numline" data-min="' + min + '" data-max="' + max + '"' });
  }

  /* =====================================================================
     4) 아날로그 시계 (정밀 각도)
        · 긴바늘(분침) = 분 × 6°
        · 짧은바늘(시침) = (시 % 12) × 30° + 분 × 0.5°  → 30분이면 두 숫자 한가운데
     ===================================================================== */
  function clock(h, m, opts) {
    opts = opts || {};
    h = Number(h); m = Number(m) || 0;
    var Rr = 96, cx = 116, cy = 116, W = 232, H = 232;
    var angH = (h % 12) * 30 + m * 0.5;
    var angM = m * 6;
    function pt(deg, len) {
      var rad = deg * Math.PI / 180;
      return [cx + len * Math.sin(rad), cy - len * Math.cos(rad)];
    }
    var s = '';
    s += C(cx, cy, Rr, '#FFFDF7', 'ln');
    s += C(cx, cy, Rr - 6, 'none', null) || '';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (Rr - 6) + '" fill="none" stroke="' + LINE2 + '" stroke-width="1.5"/>';
    /* 60분 눈금 (5분마다 굵게) */
    for (var t = 0; t < 60; t++) {
      var a = t * 6, p1 = pt(a, Rr - 3), p2 = pt(a, t % 5 === 0 ? Rr - 13 : Rr - 8);
      s += L(p1[0].toFixed(1), p1[1].toFixed(1), p2[0].toFixed(1), p2[1].toFixed(1), t % 5 === 0 ? INK : '#A99A85', t % 5 === 0 ? 2.6 : 1.4);
    }
    /* 숫자 1~12 */
    for (var n = 1; n <= 12; n++) {
      var np = pt(n * 30, Rr - 26);
      s += T(np[0].toFixed(1), (np[1] + 6.5).toFixed(1), 17, n === 12 ? ORANGE : INK, String(n), null, ' font-weight="700"');
    }
    /* 긴바늘(분침) — 먼저 그려 짧은바늘 아래에 깔리게 */
    var mp = pt(angM, Rr - 32);
    s += '<line class="cl-min" data-hand="minute" data-angle="' + angM.toFixed(2) + '" x1="' + cx + '" y1="' + cy + '" x2="' + mp[0].toFixed(2) + '" y2="' + mp[1].toFixed(2) + '" stroke="' + INK + '" stroke-width="4.6" stroke-linecap="round"/>';
    /* 짧은바늘(시침) */
    var hp = pt(angH, 44);
    s += '<line class="cl-hour" data-hand="hour" data-angle="' + angH.toFixed(2) + '" x1="' + cx + '" y1="' + cy + '" x2="' + hp[0].toFixed(2) + '" y2="' + hp[1].toFixed(2) + '" stroke="' + ORANGE + '" stroke-width="8" stroke-linecap="round"/>';
    s += C(cx, cy, 7, INK, null) + C(cx, cy, 3, '#FFFDF7', null);
    var say = h + '시' + (m ? (m === 30 ? ' 30분' : ' ' + m + '분') : '');
    return box(s, W, H, say + '을 나타낸 시계', { cls: 'nv-mid', attrs: 'data-g12="clock" data-h="' + h + '" data-m="' + m + '" data-hour-deg="' + angH.toFixed(2) + '" data-min-deg="' + angM.toFixed(2) + '"' });
  }

  /* =====================================================================
     5) 도형 그림 장면 — 네모(rect)·세모(tri)·동그라미(circle) 를 자동 집계
     ===================================================================== */
  function sceneBuilder() {
    var parts = [], counts = { rect: 0, tri: 0, circle: 0 };
    var api = {
      rect: function (x, y, w, h, fill, rx) {
        counts.rect++;
        parts.push('<rect data-shape="rect" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx === undefined ? 3 : rx) + '" fill="' + fill + '" class="ln"/>');
        return api;
      },
      tri: function (pts, fill) {
        counts.tri++;
        parts.push('<polygon data-shape="tri" points="' + pts + '" fill="' + fill + '" class="ln"/>');
        return api;
      },
      circle: function (cx, cy, r, fill) {
        counts.circle++;
        parts.push('<circle data-shape="circle" cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '" class="ln"/>');
        return api;
      },
      line: function (x1, y1, x2, y2, col, w) { parts.push(L(x1, y1, x2, y2, col || INK, w || 3)); return api; },
      out: function () { return { inner: parts.join(''), counts: { rect: counts.rect, tri: counts.tri, circle: counts.circle } }; }
    };
    return api;
  }
  var SCENE_DEF = {
    house: { W: 270, H: 210, aria: '해가 뜬 집 그림', fn: function (b) {
      b.circle(236, 38, 17, '#FFD34D');                 /* 해 */
      b.tri('56,96 214,96 135,30', '#F08A5D');          /* 지붕 */
      b.rect(76, 96, 118, 100, '#FFE3A8');              /* 몸체 */
      b.rect(122, 146, 30, 50, '#B5540B');              /* 문 */
      b.rect(90, 112, 28, 28, '#BFE3FF');               /* 창 1 */
      b.rect(158, 112, 28, 28, '#BFE3FF');              /* 창 2 */
    } },
    robot: { W: 270, H: 214, aria: '로봇 그림', fn: function (b) {
      b.tri('102,42 178,42 140,12', '#F08A5D');         /* 모자(세모) */
      b.rect(102, 42, 76, 50, '#D6EEFA');               /* 머리 */
      b.circle(124, 64, 7, '#2B2622');                  /* 눈 */
      b.circle(156, 64, 7, '#2B2622');                  /* 눈 */
      b.rect(128, 76, 24, 8, '#B5540B');                /* 입 */
      b.rect(94, 100, 92, 64, '#FFE3A8');               /* 몸통 */
      b.circle(140, 122, 8, '#FF8A8A');                 /* 단추 */
      b.circle(140, 146, 8, '#FFD34D');                 /* 단추 */
      b.rect(70, 106, 18, 44, '#B5E0FB');               /* 팔 */
      b.rect(192, 106, 18, 44, '#B5E0FB');              /* 팔 */
      b.rect(110, 170, 18, 32, '#B5E0FB');              /* 다리 */
      b.rect(152, 170, 18, 32, '#B5E0FB');              /* 다리 */
    } },
    train: { W: 270, H: 200, aria: '기차 그림', fn: function (b) {
      b.circle(62, 34, 9, '#D9E2EC');                   /* 연기 */
      b.circle(84, 24, 11, '#D9E2EC');                  /* 연기 */
      b.rect(38, 86, 96, 54, '#F08A5D');                /* 엔진 몸통 */
      b.rect(52, 58, 18, 28, '#8A6A48');                /* 굴뚝 */
      b.rect(134, 66, 62, 74, '#FFD34D');               /* 객차/운전실 */
      b.rect(150, 80, 30, 26, '#BFE3FF');               /* 창 */
      b.tri('198,66 222,66 222,94', '#0E7A71');         /* 깃발(세모) */
      b.circle(68, 152, 15, '#2B2622');                 /* 바퀴 */
      b.circle(118, 152, 15, '#2B2622');                /* 바퀴 */
      b.circle(170, 152, 15, '#2B2622');                /* 바퀴 */
      b.line(20, 172, 250, 172, '#8A6A48', 4);
    } },
    fish: { W: 270, H: 206, aria: '물고기 그림', fn: function (b) {
      b.rect(24, 180, 222, 10, '#D9C3A0');              /* 바닥 */
      b.rect(42, 122, 10, 58, '#5DAE5A');               /* 수초 */
      b.circle(106, 112, 44, '#FFD34D');                /* 몸통 */
      b.tri('148,112 200,80 200,144', '#F08A5D');       /* 꼬리 */
      b.tri('92,72 126,72 108,42', '#F08A5D');          /* 등지느러미 */
      b.circle(88, 102, 8, '#2B2622');                  /* 눈 */
      b.circle(192, 52, 10, '#BFE3FF');                 /* 방울 */
      b.circle(214, 30, 7, '#BFE3FF');                  /* 방울 */
    } },
    flower: { W: 270, H: 222, aria: '꽃 그림', fn: function (b) {
      b.rect(132, 104, 9, 76, '#5DAE5A');               /* 줄기 */
      b.tri('132,148 92,128 132,124', '#7BD389');       /* 잎 */
      b.tri('141,162 182,142 141,138', '#7BD389');      /* 잎 */
      b.circle(136.5, 40, 18, '#FF8FA8');
      b.circle(161, 58, 18, '#FF8FA8');
      b.circle(151.5, 87, 18, '#FF8FA8');
      b.circle(121.5, 87, 18, '#FF8FA8');
      b.circle(112, 58, 18, '#FF8FA8');
      b.circle(136.5, 66, 14, '#FFD34D');               /* 꽃 가운데 */
      b.rect(104, 180, 74, 12, '#B5540B');              /* 화분 윗부분 */
      b.rect(112, 192, 58, 26, '#F08A5D');              /* 화분 */
    } },
    rocket: { W: 270, H: 222, aria: '로켓 그림', fn: function (b) {
      b.circle(52, 52, 6, '#FFD34D');                   /* 별 */
      b.circle(222, 70, 6, '#FFD34D');                  /* 별 */
      b.circle(212, 156, 5, '#FFD34D');                 /* 별 */
      b.circle(140, 104, 16, '#BFE3FF');                /* 창문 */
      b.rect(114, 68, 52, 114, '#FFF7E6');              /* 몸통 */
      b.tri('114,68 166,68 140,22', '#FF8A8A');         /* 코 */
      b.tri('114,138 84,182 114,182', '#5BB8F5');       /* 날개 */
      b.tri('166,138 196,182 166,182', '#5BB8F5');      /* 날개 */
      b.tri('124,182 156,182 140,216', '#FFD34D');      /* 불꽃 */
    } }
  };
  var SCENES = {};
  function scene(name) {
    if (SCENES[name]) return SCENES[name];
    var def = SCENE_DEF[name];
    if (!def) return null;
    var b = sceneBuilder();
    def.fn(b);
    var o = b.out();
    var html = box(o.inner, def.W, def.H, def.aria, { cls: 'nv-mid', attrs: 'data-g12="scene" data-scene="' + name + '"' });
    SCENES[name] = { html: html, counts: o.counts, W: def.W, H: def.H };
    return SCENES[name];
  }
  function sceneNames() { return Object.keys(SCENE_DEF); }
  function sceneCounts(name) { var sc = scene(name); return sc ? sc.counts : null; }

  /* 흩어 놓은 도형 (개수 세기 · 모양 찾기) */
  function shapeScatter(items, opts) {
    opts = opts || {};
    var per = opts.per || 5, cellW = 44, cellH = 42, gap = 6, pad = 10;
    var n = items.length, rows = Math.ceil(n / per);
    var cols = Math.min(per, n);
    var W = pad * 2 + cols * cellW + (cols - 1) * gap;
    var H = pad * 2 + rows * cellH + (rows - 1) * gap;
    var s = R(1, 1, W - 2, H - 2, 14, PAPER, 'ln');
    var counts = { rect: 0, tri: 0, circle: 0 };
    items.forEach(function (it, i) {
      var r = Math.floor(i / per), c = i % per;
      var x = pad + c * (cellW + gap), y = pad + r * (cellH + gap);
      var cx = x + cellW / 2, cy = y + cellH / 2;
      var col = it.c || ['#FF8A8A', '#5BB8F5', '#7BD389', '#FFD34D', '#C69BF0'][i % 5];
      counts[it.s]++;
      if (it.s === 'rect') s += '<rect data-shape="rect" data-color="' + col + '" x="' + (cx - 15) + '" y="' + (cy - 13) + '" width="30" height="26" rx="3" fill="' + col + '" class="ln"/>';
      else if (it.s === 'tri') s += '<polygon data-shape="tri" data-color="' + col + '" points="' + cx + ',' + (cy - 16) + ' ' + (cx + 17) + ',' + (cy + 14) + ' ' + (cx - 17) + ',' + (cy + 14) + '" fill="' + col + '" class="ln"/>';
      else s += '<circle data-shape="circle" data-color="' + col + '" cx="' + cx + '" cy="' + cy + '" r="15" fill="' + col + '" class="ln"/>';
    });
    return { html: box(s, W, H, opts.aria || '여러 가지 도형', { cls: 'nv-mid', attrs: 'data-g12="scatter"' + (opts.attr ? ' ' + opts.attr : '') }), counts: counts };
  }

  /* 평면 도형 한 개 (인라인 SVG 조각) */
  function flatShape(kind, fill, size, cls) {
    size = size || 44; fill = fill || '#FFD27A';
    var v = 48;
    if (kind === 'rect') return '<svg class="art' + (cls ? ' ' + cls : '') + '" style="width:' + size + 'px;height:' + size + 'px" viewBox="0 0 48 48" role="img" aria-label="네모"><rect data-shape="rect" x="7" y="9" width="34" height="30" rx="3" fill="' + fill + '" class="ln"/></svg>';
    if (kind === 'tri') return '<svg class="art' + (cls ? ' ' + cls : '') + '" style="width:' + size + 'px;height:' + size + 'px" viewBox="0 0 48 48" role="img" aria-label="세모"><polygon data-shape="tri" points="24,6 44,42 4,42" fill="' + fill + '" class="ln"/></svg>';
    return '<svg class="art' + (cls ? ' ' + cls : '') + '" style="width:' + size + 'px;height:' + size + 'px" viewBox="0 0 48 48" role="img" aria-label="동그라미"><circle data-shape="circle" cx="24" cy="24" r="18" fill="' + fill + '" class="ln"/></svg>';
  }

  /* 입체 모양을 종이에 본뜬 모습 (상자→네모, 원기둥→동그라미, 공→동그라미) */
  function trace(kind, opts) {
    opts = opts || {};
    var hideOut = opts.hideOut === true;
    var out = kind === 'box' ? 'rect' : 'circle';
    /* 왼쪽: 입체 모양, 화살표, 오른쪽: 본뜬 평면 도형 (문제 그림에서는 hideOut 으로 결과를 '?' 로 가려요) */
    var s = R(1, 1, 252, 150, 16, PAPER, 'ln');
    if (kind === 'box') {
      s += P('62,34 110,62 62,90 14,62', '#FFD27A', 'ln');
      s += P('14,62 62,90 62,128 14,100', '#E8912A', 'ln');
      s += P('62,90 110,62 110,100 62,128', '#F4A940', 'ln');
      s += T(62, 145, 13, ORANGE, '상자 모양');
    } else if (kind === 'cyl') {
      s += '<path d="M18 34 L18 104 A30 11 0 0 0 78 104 L78 34 Z" fill="#5FB6EF" class="ln"/>';
      s += '<ellipse cx="48" cy="34" rx="30" ry="11" fill="#B5E0FB" class="ln"/>';
      s += T(48, 145, 13, TEAL, '원기둥 모양');
    } else {
      s += C(48, 74, 36, '#FF8A8A', 'ln');
      s += '<path d="M22 62 C30 48 48 44 62 50" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.7"/>';
      s += T(48, 145, 13, ORANGE, '공 모양');
    }
    s += '<path d="M124 74 H166" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/>';
    s += P('176,74 162,66 162,82', INK, null);
    if (hideOut) {
      s += '<rect data-out-blank="' + out + '" x="186" y="52" width="50" height="46" rx="8" fill="#FFF0DC" stroke="#EFBE86" stroke-width="2.4" stroke-dasharray="5 4"/>';
      s += T(211, 83, 26, ORANGE, '?');
    } else if (out === 'rect') s += '<rect data-out="rect" x="186" y="52" width="50" height="44" rx="3" fill="#FFF7E6" stroke="' + INK + '" stroke-width="2.8"/>';
    else s += '<circle data-out="circle" cx="211" cy="74" r="25" fill="#FFF7E6" stroke="' + INK + '" stroke-width="2.8"/>';
    var names = { box: '상자 모양', cyl: '원기둥 모양', ball: '공 모양' };
    return box(s, 252, 152, names[kind] + '을 본뜬 모양', { cls: 'nv-mid', attrs: 'data-g12="trace" data-solid="' + kind + '" data-out="' + out + '"' });
  }

  /* =====================================================================
     6) 반복 패턴 띠
        cell = null(빈칸) 또는 { s: 'circle'|'square'|'triangle'|'star'|'heart'|'diamond', c: 색 }
     ===================================================================== */
  var PAT_LABEL = { circle: '동그라미', square: '네모', triangle: '세모', star: '별', heart: '하트', diamond: '마름모' };
  function patKey(cell) { return cell ? (cell.s + ':' + cell.c) : ''; }
  function patLabel(cell) { return cell ? ((cell.cname || '') + PAT_LABEL[cell.s]) : ''; }
  function starPtsG(cx, cy, R1, R2) {
    var a = [];
    for (var i = 0; i < 10; i++) {
      var r = i % 2 === 0 ? R1 : R2, ang = (-90 + i * 36) * Math.PI / 180;
      a.push((cx + r * Math.cos(ang)).toFixed(1) + ',' + (cy + r * Math.sin(ang)).toFixed(1));
    }
    return a.join(' ');
  }
  function patGlyph(cell, cx, cy, k) {
    var c = cell.c || '#FF8A8A', s = cell.s, u = k / 44;
    if (s === 'circle') return C(cx, cy, 14 * u, c, 'ln');
    if (s === 'square') return '<rect x="' + (cx - 14 * u) + '" y="' + (cy - 13 * u) + '" width="' + (28 * u) + '" height="' + (26 * u) + '" rx="3" fill="' + c + '" class="ln"/>';
    if (s === 'triangle') return P(cx + ',' + (cy - 15 * u) + ' ' + (cx + 16 * u) + ',' + (cy + 13 * u) + ' ' + (cx - 16 * u) + ',' + (cy + 13 * u), c, 'ln');
    if (s === 'star') return P(starPtsG(cx, cy, 16 * u, 7 * u), c, 'ln');
    if (s === 'diamond') return P(cx + ',' + (cy - 16 * u) + ' ' + (cx + 13 * u) + ',' + cy + ' ' + cx + ',' + (cy + 16 * u) + ' ' + (cx - 13 * u) + ',' + cy, c, 'ln');
    if (s === 'heart') {
      var d = 'M' + cx + ' ' + (cy + 14 * u) + ' C' + (cx - 22 * u) + ' ' + (cy - 2 * u) + ' ' + (cx - 10 * u) + ' ' + (cy - 20 * u) + ' ' + cx + ' ' + (cy - 8 * u) + ' C' + (cx + 10 * u) + ' ' + (cy - 20 * u) + ' ' + (cx + 22 * u) + ' ' + (cy - 2 * u) + ' ' + cx + ' ' + (cy + 14 * u) + ' Z';
      return '<path d="' + d + '" fill="' + c + '" class="ln"/>';
    }
    return '';
  }
  function pattern(cells, opts) {
    opts = opts || {};
    var cs = opts.cell || 46, gap = 6, pad = 8, n = cells.length;
    var W = pad * 2 + n * cs + (n - 1) * gap, H = cs + 16;
    var s = R(1, 1, W - 2, H - 2, 14, PAPER, 'ln');
    cells.forEach(function (cell, i) {
      var x = pad + i * (cs + gap), y = 8;
      var blank = !cell;
      s += '<g data-cell="' + i + '" data-key="' + patKey(cell) + '">';
      s += R(x, y, cs, cs, 10, blank ? '#FFF0DC' : '#FFFDF7', 'ln');
      if (blank) {
        s += '<rect x="' + (x + 3) + '" y="' + (y + 3) + '" width="' + (cs - 6) + '" height="' + (cs - 6) + '" rx="8" fill="none" stroke="#EFBE86" stroke-width="2" stroke-dasharray="4 4"/>';
        s += T(x + cs / 2, y + cs / 2 + 8, 24, ORANGE, '?');
      } else {
        s += patGlyph(cell, x + cs / 2, y + cs / 2, cs);
      }
      s += '</g>';
    });
    return box(s, W, H, opts.aria || '반복 무늬 띠', { cls: 'nv-mid', attrs: 'data-g12="pattern" data-blank="' + (opts.blank === undefined ? '' : opts.blank) + '"' });
  }

  /* =====================================================================
     7) 수 배열표 (규칙이 있는 숫자 격자) — 행·열·대각선 규칙
     ===================================================================== */
  function numChart(cfg) {
    cfg = cfg || {};
    var rows = cfg.rows, cols = cfg.cols, vals = cfg.vals || [];
    var blanks = cfg.blanks || [];
    var cw = cfg.cw || 42, chh = cfg.chh || 34, pad = 8, gap = 4;
    var W = pad * 2 + cols * cw + (cols - 1) * gap;
    var H = pad * 2 + rows * chh + (rows - 1) * gap + (cfg.headRow ? 26 : 0) + (cfg.headCol ? 26 : 0);
    var offX = cfg.headCol ? 26 : 0, offY = cfg.headRow ? 26 : 0;
    var s = R(1, 1, W - 2, H - 2, 14, PAPER, 'ln');
    if (cfg.headRow) {
      for (var c0 = 0; c0 < cols; c0++) s += T(pad + offX + c0 * (cw + gap) + cw / 2, pad + 18, 14, NAVY, String(cfg.headRow[c0]));
    }
    if (cfg.headCol) {
      for (var r0 = 0; r0 < rows; r0++) s += T(pad + 13, pad + offY + r0 * (chh + gap) + chh / 2 + 5, 14, NAVY, String(cfg.headCol[r0]));
    }
    function isBlank(r, c) { for (var i = 0; i < blanks.length; i++) { if (blanks[i][0] === r && blanks[i][1] === c) return true; } return false; }
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var x = pad + offX + c * (cw + gap), y = pad + offY + r * (chh + gap);
        var b = isBlank(r, c), v = vals[r] ? vals[r][c] : '';
        s += R(x, y, cw, chh, 8, b ? '#FFF0DC' : (cfg.hi && cfg.hi.some(function (h) { return h[0] === r && h[1] === c; }) ? '#FFE7A8' : '#FFFDF7'), 'ln');
        s += '<rect data-rc="' + r + ',' + c + '" data-v="' + (b ? '' : v) + '" data-blank="' + (b ? 1 : 0) + '" x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + (cw - 4) + '" height="' + (chh - 4) + '" rx="6" fill="none" stroke="' + (b ? '#EFBE86' : 'none') + '" stroke-width="1.8"' + (b ? ' stroke-dasharray="3 3"' : '') + '/>';
        s += T(x + cw / 2, y + chh / 2 + 7, 17, b ? ORANGE : INK, b ? '?' : String(v));
      }
    }
    return box(s, W, H, cfg.aria || '수 배열표', { cls: 'nv-mid', attrs: 'data-g12="numchart" data-rows="' + rows + '" data-cols="' + cols + '"' });
  }

  /* =====================================================================
     8) 세로셈 (자리 맞춤)
     ===================================================================== */
  var OPSIGN = { '+': '+', '-': '−' };
  function vertical(a, op, b, opts) {
    opts = opts || {};
    a = Number(a); b = Number(b);
    var sa = String(a), sb = String(b);
    var cols = Math.max(sa.length, sb.length, 2);
    var colW = 36, digR = 17, opX = 24;
    var onesX = opX + 22 + cols * colW - colW / 2;
    var W = onesX + colW / 2 + 16;
    var rowA = 44, rowB = 84, lineY = 102, rowR = 140, H = 162;
    function colX(place) { return onesX - place * colW; }
    var s = R(1, 1, W - 2, H - 2, 16, PAPER2, 'ln');
    function putDigits(str, rowY, rowKey) {
      var out = '';
      for (var i = 0; i < str.length; i++) {
        var place = str.length - 1 - i;   /* 0=일의 자리 */
        var x = colX(place);
        out += T(x, rowY, 30, INK, str[i], null, ' data-row="' + rowKey + '" data-col="' + (place === 0 ? 'ones' : place === 1 ? 'tens' : 'hundreds') + '"');
      }
      return out;
    }
    s += putDigits(sa, rowA, 'a');
    s += T(opX + 6, rowB, 30, ORANGE, OPSIGN[op] || op, null, ' data-op="' + op + '"');
    s += putDigits(sb, rowB, 'b');
    s += L(opX - 2, lineY, onesX + colW / 2 - 2, lineY, INK, 3.2);
    var value = op === '+' ? a + b : a - b;
    var sv = String(value);
    var blank = opts.blank || 'all';       /* 'all' | 'ones' | 'tens' | 'none' */
    var reveal = opts.reveal === true || blank === 'none';
    var rres = '';
    for (var p = 0; p < cols; p++) {
      var x2 = colX(p), dig = p < sv.length ? sv[sv.length - 1 - p] : '';
      var hide = !reveal && (blank === 'all' || (blank === 'ones' && p === 0) || (blank === 'tens' && p === 1));
      if (dig === '') continue;
      rres += T(x2, rowR, 30, hide ? ORANGE : INK, hide ? '?' : dig, null, ' data-row="r" data-col="' + (p === 0 ? 'ones' : p === 1 ? 'tens' : 'hundreds') + '"');
    }
    s += rres;
    return box(s, W, H, '세로셈 ' + sa + ' ' + OPSIGN[op] + ' ' + sb, { cls: 'nv-mid', attrs: 'data-g12="vertical" data-a="' + a + '" data-op="' + op + '" data-b="' + b + '" data-ans="' + (reveal ? value : '') + '" data-blank="' + (reveal ? 'none' : blank) + '"' });
  }

  /* =====================================================================
     9) 세 수 식 띠 (a op1 b op2 c = ?)
     ===================================================================== */
  function chain3(a, op1, b, op2, c, opts) {
    opts = opts || {};
    var W = 306, H = 104;
    var xs = [36, 112, 188], opsX = [74, 150], eqX = 226, ansX = 272;
    var s = R(1, 1, W - 2, H - 2, 16, PAPER2, 'ln');
    function node(x, v, fill) { return C(x, 52, 25, fill || '#FFFDF7', 'ln') + T(x, 62, 26, INK, String(v)); }
    s += node(xs[0], a, '#D6EEFA') + T(opsX[0], 62, 26, ORANGE, op1 === '-' ? '−' : op1);
    s += node(xs[1], b, '#D6EEFA') + T(opsX[1], 62, 26, ORANGE, op2 === '-' ? '−' : op2);
    s += node(xs[2], c, '#D6EEFA') + T(eqX, 62, 26, NAVY, '=');
    var v = op1 === '+' ? a + b : a - b; v = op2 === '+' ? v + c : v - c;
    var show = opts.reveal === true;
    s += C(ansX, 52, 25, show ? '#FFE7A8' : '#FFF0DC', 'ln') + T(ansX, 62, 26, show ? INK : ORANGE, show ? String(v) : '?');
    return box(s, W, H, '세 수의 계산 ' + a + ' ' + op1 + ' ' + b + ' ' + op2 + ' ' + c, { cls: 'nv-mid', attrs: 'data-g12="chain3" data-a="' + a + '" data-op1="' + op1 + '" data-b="' + b + '" data-op2="' + op2 + '" data-c="' + c + '" data-ans="' + (show ? v : '') + '"' });
  }

  /* =====================================================================
     10) 10을 만들어 세 수 더하기 — 두 수를 묶는 아치
     ===================================================================== */
  function arch10(a, b, c, opts) {
    opts = opts || {};
    var mode = opts.mode || ((a + b === 10) ? 'front' : 'back');
    var W = 276, H = 150;
    var xs = [44, 138, 232], plusX = [91, 185];
    var s = R(1, 1, W - 2, H - 2, 16, PAPER2, 'ln');
    s += C(xs[0], 40, 25, '#D6EEFA', 'ln') + T(xs[0], 50, 26, INK, String(a));
    s += T(plusX[0], 50, 26, ORANGE, '+');
    s += C(xs[1], 40, 25, '#D6EEFA', 'ln') + T(xs[1], 50, 26, INK, String(b));
    s += T(plusX[1], 50, 26, ORANGE, '+');
    s += C(xs[2], 40, 25, '#D6EEFA', 'ln') + T(xs[2], 50, 26, INK, String(c));
    var xa = mode === 'front' ? xs[0] : xs[1], xb = mode === 'front' ? xs[1] : xs[2];
    var midx = (xa + xb) / 2;
    s += '<path d="M' + xa + ' 72 Q' + midx + ' 122 ' + xb + ' 72" fill="none" stroke="' + TEAL + '" stroke-width="3.6" stroke-linecap="round"/>';
    s += C(midx, 108, 17, '#E0F4F1', 'ln') + T(midx, 114, 17, TEAL, '10');
    var total = a + b + c;
    var show = opts.reveal === true;
    var rest = mode === 'front' ? c : a;
    var line = '10 + ' + rest + ' = ' + (show ? total : '?');
    s += T(W / 2, 140, 20, show ? INK : ORANGE, line);
    return box(s, W, H, '두 수를 묶어 10을 만드는 그림', { cls: 'nv-mid', attrs: 'data-g12="arch10" data-a="' + a + '" data-b="' + b + '" data-c="' + c + '" data-mode="' + mode + '" data-total="' + (show ? total : '') + '"' });
  }

  /* =====================================================================
     11) 받아올림 (몇)+(몇) — 가르기 다이어그램
         a(6~9) + b(2~9), a+b>=11 : b를 (10-a)와 (b-(10-a))로 가르기
     ===================================================================== */
  function splitAdd(a, b, opts) {
    opts = opts || {};
    a = Number(a); b = Number(b);
    var need = 10 - a, rest = b - need, total = a + b;
    var W = 268, H = 188;
    var s = R(1, 1, W - 2, H - 2, 16, PAPER2, 'ln');
    s += C(62, 42, 24, '#D6EEFA', 'ln') + T(62, 51, 25, INK, String(a));
    s += T(98, 51, 24, ORANGE, '+');
    s += C(134, 42, 24, '#FFE3A8', 'ln') + T(134, 51, 25, INK, String(b));
    s += L(134, 66, 106, 86, '#8A6A48', 2.6) + L(134, 66, 166, 86, '#8A6A48', 2.6);
    var hideRest = !!(opts.hideRest || opts.maskRest);
    s += C(106, 106, 20, '#E0F4F1', 'ln') + T(106, 113, 21, TEAL, opts.maskNeed ? '?' : String(need));
    s += C(166, 106, 20, '#FFF0DC', 'ln') + T(166, 113, 21, ORANGE, hideRest ? '?' : String(rest));
    var show = opts.reveal === true;
    s += T(70, 150, 19, INK, a + ' + ' + (opts.maskNeed ? '?' : need) + ' = 10');
    s += T(70, 174, 19, show ? INK : ORANGE, '10 + ' + (hideRest ? '?' : rest) + ' = ' + (show ? total : '?'));
    return box(s, W, H, a + ' 더하기 ' + b + ' 가르기 그림', { cls: 'nv-mid', attrs: 'data-g12="splitadd" data-a="' + a + '" data-b="' + b + '" data-need="' + need + '" data-rest="' + rest + '" data-total="' + (show ? total : '') + '"' });
  }

  /* =====================================================================
     12) 받아내림 (십몇)−(몇) — '10이 되도록 빼기'(to10) / '10에서 빼기'(from10)
     ===================================================================== */
  function splitSub(a, b, method, opts) {
    opts = opts || {};
    a = Number(a); b = Number(b);
    var o = a % 10, diff = b - o, x = 10 - b, res = a - b;
    var W = 280, H = 200;
    var s = R(1, 1, W - 2, H - 2, 16, PAPER2, 'ln');
    var mask = opts.mask || [];
    function m(val) { return mask.indexOf(val) >= 0 ? '?' : String(val); }
    if (method === 'to10') {
      s += C(52, 40, 24, '#D6EEFA', 'ln') + T(52, 49, 24, INK, String(a));
      s += T(88, 49, 24, ORANGE, '−');
      s += C(124, 40, 24, '#FFE3A8', 'ln') + T(124, 49, 24, INK, String(b));
      s += L(124, 64, 102, 86, '#8A6A48', 2.6) + L(124, 64, 148, 86, '#8A6A48', 2.6);
      s += C(102, 106, 20, '#E0F4F1', 'ln') + T(102, 113, 20, TEAL, m('o'));
      s += C(148, 106, 20, '#FFF0DC', 'ln') + T(148, 113, 20, ORANGE, m('diff'));
      s += T(158, 154, 20, INK, a + ' − ' + o + ' = 10');
      s += T(158, 182, 20, mask.length ? ORANGE : INK, '10 − ' + diff + ' = ' + m('res'));
    } else {
      s += C(76, 40, 24, '#D6EEFA', 'ln') + T(76, 49, 24, INK, String(a));
      s += T(112, 49, 24, ORANGE, '−');
      s += C(148, 40, 24, '#FFE3A8', 'ln') + T(148, 49, 24, INK, String(b));
      s += L(76, 64, 54, 86, '#8A6A48', 2.6) + L(76, 64, 98, 86, '#8A6A48', 2.6);
      s += C(54, 106, 20, '#E0F4F1', 'ln') + T(54, 113, 20, TEAL, '10');
      s += C(98, 106, 20, '#FFF0DC', 'ln') + T(98, 113, 20, ORANGE, m('o'));
      s += T(170, 154, 20, INK, '10 − ' + b + ' = ' + m('x'));
      s += T(170, 182, 20, mask.length ? ORANGE : INK, m('x') + ' + ' + o + ' = ' + m('res'));
    }
    return box(s, W, H, a + ' 빼기 ' + b + ' 계산 그림', { cls: 'nv-mid', attrs: 'data-g12="splitsub" data-a="' + a + '" data-b="' + b + '" data-method="' + method + '" data-o="' + o + '" data-diff="' + diff + '" data-x="' + x + '" data-res="' + res + '"' });
  }

  /* =====================================================================
     13) 짝짓기 (짝수·홀수) — 2개씩 묶음
     ===================================================================== */
  function pairs(n, opts) {
    opts = opts || {};
    n = Number(n);
    var pairW = 72, pairH = 44, gap = 8, pad = 12, perRow = 3;
    var pairsN = Math.floor(n / 2), left = n % 2;
    var boxes = pairsN + left;
    var cols = Math.max(1, Math.min(perRow, boxes));
    var rows = Math.ceil(boxes / perRow);
    var W = pad * 2 + cols * pairW + (cols - 1) * gap;
    var H = pad * 2 + rows * pairH + (rows - 1) * gap;
    var s = R(1, 1, W - 2, H - 2, 16, PAPER, 'ln');
    var col = opts.color || '#FF8A8A';
    for (var p = 0; p < boxes; p++) {
      var r = Math.floor(p / perRow), c = p % perRow;
      var x = pad + c * (pairW + gap), y = pad + r * (pairH + gap);
      var single = (left === 1 && p === pairsN);
      s += R(x, y, pairW, pairH, 10, single ? '#FFF0DC' : '#FFF7E6', 'ln');
      if (single) s += '<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + (pairW - 4) + '" height="' + (pairH - 4) + '" rx="8" fill="none" stroke="#EFBE86" stroke-width="2" stroke-dasharray="4 4"/>';
      if (single) s += C(x + pairW / 2, y + pairH / 2, 13, col, 'ln');
      else { s += C(x + 22, y + pairH / 2, 13, col, 'ln') + C(x + 50, y + pairH / 2, 13, col, 'ln'); }
    }
    return box(s, W, H, n + '개를 2개씩 짝지은 그림', { cls: 'nv-mid', attrs: 'data-g12="pairs" data-n="' + n + '" data-pairs="' + pairsN + '" data-left="' + left + '" data-parity="' + (left === 0 ? 'even' : 'odd') + '"' });
  }

  /* =====================================================================
     14) 자리값 표 (십의 자리 · 일의 자리) — 문제 그림용
     ===================================================================== */
  function place2(n) {
    var t = Math.floor(n / 10), o = n % 10;
    var h = '<div class="table-wrap"><table class="flat-table"><thead><tr><th>십의 자리</th><th>일의 자리</th></tr></thead><tbody><tr>' +
      '<td><b>' + t + '</b><span>' + t + '묶음 → ' + (t * 10) + '</span></td>' +
      '<td><b>' + o + '</b><span>낱개 ' + o + '개</span></td></tr>' +
      '<tr><td colspan="2"><b>' + n + '</b><span>' + t + '십 ' + o + ' → ' + n + '</span></td></tr></tbody></table></div>';
    return h;
  }
  /* 두 수의 자리값 비교 표 (십의 자리부터 비교) */
  function compareTable(a, b) {
    var at = Math.floor(a / 10), ao = a % 10, bt = Math.floor(b / 10), bo = b % 10;
    return '<div class="table-wrap"><table class="flat-table"><thead><tr><th>수</th><th>십의 자리</th><th>일의 자리</th></tr></thead><tbody>' +
      '<tr><td><b>' + a + '</b></td><td><b>' + at + '</b><span>' + (at * 10) + '</span></td><td><b>' + ao + '</b><span>' + ao + '</span></td></tr>' +
      '<tr><td><b>' + b + '</b></td><td><b>' + bt + '</b><span>' + (bt * 10) + '</span></td><td><b>' + bo + '</b><span>' + bo + '</span></td></tr>' +
      '</tbody></table></div>';
  }

  /* 10개씩 묶음 하나를 10묶음으로 모으면 100 */
  function hundred() {
    var s = '';
    /* 10개씩 묶음 10개를 2줄(5+5)로 */
    var bw = 18, gap = 4, pad = 12, W = pad * 2 + 5 * bw + 4 * gap + 78, H = 104;
    s += R(1, 1, W - 2, H - 2, 16, PAPER2, 'ln');
    for (var k = 0; k < 10; k++) {
      var bx = pad + (k % 5) * (bw + gap), by = 10 + Math.floor(k / 5) * 40;
      s += R(bx, by, bw, 34, 4, '#FFB84D', 'ln');
      s += R(bx - 1, by + 12, bw + 2, 10, 3, '#E2574C', 'ln');
      s += T(bx + bw / 2, by + 31, 0, INK, '');
    }
    s += T(pad + (5 * bw + 4 * gap) / 2, 96, 12, ORANGE, '10개씩 묶음 10개');
    s += T(W - 44, 50, 22, INK, '= 100');
    return box(s, W, H, '10개씩 묶음 10개는 100', { cls: 'nv-mid', attrs: 'data-g12="hundred"' });
  }

  /* =====================================================================
     문제 만들기 도우미 (초1-2 단원 데이터 모듈 공용)
     ===================================================================== */
  function mc(correct, wrongs, pos) {
    var q = wrongs.slice(), out = [], n = q.length + 1;
    for (var i = 0; i < n; i++) out.push({ name: i === pos ? correct : q.shift() });
    return { opts: out, ans: pos };
  }
  function V(v) { return typeof v === 'function' ? v : (v ? function () { return v; } : null); }
  var KIT = {
    mc: mc, V: V,
    /* 고르기: { id, sub, st, q, v, c, w:[오답들], p:정답 위치, ex, chk, note } */
    choice: function (o) {
      var m = mc(o.c, o.w, o.p);
      return { id: o.id, subunit: o.sub, kind: 'choice', st: o.st, prompt: o.q, visual: V(o.v), opts: m.opts, ans: o.p, explain: o.ex, chk: o.chk, note: o.note || null };
    },
    /* 모두 고르기: { id, sub, st, q, v, opts:[문자열], ans:[인덱스], ex, chk, note } */
    multi: function (o) {
      return { id: o.id, subunit: o.sub, kind: 'multi', st: o.st, prompt: o.q, visual: V(o.v), opts: o.opts.map(function (x) { return { name: x }; }), ans: o.ans.slice(), explain: o.ex, chk: o.chk, note: o.note || null };
    },
    /* O/X: { id, sub, st, q, v, a:'O'|'X', ex, chk, note } */
    ox: function (o) {
      return { id: o.id, subunit: o.sub, kind: 'ox', st: o.st, prompt: o.q, visual: V(o.v), ans: o.a, explain: o.ex, chk: o.chk, note: o.note || null };
    },
    /* 선 잇기: { id, sub, st, q, v, left:[{text}], right:[{text}], ans:{i:j}, ex, chk } */
    match: function (o) {
      return { id: o.id, subunit: o.sub, kind: 'match', st: o.st, prompt: o.q, visual: V(o.v), match: { left: o.left, right: o.right, ans: o.ans }, explain: o.ex, chk: o.chk, note: o.note || null };
    },
    /* 서술형(단계 고르기): { id, sub, st, q, v, steps:[{q, opts:[...], ans}], ex, chk } */
    steps: function (o) {
      return { id: o.id, subunit: o.sub, kind: 'steps', st: o.st, prompt: o.q, visual: V(o.v), steps: o.steps, explain: o.ex, chk: o.chk, note: o.note || null };
    }
  };
  global.MS_G12_KIT = KIT;

  /* =====================================================================
     내보내기
     ===================================================================== */
  global.MS_G12_ART = {
    tens: tens, chart100: chart100, numLine: numLine, clock: clock,
    scene: scene, sceneNames: sceneNames, sceneCounts: sceneCounts, shapeScatter: shapeScatter,
    flatShape: flatShape, trace: trace,
    pattern: pattern, patKey: patKey, patLabel: patLabel, PAT_LABEL: PAT_LABEL,
    numChart: numChart, vertical: vertical, chain3: chain3, arch10: arch10,
    splitAdd: splitAdd, splitSub: splitSub, pairs: pairs,
    place2: place2, compareTable: compareTable, hundred: hundred,
    box: box, esc: esc
  };
})(typeof window !== 'undefined' ? window : globalThis);
