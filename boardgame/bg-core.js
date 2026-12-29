/* 보드게임 놀이터 — 공통 코어: 저장(localStorage), 진행도, 별, 승리, 난수, 소리 */
var BG = (function () {
  'use strict';

  var MEM = {};
  function ls() {
    try {
      if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
    } catch (e) {}
    return null;
  }
  function rawGet(k) {
    var s = ls();
    if (s) { try { return s.getItem(k); } catch (e) {} }
    return Object.prototype.hasOwnProperty.call(MEM, k) ? MEM[k] : null;
  }
  function rawSet(k, v) {
    var s = ls();
    if (s) { try { s.setItem(k, v); return true; } catch (e) {} }
    MEM[k] = v;
    return true;
  }
  function num(k, d) {
    var v = rawGet(k);
    if (v === null || v === '') return d;
    var n = parseInt(v, 10);
    return isNaN(n) ? d : n;
  }
  function obj(k) {
    var v = rawGet(k);
    if (!v) return {};
    try { var o = JSON.parse(v); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; }
  }

  /* ---------------- 진행도 ----------------
     bg_progress : {"omok":{"m1":1,...}, ...}
     bg_stars    : 누적 별 개수 (문자열 숫자)
     bg_wins     : {"omok":{"easy":2,"normal":1}, ...}
     게임을 더 넣을 때는 game.id 를 키로 쓰기만 하면 된다.            */
  var KEY = { progress: 'bg_progress', stars: 'bg_stars', wins: 'bg_wins', flags: 'bg_flags', age: 'bg_age' };

  /* ---------------- 연령별 난이도 ----------------
     bg_age : '5-6' | '7-8' | '9-10' (기본 '5-6').
     기존 저장값(진행도·별·승리)은 그대로 두고 새 키 하나만 더 쓴다.      */
  var AGE_LIST = [
    { k: '5-6', icon: '🌱', label: '5~6세', hint: '아주 쉬워요' },
    { k: '7-8', icon: '🌿', label: '7~8세', hint: '조금 더 도전' },
    { k: '9-10', icon: '🌳', label: '9~10세', hint: '똑똑한 AI' }
  ];
  function ageGet() {
    var v = rawGet(KEY.age);
    return (v === '7-8' || v === '9-10') ? v : '5-6';
  }
  function ageSet(v) {
    if (v !== '5-6' && v !== '7-8' && v !== '9-10') return false;
    rawSet(KEY.age, v);
    return true;
  }
  function ageInfo(k) {
    for (var i = 0; i < AGE_LIST.length; i++) if (AGE_LIST[i].k === (k || ageGet())) return AGE_LIST[i];
    return AGE_LIST[0];
  }

  var Progress = {
    key: KEY,
    stars: function () { return num(KEY.stars, 0); },
    addStar: function (n) {
      var v = Progress.stars() + (n || 1);
      rawSet(KEY.stars, String(v));
      return v;
    },
    all: function () { return obj(KEY.progress); },
    cleared: function (game, id) {
      var p = obj(KEY.progress);
      return !!(p[game] && p[game][id] === 1);
    },
    clear: function (game, id) {
      if (Progress.cleared(game, id)) return false;
      var p = obj(KEY.progress);
      if (!p[game]) p[game] = {};
      p[game][id] = 1;
      rawSet(KEY.progress, JSON.stringify(p));
      Progress.addStar(1);
      return true;
    },
    countCleared: function (game, ids) {
      var p = obj(KEY.progress), g = p[game] || {}, c = 0;
      for (var i = 0; i < ids.length; i++) if (g[ids[i]] === 1) c++;
      return c;
    },
    wins: function (game, level) {
      var w = obj(KEY.wins);
      return (w[game] && w[game][level]) ? w[game][level] : 0;
    },
    addWin: function (game, level) {
      var w = obj(KEY.wins);
      if (!w[game]) w[game] = {};
      w[game][level] = (w[game][level] || 0) + 1;
      rawSet(KEY.wins, JSON.stringify(w));
      return w[game][level];
    },
    winsOf: function (game) {
      var w = obj(KEY.wins), g = w[game] || {}, t = 0;
      for (var k in g) if (Object.prototype.hasOwnProperty.call(g, k)) t += (parseInt(g[k], 10) || 0);
      return t;
    },
    resetAll: function () {
      rawSet(KEY.progress, '{}');
      rawSet(KEY.wins, '{}');
      rawSet(KEY.stars, '0');
    }
  };

  /* ---------------- 난수(테스트 가능) ---------------- */
  var seedState = 20261230;
  function seed(n) { seedState = (n >>> 0) || 1; }
  function rand() {
    seedState = (seedState + 0x6D2B79F5) >>> 0;
    var t = seedState;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function pick(arr, rng) {
    if (!arr || !arr.length) return null;
    var r = (rng || rand)();
    return arr[Math.floor(r * arr.length) % arr.length];
  }

  /* ---------------- 소리 (있으면 조용히) ---------------- */
  var actx = null;
  function tone(freq, dur, type) {
    try {
      if (typeof AudioContext === 'undefined' && typeof webkitAudioContext === 'undefined') return;
      if (!actx) {
        var C = (typeof AudioContext !== 'undefined') ? AudioContext : webkitAudioContext;
        actx = new C();
      }
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      g.gain.value = 0.06;
      o.connect(g); g.connect(actx.destination);
      var now = actx.currentTime;
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (dur || 0.12));
      o.start(now); o.stop(now + (dur || 0.12) + 0.02);
    } catch (e) {}
  }
  var Sound = {
    tap: function () { tone(520, 0.07, 'triangle'); },
    put: function () { tone(360, 0.12, 'sine'); },
    good: function () { tone(660, 0.1, 'sine'); setTimeout(function () { tone(880, 0.16, 'sine'); }, 110); },
    bad: function () { tone(200, 0.18, 'sine'); },
    win: function () {
      tone(523, 0.12); setTimeout(function () { tone(659, 0.12); }, 120);
      setTimeout(function () { tone(784, 0.12); }, 240); setTimeout(function () { tone(1046, 0.22); }, 360);
    }
  };

  var Age = { list: AGE_LIST, get: ageGet, set: ageSet, info: ageInfo };

  return {
    KEY: KEY, rawGet: rawGet, rawSet: rawSet, num: num, obj: obj,
    Progress: Progress, Age: Age, seed: seed, rand: rand, pick: pick,
    Sound: Sound, tone: tone
  };
})();
