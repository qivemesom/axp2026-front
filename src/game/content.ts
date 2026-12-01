// 건물(노드)별 단계 내용.
//
// 모든 건물은 3단계: 고치기 → 채우기 → 직접 쓰기. 단계가 오를수록 도움이 줄어든다.
// 작성 규칙
// - 한 단계에 새 개념은 2개 이하.
// - 1분 개념의 예시는 미션과 다른 상황으로 쓴다 (답을 베끼지 않고 옮겨 쓰게).
// - 성공 조건은 학생이 읽는 문장으로 쓴다. 숫자를 직접 써 넣어서는 통과할 수 없게 만든다.
// - 점프대가 "이 정도로 써 주세요" 기준 예시다. 나머지는 프로토타입용 초안이라 교육팀 검토가 필요하다.

export type Scaffold = 'modify' | 'fill' | 'write'

export const SCAFFOLD_LABEL: Record<Scaffold, string> = { modify: '고치기', fill: '채우기', write: '직접 쓰기' }
export const SCAFFOLD_HELP: Record<Scaffold, string> = {
  modify: '이미 있는 코드에서 값 하나를 바꿔요',
  fill: '빈칸(___)을 채워서 코드를 완성해요',
  write: '주석 아래에 코드를 직접 써요',
}

/** 코드 미리보기 한 줄. mark: edit = 고칠 줄, blank = 빈칸이 있는 줄, write = 직접 쓸 자리 */
export interface CodeLine { n: number; text: string; mark?: 'edit' | 'blank' | 'write' }

export interface MiniLesson {
  oneLine: string // 한 줄로 말하면
  example: string // 이렇게 써요 (미션과 다른 상황)
  pitfall: string // 자주 틀리는 곳
}

export interface Checkpoint { question: string; options: string[]; answer: number; explain: string }

export interface Stage {
  title: string
  scaffold: Scaffold
  question: string // 왜 이 단계가 필요한지 학생에게 던지는 질문
  goal: string // 할 일 한 문장
  concepts: string[] // 새로 배우는 개념 (최대 2개)
  lesson: MiniLesson
  code: CodeLine[]
  conditions: string[] // 성공 조건 (학생이 읽는 문장)
  before: string // 전: 지금 작품의 모습
  after: string // 지금: 이 단계를 끝내면 작품의 모습
  checkpoint?: Checkpoint // 완료 후 예측 질문
  minutes: number
}

