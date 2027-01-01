/*
  초등 놀이터 서비스 워커 (PWA)
  - GitHub Pages 프로젝트 하위 경로(/<저장소이름>/)에서도 동작하도록 모든 경로는 상대 경로
  - 페이지(navigation): 네트워크 우선 → 실패하면 캐시 폴백 (오프라인에서도 열림)
  - 그 밖의 파일: 캐시 우선 + 백그라운드 갱신 (stale-while-revalidate)
  - 앱 파일을 바꿔 다시 배포할 때는 아래 CACHE_VERSION 숫자를 올려 주세요.
*/
/* v27: 새싹 그림일기 — 👀 위 글 보며 쓰기는 문장 합치기 칸이 화면에 보일 때만 뜨고 언제~느낌 전체를 스크롤 없이 한눈에 축소 표시(높이 120px 슬림)
   · 💡 그림 도우미: 아빠·엄마·아이 얼굴·레고 블록 4단계 + 🧱 레고 놀이 장면, readText 자연어 일기 추천(장면 카드·요소 칩)
   · 💡 4단계 그림 힌트 바: 일반 흐름·컴팩트(접기/펼치기) · ③ 그림 구간에선 손글씨 도구막대를 숨기고 그림 전용 플로팅 막대(크레파스·파스텔·물감·지우개·굵기·실행취소·전체 지우기·펜+손/펜만)가 따라와요
   · 그림 찾기 입력칸 한글 키보드(inputmode=text) · 도구막대 줄바꿈으로 펜+손·펜만까지 100% 표시 */
const CACHE_VERSION = 'v27';
const CACHE_PREFIX = 'playground-';
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;

/* 미리 받아 둘 파일 목록 (상대 경로 — 서비스 워커 위치 기준) */
const PRECACHE = [
  './',
  './index.html',
  './manifest.json',
  './boardgame/',
  './boardgame/bg-c4.js',
  './boardgame/bg-chess.js',
  './boardgame/bg-core.js',
  './boardgame/bg-crossword.js',
  './boardgame/bg-data-crossword.js',
  './boardgame/bg-data-sudoku.js',
  './boardgame/bg-data-tangram.js',
  './boardgame/bg-data-wordchain.js',
  './boardgame/bg-games.js',
  './boardgame/bg-go.js',
  './boardgame/bg-gobblet.js',
  './boardgame/bg-hidden.js',
  './boardgame/bg-iq.js',
  './boardgame/bg-memory.js',
  './boardgame/bg-omok.js',
  './boardgame/bg-othello.js',
  './boardgame/bg-spotdiff.js',
  './boardgame/bg-sudoku.js',
  './boardgame/bg-tangram.js',
  './boardgame/bg-tasks.js',
  './boardgame/bg-ui.js',
  './boardgame/bg-wordchain.js',
  './boardgame/index.html',
  './diary/',
  './diary/app.js',
  './diary/apple-touch-icon.png',
  './diary/favicon-32.png',
  './diary/fonts/Jua-subset.woff2',
  './diary/icon-192-maskable.png',
  './diary/icon-192.png',
  './diary/icon-512-maskable.png',
  './diary/icon-512.png',
  './diary/index.html',
  './diary/manifest.json',
  './hanja/',
  './hanja/game-h5.js',
  './hanja/game-h52.js',
  './hanja/game-h6.js',
  './hanja/game-h62.js',
  './hanja/game-h7.js',
  './hanja/game-h8.js',
  './hanja/game-j7.js',
  './hanja/game-stroke.js',
  './hanja/hanja-data.js',
  './hanja/hanja-song.mp3',
  /* hanja/audio/h8/h8_01~50.mp3 (8급)·hanja/audio/j7/j7_01~50.mp3 (준7급)·hanja/audio/h7/h7_01~50.mp3 (7급)·hanja/audio/h62/h62_01~75.mp3 (6급Ⅱ) 원리 학습 목소리는 첫 로딩이
     느려지지 않게 미리 받지 않고, 실제로 들을 때 서비스 워커가 하나씩 캐시에 담아요(runtime cache). */
  './hanja/icons/apple-touch-icon.png',
  './hanja/icons/favicon-32.png',
  './hanja/icons/icon-192-maskable.png',
  './hanja/icons/icon-192.png',
  './hanja/icons/icon-512-maskable.png',
  './hanja/icons/icon-512.png',
  './hanja/index.html',
  './hanja/manifest.json',
  './hanja/stroke-data.js',
  './hanja/week-course-7.js',
  './hanja/week-course-8.js',
  './hanja/week-course-j7.js',
  './hanja/week-course-h62.js',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/icon-192-maskable.png',
  './icons/icon-192.png',
  './icons/icon-512-maskable.png',
  './icons/icon-512.png',
  './math/',
  './math/icons/apple-touch-icon.png',
  './math/icons/favicon-32.png',
  './math/icons/icon-192-maskable.png',
  './math/icons/icon-192.png',
  './math/icons/icon-512-maskable.png',
  './math/icons/icon-512.png',
  './math/index.html',
  './math/manifest.json',
  './math/math-song.mp3',
  './math/ms-app.js',
  './math/ms-art.js',
  './math/ms-art-g12.js',
  './math/ms-drill.js',
  './math/ms-drill-g12.js',
  './math/ms-stickers.js',
  './math/unit-addsub.js',
  './math/unit-compare.js',
  './math/unit-g12-1.js',
  './math/unit-g12-2.js',
  './math/unit-g12-3.js',
  './math/unit-g12-4.js',
  './math/unit-g12-5.js',
  './math/unit-g12-6.js',
  './math/unit-nums50.js',
  './math/unit-nums9.js',
  './math/unit-shapes.js',
  './math/units-planned.js',
  './study/',
  './study/daily-data.js',
  './study/daily-strokes.js',
  './study/elem-data.js',
  './study/game-en.js',
  './study/game-h5.js',
  './study/game-h52.js',
  './study/game-h6.js',
  './study/game-h62.js',
  './study/game-h7.js',
  './study/game-h8.js',
  './study/game-j7.js',
  './study/game-ko.js',
  './study/game-num.js',
  './study/game-stroke.js',
  './study/index.html',
  './study/stroke-data.js'
];

