import { useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, BicepsFlexed, Check, ChevronRight, Clock, ListChecks, Lock, MapPin, Sparkles, Trophy, X } from 'lucide-react'
import { OBJECTIVES, PHASES, PP_MILESTONES, type Objective } from '../data/objectives.ts'
import { TILE_BY_ID, REGION_BY_ID } from '../data/world.ts'
import { LANG_INFO } from '../i18n/lang.ts'
import { useLang } from '../i18n/useLang.ts'
import { recruitCount, type Status } from '../lib/progress.ts'
import type { GameSave } from '../lib/save.ts'
import type { Saved } from '../lib/store.ts'
import { SaveImport } from './SaveImport.tsx'
import { DigiIcon, DiscordIcon, ObjectiveIcon, screenUrl } from './Icons.tsx'
import { Wordmark } from './Wordmark.tsx'

const SITES = [['Wiki', 'DigiWorldWiki', 'https://digiworldwiki.com'], ['Tools', 'DW1 Webtools', 'https://fliegenfuerst.github.io/dw1/']]
/** Discord do Digimon World Reloaded, remaster feito por fãs. */
const REMASTER = { name: 'Digimon World Reloaded', url: 'https://discord.gg/8pkz3fjscE' }

interface Props {
  done: ReadonlySet<string>
  pp: number
  statuses: Map<string, Status>
  next: Objective[]
  readyCount: number
  onToggle: (id: string) => void
  onGo: (tile: string, what?: string) => void
  onReset: () => void
  onImport: (save: GameSave) => void
  onClose: () => void
  mode: Saved['mode']
  onMode: (mode: Saved['mode']) => void
  /** painel do modo Golpes ou Evolução, no lugar do guia de progresso */
  children: ReactNode
}
const RECRUITS = OBJECTIVES.filter((o) => o.kind === 'recruit')

