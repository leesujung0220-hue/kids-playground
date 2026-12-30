/* 게임 목록(레지스트리) + 한눈에 보는 규칙 + 연령별 기본 난이도. 게임을 더 넣으려면 이 배열에 한 항목만 추가하면 된다. */
var GAMES = [
  {
    id: 'omok', name: '오목', emoji: '⚫⚪', tone: 'tone-omok', hasPlay: true,
    tag: '다섯 개를 이으면 이겨요',
    playName: 'AI 대결',
    levels: [{ k: 'easy', label: '아주 쉬움' }, { k: 'normal', label: '보통' }, { k: 'smart', label: '똑똑한 AI' }],
    rules: [
      { n: 5, text: '빈 칸을 눌러 내 돌을 하나 놓아요', mini: { cells: [{ x: 2, y: 2, t: 'b' }] } },
      { n: 5, text: '가로·세로·비스듬히 이어요', mini: { cells: [{ x: 0, y: 2, t: 'b' }, { x: 1, y: 2, t: 'b' }, { x: 3, y: 2, t: 'b' }], dots: [[2, 2]] } },
      { n: 5, text: '5개를 쭉 이으면 이겨요!', mini: { cells: [{ x: 0, y: 2, t: 'b' }, { x: 1, y: 2, t: 'b' }, { x: 2, y: 2, t: 'b' }, { x: 3, y: 2, t: 'b' }, { x: 4, y: 2, t: 'b' }], arrows: [] } }
    ]
  },
  {
    id: 'go', name: '바둑', emoji: '🪨', tone: 'tone-go', hasPlay: true,
    tag: '숨구멍을 막으면 잡아요',
    playName: '미니 바둑',
    levels: [{ k: 'easy', label: '아주 쉬움' }, { k: 'normal', label: '보통' }],
    rules: [
      { n: 5, text: '선이 만나는 곳에 돌을 놓아요', mini: { cells: [{ x: 2, y: 2, t: 'b' }] } },
      { n: 5, text: '돌 옆 빈 칸이 숨구멍(활로)이에요', mini: { cells: [{ x: 2, y: 2, t: 'w' }], dots: [[1, 2], [3, 2], [2, 1], [2, 3]] } },
      { n: 5, text: '숨구멍을 다 막으면 잡아요!', mini: { cells: [{ x: 2, y: 2, t: 'w' }, { x: 1, y: 2, t: 'b' }, { x: 3, y: 2, t: 'b' }, { x: 2, y: 1, t: 'b' }, { x: 2, y: 3, t: 'b' }] } }
    ]
  },
  {
    id: 'chess', name: '체스', emoji: '♟️', tone: 'tone-chess', hasPlay: true,
    tag: '말마다 걷는 길이 달라요',
    playName: '쉬운 체스 대결',
    levels: [{ k: 'easy', label: '아주 쉬움' }, { k: 'normal', label: '보통' }, { k: 'smart', label: '똑똑한 AI' }],
    rules: [
      { n: 5, text: '내 말을 누르고 초록 점을 눌러요', mini: { cells: [{ x: 2, y: 2, t: 'p', c: 'w' }], dots: [[2, 1], [1, 1], [3, 1]] } },
      { n: 5, text: '룩은 + 모양으로 쭉!', mini: { cells: [{ x: 2, y: 2, t: 'r', c: 'w' }], arrows: [[2, 2, 2, 0], [2, 2, 4, 2], [2, 2, 0, 2], [2, 2, 2, 4]] } },
      { n: 5, text: '나이트는 ㄱ자로 점프!', mini: { cells: [{ x: 1, y: 3, t: 'n', c: 'w' }], arrows: [[1, 3, 2, 1]], dots: [[2, 1]] } },
      { n: 5, text: '왕이 도망갈 곳이 없으면 체크메이트!', mini: { cells: [{ x: 2, y: 2, t: 'k', c: 'b' }, { x: 2, y: 0, t: 'r', c: 'w' }] } }
    ]
  },
  {
    id: 'othello', name: '오셀로', emoji: '🔵⚪', tone: 'tone-othello', hasPlay: true,
    tag: '끼워서 뒤집는 재미',
    playName: 'AI 대결',
    levels: [{ k: 'easy', label: '아주 쉬움' }, { k: 'normal', label: '보통' }, { k: 'smart', label: '코너 전략' }],
    rules: [
      { n: 5, text: '내 돌과 내 돌 사이에 상대 돌을 끼워요', mini: { cells: [{ x: 0, y: 2, t: 'b' }, { x: 1, y: 2, t: 'w' }], dots: [[2, 2]] } },
      { n: 5, text: '끼운 상대 돌은 내 색으로 뒤집혀요!', mini: { cells: [{ x: 1, y: 2, t: 'b' }, { x: 2, y: 2, t: 'b' }, { x: 3, y: 2, t: 'b' }] } },
      { n: 5, text: '많이 뒤집을수록 좋아요. 모서리가 최고!', mini: { cells: [{ x: 0, y: 0, t: 'b' }, { x: 1, y: 1, t: 'b' }, { x: 2, y: 2, t: 'b' }], arrows: [[4, 4, 1, 1]] } }
    ]
  },
  {
    id: 'c4', name: '사목', emoji: '🔴🔵', tone: 'tone-c4', hasPlay: true,
    tag: '네 개를 먼저 이어요',
    playName: 'AI 대결',
    levels: [{ k: 'easy', label: '아주 쉬움' }, { k: 'normal', label: '보통' }, { k: 'smart', label: '2수 앞 AI' }],
    rules: [
      { n: 6, text: '줄을 누르면 돌이 아래로 똑 떨어져요', mini: { type: 'c4', cols: 6, rows: 4, discs: [[2, 3, 'r']], drop: [2] } },
      { n: 6, text: '가로·세로·비스듬히 4개를 이으면 이겨요', mini: { type: 'c4', cols: 6, rows: 4, discs: [[0, 3, 'r'], [1, 3, 'r'], [2, 3, 'r'], [3, 3, 'r']], glow: [[0, 3], [1, 3], [2, 3], [3, 3]] } },
      { n: 6, text: '상대가 3개를 이으면 그 줄을 꼭 막아요!', mini: { type: 'c4', cols: 6, rows: 4, discs: [[1, 3, 'b'], [2, 3, 'b'], [3, 3, 'b']], glow: [[0, 3], [4, 3]] } }
    ]
  },
  {
    id: 'gobblet', name: '고블렛', emoji: '🪆', tone: 'tone-gobblet', hasPlay: true,
    tag: '큰 컵으로 작은 컵을 덮어요',
    playName: 'AI 대결',
    levels: [{ k: 'easy', label: '아주 쉬움' }, { k: 'normal', label: '보통' }, { k: 'smart', label: '승리·막기 AI' }],
    rules: [
      { n: 3, text: '작은 컵 위에 더 큰 컵을 쏙 덮어요', mini: { type: 'gobblet', cups: [{ x: 1, y: 1, s: 1, c: 2 }, { x: 1, y: 1, s: 3, c: 1 }] } },
      { n: 3, text: '내 맨 위 컵을 다른 칸으로 옮겨요', mini: { type: 'gobblet', cups: [{ x: 0, y: 1, s: 2, c: 1 }], arrow: [0, 1, 2, 1] } },
      { n: 3, text: '보이는 맨 위 컵으로 3개를 이으면 이겨요!', mini: { type: 'gobblet', cups: [{ x: 0, y: 1, s: 2, c: 1 }, { x: 1, y: 1, s: 1, c: 1 }, { x: 2, y: 1, s: 3, c: 1 }], glow: [[0, 1], [1, 1], [2, 1]] } }
    ]
  },
  {
    id: 'sudoku', name: '키즈 스도쿠', emoji: '🔢', tone: 'tone-sudoku', hasPlay: false,
    tag: '겹치지 않게 숫자를 채워요',
    playName: '',
    levels: [],
    rules: [
      { n: 4, text: '빈 칸을 누르고 숫자를 넣어요', mini: { type: 'sudoku', size: 4, nums: [[0, 0, '1'], [1, 0, '2'], [0, 1, ''], [1, 1, '4']], sel: [0, 1] } },
      { n: 4, text: '같은 줄·칸·상자에 같은 숫자는 안 돼요!', mini: { type: 'sudoku', size: 4, nums: [[0, 0, '1'], [1, 0, '2'], [2, 0, '1'], [3, 0, '4']], bad: [[2, 0]] } },
      { n: 4, text: '모든 칸을 채우면 성공!', mini: { type: 'sudoku', size: 4, nums: [[0, 0, '1'], [1, 0, '2'], [2, 0, '3'], [3, 0, '4'], [0, 1, '3'], [1, 1, '4'], [2, 1, '1'], [3, 1, '2'], [0, 2, '2'], [1, 2, '1'], [2, 2, '4'], [3, 2, '3'], [0, 3, '4'], [1, 3, '3'], [2, 3, '2'], [3, 3, '1']] } }
    ]
  },
  {
    id: 'tangram', name: '탱그램', emoji: '🟦🟨', tone: 'tone-tangram', hasPlay: false,
    tag: '조각을 돌려 그림을 맞춰요',
    playName: '',
    levels: [],
    rules: [
      { n: 7, text: '조각을 누르고 회전·뒤집기로 돌려요', mini: { type: 'tangram', piece: [[0, 0], [1, 0], [1, 1], [2, 1]], cur: true, rotate: true } },
      { n: 7, text: '그림 안 빈 자리를 누르면 착 붙어요', mini: { type: 'tangram', piece: [[0, 2]], ghost: [[0, 0], [1, 0], [1, 1], [2, 1], [1, 2], [2, 2]], placed: [[1, 0, 0], [2, 0, 0], [2, 1, 0], [3, 1, 0]] } },
      { n: 7, text: '조각을 다 넣으면 멋진 그림 완성!', mini: { type: 'tangram', ghost: [[1, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]], placed: [[1, 0, 0], [0, 1, 1], [1, 1, 1], [2, 1, 2], [0, 2, 2], [1, 2, 3], [2, 2, 3]] } }
    ]
  },
  {
    id: 'crossword', name: '가로세로 낱말게임', emoji: '📝', tone: 'tone-crossword', hasPlay: false,
    tag: '힌트를 보고 낱말을 채워요',
    playName: '',
    levels: [],
    rules: [
      { n: 4, text: '칸을 누르면 아래에 힌트가 나와요', mini: { type: 'crossword', cells: [[0, 0, '사'], [1, 0, ''], [0, 1, ''], [1, 1, '']], sel: [1, 0] } },
      { n: 4, text: '보기 글자 조각을 눌러 칸에 넣어요', mini: { type: 'crossword', cells: [[0, 1, '과'], [1, 1, '자']], tiles: ['자', '과'], sel: [0, 1] } },
      { n: 4, text: '가로와 세로가 만나는 글자를 맞춰요!', mini: { type: 'crossword', cells: [[0, 0, '사'], [1, 0, '과'], [1, 1, '자'], [2, 1, '']], sel: [1, 1] } }
    ]
  },
  {
    id: 'wordchain', name: '끝말잇기', emoji: '💬', tone: 'tone-wordchain', hasPlay: true,
    tag: '마지막 글자로 이어 말해요',
    playName: 'AI와 끝말잇기',
    levels: [{ k: 'easy', label: '아주 쉬움' }, { k: 'normal', label: '보통' }, { k: 'smart', label: '똑똑한 AI' }],
    rules: [
      { n: 4, text: 'AI가 말한 낱말의 마지막 글자로 시작해요', mini: { type: 'wordchain', bubbles: [['사과', 'ai'], ['과자', 'me']] } },
      { n: 4, text: '이미 나온 낱말은 다시 말할 수 없어요', mini: { type: 'wordchain', bubbles: [['사과', 'ai'], ['사과', 'no']] } },
      { n: 4, text: '이어 말할 낱말이 없으면 지는 거예요!', mini: { type: 'wordchain', bubbles: [['별', 'ai'], ['?', 'me']] } }
    ]
  },
  {
    id: 'iq', name: '키즈 IQ 퍼즐', emoji: '🧠', tone: 'tone-iq', hasPlay: false,
    tag: '재미있게 푸는 두뇌 퍼즐 6종',
    playName: '', levels: [],
    subs: ['matrix', 'odd', 'seq', 'mirror', 'cubes', 'analogy'], progLabel: '퍼즐',
    rules: [
      { n: 5, text: '빈칸 ?가 있는 그림을 잘 살펴봐요', mini: { type: 'iq', step: 1 } },
      { n: 5, text: '규칙을 찾으면 빈칸에 들어갈 답이 보여요', mini: { type: 'iq', step: 2 } },
      { n: 5, text: '힌트로 실마리를 얻고 5문제를 풀면 별을 받아요!', mini: { type: 'iq', step: 3 } }
    ]
  },
  {
    id: 'memory', name: '기억력 게임', emoji: '🃏', tone: 'tone-memory', hasPlay: false,
    tag: '보고, 외우고, 찾아요 3종',
    playName: '', levels: [],
    subs: ['match', 'simon', 'miss'], progLabel: '게임',
    rules: [
      { n: 5, text: '카드를 눌러 뒤집고 같은 그림 짝을 찾아요', mini: { type: 'memory', step: 1 } },
      { n: 5, text: '반짝이는 순서를 잘 보고 똑같이 눌러요', mini: { type: 'memory', step: 2 } },
      { n: 5, text: '그림을 외워 두고, 사라진 그림을 찾아요!', mini: { type: 'memory', step: 3 } }
    ]
  },
  {
    id: 'hidden', name: '숨은 그림 찾기', emoji: '🔍', tone: 'tone-hidden', hasPlay: false,
    tag: '그림 속 숨은 물건을 찾아요',
    playName: '', levels: [],
    subs: ['forest', 'sea', 'park', 'room'], progLabel: '장면',
    rules: [
      { n: 5, text: '그림 속에 숨어 있는 물건을 찾아요', mini: { type: 'hidden', step: 1 } },
      { n: 5, text: '찾은 물건을 콕 누르면 동그라미가 그려져요', mini: { type: 'hidden', step: 2 } },
      { n: 5, text: '모르겠으면 💡 힌트를 눌러 반짝이는 곳을 봐요!', mini: { type: 'hidden', step: 3 } }
    ]
  },
  {
    id: 'spotdiff', name: '틀린 그림 찾기', emoji: '🖼️', tone: 'tone-spotdiff', hasPlay: false,
    tag: '두 그림에서 다른 곳을 찾아요',
    playName: '', levels: [],
    subs: ['forest', 'sea', 'park', 'room'], progLabel: '그림',
    rules: [
      { n: 5, text: '위 그림과 아래 그림을 나란히 놓고 봐요', mini: { type: 'spotdiff', step: 1 } },
      { n: 5, text: '서로 다른 곳을 찾으면 어느 쪽이든 콕 눌러요', mini: { type: 'spotdiff', step: 2 } },
      { n: 5, text: '다른 곳을 다 찾으면 별을 받아요!', mini: { type: 'spotdiff', step: 3 } }
    ]
  }
];

