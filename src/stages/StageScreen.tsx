import { useEffect, useRef, useState } from 'react'
import type { Building } from '../game/data'
import { SCAFFOLD_HELP, SCAFFOLD_LABEL, type Stage } from '../game/content'
import { BuildingIcon } from '../map/BuildingSprite'

type Status = 'done' | 'now' | 'lock'

const INK = '#2B241A'
const INK_SOFT = '#5A4A33'
const SLATE = '#2B2F36'
const SLATE_2 = '#343A44'
const LINE = '#B39A6E'
const PLAN = '#2D4BE0' // 계획 (점선)
const BUILT = '#0D8559' // 완성 (실선)

const cap = { fontSize: 'var(--fs-caption)', color: INK_SOFT, fontWeight: 600 } as const

type Props = { building: Building; onClose: () => void; onBuild: (id: string) => void; onOpenRecords: (id: string) => void }

/** 건물 단계 화면: 단계마다 무엇을 만들고, 무엇을 배우고, 어떻게 확인하는지 */
export function StageScreen({ building: b, onClose, onBuild, onOpenRecords }: Props) {
  const max = b.stages.length
  const [view, setView] = useState(Math.min(b.stage, max - 1))
  const [lessonOpen, setLessonOpen] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => { setView(Math.min(b.stage, max - 1)) }, [b.stage, max])
  useEffect(() => { setLessonOpen(false) }, [view])

  const statusOf = (k: number): Status => (k < b.stage ? 'done' : k === b.stage ? 'now' : 'lock')
  const st = statusOf(view)
  const s = b.stages[view]

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 10, background: 'rgba(5,6,8,0.8)', display: 'grid', placeItems: 'center', padding: 24, overflow: 'auto' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="stage-title" tabIndex={-1}
        style={{ width: 'min(1200px, 100%)', background: '#EDE1C6', color: INK, border: `2px solid ${LINE}`, outline: 'none', padding: '24px 32px' }}>

        <header style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
          <h2 id="stage-title" style={{ margin: 0, fontSize: 'var(--fs-title)' }}>{b.node}</h2>
          <span style={{ fontSize: 'var(--fs-caption)', color: INK_SOFT }}>{b.name} · {b.branch} · {b.stage}/{max}단계</span>
          <div style={{ flex: 1 }} />
          <button type="button" className="pixel-button pixel-button--dark" onClick={onClose}>닫기</button>
        </header>

        <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap' }}>
          {/* 왼쪽: 단계 목록 + 건물 변화 */}
          <nav aria-label={`${b.node} 단계`} style={{ flex: '0 1 300px', minWidth: 240, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <ol style={{ listStyle: 'none', margin: 0, padding: 0, background: SLATE }}>
              {b.stages.map((stg, k) => {
                const ks = statusOf(k)
                const on = k === view
                return (
                  <li key={stg.title}>
                    <button type="button" aria-current={on ? 'step' : undefined} onClick={() => setView(k)}
                      style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2, width: '100%', padding: '10px 14px', textAlign: 'left', cursor: 'pointer',
                        background: on ? '#454C59' : k % 2 ? SLATE : SLATE_2, border: 0, borderLeft: `4px solid ${on ? 'var(--gold)' : 'transparent'}`, color: '#EFE6D2' }}>
                      <span style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 8 }}>
                        <span className="pixel-number" style={{ fontSize: 13 }}>{k + 1}</span>
                        <span style={{ flex: 1, fontSize: 'var(--fs-body)', fontWeight: on ? 700 : 400 }}>{stg.title}</span>
                        <span style={{ fontSize: 'var(--fs-caption)', color: ks === 'now' ? 'var(--gold)' : '#AEB4BE' }}>
                          {ks === 'done' ? '✓ 완성' : ks === 'now' ? '지금' : '잠김'}
                        </span>
                      </span>
                      <span style={{ fontSize: 'var(--fs-caption)', color: '#AEB4BE', paddingLeft: 21 }}>{SCAFFOLD_LABEL[stg.scaffold]} · {stg.concepts.join(', ')}</span>
                    </button>
                  </li>
                )
              })}
            </ol>
            <div style={{ background: '#E2D3B2', padding: 8, display: 'flex', gap: 4 }} aria-label="단계별 건물 모습">
              {b.stages.map((stg, k) => (
                <button key={stg.title} type="button" onClick={() => setView(k)} aria-label={`단계 ${k + 1} 건물 모습`}
                  style={{ flex: '1 1 0', padding: 0, cursor: 'pointer', background: 'none', border: `2px solid ${k === view ? 'var(--gold-deep)' : 'transparent'}`, display: 'grid', placeItems: 'center' }}>
                  <BuildingIcon kind={b.kind} stage={k + 1} size={72} bg="transparent" look={statusOf(k) === 'done' || k === view ? 'solid' : 'preview'} />
                </button>
              ))}
            </div>
            <p style={{ margin: 0, fontSize: 'var(--fs-caption)', color: INK_SOFT, lineHeight: 1.6 }}>
              단계가 오를수록 도움이 줄어요. 고치기 → 채우기 → 직접 쓰기. 잠긴 단계도 눌러서 미리 볼 수 있어요.
            </p>
          </nav>

          {/* 오른쪽: 이 단계 내용 */}
          <section aria-label={`단계 ${view + 1} 내용`} style={{ flex: '1 1 600px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h3 style={{ margin: 0, fontSize: 'var(--fs-title)' }}>{view + 1}. {s.title}</h3>
              <span title={SCAFFOLD_HELP[s.scaffold]} style={{ fontSize: 'var(--fs-caption)', fontWeight: 700, padding: '3px 10px', background: SLATE, color: '#EFE6D2' }}>{SCAFFOLD_LABEL[s.scaffold]}</span>
              <span style={{ fontSize: 'var(--fs-caption)', color: INK_SOFT }}>{SCAFFOLD_HELP[s.scaffold]} · 약 {s.minutes}분</span>
            </div>

            {/* 질문 + 할 일 */}
            <div style={{ background: '#FFFDF8', border: `1px solid ${LINE}`, padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6 }}>{s.question}</p>
              <p style={{ margin: 0, fontSize: 'var(--fs-body)' }}><strong>할 일 · </strong>{s.goal}</p>
            </div>

            {/* 전 → 지금 */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 10, alignItems: 'stretch' }}>
              <BeforeAfter label="전" text={s.before} building={b} k={view} after={false} />
              <span aria-hidden="true" style={{ alignSelf: 'center', fontSize: 22, color: INK_SOFT }}>→</span>
              <BeforeAfter label="이 단계를 끝내면" text={s.after} building={b} k={view} after />
            </div>

            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              {/* 배우는 것 + 1분 개념 */}
              <div style={{ flex: '1 1 260px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span style={cap}>새로 배우는 것</span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {s.concepts.map((c) => (
                    <span key={c} style={{ fontSize: 'var(--fs-body)', fontWeight: 700, padding: '4px 12px', border: `2px solid ${INK}` }}>{c}</span>
                  ))}
                </div>
                <button type="button" aria-expanded={lessonOpen} onClick={() => setLessonOpen((v) => !v)}
                  style={{ alignSelf: 'flex-start', background: 'none', border: 0, padding: 0, color: PLAN, fontWeight: 700, fontSize: 'var(--fs-body)', cursor: 'pointer', textDecoration: 'underline' }}>
                  1분 개념 {lessonOpen ? '접기' : '보기'}
                </button>
                {lessonOpen && (
                  <dl style={{ margin: 0, background: '#FFFDF8', border: `1px solid ${LINE}`, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10, fontSize: 'var(--fs-body)', lineHeight: 1.55 }}>
                    <div><dt style={cap}>한 줄로 말하면</dt><dd style={{ margin: 0 }}>{s.lesson.oneLine}</dd></div>
                    <div>
                      <dt style={cap}>이렇게 써요 (다른 예시)</dt>
                      <dd style={{ margin: '4px 0 0' }}><pre style={{ margin: 0, background: '#1E2127', color: '#D7DCE3', padding: '8px 12px', fontSize: 14, whiteSpace: 'pre-wrap' }}>{s.lesson.example}</pre></dd>
                    </div>
                    <div><dt style={cap}>자주 틀리는 곳</dt><dd style={{ margin: 0 }}>{s.lesson.pitfall}</dd></div>
                  </dl>
                )}
              </div>

              {/* 성공 조건 */}
              <div style={{ flex: '1 1 260px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span style={cap}>성공 조건</span>
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {s.conditions.map((c) => (
                    <li key={c} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 'var(--fs-body)', padding: '6px 10px',
                      border: st === 'done' ? `2px solid ${BUILT}` : `2px dashed ${PLAN}`, background: st === 'done' ? '#D8F2E5' : 'transparent' }}>
                      <span aria-hidden="true" style={{ fontWeight: 700, color: st === 'done' ? BUILT : PLAN }}>{st === 'done' ? '✓' : '○'}</span>
                      {c}
                      <span className="visually-hidden">{st === 'done' ? ' 통과' : ' 아직'}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 코드 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={cap}>미션에서 보게 될 코드</span>
              <pre aria-label="미션 코드 미리보기" style={{ margin: 0, background: '#1E2127', color: '#D7DCE3', padding: '10px 0', fontFamily: 'ui-monospace, Consolas, monospace', fontSize: 15, lineHeight: 1.7, overflowX: 'auto' }}>
                {s.code.map((l) => (
                  <div key={l.n} style={{ display: 'flex', gap: 16, padding: '0 16px', background: l.mark ? 'rgba(240,207,122,0.12)' : undefined }}>
                    <span style={{ width: 24, textAlign: 'right', color: '#6E7684' }}>{l.n}</span>
                    <code style={{ flex: 1, whiteSpace: 'pre', color: l.mark === 'write' ? '#9AA1AC' : undefined, fontStyle: l.mark === 'write' ? 'italic' : undefined }}>{l.text}</code>
                    {l.mark && (
                      <span style={{ color: 'var(--gold)', fontSize: 'var(--fs-caption)', fontFamily: 'var(--font-ui)' }}>
                        {l.mark === 'edit' ? '← 이 값을 바꿔요' : l.mark === 'blank' ? '← 빈칸을 채워요' : '← 여기에 직접 써요'}
                      </span>
                    )}
                  </div>
                ))}
              </pre>
            </div>

            {st === 'done' && s.checkpoint && <CheckpointQuiz key={view} q={s.checkpoint} />}
          </section>
        </div>

        <footer style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap', alignItems: 'center', borderTop: `1px solid ${LINE}`, paddingTop: 18 }}>
          {st === 'now' && (
            <button type="button" className="pixel-button pixel-button--gold" style={{ minHeight: 52, padding: '0 28px', fontSize: 17 }} onClick={() => onBuild(b.id)}>
              미션 시작하기 <span style={{ fontWeight: 400, fontSize: 'var(--fs-caption)' }}>(데모: 바로 완성)</span>
            </button>
          )}
          {st === 'done' && <span style={{ fontSize: 'var(--fs-body)', color: INK_SOFT }}>이미 지은 단계예요. 다시 열어서 고쳐 지을 수 있어요.</span>}
          {st === 'lock' && <span style={{ fontSize: 'var(--fs-body)', color: INK_SOFT }}>{b.stage + 1}단계 "{b.stages[b.stage].title}"를 먼저 지으면 열려요.</span>}
          <div style={{ flex: 1 }} />
          {b.stage > 0 && <button type="button" className="pixel-button" onClick={() => onOpenRecords(b.id)}>기록 보기</button>}
        </footer>
      </div>
    </div>
  )
}

/** 전 / 지금 장면. 점프대는 장면 그림, 나머지는 건물 그림 */
export function BeforeAfter({ label, text, building, k, after }: { label: string; text: string; building: Building; k: number; after: boolean }) {
  return (
    <figure style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 6, border: after ? `2px solid ${BUILT}` : `2px dashed ${LINE}`, padding: 8, background: '#FFFDF8' }}>
      <figcaption style={{ ...cap, color: after ? BUILT : INK_SOFT }}>{label}</figcaption>
      {building.id === 'jump'
        ? <JumpScene k={k} after={after} />
        : (
          <div style={{ height: 120, background: '#DCEBF5', display: 'grid', placeItems: 'center' }}>
            {after || k > 0
              ? <BuildingIcon kind={building.kind} stage={after ? k + 1 : k} size={110} bg="transparent" />
              : <BuildingIcon kind={building.kind} stage={1} size={110} bg="transparent" look="preview" />}
          </div>
        )}
      <span style={{ fontSize: 'var(--fs-body)', lineHeight: 1.5 }}>{text}</span>
    </figure>
  )
}

