import { EDGES, HOME, TILES, TILE_BY_ID, type Edge } from '../data/world.ts'

export const PITCH = 176
export const TILE = 130
const xs = TILES.map((t) => t.x)
const ys = [...TILES.map((t) => t.y), ...EDGES.flatMap((e) => (e.via ?? []).map((v) => v[1]))]
const MARGIN = 1.5
const minX = Math.min(...xs) - MARGIN
const minY = Math.min(...ys) - MARGIN
export const WORLD_W = (Math.max(...xs) + MARGIN - minX) * PITCH
export const WORLD_H = (Math.max(...ys) + MARGIN - minY) * PITCH
export const px = (x: number) => (x - minX) * PITCH
export const py = (y: number) => (y - minY) * PITCH

/** Caminho ortogonal com cantos arredondados. */
export function edgePath(e: Edge): string {
  const a = TILE_BY_ID.get(e.a)!
  const b = TILE_BY_ID.get(e.b)!
  const pts = [[a.x, a.y], ...(e.via ?? []), [b.x, b.y]].map(([x, y]) => [px(x), py(y)])
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length - 1; i++) {
    const [p, c, n] = [pts[i - 1], pts[i], pts[i + 1]]
    const l1 = Math.hypot(c[0] - p[0], c[1] - p[1])
    const l2 = Math.hypot(n[0] - c[0], n[1] - c[1])
    const r = Math.min(18, l1 / 2, l2 / 2)
    const k1 = r / (l1 || 1)
    const k2 = r / (l2 || 1)
    d += `L${c[0] + (p[0] - c[0]) * k1} ${c[1] + (p[1] - c[1]) * k1}Q${c[0]} ${c[1]} ${c[0] + (n[0] - c[0]) * k2} ${c[1] + (n[1] - c[1]) * k2}`
  }
  const last = pts[pts.length - 1]
  return d + `L${last[0]} ${last[1]}`
}

export const HOME_X = px(HOME.x)
export const HOME_Y = py(HOME.y)
export interface Box { x0: number; y0: number; x1: number; y1: number }
/** Retângulo que envolve as telas dadas, com folga de uma casa. */
export function boxOf(ids: Iterable<string>): Box {
  const t = [...ids].map((id) => TILE_BY_ID.get(id)!)
  return { x0: px(Math.min(...t.map((a) => a.x)) - 0.8), y0: py(Math.min(...t.map((a) => a.y)) - 1), x1: px(Math.max(...t.map((a) => a.x)) + 0.8), y1: py(Math.max(...t.map((a) => a.y)) + 0.8) }
}

/** Quadrado com cantos em degraus, como em pixel art. */
export function stepped(x0: number, y0: number, x1: number, y1: number, s: number): string {
  return `M${x0 + 2 * s} ${y0}H${x1 - 2 * s}v${s}h${s}v${s}h${s}V${y1 - 2 * s}h${-s}v${s}h${-s}v${s}H${x0 + 2 * s}v${-s}h${-s}v${-s}h${-s}V${y0 + 2 * s}h${s}v${-s}h${s}z`
}
