// 아이소메트릭 좌표와 픽셀(계단식) 도형 계산

export const TW = 80 // 타일 가로 반폭
export const TH = 40 // 타일 세로 반높이
export const GRID = 13 // 0..12
export const ORIGIN = { x: (GRID - 1) * TW + TW, y: 240 }
export const MAP_W = ORIGIN.x * 2
export const MAP_H = ORIGIN.y + (GRID - 1) * 2 * TH + TH + 40

export type Pt = [number, number]

/** 타일 (i, j) → 지도 SVG 안의 중심 좌표 */
export function toScreen(i: number, j: number) {
  return { x: ORIGIN.x + (i - j) * TW, y: ORIGIN.y + (i + j) * TH }
}

/** 대각선 변을 계단으로 바꾼 path. p = 한 계단의 세로 픽셀 */
export function stairs(pts: Pt[], p = 5): string {
  const out: Pt[] = [pts[0]]
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i]
    const [x2, y2] = pts[(i + 1) % pts.length]
    const dx = x2 - x1
    const dy = y2 - y1
    if (dx === 0 || dy === 0) {
      out.push([x2, y2])
      continue
    }
    const n = Math.max(1, Math.round(Math.abs(dy) / p))
    for (let k = 1; k <= n; k++) {
      const x = Math.round(x1 + (dx * k) / n)
      out.push([x, Math.round(y1 + (dy * (k - 1)) / n)])
      out.push([x, Math.round(y1 + (dy * k) / n)])
    }
  }
  return 'M' + out.map((q) => `${q[0]} ${q[1]}`).join(' L') + ' Z'
}

export function diamond(cx: number, cy: number, w = TW, h = TH): Pt[] {
  return [
    [cx, cy - h],
    [cx + w, cy],
    [cx, cy + h],
    [cx - w, cy],
  ]
}

export type Sight = 'visible' | 'explored' | 'fog'

/** 시야: 건물마다 반경이 있고, 반경 안은 보이고, 반경+2 안은 가 본 땅 */
export function sightAt(i: number, j: number, sources: { i: number; j: number; r: number }[]): Sight {
  let best: Sight = 'fog'
  for (const s of sources) {
    const d = Math.max(Math.abs(s.i - i), Math.abs(s.j - j))
    if (d <= s.r) return 'visible'
    if (d <= s.r + 2) best = 'explored'
  }
  return best
}