export const STAGES: Record<string, Stage[]> = {
  // ── 점프대 (기준 예시) ─────────────────────────────────────────────
  jump: [
    {
      title: '점프 높이 바꾸기',
      scaffold: 'modify',
      question: '캐릭터가 뛰긴 하는데 너무 낮아서 별에 닿지 않아요. 무엇을 바꾸면 더 높이 뛸까요?',
      goal: 'JUMP_POWER의 숫자를 바꿔서 캐릭터가 별 높이까지 뛰게 해요.',
      concepts: ['변수', '음수'],
      lesson: {
        oneLine: '변수는 값에 이름표를 붙인 상자예요. 이름을 쓰면 상자 안의 값이 꺼내져요.',
        example: 'const COIN_SCORE = 10;\nscore = score + COIN_SCORE;',
        pitfall: '화면에서는 위쪽이 0이라서, 위로 가려면 음수(-)를 써요. -5보다 -15가 더 높이 뛰어요.',
      },
      code: [
        { n: 3, text: '// 숫자를 바꾸면 점프 높이가 달라져요' },
        { n: 4, text: 'const JUMP_POWER = -5;', mark: 'edit' },
        { n: 12, text: "if (key === 'Space') vy = JUMP_POWER;" },
      ],
      conditions: ['캐릭터가 별 높이까지 올라가요', 'JUMP_POWER 값만 바꿔서 해결했어요'],
      before: '캐릭터가 깡충 뛰다 말아서 별에 닿지 않아요',
      after: '스페이스 키를 누르면 별까지 높이 뛰어요',
      checkpoint: {
        question: 'JUMP_POWER를 -20으로 바꾸면 어떻게 될까요?',
        options: ['지금보다 더 높이 뛴다', '지금보다 낮게 뛴다', '아래로 떨어진다'],
        answer: 0,
        explain: '음수가 클수록(-20) 위로 가는 힘이 세져서 더 높이 뛰어요.',
      },
      minutes: 5,
    },
    {
      title: '중력 더하기',
      scaffold: 'fill',
      question: '뛰어오른 캐릭터가 하늘에 떠서 내려오지 않아요. 매 순간 무엇을 해 주면 떨어질까요?',
      goal: '빈칸을 채워서 매 순간 속도에 GRAVITY를 더해요.',
      concepts: ['값 바꾸기 (누적)'],
      lesson: {
        oneLine: '같은 변수에 계산 결과를 다시 담으면 값이 조금씩 쌓여요.',
        example: 'timer = timer + 1;   // 1초마다 1씩 늘어나요',
        pitfall: 'vy + GRAVITY 만 쓰면 계산만 하고 버려져요. 결과를 vy에 다시 담아야 해요.',
      },
      code: [
        { n: 20, text: 'function update() {' },
        { n: 21, text: '  vy = vy + ___;', mark: 'blank' },
        { n: 22, text: '  y = y + vy;' },
        { n: 23, text: '}' },
      ],
      conditions: ['뛰어오른 캐릭터가 다시 내려와요', 'GRAVITY 변수를 사용했어요 (숫자를 직접 쓰지 않았어요)'],
      before: '한 번 뛰면 캐릭터가 하늘에 떠 있어요',
      after: '뛰어오른 캐릭터가 포물선을 그리며 떨어져요',
      checkpoint: {
        question: 'GRAVITY를 0으로 바꾸면?',
        options: ['더 빨리 떨어진다', '하늘에 계속 떠 있는다', '뛰지 못한다'],
        answer: 1,
        explain: '0을 더하면 속도가 그대로라서 캐릭터가 계속 같은 속도로 올라가요.',
      },
      minutes: 7,
    },
    {
      title: '땅에서 멈추기',
      scaffold: 'write',
      question: '떨어지는 캐릭터가 땅을 뚫고 화면 밖으로 사라져요. 언제 멈추게 해야 할까요?',
      goal: '캐릭터가 땅(GROUND)에 닿으면 멈추도록 조건을 직접 써요.',
      concepts: ['조건문', '비교'],
      lesson: {
        oneLine: 'if (조건) { ... } 는 조건이 참일 때만 안쪽 코드를 실행해요.',
        example: 'if (hp <= 0) {\n  gameOver = true;\n}',
        pitfall: '== 는 딱 같을 때만 참이에요. 빠르게 떨어지면 GROUND를 지나쳐 버리니 >= 를 써요.',
      },
      code: [
        { n: 20, text: 'function update() {' },
        { n: 21, text: '  vy = vy + GRAVITY;' },
        { n: 22, text: '  y = y + vy;' },
        { n: 23, text: '  // 땅에 닿으면 y를 GROUND에 맞추고 vy를 0으로', mark: 'write' },
        { n: 24, text: '}' },
      ],
      conditions: ['캐릭터가 땅에 닿으면 멈춰요', '아주 높이 뛰어도 땅을 뚫지 않아요', '멈춘 뒤 다시 점프할 수 있어요'],
      before: '캐릭터가 땅을 뚫고 사라져요',
      after: '캐릭터가 땅에 딱 착지하고 다시 뛸 수 있어요',
      checkpoint: {
        question: '조건을 y == GROUND 로 쓰면 어떤 문제가 생길 수 있을까요?',
        options: ['아무 문제 없다', '빠르게 떨어질 때 땅을 지나칠 수 있다', '점프를 못 한다'],
        answer: 1,
        explain: '한 번에 여러 칸씩 움직이면 y가 GROUND와 딱 같아지는 순간이 없을 수 있어요.',
      },
      minutes: 10,
    },
  ],

  // ── 별 광장 ────────────────────────────────────────────────────────
  plaza: [
    {
      title: '캐릭터를 별 위로', scaffold: 'modify',
      question: '캐릭터가 별에서 떨어진 곳에 서 있어요. 어떤 숫자가 캐릭터의 위치를 정할까요?',
      goal: 'x와 y 숫자를 바꿔서 캐릭터를 노란 별 위로 옮겨요.',
      concepts: ['변수', '좌표'],
      lesson: { oneLine: 'x는 왼쪽에서 얼마나, y는 위에서 얼마나 떨어졌는지예요.', example: 'let boxX = 100;\nlet boxY = 40;', pitfall: 'y는 아래로 갈수록 커져요.' },
      code: [{ n: 1, text: 'let x = 40;', mark: 'edit' }, { n: 2, text: 'let y = 200;', mark: 'edit' }],
      conditions: ['캐릭터가 별과 겹쳐요'],
      before: '캐릭터가 화면 구석에 있어요', after: '캐릭터가 별 위에 서 있어요', minutes: 5,
    },
    {
      title: '별 위치 변수 쓰기', scaffold: 'fill',
      question: '별이 움직이면 캐릭터 숫자도 매번 고쳐야 할까요?',
      goal: '빈칸에 별의 위치 변수를 넣어 캐릭터가 언제나 별 위에 오게 해요.',
      concepts: ['변수 대입'],
      lesson: { oneLine: '다른 변수의 값을 그대로 가져올 수 있어요.', example: 'let myScore = bestScore;', pitfall: '따옴표로 감싸면 글자가 돼요. starX 와 "starX"는 달라요.' },
      code: [{ n: 4, text: 'x = ___;', mark: 'blank' }, { n: 5, text: 'y = ___;', mark: 'blank' }],
      conditions: ['별을 옮겨도 캐릭터가 따라가요'],
      before: '별을 옮기면 캐릭터가 제자리에 남아요', after: '별을 어디에 놓아도 캐릭터가 별 위로 가요', minutes: 5,
    },
    {
      title: '별 두 개', scaffold: 'write',
      question: '별이 두 개라면 캐릭터를 어느 별에 둘지 어떻게 정할까요?',
      goal: '두 번째 별 변수를 만들고, 캐릭터를 원하는 별 위에 두는 코드를 직접 써요.',
      concepts: ['변수 만들기'],
      lesson: { oneLine: 'let 이름 = 값; 으로 새 변수를 만들어요.', example: 'let enemyX = 300;', pitfall: '같은 이름으로 두 번 let을 쓰면 오류가 나요.' },
      code: [{ n: 7, text: '// 두 번째 별의 위치 변수를 만들고 캐릭터를 옮겨요', mark: 'write' }],
      conditions: ['화면에 별이 두 개 보여요', '캐릭터가 두 번째 별 위에 있어요'],
      before: '별이 하나뿐이에요', after: '별 두 개 중 내가 고른 별 위에 캐릭터가 있어요', minutes: 8,
    },
  ],

  // ── 코인 창고 ──────────────────────────────────────────────────────
  store: [
    {
      title: '코인 놓기', scaffold: 'modify',
      question: '코인이 캐릭터가 닿지 않는 곳에 있어요. 어디에 놓으면 먹을 수 있을까요?',
      goal: '코인의 x 위치를 바꿔서 캐릭터 앞에 놓아요.',
      concepts: ['좌표'],
      lesson: { oneLine: '물체의 위치는 x, y 두 숫자로 정해요.', example: 'treeX = 250;', pitfall: '화면 너비보다 큰 숫자는 화면 밖이에요.' },
      code: [{ n: 2, text: 'let coinX = 900;', mark: 'edit' }],
      conditions: ['코인이 화면 안, 캐릭터 앞에 보여요'],
      before: '코인이 화면 밖에 있어요', after: '캐릭터 앞에 코인이 반짝여요', minutes: 5,
    },
    {
      title: '코인 세기', scaffold: 'fill',
      question: '코인을 먹었는데 점수가 그대로예요. 먹을 때마다 무엇을 바꿔야 할까요?',
      goal: '빈칸을 채워서 코인을 먹으면 coins가 1씩 늘어나게 해요.',
      concepts: ['값 바꾸기 (누적)'],
      lesson: { oneLine: '같은 변수에 1을 더해 다시 담으면 개수를 셀 수 있어요.', example: 'jumps = jumps + 1;', pitfall: 'coins + 1 만 쓰면 결과가 버려져요.' },
      code: [{ n: 10, text: 'if (touch(player, coin)) {' }, { n: 11, text: '  coins = ___;', mark: 'blank' }, { n: 12, text: '}' }],
      conditions: ['코인을 먹으면 점수가 1 늘어요', '두 번 먹으면 2가 돼요'],
      before: '코인을 먹어도 점수가 0이에요', after: '코인을 먹을 때마다 점수가 올라가요', minutes: 6,
    },
    {
      title: '코인 사라지기', scaffold: 'write',
      question: '같은 코인을 계속 먹을 수 있어요. 먹은 코인은 어떻게 해야 할까요?',
      goal: '먹은 코인이 사라지도록 코드를 직접 써요.',
      concepts: ['조건문'],
      lesson: { oneLine: '참/거짓을 담는 변수로 상태를 기억할 수 있어요.', example: 'let doorOpen = false;\nif (hasKey) doorOpen = true;', pitfall: '사라진 코인도 닿았는지 검사하면 점수가 또 올라가요.' },
      code: [{ n: 10, text: 'if (touch(player, coin)) {' }, { n: 11, text: '  coins = coins + 1;' }, { n: 12, text: '  // 먹은 코인이 사라지게', mark: 'write' }, { n: 13, text: '}' }],
      conditions: ['먹은 코인이 화면에서 사라져요', '같은 코인으로 점수가 두 번 오르지 않아요'],
      before: '코인이 계속 남아서 무한히 먹을 수 있어요', after: '먹은 코인은 사라지고 점수는 한 번만 올라요', minutes: 8,
    },
  ],

  // ── 굴림길 ─────────────────────────────────────────────────────────
  ramp: [
    {
      title: '공 굴리기', scaffold: 'modify',
      question: '공이 너무 느리게 굴러요. 어떤 숫자가 빠르기를 정할까요?',
      goal: 'speed 숫자를 바꿔서 공이 알맞은 빠르기로 굴러가게 해요.',
      concepts: ['변수'],
      lesson: { oneLine: '매 순간 위치에 speed만큼 더하면 움직여요.', example: 'cloudX = cloudX + 1;', pitfall: '너무 큰 숫자는 공이 순간이동하는 것처럼 보여요.' },
      code: [{ n: 1, text: 'let speed = 0.5;', mark: 'edit' }, { n: 5, text: 'ballX = ballX + speed;' }],
      conditions: ['공이 화면 끝까지 굴러가요'],
      before: '공이 거의 멈춰 있어요', after: '공이 굴림길을 따라 굴러가요', minutes: 5,
    },
    {
      title: '위치 바꾸기', scaffold: 'fill',
      question: '공의 위치가 바뀌지 않아요. 매 순간 무엇을 더해야 할까요?',
      goal: '빈칸을 채워 ballX에 speed를 더해요.',
      concepts: ['값 바꾸기 (누적)'],
      lesson: { oneLine: '= 오른쪽을 먼저 계산하고 결과를 왼쪽에 담아요.', example: 'height = height + 2;', pitfall: '== 는 비교예요. 값을 담을 때는 = 하나만 써요.' },
      code: [{ n: 5, text: 'ballX = ___;', mark: 'blank' }],
      conditions: ['공이 오른쪽으로 움직여요', 'speed를 바꾸면 빠르기도 바뀌어요'],
      before: '공이 제자리에 있어요', after: '공이 굴러가요', minutes: 5,
    },
    {
      title: '벽에서 튕기기', scaffold: 'write',
      question: '공이 화면 밖으로 사라져요. 벽에 닿으면 어떻게 하면 될까요?',
      goal: '공이 벽에 닿으면 방향을 반대로 바꾸는 조건을 직접 써요.',
      concepts: ['조건문', '부호 바꾸기'],
      lesson: { oneLine: '-1을 곱하면 방향이 반대가 돼요.', example: 'if (fishX > 400) fishSpeed = fishSpeed * -1;', pitfall: '왼쪽 벽도 검사해야 반대쪽으로 사라지지 않아요.' },
      code: [{ n: 6, text: '// 벽에 닿으면 speed의 방향을 바꿔요', mark: 'write' }],
      conditions: ['공이 오른쪽 벽에서 튕겨요', '왼쪽 벽에서도 튕겨요'],
      before: '공이 화면 밖으로 굴러가 버려요', after: '공이 양쪽 벽 사이를 오가요', minutes: 9,
    },
  ],

  // ── 조종탑 ─────────────────────────────────────────────────────────
  tower: [
    {
      title: '한 번에 몇 칸', scaffold: 'modify',
      question: '방향키를 눌러도 캐릭터가 너무 조금 움직여요. 무엇을 바꿀까요?',
      goal: 'STEP 숫자를 바꿔서 한 번에 움직이는 거리를 정해요.',
      concepts: ['변수'],
      lesson: { oneLine: '자주 쓰는 숫자는 이름을 붙여 두면 한 곳만 고치면 돼요.', example: 'const PRICE = 500;', pitfall: '0이면 움직이지 않아요.' },
      code: [{ n: 1, text: 'const STEP = 1;', mark: 'edit' }],
      conditions: ['오른쪽 키를 누르면 캐릭터가 눈에 띄게 움직여요'],
      before: '키를 눌러도 꿈틀거리기만 해요', after: '키를 누르면 시원하게 움직여요', minutes: 4,
    },
    {
      title: '왼쪽으로도', scaffold: 'fill',
      question: '오른쪽으로만 갈 수 있어요. 왼쪽 키는 어떻게 처리할까요?',
      goal: '빈칸을 채워 왼쪽 키를 누르면 왼쪽으로 가게 해요.',
      concepts: ['조건문', '이벤트'],
      lesson: { oneLine: '어떤 키를 눌렀는지 비교해서 하는 일을 나눠요.', example: "if (key === 'Enter') startGame();", pitfall: "키 이름은 따옴표 안에 정확히: 'ArrowLeft'." },
      code: [{ n: 8, text: "if (key === 'ArrowRight') x = x + STEP;" }, { n: 9, text: "if (key === '___') x = x - STEP;", mark: 'blank' }],
      conditions: ['왼쪽 키를 누르면 왼쪽으로 가요', '오른쪽 키는 그대로 오른쪽으로 가요'],
      before: '오른쪽으로만 갈 수 있어요', after: '양쪽으로 자유롭게 움직여요', minutes: 6,
    },
    {
      title: '벽에서 멈추기', scaffold: 'write',
      question: '계속 왼쪽으로 가면 캐릭터가 화면 밖으로 나가요. 어떻게 막을까요?',
      goal: '캐릭터가 화면 가장자리를 넘지 않게 하는 조건을 직접 써요.',
      concepts: ['조건문', '비교'],
      lesson: { oneLine: '값이 범위를 넘으면 경계값으로 되돌려요.', example: 'if (volume > 10) volume = 10;', pitfall: '오른쪽 끝은 화면 너비에서 캐릭터 너비를 빼야 해요.' },
      code: [{ n: 10, text: '// x가 0보다 작아지거나 화면 끝을 넘지 않게', mark: 'write' }],
      conditions: ['왼쪽 끝에서 멈춰요', '오른쪽 끝에서도 멈춰요'],
      before: '캐릭터가 화면 밖으로 사라져요', after: '캐릭터가 화면 안에서만 움직여요', minutes: 8,
    },
  ],

  // ── 게시판 (HTML) ──────────────────────────────────────────────────
  board: [
    {
      title: '카드 글자 바꾸기', scaffold: 'modify',
      question: '게시판 카드에 "제목"이라고만 쓰여 있어요. 내가 좋아하는 것으로 바꿔 볼까요?',
      goal: '<h2> 태그 안의 글자를 바꿔요.',
      concepts: ['HTML 태그'],
      lesson: { oneLine: '여는 태그와 닫는 태그 사이의 글자가 화면에 보여요.', example: '<p>오늘의 날씨: 맑음</p>', pitfall: '닫는 태그의 / 를 빼먹으면 뒤 내용까지 이상해져요.' },
      code: [{ n: 3, text: '<h2>제목</h2>', mark: 'edit' }],
      conditions: ['카드 제목이 "제목"이 아니에요'],
      before: '빈 게시판에 "제목" 카드 하나', after: '내가 고른 제목의 카드가 걸려요', minutes: 4,
    },
    {
      title: '카드 세 장', scaffold: 'fill',
      question: '카드가 두 장뿐이에요. 세 번째 카드는 어떻게 만들까요?',
      goal: '빈칸을 채워 세 번째 카드를 완성해요.',
      concepts: ['태그 짝'],
      lesson: { oneLine: '같은 모양의 태그를 복사하면 같은 모양의 카드가 생겨요.', example: '<li>사과</li>\n<li>바나나</li>', pitfall: '<div> 안에 넣어야 카드 줄에 같이 놓여요.' },
      code: [{ n: 6, text: '<div class="card">' }, { n: 7, text: '  <h2>___</h2>', mark: 'blank' }, { n: 8, text: '</div>' }],
      conditions: ['카드가 세 장 보여요', '세 번째 카드에 제목이 있어요'],
      before: '카드 두 장', after: '카드 세 장이 나란히 걸려요', minutes: 5,
    },
    {
      title: '내 카드 꾸미기', scaffold: 'write',
      question: '카드가 모두 똑같아 보여요. 내 카드만 눈에 띄게 하려면?',
      goal: 'CSS로 내 카드의 배경색을 직접 정해요.',
      concepts: ['CSS 속성'],
      lesson: { oneLine: '선택자 { 속성: 값; } 모양으로 꾸며요.', example: '.title {\n  color: navy;\n}', pitfall: '세미콜론(;)을 빼면 다음 줄이 무시될 수 있어요.' },
      code: [{ n: 12, text: '/* .mine 카드의 배경색을 정해요 */', mark: 'write' }],
      conditions: ['내 카드의 배경색이 다른 카드와 달라요'],
      before: '세 카드가 모두 하얀색', after: '내 카드만 내가 고른 색이에요', minutes: 6,
    },
  ],

  // ── 바람개비 집 ────────────────────────────────────────────────────
  windmill: [
    {
      title: '빠르기 정하기', scaffold: 'modify',
      question: '바람개비가 멈춰 있어요. 어떤 숫자가 도는 빠르기를 정할까요?',
      goal: 'spin 숫자를 바꿔서 바람개비가 돌게 해요.',
      concepts: ['변수'],
      lesson: { oneLine: '매 순간 각도에 spin만큼 더하면 돌아가요.', example: 'angle = angle + 3;', pitfall: '음수면 반대로 돌아요.' },
      code: [{ n: 1, text: 'let spin = 0;', mark: 'edit' }],
      conditions: ['바람개비가 돌아요'],
      before: '바람개비가 멈춰 있어요', after: '바람개비가 빙글빙글 돌아요', minutes: 4,
    },
    {
      title: '키로 빨라지기', scaffold: 'fill',
      question: '위쪽 키를 누를 때마다 더 빨리 돌게 하려면?',
      goal: '빈칸을 채워 위쪽 키를 누르면 spin이 커지게 해요.',
      concepts: ['값 바꾸기'],
      lesson: { oneLine: '누를 때마다 조금씩 더하면 점점 커져요.', example: 'volume = volume + 1;', pitfall: '아래쪽 키는 빼기로 만들어요.' },
      code: [{ n: 6, text: "if (key === 'ArrowUp') spin = ___;", mark: 'blank' }],
      conditions: ['위쪽 키를 누르면 더 빨리 돌아요'],
      before: '빠르기가 고정돼 있어요', after: '키를 누를수록 빨라져요', minutes: 5,
    },
    {
      title: '최고 속도', scaffold: 'write',
      question: '계속 누르면 바람개비가 너무 빨라져서 보이지 않아요. 어떻게 막을까요?',
      goal: 'spin이 정한 최고 속도를 넘지 않게 하는 조건을 직접 써요.',
      concepts: ['조건문'],
      lesson: { oneLine: '값이 한계를 넘으면 한계값으로 되돌려요.', example: 'if (hp > MAX_HP) hp = MAX_HP;', pitfall: '숫자를 직접 쓰기보다 MAX_SPIN 같은 이름을 붙여요.' },
      code: [{ n: 7, text: '// spin이 MAX_SPIN을 넘지 않게', mark: 'write' }],
      conditions: ['아무리 눌러도 최고 속도를 넘지 않아요'],
      before: '끝없이 빨라져요', after: '최고 속도에서 멈춰요', minutes: 6,
    },
  ],
}
