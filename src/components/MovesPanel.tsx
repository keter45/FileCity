import { useMemo, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, BicepsFlexed, Biohazard, Check, ChevronRight, Cog, Flame, Leaf, Lock, RotateCcw, Search, Snowflake, Star, TriangleAlert, Wind, type LucideIcon } from 'lucide-react'
import { OBJ_BY_ID } from '../data/objectives.ts'
import { REGION_BY_ID, TILE_BY_ID } from '../data/world.ts'
import { useLang } from '../i18n/useLang.ts'
import { gateFor } from '../lib/access.ts'
import { ceilingOf, MOVE_BY_ID, movesOf, PARTNERS, spotsOf, STATS, teachersOf, tilesOf, typeFor, type Element, type Foe, type Level, type Move, type Partner, type Stat, type World } from '../lib/moves.ts'
import { stageOf } from '../lib/tree.ts'
import { kidOf, ROOKIES } from '../lib/young.ts'
import { DigiIcon, opensText } from './Icons.tsx'

const ELEMENTS: Record<Element, LucideIcon> = { FIRE: Flame, AIR: Wind, ICE: Snowflake, MECH: Cog, EARTH: Leaf, BATTLE: BicepsFlexed, FILTH: Biohazard }
function ElementIcon({ type }: { type: Element }) {
  const Icon = ELEMENTS[type]
  return <i className={`element ${type.toLowerCase()}`}><Icon aria-hidden /></i>
}
const LEVELS: Level[] = ['rookie', 'champion', 'ultimate']
const place = (tile: string, lang: 'pt' | 'en') => { const t = TILE_BY_ID.get(tile)!; return { region: REGION_BY_ID.get(t.region)!.name, name: t.name[lang] } }

/** Barra cheia é o maior valor entre os inimigos que já dá para enfrentar. */
function Stats({ foe, top }: { foe: Foe; top: Record<Stat, number> }) {
  const { ui } = useLang()
  return (
    <dl className="stats">
      {STATS.map((k) => (
        <div key={k}><dt><abbr title={ui.moves.stat[k]}>{ui.moves.statShort[k]}</abbr></dt><dd>{foe[k]}</dd><i style={{ '--w': `${Math.max(4, (foe[k] / top[k]) * 100)}%` } as React.CSSProperties} /></div>
      ))}
    </dl>
  )
}

const SHOWN = 3
function FoeCard({ foe, top, easiest, onGo }: { foe: Foe; top: Record<Stat, number>; easiest: boolean; onGo: (tile: string) => void }) {
  const { lang, ui } = useLang()
  const [all, setAll] = useState(false)
  const at = all ? foe.at : foe.at.slice(0, SHOWN)
  return (
    <li className="foe">
      <header>
        <DigiIcon name={foe.name} />
        <div><h3>{foe.name}</h3><p>{easiest && <b className="pill"><Star aria-hidden />{ui.moves.easiest}</b>}{foe.event && <small>{ui.moves.once}</small>}</p></div>
      </header>
      <Stats foe={foe} top={top} />
      <ul className="spots">
        {at.map(({ tile, count }) => {
          const p = place(tile, lang)
          return <li key={tile}><button type="button" onClick={() => onGo(tile)}><span>{p.name}{p.region !== p.name && <small>{p.region}</small>}</span>{count > 1 && <b aria-label={ui.wildCount(count)}>×{count}</b>}<ChevronRight aria-hidden /></button></li>
        })}
      </ul>
      {foe.at.length > SHOWN && !all && <button type="button" className="link" onClick={() => setAll(true)}>{ui.moves.morePlaces(foe.at.length - SHOWN)}</button>}
    </li>
  )
}

