import { memo, useMemo } from 'react'
import { EDGES, REGIONS, TILES, TILE_BY_ID } from '../data/world.ts'
import { PITCH, px, py, stepped, TILE } from '../lib/geometry.ts'

const HALF = TILE / 2 + 26
const P = 6 // lado de um "pixel" do terreno

// Desenhos 1 bit por bioma: '#' é a sombra, 'o' é a luz.
const GLYPHS: Record<string, string[]> = {
  tree: ['..##..', '.#oo#.', '#oooo#', '.####.', '..##..'],
  grass: ['#...#', '.#.#.', '..#..'],
  rock: ['..##.', '.#oo#', '#ooo#', '#####'],
  flame: ['..#..', '.##..', '#o##.', '#oo#.', '.##..'],
  snow: ['.#.#.', '#.o.#', '.ooo.', '#.o.#', '.#.#.'],
  brick: ['####.', '#..#.', '####.', '.####', '.#..#', '.####'],
  chip: ['.#.#.', '#ooo#', '.o.o.', '#ooo#', '.#.#.'],
  cross: ['.##.', '####', '.##.', '.##.'],
}
const BIOME: Record<string, keyof typeof GLYPHS> = {
  city: 'brick', native: 'tree', beetle: 'tree', drill: 'rock', lava: 'flame', leomon: 'rock', panorama: 'grass', savanna: 'grass', trash: 'rock',
  factorial: 'chip', geko: 'grass', misty: 'tree', toy: 'brick', infinity: 'chip', bridge: 'brick', tropical: 'tree', dino: 'rock', overdell: 'cross',
  mansion: 'cross', lab: 'chip', canyon: 'rock', ogre: 'brick', freeze: 'snow', ice: 'snow', beach: 'grass', back: 'chip',
}
const bits = (rows: string[], ch: string, ox: number, oy: number) =>
  rows.flatMap((r, y) => [...r].map((c, x) => (c === ch ? `M${ox + x * P} ${oy + y * P}h${P}v${P}h${-P}z` : ''))).join('')

const Patterns = memo(function Patterns() {
  return (
    <defs>
      {Object.entries(GLYPHS).map(([id, rows]) => (
        <pattern key={id} id={`bio-${id}`} width={96} height={96} patternUnits="userSpaceOnUse">
          <path d={bits(rows, '#', 6, 6) + bits(rows, '#', 54, 54)} fill="#10131f" opacity=".2" />
          <path d={bits(rows, 'o', 6, 6) + bits(rows, 'o', 54, 54)} fill="#fff" opacity=".34" />
        </pattern>
      ))}
      <path id="cloud" d={CLOUD} />
    </defs>
  )
})

// Nuvem em degraus, centrada em 0,0. Pouco mais larga que uma casa do mapa, para emendar com as vizinhas.
const CLOUD = (() => {
  const rows = [[-3, 2], [-5, 4], [-6, 6], [-7, 7], [-7, 7], [-6, 7], [-5, 5]]
  const c = 14
  return rows.map(([a, b], i) => `M${a * c} ${(i - 3.5) * c}H${b * c}v${c + 1}H${a * c}z`).join('')
})()

export const Terrain = memo(function Terrain({ visible }: { visible: ReadonlySet<string> }) {
  const lands = useMemo(() => REGIONS.map((r) => {
    const tiles = TILES.filter((t) => t.region === r.id && visible.has(t.id))
    if (!tiles.length) return null
    const at = new Set(tiles.map((t) => `${t.x},${t.y}`))
    const near = (x: number, y: number) => at.has(`${+x.toFixed(2)},${+y.toFixed(2)}`)
    const shape = (grow: number, dy = 0) => {
      const h = HALF + grow
      let d = ''
      const box = (x0: number, y0: number, x1: number, y1: number) => { d += `M${x0} ${y0 + dy}H${x1}V${y1 + dy}H${x0}z` }
      for (const t of tiles) {
        const [x, y] = [px(t.x), py(t.y)]
        d += stepped(x - h, y - h + dy, x + h, y + h + dy, 12)
        if (near(t.x + 1, t.y)) box(x, y - h, x + PITCH, y + h)
        if (near(t.x, t.y + 1)) box(x - h, y, x + h, y + PITCH)
      }
      for (const e of EDGES) {
        const [a, b] = [TILE_BY_ID.get(e.a)!, TILE_BY_ID.get(e.b)!]
        if (a.region !== r.id || b.region !== r.id || e.via || !visible.has(a.id) || !visible.has(b.id)) continue
        const w = 56 + grow
        box(Math.min(px(a.x), px(b.x)) - w, Math.min(py(a.y), py(b.y)) - w, Math.max(px(a.x), px(b.x)) + w, Math.max(py(a.y), py(b.y)) + w)
      }
      return d
    }
    return { r, land: shape(0), sand: shape(12), cliff: shape(12, 20), shallow: shape(48, 8), glow: r.id === 'city' ? shape(26, 12) : '' }
  }).filter((x) => x !== null), [visible])
  const fog = useMemo(() => TILES.filter((t) => !visible.has(t.id)), [visible])
  return (
    <>
      <Patterns />
      <g className="fog-shade">{fog.map((t) => <use key={t.id} href="#cloud" x={px(t.x)} y={py(t.y) + 18} />)}</g>
      <g className="fog">{fog.map((t) => <use key={t.id} href="#cloud" x={px(t.x)} y={py(t.y)} />)}</g>
      <g className="shallow">{lands.map((l) => <path key={l.r.id} d={l.shallow} />)}</g>
      <g className="home-shore">{lands.filter((l) => l.r.id === 'city').map((l) => <path key="city" d={l.glow} />)}</g>
      <g className="cliff">{lands.map((l) => <path key={l.r.id} d={l.cliff} />)}</g>
      <g className="sand">{lands.map((l) => <path key={l.r.id} d={l.sand} />)}</g>
      {lands.map((l) => <g key={l.r.id}><path d={l.land} fill={l.r.color} /><path d={l.land} fill={`url(#bio-${BIOME[l.r.id]})`} /></g>)}
    </>
  )
})
