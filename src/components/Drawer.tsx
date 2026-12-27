import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Check, Clock, Gift, Lightbulb, Lock, MoveRight, RotateCcw, Star, Swords, TriangleAlert, UserRound, X } from 'lucide-react'
import { EDGES, REGION_BY_ID, TILE_BY_ID, TRAVEL, type Opens, type Tile } from '../data/world.ts'
import { OBJ_BY_ID, type Objective } from '../data/objectives.ts'
import { useLang } from '../i18n/useLang.ts'
import type { Access } from '../lib/access.ts'
import { requirements, type Status } from '../lib/progress.ts'
import { DigiIcon, FEATURES, ItemIcon, LOOT, ObjectiveIcon, screenUrl } from './Icons.tsx'
import { BY_TILE } from './MapView.tsx'

interface Props {
  tile: Tile
  done: ReadonlySet<string>
  pp: number
  statuses: Map<string, Status>
  access: Access
  visible: ReadonlySet<string>
  nextId: string | null
  onToggle: (id: string) => void
  onGo: (tile: string, what?: string) => void
  onClose: () => void
  /** modo Golpes: quem ensina algo nesta tela. Se houver alguém, os objetivos ficam recolhidos. */
  moves: { section: ReactNode; found: boolean } | null
}

function Card({ o, done, pp, access, status, isNext, onToggle, onGo }: { o: Objective; status: Status; isNext: boolean } & Pick<Props, 'done' | 'pp' | 'access' | 'onToggle' | 'onGo'>) {
  const { lang, ui } = useLang()
  const text = o[lang]
  const reqs = requirements(o, done, pp, access)
  const [open, setOpen] = useState(status !== 'done')
  const strongest = Math.max(1, ...(o.fights ?? []).map((x) => x.hp))
  return (
    <article className={`card ${status}`}>
      <header>
        <span className={`mark ${o.kind} ${status}`}><ObjectiveIcon o={o} /></span>
        <div>
          <h3>{text.name}</h3>
          <p className={`status ${status}`}>
            {status === 'done' ? <><Check aria-hidden />{ui.isMarked[o.kind]}</> : status === 'locked' ? <><Lock aria-hidden />{ui.locked}</> : isNext ? <><Star aria-hidden />{ui.nextStep}</> : <><Star aria-hidden />{ui.available}</>}
          </p>
          <p className="meta">{o.level ?? ui.kind[o.kind]}{o.optional && <span>{ui.optional}</span>}</p>
        </div>
        {o.pp ? <b className="pill">+{o.pp} PP</b> : null}
      </header>
      {status === 'done' && !open ? (
        <div className="done-row">
          <button type="button" className="link" onClick={() => setOpen(true)}>{ui.seeDetails}</button>
          <button type="button" className="link" onClick={() => onToggle(o.id)}><RotateCcw aria-hidden />{ui.unmark}</button>
        </div>
      ) : (
        <>
          <p className="goal">{text.goal}</p>
          {(reqs.length > 0 || text.time || text.partner) && (
            <ul className="reqs" aria-label={ui.requirements}>
              {reqs.map((r) => (
                <li key={r.label.pt} className={r.met ? 'met' : ''}>
                  {r.objective && !r.met
                    ? <button type="button" onClick={() => onGo(OBJ_BY_ID.get(r.objective!)!.tile, r.label[lang])}><Lock aria-hidden />{r.label[lang]}<ArrowRight aria-hidden /></button>
                    : <span>{r.met ? <Check aria-hidden /> : <Lock aria-hidden />}{r.label[lang]}</span>}
                </li>
              ))}
              {text.time && <li className="cond"><span><Clock aria-hidden />{text.time}</span></li>}
              {text.partner && <li className="cond"><span><UserRound aria-hidden />{ui.partner(text.partner)}</span></li>}
            </ul>
          )}
          <ol className="steps">{text.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          {o.trades && (
            <div className="trades">
              {o.trades.map((t) => (
                <table key={t.who.pt}><caption>{t.who[lang]}</caption><tbody>
                  {t.list.map(([a, b]) => <tr key={a}><td><ItemIcon name={a} />{a}</td><td><MoveRight aria-label={ui.tradeFor} /></td><td><ItemIcon name={b} />{b}</td></tr>)}
                </tbody></table>
              ))}
            </div>
          )}
          {o.fights && (
            <table className="fights">
              <thead><tr><th><Swords aria-hidden />{ui.fight}</th><th>HP</th><th>{ui.attack}</th></tr></thead>
              <tbody>{o.fights.map((x) => (
                <tr key={x.name.pt}><td>{x.name[lang]}</td><td><span className="bar" style={{ '--w': `${(x.hp / strongest) * 100}%` } as React.CSSProperties}>{x.hp}</span></td><td>{x.off}</td></tr>
              ))}</tbody>
            </table>
          )}
          {text.warn && <p className="note warn"><TriangleAlert aria-label={ui.warning} />{text.warn}</p>}
          {text.tip && <p className="note"><Lightbulb aria-label={ui.tip} />{text.tip}</p>}
          {text.reward && <p className="note reward"><Gift aria-label={ui.reward} />{text.reward}</p>}
          <button type="button" className={`cta ${status}`} onClick={() => { onToggle(o.id); setOpen(status === 'done') }}>
            {status === 'done' ? <><RotateCcw aria-hidden />{ui.unmark}</> : <><Check aria-hidden />{ui.mark[o.kind]}</>}
          </button>
        </>
      )}
    </article>
  )
}

/** Primeira tela depois de uma passagem fechada: o que falta e onde resolver. */
function Gate({ opens, pp, onGo }: { opens: Opens; pp: number; onGo: Props['onGo'] }) {
  const { lang, ui } = useLang()
  return (
    <section className="shut-card" aria-label={ui.gateClosed}>
      <h3><Lock aria-hidden />{ui.gateClosed}</h3>
      <ul>
        {opens.map((x) => {
          if (typeof x === 'number') return <li key={x}><p><b>{ui.ppOf(pp, x)}</b><span className="meter" aria-hidden><i style={{ width: `${Math.min(100, (pp / x) * 100)}%` }} /></span></p></li>
          const o = OBJ_BY_ID.get(x)!
          return <li key={x}><button type="button" onClick={() => onGo(o.tile, o[lang].name)}><span className={`mark ${o.kind}`}><ObjectiveIcon o={o} /></span><span>{o[lang].name}<small>{TILE_BY_ID.get(o.tile)!.name[lang]}</small></span><ArrowRight aria-hidden /></button></li>
        })}
      </ul>
    </section>
  )
}

export function Drawer({ tile, done, pp, access, visible, statuses, nextId, onToggle, onGo, onClose, moves }: Props) {
  const { lang, ui } = useLang()
  const name = tile.name[lang]
  const heading = useRef<HTMLHeadingElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const [big, setBig] = useState(false)
  useEffect(() => { scroller.current?.scrollTo(0, 0); setBig(false); heading.current?.focus({ preventScroll: true }) }, [tile.id])
  const objectives = BY_TILE.get(tile.id) ?? []
  const loot = LOOT[tile.id] ?? {}
  const hidden = (id: string) => !visible.has(id)
  const exits = [
    ...EDGES.filter((e) => e.a === tile.id || e.b === tile.id).map((e) => ({ to: e.a === tile.id ? e.b : e.a, how: e.gated })),
    ...TRAVEL.filter((e) => e.a === tile.id || e.b === tile.id).map((e) => ({ to: e.a === tile.id ? e.b : e.a, how: e.how })),
  ].filter((x) => !hidden(x.to))
  const opens = access.frontier.get(tile.id)
  // Quando a própria tela tem o objetivo que abre a passagem, o cartão dele já explica tudo.
  const gate = opens?.some((x) => typeof x === 'number' || OBJ_BY_ID.get(x)!.tile !== tile.id) ? opens : null
  const region = REGION_BY_ID.get(tile.region)!
  const cards = objectives.map((o) => <Card key={o.id} o={o} done={done} pp={pp} access={access} status={statuses.get(o.id)!} isNext={o.id === nextId} onToggle={onToggle} onGo={onGo} />)
  return (
    <aside className="drawer frame" aria-label={ui.details(name)}>
<button type="button" className="icon-btn close frame"onClick={onClose} aria-label={ui.closeDetails}><X aria-hidden /></button>
      <div className="scroll" ref={scroller}>
        <button type="button" className={`hero${big ? ' big' : ''}`} onClick={() => setBig(!big)} aria-expanded={big} aria-label={big ? ui.heroShrink : ui.heroGrow}>
          <img src={screenUrl(tile.img)} alt={ui.heroAlt(name)} />
        </button>
        <div className="title">
          <p className="where" style={{ '--c': region.color } as React.CSSProperties}>{region.name}</p>
          <h2 tabIndex={-1} ref={heading}>{name}</h2>
          {tile.features.length > 0 && <ul className="tags">{tile.features.map((x) => { const Icon = FEATURES[x]; return <li key={x} className={x}><Icon aria-hidden />{ui.features[x]}</li> })}</ul>}
          {tile.note && <p className="tile-note">{tile.note[lang]}</p>}
        </div>
        {gate && <Gate opens={gate} pp={pp} onGo={onGo} />}
        {moves?.section}
        {moves && moves.found && objectives.length > 0
          ? <details className="also" key={tile.id}><summary>{ui.objectives} <b>{objectives.length}</b></summary>{cards}</details>
          : cards}
        {!moves && objectives.length === 0 && !gate && <p className="empty">{ui.nothingHere}</p>}
        {loot.enemies && (
          <section><h3>{ui.wild}</h3><ul className="wild">
            {[...loot.enemies].sort((a, b) => b.count - a.count).map((g) => <li key={g.name}><DigiIcon name={g.name} /><span>{g.name}</span><b aria-label={ui.wildCount(g.count)}>×{g.count}</b></li>)}
          </ul></section>
        )}
        {loot.chests && (
          <section><h3>{ui.chests}</h3><ul className="checks">
            {loot.chests.map((c) => <li key={c.id}><label><input type="checkbox" checked={done.has(c.id)} onChange={() => onToggle(c.id)} /><ItemIcon name={c.item} icon={c.icon} />{c.item}</label></li>)}
          </ul></section>
        )}
        <section><h3>{ui.exits}</h3><ul className="exits">
          {exits.map((x) => <li key={x.to + (x.how?.pt ?? '')}><button type="button" onClick={() => onGo(x.to)}>
            <img src={screenUrl(TILE_BY_ID.get(x.to)!.img, true)} alt="" loading="lazy" /><span>{TILE_BY_ID.get(x.to)!.name[lang]}{x.how && <small>{x.how[lang]}</small>}</span><ArrowRight aria-hidden /></button></li>)}
        </ul></section>
        {loot.ground && (
          <details><summary>{ui.ground} <b>{loot.ground.length}</b></summary><ul className="rows">
            {loot.ground.map((g) => <li key={g.item}><ItemIcon name={g.item} icon={g.icon} />{g.item}<span>{g.chance}%</span></li>)}
          </ul></details>
        )}
      </div>
    </aside>
  )
}