/** O que ainda impede de chegar a quem ensina o golpe. Uma linha para cada passagem. */
function Unlocks({ closed, world, onGo }: { closed: ReturnType<typeof spotsOf>['closed']; world: World; onGo: (tile: string, what?: string) => void }) {
  const { lang, ui } = useLang()
  const ways = new Map<string, { label: string; tile: string; who: string }>()
  // Primeiro as passagens do mapa, depois as lutas de história.
  for (const c of [...closed].sort((a, b) => Number(a.why === 'event') - Number(b.why === 'event'))) {
    if (c.why === 'type') continue
    const gate = gateFor(c.tile, world.access)
    const opens = world.access.frontier.get(gate)
    const event = c.foe.event?.find((id) => world.statuses.get(id) !== 'done')
    const label = c.why === 'event' && event ? OBJ_BY_ID.get(event)![lang].name : opens ? opensText(opens, lang) : place(gate, lang).name
    if (!ways.has(label)) ways.set(label, { label, tile: c.why === 'event' ? c.tile : gate, who: c.foe.name })
  }
  if (!ways.size) return null
  return (
    <ul>{[...ways.values()].slice(0, SHOWN).map((w) => (
      <li key={w.label}><button type="button" onClick={() => onGo(w.tile)}><DigiIcon name={w.who} /><span>{w.label}<small>{ui.moves.leadsTo(w.who)}</small></span><ArrowRight aria-hidden /></button></li>
    ))}</ul>
  )
}

export function Picker({ current, onPick, from = PARTNERS }: { current?: string; onPick: (id: string) => void; from?: Partner[] }) {
  const { ui } = useLang()
  const [q, setQ] = useState('')
  const hits = from.filter((p) => p.id.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <div className="picker">
      <label className="find"><Search aria-hidden /><input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder={ui.moves.findPartner} aria-label={ui.moves.findPartner} autoComplete="off" /></label>
      {LEVELS.map((level) => {
        const list = hits.filter((p) => p.level === level)
        return list.length > 0 && (
          <section key={level}><h2>{ui.moves.level[level]}</h2>
            <ul className="faces">{list.map((p) => <li key={p.id}><button type="button" aria-pressed={p.id === current} onClick={() => onPick(p.id)}><DigiIcon name={p.id} /><span>{p.id}</span></button></li>)}</ul>
          </section>
        )
      })}
      {!hits.length && <p className="none">{ui.moves.noPartner}</p>}
    </div>
  )
}

const Meter = ({ n, total }: { n: number; total: number }) => { const { ui } = useLang(); return <div className="meter" role="img" aria-label={ui.moves.learnedCount(n, total)}><i style={{ width: `${(n / total) * 100}%` }} /></div> }

/** Bebê ou em treinamento: os golpes aprendidos continuam ao evoluir e ao renascer, e já dá para ver o que cada Rookie aproveita. */
function YoungMoves({ young, learned, listed, onPartner, onLearn }: { young: string; learned: ReadonlySet<string>; listed: boolean; onPartner: (id: string) => void; onLearn: (id: string) => void }) {
  const { ui } = useLang()
  const known = [...learned].map((id) => MOVE_BY_ID.get(id)!).filter(Boolean).sort((a, b) => a.type.localeCompare(b.type) || b.power - a.power)
  return (
    <>
      <p className="aside keeps">{ui.moves.keeps}</p>
      {listed && <>
        <h2>{ui.moves.readyFor}</h2>
        <ul className="heirs">{ROOKIES[kidOf(young)].map(([id]) => {
          const all = movesOf(PARTNERS.find((p) => p.id === id)!), n = all.filter((m) => learned.has(m.id)).length
          return <li key={id}><button type="button" onClick={() => onPartner(id)}><DigiIcon name={id} /><span><strong>{id}</strong><Meter n={n} total={all.length} /></span><b>{n}/{all.length}</b><ChevronRight aria-hidden /></button></li>
        })}</ul>
      </>}
      {known.length > 0 && <div className="known"><h2>{ui.moves.learnedList}</h2>
        <ul>{known.map((m) => <li key={m.id}><ElementIcon type={m.type} />{m.name}<button type="button" className="link" aria-label={ui.moves.unlearn(m.name)} onClick={() => onLearn(m.id)}><RotateCcw aria-hidden />{ui.unmark}</button></li>)}</ul></div>}
    </>
  )
}

