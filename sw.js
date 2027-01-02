/*
  초등 놀이터 서비스 워커 (PWA)
  - GitHub Pages 프로젝트 하위 경로(/<저장소이름>/)에서도 동작하도록 모든 경로는 상대 경로
  - 페이지(navigation): 네트워크 우선 → 실패하면 캐시 폴백 (오프라인에서도 열림)
  - 그 밖의 파일: 캐시 우선 + 백그라운드 갱신 (stale-while-revalidate)
  - 앱 파일을 바꿔 다시 배포할 때는 아래 CACHE_VERSION 숫자를 올려 주세요.
*/
/* v29: 새싹 그림일기 — 🪄 자동 그림 그려주기 ON/OFF(③ 그림 그리기 맨 위 토글 · 일기 내용·날씨·기분·고른 그림 주제를 분석해 동화책풍 컬러 장면을 도화지 배경 레이어로 합성 · 내 손그림 drawOps는 그대로 보존, OFF면 깔끔히 사라짐 · 🔄 다른 느낌으로 · 한 줄 설명 · 카드 미리보기·PNG·인쇄에도 포함 · diary/auto-scene.js 새 파일)
   · ✍️ 획순 연습하기 실기기 인식 수정: 모달 안에서는 펜·손가락 모두 받음(펜만 모드에 손가락이 막히거나 넓은 손가락 접촉(pointer width)이 무시되던 문제 해결 · S펜이 보이면 그때부터 손바닥만 자동 무시) · 실시간 진한 파랑 잉크 선(부드러운 곡선) · 판정 완화(시작·끝 185~235/1000 · 덮음 45% · 닫힌 ㅁ원은 방향 자유·40% · 경로 이탈 여유) · 콕 찍기 거부 유지 · 실패한 선은 빨갛게 보였다 부드럽게 사라지고 이유를 짧게 안내
   · ✍️ 획순 모달을 한자 놀이터 획순처럼: 펜만 모드여도 모달은 손가락+펜 늘 허용 · 번호 동그라미 작게·획 시작점 옆으로 비켜 놓기(캔버스에 그림·터치 가로챔 없음) · 지금 획은 또렷한 노란 획 · 판정 완화(한자 wkValidateStroke 기준) · 모달 전용 실로폰 효과음(획 통과 도→도 상승 딩동·글자 완성 아르페지오·콕 찍기 통~·완주 팡파레, Web Audio 합성) + 무보컬 실로폰 노래 diary/stroke-song.mp3(0.28·loop·열었을 때만·닫으면 정지·🔊/🔇 토글 localStorage)
   · 이전 v28: ✍️ 내 일기 글자 획순 연습하기(읽어보기 결과 바로 아래 버튼 → 한글 조합형·쌍자음·겹받침·숫자 획순 자동 생성, 실제 따라쓰기 판정, 👀 시범 보기·↺ 다시 쓰기·이전/다음 글자, 완료 별 축하)
   · 👀 위 글 보며 쓰기 초슬림 복원: 문장 합치기 칸이 화면에 보일 때만·우측 하단도 아닌 도구막대 바로 아래 아답하게(106~124px)·언제~느낌 전체 한눈에 자동 축소(fitWidth·fitHeight, 내부 스크롤 0)·접기/펼치기·③ 그림 구간과 위쪽 작성 중엔 자동 숨김
   · diary/hangul-strokes.js 새 파일 추가(study/daily-strokes.js 자모 24자 · study/game-num.js 숫자 0~9 획 좌표를 그대로 옮겨 온 독립 모듈)
   · 🌈 육하원칙 가이드(useGuide) OFF일 때도 일반 눈금 종이(네모 칸·십자 보조선·줄 노트)에서 ＋줄/−줄로 본문 줄을 3~20줄까지 조절
   · 🖨️ 인쇄/PDF: 일기 1편 = A4 1장 보장(@page A4 portrait·8mm 여백·190×275mm 안에 비율 유지하며 축소·긴 일기도 1페이지)
   · 🎤 읽어보기: Android Chrome 누적 transcript 중복 제거(mergeSpeechResults) · 🌞 Android 자동 다크모드 반전 방지(color-scheme only light) */
