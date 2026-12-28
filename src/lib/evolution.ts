// Modo Evolução: o que falta para cada evolução e o que leva a Numemon.
import data from '../data/evolutions.json' with { type: 'json' }
import { PARTNER_BY_ID, type Partner } from './moves.ts'

export const STAT_KEYS = ['hp', 'mp', 'off', 'def', 'spd', 'brn'] as const
export type StatKey = (typeof STAT_KEYS)[number]
export type Limit = { min: number; max?: undefined } | { max: number; min?: undefined }
export interface Evolution {
  id: string
  stats: Partial<Record<StatKey, number>>
  weight: [number, number]
  care: Limit
  bonus: { techs?: number; disc?: number; happy?: number; battles?: Limit; partner?: string }
}
export type Field = StatKey | 'weight' | 'care' | 'battles' | 'disc' | 'happy' | 'techs'
/** Campo vazio é `null` e conta como zero. */
export type Raising = Record<Field, number | null>

const EVOLUTIONS = new Map((data.evolutions as unknown as Evolution[]).map((e) => [e.id, e]))
const PATHS = data.partners as Record<string, { to: string[]; weight: number }>
export const canEvolve = (p: Partner) => p.id in PATHS
/** Na ordem do jogo, que decide a prioridade. */
export const evolutionsOf = (p: Partner): Evolution[] => PATHS[p.id].to.map((id) => EVOLUTIONS.get(id)!)
export const evolutionOf = (id: string) => EVOLUTIONS.get(id)
export const EVOLVERS = [...PARTNER_BY_ID.values()].filter(canEvolve)

/** Para onde vai quem passa do prazo sem cumprir nada, e o prazo em horas no nível atual. */
export const fallbackOf = (p: Partner) => (p.level === 'rookie' ? { id: 'Numemon', from: 72, until: 96 } : { id: 'Vademon', from: 144, until: 360 })

/** Falhas e vitórias zeram ao trocar de Digimon. O resto continua valendo. */
export const freshFor = (id: string, before?: Raising): Raising => ({
  hp: null, mp: null, off: null, def: null, spd: null, brn: null, disc: 50, happy: 0, techs: null, ...before,
  weight: PATHS[id]?.weight ?? null, care: 0, battles: 0,
})
export const isRaising = (x: unknown): x is Raising => !!x && typeof x === 'object'
  && [...STAT_KEYS, 'weight', 'care', 'battles', 'disc', 'happy', 'techs'].every((k) => { const v = (x as Record<string, unknown>)[k]; return v === null || typeof v === 'number' })
/** Dynamite Kick e Horizontal Kick têm duas versões e contam em dobro. */
export const techCount = (learned: ReadonlySet<string>) => learned.size + Number(learned.has('dynamite-kick')) + Number(learned.has('horizontal-kick'))

export type State = 'ok' | 'missing' | 'over'
export const CRITERIA = ['stats', 'weight', 'care', 'bonus'] as const
export type Criterion = (typeof CRITERIA)[number]
export interface Check { evo: Evolution; states: Record<Criterion, State>; score: number; enabled: boolean; over: boolean }

const within = (l: Limit, n: number) => (l.max !== undefined ? n <= l.max : n >= l.min)
export const bonusMet = (evo: Evolution, me: Raising, partner: Partner) => ({
  techs: evo.bonus.techs !== undefined && (me.techs ?? 0) >= evo.bonus.techs,
  disc: evo.bonus.disc !== undefined && (me.disc ?? 0) >= evo.bonus.disc,
  happy: evo.bonus.happy !== undefined && (me.happy ?? 0) >= evo.bonus.happy,
  battles: evo.bonus.battles !== undefined && within(evo.bonus.battles, me.battles ?? 0),
  partner: evo.bonus.partner === partner.id,
})
export function checkOf(evo: Evolution, me: Raising, partner: Partner): Check {
  const weight = me.weight ?? 0
  const states: Record<Criterion, State> = {
    stats: STAT_KEYS.every((k) => (me[k] ?? 0) >= (evo.stats[k] ?? 0)) ? 'ok' : 'missing',
    weight: weight > evo.weight[1] ? 'over' : weight >= evo.weight[0] ? 'ok' : 'missing',
    care: within(evo.care, me.care ?? 0) ? 'ok' : evo.care.max !== undefined ? 'over' : 'missing',
    bonus: Object.values(bonusMet(evo, me, partner)).some(Boolean) ? 'ok' : 'missing',
  }
  const score = CRITERIA.filter((c) => states[c] === 'ok').length
  return { evo, states, score, enabled: score >= 3, over: CRITERIA.some((c) => states[c] === 'over') }
}

