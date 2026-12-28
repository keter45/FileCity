import { NANIMON_IDS, OBJECTIVES, OBJ_BY_ID, type Objective } from '../data/objectives.ts'
import { each, same, type Text } from '../i18n/lang.ts'
import { UI } from '../i18n/ui.ts'
import { accessOf, gateFor, type Access } from './access.ts'

export type Status = 'done' | 'ready' | 'locked'
export type Done = ReadonlySet<string>

/** Cada recruta soma seus PP. Os 5 encontros com Nanimon valem 1 PP juntos. */
export function prosperity(done: Done): number {
  let pp = 0
  for (const o of OBJECTIVES) if (done.has(o.id)) pp += o.pp ?? 0
  if (NANIMON_IDS.every((id) => done.has(id))) pp += 1
  return pp
}

/** Os 5 encontros com Nanimon contam como um recruta. */
export const recruitCount = (done: Done) => OBJECTIVES.filter((o) => o.kind === 'recruit' && done.has(o.id)).length + Number(NANIMON_IDS.every((id) => done.has(id)))

export interface Requirement { label: Text; met: boolean; objective?: string }

const nameOf = (id: string) => each((lang) => OBJ_BY_ID.get(id)![lang].name)

export function requirements(o: Objective, done: Done, pp: number, access: Access = accessOf(done, pp)): Requirement[] {
  const list: Requirement[] = (o.needs ?? []).map((id) => ({ label: nameOf(id), met: done.has(id), objective: id }))
  if (o.anyOf) {
    const hit = o.anyOf.find((id) => done.has(id))
    list.push({
      label: hit ? nameOf(hit) : each((lang) => UI[lang].oneOf(o.anyOf!.map((id) => OBJ_BY_ID.get(id)![lang].name))),
      met: !!hit,
      objective: hit ?? o.anyOf[0],
    })
  }
  if (o.minPP) list.push({ label: same(`${o.minPP} PP`), met: pp >= o.minPP })
  // O caminho até a tela também conta: mostra o que abre a primeira passagem fechada.
  if (!done.has(o.id) && !access.reached.has(o.tile) && !(o.enter && access.frontier.has(o.tile))) {
    for (const x of access.frontier.get(gateFor(o.tile, access)) ?? []) {
      const label = typeof x === 'number' ? same(`${x} PP`) : nameOf(x)
      if (x !== o.id && !list.some((r) => r.label.pt === label.pt)) list.push({ label, met: false, objective: typeof x === 'number' ? undefined : x })
    }
  }
  return list
}

export function statusOf(o: Objective, done: Done, pp: number, access: Access = accessOf(done, pp)): Status {
  if (done.has(o.id)) return 'done'
  if (!access.reached.has(o.tile) && !(o.enter && access.frontier.has(o.tile))) return 'locked'
  return requirements(o, done, pp, access).every((r) => r.met) ? 'ready' : 'locked'
}

/** Marcar algo implica ter feito tudo o que vem obrigatoriamente antes. */
export function withPrerequisites(id: string, done: Done): string[] {
  const out: string[] = []
  const visit = (cur: string) => {
    if (done.has(cur) || out.includes(cur)) return
    out.push(cur)
    const o = OBJ_BY_ID.get(cur)!
    for (const n of [...(o.needs ?? []), ...(o.implies ?? [])]) visit(n)
  }
  visit(id)
  return out
}

export function suggestions(done: Done, pp: number, count: number, access: Access = accessOf(done, pp)): Objective[] {
  const ready = OBJECTIVES.filter((o) => statusOf(o, done, pp, access) === 'ready')
  return [...ready.filter((o) => !o.optional), ...ready.filter((o) => o.optional)].slice(0, count)
}
