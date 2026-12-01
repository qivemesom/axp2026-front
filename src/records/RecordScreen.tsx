import { useEffect, useRef, useState, type ReactNode } from 'react'
import { formatTime, recordFor, type Building, type StageRecord } from '../game/data'

type Tab = 'summary' | 'building' | 'stage'

const SLATE = '#2B2F36'
const ROW_A = '#3A414D'
const ROW_B = '#323843'
const EDGE = '#14171C'
const BRASS = '#C9A45C'
const INK = '#2B241A'
const INK_SOFT = '#5A4A33'

const CHIP: Record<string, string> = {
  plaza: '#4F6BD8', store: '#B4502B', ramp: '#3E9A6A', tower: '#8A6A3B', jump: '#6E4A22', board: '#5E4429', windmill: '#56626F', landmark: '#333',
}

type Props = { buildings: Building[]; initialBuildingId?: string; onClose: () => void }

function totals(b: Building) {
  const recs = b.stages.map((_, k) => recordFor(b, k)).filter((r): r is StageRecord => !!r)
  const sum = (f: (r: StageRecord) => number) => recs.reduce((a, r) => a + f(r), 0)
  return {
    runs: sum((r) => r.runs), retries: sum((r) => r.retries), hints: sum((r) => r.hints), mentor: sum((r) => r.mentor),
    seconds: sum((r) => r.seconds), alone: recs.filter((r) => r.alone).length, inProgress: recs.some((r) => !r.done),
  }
}

