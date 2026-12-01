import { useEffect, useRef, useState } from 'react'
import { sightRadius, type Building, type Kind, type Landmark } from '../game/data'
import { sightAt } from '../game/pixel'
import { BuildingIcon } from '../map/BuildingSprite'

type Status = 'done' | 'now' | 'open' | 'lock' | 'next' | 'fog'

const PAL: Record<Status, { bg: string; line: string; label: string; text: string }> = {
  done: { bg: '#6E4A22', line: '#F0CF7A', label: '지은 건물', text: '#2B241A' },
  now: { bg: '#B8862F', line: '#FFF2C2', label: '짓는 중', text: '#2B241A' },
  open: { bg: '#2F5D8A', line: '#9FC3E0', label: '지을 수 있음', text: '#2B241A' },
  lock: { bg: '#2A2D33', line: '#59606C', label: '잠김 · 조건 필요', text: '#4A4238' },
  next: { bg: '#1F4A46', line: '#5FD3C5', label: '다음 강의', text: '#2B241A' },
  fog: { bg: '#121417', line: '#2E3238', label: '안개 속', text: '#4A4238' },
}

const BRANCHES = ['코딩 첫걸음', '움직이기', '게임 규칙', '화면 만들기', '반응하기']

type Node = { id: string; name: string; branch: string; era: 1 | 2 | 3; kind: Kind; status: Status; detail: string; buildingId?: string }

function buildNodes(buildings: Building[], landmarks: Landmark[]): Node[] {
  const by = (id: string) => buildings.find((b) => b.id === id)
  const jump = by('jump')?.stage ?? 0
  const sources = buildings.filter((b) => b.stage > 0).map((b) => ({ i: b.i, j: b.j, r: sightRadius(b) }))
  const boss = landmarks[0]
  const bossSeen = boss ? sightAt(boss.i, boss.j, sources) === 'visible' : false

  const fromBuildings: Node[] = buildings.map((b) => {
    const status: Status = b.stage === 0 ? 'open' : b.stage >= b.stages.length ? 'done' : 'now'
    return {
      id: b.id, name: b.name, branch: b.branch, era: 1, kind: b.kind, status, buildingId: b.id,
      detail: b.stage === 0
        ? `설계도 · 첫 단계에서 배우는 것: ${b.stages[0].concepts.join(', ')}`
        : b.stage >= b.stages.length ? `${b.stages.length}단계 모두 완성` : `${b.stage}/${b.stages.length}단계 · 다음: ${b.stages[b.stage].title} (${b.stages[b.stage].concepts.join(', ')})`,
    }
  })
  const extra: Node[] = [
    { id: 'weight', name: '무게추 탑', branch: '움직이기', era: 1, kind: 'tower', status: jump >= 3 ? 'open' : 'lock', detail: jump >= 3 ? '점프대 3단계를 지어서 열렸어요' : '점프대 3단계를 지으면 열려요' },
    { id: 'landing', name: '착지장', branch: '움직이기', era: 1, kind: 'ramp', status: jump >= 4 ? 'open' : 'lock', detail: '점프대 4단계를 지으면 열려요' },
    { id: 'score', name: '점수판', branch: '게임 규칙', era: 1, kind: 'board', status: 'lock', detail: '코인 창고 3단계를 지으면 열려요' },
    { id: 'boss', name: bossSeen ? boss.revealedName : '???', branch: '게임 규칙', era: 1, kind: 'landmark', status: bossSeen ? 'lock' : 'fog', detail: bossSeen ? '안개가 걷혔어요. 점수판을 지으면 길이 이어져요' : '동쪽 언덕 너머 안개 속에 있어요' },
    { id: 'cards', name: '카드 공방', branch: '화면 만들기', era: 1, kind: 'store', status: 'lock', detail: '게시판을 지으면 열려요' },
    { id: 'clue', name: '???', branch: '반응하기', era: 1, kind: 'store', status: 'fog', detail: '아직 아무도 가 보지 않은 땅이에요' },
    { id: 'like', name: '좋아요 종탑', branch: '반응하기', era: 1, kind: 'tower', status: 'lock', detail: '게시판 2단계를 지으면 열려요' },
    { id: 'bridge', name: '개념 다리', branch: '코딩 첫걸음', era: 2, kind: 'ramp', status: 'next', detail: '웹에서 배운 변수를 파이썬으로 가져가는 다리예요' },
    { id: 'light', name: '등대', branch: '움직이기', era: 2, kind: 'tower', status: 'next', detail: '파이썬 · 체력 상자 만들기' },
    { id: 'clock', name: '시계탑', branch: '게임 규칙', era: 2, kind: 'tower', status: 'next', detail: '파이썬 · 턴 반복하기' },
    { id: 'judge', name: '판정소', branch: '화면 만들기', era: 2, kind: 'board', status: 'next', detail: '파이썬 · 승패 가르기' },
    { id: 'f1', name: '???', branch: '움직이기', era: 3, kind: 'tower', status: 'fog', detail: '아직 이름도 알려지지 않은 시대예요' },
    { id: 'f2', name: '???', branch: '게임 규칙', era: 3, kind: 'store', status: 'fog', detail: '아직 이름도 알려지지 않은 시대예요' },
  ]
  return [...fromBuildings, ...extra]
}