/* v30: 한자 놀이터 — 한자 그림책 홈 중복 카드 슬림화
   · 급수 요약 큰 카드(급수·주 그림책 제목, 한자 N자·그림책 노트 부제, ⭐ 배지, N / M일 완료 · N / M주 완료 문구) 제거 → 1줄 슬림 바(42px): 진행 바 + 7/35일 · ✓ 시작 급수(또는 📍 여기부터) · ↺ 초기화 (급수·별은 헤더·급수 칩에 이미 있음, 8급~5급 공통·진도 초기화 확인 바는 슬림 바 아래)
   · Day 카드 중복 문구 정리: '7 / 35일 완료 · 남은 날 28일' → '남은 날 28일'
   · 한자 그림책 홈 헤더 컴팩트: 🎵 노래 칩을 🔊 옆 40px 아이콘 칩(🎵/🔇)으로 올려 헤더 한 줄(390·360 폰·800 태블릿, 360 이하는 제목 이모지 숨김) — 다른 화면(Day·가이드 등)의 노래 칩은 그대로
   · diary v29(자동 그림·획순 연습) 변경은 그대로 포함 */
/* v31: 한자 놀이터 — 💣 한자 폭탄 게임 '하늘에서 한자 떨어지기' (8급~5급 7개 급수 공용 hanja-rain.js)
   · 급수 게임 화면 '게임 방식' 줄 아래에 주황색 빨간 '💣 폭탄 게임 · 하늘에서 한자 떨어지기' 버튼 추가
   · 지금 고른 범위(10문제·분야별·신출·전체·틀린 것만)를 그대로 읽어 한자가 큰 폭탄을 타고 하늘에서 천천히 떨어져요
   · 위쪽에 하트 ❤️❤️❤️·⭐ 점수·🔥 연속·진행(3/10), 작은 속도 칩 3개(🐢 느리게 12초 기본 · 🐇 보통 8초 · 🚀 빠르게 5초)
   · 아래쪽 2×2 큰 답 버튼(집 가 같은 뜻·소리) — 첫 시도에 틀리면 바로 오답 확정(빨강/초록 강조 · 재도전 없음 · 건너뛰기 없음)
   · 💡 힌트는 눌렀을 때만(떨어짐 잠시 멈춤 · 그림이야기·예시 낱말 · 떨어지는 폭탄을 가리지 않게 반대쪽에 표시)
   · 맞히면 폭탄이 공중에서 별·색종이로 팡! (상승 차임 · '팡! 집 가! +1', 0.85초 뒤 다음 한자)
   · 틀리거나 바닥에 떨어져 펑!! 터지면 꼬리불 점화·빨간 점멸·화면 흔들림·굉음(Web Audio)·진동 · 정답 버튼 초록 강조 + '정답: 집 가' 배너(한자 함께) · 하트 1개 감소
   · 바닥 추락(시간 초과)과 오답 탭 모두 실제 오답(틀린 것만)으로 저장 · 오답노트에 담김 · 퀴즈 '틀린 것만 (N)' 즉시 갱신 · 별·최고 기록도 퀴즈와 같은 규칙
   · 3하트를 다 잃거나 한 바퀴를 다 막으면 결과 화면(점수·최고 연속·틀린 한자·🔄 다시 도전·❌ 틀린 것만 폭탄 게임·← 퀴즈로 돌아가기)
   · 한자 놀이터 게임 보기 화면: 떠 있던 '← 홈' 버튼을 게임 화면을 덮지 않는 전용 상단 바(50px)로 옮겨 '10문제' 등 게임 안 버튼과 겹치던 문제 수정 */
const CACHE_VERSION = 'v31';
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
  './diary/auto-scene.js',
  './diary/favicon-32.png',
  './diary/fonts/Jua-subset.woff2',
  './diary/hangul-strokes.js',
  './diary/icon-192-maskable.png',
  './diary/icon-192.png',
  './diary/icon-512-maskable.png',
  './diary/icon-512.png',
  './diary/index.html',
  './diary/manifest.json',
  './diary/stroke-song.mp3',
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
  './hanja/hanja-rain.js',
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