/** Figma 04 · 기록 요약 (건물별 / 단계별) */
export function RecordScreen({ buildings, initialBuildingId, onClose }: Props) {
  const started = buildings.filter((b) => b.stage > 0)
  const [tab, setTab] = useState<Tab>(initialBuildingId ? 'stage' : 'building')
  const [focusId, setFocusId] = useState(initialBuildingId && started.some((b) => b.id === initialBuildingId) ? initialBuildingId : started[started.length - 1]?.id)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const all = started.map((b) => ({ b, t: totals(b) }))
  const weekSeconds = all.reduce((a, x) => a + x.t.seconds, 0)
  const focus = started.find((b) => b.id === focusId) ?? started[0]

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 10, background: 'rgba(5,6,8,0.78)', display: 'grid', placeItems: 'center', padding: '40px 24px 24px', overflow: 'auto' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="record-title" tabIndex={-1}
        style={{ width: 'min(1200px, 100%)', background: '#EDE1C6', border: '2px solid #B39A6E', outline: 'none' }}>
        <div style={{ color: INK, padding: '28px 36px', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <header style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h2 id="record-title" style={{ margin: 0, fontSize: 'var(--fs-title)' }}>기록</h2>
            <span style={{ fontSize: 'var(--fs-caption)', color: INK_SOFT }}>
              이번 주 코딩한 시간 <span className="pixel-number" style={{ color: INK }}>{formatTime(weekSeconds)}</span>
            </span>
            <div style={{ flex: 1 }} />
            <button type="button" className="pixel-button pixel-button--dark" onClick={onClose}>닫기</button>
          </header>

          {tab === 'summary' && <Summary all={all} />}

          {tab === 'building' && (
            <PixelTable
              caption="건물별 기록"
              head={['건물', '지은 단계', '실행해 본 횟수', '다시 시도', '힌트 사용', '멘토 도움', '걸린 시간', '혼자 해낸 단계']}
              rows={all.map(({ b, t }) => ({
                key: b.id,
                first: (
                  <button type="button" onClick={() => { setFocusId(b.id); setTab('stage') }} aria-label={`${b.name} 단계별 기록 보기`}
                    style={{ cursor: 'pointer', border: '2px solid #0E0C09', background: CHIP[b.kind], color: '#fff', fontWeight: 700, fontSize: 14, padding: '4px 12px',
                      boxShadow: 'inset 2px 2px 0 rgba(255,255,255,.3), inset -2px -2px 0 rgba(0,0,0,.35)' }}>{b.name}</button>
                ),
                tag: t.inProgress ? '짓는 중' : undefined,
                cells: [`${b.stage}/${b.stages.length}`, t.runs, t.retries, t.hints, t.mentor, formatTime(t.seconds), t.alone],
                highlight: t.retries === Math.max(...all.map((x) => x.t.retries)) ? 2 : -1,
              }))}
            />
          )}

          {tab === 'stage' && focus && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <label htmlFor="record-building" style={{ fontSize: 20, fontWeight: 700 }}>건물</label>
                <select id="record-building" value={focus.id} onChange={(e) => setFocusId(e.target.value)}
                  style={{ font: 'inherit', fontSize: 16, fontWeight: 700, padding: '6px 10px', background: SLATE, color: '#EFE6D2', border: `2px solid ${BRASS}`, borderRadius: 0 }}>
                  {started.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
                <span style={{ fontSize: 14, color: INK_SOFT }}>· 단계별 기록</span>
              </div>
              <PixelTable
                caption={`${focus.name} 단계별 기록`}
                head={['단계', '상태', '실행해 본 횟수', '다시 시도', '힌트 사용', '멘토 도움', '걸린 시간', '가장 오래 막힌 곳']}
                rows={focus.stages.flatMap((st, k) => {
                  const r = recordFor(focus, k)
                  if (!r) return []
                  return [{
                    key: st.title,
                    first: <span style={{ fontWeight: 700, fontSize: 14, color: '#fff', background: r.done ? '#6E4A22' : '#B8862F', border: '2px solid #0E0C09', padding: '4px 10px' }}>{k + 1} · {st.title}</span>,
                    cells: [r.done ? '완성' : '짓는 중', r.runs, r.retries, r.hints, r.mentor, formatTime(r.seconds), r.stuck],
                    highlight: r.done ? -1 : 0,
                  }]
                })}
              />
            </>
          )}

          <Narrative all={all} />

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div role="tablist" aria-label="기록 보기" style={{ display: 'flex', gap: 4, padding: 3, background: 'rgba(43,36,26,0.08)' }}>
              {([['summary', '요약'], ['building', '건물별'], ['stage', '단계별']] as [Tab, string][]).map(([id, label]) => (
                <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                  style={{ minWidth: 96, minHeight: 36, border: 0, cursor: 'pointer', fontWeight: 700, fontSize: 'var(--fs-body)',
                    background: tab === id ? SLATE : 'transparent', color: tab === id ? '#EFE6D2' : INK_SOFT }}>{label}</button>
              ))}
            </div>
            <div style={{ flex: 1 }} />
            <button type="button" className="pixel-button">멘토에게 보여 주기</button>
          </div>
        </div>
      </div>
    </div>
  )
}

type Row = { key: string; first: ReactNode; tag?: string; cells: (string | number)[]; highlight: number }

function PixelTable({ caption, head, rows }: { caption: string; head: string[]; rows: Row[] }) {
  const cell = (bg: string, align: 'left' | 'center') => ({
    background: bg, border: `1px solid ${EDGE}`, padding: '9px 12px', textAlign: align, color: '#EFE6D2', verticalAlign: 'middle' as const,
  })
  return (
    <div style={{ overflowX: 'auto', border: `3px solid ${EDGE}` }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={h} scope="col" style={{ ...cell(SLATE, i === 0 ? 'left' : 'center'), fontSize: 15, fontWeight: 700 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr><td colSpan={head.length} style={{ ...cell(ROW_A, 'center'), fontSize: 14 }}>아직 기록이 없어요</td></tr>
          )}
          {rows.map((r, ri) => (
            <tr key={r.key}>
              <th scope="row" style={{ ...cell(ri % 2 ? ROW_B : ROW_A, 'left'), whiteSpace: 'nowrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  {r.first}
                  {r.tag && <span style={{ fontSize: 12, fontWeight: 600, color: '#F0CF7A' }}>{r.tag}</span>}
                </span>
              </th>
              {r.cells.map((v, i) => {
                const numeric = typeof v === 'number' || /^[\d:/]+$/.test(String(v))
                return (
                  <td key={i} style={{ ...cell(ri % 2 ? ROW_B : ROW_A, 'center'), color: i === r.highlight ? '#F0CF7A' : '#EFE6D2' }}>
                    <span className={numeric ? 'pixel-number' : undefined} style={{ fontSize: numeric ? 15 : 14, fontWeight: 700 }}>{v}</span>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

type All = { b: Building; t: ReturnType<typeof totals> }[]

function Summary({ all }: { all: All }) {
  const stagesDone = all.reduce((a, x) => a + x.b.stage, 0)
  const tiles = [
    ['지은 단계', stagesDone],
    ['실행해 본 횟수', all.reduce((a, x) => a + x.t.runs, 0)],
    ['혼자 해낸 단계', all.reduce((a, x) => a + x.t.alone, 0)],
    ['다시 시도', all.reduce((a, x) => a + x.t.retries, 0)],
  ] as const
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
      {tiles.map(([label, n]) => (
        <li key={label} style={{ background: SLATE, border: `3px solid ${EDGE}`, padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 14, color: '#B9AC92' }}>{label}</span>
          <span className="pixel-number" style={{ fontSize: 34, color: '#F0CF7A' }}>{n}</span>
        </li>
      ))}
    </ul>
  )
}

function Narrative({ all }: { all: All }) {
  if (all.length === 0) return null
  const most = all.reduce((a, x) => (x.t.retries > a.t.retries ? x : a))
  const lastRec = recordFor(most.b, most.b.stage - 1)
  const now = [...all].reverse().find((x) => x.t.inProgress && x.b.stage < x.b.stages.length)
  const nowRec = now ? recordFor(now.b, now.b.stage) : null
  return (
    <div style={{ background: SLATE, border: `3px solid ${EDGE}`, padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <p style={{ margin: 0, fontSize: 16, lineHeight: 1.65, color: '#EFE6D2' }}>
        {most.b.name}을(를) 지을 때 가장 많이 다시 시도했어요({most.t.retries}번).
        {lastRec?.alone ? ' 그래도 마지막으로 지은 단계는 힌트 없이 해냈어요.' : ' 다시 시도한 만큼 원인을 찾는 연습을 한 거예요.'}
        {now && nowRec ? ` ${now.b.name}은(는) "${nowRec.stuck}"에서 오래 머물렀어요. 멘토와 같이 보면 좋아요.` : ''}
      </p>
      <p style={{ margin: 0, fontSize: 13, color: '#B9AC92' }}>이 기록은 나만 보고, 다른 친구와 비교하지 않아요.</p>
    </div>
  )
}
