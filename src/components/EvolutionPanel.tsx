import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Check, CircleQuestionMark, Clock, Crosshair, Dices, Eye, Lock, MapPin, Minus, MoonStar, Plus, RotateCcw, ShieldCheck, Toilet, TriangleAlert, Utensils, X, type LucideIcon } from 'lucide-react'
import { useLang } from '../i18n/useLang.ts'
import type { Ui } from '../i18n/ui.ts'
import { bonusMet, CRITERIA, drawGoal, EVOLVERS, evolutionsOf, fallbackOf, fieldsOf, inBand, readingOf, STAT_KEYS, zoneOf, type Check as Checked, type Criterion, type Field, type Limit, type Raising, type Reading, type State, type Zone } from '../lib/evolution.ts'
import type { Partner } from '../lib/moves.ts'
import type { Goal } from '../lib/store.ts'
import { stageOf } from '../lib/tree.ts'
import { dueOf } from '../lib/young.ts'
import { DigiIcon, StatIcon } from './Icons.tsx'
import { Picker } from './MovesPanel.tsx'

/** Na ordem de `mistakesList`: fome, banheiro, sono. */
const MISTAKES: LucideIcon[] = [Utensils, Toilet, MoonStar]
const MARKS: Record<State, LucideIcon> = { ok: Check, missing: Minus, over: X }
const LIMITS: Partial<Record<Field, [number, number]>> = { weight: [1, 99], care: [0, 99], battles: [0, 999], techs: [0, 58], disc: [0, 100], happy: [-100, 100], hp: [0, 9999], mp: [0, 9999] }
export const bound = (l: Limit) => (l.max !== undefined ? `≤ ${l.max}` : `≥ ${l.min}`)
const span = (from: number, to: number | null, open: (n: number) => string) => (to === null ? open(from) : from === to ? `${from}` : `${from}–${to}`)

/** Texto com **palavras-chave** em negrito. */
export const Rich = ({ children }: { children: string }) => children.split('**').map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t))

