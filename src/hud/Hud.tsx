import { useState } from 'react'
import { sightRadius, type Building, type Landmark } from '../game/data'
import { SCAFFOLD_LABEL } from '../game/content'
import { GRID, sightAt } from '../game/pixel'
import { BuildingIcon } from '../map/BuildingSprite'

export type Track = 'web' | 'python'

export function TopHud({ track, onTrack, onMenu }: { track: Track; onTrack: (t: Track) => void; onMenu: (menu: string) => void }) {
  return (
    <header className="pixel-panel" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 60, display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', padding: '0 16px', zIndex: 2, borderWidth: '0 0 1px' }}>
      <span style={{ fontSize: 'var(--fs-body)', fontWeight: 700, letterSpacing: 2 }}>CODECRAFT</span>

      {/* 강의 탭: 웹 / 파이썬 */}
      <div role="tablist" aria-label="강의" style={{ display: 'flex', gap: 4, padding: 3, background: 'rgba(255,255,255,0.06)' }}>
        {([['web', '웹'], ['python', '파이썬']] as [Track, string][]).map(([id, label]) => {
          const on = track === id
          return (
            <button key={id} type="button" role="tab" aria-selected={on} onClick={() => onTrack(id)}
              style={{ minWidth: 96, minHeight: 36, cursor: 'pointer', border: 0, fontWeight: 700, fontSize: 'var(--fs-body)',
                background: on ? 'var(--text)' : 'transparent', color: on ? '#1E1B16' : 'var(--text-muted)' }}>
              {label}
            </button>
          )
        })}
      </div>

      <nav style={{ display: 'flex', gap: 4, justifySelf: 'end' }} aria-label="메뉴">
        {['기술 트리', '기록', '멘토', '메뉴'].map((m) => (
          <button key={m} type="button" className="ghost-button" onClick={() => onMenu(m)}>{m}</button>
        ))}
      </nav>
    </header>
  )
}

