import { useEffect, useRef } from 'react'
import type { Building } from '../game/data'
import { SCAFFOLD_LABEL } from '../game/content'
import { BeforeAfter, CheckpointQuiz } from './StageScreen'

const INK = '#2B241A'
const INK_SOFT = '#5A4A33'
const LINE = '#B39A6E'
const BUILT = '#0D8559'
const PLAN = '#2D4BE0'

export type Completion = {
  buildingId: string
  stageIndex: number // 방금 끝낸 단계 (0부터)
  revealed: string[] // 이번에 안개가 걷혀 보이게 된 곳의 이름
}

type Props = {
  building: Building // 단계가 이미 올라간 상태
  done: Completion
  onNext: () => void // 다음 단계 보기
  onClose: () => void // 마을로 돌아가기
}

/** 단계 완료 화면: 전 → 지금, 이번에 한 일, 확인 질문, 새로 열린 것 */
export function CompleteScreen({ building: b, done, onNext, onClose }: Props) {
  const s = b.stages[done.stageIndex]
  const hasNext = done.stageIndex + 1 < b.stages.length
  const next = hasNext ? b.stages[done.stageIndex + 1] : null
  const headRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 12, background: 'rgba(5,6,8,0.8)', display: 'grid', placeItems: 'center', padding: 24, overflow: 'auto' }}>
      <div role="dialog" aria-modal="true" aria-labelledby="done-title"
        style={{ width: 'min(920px, 100%)', background: '#EDE1C6', color: INK, border: `2px solid ${LINE}`, padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 18 }}>

        <header style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 'var(--fs-caption)', fontWeight: 700, color: BUILT }}>
            ✓ {b.node} · {done.stageIndex + 1}단계 {SCAFFOLD_LABEL[s.scaffold]} 완성
          </span>
          <h2 id="done-title" ref={headRef} tabIndex={-1} style={{ margin: 0, fontSize: 26, outline: 'none' }}>{s.after}</h2>
        </header>

        {/* 전 → 지금 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 10 }}>
          <BeforeAfter label="전" text={s.before} building={b} k={done.stageIndex} after={false} />
          <span aria-hidden="true" style={{ alignSelf: 'center', fontSize: 22, color: INK_SOFT }}>→</span>
          <BeforeAfter label="지금" text={s.after} building={b} k={done.stageIndex} after />
        </div>

        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          {/* 이번에 한 일 */}
          <section aria-label="이번에 한 일" style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h3 style={{ margin: 0, fontSize: 'var(--fs-caption)', color: INK_SOFT }}>이번에 한 일</h3>
            <p style={{ margin: 0, fontSize: 'var(--fs-body)', lineHeight: 1.6 }}>{s.goal}</p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--fs-caption)', color: INK_SOFT }}>배운 것</span>
              {s.concepts.map((c) => (
                <span key={c} style={{ fontSize: 'var(--fs-body)', fontWeight: 700, padding: '3px 10px', border: `2px solid ${BUILT}`, background: '#D8F2E5' }}>{c}</span>
              ))}
            </div>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {s.conditions.map((c) => (
                <li key={c} style={{ fontSize: 'var(--fs-body)', display: 'flex', gap: 8 }}>
                  <span aria-hidden="true" style={{ color: BUILT, fontWeight: 700 }}>✓</span>{c}
                </li>
              ))}
            </ul>
          </section>

          {/* 새로 열린 것 */}
          <section aria-label="새로 열린 것" style={{ flex: '1 1 260px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h3 style={{ margin: 0, fontSize: 'var(--fs-caption)', color: INK_SOFT }}>새로 열린 것</h3>
            {next && (
              <div style={{ border: `2px dashed ${PLAN}`, padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontSize: 'var(--fs-caption)', color: PLAN, fontWeight: 700 }}>{b.node} {done.stageIndex + 2}단계 · {SCAFFOLD_LABEL[next.scaffold]}</span>
                <span style={{ fontSize: 'var(--fs-body)', fontWeight: 700 }}>{next.title}</span>
                <span style={{ fontSize: 'var(--fs-caption)', color: INK_SOFT }}>배우는 것: {next.concepts.join(', ')}</span>
              </div>
            )}
            {!next && (
              <p style={{ margin: 0, fontSize: 'var(--fs-body)' }}>{b.name}의 모든 단계를 지었어요. 마을에서 다른 건물을 골라 보세요.</p>
            )}
            {done.revealed.length > 0 && (
              <div style={{ border: `2px dashed ${PLAN}`, padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontSize: 'var(--fs-caption)', color: PLAN, fontWeight: 700 }}>안개가 걷혔어요</span>
                <span style={{ fontSize: 'var(--fs-body)' }}>{done.revealed.join(', ')}이(가) 보이기 시작해요</span>
              </div>
            )}
          </section>
        </div>

        {s.checkpoint && <CheckpointQuiz q={s.checkpoint} />}

        <footer style={{ display: 'flex', gap: 12, flexWrap: 'wrap', borderTop: `1px solid ${LINE}`, paddingTop: 18 }}>
          {hasNext && (
            <button type="button" className="pixel-button pixel-button--gold" style={{ minHeight: 52, padding: '0 28px', fontSize: 17 }} onClick={onNext}>
              다음 단계 보기
            </button>
          )}
          <button type="button" className={hasNext ? 'pixel-button' : 'pixel-button pixel-button--gold'} style={{ minHeight: 52, padding: '0 24px' }} onClick={onClose}>
            마을로 돌아가기
          </button>
        </footer>
      </div>
    </div>
  )
}
