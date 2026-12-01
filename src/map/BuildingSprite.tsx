import type { Kind } from '../game/data'
import { stairs, type Pt } from '../game/pixel'

type Palette = { wl: string; wr: string; rl: string; rr: string; rb: string; rd: string; top: string }

const PAL: Record<string, Palette> = {
  stone: { wl: '#B9AC8F', wr: '#8E8268', rb: '#7A3A24', rd: '#5E2B1A', rl: '#94472B', rr: '#6E321F', top: '#A39679' },
  wood: { wl: '#9C7A50', wr: '#755A3A', rb: '#4F3A24', rd: '#3A2A1A', rl: '#5E4429', rr: '#44311E', top: '#8A6B45' },
  slate: { wl: '#A9A497', wr: '#807B70', rb: '#4A5563', rd: '#363F4B', rl: '#56626F', rr: '#3D4753', top: '#8E897D' },
  gold: { wl: '#9C7A50', wr: '#755A3A', rb: '#C9A45C', rd: '#9C7A3A', rl: '#E0BC6A', rr: '#B08A40', top: '#C9A45C' },
  ghost: { wl: '#3FD35A', wr: '#2FB84A', rb: '#3FD35A', rd: '#2FB84A', rl: '#55E06E', rr: '#2FB84A', top: '#55E06E' },
  sil: { wl: '#000', wr: '#000', rb: '#000', rd: '#000', rl: '#000', rr: '#000', top: '#000' },
  preview: { wl: '#D9C7A2', wr: '#CDB993', rb: '#D9C7A2', rd: '#CDB993', rl: '#E2D2B0', rr: '#CDB993', top: '#E2D2B0' },
}

type Part = { d: string; fill: string }
export type Look = 'solid' | 'ghost' | 'silhouette' | 'preview'

function box(cx: number, cy: number, fw: number, fh: number, h: number, rh: number, c: Palette): Part[] {
  const L: Pt = [cx - fw, cy - h]
  const R: Pt = [cx + fw, cy - h]
  const B: Pt = [cx, cy + fh - h]
  const Bk: Pt = [cx, cy - fh - h]
  const A: Pt = [cx, cy - h - rh]
  const parts: Part[] = [
    { d: stairs([L, B, [cx, cy + fh], [cx - fw, cy]]), fill: c.wl },
    { d: stairs([B, R, [cx + fw, cy], [cx, cy + fh]]), fill: c.wr },
  ]
  if (rh > 0) {
    parts.push(
      { d: stairs([L, Bk, A]), fill: c.rb },
      { d: stairs([Bk, R, A]), fill: c.rd },
      { d: stairs([L, B, A]), fill: c.rl },
      { d: stairs([B, R, A]), fill: c.rr },
    )
  } else {
    parts.push({ d: stairs([L, Bk, R, B]), fill: c.top })
  }
  return parts
}

function door(cx: number, cy: number, fw: number, fh: number): Part {
  return {
    d: stairs([
      [cx - fw * 0.55, cy + fh * 0.25],
      [cx - fw * 0.3, cy + fh * 0.47],
      [cx - fw * 0.3, cy + fh * 0.47 - 22],
      [cx - fw * 0.55, cy + fh * 0.25 - 22],
    ], 2),
    fill: '#1F1A14',
  }
}

function rect(x: number, y: number, w: number, h: number, fill: string): Part {
  return { d: `M${x} ${y} H${x + w} V${y + h} H${x} Z`, fill }
}