export function SidePanel({ done, pp, statuses, next, readyCount, onToggle, onGo, onReset, onImport, onClose, mode, onMode, children }: Props) {
  const { lang, ui } = useLang()
  const place = (o: Objective) => { const t = TILE_BY_ID.get(o.tile)!; return `${REGION_BY_ID.get(t.region)!.name}, ${t.name[lang]}` }
  const [tab, setTab] = useState<'next' | 'route'>('next')
  const dialog = useRef<HTMLDialogElement>(null)
  const got = recruitCount(done)
  const total = RECRUITS.length + 1
  const goal = PP_MILESTONES.find((m) => m.pp > pp)
  const current = next[0]?.phase ?? 0
  const [first, ...others] = next
  return (
    <div className="panel">
      <header className="brand">
        <h1><Wordmark /></h1>
        <button type="button" className="icon-btn frame only-mobile" onClick={onClose} aria-label={ui.closePanel}><X aria-hidden /></button>
      </header>
      <div className="modes frame" role="group" aria-label={ui.modes.label}>
        <button type="button" aria-pressed={mode === 'progress'} onClick={() => onMode('progress')}><ListChecks aria-hidden />{ui.modes.progress}</button>
        <button type="button" aria-pressed={mode === 'moves'} onClick={() => onMode('moves')}><BicepsFlexed aria-hidden />{ui.modes.moves}</button>
        <button type="button" aria-pressed={mode === 'evolve'} onClick={() => onMode('evolve')}><Sparkles aria-hidden />{ui.modes.evolve}</button>
      </div>
      {mode !== 'progress' ? children : <>
      <section className="score frame" aria-label={ui.yourProgress}>
        <p className="pp-now"><b>{pp}</b> PP</p>
        <p className="got">{ui.recruitCount(got, total)}</p>
        <div className="meter" role="img" aria-label={ui.ppMeter(pp)}>
          <i style={{ width: `${pp}%` }} />
          {PP_MILESTONES.map((m) => <em key={m.pp} style={{ left: `${m.pp}%` }} />)}
        </div>
        {goal && <p className="goal-pp"><DigiIcon name={goal.digi} /><span>{ui.ppGoal.before}<b>{goal.pp - pp} PP</b>{ui.ppGoal.after}{goal.label[lang]}</span></p>}
      </section>
      <div className="book frame">
      <div className="tabs" role="tablist" aria-label={ui.objectives}>
        <button type="button" role="tab" id="tab-next" aria-controls="pane-next" aria-selected={tab === 'next'} onClick={() => setTab('next')}>{ui.tabNow}</button>
        <button type="button" role="tab" id="tab-route" aria-controls="pane-route" aria-selected={tab === 'route'} onClick={() => setTab('route')}>{ui.tabRoute}</button>
      </div>
      {/* As duas abas ficam na página, e a fechada só some da vista: assim a busca lê a rota inteira. */}
      <div className="pane" id="pane-next" role="tabpanel" aria-labelledby="tab-next" hidden={tab !== 'next'}>
        {next.length ? (
            <>
              <button type="button" className="next-card" onClick={() => onGo(first.tile)}>
                <span className="scene"><img src={screenUrl(TILE_BY_ID.get(first.tile)!.img)} alt="" /></span>
                <span className={`mark ${first.kind} ready`}><ObjectiveIcon o={first} /></span>
                <span className="txt">
                  <strong>{first[lang].name}</strong>{first.pp && <b className="pill">+{first.pp} PP</b>}
                  <span>{first[lang].goal}</span>
                  {first[lang].time && <small><Clock aria-hidden />{first[lang].time}</small>}
                </span>
                <span className="cta ready"><MapPin aria-hidden />{ui.showOnMap}</span>
              </button>
              {others.length > 0 && <h2>{ui.alsoReady}</h2>}
              <ol className="next-list">
                {others.map((o) => (
                  <li key={o.id}>
                    <button type="button" onClick={() => onGo(o.tile)}>
                      <span className={`mark ${o.kind} ready`}><ObjectiveIcon o={o} /></span>
                      <span className="txt"><strong>{o[lang].name}</strong><small>{o[lang].time ? <><Clock aria-hidden />{o[lang].time}</> : place(o)}</small></span>
                      {o.pp && <b className="pill">+{o.pp}</b>}<ChevronRight aria-hidden />
                    </button>
                  </li>
                ))}
              </ol>
              {readyCount > next.length && <p className="more-ready">{ui.moreReady(readyCount - next.length)}</p>}
            </>
          ) : <div className="finish"><Trophy aria-hidden /><strong>{ui.allDone}</strong><p>{ui.allDoneText}</p></div>}
      </div>
      <div className="pane" id="pane-route" role="tabpanel" aria-labelledby="tab-route" hidden={tab !== 'route'}>
        {PHASES.map((name, p) => {
            const list = OBJECTIVES.filter((o) => o.phase === p)
            const n = list.filter((o) => done.has(o.id)).length
            return (
              <details key={p} className="phase" open={p === current}>
                <summary><span>{name[lang]}</span><b className={n === list.length ? 'full' : ''}>{n}/{list.length}</b></summary>
                <ul>
                  {list.map((o) => {
                    const s = statuses.get(o.id)!
                    return (
                      <li key={o.id} className={s}>
                        <button type="button" className="tick" role="checkbox" aria-checked={s === 'done'} aria-label={ui.tick(o[lang].name)} onClick={() => onToggle(o.id)}>{s === 'done' && <Check aria-hidden />}</button>
                        <button type="button" className="go" onClick={() => onGo(o.tile, o[lang].name)}>
                          <span className={`mark ${o.kind} ${s}`}><ObjectiveIcon o={o} /></span><span>{o[lang].name}</span>
                          {s === 'locked' && <Lock aria-label={ui.locked} />}{o.pp && <b className="pill">+{o.pp}</b>}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </details>
            )
          })}
      </div>
      <footer>
        <SaveImport done={done} onImport={onImport} />
        <button type="button" className="link" onClick={() => dialog.current?.showModal()} disabled={!done.size} title={ui.reset}>{ui.resetShort}</button>
        <a className="link" href={LANG_INFO[lang].guide}>{ui.guide.link}</a>
        <details className="sources"><summary>{ui.sources}</summary>
          <p><a href="https://fliegenfuerst.github.io/dw1/recruitment/" target="_blank" rel="noreferrer">Recruitment Helper</a>, <a href="https://digiworldwiki.com/en/maps/" target="_blank" rel="noreferrer">DigiWorldWiki</a>, <a href="https://almarsguides.com/retro/walkthroughs/ps1/games/digimonworld/" target="_blank" rel="noreferrer">Almar's Guides</a>{ui.sourcesAnd}<a href="https://criticalhits.com.br/detonados/digimon-world-ps1-detonado/" target="_blank" rel="noreferrer">Critical Hits</a>. {ui.sourcesText}</p>
        </details>
      </footer>
      </div>
      </>}
      <nav className="sites frame" aria-label={ui.sites}>
        {SITES.map(([short, name, url]) => <a key={url} href={url} target="_blank" rel="noreferrer" title={name}>{short}<ArrowUpRight aria-hidden /><span className="sr"> {name} {ui.newTab}</span></a>)}
        <a href={REMASTER.url} target="_blank" rel="noreferrer" title={REMASTER.name}><DiscordIcon />{ui.remaster}<ArrowUpRight aria-hidden /><span className="sr"> {ui.newTab}</span></a>
      </nav>
      <dialog className="frame" ref={dialog} aria-labelledby="reset-title">
        <h2 id="reset-title">{ui.resetTitle}</h2>
        <p>{ui.resetText}</p>
        <div><button type="button" onClick={() => dialog.current?.close()}>{ui.resetKeep}</button>
          <button type="button" className="danger" onClick={() => { onReset(); dialog.current?.close() }}>{ui.resetConfirm}</button></div>
      </dialog>
    </div>
  )
}
