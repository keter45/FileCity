// Árvore de evolução: quem vem antes e quem vem depois de cada Digimon, do ovo ao Ultimate, e onde cada cartão fica.
import { EVOLVERS, evolutionsOf } from './evolution.ts'
import { PARTNERS } from './moves.ts'

export type Stage = 'egg' | 'baby' | 'kid' | 'rookie' | 'champion' | 'ultimate'
export const STAGES: Stage[] = ['egg', 'baby', 'kid', 'rookie', 'champion', 'ultimate']
export type Egg = 'green' | 'blue' | 'orange' | 'pink'
/** O ovo escolhido decide os dois Rookies possíveis. Não depende de critérios. */
export const FAMILIES: { egg: Egg; baby: string; kid: string; rookies: [string, string] }[] = [
  { egg: 'green', baby: 'Botamon', kid: 'Koromon', rookies: ['Agumon', 'Gabumon'] },
  { egg: 'blue', baby: 'Punimon', kid: 'Tsunomon', rookies: ['Elecmon', 'Penguinmon'] },
  { egg: 'orange', baby: 'Poyomon', kid: 'Tokomon', rookies: ['Patamon', 'Biyomon'] },
  { egg: 'pink', baby: 'Yuramon', kid: 'Tanemon', rookies: ['Palmon', 'Betamon'] },
]
export const eggId = (egg: Egg) => `egg-${egg}`
export const familyOf = (id: string) => FAMILIES.find((f) => eggId(f.egg) === id || f.baby === id || f.kid === id || f.rookies.includes(id)) ?? null

/** Acontecem por um evento, e não por critérios. A tela de árvore do jogo não mostra estas ligações. */
export const EVENTS = ['Kunemon', 'Numemon', 'Sukamon', 'Nanimon', 'Devimon', 'Vademon'] as const
export type EventId = (typeof EVENTS)[number]
export const isEvent = (id: string): id is EventId => (EVENTS as readonly string[]).includes(id)

const stage = new Map<string, Stage>(PARTNERS.map((p) => [p.id, p.level]))
const next = new Map<string, string[]>()
for (const f of FAMILIES) {
  stage.set(eggId(f.egg), 'egg').set(f.baby, 'baby').set(f.kid, 'kid')
  next.set(eggId(f.egg), [f.baby]).set(f.baby, [f.kid]).set(f.kid, [...f.rookies, 'Kunemon'])
}
for (const p of EVOLVERS) next.set(p.id, [...evolutionsOf(p).map((e) => e.id), ...(p.id === 'Angemon' ? ['Devimon'] : [])])
const prev = new Map<string, string[]>()
for (const [from, list] of next) for (const to of list) prev.set(to, [...(prev.get(to) ?? []), from])

export const inTree = (id: string) => stage.has(id)
export const stageOf = (id: string) => stage.get(id)!
export const nextOf = (id: string) => next.get(id) ?? []
export const prevOf = (id: string) => prev.get(id) ?? []
export const TREE_IDS = [...stage.keys()]

export const COLORS = ['#ffc527', '#4fce6a', '#45d3e6', '#6f9bff', '#e07be8', '#ff6a5c', '#c9d8de'] as const
export const CARD = { w: 114, h: 66 }
export const FOCUS = { w: 140, h: 112 }
const GAP = 9, PAD = 14, HEAD = 44, STEP = 14
export type Column = 'prev' | 'focus' | 'next' | 'after'
export interface Node { id: string; col: Column; x: number; y: number; w: number; h: number }
export interface Edge { from: string; to: string; col: 'prev' | 'next' | 'after'; color: number; d: string }
export interface Layout { nodes: Node[]; edges: Edge[]; wells: { col: Column; x: number; w: number }[]; width: number; height: number }

/** Reta, curva em 45 graus (mais fechada se faltar espaço) e reta, como na tela do jogo. */
function line(x0: number, y0: number, x1: number, y1: number, end: number) {
  const bend = Math.min(Math.abs(y1 - y0), end - x0 - 8)
  return `M${x0} ${y0}H${end - bend}L${end} ${y1}H${x1}`
}