export interface MovesProps {
  partner: Partner | null
  /** bebê ou em treinamento, lido do save. Com ele, `partner` é só o Digimon que a pessoa quis olhar. */
  young: string | null
  onHome: () => void
  listed: boolean
  save: ReactNode
  move: Move | null
  learned: ReadonlySet<string>
  world: World
  onPartner: (id: string) => void
  onMove: (id: string | null) => void
  onLearn: (id: string) => void
  onGo: (tile: string, what?: string) => void
}

export function MovesPanel({ partner, young, onHome, listed, save, move, learned, world, onPartner, onMove, onLearn, onGo }: MovesProps) {
  const { ui } = useLang()
  const [picking, setPicking] = useState(false)
  const rows = useMemo(() => (partner ? movesOf(partner).map((m) => ({ m, n: tilesOf(spotsOf(teachersOf(m.id), partner, world).open).size })) : []), [partner, world])
  const todo = rows.filter(({ m }) => !learned.has(m.id)).sort((a, b) => Number(b.n > 0) - Number(a.n > 0) || b.m.power - a.m.power)
  const known = rows.filter(({ m }) => learned.has(m.id))
  const spots = useMemo(() => (partner && move ? spotsOf(teachersOf(move.id), partner, world) : null), [partner, move, world])
  const top = useMemo(() => (partner ? ceilingOf(partner, world) : null), [partner, world])
  const choosing = picking || (!partner && !young)
  const power = (m: Move) => (m.power ? <>{ui.moves.power} <b>{m.power}</b></> : ui.moves.support)
  return (
    <>
      {young && !partner && (
        <section className="partner frame" aria-label={ui.moves.partner}>
          <DigiIcon name={young} />
          <div><h2>{young}</h2><p>{ui.evolve.tree.stage[stageOf(young)]}</p></div>
          <button type="button" className="swap" aria-expanded={picking} onClick={() => setPicking(!picking)}>{picking ? ui.moves.cancel : ui.moves.seeOther}</button>
          <p className="got">{ui.moves.knows(learned.size)}</p>
        </section>
      )}
      {partner && (
        <section className="partner frame" aria-label={ui.moves.partner}>
          <DigiIcon name={partner.id} />
          <div><h2>{partner.id}</h2><p>{ui.moves.level[partner.level]}, {ui.moves.type[partner.type]}</p></div>
          <button type="button" className="swap" aria-expanded={picking} onClick={() => setPicking(!picking)}>{picking ? ui.moves.cancel : ui.moves.change}</button>
          {(!move || picking) && <><Meter n={known.length} total={rows.length} />
          <p className="got">{ui.moves.learnedCount(known.length, rows.length)}</p></>}
        </section>
      )}
      <div className="book frame moves">
        <div className="pane">
          {young && partner && !move && !picking && <button type="button" className="link back" onClick={onHome}><ArrowLeft aria-hidden />{ui.evolve.tree.backTo(young)}</button>}
          {choosing ? (
            <>
              {!partner && !young && <p className="ask">{ui.moves.ask}</p>}
              <Picker current={partner?.id} onPick={(id) => { setPicking(false); onPartner(id) }} />
            </>
          ) : !partner ? <YoungMoves young={young!} learned={learned} listed={listed} onPartner={onPartner} onLearn={onLearn} /> : move && spots ? (
            <div className="move-page" key={move.id}>
              <button type="button" className="link back" onClick={() => onMove(null)}><ArrowLeft aria-hidden />{ui.moves.back}</button>
              <header><ElementIcon type={move.type} /><div><h2>{move.name}</h2><p>{ui.moves.element[move.type]}<span>{power(move)}</span><span>MP <b>{move.mp}</b></span></p></div></header>
              {learned.has(move.id)
                ? <p className="is-learned"><Check aria-hidden />{ui.moves.learned}<button type="button" className="link" onClick={() => onLearn(move.id)}><RotateCcw aria-hidden />{ui.unmark}</button></p>
                : <button type="button" className="cta ready" onClick={() => onLearn(move.id)}><Check aria-hidden />{ui.moves.learn}</button>}
              {spots.open.length > 0 ? (
                <>{teachersOf(move.id).every((f) => f.event) && <p className="aside rare"><TriangleAlert aria-hidden />{ui.moves.rare}</p>}<h2>{ui.moves.whereToFight}</h2><ul className="foes">{spots.open.map((f, i) => <FoeCard key={f.name + f.hp + f.off} foe={f} top={top!} easiest={i === 0 && spots.open.length > 1} onGo={onGo} />)}</ul></>
              ) : spots.closed.some((c) => c.why !== 'type') ? (
                <section className="shut-card"><h3><Lock aria-hidden />{ui.moves.noneOpen}</h3><Unlocks closed={spots.closed} world={world} onGo={onGo} /></section>
              ) : !spots.closed.length && <p className="aside">{ui.moves.noneLeft}</p>}
              {spots.open.length > 0 && spots.closed.some((c) => c.why !== 'type') && <p className="aside"><Lock aria-hidden />{ui.moves.moreClosed(new Set(spots.closed.filter((c) => c.why !== 'type').map((c) => c.tile)).size)}</p>}
              {[...new Set(spots.closed.filter((c) => c.why === 'type').map((c) => typeFor(c.tile)!))].map((t) => (
                <p className="aside" key={t}><Lock aria-hidden />{ui.moves.needsType(new Set(spots.closed.filter((c) => c.why === 'type' && typeFor(c.tile) === t).map((c) => c.tile)).size, ui.moves.type[t])}</p>
              ))}
            </div>
          ) : (
            <>
              {todo.length > 0 ? <h2 className="first">{ui.moves.toLearn}</h2> : <div className="finish"><Star aria-hidden /><strong>{ui.moves.allLearned}</strong></div>}
              <ul className="move-list">
                {todo.map(({ m, n }) => (
                  <li key={m.id}><button type="button" className={n ? '' : 'shut'} onClick={() => onMove(m.id)}>
                    <ElementIcon type={m.type} /><span className="txt"><strong>{m.name}</strong><small>{n ? ui.moves.places(n) : <><Lock aria-hidden />{ui.moves.notYet}</>}</small></span>
                    <span className="pow">{power(m)}</span><ChevronRight aria-hidden />
                  </button></li>
                ))}
              </ul>
              {known.length > 0 && (
                <details className="known"><summary>{ui.moves.learnedList}<b>{known.length}</b></summary>
                  <ul>{known.map(({ m }) => <li key={m.id}><Check aria-hidden />{m.name}<button type="button" className="link" aria-label={ui.moves.unlearn(m.name)} onClick={() => onLearn(m.id)}><RotateCcw aria-hidden />{ui.unmark}</button></li>)}</ul>
                </details>
              )}
            </>
          )}
        </div>
        <footer>{save}</footer>
      </div>
    </>
  )
}