/** 탐험 목표: 평소에는 작은 버튼, 누르면 펼쳐짐 */
export function ObjectivePanel({ goals }: { goals: { text: string; done: boolean }[] }) {
  const [open, setOpen] = useState(false)
  const done = goals.filter((g) => g.done).length
  return (
    <section aria-label="탐험 목표" style={{ position: 'absolute', top: 76, right: 16, zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
      <button type="button" className="pixel-panel" aria-expanded={open} onClick={() => setOpen((v) => !v)}
        style={{ cursor: 'pointer', padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--fs-caption)', color: 'var(--text)' }}>
        <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><path d="M1 0v14M1 1h9l-2 3 2 3H1" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        목표 <span className="pixel-number">{done}/{goals.length}</span>
        <span aria-hidden="true" style={{ fontSize: 10, color: 'var(--text-muted)' }}>{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <ul className="pixel-panel" style={{ listStyle: 'none', margin: 0, padding: '12px 14px', width: 250, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {goals.map((g) => (
            <li key={g.text} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--fs-caption)', color: g.done ? 'var(--text-muted)' : 'var(--text)' }}>
              <span aria-hidden="true" style={{ width: 12, height: 12, background: g.done ? 'var(--text-muted)' : 'transparent', border: '2px solid var(--text-muted)' }} />
              <span style={{ textDecoration: g.done ? 'line-through' : undefined }}>{g.text}<span className="visually-hidden">{g.done ? ' 완료' : ' 진행 전'}</span></span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

type BottomProps = {
  buildings: Building[]
  landmarks: Landmark[]
  selectedId: string
  onOpenStages: (id: string) => void
  onClose: () => void
}

/** 건물을 골랐을 때만 아래에서 올라오는 패널 */
export function BottomPanel({ buildings, landmarks, selectedId, onOpenStages, onClose }: BottomProps) {
  const sel = buildings.find((b) => b.id === selectedId)
  const selLandmark = landmarks.find((l) => l.id === selectedId)
  if (!sel && !selLandmark) return null

  return (
    <section className="pixel-panel slide-up" aria-label="선택한 건물" aria-live="polite"
      style={{ position: 'absolute', left: '50%', bottom: 16, transform: 'translateX(-50%)', width: 'min(680px, calc(100% - 240px))', minWidth: 360,
        padding: '16px 18px', display: 'flex', gap: 16, zIndex: 2 }}>
      <button type="button" onClick={onClose} aria-label="닫기"
        style={{ position: 'absolute', top: 8, right: 8, width: 32, height: 32, border: 0, background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 18 }}>×</button>
      {sel && <SelectedBuilding b={sel} onOpenStages={onOpenStages} />}
      {selLandmark && (() => {
        const sources = buildings.filter((b) => b.stage > 0).map((b) => ({ i: b.i, j: b.j, r: sightRadius(b) }))
        const seen = sightAt(selLandmark.i, selLandmark.j, sources) === 'visible'
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingRight: 32 }}>
            <h2 style={{ margin: 0, fontSize: 'var(--fs-title)' }}>{seen ? selLandmark.revealedName : selLandmark.name}</h2>
            <p style={{ margin: 0, fontSize: 'var(--fs-body)', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              {seen ? '안개가 걷히고 탑이 모습을 드러냈어요.' : '아직 안개에 가려 있어요. 가까운 건물의 단계를 올리면 보이기 시작해요.'}
            </p>
          </div>
        )
      })()}
    </section>
  )
}

function SelectedBuilding({ b, onOpenStages }: { b: Building; onOpenStages: (id: string) => void }) {
  const max = b.stages.length
  const done = b.stage >= max
  return (
    <>
      <BuildingIcon kind={b.kind} stage={Math.max(1, b.stage)} size={96} look={b.stage === 0 ? 'ghost' : 'solid'} bg="rgba(255,255,255,0.04)" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0, flex: 1, paddingRight: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 'var(--fs-title)' }}>{b.name}</h2>
          <span className="pixel-number" style={{ fontSize: 13, color: 'var(--text-muted)' }}>{b.stage}/{max}</span>
        </div>
        {done ? (
          <p style={{ margin: 0, fontSize: 'var(--fs-body)', color: 'var(--text-muted)' }}>모든 단계를 지었어요.</p>
        ) : (
          <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '2px 12px', fontSize: 'var(--fs-body)' }}>
            <dt style={{ color: 'var(--text-muted)' }}>{b.stage === 0 ? '첫 단계' : '다음 단계'}</dt>
            <dd style={{ margin: 0 }}>{b.stages[b.stage].title} <span style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-caption)' }}>· {SCAFFOLD_LABEL[b.stages[b.stage].scaffold]}</span></dd>
            <dt style={{ color: 'var(--text-muted)' }}>배우는 것</dt>
            <dd style={{ margin: 0, fontWeight: 700 }}>{b.stages[b.stage].concepts.join(' · ')}</dd>
          </dl>
        )}
        <div style={{ marginTop: 4 }}>
          <button type="button" className="pixel-button pixel-button--gold" onClick={() => onOpenStages(b.id)}>단계 보기</button>
        </div>
      </div>
    </>
  )
}

/** 오른쪽 아래 작은 미니맵 */
export function Minimap({ buildings }: { buildings: Building[] }) {
  const sources = buildings.filter((b) => b.stage > 0).map((b) => ({ i: b.i, j: b.j, r: sightRadius(b) }))
  const cells = []
  for (let i = 0; i < GRID; i++)
    for (let j = 0; j < GRID; j++) {
      const sg = sightAt(i, j, sources)
      const water = i - j <= -5
      let c = 'transparent'
      if (sg === 'explored') c = water ? '#2C4F61' : '#3E4F24'
      if (sg === 'visible') c = water ? '#46778F' : '#6F8D3E'
      if (buildings.some((b) => b.i === i && b.j === j && b.stage > 0)) c = '#EFE6D2'
      const x = 100 + (i - j) * 7
      const y = 52 + (i + j - 12) * 3.5
      cells.push(<path key={`${i}-${j}`} d={`M${x} ${y - 3.5} L${x + 7} ${y} L${x} ${y + 3.5} L${x - 7} ${y} Z`} fill={c} />)
    }
  return (
    <svg width="200" height="104" viewBox="0 0 200 104" role="img" aria-label="미니맵: 밝은 곳은 보이는 땅, 어두운 곳은 가 본 땅"
      style={{ position: 'absolute', right: 16, bottom: 16, zIndex: 2, background: 'rgba(11,12,14,0.75)', border: '1px solid var(--line)' }}>
      {cells}
    </svg>
  )
}