function JumpScene({ k, after }: { k: number; after: boolean }) {
  const W = 300
  const H = 120
  const G = 96
  const char = (x: number, y: number) => <rect x={x - 9} y={y - 18} width={18} height={18} fill="#5B4FE0" stroke="#1E1B16" strokeWidth={2} />
  const star = <path d="M220 18 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1z" fill="#F2B630" stroke="#B9831A" strokeWidth={1.2} />
  let body
  if (k === 0) body = after
    ? <>{star}<path d={`M120 ${G} Q 170 -10 220 50`} stroke="#1E1B16" strokeDasharray="4 4" fill="none" strokeWidth={1.5} />{char(220, 52)}</>
    : <>{star}<path d={`M120 ${G} Q 135 60 150 ${G}`} stroke="#1E1B16" strokeDasharray="4 4" fill="none" strokeWidth={1.5} />{char(135, 78)}</>
  else if (k === 1) body = after
    ? <><path d={`M60 ${G} Q 150 0 240 ${G}`} stroke="#1E1B16" strokeDasharray="4 4" fill="none" strokeWidth={1.5} />{char(150, 48)}</>
    : <><path d={`M60 ${G} L 140 10`} stroke="#1E1B16" strokeDasharray="4 4" fill="none" strokeWidth={1.5} />{char(150, 14)}<text x={170} y={24} fontSize={12} fill="#2B241A">계속 올라가요…</text></>
  else body = after
    ? <><path d={`M60 ${G} Q 130 10 200 ${G}`} stroke="#1E1B16" strokeDasharray="4 4" fill="none" strokeWidth={1.5} />{char(200, G)}</>
    : <><path d={`M60 ${G} Q 130 10 200 ${G + 30}`} stroke="#1E1B16" strokeDasharray="4 4" fill="none" strokeWidth={1.5} />{char(200, H + 4)}<text x={150} y={G + 18} fontSize={12} fill="#FFFFFF">땅을 뚫어요</text></>
  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="게임 화면 예시" style={{ display: 'block', background: '#DCEBF5' }}>
      <rect x={0} y={G} width={W} height={H - G} fill="#8BB86E" />
      {body}
    </svg>
  )
}

