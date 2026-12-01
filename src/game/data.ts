// 프로토타입용 예시 데이터. 실제 미션·단계 내용은 교육팀 자료로 바꿔야 합니다.

export type Kind = 'plaza' | 'store' | 'ramp' | 'tower' | 'jump' | 'board' | 'windmill' | 'landmark'

export interface Building {
  id: string
  name: string
  branch: string
  node: string
  kind: Kind
  i: number
  j: number
  stage: number // 지은 단계 수 (0이면 아직 설계도)
  stages: string[] // 단계 이름
  learn: string[] // 단계마다 배우는 것 (stages와 같은 길이)
}

export interface Landmark {
  id: string
  name: string
  revealedName: string
  i: number
  j: number
}

export const INITIAL_BUILDINGS: Building[] = [
  {
    id: 'plaza', name: '별 광장', branch: '코딩 첫걸음', node: '캐릭터를 별 위로', kind: 'plaza',
    i: 6, j: 6, stage: 1, stages: ['캐릭터를 별 위로'],
    learn: ['변수에 숫자를 저장하고, 그 숫자로 위치를 표현해요'],
  },
  {
    id: 'store', name: '코인 창고', branch: '코딩 첫걸음', node: '코인 모으기', kind: 'store',
    i: 6, j: 4, stage: 2, stages: ['코인 놓기', '코인 여러 개', '코인 먹기', '코인 세기'],
    learn: ['좌표로 물체를 화면에 놓아요', '배열로 여러 개를 한 번에 저장해요', '두 물체가 닿았는지 조건으로 확인해요', '변수로 개수를 세요'],
  },
  {
    id: 'ramp', name: '굴림길', branch: '코딩 첫걸음', node: '공 굴리기', kind: 'ramp',
    i: 4, j: 6, stage: 1, stages: ['공 굴리기', '속도 바꾸기', '튕기기'],
    learn: ['값을 조금씩 바꿔서 움직임을 만들어요', '속도를 변수로 표현해요', '조건으로 방향을 뒤집어요'],
  },
  {
    id: 'tower', name: '조종탑', branch: '움직이기', node: '키로 움직이기', kind: 'tower',
    i: 8, j: 5, stage: 2, stages: ['오른쪽으로', '네 방향', '벽에서 멈추기'],
    learn: ['키 입력을 받아 캐릭터를 움직여요', '조건으로 네 방향을 나눠요', '벽에 닿으면 멈추는 조건을 써요'],
  },
  {
    id: 'jump', name: '점프대', branch: '움직이기', node: '점프', kind: 'jump',
    i: 8, j: 7, stage: 1,
    stages: ['키를 누르면 뛰기', '점프 높이 바꾸기', '중력 더하기', '착지 판정 만들기', '나만의 점프 만들기'],
    learn: ['키를 누를 때 실행되는 이벤트를 배워요', '변수에 값을 저장하고 바꾸는 법을 배워요', '반복해서 값을 더하는 법을 배워요', '조건으로 땅에 닿았는지 판정해요', '배운 것을 조합해 나만의 규칙을 만들어요'],
  },
  {
    id: 'board', name: '게시판', branch: '화면 만들기', node: '카드 세 장', kind: 'board',
    i: 5, j: 8, stage: 0, stages: ['카드 세 장', '카드 꾸미기', '가운데 놓기'],
    learn: ['HTML 태그로 화면에 요소를 놓아요', 'CSS로 모양과 색을 꾸며요', '요소를 가운데 정렬해요'],
  },
  {
    id: 'windmill', name: '바람개비 집', branch: '코딩 첫걸음', node: '속도 바꾸기', kind: 'windmill',
    i: 4, j: 4, stage: 0, stages: ['속도 바꾸기', '빨라지고 느려지기'],
    learn: ['속도를 변수로 저장해요', '더하기·빼기로 값을 키우고 줄여요'],
  },
]

export const LANDMARKS: Landmark[] = [{ id: 'boss', name: '안개 속 큰 탑', revealedName: '보스의 탑', i: 11, j: 7 }]

/** 건물이 보여 주는 시야 반경. 단계가 오를수록 넓어짐 */
export function sightRadius(b: Building) {
  if (b.stage === 0) return -1
  return 2 + (b.stage >= 3 ? 1 : 0)
}

export interface CodeLine { n: number; text: string; edit?: boolean }

export interface StageInfo {
  todo: string // 할 일
  gets: string // 내 작품에 생기는 것
  code: CodeLine[] // 미션에서 보게 될 코드 (edit = 고칠 줄)
  minutes: number
}