/** Entre as liberadas, vence a maior média dos status pedidos. Empate e soma acumulada seguem a ordem do jogo. */
export function winnerOf(checks: Check[], me: Raising, raised: ReadonlySet<string> = new Set()): Evolution | null {
  let best: Evolution | null = null
  let top = 0
  let carry = 0
  let count = 0
  for (const { evo, enabled } of checks) {
    // Quem já foi criado não toma o lugar de um inédito.
    if (!enabled || (best && raised.has(evo.id) && !raised.has(best.id))) continue
    const keys = STAT_KEYS.filter((k) => evo.stats[k])
    count += keys.length
    carry = Math.floor((carry + keys.reduce((n, k) => n + Math.floor((me[k] ?? 0) / (k === 'hp' || k === 'mp' ? 10 : 1)), 0)) / count)
    best ??= evo
    if (carry > top) { top = carry; best = evo; carry = 0; count = 0 }
  }
  return best
}

export interface Reading { open: Check[]; possible: Check[]; over: Check[]; winner: Evolution | null; nearest: Check }
/** Liberadas primeiro, depois as possíveis. Quem passou do limite vai para o fim. */
export function readingOf(partner: Partner, me: Raising, raised?: ReadonlySet<string>): Reading {
  const checks = evolutionsOf(partner).map((e) => checkOf(e, me, partner))
  const sorted = [...checks].sort((a, b) => b.score - a.score)
  const winner = winnerOf(checks, me, raised)
  const open = sorted.filter((c) => c.enabled).sort((a, b) => Number(b.evo === winner) - Number(a.evo === winner))
  const possible = sorted.filter((c) => !c.enabled && !c.over)
  const over = sorted.filter((c) => !c.enabled && c.over)
  return { open, possible, over, winner, nearest: open[0] ?? possible[0] ?? over[0] }
}

export type Span = [from: number, to: number]
export interface Zone {
  /** pesos que contam para alguma evolução */
  weights: Span[]
  /** quantidades de falhas que nenhuma evolução aceita */
  badCare: { from: number; to: number | null }[]
  /** colunas da tabela. `null` é sem fim */
  bands: { from: number; to: number | null }[]
  rows: { from: number; to: number | null; cells: Evolution[][] }[]
}
/** Cruza peso e falhas de cuidado: onde sobra gente, basta mais um critério. */
export function zoneOf(partner: Partner): Zone {
  const list = evolutionsOf(partner)
  const weights: Span[] = []
  for (const [a, b] of list.map((e) => e.weight).sort((x, y) => x[0] - y[0])) {
    const last = weights.at(-1)
    if (last && a <= last[1]) last[1] = Math.max(last[1], b)
    else weights.push([a, b])
  }
  const edges = [...new Set([0, ...list.flatMap((e) => e.weight)])].sort((a, b) => a - b)
  const bands = edges.map((from, i) => ({ from, to: edges[i + 1] ?? null }))
  const top = Math.max(...list.map((e) => e.care.max ?? e.care.min!)) + 1
  const badCare: Zone['badCare'] = []
  const rows: Zone['rows'] = []
  let before = ''
  for (let care = 0; care <= top; care++) {
    const ok = list.filter((e) => within(e.care, care))
    if (!ok.length) { if (badCare.at(-1)?.to === care - 1) badCare.at(-1)!.to = care; else badCare.push({ from: care, to: care }) }
    const key = ok.map((e) => e.id).join()
    if (care && key === before) rows.at(-1)!.to = care
    else rows.push({ from: care, to: care, cells: bands.map((b) => ok.filter((e) => e.weight[0] <= b.from && b.to !== null && e.weight[1] >= b.to)) })
    before = key
  }
  rows.at(-1)!.to = null
  if (badCare.at(-1)?.to === top) badCare.at(-1)!.to = null
  return { weights, badCare, bands, rows }
}
/** Faixa em que o valor cai. O limite entre duas faixas serve às duas. */
export const inBand = (b: { from: number; to: number | null }, n: number) => n >= b.from && (b.to === null || n <= b.to)

/** Campos que alguma evolução deste parceiro pede. */
export function fieldsOf(partner: Partner): ReadonlySet<Field> {
  const used = new Set<Field>(['weight', 'care'])
  for (const e of evolutionsOf(partner)) {
    for (const k of STAT_KEYS) if (e.stats[k]) used.add(k)
    for (const k of ['techs', 'disc', 'happy', 'battles'] as const) if (e.bonus[k] !== undefined) used.add(k)
  }
  return used
}

/** Sorteio do alvo: só entra quem ainda não passou do limite, se houver alguém. */
export function drawGoal(partner: Partner, me: Raising, not?: string, random = Math.random): string {
  const { open, possible } = readingOf(partner, me)
  const ids = [...open, ...possible].map((c) => c.evo.id)
  const pool = ids.length > 1 ? ids : evolutionsOf(partner).map((e) => e.id)
  const fresh = pool.filter((id) => id !== not)
  return fresh[Math.floor(random() * fresh.length)] ?? pool[0]
}