/** 건물 종류와 단계에 따라 모양이 달라지는 픽셀 건물 */
function partsFor(kind: Kind, stage: number, cx: number, cy: number, look: Look): Part[] {
  const s = Math.max(1, stage)
  const pick = (name: keyof typeof PAL) => (look === 'ghost' ? PAL.ghost : look === 'silhouette' ? PAL.sil : look === 'preview' ? PAL.preview : PAL[name])
  const out: Part[] = []
  switch (kind) {
    case 'plaza':
      out.push(...box(cx, cy, 68, 34, 25, 0, pick('stone')))
      if (look === 'solid') out.push({ d: stairs([[cx, cy - 55], [cx + 12, cy - 38], [cx, cy - 20], [cx - 12, cy - 38]], 2), fill: '#E2B64A' })
      break
    case 'store': {
      const h = 26 + s * 6
      out.push(...box(cx, cy, 50, 25, h, 24 + s * 2, pick('wood')))
      if (look === 'solid') out.push(door(cx, cy, 50, 25))
      break
    }
    case 'ramp':
      out.push(...box(cx, cy, 58, 29, 8 + s * 4, 0, pick('slate')))
      break
    case 'tower': {
      const h = 50 + s * 14
      out.push(...box(cx, cy, 35, 18, h, 38, pick('stone')))
      if (look === 'solid')
        for (const k of [0.35, 0.7]) {
          const bx = cx + 35 * k
          const by = cy + 18 * (1 - k) - h * 0.6
          out.push({ d: stairs([[bx, by], [bx + 10, by - 5], [bx + 10, by - 15], [bx, by - 10]], 2), fill: '#2A2218' })
        }
      break
    }
    case 'jump': {
      const h = [0, 28, 52, 70, 70, 86][s]
      out.push(...box(cx, cy, 46, 23, h, s === 5 ? 30 : 0, s === 5 ? pick('gold') : pick('wood')))
      if (look === 'solid') out.push(door(cx, cy, 46, 23))
      if (s >= 2) {
        out.push(rect(cx + 12, cy - h - 68, 5, 68, look === 'solid' ? '#4E3520' : pick('wood').wl))
        out.push({ d: stairs([[cx + 17, cy - h - 68], [cx + 48, cy - h - 58], [cx + 17, cy - h - 46]], 2), fill: look === 'solid' ? '#A83A26' : pick('wood').wr })
      }
      if (s >= 3) out.push({ d: stairs([[cx - 46, cy - h], [cx - 8, cy - h - 18], [cx - 8, cy - h - 10], [cx - 46, cy - h + 8]], 2), fill: look === 'solid' ? '#C9A45C' : pick('wood').top })
      if (s >= 4) out.push(...box(cx + 62, cy + 26, 24, 12, 12, 0, look === 'solid' ? { ...PAL.wood, top: '#6F8D3E' } : pick('wood')))
      break
    }
    case 'board':
      out.push(...box(cx, cy, 55, 28, 18 + s * 6, 18, pick('wood')))
      break
    case 'windmill': {
      const h = 30 + s * 6
      out.push(...box(cx, cy, 34, 17, h, 20, pick('slate')))
      const top = cy - h - 20
      out.push(rect(cx - 3, top - 34, 6, 68, look === 'solid' ? '#D9CFBB' : pick('slate').wl))
      out.push(rect(cx - 34, top - 3, 68, 6, look === 'solid' ? '#D9CFBB' : pick('slate').wl))
      break
    }
    case 'landmark':
      out.push(...box(cx, cy, 42, 21, 150, 50, pick('stone')))
      break
  }
  return out
}

export function BuildingSprite({ kind, stage, cx, cy, look = 'solid' }: { kind: Kind; stage: number; cx: number; cy: number; look?: Look }) {
  const parts = partsFor(kind, stage, cx, cy, look)
  const stroke = look === 'ghost' ? '#B6F7BE' : look === 'silhouette' ? 'none' : look === 'preview' ? '#A8936A' : '#15110D'
  const opacity = look === 'ghost' ? 0.55 : look === 'silhouette' ? 0.72 : 1
  return (
    <g opacity={opacity} aria-hidden="true">
      {parts.map((p, k) => (
        <path key={k} d={p.d} fill={p.fill} stroke={stroke} strokeWidth={look === 'ghost' || look === 'preview' ? 2 : 2.5}
          strokeDasharray={look === 'preview' ? '5 4' : undefined} strokeLinejoin="miter" />
      ))}
    </g>
  )
}

/** 패널용 작은 아이콘 */
export function BuildingIcon({ kind, stage, size = 64, look = 'solid', bg = '#2A251D' }: { kind: Kind; stage: number; size?: number; look?: Look; bg?: string }) {
  return (
    <svg width={size} height={size} viewBox="-90 -190 180 220" aria-hidden="true" style={{ display: 'block', background: bg }}>
      <BuildingSprite kind={kind} stage={stage} cx={0} cy={0} look={look} />
    </svg>
  )
}
