import { EDGES, HOME, POSTGAME, TILE_BY_ID, TRAVEL, type Opens } from '../data/world.ts'
import { OBJECTIVES } from '../data/objectives.ts'
import loot from '../data/loot.json' with { type: 'json' }

export interface Access {
  /** telas aonde o jogador consegue chegar */
  reached: ReadonlySet<string>
  /** primeira tela depois de cada passagem fechada, com o que falta para abrir */
  frontier: ReadonlyMap<string, Opens>
}

const LINKS = [
  ...EDGES,
  ...TRAVEL.filter((t) => t.opens).map((t) => ({ ...t, oneWay: false, travel: true })),
  { a: HOME.tiles[0], b: POSTGAME.tile, opens: POSTGAME.opens, oneWay: false, travel: true },
] as { a: string; b: string; opens?: Opens; oneWay?: boolean; travel?: boolean }[]

const FROM = new Map<string, { to: string; opens?: Opens; travel?: boolean }[]>([...TILE_BY_ID.keys()].map((id) => [id, []]))
for (const l of LINKS) {
  FROM.get(l.a)!.push({ to: l.b, opens: l.opens, travel: l.travel })
  if (!l.oneWay) FROM.get(l.b)!.push({ to: l.a, opens: l.opens, travel: l.travel })
}
const CHEST_TILE = Object.entries(loot.tiles as Record<string, { chests?: { id: string }[] }>).flatMap(([tile, l]) => (l.chests ?? []).map((c) => [c.id, tile] as const))
const DONE_TILE = new Map<string, string>([...OBJECTIVES.map((o) => [o.id, o.tile] as const), ...CHEST_TILE])

export const missing = (opens: Opens | undefined, done: ReadonlySet<string>, pp: number) => (opens ?? []).filter((x) => (typeof x === 'number' ? pp < x : !done.has(x)))

/** Quem já fez algo em uma tela claramente chegou lá, então ela também conta como ponto de partida. */
export function accessOf(done: ReadonlySet<string>, pp: number): Access {
  const reached = new Set<string>(HOME.tiles)
  for (const id of done) { const t = DONE_TILE.get(id); if (t) reached.add(t) }
  const queue = [...reached]
  const closed = new Map<string, Opens>()
  for (let id = queue.pop(); id; id = queue.pop()) {
    for (const l of FROM.get(id)!) {
      if (reached.has(l.to)) continue
      const lack = missing(l.opens, done, pp)
      if (lack.length === 0) { reached.add(l.to); queue.push(l.to) }
      else if (!l.travel && !(closed.get(l.to) && closed.get(l.to)!.length <= lack.length)) closed.set(l.to, lack)
    }
  }
  for (const id of reached) closed.delete(id)
  return { reached, frontier: closed }
}

/** Para uma tela escondida, a tela visível mais próxima no caminho até ela. A pé primeiro, carona só se não houver outro jeito. */
export function gateFor(tile: string, { reached, frontier }: Access): string {
  if (reached.has(tile)) return tile
  for (const ride of [false, true]) {
    const seen = new Set([tile])
    const queue = [tile]
    for (let id = queue.shift(); id; id = queue.shift()) {
      if (frontier.has(id) || (ride && reached.has(id))) return id
      for (const l of LINKS) {
        if (l.travel && !ride) continue
        const to = l.b === id ? l.a : l.a === id && !l.oneWay ? l.b : null
        if (to && !seen.has(to)) { seen.add(to); queue.push(to) }
      }
    }
  }
  return HOME.tiles[0]
}