// 단계별 학습 내용 예시. 없는 단계는 stageInfo()가 기본 문구를 만듭니다.
const STAGE_INFO: Record<string, StageInfo[]> = {
  jump: [
    {
      todo: '스페이스 키를 누르면 jump()가 실행되게 해요', gets: '스페이스 키를 누르면 캐릭터가 위로 뛰어요', minutes: 5,
      code: [{ n: 12, text: "document.addEventListener('keydown', (e) => {" }, { n: 13, text: "  if (e.code === 'Space') jump()", edit: true }, { n: 14, text: '})' }],
    },
    {
      todo: 'JUMP_POWER 값을 바꿔서 캐릭터가 별까지 뛰게 해요', gets: '점프 높이를 내 마음대로 바꿀 수 있어요', minutes: 5,
      code: [{ n: 48, text: '// 숫자를 바꾸면 점프 높이가 달라져요' }, { n: 51, text: 'const JUMP_POWER = -5;', edit: true }],
    },
    {
      todo: '매 순간 속도에 GRAVITY를 더해서 캐릭터가 떨어지게 해요', gets: '뛰어오른 캐릭터가 자연스럽게 떨어져요', minutes: 7,
      code: [{ n: 60, text: 'vy = vy + GRAVITY;', edit: true }, { n: 61, text: 'y = y + vy;' }],
    },
    {
      todo: '땅에 닿으면 멈추도록 조건을 써요', gets: '캐릭터가 땅에 딱 멈춰 서요', minutes: 8,
      code: [{ n: 70, text: 'if (y >= GROUND) {', edit: true }, { n: 71, text: '  y = GROUND; vy = 0;' }, { n: 72, text: '}' }],
    },
    {
      todo: '지금까지 배운 것을 섞어 나만의 점프를 만들어요', gets: '이단 점프, 높이뛰기 같은 나만의 점프', minutes: 10,
      code: [{ n: 1, text: '// 여기부터는 내 마음대로 만들어요', edit: true }],
    },
  ],
}

export function stageInfo(b: Building, k: number): StageInfo {
  const custom = STAGE_INFO[b.id]?.[k]
  if (custom) return custom
  return {
    todo: b.stages[k],
    gets: `${b.name}에 "${b.stages[k]}" 기능이 생겨요`,
    code: [{ n: 1, text: `// ${b.stages[k]}`, edit: true }],
    minutes: 5,
  }
}

// ---- 기록 (예시) ----
// 실제 서비스에서는 백엔드가 미션 이벤트(실행, 오류, 힌트, 멘토 도움, 시간)를 저장해야 합니다.
export interface StageRecord {
  runs: number // 실행해 본 횟수
  retries: number // 다시 시도 (틀린 횟수)
  hints: number // 힌트 사용
  mentor: number // 멘토 도움
  seconds: number // 걸린 시간
  alone: boolean // 힌트·멘토 없이 해냄
  stuck: string // 가장 오래 막힌 곳
  done: boolean
}

const FIXED_RECORDS: Record<string, Partial<StageRecord>[]> = {
  jump: [
    { runs: 6, retries: 3, hints: 1, mentor: 0, seconds: 500, stuck: '키 이름' },
    { runs: 3, retries: 2, hints: 1, mentor: 1, seconds: 225, stuck: '음수 값' },
  ],
}
const STUCK = ['숫자 위치', '줄 순서', '괄호', '변수 이름', '조건 방향', '반복 횟수']

/** k번째 단계(0부터)의 기록. 아직 시작 안 한 단계는 null */
export function recordFor(b: Building, k: number): StageRecord | null {
  if (b.stage === 0 || k > b.stage || k >= b.stages.length) return null
  // 지금 단계는 아이가 실제로 시작했을 때만 기록이 있음 (예시에서는 점프대 2단계만)
  if (k === b.stage && !FIXED_RECORDS[b.id]?.[k]) return null
  let h = 7
  for (const c of b.id + k) h = (h * 31 + c.charCodeAt(0)) % 9973
  const base = {
    runs: 4 + (h % 9), retries: h % 5, hints: (h >> 3) % 3, mentor: (h >> 5) % 2,
    seconds: 240 + (h % 7) * 60, stuck: STUCK[h % STUCK.length],
  }
  const r = { ...base, ...(FIXED_RECORDS[b.id]?.[k] ?? {}) }
  const done = k < b.stage
  // 지금 짓는 단계는 진행 중이라 숫자가 작음
  const scale = done ? 1 : 0.5
  const out = {
    runs: Math.round(r.runs * scale), retries: Math.round(r.retries * scale), hints: r.hints, mentor: r.mentor,
    seconds: Math.round(r.seconds * scale), stuck: r.stuck, done,
  }
  if (FIXED_RECORDS[b.id]?.[k]) Object.assign(out, { runs: r.runs, retries: r.retries, seconds: r.seconds })
  return { ...out, alone: done && out.hints === 0 && out.mentor === 0 }
}

export function formatTime(sec: number) {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  const mmss = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return h > 0 ? `${h}:${mmss}` : mmss
}
