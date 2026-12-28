import { useMemo, type CSSProperties, type ReactNode } from 'react'
import { Check, Eye, Minus } from 'lucide-react'
import { useLang } from '../i18n/useLang.ts'
import type { Ui } from '../i18n/ui.ts'
import type { Raising } from '../lib/evolution.ts'
import { dueOf, isBaby, kidOf, raceOf, WEIGHT, type Race } from '../lib/young.ts'
import { Rich } from './EvolutionPanel.tsx'
import { DigiIcon, StatIcon } from './Icons.tsx'

interface Props { young: string; me: Raising; raised: ReadonlySet<string>; listed: boolean }

/** Com a lista fechada, o nome de quem vem não aparece. */
function verdictOf(ui: Ui, young: string, race: Race, listed: boolean) {
  const e = ui.evolve, t = e.young
  const good = (id: string, text: string) => ({ kind: 'good', icon: listed ? id : null, title: listed ? e.willBe(id) : e.willEvolve, text })
  if (isBaby(young)) return good(kidOf(young), t.alone(dueOf(young)))
  if (race.winner) return good(race.winner.id, race.winner.leads ? t.lead(e.stat[race.top!]) : t.fresh)
  return { kind: 'warn', icon: young, title: t.stuck, text: race.top ? `${t.weight}: ${WEIGHT.join('–')} g` : t.empty }
}

/** Resumo fixo no celular. */
export function YoungLine({ young, me, raised, listed }: Props) {
  const { ui } = useLang()
  const v = verdictOf(ui, young, raceOf(young, me, raised), listed)
  return <>{v.icon ? <DigiIcon name={v.icon} /> : <span className="mystery">?</span>}<span>{v.title}</span></>
}

export function YoungBoard({ young, me, raised, listed, onListed, views, tree }: Props & { onListed: (open: boolean) => void; views: ReactNode; tree: ReactNode }) {
  const { ui } = useLang()
  const e = ui.evolve, t = e.young
  const race = useMemo(() => raceOf(young, me, raised), [young, me, raised])
  const v = verdictOf(ui, young, race, listed)
  const most = Math.max(1, ...Object.values(race.values))
  const Mark = race.weightOk ? Check : Minus
  const runners = (
    <section className="race frame">
      <header><h3>{t.title(kidOf(young))}</h3>
        {!listed && <button type="button" onClick={() => onListed(true)}><Eye aria-hidden />{e.tree.show}</button>}</header>
      <p><Rich>{t.rule}</Rich></p>
      <ul className="runners">{race.runners.map((r) => (
        <li key={r.id} className={r === race.winner ? 'wins' : ''}>
          <div>{listed ? <DigiIcon name={r.id} /> : <span className="mystery" aria-hidden>?</span>}
            <div><h4>{listed ? r.id : <><span aria-hidden>?</span><span className="sr">{e.tree.hidden}</span></>}</h4>
              {r === race.winner && <p className="lead"><Check aria-hidden />{r.leads || !race.top || !race.runners.some((x) => x.leads) ? t.winner : t.edge}</p>}
              {r.raised && listed && <p>{t.raised}</p>}</div></div>
          <ul className="bars">{r.stats.map((k) => (
            <li key={k} className={k === race.top ? 'top' : ''}><StatIcon name={k} /><abbr title={e.stat[k]}>{e.statShort[k]}</abbr><i style={{ '--p': `${(race.values[k] / most) * 100}%` } as CSSProperties} aria-hidden /><b>{race.values[k]}</b></li>
          ))}</ul>
        </li>
      ))}</ul>
      <p className={`race-weight${race.weightOk ? ' met' : ''}`}><StatIcon name="weight" />{t.weight}: <b>{WEIGHT.join('–')} g</b><Mark aria-label={race.weightOk ? e.state.ok : e.state.missing} /></p>
      <p className="fine">{t.tenth} {t.prefers}</p>
    </section>
  )
  return (
    <>
      <div className="board-top">
        <section className={`verdict frame ${v.kind}`} role="status">
          {v.icon ? <DigiIcon name={v.icon} /> : <span className="mystery" aria-hidden>?</span>}
          <div><h2>{v.title}</h2><p>{v.text}</p></div>
        </section>
      </div>
      {views}
      <div className="board-main">{tree || runners}</div>
      <aside className="board-side">
        {tree && runners}
        <section className="traps frame"><h3>{e.traps}</h3>
          <ul>{([['Kunemon', e.tree.event.Kunemon], ['Sukamon', e.trap.Sukamon]] as const).map(([id, text]) => <li key={id}><DigiIcon name={id} /><div><h4>{id}</h4><p><Rich>{text}</Rich></p></div></li>)}</ul>
        </section>
      </aside>
    </>
  )
}
