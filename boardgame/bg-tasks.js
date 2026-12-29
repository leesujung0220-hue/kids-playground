/* 미션·퍼즐 정의와 진행 로직 (DOM 없음) */
var Tasks = (function () {
  'use strict';

  var B = 1, W = 2;

  /* ---------------- 정의 ---------------- */
  var DEF = {
    omok: {
      missions: [
        {
          id: 'm1', title: '가로로 다섯 개',
          tip: '빈 칸을 눌러서 내 돌을 놓아요. 가로로 다섯 개를 쭉 이어 보세요!',
          goal: '가로 5개를 이으면 성공!',
          base: [[2, 4, B], [3, 4, B]], glow: [[4, 4], [5, 4], [6, 4]],
          answers: [[4, 4], [5, 4], [6, 4]],
          judge: function (s) { return Omok.hasLine(s.b, 9, B, 'h'); },
          hint: [[4, 4], [5, 4], [6, 4]]
        },
        {
          id: 'm2', title: '세로로 다섯 개',
          tip: '이번엔 위아래로! 세로로 다섯 개를 이어 보세요.',
          goal: '세로 5개를 이으면 성공!',
          base: [[4, 2, B], [4, 3, B]], glow: [[4, 4], [4, 5], [4, 6]],
          answers: [[4, 4], [4, 5], [4, 6]],
          judge: function (s) { return Omok.hasLine(s.b, 9, B, 'v'); },
          hint: [[4, 4], [4, 5], [4, 6]]
        },
        {
          id: 'm3', title: '비스듬히 다섯 개',
          tip: '비스듬히(대각선)로도 이을 수 있어요. 다섯 개를 이어 봐요!',
          goal: '대각선 5개를 이으면 성공!',
          base: [[2, 2, B], [3, 3, B]], glow: [[4, 4], [5, 5], [6, 6]],
          answers: [[4, 4], [5, 5], [6, 6]],
          judge: function (s) { return Omok.hasLine(s.b, 9, B, 'd1') || Omok.hasLine(s.b, 9, B, 'd2'); },
          hint: [[4, 4], [5, 5], [6, 6]]
        },
        {
          id: 'm4', title: '상대 4개 막기',
          tip: '흰 돌이 다섯 개가 되기 전에! 흰 돌 사이 빈 칸을 막아 보세요.',
          goal: '흰 돌이 이기지 못하게 막으면 성공!',
          base: [[2, 4, W], [3, 4, W], [5, 4, W], [6, 4, W], [0, 0, B]],
          glow: [[4, 4]],
          answers: [[4, 4]],
          judge: function (s, mv) {
            if (mv.x === 4 && mv.y === 4) return true;
            return Omok.winningPoints(s.b, 9, W).length === 0;
          },
          hint: [[4, 4]]
        }
      ],
      puzzles: [
        {
          id: 'p1', title: '한 수로 이기기',
          tip: '내 돌이 네 개! 한 칸만 더 놓으면 이겨요. 어디에 놓을까요?',
          goal: '한 수로 5개를 만들면 성공!',
          base: [[2, 4, B], [3, 4, B], [4, 4, B], [5, 4, B], [3, 3, W], [4, 3, W], [5, 3, W]],
          look: [[2, 4], [3, 4], [4, 4], [5, 4]],
          answers: [[6, 4]],
          judge: function (s, mv) { return !!Omok.winLine(s.b, 9, mv.x, mv.y, B); },
          hint: [[6, 4]]
        },
        {
          id: 'p2', title: '흰 돌 4개 막기',
          tip: '흰 돌이 이으려고 해요. 이기는 자리를 먼저 막아 주세요!',
          goal: '흰 돌의 5개를 막으면 성공!',
          base: [[2, 2, W], [3, 2, W], [4, 2, W], [5, 2, W], [1, 2, B], [4, 4, B], [5, 5, B]],
          look: [[2, 2], [3, 2], [4, 2], [5, 2]],
          answers: [[6, 2]],
          judge: function (s) { return Omok.winningPoints(s.b, 9, W).length === 0; },
          hint: [[6, 2]]
        },
        {
          id: 'p3', title: '흰 돌 3개 막기',
          tip: '흰 돌 세 개가 자라고 있어요. 양쪽 끝 중 한 곳을 막아 보세요.',
          goal: '흰 돌이 크지 못하게 막으면 성공!',
          base: [[3, 6, W], [4, 6, W], [5, 6, W], [7, 2, B], [7, 3, B], [2, 2, B]],
          look: [[3, 6], [4, 6], [5, 6]],
          answers: [[6, 6]],
          judge: function (s) { return Omok.openFourPoints(s.b, 9, W).length === 0; },
          hint: [[2, 6], [6, 6]]
        },
        {
          id: 'p4', title: '비스듬히 이기기',
          tip: '비스듬히 네 개가 모였어요. 한 칸만 더!',
          goal: '대각선 5개로 이기면 성공!',
          base: [[2, 2, B], [3, 3, B], [4, 4, B], [5, 5, B], [2, 3, W], [3, 4, W], [4, 5, W]],
          look: [[2, 2], [3, 3], [4, 4], [5, 5]],
          answers: [[6, 6]],
          judge: function (s, mv) { return !!Omok.winLine(s.b, 9, mv.x, mv.y, B); },
          hint: [[6, 6], [1, 1]]
        }
      ]
    },

    go: {
      missions: [
        {
          id: 'm1', title: '숨구멍 세기',
          tip: '돌 옆의 빈 칸이 숨구멍(활로)이에요. 점선 칸을 모두 눌러 세어 보세요!',
          goal: '가운데 4개 · 변 3개 · 귀 2개를 세면 성공!',
          rounds: [[4, 4], [4, 0], [0, 0]],
          kind: 'liberties'
        },
        {
          id: 'm2', title: '잡기 직전!',
          tip: '흰 돌 숨구멍을 하나만 남기면 "잡기 직전(단수)"이에요. 하나 남겨 보세요!',
          goal: '흰 돌 숨구멍을 1개로 만들면 성공!',
          base: [[3, 4, B], [5, 4, B], [3, 5, B], [5, 5, B], [4, 4, W], [4, 5, W]],
          glow: [[4, 3], [4, 6]],
          answers: [[4, 3]],
          judge: function (s) { return Go.group(s.b, 9, 4, 4).libs.length === 1; },
          hint: [[4, 3], [4, 6]]
        },
        {
          id: 'm3', title: '돌 따먹기',
          tip: '흰 돌 숨구멍이 딱 하나! 그 자리에 놓으면 흰 돌을 잡아요.',
          goal: '흰 돌을 잡으면 성공!',
          base: [[3, 4, B], [5, 4, B], [4, 3, B], [4, 4, W]],
          glow: [[4, 5]],
          answers: [[4, 5]],
          judge: function (s) { return (s.info.captured || 0) >= 1; },
          hint: [[4, 5]]
        },
        {
          id: 'm4', title: '내 집 만들기',
          tip: '빈 칸을 내 돌로 빙 둘러싸면 내 집이 돼요. 마지막 한 칸을 채워 봐요!',
          goal: '집 한 칸을 만들면 성공!',
          base: [[1, 0, B], [2, 1, B], [1, 2, B]],
          glow: [[0, 1]],
          answers: [[0, 1]],
          judge: function (s) {
            var nb = [[0, 1], [2, 1], [1, 0], [1, 2]];
            if (s.b[1 * 9 + 1] !== 0) return false;
            for (var i = 0; i < 4; i++) if (s.b[nb[i][1] * 9 + nb[i][0]] !== B) return false;
            return true;
          },
          hint: [[0, 1]]
        },
        {
          id: 'm5', title: '놓을 수 없는 자리',
          tip: '흰 돌이 빙 둘러싼 가운데는 숨구멍이 0개! 그런 곳엔 못 놓아요. 놓을 수 있는 곳을 찾아보세요.',
          goal: '놓을 수 있는 곳에 돌을 놓으면 성공!',
          base: [[3, 3, W], [4, 3, W], [5, 3, W], [3, 4, W], [5, 4, W], [3, 5, W], [4, 5, W], [5, 5, W]],
          glow: [[4, 4]],
          answers: [[4, 4], [4, 2]],
          judge: function (s) { return !!s.info.lastLegal; },
          hint: [[4, 4], [4, 2]]
        }
      ],
      puzzles: [
        {
          id: 'p1', title: '한 수로 잡기 (1개)',
          tip: '흰 돌 숨구멍이 하나예요. 그 자리에 놓아서 잡아 보세요!',
          goal: '흰 돌 1개를 잡으면 성공!',
          base: [[3, 4, B], [4, 3, B], [5, 4, B], [4, 4, W]],
          look: [[4, 4]],
          answers: [[4, 5]],
          judge: function (s) { return (s.info.captured || 0) >= 1; },
          hint: [[4, 5]]
        },
        {
          id: 'p2', title: '한 수로 잡기 (2개)',
          tip: '흰 돌 두 개가 나란히 있어요. 숨구멍이 하나! 어디에 놓을까요?',
          goal: '흰 돌 2개를 잡으면 성공!',
          base: [[3, 4, B], [4, 3, B], [5, 3, B], [6, 4, B], [5, 5, B], [4, 4, W], [5, 4, W]],
          look: [[4, 4], [5, 4]],
          answers: [[4, 5]],
          judge: function (s) { return (s.info.captured || 0) >= 2; },
          hint: [[4, 5], [5, 5]]
        },
        {
          id: 'p3', title: '한 수로 잡기 (3개)',
          tip: '흰 돌 세 개! 숨구멍은 딱 하나만 남았어요.',
          goal: '흰 돌 3개를 잡으면 성공!',
          base: [[3, 4, B], [7, 4, B], [4, 3, B], [5, 3, B], [6, 3, B], [4, 5, B], [6, 5, B],
                 [4, 4, W], [5, 4, W], [6, 4, W]],
          look: [[4, 4], [5, 4], [6, 4]],
          answers: [[5, 5]],
          judge: function (s) { return (s.info.captured || 0) >= 3; },
          hint: [[5, 5]]
        },
        {
          id: 'p4', title: '귀에서 잡기',
          tip: '구석에 있는 흰 돌 두 개, 숨구멍이 하나예요. 잡아 보세요!',
          goal: '흰 돌 2개를 잡으면 성공!',
          base: [[1, 1, B], [0, 2, B], [0, 0, W], [0, 1, W]],
          look: [[0, 0], [0, 1]],
          answers: [[1, 0]],
          judge: function (s) { return (s.info.captured || 0) >= 2; },
          hint: [[1, 0]]
        }
      ]
    },

    chess: {
      missions: [
        {
          id: 'm1', title: '폰 — 앞으로 한 칸',
          tip: '폰은 앞으로 한 칸! 처음엔 두 칸도 가요. 별을 모두 밟아 보세요.',
          goal: '별을 모두 주우면 성공!',
          kind: 'stars', piece: { t: 'P', x: 4, y: 6 }, stars: [[4, 5], [4, 4]],
          answers: [[[4, 6], [4, 5]], [[4, 5], [4, 4]]]
        },
        {
          id: 'm2', title: '룩 — 십자로 쭉',
          tip: '룩은 위아래·양옆으로 쭉! 별 네 개를 주우세요.',
          goal: '별 4개를 주우면 성공!',
          kind: 'stars', piece: { t: 'R', x: 3, y: 4 }, stars: [[3, 1], [3, 6], [0, 4], [7, 4]],
          answers: [[[3, 4], [3, 1]], [[3, 1], [3, 6]], [[3, 6], [3, 4]], [[3, 4], [0, 4]], [[0, 4], [7, 4]]]
        },
        {
          id: 'm3', title: '비숍 — 비스듬히',
          tip: '비숍은 비스듬히만 가요. 별 세 개를 주우세요.',
          goal: '별 3개를 주우면 성공!',
          kind: 'stars', piece: { t: 'B', x: 4, y: 4 }, stars: [[6, 2], [2, 2], [6, 6]],
          answers: [[[4, 4], [6, 2]], [[6, 2], [4, 4]], [[4, 4], [2, 2]], [[2, 2], [6, 6]]]
        },
        {
          id: 'm4', title: '나이트 — ㄱ자 점프',
          tip: '나이트는 ㄱ자로 점프해요. 다른 말을 뛰어넘을 수 있어요!',
          goal: '별 3개를 주우면 성공!',
          kind: 'stars', piece: { t: 'N', x: 4, y: 4 }, stars: [[5, 2], [6, 3], [6, 5]],
          answers: [[[4, 4], [5, 2]], [[5, 2], [7, 3]], [[7, 3], [6, 5]], [[6, 5], [4, 4]], [[4, 4], [6, 3]]]
        },
        {
          id: 'm5', title: '퀸 — 십자 + 비스듬히',
          tip: '퀸은 룩처럼도, 비숍처럼도 갈 수 있어요. 제일 힘이 세요!',
          goal: '별 4개를 주우면 성공!',
          kind: 'stars', piece: { t: 'Q', x: 3, y: 3 }, stars: [[3, 0], [6, 3], [0, 3], [0, 0]],
          answers: [[[3, 3], [3, 0]], [[3, 0], [3, 3]], [[3, 3], [6, 3]], [[6, 3], [0, 3]], [[0, 3], [0, 0]]]
        },
        {
          id: 'm6', title: '킹 — 한 칸씩',
          tip: '킹은 한 칸씩만 움직여요. 대신 잡히면 안 된단 걸 기억해요!',
          goal: '별 3개를 주우면 성공!',
          kind: 'stars', piece: { t: 'K', x: 4, y: 4 }, stars: [[4, 3], [5, 4], [3, 5]],
          answers: [[[4, 4], [4, 3]], [[4, 3], [5, 4]], [[5, 4], [4, 5]], [[4, 5], [3, 5]]]
        }
      ],
      puzzles: [
        {
          id: 'p1', title: '한 수로 잡기',
          tip: '흰 퀸으로 검은 룩을 잡아 보세요!',
          goal: '룩을 잡으면 성공!',
          kind: 'chess', turn: 'w',
          pieces: [['Q', 'w', 3, 3], ['K', 'w', 0, 7], ['r', 'b', 6, 3], ['k', 'b', 7, 0]],
          look: [[6, 3]],
          answers: [[[3, 3], [6, 3]]],
          judge: function (st, mv) { return st.capturedPiece === 'r' && mv.to.x === 6 && mv.to.y === 3; },
          hint: [[6, 3]]
        },
        {
          id: 'p2', title: '한 수로 체크!',
          tip: '검은 왕을 공격해 보세요. 왕이 공격받으면 "체크"!',
          goal: '한 수로 체크를 하면 성공!',
          kind: 'chess', turn: 'w',
          pieces: [['Q', 'w', 3, 4], ['K', 'w', 0, 7], ['k', 'b', 4, 0]],
          look: [[4, 0]],
          answers: [[[3, 4], [4, 4]]],
          judge: function (st) { return Chess.inCheck(st, 'b'); },
          hint: [[4, 4]]
        },
        {
          id: 'p3', title: '한 수로 체크메이트',
          tip: '왕이 도망갈 곳도 없게 만들면 "체크메이트"! 한 수로 끝내 보세요.',
          goal: '한 수 체크메이트를 만들면 성공!',
          kind: 'chess', turn: 'w',
          pieces: [['Q', 'w', 2, 1], ['B', 'w', 0, 5], ['K', 'w', 0, 7], ['k', 'b', 4, 0]],
          look: [[4, 0]],
          answers: [[[2, 1], [4, 1]]],
          judge: function (st) { return Chess.statusOf(st) === 'checkmate'; },
          hint: [[4, 1]]
        },
        {
          id: 'p4', title: '나이트로 잡기',
          tip: '나이트는 ㄱ자로 점프해서 잡아요. 비숍을 잡아 보세요!',
          goal: '비숍을 잡으면 성공!',
          kind: 'chess', turn: 'w',
          pieces: [['N', 'w', 4, 4], ['K', 'w', 7, 7], ['b', 'b', 5, 2], ['k', 'b', 0, 0]],
          look: [[5, 2]],
          answers: [[[4, 4], [5, 2]]],
          judge: function (st, mv) { return mv.to.x === 5 && mv.to.y === 2 && st.capturedPiece === 'b'; },
          hint: [[5, 2]]
        }
      ]
    },

    othello: {
      missions: [
        {
          id: 'm1', title: '가로로 끼워 뒤집기',
          tip: '내 돌과 내 돌 사이에 상대 돌을 끼우면 뒤집혀요. 가로로 한 번!',
          goal: '가로로 뒤집으면 성공!',
          base: [[2, 3, B], [3, 3, W]],
          answers: [[4, 3]],
          judge: function (s) { return s.info.flips >= 1 && s.info.dirIdx.indexOf('가로') >= 0; },
          hint: [[4, 3]]
        },
        {
          id: 'm2', title: '세로·비스듬히 뒤집기',
          tip: '가로만 되는 게 아니에요! 위아래로도, 비스듬히도 뒤집혀요.',
          goal: '세로나 대각선으로 뒤집으면 성공!',
          base: [[1, 1, B], [2, 2, W], [6, 1, B], [6, 2, W]],
          answers: [[6, 3]],
          judge: function (s) {
            return s.info.flips >= 1 && (s.info.dirIdx.indexOf('세로') >= 0 || s.info.dirIdx.indexOf('대각선') >= 0);
          },
          hint: [[6, 3], [3, 3]]
        },
        {
          id: 'm3', title: '한 번에 많이 뒤집기',
          tip: '끼우는 돌이 많을수록 더 많이 뒤집혀요. 세 개를 한 번에!',
          goal: '한 번에 3개를 뒤집으면 성공!',
          base: [[1, 4, B], [2, 4, W], [3, 4, W], [4, 4, W], [1, 6, B], [2, 6, W]],
          answers: [[5, 4]],
          judge: function (s) { return s.info.flips >= 3; },
          hint: [[5, 4]]
        },
        {
          id: 'm4', title: '모서리를 차지해요',
          tip: '모서리(귀퉁이)는 한 번 잡으면 안 뒤집혀요. 아주 좋은 자리!',
          goal: '모서리에 놓으면 성공!',
          base: [[2, 2, B], [1, 1, W]],
          answers: [[0, 0]],
          judge: function (s) {
            return (s.info.lastX === 0 || s.info.lastX === 7) && (s.info.lastY === 0 || s.info.lastY === 7);
          },
          hint: [[0, 0]]
        }
      ],
      puzzles: [
        {
          id: 'p1', title: '제일 많이 뒤집는 한 수',
          tip: '어디에 놓으면 제일 많이 뒤집힐까요? 숫자를 보고 골라요!',
          goal: '한 번에 4개를 뒤집으면 성공!',
          base: [[0, 2, B], [1, 2, W], [2, 2, W], [3, 2, W], [4, 2, W], [0, 6, B], [1, 6, W], [2, 6, W]],
          best: 4,
          answers: [[5, 2]],
          judge: function (s) { return s.info.flips >= 4; },
          hint: [[5, 2]]
        },
        {
          id: 'p2', title: '모서리를 차지!',
          tip: '모서리는 딱 한 개만 뒤집혀도 아주 좋아요. 모서리를 골라 보세요.',
          goal: '모서리에 놓으면 성공!',
          base: [[2, 2, B], [1, 1, W], [5, 0, B], [6, 0, W], [0, 4, B], [1, 4, W], [2, 4, W], [3, 4, W]],
          answers: [[0, 0]],
          judge: function (s) {
            return (s.info.lastX === 0 || s.info.lastX === 7) && (s.info.lastY === 0 || s.info.lastY === 7);
          },
          hint: [[0, 0]]
        },
        {
          id: 'p3', title: '세로로 많이 뒤집기',
          tip: '위아래로 길게 끼우면 많이 뒤집혀요. 어디에 놓을까요?',
          goal: '한 번에 3개를 뒤집으면 성공!',
          base: [[6, 0, B], [6, 1, W], [6, 2, W], [6, 3, W], [0, 6, B], [1, 6, W], [2, 6, W]],
          best: 3,
          answers: [[6, 4]],
          judge: function (s) { return s.info.flips >= 3; },
          hint: [[6, 4]]
        },
        {
          id: 'p4', title: '두 방향에서 동시에',
          tip: '한 수로 두 방향이 같이 뒤집힐 수도 있어요. 찾아보세요!',
          goal: '두 방향에서 뒤집으면 성공!',
          base: [[2, 4, B], [3, 4, W], [4, 2, B], [4, 3, W], [0, 6, B], [1, 6, W], [2, 6, W]],
          answers: [[4, 4]],
          judge: function (s) { return s.info.dirs >= 2; },
          hint: [[4, 4]]
        }
      ]
    }
  };

  /* ---------------- 세션 만들기 ---------------- */
  function emptyBoard(n) { var b = []; for (var i = 0; i < n * n; i++) b.push(0); return b; }

  function snapshotOf(s) {
    return { b: s.b.slice(), last: s.last, glow: s.glow.slice(), info: JSON.parse(JSON.stringify(s.info)), solved: s.solved, msg: s.msg };
  }

  /* 돌/디스크 게임 (오목·바둑·오셀로) 미션·퍼즐 */
  function stoneTask(game, kind, def) {
    var n = def.size || (game === 'othello' ? 8 : 9);
    var s = {
      game: game, kind: kind, id: def.id, title: def.title, tip: def.tip, goalText: def.goal,
      size: n, boardKind: game === 'othello' ? 'discs' : 'stones',
      stars: [], glow: [], marks: {}, last: null, selected: null, dots: [],
      info: {}, solved: false, msg: '', hintUsed: false, history: []
    };
    s.reset = function () {
      s.b = emptyBoard(n);
      var base = def.base || [];
      for (var i = 0; i < base.length; i++) s.b[base[i][1] * n + base[i][0]] = base[i][2];
      s.glow = []; /* 자동 힌트 없음 — 💡 힌트 버튼(s.hint)을 눌렀을 때만 반짝인다 */
      s.marks = {}; s.last = null; s.solved = false; s.msg = ''; s.lastWrong = false;
      s.info = { captured: 0, flips: 0, dirs: 0, dirIdx: [], tries: 0, lastX: -1, lastY: -1, lastLegal: false, lastCaptured: 0 };
      s.history = [];
    };
    function key(x, y) { return x + ',' + y; }
    function inList(list, x, y) {
      for (var i = 0; i < list.length; i++) if (list[i][0] === x && list[i][1] === y) return true;
      return false;
    }
    s.cell = function (x, y) {
      var i = y * n + x;
      return {
        disc: s.b[i], piece: '', star: false,
        glow: inList(s.glow, x, y), dot: inList(s.dots, x, y),
        last: !!s.last && s.last[0] === x && s.last[1] === y,
        mark: s.marks[key(x, y)] || ''
      };
    };
    s.tap = function (x, y) {
      if (s.solved) return { ok: false, msg: '이미 성공했어요!' };
      if (x < 0 || y < 0 || x >= n || y >= n) return { ok: false, msg: '' };
      var h = snapshotOf(s);
      s.glow = []; /* 한 수 두면 힌트 반짝임 해제 */
      var mv = { x: x, y: y };
      var autoUndo = (kind === 'puzzle') || game === 'othello';
      if (game === 'omok') {
        if (s.b[y * n + x] !== 0) return { ok: false, msg: '여긴 이미 돌이 있어요' };
        s.b[y * n + x] = B;
        s.last = [x, y];
      } else if (game === 'go') {
        var res = Go.tryMove({ n: n, b: s.b, turn: B, koKey: null }, x, y);
        if (!res.ok) {
          s.history.push(h);
          return { ok: false, msg: res.reason === 'suicide' ? '숨구멍이 하나도 없어서 여기엔 못 놓아요!' : '여기엔 놓을 수 없어요' };
        }
        s.b = res.state.b;
        s.last = [x, y];
        s.info.captured += res.captured.length;
        s.info.lastCaptured = res.captured.length;
        s.info.lastLegal = true;
      } else if (game === 'othello') {
        var m = Othello.flipsAt(s.b, n, x, y, B);
        if (!m) return { ok: false, msg: '여기엔 못 놓아요. 내 돌 옆에 놓아야 뒤집혀요!' };
        var ap = Othello.apply(s.b, n, x, y, B);
        s.b = ap.b;
        s.last = [x, y];
        s.info.flips = m.flips.length;
        s.info.dirs = m.dirs;
        s.info.dirIdx = m.dirIdx;
        s.info.lastX = x; s.info.lastY = y;
      }
      s.info.tries++;
      var ok = false, msg = '';
      try { ok = !!def.judge(s, mv); } catch (e) { ok = false; }
      if (ok) {
        s.solved = true;
        s.lastWrong = false;
        s.msg = '참 잘했어요! ⭐';
        s.glow = [];
        return { ok: true, solved: true, msg: s.msg };
      }
      s.lastWrong = true;
      if (autoUndo) {
        var info = JSON.parse(JSON.stringify(s.info));
        s.b = h.b.slice(); s.last = h.last; s.glow = [];
        s.info = info;
        s.marks = {};
        var why = def.wrong || '조금 달라요. 힌트를 눌러 볼까요?';
        if (game === 'othello' && s.info.flips) why = s.info.flips + '개 뒤집혔어요. ' + (def.wrong || '다른 자리를 찾아볼까요?');
        s.msg = why;
        if (game === 'go' && s.info.learnedSuicide) s.msg = s.info.learnedSuicide;
        return { ok: false, solved: false, msg: s.msg };
      }
      s.msg = def.wrong || '아직이에요. 조금만 더!';
      s.history.push(h);
      return { ok: true, solved: false, msg: s.msg };
    };
    s.undo = function () {
      if (!s.history.length) { s.reset(); return true; }
      var h = s.history.pop();
      s.b = h.b.slice(); s.last = h.last; s.glow = []; s.info = h.info; s.solved = false; s.msg = '';
      return true;
    };
    s.hint = function () {
      s.hintUsed = true;
      s.glow = (def.hint || def.glow || def.look || []).slice();
      s.msg = '반짝이는 칸을 눌러 봐요!';
      return s.msg;
    };
    s.reset();
    return s;
  }

  /* 바둑 숨구멍 세기 */
  function libertiesTask(def) {
    var n = 9;
    var s = {
      game: 'go', kind: 'mission', id: def.id, title: def.title, tip: def.tip, goalText: def.goal,
      size: n, boardKind: 'stones', stars: [], glow: [], marks: {}, last: null,
      selected: null, dots: [], info: {}, solved: false, msg: '', round: 0, history: []
    };
    s.reset = function () {
      s.round = 0; s.solved = false; s.msg = ''; s.marks = {}; s.info = { found: [], need: 0 };
      buildRound();
    };
    function buildRound() {
      s.b = emptyBoard(n);
      var r = def.rounds[s.round];
      s.b[r[1] * n + r[0]] = B;
      s.stone = [r[0], r[1]];
      s.marks = {};
      s.info.need = Go.libertiesOf(s.b, n, r[0], r[1]).length;
      s.info.found = [];
      s.glow = [];
      s.last = null;
    }
    s.cell = function (x, y) {
      var i = y * n + x;
      var gl = false;
      for (var q = 0; q < s.glow.length; q++) if (s.glow[q][0] === x && s.glow[q][1] === y) gl = true;
      return {
        disc: s.b[i], piece: '', star: false, glow: gl, dot: false,
        last: !!s.stone && s.stone[0] === x && s.stone[1] === y,
        mark: s.marks[x + ',' + y] || ''
      };
    };
    s.tap = function (x, y) {
      if (s.solved) return { ok: false, msg: '' };
      s.glow = []; /* 누르면 힌트 반짝임 해제 */
      var libs = Go.libertiesOf(s.b, n, s.stone[0], s.stone[1]);
      var k = y * n + x;
      var isLib = libs.indexOf(k) >= 0;
      if (s.b[k] !== 0 && !isLib) {
        if (x === s.stone[0] && y === s.stone[1]) return { ok: false, msg: '이 돌이 내 돌이에요. 옆의 빈 칸을 눌러요!' };
        return { ok: false, msg: '옆칸 빈 곳을 눌러 보세요' };
      }
      if (!isLib) {
        s.lastWrong = true;
        s.marks[x + ',' + y] = 'no';
        s.msg = '이 칸은 돌 옆이 아니에요. 돌과 붙은 빈 칸을 눌러요!';
        return { ok: false, msg: s.msg };
      }
      if (s.marks[x + ',' + y] === 'ok') {
        s.msg = '이미 센 칸이에요. 다른 빈 칸을 찾아보세요!';
        return { ok: false, msg: s.msg };
      }
      s.marks[x + ',' + y] = 'ok';
      s.info.found.push(k);
      var left = s.info.need - s.info.found.length;
      s.msg = left > 0 ? '좋아요! 숨구멍 ' + s.info.found.length + '개 찾았어요. ' + left + '개 더!' : '';
      if (left > 0) return { ok: true, msg: s.msg };
      /* 라운드 끝 */
      s.round++;
      if (s.round >= def.rounds.length) {
        s.solved = true; s.msg = '숨구멍을 다 셌어요! ⭐';
        return { ok: true, solved: true, msg: s.msg };
      }
      buildRound();
      s.msg = '이번엔 여기 돌! 숨구멍을 세어 보세요.';
      return { ok: true, solved: false, msg: s.msg };
    };
    s.undo = function () {
      var f = s.info.found;
      if (!f.length) { if (s.round > 0) { s.round--; buildRound(); } return true; }
      var lastIdx = f.pop();
      var kk = lastIdx;
      delete s.marks[(kk % n) + ',' + Math.floor(kk / n)];
      return true;
    };
    s.hint = function () {
      var libs = Go.libertiesOf(s.b, n, s.stone[0], s.stone[1]);
      var pts = [];
      for (var i = 0; i < libs.length; i++) {
        var x = libs[i] % n, y = Math.floor(libs[i] / n);
        if (s.marks[x + ',' + y] !== 'ok') pts.push([x, y]);
      }
      s.glow = pts;
      s.msg = '반짝이는 칸이 숨구멍이에요!';
      return s.msg;
    };
    s.reset();
    return s;
  }

  /* 체스 말 움직임 미션 (별 줍기) */
  function starTask(def) {
    var s = {
      game: 'chess', kind: 'mission', id: def.id, title: def.title, tip: def.tip, goalText: def.goal,
      size: 8, boardKind: 'chess', stars: [], glow: [], marks: {}, last: null,
      selected: null, dots: [], info: {}, solved: false, msg: '', history: []
    };
    s.reset = function () {
      s.b = Chess.emptyBoard();
      var p = def.piece;
      s.b[p.y * 8 + p.x] = p.t;
      s.piece = { t: p.t, x: p.x, y: p.y };
      s.stars = def.stars.map(function (a) { return [a[0], a[1]]; });
      s.info = { collected: 0, total: def.stars.length };
      s.selected = null; s.dots = []; s.last = null; s.solved = false; s.glow = []; s.msg = '';
      s.lastWrong = false; s.history = [];
    };
    s.state = function () { return { b: s.b, turn: 'w', last: s.last }; };
    s.cell = function (x, y) {
      var i = y * 8 + x, star = false;
      for (var k = 0; k < s.stars.length; k++) if (s.stars[k][0] === x && s.stars[k][1] === y) star = true;
      var dot = false;
      for (var d = 0; d < s.dots.length; d++) if (s.dots[d].x === x && s.dots[d].y === y) dot = true;
      var gl = false;
      for (var q = 0; q < s.glow.length; q++) if (s.glow[q][0] === x && s.glow[q][1] === y) gl = true;
      return {
        disc: 0, piece: s.b[i], star: star, glow: gl, dot: dot,
        last: !!s.last && s.last[0] === x && s.last[1] === y,
        selected: !!s.selected && s.selected.x === x && s.selected.y === y,
        mark: ''
      };
    };
    s.tap = function (x, y) {
      if (s.solved) return { ok: false, msg: '' };
      s.glow = []; /* 누르면 힌트 반짝임 해제 */
      var i = y * 8 + x;
      if (s.selected) {
        var okTarget = false;
        for (var d = 0; d < s.dots.length; d++) if (s.dots[d].x === x && s.dots[d].y === y) okTarget = true;
        if (okTarget) {
          s.history.push({ b: s.b.slice(), stars: s.stars.map(function (a) { return [a[0], a[1]]; }), piece: { t: s.piece.t, x: s.piece.x, y: s.piece.y }, info: JSON.parse(JSON.stringify(s.info)), last: s.last });
          s.b[s.piece.y * 8 + s.piece.x] = 0;
          s.b[i] = s.piece.t;
          s.piece.x = x; s.piece.y = y;
          s.last = [x, y]; s.selected = null; s.dots = [];
          for (var k = s.stars.length - 1; k >= 0; k--) {
            if (s.stars[k][0] === x && s.stars[k][1] === y) {
              s.stars.splice(k, 1);
              s.info.collected++;
            }
          }
          if (!s.stars.length) {
            s.solved = true; s.msg = '별을 다 주웠어요! ⭐';
            return { ok: true, solved: true, msg: s.msg };
          }
          s.msg = '별 ' + s.info.collected + '/' + s.info.total + '개! 이어서 주워 보세요.';
          return { ok: true, msg: s.msg };
        }
        s.selected = null; s.dots = [];
      }
      if (s.b[i] === s.piece.t) {
        s.selected = { x: x, y: y };
        var mv = Chess.movesRaw({ b: s.b, turn: 'w' }, x, y);
        s.dots = mv;
        s.msg = '초록 점으로 갈 수 있어요.';
        return { ok: true, msg: s.msg, select: true };
      }
      s.msg = '내 말(별을 주는 말)을 먼저 눌러요!';
      return { ok: false, msg: s.msg };
    };
    s.undo = function () {
      if (!s.history.length) { s.reset(); return true; }
      var h = s.history.pop();
      s.b = h.b.slice(); s.stars = h.stars; s.piece = h.piece; s.info = h.info; s.last = h.last;
      s.selected = null; s.dots = []; s.solved = false; s.msg = '';
      return true;
    };
    s.hint = function () {
      s.msg = '내 말을 누르면 갈 수 있는 칸이 초록 점으로 보여요!';
      if (!s.selected) { s.glow = [[s.piece.x, s.piece.y]]; }
      else { s.glow = s.dots.map(function (d) { return [d.x, d.y]; }); }
      return s.msg;
    };
    s.reset();
    return s;
  }

  /* 체스 퍼즐 (한 수) */
  function chessPuzzleTask(def) {
    var s = {
      game: 'chess', kind: 'puzzle', id: def.id, title: def.title, tip: def.tip, goalText: def.goal,
      size: 8, boardKind: 'chess', stars: [], glow: [], marks: {}, last: null,
      selected: null, dots: [], info: {}, solved: false, msg: '', history: []
    };
    s.reset = function () {
      var b = Chess.emptyBoard();
      for (var i = 0; i < def.pieces.length; i++) {
        var p = def.pieces[i];
        b[p[3] * 8 + p[2]] = p[1] === 'w' ? p[0].toUpperCase() : p[0].toLowerCase();
      }
      s.b = b;
      s.st = { b: b.slice(), turn: def.turn || 'w', last: null, capturedPiece: 0, capturedSquare: null };
      s.selected = null; s.dots = []; s.last = null; s.solved = false; s.msg = '';
      s.glow = []; /* 자동 힌트 없음 — 💡 힌트 버튼(s.hint)을 눌렀을 때만 반짝인다 */
      s.lastWrong = false; s.history = [];
    };
    s.cell = function (x, y) {
      var i = y * 8 + x;
      var dot = false;
      for (var d = 0; d < s.dots.length; d++) if (s.dots[d].x === x && s.dots[d].y === y) dot = true;
      var gl = false;
      for (var q = 0; q < s.glow.length; q++) if (s.glow[q][0] === x && s.glow[q][1] === y) gl = true;
      return {
        disc: 0, piece: s.b[i], star: false, glow: gl, dot: dot,
        last: !!s.st.last && s.st.last.to.x === x && s.st.last.to.y === y,
        selected: !!s.selected && s.selected.x === x && s.selected.y === y,
        mark: ''
      };
    };
    s.tap = function (x, y) {
      if (s.solved) return { ok: false, msg: '' };
      s.glow = []; /* 누르면 힌트 반짝임 해제 */
      var i = y * 8 + x, p = s.b[i];
      if (s.selected) {
        var okTarget = false;
        for (var d = 0; d < s.dots.length; d++) if (s.dots[d].x === x && s.dots[d].y === y) okTarget = true;
        if (okTarget) {
          var before = s.st;
          var promo = 'q';
          if (p && Chess.inCheck(before, 'w')) { /* 체크 상태에서도 그대로 */ }
          var ns = Chess.apply(before, s.selected, { x: x, y: y }, promo);
          var mvInfo = { from: s.selected, to: { x: x, y: y } };
          s.st = ns; s.b = ns.b.slice(); s.last = [x, y];
          s.selected = null; s.dots = [];
          var ok = false;
          try { ok = !!def.judge(ns, mvInfo); } catch (e) { ok = false; }
          if (ok) {
            s.solved = true; s.msg = '정답이에요! ⭐';
            return { ok: true, solved: true, msg: s.msg };
          }
          s.st = before; s.b = before.b.slice(); s.last = null;
          s.lastWrong = true;
          s.msg = def.wrong || '아직이에요. 다른 수를 찾아볼까요?';
          return { ok: false, msg: s.msg };
        }
        s.selected = null; s.dots = [];
      }
      if (p && Chess.colorOf(p) === (def.turn || 'w')) {
        s.selected = { x: x, y: y };
        s.dots = Chess.legalMovesFrom(s.st, x, y);
        s.msg = s.dots.length ? '초록 점으로 갈 수 있어요.' : '이 말은 지금 못 움직여요.';
        return { ok: true, msg: s.msg };
      }
      s.msg = '내 말(흰색)을 먼저 눌러요!';
      return { ok: false, msg: s.msg };
    };
    s.hint = function () {
      s.glow = (def.hint || def.look || []).slice();
      s.msg = '반짝이는 칸을 노려 보세요!';
      return s.msg;
    };
    s.undo = function () {
      s.reset();
      s.msg = '처음 위치로 돌아왔어요.';
      return true;
    };
    s.reset();
    return s;
  }

  function create(game, kind, id) {
    var g = DEF[game] || {};
    var list = g[kind === 'puzzle' ? 'puzzles' : 'missions'] || [];
    var def = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) def = list[i];
    if (!def) return null;
    if (g._create) return g._create(kind, def);
    if (def.kind === 'liberties') return libertiesTask(def);
    if (def.kind === 'stars') return starTask(def);
    if (def.kind === 'chess') return chessPuzzleTask(def);
    var s = stoneTask(game, kind, def);
    s.def = def;
    return s;
  }

  /* 새 게임이 자기 미션·퍼즐을 등록할 때 쓴다 (bg-c4·bg-gobblet·bg-sudoku·bg-tangram·bg-crossword) */
  function register(game, conf) {
    if (!DEF[game]) DEF[game] = { missions: [], puzzles: [] };
    var i;
    if (conf.missions) for (i = 0; i < conf.missions.length; i++) DEF[game].missions.push(conf.missions[i]);
    if (conf.puzzles) for (i = 0; i < conf.puzzles.length; i++) DEF[game].puzzles.push(conf.puzzles[i]);
    if (conf.create) DEF[game]._create = conf.create;
  }

  function ageMatch(def, age) {
    if (!def.age) return true;
    if (Object.prototype.toString.call(def.age) === '[object Array]') return def.age.indexOf(age) >= 0;
    return def.age === age;
  }

  function listOf(game, kind) {
    var arr = (DEF[game] || {})[kind === 'puzzle' ? 'puzzles' : 'missions'] || [];
    var age = (typeof BG !== 'undefined' && BG.Age) ? BG.Age.get() : '5-6';
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var d = arr[i];
      if (!ageMatch(d, age)) continue;
      out.push({ id: d.id, title: d.title, tip: d.tip, goal: d.goal, age: d.age });
    }
    return out;
  }

  return { DEF: DEF, create: create, listOf: listOf, register: register };
})();
