import { useEffect, useRef, useState } from 'react'
import { stageInfo, type Building, type Kind } from '../game/data'
import { BuildingIcon } from '../map/BuildingSprite'

type Status = 'done' | 'now' | 'lock'

const INK = '#2B241A'
const INK_SOFT = '#5A4A33'
const SLATE = '#2B2F36'
const SLATE_2 = '#343A44'
const LINE = '#B39A6E'

const STATUS_TEXT: Record<Status, string> = { done: '완성', now: '지금 할 단계', lock: '잠김' }

type Props = { building: Building; onClose: () => void; onBuild: (id: string) => void; onOpenRecords: (id: string) => void }

/** 건물 단계 화면: 단계마다 무엇을 만들고 무엇을 배우는지 보여 줌 */
export function StageScreen({ building: b, onClose, onBuild, onOpenRecords }: Props) {
  const max = b.stages.length
  const [view, setView] = useState(Math.min(b.stage, max - 1))
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => { setView(Math.min(b.stage, max - 1)) }, [b.stage, max])

  const statusOf = (k: number): Status => (k < b.stage ? 'done' : k === b.stage ? 'now' : 'lock')
  const st = statusOf(view)
  const info = stageInfo(b, view)

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 10, background: 'rgba(5,6,8,0.8)', display: 'grid', placeItems: 'center', padding: '24px', overflow: 'auto' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="stage-title" tabIndex={-1}
        style={{ width: 'min(1200px, 100%)', background: '#EDE1C6', color: INK, border: `2px solid ${LINE}`, outline: 'none', padding: '28px 36px 28px' }}>

        <header style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <h2 id="stage-title" style={{ margin: 0, fontSize: 'var(--fs-title)' }}>{b.name}</h2>
          <span style={{ fontSize: 'var(--fs-caption)', color: INK_SOFT }}>{b.branch} · {b.stage}/{max}단계</span>
          <div style={{ flex: 1 }} />
          <button type="button" className="pixel-button pixel-button--dark" onClick={onClose} aria-label="닫기">닫기</button>
        </header>

        <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
          {/* 왼쪽: 단계 목록 */}
          <nav aria-label={`${b.name} 단계`} style={{ flex: '0 1 340px', minWidth: 260 }}>
            <ol style={{ listStyle: 'none', margin: 0, padding: 0, border: `1px solid ${SLATE}`, background: SLATE }}>
              {b.stages.map((name, k) => {
                const s = statusOf(k)
                const on = k === view
                return (
                  <li key={name}>
                    <button type="button" aria-current={on ? 'step' : undefined} onClick={() => setView(k)}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', minHeight: 52, padding: '0 14px', textAlign: 'left', cursor: 'pointer',
                        background: on ? '#454C59' : k % 2 ? SLATE : SLATE_2, border: 0, borderLeft: `4px solid ${on ? 'var(--gold)' : 'transparent'}`, color: '#EFE6D2' }}>
                      <span className="pixel-number" style={{ fontSize: 13, width: 18, color: s === 'lock' ? '#9AA1AC' : '#EFE6D2' }}>{k + 1}</span>
                      <span style={{ flex: 1, fontSize: 'var(--fs-body)', fontWeight: on ? 700 : 400, color: s === 'lock' && !on ? '#AEB4BE' : '#EFE6D2' }}>{name}</span>
                      <span style={{ fontSize: 'var(--fs-caption)', color: s === 'now' ? 'var(--gold)' : '#AEB4BE' }}>{s === 'done' ? '✓ 완성' : STATUS_TEXT[s]}</span>
                    </button>
                  </li>
                )
              })}
            </ol>
            <p style={{ margin: '12px 0 0', fontSize: 'var(--fs-caption)', color: INK_SOFT, lineHeight: 1.6 }}>
              단계는 순서대로 열려요. 잠긴 단계도 눌러서 무엇을 배우는지 미리 볼 수 있어요.
            </p>
          </nav>

          {/* 오른쪽: 이 단계에서 만들고 배우는 것 */}
          <section aria-label={`단계 ${view + 1} 내용`} style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <h3 style={{ margin: 0, fontSize: 'var(--fs-title)' }}>
              <span className="pixel-number" style={{ fontSize: 16, color: INK_SOFT, marginRight: 8 }}>{view + 1}</span>{b.stages[view]}
            </h3>

            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              <figure style={{ margin: 0, flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <figcaption style={{ fontSize: 'var(--fs-caption)', color: INK_SOFT, fontWeight: 600 }}>완성하면 이렇게 돼요</figcaption>
                <StagePreview kind={b.kind} id={b.id} stage={view + 1} />
              </figure>
              <dl style={{ margin: 0, flex: '1 1 240px', display: 'flex', flexDirection: 'column', gap: 14, fontSize: 'var(--fs-body)', lineHeight: 1.55 }}>
                <div>
                  <dt style={{ fontSize: 'var(--fs-caption)', color: INK_SOFT, fontWeight: 600 }}>내 작품에 생기는 것</dt>
                  <dd style={{ margin: 0 }}>{info.gets}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: 'var(--fs-caption)', color: INK_SOFT, fontWeight: 600 }}>배우는 것</dt>
                  <dd style={{ margin: 0, fontWeight: 700 }}>{b.learn[view]}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: 'var(--fs-caption)', color: INK_SOFT, fontWeight: 600 }}>할 일 · 약 {info.minutes}분</dt>
                  <dd style={{ margin: 0 }}>{info.todo}</dd>
                </div>
              </dl>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 'var(--fs-caption)', color: INK_SOFT, fontWeight: 600 }}>미션에서 고칠 코드</span>
              <pre aria-label="미션 코드 미리보기" style={{ margin: 0, background: '#1E2127', color: '#D7DCE3', padding: '12px 0', fontFamily: 'ui-monospace, Consolas, monospace', fontSize: 15, lineHeight: 1.7, overflowX: 'auto' }}>
                {info.code.map((l) => (
                  <div key={l.n} style={{ display: 'flex', gap: 16, padding: '0 16px', background: l.edit ? 'rgba(240,207,122,0.12)' : undefined }}>
                    <span style={{ width: 24, textAlign: 'right', color: '#6E7684' }}>{l.n}</span>
                    <code style={{ flex: 1, whiteSpace: 'pre', outline: l.edit ? '1px solid rgba(240,207,122,0.6)' : undefined, outlineOffset: 2 }}>{l.text}</code>
                    {l.edit && <span style={{ color: 'var(--gold)', fontSize: 'var(--fs-caption)', fontFamily: 'var(--font-ui)' }}>← 여기를 고쳐요</span>}
                  </div>
                ))}
              </pre>
            </div>

            {/* 단계별 건물 변화 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 'var(--fs-caption)', color: INK_SOFT, fontWeight: 600 }}>단계를 지을수록 {b.name}이(가) 이렇게 바뀌어요</span>
              <ol style={{ listStyle: 'none', margin: 0, padding: 8, background: '#E2D3B2', display: 'flex', gap: 4 }}>
                {b.stages.map((name, k) => {
                  const s = statusOf(k)
                  const on = k === view
                  return (
                    <li key={name} style={{ flex: '1 1 0', minWidth: 64, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <button type="button" onClick={() => setView(k)} aria-label={`단계 ${k + 1} 모습 보기`}
                        style={{ padding: 0, cursor: 'pointer', background: 'none', border: `2px solid ${on ? 'var(--gold-deep)' : 'transparent'}` }}>
                        <BuildingIcon kind={b.kind} stage={k + 1} size={72} bg="transparent" look={s === 'done' || on ? 'solid' : 'preview'} />
                      </button>
                      <span className="pixel-number" style={{ fontSize: 12, color: on ? INK : INK_SOFT }}>{k + 1}</span>
                    </li>
                  )
                })}
              </ol>
            </div>
          </section>
        </div>

        <footer style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap', alignItems: 'center', borderTop: `1px solid ${LINE}`, paddingTop: 20 }}>
          {st === 'now' && (
            <button type="button" className="pixel-button pixel-button--gold" style={{ minHeight: 52, padding: '0 28px', fontSize: 17 }} onClick={() => onBuild(b.id)}>
              미션 시작하기 <span style={{ fontWeight: 400, fontSize: 'var(--fs-caption)' }}>(데모: 바로 완성)</span>
            </button>
          )}
          {st === 'done' && <span style={{ fontSize: 'var(--fs-body)', color: INK_SOFT }}>이미 지은 단계예요. 다시 열어서 고쳐 지을 수 있어요.</span>}
          {st === 'lock' && <span style={{ fontSize: 'var(--fs-body)', color: INK_SOFT }}>단계 {b.stage + 1}을(를) 먼저 지으면 열려요.</span>}
          <div style={{ flex: 1 }} />
          {b.stage > 0 && <button type="button" className="pixel-button" onClick={() => onOpenRecords(b.id)}>기록 보기</button>}
        </footer>
      </div>
    </div>
  )
}

/** "완성하면 이렇게 돼요" 미리보기. 점프대는 단계마다 장면이 다르고, 나머지는 건물 그림 */
function StagePreview({ kind, id, stage }: { kind: Kind; id: string; stage: number }) {
  const W = 360
  const H = 190
  const ground = 150
  if (id !== 'jump') {
    return (
      <div style={{ height: H, background: '#DCEBF5', display: 'grid', placeItems: 'center', border: '1px solid #B9CCD8' }}>
        <BuildingIcon kind={kind} stage={stage} size={150} bg="transparent" />
      </div>
    )
  }
  const char = (x: number, y: number) => <rect x={x - 12} y={y - 24} width={24} height={24} fill="#5B4FE0" stroke="#1E1B16" strokeWidth={2} />
  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="미션을 끝낸 뒤 게임 화면 예시" style={{ display: 'block', background: '#DCEBF5', border: '1px solid #B9CCD8' }}>
      <rect x={0} y={ground} width={W} height={H - ground} fill="#8BB86E" />
      <path d="M262 30 l7 15 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2z" fill="#F2B630" stroke="#B9831A" strokeWidth={1.5} />
      {stage === 1 && (<>{char(120, ground)}<path d="M120 112 v-24 m-8 8 l8 -8 8 8" stroke="#1E1B16" strokeWidth={2.5} fill="none" /><text x={150} y={110} fontSize={13} fill="#2B241A">Space</text></>)}
      {stage === 2 && (<>{char(255, 82)}<path d="M255 148 V90" stroke="#1E1B16" strokeWidth={2} strokeDasharray="5 5" /></>)}
      {stage === 3 && (<><path d={`M90 ${ground} Q 170 0 250 ${ground}`} stroke="#1E1B16" strokeWidth={2} strokeDasharray="5 5" fill="none" />{char(170, 78)}</>)}
      {stage === 4 && (<><rect x={210} y={ground - 10} width={70} height={10} fill="#C9A45C" stroke="#1E1B16" strokeWidth={2} /><path d={`M80 ${ground} Q 160 20 245 ${ground - 10}`} stroke="#1E1B16" strokeWidth={2} strokeDasharray="5 5" fill="none" />{char(245, ground - 10)}</>)}
      {stage === 5 && (<><path d={`M60 ${ground} Q 110 60 150 100 Q 200 20 262 60`} stroke="#1E1B16" strokeWidth={2} strokeDasharray="5 5" fill="none" />{char(262, 66)}<text x={60} y={30} fontSize={13} fill="#2B241A">이단 점프!</text></>)}
    </svg>
  )
}
