// Modo Golpes: quem ensina cada golpe, onde está e se já dá para chegar lá.
import data from '../data/moves.json' with { type: 'json' }
import { TILE_BY_ID } from '../data/world.ts'
import type { Access } from './access.ts'
import type { Status } from './progress.ts'

export type Element = 'FIRE' | 'AIR' | 'ICE' | 'MECH' | 'EARTH' | 'BATTLE' | 'FILTH'
export type PartnerType = 'vaccine' | 'data' | 'virus'
export type Level = 'rookie' | 'champion' | 'ultimate'
export interface Move { id: string; name: string; type: Element; power: number; mp: number; by: string[] }
export interface Partner { id: string; level: Level; type: PartnerType }
export interface Foe {
  name: string
  hp: number; off: number; def: number; spd: number; brn: number
  moves: string[]
  /** objetivos de que a luta faz parte. Só acontece uma vez. */
  event?: string[]
  at: { tile: string; count: number }[]
}

export const MOVES = data.moves as Move[]
export const PARTNERS = data.partners as Partner[]
/** Do mais fraco para o mais forte. */
export const FOES = [...(data.foes as Foe[])].sort((a, b) => strength(a) - strength(b))
export const MOVE_BY_ID = new Map(MOVES.map((m) => [m.id, m]))
export const PARTNER_BY_ID = new Map(PARTNERS.map((p) => [p.id, p]))

function strength(f: Foe) { return f.hp + f.off + f.def + f.spd }

/** Regiões que só recebem parceiros de um tipo. */
const ONLY: Record<string, PartnerType> = { ice: 'vaccine', mansion: 'virus', lab: 'virus' }
export const typeFor = (tile: string): PartnerType | undefined => ONLY[TILE_BY_ID.get(tile)!.region]

export type Why = 'closed' | 'event' | 'type'
export interface Closed { foe: Foe; tile: string; why: Why }
export interface Spots {
  /** inimigos que dá para enfrentar agora, só com as telas abertas */
  open: Foe[]
  closed: Closed[]
}
export interface World { access: Access; statuses: ReadonlyMap<string, Status> }

/** Separa as telas de cada inimigo entre as que já dá para visitar com este parceiro e as que não. */
export function spotsOf(foes: Foe[], partner: Partner, { access, statuses }: World): Spots {
  const open: Foe[] = []
  const closed: Closed[] = []
  for (const foe of foes) {
    const event = foe.event?.map((id) => statuses.get(id))
    if (event?.every((s) => s === 'done')) continue
    const at = foe.at.filter(({ tile }) => {
      const only = typeFor(tile)
      const why: Why | null = only && only !== partner.type ? 'type' : !access.reached.has(tile) ? 'closed' : event && !event.includes('ready') ? 'event' : null
      if (why) closed.push({ foe, tile, why })
      return !why
    })
    if (at.length) open.push({ ...foe, at })
  }
  return { open, closed }
}

export const STATS = ['hp', 'off', 'def', 'spd', 'brn'] as const
export type Stat = (typeof STATS)[number]
/** O maior valor de cada status entre os inimigos ao alcance: é a barra cheia. */
export function ceilingOf(partner: Partner, world: World): Record<Stat, number> {
  const { open } = spotsOf(FOES, partner, world)
  return Object.fromEntries(STATS.map((k) => [k, Math.max(1, ...open.map((f) => f[k]))])) as Record<Stat, number>
}

export const movesOf = (partner: Partner) => MOVES.filter((m) => m.by.includes(partner.id))
export const teachersOf = (move: string) => FOES.filter((f) => f.moves.includes(move))
export const tilesOf = (foes: Foe[]) => new Set(foes.flatMap((f) => f.at.map((a) => a.tile)))
