/* =====================================================================
   수학 놀이터 — 🧸 스티커 도감 데이터 (39종 · 4개 테마)
   · 2027-01-01: 우주·천체 12종(은하수·태양계·혜성·유성 포함) + 공룡·동물 9종
     + 달콤·놀이 9종 + 보석·수학요정 9종 = 총 39종
   · 각 스티커는 이미 저장된 기록(ms_score_total · ms_q_* · ms_log_* ·
     ms_type_stats · ms_wrongbank)만 보고 판달 수 있는 조건을 가져요.
   · 저장은 ms-app.js 가 새 키 ms_stickers 하나에만 해요 (다른 ms_* 기록은 그대로).
   ===================================================================== */
(function () {
  'use strict';

  function dayDone(s, n) { return (s.dayDone && s.dayDone[n]) ? s.dayDone[n] : 0; }

  window.MS_STICKERS = {
    themes: [
      {
        id: 'space', emoji: '🚀', name: '우주·천체', sub: '로켓을 타고 은하수까지!',
        items: [
          { id: 'sp_rocket', emoji: '🚀', name: '로켓', cond: '첫 문제를 맞히면 열려요!', check: function (s) { return s.okCount >= 1; } },
          { id: 'sp_moon', emoji: '🌙', name: '달', cond: '점수 10점을 모으면 열려요!', check: function (s) { return s.score >= 10; } },
          { id: 'sp_earth', emoji: '🌍', name: '지구', cond: '점수 30점을 모으면 열려요!', check: function (s) { return s.score >= 30; } },
          { id: 'sp_saturn', emoji: '🪐', name: '토성', cond: '점수 50점을 모으면 열려요!', check: function (s) { return s.score >= 50; } },
          { id: 'sp_comet', emoji: '☄️', name: '혜성', cond: '출석 도장을 3일 모으면 열려요!', check: function (s) { return s.attDays >= 3; } },
          { id: 'sp_meteor', emoji: '🌠', name: '유성(별똥별)', cond: '출석 도장을 5일 모으면 열려요!', check: function (s) { return s.attDays >= 5; } },
          { id: 'sp_solar', emoji: '☀️', name: '태양계', cond: '1일 학습지 Day 1을 끝내면 열려요!', check: function (s) { return dayDone(s, 1) >= 1; } },
          { id: 'sp_galaxy', emoji: '🌌', name: '은하수', cond: '1일 학습지 Day 7을 끝내면 열려요!', check: function (s) { return dayDone(s, 7) >= 1; } },
          { id: 'sp_robot', emoji: '🤖', name: '로봇', cond: '초등수학 1-1의 첫 단원을 모두 끝내면 열려요!', check: function (s) { return s.sem11Cleared >= 1; } },
          { id: 'sp_astro', emoji: '👩‍🚀', name: '우주비행사', cond: '초등수학 1-2의 첫 단원을 모두 끝내면 열려요!', check: function (s) { return s.sem12Cleared >= 1; } },
          { id: 'sp_ufo', emoji: '🛸', name: 'UFO', cond: '오답 모아 풀기에서 첫 시도에 맞히면 열려요!', check: function (s) { return s.reviewOk >= 1; } },
          { id: 'sp_telescope', emoji: '🔭', name: '천체망원경', cond: '단원 3개를 모두 끝내면 열려요!', check: function (s) { return s.unitCleared >= 3; } }
        ]
      },
      {
        id: 'dino', emoji: '🦕', name: '공룡·동물', sub: '귀여운 친구들을 모아요',
        items: [
          { id: 'dn_trex', emoji: '🦖', name: '티라노', cond: '점수 100점을 모으면 열려요!', check: function (s) { return s.score >= 100; } },
          { id: 'dn_brachio', emoji: '🦕', name: '브라키오', cond: '점수 200점을 모으면 열려요!', check: function (s) { return s.score >= 200; } },
          { id: 'dn_tricera', emoji: '🦏', name: '트리케라톱스', cond: '점수 300점을 모으면 열려요!', check: function (s) { return s.score >= 300; } },
          { id: 'dn_panda', emoji: '🐼', name: '아기 판다', cond: '출석 도장을 처음 찍으면 열려요!', check: function (s) { return s.attDays >= 1; } },
          { id: 'dn_otter', emoji: '🦦', name: '수달', cond: '출석 도장을 7일 모으면 열려요!', check: function (s) { return s.attDays >= 7; } },
          { id: 'dn_fox', emoji: '🦊', name: '여우', cond: '출석 도장을 14일 모으면 열려요!', check: function (s) { return s.attDays >= 14; } },
          { id: 'dn_owl', emoji: '🦉', name: '부엉이', cond: '오답 3개를 졸업하면 열려요!', check: function (s) { return s.gradTotal >= 3; } },
          { id: 'dn_dolphin', emoji: '🐬', name: '돌고래', cond: '약점을 극복하면 열려요! (같은 유형 연속 3문제 맞힘)', check: function (s) { return s.masteredCount >= 1; } },
          { id: 'dn_butterfly', emoji: '🦋', name: '나비', cond: '출석 도장을 연속 3일 찍으면 열려요!', check: function (s) { return s.attStreak >= 3; } }
        ]
      },
      {
        id: 'sweet', emoji: '🍰', name: '달콤·놀이', sub: '달콤한 간식과 신나는 놀이',
        items: [
          { id: 'sw_cake', emoji: '🍰', name: '딸기케이크', cond: '1일 학습지 Day 2를 끝내면 열려요!', check: function (s) { return dayDone(s, 2) >= 1; } },
          { id: 'sw_donut', emoji: '🍩', name: '도넛', cond: '1일 학습지 Day 3을 끝내면 열려요!', check: function (s) { return dayDone(s, 3) >= 1; } },
          { id: 'sw_icecream', emoji: '🍦', name: '아이스크림', cond: '1일 학습지 Day 4를 끝내면 열려요!', check: function (s) { return dayDone(s, 4) >= 1; } },
          { id: 'sw_cupcake', emoji: '🧁', name: '컵케이크', cond: '1일 학습지 Day 5를 끝내면 열려요!', check: function (s) { return dayDone(s, 5) >= 1; } },
          { id: 'sw_balloon', emoji: '🎈', name: '풍선', cond: '1일 학습지 Day 6을 끝내면 열려요!', check: function (s) { return dayDone(s, 6) >= 1; } },
          { id: 'sw_crown', emoji: '👑', name: '왕관', cond: '점수 500점을 모으면 열려요!', check: function (s) { return s.score >= 500; } },
          { id: 'sw_trophy', emoji: '🏆', name: '트로피', cond: '초등수학 1-1 모든 단원을 끝내면 열려요!', check: function (s) { return s.sem11Total > 0 && s.sem11Cleared >= s.sem11Total; } },
          { id: 'sw_rainbow', emoji: '🌈', name: '무지개', cond: '한 단원의 7일 학습지를 모두 끝내면 열려요!', check: function (s) { return s.weekFull >= 1; } },
          { id: 'sw_clover', emoji: '🍀', name: '네잎클로버', cond: '오답을 모두 졸업해서 오답이 0개가 되면 열려요!', check: function (s) { return s.gradTotal >= 1 && s.bank === 0; } }
        ]
      },
      {
        id: 'gem', emoji: '💎', name: '보석·수학요정', sub: '반짝반짝 보석과 수학 친구들',
        items: [
          { id: 'gm_ruby', emoji: '❤️', name: '루비', cond: '문제를 10개 맞히면 열려요!', check: function (s) { return s.okCount >= 10; } },
          { id: 'gm_sapphire', emoji: '💙', name: '사파이어', cond: '문제를 30개 맞히면 열려요!', check: function (s) { return s.okCount >= 30; } },
          { id: 'gm_emerald', emoji: '💚', name: '에메랄드', cond: '문제를 50개 맞히면 열려요!', check: function (s) { return s.okCount >= 50; } },
          { id: 'gm_diamond', emoji: '💎', name: '다이아', cond: '문제를 100개 맞히면 열려요!', check: function (s) { return s.okCount >= 100; } },
          { id: 'gm_goldstar', emoji: '🌟', name: '황금별', cond: '점수 1,000점을 모으면 열려요! (보상 티켓!)', check: function (s) { return s.score >= 1000; } },
          { id: 'gm_wand', emoji: '🪄', name: '마법지팡이', cond: '약점 보강 문제를 풀면 열려요!', check: function (s) { return s.weakDrill >= 1; } },
          { id: 'gm_clockfairy', emoji: '⏰', name: '시계요정', cond: '문제를 50개 풀면 열려요!', check: function (s) { return s.answered >= 50; } },
          { id: 'gm_shapedoc', emoji: '📐', name: '도형박사', cond: '"여러 가지 모양" 단원을 모두 끝내면 열려요!', check: function (s) { return !!s.shapesDone; } },
          { id: 'gm_mathchamp', emoji: '🏅', name: '수학챔피언', cond: '초등수학 1-1·1-2 전 단원(11개)을 모두 끝내면 열려요!', check: function (s) { return s.unitTotal > 0 && s.unitCleared >= s.unitTotal; } }
        ]
      }
    ]
  };
})();
