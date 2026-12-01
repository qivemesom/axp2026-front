import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { sightRadius, type Building, type Landmark, type Kind } from '../game/data'
import { GRID, MAP_H, MAP_W, TH, TW, diamond, sightAt, stairs, toScreen, type Sight } from '../game/pixel'
import { BuildingSprite } from './BuildingSprite'

/** 지도 전체 배율. 숫자를 줄이면 지도가 작아짐 */
export const MAP_SCALE = 0.68

const GREENS = ['#6F8D3E', '#67853A', '#76944A']
const OUT = '#15110D'

/** 건물 꼭대기까지의 대략적인 높이 (이름표 위치용) */
function topOf(kind: Kind, stage: number) {
  const s = Math.max(1, stage)
  switch (kind) {
    case 'plaza': return 60
    case 'store': return 26 + s * 6 + 24 + s * 2
    case 'ramp': return 8 + s * 4 + 10
    case 'tower': return 50 + s * 14 + 38
    case 'jump': return [0, 28, 52, 70, 70, 86][s] + (s >= 2 ? 68 : 0) + (s === 5 ? 30 : 0)
    case 'board': return 18 + s * 6 + 18
    case 'windmill': return 30 + s * 6 + 20 + 34
    case 'landmark': return 200
  }
}

type Props = {
  buildings: Building[]
  landmarks: Landmark[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  risingId?: string | null
}

type Obj = { order: number; key: string; node: ReactNode }

export function VillageMap({ buildings, landmarks, selectedId, onSelect, risingId }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean; on: boolean }>({ sx: 0, sy: 0, ox: 0, oy: 0, moved: false, on: false })

  // 처음에 별 광장이 화면 가운데(조금 위)에 오도록
  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const center = toScreen(6, 6)
    setOffset({ x: el.clientWidth / 2 - center.x * MAP_SCALE, y: el.clientHeight * 0.4 - center.y * MAP_SCALE })
  }, [])

  const sources = useMemo(
    () => buildings.filter((b) => b.stage > 0).map((b) => ({ i: b.i, j: b.j, r: sightRadius(b) })),
    [buildings],
  )
  const sight = (i: number, j: number): Sight => sightAt(i, j, sources)

  const occupied = new Set([...buildings, ...landmarks].map((b) => `${b.i},${b.j}`))
  const isWater = (i: number, j: number) => i - j <= -5

  // ---- 지형 타일 ----
  const tiles: ReactNode[] = []
  const objs: Obj[] = []
  for (let s = 0; s <= (GRID - 1) * 2; s++) {
    for (let i = 0; i < GRID; i++) {
      const j = s - i
      if (j < 0 || j >= GRID) continue
      const sg = sight(i, j)
      if (sg === 'fog') continue
      const { x, y } = toScreen(i, j)
      const water = isWater(i, j)
      const b = buildings.find((q) => q.i === i && q.j === j && q.stage > 0)
      let fill = water ? ((i + j) % 2 ? '#3D6B83' : '#46778F') : GREENS[(i * 7 + j * 3) % 3]
      if (!water && b) fill = (i + j) % 2 ? '#A88B5A' : '#9C7F50'
      if (!water && i - j === -4) fill = '#C2A973'
      const d = stairs(diamond(x, y))
      tiles.push(<path key={`t${i}-${j}`} d={d} fill={fill} />)
      if (sg === 'explored') tiles.push(<path key={`f${i}-${j}`} d={d} fill="#05060A" fillOpacity={0.62} />)

      // 나무·바위 (빈 땅에만, 위치는 고정된 규칙으로)
      if (!water && !occupied.has(`${i},${j}`) && i - j !== -4) {
        const h = (i * 31 + j * 17) % 9
        const dim = sg === 'explored' ? 0.4 : 1
        if (h === 1 || h === 4) {
          const tx = x - 12 + ((h * 6) % 24)
          const ty = y + 8
          objs.push({
            order: s, key: `tree${i}-${j}`,
            node: (
              <g key={`tree${i}-${j}`} opacity={dim} aria-hidden="true">
                <path d={`M${tx - 4} ${ty - 5} H${tx + 4} V${ty + 5} H${tx - 4} Z`} fill="#3E2C1C" />
                <path d={stairs([[tx, ty - 38], [tx + 20, ty - 5], [tx - 20, ty - 5]])} fill="#2E4620" stroke={OUT} strokeWidth={2.5} />
                <path d={stairs([[tx, ty - 58], [tx + 15, ty - 28], [tx - 15, ty - 28]])} fill="#3B5A29" stroke={OUT} strokeWidth={2.5} />
              </g>
            ),
          })
        } else if (h === 7) {
          objs.push({
            order: s, key: `rock${i}-${j}`,
            node: <path key={`rock${i}-${j}`} opacity={dim} d={stairs([[x + 3, y + 6], [x + 18, y - 6], [x + 36, y + 4], [x + 23, y + 14]], 3)} fill="#8A867C" stroke={OUT} strokeWidth={2.5} />,
          })
        }
      }
    }
  }

  // ---- 건물, 설계도, 랜드마크 ----
  const labels: ReactNode[] = []
  for (const b of buildings) {
    const sg = sight(b.i, b.j)
    if (sg === 'fog') continue
    const { x, y } = toScreen(b.i, b.j)
    const look = b.stage === 0 ? 'ghost' : 'solid'
    objs.push({ order: b.i + b.j + 0.5, key: b.id, node: <g key={b.id} className={b.id === risingId ? 'rise' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}><BuildingSprite kind={b.kind} stage={b.stage} cx={x} cy={y} look={look} /></g> })
    const top = topOf(b.kind, b.stage)
    const sel = b.id === selectedId
    labels.push(
      <g key={`l-${b.id}`} className="map-label" aria-hidden="true">
        <text x={x} y={y - top - 38} textAnchor="middle" fontFamily="var(--font-ui)" fontWeight={700} fontSize={sel ? 27 : 21}
          fill="#fff" stroke="#0B0C0E" strokeWidth={sel ? 6 : 5} paintOrder="stroke">
          {b.stage === 0 ? `+ ${b.name} 설계도` : b.name}
        </text>
        <text x={x} y={y - top - 12} textAnchor="middle" fontFamily={b.stage === 0 ? 'var(--font-ui)' : 'var(--font-pixel)'} fontWeight={700} fontSize={sel ? 19 : 15}
          fill={b.stage === 0 ? '#B6F7BE' : sel ? '#F0CF7A' : '#D9CFBB'} stroke="#0B0C0E" strokeWidth={4} paintOrder="stroke">
          {b.stage === 0 ? '설계도' : `${b.stage}/${b.stages.length}`}
        </text>
      </g>,
    )
  }
  for (const l of landmarks) {
    const lsg = sight(l.i, l.j)
    if (lsg === 'fog') continue
    const seen = lsg === 'visible'
    const { x, y } = toScreen(l.i, l.j)
    objs.push({ order: l.i + l.j + 0.5, key: l.id, node: <BuildingSprite key={l.id} kind="landmark" stage={1} cx={x} cy={y} look={seen ? 'solid' : 'silhouette'} /> })
    labels.push(
      <g key={`l-${l.id}`} aria-hidden="true">
        <text x={x} y={y - 242} textAnchor="middle" fontFamily="var(--font-ui)" fontWeight={700} fontSize={21} fill={seen ? '#fff' : '#B9AC92'} stroke="#0B0C0E" strokeWidth={4} paintOrder="stroke">{seen ? l.revealedName : l.name}</text>
        <text x={x} y={y - 218} textAnchor="middle" fontFamily="var(--font-pixel)" fontWeight={700} fontSize={15} fill="#F0CF7A" stroke="#0B0C0E" strokeWidth={4} paintOrder="stroke">{seen ? 'NEW' : '???'}</text>
      </g>,
    )
  }
  objs.sort((a, b) => a.order - b.order)

  // 선택 테두리
  const selTarget = [...buildings, ...landmarks].find((b) => b.id === selectedId)
  const selRing = selTarget ? (() => {
    const { x, y } = toScreen(selTarget.i, selTarget.j)
    return <path d={stairs(diamond(x, y, TW - 14, TH - 8))} fill="none" stroke="#fff" strokeWidth={3} />
  })() : null

  // ---- 클릭 영역 (키보드로도 선택 가능) ----
  const hits = [...buildings.filter((b) => sight(b.i, b.j) !== 'fog'), ...landmarks.filter((l) => sight(l.i, l.j) !== 'fog')].map((t) => {
    const { x, y } = toScreen(t.i, t.j)
    const isB = 'stage' in t
    const top = isB ? topOf((t as Building).kind, (t as Building).stage) : 200
    const label = isB ? `${t.name}${(t as Building).stage === 0 ? ' 설계도' : ` ${(t as Building).stage}단계`}` : `${t.name}, 안개 속`
    const choose = () => { if (!drag.current.moved) onSelect(t.id) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(t.id) } }
    return (
      <g key={`h-${t.id}`} className="map-hit" role="button" tabIndex={0} aria-label={label} aria-pressed={t.id === selectedId}
        onClick={choose} onKeyDown={onKey} style={{ cursor: 'pointer', outline: 'none' }}>
        <path d={stairs(diamond(x, y))} fill="transparent" />
        <rect x={x - TW * 0.6} y={y - top} width={TW * 1.2} height={top} fill="transparent" />
      </g>
    )
  })

  // ---- 드래그로 지도 이동 ----
  const onDown = (e: PointerEvent) => {
    drag.current = { sx: e.clientX, sy: e.clientY, ox: offset.x, oy: offset.y, moved: false, on: true }
  }
  const onMove = (e: PointerEvent) => {
    const d = drag.current
    if (!d.on) return
    const dx = e.clientX - d.sx
    const dy = e.clientY - d.sy
    if (!d.moved && Math.hypot(dx, dy) > 5) {
      d.moved = true
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    }
    if (d.moved) setOffset({ x: d.ox + dx, y: d.oy + dy })
  }
  const onUp = () => {
    drag.current.on = false
    // 클릭 이벤트가 먼저 처리된 뒤 초기화
    setTimeout(() => { drag.current.moved = false }, 0)
  }

  return (
    <div
      ref={wrapRef}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onClick={(e) => { if (!drag.current.moved && !(e.target as Element).closest('.map-hit')) onSelect(null) }}
      style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#0B0C0E', cursor: drag.current.moved ? 'grabbing' : 'grab', touchAction: 'none' }}
    >
      <svg
        width={MAP_W * MAP_SCALE}
        height={MAP_H * MAP_SCALE}
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        role="group"
        aria-label="마을 지도. 끌어서 이동하고, 건물을 눌러 고르세요."
        style={{ position: 'absolute', left: offset.x, top: offset.y, display: 'block', userSelect: 'none' }}
        shapeRendering="crispEdges"
      >
        <g>{tiles}</g>
        {selRing}
        <g>{objs.map((o) => o.node)}</g>
        <g>{labels}</g>
        <g>{hits}</g>
      </svg>
    </div>
  )
}
