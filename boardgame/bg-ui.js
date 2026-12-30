/* 화면·보드 그리기·진행 (UI) */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var stage = { screen: 'home', game: null, task: null, play: null, level: 'easy', goMode: 'capture', aiToken: 0, pendingPromo: null, iq: null, mem: null, hidden: null, sd: null };
  var memToken = 0;

  /* ---------------- 공통 ---------------- */
  function show(name) {
    stage.screen = name;
    var map = { home: 'scr-home', menu: 'scr-menu', task: 'scr-task', play: 'scr-play', iq: 'scr-iq', mem: 'scr-mem', hid: 'scr-hid', sd: 'scr-sd' };
    for (var k in map) if (Object.prototype.hasOwnProperty.call(map, k)) $(map[k]).hidden = (k !== name);
    window.scrollTo(0, 0);
  }

  function sheet(html) {
    $('sheet').innerHTML = html;
    $('overlay').hidden = false;
  }
  function closeSheet() { $('overlay').hidden = true; }

  /* ---------------- 연령별 난이도 ---------------- */
  function syncGoModeFromAge() {
    var ad = ageDefaults('go');
    stage.goMode = ad.mode;
  }
  function ageBar(el, compact) {
    if (!el) return;
    el.innerHTML = '';
    BG.Age.list.forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = (BG.Age.get() === a.k ? 'on' : '');
      b.innerHTML = '<span class="age-ic">' + a.icon + '</span><span>' + a.label + '</span>' +
        (compact ? '' : '<span class="age-hint">' + a.hint + '</span>');
      b.onclick = function () { BG.Sound.tap(); pickAge(a.k); };
      el.appendChild(b);
    });
  }
  function pickAge(k) {
    if (!BG.Age.set(k)) return;
    syncGoModeFromAge();
    if (stage.screen === 'home') renderHome();
    else if (stage.screen === 'menu') renderMenu();
    else if (stage.screen === 'iq') { agePill($('iq-age')); restartIq(); }
    else if (stage.screen === 'mem') { agePill($('mem-age')); restartMem(); }
    else if (stage.screen === 'hid') { agePill($('hid-age')); restartHidden(); }
    else if (stage.screen === 'sd') { agePill($('sd-age')); restartSpotdiff(); }
    else { agePill($('task-age')); agePill($('play-age')); }
  }
  function agePill(el) {
    if (!el) return;
    var a = BG.Age.info();
    el.textContent = a.icon + ' ' + a.label;
  }
  function ageSheet() {
    var html = '<h3>나이 난이도</h3><p>나이를 고르면 그 나이에 맞는 규칙·AI·판 크기로 바꿔 줘요.</p><div class="agepick">';
    BG.Age.list.forEach(function (a) {
      html += '<button type="button" data-age="' + a.k + '" class="' + (BG.Age.get() === a.k ? 'on' : '') + '">' +
        a.icon + ' ' + a.label + ' <small>' + a.hint + '</small></button>';
    });
    html += '</div><div class="row"><button type="button" id="ov-close">닫기</button></div>';
    sheet(html);
    var btns = $('sheet').querySelectorAll('button[data-age]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].onclick = function () {
        var k = this.getAttribute('data-age');
        BG.Age.set(k);
        syncGoModeFromAge();
        closeSheet();
        if (stage.screen === 'play' && stage.play) {
          startPlay(stage.play.game, ageDefaults(stage.play.game).level);
        } else if (stage.screen === 'iq') {
          agePill($('iq-age'));
          restartIq();
        } else if (stage.screen === 'mem') {
          agePill($('mem-age'));
          restartMem();
        } else if (stage.screen === 'hid') {
          agePill($('hid-age'));
          restartHidden();
        } else if (stage.screen === 'sd') {
          agePill($('sd-age'));
          restartSpotdiff();
        } else {
          agePill($('task-age'));
          agePill($('play-age'));
          if (stage.screen === 'task' && stage.task) renderTask(false);
        }
      };
    }
    if ($('ov-close')) $('ov-close').onclick = closeSheet;
  }

  /* ---------------- 미니 그림(규칙 카드) ---------------- */
  var GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  var svgSeq = 0;

  function miniLegacy(step) {
    var n = step.n || 5, pad = 11, size = 100;
    var gap = (size - pad * 2) / (n - 1);
    var mid = 'ah' + (++svgSeq);
    var out = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    out += '<defs><marker id="' + mid + '" markerWidth="6" markerHeight="6" refX="4.6" refY="3" orient="auto">' +
      '<path d="M0,0 L6,3 L0,6 z" fill="#3E7FA8"/></marker></defs>';
    for (var i = 0; i < n; i++) {
      var p = pad + i * gap;
      out += '<line x1="' + pad + '" y1="' + p + '" x2="' + (size - pad) + '" y2="' + p + '" stroke="#C6A578" stroke-width="1.5"/>';
      out += '<line x1="' + p + '" y1="' + pad + '" x2="' + p + '" y2="' + (size - pad) + '" stroke="#C6A578" stroke-width="1.5"/>';
    }
    var mini = step.mini || {};
    (mini.cells || []).forEach(function (c) {
      var cx = pad + c.x * gap, cy = pad + c.y * gap, r = gap * 0.4;
      if (c.t === 'b') out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#28281F"/>';
      else if (c.t === 'w') out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#FFFDF4" stroke="#B9A98C" stroke-width="1"/>';
      else if (GLYPH[c.t]) {
        var white = c.c === 'w';
        out += '<text x="' + cx + '" y="' + (cy + gap * 0.34) + '" text-anchor="middle" font-size="' + (gap * 0.95) +
          '" fill="' + (white ? '#FFFDF4' : '#28281F') + '" stroke="' + (white ? '#3A342A' : '#EDE4D2') +
          '" stroke-width="0.9" font-family="serif">' + GLYPH[c.t] + '</text>';
      }
    });
    (mini.arrows || []).forEach(function (a) {
      var x1 = pad + a[0] * gap, y1 = pad + a[1] * gap, x2 = pad + a[2] * gap, y2 = pad + a[3] * gap;
      out += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#3E7FA8" stroke-width="2.4" marker-end="url(#' + mid + ')"/>';
    });
    (mini.dots || []).forEach(function (d) {
      out += '<circle cx="' + (pad + d[0] * gap) + '" cy="' + (pad + d[1] * gap) + '" r="' + (gap * 0.16) + '" fill="#2F6B4F" opacity="0.6"/>';
    });
    out += '</svg>';
    return out;
  }

  function miniC4(m) {
    var cols = m.cols || 6, rows = m.rows || 4, pad = 8;
    var bw = 100 - pad * 2, bh = 100 - pad * 2;
    var cw = bw / cols, ch = bh / rows;
    var out = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    out += '<rect x="' + pad + '" y="' + pad + '" width="' + bw + '" height="' + bh + '" rx="9" fill="#3E7FA8"/>';
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
      out += '<circle cx="' + (pad + (x + 0.5) * cw) + '" cy="' + (pad + (y + 0.5) * ch) + '" r="' + (Math.min(cw, ch) * 0.36) + '" fill="#27506E"/>';
    }
    (m.glow || []).forEach(function (g) {
      out += '<circle cx="' + (pad + (g[0] + 0.5) * cw) + '" cy="' + (pad + (g[1] + 0.5) * ch) + '" r="' + (Math.min(cw, ch) * 0.4) + '" fill="none" stroke="#FFE9A8" stroke-width="2.4" stroke-dasharray="3 2"/>';
    });
    (m.discs || []).forEach(function (d) {
      var cx = pad + (d[0] + 0.5) * cw, cy = pad + (d[1] + 0.5) * ch, r = Math.min(cw, ch) * 0.36;
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (d[2] === 'r' ? '#E0563E' : '#F0B93C') + '" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/>';
    });
    (m.drop || []).forEach(function (cx) {
      var x = pad + (cx + 0.5) * cw;
      out += '<path d="M' + x + ' ' + (pad + 1) + ' l-4 -6 h8 z" fill="#FFE9A8" transform="rotate(180 ' + x + ' ' + (pad + 2) + ')"/>';
    });
    out += '</svg>';
    return out;
  }
  function miniGobblet(m) {
    var out = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    out += '<rect x="6" y="6" width="88" height="88" rx="12" fill="#D9B383"/>';
    for (var gy = 0; gy < 3; gy++) for (var gx = 0; gx < 3; gx++) {
      out += '<rect x="' + (12 + gx * 27) + '" y="' + (12 + gy * 27) + '" width="23" height="23" rx="6" fill="rgba(255,253,246,.45)"/>';
    }
    (m.glow || []).forEach(function (g) {
      out += '<rect x="' + (12 + g[0] * 27) + '" y="' + (12 + g[1] * 27) + '" width="23" height="23" rx="6" fill="none" stroke="#F0A73C" stroke-width="2.6"/>';
    });
    (m.cups || []).forEach(function (c) {
      var cx = 23.5 + c.x * 27, cy = 23.5 + c.y * 27;
      var r = c.s === 3 ? 12 : (c.s === 2 ? 9 : 6);
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (c.c === 1 ? '#2F6B4F' : '#E08A2E') + '" stroke="rgba(0,0,0,.3)" stroke-width="1.4"/>';
      out += '<text x="' + cx + '" y="' + (cy + r * 0.4) + '" text-anchor="middle" font-size="' + (r * 1.05) + '" font-weight="900" fill="#FFFDF6" font-family="sans-serif">' + c.s + '</text>';
    });
    if (m.arrow) {
      var x1 = 23.5 + m.arrow[0] * 27, y1 = 23.5 + m.arrow[1] * 27, x2 = 23.5 + m.arrow[2] * 27, y2 = 23.5 + m.arrow[3] * 27;
      out += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#20492F" stroke-width="2.4" stroke-dasharray="4 3"/>';
      out += '<circle cx="' + x2 + '" cy="' + y2 + '" r="3" fill="#20492F"/>';
    }
    out += '</svg>';
    return out;
  }
  function miniSudoku(m) {
    var size = m.size || 4, pad = 14, grid = 100 - pad * 2, c = grid / size;
    var out = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    out += '<rect x="' + pad + '" y="' + pad + '" width="' + grid + '" height="' + grid + '" fill="#FFFCF5" stroke="#C79A62" stroke-width="2"/>';
    for (var i = 1; i < size; i++) {
      var thick = (size === 4 && i === 2) || (size === 6 && (i === 2 || i === 4)) || (size === 9 && (i === 3 || i === 6));
      var sw = thick ? 2.2 : 0.8;
      out += '<line x1="' + (pad + i * c) + '" y1="' + pad + '" x2="' + (pad + i * c) + '" y2="' + (pad + grid) + '" stroke="' + (thick ? '#C79A62' : '#D9C7A8') + '" stroke-width="' + sw + '"/>';
      out += '<line x1="' + pad + '" y1="' + (pad + i * c) + '" x2="' + (pad + grid) + '" y2="' + (pad + i * c) + '" stroke="' + (thick ? '#C79A62' : '#D9C7A8') + '" stroke-width="' + sw + '"/>';
    }
    (m.nums || []).forEach(function (n) {
      var cx = pad + (n[0] + 0.5) * c, cy = pad + (n[1] + 0.5) * c;
      out += '<text x="' + cx + '" y="' + (cy + c * 0.26) + '" text-anchor="middle" font-size="' + (c * 0.66) + '" font-family="Jua,sans-serif" fill="#20492F">' + n[2] + '</text>';
    });
    if (m.sel) out += '<rect x="' + (pad + m.sel[0] * c + 1) + '" y="' + (pad + m.sel[1] * c + 1) + '" width="' + (c - 2) + '" height="' + (c - 2) + '" fill="none" stroke="#2F6B4F" stroke-width="2.4"/>';
    (m.bad || []).forEach(function (b) {
      out += '<rect x="' + (pad + b[0] * c + 1) + '" y="' + (pad + b[1] * c + 1) + '" width="' + (c - 2) + '" height="' + (c - 2) + '" fill="rgba(180,70,47,.22)" stroke="#B4462F" stroke-width="2"/>';
    });
    out += '</svg>';
    return out;
  }
  var TGM = ['#E8894A', '#3E7FA8', '#7FA35A', '#D4A72C', '#B56BA8', '#4E9C8F'];
  function miniTangram(m) {
    var cell = 13, pad = 10;
    var out = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    var ox = 8, oy = 6;
    (m.ghost || []).forEach(function (g) {
      out += '<rect x="' + (ox + g[0] * cell) + '" y="' + (oy + g[1] * cell) + '" width="' + cell + '" height="' + cell + '" fill="#F0E4D0" stroke="#D9C7A8" stroke-width="0.8"/>';
    });
    (m.placed || []).forEach(function (p) {
      out += '<rect x="' + (ox + p[0] * cell + 0.6) + '" y="' + (oy + p[1] * cell + 0.6) + '" width="' + (cell - 1.2) + '" height="' + (cell - 1.2) + '" rx="2" fill="' + TGM[p[2] % TGM.length] + '"/>';
    });
    if (m.cur) {
      out += '<rect x="' + (ox + 4 * cell) + '" y="' + (oy + 1 * cell) + '" width="' + (cell * 2) + '" height="' + (cell * 2) + '" rx="3" fill="' + TGM[0] + '"/>';
      out += '<path d="M62 34 a22 22 0 1 1 -6 -14" fill="none" stroke="#2F6B4F" stroke-width="3"/>';
      out += '<path d="M56 14 l9 4 l-8 6 z" fill="#2F6B4F"/>';
    }
    out += '</svg>';
    return out;
  }
  function miniCrossword(m) {
    var cell = 16, ox = 12, oy = 10;
    var out = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    var maxx = 0, maxy = 0;
    (m.cells || []).forEach(function (c) { if (c[0] > maxx) maxx = c[0]; if (c[1] > maxy) maxy = c[1]; });
    var gw = (maxx + 1) * cell, gh = (maxy + 1) * cell;
    ox = (100 - gw) / 2; oy = 8;
    (m.cells || []).forEach(function (c) {
      var x = ox + c[0] * cell, y = oy + c[1] * cell;
      var isSel = m.sel && m.sel[0] === c[0] && m.sel[1] === c[1];
      out += '<rect x="' + x + '" y="' + y + '" width="' + cell + '" height="' + cell + '" fill="' + (isSel ? '#E7F4E9' : '#FFFCF5') +
        '" stroke="' + (isSel ? '#2F6B4F' : '#C6A578') + '" stroke-width="' + (isSel ? 2.2 : 1.4) + '"/>';
      if (c[2]) out += '<text x="' + (x + cell / 2) + '" y="' + (y + cell * 0.72) + '" text-anchor="middle" font-size="' + (cell * 0.66) + '" font-family="Jua,sans-serif" fill="#2C322C">' + c[2] + '</text>';
    });
    if (m.tiles) {
      for (var i = 0; i < m.tiles.length; i++) {
        var tx = 14 + i * 22, ty = 74;
        out += '<rect x="' + tx + '" y="' + ty + '" width="18" height="18" rx="4" fill="#F5E8D5" stroke="#C6A578" stroke-width="1.4"/>';
        out += '<text x="' + (tx + 9) + '" y="' + (ty + 13.5) + '" text-anchor="middle" font-size="12" font-family="Jua,sans-serif" fill="#2C322C">' + m.tiles[i] + '</text>';
      }
    }
    out += '</svg>';
    return out;
  }
  function miniWordchain(m) {
    var out = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    var b = m.bubbles || [];
    for (var i = 0; i < b.length; i++) {
      var y = 8 + i * 44;
      var col = b[i][1];
      var fill = col === 'ai' ? '#E8F0F8' : (col === 'me' ? '#E7F4E9' : (col === 'no' ? '#FCEAE4' : '#FFFFFF'));
      var stroke = col === 'ai' ? '#3E7FA8' : (col === 'me' ? '#2F6B4F' : (col === 'no' ? '#B4462F' : '#C6A578'));
      out += '<rect x="14" y="' + y + '" width="72" height="30" rx="14" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>';
      out += '<text x="50" y="' + (y + 21) + '" text-anchor="middle" font-size="17" font-family="Jua,sans-serif" fill="#2C322C">' + b[i][0] + '</text>';
      if (col === 'no') {
        out += '<line x1="20" y1="' + (y + 4) + '" x2="80" y2="' + (y + 26) + '" stroke="#B4462F" stroke-width="3"/>';
        out += '<line x1="80" y1="' + (y + 4) + '" x2="20" y2="' + (y + 26) + '" stroke="#B4462F" stroke-width="3"/>';
      }
      if (i < b.length - 1) {
        out += '<path d="M50 ' + (y + 32) + ' v6 m-4 -4 l4 5 l4 -5" fill="none" stroke="#6D7367" stroke-width="2.4"/>';
      }
    }
    out += '</svg>';
    return out;
  }

  function miniIq(m) {
    var out = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    var st = m.step || 1;
    if (st === 1) {
      out += '<rect x="10" y="10" width="36" height="36" rx="9" fill="#FFFCF5" stroke="#E5D6BD" stroke-width="1.5"/>';
      out += '<circle cx="28" cy="28" r="11" fill="#E2574C"/>';
      out += '<rect x="54" y="10" width="36" height="36" rx="9" fill="#FFFCF5" stroke="#E5D6BD" stroke-width="1.5"/>';
      out += '<rect x="66" y="22" width="22" height="22" rx="4" fill="#3E7FA8"/>';
      out += '<rect x="10" y="54" width="36" height="36" rx="9" fill="#FFFCF5" stroke="#E5D6BD" stroke-width="1.5"/>';
      out += '<rect x="19" y="65" width="21" height="21" rx="4" fill="#3E7FA8"/>';
      out += '<rect x="54" y="54" width="36" height="36" rx="9" fill="#FBE3B6" stroke="#F0A73C" stroke-width="2" stroke-dasharray="4 3"/>';
      out += '<text x="72" y="81" text-anchor="middle" font-size="26" font-family="Jua,sans-serif" fill="#B5762C">?</text>';
    } else if (st === 2) {
      out += '<rect x="4" y="30" width="26" height="40" rx="8" fill="#FFFCF5" stroke="#E5D6BD" stroke-width="1.5"/>';
      out += '<circle cx="17" cy="50" r="7" fill="#E2574C"/>';
      out += '<rect x="37" y="30" width="26" height="40" rx="8" fill="#FFFCF5" stroke="#E5D6BD" stroke-width="1.5"/>';
      out += '<circle cx="44" cy="50" r="6" fill="#3E7FA8"/><circle cx="56" cy="50" r="6" fill="#3E7FA8"/>';
      out += '<rect x="70" y="30" width="26" height="40" rx="8" fill="#FBE3B6" stroke="#F0A73C" stroke-width="2" stroke-dasharray="4 3"/>';
      out += '<text x="83" y="57" text-anchor="middle" font-size="22" font-family="Jua,sans-serif" fill="#B5762C">?</text>';
      out += '<path d="M17 76 q40 14 66 0" fill="none" stroke="#2F6B4F" stroke-width="2.4"/>';
      out += '<path d="M76 70 l8 6 l-9 4 z" fill="#2F6B4F"/>';
    } else {
      out += '<circle cx="14" cy="30" r="6" fill="#E2574C"/><circle cx="30" cy="30" r="6" fill="#3E7FA8"/>';
      out += '<circle cx="46" cy="30" r="6" fill="#F0A73C"/><circle cx="62" cy="30" r="6" fill="#4E9C8F"/>';
      out += '<circle cx="78" cy="30" r="6" fill="#B56BA8"/>';
      out += '<path d="M22 46 h56 m-8 -6 l8 6 l-8 6" fill="none" stroke="#6D7367" stroke-width="2.4"/>';
      out += '<polygon points="50,56 55.9,71.3 72,71.8 59.2,81.7 63.5,97.2 50,88 36.5,97.2 40.8,81.7 28,71.8 44.1,71.3" fill="#F0A73C" stroke="#B5762C" stroke-width="1.5"/>';
    }
    out += '</svg>';
    return out;
  }
  function miniMemory(m) {
    var out = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    var st = m.step || 1;
    if (st === 1) {
      out += '<rect x="10" y="8" width="35" height="40" rx="8" fill="#FFFCF5" stroke="#2F6B4F" stroke-width="2"/>';
      out += '<text x="27.5" y="35" text-anchor="middle" font-size="22">🍎</text>';
      out += '<rect x="55" y="8" width="35" height="40" rx="8" fill="#FFFCF5" stroke="#2F6B4F" stroke-width="2"/>';
      out += '<text x="72.5" y="35" text-anchor="middle" font-size="22">🍎</text>';
      out += '<rect x="10" y="54" width="35" height="40" rx="8" fill="#D9B383" stroke="#C79A62" stroke-width="2"/>';
      out += '<text x="27.5" y="80" text-anchor="middle" font-size="20">🎴</text>';
      out += '<rect x="55" y="54" width="35" height="40" rx="8" fill="#D9B383" stroke="#C79A62" stroke-width="2"/>';
      out += '<text x="72.5" y="80" text-anchor="middle" font-size="20">🎴</text>';
    } else if (st === 2) {
      out += '<rect x="14" y="10" width="34" height="34" rx="9" fill="#E2574C"/>';
      out += '<rect x="52" y="10" width="34" height="34" rx="9" fill="#3E7FA8"/>';
      out += '<rect x="14" y="50" width="34" height="34" rx="9" fill="#F0A73C"/>';
      out += '<rect x="52" y="50" width="34" height="34" rx="9" fill="#4E9C8F"/>';
      out += '<text x="31" y="34" text-anchor="middle" font-size="20" fill="#FFFDF6">1</text>';
      out += '<text x="69" y="34" text-anchor="middle" font-size="20" fill="#FFFDF6">2</text>';
      out += '<text x="31" y="74" text-anchor="middle" font-size="20" fill="#3A2A08">3</text>';
      out += '<text x="69" y="74" text-anchor="middle" font-size="20" fill="#FFFDF6">4</text>';
    } else {
      out += '<rect x="4" y="26" width="20" height="44" rx="6" fill="#FFFCF5" stroke="#E5D6BD" stroke-width="1.5"/>';
      out += '<text x="14" y="56" text-anchor="middle" font-size="16">🐸</text>';
      out += '<rect x="28" y="26" width="20" height="44" rx="6" fill="#FFFCF5" stroke="#E5D6BD" stroke-width="1.5"/>';
      out += '<text x="38" y="56" text-anchor="middle" font-size="16">🚀</text>';
      out += '<rect x="52" y="26" width="20" height="44" rx="6" fill="#F5E8D5" stroke="#E5D6BD" stroke-width="1.5" stroke-dasharray="3 2"/>';
      out += '<text x="62" y="56" text-anchor="middle" font-size="16" fill="#6D7367">?</text>';
      out += '<rect x="76" y="26" width="20" height="44" rx="6" fill="#FFFCF5" stroke="#E5D6BD" stroke-width="1.5"/>';
      out += '<text x="86" y="56" text-anchor="middle" font-size="16">⭐</text>';
    }
    out += '</svg>';
    return out;
  }

  function miniStarPts(cx, cy, R, r) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var rad = (i % 2 === 0) ? R : r;
      var a = (-90 + i * 36) * Math.PI / 180;
      pts.push((cx + rad * Math.cos(a)).toFixed(1) + ',' + (cy + rad * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  }
  function miniHidden(m) {
    var out = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    var st = m.step || 1;
    out += '<rect x="6" y="12" width="88" height="76" rx="12" fill="#DFF3FA" stroke="#E5D6BD" stroke-width="2"/>';
    out += '<circle cx="24" cy="30" r="9" fill="#FFE082"/>';
    out += '<path d="M6 66 Q30 52 52 64 T94 60 L94 88 L6 88 Z" fill="#B4E39C"/>';
    out += '<rect x="76" y="52" width="5" height="18" fill="#9A6B3F"/><circle cx="78" cy="50" r="10" fill="#58A877"/>';
    if (st === 1) {
      out += '<polygon points="' + miniStarPts(56, 48, 8, 3.6) + '" fill="#FFD23F" stroke="#E0A526" stroke-width="1.5"/>';
      out += '<circle cx="46" cy="46" r="13" fill="none" stroke="#3E7FA8" stroke-width="3"/><line x1="55" y1="55" x2="64" y2="64" stroke="#3E7FA8" stroke-width="3.5" stroke-linecap="round"/>';
    } else if (st === 2) {
      out += '<polygon points="' + miniStarPts(56, 48, 8, 3.6) + '" fill="#FFD23F" stroke="#E0A526" stroke-width="1.5"/>';
      out += '<circle cx="56" cy="48" r="14" fill="none" stroke="#2E7D4F" stroke-width="3.5"/>' +
        '<path d="M50 48 l4 4 l8 -8" fill="none" stroke="#2E7D4F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>';
    } else {
      out += '<polygon points="' + miniStarPts(56, 48, 8, 3.6) + '" fill="#FFD23F" stroke="#E0A526" stroke-width="1.5"/>';
      out += '<circle cx="56" cy="48" r="17" fill="none" stroke="#F0A73C" stroke-width="3.5" stroke-dasharray="6 5"/>';
    }
    out += '</svg>';
    return out;
  }
  function miniSpotdiff(m) {
    var out = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    var st = m.step || 1;
    out += '<rect x="10" y="8" width="80" height="36" rx="8" fill="#DFF3FA" stroke="#E5D6BD" stroke-width="2"/>';
    out += '<rect x="10" y="54" width="80" height="36" rx="8" fill="#DFF3FA" stroke="#E5D6BD" stroke-width="2"/>';
    out += '<circle cx="26" cy="24" r="8" fill="#FFE082"/>';
    out += '<circle cx="26" cy="70" r="8" fill="' + (st === 1 ? '#FFE082' : '#FF9A5C') + '"/>';
    out += '<rect x="66" y="24" width="4" height="12" fill="#9A6B3F"/><circle cx="68" cy="22" r="8" fill="#58A877"/>';
    out += '<rect x="66" y="70" width="4" height="12" fill="#9A6B3F"/><circle cx="68" cy="68" r="8" fill="#58A877"/>';
    if (st === 2) {
      out += '<circle cx="26" cy="24" r="13" fill="none" stroke="#2E7D4F" stroke-width="3"/><path d="M20 24 l4 4 l8 -8" fill="none" stroke="#2E7D4F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
      out += '<circle cx="26" cy="70" r="13" fill="none" stroke="#2E7D4F" stroke-width="3"/><path d="M20 70 l4 4 l8 -8" fill="none" stroke="#2E7D4F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (st === 3) {
      out += '<circle cx="26" cy="24" r="14" fill="none" stroke="#F0A73C" stroke-width="3" stroke-dasharray="5 4"/>';
      out += '<circle cx="26" cy="70" r="14" fill="none" stroke="#F0A73C" stroke-width="3" stroke-dasharray="5 4"/>';
    }
    out += '</svg>';
    return out;
  }

  function miniSVG(step) {
    var m = step.mini || {};
    if (m.type === 'c4') return miniC4(m);
    if (m.type === 'gobblet') return miniGobblet(m);
    if (m.type === 'sudoku') return miniSudoku(m);
    if (m.type === 'tangram') return miniTangram(m);
    if (m.type === 'crossword') return miniCrossword(m);
    if (m.type === 'wordchain') return miniWordchain(m);
    if (m.type === 'iq') return miniIq(m);
    if (m.type === 'memory') return miniMemory(m);
    if (m.type === 'hidden') return miniHidden(m);
    if (m.type === 'spotdiff') return miniSpotdiff(m);
    return miniLegacy(step);
  }

  function renderRules(host, g) {
    var html = '<div class="rules"><h3>한눈에 보는 규칙</h3><div class="steps">';
    for (var i = 0; i < g.rules.length; i++) {
      var st = g.rules[i];
      html += '<div class="step"><div class="dia">' + miniSVG(st) + '</div>' +
        '<div class="txt"><b>' + (i + 1) + '</b>' + st.text + '</div></div>';
    }
    html += '</div></div>';
    host.innerHTML = html;
  }

  function rulesSheet() {
    var g = gameById(stage.game);
    if (!g) return;
    var html = '<h3>' + g.emoji + ' ' + g.name + ' 규칙</h3><div class="steps">';
    for (var i = 0; i < g.rules.length; i++) {
      html += '<div class="step"><div class="dia">' + miniSVG(g.rules[i]) + '</div>' +
        '<div class="txt"><b>' + (i + 1) + '</b>' + g.rules[i].text + '</div></div>';
    }
    html += '</div><div class="row"><button class="main" id="ov-close">알겠어요</button></div>';
    sheet(html);
    $('ov-close').onclick = closeSheet;
  }

  /* ---------------- 홈 ---------------- */
  function renderHome() {
    ageBar($('home-age'), false);
    var host = $('home-cards');
    host.innerHTML = '';
    GAMES.forEach(function (g) {
      var ms = Tasks.listOf(g.id, 'mission'), ps = Tasks.listOf(g.id, 'puzzle');
      var mIds = ms.map(function (d) { return d.id; }), pIds = ps.map(function (d) { return d.id; });
      var mDone = BG.Progress.countCleared(g.id, mIds), pDone = BG.Progress.countCleared(g.id, pIds);
      var total = mIds.length + pIds.length;
      var pct = total ? Math.round((mDone + pDone) * 100 / total) : 0;
      var card = document.createElement('button');
      card.className = 'game-card ' + g.tone;
      var progLine, footLine;
      if (g.subs) {
        var subTotal = g.subs.length;
        var subDone = BG.Progress.countCleared(g.id, g.subs);
        var pctS = subTotal ? Math.round(subDone * 100 / subTotal) : 0;
        progLine = '<div class="bar"><i style="width:' + pctS + '%"></i></div>' +
          '<div>' + (g.progLabel || '도전') + ' ' + subDone + '/' + subTotal + '</div>';
        footLine = '<div class="w">⭐ ' + subDone + '</div>';
      } else {
        progLine = total > 0
          ? '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
            '<div>배우기 ' + mDone + '/' + mIds.length + ' · 퍼즐 ' + pDone + '/' + pIds.length + '</div>'
          : '<div class="bar"><i style="width:0%"></i></div><div>' + (g.hasPlay ? 'AI 대결에 도전!' : '도전해 보세요!') + '</div>';
        footLine = '<div class="w">⭐ ' + (mDone + pDone) + ' · 🏆 ' + BG.Progress.winsOf(g.id) + '</div>';
      }
      card.innerHTML = '<div class="mark">' + g.emoji + '</div>' +
        '<div class="gname">' + g.name + '</div>' +
        '<div class="gone">' + g.tag + '</div>' +
        '<div class="gp">' + progLine + footLine + '</div>';
      card.onclick = function () { BG.Sound.tap(); openGame(g.id); };
      host.appendChild(card);
    });
    $('home-stars').textContent = BG.Progress.stars();
  }

  /* ---------------- 게임 메뉴 ---------------- */
  function openGame(id) {
    stage.game = id;
    if (id === 'go') syncGoModeFromAge();
    renderMenu();
    show('menu');
  }

  function renderMenu() {
    var g = gameById(stage.game);
    if (!g) { show('home'); return; }
    closeSheet();
    $('menu-title').textContent = g.emoji + ' ' + g.name;
    ageBar($('menu-age'), true);
    renderRules($('menu-rules'), g);
    if (g.subs) { renderTabMenu(g); return; }
    $('menu-tabs').hidden = true;
    $('menu-note').hidden = true;

    var ms = Tasks.listOf(g.id, 'mission'), ps = Tasks.listOf(g.id, 'puzzle');
    $('cnt-missions').textContent = BG.Progress.countCleared(g.id, ms.map(function (d) { return d.id; })) + '/' + ms.length;
    $('cnt-puzzles').textContent = BG.Progress.countCleared(g.id, ps.map(function (d) { return d.id; })) + '/' + ps.length;
    $('go-missions').hidden = ms.length === 0;
    $('go-puzzles').hidden = ps.length === 0;

    var ch = $('chips-missions');
    ch.innerHTML = '';
    ms.forEach(function (d, i) {
      var done = BG.Progress.cleared(g.id, d.id);
      var b = document.createElement('button');
      b.className = 'chip' + (done ? ' done' : '');
      b.textContent = (i + 1) + (done ? ' ✓' : '');
      b.title = d.title;
      b.onclick = function (ev) { ev.stopPropagation(); BG.Sound.tap(); startTask('mission', i); };
      ch.appendChild(b);
    });
    var cp = $('chips-puzzles');
    cp.innerHTML = '';
    ps.forEach(function (d, i) {
      var done = BG.Progress.cleared(g.id, d.id);
      var b = document.createElement('button');
      b.className = 'chip' + (done ? ' done' : '');
      b.textContent = (i + 1) + (done ? ' ✓' : '');
      b.title = d.title;
      b.onclick = function (ev) { ev.stopPropagation(); BG.Sound.tap(); startTask('puzzle', i); };
      cp.appendChild(b);
    });
    $('go-missions').onclick = function () { startTask('mission', nextIndex(g.id, 'mission')); };
    $('go-puzzles').onclick = function () { startTask('puzzle', nextIndex(g.id, 'puzzle')); };
    $('missions-title').textContent = g.id === 'sudoku' ? '쉽게 배우기' : '쉽게 배우기';
    $('puzzles-title').textContent = g.id === 'tangram' ? '그림 맞추기' :
      (g.id === 'sudoku' ? '스도쿠 풀기' : (g.id === 'crossword' ? '낱말판 풀기' : '퍼즐 퀴즈'));

    var box = $('go-play-box');
    box.hidden = !g.hasPlay;
    if (!g.hasPlay) return;
    var ad = ageDefaults(g.id);
    $('play-title').textContent = g.playName;
    $('cnt-play').textContent = '🏆 ' + BG.Progress.winsOf(g.id);
    var lv = $('play-levels');
    lv.innerHTML = '';
    if (g.id === 'go') {
      [['capture', '따내기 바둑 (' + ageDefaults('go').target + '돌 먼저)'], ['area', '일반 계가 (집 계산)']].forEach(function (m) {
        var b = document.createElement('button');
        b.className = 'levelbtn' + (stage.goMode === m[0] ? ' on' : '');
        b.style.flex = '1 1 46%';
        b.textContent = m[1];
        b.onclick = function (ev) {
          ev.stopPropagation();
          stage.goMode = m[0];
          renderMenu();
        };
        lv.appendChild(b);
      });
    }
    g.levels.forEach(function (L) {
      var b = document.createElement('button');
      b.className = 'levelbtn' + (ad.level === L.k ? ' on' : '');
      b.textContent = L.label + (ad.level === L.k ? ' ⭐' : '');
      b.onclick = function (ev) { ev.stopPropagation(); BG.Sound.tap(); startPlay(g.id, L.k); };
      lv.appendChild(b);
    });
    var rec = [];
    g.levels.forEach(function (L) { rec.push(L.label + ' ' + BG.Progress.wins(g.id, L.k) + '승'); });
    var age = BG.Age.info();
    $('play-record').textContent = '이긴 횟수 — ' + rec.join(' · ') +
      (g.id === 'go' ? ' · 지금 모드: ' + (stage.goMode === 'capture' ? '따내기' : '계가') : '') +
      ' · ' + age.icon + ' ' + age.label + ' 기본: ' + (lvLabel(g, ad.level) || '') + ' ⭐';
    $('go-play-head').onclick = function () { BG.Sound.tap(); startPlay(g.id, ad.level); };
  }

  function lvLabel(g, k) {
    for (var i = 0; i < (g.levels || []).length; i++) if (g.levels[i].k === k) return g.levels[i].label;
    return '';
  }

  function nextIndex(game, kind) {
    var list = Tasks.listOf(game, kind);
    for (var i = 0; i < list.length; i++) if (!BG.Progress.cleared(game, list[i].id)) return i;
    return 0;
  }

  /* ================= 3차: 내부 탭 메뉴 (IQ 퍼즐 · 기억력 게임) ================= */
  function renderTabMenu(g) {
    $('go-missions').hidden = true;
    $('go-puzzles').hidden = true;
    $('go-play-box').hidden = true;
    $('cnt-missions').textContent = '';
    $('cnt-puzzles').textContent = '';
    var note = $('menu-note');
    note.hidden = false;
    note.textContent = g.id === 'iq'
      ? '※ 공식 IQ 점수 측정이 아니라, 재미있게 푸는 두뇌 퍼즐이에요 😊'
      : (g.id === 'hidden'
        ? '그림 속에 숨어 있는 물건을 찾아 콕 눌러요! 나이를 고르면 찾을 개수가 달라져요.'
        : (g.id === 'spotdiff'
          ? '두 그림에서 서로 다른 곳을 찾아 어느 쪽이든 콕 눌러요! 나이를 고르면 다른 곳 개수가 달라져요.'
          : '기억력 게임 3종이에요. 나이를 고르면 판이 커지고 어려워져요!'));
    var tabs = g.id === 'iq' ? IQZ.TABS : (g.id === 'hidden' ? HIDD.THEMES : (g.id === 'spotdiff' ? SDG.THEMES : MEMG.TABS));
    var age = BG.Age.get();
    var host = $('menu-tabs');
    host.hidden = false;
    host.innerHTML = '';
    tabs.forEach(function (tb) {
      var b = document.createElement('button');
      b.type = 'button';
      var done = BG.Progress.cleared(g.id, tb.id);
      b.className = done ? 'done' : '';
      b.setAttribute('data-tab', tb.id);
      var rec = '';
      if (g.id === 'iq') rec = done ? '⭐ 완료!' : '도전해 보세요';
      else if (g.id === 'hidden') rec = (done ? '⭐ 완료! · ' : '') + '숨은 그림 ' + HIDD.count(age) + '개';
      else if (g.id === 'spotdiff') rec = (done ? '⭐ 완료! · ' : '') + '다른 곳 ' + SDG.count(age) + '곳';
      else {
        var best = MEMG.bestLabel(tb.id, age);
        rec = (done ? '⭐ 완료 · ' : '') + (best || (done ? '' : '아직 기록 없음'));
      }
      b.innerHTML = '<span class="tic">' + tb.icon + '</span><span class="tnm">' + tb.name + '</span>' +
        '<span class="tds">' + tb.desc + '</span><span class="trec">' + rec + '</span>';
      b.onclick = function () {
        BG.Sound.tap();
        if (g.id === 'iq') openIq(tb.id);
        else if (g.id === 'hidden') openHidden(tb.id);
        else if (g.id === 'spotdiff') openSpotdiff(tb.id);
        else openMem(tb.id);
      };
      host.appendChild(b);
    });
  }

  function makePill(text, cls) {
    var d = document.createElement('div');
    d.className = 'pill' + (cls ? ' ' + cls : '');
    d.textContent = text;
    return d;
  }
  function shuffleUi(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(BG.rand() * (i + 1)) % (i + 1);
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  /* ================= 3차: 키즈 IQ 퍼즐 화면 ================= */
  function iqTabInfo(id) {
    for (var i = 0; i < IQZ.TABS.length; i++) if (IQZ.TABS[i].id === id) return IQZ.TABS[i];
    return IQZ.TABS[0];
  }
  function openIq(sub) {
    show('iq');
    startIqRound(sub);
  }
  function restartIq() {
    if (!stage.iq) return;
    startIqRound(stage.iq.sub);
  }
  function startIqRound(sub) {
    var age = BG.Age.get();
    stage.iq = {
      sub: sub, age: age, qs: IQZ.makeRound(sub, age, IQZ.ROUND), idx: 0, score: 0,
      answered: false, picked: -1, correct: false, hintShown: false, dim: -1, results: [], finished: false
    };
    renderIq();
  }
  function renderIq() {
    var st = stage.iq;
    if (!st) return;
    var tab = iqTabInfo(st.sub);
    var q = st.qs[st.idx];
    agePill($('iq-age'));
    $('iq-title').textContent = tab.icon + ' ' + tab.name;
    $('iq-prog').textContent = (st.idx + 1) + '/' + st.qs.length;
    var bar = '', i;
    for (i = 0; i < st.qs.length; i++) {
      var cls = 'qdot';
      if (st.results[i] === true) cls += ' ok';
      else if (st.results[i] === false) cls += ' no';
      else if (i === st.idx) cls += ' on';
      bar += '<span class="' + cls + '"></span>';
    }
    $('iq-bar').innerHTML = bar;
    $('iq-tip').textContent = q.prompt;
    $('iq-stage').innerHTML = q.stage || '';
    $('iq-stage').hidden = !q.stage;
    var host = $('iq-opts');
    host.className = 'qopts' + (q.optLayout === 'grid3' ? ' three' : '');
    var html = '';
    for (i = 0; i < q.options.length; i++) {
      var oc = 'qopt', mark = '';
      if (st.answered) {
        if (i === q.answer) { oc += ' right'; mark = '⭕'; }
        else if (i === st.picked) { oc += ' wrong'; mark = '❌'; }
        else oc += ' dim';
      } else if (st.hintShown && st.dim === i) {
        oc += ' dim';
      }
      html += '<button type="button" class="' + oc + '" data-opt="' + i + '" aria-label="보기 ' + (i + 1) + '">' +
        (q.options[i].html || '') + (mark ? '<span class="qmark">' + mark + '</span>' : '') + '</button>';
    }
    host.innerHTML = html;
    var btns = host.children;
    for (i = 0; i < btns.length; i++) {
      btns[i].onclick = (function (idx) { return function () { onIqOption(idx); }; })(i);
    }
    var feed = $('iq-feed');
    if (st.answered) {
      feed.hidden = false;
      feed.className = 'qfeed ' + (st.correct ? 'good' : 'bad');
      feed.innerHTML = (st.correct ? '⭕ 정답이에요! ' : '❌ 아쉬워요! 정답은 ' + (q.answer + 1) + '번이에요. ') +
        '<br>' + q.explain;
    } else if (st.hintShown) {
      feed.hidden = false;
      feed.className = 'qfeed hint';
      feed.innerHTML = '💡 ' + q.hint;
    } else {
      feed.hidden = true;
      feed.className = 'qfeed';
      feed.innerHTML = '';
    }
    $('iq-next').innerHTML = '<span>' + (st.idx >= st.qs.length - 1 ? '🏁' : '➡️') + '</span>' +
      (st.idx >= st.qs.length - 1 ? '결과' : '다음');
  }
  function onIqOption(i) {
    var st = stage.iq;
    if (!st || st.answered) return;
    var q = st.qs[st.idx];
    st.answered = true;
    st.picked = i;
    st.correct = (i === q.answer);
    st.results[st.idx] = st.correct;
    if (st.correct) { st.score++; BG.Sound.good(); } else BG.Sound.bad();
    renderIq();
  }
  function hintIq() {
    var st = stage.iq;
    if (!st || st.finished) return;
    if (st.answered) { BG.Sound.tap(); return; }
    var q = st.qs[st.idx];
    st.hintShown = true;
    /* 5~6세 초보: 정답을 바로 알려 주지 않고, 생각 실마리 한 줄 + 오답 보기 1개를 흐리게 */
    if (st.age === '5-6') st.dim = (q.answer + 1) % q.options.length;
    BG.Sound.tap();
    renderIq();
  }
  function nextIq() {
    var st = stage.iq;
    if (!st || st.finished) return;
    if (!st.answered) { BG.Sound.bad(); return; }
    if (st.idx >= st.qs.length - 1) { finishIqRound(); return; }
    st.idx++;
    st.answered = false; st.picked = -1; st.correct = false; st.hintShown = false; st.dim = -1;
    BG.Sound.tap();
    renderIq();
  }
  function finishIqRound() {
    var st = stage.iq;
    if (!st || st.finished) return;
    st.finished = true;
    var pass = st.score >= 3;
    var isNew = false;
    if (pass) isNew = BG.Progress.clear('iq', st.sub);
    BG.Sound.win();
    sheet('<div class="big-star">' + (pass ? '⭐' : '🌱') + '</div>' +
      '<h3>5문제 중 ' + st.score + '개 맞혔어요!</h3>' +
      '<p>' + (pass
        ? (isNew ? '별을 하나 받았어요! ' : '') + '⭐ ' + BG.Progress.stars() + '개 모았어요'
        : '3개 이상 맞히면 별을 받아요. 한 번 더 해 볼까요?') + '</p>' +
      '<div class="row"><button id="ov-iq-again" class="main">' + (pass ? '한 번 더' : '다시 도전') + '</button>' +
      '<button id="ov-iq-menu">목록으로</button></div>');
    $('ov-iq-again').onclick = function () { closeSheet(); startIqRound(st.sub); };
    $('ov-iq-menu').onclick = function () { closeSheet(); renderMenu(); show('menu'); };
  }

  /* ================= 3차: 기억력 게임 화면 ================= */
  var SIMON_PADS = [
    { c: '#E2574C', i: '🍎' }, { c: '#3E7FA8', i: '💙' }, { c: '#F0A73C', i: '⭐' }, { c: '#4E9C8F', i: '🍀' },
    { c: '#B56BA8', i: '🍇' }, { c: '#7FA35A', i: '🌿' }, { c: '#D9793E', i: '🍊' }, { c: '#5C7BC9', i: '⚽' }, { c: '#C4557A', i: '🌸' }
  ];
  function memPreviewOn(age) {
    var v = BG.rawGet('bg_mem_preview');
    if (v === '1') return true;
    if (v === '0') return false;
    return age === '5-6';
  }
  function openMem(sub) {
    show('mem');
    if (sub === 'match') startMemMatch();
    else if (sub === 'simon') startMemSimon();
    else startMemMiss();
  }
  function restartMem() {
    if (!stage.mem) return;
    var sub = stage.mem.sub;
    if (sub === 'match') startMemMatch();
    else if (sub === 'simon') startMemSimon();
    else startMemMiss();
  }
  function renderMem() {
    if (!stage.mem) return;
    if (stage.mem.sub === 'match') renderMemMatch();
    else if (stage.mem.sub === 'simon') renderMemSimon();
    else renderMemMiss();
  }

  /* ---- 짝 맞추기 카드 ---- */
  function startMemMatch() {
    memToken++;
    var age = BG.Age.get();
    var s = MEMG.matchSession({ age: age });
    var prevOn = memPreviewOn(age);
    stage.mem = { sub: 'match', age: age, s: s, previewOn: prevOn, peekActive: false, statusMsg: '', statusBad: false };
    if (prevOn) {
      s.peek = true;
      stage.mem.peekActive = true;
      var tok = memToken;
      setTimeout(function () {
        if (tok !== memToken || !stage.mem || stage.mem.sub !== 'match') return;
        s.peek = false;
        stage.mem.peekActive = false;
        stage.mem.statusMsg = '이제 카드를 눌러 짝을 찾아요!';
        stage.mem.statusBad = false;
        renderMem();
      }, 1600);
    }
    renderMem();
  }
  function renderMemMatch() {
    var m = stage.mem, s = m.s;
    agePill($('mem-age'));
    $('mem-title').textContent = '🃏 짝 맞추기 카드';
    $('mem-pill').textContent = s.matchedCount + '/' + s.pairs;
    $('mem-tip').textContent = m.peekActive ? '잠깐! 카드를 외워 두세요 👀' : '카드를 눌러 뒤집고, 같은 그림 짝을 찾아요!';
    var info = $('mem-info');
    info.innerHTML = '';
    info.appendChild(makePill('시도 ' + s.tries + '번', 'big'));
    info.appendChild(makePill('맞춘 짝 ' + s.matchedCount + '/' + s.pairs));
    var best = MEMG.bestGet('match', m.age);
    info.appendChild(makePill('최고 ' + (best ? best + '번' : '-')));
    var tg = document.createElement('button');
    tg.type = 'button';
    tg.className = 'pill' + (m.previewOn ? ' on' : '');
    tg.textContent = '👀 미리보기 ' + (m.previewOn ? '켬' : '끔');
    tg.onclick = function () {
      m.previewOn = !m.previewOn;
      BG.rawSet('bg_mem_preview', m.previewOn ? '1' : '0');
      BG.Sound.tap();
      renderMemMatch();
    };
    info.appendChild(tg);
    var cols = s.cols;
    var html = '<div class="memgrid" style="grid-template-columns:repeat(' + cols + ',1fr);max-width:' + (cols * 96) + 'px">';
    for (var i = 0; i < s.cards.length; i++) {
      var up = s.isUp(i);
      var cls = 'mcard' + (s.matched[i] ? ' matched' : (up ? ' up' : ''));
      if (m.peekActive && !s.matched[i]) cls += ' peek';
      if (s.mismatch && (s.mismatch[0] === i || s.mismatch[1] === i)) cls += ' mism';
      html += '<button type="button" class="' + cls + '" data-card="' + i + '" aria-label="카드 ' + (i + 1) + '">' +
        (up ? '<span class="em">' + s.cards[i].emoji + '</span>' : '<span class="back">🎴</span>') + '</button>';
    }
    html += '</div>';
    $('mem-stage').innerHTML = html;
    var btns = $('mem-stage').querySelectorAll('button[data-card]');
    for (var k = 0; k < btns.length; k++) {
      btns[k].onclick = (function (el) {
        return function () { onMatchTap(parseInt(el.getAttribute('data-card'), 10)); };
      })(btns[k]);
    }
    $('mem-status').textContent = m.statusMsg || '';
    $('mem-status').className = 'status' + (m.statusBad ? ' bad' : '');
    $('mem-hint').innerHTML = '<span>👀</span>미리보기';
    $('mem-restart').innerHTML = '<span>🔄</span>다시';
  }
  function onMatchTap(i) {
    var m = stage.mem;
    if (!m || m.sub !== 'match') return;
    var s = m.s;
    if (s.peek) return;
    var r = s.tap(i);
    if (!r.ok) return;
    if (r.match === false) {
      BG.Sound.bad();
      m.statusMsg = '다른 그림이에요. 다시 기억해 봐요!';
      m.statusBad = true;
      renderMemMatch();
      var tok = memToken;
      var snap = s.mismatch.slice();
      setTimeout(function () {
        if (tok !== memToken || !stage.mem || stage.mem.sub !== 'match') return;
        if (s.mismatch && s.mismatch[0] === snap[0] && s.mismatch[1] === snap[1]) s.cover();
        renderMemMatch();
      }, 900);
      return;
    }
    if (r.match) {
      BG.Sound.good();
      m.statusMsg = '짝! 맞았어요 🎉';
      m.statusBad = false;
      if (r.done) { finishMatch(); return; }
      renderMemMatch();
      return;
    }
    BG.Sound.tap();
    m.statusMsg = '같은 그림을 하나 더 찾아봐요!';
    m.statusBad = false;
    renderMemMatch();
  }
  function finishMatch() {
    var m = stage.mem, s = m.s;
    var res = MEMG.bestSet('match', m.age, s.tries, 'min');
    var isNewStar = BG.Progress.clear('memory', 'match');
    m.statusMsg = '짝을 다 맞췄어요!';
    m.statusBad = false;
    renderMemMatch();
    BG.Sound.win();
    sheet('<div class="big-star">' + (res.isNew ? '🏆' : '⭐') + '</div>' +
      '<h3>짝을 다 맞췄어요!</h3>' +
      '<p>' + s.tries + '번 만에 다 맞췄어요!' + (res.isNew ? ' 새 최고 기록이에요!' : '') + '</p>' +
      '<div class="small">' + (isNewStar ? '⭐ 별을 하나 받았어요! · ' : '') + '⭐ ' + BG.Progress.stars() +
      '개 · 최고 기록 ' + res.best + '번</div>' +
      '<div class="row"><button id="ov-mem-again" class="main">한 번 더</button><button id="ov-mem-menu">목록으로</button></div>');
    $('ov-mem-again').onclick = function () { closeSheet(); startMemMatch(); };
    $('ov-mem-menu').onclick = function () { closeSheet(); renderMenu(); show('menu'); };
  }

  /* ---- 반짝 순서 따라 누르기 (사이먼) ---- */
  function startMemSimon() {
    memToken++;
    var age = BG.Age.get();
    var s = MEMG.simonSession({ age: age });
    stage.mem = { sub: 'simon', age: age, s: s, lit: -1, statusMsg: '', statusBad: false };
    $('mem-tip').textContent = '✨ 같은 순서대로 반짝여요. 잘 보고 똑같이 눌러 봐요!';
    simonNextRound();
  }
  function simonNextRound() {
    var m = stage.mem;
    if (!m || m.sub !== 'simon') return;
    var s = m.s;
    s.addStep();
    m.lit = -1;
    m.statusMsg = '잘 보고 있어요… ' + s.seq.length + '칸!';
    m.statusBad = false;
    renderMemSimon();
    playSimonFlashes();
  }
  function playSimonFlashes() {
    var m = stage.mem;
    if (!m || m.sub !== 'simon') return;
    var s = m.s;
    var seq = s.seq.slice();
    var tok = memToken;
    var onMs = m.age === '5-6' ? 720 : (m.age === '7-8' ? 560 : 430);
    var offMs = m.age === '5-6' ? 260 : 200;
    var i = 0;
    function step() {
      if (tok !== memToken || !stage.mem || stage.mem.sub !== 'simon') return;
      if (i >= seq.length) {
        s.beginInput();
        m.lit = -1;
        m.statusMsg = '이제 똑같이 눌러 봐요!';
        m.statusBad = false;
        renderMemSimon();
        return;
      }
      m.lit = seq[i];
      BG.tone(420 + seq[i] * 50, 0.18, 'sine');
      renderMemSimon();
      setTimeout(function () {
        if (tok !== memToken || !stage.mem || stage.mem.sub !== 'simon') return;
        m.lit = -1;
        renderMemSimon();
        i++;
        setTimeout(step, offMs);
      }, onMs);
    }
    setTimeout(step, 520);
  }
  function renderMemSimon() {
    var m = stage.mem, s = m.s;
    agePill($('mem-age'));
    $('mem-title').textContent = '✨ 반짝 순서 따라 누르기';
    $('mem-pill').textContent = (s.seq.length || 0) + '칸';
    var info = $('mem-info');
    info.innerHTML = '';
    info.appendChild(makePill('이번 순서 ' + s.seq.length + '칸', 'big'));
    var best = MEMG.bestGet('simon', m.age);
    info.appendChild(makePill('최고 ' + (best ? best + '칸' : '-')));
    info.appendChild(makePill(s.state === 'input' ? '내 차례! 누르세요' : (s.state === 'watch' ? '잘 보고 있어요…' : (s.state === 'over' ? '끝!' : ''))));
    var cols = s.cols;
    var html = '<div class="simonboard" style="grid-template-columns:repeat(' + cols + ',1fr)">';
    for (var i = 0; i < s.n; i++) {
      var pad = SIMON_PADS[i];
      var cls = 'spad' + (m.lit === i ? ' lit' : '');
      html += '<button type="button" class="' + cls + '" data-pad="' + i + '" aria-label="' + pad.i + '" style="background:' + pad.c + '">' + pad.i + '</button>';
    }
    html += '</div>';
    $('mem-stage').innerHTML = html;
    var btns = $('mem-stage').querySelectorAll('button[data-pad]');
    for (var k = 0; k < btns.length; k++) {
      btns[k].onclick = (function (el) {
        return function () { onSimonTap(parseInt(el.getAttribute('data-pad'), 10)); };
      })(btns[k]);
    }
    $('mem-status').textContent = m.statusMsg || '';
    $('mem-status').className = 'status' + (m.statusBad ? ' bad' : '');
    $('mem-hint').innerHTML = '<span>🔁</span>다시 보기';
    $('mem-restart').innerHTML = '<span>🔄</span>처음부터';
  }
  function onSimonTap(i) {
    var m = stage.mem;
    if (!m || m.sub !== 'simon') return;
    var s = m.s;
    if (s.state !== 'input') return;
    var r = s.press(i);
    if (!r.ok) {
      if (r.ignored) return;
      BG.Sound.bad();
      m.lit = -1;
      m.statusMsg = '앗, 순서가 달랐어요!';
      m.statusBad = true;
      renderMemSimon();
      var bestRes = s.best > 0 ? MEMG.bestSet('simon', m.age, s.best, 'max') : { best: MEMG.bestGet('simon', m.age), isNew: false };
      simonGameOver(r.length, bestRes);
      return;
    }
    if (r.complete) {
      BG.Sound.good();
      m.lit = -1;
      var res2 = MEMG.bestSet('simon', m.age, r.length, 'max');
      var firstClear = false;
      if (r.length >= 5) firstClear = BG.Progress.clear('memory', 'simon');
      m.statusMsg = r.length + '칸 성공! 🎉 다음 순서!';
      m.statusBad = false;
      renderMemSimon();
      if (firstClear) { simonClearSheet(r.length, res2); return; }
      var tok = memToken;
      setTimeout(function () {
        if (tok !== memToken || !stage.mem || stage.mem.sub !== 'simon') return;
        simonNextRound();
      }, 900);
      return;
    }
    m.lit = i;
    m.statusMsg = '좋아요! 이어서 눌러 봐요 (' + s.step + '/' + s.seq.length + ')';
    m.statusBad = false;
    BG.Sound.put();
    renderMemSimon();
    var tok2 = memToken;
    setTimeout(function () {
      if (tok2 !== memToken || !stage.mem || stage.mem.sub !== 'simon') return;
      m.lit = -1;
      renderMemSimon();
    }, 220);
  }
  function simonGameOver(len, res) {
    var m = stage.mem;
    BG.Sound.win();
    sheet('<div class="big-star">🌱</div>' +
      '<h3>아쉬워요!</h3>' +
      '<p>' + len + '칸까지 기억했어요!' + (res.isNew ? ' 🏆 새 최고 기록!' : '') + '</p>' +
      '<div class="small">최고 기록 ' + (res.best ? res.best + '칸' : '-') + ' · ⭐ ' + BG.Progress.stars() + '</div>' +
      '<div class="row"><button id="ov-mem-again" class="main">한 번 더</button><button id="ov-mem-menu">목록으로</button></div>');
    $('ov-mem-again').onclick = function () { closeSheet(); startMemSimon(); };
    $('ov-mem-menu').onclick = function () { closeSheet(); renderMenu(); show('menu'); };
  }
  function simonClearSheet(len, res) {
    BG.Sound.win();
    sheet('<div class="big-star">⭐</div>' +
      '<h3>' + len + '칸 성공!</h3>' +
      '<p>별을 하나 받았어요! 계속 더 길게 도전해 볼까요?</p>' +
      '<div class="small">최고 기록 ' + res.best + '칸 · ⭐ ' + BG.Progress.stars() + '</div>' +
      '<div class="row"><button id="ov-mem-go" class="main">계속 도전</button><button id="ov-mem-menu">목록으로</button></div>');
    $('ov-mem-go').onclick = function () { closeSheet(); simonNextRound(); };
    $('ov-mem-menu').onclick = function () { closeSheet(); renderMenu(); show('menu'); };
  }

  /* ---- 뭐가 사라졌을까? ---- */
  function startMemMiss() {
    memToken++;
    var age = BG.Age.get();
    var s = MEMG.missSession({ age: age });
    stage.mem = {
      sub: 'miss', age: age, s: s, curtain: false, statusMsg: '', statusBad: false,
      showMs: age === '5-6' ? 2600 : (age === '7-8' ? 2300 : 2000), hintDimSet: []
    };
    s.start();
    renderMemMiss();
    scheduleMissCurtain();
  }
  function scheduleMissCurtain() {
    var m = stage.mem, s = m.s, tok = memToken;
    setTimeout(function () {
      if (tok !== memToken || !stage.mem || stage.mem.sub !== 'miss' || s.phase !== 'show') return;
      m.curtain = true;
      m.statusMsg = '커튼이 닫혀요…';
      m.statusBad = false;
      renderMemMiss();
      setTimeout(function () {
        if (tok !== memToken || !stage.mem || stage.mem.sub !== 'miss') return;
        m.curtain = false;
        s.toAsk();
        m.statusMsg = '사라진 그림을 찾아 보세요!';
        m.statusBad = false;
        renderMemMiss();
      }, 450);
    }, m.showMs);
  }
  function renderMemMiss() {
    var m = stage.mem, s = m.s;
    agePill($('mem-age'));
    $('mem-title').textContent = '🫥 뭐가 사라졌을까?';
    $('mem-pill').textContent = '라운드 ' + s.round + '/' + s.rounds;
    var info = $('mem-info');
    info.innerHTML = '';
    info.appendChild(makePill('맞힌 라운드 ' + s.score + '/' + s.rounds, 'big'));
    var best = MEMG.bestGet('miss', m.age);
    info.appendChild(makePill('최고 ' + (best ? best + '/' + s.rounds : '-')));
    $('mem-tip').textContent = s.phase === 'show' ? '👀 그림을 잘 보고 외워 두세요!' :
      (s.phase === 'ask' ? '뭐가 사라졌을까요? 아래에서 골라 보세요!' : '사라진 그림을 알려 줄게요!');
    var host = $('mem-stage');
    if (m.curtain) {
      host.innerHTML = '<div class="curtain">🟩 커튼이 닫혔어요…</div>';
      $('mem-status').textContent = m.statusMsg || '';
      $('mem-status').className = 'status';
      $('mem-hint').innerHTML = '<span>💡</span>힌트';
      $('mem-restart').innerHTML = '<span>🔄</span>다시';
      return;
    }
    var shownN = s.shownN;
    var cols = shownN === 4 ? 2 : (shownN === 6 ? 3 : 4);
    var html = '<div class="misstiles" style="grid-template-columns:repeat(' + cols + ',1fr);max-width:' + (cols * 92) + 'px">';
    var i;
    for (i = 0; i < shownN; i++) {
      var e = (s.phase === 'show') ? s.shown[i] : s.after[i];
      if (e) {
        html += '<div class="misstile">' + e + '</div>';
      } else {
        var reveal = (s.phase === 'done');
        html += '<div class="misstile gone' + (reveal ? ' reveal' : '') + '">' + (reveal ? s.shown[i] : '❓') + '</div>';
      }
    }
    html += '</div>';
    if (s.phase === 'ask' || s.phase === 'done') {
      html += '<div class="missopts">';
      for (i = 0; i < s.options.length; i++) {
        var ocls = 'mopttile';
        var isPicked = s.picked.indexOf(i) >= 0;
        if (s.phase === 'done') {
          if (s.missing.indexOf(s.options[i]) >= 0) ocls += ' right';
          else if (isPicked) ocls += ' wrong';
          else ocls += ' dim';
        } else {
          if (isPicked) ocls += ' picked';
          else if (m.hintDimSet && m.hintDimSet.indexOf(i) >= 0) ocls += ' dim';
        }
        html += '<button type="button" class="' + ocls + '" data-opt="' + i + '" aria-label="보기 ' + (i + 1) + '">' + s.options[i] + '</button>';
      }
      html += '</div>';
    }
    if (s.phase === 'done') {
      html += '<div class="qfeed ' + (s.lastCorrect ? 'good' : 'bad') + '">' +
        (s.lastCorrect ? '⭕ 맞혔어요! ' : '❌ 아쉬워요! ') + '사라진 그림은 ' + s.missing.join(' ') + ' 이었어요!</div>';
      html += '<button type="button" class="tool" id="miss-next-btn" style="min-width:180px">' +
        (s.round >= s.rounds ? '결과 보기 🏁' : '다음 라운드 ➡️') + '</button>';
    }
    host.innerHTML = html;
    var btns = host.querySelectorAll('button[data-opt]');
    for (i = 0; i < btns.length; i++) {
      btns[i].onclick = (function (el) {
        return function () { onMissOption(parseInt(el.getAttribute('data-opt'), 10)); };
      })(btns[i]);
    }
    if (s.phase === 'done' && $('miss-next-btn')) $('miss-next-btn').onclick = onMissNext;
    $('mem-status').textContent = m.statusMsg || '';
    $('mem-status').className = 'status' + (m.statusBad ? ' bad' : '');
    $('mem-hint').innerHTML = '<span>💡</span>힌트';
    $('mem-restart').innerHTML = '<span>🔄</span>다시';
  }
  function onMissOption(k) {
    var m = stage.mem;
    if (!m || m.sub !== 'miss') return;
    var s = m.s;
    if (s.phase !== 'ask') return;
    var r = s.choose(k);
    if (r.ignored) return;
    if (r.partial) {
      BG.Sound.tap();
      m.statusMsg = '하나 더 골라 보세요!';
      m.statusBad = false;
      renderMemMiss();
      return;
    }
    if (r.done) {
      if (r.ok) BG.Sound.good(); else BG.Sound.bad();
      m.statusMsg = r.ok ? '맞혔어요! 🎉' : '아쉬워요! 정답은 ' + r.missing.join(' ') + ' 이었어요.';
      m.statusBad = !r.ok;
      renderMemMiss();
    }
  }
  function onMissNext() {
    var m = stage.mem;
    if (!m || m.sub !== 'miss') return;
    var s = m.s;
    if (s.phase !== 'done') return;
    if (s.round >= s.rounds) { finishMiss(true); return; }
    BG.Sound.tap();
    s.next();
    m.hintDimSet = [];
    m.statusMsg = '그림을 잘 보고 외워 두세요!';
    m.statusBad = false;
    renderMemMiss();
    scheduleMissCurtain();
  }
  function finishMiss() {
    var m = stage.mem, s = m.s;
    var res = s.score > 0 ? MEMG.bestSet('miss', m.age, s.score, 'max') : { best: MEMG.bestGet('miss', m.age), isNew: false };
    var pass = s.score >= 3;
    var isNewStar = false;
    if (pass) isNewStar = BG.Progress.clear('memory', 'miss');
    BG.Sound.win();
    sheet('<div class="big-star">' + (pass ? '⭐' : '🌱') + '</div>' +
      '<h3>5라운드 중 ' + s.score + '번 맞혔어요!</h3>' +
      '<p>' + (pass
        ? (isNewStar ? '별을 하나 받았어요! ' : '') + '⭐ ' + BG.Progress.stars() + '개 모았어요'
        : '3번 이상 맞히면 별을 받아요. 한 번 더 해 볼까요?') +
      (res.isNew ? ' 🏆 새 최고 기록!' : '') + '</p>' +
      '<div class="small">최고 기록 ' + (res.best ? res.best + '/5' : '-') + '</div>' +
      '<div class="row"><button id="ov-mem-again" class="main">' + (pass ? '한 번 더' : '다시 도전') + '</button>' +
      '<button id="ov-mem-menu">목록으로</button></div>');
    $('ov-mem-again').onclick = function () { closeSheet(); startMemMiss(); };
    $('ov-mem-menu').onclick = function () { closeSheet(); renderMenu(); show('menu'); };
  }

  function hintMem() {
    var m = stage.mem;
    if (!m) return;
    var i;
    if (m.sub === 'match') {
      var s = m.s;
      if (s.done || m.peekActive) return;
      BG.Sound.tap();
      s.peek = true;
      m.peekActive = true;
      m.statusMsg = '잠깐! 카드를 다시 보여 줄게요 👀';
      m.statusBad = false;
      renderMem();
      var tok = memToken;
      setTimeout(function () {
        if (tok !== memToken || !stage.mem || stage.mem.sub !== 'match') return;
        s.peek = false;
        m.peekActive = false;
        m.statusMsg = '이제 짝을 찾아 봐요!';
        m.statusBad = false;
        renderMem();
      }, 1200);
      return;
    }
    if (m.sub === 'simon') {
      var s2 = m.s;
      if (s2.state !== 'input') { BG.Sound.bad(); return; }
      BG.Sound.tap();
      s2.state = 'watch';
      s2.step = 0;
      m.lit = -1;
      m.statusMsg = '순서를 다시 보여 줄게요!';
      m.statusBad = false;
      renderMem();
      playSimonFlashes();
      return;
    }
    var s3 = m.s;
    if (s3.phase !== 'ask') { BG.Sound.tap(); return; }
    BG.Sound.tap();
    var decoys = [];
    for (i = 0; i < s3.options.length; i++) if (s3.missing.indexOf(s3.options[i]) < 0) decoys.push(i);
    shuffleUi(decoys);
    var dimN = m.age === '5-6' ? Math.max(1, decoys.length - 1) : 1;
    m.hintDimSet = decoys.slice(0, dimN);
    m.statusMsg = '빈 자리 모양을 떠올려 봐요. 흐린 보기는 오답이에요!';
    m.statusBad = false;
    renderMem();
  }

  /* ---------------- griddraw ---------------- */
  function drawGrid(host, n, kind, cellFn, onTap) {
    host.className = 'board ' + kind;
    host.style.gridTemplateColumns = 'repeat(' + n + ',1fr)';
    host.style.gridTemplateRows = 'repeat(' + n + ',1fr)';
    host.style.aspectRatio = '1/1';
    var html = '';
    for (var y = 0; y < n; y++) {
      for (var x = 0; x < n; x++) {
        var d = cellFn(x, y) || {};
        var cls = 'cell';
        if (kind === 'chess') cls += ((x + y) % 2 === 0) ? ' light' : ' dark';
        if (x === n - 1) cls += ' er';
        if (y === n - 1) cls += ' eb';
        if (d.glow) cls += ' glow';
        if (d.dot) cls += ' dot';
        if (d.sel) cls += ' sel';
        if (d.lastmv) cls += ' lastmv';
        html += '<button type="button" class="' + cls + '" data-x="' + x + '" data-y="' + y + '" aria-label="' + x + ',' + y + '">' + (d.html || '') + '</button>';
      }
    }
    host.innerHTML = html;
    host.onclick = function (ev) {
      var el = ev.target;
      while (el && el !== host && !(el.classList && el.classList.contains('cell'))) el = el.parentNode;
      if (!el || el === host) return;
      onTap(parseInt(el.getAttribute('data-x'), 10), parseInt(el.getAttribute('data-y'), 10));
    };
  }

  /* 칸 수가 다른 보드(직사각형) 전용 */
  function drawBoard(host, cols, rows, kind, cellFn, onTap) {
    host.className = 'board ' + kind;
    host.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)';
    host.style.gridTemplateRows = 'repeat(' + rows + ',1fr)';
    host.style.maxWidth = '';
    host.style.width = '';
    if (kind === 'crossword') {
      /* 낱말칸은 칸 크기를 고정(40~46px)해 너무 길거나 넓어도 누르기 편하게 */
      var vw = (typeof window !== 'undefined' && window.innerWidth) ? window.innerWidth : 360;
      var avail = Math.min(440, vw - 36);
      var cell = Math.floor(avail / cols);
      if (cell < 40) cell = 40;
      if (cell > 46) cell = 46;
      host.style.maxWidth = 'none';
      host.style.width = (cols * cell) + 'px';
      host.style.aspectRatio = cols + '/' + rows;
    } else {
      host.style.aspectRatio = cols + '/' + rows;
    }
    var html = '';
    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < cols; x++) {
        var d = cellFn(x, y) || {};
        var cls = 'cell' + (d.cls ? ' ' + d.cls : '');
        html += '<button type="button" class="' + cls + '" data-x="' + x + '" data-y="' + y + '" aria-label="' + (d.aria || (x + ',' + y)) + '"' +
          (d.style ? ' style="' + d.style + '"' : '') + '>' + (d.html || '') + '</button>';
      }
    }
    host.innerHTML = html;
    host.onclick = function (ev) {
      var el = ev.target;
      while (el && el !== host && !(el.classList && el.classList.contains('cell'))) el = el.parentNode;
      if (!el || el === host) return;
      if (el.classList.contains('blk')) return;
      onTap(parseInt(el.getAttribute('data-x'), 10), parseInt(el.getAttribute('data-y'), 10));
    };
  }

  function discHTML(v, last) {
    if (!v) return '';
    return '<div class="disc ' + (v === 1 ? 'b' : 'w') + (last ? ' last-ring' : '') + '"></div>';
  }
  function othHTML(v, last, badge) {
    var h = '';
    if (v === 1) h = '<div class="ob' + (last ? ' last-ring' : '') + '"></div>';
    else if (v === 2) h = '<div class="ow' + (last ? ' last-ring' : '') + '"></div>';
    if (badge) h += '<div class="badge">' + badge + '</div>';
    return h;
  }
  var PIECE_GLYPH = { P: '♟', N: '♞', B: '♝', R: '♜', Q: '♛', K: '♚' };
  function pieceHTML(p) {
    if (!p) return '';
    var up = p === p.toUpperCase();
    return '<div class="piece ' + (up ? 'w' : 'b') + '">' + PIECE_GLYPH[p.toUpperCase()] + '</div>';
  }
  function cupSVG(size, color, cx, cy) {
    var r = size === 3 ? 40 : (size === 2 ? 30 : 20);
    var fill = color === 1 ? '#2F6B4F' : '#E08A2E';
    var dark = color === 1 ? '#1B4430' : '#A85C12';
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '" stroke="' + dark + '" stroke-width="3"/>' +
      '<text x="' + cx + '" y="' + (cy + r * 0.3) + '" text-anchor="middle" font-size="' + (r * 0.85) + '" font-weight="900" fill="#FFFDF6" font-family="Pretendard,sans-serif">' + size + '</text>';
  }
  function gobbletCellSVG(cellArr) {
    var out = '<svg viewBox="0 0 100 110" aria-hidden="true">';
    for (var i = 0; i < cellArr.length; i++) {
      var c = cellArr[i];
      out += cupSVG(c.s, c.c, 50, 72 - i * 11);
    }
    out += '</svg>';
    return out;
  }
  function tangramPieceSVG(base, rot, flip, color) {
    var sh = Tangram.shapeOf(base, rot, flip), mx = 0, my = 0;
    for (var i = 0; i < sh.length; i++) { if (sh[i][0] > mx) mx = sh[i][0]; if (sh[i][1] > my) my = sh[i][1]; }
    var out = '<svg viewBox="-0.4 -0.4 ' + (mx + 1.8) + ' ' + (my + 1.8) + '" aria-hidden="true">';
    for (var k = 0; k < sh.length; k++) {
      out += '<rect x="' + (sh[k][0] + 0.05) + '" y="' + (sh[k][1] + 0.05) + '" width="0.9" height="0.9" rx="0.14" fill="' + color + '" stroke="rgba(0,0,0,.25)" stroke-width="0.06"/>';
    }
    out += '</svg>';
    return out;
  }

  /* ---------------- 미션·퍼즐 화면 ---------------- */
  function isNewTaskGame(g) {
    return g === 'c4' || g === 'gobblet' || g === 'sudoku' || g === 'tangram' || g === 'crossword';
  }

  function startTask(kind, idx) {
    var g = gameById(stage.game);
    var list = Tasks.listOf(g.id, kind);
    if (!list.length) return;
    var def = list[Math.max(0, Math.min(idx, list.length - 1))];
    var s = Tasks.create(g.id, kind, def.id);
    stage.task = { s: s, kind: kind, idx: idx, game: g.id };
    show('task');
    renderTask(true);
  }

  function renderTask(fresh) {
    var t = stage.task;
    if (!t) return;
    if (isNewTaskGame(t.game)) { renderTaskNew(fresh); return; }
    var s = t.s, n = s.size;
    $('task-extra').hidden = true; $('task-hand').hidden = true;
    agePill($('task-age'));
    $('task-title').textContent = s.title;
    var list = Tasks.listOf(t.game, t.kind);
    $('task-prog').textContent = (t.idx + 1) + '/' + list.length;
    $('task-tip').textContent = s.tip;
    var kindCls = s.boardKind === 'chess' ? 'chess' : (s.boardKind === 'discs' ? 'discs' : 'stones');

    drawGrid($('task-board'), n, kindCls, function (x, y) {
      var c = s.cell(x, y), html = '';
      if (kindCls === 'chess') {
        html = pieceHTML(c.piece);
        if (c.star) html += '<div class="star">⭐</div>';
      } else if (kindCls === 'discs') {
        html = othHTML(c.disc, c.last, '');
      } else {
        html = discHTML(c.disc, c.last);
      }
      if (c.mark === 'ok') html += '<div class="mark ok">✓</div>';
      else if (c.mark === 'no') html += '<div class="mark no">✕</div>';
      return { html: html, glow: c.glow, dot: c.dot, sel: c.sel };
    }, function (x, y) {
      var res = s.tap(x, y);
      if (res && res.solved) BG.Sound.good();
      else if (res && res.ok) BG.Sound.put();
      else if (res && res.msg) BG.Sound.bad();
      renderTask(false);
      if (res && res.solved) taskSolved();
    });

    var msg = s.msg || s.goalText;
    var st = $('task-status');
    st.textContent = msg;
    st.className = 'status' + (s.lastWrong && !s.solved ? ' bad' : '');
  }

  /* ---- 새 게임 미션·퍼즐 화면 ---- */
  function renderTaskNew(fresh) {
    var t = stage.task, s = t.s;
    var list = Tasks.listOf(t.game, t.kind);
    $('task-title').textContent = s.title;
    $('task-prog').textContent = (t.idx + 1) + '/' + list.length;
    $('task-tip').textContent = s.tip;
    agePill($('task-age'));
    var board = $('task-board'), extra = $('task-extra'), hand = $('task-hand');
    extra.innerHTML = ''; extra.hidden = true;
    hand.innerHTML = ''; hand.hidden = true;

    if (t.game === 'c4') {
      drawBoard(board, s.cols, s.rows, 'c4', function (x, y) {
        var c = s.cell(x, y), html = '';
        if (c.v) html = '<div class="c4d ' + (c.v === 1 ? 'p1' : 'p2') + (c.last ? ' last-ring' : '') + '"></div>';
        if (c.mark === 'no') html += '<div class="mark no">✕</div>';
        return { html: html, cls: (c.glow ? 'glow' : '') };
      }, function (x, y) {
        var res = s.tap(x, y);
        if (res.solved) BG.Sound.good(); else if (res.ok) BG.Sound.put(); else BG.Sound.bad();
        renderTask(false);
        if (res.solved) taskSolved();
      });
    } else if (t.game === 'gobblet') {
      hand.hidden = false;
      hand.innerHTML = handHTML(s.hand[1], s.handSel);
      var hb = hand.querySelectorAll('button[data-size]');
      for (var hi = 0; hi < hb.length; hi++) {
        hb[hi].onclick = (function (el) {
          return function () {
            var sz = parseInt(el.getAttribute('data-size'), 10);
            BG.Sound.tap();
            s.selectHand(sz);
            renderTask(false);
          };
        })(hb[hi]);
      }
      drawBoard(board, 3, 3, 'gobblet', function (x, y) {
        var i = y * 3 + x, ion = false;
        for (var q = 0; q < (s.glow || []).length; q++) if (s.glow[q] === i) ion = true;
        return { html: gobbletCellSVG(s.cells[i]), cls: (ion ? 'glow' : '') + (s.sel === i ? ' sel' : '') };
      }, function (x, y) {
        var res = s.tap(x, y);
        if (res.solved) BG.Sound.good(); else if (res.ok) BG.Sound.put(); else if (res.msg) BG.Sound.bad();
        renderTask(false);
        if (res.solved) taskSolved();
      });
    } else if (t.game === 'sudoku') {
      var n = s.size;
      drawBoard(board, n, n, 'sudoku', function (x, y) {
        var c = s.cell(x, y), cls = '';
        if (x % s.bc === s.bc - 1 && x !== n - 1) cls += ' bR';
        if (y % s.br === s.br - 1 && y !== n - 1) cls += ' bB';
        if (x === n - 1) cls += ' er';
        if (y === n - 1) cls += ' eb';
        if (c.given) cls += ' given';
        if (c.sel) cls += ' sel';
        if (c.bad || c.badGiven) cls += ' bad';
        if (c.hint) cls += ' hint';
        return { html: c.n ? String(c.n) : '', cls: cls };
      }, function (x, y) {
        s.tap(x, y);
        BG.Sound.tap();
        renderTask(false);
      });
      extra.hidden = false;
      var pad = '<div class="keypad">';
      for (var k = 1; k <= n; k++) pad += '<button type="button" class="key" data-num="' + k + '">' + k + '</button>';
      pad += '</div>';
      extra.innerHTML = pad;
      var kb = extra.querySelectorAll('button[data-num]');
      for (var ki = 0; ki < kb.length; ki++) {
        kb[ki].onclick = (function (el) {
          return function () {
            var num = parseInt(el.getAttribute('data-num'), 10);
            var res = s.input(num);
            if (res.solved) BG.Sound.good(); else if (res.ok) BG.Sound.put(); else BG.Sound.bad();
            renderTask(false);
            if (res.solved) taskSolved();
          };
        })(kb[ki]);
      }
    } else if (t.game === 'tangram') {
      drawBoard(board, s.w, s.h, 'tangram', function (x, y) {
        var c = s.cell(x, y);
        if (!c.inShape) return { html: '', cls: '' };
        var cls = 'in' + (c.color ? ' filled' : '') + (c.glow ? ' glow' : '');
        return { html: '', cls: cls, style: c.color ? 'background:' + c.color + ';' : '' };
      }, function (x, y) {
        var res = s.tap(x, y);
        if (res.solved) BG.Sound.good(); else if (res.ok) BG.Sound.put(); else BG.Sound.bad();
        renderTask(false);
        if (res.solved) taskSolved();
      });
      extra.hidden = false;
      var tray = '<div class="tray">';
      s.pieces.forEach(function (p, pi) {
        tray += '<button type="button" class="tray-pc' + (s.sel === pi ? ' on' : '') + (p.placed ? ' done' : '') + '" data-pidx="' + pi + '" aria-label="조각 ' + (pi + 1) + '">' +
          tangramPieceSVG(p.base, p.rot, p.flip, p.color) + '</button>';
      });
      tray += '</div><div class="toolrow"><button type="button" class="tool" id="tg-rot">↻ 회전</button>' +
        '<button type="button" class="tool" id="tg-flip">⇄ 뒤집기</button></div>';
      extra.innerHTML = tray;
      var tb = extra.querySelectorAll('button[data-pidx]');
      for (var ti = 0; ti < tb.length; ti++) {
        tb[ti].onclick = (function (el) {
          return function () {
            BG.Sound.tap();
            s.select(parseInt(el.getAttribute('data-pidx'), 10));
            renderTask(false);
          };
        })(tb[ti]);
      }
      if ($('tg-rot')) $('tg-rot').onclick = function () { BG.Sound.tap(); s.rotate(); renderTask(false); };
      if ($('tg-flip')) $('tg-flip').onclick = function () { BG.Sound.tap(); s.flip(); renderTask(false); };
    } else if (t.game === 'crossword') {
      drawBoard(board, s.w, s.h, 'crossword', function (x, y) {
        var c = s.cell(x, y);
        if (c.block) return { html: '', cls: 'blk' };
        var cls = 'lt' + (c.inWord ? ' inword' : '') + (c.sel ? ' sel' : '') + (c.bad ? ' bad' : '') + (c.done ? ' done' : '');
        var html = (c.num ? '<span class="cwn">' + c.num + '</span>' : '') + '<span class="cwl">' + (c.ch || '') + '</span>';
        return { html: html, cls: cls };
      }, function (x, y) {
        var res = s.tap(x, y);
        BG.Sound.tap();
        renderTask(false);
      });
      extra.hidden = false;
      var cwbar = '<div class="cwbar">';
      if (s.selWord >= 0) {
        var wd = s.words()[s.selWord];
        cwbar += '<div class="cwclue">' + wd.e + ' ' + wd.c + ' <span class="small">(' + wd.w.length + '글자 · ' + (wd.d === 'A' ? '가로' : '세로') + ')</span></div><div class="cwtiles">';
        s.tiles.forEach(function (ch, ti2) {
          cwbar += '<button type="button" class="tile" data-ch="' + ch + '" data-ti="' + ti2 + '">' + ch + '</button>';
        });
        cwbar += '<input class="cwinput" id="cw-input" type="text" maxlength="1" inputmode="text" placeholder="직접 쓰기" aria-label="글자 직접 입력"></div>';
      } else {
        cwbar += '<div class="cwclue">칸을 눌러 낱말을 고르면 힌트가 나와요!</div>';
      }
      cwbar += '</div>';
      extra.innerHTML = cwbar;
      var tl = extra.querySelectorAll('button[data-ch]');
      for (var ci2 = 0; ci2 < tl.length; ci2++) {
        tl[ci2].onclick = (function (el) {
          return function () {
            var res = s.typeLetter(el.getAttribute('data-ch'));
            if (res.solved) BG.Sound.good(); else if (res.ok) BG.Sound.put(); else BG.Sound.bad();
            renderTask(false);
            if (res.solved) taskSolved();
          };
        })(tl[ci2]);
      }
      var inp = $('cw-input');
      if (inp) {
        inp.oninput = function () {
          var v = inp.value;
          if (!v) return;
          var ch2 = v.charAt(v.length - 1);
          var res2 = s.typeLetter(ch2);
          inp.value = '';
          if (res2.solved) BG.Sound.good(); else if (res2.ok) BG.Sound.put(); else BG.Sound.bad();
          renderTask(false);
          if (res2.solved) taskSolved();
        };
      }
    }

    var st = $('task-status');
    st.textContent = s.msg || s.goalText;
    st.className = 'status' + (s.lastWrong && !s.solved ? ' bad' : '');
  }

  function handHTML(handCounts, selected) {
    var out = '';
    [1, 2, 3].forEach(function (sz) {
      var cnt = handCounts[sz] || 0;
      out += '<button type="button" class="cupbtn' + (selected === sz ? ' on' : '') + (cnt === 0 ? ' zero' : '') + '" data-size="' + sz + '">' +
        '<svg viewBox="0 0 100 100" aria-hidden="true">' + cupSVG(sz, 1, 50, 52) + '</svg>' +
        '<small>' + (sz === 3 ? '큰 컵' : (sz === 2 ? '중간 컵' : '작은 컵')) + ' ×' + cnt + '</small></button>';
    });
    return out;
  }

  function taskSolved() {
    var t = stage.task;
    var isNew = BG.Progress.clear(t.game, t.s.id);
    var list = Tasks.listOf(t.game, t.kind);
    var last = t.idx >= list.length - 1;
    sheet(
      '<div class="big-star">⭐</div>' +
      '<h3>참 잘했어요!</h3>' +
      '<p>' + (isNew ? '별을 하나 받았어요. ' : '') + '⭐ ' + BG.Progress.stars() + '개 모았어요</p>' +
      '<div class="row">' +
      (last ? '<button id="ov-menu" class="main">목록으로</button>' : '<button id="ov-next" class="main">다음</button>') +
      '<button id="ov-again">한 번 더</button></div>'
    );
    BG.Sound.win();
    if (!last) $('ov-next').onclick = function () { closeSheet(); startTask(t.kind, t.idx + 1); };
    $('ov-again').onclick = function () { closeSheet(); t.s.reset(); renderTask(true); };
    if (last) $('ov-menu').onclick = function () { closeSheet(); renderMenu(); show('menu'); };
  }

  /* ---------------- AI 대결 ---------------- */
  function startPlay(game, level) {
    var ad = ageDefaults(game);
    if (!level) level = ad.level;
    stage.level = level;
    var s;
    if (game === 'omok') s = Omok.session({ size: 9, level: level });
    else if (game === 'go') s = Go.session({ size: 9, level: level, mode: stage.goMode, target: ageDefaults('go').target });
    else if (game === 'chess') s = Chess.session({ level: level });
    else if (game === 'othello') s = Othello.session({ level: level });
    else if (game === 'c4') s = C4.session({ cols: ad.cols, rows: ad.rows, level: level });
    else if (game === 'gobblet') s = Gobblet.session({ level: level });
    else if (game === 'wordchain') s = WordChain.session({ level: level });
    else s = Othello.session({ level: level });
    stage.play = {
      game: game, level: level, s: s, glow: [], over: false, sel: null, tree: null, pendingPromo: null,
      aiPending: false, aiIdle: false, showBadges: ad.badges !== false, autoHint: false,
      handSel: null, hintFrom: null, hintCol: null, hintMove: null
    };
    show('play');
    renderPlay(true);
  }

  function levelLabel(game, k) {
    var g = gameById(game);
    for (var i = 0; i < g.levels.length; i++) if (g.levels[i].k === k) return g.levels[i].label;
    return '';
  }

  function isNewPlayGame(g) {
    return g === 'c4' || g === 'gobblet' || g === 'wordchain';
  }

  function renderPlay(fresh) {
    var p = stage.play;
    if (!p) return;
    if (isNewPlayGame(p.game)) { renderPlayNew(p); return; }
    var g = gameById(p.game), s = p.s;
    $('play-extra').hidden = true; $('play-hand').hidden = true;
    $('play-word').hidden = true; $('play-board-wrap').hidden = false;
    agePill($('play-age'));
    var n = p.game === 'othello' ? 8 : (p.game === 'chess' ? 8 : 9);
    var kind = p.game === 'othello' ? 'discs' : (p.game === 'chess' ? 'chess' : 'stones');
    $('play-head').textContent = g.emoji + ' ' + g.name;
    $('play-level-pill').textContent = levelLabel(p.game, p.level);
    /* 자동 힌트 없음 — 💡 힌트 버튼(hintPlay)을 눌렀을 때만 반짝인다 */

    /* 정보 줄 */
    var info = $('play-info');
    info.innerHTML = '';
    function pill(text, cls) {
      var d = document.createElement('div');
      d.className = 'pill' + (cls ? ' ' + cls : '');
      d.innerHTML = text;
      info.appendChild(d);
      return d;
    }
    if (p.game === 'omok') {
      pill('⚫ 나 vs ⚪ AI', 'big');
    } else if (p.game === 'go') {
      pill('⚫ 나 ' + s.capMe + '  ·  ⚪ AI ' + s.capAi, 'big');
      pill(s.mode === 'capture' ? ('먼저 ' + s.target + '돌 따내기') : '집 계산 대국');
      if (s.mode === 'area') {
        var sc = s.score();
        pill('집 ⚫ ' + sc.black + ' : ⚪ ' + sc.white);
      }
      var pb = document.createElement('button');
      pb.className = 'pill';
      pb.textContent = '패스';
      pb.onclick = function () {
        if (s.status !== 'playing' || s.turn !== s.player) return;
        s.pass();
        renderPlay(false);
      };
      info.appendChild(pb);
    } else if (p.game === 'othello') {
      var c = s.counts();
      pill('⚫ 나 ' + c.black, 'big');
      pill('⚪ AI ' + c.white, 'big');
      var tb = document.createElement('button');
      tb.className = 'pill' + (p.showBadges ? ' on' : '');
      tb.textContent = '뒤집을 개수 ' + (p.showBadges ? '보기' : '숨기기');
      tb.onclick = function () { p.showBadges = !p.showBadges; BG.Sound.tap(); renderPlay(false); };
      info.appendChild(tb);
    } else {
      pill('내 말 흰색');
      pill(s.checkNow ? '체크!' : '체크 없음');
    }

    var dots = {}, badges = {};
    if (p.game === 'othello' && s.status === 'playing' && s.turn === s.player) {
      s.legal().forEach(function (m) {
        dots[m.x + ',' + m.y] = true;
        if (p.showBadges) badges[m.x + ',' + m.y] = m.flips.length;
      });
    }
    var glowSet = {};
    (p.glow || []).forEach(function (a) { glowSet[a[0] + ',' + a[1]] = true; });
    if (p.hintFrom) p.hintFrom.forEach(function (a) { glowSet[a[0] + ',' + a[1]] = true; });
    if (p.game === 'chess' && s.checkNow) {
      var ks = Chess.findKing(s.st, s.st.turn);
      if (ks) glowSet[ks.x + ',' + ks.y] = true;
    }

    drawGrid($('play-board'), n, kind, function (x, y) {
      var k = x + ',' + y, html = '';
      var lastmv = false;
      if (kind === 'chess') {
        html = pieceHTML(s.st.b[y * 8 + x]);
        lastmv = !!(s.st.last && ((s.st.last.from.x === x && s.st.last.from.y === y) || (s.st.last.to.x === x && s.st.last.to.y === y)));
      } else if (kind === 'discs') {
        html = othHTML(s.b[y * 8 + x], !!(s.last && s.last[0] === x && s.last[1] === y), badges[k]);
      } else {
        var v = s.b[y * 9 + x];
        var isWin = false;
        if (s.winCells) for (var i = 0; i < s.winCells.length; i++) if (s.winCells[i][0] === x && s.winCells[i][1] === y) isWin = true;
        html = discHTML(v, !!(s.last && s.last[0] === x && s.last[1] === y));
        if (isWin) html = discHTML(v, true);
      }
      if (p.game === 'omok' && s.winCells && isWinCell(s, x, y)) glowSet[k] = true;
      return { html: html, dot: !!dots[k], glow: !!glowSet[k], lastmv: lastmv, sel: !!(p.sel && p.sel.x === x && p.sel.y === y) };
    }, function (x, y) { onPlayTap(x, y); });

    /* 상태 */
    var st = $('play-status');
    st.className = 'status';
    var txt = '';
    if (p.game === 'omok') {
      if (s.status === 'won') txt = '내가 이겼어요! 🎉';
      else if (s.status === 'lost') txt = 'AI가 이겼어요. 다시 해 볼까요?';
      else if (s.status === 'draw') txt = '판이 꽉 찼어요. 무승부!';
      else txt = s.turn === s.player ? '내 차례! 빈 칸을 눌러요' : 'AI가 생각 중…';
    } else if (p.game === 'go') {
      if (s.status === 'won') txt = s.mode === 'capture' ? (s.target + '돌 먼저 잡았어요! 🎉') : ('내 집이 더 많아요! ' + s.finalScore.black + ' : ' + s.finalScore.white + ' 🎉');
      else if (s.status === 'lost') txt = s.mode === 'capture' ? ('AI가 먼저 ' + s.target + '돌을 잡았어요') : ('아쉬워요. ' + (s.finalScore ? s.finalScore.black + ' : ' + s.finalScore.white : ''));
      else if (s.status === 'draw') txt = '비겼어요!';
      else txt = (s.turn === s.player ? '내 차례! 숨구멍을 노려 봐요' : 'AI가 생각 중…') + (s.passNote ? ' · ' + s.passNote : '');
    } else if (p.game === 'chess') {
      if (s.status === 'won') txt = '체크메이트! 내가 이겼어요 🎉';
      else if (s.status === 'lost') txt = '체크메이트… AI가 이겼어요';
      else if (s.status === 'draw') txt = '스테일메이트! 비겼어요';
      else txt = (s.st.turn === 'w' ? '내 차례! 흰 말을 눌러요' : 'AI가 생각 중…') + (s.checkNow ? ' · 체크!' : '');
    } else {
      if (s.status === 'won') txt = '내 돌이 더 많아요! 🎉';
      else if (s.status === 'lost') txt = 'AI 돌이 더 많아요. 다시 해 볼까요?';
      else if (s.status === 'draw') txt = '비겼어요!';
      else txt = (s.turn === s.player ? '내 차례! 점이 있는 곳에 놓아요' : 'AI가 생각 중…') + (s.passNote ? ' · ' + s.passNote : '');
    }
    st.textContent = txt;
    if (s.status === 'lost') st.className = 'status bad';

    if (!p.over && (s.status === 'won' || s.status === 'lost' || s.status === 'draw')) {
      p.over = true;
      playOver();
    }
    if (!p.over && s.status === 'playing' && isAITurn(p)) scheduleAI();
  }

  /* ---------------- 새 게임 대결 화면 (사목·고블렛·끝말잇기) ---------------- */
  function renderPlayNew(p) {
    var g = gameById(p.game), s = p.s;
    $('play-head').textContent = g.emoji + ' ' + g.name;
    $('play-level-pill').textContent = levelLabel(p.game, p.level);
    agePill($('play-age'));
    var info = $('play-info'); info.innerHTML = '';
    var extra = $('play-extra'), hand = $('play-hand'), word = $('play-word'), wrap = $('play-board-wrap');
    extra.hidden = true; extra.innerHTML = '';
    hand.hidden = true; hand.innerHTML = '';
    word.hidden = true; word.innerHTML = '';

    if (p.game === 'wordchain') {
      wrap.hidden = true;
      word.hidden = false;
      pill('🙋 나 vs 🤖 AI', 'big');
      pill('💬 ' + (p.level === 'smart' ? '9~10세 낱말' : (p.level === 'normal' ? '7~8세 낱말' : '5~6세 낱말')));
      renderWordchain(p);
      return;
    }
    wrap.hidden = false;

    function pill(text, cls) {
      var d = document.createElement('div');
      d.className = 'pill' + (cls ? ' ' + cls : '');
      d.innerHTML = text;
      info.appendChild(d);
      return d;
    }

    if (p.game === 'c4') {
      var cols = s.cols, rows = s.rows;
      pill('🔴 나 vs 🔵 AI', 'big');
      pill('가로·세로·비스듬히 4개!');
      var glowSet = {};
      if (p.hintCol !== null && p.hintCol !== undefined && s.turn === s.player && s.status === 'playing') {
        var hy = C4.dropRow(s.b, cols, rows, p.hintCol);
        if (hy >= 0) glowSet[p.hintCol + ',' + hy] = true;
      }
      drawBoard($('play-board'), cols, rows, 'c4', function (x, y) {
        var v = s.b[y * cols + x], html = '';
        if (v) {
          var win = false;
          if (s.winCells) for (var i = 0; i < s.winCells.length; i++) if (s.winCells[i][0] === x && s.winCells[i][1] === y) win = true;
          html = '<div class="c4d ' + (v === 1 ? 'p1' : 'p2') + (win ? ' win' : '') + (s.last && s.last[0] === x && s.last[1] === y ? ' last-ring' : '') + '"></div>';
        }
        return { html: html, cls: (glowSet[x + ',' + y] ? 'glow' : '') };
      }, function (x, y) { onPlayTapNew(x, y); });
      var st = $('play-status');
      st.className = 'status';
      var txt;
      if (s.status === 'won') txt = '네 개를 이었어요! 내가 이겼어요 🎉';
      else if (s.status === 'lost') txt = 'AI가 네 개를 이었어요. 다시 해 볼까요?';
      else if (s.status === 'draw') txt = '판이 꽉 찼어요. 무승부!';
      else txt = s.turn === s.player ? '내 차례! 떨어뜨릴 줄을 눌러요' : 'AI가 생각 중…';
      st.textContent = txt;
      if (s.status === 'lost') st.className = 'status bad';
    } else if (p.game === 'gobblet') {
      hand.hidden = false;
      hand.innerHTML = handHTML(s.hand[s.player], p.handSel);
      var hb = hand.querySelectorAll('button[data-size]');
      for (var hi = 0; hi < hb.length; hi++) {
        hb[hi].onclick = (function (el) {
          return function () {
            if (s.status !== 'playing' || s.turn !== s.player) return;
            var sz = parseInt(el.getAttribute('data-size'), 10);
            if (!s.hand[s.player][sz]) { BG.Sound.bad(); return; }
            p.handSel = (p.handSel === sz) ? null : sz; p.sel = null;
            BG.Sound.tap(); renderPlay(false);
          };
        })(hb[hi]);
      }
      pill('🟢 나 vs 🟠 AI', 'big');
      pill('위에 보이는 컵으로 3개!');
      var targets = {};
      if (s.status === 'playing' && s.turn === s.player) {
        if (p.handSel) {
          for (var i2 = 0; i2 < 9; i2++) if (Gobblet.canStack(s.cells[i2], p.handSel)) targets[i2] = true;
        } else if (p.sel) {
          var tsel = Gobblet.top(s.cells[p.sel.y * 3 + p.sel.x]);
          if (tsel) for (var j2 = 0; j2 < 9; j2++) if (j2 !== p.sel.y * 3 + p.sel.x && Gobblet.canStack(s.cells[j2], tsel.s)) targets[j2] = true;
        }
      }
      drawBoard($('play-board'), 3, 3, 'gobblet', function (x, y) {
        var i = y * 3 + x;
        var cls = '';
        if (targets[i]) cls += ' glow';
        if (p.sel && p.sel.x === x && p.sel.y === y) cls += ' sel';
        return { html: gobbletCellSVG(s.cells[i]), cls: cls };
      }, function (x, y) { onPlayTapNew(x, y); });
      var st2 = $('play-status');
      st2.className = 'status';
      var txt2;
      if (s.status === 'won') txt2 = '세 개를 이었어요! 내가 이겼어요 🎉';
      else if (s.status === 'lost') txt2 = 'AI가 세 개를 이었어요. 다시 해 볼까요?';
      else if (s.status === 'draw') txt2 = '비겼어요!';
      else if (s.turn !== s.player) txt2 = 'AI가 생각 중…';
      else if (p.handSel) txt2 = '놓을 칸을 눌러요! (빛나는 칸)';
      else if (p.sel) txt2 = '옮길 칸을 눌러요! (빛나는 칸)';
      else txt2 = '내 차례! 위의 내 컵을 누르거나, 내 컵을 눌러 놓아요';
      st2.textContent = txt2;
      if (s.status === 'lost') st2.className = 'status bad';
    }

    if (!p.over && (s.status === 'won' || s.status === 'lost' || s.status === 'draw')) {
      p.over = true;
      playOver();
    }
    if (!p.over && s.status === 'playing' && isAITurn(p)) scheduleAI();
  }

  /* 끝말잇기 화면 */
  function renderWordchain(p) {
    var s = p.s, host = $('play-word');
    /* 추천 낱말 칩은 💡 힌트 버튼을 눌렀을 때만 나온다 (자동 표시 없음).
       새 차례가 되면 submit()이 hintWord/hintList를 비우므로 힌트 영역도 접힌다. */
    var hl = (s.hintList && s.hintList.length) ? s.hintList : (s.hintWord ? [s.hintWord] : []);
    var html = '<div class="wc-chain">';
    s.chain.forEach(function (c) {
      html += '<div class="wc-row ' + (c.by === 'p' ? 'p' : 'a') + '">' +
        '<span class="wc-who">' + (c.by === 'ai' ? '🤖 AI' : '🙋 나') + '</span>' +
        '<div class="wc-bubble">' + c.e + ' <b>' + c.w + '</b><small>' + c.m + '</small></div></div>';
    });
    html += '</div>';
    if (s.status === 'playing') {
      html += '<div class="wc-need">‘' + s.need + '’(으)로 시작하는 낱말을 말해요!' +
        (s.dueumNote ? '<br><span style="color:#B5762C">💡 ' + s.dueumNote + '</span>' : '') + '</div>';
      html += '<div class="wc-inputrow"><input class="wc-input" id="wc-input" type="text" autocomplete="off" placeholder="낱말 쓰기" aria-label="낱말 입력">' +
        '<button type="button" class="wc-send" id="wc-send">말하기</button></div>';
      if (hl.length) {
        html += '<div class="wc-hint"><span class="small">' + (hl.length > 1 ? '이런 낱말 어때요? 눌러서 바로 말해요!' : '이런 낱말 어때요?') + '</span>';
        for (var hi = 0; hi < hl.length; hi++) {
          html += '<button type="button" class="tile wc-hint-chip" ' + (hi === 0 ? 'id="wc-hint-chip"' : 'id="wc-hint-chip-' + hi + '"') +
            ' data-hword="' + hl[hi].w + '">' + hl[hi].e + ' ' + hl[hi].w + '<small>' + hl[hi].m + '</small></button>';
        }
        html += '<button type="button" class="tile" id="wc-hint-more">🔁 다른 추천</button></div>';
      }
    } else {
      html += '<div class="wc-need">' + (s.status === 'won' ? '🎉 내가 이겼어요!' : '🌱 아쉬워요, 다시 해 볼까요?') + '</div>';
    }
    host.innerHTML = html;
    var st = $('play-status');
    st.textContent = s.msg || '';
    st.className = 'status' + (s.status === 'lost' ? ' bad' : '');
    var inp = $('wc-input'), send = $('wc-send');
    function doSend() {
      if (!inp) return;
      var res = s.submit(inp.value);
      if (res.ok) BG.Sound.put(); else { BG.Sound.bad(); if (res.msg) s.msg = res.msg; }
      renderPlay(false);
    }
    if (send) send.onclick = doSend;
    if (inp) {
      inp.onkeydown = function (ev) { if (ev && (ev.key === 'Enter' || ev.keyCode === 13)) { doSend(); } };
    }
    var chips = host.querySelectorAll('button[data-hword]');
    for (var chi = 0; chi < chips.length; chi++) {
      chips[chi].onclick = (function (el) {
        return function () { if (inp) { inp.value = el.getAttribute('data-hword'); doSend(); } };
      })(chips[chi]);
    }
    var more = $('wc-hint-more');
    if (more) more.onclick = function () { s.suggest(3); BG.Sound.tap(); renderPlay(false); }; 
    if (!p.over && (s.status === 'won' || s.status === 'lost')) {
      p.over = true;
      playOver();
    }
  }

  function isWinCell(s, x, y) {
    if (!s.winCells) return false;
    for (var i = 0; i < s.winCells.length; i++) if (s.winCells[i][0] === x && s.winCells[i][1] === y) return true;
    return false;
  }

  function isAITurn(p) {
    var s = p.s;
    if (p.game === 'chess') return s.st.turn === 'b';
    if (p.game === 'wordchain') return false;
    return s.turn !== s.player;
  }

  function scheduleAI() {
    var p = stage.play;
    if (!p || p.aiPending || p.aiIdle) return;
    p.aiPending = true;
    var tok = ++stage.aiToken;
    setTimeout(function () {
      if (tok !== stage.aiToken || stage.screen !== 'play' || !stage.play) return;
      var pp = stage.play;
      pp.aiPending = false;
      var moved = pp.s.aiStep();
      if (!moved && isAITurn(pp)) pp.aiIdle = true;
      BG.Sound.put();
      renderPlay(false);
    }, 380);
  }

  function playOver() {
    var p = stage.play, s = p.s;
    var won = s.status === 'won';
    if (won) BG.Progress.addWin(p.game, p.level);
    var counts = '';
    if (p.game === 'othello') { var c = s.counts(); counts = '⚫ ' + c.black + ' : ⚪ ' + c.white; }
    else if (p.game === 'go') counts = s.mode === 'capture' ? ('따낸 돌 ⚫ ' + s.capMe + ' : ⚪ ' + s.capAi) : ('집 ⚫ ' + (s.finalScore ? s.finalScore.black : 0) + ' : ⚪ ' + (s.finalScore ? s.finalScore.white : 0));
    else if (p.game === 'omok') counts = '⏱ ' + s.count + '수 두었어요';
    else if (p.game === 'c4') counts = '⏱ ' + s.count + '개 떨어뜨렸어요';
    else if (p.game === 'wordchain') counts = '💬 낱말 ' + s.chain.length + '개를 이었어요';
    sheet(
      '<div class="big-star">' + (won ? '🏆' : '🌱') + '</div>' +
      '<h3>' + (won ? '이겼어요!' : (s.status === 'draw' ? '비겼어요' : '좋았어요!')) + '</h3>' +
      '<p>' + (won ? 'AI를 이겼어요. 아주 잘했어요!' : '다시 해 보면 더 잘할 수 있어요.') + '</p>' +
      (counts ? '<div class="small">' + counts + '</div>' : '') +
      '<div class="small">🏆 ' + BG.Progress.winsOf(p.game) + '승 · ⭐ ' + BG.Progress.stars() + '</div>' +
      '<div class="row"><button id="ov-again2" class="main">한 번 더</button><button id="ov-menu2">목록</button></div>'
    );
    BG.Sound.win();
    $('ov-again2').onclick = function () { closeSheet(); startPlay(p.game, p.level); };
    $('ov-menu2').onclick = function () { closeSheet(); renderMenu(); show('menu'); };
  }

  /* ---------------- 대결 탭 처리 ---------------- */
  function onPlayTap(x, y) {
    var p = stage.play;
    if (!p || p.over) return;
    var s = p.s;
    p.glow = []; p.hintFrom = null;
    if (p.game === 'omok') {
      if (s.turn !== s.player || s.status !== 'playing') return;
      var r = s.place(x, y);
      if (!r.ok) { BG.Sound.bad(); renderPlay(false); return; }
      BG.Sound.put();
      renderPlay(false);
    } else if (p.game === 'go') {
      if (s.turn !== s.player || s.status !== 'playing') return;
      var rg = s.place(x, y);
      if (!rg.ok) {
        BG.Sound.bad();
        var stt = $('play-status');
        stt.textContent = rg.reason === 'suicide' ? '숨구멍이 없어서 여기엔 못 놓아요!' : (rg.reason === 'ko' ? '바로 되돌리는 자리(패)에는 못 놓아요' : '여기엔 못 놓아요');
        stt.className = 'status bad';
        return;
      }
      BG.Sound.put();
      renderPlay(false);
    } else if (p.game === 'othello') {
      if (s.turn !== s.player || s.status !== 'playing') return;
      var ro = s.place(x, y);
      if (!ro.ok) {
        BG.Sound.bad();
        var st2 = $('play-status');
        st2.textContent = '여기엔 못 놓아요. 점이 있는 칸을 눌러요!';
        st2.className = 'status bad';
        return;
      }
      BG.Sound.put();
      renderPlay(false);
    } else {
      if (s.status !== 'playing' || s.st.turn !== 'w') return;
      var sq = { x: x, y: y };
      if (p.sel) {
        var res = s.move(p.sel, sq);
        if (res.ok) {
          p.sel = null;
          BG.Sound.put();
          renderPlay(false);
          return;
        }
        if (res.reason === 'promote') {
          p.pendingPromo = { from: p.sel, to: sq };
          promoSheet();
          return;
        }
        p.sel = null;
        var here = s.st.b[y * 8 + x];
        if (here && Chess.colorOf(here) === 'w') {
          p.sel = sq;
          BG.Sound.tap();
          renderPlay(false);
          return;
        }
        BG.Sound.bad();
        var ss = $('play-status');
        ss.textContent = '거기로는 못 가요. 초록 점을 눌러요!';
        ss.className = 'status bad';
        renderPlay(false);
        return;
      }
      var pc = s.st.b[y * 8 + x];
      if (pc && Chess.colorOf(pc) === 'w') {
        p.sel = sq;
        BG.Sound.tap();
        renderPlay(false);
        var dots = s.legalFrom(x, y);
        if (!dots.length) {
          var s3 = $('play-status');
          s3.textContent = '이 말은 지금 못 움직여요';
          s3.className = 'status bad';
        }
      }
    }
  }

  /* 새 게임 대결 탭 처리 */
  function onPlayTapNew(x, y) {
    var p = stage.play;
    if (!p || p.over) return;
    var s = p.s;
    if (p.game === 'c4') {
      if (s.turn !== s.player || s.status !== 'playing') return;
      var r = s.place(x);
      if (!r.ok) {
        BG.Sound.bad();
        var stt = $('play-status');
        stt.textContent = '이 줄은 꽉 찼어요! 다른 줄을 눌러요';
        stt.className = 'status bad';
        return;
      }
      p.hintCol = null;
      BG.Sound.put();
      renderPlay(false);
      return;
    }
    if (p.game === 'gobblet') {
      if (s.turn !== s.player || s.status !== 'playing') return;
      var rx;
      if (p.handSel) {
        rx = s.placeFromHand(p.handSel, x, y);
        if (rx.ok) { p.handSel = null; BG.Sound.put(); }
        else { BG.Sound.bad(); setStatusMsg(rx.reason === 'toosmall' ? '더 큰 컵 위에만 놓을 수 있어요!' : (rx.reason === 'nohand' ? '그 컵은 다 썼어요' : '여기엔 못 놓아요')); }
        renderPlay(false);
        return;
      }
      if (p.sel) {
        if (p.sel.x === x && p.sel.y === y) { p.sel = null; renderPlay(false); return; }
        var t = Gobblet.top(s.cells[y * 3 + x]);
        if (t && t.c === s.player) { p.sel = { x: x, y: y }; BG.Sound.tap(); renderPlay(false); return; }
        rx = s.moveCup(p.sel.x, p.sel.y, x, y);
        if (rx.ok) { p.sel = null; BG.Sound.put(); }
        else { BG.Sound.bad(); setStatusMsg(rx.reason === 'toosmall' ? '더 작은 컵 위로는 옮길 수 없어요!' : '여기로는 못 옮겨요'); }
        renderPlay(false);
        return;
      }
      var tp = Gobblet.top(s.cells[y * 3 + x]);
      if (tp && tp.c === s.player) {
        p.sel = { x: x, y: y }; p.handSel = null; BG.Sound.tap(); renderPlay(false);
      } else {
        BG.Sound.tap();
        setStatusMsg('내 컵(초록)을 누르거나, 위의 내 컵을 눌러 놓아요');
      }
    }
  }
  function setStatusMsg(msg) {
    var el = $('play-status');
    if (el) { el.textContent = msg; el.className = 'status bad'; }
  }

  function promoSheet() {
    var p = stage.play;
    sheet(
      '<h3>폰이 끝까지 갔어요!</h3><p>어떤 말로 변신할까요? (승급)</p>' +
      '<div class="pieces">' +
      '<button data-p="q">♛<br><span class="small">퀸</span></button>' +
      '<button data-p="r">♜<br><span class="small">룩</span></button>' +
      '<button data-p="b">♝<br><span class="small">비숍</span></button>' +
      '<button data-p="n">♞<br><span class="small">나이트</span></button>' +
      '</div>'
    );
    var btns = $('sheet').querySelectorAll('button[data-p]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].onclick = function () {
        var promo = this.getAttribute('data-p');
        var pp = stage.play;
        closeSheet();
        if (!pp || !pp.pendingPromo) return;
        var from = pp.pendingPromo.from, to = pp.pendingPromo.to;
        pp.pendingPromo = null; pp.sel = null;
        pp.s.move(from, to, promo);
        renderPlay(false);
      };
    }
  }

  /* ---------------- 힌트·무르기·다시 ---------------- */
  function hintTask() {
    var t = stage.task;
    if (!t) return;
    t.s.hint();
    BG.Sound.tap();
    if (t.s.solved) {
      renderTask(false);
      taskSolved();
      return;
    }
    renderTask(false);
  }

  function hintPlay() {
    var p = stage.play;
    if (!p || p.over) return;
    var s = p.s, mv = null;
    if (p.game === 'omok') {
      if (s.turn !== s.player || s.status !== 'playing') return;
      mv = Omok.aiMove(s.b, 9, s.player, 'normal');
    } else if (p.game === 'go') {
      if (s.turn !== s.player || s.status !== 'playing') return;
      var tmp = { n: 9, b: s.b, turn: s.player, koKey: null };
      mv = Go.aiMove(tmp, 'normal');
    } else if (p.game === 'othello') {
      if (s.turn !== s.player || s.status !== 'playing') return;
      mv = Othello.aiMove(s.b, 8, s.player, 'normal');
      if (mv && !Array.isArray(mv)) mv = [mv.x, mv.y];
    } else if (p.game === 'c4') {
      if (s.turn !== s.player || s.status !== 'playing') return;
      var col = C4.aiMove(s.b, s.cols, s.rows, s.player, 'normal');
      if (col !== null && col !== undefined) {
        p.hintCol = col;
        renderPlay(false);
        var stc = $('play-status');
        stc.textContent = '반짝이는 줄에 떨어뜨려 봐요!';
        stc.className = 'status';
        BG.Sound.tap();
      }
      return;
    } else if (p.game === 'gobblet') {
      if (s.turn !== s.player || s.status !== 'playing') return;
      var mvg = Gobblet.aiMove({ cells: s.cells, hand: s.hand, turn: s.player }, 'normal');
      if (mvg) {
        if (mvg.t === 'hand') { p.handSel = mvg.s; p.sel = null; }
        else { p.sel = { x: mvg.from % 3, y: Math.floor(mvg.from / 3) }; p.handSel = null; }
        renderPlay(false);
        var stg = $('play-status');
        stg.textContent = '빛나는 칸을 눌러요!';
        stg.className = 'status';
        BG.Sound.tap();
      }
      return;
    } else if (p.game === 'wordchain') {
      if (s.status !== 'playing') return;
      /* 모든 연령에서 💡 힌트 버튼을 눌렀을 때만 추천 낱말 3개를 보여 준다 */
      var sugW = s.suggest(3);
      if (!sugW.length) s.hint();
      renderPlay(false);
      BG.Sound.tap();
      return;
    } else {
      if (s.st.turn !== 'w' || s.status !== 'playing') return;
      var best = Chess.aiMove(s.st, 'normal');
      if (best) { p.sel = best.from; p.glow = [[best.to.x, best.to.y]]; renderPlay(false); BG.Sound.tap(); return; }
    }
    if (mv) {
      p.glow = [[mv[0], mv[1]]];
      renderPlay(false);
      var stt = $('play-status');
      stt.textContent = '반짝이는 칸이 좋아요!';
      stt.className = 'status';
      BG.Sound.tap();
    }
  }

  function undoPlay() {
    var p = stage.play;
    if (!p) return;
    if (p.game === 'wordchain') { stage.aiToken++; p.s.undo(); p.over = false; renderPlay(false); BG.Sound.tap(); return; }
    stage.aiToken++;
    p.aiPending = false; p.aiIdle = false;
    var undone = p.s.undo();
    p.sel = null; p.glow = []; p.handSel = null; p.hintCol = null; p.hintFrom = null; p.hintMove = null;
    if (undone) p.over = false;
    renderPlay(false);
    BG.Sound.tap();
  }

  function restartPlay() {
    var p = stage.play;
    if (!p) return;
    if (p.game === 'wordchain') { stage.aiToken++; p.s.reset(); p.over = false; renderPlay(true); BG.Sound.tap(); return; }
    stage.aiToken++;
    p.s.reset();
    p.over = false; p.sel = null; p.glow = []; p.aiPending = false; p.aiIdle = false;
    p.handSel = null; p.hintCol = null; p.hintFrom = null; p.hintMove = null;
    renderPlay(true);
    BG.Sound.tap();
  }

  /* ================= 4차: 숨은 그림 찾기 ================= */
  function hiddenThemeInfo(id) {
    for (var i = 0; i < HIDD.THEMES.length; i++) if (HIDD.THEMES[i].id === id) return HIDD.THEMES[i];
    return HIDD.THEMES[0];
  }
  function nextHiddenTheme(cur) {
    for (var i = 0; i < HIDD.THEMES.length; i++) if (HIDD.THEMES[i].id === cur) return HIDD.THEMES[(i + 1) % HIDD.THEMES.length].id;
    return HIDD.THEMES[0].id;
  }
  function openHidden(themeId) {
    startHidden(themeId || HIDD.THEMES[0].id);
    show('hid');
  }
  function startHidden(themeId) {
    var age = BG.Age.get();
    stage.hidden = { themeId: themeId, s: HIDD.newSession(themeId, age), toast: '', msg: '' };
    renderHidden(true);
  }
  function restartHidden() {
    if (!stage.hidden) return;
    startHidden(stage.hidden.themeId);
  }
  function renderHidden() {
    var h = stage.hidden;
    if (!h || !h.s) return;
    var s = h.s, sc = s.scene, i;
    agePill($('hid-age'));
    $('hid-title').textContent = sc.icon + ' ' + sc.name;
    var total = sc.targets.length;
    $('hid-prog').textContent = '찾은 곳 ' + s.foundCount + '/' + total;
    var age = BG.Age.get();
    $('hid-tip').textContent = age === '5-6'
      ? '그림 속에 숨어 있는 물건 ' + total + '개를 찾아 콕 눌러요!'
      : (age === '7-8' ? '그림 속에 숨어 있는 물건 ' + total + '개를 모두 찾아봐요!' : '작은 물건까지 꼼꼼히 살펴서 ' + total + '개를 찾아요!');
    var chips = '';
    for (i = 0; i < total; i++) {
      var t = sc.targets[i], dn = s.found[i];
      chips += '<div class="hchip' + (dn ? ' done' : '') + '" data-hchip="' + i + '"><span class="hic">' + t.icon + '</span>' +
        '<span class="hnm">' + t.name + '</span><span class="hchk">✓</span></div>';
    }
    $('hid-chips').innerHTML = chips;
    $('hid-scene').innerHTML = HIDD.svg(s);
    var toast = $('hid-toast');
    if (h.toast) { toast.hidden = false; toast.textContent = h.toast; } else { toast.hidden = true; toast.textContent = ''; }
    $('hid-status').textContent = s.done ? '다 찾았어요! 참 잘했어요 🎉' : (h.msg || '');
  }
  function hidWrongAnim() {
    var w = $('hid-wrap');
    if (!w) return;
    w.className = 'hidescene shake';
    setTimeout(function () { var x = $('hid-wrap'); if (x) x.className = 'hidescene'; }, 380);
  }
  function onHiddenTap(ev) {
    var h = stage.hidden;
    if (!h || !h.s) return;
    var s = h.s;
    if (s.done) return;
    var el = ev && ev.target, idx = -1;
    if (el && el.getAttribute) {
      var v = el.getAttribute('data-hi');
      if (v !== null && v !== undefined && v !== '') idx = parseInt(v, 10);
    }
    if (idx >= 0 && !isNaN(idx)) {
      var res = HIDD.tap(s, idx);
      if (res.already) {
        h.msg = '이미 찾은 곳이에요 😊 다른 곳을 찾아봐요!';
        BG.Sound.tap();
      } else if (res.ok) {
        h.toast = res.icon + ' ' + res.name + ' 찾았어요! 🎉';
        h.msg = res.done ? '다 찾았어요! 참 잘했어요 🎉' : '찾았어요! 남은 것 ' + res.left + '개';
        if (res.done) BG.Sound.win(); else BG.Sound.good();
        renderHidden();
        if (res.done) { hidClearSheet(); return; }
        return;
      }
    } else {
      HIDD.wrong(s);
      h.msg = '앗, 거긴 없어요. 다시 찾아봐요!';
      h.toast = '';
      BG.Sound.bad();
      hidWrongAnim();
    }
    renderHidden();
  }
  function hintHidden() {
    var h = stage.hidden;
    if (!h || !h.s) return;
    if (h.s.done) { BG.Sound.tap(); return; }
    var idx = HIDD.hint(h.s);
    if (idx < 0) return;
    h.msg = '💡 반짝이는 곳을 찾아서 콕 눌러 봐요!';
    BG.Sound.tap();
    renderHidden();
  }
  function hidClearSheet() {
    var h = stage.hidden;
    if (!h || !h.s) return;
    var sc = h.s.scene;
    var nxt = nextHiddenTheme(h.themeId);
    sheet('<div class="big-star">⭐</div>' +
      '<h3>' + sc.icon + ' ' + sc.name + ' 장면을 다 찾았어요!</h3>' +
      '<p>' + (h.s.cleared ? '별을 하나 받았어요! ' : '') + '⭐ ' + BG.Progress.stars() + '개 모았어요</p>' +
      '<div class="row"><button id="ov-hid-next" class="main">다음 장면</button>' +
      '<button id="ov-hid-list">목록으로</button></div>');
    $('ov-hid-next').onclick = function () { closeSheet(); startHidden(nxt); };
    $('ov-hid-list').onclick = function () { closeSheet(); renderMenu(); show('menu'); };
  }

  /* ================= 4차: 틀린 그림 찾기 ================= */
  function sdThemeInfo(id) {
    for (var i = 0; i < SDG.THEMES.length; i++) if (SDG.THEMES[i].id === id) return SDG.THEMES[i];
    return SDG.THEMES[0];
  }
  function nextSdTheme(cur) {
    for (var i = 0; i < SDG.THEMES.length; i++) if (SDG.THEMES[i].id === cur) return SDG.THEMES[(i + 1) % SDG.THEMES.length].id;
    return SDG.THEMES[0].id;
  }
  function openSpotdiff(themeId) {
    startSpotdiff(themeId || SDG.THEMES[0].id);
    show('sd');
  }
  function startSpotdiff(themeId) {
    var age = BG.Age.get();
    stage.sd = { themeId: themeId, s: SDG.newSession(themeId, age), msg: '' };
    renderSpotdiff();
  }
  function restartSpotdiff() {
    if (!stage.sd) return;
    startSpotdiff(stage.sd.themeId);
  }
  function renderSpotdiff() {
    var st = stage.sd;
    if (!st || !st.s) return;
    var s = st.s, sc = s.scene, out = SDG.svgs(s);
    agePill($('sd-age'));
    $('sd-title').textContent = sc.icon + ' ' + sc.name;
    var total = sc.diffs.length;
    $('sd-prog').textContent = '찾은 곳 ' + s.foundCount + '/' + total;
    $('sd-fill').style.width = (total ? Math.round(s.foundCount * 100 / total) : 0) + '%';
    $('sd-top').innerHTML = out.a;
    $('sd-bottom').innerHTML = out.b;
    var age = BG.Age.get();
    $('sd-tip').textContent = age === '5-6'
      ? '위 그림과 아래 그림에서 서로 다른 곳 ' + total + '곳을 찾아 콕 눌러요!'
      : (age === '7-8' ? '두 그림에서 다른 곳 ' + total + '곳을 모두 찾아봐요!' : '작은 변화까지 살펴서 다른 곳 ' + total + '곳을 찾아요!');
    $('sd-status').textContent = s.done ? '다 찾았어요! 참 잘했어요 🎉' : (st.msg || '');
  }
  function sdWrongAnim(side) {
    var id = side === 'b' ? 'sd-bottom-wrap' : 'sd-top-wrap';
    var w = $(id);
    if (!w) return;
    w.className = 'sdpic shake';
    setTimeout(function () { var x = $(id); if (x) x.className = 'sdpic'; }, 380);
  }
  function onSdTap(ev, side) {
    var st = stage.sd;
    if (!st || !st.s) return;
    var s = st.s;
    if (s.done) return;
    var el = ev && ev.target, idx = -1;
    if (el && el.getAttribute) {
      var v = el.getAttribute('data-sdi');
      if (v !== null && v !== undefined && v !== '') idx = parseInt(v, 10);
    }
    if (idx >= 0 && !isNaN(idx)) {
      var res = SDG.tap(s, idx);
      if (res.already) {
        st.msg = '이미 찾은 곳이에요 😊 다른 곳을 찾아봐요!';
        BG.Sound.tap();
      } else if (res.ok) {
        st.msg = res.done ? '다 찾았어요! 참 잘했어요 🎉' : '찾았어요! 남은 곳 ' + res.left + '곳';
        if (res.done) BG.Sound.win(); else BG.Sound.good();
        renderSpotdiff();
        if (res.done) { sdClearSheet(); return; }
        return;
      }
    } else {
      SDG.wrong(s);
      st.msg = '앗, 여긴 같아요! 다른 곳을 찾아봐요.';
      BG.Sound.bad();
      sdWrongAnim(side);
    }
    renderSpotdiff();
  }
  function hintSpotdiff() {
    var st = stage.sd;
    if (!st || !st.s) return;
    if (st.s.done) { BG.Sound.tap(); return; }
    var idx = SDG.hint(st.s);
    if (idx < 0) return;
    st.msg = '💡 양쪽 그림의 반짝이는 곳을 찾아서 누르면 돼요!';
    BG.Sound.tap();
    renderSpotdiff();
  }
  function sdClearSheet() {
    var st = stage.sd;
    if (!st || !st.s) return;
    var sc = st.s.scene;
    var nxt = nextSdTheme(st.themeId);
    sheet('<div class="big-star">⭐</div>' +
      '<h3>' + sc.icon + ' ' + sc.name + ' 그림을 다 찾았어요!</h3>' +
      '<p>' + (st.s.cleared ? '별을 하나 받았어요! ' : '') + '⭐ ' + BG.Progress.stars() + '개 모았어요</p>' +
      '<div class="row"><button id="ov-sd-next" class="main">다음 그림</button>' +
      '<button id="ov-sd-list">목록으로</button></div>');
    $('ov-sd-next').onclick = function () { closeSheet(); startSpotdiff(nxt); };
    $('ov-sd-list').onclick = function () { closeSheet(); renderMenu(); show('menu'); };
  }

  /* ---------------- 이벤트 연결 ---------------- */
  document.addEventListener('click', function (ev) {
    var el = ev.target;
    while (el && el !== document.body && !(el.getAttribute && el.getAttribute('data-nav'))) el = el.parentNode;
    if (!el || el === document.body) return;
    var nav = el.getAttribute('data-nav');
    if (nav === 'home') { memToken++; renderHome(); show('home'); }
    else if (nav === 'menu') { memToken++; renderMenu(); show('menu'); }
  });

  $('menu-rules-btn').onclick = rulesSheet;
  $('task-rules-btn').onclick = rulesSheet;
  $('play-rules-btn').onclick = rulesSheet;
  $('task-hint').onclick = hintTask;
  $('task-undo').onclick = function () { if (stage.task) { stage.task.s.undo(); renderTask(false); } };
  $('task-restart').onclick = function () { if (stage.task) { stage.task.s.reset(); renderTask(true); } };
  $('task-list').onclick = function () { renderMenu(); show('menu'); };
  $('play-hint').onclick = hintPlay;
  $('play-undo').onclick = undoPlay;
  $('play-restart').onclick = restartPlay;
  $('play-list').onclick = function () { stage.aiToken++; renderMenu(); show('menu'); };
  $('task-age').onclick = ageSheet;
  $('play-age').onclick = ageSheet;
  $('iq-age').onclick = ageSheet;
  $('mem-age').onclick = ageSheet;
  $('iq-hint').onclick = hintIq;
  $('iq-next').onclick = nextIq;
  $('iq-restart').onclick = function () { BG.Sound.tap(); restartIq(); };
  $('iq-list').onclick = function () { renderMenu(); show('menu'); };
  $('mem-hint').onclick = hintMem;
  $('mem-restart').onclick = function () { BG.Sound.tap(); restartMem(); };
  $('mem-list').onclick = function () { memToken++; renderMenu(); show('menu'); };
  /* 4차: 숨은 그림 찾기 · 틀린 그림 찾기 */
  $('hid-age').onclick = ageSheet;
  $('sd-age').onclick = ageSheet;
  $('hid-hint').onclick = hintHidden;
  $('hid-restart').onclick = function () { BG.Sound.tap(); restartHidden(); };
  $('hid-list').onclick = function () { renderMenu(); show('menu'); };
  $('hid-scene').onclick = onHiddenTap;
  $('sd-hint').onclick = hintSpotdiff;
  $('sd-restart').onclick = function () { BG.Sound.tap(); restartSpotdiff(); };
  $('sd-list').onclick = function () { renderMenu(); show('menu'); };
  $('sd-top').onclick = function (ev) { onSdTap(ev, 'a'); };
  $('sd-bottom').onclick = function (ev) { onSdTap(ev, 'b'); };
  $('overlay').addEventListener('click', function (ev) {
    if (ev.target === $('overlay')) closeSheet();
  });

  syncGoModeFromAge();
  renderHome();
  show('home');
})();