const ERAS = [
  { n: 1 as const, roman: 'I', name: '웹', color: '#6E4A22', band: '#E6D8B8' },
  { n: 2 as const, roman: 'II', name: '파이썬', color: '#1F4A46', band: '#E0D1AE' },
  { n: 3 as const, roman: 'III', name: '???', color: '#121417', band: '#D9C9A4' },
]

type Props = { buildings: Building[]; landmarks: Landmark[]; onClose: () => void; onShowOnMap: (id: string) => void }

/** Figma 05 · 기술 트리 (시대별 전체 지도) */
export function TechTree({ buildings, landmarks, onClose, onShowOnMap }: Props) {
  const nodes = buildNodes(buildings, landmarks)
  const [selId, setSelId] = useState('jump')
  const sel = nodes.find((n) => n.id === selId) ?? nodes[0]
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const built = buildings.filter((b) => b.stage > 0)
  const building = built.filter((b) => b.stage < b.stages.length).length
  const hidden = nodes.filter((n) => n.era === 1 && (n.status === 'fog' || n.status === 'lock')).map((n) => n.name)

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 10, background: 'rgba(5,6,8,0.86)', overflow: 'auto', padding: 20 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="tree-title" tabIndex={-1}
        style={{ maxWidth: 1400, margin: '0 auto', background: '#EDE1C6', color: '#2B241A', border: '2px solid #B39A6E', outline: 'none',
          padding: '24px 28px', display: 'flex', gap: 28, flexWrap: 'wrap' }}>

        {/* 왼쪽: 강의 정보 */}
        <aside style={{ flex: '0 1 320px', minWidth: 260, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <h2 id="tree-title" style={{ margin: 0, fontSize: 'var(--fs-title)' }}>기술 트리</h2>
            <div style={{ flex: 1 }} />
            <button type="button" className="pixel-button pixel-button--dark" onClick={onClose}>닫기</button>
          </div>
          <div style={{ background: '#2B2F36', color: '#EFE6D2', padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <strong style={{ fontSize: 'var(--fs-title)' }}>웹</strong>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, lineHeight: 1.8 }}>
              <li>지은 건물 {built.length}채 · 짓는 중 {building}채</li>
                            <li>다음: 파이썬 (개념 다리를 지으면 열려요)</li>
            </ul>
            <strong style={{ fontSize: 'var(--fs-caption)', color: '#B9AC92' }}>아직 열리지 않은 건물</strong>
            <p style={{ margin: 0, fontSize: 13, color: '#D9CFBB', lineHeight: 1.6 }}>{hidden.join(', ')}</p>

            {/* 선택한 노드 (AoE 툴팁 자리) */}
            <div aria-live="polite" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(239,230,210,0.2)', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12, color: '#B9AC92' }}>선택한 건물</span>
              <strong style={{ fontSize: 17 }}>{sel.name}</strong>
              <span style={{ fontSize: 12, fontWeight: 700, color: PAL[sel.status].line === '#2E3238' ? '#9AA1AC' : PAL[sel.status].line }}>{PAL[sel.status].label}</span>
              <span style={{ fontSize: 13, color: '#D9CFBB', lineHeight: 1.5 }}>{sel.detail}</span>
              {sel.buildingId && (
                <button type="button" className="pixel-button" style={{ marginTop: 4, alignSelf: 'flex-start' }} onClick={() => onShowOnMap(sel.buildingId!)}>지도에서 보기</button>
              )}
            </div>

            <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(239,230,210,0.12)', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 7 }}>
              <strong style={{ fontSize: 14 }}>범례</strong>
              {(Object.keys(PAL) as Status[]).map((k) => (
                <span key={k} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
                  <span style={{ width: 16, height: 16, background: PAL[k].bg, border: `2px solid ${PAL[k].line}` }} />{PAL[k].label}
                </span>
              ))}
            </div>
          </div>
        </aside>

        {/* 오른쪽: 트리 */}
        <section aria-label="시대별 건물" style={{ flex: '1 1 760px', minWidth: 0, overflowX: 'auto' }}>
          <div style={{ minWidth: 820, display: 'grid', gridTemplateColumns: `150px repeat(${BRANCHES.length}, minmax(0, 1fr))` }}>
            <span />
            {BRANCHES.map((br) => (
              <strong key={br} style={{ textAlign: 'center', fontSize: 14, color: '#5A3810', padding: '6px 0 10px' }}>{br}</strong>
            ))}
            {ERAS.map((era) => (
              <EraRow key={era.n} era={era} nodes={nodes.filter((n) => n.era === era.n)} selId={selId} onPick={setSelId} />
            ))}
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 20, flexWrap: 'wrap' }}>
            <button type="button" className="pixel-button" onClick={onClose}>지도로 돌아가기</button>
            <button type="button" className="pixel-button" disabled>파이썬 ▶</button>
          </div>
        </section>
      </div>
    </div>
  )
}

