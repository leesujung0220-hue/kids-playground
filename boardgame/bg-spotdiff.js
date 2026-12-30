/* 틀린 그림 찾기 — 인라인 SVG 그림 쌍 4테마 × 연령별 다른 곳(5~6: 3 / 7~8: 5 / 9~10: 7)
   자동 힌트 없음 — 💡 힌트 버튼을 누를 때만 아직 못 찾은 1곳이 양쪽 그림에 동시에 반짝인다. */
var SDG = (function () {
  'use strict';

  var W = 400, H = 300;
  var AGE_RANK = { '5-6': 0, '7-8': 1, '9-10': 2 };
  function rankOf(age) { return AGE_RANK[age] !== undefined ? AGE_RANK[age] : 0; }
  function f1(n) { return Math.round(n * 10) / 10; }

  function starPts(cx, cy, R, r, n, rot) {
    n = n || 5; rot = (rot === undefined ? -90 : rot);
    var out = [];
    for (var i = 0; i < n * 2; i++) {
      var rad = (i % 2 === 0) ? R : r;
      var a = (rot + i * 180 / n) * Math.PI / 180;
      out.push(f1(cx + rad * Math.cos(a)) + ',' + f1(cy + rad * Math.sin(a)));
    }
    return out.join(' ');
  }
  function star(cx, cy, R, fill, stroke) {
    return '<polygon points="' + starPts(cx, cy, R, R * 0.44, 5) + '" fill="' + fill + '" stroke="' + stroke +
      '" stroke-width="1.6" stroke-linejoin="round"/>';
  }
  function cloud(x, y, s) {
    s = s || 1;
    return '<g fill="#FFFFFF" opacity="0.92">' +
      '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(24 * s) + '" ry="' + f1(10 * s) + '"/>' +
      '<ellipse cx="' + f1(x + 15 * s) + '" cy="' + f1(y + 3 * s) + '" rx="' + f1(17 * s) + '" ry="' + f1(8 * s) + '"/>' +
      '<ellipse cx="' + f1(x - 15 * s) + '" cy="' + f1(y + 4 * s) + '" rx="' + f1(14 * s) + '" ry="' + f1(7 * s) + '"/></g>';
  }
  function flower(x, y, color, s) {
    s = s || 1;
    var p = '';
    for (var i = 0; i < 5; i++) {
      var a = i * Math.PI * 2 / 5 - Math.PI / 2;
      p += '<circle cx="' + f1(x + 5 * s * Math.cos(a)) + '" cy="' + f1(y + 5 * s * Math.sin(a)) + '" r="' + f1(3.6 * s) + '" fill="' + color + '"/>';
    }
    return '<g><line x1="' + f1(x) + '" y1="' + f1(y + 3 * s) + '" x2="' + f1(x) + '" y2="' + f1(y + 15 * s) + '" stroke="#4E9E6B" stroke-width="' + f1(2 * s) + '"/>' +
      p + '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(2.8 * s) + '" fill="#FFE082"/></g>';
  }
  function tree(x, baseY, s) {
    s = s || 1;
    return '<g><rect x="' + f1(x - 7 * s) + '" y="' + f1(baseY - 58 * s) + '" width="' + f1(14 * s) + '" height="' + f1(58 * s) + '" rx="3" fill="#9A6B3F"/>' +
      '<circle cx="' + f1(x - 23 * s) + '" cy="' + f1(baseY - 64 * s) + '" r="' + f1(24 * s) + '" fill="#58A877"/>' +
      '<circle cx="' + f1(x + 23 * s) + '" cy="' + f1(baseY - 64 * s) + '" r="' + f1(24 * s) + '" fill="#58A877"/>' +
      '<circle cx="' + f1(x) + '" cy="' + f1(baseY - 84 * s) + '" r="' + f1(32 * s) + '" fill="#4F9E6E"/>' +
      '<circle cx="' + f1(x - 9 * s) + '" cy="' + f1(baseY - 94 * s) + '" r="' + f1(9 * s) + '" fill="#6DBB8C" opacity="0.75"/></g>';
  }
  function butterflyRot(cx, cy, deg) {
    return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + deg + ')">' +
      '<ellipse cx="-10" cy="-6" rx="10" ry="13" fill="#F7A8C4" transform="rotate(-20 -10 -6)"/>' +
      '<ellipse cx="10" cy="-6" rx="10" ry="13" fill="#F7A8C4" transform="rotate(20 10 -6)"/>' +
      '<ellipse cx="-9" cy="8" rx="7" ry="9" fill="#FFD166" transform="rotate(-16 -9 8)"/>' +
      '<ellipse cx="9" cy="8" rx="7" ry="9" fill="#FFD166" transform="rotate(16 9 8)"/>' +
      '<line x1="0" y1="-12" x2="0" y2="12" stroke="#5A4632" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M0 -11 q-5 -7 -9 -8 M0 -11 q5 -7 9 -8" stroke="#5A4632" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="-10" cy="-6" r="2.8" fill="#FFFDF6" opacity="0.85"/><circle cx="10" cy="-6" r="2.8" fill="#FFFDF6" opacity="0.85"/></g>';
  }
  function bubble(cx, cy, r) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#FFFFFF" fill-opacity="0.32" stroke="#FFFFFF" stroke-width="2"/>' +
      '<circle cx="' + f1(cx - r * 0.3) + '" cy="' + f1(cy - r * 0.3) + '" r="' + f1(r * 0.22) + '" fill="#FFFFFF" opacity="0.8"/>';
  }

  var THEMES = [
    {
      id: 'forest', name: '숲속 소풍', icon: '🌳', desc: '해·공·사과·꽃·나비·구름·바구니',
      diffs: [
        { key: 'sun', label: '해 색깔', tier: 1, cx: 330, cy: 52, r: 30 },
        { key: 'ball', label: '공 크기', tier: 1, cx: 70, cy: 262, r: 30 },
        { key: 'apple', label: '사과 있음/없음', tier: 1, cx: 235, cy: 235, r: 28 },
        { key: 'flowers', label: '꽃 개수', tier: 2, cx: 140, cy: 270, r: 28 },
        { key: 'bf', label: '나비 방향', tier: 2, cx: 250, cy: 98, r: 28 },
        { key: 'cloud', label: '작은 구름', tier: 3, cx: 120, cy: 40, r: 26 },
        { key: 'basket', label: '바구니 무늬', tier: 3, cx: 338, cy: 214, r: 30 }
      ],
      draw: function (v, p) {
        var s = '<defs><linearGradient id="sdFsky' + p + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BDE7F7"/><stop offset="1" stop-color="#F3F9E7"/></linearGradient></defs>';
        s += '<rect x="0" y="0" width="400" height="300" fill="url(#sdFsky' + p + ')"/>';
        var sunC = v.sun ? '#FF9A5C' : '#FFE082', sunE = v.sun ? '#E8793A' : '#FFD76A';
        s += '<g stroke="' + sunE + '" stroke-width="3" stroke-linecap="round">';
        for (var i = 0; i < 8; i++) {
          var a = i * Math.PI / 4;
          s += '<line x1="' + f1(330 + 28 * Math.cos(a)) + '" y1="' + f1(52 + 28 * Math.sin(a)) + '" x2="' + f1(330 + 37 * Math.cos(a)) + '" y2="' + f1(52 + 37 * Math.sin(a)) + '"/>';
        }
        s += '</g><circle cx="330" cy="52" r="22" fill="' + sunC + '" stroke="' + sunE + '" stroke-width="2"/>';
        if (!v.cloud) s += cloud(120, 40, 0.9);
        s += cloud(228, 42, 0.65);
        s += '<path d="M0 190 Q80 140 175 186 T400 175 L400 300 L0 300 Z" fill="#9AD88A"/>';
        s += '<path d="M0 208 Q100 196 200 208 T400 204 L400 300 L0 300 Z" fill="#B4E39C"/>';
        s += tree(55, 214, 1) + tree(352, 210, 0.9);
        s += '<polygon points="176,212 352,212 362,282 160,282" fill="#F8DCC8" stroke="#E3BFA6" stroke-width="2"/>';
        s += '<g stroke="#E88C7B" stroke-width="3" opacity="0.55">' +
          '<line x1="196" y1="212" x2="186" y2="282"/><line x1="226" y1="212" x2="222" y2="282"/><line x1="256" y1="212" x2="258" y2="282"/>' +
          '<line x1="286" y1="212" x2="294" y2="282"/><line x1="316" y1="212" x2="330" y2="282"/>' +
          '<line x1="170" y1="232" x2="356" y2="232"/><line x1="165" y1="256" x2="360" y2="256"/></g>';
        /* 공: A 작은 공 / B 큰 공 */
        var br = v.ball ? 22 : 14;
        s += '<circle cx="70" cy="262" r="' + br + '" fill="#5C7BC9" stroke="#3E5BA0" stroke-width="2"/>';
        if (br > 16) s += '<path d="M48 262 h44 M70 240 v44 M56 246 q10 12 0 30 M84 246 q-10 12 0 30" stroke="#FFFFFF" stroke-width="2" fill="none"/>';
        else s += '<path d="M56 262 h28" stroke="#FFFFFF" stroke-width="2"/>';
        /* 사과: A 있음 / B 없음 */
        if (!v.apple) {
          s += '<circle cx="235" cy="235" r="14" fill="#E2574C"/><circle cx="230" cy="230" r="4" fill="#F58C80" opacity="0.8"/>' +
            '<path d="M235 222 q3 -8 9 -8" stroke="#6B4423" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
            '<ellipse cx="243" cy="218" rx="6" ry="3" fill="#5CAE6B" transform="rotate(-25 243 218)"/>';
        }
        /* 꽃: A 한 송이 / B 두 송이 */
        s += flower(132, 268, '#F48FB1', 1);
        if (v.flowers) s += flower(148, 276, '#FFD23F', 1);
        /* 나비: A 왼쪽으로 기울음 / B 오른쪽으로 기울음 */
        s += butterflyRot(250, 98, v.bf ? 24 : -24);
        /* 바구니: A 세로줄무늬 / B 점무늬 */
        s += '<path d="M322 210 Q338 180 354 210" stroke="#B07B45" stroke-width="5" fill="none" stroke-linecap="round"/>';
        s += '<rect x="318" y="206" width="40" height="28" rx="5" fill="#C98F52" stroke="#A97440" stroke-width="2"/>';
        if (v.basket) {
          s += '<g fill="#7C5CBF"><circle cx="328" cy="216" r="3"/><circle cx="338" cy="216" r="3"/><circle cx="348" cy="216" r="3"/>' +
            '<circle cx="328" cy="226" r="3"/><circle cx="338" cy="226" r="3"/><circle cx="348" cy="226" r="3"/></g>';
        } else {
          s += '<path d="M328 207 v26 M338 207 v26 M348 207 v26" stroke="#A97440" stroke-width="2"/>';
        }
        return s;
      }
    },
    {
      id: 'sea', name: '바닷속 탐험', icon: '🌊', desc: '물고기·불가사리·조개·거품·게·해초·산호',
      diffs: [
        { key: 'fish', label: '물고기 색깔', tier: 1, cx: 142, cy: 115, r: 32 },
        { key: 'star', label: '불가사리 크기', tier: 1, cx: 90, cy: 262, r: 30 },
        { key: 'shell', label: '조개 있음/없음', tier: 1, cx: 310, cy: 260, r: 28 },
        { key: 'bubbles', label: '거품 개수', tier: 2, cx: 253, cy: 82, r: 30 },
        { key: 'crab', label: '게 집게 방향', tier: 2, cx: 352, cy: 188, r: 30 },
        { key: 'seaweed', label: '해초 각도', tier: 3, cx: 35, cy: 232, r: 28 },
        { key: 'coral', label: '작은 산호 색', tier: 3, cx: 215, cy: 244, r: 26 }
      ],
      draw: function (v, p) {
        var s = '<defs><linearGradient id="sdSsea' + p + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FC7EA"/><stop offset="1" stop-color="#1F64A8"/></linearGradient></defs>';
        s += '<rect x="0" y="0" width="400" height="300" fill="url(#sdSsea' + p + ')"/>';
        s += '<polygon points="110,0 170,0 250,300 140,300" fill="#FFFFFF" opacity="0.10"/>';
        s += '<polygon points="250,0 285,0 390,300 320,300" fill="#FFFFFF" opacity="0.08"/>';
        s += '<path d="M0 14 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#BDEBF7" stroke-width="4" fill="none" opacity="0.5"/>';
        s += '<path d="M0 252 Q60 238 120 250 T260 248 T400 244 L400 300 L0 300 Z" fill="#F2DEA6"/>';
        s += '<circle cx="150" cy="278" r="2" fill="#DCC488"/><circle cx="250" cy="286" r="2.5" fill="#DCC488"/><circle cx="350" cy="290" r="2" fill="#DCC488"/>';
        /* 해초: A 똑바로 / B 24° 기울음 */
        var deg = v.seaweed ? 24 : 0;
        s += '<g transform="rotate(' + deg + ' 35 252)">' +
          '<path d="M24 252 Q12 224 26 200 Q40 224 32 252 Z" fill="#3F9A6A"/>' +
          '<path d="M44 252 Q36 230 46 212 Q56 232 50 252 Z" fill="#57B07E"/></g>';
        /* 작은 산호: A 분홍 / B 주황 */
        var cc = v.coral ? '#F0A73C' : '#F08CA8';
        s += '<g stroke="' + cc + '" stroke-width="6" stroke-linecap="round" fill="none"><path d="M206 258 v-18 m0 6 l-9 -8 m0 -2 l9 -9 m0 4 l9 -7"/></g>';
        s += '<ellipse cx="340" cy="264" rx="22" ry="12" fill="#4A7A9A"/><ellipse cx="332" cy="258" rx="10" ry="6" fill="#6A9BB8"/>';
        /* 물고기: A 주황 / B 보라 */
        var fc = v.fish ? '#9B7EDE' : '#FF8A4C', fcf = v.fish ? '#7A5EC0' : '#E8682F';
        s += '<ellipse cx="136" cy="115" rx="23" ry="15" fill="' + fc + '"/>' +
          '<polygon points="159,115 174,104 174,126" fill="' + fcf + '"/>' +
          '<path d="M128 100 Q138 88 148 100 Z" fill="' + fcf + '"/>' +
          '<path d="M140 101 Q148 108 148 115 M132 129 Q142 124 146 117" stroke="#FFD0A8" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
          '<circle cx="123" cy="110" r="4.5" fill="#FFFDF6"/><circle cx="122" cy="110" r="2.2" fill="#263238"/>' +
          '<path d="M116 119 q3 3 6 1" stroke="#B34A1E" stroke-width="2" fill="none" stroke-linecap="round"/>';
        /* 불가사리: A 작음 / B 큼 */
        var sr = v.star ? 17 : 9;
        s += '<polygon points="' + starPts(90, 262, sr, sr * 0.45, 5) + '" fill="#F48FB1" stroke="#D9587F" stroke-width="2" stroke-linejoin="round"/>' +
          '<circle cx="90" cy="262" r="' + f1(sr * 0.22) + '" fill="#FFE1EC"/>';
        /* 조개: A 있음 / B 없음 */
        if (!v.shell) {
          s += '<path d="M284 276 Q310 240 336 276 Q328 283 319 276 Q310 285 301 276 Q292 283 284 276 Z" fill="#FFD9C7" stroke="#E0A97C" stroke-width="2"/>' +
            '<path d="M310 246 L296 272 M310 246 L310 278 M310 246 L324 272" stroke="#E0A97C" stroke-width="1.6" fill="none"/>' +
            '<rect x="299" y="276" width="22" height="6" rx="3" fill="#F3C1A8" stroke="#E0A97C" stroke-width="1.5"/>';
        }
        /* 거품: A 2개 / B 4개 */
        s += bubble(244, 88, 6) + bubble(258, 74, 8);
        if (v.bubbles) s += bubble(268, 94, 5) + bubble(248, 60, 4);
        /* 게: A 집게 왼쪽 / B 집게 오른쪽 */
        var dir = v.crab ? 1 : -1;
        s += '<ellipse cx="352" cy="190" rx="14" ry="10" fill="#E2574C"/>' +
          '<line x1="347" y1="182" x2="344" y2="174" stroke="#C74235" stroke-width="2"/><line x1="357" y1="182" x2="360" y2="174" stroke="#C74235" stroke-width="2"/>' +
          '<circle cx="344" cy="172" r="3" fill="#FFFDF6"/><circle cx="360" cy="172" r="3" fill="#FFFDF6"/>' +
          '<circle cx="344" cy="172" r="1.4" fill="#263238"/><circle cx="360" cy="172" r="1.4" fill="#263238"/>' +
          '<line x1="' + (352 + dir * 12) + '" y1="187" x2="' + (352 + dir * 17) + '" y2="180" stroke="#C74235" stroke-width="3" stroke-linecap="round"/>' +
          '<ellipse cx="' + (352 + dir * 21) + '" cy="177" rx="7" ry="5" fill="#E2574C" stroke="#C74235" stroke-width="1.5"/>' +
          '<path d="M' + (352 + dir * 21) + ' 172 v10" stroke="#C74235" stroke-width="2"/>' +
          '<path d="M338 190 l-8 4 M339 195 l-7 6 M366 190 l8 4 M365 195 l7 6" stroke="#C74235" stroke-width="2" stroke-linecap="round"/>';
        s += '<path d="M347 194 q2.5 3 5 0 q2.5 3 5 0" stroke="#C74235" stroke-width="1.6" fill="none"/>';
        return s;
      }
    },
    {
      id: 'park', name: '놀이공원', icon: '🎡', desc: '풍선·아이스크림·깃발·표지판·별·구름·관람차',
      diffs: [
        { key: 'balloon', label: '풍선 색깔', tier: 1, cx: 45, cy: 66, r: 30 },
        { key: 'ice', label: '아이스크림 크기', tier: 1, cx: 258, cy: 192, r: 30 },
        { key: 'flag', label: '텐트 깃발', tier: 1, cx: 326, cy: 90, r: 26 },
        { key: 'sign', label: '표지판 화살표 방향', tier: 2, cx: 85, cy: 228, r: 28 },
        { key: 'stars', label: '별 개수', tier: 2, cx: 190, cy: 42, r: 28 },
        { key: 'cloud', label: '작은 구름', tier: 3, cx: 270, cy: 42, r: 26 },
        { key: 'cabin', label: '관람차 칸 색', tier: 3, cx: 110, cy: 78, r: 24 }
      ],
      draw: function (v, p) {
        var s = '<defs><linearGradient id="sdPsky' + p + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BDE3FF"/><stop offset="1" stop-color="#FFF3E0"/></linearGradient></defs>';
        s += '<rect x="0" y="0" width="400" height="300" fill="url(#sdPsky' + p + ')"/>';
        s += cloud(150, 66, 0.7);
        /* 만국기 */
        s += '<path d="M0 20 Q200 34 400 20" stroke="#C9B79C" stroke-width="2" fill="none"/>';
        var cols = ['#E2574C', '#F0A73C', '#4E9C8F', '#7C5CBF', '#3E7FA8', '#F48FB1'];
        for (var i = 0; i < 10; i++) {
          var fx = 14 + i * 41, t = fx / 400, fy = 20 + 28 * t * (1 - t);
          s += '<polygon points="' + f1(fx) + ',' + f1(fy) + ' ' + f1(fx + 13) + ',' + f1(fy) + ' ' + f1(fx + 6.5) + ',' + f1(fy + 12) + '" fill="' + cols[i % cols.length] + '"/>';
        }
        /* 관람차 */
        s += '<circle cx="110" cy="140" r="62" fill="none" stroke="#8A7A6A" stroke-width="4"/>';
        s += '<circle cx="110" cy="140" r="54" fill="none" stroke="#B7A692" stroke-width="1.5"/>';
        for (i = 0; i < 8; i++) {
          var a = i * Math.PI / 4;
          s += '<line x1="110" y1="140" x2="' + f1(110 + 62 * Math.cos(a)) + '" y2="' + f1(140 + 62 * Math.sin(a)) + '" stroke="#B7A692" stroke-width="2"/>';
        }
        var cc = ['#7C5CBF', '#F0A73C', '#4E9C8F', '#7C5CBF', '#3E7FA8', '#F48FB1', '#7FA35A', '#D9793E'];
        if (v.cabin) cc[0] = '#E2574C';
        for (i = 0; i < 8; i++) {
          a = -Math.PI / 2 + i * Math.PI / 4;
          var bx = 110 + 62 * Math.cos(a), by = 140 + 62 * Math.sin(a);
          s += '<rect x="' + f1(bx - 8) + '" y="' + f1(by - 2) + '" width="16" height="14" rx="3" fill="' + cc[i] + '" stroke="#FFFFFF" stroke-width="1.5"/>';
        }
        s += '<path d="M110 140 L82 232 M110 140 L138 232" stroke="#8A7A6A" stroke-width="5" stroke-linecap="round"/>';
        /* 텐트: A 깃발 있음 / B 깃발 없음 */
        s += '<polygon points="322,104 288,232 356,232" fill="#F7B7C9" stroke="#E78AA6" stroke-width="2"/>';
        s += '<polygon points="322,116 306,220 338,220" fill="#FFFDF6" opacity="0.8"/>';
        s += '<line x1="322" y1="104" x2="322" y2="84" stroke="#8A7A6A" stroke-width="3"/>';
        if (!v.flag) s += '<polygon points="322,84 340,90 322,96" fill="#F0A73C"/>';
        /* 잔디 */
        s += '<path d="M0 232 Q100 224 200 232 T400 230 L400 300 L0 300 Z" fill="#9FD889"/>';
        s += '<ellipse cx="26" cy="226" rx="22" ry="12" fill="#7BBF6A"/><ellipse cx="344" cy="226" rx="18" ry="10" fill="#7BBF6A"/>';
        s += flower(30, 270, '#F48FB1', 0.9) + flower(122, 284, '#FFD23F', 0.8);
        /* 별: A 1개 / B 2개 */
        s += star(186, 42, 10, '#FFD23F', '#E0A526');
        if (v.stars) s += star(204, 38, 8, '#FFD23F', '#E0A526');
        /* 작은 구름: A 있음 / B 없음 */
        if (!v.cloud) s += cloud(270, 42, 0.75);
        /* 풍선: A 빨강 / B 파랑 */
        var bc = v.balloon ? '#3E7FA8' : '#E2574C', bce = v.balloon ? '#2B5E85' : '#C74235';
        s += '<ellipse cx="45" cy="55" rx="15" ry="18" fill="' + bc + '"/><ellipse cx="40" cy="49" rx="4" ry="6" fill="#FFFFFF" opacity="0.45"/>' +
          '<polygon points="41,72 49,72 45,78" fill="' + bce + '"/>' +
          '<path d="M45 78 q3 6 -1 12" stroke="#8A7A6A" stroke-width="2" fill="none" stroke-linecap="round"/>';
        /* 표지판: A 왼쪽 화살표 / B 오른쪽 화살표 */
        s += '<line x1="85" y1="214" x2="85" y2="250" stroke="#8A5A2B" stroke-width="4" stroke-linecap="round"/>';
        s += '<rect x="65" y="210" width="40" height="18" rx="4" fill="#FFF3D6" stroke="#C9A66B" stroke-width="2"/>';
        if (v.sign) s += '<polygon points="96,219 90,213 90,217 74,217 74,221 90,221 90,225" fill="#3E7FA8"/>';
        else s += '<polygon points="74,219 80,213 80,217 96,217 96,221 80,221 80,225" fill="#3E7FA8"/>';
        /* 아이스크림: A 작은 것 1개 / B 큰 것 2개 */
        if (v.ice) {
          s += '<polygon points="249,196 267,196 258,220" fill="#E0A05A" stroke="#C98945" stroke-width="1.5"/>' +
            '<circle cx="252" cy="188" r="10" fill="#FFB3C7" stroke="#F58FB0" stroke-width="1.5"/>' +
            '<circle cx="264" cy="188" r="10" fill="#FFF3C4" stroke="#E8C98A" stroke-width="1.5"/>' +
            '<circle cx="258" cy="175" r="11" fill="#FFB3C7" stroke="#F58FB0" stroke-width="1.5"/>';
        } else {
          s += '<polygon points="252,196 264,196 258,216" fill="#E0A05A" stroke="#C98945" stroke-width="1.5"/>' +
            '<circle cx="258" cy="190" r="9" fill="#FFB3C7" stroke="#F58FB0" stroke-width="1.5"/>';
        }
        return s;
      }
    },
    {
      id: 'room', name: '아늑한 거실', icon: '🏠', desc: '고양이·시계·공·화분·어항·액자·쿠션',
      diffs: [
        { key: 'cat', label: '고양이 색깔', tier: 1, cx: 270, cy: 140, r: 30 },
        { key: 'clock', label: '시계 크기', tier: 1, cx: 350, cy: 58, r: 30 },
        { key: 'ball', label: '공 있음/없음', tier: 1, cx: 105, cy: 262, r: 28 },
        { key: 'leaves', label: '화분 잎 개수', tier: 2, cx: 72, cy: 182, r: 28 },
        { key: 'fish', label: '금붕어 방향', tier: 2, cx: 170, cy: 196, r: 26 },
        { key: 'pic', label: '액자 기울기', tier: 3, cx: 170, cy: 64, r: 26 },
        { key: 'cushion', label: '쿠션 무늬', tier: 3, cx: 228, cy: 196, r: 24 }
      ],
      draw: function (v, p) {
        var s = '<rect x="0" y="0" width="400" height="230" fill="#FBE7D3"/>';
        s += '<g fill="#F3D3B5">';
        for (var r = 0; r < 4; r++) for (var c = 0; c < 10; c++) {
          s += '<circle cx="' + (20 + c * 40 + (r % 2) * 20) + '" cy="' + (20 + r * 55) + '" r="2.2"/>';
        }
        s += '</g>';
        s += '<rect x="0" y="230" width="400" height="70" fill="#D9B383"/>';
        s += '<g stroke="#C79A62" stroke-width="1.5"><line x1="0" y1="252" x2="400" y2="252"/><line x1="0" y1="276" x2="400" y2="276"/>' +
          '<line x1="80" y1="230" x2="80" y2="300"/><line x1="200" y1="230" x2="200" y2="300"/><line x1="320" y1="230" x2="320" y2="300"/></g>';
        /* 창문 */
        s += '<rect x="28" y="30" width="82" height="72" rx="8" fill="#BFE6F5" stroke="#FFFDF6" stroke-width="5"/>';
        s += '<path d="M69 33 v68 M31 66 h76" stroke="#FFFDF6" stroke-width="4"/>';
        s += '<path d="M28 31 q-10 26 0 52 M110 31 q10 26 0 52" fill="#F7B7A3" stroke="#E89A82" stroke-width="2"/>';
        s += '<rect x="22" y="102" width="94" height="7" rx="3.5" fill="#FFFDF6" stroke="#E3D3BE" stroke-width="1.5"/>';
        /* 러그 */
        s += '<ellipse cx="130" cy="266" rx="95" ry="25" fill="#F3C6A5" stroke="#E2A985" stroke-width="2"/>';
        s += '<ellipse cx="130" cy="266" rx="70" ry="17" fill="none" stroke="#E8B08E" stroke-width="2" stroke-dasharray="6 5"/>';
        /* 작은 탁자 */
        s += '<rect x="167" y="226" width="6" height="26" rx="2" fill="#96642F"/>';
        s += '<ellipse cx="170" cy="226" rx="22" ry="5" fill="#B07B45" stroke="#96642F" stroke-width="1.5"/>';
        /* 소파 */
        s += '<rect x="198" y="150" width="174" height="52" rx="16" fill="#7FA98B"/>';
        s += '<rect x="203" y="196" width="162" height="40" rx="12" fill="#6E9B7C"/>';
        s += '<rect x="190" y="172" width="24" height="60" rx="12" fill="#7FA98B"/>';
        s += '<rect x="356" y="172" width="24" height="60" rx="12" fill="#7FA98B"/>';
        s += '<rect x="208" y="238" width="10" height="12" rx="2" fill="#8A5A2B"/><rect x="352" y="238" width="10" height="12" rx="2" fill="#8A5A2B"/>';
        /* 스탠드 */
        s += '<line x1="388" y1="88" x2="388" y2="242" stroke="#8A7A6A" stroke-width="4" stroke-linecap="round"/>';
        s += '<ellipse cx="388" cy="243" rx="12" ry="4" fill="#8A7A6A"/>';
        s += '<polygon points="374,52 400,52 396,88 380,88" fill="#FFD98A" stroke="#E0A526" stroke-width="2"/>';
        /* 화분: A 잎 3장 / B 잎 4장 */
        s += '<polygon points="58,208 86,208 81,232 63,232" fill="#D9825B" stroke="#B56241" stroke-width="2"/>';
        s += '<rect x="55" y="203" width="34" height="8" rx="3" fill="#E59575" stroke="#B56241" stroke-width="1.5"/>';
        s += '<line x1="72" y1="203" x2="72" y2="188" stroke="#3F8A5E" stroke-width="3" stroke-linecap="round"/>';
        s += '<ellipse cx="72" cy="180" rx="7" ry="13" fill="#4E9E6B"/>' +
          '<ellipse cx="60" cy="186" rx="6" ry="11" fill="#5BB07B" transform="rotate(-28 60 186)"/>' +
          '<ellipse cx="84" cy="186" rx="6" ry="11" fill="#5BB07B" transform="rotate(28 84 186)"/>';
        if (v.leaves) s += '<ellipse cx="72" cy="166" rx="5" ry="9" fill="#6DBB8C"/>';
        /* 공: A 있음 / B 없음 */
        if (!v.ball) {
          s += '<circle cx="105" cy="262" r="17" fill="#F08A3C" stroke="#C96A26" stroke-width="2"/>' +
            '<path d="M88 262 h34 M105 245 v34 M94 248 q11 14 0 28 M116 248 q-11 14 0 28" stroke="#7A4215" stroke-width="2" fill="none"/>';
        }
        /* 벽 액자: A 똑바로 / B 18° 기울음 */
        var tilt = v.pic ? 18 : 0;
        s += '<g transform="rotate(' + tilt + ' 170 64)">' +
          '<rect x="150" y="48" width="40" height="32" rx="4" fill="#FFFDF6" stroke="#C89A63" stroke-width="3"/>' +
          '<polygon points="155,75 166,59 175,71 180,64 186,75" fill="#8FB79A"/><circle cx="181" cy="56" r="3.5" fill="#FFD23F"/></g>';
        /* 어항: A 금붕어 왼쪽 / B 금붕어 오른쪽 */
        s += '<circle cx="170" cy="194" r="22" fill="#BFE6FA" fill-opacity="0.45" stroke="#7FB8D9" stroke-width="2.5"/>';
        s += '<path d="M149 190 q21 -6 42 0" stroke="#BFE6FA" stroke-width="2" fill="none"/>';
        s += '<circle cx="170" cy="215" r="3" fill="#D9587F"/><circle cx="161" cy="213" r="2.2" fill="#F0A73C"/>';
        var fd = v.fish ? 1 : -1;
        s += '<g transform="translate(170 198) scale(' + fd + ' 1) translate(-170 -198)">' +
          '<ellipse cx="171" cy="198" rx="10" ry="5.5" fill="#F0A73C"/><polygon points="163,198 153,191 153,205" fill="#E8682F"/>' +
          '<circle cx="177" cy="196.5" r="1.7" fill="#263238"/><path d="M168 194 q1 4 0 8" stroke="#FFFFFF" stroke-width="1.2" fill="none"/></g>';
        /* 쿠션: A 줄무늬 / B 점무늬 */
        s += '<rect x="212" y="184" width="32" height="24" rx="6" fill="#F7D9C4" stroke="#E2B79B" stroke-width="2"/>';
        if (v.cushion) s += '<g fill="#E0719B"><circle cx="221" cy="191" r="2.2"/><circle cx="235" cy="191" r="2.2"/><circle cx="221" cy="201" r="2.2"/><circle cx="235" cy="201" r="2.2"/></g>';
        else s += '<path d="M220 185 v22 M230 185 v22 M239 185 v22" stroke="#E2B79B" stroke-width="2"/>';
        /* 고양이: A 주황 / B 회색 */
        var catC = v.cat ? '#9AA0A8' : '#F0A73C', catD = v.cat ? '#7C838C' : '#D98A2B';
        s += '<polygon points="257,136 262,116 270,131" fill="' + catC + '" stroke="' + catD + '" stroke-width="1.5" stroke-linejoin="round"/>' +
          '<polygon points="283,136 278,116 270,131" fill="' + catC + '" stroke="' + catD + '" stroke-width="1.5" stroke-linejoin="round"/>' +
          '<polygon points="260,132 263,122 268,130" fill="#F7C4CF"/><polygon points="280,132 277,122 272,130" fill="#F7C4CF"/>' +
          '<circle cx="270" cy="144" r="15" fill="' + catC + '" stroke="' + catD + '" stroke-width="1.5"/>' +
          '<circle cx="264" cy="142" r="2.2" fill="#3A342A"/><circle cx="276" cy="142" r="2.2" fill="#3A342A"/>' +
          '<polygon points="267,147 273,147 270,151" fill="#E2574C"/>' +
          '<path d="M270 151 q-3 3 -6 2 M270 151 q3 3 6 2" stroke="#3A342A" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
          '<path d="M254 145 l-10 -2 M254 149 l-10 3 M286 145 l10 -2 M286 149 l10 3" stroke="' + catD + '" stroke-width="1.4" stroke-linecap="round"/>';
        /* 시계: A 작음 / B 큼 */
        var cr = v.clock ? 20 : 12;
        s += '<circle cx="350" cy="58" r="' + cr + '" fill="#FFFDF6" stroke="#8A5A2B" stroke-width="' + (cr > 15 ? 4 : 3) + '"/>' +
          '<path d="M350 58 v' + f1(-cr * 0.55) + ' M350 58 l' + f1(cr * 0.45) + ' ' + f1(cr * 0.25) + '" stroke="#3A342A" stroke-width="2.4" stroke-linecap="round"/>' +
          '<circle cx="350" cy="58" r="2" fill="#3A342A"/>';
        return s;
      }
    }
  ];

  function themeOf(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
    return THEMES[0];
  }
  function maxTierOf(age) { var rk = rankOf(age); return rk === 0 ? 1 : (rk === 1 ? 2 : 3); }

  function pickDiffs(theme, age) {
    var mt = maxTierOf(age), out = [];
    for (var i = 0; i < theme.diffs.length; i++) if (theme.diffs[i].tier <= mt) out.push(theme.diffs[i]);
    return out;
  }
  function count(age) { return pickDiffs(THEMES[0], age).length; }

  function checkPath(cx, cy, r) {
    return 'M' + f1(cx - r * 0.34) + ' ' + f1(cy + r * 0.02) + ' L' + f1(cx - r * 0.08) + ' ' + f1(cy + r * 0.28) +
      ' L' + f1(cx + r * 0.38) + ' ' + f1(cy - r * 0.28);
  }

  /* 그림 쌍 만들기: 위(A) 원본 + 아래(B) 선택된 다른 곳만 바꾼 그림 */
  function makeScene(themeId, age) {
    var th = themeOf(themeId), rank = rankOf(age), list = pickDiffs(th, age);
    var diffs = [], flags = {}, i;
    for (i = 0; i < list.length; i++) {
      var d = list[i];
      diffs.push({ key: d.key, label: d.label, tier: d.tier, cx: d.cx, cy: d.cy, r: d.r });
      flags[d.key] = 1;
    }
    var open = '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" class="sd-svg" role="img" aria-label="' + th.name + ' 틀린 그림">';
    return {
      themeId: th.id, name: th.name, icon: th.icon, age: age, rank: rank, diffs: diffs,
      headA: open + th.draw({}, 'a'), headB: open + th.draw(flags, 'b')
    };
  }

  function newSession(themeId, age) {
    var sc = makeScene(themeId, age), found = [];
    for (var i = 0; i < sc.diffs.length; i++) found.push(false);
    return {
      themeId: sc.themeId, age: sc.age, scene: sc, found: found, hintIdx: -1,
      done: false, wrong: 0, cleared: false, foundCount: 0
    };
  }

  function sideSvg(s, side) {
    var sc = s.scene, ds = sc.diffs, out = (side === 'b') ? sc.headB : sc.headA, i, d;
    for (i = 0; i < ds.length; i++) {
      d = ds[i];
      if (s.found[i]) {
        out += '<circle class="sd-ring" cx="' + d.cx + '" cy="' + d.cy + '" r="' + (d.r - 2) + '"/>' +
          '<path class="sd-check" d="' + checkPath(d.cx, d.cy, d.r - 2) + '"/>';
      }
    }
    if (s.hintIdx >= 0 && !s.found[s.hintIdx]) {
      d = ds[s.hintIdx];
      out += '<circle class="sd-hint" cx="' + d.cx + '" cy="' + d.cy + '" r="' + (d.r + 2) + '"/>';
    }
    for (i = 0; i < ds.length; i++) {
      d = ds[i];
      out += '<circle class="sd-hit" data-sdi="' + i + '" cx="' + d.cx + '" cy="' + d.cy + '" r="' + d.r +
        '" fill="none" pointer-events="all"/>';
    }
    out += '</svg>';
    return out;
  }
  /* 양쪽 그림 SVG — 위(A)와 아래(B)에 같은 번호(data-sdi)의 히트 원 */
  function svgs(s) { return { a: sideSvg(s, 'a'), b: sideSvg(s, 'b') }; }

  function finishIfDone(s) {
    var all = true;
    for (var i = 0; i < s.found.length; i++) if (!s.found[i]) all = false;
    if (all) {
      s.done = true;
      s.cleared = BG.Progress.clear('spotdiff', s.themeId);
      return true;
    }
    return false;
  }

  /* 어느 쪽 그림이든 다른 곳 하나 콕 — 다음 터치(정답·오답)에서 힌트는 풀린다 */
  function tap(s, idx) {
    if (s.done) return { ok: false, already: false, done: true, cleared: false, idx: idx };
    s.hintIdx = -1;
    if (idx < 0 || idx >= s.scene.diffs.length) return { ok: false, already: false, done: false, cleared: false, idx: -1 };
    if (s.found[idx]) return { ok: false, already: true, done: false, cleared: false, idx: idx };
    s.found[idx] = true;
    s.foundCount++;
    var d = s.scene.diffs[idx];
    var done = finishIfDone(s);
    return {
      ok: true, already: false, done: done, cleared: s.cleared, idx: idx,
      label: d.label, left: s.scene.diffs.length - s.foundCount, stars: BG.Progress.stars()
    };
  }
  function wrong(s) { s.hintIdx = -1; s.wrong++; return { ok: false, wrong: true }; }

  /* 좌표 터치 판정(테스트용): side('a'|'b') 그림 위 (x,y) — 어느 쪽이든 같은 곳이면 인정 */
  function tapAt(s, side, x, y) {
    var ds = s.scene.diffs, best = -1, bd = 1e9, foundHit = -1;
    for (var i = 0; i < ds.length; i++) {
      var dx = x - ds[i].cx, dy = y - ds[i].cy, d = Math.sqrt(dx * dx + dy * dy);
      if (d <= ds[i].r) {
        if (!s.found[i]) { if (d < bd) { bd = d; best = i; } }
        else if (foundHit < 0) foundHit = i;
      }
    }
    if (best >= 0) { var res = tap(s, best); res.side = side; return res; }
    if (foundHit >= 0) { s.hintIdx = -1; return { ok: false, already: true, done: false, cleared: false, idx: foundHit, side: side }; }
    return wrong(s);
  }

  /* 💡 힌트: 아직 못 찾은 다른 곳 1곳(누를 때마다 다음 것) — 양쪽 그림에 동시에 반짝임 */
  function hint(s) {
    if (s.done) return -1;
    var n = s.scene.diffs.length;
    for (var k = 1; k <= n; k++) {
      var i = (s.hintIdx + k + n) % n;
      if (!s.found[i]) { s.hintIdx = i; return i; }
    }
    return -1;
  }

  return {
    W: W, H: H, THEMES: THEMES, themeOf: themeOf, rankOf: rankOf, count: count,
    pickDiffs: pickDiffs, makeScene: makeScene, newSession: newSession, svgs: svgs,
    tap: tap, wrong: wrong, tapAt: tapAt, hint: hint
  };
})();