/** `room` é a largura livre. Se não couber, a árvore fica mais larga e a tela rola de lado. */
export function layoutOf(id: string, room: number): Layout {
  const before = prevOf(id), after = nextOf(id)
  const far = [...new Set(after.flatMap(nextOf))].filter((x) => !after.includes(x))
  const mean = (x: string) => { const at = prevOf(x).map((p) => after.indexOf(p)).filter((i) => i >= 0); return at.reduce((a, b) => a + b, 0) / at.length }
  const place = new Map(far.map((x) => [x, mean(x)]))
  far.sort((a, b) => place.get(a)! - place.get(b)!)

  // Muita gente no último estágio: duas fileiras alternadas, para caber sem rolar.
  const twin = far.length > 7
  const row = CARD.h + GAP
  const tall = (n: number, two = false) => (n ? (two ? ((n + 1) * row) / 2 : n * row) - GAP : 0)
  const inner = Math.max(tall(before.length), FOCUS.h, tall(after.length), tall(far.length, twin), 4 * row - GAP)
  const mid = HEAD + inner / 2

  const arc = after.length > 3 ? 2 * STEP : 0
  const widths = [before.length ? CARD.w : 0, FOCUS.w, after.length ? CARD.w + arc : 0, far.length ? (twin ? 2 * CARD.w + GAP : CARD.w) : 0]
  const lanes = [before.length, after.length, far.length].filter(Boolean).length
  const cards = widths.reduce((a, b) => a + b, 0) + 2 * PAD
  const lane = lanes ? Math.min(150, Math.max(46, (room - cards) / lanes)) : 0
  const width = Math.max(room, cards + lane * lanes)
  let x = PAD + (width - cards - lane * lanes) / 2
  const nodes: Node[] = [], edges: Edge[] = [], wells: Layout['wells'] = []
  const at = new Map<string, Node>()
  const add = (ids: string[], col: Column, w: number, h: number, dx: (i: number) => number, pitch: number, span: number) => {
    if (!ids.length) return
    const size = Math.max(...ids.map((_, i) => dx(i))) + w
    ids.forEach((one, i) => { const n = { id: one, col, x: x + dx(i), y: mid - span / 2 + i * pitch, w, h }; nodes.push(n); at.set(one, n) })
    wells.push({ col, x, w: size })
    x += size + lane
  }
  add(before, 'prev', CARD.w, CARD.h, () => 0, row, tall(before.length))
  add([id], 'focus', FOCUS.w, FOCUS.h, () => 0, 0, FOCUS.h)
  // Os do meio ficam um pouco mais à direita, em arco.
  add(after, 'next', CARD.w, CARD.h, (i) => (arc ? Math.min(i, after.length - 1 - i, 2) * STEP : 0), row, tall(after.length))
  add(far, 'after', CARD.w, CARD.h, (i) => (twin ? (i % 2) * (CARD.w + GAP) : 0), twin ? row / 2 : row, tall(far.length, twin))

  const me = at.get(id)!, cy = me.y + me.h / 2
  const spread = (i: number, n: number, gap: number) => (i - (n - 1) / 2) * gap
  before.forEach((p, i) => {
    const a = at.get(p)!, y0 = a.y + a.h / 2, y1 = cy + spread(i, before.length, 9)
    // Aqui as linhas se juntam: a curva fica do lado do cartão da esquerda.
    const x0 = a.x + a.w, bend = Math.min(Math.abs(y1 - y0), me.x - x0 - 18)
    edges.push({ from: p, to: id, col: 'prev', color: -1, d: `M${x0} ${y0}H${x0 + 8}L${x0 + 8 + bend} ${y1}H${me.x}` })
  })
  const first = at.get(after[0])?.x ?? 0
  after.forEach((n, i) => {
    const b = at.get(n)!
    edges.push({ from: id, to: n, col: 'next', color: i % COLORS.length, d: line(me.x + me.w, cy + spread(i, after.length, 9), b.x, b.y + b.h / 2, first - 10) })
  })
  after.forEach((p, i) => {
    const a = at.get(p)!, out = nextOf(p).filter((n) => far.includes(n))
    const start = wells.find((w) => w.col === 'after')?.x ?? 0
    const right = a.x + a.w
    out.forEach((n, k) => {
      const b = at.get(n)!, into = prevOf(n).filter((q) => after.includes(q))
      const y1 = b.y + b.h / 2 + spread(into.indexOf(p), into.length, 7)
      const from = start - lane + 4
      edges.push({ from: p, to: n, col: 'after', color: i % COLORS.length, d: `M${right} ${a.y + a.h / 2 + spread(k, out.length, 9)}H${from}L${start - 10} ${y1}H${b.x}` })
    })
  })
  return { nodes, edges, wells, width, height: HEAD + inner + PAD }
}