function EraRow({ era, nodes, selId, onPick }: { era: (typeof ERAS)[number]; nodes: Node[]; selId: string; onPick: (id: string) => void }) {
  return (
    <>
      <div style={{ background: era.band, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '18px 0', borderTop: '1px solid #C9B58C' }}>
        <strong style={{ fontSize: 15, textAlign: 'center' }}>{era.name}</strong>
        <span className="pixel-number" aria-hidden="true" style={{ width: 64, height: 64, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 24, color: '#FFF2C2',
          background: era.color, border: '3px solid #15110D', boxShadow: 'inset 2px 2px 0 rgba(255,255,255,.35), inset -2px -3px 0 rgba(0,0,0,.35)' }}>{era.roman}</span>
      </div>
      {BRANCHES.map((br) => {
        const col = nodes.filter((n) => n.branch === br)
        return (
          <div key={br} style={{ background: era.band, borderTop: '1px solid #C9B58C', padding: '18px 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {col.map((n, k) => (
              <div key={n.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {k > 0 && <span aria-hidden="true" style={{ width: 4, height: 18, background: '#5A3810' }} />}
                <TreeNode n={n} on={n.id === selId} onPick={onPick} />
              </div>
            ))}
          </div>
        )
      })}
    </>
  )
}

function TreeNode({ n, on, onPick }: { n: Node; on: boolean; onPick: (id: string) => void }) {
  const p = PAL[n.status]
  return (
    <button type="button" onClick={() => onPick(n.id)} onFocus={() => onPick(n.id)} aria-pressed={on} aria-label={`${n.name}, ${p.label}`}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 0, padding: 0, cursor: 'pointer' }}>
      <span style={{ width: 80, height: 64, display: 'grid', placeItems: 'center', background: p.bg, border: `${n.status === 'now' || on ? 4 : 3}px solid ${on ? '#FFFFFF' : p.line}`,
        boxShadow: 'inset 2px 2px 0 rgba(255,255,255,.2), inset -2px -3px 0 rgba(0,0,0,.3)', opacity: n.status === 'fog' ? 0.85 : 1 }}>
        <BuildingIcon kind={n.kind} stage={2} size={52} bg="transparent"
          look={n.status === 'fog' ? 'silhouette' : n.status === 'open' ? 'ghost' : n.status === 'lock' ? 'silhouette' : 'solid'} />
      </span>
      <span style={{ fontSize: 12, fontWeight: 700, color: p.text }}>{n.name}</span>
    </button>
  )
}
