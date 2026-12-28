// De bebê a Rookie. Regra do jogo: github.com/jype0/dw_decomp, getInTrainingEvolutionTarget.
import { STAT_KEYS, type Raising, type StatKey } from './evolution.ts'
import { FAMILIES } from './tree.ts'

/** Na ordem do jogo, que decide empates. Cada Rookie pede que o status mais alto seja um destes três. */
export const ROOKIES: Record<string, [id: string, top: StatKey[]][]> = {
  Koromon: [['Agumon', ['hp', 'mp', 'off']], ['Gabumon', ['def', 'spd', 'brn']]],
  Tsunomon: [['Elecmon', ['hp', 'off', 'spd']], ['Penguinmon', ['mp', 'def', 'brn']]],
  Tokomon: [['Patamon', ['hp', 'off', 'brn']], ['Biyomon', ['mp', 'def', 'spd']]],
  Tanemon: [['Palmon', ['mp', 'spd', 'brn']], ['Betamon', ['hp', 'mp', 'def']]],
}
export const topOf = (rookie: string) => Object.values(ROOKIES).flat().find(([id]) => id === rookie)?.[1]
const familyOf = (id: string) => FAMILIES.find((f) => f.baby === id || f.kid === id)
export const isYoung = (id: unknown): id is string => typeof id === 'string' && !!familyOf(id)
export const isBaby = (id: string) => familyOf(id)?.baby === id
export const kidOf = (id: string) => familyOf(id)!.kid
/** Horas até evoluir. */
export const dueOf = (id: string) => (isBaby(id) ? 6 : 24)
export const WEIGHT: [number, number] = [10, 20]

export interface Runner { id: string; stats: StatKey[]; leads: boolean; raised: boolean }
export interface Race { values: Record<StatKey, number>; top: StatKey | null; weightOk: boolean; runners: Runner[]; winner: Runner | null }
export function raceOf(young: string, me: Raising, raised: ReadonlySet<string>): Race {
  const values = Object.fromEntries(STAT_KEYS.map((k) => [k, Math.floor((me[k] ?? 0) / (k === 'hp' || k === 'mp' ? 10 : 1))])) as Record<StatKey, number>
  const most = Math.max(...Object.values(values))
  // Com dois iguais, o jogo fica com o último.
  const top = most > 0 ? STAT_KEYS.filter((k) => values[k] === most).at(-1)! : null
  const weightOk = (me.weight ?? 0) >= WEIGHT[0] && (me.weight ?? 0) <= WEIGHT[1]
  const runners = ROOKIES[kidOf(young)].map(([id, stats]) => ({ id, stats, leads: !!top && stats.includes(top), raised: raised.has(id) }))
  let winner: Runner | null = null
  let best = 0
  for (const r of top ? runners : []) {
    // Falhas e bônus sempre valem nesta fase. Faltam o peso e o status mais alto, e 3 pontos bastam.
    let score = 2 + Number(weightOk) + Number(r.leads)
    if (score >= 3 && winner && r.raised !== winner.raised) score = r.raised ? 0 : score + 1
    if (score >= 3 && score > best) { best = score; winner = r }
  }
  return { values, top, weightOk, runners, winner }
}