function gameById(id) {
  for (var i = 0; i < GAMES.length; i++) if (GAMES[i].id === id) return GAMES[i];
  return null;
}

/* 연령별 기본 난이도·판 크기 */
function ageDefaults(game, age) {
  age = age || (typeof BG !== 'undefined' && BG.Age ? BG.Age.get() : '5-6');
  var lvl3 = age === '5-6' ? 'easy' : (age === '7-8' ? 'normal' : 'smart');
  /* 자동 힌트는 모든 연령에서 끔 — 💡 힌트 버튼을 눌렀을 때만 보여 준다 */
  if (game === 'omok') return { level: lvl3, size: 9, hintStrong: false };
  if (game === 'go') return { level: age === '5-6' ? 'easy' : 'normal', mode: age === '9-10' ? 'area' : 'capture', target: age === '5-6' ? 3 : 5 };
  if (game === 'chess') return { level: lvl3, hintStrong: false };
  if (game === 'othello') return { level: lvl3, badges: age !== '9-10' };
  if (game === 'c4') return { level: lvl3, cols: age === '5-6' ? 6 : 7, rows: age === '5-6' ? 5 : 6 };
  if (game === 'gobblet') return { level: lvl3 };
  if (game === 'wordchain') return { level: lvl3 };
  if (game === 'hidden' || game === 'spotdiff') return { level: lvl3, count: age === '5-6' ? 3 : (age === '7-8' ? 5 : 7) };
  return {};
}