function scopedUrl(path) {
  return new URL(path, self.registration.scope).href;
}

/* 설치: 모든 파일을 개별적으로 받아 캐시 (하나가 실패해도 설치는 계속) */
self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(PRECACHE.map(async function (path) {
      const url = scopedUrl(path);
      try {
        const res = await fetch(url, { cache: 'reload' });
        if (res && res.ok) await cache.put(url, res);
      } catch (e) { /* 오프라인이거나 실패한 파일은 건너뜀 */ }
    }));
    await self.skipWaiting();
  })());
});

/* 활성화: 예전 버전 캐시 삭제 + 바로 제어 */
self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.map(function (k) {
      if (k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE_NAME) return caches.delete(k);
      return Promise.resolve();
    }));
    await self.clients.claim();
  })());
});

/* 같은 오리진·같은 사이트 범위인지 확인 */
function inScope(url) {
  return url.origin === self.location.origin &&
    url.pathname.indexOf(new URL(self.registration.scope).pathname) === 0;
}

/* 오프라인 폴백: 요청 URL → 같은 폴더의 index.html 순으로 캐시에서 찾기 */
async function cachedPage(cache, requestUrl) {
  const u = new URL(requestUrl);
  u.search = '';
  u.hash = '';
  let hit = await cache.match(u.href, { ignoreSearch: true });
  if (hit) return hit;
  if (u.pathname.slice(-1) === '/') {
    hit = await cache.match(u.href + 'index.html');
    if (hit) return hit;
  } else {
    hit = await cache.match(u.href + '/index.html');
    if (hit) return hit;
  }
  return cache.match(u.href + '/');
}

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (!inScope(url)) return;

  /* 페이지 이동: 네트워크 우선, 오프라인이면 캐시 */
  if (req.mode === 'navigate') {
    event.respondWith((async function () {
      const cache = await caches.open(CACHE_NAME);
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) {
          try { await cache.put(req, fresh.clone()); } catch (e) {}
        }
        return fresh;
      } catch (e) {
        const hit = await cachedPage(cache, req.url);
        if (hit) return hit;
        return Response.error();
      }
    })());
    return;
  }

  /* 그 밖의 파일: 캐시 우선 + 뒤에서 갱신 */
  event.respondWith((async function () {
    const cache = await caches.open(CACHE_NAME);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) {
      try {
        event.waitUntil((async function () {
          try {
            const fresh = await fetch(req);
            if (fresh && fresh.ok && fresh.type === 'basic') await cache.put(req, fresh.clone());
          } catch (e) {}
        })());
      } catch (e) { /* waitUntil을 늦게 부를 수 없는 환경이면 갱신만 건너뜀 */ }
      return hit;
    }
    try {
      const fresh = await fetch(req);
      if (fresh && fresh.ok && fresh.type === 'basic') {
        try { await cache.put(req, fresh.clone()); } catch (e) {}
      }
      return fresh;
    } catch (e) {
      return Response.error();
    }
  })());
});
