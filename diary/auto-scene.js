/* ============================================================
   🪄 새싹 그림일기 — 자동 그림 그려주기 (auto-scene.js) v29
   · 아이가 그림을 그리기 싫어하는 날, 일기에 쓴 내용(제목·본문·읽은 글·날씨·기분·고른 그림 주제)을
     분석해서 1024×768 도화지에 "아기자기한 동화책풍 컬러 그림"을 오프라인으로 합성해요.
   · 외부 요청·외부 이미지 없음(순수 Canvas 2D). 인터넷이 없어도 늘 똑같이 그려져요.
   · window.DiaryAutoScene.compose(input, seed) → { canvas, desc, spec, seed }
       input = { title, body, readText, weather, moods, drawIds, elements, scenes, keyIndex, seed }
   ============================================================ */
(function (global) {
  'use strict';

  var W = 1024, H = 768;
  var PI2 = Math.PI * 2;
  var INK = '#4A3A30';

  /* ---------------- 시드 고정 랜덤 ---------------- */
  function hashString(s) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function makeRng(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function jit(rnd, a, b) { return a + (b - a) * rnd(); }

  /* ---------------- 색 도우미 ---------------- */
  function hexToRgb(hex) {
    var h = String(hex || '#000000').replace('#', '');
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    return [parseInt(h.substr(0, 2), 16) || 0, parseInt(h.substr(2, 2), 16) || 0, parseInt(h.substr(4, 2), 16) || 0];
  }
  function mixHex(a, b, k) {
    var A = hexToRgb(a), B = hexToRgb(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * k) + ',' + Math.round(A[1] + (B[1] - A[1]) * k) + ',' + Math.round(A[2] + (B[2] - A[2]) * k) + ')';
  }
  function darken(hex, k) { return mixHex(hex, '#000000', k); }
  function rgba(hex, a) { var c = hexToRgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

  /* 한글 받침에 맞춰 조사 고르기 (예: '나' → '를', '눈사람' → '을') */
  function hasBatchim(word) {
    var w = String(word || '').replace(/[^가-힣a-zA-Z0-9]/g, '');
    if (!w) return false;
    var code = w.charCodeAt(w.length - 1);
    if (code < 0xAC00 || code > 0xD7A3) return false;
    return ((code - 0xAC00) % 28) !== 0;
  }
  function josa(word, withR, noR) { return word + (hasBatchim(word) ? withR : noR); }

  /* ---------------- 등장 요소 정보 (그림 주제 id → 이름·크기·높이) ---------------- */
  var ACTOR_INFO = {
    kid: { name: '나', lift: 0, size: 1 },
    dad: { name: '아빠', lift: 0, size: 0.92 },
    mom: { name: '엄마', lift: 0, size: 0.9 },
    cat: { name: '고양이', lift: 0, size: 1.15 },
    dog: { name: '강아지', lift: 0, size: 1.15 },
    rabbit: { name: '토끼', lift: 0, size: 1.05 },
    hippo: { name: '하마', lift: 0, size: 0.95 },
    bear: { name: '곰', lift: 0, size: 1.0 },
    dino: { name: '공룡', lift: 0, size: 0.95 },
    fish: { name: '물고기 어항', lift: 0, size: 1.0 },
    butterfly: { name: '나비', lift: 150, size: 1.0 },
    bird: { name: '새', lift: 86, size: 1.0 },
    car: { name: '자동차', lift: 0, size: 0.95 },
    bus: { name: '버스', lift: 0, size: 0.82 },
    plane: { name: '비행기', lift: 26, size: 0.95 },
    rocket: { name: '로켓', lift: 0, size: 0.86 },
    cake: { name: '생일 케이크', lift: 0, size: 1.0 },
    icecream: { name: '아이스크림', lift: 0, size: 0.98 },
    balloon: { name: '하트 풍선', lift: 0, size: 1.0 },
    bowl: { name: '밥그릇', lift: 0, size: 1.3 },
    snowman: { name: '눈사람', lift: 0, size: 0.8 },
    lego: { name: '알록달록 레고 블록', lift: 0, size: 1.15 }
  };
  var ID_ALIAS = { dadface: 'dad', momface: 'mom', kidface: 'kid', person: 'kid' };
  var ENV_IDS = { house: 1, tree: 1, flower: 1, suncloud: 1 };
  var DECO_IDS = { heart: 1, sparkle: 1 };

  /* ---------------- 일기 글 → 장면 분석 ---------------- */
  function detectTime(t) {
    if (/노을|해질녘|해 질 녘|저녁/.test(t)) return 'sunset';
    if (/밤하늘|밤에|밤이|밤을|밤엔|별이|별을|별님|달님|달빛|달이|잠자|잠들|꿈을|꿈에|어두|캄캄|자정/.test(t)) return 'night';
    if (/오후/.test(t)) return 'afternoon';
    return 'day';
  }
  function detectWeather(t, chip) {
    if (/눈사람|눈싸움|눈밭|눈썰매|눈 오|눈이 (와|내|쌓|펑펑|옴)|첫눈|눈송이|함박눈|눈을 맞|눈 내/.test(t)) return 'snow';
    if (/우산|장마|소나기|빗방울|비가 (와|내|왔|오)|비를 맞|비 오는|폭우/.test(t)) return 'rain';
    if (/구름이|구름을|흐린 날|구름 낀|구름 사이|구름이 많/.test(t)) return 'cloudy';
    if (chip === 'snow' || chip === 'rain' || chip === 'cloudy') return chip;
    return 'sunny';
  }
  function detectPlace(t) {
    if (/바다|해변|수영장|물놀이|파도|모래사장|해수욕|아쿠아|풀장/.test(t)) return 'sea';
    if (/유치원|학교|교실|선생님|학원/.test(t)) return 'school';
    if (/카페|식당|레스토랑|빵집|베이커리|분식집|음식점/.test(t)) return 'cafe';
    if (/공원|숲|산책|잔디|놀이터|운동장|정원|들꽃|나들이|소풍/.test(t)) return 'park';
    if (/집에서|집에 |집에$|집에\.|집을|우리 집|집 안|집 앞|아파트|거실|침대|소파|내 방|우리 방|방에서|방에 |창문|엘리베이터|베란다|\d+\s*층|층에서/.test(t)) return 'home';
    return '';
  }
  function detectFloor(t) {
    var m = /(\d{1,3})\s*층/.exec(t);
    return m ? Math.min(99, Number(m[1])) : 0;
  }
  function detectExpr(t, moods) {
    var ms = (moods || []).join(',');
    if (/슬펐|속상|울었|눈물|서운|걱정|무서웠/.test(t) || ms.indexOf('sad') >= 0) return 'sad';
    if (/신났|신나|최고|멋졌|재밌|두근|설렜|흥분/.test(t) || ms.indexOf('excited') >= 0 || ms.indexOf('surprised') >= 0) return 'excited';
    if (/좋았|기뻤|행복|웃었|즐거|뿌듯|감사|사랑/.test(t) || ms.indexOf('happy') >= 0) return 'happy';
    return 'smile';
  }
  function defaultKeyIndex(text, key) {
    if (!key) return -1;
    if (key === '나') {
      var m = /(^|[^가-힣])나(?=$|[^가-힣]|는|랑|와|도|를|가|만|한테|에게|처럼|보다|야|아|요|서|부터|까지)/.exec(text);
      return m ? m.index + m[1].length : -1;
    }
    var from = 0;
    while (true) {
      var p = text.indexOf(key, from);
      if (p < 0) return -1;
      if (key === '아이' && text.substr(p, 5) === '아이스크림') { from = p + 2; continue; }
      if (key === '새' && /^새(로|벽|싹|우|해|것|끼)/.test(text.substr(p, 2))) { from = p + 1; continue; }
      return p;
    }
  }
  /* app.js의 DRAW_ELEMENTS 키워드 매칭을 그대로 재사용 (조사·어미가 붙어도 낱말 줄기로 찾기) */
  function matchElements(text, input) {
    var els = input.elements || [];
    var keyIndex = input.keyIndex || defaultKeyIndex;
    var out = [];
    if (!text.trim()) return out;
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      var pos = -1;
      var keys = e.keys || [];
      for (var k = 0; k < keys.length; k++) {
        var p = keyIndex(text, keys[k]);
        if (p >= 0 && (pos < 0 || p < pos)) pos = p;
      }
      if (pos >= 0) out.push({ id: e.id, name: e.name, pos: pos });
    }
    out.sort(function (a, b) { return a.pos - b.pos; });
    return out;
  }

  function analyze(input) {
    input = input || {};
    var raw = [input.title || '', input.body || '', input.readText || ''].join(' ').replace(/\s+/g, ' ').trim();
    var t = raw;
    var weather = detectWeather(t, input.weather || '');
    var time = detectTime(t);
    var place = detectPlace(t);
    var floor = detectFloor(t);
    var expr = detectExpr(t, input.moods || []);

    var env = { house: false, tree: false, flower: false, suncloud: false };
    var decos = [];
    var actors = [];
    var seen = {};
    function addActor(id) {
      var n = ID_ALIAS[id] || id;
      if (!ACTOR_INFO[n] || seen[n]) return;
      seen[n] = 1;
      actors.push({ id: n });
    }
    /* 그림 도우미에서 고른 주제(drawIds)를 먼저, 그다음 일기 글에 나온 낱말 순서로 */
    var matched = [];
    var dids = input.drawIds || [];
    for (var d = 0; d < dids.length; d++) matched.push({ id: dids[d], pos: -10 + d });
    matched = matched.concat(matchElements(t, input));
    for (var i = 0; i < matched.length; i++) {
      var id = matched[i].id;
      if (ENV_IDS[id]) { env[id] = true; continue; }
      if (DECO_IDS[id]) { if (decos.indexOf(id) < 0) decos.push(id); continue; }
      addActor(id);
    }
    /* '가족'이 나오면 아빠·엄마도 함께 */
    if (/가족/.test(t)) { addActor('dad'); addActor('mom'); }
    /* '먹었다'만으로 생긴 밥그릇은 케이크·아이스크림 같은 음식이 따로 있으면 빼요 */
    var hasA = function (x) { return actors.some(function (a) { return a.id === x; }); };
    if (hasA('bowl') && !/밥|사료|간식|먹이|우유|물그릇/.test(t) && (hasA('cake') || hasA('icecream'))) {
      actors = actors.filter(function (a) { return a.id !== 'bowl'; });
    }
    /* 장소가 따로 없으면 만든 것·함께 있는 것으로 짐작해요 */
    if (!place) {
      if (env.house) place = 'home';
      else if (env.tree || env.flower) place = 'park';
      else if (hasA('cat') || hasA('dog') || hasA('bowl') || hasA('lego') || hasA('fish') || hasA('cake')) place = 'home';
      else place = 'field';
    }
    /* 기분에 맞는 장식 (하트·반짝별) */
    var moodStr = (input.moods || []).join(',');
    if (/좋았|기뻤|행복|웃었|즐거|신났|신나|재밌|최고|뿌듯|감사|사랑|설렜|고마|안아|뽀뽀|기분이 좋/.test(t) || /happy|excited|calm/.test(moodStr)) {
      if (decos.indexOf('heart') < 0) decos.push('heart');
    }
    if (/신났|신나|최고|멋졌|반짝|신기|예뻤|두근|축하|재밌/.test(t) || /excited|surprised/.test(moodStr)) {
      if (decos.indexOf('sparkle') < 0) decos.push('sparkle');
    }
    if (expr === 'sad') decos = decos.filter(function (dd) { return dd !== 'heart'; });

    /* 순서: 함께 있는 사람·동물·사물(글에 나온 순서) → 맨 오른쪽에 쓴 '나'(아이) */
    var nonKid = actors.filter(function (a) { return a.id !== 'kid'; }).slice(0, 3);
    var ordered = nonKid.concat([{ id: 'kid' }]);

    return {
      time: time, weather: weather, place: place, floor: floor, expr: expr,
      actors: ordered, env: env, decos: decos,
      variant: 0, seed: 0,
      groundY: groundFor(place),
      signature: raw + '|' + weather + '|' + (input.weather || '') + '|' + moodStr + '|' + dids.join(',')
    };
  }
  function groundFor(place) {
    if (place === 'home' || place === 'cafe') return 708;
    if (place === 'sea') return 684;
    if (place === 'school') return 684;
    return 672;
  }

  /* ---------------- 경로·붓 도우미 ---------------- */
  function pRR(x, X, Y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    x.beginPath();
    x.moveTo(X + r, Y);
    x.arcTo(X + w, Y, X + w, Y + h, r);
    x.arcTo(X + w, Y + h, X, Y + h, r);
    x.arcTo(X, Y + h, X, Y, r);
    x.arcTo(X, Y, X + w, Y, r);
    x.closePath();
  }
  function pCircle(x, cx, cy, r) { x.beginPath(); x.arc(cx, cy, r, 0, PI2); }
  function pEllipse(x, cx, cy, rx, ry, rot) { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot || 0, 0, PI2); }
  function pHeart(x, cx, cy, s) {
    x.beginPath();
    x.moveTo(cx, cy + s * 0.92);
    x.bezierCurveTo(cx - s * 1.25, cy + s * 0.12, cx - s * 0.72, cy - s * 0.86, cx, cy - s * 0.28);
    x.bezierCurveTo(cx + s * 0.72, cy - s * 0.86, cx + s * 1.25, cy + s * 0.12, cx, cy + s * 0.92);
    x.closePath();
  }
  function pStar4(x, cx, cy, r, rot) {
    var k = 0.34;
    x.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = (rot || 0) + i * Math.PI / 4;
      var rad = (i % 2 === 0) ? r : r * k;
      var px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
    }
    x.closePath();
  }
  function pStar5(x, cx, cy, r, rot) {
    x.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = (rot == null ? -Math.PI / 2 : rot) + i * Math.PI / 5;
      var rad = (i % 2 === 0) ? r : r * 0.45;
      var px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
    }
    x.closePath();
  }
  /* 색 채우기 + 크레파스 같은 윤곽선 */
  function paint(x, pathFn, fill, inkW, inkCol) {
    if (fill) { x.save(); pathFn(x); x.fillStyle = fill; x.fill(); x.restore(); }
    if (inkW !== 0) {
      x.save(); pathFn(x);
      x.lineJoin = 'round'; x.lineCap = 'round';
      x.strokeStyle = inkCol || INK; x.lineWidth = (inkW == null ? 5.5 : inkW);
      x.stroke(); x.restore();
    }
  }
  function strokeLine(x, pts, color, w) {
    if (pts.length < 2) return;
    x.save(); x.strokeStyle = color; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 2) { x.lineTo(pts[1][0], pts[1][1]); }
    else {
      for (var i = 1; i < pts.length - 1; i++) {
        var mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
        x.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
      }
      var L = pts[pts.length - 1]; x.lineTo(L[0], L[1]);
    }
    x.stroke(); x.restore();
  }
  function strokeInkLine(x, pts, color, w) {
    strokeLine(x, pts, INK, w + 9);
    strokeLine(x, pts, color, w);
  }

  /* ---------------- 하늘·날씨 ---------------- */
  function skyStops(spec) {
    var w = spec.weather, t = spec.time;
    if (t === 'night') return ['#232C63', '#3B4A8F', '#7B78C2'];
    if (t === 'sunset') return ['#7E6BC9', '#F59C8B', '#FFD79B'];
    if (w === 'snow') return ['#BFD6EC', '#E2EFFA', '#FBFDFF'];
    if (w === 'rain') return ['#8FA6BC', '#B9CAD9', '#DDE7EE'];
    if (w === 'cloudy') return ['#9FBEE0', '#CFE0EF', '#EFF4F7'];
    if (t === 'afternoon') return ['#86C9FF', '#C7E7FF', '#FFEBC8'];
    return ['#8FD3FF', '#C2E9FF', '#FFF6DD'];
  }
  function paintCloud(x, cx, cy, s, col, shade) {
    var puffs = [[0, 0, 44], [-52, 12, 34], [54, 12, 36], [-26, -18, 32], [24, -22, 34], [0, 16, 40]];
    x.save();
    x.fillStyle = shade || '#D6E6F5';
    for (var i = 0; i < puffs.length; i++) { var p = puffs[i]; x.beginPath(); x.arc(cx + p[0] * s, cy + (p[1] + 8) * s, p[2] * s, 0, PI2); x.fill(); }
    x.fillStyle = col || '#FFFFFF';
    for (var j = 0; j < puffs.length; j++) { var q = puffs[j]; x.beginPath(); x.arc(cx + q[0] * s, cy + q[1] * s, q[2] * s, 0, PI2); x.fill(); }
    x.restore();
  }
  function paintSun(x, cx, cy, r, cute) {
    x.save();
    var g = x.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 2.7);
    g.addColorStop(0, 'rgba(255,236,150,.62)'); g.addColorStop(1, 'rgba(255,236,150,0)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * 2.7, 0, PI2); x.fill();
    x.strokeStyle = '#FFC94D'; x.lineWidth = r * 0.26; x.lineCap = 'round';
    for (var i = 0; i < 12; i++) {
      var a = i * PI2 / 12 + 0.26;
      x.beginPath();
      x.moveTo(cx + Math.cos(a) * r * 1.32, cy + Math.sin(a) * r * 1.32);
      x.lineTo(cx + Math.cos(a) * r * 1.68, cy + Math.sin(a) * r * 1.68);
      x.stroke();
    }
    x.fillStyle = '#FFE066'; x.strokeStyle = '#F2A93B'; x.lineWidth = Math.max(3, r * 0.12);
    x.beginPath(); x.arc(cx, cy, r, 0, PI2); x.fill(); x.stroke();
    if (cute) {
      x.fillStyle = '#8A5A2B';
      x.beginPath(); x.arc(cx - r * 0.3, cy - r * 0.1, r * 0.09, 0, PI2); x.arc(cx + r * 0.3, cy - r * 0.1, r * 0.09, 0, PI2); x.fill();
      x.fillStyle = 'rgba(255,130,140,.45)';
      x.beginPath(); x.arc(cx - r * 0.5, cy + r * 0.14, r * 0.15, 0, PI2); x.arc(cx + r * 0.5, cy + r * 0.14, r * 0.15, 0, PI2); x.fill();
      x.strokeStyle = '#8A5A2B'; x.lineWidth = Math.max(2.5, r * 0.09); x.lineCap = 'round';
      x.beginPath(); x.arc(cx, cy + r * 0.14, r * 0.28, 0.18 * Math.PI, 0.82 * Math.PI); x.stroke();
    }
    x.restore();
  }
  function paintMoon(x, cx, cy, r) {
    x.save();
    var g = x.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 2.8);
    g.addColorStop(0, 'rgba(255,246,200,.42)'); g.addColorStop(1, 'rgba(255,246,200,0)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * 2.8, 0, PI2); x.fill();
    x.beginPath();
    x.arc(cx, cy, r, 0.24 * Math.PI, 1.76 * Math.PI, false);
    x.arc(cx + r * 0.52, cy - r * 0.08, r * 0.82, 1.64 * Math.PI, 0.36 * Math.PI, true);
    x.closePath();
    x.fillStyle = '#FFF3B8'; x.fill();
    x.strokeStyle = '#F2D374'; x.lineWidth = Math.max(3, r * 0.09); x.lineJoin = 'round'; x.stroke();
    x.restore();
  }
  function paintOutdoorSky(x, spec, rnd, gy) {
    var st = skyStops(spec);
    var g = x.createLinearGradient(0, 0, 0, gy);
    g.addColorStop(0, st[0]); g.addColorStop(0.55, st[1]); g.addColorStop(1, st[2]);
    x.fillStyle = g; x.fillRect(0, 0, W, gy);
    var v = spec.variant || 0;
    if (spec.time === 'night') {
      for (var i = 0; i < 52; i++) {
        var sx = rnd() * W, sy = rnd() * gy * 0.8, sr = 1.4 + rnd() * 2.4;
        x.fillStyle = 'rgba(255,247,214,' + (0.45 + rnd() * 0.5) + ')';
        x.beginPath(); x.arc(sx, sy, sr, 0, PI2); x.fill();
      }
      for (var k = 0; k < 5; k++) {
        var tx = rnd() * W, ty = rnd() * gy * 0.5, tr = 8 + rnd() * 8, trot = rnd();
        paint(x, function (c) { pStar4(c, tx, ty, tr, trot); }, '#FFF2B8', 0);
      }
      paintMoon(x, v % 2 ? W - 176 : 176, 126, 56);
      return;
    }
    var sunX = (v % 2 === 0) ? W - 176 : 176;
    if (spec.weather === 'rain') {
      paintCloud(x, 190, 112, 1.35, '#B9C8D8', '#9FB0C3');
      paintCloud(x, 560, 84, 1.6, '#AEBFD0', '#94A7BA');
      paintCloud(x, 880, 132, 1.25, '#B9C8D8', '#9FB0C3');
    } else if (spec.weather === 'snow') {
      paintCloud(x, 240, 106, 1.25, '#F4FAFF', '#D6E6F5');
      paintCloud(x, 760, 96, 1.35, '#F4FAFF', '#D6E6F5');
    } else if (spec.weather === 'cloudy') {
      paintSun(x, sunX, 128, 50, true);
      paintCloud(x, 220, 120, 1.3, '#FFFFFF', '#D6E6F5');
      paintCloud(x, 600, 90, 1.45, '#FFFFFF', '#D6E6F5');
      paintCloud(x, 890, 150, 1.1, '#FFFFFF', '#D6E6F5');
    } else {
      paintSun(x, sunX, 126, 54, true);
      paintCloud(x, sunX > W / 2 ? 250 : 762, 120, 1.25, '#FFFFFF', '#D6E6F5');
      paintCloud(x, 520, 84, 0.92, '#FFFFFF', '#D6E6F5');
      if (spec.env && spec.env.suncloud) paintCloud(x, 118, 214, 1.05, '#FFFFFF', '#D6E6F5');
    }
  }
  function paintHills(x, gy, c1, c2) {
    x.fillStyle = c1;
    x.beginPath(); x.moveTo(0, gy - 40);
    x.bezierCurveTo(W * 0.22, gy - 150, W * 0.42, gy - 60, W * 0.58, gy - 96);
    x.bezierCurveTo(W * 0.76, gy - 136, W * 0.88, gy - 70, W, gy - 104);
    x.lineTo(W, gy + 12); x.lineTo(0, gy + 12); x.closePath(); x.fill();
    x.fillStyle = c2;
    x.beginPath(); x.moveTo(0, gy - 6);
    x.bezierCurveTo(W * 0.2, gy - 64, W * 0.44, gy - 12, W * 0.66, gy - 42);
    x.bezierCurveTo(W * 0.82, gy - 62, W * 0.94, gy - 26, W, gy - 34);
    x.lineTo(W, gy + 22); x.lineTo(0, gy + 22); x.closePath(); x.fill();
  }
  function paintGroundOutdoor(x, gy, winter, rnd) {
    var g = x.createLinearGradient(0, gy - 20, 0, H);
    if (winter) { g.addColorStop(0, '#F8FCFF'); g.addColorStop(1, '#D9EAF8'); }
    else { g.addColorStop(0, '#B9E59B'); g.addColorStop(1, '#8ECB74'); }
    x.fillStyle = g;
    x.beginPath(); x.moveTo(0, gy);
    x.bezierCurveTo(W * 0.22, gy - 22, W * 0.46, gy + 14, W * 0.68, gy - 8);
    x.bezierCurveTo(W * 0.84, gy - 22, W * 0.94, gy + 2, W, gy - 6);
    x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fill();
    if (!winter) {
      var cols = ['#A6DA88', '#C6EBA9', '#7FBF68'];
      for (var i = 0; i < 90; i++) {
        var gx = rnd() * W, gy2 = gy + 14 + rnd() * (H - gy - 30), L = 10 + rnd() * 16;
        x.save(); x.strokeStyle = cols[i % 3]; x.globalAlpha = 0.55; x.lineWidth = 4; x.lineCap = 'round';
        x.beginPath(); x.moveTo(gx, gy2); x.lineTo(gx + (rnd() - 0.5) * 8, gy2 - L); x.stroke(); x.restore();
      }
    }
  }
  function paintSnowPiles(x, gy, rnd) {
    x.save();
    x.fillStyle = 'rgba(255,255,255,.95)';
    var ps = [[60, gy + 70, 150, 30], [930, gy + 60, 170, 34], [250, H - 16, 120, 22], [780, H - 20, 140, 24]];
    for (var i = 0; i < ps.length; i++) { x.beginPath(); x.ellipse(ps[i][0], ps[i][1], ps[i][2], ps[i][3], 0, 0, PI2); x.fill(); }
    x.restore();
  }
  function paintSnowFlakes(x, rnd, n, front) {
    for (var i = 0; i < n; i++) {
      var sx = rnd() * W, sy = rnd() * H, r = (front ? 3.2 : 2.2) + rnd() * (front ? 5.2 : 3.4);
      x.save();
      x.fillStyle = 'rgba(255,255,255,' + (0.72 + rnd() * 0.26) + ')';
      x.beginPath(); x.arc(sx, sy, r, 0, PI2); x.fill();
      if (rnd() < 0.16) {
        x.strokeStyle = 'rgba(255,255,255,.92)'; x.lineWidth = 2.4; x.lineCap = 'round';
        for (var k = 0; k < 3; k++) {
          var a = k * Math.PI / 3;
          x.beginPath();
          x.moveTo(sx - Math.cos(a) * r * 1.7, sy - Math.sin(a) * r * 1.7);
          x.lineTo(sx + Math.cos(a) * r * 1.7, sy + Math.sin(a) * r * 1.7);
          x.stroke();
        }
      }
      x.restore();
    }
  }
  function paintRainFall(x, rnd, n) {
    x.save(); x.strokeStyle = 'rgba(110,165,225,.62)'; x.lineWidth = 4; x.lineCap = 'round';
    for (var i = 0; i < n; i++) {
      var rx = rnd() * (W + 80) - 40, ry = rnd() * (H - 90), len = 22 + rnd() * 22;
      x.beginPath(); x.moveTo(rx, ry); x.lineTo(rx - len * 0.28, ry + len); x.stroke();
    }
    x.restore();
  }
  function drawSmallFlower(x, cx, by, s, col) {
    x.save();
    x.translate(cx, by); x.scale(s, s);
    x.save(); x.strokeStyle = '#4E9F5B'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -52); x.stroke(); x.restore();
    paint(x, function (c) { pEllipse(c, -13, -26, 14, 7, -0.5); }, '#6FBF73', 4);
    paint(x, function (c) { pEllipse(c, 13, -34, 14, 7, 0.5); }, '#6FBF73', 4);
    for (var i = 0; i < 5; i++) {
      var a = i * PI2 / 5 - Math.PI / 2;
      var px = Math.cos(a) * 15, py = -56 + Math.sin(a) * 15;
      paint(x, function (c) { pCircle(c, px, py, 13); }, col, 3.5);
    }
    paint(x, function (c) { pCircle(c, 0, -56, 9); }, '#FFC94D', 3.5);
    x.restore();
  }
  function scatterFlowers(x, rnd, n, y0, y1) {
    var cols = ['#FF8FB5', '#FFD45C', '#FFFFFF', '#C3B0F5', '#FF9F8A'];
    for (var i = 0; i < n; i++) {
      var fx = 40 + rnd() * (W - 80), fy = y0 + rnd() * (y1 - y0);
      drawSmallFlower(x, fx, fy, 0.42 + rnd() * 0.3, cols[i % cols.length]);
    }
  }
  function drawTree(x, cx, by, s, winter, rnd) {
    x.save(); x.translate(cx, by); x.scale(s, s);
    paint(x, function (c) { pRR(c, -16, -150, 32, 154, 10); }, '#9A6F49', 5.5);
    x.save(); x.strokeStyle = 'rgba(90,60,35,.4)'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(-4, -120); x.lineTo(-4, -70); x.moveTo(6, -100); x.lineTo(6, -50); x.stroke(); x.restore();
    var g1 = winter ? '#A9CCC0' : '#7ACB7E', g2 = winter ? '#C6E3DA' : '#A2DFA0', g3 = winter ? '#8FBBAF' : '#57A864';
    paint(x, function (c) { pCircle(c, -58, -180, 56); }, g3, 5.5);
    paint(x, function (c) { pCircle(c, 58, -184, 56); }, g3, 5.5);
    paint(x, function (c) { pCircle(c, -48, -186, 48); }, g1, 5.5);
    paint(x, function (c) { pCircle(c, 50, -190, 48); }, g1, 5.5);
    paint(x, function (c) { pCircle(c, 0, -242, 74); }, g1, 5.5);
    if (!winter) {
      paint(x, function (c) { pCircle(c, -22, -262, 22); }, g2, 0);
      paint(x, function (c) { pCircle(c, 30, -228, 16); }, g2, 0);
      var fr = [[-52, -232], [18, -268], [62, -218]];
      for (var i = 0; i < fr.length; i++) { var p = fr[i]; paint(x, function (c) { pCircle(c, p[0], p[1], 9); }, '#F2786E', 4); }
    } else {
      paint(x, function (c) { pEllipse(c, 0, -306, 54, 20); }, '#FFFFFF', 4.5);
      paint(x, function (c) { pEllipse(c, -62, -228, 34, 14, -0.3); }, '#FFFFFF', 4);
      paint(x, function (c) { pEllipse(c, 64, -230, 34, 14, 0.3); }, '#FFFFFF', 4);
    }
    x.restore();
  }
  function drawHouseEnv(x, cx, by, s) {
    x.save(); x.translate(cx, by); x.scale(s, s);
    paint(x, function (c) { pRR(c, -96, -150, 192, 152, 12); }, '#FFF3DF', 6);
    paint(x, function (c) { c.beginPath(); c.moveTo(-118, -148); c.lineTo(0, -232); c.lineTo(118, -148); c.closePath(); }, '#F2786E', 6);
    paint(x, function (c) { pRR(c, 46, -206, 28, 52, 6); }, '#E0A26B', 5);
    paint(x, function (c) { pRR(c, -70, -118, 58, 52, 10); }, '#BFE6FF', 5);
    x.save(); x.strokeStyle = '#FFFFFF'; x.lineWidth = 7; x.beginPath(); x.moveTo(-41, -118); x.lineTo(-41, -66); x.moveTo(-70, -92); x.lineTo(-12, -92); x.stroke(); x.restore();
    paint(x, function (c) { pRR(c, 12, -96, 56, 98, 12); }, '#C98B5E', 5);
    paint(x, function (c) { pCircle(c, 56, -46, 6); }, '#FFD45C', 3.5);
    paint(x, function (c) { pHeart(c, 40, -62, 10); }, '#FF8FB5', 0);
    x.restore();
  }

  /* ---------------- 창문 밖 풍경 (집·카페 안에서) ---------------- */
  function paintWindowView(x, X, Y, Wd, Ht, spec, rnd) {
    x.save();
    pRR(x, X, Y, Wd, Ht, 22); x.clip();
    var st = skyStops(spec);
    var g = x.createLinearGradient(0, Y, 0, Y + Ht);
    g.addColorStop(0, st[0]); g.addColorStop(0.55, st[1]); g.addColorStop(1, st[2]);
    x.fillStyle = g; x.fillRect(X, Y, Wd, Ht);
    if (spec.time === 'night') {
      for (var i = 0; i < 26; i++) {
        var sx = X + rnd() * Wd, sy = Y + rnd() * Ht * 0.8;
        x.fillStyle = 'rgba(255,246,200,' + (0.5 + rnd() * 0.5) + ')';
        x.beginPath(); x.arc(sx, sy, 1.5 + rnd() * 2, 0, PI2); x.fill();
      }
      paintMoon(x, X + Wd * 0.72, Y + Ht * 0.26, 30);
    } else {
      var sunX = (spec.variant % 2 === 0) ? X + Wd * 0.74 : X + Wd * 0.26;
      if (spec.weather !== 'rain' && spec.weather !== 'snow') paintSun(x, sunX, Y + Ht * 0.24, 30, true);
      if (spec.weather === 'rain') paintCloud(x, X + Wd * 0.32, Y + Ht * 0.2, 0.66, '#C2D0DE', '#A9B9CA');
      else if (spec.weather === 'snow') paintCloud(x, X + Wd * 0.34, Y + Ht * 0.2, 0.62, '#F4FAFF', '#D6E6F5');
      else if (spec.weather === 'cloudy') paintCloud(x, X + Wd * 0.3, Y + Ht * 0.22, 0.62, '#FFFFFF', '#D6E6F5');
      else paintCloud(x, X + Wd * 0.3, Y + Ht * 0.26, 0.55, '#FFFFFF', '#D6E6F5');
    }
    if (spec.weather === 'rain') {
      x.save(); x.strokeStyle = 'rgba(110,160,220,.7)'; x.lineWidth = 3; x.lineCap = 'round';
      for (var r2 = 0; r2 < 30; r2++) {
        var rx = X + rnd() * Wd, ry = Y + rnd() * Ht * 0.85;
        x.beginPath(); x.moveTo(rx, ry); x.lineTo(rx - 6, ry + 18); x.stroke();
      }
      x.restore();
    }
    if (spec.weather === 'snow') {
      for (var s2 = 0; s2 < 30; s2++) {
        x.fillStyle = 'rgba(255,255,255,.92)';
        x.beginPath(); x.arc(X + rnd() * Wd, Y + rnd() * Ht, 2 + rnd() * 3.5, 0, PI2); x.fill();
      }
    }
    /* 높은 층이면 창밖에 아파트·빌딩 숲 */
    if (spec.floor >= 3) {
      var bcol = spec.time === 'night' ? '#2F3A72' : (spec.weather === 'rain' ? '#9FB2C6' : '#B7D0EB');
      var lit = spec.time === 'night' ? '#FFE58A' : 'rgba(255,255,255,.6)';
      var bs = [[X + 12, 118, 50], [X + 68, 84, 46], [X + 120, 148, 56], [X + 182, 98, 48], [X + 236, 128, 60], [X + 300, 92, 44]];
      for (var b = 0; b < bs.length; b++) {
        var bx = bs[b][0], bh = bs[b][1], bw = bs[b][2];
        x.fillStyle = bcol; pRR(x, bx, Y + Ht - bh, bw, bh + 6, 5); x.fill();
        for (var wy = 0; wy < 6; wy++) {
          for (var wx = 0; wx < 2; wx++) {
            x.fillStyle = (rnd() < 0.5) ? lit : 'rgba(255,255,255,.22)';
            x.fillRect(bx + 8 + wx * Math.max(12, bw - 24), Y + Ht - bh + 10 + wy * 19, 9, 9);
          }
        }
      }
    }
    x.restore();
  }

  /* ---------------- 실내 배경: 집 / 카페 ---------------- */
  function bgHome(x, spec, rnd) {
    var v = spec.variant || 0;
    var FLOOR = 566;
    var walls = ['#FBE7D3', '#F4E6D6', '#F7E3EA', '#E8EFF7', '#F6EBD2', '#EFE6F6'];
    var wall = walls[v % walls.length];
    var night = spec.time === 'night';
    x.fillStyle = wall; x.fillRect(0, 0, W, FLOOR);
    x.save();
    if (v % 2 === 0) {
      x.fillStyle = 'rgba(255,255,255,.45)';
      for (var yy = 34; yy < FLOOR - 26; yy += 64) {
        var off = (Math.floor(yy / 64) % 2) * 32;
        for (var xx = 26 + off; xx < W; xx += 64) { x.beginPath(); x.arc(xx, yy, 4, 0, PI2); x.fill(); }
      }
    } else {
      x.strokeStyle = 'rgba(255,255,255,.36)'; x.lineWidth = 3;
      for (var vx = 46; vx < W; vx += 78) { x.beginPath(); x.moveTo(vx, 0); x.lineTo(vx, FLOOR - 22); x.stroke(); }
    }
    x.restore();
    /* 걸레받이 */
    x.fillStyle = night ? '#EBDAC3' : '#FFFDF7'; x.fillRect(0, FLOOR - 22, W, 24);
    x.fillStyle = 'rgba(160,120,80,.22)'; x.fillRect(0, FLOOR - 22, W, 4);
    /* 나무 마루 */
    var fg = x.createLinearGradient(0, FLOOR, 0, H);
    fg.addColorStop(0, night ? '#D8B98E' : '#EFD0A4'); fg.addColorStop(1, night ? '#B9946A' : '#DDB786');
    x.fillStyle = fg; x.fillRect(0, FLOOR, W, H - FLOOR);
    x.save(); x.strokeStyle = 'rgba(150,105,60,.3)'; x.lineWidth = 3;
    for (var fy = FLOOR + 46; fy < H; fy += 56) { x.beginPath(); x.moveTo(0, fy); x.lineTo(W, fy); x.stroke(); }
    for (var r = 0; r < 6; r++) {
      var y0 = FLOOR + 46 + r * 56;
      for (var sx2 = (r % 2 ? 130 : 290); sx2 < W; sx2 += 320) { x.beginPath(); x.moveTo(sx2, Math.max(FLOOR, y0 - 56)); x.lineTo(sx2, y0); x.stroke(); }
    }
    x.restore();
    /* 창문 (오른쪽 위) */
    var wx = 588, wy = 90, ww = 322, wh = 300;
    paintWindowView(x, wx, wy, ww, wh, spec, rnd);
    x.save();
    x.strokeStyle = night ? '#EADCC6' : '#FFFFFF'; x.lineWidth = 16; pRR(x, wx, wy, ww, wh, 22); x.stroke();
    x.strokeStyle = 'rgba(150,110,70,.32)'; x.lineWidth = 3; pRR(x, wx - 10, wy - 10, ww + 20, wh + 20, 28); x.stroke();
    x.strokeStyle = night ? '#EADCC6' : '#FFFFFF'; x.lineWidth = 11;
    x.beginPath(); x.moveTo(wx + ww / 2, wy); x.lineTo(wx + ww / 2, wy + wh); x.moveTo(wx, wy + wh / 2); x.lineTo(wx + ww, wy + wh / 2); x.stroke();
    x.restore();
    paint(x, function (c) { pRR(c, wx - 24, wy + wh + 6, ww + 48, 20, 8); }, '#FFF7E8', 4.5);
    /* 창가 화분 */
    paint(x, function (c) { c.beginPath(); c.moveTo(wx - 14, wy + wh + 6); c.lineTo(wx + 24, wy + wh + 6); c.lineTo(wx + 19, wy + wh - 18); c.lineTo(wx - 9, wy + wh - 18); c.closePath(); }, '#F0A26B', 4.5);
    drawSmallFlower(x, wx + 5, wy + wh - 18, 0.6, v % 2 ? '#FF8FB5' : '#FFC94D');
    /* 커튼 */
    paint(x, function (c) { c.beginPath(); c.moveTo(wx - 26, wy - 20); c.quadraticCurveTo(wx + 48, wy + 40, wx + 24, wy + wh + 8); c.lineTo(wx - 26, wy + wh + 8); c.closePath(); }, '#FFC9D6', 4.5);
    paint(x, function (c) { c.beginPath(); c.moveTo(wx + ww + 26, wy - 20); c.quadraticCurveTo(wx + ww - 48, wy + 40, wx + ww - 24, wy + wh + 8); c.lineTo(wx + ww + 26, wy + wh + 8); c.closePath(); }, '#FFC9D6', 4.5);
    x.save(); x.strokeStyle = '#F29AB2'; x.lineWidth = 6; x.lineCap = 'round';
    x.beginPath(); x.moveTo(wx - 22, wy + 150); x.lineTo(wx + 20, wy + 156); x.moveTo(wx + ww + 22, wy + 150); x.lineTo(wx + ww - 20, wy + 156); x.stroke(); x.restore();
    /* 벽 액자 */
    paint(x, function (c) { pRR(c, 112, 124, 172, 138, 12); }, '#FFF9EC', 5);
    paint(x, function (c) { pRR(c, 126, 138, 144, 110, 8); }, night ? '#DDE6FA' : '#CDEBFF', 0);
    paint(x, function (c) { pHeart(c, 198, 194, 30); }, '#FF8FB5', 4.5);
    /* 작은 선반 + 책 */
    paint(x, function (c) { pRR(c, 80, 346, 210, 16, 7); }, '#E7B98A', 4.5);
    paint(x, function (c) { pRR(c, 96, 300, 24, 46, 4); }, '#F2786E', 4);
    paint(x, function (c) { pRR(c, 124, 308, 22, 38, 4); }, '#6BB7E8', 4);
    paint(x, function (c) { pRR(c, 150, 296, 26, 50, 4); }, '#8FD18A', 4);
    paint(x, function (c) { pRR(c, 194, 306, 40, 40, 10); }, '#FFC94D', 4);
    /* 러그 */
    x.save();
    x.fillStyle = night ? 'rgba(242,155,170,.38)' : 'rgba(255,170,190,.42)';
    x.beginPath(); x.ellipse(512, 718, 340, 44, 0, 0, PI2); x.fill();
    x.fillStyle = 'rgba(255,255,255,.42)';
    x.beginPath(); x.ellipse(512, 718, 290, 32, 0, 0, PI2); x.fill();
    x.restore();
    /* 밤이면 스탠드 불빛 */
    if (night) {
      var lg = x.createRadialGradient(320, 268, 10, 320, 268, 340);
      lg.addColorStop(0, 'rgba(255,226,150,.34)'); lg.addColorStop(1, 'rgba(255,226,150,0)');
      x.fillStyle = lg; x.fillRect(0, 0, W, H);
      x.save(); x.strokeStyle = '#B08A5E'; x.lineWidth = 6; x.beginPath(); x.moveTo(320, 0); x.lineTo(320, 152); x.stroke(); x.restore();
      paint(x, function (c) { c.beginPath(); c.moveTo(270, 204); c.lineTo(370, 204); c.lineTo(346, 152); c.lineTo(294, 152); c.closePath(); }, '#FFE9B0', 5);
      paint(x, function (c) { pCircle(c, 320, 208, 14); }, '#FFF3BF', 4);
    }
  }
  function bgCafe(x, spec, rnd) {
    var FLOOR = 560;
    x.fillStyle = '#F8E4C6'; x.fillRect(0, 0, W, FLOOR);
    x.fillStyle = '#F2D3AC';
    for (var tx = 0; tx < W; tx += 84) { pRR(x, tx + 6, 398, 72, 134, 10); x.fill(); }
    for (var ty = 0; ty < 4; ty++) {
      for (var txx = -1; txx < 12; txx++) {
        x.fillStyle = ((ty + txx + 12) % 2 === 0) ? '#F4E6D0' : '#E9D2B2';
        x.fillRect(txx * 96 - (ty % 2 ? 48 : 0), FLOOR + ty * 52, 96, 52);
      }
    }
    var wx = 96, wy = 92, ww = 330, wh = 304;
    paintWindowView(x, wx, wy, ww, wh, spec, rnd);
    x.save(); x.strokeStyle = '#FFFFFF'; x.lineWidth = 16; pRR(x, wx, wy, ww, wh, 22); x.stroke();
    x.strokeStyle = '#FFFFFF'; x.lineWidth = 11; x.beginPath(); x.moveTo(wx + ww / 2, wy); x.lineTo(wx + ww / 2, wy + wh); x.moveTo(wx, wy + wh / 2); x.lineTo(wx + ww, wy + wh / 2); x.stroke(); x.restore();
    var lx = [566, 700, 834];
    for (var i = 0; i < lx.length; i++) {
      x.save(); x.strokeStyle = '#8B6A4A'; x.lineWidth = 5; x.beginPath(); x.moveTo(lx[i], 0); x.lineTo(lx[i], 120 + i * 18); x.stroke(); x.restore();
      paint(x, function (c) { c.beginPath(); c.moveTo(lx[i] - 40, 168 + i * 18); c.lineTo(lx[i] + 40, 168 + i * 18); c.quadraticCurveTo(lx[i] + 20, 120 + i * 18, lx[i], 120 + i * 18); c.quadraticCurveTo(lx[i] - 20, 120 + i * 18, lx[i] - 40, 168 + i * 18); c.closePath(); }, ['#FFB3C7', '#FFD45C', '#8FD9C0'][i], 4.5);
      paint(x, function (c) { pCircle(c, lx[i], 180 + i * 18, 10); }, '#FFF3BF', 4);
    }
    paint(x, function (c) { pRR(c, 520, 334, 400, 16, 7); }, '#DEB184', 4.5);
    paint(x, function (c) { pRR(c, 556, 294, 30, 40, 8); }, '#FFFFFF', 4);
    paint(x, function (c) { pRR(c, 600, 302, 26, 32, 8); }, '#FFB3C7', 4);
    paint(x, function (c) { pRR(c, 648, 288, 36, 46, 10); }, '#FFE9B0', 4);
    paint(x, function (c) { pRR(c, 760, 288, 44, 46, 6); }, '#A7D77E', 4);
    drawSmallFlower(x, 782, 292, 0.55, '#FF8FB5');
    x.save(); x.fillStyle = 'rgba(255,180,150,.3)'; x.beginPath(); x.ellipse(512, 714, 350, 42, 0, 0, PI2); x.fill(); x.restore();
  }

  /* ---------------- 야외 배경: 공원 / 들판 / 바다 / 유치원 ---------------- */
  function bgPark(x, spec, rnd) {
    var gy = spec.groundY;
    var winter = spec.weather === 'snow';
    paintOutdoorSky(x, spec, rnd, 544);
    paintHills(x, 522, winter ? '#E6F1FA' : '#C9E8AE', winter ? '#F4FAFF' : '#B0DE92');
    var back = [[104, 548, 0.56], [228, 536, 0.44], [800, 534, 0.46], [904, 548, 0.6]];
    for (var i = 0; i < back.length; i++) drawTree(x, back[i][0], back[i][1], back[i][2], winter, rnd);
    if (spec.env && spec.env.house) drawHouseEnv(x, 512, 540, 0.72);
    paintGroundOutdoor(x, gy - 142, winter, rnd);
    if (winter) paintSnowPiles(x, gy, rnd); else scatterFlowers(x, rnd, 18, gy - 4, H - 20);
    drawTree(x, 58, gy + 30, 1.1, winter, rnd);
    drawTree(x, 966, gy + 24, 1.02, winter, rnd);
  }
  function bgField(x, spec, rnd) {
    var gy = spec.groundY;
    var winter = spec.weather === 'snow';
    paintOutdoorSky(x, spec, rnd, 544);
    paintHills(x, 524, winter ? '#E6F1FA' : '#CDEAAF', winter ? '#F4FAFF' : '#B4E094');
    var back = [[176, 536, 0.56], [850, 532, 0.6]];
    for (var i = 0; i < back.length; i++) drawTree(x, back[i][0], back[i][1], back[i][2], winter, rnd);
    if (spec.env && spec.env.house) drawHouseEnv(x, 512, 524, 0.72);
    paintGroundOutdoor(x, gy - 142, winter, rnd);
    if (winter) paintSnowPiles(x, gy, rnd); else scatterFlowers(x, rnd, 22, gy - 4, H - 24);
  }
  function bgSea(x, spec, rnd) {
    var horizon = 336, shore = 592;
    paintOutdoorSky(x, spec, rnd, horizon + 8);
    var g = x.createLinearGradient(0, horizon, 0, shore);
    g.addColorStop(0, '#4FB8E8'); g.addColorStop(0.5, '#6FCDF0'); g.addColorStop(1, '#A8E4F8');
    x.fillStyle = g; x.fillRect(0, horizon, W, shore - horizon + 14);
    x.save(); x.strokeStyle = 'rgba(255,255,255,.65)'; x.lineWidth = 5; x.lineCap = 'round';
    for (var i = 0; i < 16; i++) { var wx = 30 + rnd() * (W - 90), wy = horizon + 18 + rnd() * 60; x.beginPath(); x.moveTo(wx, wy); x.lineTo(wx + 30 + rnd() * 30, wy); x.stroke(); }
    x.restore();
    for (var row = 0; row < 4; row++) {
      var yy = horizon + 72 + row * 52;
      x.save(); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 8; x.lineCap = 'round';
      x.beginPath();
      for (var xx = -20; xx <= W + 20; xx += 64) {
        x.moveTo(xx + (row % 2) * 30, yy);
        x.quadraticCurveTo(xx + 18 + (row % 2) * 30, yy - 20, xx + 34 + (row % 2) * 30, yy);
      }
      x.stroke(); x.restore();
    }
    var sg = x.createLinearGradient(0, shore, 0, H);
    sg.addColorStop(0, '#FCEBC2'); sg.addColorStop(1, '#F5DBA1');
    x.fillStyle = sg;
    x.beginPath(); x.moveTo(0, shore + 10); x.bezierCurveTo(W * 0.3, shore - 14, W * 0.66, shore + 26, W, shore - 2); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fill();
    x.save(); x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 12; x.lineCap = 'round';
    x.beginPath(); x.moveTo(0, shore + 6); x.bezierCurveTo(W * 0.3, shore - 18, W * 0.66, shore + 22, W, shore - 6); x.stroke(); x.restore();
    for (var s = 0; s < 12; s++) { x.fillStyle = 'rgba(220,170,110,.4)'; x.beginPath(); x.ellipse(rnd() * W, shore + 56 + rnd() * 120, 5, 3, rnd() * 3, 0, PI2); x.fill(); }
    paint(x, function (c) { pStar5(c, 120, 700, 26, -Math.PI / 2 + 0.2); }, '#FF9F8A', 4.5);
    paint(x, function (c) { pCircle(c, 914, 706, 18); }, '#FFB3C7', 4.5);
    paint(x, function (c) { pCircle(c, 914, 706, 8); }, '#FFE3EC', 0);
  }
  function bgSchool(x, spec, rnd) {
    var gy = spec.groundY;
    var winter = spec.weather === 'snow';
    paintOutdoorSky(x, spec, rnd, 550);
    paint(x, function (c) { pRR(c, 212, 196, 600, 344, 26); }, '#FFF1DC', 6);
    paint(x, function (c) { c.beginPath(); c.moveTo(168, 208); c.lineTo(512, 74); c.lineTo(856, 208); c.closePath(); }, '#F2786E', 6);
    if (winter) {
      paint(x, function (c) { c.beginPath(); c.moveTo(190, 194); c.lineTo(512, 80); c.lineTo(834, 194); c.lineTo(796, 196); c.lineTo(512, 108); c.lineTo(228, 196); c.closePath(); }, '#FFFFFF', 3);
    }
    for (var r = 0; r < 2; r++) {
      for (var c2 = 0; c2 < 3; c2++) {
        var wx = 252 + c2 * 182, wy = 242 + r * 102;
        paint(x, function (c) { pRR(c, wx, wy, 112, 76, 12); }, '#BFE6FF', 5);
        x.save(); x.strokeStyle = '#FFFFFF'; x.lineWidth = 8;
        x.beginPath(); x.moveTo(wx + 56, wy); x.lineTo(wx + 56, wy + 76); x.moveTo(wx, wy + 38); x.lineTo(wx + 112, wy + 38); x.stroke(); x.restore();
      }
    }
    paint(x, function (c) { pRR(c, 452, 400, 120, 140, 18); }, '#C98B5E', 6);
    paint(x, function (c) { pCircle(c, 548, 472, 8); }, '#FFD45C', 4);
    paint(x, function (c) { pRR(c, 470, 416, 84, 50, 10); }, '#BFE6FF', 4.5);
    paint(x, function (c) { c.beginPath(); c.moveTo(426, 404); c.lineTo(512, 356); c.lineTo(598, 404); c.closePath(); }, '#FFC94D', 5.5);
    paint(x, function (c) { pCircle(c, 512, 166, 48); }, '#FFE9B0', 5);
    paint(x, function (c) { pCircle(c, 512, 166, 35); }, '#FFFFFF', 4);
    paint(x, function (c) { pEllipse(c, 502, 158, 15, 7, -0.6); }, '#6FBF73', 3.5);
    paint(x, function (c) { pEllipse(c, 522, 158, 15, 7, 0.6); }, '#6FBF73', 3.5);
    drawTree(x, 92, 600, 0.92, winter, rnd);
    drawTree(x, 932, 604, 0.96, winter, rnd);
    paintGroundOutdoor(x, gy - 142, winter, rnd);
    x.save(); x.fillStyle = winter ? '#E6EFF8' : '#F7E6C2';
    for (var k = 0; k < 5; k++) { x.beginPath(); x.ellipse(512, 610 + k * 32, 86 - k * 8, 13, 0, 0, PI2); x.fill(); }
    x.restore();
    if (!winter) scatterFlowers(x, rnd, 12, gy + 16, H - 14);
  }

  /* ---------------- 얼굴 표정 부품 ---------------- */
  function drawEyes(x, cx, cy, gap, r, expr) {
    var ex1 = cx - gap, ex2 = cx + gap;
    var er = expr === 'excited' ? r * 1.18 : r;
    x.save();
    x.fillStyle = '#3A2B22';
    x.beginPath(); x.arc(ex1, cy, er, 0, PI2); x.arc(ex2, cy, er, 0, PI2); x.fill();
    x.fillStyle = '#FFFFFF';
    x.beginPath(); x.arc(ex1 - er * 0.32, cy - er * 0.34, er * 0.36, 0, PI2); x.arc(ex2 - er * 0.32, cy - er * 0.34, er * 0.36, 0, PI2); x.fill();
    if (expr === 'excited') {
      x.beginPath(); x.arc(ex1 + er * 0.36, cy + er * 0.36, er * 0.22, 0, PI2); x.arc(ex2 + er * 0.36, cy + er * 0.36, er * 0.22, 0, PI2); x.fill();
    }
    x.restore();
  }
  function drawMouth(x, cx, cy, w, expr) {
    x.save();
    x.strokeStyle = INK; x.lineWidth = 5; x.lineCap = 'round'; x.lineJoin = 'round';
    if (expr === 'sad') {
      x.beginPath(); x.moveTo(cx - w * 0.6, cy + 5); x.quadraticCurveTo(cx, cy - 6, cx + w * 0.6, cy + 5); x.stroke();
    } else if (expr === 'excited' || expr === 'happy') {
      var mh = expr === 'excited' ? w * 0.95 : w * 0.62;
      x.beginPath(); x.moveTo(cx - w * 0.62, cy - 2); x.quadraticCurveTo(cx, cy + mh, cx + w * 0.62, cy - 2); x.closePath();
      x.fillStyle = '#B94B55'; x.fill(); x.stroke();
      x.save();
      x.beginPath(); x.moveTo(cx - w * 0.62, cy - 2); x.quadraticCurveTo(cx, cy + mh, cx + w * 0.62, cy - 2); x.closePath(); x.clip();
      x.fillStyle = '#F08A8F'; x.beginPath(); x.ellipse(cx, cy + mh * 0.78, w * 0.4, mh * 0.36, 0, 0, PI2); x.fill();
      x.restore();
    } else {
      x.beginPath(); x.moveTo(cx - w * 0.55, cy); x.quadraticCurveTo(cx, cy + w * 0.5, cx + w * 0.55, cy); x.stroke();
    }
    x.restore();
  }
  function cheeks(x, cx, y, dx, rx, ry, a) {
    x.save(); x.fillStyle = 'rgba(255,140,160,' + (a || 0.48) + ')';
    x.beginPath(); x.ellipse(cx - dx, y, rx, ry, 0, 0, PI2); x.fill();
    x.beginPath(); x.ellipse(cx + dx, y, rx, ry, 0, 0, PI2); x.fill();
    x.restore();
  }

  /* ---------------- 사람 ---------------- */
  function drawKid(x, o) {
    var expr = o.expr || 'smile';
    var shirt = o.shirt || '#FFD45C', pants = o.pants || '#5B7BC6';
    var skin = o.skin || '#FFE0C6', hair = o.hair || '#5B4030';
    var raised = expr === 'excited';
    paint(x, function (c) { pRR(c, -31, -62, 27, 56, 11); }, pants, 5.5);
    paint(x, function (c) { pRR(c, 4, -62, 27, 56, 11); }, pants, 5.5);
    paint(x, function (c) { pEllipse(c, -17, -6, 22, 12); }, '#F07A6A', 5);
    paint(x, function (c) { pEllipse(c, 18, -6, 22, 12); }, '#F07A6A', 5);
    function arm(sign) {
      var pts = raised ? [[sign * 38, -136], [sign * 66, -150], [sign * 76, -190]] : [[sign * 38, -134], [sign * 58, -108], [sign * 64, -78]];
      strokeInkLine(x, pts, shirt, 16);
      paint(x, function (c) { pCircle(c, pts[2][0], pts[2][1], 12); }, skin, 5);
    }
    arm(-1); arm(1);
    paint(x, function (c) { pRR(c, -46, -148, 92, 98, 28); }, shirt, 5.5);
    paint(x, function (c) { pStar5(c, 0, -104, 14); }, 'rgba(255,255,255,.82)', 0);
    paint(x, function (c) { pRR(c, -13, -152, 26, 14, 6); }, skin, 0);
    paint(x, function (c) { pCircle(c, -49, -186, 12); }, skin, 5);
    paint(x, function (c) { pCircle(c, 49, -186, 12); }, skin, 5);
    paint(x, function (c) { pCircle(c, 0, -190, 50); }, skin, 5.5);
    cheeks(x, 0, -172, 30, 10, 7, 0.5);
    paint(x, function (c) {
      c.beginPath();
      c.moveTo(-50, -190);
      c.bezierCurveTo(-56, -252, 56, -252, 50, -190);
      c.bezierCurveTo(43, -207, 30, -214, 19, -201);
      c.bezierCurveTo(11, -215, -5, -217, -15, -201);
      c.bezierCurveTo(-28, -215, -42, -208, -50, -190);
      c.closePath();
    }, hair, 5.5);
    if (expr === 'sad') {
      x.save(); x.strokeStyle = INK; x.lineWidth = 4.5; x.lineCap = 'round';
      x.beginPath(); x.moveTo(-27, -212); x.lineTo(-11, -206); x.moveTo(27, -212); x.lineTo(11, -206); x.stroke(); x.restore();
    }
    drawEyes(x, 0, -192, 18, 5.8, expr);
    drawMouth(x, 0, -170, 15, expr);
    if (expr === 'sad') paint(x, function (c) { pEllipse(c, 23, -176, 5, 7); }, '#8FD3F7', 0);
  }
  function drawDad(x, o) {
    var expr = o.expr || 'smile';
    var shirt = o.dadShirt || '#5B8FD9', pants = o.dadPants || '#4A5A7A';
    var skin = o.skin || '#FFE0C6', hair = o.hair || '#5B4030';
    var raised = expr === 'excited';
    paint(x, function (c) { pRR(c, -36, -92, 31, 86, 12); }, pants, 5.5);
    paint(x, function (c) { pRR(c, 5, -92, 31, 86, 12); }, pants, 5.5);
    paint(x, function (c) { pEllipse(c, -20, -6, 24, 12); }, '#3F4A60', 5);
    paint(x, function (c) { pEllipse(c, 20, -6, 24, 12); }, '#3F4A60', 5);
    function arm(sign) {
      var pts = raised ? [[sign * 46, -190], [sign * 74, -206], [sign * 86, -246]] : [[sign * 46, -190], [sign * 70, -158], [sign * 76, -120]];
      strokeInkLine(x, pts, shirt, 18);
      paint(x, function (c) { pCircle(c, pts[2][0], pts[2][1], 13); }, skin, 5);
    }
    arm(-1); arm(1);
    paint(x, function (c) { pRR(c, -52, -212, 104, 128, 30); }, shirt, 5.5);
    x.save(); x.fillStyle = 'rgba(255,255,255,.85)';
    for (var i = 0; i < 3; i++) { x.beginPath(); x.arc(0, -176 + i * 28, 5, 0, PI2); x.fill(); }
    x.restore();
    paint(x, function (c) { pRR(c, -14, -218, 28, 16, 7); }, skin, 0);
    paint(x, function (c) { pCircle(c, -45, -252, 12); }, skin, 5);
    paint(x, function (c) { pCircle(c, 45, -252, 12); }, skin, 5);
    paint(x, function (c) { pCircle(c, 0, -256, 46); }, skin, 5.5);
    cheeks(x, 0, -238, 27, 9, 6, 0.42);
    paint(x, function (c) {
      c.beginPath();
      c.moveTo(-46, -258);
      c.bezierCurveTo(-50, -312, 50, -312, 46, -258);
      c.bezierCurveTo(40, -276, 22, -280, 6, -272);
      c.bezierCurveTo(-6, -282, -30, -278, -46, -258);
      c.closePath();
    }, hair, 5.5);
    drawEyes(x, 0, -256, 17, 5.4, expr);
    x.save(); x.strokeStyle = '#6B5A4A'; x.lineWidth = 4.5;
    x.beginPath(); x.arc(-17, -256, 16, 0, PI2); x.stroke();
    x.beginPath(); x.arc(17, -256, 16, 0, PI2); x.stroke();
    x.beginPath(); x.moveTo(-1, -256); x.lineTo(1, -256); x.stroke(); x.restore();
    drawMouth(x, 0, -232, 14, expr);
  }
  function drawMom(x, o) {
    var expr = o.expr || 'smile';
    var dress = o.momDress || '#F28BA8';
    var skin = o.skin || '#FFE0C6', hair = o.hair || '#5B4030';
    var raised = expr === 'excited';
    paint(x, function (c) {
      c.beginPath();
      c.moveTo(-50, -250);
      c.bezierCurveTo(-74, -302, 74, -302, 50, -250);
      c.bezierCurveTo(66, -230, 68, -190, 56, -168);
      c.lineTo(-56, -168);
      c.bezierCurveTo(-68, -190, -66, -230, -50, -250);
      c.closePath();
    }, hair, 5.5);
    paint(x, function (c) { pRR(c, -24, -62, 20, 54, 10); }, skin, 5);
    paint(x, function (c) { pRR(c, 4, -62, 20, 54, 10); }, skin, 5);
    paint(x, function (c) { pEllipse(c, -14, -6, 18, 10); }, '#E86A8C', 5);
    paint(x, function (c) { pEllipse(c, 14, -6, 18, 10); }, '#E86A8C', 5);
    function arm(sign) {
      var pts = raised ? [[sign * 40, -196], [sign * 66, -208], [sign * 78, -244]] : [[sign * 40, -196], [sign * 62, -160], [sign * 68, -124]];
      strokeInkLine(x, pts, dress, 15);
      paint(x, function (c) { pCircle(c, pts[2][0], pts[2][1], 11); }, skin, 5);
    }
    arm(-1); arm(1);
    paint(x, function (c) {
      c.beginPath();
      c.moveTo(-40, -216);
      c.quadraticCurveTo(-58, -150, -70, -58);
      c.quadraticCurveTo(0, -40, 70, -58);
      c.quadraticCurveTo(58, -150, 40, -216);
      c.closePath();
    }, dress, 5.5);
    x.save(); x.fillStyle = 'rgba(255,255,255,.78)';
    var dots = [[-24, -120], [10, -100], [-6, -150], [26, -160], [-30, -84], [30, -84]];
    for (var i = 0; i < dots.length; i++) { x.beginPath(); x.arc(dots[i][0], dots[i][1], 5, 0, PI2); x.fill(); }
    x.restore();
    paint(x, function (c) { pRR(c, -12, -220, 24, 14, 6); }, skin, 0);
    paint(x, function (c) { pCircle(c, 0, -250, 44); }, skin, 5.5);
    cheeks(x, 0, -234, 26, 9, 6, 0.5);
    paint(x, function (c) {
      c.beginPath();
      c.moveTo(-44, -252);
      c.bezierCurveTo(-48, -304, 48, -304, 44, -252);
      c.bezierCurveTo(36, -278, 14, -290, 2, -280);
      c.bezierCurveTo(-12, -292, -34, -280, -44, -252);
      c.closePath();
    }, hair, 5.5);
    drawEyes(x, 0, -250, 16, 5.8, expr);
    x.save(); x.strokeStyle = INK; x.lineWidth = 3.5; x.lineCap = 'round';
    x.beginPath(); x.moveTo(-27, -262); x.lineTo(-33, -268); x.moveTo(27, -262); x.lineTo(33, -268); x.stroke(); x.restore();
    drawMouth(x, 0, -228, 13, expr);
    paint(x, function (c) { pCircle(c, 36, -276, 10); }, '#FFC94D', 4);
    paint(x, function (c) { pCircle(c, 36, -276, 4); }, '#F2786E', 0);
  }

  /* ---------------- 동물 ---------------- */
  function drawCat(x) {
    var col = '#F6B26B', dark = darken(col, 0.14), cream = '#FFF3DD';
    strokeLine(x, [[40, -34], [74, -40], [92, -72], [78, -100]], INK, 22);
    strokeLine(x, [[40, -34], [74, -40], [92, -72], [78, -100]], col, 14);
    paint(x, function (c) { pCircle(c, 78, -100, 9); }, cream, 4.5);
    paint(x, function (c) { pEllipse(c, 0, -52, 52, 50); }, col, 5.5);
    paint(x, function (c) { pEllipse(c, 0, -40, 28, 30); }, cream, 0);
    paint(x, function (c) { pEllipse(c, -24, -10, 18, 11); }, cream, 5);
    paint(x, function (c) { pEllipse(c, 24, -10, 18, 11); }, cream, 5);
    x.save(); x.strokeStyle = dark; x.lineWidth = 5; x.lineCap = 'round';
    x.beginPath(); x.moveTo(44, -66); x.lineTo(36, -74); x.moveTo(48, -48); x.lineTo(38, -54); x.moveTo(-44, -66); x.lineTo(-36, -74); x.stroke(); x.restore();
    paint(x, function (c) { c.beginPath(); c.moveTo(-44, -136); c.lineTo(-34, -176); c.lineTo(-8, -150); c.closePath(); }, col, 5.5);
    paint(x, function (c) { c.beginPath(); c.moveTo(44, -136); c.lineTo(34, -176); c.lineTo(8, -150); c.closePath(); }, col, 5.5);
    paint(x, function (c) { c.beginPath(); c.moveTo(-36, -142); c.lineTo(-32, -162); c.lineTo(-17, -148); c.closePath(); }, '#FFB3C7', 0);
    paint(x, function (c) { c.beginPath(); c.moveTo(36, -142); c.lineTo(32, -162); c.lineTo(17, -148); c.closePath(); }, '#FFB3C7', 0);
    paint(x, function (c) { pCircle(c, 0, -116, 46); }, col, 5.5);
    x.save(); x.strokeStyle = dark; x.lineWidth = 5; x.lineCap = 'round';
    x.beginPath(); x.moveTo(0, -162); x.lineTo(0, -148); x.moveTo(-14, -158); x.lineTo(-10, -148); x.moveTo(14, -158); x.lineTo(10, -148); x.stroke(); x.restore();
    x.save(); x.fillStyle = cream;
    x.beginPath(); x.ellipse(-13, -100, 15, 12, 0, 0, PI2); x.fill();
    x.beginPath(); x.ellipse(13, -100, 15, 12, 0, 0, PI2); x.fill(); x.restore();
    drawEyes(x, 0, -120, 19, 7, 'smile');
    paint(x, function (c) { c.beginPath(); c.moveTo(-6, -112); c.lineTo(6, -112); c.lineTo(0, -105); c.closePath(); }, '#F2788A', 3.5);
    x.save(); x.strokeStyle = INK; x.lineWidth = 4; x.lineCap = 'round';
    x.beginPath(); x.moveTo(0, -104); x.quadraticCurveTo(-7, -96, -13, -102); x.moveTo(0, -104); x.quadraticCurveTo(7, -96, 13, -102); x.stroke(); x.restore();
    x.save(); x.strokeStyle = 'rgba(74,58,48,.6)'; x.lineWidth = 3.5; x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-28, -104); x.lineTo(-58, -112); x.moveTo(-28, -100); x.lineTo(-60, -98);
    x.moveTo(28, -104); x.lineTo(58, -112); x.moveTo(28, -100); x.lineTo(60, -98);
    x.stroke(); x.restore();
    cheeks(x, 0, -108, 30, 8, 5, 0.4);
  }
  function drawDog(x) {
    var col = '#D9A26B', dark = '#B07A46', cream = '#FFF1DD';
    strokeLine(x, [[40, -44], [72, -52], [88, -84]], INK, 20);
    strokeLine(x, [[40, -44], [72, -52], [88, -84]], col, 12);
    paint(x, function (c) { pEllipse(c, 0, -48, 50, 48); }, col, 5.5);
    paint(x, function (c) { pEllipse(c, 0, -42, 28, 30); }, cream, 0);
    paint(x, function (c) { pEllipse(c, -24, -10, 18, 11); }, cream, 5);
    paint(x, function (c) { pEllipse(c, 24, -10, 18, 11); }, cream, 5);
    paint(x, function (c) { pEllipse(c, -48, -112, 17, 30, 0.22); }, dark, 5.5);
    paint(x, function (c) { pEllipse(c, 48, -112, 17, 30, -0.22); }, dark, 5.5);
    paint(x, function (c) { pCircle(c, 0, -114, 44); }, col, 5.5);
    paint(x, function (c) { pCircle(c, 18, -122, 15); }, dark, 0);
    paint(x, function (c) { pEllipse(c, 0, -98, 26, 20); }, cream, 5);
    paint(x, function (c) { pEllipse(c, 0, -108, 9, 7); }, '#3A2B22', 0);
    drawEyes(x, 0, -124, 18, 6, 'smile');
    x.save(); x.strokeStyle = INK; x.lineWidth = 4.2; x.lineCap = 'round';
    x.beginPath(); x.moveTo(0, -102); x.lineTo(0, -94); x.moveTo(0, -94); x.quadraticCurveTo(-8, -86, -14, -92); x.moveTo(0, -94); x.quadraticCurveTo(8, -86, 14, -92); x.stroke(); x.restore();
    paint(x, function (c) { pEllipse(c, 0, -83, 8, 9); }, '#F2788A', 4);
  }
  function drawRabbit(x) {
    var col = '#FFF9F2', pink = '#FFC2D4';
    paint(x, function (c) { pCircle(c, 44, -26, 15); }, col, 5);
    paint(x, function (c) { pEllipse(c, -20, -10, 18, 11); }, col, 5);
    paint(x, function (c) { pEllipse(c, 20, -10, 18, 11); }, col, 5);
    paint(x, function (c) { pEllipse(c, 0, -48, 42, 46); }, col, 5.5);
    paint(x, function (c) { pEllipse(c, -16, -148, 12, 40, -0.12); }, col, 5.5);
    paint(x, function (c) { pEllipse(c, 16, -148, 12, 40, 0.12); }, col, 5.5);
    paint(x, function (c) { pEllipse(c, -16, -146, 6, 28, -0.12); }, pink, 0);
    paint(x, function (c) { pEllipse(c, 16, -146, 6, 28, 0.12); }, pink, 0);
    paint(x, function (c) { pCircle(c, 0, -104, 38); }, col, 5.5);
    cheeks(x, 0, -94, 24, 8, 5, 0.5);
    drawEyes(x, 0, -106, 15, 6, 'smile');
    paint(x, function (c) { pEllipse(c, 0, -96, 6, 4.5); }, '#F2788A', 0);
    x.save(); x.strokeStyle = INK; x.lineWidth = 4; x.lineCap = 'round';
    x.beginPath(); x.moveTo(0, -92); x.lineTo(0, -86); x.moveTo(0, -86); x.quadraticCurveTo(-6, -80, -11, -86); x.moveTo(0, -86); x.quadraticCurveTo(6, -80, 11, -86); x.stroke(); x.restore();
  }
  function drawHippo(x) {
    var col = '#B9A8DD', lite = '#D9CEF2';
    paint(x, function (c) { pRR(c, -46, -32, 28, 34, 10); }, col, 5.5);
    paint(x, function (c) { pRR(c, 18, -32, 28, 34, 10); }, col, 5.5);
    paint(x, function (c) { pEllipse(c, 0, -62, 62, 46); }, col, 5.5);
    paint(x, function (c) { pEllipse(c, 0, -54, 36, 28); }, lite, 0);
    paint(x, function (c) { pCircle(c, -40, -152, 12); }, col, 5);
    paint(x, function (c) { pCircle(c, 40, -152, 12); }, col, 5);
    paint(x, function (c) { pCircle(c, -40, -152, 5); }, '#FFC2D4', 0);
    paint(x, function (c) { pCircle(c, 40, -152, 5); }, '#FFC2D4', 0);
    paint(x, function (c) { pEllipse(c, 0, -116, 52, 40); }, col, 5.5);
    paint(x, function (c) { pEllipse(c, 0, -94, 44, 28); }, lite, 5);
    drawEyes(x, 0, -136, 24, 5.5, 'smile');
    x.save(); x.fillStyle = INK;
    x.beginPath(); x.ellipse(-12, -98, 5, 7, 0, 0, PI2); x.fill();
    x.beginPath(); x.ellipse(12, -98, 5, 7, 0, 0, PI2); x.fill(); x.restore();
    x.save(); x.strokeStyle = INK; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(-10, -80); x.quadraticCurveTo(0, -72, 10, -80); x.stroke(); x.restore();
    cheeks(x, 0, -112, 36, 8, 5, 0.45);
  }
  function drawBear(x) {
    var col = '#C99A6B', lite = '#F1D9B8';
    paint(x, function (c) { pRR(c, -40, -34, 30, 36, 12); }, col, 5.5);
    paint(x, function (c) { pRR(c, 10, -34, 30, 36, 12); }, col, 5.5);
    paint(x, function (c) { pEllipse(c, 0, -72, 54, 48); }, col, 5.5);
    paint(x, function (c) { pEllipse(c, 0, -64, 30, 30); }, lite, 0);
    paint(x, function (c) { pCircle(c, -36, -152, 16); }, col, 5.5);
    paint(x, function (c) { pCircle(c, 36, -152, 16); }, col, 5.5);
    paint(x, function (c) { pCircle(c, -36, -152, 7); }, '#FFC2D4', 0);
    paint(x, function (c) { pCircle(c, 36, -152, 7); }, '#FFC2D4', 0);
    paint(x, function (c) { pCircle(c, 0, -118, 44); }, col, 5.5);
    paint(x, function (c) { pEllipse(c, 0, -100, 25, 19); }, lite, 5);
    paint(x, function (c) { pEllipse(c, 0, -108, 8, 6); }, '#3A2B22', 0);
    drawEyes(x, 0, -126, 18, 6, 'smile');
    x.save(); x.strokeStyle = INK; x.lineWidth = 4.2; x.lineCap = 'round';
    x.beginPath(); x.moveTo(0, -104); x.lineTo(0, -98); x.moveTo(0, -98); x.quadraticCurveTo(-6, -91, -12, -97); x.moveTo(0, -98); x.quadraticCurveTo(6, -91, 12, -97); x.stroke(); x.restore();
    cheeks(x, 0, -112, 30, 8, 5, 0.4);
  }
  function drawDino(x) {
    var col = '#8CD08A', belly = '#F6F0B8', spike = '#FFD45C';
    paint(x, function (c) { c.beginPath(); c.moveTo(-40, -64); c.quadraticCurveTo(-86, -60, -104, -30); c.quadraticCurveTo(-72, -30, -46, -40); c.closePath(); }, col, 5.5);
    paint(x, function (c) { pRR(c, -34, -46, 28, 48, 12); }, col, 5.5);
    paint(x, function (c) { pRR(c, 14, -46, 28, 48, 12); }, col, 5.5);
    var sp = [[-38, -112], [-12, -122], [14, -116]];
    for (var i = 0; i < sp.length; i++) {
      var p = sp[i];
      paint(x, function (c) { c.beginPath(); c.moveTo(p[0] - 12, p[1] + 6); c.lineTo(p[0], p[1] - 22); c.lineTo(p[0] + 12, p[1] + 6); c.closePath(); }, spike, 4.5);
    }
    paint(x, function (c) { pEllipse(c, -6, -78, 60, 44); }, col, 5.5);
    paint(x, function (c) { pEllipse(c, -4, -70, 34, 26); }, belly, 0);
    strokeInkLine(x, [[26, -100], [48, -130], [58, -150]], col, 26);
    paint(x, function (c) { pEllipse(c, 68, -168, 40, 30); }, col, 5.5);
    paint(x, function (c) { pCircle(c, 80, -176, 5.5); }, '#3A2B22', 0);
    paint(x, function (c) { pCircle(c, 81.5, -177.5, 2); }, '#FFFFFF', 0);
    x.save(); x.strokeStyle = INK; x.lineWidth = 4.2; x.lineCap = 'round'; x.beginPath(); x.moveTo(62, -160); x.quadraticCurveTo(74, -152, 88, -158); x.stroke(); x.restore();
    cheeks(x, 68, -162, 10, 6, 4, 0.45);
  }
  function drawFish(x) {
    paint(x, function (c) { pRR(c, -42, -12, 84, 16, 8); }, '#E8B36B', 5);
    x.save();
    pCircle(x, 0, -84, 68); x.clip();
    x.fillStyle = '#DDF3FF'; x.fillRect(-72, -160, 144, 160);
    var wg = x.createLinearGradient(0, -94, 0, -16);
    wg.addColorStop(0, 'rgba(120,205,245,.72)'); wg.addColorStop(1, 'rgba(86,170,230,.85)');
    x.fillStyle = wg; x.fillRect(-72, -94, 144, 82);
    x.fillStyle = 'rgba(255,255,255,.65)'; x.beginPath(); x.ellipse(0, -94, 68, 8, 0, 0, PI2); x.fill();
    paint(x, function (c) { pEllipse(c, -6, -64, 30, 18); }, '#FF9F5A', 4.5);
    paint(x, function (c) { c.beginPath(); c.moveTo(20, -64); c.lineTo(50, -80); c.lineTo(50, -48); c.closePath(); }, '#FF9F5A', 4.5);
    paint(x, function (c) { pEllipse(c, -10, -72, 14, 7, -0.3); }, '#FFD45C', 3.5);
    paint(x, function (c) { pCircle(c, -20, -68, 4.2); }, '#3A2B22', 0);
    paint(x, function (c) { pCircle(c, -19, -69, 1.5); }, '#FFFFFF', 0);
    x.restore();
    paint(x, function (c) { pCircle(c, 0, -84, 68); }, null, 5.5);
    paint(x, function (c) { pEllipse(c, 0, -150, 34, 9); }, '#F2FBFF', 5);
    var bub = [[38, -98, 5], [46, -110, 4], [30, -120, 3]];
    for (var i = 0; i < bub.length; i++) { var b = bub[i]; paint(x, function (c) { pCircle(c, b[0], b[1], b[2]); }, '#FFFFFF', 3); }
  }
  function drawButterfly(x, o) {
    var c1 = o.variant % 2 ? '#C79BF2' : '#FF9FC7', c2 = o.variant % 2 ? '#FFB3D9' : '#8FC4FF';
    paint(x, function (c) { pEllipse(c, -38, -64, 33, 27, -0.5); }, c1, 5);
    paint(x, function (c) { pEllipse(c, 38, -64, 33, 27, 0.5); }, c1, 5);
    paint(x, function (c) { pEllipse(c, -28, -24, 22, 18, 0.3); }, c2, 5);
    paint(x, function (c) { pEllipse(c, 28, -24, 22, 18, -0.3); }, c2, 5);
    paint(x, function (c) { pCircle(c, -42, -66, 8); }, '#FFFFFF', 0);
    paint(x, function (c) { pCircle(c, 42, -66, 8); }, '#FFFFFF', 0);
    paint(x, function (c) { pEllipse(c, 0, -46, 9, 34); }, '#5B4632', 4.5);
    paint(x, function (c) { pCircle(c, 0, -86, 12); }, '#5B4632', 4.5);
    x.save(); x.strokeStyle = INK; x.lineWidth = 4; x.lineCap = 'round';
    x.beginPath(); x.moveTo(-4, -94); x.quadraticCurveTo(-14, -112, -22, -112); x.moveTo(4, -94); x.quadraticCurveTo(14, -112, 22, -112); x.stroke(); x.restore();
    paint(x, function (c) { pCircle(c, -5, -88, 2.5); }, '#FFFFFF', 0); paint(x, function (c) { pCircle(c, 5, -88, 2.5); }, '#FFFFFF', 0);
  }
  function drawBird(x) {
    var col = '#FFE066', wing = '#FFC94D';
    strokeLine(x, [[-4, -14], [-10, 0]], '#F28C28', 5); strokeLine(x, [[6, -14], [10, 0]], '#F28C28', 5);
    paint(x, function (c) { c.beginPath(); c.moveTo(-22, -40); c.lineTo(-52, -54); c.lineTo(-50, -32); c.lineTo(-24, -26); c.closePath(); }, wing, 5);
    paint(x, function (c) { pEllipse(c, 0, -46, 36, 30); }, col, 5.5);
    paint(x, function (c) { pEllipse(c, -8, -46, 20, 13, -0.4); }, wing, 4.5);
    paint(x, function (c) { pCircle(c, 24, -74, 22); }, col, 5.5);
    paint(x, function (c) { c.beginPath(); c.moveTo(44, -76); c.lineTo(62, -70); c.lineTo(44, -64); c.closePath(); }, '#FF9F43', 4.5);
    paint(x, function (c) { pCircle(c, 28, -80, 4.5); }, '#3A2B22', 0);
    paint(x, function (c) { pCircle(c, 29.5, -81.5, 1.6); }, '#FFFFFF', 0);
    x.save(); x.fillStyle = 'rgba(255,140,160,.45)'; x.beginPath(); x.arc(20, -68, 6, 0, PI2); x.fill(); x.restore();
  }

  /* ---------------- 사물 ---------------- */
  function drawLego(x, o) {
    var cols = ['#F25C54', '#FFC145', '#4D96FF', '#6BCB77', '#B983FF', '#FF8FB1', '#FF9F5A'];
    var rnd = o.rnd || Math.random;
    function brick(bx, by, w, h, col) {
      var n = 4, gap = w / n;
      for (var i = 0; i < n; i++) {
        paint(x, function (c) { pRR(c, bx + i * gap + gap * 0.22, by - 9, gap * 0.56, 13, 4); }, col, 4.5);
      }
      paint(x, function (c) { pRR(c, bx, by, w, h, 7); }, col, 5.5);
      x.save(); x.fillStyle = 'rgba(255,255,255,.35)'; pRR(x, bx + 6, by + 5, w - 12, 7, 3); x.fill(); x.restore();
    }
    var rows = [
      { y: -38, xs: [-96, -32, 32] },
      { y: -76, xs: [-64, 0] },
      { y: -114, xs: [-64, 0] },
      { y: -152, xs: [-32] }
    ];
    var ci = Math.floor(rnd() * cols.length);
    for (var r = 0; r < rows.length; r++) {
      for (var k = 0; k < rows[r].xs.length; k++) {
        brick(rows[r].xs[k], rows[r].y, 64, 34, cols[(ci++) % cols.length]);
      }
    }
    paint(x, function (c) { pStar4(c, 60, -158, 16, 0.2); }, '#FFE066', 4.5);
    paint(x, function (c) { pStar4(c, -72, -178, 10, 0.3); }, '#FFE066', 3.5);
  }
  function drawBowl(x) {
    var food = ['#C98B4E', '#E2A45F', '#B87B3E'];
    var pts = [[-30, -46, 14], [-6, -54, 15], [18, -52, 14], [36, -44, 11], [-16, -42, 12], [8, -42, 12], [26, -42, 11]];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      paint(x, function (c) { pCircle(c, p[0], p[1], p[2]); }, food[i % 3], 4.5);
    }
    paint(x, function (c) {
      c.beginPath();
      c.moveTo(-64, -38);
      c.quadraticCurveTo(-60, 2, 0, 2);
      c.quadraticCurveTo(60, 2, 64, -38);
      c.closePath();
    }, '#7FB7E8', 5.5);
    paint(x, function (c) { pEllipse(c, 0, -38, 64, 12); }, '#A9D3F2', 5.5);
    paint(x, function (c) { pHeart(c, 0, -20, 10); }, '#FFFFFF', 0);
  }
  function drawCake(x) {
    paint(x, function (c) { pEllipse(c, 0, -8, 96, 14); }, '#FFFFFF', 5);
    paint(x, function (c) { pRR(c, -78, -84, 156, 76, 16); }, '#FFE1EC', 5.5);
    paint(x, function (c) { pRR(c, -52, -142, 104, 62, 14); }, '#FFF3D6', 5.5);
    for (var i = 0; i < 5; i++) { var px = -60 + i * 30; paint(x, function (c) { pCircle(c, px, -84, 15); }, '#FFFFFF', 4); }
    for (var j = 0; j < 3; j++) { var qx = -36 + j * 36; paint(x, function (c) { pCircle(c, qx, -142, 14); }, '#FFFFFF', 4); }
    paint(x, function (c) { pCircle(c, -40, -62, 9); }, '#F2788A', 3.5);
    paint(x, function (c) { pCircle(c, 20, -58, 9); }, '#F2788A', 3.5);
    var cx3 = [-30, 0, 30];
    var ccol = ['#8FC4FF', '#FFB3C7', '#9FE0C0'];
    for (var k = 0; k < 3; k++) {
      var xk = cx3[k];
      paint(x, function (c) { pRR(c, xk - 7, -190, 14, 52, 5); }, ccol[k], 4.5);
      paint(x, function (c) { c.beginPath(); c.moveTo(xk, -222); c.quadraticCurveTo(xk + 14, -204, xk, -192); c.quadraticCurveTo(xk - 14, -204, xk, -222); c.closePath(); }, '#FFB347', 4);
      paint(x, function (c) { pCircle(c, xk, -202, 5); }, '#FFE066', 0);
    }
  }
  function drawIcecream(x) {
    paint(x, function (c) { c.beginPath(); c.moveTo(-40, -74); c.lineTo(0, 0); c.lineTo(40, -74); c.closePath(); }, '#EAB36B', 5.5);
    x.save(); x.strokeStyle = 'rgba(150,95,40,.55)'; x.lineWidth = 4; x.lineCap = 'round';
    x.beginPath(); x.moveTo(-26, -62); x.lineTo(24, -24); x.moveTo(26, -62); x.lineTo(-24, -24); x.moveTo(-10, -46); x.lineTo(10, -46); x.stroke(); x.restore();
    paint(x, function (c) { pCircle(c, 0, -100, 38); }, '#FFC2D4', 5.5);
    paint(x, function (c) { pCircle(c, 0, -140, 28); }, '#FFF0B3', 5.5);
    paint(x, function (c) { pCircle(c, 4, -176, 10); }, '#F25C54', 4.5);
    x.save(); x.fillStyle = '#FFFFFF';
    var sp = [[-16, -104], [8, -92], [16, -112], [-6, -140], [10, -146]];
    for (var i = 0; i < sp.length; i++) { x.beginPath(); x.arc(sp[i][0], sp[i][1], 4, 0, PI2); x.fill(); }
    x.restore();
  }
  function drawSnowman(x) {
    strokeLine(x, [[-44, -150], [-72, -168], [-92, -190]], INK, 8);
    strokeLine(x, [[-72, -168], [-88, -160]], INK, 6);
    strokeLine(x, [[44, -150], [72, -168], [92, -190]], INK, 8);
    strokeLine(x, [[72, -168], [88, -160]], INK, 6);
    paint(x, function (c) { pCircle(c, 0, -64, 64); }, '#FFFFFF', 5.5);
    paint(x, function (c) { pCircle(c, 0, -150, 47); }, '#FFFFFF', 5.5);
    paint(x, function (c) { pCircle(c, 0, -224, 35); }, '#FFFFFF', 5.5);
    var btn = [-156, -132, -108];
    for (var i = 0; i < btn.length; i++) { var by = btn[i]; paint(x, function (c) { pCircle(c, 0, by, 6); }, '#4A4A55', 3.5); }
    paint(x, function (c) { pRR(c, -46, -194, 92, 20, 10); }, '#E8705F', 5);
    paint(x, function (c) { pRR(c, 16, -186, 22, 48, 9); }, '#E8705F', 5);
    paint(x, function (c) { pRR(c, -34, -270, 68, 14, 7); }, '#5B7BC6', 5);
    paint(x, function (c) { pRR(c, -24, -300, 48, 34, 10); }, '#5B7BC6', 5);
    paint(x, function (c) { pCircle(c, 0, -302, 9); }, '#FFD45C', 4);
    paint(x, function (c) { pCircle(c, -12, -232, 5); }, '#3A2B22', 0);
    paint(x, function (c) { pCircle(c, 12, -232, 5); }, '#3A2B22', 0);
    paint(x, function (c) { c.beginPath(); c.moveTo(-2, -224); c.lineTo(36, -216); c.lineTo(-2, -212); c.closePath(); }, '#FF9F43', 4);
    cheeks(x, 0, -218, 20, 7, 5, 0.45);
    var sm = [[-8, -206], [0, -202], [8, -206]];
    for (var k = 0; k < sm.length; k++) { var sp = sm[k]; paint(x, function (c) { pCircle(c, sp[0], sp[1], 3); }, '#4A4A55', 0); }
  }
  function drawBalloon(x) {
    x.save(); x.strokeStyle = INK; x.lineWidth = 4.5; x.lineCap = 'round';
    x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-18, -30, 16, -56, 2, -88); x.stroke(); x.restore();
    paint(x, function (c) { pHeart(c, 0, -150, 66); }, '#FF7FA8', 5.5);
    x.save(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(-26, -180, 14, 9, -0.7, 0, PI2); x.fill(); x.restore();
    paint(x, function (c) { pHeart(c, 76, -110, 26); }, '#FFD45C', 4.5);
    x.save(); x.strokeStyle = INK; x.lineWidth = 3.5; x.beginPath(); x.moveTo(22, -96); x.quadraticCurveTo(50, -110, 62, -96); x.stroke(); x.restore();
  }
  function drawCar(x, o) {
    var body = o.variant % 3 === 0 ? '#6BB7E8' : (o.variant % 3 === 1 ? '#F2786E' : '#FFB84D');
    paint(x, function (c) { pRR(c, -124, -98, 248, 66, 22); }, body, 5.5);
    paint(x, function (c) { c.beginPath(); c.moveTo(-74, -96); c.quadraticCurveTo(-64, -152, -30, -152); c.lineTo(34, -152); c.quadraticCurveTo(70, -152, 82, -96); c.closePath(); }, body, 5.5);
    paint(x, function (c) { pRR(c, -56, -140, 44, 38, 8); }, '#D6F0FF', 4.5);
    paint(x, function (c) { pRR(c, 8, -140, 44, 38, 8); }, '#D6F0FF', 4.5);
    paint(x, function (c) { pCircle(c, -74, -30, 32); }, '#4A4A55', 5.5);
    paint(x, function (c) { pCircle(c, -74, -30, 15); }, '#D9DEE6', 4.5);
    paint(x, function (c) { pCircle(c, 78, -30, 32); }, '#4A4A55', 5.5);
    paint(x, function (c) { pCircle(c, 78, -30, 15); }, '#D9DEE6', 4.5);
    paint(x, function (c) { pCircle(c, 108, -68, 10); }, '#FFE066', 4.5);
    x.save(); x.strokeStyle = INK; x.lineWidth = 4.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(-4, -92); x.lineTo(-4, -40); x.stroke(); x.restore();
    paint(x, function (c) { pRR(c, -102, -60, 16, 8, 4); }, '#FF8FB5', 3.5);
  }
  function drawBus(x) {
    var body = '#FFC94D';
    paint(x, function (c) { pRR(c, -142, -156, 284, 122, 24); }, body, 5.5);
    var wx = [-118, -72, -26, 20];
    for (var i = 0; i < wx.length; i++) { var px = wx[i]; paint(x, function (c) { pRR(c, px, -136, 38, 40, 8); }, '#D6F0FF', 4.5); }
    paint(x, function (c) { pRR(c, 68, -136, 46, 52, 8); }, '#D6F0FF', 4.5);
    paint(x, function (c) { pRR(c, 68, -78, 46, 34, 8); }, '#C98B5E', 4.5);
    paint(x, function (c) { pCircle(c, -88, -32, 30); }, '#4A4A55', 5.5);
    paint(x, function (c) { pCircle(c, -88, -32, 14); }, '#D9DEE6', 4.5);
    paint(x, function (c) { pCircle(c, 88, -32, 30); }, '#4A4A55', 5.5);
    paint(x, function (c) { pCircle(c, 88, -32, 14); }, '#D9DEE6', 4.5);
    paint(x, function (c) { pCircle(c, 132, -74, 10); }, '#FFE066', 4.5);
    paint(x, function (c) { pRR(c, -62, -178, 124, 24, 10); }, '#FFF7E8', 4.5);
    paint(x, function (c) { pCircle(c, -34, -166, 6); }, '#8FD18A', 3); paint(x, function (c) { pCircle(c, 34, -166, 6); }, '#F2788A', 3);
  }
  function drawPlane(x) {
    paint(x, function (c) { c.beginPath(); c.moveTo(-108, -104); c.lineTo(-150, -160); c.lineTo(-104, -160); c.lineTo(-78, -104); c.closePath(); }, '#7FB7E8', 5.5);
    paint(x, function (c) { pRR(c, -128, -126, 256, 62, 31); }, '#EAF4FF', 5.5);
    paint(x, function (c) { pCircle(c, 118, -95, 26); }, '#F2786E', 5.5);
    for (var i = 0; i < 4; i++) { var px = -64 + i * 40; paint(x, function (c) { pCircle(c, px, -102, 11); }, '#8FD3F7', 4); }
    paint(x, function (c) { c.beginPath(); c.moveTo(-30, -70); c.lineTo(6, -8); c.lineTo(64, -8); c.lineTo(44, -70); c.closePath(); }, '#7FB7E8', 5.5);
    paint(x, function (c) { c.beginPath(); c.moveTo(-96, -70); c.lineTo(-128, -28); c.lineTo(-86, -28); c.lineTo(-64, -70); c.closePath(); }, '#7FB7E8', 5.5);
  }
  function drawRocket(x) {
    paint(x, function (c) { c.beginPath(); c.moveTo(-24, -62); c.quadraticCurveTo(-30, -18, 0, 6); c.quadraticCurveTo(30, -18, 24, -62); c.closePath(); }, '#FF9F43', 5);
    paint(x, function (c) { c.beginPath(); c.moveTo(-12, -60); c.quadraticCurveTo(-14, -26, 0, -8); c.quadraticCurveTo(14, -26, 12, -60); c.closePath(); }, '#FFE066', 0);
    paint(x, function (c) { c.beginPath(); c.moveTo(-40, -96); c.lineTo(-82, -34); c.lineTo(-40, -52); c.closePath(); }, '#F25C54', 5.5);
    paint(x, function (c) { c.beginPath(); c.moveTo(40, -96); c.lineTo(82, -34); c.lineTo(40, -52); c.closePath(); }, '#F25C54', 5.5);
    paint(x, function (c) { c.beginPath(); c.moveTo(0, -236); c.quadraticCurveTo(46, -190, 44, -110); c.lineTo(44, -58); c.lineTo(-44, -58); c.lineTo(-44, -110); c.quadraticCurveTo(-46, -190, 0, -236); c.closePath(); }, '#F8FAFF', 5.5);
    paint(x, function (c) { c.beginPath(); c.moveTo(0, -236); c.quadraticCurveTo(46, -190, 44, -160); c.lineTo(-44, -160); c.quadraticCurveTo(-46, -190, 0, -236); c.closePath(); }, '#F25C54', 5.5);
    paint(x, function (c) { pCircle(c, 0, -128, 20); }, '#9FD8FF', 5);
    x.save(); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(-7, -135, 6, 0, PI2); x.fill(); x.restore();
  }

  var ACTOR_DRAW = {
    kid: drawKid, dad: drawDad, mom: drawMom, cat: drawCat, dog: drawDog, rabbit: drawRabbit,
    hippo: drawHippo, bear: drawBear, dino: drawDino, fish: drawFish, butterfly: drawButterfly,
    bird: drawBird, car: drawCar, bus: drawBus, plane: drawPlane, rocket: drawRocket,
    cake: drawCake, icecream: drawIcecream, balloon: drawBalloon, bowl: drawBowl,
    snowman: drawSnowman, lego: drawLego
  };

  /* ---------------- 등장 요소 배치 ---------------- */
  function placeActors(x, spec, rnd) {
    var acts = spec.actors;
    var n = acts.length;
    var slots = [[512], [316, 708], [208, 512, 816], [158, 394, 632, 870]][n - 1] || [512];
    var base = spec.groundY;
    var scale = n >= 4 ? 0.78 : (n === 3 ? 0.86 : 0.96);
    var lay = [];
    for (var i = 0; i < n; i++) {
      var a = acts[i];
      var info = ACTOR_INFO[a.id] || { lift: 0, size: 1 };
      var cx = slots[i] + jit(rnd, -10, 10);
      var by = base + jit(rnd, -4, 6);
      lay.push({ id: a.id, cx: cx, by: by, s: scale * (info.size || 1), lift: info.lift || 0 });
    }
    for (var k = 0; k < lay.length; k++) {
      var L = lay[k];
      if (L.lift > 40) continue;
      x.save(); x.fillStyle = 'rgba(70,50,30,.14)';
      x.beginPath(); x.ellipse(L.cx, L.by + 4, 68 * L.s, 15 * L.s, 0, 0, PI2); x.fill(); x.restore();
    }
    var opt = {
      expr: spec.expr, rnd: rnd, variant: spec.variant,
      shirt: spec.shirt, pants: spec.pants, skin: spec.skin, hair: spec.hair,
      dadShirt: spec.dadShirt, dadPants: spec.dadPants, momDress: spec.momDress
    };
    for (var j = 0; j < lay.length; j++) {
      var A = lay[j];
      var fn = ACTOR_DRAW[A.id];
      if (!fn) continue;
      x.save();
      x.translate(A.cx, A.by - (A.lift || 0));
      x.scale(A.s, A.s);
      x.lineJoin = 'round'; x.lineCap = 'round';
      fn(x, opt);
      x.restore();
    }
    return lay;
  }

  /* ---------------- 하트·반짝별 장식 ---------------- */
  function drawDecos(x, spec, lay, rnd) {
    var kid = null;
    for (var i = 0; i < lay.length; i++) if (lay[i].id === 'kid') kid = lay[i];
    var kx = kid ? kid.cx : W / 2, ky = kid ? kid.by : spec.groundY;
    var decos = spec.decos || [];
    if (decos.indexOf('heart') >= 0) {
      var hp = [[kx + 88, ky - 238, 26, -0.18, '#FF7FA8'], [kx + 130, ky - 196, 18, 0.16, '#FF9CBF'], [kx - 82, ky - 252, 19, 0.12, '#FF8FB5']];
      for (var h = 0; h < hp.length; h++) {
        var p = hp[h];
        x.save(); x.translate(p[0], p[1]); x.rotate(p[3]);
        paint(x, function (c) { pHeart(c, 0, 0, p[2]); }, p[4], 4.5);
        x.fillStyle = 'rgba(255,255,255,.65)';
        x.beginPath(); x.ellipse(-p[2] * 0.32, -p[2] * 0.3, p[2] * 0.2, p[2] * 0.12, -0.6, 0, PI2); x.fill();
        x.restore();
      }
    }
    if (decos.indexOf('sparkle') >= 0) {
      var sp = [[kx + 62, ky - 288, 20], [kx - 112, ky - 214, 14], [kx + 164, ky - 256, 12], [kx - 52, ky - 304, 12]];
      for (var s = 0; s < sp.length; s++) {
        var q = sp[s];
        paint(x, function (c) { pStar4(c, q[0], q[1], q[2], 0.2); }, '#FFE066', 3.5);
      }
    }
  }
  function paperGrain(x, rnd) {
    x.save();
    for (var i = 0; i < 2400; i++) {
      var px = rnd() * W, py = rnd() * H, r = 1 + rnd() * 2.2;
      x.globalAlpha = 0.035 + rnd() * 0.05;
      x.fillStyle = rnd() < 0.5 ? '#ffffff' : '#8a6a4a';
      x.beginPath(); x.arc(px, py, r, 0, PI2); x.fill();
    }
    x.restore();
  }

  /* ---------------- 장면 합성 ---------------- */
  function applyPalette(spec) {
    var v = spec.variant || 0;
    spec.skin = ['#FFE3C9', '#FDDCC0', '#FFE0C6'][v % 3];
    spec.hair = ['#5B4030', '#4A3527', '#6B4A32'][v % 3];
    spec.shirt = ['#FFD45C', '#FF9F8A', '#8FD9C0', '#8FC4FF', '#C3B0F5', '#FFB3D1'][v % 6];
    spec.pants = ['#5B7BC6', '#5F8F7A', '#8A6FB8', '#C77B5A'][v % 4];
    spec.dadShirt = ['#5B8FD9', '#4FA08C', '#7E6FBF', '#E07A5F'][v % 4];
    spec.dadPants = ['#4A5A7A', '#5A4F44', '#394867'][v % 3];
    spec.momDress = ['#F28BA8', '#F2A65A', '#8FB7E8', '#B48FD9'][v % 4];
  }
  function renderScene(spec, rnd) {
    applyPalette(spec);
    var canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    var x = canvas.getContext('2d');
    x.fillStyle = '#FFFDF7'; x.fillRect(0, 0, W, H);
    var outdoor = spec.place !== 'home' && spec.place !== 'cafe';
    if (spec.place === 'home') bgHome(x, spec, rnd);
    else if (spec.place === 'cafe') bgCafe(x, spec, rnd);
    else if (spec.place === 'sea') bgSea(x, spec, rnd);
    else if (spec.place === 'school') bgSchool(x, spec, rnd);
    else if (spec.place === 'park') bgPark(x, spec, rnd);
    else bgField(x, spec, rnd);

    if (outdoor) {
      if (spec.weather === 'snow') paintSnowFlakes(x, rnd, 64, false);
      else if (spec.weather === 'rain') paintRainFall(x, rnd, 54);
    }
    var lay = placeActors(x, spec, rnd);
    drawDecos(x, spec, lay, rnd);
    if (outdoor) {
      if (spec.weather === 'snow') paintSnowFlakes(x, rnd, 34, true);
      else if (spec.weather === 'rain') paintRainFall(x, rnd, 16);
    }
    paperGrain(x, rnd);
    return canvas;
  }

  /* ---------------- 다정한 한 줄 설명 ---------------- */
  function backdropPhrase(spec) {
    var p = spec.place, w = spec.weather, t = spec.time;
    var winter = w === 'snow';
    if (p === 'home') {
      if (t === 'night') return '밤 집 안';
      if (spec.floor >= 10) return spec.floor + '층 집 안';
      return '집 안';
    }
    if (p === 'cafe') return t === 'night' ? '밤 카페' : '아늑한 카페';
    if (p === 'sea') return t === 'night' ? '별빛 바다' : '반짝이는 바다';
    if (p === 'school') return '우리 유치원';
    if (p === 'park') {
      if (winter) return '눈 내리는 겨울 공원';
      if (w === 'rain') return '비 오는 공원';
      if (t === 'night') return '별이 빛나는 밤 공원';
      if (t === 'sunset') return '노을 진 공원';
      return '햇살 좋은 공원';
    }
    if (winter) return '눈 내리는 겨울 들판';
    if (w === 'rain') return '비 오는 들판';
    if (t === 'night') return '별이 빛나는 밤 풍경';
    if (w === 'cloudy') return '구름 낀 하늘 아래';
    return '파란 하늘 들판';
  }
  function describe(spec) {
    var names = [];
    for (var i = 0; i < spec.actors.length; i++) {
      var info = ACTOR_INFO[spec.actors[i].id];
      if (info) names.push(info.name);
    }
    if (!names.length) return jaMo(backdropPhrase(spec)) + ' 그려 줬어요!';
    var tail = names[names.length - 1];
    var join = names.join(' + ');
    return backdropPhrase(spec) + ' 배경 + ' + josa(join, '을', '를') + ' 그려 줬어요!';
  }
  function jaMo(b) { return b + ' 배경'; }
  function describePos(b) { var c = b.charCodeAt(b.length - 1); return (c >= 0xAC00 && c <= 0xD7A3 && ((c - 0xAC00) % 28) !== 0); }

  /* ---------------- 공개 API ---------------- */
  function compose(input) {
    input = input || {};
    var seed = Math.max(0, Math.floor(Number(input.seed) || 0));
    var spec = analyze(input);
    var variant = seed % 6;
    spec.variant = variant;
    spec.seed = seed;
    var rnd = makeRng((hashString(spec.signature) ^ Math.imul(seed + 1, 2654435761)) >>> 0);
    var canvas = renderScene(spec, rnd);
    return { canvas: canvas, desc: describe(spec), spec: spec, seed: seed };
  }

  global.DiaryAutoScene = {
    version: 'v29',
    W: W, H: H,
    analyze: analyze,
    describe: describe,
    compose: compose
  };
})(typeof window !== 'undefined' ? window : this);
