import raw from '../data/layout-real.json'
import { EDGES, HOME, TILES, type Edge } from '../data/world.ts'
import { DRAWN, SUB } from './exits.ts'

export const TILE = 130
const MARGIN = 1.5
type Pt = [number, number]
export interface Box { x0: number; y0: number; x1: number; y1: number }
/** `simple`: arrumada, compacta. `real`: cada tela do lado em que a saída fica no jogo. */
export type LayoutId = 'simple' | 'real'
export interface Geo {
  id: LayoutId
  /** distância entre o centro de duas telas vizinhas */
  pitch: number
  w: number
  h: number
  home: { x: number; y: number }
  /** centro da tela, em pixels do mapa */
  at: (id: string) => { x: number; y: number }
  /** casa na grade, para achar vizinhas */
  cell: (id: string) => Pt
  paths: { e: Edge; pts: Pt[]; d: string }[]
  boxOf: (ids: Iterable<string>) => Box
}

/** Caminho ortogonal com cantos arredondados. */
function rounded(pts: Pt[]): string {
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

function make(id: LayoutId, pitch: number, cells: Map<string, Pt>, home: Pt, routes: { e: Edge; pts: Pt[] }[]): Geo {
  const all = [...cells.values(), ...routes.flatMap((r) => r.pts)]
  const minX = Math.min(...all.map((p) => p[0])) - MARGIN
  const minY = Math.min(...all.map((p) => p[1])) - MARGIN
  const px = (x: number) => (x - minX) * pitch
  const py = (y: number) => (y - minY) * pitch
  const cell = (t: string) => cells.get(t)!
  return {
    id, pitch, cell,
    w: px(Math.max(...all.map((p) => p[0])) + MARGIN),
    h: py(Math.max(...all.map((p) => p[1])) + MARGIN),
    home: { x: px(home[0]), y: py(home[1]) },
    at: (t) => { const [x, y] = cell(t); return { x: px(x), y: py(y) } },
    paths: routes.map(({ e, pts }) => { const p = pts.map(([x, y]): Pt => [px(x), py(y)]); return { e, pts: p, d: rounded(p) } }),
    /** Retângulo que envolve as telas dadas, com folga de uma casa. */
    boxOf: (ids) => {
      const c = [...ids].map(cell)
      return { x0: px(Math.min(...c.map((a) => a[0])) - 0.8), y0: py(Math.min(...c.map((a) => a[1])) - 1), x1: px(Math.max(...c.map((a) => a[0])) + 0.8), y1: py(Math.max(...c.map((a) => a[1])) + 0.8) }
    },
  }
}

const simpleCells = new Map(TILES.map((t): [string, Pt] => [t.id, [t.x, t.y]]))
const REAL = raw as unknown as { tiles: Record<string, Pt>; routes: Record<string, Pt[]> }
/** O caminho começa embaixo da tela, no ponto da borda em que fica a saída. */
const inward = (p: Pt, [cx, cy]: Pt): Pt => {
  const [dx, dy] = [p[0] / SUB - cx, p[1] / SUB - cy]
  return Math.abs(dx) > Math.abs(dy) ? [cx + dx / 2, p[1] / SUB] : [p[0] / SUB, cy + dy / 2]
}
export const GEO: Record<LayoutId, Geo> = {
  simple: make('simple', 176, simpleCells, [HOME.x, HOME.y], EDGES.map((e) => ({ e, pts: [simpleCells.get(e.a)!, ...(e.via ?? []), simpleCells.get(e.b)!] }))),
  real: make('real', 240, new Map(Object.entries(REAL.tiles)), [(REAL.tiles.TWNA[0] + REAL.tiles.TWNB[0]) / 2, (REAL.tiles.TWNA[1] + REAL.tiles.TWNB[1]) / 2], DRAWN.map((e) => {
    const r = REAL.routes[`${e.a}-${e.b}`]
    return { e, pts: [inward(r[0], REAL.tiles[e.a]), ...r.map(([x, y]): Pt => [x / SUB, y / SUB]), inward(r[r.length - 1], REAL.tiles[e.b])] }
  })),
}

/** Quadrado com cantos em degraus, como em pixel art. */
export function stepped(x0: number, y0: number, x1: number, y1: number, s: number): string {
  return `M${x0 + 2 * s} ${y0}H${x1 - 2 * s}v${s}h${s}v${s}h${s}V${y1 - 2 * s}h${-s}v${s}h${-s}v${s}H${x0 + 2 * s}v${-s}h${-s}v${-s}h${-s}V${y0 + 2 * s}h${s}v${-s}h${s}z`
}
