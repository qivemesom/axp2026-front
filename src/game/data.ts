// 프로토타입용 예시 데이터. 단계 내용은 content.ts에 있고, 교육팀 자료로 바꿔야 합니다.

import { STAGES, type Stage } from './content'

export type Kind = 'plaza' | 'store' | 'ramp' | 'tower' | 'jump' | 'board' | 'windmill' | 'landmark'

export interface Building {
  id: string
  name: string // 건물 이름 (지도 장식)
  branch: string // 갈래
  node: string // 노드 = 만드는 기능
  kind: Kind
  i: number
  j: number
  stage: number // 지은 단계 수 (0 = 아직 설계도, 3 = 완성)
  stages: Stage[] // 고치기 → 채우기 → 직접 쓰기
}

export interface Landmark {
  id: string
  name: string
  revealedName: string
  i: number
  j: number
}

const B = (id: string, name: string, branch: string, node: string, kind: Kind, i: number, j: number, stage: number): Building =>
  ({ id, name, branch, node, kind, i, j, stage, stages: STAGES[id] })

export const INITIAL_BUILDINGS: Building[] = [
  B('plaza', '별 광장', '코딩 첫걸음', '캐릭터를 별 위로', 'plaza', 6, 6, 3),
  B('store', '코인 창고', '코딩 첫걸음', '코인 모으기', 'store', 6, 4, 2),
  B('ramp', '굴림길', '코딩 첫걸음', '공 굴리기', 'ramp', 4, 6, 1),
  B('tower', '조종탑', '움직이기', '키로 움직이기', 'tower', 8, 5, 2),
  B('jump', '점프대', '움직이기', '점프', 'jump', 8, 7, 1),
  B('board', '게시판', '화면 만들기', '카드 세 장', 'board', 5, 8, 0),
  B('windmill', '바람개비 집', '코딩 첫걸음', '속도 바꾸기', 'windmill', 4, 4, 0),
]

export const LANDMARKS: Landmark[] = [{ id: 'boss', name: '안개 속 큰 탑', revealedName: '보스의 탑', i: 11, j: 7 }]

/** 건물이 보여 주는 시야 반경. 단계가 오를수록 넓어짐 */
export function sightRadius(b: Building) {
  if (b.stage === 0) return -1
  return 2 + (b.stage >= 3 ? 1 : 0)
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