/** Nome do campo com uma explicação. Abre com o mouse, com o foco do teclado ou com toque. Fecha com Esc ou ao sair. */
function Hint({ label, children }: { label: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const hovering = useRef(false)
  useEffect(() => {
    if (!open) return
    const outside = (ev: Event) => { if (!box.current?.contains(ev.target as Node)) setOpen(false) }
    const esc = (ev: KeyboardEvent) => { if (ev.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', esc)
    }
  }, [open])
  const hover = (on: boolean) => (ev: React.PointerEvent) => { if (ev.pointerType === 'mouse') { hovering.current = on; setOpen(on) } }
  return (
    <div className="hint" ref={box} onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
      <button type="button" className="name" aria-expanded={open} aria-describedby={open ? 'hint-tip' : undefined} onFocus={(ev) => { if (ev.target.matches(':focus-visible')) setOpen(true) }} onClick={() => setOpen(hovering.current || !open)}>{label}<CircleQuestionMark className="ask-mark" aria-hidden /></button>
      {open && <div className="tip" id="hint-tip" role="tooltip">{children}</div>}
    </div>
  )
}

/* ---------------------------------------------------------------- campos */
interface FieldProps { field: Field; label: string; short?: string; value: number | null; onChange: (n: number | null) => void; step?: boolean; slide?: boolean; unit?: string; hint?: ReactNode }
function NumberField({ field, label, short, value, onChange, step, slide, unit, hint }: FieldProps) {
  const { ui } = useLang()
  const [min, max] = LIMITS[field] ?? [0, 999]
  const fit = (n: number) => Math.min(max, Math.max(min, Math.round(n)))
  const input = <input type="number" inputMode={min < 0 ? undefined : 'numeric'} min={min} max={max} value={value ?? ''} placeholder={'0'} aria-label={short && short !== label ? label : undefined}
    onFocus={(e) => e.target.select()} onChange={(e) => onChange(e.target.value === '' ? null : fit(Number(e.target.value)))} />
  if (step) return (
    <div className="field step" role="group" aria-label={label}>
      {hint ? <Hint label={<><StatIcon name={field} /><span>{label}</span></>}>{hint}</Hint> : <span className="name"><StatIcon name={field} />{label}</span>}
      <div>
        <button type="button" onClick={() => onChange(fit((value ?? 0) - 1))} disabled={(value ?? 0) <= min} aria-label={ui.evolve.less(label)}><Minus aria-hidden /></button>
        <label>{input}{unit && <i>{unit}</i>}<span className="sr">{label}</span></label>
        <button type="button" onClick={() => onChange(fit((value ?? 0) + 1))} disabled={(value ?? 0) >= max} aria-label={ui.evolve.more(label)}><Plus aria-hidden /></button>
      </div>
    </div>
  )
  return (
    <div className={`field${slide ? ' slide' : ''}`}>
      <label><span className="name"><StatIcon name={field} />{short ?? label}</span>{input}</label>
      {slide && <input type="range" min={min} max={max} step={5} value={value ?? 0} onChange={(e) => onChange(Number(e.target.value))} aria-label={label} style={{ '--p': `${(((value ?? 0) - min) / (max - min)) * 100}%` } as React.CSSProperties} />}
    </div>
  )
}

/** Horas desde a última evolução, até o prazo final. A marca é quando já pode evoluir. */
function LifeBar({ clock, from, until }: { clock: number; from: number; until: number }) {
  const { ui } = useLang()
  return <p className={`life${clock >= from ? ' ready' : ''}`}><span aria-hidden style={{ '--p': `${Math.min(100, (clock / until) * 100)}%`, '--at': `${(from / until) * 100}%` } as React.CSSProperties} /><b>{ui.evolve.hours(clock)}</b><span className="sr"> {ui.evolve.clock}</span></p>
}

export function RaisingPanel({ partner, young, clock, raising, onPartner, onChange, onClear, save, doubled }: { save: ReactNode; /** o número inclui golpe que conta em dobro */ doubled: boolean; partner: Partner | null; young: string | null; clock?: number; raising: Raising | null; onPartner: (id: string) => void; onChange: (p: Partial<Raising>) => void; onClear: () => void }) {
  const { ui } = useLang()
  const e = ui.evolve
  const [picking, setPicking] = useState(false)
  const used = useMemo(() => (partner && raising ? fieldsOf(partner) : null), [partner, raising])
  const set = (k: Field) => (n: number | null) => onChange({ [k]: n })
  const choosing = picking || !raising || (!young && (!partner || !used))
  const due = young ? { from: dueOf(young), until: dueOf(young) } : partner && raising ? fallbackOf(partner) : null
  const stats = STAT_KEYS.filter((k) => young || used?.has(k))
  return (
    <>
      {(partner || young) && (
        <section className="partner frame" aria-label={ui.moves.partner}>
          <DigiIcon name={young ?? partner!.id} />
          <div><h2>{young ?? partner!.id}</h2><p>{young ? e.tree.stage[stageOf(young)] : `${ui.moves.level[partner!.level]}, ${ui.moves.type[partner!.type]}`}</p></div>
          {raising && <button type="button" className="swap" aria-expanded={picking} onClick={() => setPicking(!picking)}>{picking ? ui.moves.cancel : ui.moves.change}</button>}
          {due && !choosing && <p className="due"><Clock aria-hidden />{due.from === due.until ? e.young.due(due.from) : e.when(due.from, due.until)}</p>}
          {due && !choosing && clock !== undefined && <LifeBar clock={clock} {...due} />}
        </section>
      )}
      <div className="book frame raising" key={young ?? partner?.id}>
        <div className="pane">
          {choosing ? (
            <>
              <p className="ask">{partner && !raising ? e.noFurther(partner.id) : partner ? null : ui.moves.ask}</p>
              <Picker current={partner?.id} from={EVOLVERS} onPick={(id) => { setPicking(false); onPartner(id) }} />
            </>
          ) : (
            <>
              <fieldset>
                <legend className="sr">{e.care}</legend>
                <NumberField field="weight" label={e.weight} value={raising.weight} onChange={set('weight')} step unit="g" />
                {!young && <NumberField field="care" label={e.mistakes} value={raising.care} onChange={set('care')} step hint={<>
                  <p><Rich>{e.whatCounts}</Rich></p>
                  <ul>{e.mistakesList.map((x, i) => { const Icon = MISTAKES[i]; return <li key={x}><Icon aria-hidden />{x}</li> })}</ul></>} />}
              </fieldset>
              <fieldset>
                <legend>{e.stats}</legend>
                <div className="grid">{stats.map((k) => <NumberField key={k} field={k} label={e.stat[k]} short={e.statShort[k]} value={raising[k]} onChange={set(k)} />)}</div>
              </fieldset>
              {young && <fieldset>
                <legend>{e.bonus}</legend>
                <NumberField field="techs" label={e.techs} value={raising.techs} onChange={set('techs')} step />
                <p className="fine">{doubled ? e.doubled : e.young.techs}</p>
              </fieldset>}
              {!young && used && <fieldset>
                <legend>{e.bonus}<small>{e.bonusHint}</small></legend>
                {used.has('techs') && <NumberField field="techs" label={e.techs} value={raising.techs} onChange={set('techs')} step />}
                {used.has('techs') && doubled && <p className="fine">{e.doubled}</p>}
                {used.has('battles') && <NumberField field="battles" label={e.battles} value={raising.battles} onChange={set('battles')} step />}
                {used.has('disc') && <NumberField field="disc" label={e.disc} value={raising.disc} onChange={set('disc')} slide />}
                {used.has('happy') && <NumberField field="happy" label={e.happy} value={raising.happy} onChange={set('happy')} slide />}
                {used.has('battles') && <p className="fine"><Rich>{e.battlesNote}</Rich></p>}
              </fieldset>}
            </>
          )}
        </div>
        <footer>{save}{!choosing && <button type="button" className="link" onClick={onClear}><RotateCcw aria-hidden />{e.clear}</button>}</footer>
      </div>
    </>
  )
}

/* ---------------------------------------------------------------- resultado */
/** Quantos dos 4 critérios já valem. A partir de 3 fica verde. */
export function Pips({ score }: { score: number }) {
  const { ui } = useLang()
  return <span className={`pips${score >= 3 ? ' enough' : ''}`} role="img" aria-label={ui.evolve.met(score)}>{CRITERIA.map((c, i) => <i key={c} className={i < score ? 'on' : ''} />)}</span>
}

/** `plain`: só os números, sem dizer o que já foi cumprido. Para quem não é evolução do parceiro atual. */
export function Needs({ check, me, partner, plain }: { check: Checked; me: Raising; partner: Partner; plain?: boolean }) {
  const { ui } = useLang()
  const e = ui.evolve
  const { evo, states } = check
  const met = bonusMet(evo, me, partner)
  const b = evo.bonus
  const item = (key: Field | 'partner', ok: boolean, body: ReactNode) => <li key={key} className={ok && !plain ? 'met' : ''}>{key === 'partner' ? <DigiIcon name={evo.bonus.partner!} /> : <StatIcon name={key} />}<span>{body}</span></li>
  const rows: Record<Criterion, ReactNode> = {
    stats: STAT_KEYS.filter((k) => evo.stats[k]).map((k) => item(k, (me[k] ?? 0) >= evo.stats[k]!, <><abbr title={e.stat[k]}>{e.statShort[k]}</abbr> {evo.stats[k]}</>)),
    weight: item('weight', states.weight === 'ok', `${evo.weight[0]}–${evo.weight[1]} g`),
    care: item('care', states.care === 'ok', bound(evo.care)),
    bonus: <>
      {/* Só interessa se for o Digimon escolhido: para os outros, este bônus é impossível. Sem parceiro na conta, aparece sempre. */}
      {b.partner && (met.partner || plain) && item('partner', true, e.comesFrom(b.partner))}
      {b.techs !== undefined && item('techs', met.techs, e.moves(b.techs))}
      {b.battles && item('battles', met.battles, e.wins(bound(b.battles)))}
      {b.disc !== undefined && item('disc', met.disc, `${e.disc} ${b.disc}`)}
      {b.happy !== undefined && item('happy', met.happy, `${e.happy} ${b.happy}`)}
    </>,
  }
  const names: Record<Criterion, string> = { stats: e.stats, weight: e.weight, care: e.mistakes, bonus: e.bonus }
  return (
    <dl className="needs">{CRITERIA.map((c) => {
      const Mark = MARKS[states[c]]
      return (
        <div key={c} className={plain ? `n-${c}` : `n-${c} ${states[c]}`}>
          <dt>{names[c]}{!plain && <Mark className="state" aria-label={e.state[states[c]]} />}</dt>
          <dd><ul>{rows[c]}</ul></dd>
        </div>
      )
    })}</dl>
  )
}

function Row({ check, me, partner, wins, tracked, onTrack }: { check: Checked; me: Raising; partner: Partner; wins?: boolean; tracked: boolean; onTrack?: () => void }) {
  const { ui } = useLang()
  const { id } = check.evo
  return (
    <li className={`evo${check.enabled ? ' on' : check.over ? ' past' : ''}${wins ? ' wins' : ''}${tracked ? ' tracked' : ''}`}>
      <DigiIcon name={check.evo.id} />
      <h4>{id}</h4>
      {onTrack && <button type="button" className="track" onClick={onTrack}><Crosshair aria-hidden />{tracked ? ui.evolve.tracking : ui.evolve.track}<span className="sr"> {tracked ? ui.evolve.untrack(id) : id}</span></button>}
      <Pips score={check.score} />
      <Needs check={check} me={me} partner={partner} />
    </li>
  )
}

interface Verdict { kind: 'good' | 'warn' | 'bad'; icon: string | null; title: string; text: string }
/** Com a lista fechada ou o alvo secreto, nada aqui diz o nome de quem está vindo. */
function verdictOf(ui: Ui, partner: Partner, reading: Reading, goal: Goal | null, listed: boolean): Verdict {
  const e = ui.evolve
  const { open, possible, over, winner, nearest } = reading
  const aim = goal && [...open, ...possible, ...over].find((c) => c.evo.id === goal.id)
  const secret = !!aim && goal.secret
  const hidden = secret || !listed
  const left = 3 - (aim ?? nearest).score
  const missing = secret ? e.nearestSecret(left) : aim || listed ? e.nearest((aim ?? nearest).evo.id, left) : e.nearestHidden(left)
  if (!winner) { const { id } = fallbackOf(partner); return { kind: 'bad', icon: id, title: e.forNow(id), text: missing } }
  if (aim && winner !== aim.evo) return { kind: 'warn', icon: hidden ? null : winner.id, title: hidden ? e.otherWins : e.willBe(winner.id), text: aim.enabled ? e.outranked : missing }
  const rivals = open.filter((c) => c.evo !== winner).map((c) => c.evo.id)
  const { from, until } = fallbackOf(partner)
  return { kind: 'good', icon: secret || (hidden && !aim) ? null : winner.id, title: aim ? e.onTarget : hidden ? e.willEvolve : e.willBe(winner.id), text: rivals.length && !hidden ? e.alsoOpen(rivals.join(', ')) : e.when(from, until) }
}

/** Resumo fixo no celular, onde os campos e o resultado não cabem juntos. */
export function VerdictLine({ partner, raising, raised, goal, listed }: { partner: Partner; raising: Raising; raised: ReadonlySet<string>; goal: Goal | null; listed: boolean }) {
  const { ui } = useLang()
  const v = verdictOf(ui, partner, readingOf(partner, raising, raised), goal, listed)
  return <>{v.icon ? <DigiIcon name={v.icon} /> : <span className="mystery">?</span>}<span>{v.title}</span></>
}

function Weights({ list }: { list: Zone['weights'] }) {
  const { ui } = useLang()
  return list.map(([a, b], i) => <Fragment key={a}>{i > 0 && <small>{ui.evolve.or}</small>}{a}–{b} g</Fragment>)
}
function BadCare({ list }: { list: Zone['badCare'] }) {
  const { ui } = useLang()
  return list.map((b, i) => <Fragment key={b.from}>{i > 0 && <small>{ui.evolve.or}</small>}{ui.evolve.mistakeCount(span(b.from, b.to, ui.evolve.over))}</Fragment>)
}

/** Antes de escolher o parceiro: os limites de cada Rookie, lado a lado. */
export function LimitsOverview({ onPick }: { onPick: (id: string) => void }) {
  const { ui } = useLang()
  const e = ui.evolve
  return (
    <section className="overview frame" aria-labelledby="overview-title">
      <h2 id="overview-title">{e.overview}</h2><p>{e.overviewText}</p>
      <ul>{EVOLVERS.filter((p) => p.level === 'rookie').map((p) => {
        const zone = zoneOf(p)
        return (
          <li key={p.id}><button type="button" onClick={() => onPick(p.id)}>
            <DigiIcon name={p.id} /><h3>{p.id}</h3>
            <p><StatIcon name="weight" /><span className="sr">{e.weight}</span><b><Weights list={zone.weights} /></b></p>
            {zone.badCare.length > 0 && <p className="bad"><StatIcon name="care" /><span>{e.avoidShort} <BadCare list={zone.badCare} /></span></p>}
          </button></li>
        )
      })}</ul>
    </section>
  )
}

function SafeZone({ partner, me, secret, tracked }: { partner: Partner; me: Raising; secret: boolean; tracked: string | null }) {
  const { ui } = useLang()
  const e = ui.evolve
  const zone = useMemo(() => zoneOf(partner), [partner])
  const bad = fallbackOf(partner).id
  const weight = me.weight ?? 0, care = me.care ?? 0
  const weightOk = zone.weights.some(([a, b]) => weight >= a && weight <= b)
  const careOk = !zone.badCare.some((b) => care >= b.from && (b.to === null || care <= b.to))
  // Peso exatamente no limite serve às duas faixas. Mostra a que tem mais opções.
  const row = zone.rows.findIndex((r) => care >= r.from && (r.to === null || care <= r.to))
  const useful = (i: number) => zone.rows[row].cells[i].length * 10 + Number(zone.rows.some((r) => r.cells[i].length))
  const here = zone.bands.map((_, i) => i).filter((i) => inBand(zone.bands[i], weight)).sort((a, b) => useful(b) - useful(a))[0]
  const head = (b: { from: number; to: number | null }) => (b.to === null ? `> ${b.from}` : b.from === 0 && !zone.weights.some(([a]) => a === 0) ? `< ${b.to}` : `${b.from}–${b.to}`)
  return (
    <section className="zone frame" aria-labelledby="zone-title">
      <h3 id="zone-title"><ShieldCheck aria-hidden />{e.zone}</h3>
      <ul className="limits">
        <li className={weightOk ? 'ok' : 'bad'}><StatIcon name="weight" /><span>{e.keepWeight}</span><b><Weights list={zone.weights} /></b>{weightOk ? <Check className="state" aria-label={e.state.ok} /> : <TriangleAlert className="state" aria-label={e.risky(bad)} />}</li>
        <li className={careOk ? 'ok' : 'bad'}><StatIcon name="care" />{zone.badCare.length
          ? <><span>{e.avoid}</span><b><BadCare list={zone.badCare} /></b></>
          : <><span>{e.mistakes}</span><b>{e.anyMistakes}</b></>}{careOk ? <Check className="state" aria-label={e.state.ok} /> : <TriangleAlert className="state" aria-label={e.risky(bad)} />}</li>
      </ul>
      <p className="fine">{e.zoneText}</p>
      <div className="grid-scroll">
        <table>
          <thead><tr><th scope="col"><StatIcon name="care" /><span className="sr">{e.mistakes}</span></th>{zone.bands.map((b) => <th key={b.from} scope="col">{head(b)}<small> g</small></th>)}</tr></thead>
          <tbody>{zone.rows.map((r, y) => (
            <tr key={r.from}><th scope="row">{r.to === null ? `${r.from}+` : span(r.from, r.to, e.over)}</th>
              {r.cells.map((who, x) => {
                const me = x === here && y === row
                return (
                  <td key={x} className={`${who.length ? 'safe' : 'risk'}${me ? ' here' : ''}`}>
                    {me && <MapPin className="pin" aria-label={e.youAreHere} />}
                    {who.length === 0 ? <span className="sr">{e.risky(bad)}</span>
                      : secret ? <span className="n" aria-label={e.options(who.length)}>{who.length}</span>
                      : <span className="who">{who.map((d) => <span key={d.id} title={d.id} className={tracked && d.id !== tracked ? 'dim' : undefined}><DigiIcon name={d.id} /><span className="sr">{d.id}</span></span>)}</span>}
                  </td>
                )
              })}
            </tr>
          ))}</tbody>
        </table>
      </div>
      <p className="legend"><span><i className="safe" />{e.safe}</span><span><i className="risk" />{e.risky(bad)}</span></p>
    </section>
  )
}

const TURNS = 14
function Roulette({ partner, me, goal, check, onGoal }: { partner: Partner; me: Raising; goal: Goal | null; check: Checked | null; onGoal: (g: Goal | undefined) => void }) {
  const { ui } = useLang()
  const e = ui.evolve
  const [face, setFace] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // Escolher um alvo na lista durante o sorteio cancela o sorteio.
  useEffect(() => () => { clearTimeout(timer.current); setFace(null) }, [goal?.id, goal?.secret])
  const roll = () => {
    const ids = evolutionsOf(partner).map((x) => x.id)
    const picked = drawGoal(partner, me, goal?.id)
    const turn = (n: number) => {
      if (n >= TURNS) { setFace(null); onGoal({ id: picked, secret: true }); return }
      setFace(ids[n % ids.length])
      timer.current = setTimeout(() => turn(n + 1), 60 + n * 9)
    }
    turn(matchMedia('(prefers-reduced-motion: reduce)').matches ? TURNS : 0)
  }
  const window_ = <div className={`slot-window${face ? ' spin' : ''}`}>{face ? <DigiIcon name={face} /> : goal && !goal.secret ? <DigiIcon name={goal.id} /> : <span className="mystery" aria-hidden>?</span>}</div>
  if (!goal || !check) return (
    <section className="roulette frame">
      {window_}
      <p aria-live="polite">{face ? e.rolling : e.rollText}</p>
      <button type="button" className="cta ready" onClick={roll} disabled={!!face}><Dices aria-hidden />{e.roll}</button>
    </section>
  )
  return (
    <section className="roulette frame has-goal" aria-live="polite">
      {window_}
      <div className="who-is"><p>{goal.secret ? e.secret : e.tracking}{!goal.secret && goal.then && `, ${e.tree.then(goal.then)}`}</p><h3 tabIndex={-1}>{goal.secret ? '???' : goal.id}</h3><Pips score={check.score} /></div>
      <Needs check={check} me={me} partner={partner} />
      <div className="acts">
        {goal.secret && <button type="button" disabled={!!face} onClick={() => onGoal({ ...goal, secret: false })}><Eye aria-hidden />{e.reveal}</button>}
        <button type="button" disabled={!!face} onClick={roll}><Dices aria-hidden />{goal.secret ? e.again : e.roll}</button>
        <button type="button" disabled={!!face} onClick={() => onGoal(undefined)}><X aria-hidden />{goal.secret ? e.drop : e.stop}</button>
      </div>
    </section>
  )
}

export function EvolutionBoard({ partner, raising: me, raised, goal, onGoal, listed, onListed, views, tree }: { views: ReactNode; tree: ReactNode; partner: Partner; raising: Raising; raised: ReadonlySet<string>; goal: Goal | null; onGoal: (g: Goal | undefined) => void; listed: boolean; onListed: (open: boolean) => void }) {
  const { ui } = useLang()
  const e = ui.evolve
  const reading = useMemo(() => readingOf(partner, me, raised), [partner, me, raised])
  const { open, possible, over, winner } = reading
  const aim = goal ? [...open, ...possible, ...over].find((c) => c.evo.id === goal.id) ?? null : null
  const secret = !!aim && goal!.secret
  const v = verdictOf(ui, partner, reading, aim ? goal : null, listed)
  // Sem alvo, a escolha de abrir a lista fica salva. Com alvo, ela começa recolhida e abrir vale só para ele.
  const [peeked, setPeeked] = useState<string | null>(null)
  const shown = aim ? peeked === aim.evo.id : listed
  const toggle = () => {
    if (aim) setPeeked(shown ? null : aim.evo.id)
    if (!aim || !shown) onListed(!shown)
  }
  // Ao seguir alguém, a lista recolhe e a tela vai para o cartão dele.
  const main = useRef<HTMLDivElement>(null)
  const jump = useRef(false)
  useEffect(() => {
    if (!jump.current) return
    jump.current = false
    main.current?.querySelector('.roulette')?.scrollIntoView({ block: 'start' })
    main.current?.querySelector<HTMLElement>('.who-is h3')?.focus({ preventScroll: true })
  }, [goal])
  const track = (id: string) => {
    setPeeked(null)
    jump.current = true
    onGoal({ id, secret: false })
  }
  const traps = (partner.level === 'rookie' ? ['Numemon', 'Sukamon', 'Nanimon', ...(partner.id === 'Penguinmon' ? [] : ['Bakemon'])] : [...(partner.id === 'Angemon' ? ['Devimon'] : []), 'Vademon', ...(partner.id === 'Sukamon' ? [] : ['Sukamon'])]) as (keyof typeof e.trap)[]
  const single = evolutionsOf(partner).length === 1
  // O alvo secreto nunca aparece marcado na lista.
  const tracked = aim && !secret ? aim.evo.id : null
  const groups: [string, Checked[], string?][] = [[e.unlocked, open], [e.possible, possible], [e.passed, over, e.passedText]]
  const list = groups.map(([title, checks, text]) => checks.length > 0 && (
    <section className="evo-group" key={title}>
      <h3>{checks === over && <Lock aria-hidden />}{title}{text && <small>{text}</small>}</h3>
      <ul>{checks.map((c) => <Row key={c.evo.id} check={c} me={me} partner={partner} wins={c.evo === winner} tracked={c.evo.id === tracked}
        onTrack={single ? undefined : () => (c.evo.id === tracked ? onGoal(undefined) : track(c.evo.id))} />)}</ul>
    </section>
  ))
  return (
    <>
      <div className="board-top">
        <section className={`verdict frame ${v.kind}`} role="status">
          {v.icon ? <DigiIcon name={v.icon} /> : <span className="mystery" aria-hidden>?</span>}
          <div><h2>{v.title}</h2><p>{v.text}</p></div>
        </section>
      </div>
      {views}
      {tree ? <div className="board-main">{tree}</div> : <div className="board-main" ref={main}>
        {!single && <Roulette partner={partner} me={me} goal={goal} check={aim} onGoal={onGoal} />}
        <div className="evos frame">
          <details open={shown}><summary onClick={(ev) => { ev.preventDefault(); toggle() }}>{shown ? e.hideList : e.spoiler}{!shown && <small>{secret ? e.spoilerNote : e.options(evolutionsOf(partner).length)}</small>}</summary>{shown && list}</details>
        </div>
      </div>}
      <aside className="board-side">
        <SafeZone partner={partner} me={me} secret={secret || !listed} tracked={tracked} />
        <section className="traps frame"><h3>{e.traps}</h3>
          <ul>{traps.map((t) => <li key={t}><DigiIcon name={t} /><div><h4>{t}</h4><p><Rich>{e.trap[t]}</Rich></p></div></li>)}</ul>
        </section>
        <section className="how frame">
          <details><summary>{e.how}</summary>
            <ol>
              <li><p><Rich>{e.howList.enable}</Rich></p><span className="pips enough" aria-hidden>{CRITERIA.map((c, i) => <i key={c} className={i < 3 ? 'on' : ''} />)}</span></li>
              <li><p><Rich>{e.howList.fresh}</Rich></p><small>{raised.size ? e.howList.freshKnown : e.howList.freshNote}</small></li>
              <li><p><Rich>{e.howList.average}</Rich></p><small><StatIcon name="hp" /><StatIcon name="mp" />{e.howList.averageNote}</small></li>
            </ol>
            <p className="fine">{e.sources}: <a href="https://digiworldwiki.com/en/evolutions/" target="_blank" rel="noreferrer">DigiWorldWiki</a>, <a href="http://phoenix-staffel.de/digimon/DigimonWorld/evolution.html" target="_blank" rel="noreferrer">Phoenix-Staffel</a>, <a href="https://fliegenfuerst.github.io/dw1/evolution/" target="_blank" rel="noreferrer">Evolution Helper</a>, <a href="https://digislots.fippi.io/" target="_blank" rel="noreferrer">Digislots</a></p></details>
        </section>
      </aside>
    </>
  )
}