/** No drawer: quem, nesta tela, ensina algo que o parceiro ainda não sabe. */
export function TileFoes({ foes, world, partner, move, learned, onMove }: { foes: Foe[]; world: World; partner: Partner; move: Move | null; learned: ReadonlySet<string>; onMove: (id: string) => void }) {
  const { ui } = useLang()
  const top = useMemo(() => ceilingOf(partner, world), [partner, world])
  const list = foes.map((f) => ({ f, teaches: f.moves.map((id) => MOVE_BY_ID.get(id)!).filter((m) => m.by.includes(partner.id) && !learned.has(m.id)) }))
    .filter((x) => x.teaches.length).sort((a, b) => Number(b.f.moves.includes(move?.id ?? '')) - Number(a.f.moves.includes(move?.id ?? '')))
  if (!list.length) return <p className="empty">{ui.moves.nobodyHere(partner.id)}</p>
  return (
    <section className="moves"><h3>{ui.moves.teachHere(partner.id)}</h3>
      <ul className="foes">{list.map(({ f, teaches }) => (
        <li className="foe" key={f.name + f.hp + f.off}>
          <header><DigiIcon name={f.name} /><div><h3>{f.name}</h3>{f.event && <small>{ui.moves.once}</small>}</div></header>
          <Stats foe={f} top={top} />
          <ul className="chips">{teaches.map((m) => <li key={m.id}><button type="button" aria-pressed={m.id === move?.id} onClick={() => onMove(m.id)}><ElementIcon type={m.type} />{m.name}</button></li>)}</ul>
        </li>
      ))}</ul>
    </section>
  )
}
