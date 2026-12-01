import { useCallback, useEffect, useMemo, useState } from 'react'
import { StageScreen } from './stages/StageScreen'
import { CompleteScreen, type Completion } from './stages/CompleteScreen'
import { RecordScreen } from './records/RecordScreen'
import { TechTree } from './tree/TechTree'
import { INITIAL_BUILDINGS, LANDMARKS, sightRadius, type Building } from './game/data'
import { sightAt } from './game/pixel'
import { VillageMap } from './map/VillageMap'
import { BottomPanel, Minimap, ObjectivePanel, TopHud, type Track } from './hud/Hud'

export default function App() {
  const [buildings, setBuildings] = useState<Building[]>(INITIAL_BUILDINGS)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [completion, setCompletion] = useState<Completion | null>(null)
  const [risingId, setRisingId] = useState<string | null>(null)
  const [track, setTrack] = useState<Track>('web')
  const [stagesFor, setStagesFor] = useState<string | null>(null)
  const closeStages = useCallback(() => setStagesFor(null), [])
  const stageBuilding = buildings.find((b) => b.id === stagesFor)
  // null = 닫힘, '' = 전체 기록, 건물 id = 그 건물의 단계별 기록
  const [recordsFor, setRecordsFor] = useState<string | null>(null)
  const closeRecords = useCallback(() => setRecordsFor(null), [])
  const [treeOpen, setTreeOpen] = useState(false)
  const closeTree = useCallback(() => setTreeOpen(false), [])
  const anyDialog = !!stageBuilding || recordsFor !== null || treeOpen || !!completion

  const onMenu = (m: string) => {
    if (m === '기록') setRecordsFor('')
    if (m === '기술 트리') setTreeOpen(true)
  }

  // 대화상자가 없을 때 Esc = 건물 선택 해제
  useEffect(() => {
    if (anyDialog) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelectedId(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [anyDialog])

  const build = (id: string) => {
    const target = buildings.find((b) => b.id === id)
    if (!target || target.stage >= target.stages.length) return
    const next = buildings.map((b) => (b.id === id ? { ...b, stage: b.stage + 1 } : b))
    // 이번 단계로 새로 보이게 된 건물·랜드마크
    const src = (bs: Building[]) => bs.filter((b) => b.stage > 0).map((b) => ({ i: b.i, j: b.j, r: sightRadius(b) }))
    const before = src(buildings)
    const after = src(next)
    const revealed = [...buildings, ...LANDMARKS]
      .filter((p) => p.id !== id && sightAt(p.i, p.j, before) !== 'visible' && sightAt(p.i, p.j, after) === 'visible')
      .map((p) => ('revealedName' in p ? p.revealedName : p.name))
    setBuildings(next)
    setStagesFor(null)
    setCompletion({ buildingId: id, stageIndex: target.stage, revealed })
  }

  const goals = useMemo(() => {
    const jump = buildings.find((b) => b.id === 'jump')
    const sources = buildings.filter((b) => b.stage > 0).map((b) => ({ i: b.i, j: b.j, r: sightRadius(b) }))
    const boss = LANDMARKS[0]
    const built = buildings.filter((b) => b.stage > 0).length
    return [
      { text: '점프대 2단계 짓기', done: (jump?.stage ?? 0) >= 2 },
      { text: '동쪽 언덕의 큰 탑 밝히기', done: sightAt(boss.i, boss.j, sources) === 'visible' },
      { text: `건물 6채 짓기 (${Math.min(built, 6)}/6)`, done: built >= 6 },
    ]
  }, [buildings])

  return (
    <main style={{ position: 'relative', height: '100vh', minHeight: 640, overflow: 'hidden' }}>
      <h1 className="visually-hidden">CODECRAFT 마을 지도</h1>
      {track === 'web' ? (
        <>
          <VillageMap buildings={buildings} landmarks={LANDMARKS} selectedId={selectedId} onSelect={setSelectedId} risingId={risingId} />
          <ObjectivePanel goals={goals} />
          <Minimap buildings={buildings} />
          {selectedId && (
            <BottomPanel buildings={buildings} landmarks={LANDMARKS} selectedId={selectedId}
              onOpenStages={setStagesFor} onClose={() => setSelectedId(null)} />
          )}
        </>
      ) : (
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: '#0B0C0E' }}>
          <div className="pixel-panel" style={{ padding: '24px 32px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <strong style={{ fontSize: 'var(--fs-title)' }}>파이썬 지도</strong>
            <span style={{ color: 'var(--text-muted)' }}>프로토타입에서는 아직 만들지 않았어요.</span>
          </div>
        </div>
      )}
      <TopHud track={track} onTrack={setTrack} onMenu={onMenu} />
      {stageBuilding && <StageScreen building={stageBuilding} onClose={closeStages} onBuild={build} onOpenRecords={setRecordsFor} />}
      {treeOpen && (
        <TechTree buildings={buildings} landmarks={LANDMARKS} onClose={closeTree} onShowOnMap={(id) => { setSelectedId(id); setTreeOpen(false) }} />
      )}
      {recordsFor !== null && <RecordScreen buildings={buildings} initialBuildingId={recordsFor || undefined} onClose={closeRecords} />}
      {completion && (() => {
        const cb = buildings.find((b) => b.id === completion.buildingId)
        if (!cb) return null
        const close = () => {
          setCompletion(null)
          setSelectedId(cb.id)
          setRisingId(cb.id)
          window.setTimeout(() => setRisingId(null), 1200)
        }
        return (
          <CompleteScreen building={cb} done={completion}
            onNext={() => { setCompletion(null); setStagesFor(cb.id) }} onClose={close} />
        )
      })()}
    </main>
  )
}
