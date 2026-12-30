/* 숨은 그림 찾기 — 인라인 SVG 장면 4테마 × 연령별 목표(5~6: 3 / 7~8: 5 / 9~10: 7)
   자동 힌트 없음 — 💡 힌트 버튼을 누를 때만 아직 못 찾은 1곳 주변이 은은하게 반짝인다. */
var HIDD = (function () {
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

  /* ================= 4개 테마 장면 =================
     targets: tier 1(5~6세 첫 목표) / 2(7~8세 추가) / 3(9~10세 추가).
     각 목표의 히트 원(cx,cy,r)이 그림 전체를 덮고 서로 겹치지 않게 배치했다. */
  var THEMES = [
    {
      id: 'forest', name: '숲속 소풍', icon: '🌳', desc: '나무와 돗자리 사이',
      bg: function (rank) {
        var s = '<defs><linearGradient id="hFsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BDE7F7"/><stop offset="1" stop-color="#F3F9E7"/></linearGradient></defs>';
        s += '<rect x="0" y="0" width="400" height="300" fill="url(#hFsky)"/>';
        s += '<g stroke="#FFD76A" stroke-width="3" stroke-linecap="round">';
        for (var i = 0; i < 8; i++) {
          var a = i * Math.PI / 4;
          s += '<line x1="' + f1(330 + 28 * Math.cos(a)) + '" y1="' + f1(52 + 28 * Math.sin(a)) + '" x2="' + f1(330 + 37 * Math.cos(a)) + '" y2="' + f1(52 + 37 * Math.sin(a)) + '"/>';
        }
        s += '</g><circle cx="330" cy="52" r="22" fill="#FFE082" stroke="#FFD76A" stroke-width="2"/>';
        s += cloud(118, 38, 1) + cloud(214, 44, 0.75);
        s += '<path d="M0 190 Q80 140 175 186 T400 175 L400 300 L0 300 Z" fill="#9AD88A"/>';
        s += tree(55, 218, 1) + tree(352, 214, 0.9);
        s += '<path d="M0 208 Q100 196 200 208 T400 204 L400 300 L0 300 Z" fill="#B4E39C"/>';
        s += '<path d="M150 212 l 3 -8 l 3 8 M280 246 l 3 -8 l 3 8 M365 272 l 3 -8 l 3 8" stroke="#7BBF6A" stroke-width="2" fill="none" stroke-linecap="round"/>';
        /* 소풍 돗자리 */
        s += '<polygon points="176,212 352,212 362,282 160,282" fill="#F8DCC8" stroke="#E3BFA6" stroke-width="2"/>';
        s += '<g stroke="#E88C7B" stroke-width="3" opacity="0.55">' +
          '<line x1="196" y1="212" x2="186" y2="282"/><line x1="226" y1="212" x2="222" y2="282"/><line x1="256" y1="212" x2="258" y2="282"/>' +
          '<line x1="286" y1="212" x2="294" y2="282"/><line x1="316" y1="212" x2="330" y2="282"/>' +
          '<line x1="170" y1="232" x2="356" y2="232"/><line x1="165" y1="256" x2="360" y2="256"/></g>';
        /* 바구니 */
        s += '<path d="M322 210 Q338 180 354 210" stroke="#B07B45" stroke-width="5" fill="none" stroke-linecap="round"/>';
        s += '<rect x="318" y="206" width="40" height="28" rx="5" fill="#C98F52" stroke="#A97440" stroke-width="2"/>';
        s += '<path d="M328 207 v26 M338 207 v26 M348 207 v26" stroke="#A97440" stroke-width="2"/>';
        if (rank >= 1) {
          s += flower(372, 276, '#F48FB1', 0.9) + flower(124, 288, '#FFD23F', 0.8);
          s += '<path d="M204 72 q5 -6 10 0 q5 -6 10 0" stroke="#7A8B99" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
        }
        if (rank >= 2) {
          /* 유사 모양 섞기: 작은 빨간 열매 · 작은 별 */
          s += '<circle cx="150" cy="284" r="4.5" fill="#E2574C"/><circle cx="159" cy="286" r="4" fill="#E2574C"/><circle cx="148" cy="280" r="1.5" fill="#7BBF6A"/>';
          s += star(26, 204, 9, '#FFD23F', '#E0A526');
        }
        return s;
      },
      targets: [
        { key: 'apple', name: '사과', icon: '🍎', tier: 1, cx: 235, cy: 225, r: 30, svg:
          '<circle cx="235" cy="226" r="14" fill="#E2574C"/><circle cx="230" cy="221" r="4" fill="#F58C80" opacity="0.8"/>' +
          '<path d="M235 213 q3 -8 9 -8" stroke="#6B4423" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
          '<ellipse cx="243" cy="209" rx="6" ry="3" fill="#5CAE6B" transform="rotate(-25 243 209)"/>' },
        { key: 'mushroom', name: '버섯', icon: '🍄', tier: 1, cx: 92, cy: 240, r: 30, svg:
          '<rect x="86" y="240" width="12" height="20" rx="4" fill="#FFF3DC" stroke="#E3C9A3" stroke-width="1.5"/>' +
          '<path d="M70 242 Q92 212 114 242 Z" fill="#E2574C" stroke="#C74235" stroke-width="2"/>' +
          '<circle cx="82" cy="233" r="3.5" fill="#FFFDF6"/><circle cx="96" cy="227" r="4" fill="#FFFDF6"/><circle cx="104" cy="237" r="3" fill="#FFFDF6"/>' },
        { key: 'rabbit', name: '토끼', icon: '🐰', tier: 1, cx: 140, cy: 200, r: 30, svg:
          '<ellipse cx="133" cy="181" rx="5" ry="14" fill="#FFFDF6" stroke="#D9CDBB" stroke-width="1.5"/>' +
          '<ellipse cx="147" cy="181" rx="5" ry="14" fill="#FFFDF6" stroke="#D9CDBB" stroke-width="1.5"/>' +
          '<ellipse cx="133" cy="182" rx="2" ry="8" fill="#F7C4CF"/><ellipse cx="147" cy="182" rx="2" ry="8" fill="#F7C4CF"/>' +
          '<circle cx="140" cy="200" r="13" fill="#FFFDF6" stroke="#D9CDBB" stroke-width="1.5"/>' +
          '<ellipse cx="140" cy="218" rx="13" ry="12" fill="#FFFDF6" stroke="#D9CDBB" stroke-width="1.5"/>' +
          '<circle cx="135" cy="199" r="1.8" fill="#3A342A"/><circle cx="145" cy="199" r="1.8" fill="#3A342A"/>' +
          '<circle cx="140" cy="203" r="2.2" fill="#F08C9B"/>' },
        { key: 'butterfly', name: '나비', icon: '🦋', tier: 2, cx: 300, cy: 120, r: 26, svg:
          '<ellipse cx="291" cy="113" rx="11" ry="14" fill="#F7A8C4" transform="rotate(-22 291 113)"/>' +
          '<ellipse cx="309" cy="113" rx="11" ry="14" fill="#F7A8C4" transform="rotate(22 309 113)"/>' +
          '<ellipse cx="292" cy="127" rx="8" ry="10" fill="#FFD166" transform="rotate(-18 292 127)"/>' +
          '<ellipse cx="308" cy="127" rx="8" ry="10" fill="#FFD166" transform="rotate(18 308 127)"/>' +
          '<line x1="300" y1="104" x2="300" y2="136" stroke="#5A4632" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M300 105 q-5 -8 -9 -9 M300 105 q5 -8 9 -9" stroke="#5A4632" stroke-width="2" fill="none" stroke-linecap="round"/>' +
          '<circle cx="292" cy="113" r="3" fill="#FFFDF6" opacity="0.85"/><circle cx="308" cy="113" r="3" fill="#FFFDF6" opacity="0.85"/>' },
        { key: 'acorn', name: '도토리', icon: '🌰', tier: 2, cx: 44, cy: 272, r: 26, svg:
          '<ellipse cx="44" cy="277" rx="9" ry="11" fill="#C88A4B"/>' +
          '<path d="M33 270 Q44 258 55 270 Z" fill="#8A5A2B"/>' +
          '<path d="M44 261 q1 -5 4 -6" stroke="#6B4423" stroke-width="2.2" fill="none" stroke-linecap="round"/>' },
        { key: 'star', name: '별', icon: '⭐', tier: 3, cx: 278, cy: 188, r: 23, svg: star(278, 188, 13, '#FFD23F', '#E0A526') },
        { key: 'ladybug', name: '무당벌레', icon: '🐞', tier: 3, cx: 205, cy: 275, r: 23, svg:
          '<circle cx="205" cy="275" r="7.5" fill="#E2574C"/><circle cx="205" cy="270" r="3" fill="#2C2B26"/>' +
          '<line x1="205" y1="270" x2="205" y2="283" stroke="#2C2B26" stroke-width="1.4"/>' +
          '<circle cx="202" cy="277" r="1.5" fill="#2C2B26"/><circle cx="208" cy="277" r="1.5" fill="#2C2B26"/>' +
          '<circle cx="203" cy="272" r="1.2" fill="#2C2B26"/><circle cx="207" cy="272" r="1.2" fill="#2C2B26"/>' }
      ]
    },
    {
      id: 'sea', name: '바닷속 탐험', icon: '🌊', desc: '물고기와 산호 사이',
      bg: function (rank) {
        var s = '<defs><linearGradient id="hSsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FC7EA"/><stop offset="1" stop-color="#1F64A8"/></linearGradient></defs>';
        s += '<rect x="0" y="0" width="400" height="300" fill="url(#hSsea)"/>';
        s += '<polygon points="110,0 170,0 250,300 140,300" fill="#FFFFFF" opacity="0.10"/>';
        s += '<polygon points="250,0 285,0 390,300 320,300" fill="#FFFFFF" opacity="0.08"/>';
        s += '<path d="M0 14 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#BDEBF7" stroke-width="4" fill="none" opacity="0.5"/>';
        s += '<path d="M0 252 Q60 238 120 250 T260 248 T400 244 L400 300 L0 300 Z" fill="#F2DEA6"/>';
        s += '<circle cx="150" cy="272" r="2" fill="#DCC488"/><circle cx="230" cy="284" r="2.5" fill="#DCC488"/><circle cx="345" cy="278" r="2" fill="#DCC488"/>';
        s += '<path d="M24 252 Q12 218 26 190 Q40 218 32 252 Z" fill="#3F9A6A"/>';
        s += '<path d="M44 254 Q34 228 46 208 Q58 230 52 254 Z" fill="#57B07E"/>';
        s += '<ellipse cx="190" cy="262" rx="26" ry="14" fill="#4A7A9A"/><ellipse cx="176" cy="256" rx="12" ry="7" fill="#6A9BB8"/>';
        s += '<g stroke="#F08CA8" stroke-width="7" stroke-linecap="round" fill="none"><path d="M368 246 v-26 m0 10 l-12 -10 m0 -2 l12 -12 m0 6 l11 -9"/></g>';
        s += '<g stroke="#FFB38A" stroke-width="5" stroke-linecap="round" fill="none"><path d="M382 248 v-18 m0 4 l9 -8"/></g>';
        if (rank >= 1) {
          s += '<circle cx="150" cy="60" r="6" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.55"/>';
          s += '<circle cx="168" cy="42" r="4" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.55"/>';
          s += '<circle cx="300" cy="110" r="5" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.5"/>';
          s += '<path d="M200 252 Q206 232 212 218 Q218 232 214 252 Z" fill="#3F9A6A"/>';
        }
        if (rank >= 2) {
          /* 유사 모양 섞기: 작은 초록 물고기 2마리 · 작은 불가사리 */
          s += '<g opacity="0.9"><ellipse cx="60" cy="88" rx="11" ry="6.5" fill="#7FD1B9"/><polygon points="70,88 79,82 79,94" fill="#5BB89F"/><circle cx="54" cy="86" r="1.6" fill="#234"/></g>';
          s += '<g opacity="0.9"><ellipse cx="268" cy="214" rx="10" ry="6" fill="#7FD1B9"/><polygon points="277,214 285,209 285,219" fill="#5BB89F"/><circle cx="263" cy="212.5" r="1.5" fill="#234"/></g>';
          s += '<polygon points="' + starPts(365, 283, 8, 3.5, 5) + '" fill="#F48FB1" opacity="0.85"/>';
        }
        return s;
      },
      targets: [
        { key: 'fish', name: '물고기', icon: '🐠', tier: 1, cx: 172, cy: 116, r: 30, svg:
          '<ellipse cx="166" cy="116" rx="24" ry="16" fill="#FF8A4C"/>' +
          '<polygon points="190,116 202,105 202,127" fill="#E8682F"/>' +
          '<path d="M158 100 Q168 88 178 100 Z" fill="#E8682F"/>' +
          '<path d="M170 101 Q178 108 178 116 M162 132 Q172 126 176 118" stroke="#FFD0A8" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
          '<circle cx="152" cy="111" r="5" fill="#FFFDF6"/><circle cx="151" cy="111" r="2.5" fill="#263238"/>' +
          '<path d="M145 120 q3 3 7 1" stroke="#B34A1E" stroke-width="2" fill="none" stroke-linecap="round"/>' },
        { key: 'starfish', name: '불가사리', icon: '🌟', tier: 1, cx: 100, cy: 258, r: 30, svg:
          '<polygon points="' + starPts(100, 258, 19, 8.5, 5) + '" fill="#F48FB1" stroke="#D9587F" stroke-width="2" stroke-linejoin="round"/>' +
          '<circle cx="100" cy="258" r="4" fill="#FFE1EC"/><circle cx="96" cy="252" r="1.5" fill="#D9587F"/><circle cx="104" cy="252" r="1.5" fill="#D9587F"/><circle cx="100" cy="246" r="1.5" fill="#D9587F"/>' },
        { key: 'shell', name: '조개', icon: '🐚', tier: 1, cx: 300, cy: 255, r: 30, svg:
          '<path d="M272 272 Q300 232 328 272 Q320 280 310 272 Q300 282 290 272 Q280 280 272 272 Z" fill="#FFD9C7" stroke="#E0A97C" stroke-width="2"/>' +
          '<path d="M300 242 L284 268 M300 242 L300 274 M300 242 L316 268 M294 256 L286 270 M306 256 L314 270" stroke="#E0A97C" stroke-width="1.6" fill="none"/>' +
          '<rect x="288" y="272" width="24" height="7" rx="3" fill="#F3C1A8" stroke="#E0A97C" stroke-width="1.6"/>' },
        { key: 'octopus', name: '문어', icon: '🐙', tier: 2, cx: 320, cy: 136, r: 26, svg:
          '<ellipse cx="320" cy="126" rx="15" ry="13" fill="#A57BD8"/>' +
          '<circle cx="314" cy="125" r="3.5" fill="#FFFDF6"/><circle cx="326" cy="125" r="3.5" fill="#FFFDF6"/>' +
          '<circle cx="315" cy="125" r="1.7" fill="#2C2B26"/><circle cx="327" cy="125" r="1.7" fill="#2C2B26"/>' +
          '<path d="M316 135 q-2 4 1 5" stroke="#7A55AC" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
          '<g stroke="#A57BD8" stroke-width="5" stroke-linecap="round" fill="none">' +
          '<path d="M308 134 q-7 12 0 16 q5 -1 2 -7"/><path d="M315 137 q-3 14 3 19 q5 -2 1 -10"/>' +
          '<path d="M323 138 q0 15 5 19 q5 -3 0 -11"/><path d="M330 135 q6 12 1 18 q-5 -2 -2 -8"/>' +
          '<path d="M336 131 q9 10 5 16 q-5 0 -3 -7"/></g>' },
        { key: 'crab', name: '게', icon: '🦀', tier: 2, cx: 58, cy: 220, r: 26, svg:
          '<ellipse cx="58" cy="224" rx="15" ry="10" fill="#E2574C"/>' +
          '<line x1="51" y1="216" x2="48" y2="209" stroke="#C74235" stroke-width="2"/><line x1="65" y1="216" x2="68" y2="209" stroke="#C74235" stroke-width="2"/>' +
          '<circle cx="48" cy="207" r="3" fill="#FFFDF6"/><circle cx="68" cy="207" r="3" fill="#FFFDF6"/><circle cx="48" cy="207" r="1.4" fill="#263238"/><circle cx="68" cy="207" r="1.4" fill="#263238"/>' +
          '<path d="M45 220 q-7 -5 -10 0 q5 5 12 2 M71 220 q7 -5 10 0 q-5 5 -12 2" fill="#E2574C" stroke="#C74235" stroke-width="1.5"/>' +
          '<path d="M44 228 l-8 5 M46 232 l-6 6 M72 228 l8 5 M70 232 l6 6" stroke="#C74235" stroke-width="2" stroke-linecap="round"/>' +
          '<path d="M53 224 q2 3 5 0 q2 3 5 0" stroke="#C74235" stroke-width="1.6" fill="none"/>' },
        { key: 'tinyfish', name: '작은 물고기', icon: '🐟', tier: 3, cx: 232, cy: 66, r: 23, svg:
          '<ellipse cx="230" cy="66" rx="12" ry="7.5" fill="#5BC0F8"/><polygon points="241,66 250,60 250,72" fill="#3A9AD0"/>' +
          '<circle cx="224" cy="64" r="2" fill="#FFFDF6"/><circle cx="224" cy="64" r="1" fill="#1B3A4B"/>' +
          '<path d="M232 60 Q236 66 232 72" stroke="#BFE6FA" stroke-width="1.6" fill="none"/>' },
        { key: 'jellyfish', name: '해파리', icon: '🪼', tier: 3, cx: 356, cy: 61, r: 23, svg:
          '<path d="M340 62 Q356 38 372 62 Z" fill="#FFB3D9" opacity="0.92" stroke="#F58CC0" stroke-width="2"/>' +
          '<path d="M346 62 q-3 9 2 15 M353 62 q-2 11 2 17 M360 62 q2 11 -1 17 M367 62 q3 9 -2 15" stroke="#F58CC0" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
          '<circle cx="350" cy="54" r="2" fill="#FFFDF6" opacity="0.8"/><circle cx="361" cy="52" r="2.5" fill="#FFFDF6" opacity="0.8"/>' }
      ]
    },
    {
      id: 'park', name: '놀이공원', icon: '🎡', desc: '관람차와 텐트 사이',
      bg: function (rank) {
        var s = '<defs><linearGradient id="hPsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BDE3FF"/><stop offset="1" stop-color="#FFF3E0"/></linearGradient></defs>';
        s += '<rect x="0" y="0" width="400" height="300" fill="url(#hPsky)"/>';
        s += cloud(70, 54, 0.9) + cloud(368, 124, 0.65);
        /* 만국기 줄 */
        s += '<path d="M0 20 Q200 34 400 20" stroke="#C9B79C" stroke-width="2" fill="none"/>';
        var cols = ['#E2574C', '#F0A73C', '#4E9C8F', '#7C5CBF', '#3E7FA8', '#F48FB1'];
        for (var i = 0; i < 10; i++) {
          var fx = 14 + i * 41, t = fx / 400, fy = 20 + 28 * t * (1 - t);
          s += '<polygon points="' + f1(fx) + ',' + f1(fy) + ' ' + f1(fx + 13) + ',' + f1(fy) + ' ' + f1(fx + 6.5) + ',' + f1(fy + 12) + '" fill="' + cols[i % cols.length] + '"/>';
        }
        /* 관람차 */
        s += '<circle cx="110" cy="136" r="66" fill="none" stroke="#8A7A6A" stroke-width="4"/>';
        s += '<circle cx="110" cy="136" r="58" fill="none" stroke="#B7A692" stroke-width="1.5"/>';
        for (i = 0; i < 8; i++) {
          var a = i * Math.PI / 4;
          s += '<line x1="110" y1="136" x2="' + f1(110 + 66 * Math.cos(a)) + '" y2="' + f1(136 + 66 * Math.sin(a)) + '" stroke="#B7A692" stroke-width="2"/>';
        }
        var cc = ['#E2574C', '#F0A73C', '#4E9C8F', '#7C5CBF', '#3E7FA8', '#F48FB1', '#7FA35A', '#D9793E'];
        for (i = 0; i < 8; i++) {
          a = i * Math.PI / 4;
          var bx = 110 + 66 * Math.cos(a), by = 136 + 66 * Math.sin(a);
          s += '<rect x="' + f1(bx - 8) + '" y="' + f1(by - 2) + '" width="16" height="14" rx="3" fill="' + cc[i] + '" stroke="#FFFFFF" stroke-width="1.5"/>';
        }
        s += '<path d="M110 136 L78 236 M110 136 L142 236" stroke="#8A7A6A" stroke-width="5" stroke-linecap="round"/>';
        /* 텐트 */
        s += '<polygon points="322,104 288,232 356,232" fill="#F7B7C9" stroke="#E78AA6" stroke-width="2"/>';
        s += '<polygon points="322,116 306,220 338,220" fill="#FFFDF6" opacity="0.8"/>';
        s += '<line x1="322" y1="104" x2="322" y2="84" stroke="#8A7A6A" stroke-width="3"/><polygon points="322,84 340,90 322,96" fill="#F0A73C"/>';
        /* 잔디 */
        s += '<path d="M0 232 Q100 224 200 232 T400 230 L400 300 L0 300 Z" fill="#9FD889"/>';
        s += '<path d="M30 246 l 3 -8 l 3 8 M188 278 l 3 -8 l 3 8 M372 260 l 3 -8 l 3 8" stroke="#7BBF6A" stroke-width="2" fill="none" stroke-linecap="round"/>';
        if (rank >= 1) {
          s += '<ellipse cx="26" cy="228" rx="22" ry="12" fill="#7BBF6A"/><ellipse cx="340" cy="228" rx="18" ry="10" fill="#7BBF6A"/>';
          s += flower(34, 266, '#F48FB1', 0.9) + flower(122, 282, '#FFD23F', 0.8);
        }
        if (rank >= 2) {
          /* 유사 모양 섞기: 작은 별 · 작은 아이스크림 */
          s += star(52, 100, 9, '#FFD23F', '#E0A526');
          s += '<polygon points="35,284 45,284 40,296" fill="#E0A05A"/><circle cx="40" cy="281" r="5.5" fill="#FFB3C7"/>';
        }
        return s;
      },
      targets: [
        { key: 'balloon', name: '풍선', icon: '🎈', tier: 1, cx: 200, cy: 78, r: 30, svg:
          '<ellipse cx="200" cy="66" rx="17" ry="20" fill="#E2574C"/><ellipse cx="194" cy="59" rx="5" ry="7" fill="#F58C80" opacity="0.75"/>' +
          '<polygon points="196,85 204,85 200,91" fill="#C74235"/>' +
          '<path d="M200 91 q4 6 -1 11" stroke="#8A7A6A" stroke-width="2" fill="none" stroke-linecap="round"/>' },
        { key: 'icecream', name: '아이스크림', icon: '🍦', tier: 1, cx: 260, cy: 199, r: 30, svg:
          '<polygon points="251,201 269,201 260,228" fill="#E0A05A" stroke="#C98945" stroke-width="1.5"/>' +
          '<circle cx="260" cy="190" r="13" fill="#FFB3C7" stroke="#F58FB0" stroke-width="1.5"/>' +
          '<circle cx="260" cy="175" r="4.5" fill="#E2574C"/>' +
          '<path d="M251 182 q9 6 18 0" stroke="#F58FB0" stroke-width="1.6" fill="none"/>' },
        { key: 'teddy', name: '곰돌이', icon: '🧸', tier: 1, cx: 150, cy: 251, r: 30, svg:
          '<circle cx="138" cy="235" r="6" fill="#C89A63"/><circle cx="162" cy="235" r="6" fill="#C89A63"/>' +
          '<circle cx="138" cy="235" r="3" fill="#E3BE8F"/><circle cx="162" cy="235" r="3" fill="#E3BE8F"/>' +
          '<ellipse cx="150" cy="268" rx="12" ry="9" fill="#C89A63"/>' +
          '<circle cx="150" cy="246" r="14" fill="#C89A63"/>' +
          '<ellipse cx="150" cy="251" rx="6" ry="4.5" fill="#F1D7B0"/>' +
          '<circle cx="145" cy="244" r="1.8" fill="#3A2A18"/><circle cx="155" cy="244" r="1.8" fill="#3A2A18"/>' +
          '<ellipse cx="150" cy="249" rx="2" ry="1.5" fill="#5A3A1E"/>' },
        { key: 'lollipop', name: '사탕', icon: '🍭', tier: 2, cx: 350, cy: 215, r: 26, svg:
          '<line x1="350" y1="218" x2="350" y2="238" stroke="#E8D9C0" stroke-width="4" stroke-linecap="round"/>' +
          '<circle cx="350" cy="206" r="13" fill="#FFE1EC" stroke="#F07AA8" stroke-width="2.5"/>' +
          '<path d="M350 206 a3 3 0 1 1 -3 -3 a6 6 0 1 1 6 6 a9 9 0 1 1 -9 -9" stroke="#F07AA8" stroke-width="2" fill="none" stroke-linecap="round"/>' },
        { key: 'popcorn', name: '팝콘', icon: '🍿', tier: 2, cx: 90, cy: 257, r: 26, svg:
          '<polygon points="78,252 102,252 99,277 81,277" fill="#FFFDF6" stroke="#E2574C" stroke-width="2.2"/>' +
          '<line x1="86" y1="254" x2="87" y2="275" stroke="#E2574C" stroke-width="2"/><line x1="95" y1="254" x2="94" y2="275" stroke="#E2574C" stroke-width="2"/>' +
          '<circle cx="84" cy="248" r="5" fill="#FFF3C4" stroke="#E8C98A" stroke-width="1.5"/><circle cx="92" cy="244" r="6" fill="#FFF3C4" stroke="#E8C98A" stroke-width="1.5"/>' +
          '<circle cx="100" cy="248" r="5" fill="#FFF3C4" stroke="#E8C98A" stroke-width="1.5"/><circle cx="88" cy="242" r="4" fill="#FFF3C4" stroke="#E8C98A" stroke-width="1.5"/>' +
          '<circle cx="96" cy="241" r="4" fill="#FFF3C4" stroke="#E8C98A" stroke-width="1.5"/>' },
        { key: 'note', name: '음표', icon: '🎵', tier: 3, cx: 228, cy: 131, r: 23, svg:
          '<ellipse cx="219" cy="143" rx="6" ry="4.5" fill="#3E7FA8" transform="rotate(-20 219 143)"/>' +
          '<ellipse cx="238" cy="138" rx="6" ry="4.5" fill="#3E7FA8" transform="rotate(-20 238 138)"/>' +
          '<line x1="224" y1="141" x2="224" y2="120" stroke="#3E7FA8" stroke-width="3"/><line x1="243" y1="136" x2="243" y2="116" stroke="#3E7FA8" stroke-width="3"/>' +
          '<polygon points="223,115 244,111 244,119 223,123" fill="#3E7FA8"/>' },
        { key: 'star', name: '별', icon: '⭐', tier: 3, cx: 300, cy: 90, r: 23, svg: star(300, 90, 13, '#FFD23F', '#E0A526') }
      ]
    },
    {
      id: 'room', name: '아늑한 거실', icon: '🏠', desc: '소파와 창문 사이',
      bg: function (rank) {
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
        s += '<rect x="35" y="35" width="100" height="85" rx="8" fill="#BFE6F5" stroke="#FFFDF6" stroke-width="5"/>';
        s += '<path d="M85 38 v80 M38 77 h94" stroke="#FFFDF6" stroke-width="4"/>';
        s += '<path d="M35 36 q-12 30 0 60 M135 36 q12 30 0 60" fill="#F7B7A3" stroke="#E89A82" stroke-width="2"/>';
        s += '<rect x="28" y="118" width="114" height="8" rx="4" fill="#FFFDF6" stroke="#E3D3BE" stroke-width="1.5"/>';
        /* 작은 책장 */
        s += '<rect x="6" y="176" width="38" height="54" rx="4" fill="#B07B45" stroke="#96642F" stroke-width="2"/>';
        s += '<rect x="10" y="186" width="30" height="6" fill="#E2574C"/><rect x="10" y="194" width="30" height="6" fill="#3E7FA8"/>' +
          '<rect x="10" y="202" width="24" height="6" fill="#F0A73C"/><rect x="10" y="214" width="30" height="6" fill="#7FA35A"/>';
        /* 소파 */
        s += '<rect x="200" y="150" width="168" height="52" rx="16" fill="#7FA98B"/>';
        s += '<rect x="205" y="196" width="158" height="40" rx="12" fill="#6E9B7C"/>';
        s += '<rect x="192" y="172" width="24" height="60" rx="12" fill="#7FA98B"/>';
        s += '<rect x="352" y="172" width="24" height="60" rx="12" fill="#7FA98B"/>';
        s += '<rect x="210" y="238" width="10" height="12" rx="2" fill="#8A5A2B"/><rect x="352" y="238" width="10" height="12" rx="2" fill="#8A5A2B"/>';
        /* 러그 */
        s += '<ellipse cx="115" cy="264" rx="95" ry="25" fill="#F3C6A5" stroke="#E2A985" stroke-width="2"/>';
        s += '<ellipse cx="115" cy="264" rx="70" ry="17" fill="none" stroke="#E8B08E" stroke-width="2" stroke-dasharray="6 5"/>';
        /* 스탠드 */
        s += '<line x1="388" y1="88" x2="388" y2="242" stroke="#8A7A6A" stroke-width="4" stroke-linecap="round"/>';
        s += '<ellipse cx="388" cy="243" rx="11" ry="4" fill="#8A7A6A"/>';
        s += '<polygon points="376,54 399,54 395,88 380,88" fill="#FFD98A" stroke="#E0A526" stroke-width="2"/>';
        if (rank >= 1) {
          s += '<rect x="165" y="38" width="52" height="44" rx="6" fill="#FFFDF6" stroke="#C89A63" stroke-width="3"/>';
          s += '<polygon points="171,76 186,54 198,70 206,62 212,76" fill="#8FB79A"/><circle cx="204" cy="50" r="4" fill="#FFD23F"/>';
        }
        if (rank >= 2) {
          /* 유사 모양 섞기: 작은 공 · 장난감 블록 */
          s += '<circle cx="45" cy="278" r="7" fill="#F08A3C" stroke="#C96A26" stroke-width="1.5"/><path d="M38 278 h14 M45 271 v14" stroke="#7A4215" stroke-width="1.4"/>';
          s += '<rect x="282" y="280" width="13" height="13" rx="2" fill="#7C5CBF"/><circle cx="288" cy="280" r="2" fill="#B56BA8"/><circle cx="282" cy="286" r="2" fill="#FFD23F"/>';
        }
        return s;
      },
      targets: [
        { key: 'cat', name: '고양이', icon: '🐱', tier: 1, cx: 270, cy: 148, r: 30, svg:
          '<polygon points="257,140 262,122 270,137" fill="#F0A73C" stroke="#D98A2B" stroke-width="1.5" stroke-linejoin="round"/>' +
          '<polygon points="283,140 278,122 270,137" fill="#F0A73C" stroke="#D98A2B" stroke-width="1.5" stroke-linejoin="round"/>' +
          '<polygon points="260,136 263,126 268,134" fill="#F7C4CF"/><polygon points="280,136 277,126 272,134" fill="#F7C4CF"/>' +
          '<circle cx="270" cy="150" r="15" fill="#F0A73C" stroke="#D98A2B" stroke-width="1.5"/>' +
          '<circle cx="264" cy="148" r="2.2" fill="#3A342A"/><circle cx="276" cy="148" r="2.2" fill="#3A342A"/>' +
          '<polygon points="267,153 273,153 270,157" fill="#E2574C"/>' +
          '<path d="M270 157 q-3 3 -6 2 M270 157 q3 3 6 2" stroke="#3A342A" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
          '<path d="M254 151 l-10 -2 M254 155 l-10 3 M286 151 l10 -2 M286 155 l10 3" stroke="#B5782C" stroke-width="1.4" stroke-linecap="round"/>' },
        { key: 'ball', name: '공', icon: '🏀', tier: 1, cx: 100, cy: 255, r: 30, svg:
          '<circle cx="100" cy="255" r="18" fill="#F08A3C" stroke="#C96A26" stroke-width="2"/>' +
          '<path d="M82 255 h36 M100 237 v36 M88 240 q12 15 0 30 M112 240 q-12 15 0 30" stroke="#7A4215" stroke-width="2" fill="none"/>' },
        { key: 'plant', name: '화분', icon: '🪴', tier: 1, cx: 80, cy: 193, r: 30, svg:
          '<polygon points="66,196 94,196 89,222 71,222" fill="#D9825B" stroke="#B56241" stroke-width="2"/>' +
          '<rect x="63" y="191" width="34" height="8" rx="3" fill="#E59575" stroke="#B56241" stroke-width="1.5"/>' +
          '<line x1="80" y1="191" x2="80" y2="172" stroke="#3F8A5E" stroke-width="3" stroke-linecap="round"/>' +
          '<ellipse cx="80" cy="177" rx="7" ry="13" fill="#4E9E6B"/>' +
          '<ellipse cx="68" cy="181" rx="6" ry="11" fill="#5BB07B" transform="rotate(-28 68 181)"/>' +
          '<ellipse cx="92" cy="181" rx="6" ry="11" fill="#5BB07B" transform="rotate(28 92 181)"/>' },
        { key: 'book', name: '책', icon: '📚', tier: 2, cx: 165, cy: 252, r: 26, svg:
          '<rect x="148" y="240" width="36" height="9" rx="2" fill="#3E7FA8"/>' +
          '<rect x="150" y="249" width="32" height="9" rx="2" fill="#E2574C"/>' +
          '<rect x="146" y="258" width="38" height="9" rx="2" fill="#F0A73C"/>' +
          '<path d="M154 244 h24 M156 253 h20 M152 262 h26" stroke="#FFFDF6" stroke-width="1.6" opacity="0.7"/>' },
        { key: 'clock', name: '시계', icon: '🕰️', tier: 2, cx: 350, cy: 60, r: 26, svg:
          '<circle cx="350" cy="60" r="17" fill="#FFFDF6" stroke="#8A5A2B" stroke-width="4"/>' +
          '<path d="M350 60 v-9 M350 60 l7 4" stroke="#3A342A" stroke-width="2.5" stroke-linecap="round"/>' +
          '<circle cx="350" cy="60" r="2" fill="#3A342A"/>' +
          '<line x1="350" y1="36" x2="350" y2="42" stroke="#8A5A2B" stroke-width="3"/>' +
          '<circle cx="350" cy="33" r="3" fill="#8A5A2B"/>' },
        { key: 'key', name: '열쇠', icon: '🔑', tier: 3, cx: 336, cy: 271, r: 23, svg:
          '<circle cx="326" cy="271" r="6" fill="none" stroke="#E0A526" stroke-width="3"/>' +
          '<line x1="332" y1="271" x2="350" y2="271" stroke="#E0A526" stroke-width="3.5" stroke-linecap="round"/>' +
          '<path d="M343 271 v6 M349 271 v7" stroke="#E0A526" stroke-width="3" stroke-linecap="round"/>' },
        { key: 'sock', name: '양말', icon: '🧦', tier: 3, cx: 230, cy: 272, r: 23, svg:
          '<rect x="225" y="259" width="11" height="7" rx="2" fill="#FFFDF6" stroke="#D9CDBB" stroke-width="1.2"/>' +
          '<path d="M226 264 h9 v10 q9 1 10 7 q0 4 -5 4 h-13 q-5 0 -5 -5 q0 -4 4 -6 z" fill="#7FA98B" stroke="#5E8A6C" stroke-width="1.5"/>' +
          '<path d="M231 275 h9" stroke="#FFFDF6" stroke-width="2"/>' }
      ]
    }
  ];

  function themeOf(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
    return THEMES[0];
  }
  function maxTierOf(age) { var rk = rankOf(age); return rk === 0 ? 1 : (rk === 1 ? 2 : 3); }

  function pickTargets(theme, age) {
    var mt = maxTierOf(age), out = [];
    for (var i = 0; i < theme.targets.length; i++) if (theme.targets[i].tier <= mt) out.push(theme.targets[i]);
    return out;
  }
  function count(age) { return pickTargets(THEMES[0], age).length; }

  function checkPath(cx, cy, r) {
    return 'M' + f1(cx - r * 0.34) + ' ' + f1(cy + r * 0.02) + ' L' + f1(cx - r * 0.08) + ' ' + f1(cy + r * 0.28) +
      ' L' + f1(cx + r * 0.38) + ' ' + f1(cy - r * 0.28);
  }

  /* 장면 만들기: 배경(bg) + 고른 목표 그림 + 투명 히트 원(data-hi) */
  function makeScene(themeId, age) {
    var th = themeOf(themeId), rank = rankOf(age), list = pickTargets(th, age);
    var targets = [];
    var head = '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" class="hid-svg" role="img" aria-label="' + th.name + ' 숨은 그림">';
    head += th.bg(rank);
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      targets.push({ key: t.key, name: t.name, icon: t.icon, tier: t.tier, cx: t.cx, cy: t.cy, r: t.r });
      head += '<g class="hid-obj">' + t.svg + '</g>';
    }
    return { themeId: th.id, name: th.name, icon: th.icon, age: age, rank: rank, targets: targets, head: head };
  }

  function newSession(themeId, age) {
    var sc = makeScene(themeId, age), found = [];
    for (var i = 0; i < sc.targets.length; i++) found.push(false);
    return {
      themeId: sc.themeId, age: sc.age, scene: sc, found: found, hintIdx: -1,
      done: false, wrong: 0, cleared: false, foundCount: 0
    };
  }

  /* 찾은 곳 동그라미 · 힌트 반짝임 · 히트 원을 그린 전체 SVG */
  function svg(s) {
    var sc = s.scene, ts = sc.targets, out = sc.head, i, t;
    for (i = 0; i < ts.length; i++) {
      t = ts[i];
      if (s.found[i]) {
        out += '<circle class="hg-found" cx="' + t.cx + '" cy="' + t.cy + '" r="' + (t.r - 3) + '"/>' +
          '<path class="hg-check" d="' + checkPath(t.cx, t.cy, t.r - 3) + '"/>';
      }
    }
    if (s.hintIdx >= 0 && !s.found[s.hintIdx]) {
      t = ts[s.hintIdx];
      out += '<circle class="hg-hint" cx="' + t.cx + '" cy="' + t.cy + '" r="' + (t.r + 2) + '"/>';
    }
    for (i = 0; i < ts.length; i++) {
      t = ts[i];
      out += '<circle class="hid-hit" data-hi="' + i + '" cx="' + t.cx + '" cy="' + t.cy + '" r="' + t.r +
        '" fill="none" pointer-events="all"/>';
    }
    out += '</svg>';
    return out;
  }

  function finishIfDone(s) {
    var all = true;
    for (var i = 0; i < s.found.length; i++) if (!s.found[i]) all = false;
    if (all) {
      s.done = true;
      s.cleared = BG.Progress.clear('hidden', s.themeId);
      return true;
    }
    return false;
  }

  /* 목표 하나 콕 누르기 — 다음 터치(정답·오답)에서 힌트는 풀린다 */
  function tap(s, idx) {
    if (s.done) return { ok: false, already: false, done: true, cleared: false, idx: idx };
    s.hintIdx = -1;
    if (idx < 0 || idx >= s.scene.targets.length) return { ok: false, already: false, done: false, cleared: false, idx: -1 };
    if (s.found[idx]) return { ok: false, already: true, done: false, cleared: false, idx: idx };
    s.found[idx] = true;
    s.foundCount++;
    var t = s.scene.targets[idx];
    var done = finishIfDone(s);
    return {
      ok: true, already: false, done: done, cleared: s.cleared, idx: idx,
      name: t.name, icon: t.icon, left: s.scene.targets.length - s.foundCount, stars: BG.Progress.stars()
    };
  }
  function wrong(s) { s.hintIdx = -1; s.wrong++; return { ok: false, wrong: true }; }

  /* 좌표 터치 판정(테스트·정확도 검증용): 원 안에 들어온 목표 중 가운데에 가장 가까운 것 */
  function tapAt(s, x, y) {
    var ts = s.scene.targets, best = -1, bd = 1e9, foundHit = -1;
    for (var i = 0; i < ts.length; i++) {
      var dx = x - ts[i].cx, dy = y - ts[i].cy, d = Math.sqrt(dx * dx + dy * dy);
      if (d <= ts[i].r) {
        if (!s.found[i]) { if (d < bd) { bd = d; best = i; } }
        else if (foundHit < 0) foundHit = i;
      }
    }
    if (best >= 0) return tap(s, best);
    if (foundHit >= 0) { s.hintIdx = -1; return { ok: false, already: true, done: false, cleared: false, idx: foundHit }; }
    return wrong(s);
  }

  /* 💡 힌트: 아직 못 찾은 목표 1개(누를 때마다 다음 것) — -1이면 남은 것 없음 */
  function hint(s) {
    if (s.done) return -1;
    var n = s.scene.targets.length;
    for (var k = 1; k <= n; k++) {
      var i = (s.hintIdx + k + n) % n;
      if (!s.found[i]) { s.hintIdx = i; return i; }
    }
    return -1;
  }

  return {
    W: W, H: H, THEMES: THEMES, themeOf: themeOf, rankOf: rankOf, count: count,
    pickTargets: pickTargets, makeScene: makeScene, newSession: newSession, svg: svg,
    tap: tap, wrong: wrong, tapAt: tapAt, hint: hint
  };
})();
