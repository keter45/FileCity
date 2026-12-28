import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowRight, Check, ChevronDown, Crosshair, Eye, ListChecks, MapPin, Network, Star, Undo2 } from 'lucide-react'
import { useLang } from '../i18n/useLang.ts'
import { bonusMet, checkOf, evolutionOf, evolutionsOf, freshFor, STAT_KEYS, type Evolution, type Field, type Raising } from '../lib/evolution.ts'
import { PARTNER_BY_ID, type Partner } from '../lib/moves.ts'
import type { Goal, Saved } from '../lib/store.ts'
import { COLORS, eggId, familyOf, isEvent, layoutOf, nextOf, prevOf, STAGES, stageOf, TREE_IDS, type Column, type Edge } from '../lib/tree.ts'
import { bound, Needs, Pips, Rich } from './EvolutionPanel.tsx'
import { topOf } from '../lib/young.ts'
import { DigiIcon, StatIcon } from './Icons.tsx'

/** As duas formas de ver o mesmo resultado. */
export function ViewSwitch({ view, onView }: { view: Saved['view']; onView: (v: Saved['view']) => void }) {
  const { views } = useLang().ui.evolve
  return (
    <div className="views frame" role="group" aria-label={views.label}>
      <button type="button" aria-pressed={view === 'list'} onClick={() => onView('list')}><ListChecks aria-hidden />{views.list}</button>
      <button type="button" aria-pressed={view === 'tree'} onClick={() => onView('tree')}><Network aria-hidden />{views.tree}</button>
    </div>
  )
}

/** Os requisitos de duas etapas seguidas, lado a lado. O que já foi cumprido fica verde, com um sinal. */
function Compare({ via, end, me, partner }: { via: Evolution; end: Evolution; me: Raising | null; partner: Partner | null }) {
  const { ui } = useLang()
  const e = ui.evolve
  // Sem parceiro na conta, nada aparece como cumprido.
  const now = me && partner ? { bonus: bonusMet(via, me, partner), then: bonusMet(end, me, partner), states: checkOf(via, me, partner).states } : null
  interface Cell { value: ReactNode; ok?: boolean }
  interface Line { key: Field | 'partner'; name: string; a: Cell | null; b: Cell | null }
  const line = (key: Line['key'], name: string, a: Cell | null, b: Cell | null): Line[] => (a || b ? [{ key, name, a, b }] : [])
  const cell = (value: ReactNode, ok?: boolean): Cell | null => (value === undefined ? null : { value, ok })
  // Status, golpes, disciplina e felicidade seguem para a etapa seguinte. Peso, falhas e vitórias não valem para ela ainda.
  const groups: [string, Line[]][] = [
    [e.stats, STAT_KEYS.flatMap((k) => line(k, e.stat[k], cell(via.stats[k], !!me && (me[k] ?? 0) >= (via.stats[k] ?? 0)), cell(end.stats[k], !!me && (me[k] ?? 0) >= (end.stats[k] ?? 0))))],
    [e.care, [
      ...line('weight', e.weight, cell(`${via.weight.join('–')} g`, now?.states.weight === 'ok'), cell(`${end.weight.join('–')} g`)),
      ...line('care', e.mistakes, cell(bound(via.care), now?.states.care === 'ok'), cell(bound(end.care))),
    ]],
    [e.bonus, [
      ...line('techs', e.techs, cell(via.bonus.techs, now?.bonus.techs), cell(end.bonus.techs, now?.then.techs)),
      ...line('battles', e.battles, cell(via.bonus.battles && bound(via.bonus.battles), now?.bonus.battles), cell(end.bonus.battles && bound(end.bonus.battles))),
      ...line('disc', e.disc, cell(via.bonus.disc, now?.bonus.disc), cell(end.bonus.disc, now?.then.disc)),
      ...line('happy', e.happy, cell(via.bonus.happy, now?.bonus.happy), cell(end.bonus.happy, now?.then.happy)),
      ...(via.bonus.partner && now?.bonus.partner ? line('partner', e.comesFrom(via.bonus.partner), cell(<Check aria-label={e.state.ok} />, true), null) : []),
      ...(end.bonus.partner === via.id ? line('partner', e.comesFrom(via.id), null, cell(<Check aria-label={e.state.ok} />)) : []),
    ]],
  ]
  const show = (c: Cell | null) => <td className={c?.ok ? 'met' : c ? undefined : 'free'}>{c ? <>{c.value}{c.ok && typeof c.value !== 'object' && <Check aria-label={e.state.ok} />}</> : <><span aria-hidden>–</span><span className="sr">{e.tree.free}</span></>}</td>
  return (
    <div className="compare">{groups.map(([title, lines]) => (
      <table key={title}>
        <thead><tr><th scope="col">{title}</th>{[via, end].map((x, i) => <Fragment key={x.id}>{i > 0 && <td />}<th scope="col"><DigiIcon name={x.id} /><span className="sr">{x.id}</span></th></Fragment>)}</tr></thead>
        <tbody>{lines.map((l) => (
          <tr key={l.key + l.name}><th scope="row"><span>{l.key === 'partner' ? <DigiIcon name={(via.bonus.partner ?? end.bonus.partner)!} /> : <StatIcon name={l.key} />}{l.name}</span></th>{show(l.a)}<td className="to"><ArrowRight aria-hidden /></td>{show(l.b)}</tr>
        ))}</tbody>
      </table>
    ))}</div>
  )
}

