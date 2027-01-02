/*!
  💣 한자 폭탄 게임 — 하늘에서 한자 떨어지기 (한자 놀이터 8급~5급 공용)
  -----------------------------------------------------------------------------
  · 급수 게임 페이지(game-h8/j7/h7/h62/h6/h52/h5.js) 안에 <script src="hanja-rain.js">로 붙어요.
  · 2027-01-02 개편: 따로 있던 '💣 폭탄 게임' 버튼을 없애고, 게임 방식의 '한자 보고 맞추기'·'뜻 보고 찾기'를
    누르면 곧바로 폭탄 게임이 열려요 (폭탄 ON일 때 · 기본 ON). '카드 뒤집기'·'획순 따라쓰기'는 그대로 일반 모드.
  · 2027-01-02 v33: 급수 게임(8급~5급)에 들어오자마자 폭탄 ON이고 지금 모드가 '한자 보고 맞추기' 또는 '뜻 보고 찾기'면
    폭탄 게임을 바로 열어요(입장할 때 한 번만 · '← 돌아가기'로 닫은 뒤에는 저절로 다시 열리지 않음).
    · 한자 보고 맞추기: 떨어지는 폭탄에 한자(家), 아래 2×2 답 버튼에 뜻·소리(집 가)
    · 뜻 보고 찾기: 떨어지는 폭탄에 뜻·소리(집 가), 아래 2×2 답 버튼에 큰 한자(家)
    · 퀴즈 화면과 폭탄 게임 상단에 '💣 폭탄 ON/OFF' + '🐢 12초 / 🐇 8초 / 🚀 5초' 콤팩트 바 (기기가 바뀌어도 유지 · h8_rain_enabled / h8_rain_speed)
  · 첫 시도에 틀리거나, 폭탄이 바닥에 떨어져 펑 터지면 그 한자를 바로 오답(틀린 것만)으로 저장해요.
  · 외부 파일·라이브러리 없이 이 파일 하나로 동작해요(소리는 Web Audio로 직접 만들어요).
*/
(function () {
  'use strict';
  if (window.__HANJA_RAIN_LOADED__) return;
  window.__HANJA_RAIN_LOADED__ = true;

  var doc = document;
  var SPEEDS = [12000, 8000, 5000];
  var SPEED_SEC = { 12000: '12', 8000: '8', 5000: '5' };
  var SPEED_LABEL = { 12000: '🐢 느리게 12초', 8000: '🐇 보통 8초', 5000: '🚀 빠르게 5초' };

  /* ---------- 게임 페이지의 전역 값 안전하게 읽기 ---------- */
  function safe(fn, dflt) {
    try { var v = fn(); return (v === undefined || v === null) ? dflt : v; } catch (e) { return dflt; }
  }
  function readScope() { return safe(function () { return typeof scope === 'string' ? scope : ''; }, ''); }
  function readMode() { return safe(function () { return typeof mode === 'string' ? mode : ''; }, ''); }
  function readGrade() { return safe(function () { return Array.isArray(GRADE_DECK) ? GRADE_DECK : []; }, []); }
  function readAllPool() {
    try { if (typeof ALL_CUR !== 'undefined' && Array.isArray(ALL_CUR) && ALL_CUR.length) return ALL_CUR; } catch (e) {}
    try { if (typeof ALL_500 !== 'undefined' && Array.isArray(ALL_500) && ALL_500.length) return ALL_500; } catch (e) {}
    try { if (typeof ALL_400 !== 'undefined' && Array.isArray(ALL_400) && ALL_400.length) return ALL_400; } catch (e) {}
    try { if (typeof ALL_300 !== 'undefined' && Array.isArray(ALL_300) && ALL_300.length) return ALL_300; } catch (e) {}
    try { if (typeof ALL_225 !== 'undefined' && Array.isArray(ALL_225) && ALL_225.length) return ALL_225; } catch (e) {}
    try { if (typeof ALL_150 !== 'undefined' && Array.isArray(ALL_150) && ALL_150.length) return ALL_150; } catch (e) {}
    try { if (typeof ALL_100 !== 'undefined' && Array.isArray(ALL_100) && ALL_100.length) return ALL_100; } catch (e) {}
    return null;
  }
  function readLs() { return safe(function () { return ls; }, null); }
  function readShuffle(arr) {
    var out = safe(function () { return shuffle(arr); }, null);
    if (out) return out;
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = copy[i]; copy[i] = copy[j]; copy[j] = t; }
    return copy;
  }
  function soundOnSafe() { return safe(function () { return soundOn(); }, true) !== false; }
  function refreshStatsSafe() { safe(function () { refreshStats(); return 1; }, 0); }

  /* ---------- 급수별 저장 키 앞글이 (h8_ · hj7_ · h7_ · h62_ · h6_ · h52_ · h5_) ---------- */
  function detectPrefix() {
    var map = { h8: 'h8_', j7: 'hj7_', h7: 'h7_', h62: 'h62_', h6: 'h6_', h52: 'h52_', h5: 'h5_' };
    var p = window.HUB_GAME_PRESET;
    if (!p) { try { p = (window.parent && window.parent !== window) ? window.parent.HUB_GAME_PRESET : null; } catch (e) { p = null; } }
    if (p && map[p.key]) return map[p.key];
    var l = readLs();
    var cands = ['hj7_', 'h8_', 'h7_', 'h62_', 'h6_', 'h52_', 'h5_'];
    if (l) {
      try {
        var keys = [], i;
        for (i = 0; i < l.length; i++) { var k = l.key(i); if (k) keys.push(k); }
        for (var c = 0; c < cands.length; c++) {
          for (i = 0; i < keys.length; i++) if (keys[i].indexOf(cands[c]) === 0) return cands[c];
        }
      } catch (e) {}
    }
    var t = String(doc.title || '');
    if (t.indexOf('준7급') === 0) return 'hj7_';
    if (t.indexOf('8급') === 0) return 'h8_';
    if (t.indexOf('6급Ⅱ') === 0) return 'h62_';
    if (t.indexOf('6급') === 0) return 'h6_';
    if (t.indexOf('5급Ⅱ') === 0) return 'h52_';
    if (t.indexOf('5급') === 0) return 'h5_';
    if (t.indexOf('7급') === 0) return 'h7_';
    return 'hj7_';
  }
  var PFX = detectPrefix();
  var SPEED_KEY = PFX + 'rain_speed';      /* '12' · '8' · '5' (초) — 예전 '12000' 꼴도 그대로 읽어요 */
  var ENABLED_KEY = PFX + 'rain_enabled';   /* '1'(기본 ON) · '0'(OFF) — 글자 보기·뜻 보기를 누르면 바로 폭탄? */

  /* ---------- 스타일 ---------- */
  var CSS = [
    /* 퀴즈 화면 폭탄 설정 바 — 모드 버튼 바로 아래 한 줄: 💣 폭탄 ON/OFF + 🐢 12초 · 🐇 8초 · 🚀 5초 */
    ".hr-qbar{display:flex;align-items:center;gap:5px;flex-wrap:wrap;background:rgba(0,0,0,.16);border:1.5px solid rgba(255,251,240,.16);border-radius:14px;padding:5px 6px;min-width:0;}",
    ".hr-qbar.hr-qbar-hide{display:none!important;}",
    ".hr-toggle{flex:0 0 auto;min-height:34px;padding:0 11px;border-radius:999px;border:2px solid #FFD54F;background:#FFD54F;color:#2A1E00;font-family:'Jua','Pretendard',sans-serif;font-size:14px;line-height:1;cursor:pointer;white-space:nowrap;box-shadow:0 2px 0 #C58A16;}",
    ".hr-toggle.off{background:transparent;border-color:rgba(255,251,240,.36);color:#FFFBF0;box-shadow:none;}",
    ".hr-toggle:active{transform:translateY(2px);}",
    ".hr-qbar .hr-qchip{flex:0 0 auto;min-height:32px;padding:0 9px;border-radius:999px;border:1.5px solid rgba(255,251,240,.3);background:transparent;color:#FFFBF0;font-family:'Jua','Pretendard',sans-serif;font-size:13px;line-height:1;cursor:pointer;white-space:nowrap;}",
    ".hr-qbar .hr-qchip.active{background:#FFD54F;border-color:#FFF3C4;color:#2A1E00;box-shadow:0 2px 0 #C58A16;}",
    ".hr-qbar.hr-qbar-off .hr-qchip{opacity:.5;}",
    ".hr-toggle.hr-toggle-overlay{height:30px;min-height:30px;padding:0 9px;font-size:12.5px;border-width:1.5px;}",
    /* 전체 덮개 */
    "html.hr-lock,body.hr-lock{overflow:hidden!important;}",
    ".hr-overlay{position:fixed;inset:0;z-index:9990;display:flex;flex-direction:column;background:#0C1236;color:#FFFBF0;font-family:'Pretendard','Jua',-apple-system,BlinkMacSystemFont,sans-serif;overflow:hidden;touch-action:manipulation;-webkit-tap-highlight-color:transparent;overscroll-behavior:contain;}",
    ".hr-overlay[hidden]{display:none;}",
    ".hr-overlay *{box-sizing:border-box;}",
    /* 상단 바 */
    ".hr-top{flex:0 0 auto;display:flex;flex-direction:column;gap:5px;padding:calc(6px + env(safe-area-inset-top)) 10px 6px;background:linear-gradient(180deg,#0A0F2C 0%,#141B44 100%);border-bottom:1px solid rgba(255,255,255,.08);}",
    ".hr-row{display:flex;align-items:center;gap:6px;min-width:0;}",
    ".hr-back{flex:0 0 auto;min-height:38px;padding:0 11px;border-radius:999px;border:2px solid rgba(255,251,240,.55);background:rgba(255,251,240,.1);color:#FFFBF0;font-family:'Jua','Pretendard',sans-serif;font-size:14.5px;line-height:1;cursor:pointer;white-space:nowrap;}",
    ".hr-back:active{transform:scale(.96);}",
    ".hr-hearts{display:flex;align-items:center;gap:1px;font-size:18px;line-height:1;flex:0 0 auto;}",
    ".hr-hearts span{display:inline-block;transition:transform .2s,filter .2s;}",
    ".hr-hearts span.lost{transform:scale(.84);filter:grayscale(1) brightness(.5);}",
    ".hr-pill{display:inline-flex;align-items:center;gap:3px;height:30px;padding:0 8px;border-radius:999px;background:rgba(255,251,240,.12);border:1.5px solid rgba(255,251,240,.2);color:#FFF7D6;font-family:'Jua','Pretendard',sans-serif;font-size:14.5px;line-height:1;white-space:nowrap;flex:0 0 auto;}",
    ".hr-pill b{font-weight:400;}",
    ".hr-pill.hr-combo.on{background:linear-gradient(180deg,#FF7A45,#E23B2E);border-color:#FFD08A;color:#FFF;}",
    ".hr-sound{margin-left:auto;flex:0 0 auto;width:36px;height:36px;padding:0;border-radius:999px;border:2px solid rgba(255,251,240,.25);background:rgba(255,251,240,.1);color:#FFFBF0;font-size:16px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;}",
    ".hr-row2{gap:5px;flex-wrap:wrap;row-gap:5px;}",
    ".hr-progress{flex:0 0 auto;min-width:42px;font-family:'Jua','Pretendard',sans-serif;font-size:12.5px;line-height:1;color:#BFD0FF;white-space:nowrap;}",
    ".hr-speeds{display:flex;align-items:center;gap:4px;margin-left:auto;min-width:0;}",
    ".hr-speed{flex:0 0 auto;height:28px;padding:0 8px;border-radius:999px;border:1.5px solid rgba(255,251,240,.22);background:rgba(255,251,240,.07);color:#D7E0FA;font-family:'Jua','Pretendard',sans-serif;font-size:12.5px;line-height:1;white-space:nowrap;cursor:pointer;}",
    ".hr-speed.active{background:#FFD54F;border-color:#FFF3C4;color:#3A2600;box-shadow:0 2px 0 #B07E00;}",
    /* 하늘 */
    ".hr-sky{position:relative;flex:1 1 auto;min-height:0;overflow:hidden;background:radial-gradient(120% 80% at 82% 0%,rgba(255,170,120,.34) 0%,rgba(255,170,120,0) 55%),linear-gradient(180deg,#070B28 0%,#151C58 34%,#34308A 58%,#6E459B 80%,#C96E86 96%,#E8947A 100%);}",
    ".hr-stars,.hr-clouds{position:absolute;inset:0;pointer-events:none;overflow:hidden;}",
    ".hr-star{position:absolute;border-radius:50%;background:#FFF;box-shadow:0 0 4px rgba(255,255,255,.85);opacity:.4;animation:hrTwinkle 2s ease-in-out infinite alternate;}",
    "@keyframes hrTwinkle{from{opacity:.16;}to{opacity:.95;}}",
    ".hr-cloud{position:absolute;border-radius:999px;background:radial-gradient(ellipse at 42% 40%,rgba(255,255,255,.17),rgba(255,255,255,.03) 72%);filter:blur(4px);animation:hrDrift 40s ease-in-out infinite alternate;}",
    "@keyframes hrDrift{from{transform:translateX(-26px);}to{transform:translateX(26px);}}",
    /* 바닥 */
    ".hr-ground{position:absolute;left:0;right:0;bottom:0;height:26px;z-index:6;display:flex;align-items:flex-end;justify-content:space-around;padding:0 6px;pointer-events:none;background:linear-gradient(180deg,#58B366 0%,#2F8448 38%,#1C5833 100%);box-shadow:inset 0 2px 0 rgba(255,255,255,.22),0 -3px 10px rgba(0,0,0,.25);}",
    ".hr-ground i{display:block;width:15%;max-width:50px;height:13px;border-radius:7px 7px 0 0;background:linear-gradient(180deg,#6FC77B,#3E9255);box-shadow:inset 0 2px 0 rgba(255,255,255,.22);}",
    ".hr-ground i:nth-child(even){height:9px;background:linear-gradient(180deg,#4FA862,#2C7A45);}",
    /* 떨어지는 폭탄 */
    ".hr-bomb{position:absolute;left:50%;top:0;width:118px;margin-left:-59px;z-index:5;will-change:transform;pointer-events:none;}",
    ".hr-bomb[hidden]{display:none;}",
    ".hr-bomb-cap{position:relative;width:34px;height:24px;margin:0 auto -4px;}",
    ".hr-fuse{position:absolute;left:14px;bottom:0;width:5px;height:20px;border-radius:4px;background:#C89B5A;transform:rotate(14deg);transform-origin:bottom center;box-shadow:inset -1px 0 0 rgba(0,0,0,.22);}",
    ".hr-spark{position:absolute;left:6px;bottom:-2px;width:20px;height:20px;border-radius:50%;background:radial-gradient(circle,#FFFDE7 0%,#FFE082 30%,#FFA726 58%,rgba(255,87,34,0) 72%);box-shadow:0 0 10px 5px rgba(255,183,77,.82);animation:hrSpark .28s ease-in-out infinite alternate;}",
    "@keyframes hrSpark{from{transform:scale(.82) rotate(0deg);opacity:.85;}to{transform:scale(1.18) rotate(30deg);opacity:1;}}",
    ".hr-bomb-body{position:relative;width:116px;height:116px;margin:0 auto;border-radius:50%;background:radial-gradient(circle at 34% 28%,#8088B4 0%,#3B4068 30%,#1D2042 62%,#0A0B1A 100%);box-shadow:inset -8px -10px 16px rgba(0,0,0,.5),inset 4px 5px 8px rgba(255,255,255,.14),0 10px 22px rgba(0,0,0,.42);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:9px;overflow:hidden;}",
    ".hr-bomb-body::before{content:'';position:absolute;left:18px;top:12px;width:26px;height:14px;border-radius:50%;background:rgba(255,255,255,.22);transform:rotate(-28deg);filter:blur(1px);}",
    ".hr-glyph{position:relative;width:70px;height:70px;flex:0 0 auto;border-radius:17px;background:linear-gradient(180deg,#FFFEFA 0%,#FFF1CE 100%);color:#151A2B;font-family:'Noto Serif KR','Nanum Myeongjo','Batang',Georgia,serif;font-weight:900;font-size:48px;line-height:70px;text-align:center;box-shadow:inset 0 -3px 0 #DFD2B8,0 3px 8px rgba(0,0,0,.35);}",
    ".hr-glyph.hr-glyph-ko{font-family:'Jua','Pretendard',sans-serif;font-weight:400;font-size:23px;line-height:1.08;padding:4px 3px;white-space:normal;word-break:keep-all;display:flex;align-items:center;justify-content:center;letter-spacing:-.02em;}",
    ".hr-face{position:relative;display:flex;align-items:center;justify-content:center;gap:15px;height:14px;margin-top:5px;}",
    ".hr-face i{display:block;width:6px;height:7px;border-radius:50%;background:#FFF4C2;box-shadow:0 0 6px rgba(255,244,194,.75);}",
    ".hr-face u{display:block;width:15px;height:7px;margin-top:-4px;border:2.5px solid #FFF4C2;border-top:none;border-radius:0 0 16px 16px;text-decoration:none;}",
    ".hr-bomb.hot .hr-bomb-body{box-shadow:inset -8px -10px 16px rgba(0,0,0,.42),0 0 0 4px rgba(255,82,82,.6),0 0 30px 12px rgba(255,72,72,.55);animation:hrHot .42s ease-in-out infinite alternate;}",
    ".hr-bomb.hot .hr-glyph{background:linear-gradient(180deg,#FFF4E6 0%,#FFD7B0 100%);}",
    ".hr-bomb.hot .hr-spark{box-shadow:0 0 16px 8px rgba(255,110,64,.92);}",
    "@keyframes hrHot{from{filter:brightness(1);}to{filter:brightness(1.22) saturate(1.25);}}",
    /* 힌트 */
    ".hr-hint-btn{position:absolute;right:8px;top:8px;z-index:8;height:34px;padding:0 11px;border-radius:999px;border:2px solid rgba(255,236,179,.7);background:rgba(14,18,50,.74);color:#FFE9A8;font-family:'Jua','Pretendard',sans-serif;font-size:13.5px;line-height:1;cursor:pointer;}",
    ".hr-hint-btn[hidden]{display:none;}",
    ".hr-hintbox{position:absolute;left:10px;right:10px;z-index:9;padding:9px 11px;border-radius:16px;background:rgba(10,14,40,.94);border:2px solid #FFD54F;color:#FFF7DA;font-size:14px;line-height:1.45;box-shadow:0 8px 20px rgba(0,0,0,.42);text-align:left;}",
    ".hr-hintbox[hidden]{display:none;}",
    ".hr-hb-glyph{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9px;background:#FFF6DC;color:#161B2C;font-family:'Noto Serif KR','Batang',serif;font-weight:900;font-size:21px;margin-right:6px;vertical-align:middle;}",
    ".hr-hb-ex{display:block;margin-top:3px;font-size:12.5px;color:#FFE082;font-weight:700;}",
    /* 효과 레이어 */
    ".hr-fx{position:absolute;inset:0;z-index:7;pointer-events:none;overflow:hidden;}",
    ".hr-particle{position:absolute;pointer-events:none;line-height:1;will-change:transform,opacity;}",
    ".hr-callout{position:absolute;z-index:10;left:50%;top:50%;transform:translate(-50%,-50%);font-family:'Jua','Pretendard',sans-serif;font-size:29px;line-height:1.1;color:#FFF9C4;text-shadow:0 3px 0 rgba(120,40,0,.85),0 0 14px rgba(255,200,80,.8);white-space:nowrap;pointer-events:none;opacity:0;}",
    /* 정답 배너 */
    ".hr-reveal{position:absolute;left:10px;right:10px;top:8px;z-index:12;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:8px 12px;border-radius:16px;background:rgba(8,12,38,.92);border:2.5px solid #FFD54F;color:#FFF7DA;font-family:'Jua','Pretendard',sans-serif;box-shadow:0 8px 22px rgba(0,0,0,.45);text-align:center;pointer-events:none;animation:hrRevealIn .32s cubic-bezier(.2,1.5,.4,1) both;}",
    ".hr-reveal[hidden]{display:none;}",
    ".hr-reveal.boom{background:rgba(46,12,4,.93);border-color:#FFC107;box-shadow:0 0 0 4px rgba(255,138,60,.35),0 8px 22px rgba(0,0,0,.5);}",
    ".hr-reveal.wrong{border-color:#FFAB91;}",
    ".hr-rv-line{display:flex;align-items:center;justify-content:center;gap:8px;}",
    ".hr-rv-h{display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:12px;background:#FFFBF0;color:#151A2B;font-family:'Noto Serif KR','Batang',serif;font-weight:900;font-size:32px;line-height:1;flex:0 0 auto;}",
    ".hr-rv-main{font-family:'Jua','Pretendard',sans-serif;font-size:25px;line-height:1.15;color:#FFE69A;white-space:nowrap;}",
    ".hr-reveal small{font-family:'Pretendard',sans-serif;font-size:12.5px;font-weight:700;color:#FFCC80;line-height:1.3;}",
    "@keyframes hrRevealIn{0%{transform:translateY(-14px) scale(.8);opacity:0;}100%{transform:translateY(0) scale(1);opacity:1;}}",
    /* 펑 터짐 */
    ".hr-boom{position:absolute;left:0;top:0;z-index:11;width:0;height:0;pointer-events:none;}",
    ".hr-boom[hidden]{display:none;}",
    ".hr-flash{position:absolute;left:-120px;top:-120px;width:240px;height:240px;border-radius:50%;background:radial-gradient(circle,#FFFFFF 0%,#FFF59D 22%,#FFB300 44%,rgba(255,87,34,.88) 62%,rgba(255,87,34,0) 74%);}",
    ".hr-ring{position:absolute;left:-60px;top:-60px;width:120px;height:120px;border-radius:50%;border:8px solid #FFC107;box-shadow:0 0 24px 6px rgba(255,120,40,.75),inset 0 0 18px rgba(255,200,80,.6);}",
    ".hr-ring.r2{border-color:#FF7043;}",
    ".hr-ring.r3{border-color:#FFE082;border-width:5px;}",
    ".hr-boomtxt{position:absolute;left:0;top:0;transform:translate(-50%,-50%);font-family:'Jua','Impact','Pretendard',sans-serif;font-size:76px;font-weight:900;line-height:1;color:#FFEB3B;-webkit-text-stroke:5px #8E1B00;paint-order:stroke fill;text-shadow:0 8px 0 rgba(60,10,0,.55);white-space:nowrap;letter-spacing:-2px;}",
    ".hr-smoke{position:absolute;left:0;top:0;border-radius:50%;background:radial-gradient(circle at 40% 35%,rgba(215,215,230,.95),rgba(125,125,155,.6) 60%,rgba(90,90,120,0) 72%);}",
    ".hr-shake .hr-sky{animation:hrShake .48s cubic-bezier(.36,.07,.19,.97);}",
    "@keyframes hrShake{10%,90%{transform:translate(-3px,1px);}20%,80%{transform:translate(5px,-2px);}30%,50%,70%{transform:translate(-7px,2px);}40%,60%{transform:translate(7px,-2px);}}",
    /* 답 버튼 2×2 */
    ".hr-pad{flex:0 0 auto;display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px 12px calc(12px + env(safe-area-inset-bottom));background:linear-gradient(180deg,#151C44 0%,#0A0E2A 100%);border-top:1px solid rgba(255,255,255,.08);}",
    ".hr-choice{min-height:68px;padding:6px 8px;border-radius:18px;border:2px solid #FFFFFF;background:var(--tile,#FFFBF0);color:var(--ink,#1C2330);font-family:'Jua','Pretendard',sans-serif;font-size:26px;line-height:1.1;letter-spacing:.01em;box-shadow:0 6px 0 var(--tile-edge,#DFD2B8);cursor:pointer;touch-action:manipulation;display:flex;align-items:center;justify-content:center;transition:background .15s,color .15s,border-color .15s;user-select:none;-webkit-user-select:none;}",
    ".hr-choice:active{transform:translateY(3px);box-shadow:0 3px 0 var(--tile-edge,#DFD2B8);}",
    ".hr-choice:disabled{cursor:default;}",
    ".hr-choice.hr-dim{opacity:.42;}",
    ".hr-choice.hr-hanja .hr-choice-txt{font-family:'Noto Serif KR','Nanum Myeongjo','Batang',serif;font-weight:900;font-size:40px;line-height:1;}",
    ".hr-choice.hr-wrong{background:#E53935;color:#FFFFFF;border-color:#FFCDD2;box-shadow:0 5px 0 #8E1B1B;animation:hrWrongShake .32s;}",
    ".hr-choice.hr-correct{background:#1FB45A;color:#FFFFFF;border-color:#EAFFEF;box-shadow:0 0 0 5px rgba(110,255,170,.55),0 6px 0 #0F7A3E;animation:hrCorrectPop .45s ease-out,hrCorrectRing .8s ease-in-out .45s infinite alternate;}",
    "@keyframes hrWrongShake{0%,100%{transform:translateX(0);}20%{transform:translateX(-7px);}40%{transform:translateX(7px);}60%{transform:translateX(-5px);}80%{transform:translateX(4px);}}",
    "@keyframes hrCorrectPop{0%{transform:scale(1);}35%{transform:scale(1.1);}65%{transform:scale(.97);}100%{transform:scale(1);}}",
    "@keyframes hrCorrectRing{from{box-shadow:0 0 0 4px rgba(110,255,170,.4),0 6px 0 #0F7A3E;}to{box-shadow:0 0 0 9px rgba(110,255,170,.15),0 6px 0 #0F7A3E;}}",
    /* 결과 화면 */
    ".hr-summary{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:18px 16px calc(18px + env(safe-area-inset-bottom));background:radial-gradient(120% 80% at 50% 0%,rgba(255,190,120,.25),transparent 55%),linear-gradient(180deg,#0B1133 0%,#1D2468 55%,#4A2F7D 100%);overflow-y:auto;text-align:center;}",
    ".hr-summary[hidden]{display:none;}",
    ".hr-sum-emoji{font-size:54px;line-height:1;animation:hrTrophy 1.2s ease-in-out infinite;}",
    "@keyframes hrTrophy{0%,100%{transform:translateY(0) rotate(-3deg);}50%{transform:translateY(-6px) rotate(3deg);}}",
    ".hr-sum-title{margin:0;font-family:'Jua','Pretendard',sans-serif;font-size:29px;line-height:1.15;color:#FFE082;text-shadow:0 3px 0 rgba(0,0,0,.35);word-break:keep-all;}",
    ".hr-sum-stats{display:flex;gap:7px;flex-wrap:wrap;justify-content:center;}",
    ".hr-sum-pill{display:inline-flex;align-items:center;gap:4px;padding:6px 12px;border-radius:999px;background:rgba(255,251,240,.12);border:1.5px solid rgba(255,251,240,.24);font-family:'Jua','Pretendard',sans-serif;font-size:16px;line-height:1;color:#FFF7D6;}",
    ".hr-sum-label{font-size:13px;font-weight:700;color:#C9D4FF;margin:2px 0 0;}",
    ".hr-sum-missed{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:340px;max-height:26vh;overflow-y:auto;padding:2px;}",
    ".hr-sum-missed.empty{font-family:'Jua','Pretendard',sans-serif;font-size:16px;color:#B9F6CA;display:block;padding:6px 0;}",
    ".hr-miss-pill{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:999px;background:#FFF9E6;color:#1C2330;font-family:'Jua','Pretendard',sans-serif;font-size:15px;line-height:1.1;border:2px solid #FFB4A8;}",
    ".hr-miss-pill b{font-family:'Noto Serif KR','Batang',serif;font-weight:900;font-size:19px;}",
    ".hr-sum-btns{display:flex;flex-direction:column;gap:8px;width:100%;max-width:320px;margin-top:6px;}",
    ".hr-btn{min-height:50px;padding:8px 12px;border-radius:16px;border:none;font-family:'Jua','Pretendard',sans-serif;font-size:18.5px;line-height:1.15;cursor:pointer;}",
    ".hr-btn.primary{background:linear-gradient(180deg,#FF9642,#F2482C);color:#FFFBF0;box-shadow:0 5px 0 #A3220F;}",
    ".hr-btn.wrongonly{background:#FFF9E6;color:#8E1B00;border:2px solid #FFB4A8;box-shadow:0 5px 0 #E0A79D;}",
    ".hr-btn.ghost{background:rgba(255,251,240,.12);color:#FFFBF0;border:2px solid rgba(255,251,240,.4);}",
    ".hr-btn:active{transform:translateY(3px);}",
    ".hr-btn[hidden]{display:none;}",
    /* 2027-01-02: 가로(landscape) — 한 화면에 다 담기: 위 상단 바 한 줄 + 아래는 왼쪽 하늘(55% 전높이) | 오른쪽 2×2 답 버튼(45% 가운데 정렬) */
    "@media (orientation:landscape) and (min-width:600px){",
    "  .hr-overlay{display:grid;grid-template-columns:minmax(0,55fr) minmax(0,45fr);grid-template-rows:auto minmax(0,1fr);grid-template-areas:'top top' 'sky pad';overflow:hidden;}",
    "  .hr-top{grid-area:top;flex-direction:row;align-items:center;gap:4px;padding:calc(4px + env(safe-area-inset-top)) 8px 4px;flex-wrap:nowrap;overflow:hidden;}",
    "  .hr-top .hr-row{display:contents;}",
    "  .hr-speeds{margin-left:0;gap:3px;flex-wrap:nowrap;}",
    "  .hr-back{min-height:30px;font-size:13px;padding:0 9px;}",
    "  .hr-hearts{font-size:15px;}",
    "  .hr-pill{height:24px;font-size:12px;padding:0 7px;}",
    "  .hr-sound{width:30px;height:30px;font-size:14px;}",
    "  .hr-progress{font-size:11.5px;min-width:34px;}",
    "  .hr-speed{height:24px;font-size:11.5px;padding:0 6px;border-width:1px;}",
    "  .hr-toggle.hr-toggle-overlay{height:24px;min-height:24px;font-size:11.5px;padding:0 7px;}",
    "  .hr-sky{grid-area:sky;min-height:0;height:auto;}",
    "  .hr-pad{grid-area:pad;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-content:center;gap:clamp(8px,1.8dvh,16px);min-height:0;padding:8px calc(12px + env(safe-area-inset-right)) calc(8px + env(safe-area-inset-bottom)) 10px;border-top:none;border-left:1px solid rgba(255,255,255,.08);}",
    "  .hr-choice{min-height:clamp(64px,20dvh,150px);font-size:clamp(21px,5.4dvh,40px);border-radius:20px;padding:6px 8px;}",
    "  .hr-choice.hr-hanja .hr-choice-txt{font-size:clamp(30px,8.5dvh,58px);}",
    "  .hr-bomb{width:clamp(80px,17dvh,128px);margin-left:calc(clamp(80px,17dvh,128px) / -2);}",
    "  .hr-bomb-body{width:100%;height:auto;aspect-ratio:1/1;padding-top:9%;}",
    "  .hr-glyph{width:60%;height:auto;aspect-ratio:1/1;font-size:clamp(30px,8.2dvh,54px);line-height:1;display:flex;align-items:center;justify-content:center;}",
    "  .hr-glyph.hr-glyph-ko{font-size:clamp(15px,3.6dvh,25px);line-height:1.08;padding:4px 3px;}",
    "  .hr-boomtxt{font-size:clamp(44px,11dvh,84px);}",
    "  .hr-summary{gap:6px;padding:10px 14px calc(10px + env(safe-area-inset-bottom));}",
    "  .hr-sum-emoji{font-size:clamp(32px,7dvh,54px);}",
    "  .hr-sum-title{font-size:clamp(22px,4.6dvh,30px);}",
    "  .hr-sum-btns{flex-direction:row;flex-wrap:wrap;justify-content:center;max-width:560px;margin-top:2px;}",
    "  .hr-sum-btns .hr-btn{flex:1 1 180px;min-height:44px;font-size:16px;}",
    "  .hr-sum-missed{max-height:22dvh;}",
    "}",
    "@media (orientation:landscape) and (min-width:600px) and (max-height:480px){",
    "  .hr-bomb-cap{transform:scale(.82);transform-origin:bottom center;margin-bottom:-6px;}",
    "  .hr-choice{min-height:clamp(56px,21dvh,96px);}",
    "}"
  ].join("\n");

  function injectStyle() {
    if (doc.getElementById('hr-style')) return;
    var st = doc.createElement('style');
    st.id = 'hr-style';
    st.textContent = CSS;
    (doc.head || doc.documentElement).appendChild(st);
  }

  /* ---------- 화면 뼈대 만들기 ---------- */
  var overlay, skyEl, starsEl, cloudsEl, groundEl, bombEl, fuseEl, sparkEl, glyphEl, fxEl, boomEl, revealEl, calloutEl;
  var hintBtn, hintBox, padEl, heartsEl, scoreEl, comboEl, comboPill, progEl, soundEl, speedWrapEl, overlayToggleEl;
  var summaryEl, sumEmojiEl, sumTitleEl, sumStatsEl, sumLabelEl, sumMissedEl, sumAgainBtn, sumWrongBtn, sumBackBtn;

  function buildOverlay() {
    overlay = doc.createElement('div');
    overlay.id = 'hrOverlay';
    overlay.className = 'hr-overlay';
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', '한자 폭탄 게임');
    overlay.innerHTML = [
      '<div class="hr-top">',
      '  <div class="hr-row hr-row1">',
      '    <button type="button" class="hr-back" id="hrBack">← 돌아가기</button>',
      '    <div class="hr-hearts" id="hrHearts" aria-label="남은 하트"></div>',
      '    <div class="hr-pill hr-score" aria-label="맞힌 개수">⭐ <b id="hrScore">0</b></div>',
      '    <div class="hr-pill hr-combo" id="hrComboPill" aria-label="연속으로 맞힌 개수">🔥 <b id="hrCombo">0</b></div>',
      '    <button type="button" class="hr-sound" id="hrSound" aria-label="소리 켜기 끄기">🔊</button>',
      '  </div>',
      '  <div class="hr-row hr-row2">',
      '    <span class="hr-progress" id="hrProgress">1 / 10</span>',
      '    <button type="button" class="hr-toggle hr-toggle-overlay" id="hrOverlayToggle" aria-pressed="true">💣 폭탄 ON</button>',
      '    <div class="hr-speeds" id="hrSpeeds" role="group" aria-label="떨어지는 속도">',
      '      <button type="button" class="hr-speed" data-ms="12000" aria-label="느리게 12초">🐢 12초</button>',
      '      <button type="button" class="hr-speed" data-ms="8000" aria-label="보통 8초">🐇 8초</button>',
      '      <button type="button" class="hr-speed" data-ms="5000" aria-label="빠르게 5초">🚀 5초</button>',
      '    </div>',
      '  </div>',
      '</div>',
      '<div class="hr-sky" id="hrSky">',
      '  <div class="hr-stars" id="hrStars" aria-hidden="true"></div>',
      '  <div class="hr-clouds" id="hrClouds" aria-hidden="true"></div>',
      '  <button type="button" class="hr-hint-btn" id="hrHintBtn" hidden>💡 힌트</button>',
      '  <div class="hr-hintbox" id="hrHintBox" hidden></div>',
      '  <div class="hr-fx" id="hrFx" aria-hidden="true"></div>',
      '  <div class="hr-bomb" id="hrBomb" hidden aria-hidden="true">',
      '    <div class="hr-bomb-cap"><div class="hr-fuse" id="hrFuse"></div><div class="hr-spark" id="hrSpark"></div></div>',
      '    <div class="hr-bomb-body">',
      '      <div class="hr-glyph" id="hrGlyph">家</div>',
      '      <div class="hr-face"><i></i><u></u><i></i></div>',
      '    </div>',
      '  </div>',
      '  <div class="hr-callout" id="hrCallout" aria-hidden="true"></div>',
      '  <div class="hr-boom" id="hrBoom" hidden aria-hidden="true"></div>',
      '  <div class="hr-reveal" id="hrReveal" hidden role="status" aria-live="polite"></div>',
      '  <div class="hr-ground" id="hrGround" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>',
      '</div>',
      '<div class="hr-pad" id="hrPad"></div>',
      '<div class="hr-summary" id="hrSummary" hidden>',
      '  <div class="hr-sum-emoji" id="hrSumEmoji">🏆</div>',
      '  <h2 class="hr-sum-title" id="hrSumTitle">다 막았어요!</h2>',
      '  <div class="hr-sum-stats" id="hrSumStats"></div>',
      '  <p class="hr-sum-label" id="hrSumLabel">틀린 한자</p>',
      '  <div class="hr-sum-missed" id="hrSumMissed"></div>',
      '  <div class="hr-sum-btns">',
      '    <button type="button" class="hr-btn primary" id="hrSumAgain">🔄 다시 도전</button>',
      '    <button type="button" class="hr-btn wrongonly" id="hrSumWrong" hidden>❌ 틀린 것만 폭탄 게임</button>',
      '    <button type="button" class="hr-btn ghost" id="hrSumBack">← 퀴즈로 돌아가기</button>',
      '  </div>',
      '</div>'
    ].join('\n');
    doc.body.appendChild(overlay);

    skyEl = doc.getElementById('hrSky');
    starsEl = doc.getElementById('hrStars');
    cloudsEl = doc.getElementById('hrClouds');
    groundEl = doc.getElementById('hrGround');
    bombEl = doc.getElementById('hrBomb');
    fuseEl = doc.getElementById('hrFuse');
    sparkEl = doc.getElementById('hrSpark');
    glyphEl = doc.getElementById('hrGlyph');
    fxEl = doc.getElementById('hrFx');
    boomEl = doc.getElementById('hrBoom');
    revealEl = doc.getElementById('hrReveal');
    calloutEl = doc.getElementById('hrCallout');
    hintBtn = doc.getElementById('hrHintBtn');
    hintBox = doc.getElementById('hrHintBox');
    padEl = doc.getElementById('hrPad');
    heartsEl = doc.getElementById('hrHearts');
    scoreEl = doc.getElementById('hrScore');
    comboEl = doc.getElementById('hrCombo');
    comboPill = doc.getElementById('hrComboPill');
    progEl = doc.getElementById('hrProgress');
    soundEl = doc.getElementById('hrSound');
    speedWrapEl = doc.getElementById('hrSpeeds');
    overlayToggleEl = doc.getElementById('hrOverlayToggle');
    summaryEl = doc.getElementById('hrSummary');
    sumEmojiEl = doc.getElementById('hrSumEmoji');
    sumTitleEl = doc.getElementById('hrSumTitle');
    sumStatsEl = doc.getElementById('hrSumStats');
    sumLabelEl = doc.getElementById('hrSumLabel');
    sumMissedEl = doc.getElementById('hrSumMissed');
    sumAgainBtn = doc.getElementById('hrSumAgain');
    sumWrongBtn = doc.getElementById('hrSumWrong');
    sumBackBtn = doc.getElementById('hrSumBack');

    doc.getElementById('hrBack').addEventListener('click', function () { closeRain(); });
    sumBackBtn.addEventListener('click', function () { closeRain(); });
    sumAgainBtn.addEventListener('click', function () { restartRound(); });
    sumWrongBtn.addEventListener('click', function () { retryWrongOnly(); });
    soundEl.addEventListener('click', function () { toggleSound(); });
    overlayToggleEl.addEventListener('click', function () { setRainEnabled(!rainEnabled()); });
    hintBtn.addEventListener('click', function () { toggleHint(); });
    speedWrapEl.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('.hr-speed') : null;
      if (!t) return;
      setSpeed(Number(t.getAttribute('data-ms')));
    });
    buildSkyDecor();
  }

  function buildSkyDecor() {
    var i;
    for (i = 0; i < 34; i++) {
      var s = doc.createElement('i');
      s.className = 'hr-star';
      var sz = 1.5 + Math.random() * 2.3;
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.top = (Math.random() * 74).toFixed(2) + '%';
      s.style.width = sz.toFixed(1) + 'px';
      s.style.height = sz.toFixed(1) + 'px';
      s.style.animationDelay = (Math.random() * 2.4).toFixed(2) + 's';
      s.style.animationDuration = (1.4 + Math.random() * 2.2).toFixed(2) + 's';
      starsEl.appendChild(s);
    }
    var clouds = [[7, 10, 130, 46, 34], [54, 5, 96, 34, 46], [24, 28, 156, 52, 52], [68, 36, 104, 36, 40]];
    for (i = 0; i < clouds.length; i++) {
      var c = clouds[i];
      var cl = doc.createElement('i');
      cl.className = 'hr-cloud';
      cl.style.top = c[0] + '%';
      cl.style.left = c[1] + '%';
      cl.style.width = c[2] + 'px';
      cl.style.height = c[3] + 'px';
      cl.style.animationDuration = c[4] + 's';
      cl.style.animationDelay = (-i * 9) + 's';
      cloudsEl.appendChild(cl);
    }
  }

  /* ---------- 폭탄 ON/OFF + 시간 선택 (퀴즈 화면 콤팩트 바 · 폭탄 게임 상단 바 공통) ---------- */
  function rainEnabled() {
    var v = safe(function () { return readLs().getItem(ENABLED_KEY); }, null);
    return v !== '0';   /* 기본 ON */
  }
  function setRainEnabled(on) {
    safe(function () { readLs().setItem(ENABLED_KEY, on ? '1' : '0'); }, 0);
    if (!on && S.open) closeRain();   /* 폭탄을 끄면 폭탄 게임을 닫고 조용한 퀴즈로 돌아가요 */
    syncRainUi();
  }
  function isFlashTraceMode() {
    var act = doc.querySelector('.mode-btn.active');
    var m = act ? act.getAttribute('data-mode') : '';
    return m === 'flash' || m === 'trace';
  }
  function setTxtSafe(el, txt) { if (el && el.textContent !== txt) el.textContent = txt; }
  function syncRainUi() {
    var on = rainEnabled(), spd = readSpeed(), i;
    if (overlayToggleEl) {
      setTxtSafe(overlayToggleEl, on ? '💣 폭탄 ON' : '💣 폭탄 OFF');
      overlayToggleEl.classList.toggle('off', !on);
      overlayToggleEl.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (speedWrapEl) {
      var bts = speedWrapEl.querySelectorAll('.hr-speed');
      for (i = 0; i < bts.length; i++) {
        var onS = Number(bts[i].getAttribute('data-ms')) === spd;
        bts[i].classList.toggle('active', onS);
        bts[i].setAttribute('aria-pressed', onS ? 'true' : 'false');
      }
    }
    var bar = doc.getElementById('hrQuizBar');
    if (bar) {
      var tg = bar.querySelector('#hrQToggle');
      if (tg) { setTxtSafe(tg, on ? '💣 폭탄 ON' : '💣 폭탄 OFF'); tg.classList.toggle('off', !on); tg.setAttribute('aria-pressed', on ? 'true' : 'false'); }
      var cs = bar.querySelectorAll('.hr-qchip');
      for (i = 0; i < cs.length; i++) {
        var onC = Number(cs[i].getAttribute('data-ms')) === spd;
        cs[i].classList.toggle('active', onC);
        cs[i].setAttribute('aria-pressed', onC ? 'true' : 'false');
      }
      bar.classList.toggle('hr-qbar-off', !on);
      bar.classList.toggle('hr-qbar-hide', isFlashTraceMode());
    }
  }
  /* 2027-01-02: 따로 있던 주황 '💣 폭탄 게임' 버튼은 없애고, 모드 버튼 바로 아래 한 줄 콤팩트 바만 달아요 */
  function injectQuizBar() {
    var old = doc.getElementById('hrEntryBtn');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var nav = doc.querySelector('.modes');
    if (!nav || !nav.parentNode) return;
    var bar = doc.getElementById('hrQuizBar');
    if (!bar) {
      bar = doc.createElement('div');
      bar.id = 'hrQuizBar';
      bar.className = 'hr-qbar';
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', '폭탄 게임 켜기 끄기와 떨어지는 시간');
      bar.innerHTML = '<button type="button" class="hr-toggle" id="hrQToggle" aria-pressed="true">💣 폭탄 ON</button>' +
        '<button type="button" class="hr-qchip" data-ms="12000" aria-label="느리게 12초">🐢 12초</button>' +
        '<button type="button" class="hr-qchip" data-ms="8000" aria-label="보통 8초">🐇 8초</button>' +
        '<button type="button" class="hr-qchip" data-ms="5000" aria-label="빠르게 5초">🚀 5초</button>';
      nav.parentNode.insertBefore(bar, nav.nextSibling);
      bar.addEventListener('click', function (e) {
        var t = e.target && e.target.closest ? e.target.closest('button') : null;
        if (!t) return;
        if (t.id === 'hrQToggle') setRainEnabled(!rainEnabled());
        else if (t.classList.contains('hr-qchip')) setSpeed(Number(t.getAttribute('data-ms')));
      });
      var mbs = doc.querySelectorAll('.mode-btn');
      for (var i = 0; i < mbs.length; i++) {
        (function (b) {
          if (!window.MutationObserver) return;
          try { new MutationObserver(function () { syncRainUi(); }).observe(b, { attributes: true, attributeFilter: ['class'] }); } catch (err) {}
        })(mbs[i]);
      }
    }
    syncRainUi();
  }

  /* ---------- 게임 상태 ---------- */
  var S = {
    open: false, phase: 'idle', items: [], total: 0, q: 0,
    score: 0, combo: 0, maxCombo: 0, hearts: 3,
    missed: [], item: null, opts: [],
    dir: 'hanjaToKo',   /* hanjaToKo = 폭탄에 한자 · 답은 뜻/소리 | koToHanja = 폭탄에 뜻/소리 · 답은 한자 */
    isWrongRound: false, roundLabel: '',
    fallMs: 12000, elapsed: 0, paused: false, hintOpen: false,
    raf: 0, lastTs: 0, nextTimer: 0,
    geo: { skyH: 0, bombH: 150, groundH: 26, y0: -156, y1: 300, x: 180 }
  };

  /* ---------- 범위 읽기 ---------- */
  function activeChipLabel() {
    var el = doc.querySelector('#scopeChips .chip.active, #catChips .chip.active');
    if (!el) return '';
    return String(el.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function buildRoundPool() {
    var sc = readScope();
    var grade = readGrade();
    var out = { items: [], isWrong: false, label: '' };
    var catSel = null;
    if (sc.indexOf('cat:') === 0) catSel = safe(function () { return findHanjaCat(sc.slice(4)); }, null);
    if (catSel) {
      out.items = safe(function () { return catItemList(catSel); }, []);
      out.label = catSel.name || '분야';
    } else if (sc === 'wrong') {
      out.items = safe(function () { return getWrongList(); }, []);
      out.isWrong = true;
      out.label = '틀린 것만';
      if (!out.items.length) { out.items = readShuffle(grade).slice(0, 10); out.isWrong = false; out.label = '10문제'; }
    } else if (/^all/.test(sc)) {
      var all = readAllPool();
      out.items = (all && all.length ? all : grade).slice();
    } else if (sc === '10' || !sc) {
      out.items = readShuffle(grade).slice(0, 10);
      out.label = '10문제';
    } else {
      out.items = grade.slice();
    }
    var chip = activeChipLabel();
    if (chip) out.label = chip;
    out.items = readShuffle(out.items);
    return out;
  }
  function makeOptions(item) {
    var sc = readScope();
    var base = readGrade().slice();
    if (/^all/.test(sc)) { var all = readAllPool(); if (all && all.length) base = all.slice(); }
    var others = base.filter(function (x) { return x && x.h !== item.h; });
    if (others.length < 3) {
      var extra = safe(function () { return getWrongList(); }, []);
      others = others.concat(extra);
    }
    var shuffled = readShuffle(others);
    var seen = {}, dis = [];
    seen[item.h] = 1;
    for (var i = 0; i < shuffled.length && dis.length < 3; i++) {
      var o = shuffled[i];
      if (!o || seen[o.h]) continue;
      seen[o.h] = 1;
      dis.push(o);
    }
    return readShuffle([item].concat(dis));
  }

  /* ---------- 속도 · 소리 ---------- */
  function readSpeed() {
    var raw = safe(function () { return readLs().getItem(SPEED_KEY); }, '');
    var v = Number(raw);
    if (SPEEDS.indexOf(v) >= 0) return v;   /* 예전 '12000' 꼴도 그대로 읽어요 */
    if (v === 12 || v === 8 || v === 5) return v * 1000;
    return 12000;
  }
  function setSpeed(ms) {
    if (SPEEDS.indexOf(ms) < 0) return;
    var frac = S.fallMs ? Math.min(1, S.elapsed / S.fallMs) : 0;
    S.fallMs = ms;
    S.elapsed = frac * ms;
    S.lastTs = 0;
    safe(function () { readLs().setItem(SPEED_KEY, SPEED_SEC[ms] || '12'); }, 0);
    syncRainUi();
  }
  function toggleSound() {
    var on = soundOnSafe();
    safe(function () { readLs().setItem(PFX + 'sound', on ? '0' : '1'); }, 0);
    refreshStatsSafe();
    syncTop();
    if (!on) playChime('good');
  }

  /* ---------- 웹오디오 효과음 ---------- */
  var ac = null;
  function audio() {
    if (!soundOnSafe()) return null;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      if (!ac) ac = new AC();
      if (ac.state === 'suspended' && ac.resume) ac.resume();
      return ac;
    } catch (e) { return null; }
  }
  function tone(freq, start, dur, type, vol, freqEnd) {
    var ctx = audio();
    if (!ctx) return;
    try {
      var t0 = ctx.currentTime + start;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'triangle';
      o.frequency.setValueAtTime(freq, t0);
      if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(t0); o.stop(t0 + dur + 0.03);
    } catch (e) {}
  }
  function playChime(kind) {
    if (kind === 'good') {
      tone(523.25, 0, 0.16, 'triangle', 0.13);
      tone(659.25, 0.07, 0.16, 'triangle', 0.13);
      tone(783.99, 0.14, 0.18, 'triangle', 0.13);
      tone(1046.5, 0.21, 0.30, 'triangle', 0.14);
      tone(1567.98, 0.24, 0.22, 'sine', 0.05);
      return;
    }
    if (kind === 'bad') {
      tone(311, 0, 0.16, 'sine', 0.12, 262);
      tone(233, 0.12, 0.22, 'sine', 0.11, 196);
      return;
    }
    if (kind === 'boom') {
      var ctx = audio();
      if (!ctx) return;
      try {
        var t0 = ctx.currentTime;
        var len = Math.floor(ctx.sampleRate * 0.6);
        var buf = ctx.createBuffer(1, len, ctx.sampleRate);
        var d = buf.getChannelData(0);
        for (var i = 0; i < len; i++) { var k = 1 - i / len; d[i] = (Math.random() * 2 - 1) * k * k; }
        var src = ctx.createBufferSource(); src.buffer = buf;
        var lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1400, t0);
        lp.frequency.exponentialRampToValueAtTime(110, t0 + 0.52);
        var ng = ctx.createGain();
        ng.gain.setValueAtTime(0.5, t0);
        ng.gain.exponentialRampToValueAtTime(0.001, t0 + 0.58);
        src.connect(lp); lp.connect(ng); ng.connect(ctx.destination);
        src.start(t0);
      } catch (e) {}
      tone(150, 0.01, 0.42, 'sine', 0.32, 42);
      tone(90, 0.02, 0.5, 'triangle', 0.25, 34);
    }
  }

  /* ---------- 상단 표시 ---------- */
  function syncTop() {
    var i;
    heartsEl.innerHTML = '';
    for (i = 0; i < 3; i++) {
      var s = doc.createElement('span');
      s.textContent = i < S.hearts ? '❤️' : '🖤';
      if (i >= S.hearts) s.className = 'lost';
      heartsEl.appendChild(s);
    }
    scoreEl.textContent = String(S.score);
    comboEl.textContent = String(S.combo);
    comboPill.classList.toggle('on', S.combo >= 2);
    var shown = S.total ? Math.min(S.q + 1, S.total) : 0;
    progEl.textContent = shown + ' / ' + (S.total || 0);
    soundEl.textContent = soundOnSafe() ? '🔊' : '🔇';
  }

  /* ---------- 떨어지는 계산 ---------- */
  function measureGeo() {
    var skyH = skyEl.clientHeight || 400;
    var bombH = bombEl.offsetHeight || 152;
    var groundH = groundEl.offsetHeight || 26;
    return {
      skyH: skyH, bombH: bombH, groundH: groundH,
      y0: -bombH - 4,
      y1: skyH - groundH - bombH + 12,
      x: Math.round((skyEl.clientWidth || 360) / 2)
    };
  }
  function setBombY(y) { bombEl.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; }
  function setBurn(burn) {
    if (burn < 0.08) burn = 0.08;
    fuseEl.style.height = (20 * burn).toFixed(1) + 'px';
    sparkEl.style.bottom = (20 * burn - 2).toFixed(1) + 'px';
  }
  function curT() { return S.fallMs ? Math.min(1, S.elapsed / S.fallMs) : 0; }
  function curTop() { var g = S.geo; return g.y0 + (g.y1 - g.y0) * curT(); }
  function curCenterY() { return curTop() + (S.geo.bombH || 150) * 0.6; }

  function tick(now) {
    S.raf = 0;
    if (!S.open || S.phase !== 'falling') return;
    if (!S.paused) {
      if (!S.lastTs) S.lastTs = now;
      var dt = now - S.lastTs;
      S.lastTs = now;
      if (dt < 0) dt = 0;
      if (dt > 120) dt = 120;
      S.elapsed += dt;
    } else {
      S.lastTs = 0;
    }
    var t = curT();
    var g = S.geo;
    setBombY(g.y0 + (g.y1 - g.y0) * t);
    setBurn(1 - t);
    if (t >= 0.7) bombEl.classList.add('hot'); else bombEl.classList.remove('hot');
    if (t >= 1) { S.phase = 'boom'; resolveBoom(); return; }
    S.raf = requestAnimationFrame(tick);
  }
  function startLoop() {
    if (S.raf) return;
    S.lastTs = 0;
    S.raf = requestAnimationFrame(tick);
  }
  function stopLoop() {
    if (S.raf) { cancelAnimationFrame(S.raf); S.raf = 0; }
  }
  function clearTimers() {
    if (S.nextTimer) { clearTimeout(S.nextTimer); S.nextTimer = 0; }
    stopLoop();
  }

  /* ---------- 문제 진행 ---------- */
  function renderChoices(item) {
    padEl.innerHTML = '';
    var hanjaAns = (S.dir === 'koToHanja');   /* 뜻 보고 찾기: 답 버튼에 큰 한자 */
    for (var i = 0; i < S.opts.length; i++) {
      (function (opt) {
        var b = doc.createElement('button');
        b.type = 'button';
        b.className = 'hr-choice' + (hanjaAns ? ' hr-hanja' : '');
        b.setAttribute('data-h', opt.h);
        var sp = doc.createElement('span');
        sp.className = 'hr-choice-txt';
        sp.textContent = hanjaAns ? opt.h : opt.k;
        b.appendChild(sp);
        b.addEventListener('click', function () { onChoice(b, opt); });
        padEl.appendChild(b);
      })(S.opts[i]);
    }
  }
  function eachChoice(fn) {
    for (var i = 0; i < padEl.children.length; i++) fn(padEl.children[i], i);
  }

  function dropNext() {
    if (!S.open) return;
    if (S.q >= S.total) { finishRound(); return; }
    var item = S.items[S.q];
    S.item = item;
    S.phase = 'falling';
    S.elapsed = 0;
    S.lastTs = 0;
    S.hintOpen = false;
    S.paused = false;
    hintBox.hidden = true;
    hintBtn.textContent = '💡 힌트';
    hintBtn.hidden = false;
    revealEl.hidden = true;
    revealEl.innerHTML = '';
    boomEl.hidden = true;
    boomEl.innerHTML = '';
    calloutEl.style.opacity = '0';
    fxEl.innerHTML = '';
    overlay.classList.remove('hr-shake');
    S.opts = makeOptions(item);
    renderChoices(item);
    if (S.dir === 'koToHanja') {
      /* 뜻 보고 찾기: 폭탄에 뜻·소리(집 가)를 크게 싣고, 답 버튼에는 한자 */
      glyphEl.classList.add('hr-glyph-ko');
      glyphEl.style.fontSize = (String(item.k || '').length <= 3 ? '23px' : '19px');
      glyphEl.textContent = item.k;
    } else {
      glyphEl.classList.remove('hr-glyph-ko');
      glyphEl.style.fontSize = '';
      glyphEl.textContent = item.h;
    }
    bombEl.classList.remove('hot');
    bombEl.hidden = false;
    setBurn(1);
    S.geo = measureGeo();
    setBombY(S.geo.y0);
    syncTop();
    startLoop();
  }

  function markWrong(item) {
    var already = false;
    for (var i = 0; i < S.missed.length; i++) if (S.missed[i].h === item.h) { already = true; break; }
    if (!already) S.missed.push(item);
    safe(function () {
      setWrong(item.h, true);
      if (window.__HUB_EV) window.__HUB_EV('bad', S.isWrongRound);
    }, 0);
    refreshStatsSafe();
  }

  function onChoice(btn, opt) {
    if (!S.open || S.phase !== 'falling') return;
    if (btn.disabled) return;
    var item = S.item;
    if (!item) return;
    if (S.hintOpen) closeHint();
    S.paused = true;
    if (opt.h === item.h) resolveCorrect(btn, item);
    else resolveWrong(btn, item);
  }

  function resolveCorrect(btn, item) {
    S.phase = 'burst';
    stopLoop();
    S.score++;
    S.combo++;
    if (S.combo > S.maxCombo) S.maxCombo = S.combo;
    eachChoice(function (b) {
      b.disabled = true;
      if (b === btn) b.classList.add('hr-correct');
      else b.classList.add('hr-dim');
    });
    hintBtn.hidden = true;
    safe(function () {
      readLs().setItem(PFX + 'stars', String(getNum(PFX + 'stars', 0) + 1));
      setMastered(item.h, true);
      if (S.isWrongRound) setWrong(item.h, false);
      if (window.__HUB_EV) window.__HUB_EV('ok', S.isWrongRound);
      var best = getNum(PFX + 'best', 0);
      if (S.score > best) readLs().setItem(PFX + 'best', String(S.score));
    }, 0);
    refreshStatsSafe();
    var cy = curCenterY();
    setBombY(curTop());
    bombEl.hidden = true;
    burstConfetti(S.geo.x, cy);
    playChime('good');
    callout('팡! ' + item.h + ' ' + item.k + '! +1' + (S.combo >= 2 ? ' 🔥' + S.combo + '연속' : ''), S.geo.x, cy);
    syncTop();
    S.nextTimer = setTimeout(function () { S.nextTimer = 0; S.q++; dropNext(); }, 850);
  }

  function resolveWrong(btn, item) {
    S.phase = 'wrong';
    stopLoop();
    S.combo = 0;
    btn.classList.add('hr-wrong');
    eachChoice(function (b) {
      b.disabled = true;
      if (b.getAttribute('data-h') === item.h) b.classList.add('hr-correct');
      else if (b !== btn) b.classList.add('hr-dim');
    });
    bombEl.hidden = true;
    puffAt(S.geo.x, curCenterY());
    hintBtn.hidden = true;
    markWrong(item);
    playChime('bad');
    try { if (navigator.vibrate) navigator.vibrate(50); } catch (e) {}
    showReveal(item, 'wrong');
    syncTop();
    S.nextTimer = setTimeout(function () { S.nextTimer = 0; S.q++; dropNext(); }, 1300);
  }

  function resolveBoom() {
    stopLoop();
    var item = S.item;
    if (!item) return;
    S.combo = 0;
    if (S.hearts > 0) S.hearts--;
    var cy = curCenterY();
    setBombY(curTop());
    bombEl.hidden = true;
    hintBtn.hidden = true;
    hintBox.hidden = true;
    S.hintOpen = false;
    eachChoice(function (b) {
      b.disabled = true;
      if (b.getAttribute('data-h') === item.h) b.classList.add('hr-correct');
      else b.classList.add('hr-dim');
    });
    markWrong(item);   /* 바닥에 떨어져 펑 터지면 → 오답(틀린 것만) 저장 */
    playChime('boom');
    try { if (navigator.vibrate) navigator.vibrate([140, 50, 200, 50, 120]); } catch (e) {}
    boomAt(S.geo.x, cy);
    showReveal(item, 'boom');
    overlay.classList.remove('hr-shake');
    void overlay.offsetWidth;
    overlay.classList.add('hr-shake');
    setTimeout(function () { overlay.classList.remove('hr-shake'); }, 540);
    syncTop();
    S.nextTimer = setTimeout(function () {
      S.nextTimer = 0;
      if (S.hearts <= 0) { finishRound(); return; }
      S.q++;
      dropNext();
    }, 1800);
  }

  function showReveal(item, kind) {
    revealEl.className = 'hr-reveal ' + (kind === 'boom' ? 'boom' : 'wrong');
    revealEl.innerHTML = '';
    var line = doc.createElement('div');
    line.className = 'hr-rv-line';
    var g = doc.createElement('span');
    g.className = 'hr-rv-h';
    g.textContent = item.h;
    var t = doc.createElement('span');
    t.className = 'hr-rv-main';
    t.textContent = '정답: ' + item.k;
    line.appendChild(g);
    line.appendChild(t);
    var sm = doc.createElement('small');
    sm.textContent = kind === 'boom' ? '💥 폭탄이 펑! 터졌어요 · 오답노트에 담았어요' : '아쉬워요! 오답노트에 담았어요';
    revealEl.appendChild(line);
    revealEl.appendChild(sm);
    revealEl.hidden = false;
  }

  /* ---------- 효과 ---------- */
  function callout(text, cx, cy) {
    calloutEl.textContent = text;
    calloutEl.style.left = cx + 'px';
    var y = Math.max(52, Math.min(S.geo.skyH - 78, cy));
    calloutEl.style.top = y + 'px';
    calloutEl.style.opacity = '1';
    var a = calloutEl.animate([
      { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
      { transform: 'translate(-50%,-50%) translateY(-10px) scale(1.12)', opacity: 1, offset: 0.22 },
      { transform: 'translate(-50%,-50%) translateY(-18px) scale(1)', opacity: 1, offset: 0.62 },
      { transform: 'translate(-50%,-50%) translateY(-48px) scale(1)', opacity: 0 }
    ], { duration: 1000, easing: 'ease-out', fill: 'forwards' });
    a.onfinish = function () { calloutEl.style.opacity = '0'; };
  }

  function burstConfetti(cx, cy) {
    var colors = ['#FFD54F', '#FF7043', '#4FC3F7', '#69F0AE', '#FF80AB', '#FFFFFF', '#B388FF'];
    var glyphs = ['★', '✦', '●', '◆'];
    for (var i = 0; i < 28; i++) {
      var p = doc.createElement('span');
      p.className = 'hr-particle';
      var useGlyph = (i % 3 === 0);
      if (useGlyph) {
        p.textContent = glyphs[i % glyphs.length];
        p.style.color = colors[i % colors.length];
        p.style.fontSize = (14 + (i % 3) * 5) + 'px';
      } else {
        p.style.width = (6 + (i % 3) * 3) + 'px';
        p.style.height = (10 + (i % 4) * 2) + 'px';
        p.style.borderRadius = '2px';
        p.style.background = colors[i % colors.length];
      }
      p.style.left = cx + 'px';
      p.style.top = cy + 'px';
      fxEl.appendChild(p);
      var ang = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.5;
      var dist = 70 + Math.random() * 120;
      var dx = Math.cos(ang) * dist;
      var dy = Math.sin(ang) * dist + 36;
      var rot = (Math.random() * 2 - 1) * 420;
      var dur = 620 + Math.random() * 380;
      (function (p, dx, dy, rot, dur) {
        var a = p.animate([
          { transform: 'translate(-50%,-50%) translate(0px,0px) scale(.4) rotate(0deg)', opacity: 1 },
          { transform: 'translate(-50%,-50%) translate(' + (dx * 0.75).toFixed(1) + 'px,' + (dy * 0.75 - 26).toFixed(1) + 'px) scale(1.15) rotate(' + (rot * 0.6).toFixed(0) + 'deg)', opacity: 1, offset: 0.5 },
          { transform: 'translate(-50%,-50%) translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(.55) rotate(' + rot.toFixed(0) + 'deg)', opacity: 0 }
        ], { duration: dur, easing: 'cubic-bezier(.15,.7,.35,1)', fill: 'forwards' });
        a.onfinish = function () { if (p.parentNode) p.parentNode.removeChild(p); };
      })(p, dx, dy, rot, dur);
    }
  }

  function puffAt(cx, cy) {
    for (var i = 0; i < 7; i++) {
      var p = doc.createElement('span');
      p.className = 'hr-particle';
      var sz = 18 + Math.random() * 22;
      p.style.width = sz + 'px';
      p.style.height = sz + 'px';
      p.style.borderRadius = '50%';
      p.style.background = 'rgba(220,224,240,.55)';
      p.style.left = cx + 'px';
      p.style.top = cy + 'px';
      fxEl.appendChild(p);
      var dx = (Math.random() * 2 - 1) * 60;
      var dy = -20 - Math.random() * 50;
      (function (p, dx, dy) {
        var a = p.animate([
          { transform: 'translate(-50%,-50%) scale(.5)', opacity: 0.8 },
          { transform: 'translate(-50%,-50%) translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(1.5)', opacity: 0 }
        ], { duration: 520 + Math.random() * 200, easing: 'ease-out', fill: 'forwards' });
        a.onfinish = function () { if (p.parentNode) p.parentNode.removeChild(p); };
      })(p, dx, dy);
    }
  }

  function boomAt(cx, cy) {
    fxEl.innerHTML = '';
    boomEl.innerHTML = '';
    boomEl.hidden = false;
    boomEl.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
    function add(cls, html) {
      var d = doc.createElement('div');
      d.className = cls;
      if (html) d.innerHTML = html;
      boomEl.appendChild(d);
      return d;
    }
    var flash = add('hr-flash');
    flash.animate([
      { transform: 'scale(.2)', opacity: 1 },
      { transform: 'scale(1.25)', opacity: 1, offset: 0.35 },
      { transform: 'scale(1.9)', opacity: 0 }
    ], { duration: 520, easing: 'ease-out', fill: 'forwards' });

    var rings = [['hr-ring', 'scale(.25)', 'scale(3.3)', 720, 0], ['hr-ring r2', 'scale(.2)', 'scale(2.6)', 820, 70], ['hr-ring r3', 'scale(.35)', 'scale(2.05)', 900, 130]];
    for (var r = 0; r < rings.length; r++) {
      var ring = add(rings[r][0]);
      ring.animate([
        { transform: rings[r][1], opacity: 1 },
        { transform: rings[r][2], opacity: 0 }
      ], { duration: rings[r][3], delay: rings[r][4], easing: 'cubic-bezier(.12,.72,.3,1)', fill: 'both' });
    }
    for (var i = 0; i < 6; i++) {
      var sz = 34 + Math.random() * 40;
      var sm = add('hr-smoke');
      sm.style.width = sz + 'px';
      sm.style.height = sz + 'px';
      sm.style.marginLeft = (-sz / 2) + 'px';
      sm.style.marginTop = (-sz / 2) + 'px';
      var dx = (Math.random() * 2 - 1) * 90;
      var dy = -40 - Math.random() * 70;
      sm.animate([
        { transform: 'translate(0,0) scale(.4)', opacity: 0.85 },
        { transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(1.5)', opacity: 0 }
      ], { duration: 900 + Math.random() * 400, delay: 120 + i * 30, easing: 'ease-out', fill: 'both' });
    }
    var txt = add('hr-boomtxt', '펑!!');
    txt.animate([
      { transform: 'translate(-50%,-50%) scale(.2) rotate(-22deg)', opacity: 0 },
      { transform: 'translate(-50%,-50%) scale(1.28) rotate(-8deg)', opacity: 1, offset: 0.22 },
      { transform: 'translate(-50%,-50%) scale(1) rotate(-8deg)', opacity: 1, offset: 0.42 },
      { transform: 'translate(-50%,-50%) scale(1.06) rotate(-8deg)', opacity: 1, offset: 0.8 },
      { transform: 'translate(-50%,-50%) scale(1.14) rotate(-8deg)', opacity: 0 }
    ], { duration: 1350, easing: 'ease-out', fill: 'forwards' });

    setTimeout(function () {
      if (S.phase !== 'boom' || !S.open) { boomEl.hidden = true; boomEl.innerHTML = ''; }
    }, 1450);
  }

  /* ---------- 힌트 ---------- */
  function toggleHint() {
    if (S.phase !== 'falling' || !S.item) return;
    if (S.hintOpen) { closeHint(); return; }
    var item = S.item;
    S.hintOpen = true;
    S.paused = true;
    hintBtn.textContent = '💡 힌트 닫기';
    hintBox.innerHTML = '';
    var g = doc.createElement('span');
    g.className = 'hr-hb-glyph';
    /* 뜻 보고 찾기는 정답 한자를 힌트에 미리 보여 주지 않아요 — 그림·이야기·예시 낱말만 */
    g.textContent = (S.dir === 'koToHanja') ? '💡' : item.h;
    hintBox.appendChild(g);
    var tx = doc.createElement('span');
    tx.textContent = item.story ? item.story : (item.ex ? '예시 낱말: ' + item.ex : '이 한자를 잘 살펴보세요!');
    hintBox.appendChild(tx);
    if (item.ex && item.story) {
      var ex = doc.createElement('span');
      ex.className = 'hr-hb-ex';
      ex.textContent = '예시 낱말: ' + item.ex;
      hintBox.appendChild(ex);
    }
    /* 떨어지는 폭탄을 가리지 않도록 반대쪽에 띄워요 */
    hintBox.style.top = '';
    hintBox.style.bottom = '';
    var cy = curCenterY();
    if (cy < (S.geo.skyH || 400) * 0.5) hintBox.style.bottom = '34px';
    else hintBox.style.top = '48px';
    hintBox.hidden = false;
  }
  function closeHint() {
    S.hintOpen = false;
    S.paused = false;
    S.lastTs = 0;
    hintBox.hidden = true;
    hintBtn.textContent = '💡 힌트';
  }

  /* ---------- 결과 화면 ---------- */
  function finishRound() {
    S.phase = 'summary';
    clearTimers();
    bombEl.hidden = true;
    hintBtn.hidden = true;
    hintBox.hidden = true;
    S.hintOpen = false;
    revealEl.hidden = true;
    calloutEl.style.opacity = '0';
    fxEl.innerHTML = '';
    boomEl.hidden = true;
    boomEl.innerHTML = '';
    overlay.classList.remove('hr-shake');
    var noHearts = S.hearts <= 0;
    var perfect = S.missed.length === 0 && !noHearts;
    sumEmojiEl.textContent = noHearts ? '💥' : (perfect ? '🏆' : '🎉');
    sumTitleEl.textContent = noHearts ? '펑! 3번 터졌어요' : (perfect ? '다 막았어요! 🏆' : '다 막았어요! 🎉');
    sumStatsEl.innerHTML = '';
    function pill(txt) {
      var p = doc.createElement('span');
      p.className = 'hr-sum-pill';
      p.textContent = txt;
      sumStatsEl.appendChild(p);
    }
    pill('⭐ ' + S.score + ' / ' + S.total);
    pill('🔥 최고 ' + S.maxCombo + '연속');
    pill('❤️ ' + S.hearts + '개 남음');
    sumMissedEl.innerHTML = '';
    sumMissedEl.className = 'hr-sum-missed';
    if (S.missed.length) {
      sumLabelEl.hidden = false;
      sumLabelEl.textContent = '틀린 한자 (' + S.missed.length + '개) · 오답노트에 담았어요';
      for (var i = 0; i < S.missed.length; i++) {
        var it = S.missed[i];
        var mp = doc.createElement('span');
        mp.className = 'hr-miss-pill';
        var b = doc.createElement('b');
        b.textContent = it.h;
        mp.appendChild(b);
        mp.appendChild(doc.createTextNode(' ' + it.k));
        sumMissedEl.appendChild(mp);
      }
      sumWrongBtn.hidden = false;
      sumWrongBtn.textContent = '❌ 틀린 것만 폭탄 게임 (' + S.missed.length + '개)';
    } else {
      sumLabelEl.hidden = true;
      sumWrongBtn.hidden = true;
      sumMissedEl.className = 'hr-sum-missed empty';
      sumMissedEl.textContent = '틀린 한자 없이 모두 막았어요! ✨';
    }
    progEl.textContent = S.total + ' / ' + S.total;
    summaryEl.hidden = false;
  }

  function restartRound() {
    var items = readShuffle(S.items.slice());
    beginRound(items, S.isWrongRound, S.roundLabel);
  }
  function retryWrongOnly() {
    var items = readShuffle(S.missed.slice());
    if (!items.length) return;
    beginRound(items, true, '틀린 것만');
  }

  function beginRound(items, isWrongRound, label) {
    clearTimers();
    S.items = items.slice();
    S.total = S.items.length;
    S.q = 0;
    S.score = 0;
    S.combo = 0;
    S.maxCombo = 0;
    S.hearts = 3;
    S.missed = [];
    S.item = null;
    S.isWrongRound = !!isWrongRound;
    S.roundLabel = label || '';
    S.paused = false;
    S.hintOpen = false;
    S.elapsed = 0;
    overlay.classList.remove('hr-shake');
    summaryEl.hidden = true;
    revealEl.hidden = true;
    boomEl.hidden = true;
    boomEl.innerHTML = '';
    fxEl.innerHTML = '';
    hintBox.hidden = true;
    calloutEl.style.opacity = '0';
    S.fallMs = readSpeed();
    syncRainUi();
    syncTop();
    dropNext();
  }

  /* ---------- 열기 / 닫기 ---------- */
  function openRain(dirMode) {
    if (S.open) return;
    var m = dirMode || readMode();
    S.dir = (m === 'koToHanja') ? 'koToHanja' : 'hanjaToKo';
    var pool = buildRoundPool();
    if (!pool.items.length) return;
    S.open = true;
    safe(function () { clearQuizAuto(); }, 0);
    if (readMode() === 'trace') safe(function () { stopTrace(); }, 0);
    doc.documentElement.classList.add('hr-lock');
    doc.body.classList.add('hr-lock');
    overlay.hidden = false;
    overlay.classList.remove('hr-shake');
    beginRound(pool.items, pool.isWrong, pool.label || '폭탄 게임');
  }

  function closeRain() {
    if (!S.open) return;
    clearTimers();
    try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) {}
    S.open = false;
    S.phase = 'idle';
    S.paused = false;
    overlay.hidden = true;
    overlay.classList.remove('hr-shake');
    doc.documentElement.classList.remove('hr-lock');
    doc.body.classList.remove('hr-lock');
    refreshStatsSafe();                /* 틀린 것만 (N) 등 퀴즈 화면 숫자를 바로 맞춰요 */
    if (readMode() === 'trace') safe(function () { renderCurrent(); }, 0);
    syncRainUi();
  }

  /* ---------- 입장하자마자 바로 열기 (2027-01-02) ---------- */
  function isQuizRainMode(m) { return m === 'hanjaToKo' || m === 'koToHanja'; }
  function activeQuizMode() {
    var m = readMode();
    if (isQuizRainMode(m)) return m;
    var act = safe(function () { return doc.querySelector('.mode-btn.active'); }, null);
    var dm = act ? (act.getAttribute('data-mode') || '') : '';
    return isQuizRainMode(dm) ? dm : '';
  }
  function autoOpenOnEntry() {
    if (S.open) return;
    if (!rainEnabled()) return;
    var m = activeQuizMode();
    if (!m) return;
    openRain(m);
  }

  /* ---------- 시작 ---------- */
  function init() {
    injectStyle();
    buildOverlay();
    injectQuizBar();
    syncRainUi();
    /* 2027-01-02: '한자 보고 맞추기'·'뜻 보고 찾기'를 누르면 곧바로 폭탄 게임이 열려요 (폭탄 ON일 때).
       게임 페이지 자체의 클릭 핸들러가 먼저 mode 를 바꾸고 조용한 퀴즈를 그린 뒤, 이 문서 버블 핸들러가 그 위에 폭탄 게임을 엽니다.
       '카드 뒤집기'·'획순 따라쓰기'는 그대로 일반 모드, 폭탄 OFF면 두 모드 모두 조용한 카드 퀴즈 그대로. */
    doc.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.mode-btn[data-mode]') : null;
      if (!b) return;
      var m = b.getAttribute('data-mode');
      if (m !== 'hanjaToKo' && m !== 'koToHanja') { setTimeout(syncRainUi, 0); return; }
      if (!rainEnabled()) { setTimeout(syncRainUi, 0); return; }
      openRain(m);
    }, false);
    /* 2027-01-02 v33: 급수 게임에 들어오자마자(폭탄 ON · 한자 보고 맞추기/뜻 보고 찾기) 폭탄 화면을 바로 열어요.
       입장할 때 한 번만 저절로 열고, '← 돌아가기'로 닫은 뒤에는 다시 열리지 않아요. */
    setTimeout(autoOpenOnEntry, 60);
    window.addEventListener('pagehide', function () { if (S.open) { clearTimers(); } });
    window.addEventListener('resize', function () {
      if (!S.open || S.phase !== 'falling') return;
      S.geo = measureGeo();
      setBombY(curTop());
    });
    /* 퀴즈 화면이 다시 그려져도 콤팩트 바가 남아 있게 (예전 입장 버튼은 바로 치워요) */
    if (window.MutationObserver) {
      try {
        var mo = new MutationObserver(function () {
          if (!doc.getElementById('hrQuizBar') || doc.getElementById('hrEntryBtn')) injectQuizBar();
          else syncRainUi();
        });
        mo.observe(doc.body, { childList: true, subtree: true });
      } catch (e) {}
    }
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();

  /* 테스트용 손잡이 (읽기 전용 정보 + 폭탄 설정) */
  window.__HANJA_RAIN = {
    state: function () { return S; },
    open: openRain,
    close: closeRain,
    enabled: rainEnabled,
    setEnabled: setRainEnabled,
    speed: readSpeed,
    setSpeed: setSpeed
  };
})();