/** 완성한 단계의 예측 질문 */
export function CheckpointQuiz({ q }: { q: NonNullable<Stage['checkpoint']> }) {
  const [pick, setPick] = useState<number | null>(null)
  return (
    <fieldset style={{ margin: 0, border: `1px solid ${LINE}`, background: '#FFFDF8', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <legend style={{ ...cap, padding: '0 4px' }}>확인 질문 · 이해했는지 예측해 봐요</legend>
      <p style={{ margin: 0, fontSize: 'var(--fs-body)', fontWeight: 700 }}>{q.question}</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {q.options.map((o, i) => {
          const chosen = pick === i
          const right = pick !== null && i === q.answer
          return (
            <button key={o} type="button" onClick={() => setPick(i)} aria-pressed={chosen}
              style={{ cursor: 'pointer', fontSize: 'var(--fs-body)', padding: '8px 14px', background: right ? '#D8F2E5' : chosen ? '#FFF2CF' : 'transparent',
                border: `2px ${right ? 'solid' : 'dashed'} ${right ? BUILT : LINE}`, color: INK }}>{o}</button>
          )
        })}
      </div>
      {pick !== null && (
        <p role="status" style={{ margin: 0, fontSize: 'var(--fs-body)' }}>
          {pick === q.answer ? '맞아요! ' : '한 번 더 생각해 봐요. '}{q.explain}
        </p>
      )}
    </fieldset>
  )
}