export function EvolutionTree({ partner, young, raising, goal, onGoal, listed, onListed }: { partner: Partner | null; young: string | null; raising: Raising | null; goal: Goal | null; onGoal: (g: Goal | undefined) => void; listed: boolean; onListed: (open: boolean) => void }) {
  const { ui } = useLang()
  const e = ui.evolve
  const t = e.tree
  const mine = young ?? partner?.id
  const home = mine ?? 'Agumon'
  const [id, setId] = useState(home)
  const [hot, setHot] = useState<string | null>(null)
  // A linha escolhida: o destino e, se ele estiver dois estágios à frente, por quem passar.
  const [line, setLine] = useState<{ end: string; via: string | null } | null>(() => (goal && !goal.secret ? { end: goal.then ?? goal.id, via: goal.then ? goal.id : null } : null))
  // Com alvo secreto, mostrar os nomes vale só para esta visita.
  const [peek, setPeek] = useState(false)
  const secret = !!goal?.secret
  const shown = secret ? peek : listed
  const box = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState(900)
  useEffect(() => {
    const o = new ResizeObserver(([x]) => setRoom(Math.floor(x.contentRect.width)))
    o.observe(box.current!)
    return () => o.disconnect()
  }, [])
  const map = useMemo(() => layoutOf(id, room), [id, room])
  const checks = useMemo(() => new Map(partner && raising ? evolutionsOf(partner).map((x) => [x.id, checkOf(x, raising, partner)]) : []), [partner, raising])

  const nameOf = (x: string) => { const f = familyOf(x); return f && eggId(f.egg) === x ? t.egg[f.egg] : x }
  const go = (x: string) => { setId(x); setHot(null); setLine(null) }
  const steps = nextOf(id)
  const viasOf = (end: string) => prevOf(end).filter((x) => steps.includes(x))
  const about = useRef<HTMLElement>(null)
  /** Clicar escolhe a linha. O Digimon do centro só muda pelo botão "Ver árvore" ou pela lista. */
  const pick = (x: string, col: Column) => {
    setHot(null)
    if (col === 'focus') return setLine(null)
    const now = line?.via ?? line?.end
    if (col === 'after') {
      // Clicar de novo no destino volta uma etapa.
      if (line?.end === x) return setLine({ end: line.via!, via: null })
      const vias = viasOf(x)
      const best = [...vias].sort((a, b) => (checks.get(b)?.score ?? 0) - (checks.get(a)?.score ?? 0))[0]
      setLine({ end: x, via: now && vias.includes(now) ? now : best })
    } else if (col === 'next' && line?.via && line.via !== x && viasOf(line.end).includes(x)) setLine({ end: line.end, via: x })
    else setLine(line?.end === x ? null : { end: x, via: null })
  }
  // O resultado fica embaixo da árvore: aparece sozinho se estiver fora da tela.
  const shownLine = useRef(line)
  useEffect(() => {
    if (shownLine.current === line) return
    shownLine.current = line
    if (line) about.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [line])
  // Se não couber tudo, começa no Digimon do centro e em quem vem depois. Os anteriores ficam à esquerda.
  useLayoutEffect(() => {
    const me = map.nodes.find((n) => n.col === 'focus')!
    if (box.current) box.current.scrollLeft = nextOf(id).length ? me.x - 24 : 0
  }, [map, id])
  const tracked = goal && !goal.secret ? [goal.id, goal.then] : []
  const hidden = (n: { id: string; col: Column }) => !shown && (n.col === 'next' || n.col === 'after') && n.id !== mine && !(id === partner?.id && tracked.includes(n.id))
  const title = (col: Column) => {
    if (col === 'prev') return t.from
    const who = col === 'focus' ? id : col === 'next' ? steps[0] : steps.flatMap(nextOf)[0]
    return t.stage[stageOf(who)]
  }
  /** Com um cartão em foco, só o caminho que passa por ele fica aceso. */
  const inLine = (x: Edge) => !line || (line.via ? (x.from === id && x.to === line.via) || (x.from === line.via && x.to === line.end) : x.to === line.end || x.from === line.end)
  const lit = (x: Edge) => (!hot ? inLine(x) : hot === id || x.from === hot || x.to === hot || (x.col === 'next' && map.edges.some((y) => y.col === 'after' && y.to === hot && y.from === x.to)))
  const other = (x: Edge) => !hot && !!line?.via && ((x.col === 'after' && x.to === line.end) || (x.col === 'next' && viasOf(line.end).includes(x.to)))
  const tint = (x: Edge) => ({ '--c': x.color < 0 ? '#ff9a3d' : COLORS[x.color] }) as CSSProperties

  const blank = partner ?? PARTNER_BY_ID.get('Agumon')!
  const at = line?.end ?? id
  const first = line?.via ?? at
  const check = id === partner?.id ? checks.get(first) : undefined
  const [viaEvo, endEvo] = [line?.via ? evolutionOf(line.via) : undefined, evolutionOf(at)]
  const vias = line?.via ? viasOf(line.end) : []
  const route = line && map.nodes.find((n) => n.id === line.end)?.col !== 'prev' ? [id, ...(line.via ? [line.via] : []), line.end] : [at]
  const goalNow: Goal = { id: first, secret: false, ...(line?.via && { then: line.end }) }
  const on = tracked[0] === goalNow.id && tracked[1] === goalNow.then
  const canTrack = check && !secret && (checks.size > 1 || !!line?.via)
  /** Como se chega a um Digimon só: critérios, evento ou ovo. */
  const howTo = (x: string) => {
    const evo = evolutionOf(x), family = familyOf(x), own = id === partner?.id ? checks.get(x) : undefined
    if (isEvent(x)) return <p><Star aria-hidden /><span><Rich>{t.event[x]}</Rich></span></p>
    if (evo) return <Needs check={own ?? checkOf(evo, freshFor(prevOf(x)[0]), blank)} me={raising ?? freshFor(blank.id)} partner={blank} plain={!own} />
    if (!family) return null
    const egg = t.egg[family.egg]
    const top = topOf(x)
    return <><p><DigiIcon name={eggId(family.egg)} /><span><Rich>{stageOf(x) === 'egg' ? t.choose : stageOf(x) === 'rookie' ? t.splits(egg, ...family.rookies) : t.grows(egg)}</Rich></span></p>
      {top && <p><StatIcon name={top[0]} /><span><Rich>{t.top(top.map((k) => e.stat[k]))}</Rich></span></p>}</>
  }
  return (
    <>
      <section className="tree frame" aria-label={t.region(nameOf(id))}>
        <header>
          <label className="jump"><span>{t.jump}</span>
            <select value={id} onChange={(ev) => go(ev.target.value)}>
              {STAGES.map((s) => <optgroup key={s} label={t.stage[s]}>{TREE_IDS.filter((x) => stageOf(x) === s).map((x) => <option key={x} value={x}>{nameOf(x)}</option>)}</optgroup>)}
            </select><ChevronDown aria-hidden />
          </label>
          {id !== home && <button type="button" onClick={() => go(home)}><Undo2 aria-hidden />{t.backTo(home)}</button>}
          {!shown && steps.length > 0 && <button type="button" className="show" onClick={() => (secret ? setPeek(true) : onListed(true))}><Eye aria-hidden />{t.show}{secret && <small>{e.spoilerNote}</small>}</button>}
        </header>
        <div className="tree-scroll" ref={box}>
          <div className="tree-map" style={{ width: map.width, height: map.height }} onPointerLeave={() => setHot(null)}>
            {map.wells.map((w) => <div key={w.col} className={`well ${w.col}`} style={{ left: w.x, width: w.w }}><h3>{title(w.col)}</h3></div>)}
            <svg width={map.width} height={map.height} aria-hidden>
              {[false, true].map((on) => map.edges.filter((x) => lit(x) === on).map((x) => (
                <g key={x.from + x.to} className={`${x.col}${on ? '' : other(x) ? ' other' : ' dim'}${isEvent(x.to) ? ' event' : ''}`} style={tint(x)}><path className="bed" d={x.d} /><path className="top" d={x.d} /></g>
              )))}
            </svg>
            {map.nodes.map((n) => {
              const secretly = hidden(n)
              const chosen = n.id === line?.end || n.id === line?.via
              const c = id === partner?.id && n.col === 'next' && !secretly ? checks.get(n.id) : undefined
              return (
                <button type="button" key={n.id} className={`node ${n.col}${secretly ? ' unknown' : ''}${chosen ? ' chosen' : ''}`} disabled={secretly} aria-pressed={n.col === 'focus' ? undefined : chosen}
                  style={{ left: n.x, top: n.y, width: n.w, height: n.h }} aria-current={n.col === 'focus' || undefined}
                  onClick={() => pick(n.id, n.col)} onPointerEnter={() => setHot(n.id)} onFocus={(ev) => { if (ev.target.matches(':focus-visible')) setHot(n.id) }} onBlur={() => setHot(null)}>
                  {secretly ? <><span aria-hidden>?</span><span className="sr">{t.hidden}</span></> : <><DigiIcon name={n.id} /><span>{nameOf(n.id)}</span></>}
                  {c && <Pips score={c.score} />}
                  {n.id === mine && <MapPin className="badge you" aria-label={t.yours} />}
                  {id === partner?.id && tracked.includes(n.id) ? <Crosshair className="badge aim" aria-label={e.tracking} /> : !secretly && isEvent(n.id) && <Star className="badge" aria-hidden />}
                </button>
              )
            })}
          </div>
        </div>
      </section>
      <section className="tree-about frame" aria-live="polite" ref={about}>
        <header>
          <ol className="line">{route.map((x, i) => {
            const who = PARTNER_BY_ID.get(x)
            const score = id === partner?.id && i === 1 ? checks.get(x)?.score : undefined
            return <li key={x} className={i === route.length - 1 ? 'end' : ''}>{i > 0 && <ArrowRight aria-hidden />}<DigiIcon name={x} />
              <div><h2>{nameOf(x)}</h2><p>{t.stage[stageOf(x)]}{route.length === 1 && who && `, ${ui.moves.type[who.type]}`}</p>{score !== undefined && <Pips score={score} />}</div></li>
          })}</ol>
        </header>
        {line && <div className="line-bar">
          {vias.length > 1 && <div className="vias" role="group" aria-label={t.via}><span aria-hidden>{t.via}</span>{vias.map((x) => <button type="button" key={x} aria-pressed={x === line?.via} onClick={() => setLine({ end: line!.end, via: x })}><DigiIcon name={x} />{x}</button>)}</div>}
          <div className="line-acts">
            {canTrack && <button type="button" className={`track${on ? ' on' : ''}`} aria-pressed={on} onClick={() => onGoal(on ? undefined : goalNow)}><Crosshair aria-hidden />{line.via ? (on ? t.following : t.follow) : on ? e.tracking : e.track}</button>}
            <button type="button" className="track" onClick={() => go(line.end)}><Network aria-hidden />{t.center(nameOf(line.end))}</button>
          </div>
        </div>}
        {viaEvo && endEvo && !isEvent(at) ? <>
          <Compare via={viaEvo} end={endEvo} me={id === partner?.id ? raising : null} partner={partner} />
          <p className="fine">{t.enoughEach} <Rich>{t.resets(line!.via!)}</Rich></p>
        </> : (line?.via ? [line.via, at] : [at]).map((x) => (
          <div className="how-to" key={x}><h3>{line?.via ? nameOf(x) : t.how}{evolutionOf(x) && !isEvent(x) && <small>{t.enough}</small>}</h3>{howTo(x)}</div>
        ))}
        {!line && steps.length > 0 && shown && <p className="fine">{t.pick}</p>}
      </section>
    </>
  )
}
