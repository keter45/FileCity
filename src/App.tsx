import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowUp, BicepsFlexed, House, ListChecks, Maximize, Minus, Plus, Undo2 } from 'lucide-react'
import { NANIMON_IDS, OBJECTIVES, OBJ_BY_ID } from './data/objectives.ts'
import { REGION_BY_ID, TILES, TILE_BY_ID } from './data/world.ts'
import { LANG_INFO, SITE, startLang, type Lang } from './i18n/lang.ts'
import { UI, type Ui } from './i18n/ui.ts'
import { LangContext } from './i18n/useLang.ts'
import { accessOf, gateFor, type Access } from './lib/access.ts'
import { GEO } from './lib/geometry.ts'
import { prosperity, recruitCount, statusOf, suggestions, withPrerequisites, type Status } from './lib/progress.ts'
import { MOVE_BY_ID, PARTNER_BY_ID, spotsOf, teachersOf, tilesOf, FOES } from './lib/moves.ts'
import { canEvolve, freshFor, techCount, type Raising } from './lib/evolution.ts'
import { useLiveSave, type Live, type Stopped } from './lib/liveSave.ts'
import { mergeSave, type GameSave } from './lib/save.ts'
import { goalAfter, useSaved, useSelection, type Layer, type Saved } from './lib/store.ts'
import { usePanZoom } from './lib/usePanZoom.ts'
import { Drawer } from './components/Drawer.tsx'
import { EvolutionBoard, LimitsOverview, RaisingPanel, VerdictLine } from './components/EvolutionPanel.tsx'
import { EvolutionTree, ViewSwitch } from './components/EvolutionTree.tsx'
import { YoungBoard, YoungLine } from './components/YoungPanel.tsx'
import { MovesPanel, TileFoes } from './components/MovesPanel.tsx'
import { SaveImport } from './components/SaveImport.tsx'
import { MapView } from './components/MapView.tsx'
import { SidePanel } from './components/SidePanel.tsx'
import { LangPicker, LayerBar, SearchBox } from './components/Toolbar.tsx'

const isTile = (id: string) => TILE_BY_ID.has(id)
const mobile = () => matchMedia('(max-width: 860px)').matches
/** Área livre do mapa, descontando o que flutua por cima dele. */
const insets = (drawer: boolean) => mobile()
  ? { left: 0, top: 64, right: 0, bottom: drawer ? innerHeight * 0.55 : 150 }
  : { left: innerWidth <= 1240 ? 328 : 352, top: 60, right: drawer ? 416 : 0, bottom: 84 }
const regionsOf = (a: Access) => new Set([...a.reached].map((id) => REGION_BY_ID.get(TILE_BY_ID.get(id)!.region)!.name))
const ALL: ReadonlySet<string> = new Set(TILES.map((t) => t.id))

export function App() {
  const [saved, patch] = useSaved()
  const [lang, setLang] = useState<Lang>(() => startLang(location.pathname, saved.lang, navigator.language))
  const ui = UI[lang]
  useLayoutEffect(() => {
    document.documentElement.lang = LANG_INFO[lang].html
    document.title = ui.seoTitle
    document.querySelector('meta[name="description"]')?.setAttribute('content', ui.description)
    // Cada idioma tem o próprio endereço. Voltar no histórico não pode deixar o do outro.
    const { path } = LANG_INFO[lang]
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', SITE + path)
    const sync = () => { if (location.pathname !== path) history.replaceState(history.state, '', path + location.search + location.hash) }
    sync()
    addEventListener('popstate', sync)
    return () => removeEventListener('popstate', sync)
  }, [lang, ui])
  const { id: selected, open, close } = useSelection(isTile)
  const [far, setFar] = useState(false)
  const [panel, setPanel] = useState(false)
  // O texto do aviso é montado ao desenhar, para acompanhar uma troca de idioma.
  const [toast, setToast] = useState<{ text: (ui: Ui) => string; undo?: Partial<Saved> } | null>(null)
  const geo = GEO[saved.layout]
  const map = usePanZoom(geo, setFar)
  const { flyTo, setBounds } = map

  const done = useMemo(() => new Set(saved.done), [saved.done])
  const pp = useMemo(() => prosperity(done), [done])
  const access = useMemo(() => accessOf(done, pp), [done, pp])
  const statuses = useMemo(() => new Map<string, Status>(OBJECTIVES.map((o) => [o.id, statusOf(o, done, pp, access)])), [done, pp, access])
  const visible = useMemo(() => (saved.reveal ? ALL : new Set([...access.reached, ...access.frontier.keys()])), [access, saved.reveal])
  useEffect(() => setBounds(geo.boxOf(visible), geo.home), [visible, setBounds, geo])
  const next = useMemo(() => suggestions(done, pp, 4, access), [done, pp, access])
  const readyCount = [...statuses.values()].filter((s) => s === 'ready').length

  const fly = useCallback((id: string) => {
    const { x, y } = geo.at(id)
    flyTo(x, y, insets(true))
  }, [flyTo, geo])
  const go = useCallback((id: string, what?: string) => {
    // Lugar ainda escondido: leva até a passagem que precisa abrir primeiro.
    const at = visible.has(id) ? id : gateFor(id, access)
    if (at !== id) setToast({ text: (ui) => (what ? ui.afterGate(what) : ui.pathHere) })
    setPanel(false); open(at); fly(at)
  }, [open, fly, visible, access])
  const goHome = useCallback(() => flyTo(geo.home.x, geo.home.y, insets(!!selected), 0.72, 0.72), [flyTo, selected, geo])

  // Enquadramento inicial: File City, ou a tela que veio no link.
  const first = useRef(true)
  useEffect(() => {
    if (!first.current) return
    first.current = false
    if (selected) go(selected)
    else flyTo(geo.home.x, geo.home.y, insets(false), 0.72, 0.72)
  }, [selected, go, flyTo, geo])
  // Ao trocar a disposição, a mesma tela continua no centro.
  const shownGeo = useRef(geo)
  useEffect(() => {
    if (shownGeo.current === geo) return
    shownGeo.current = geo
    if (selected) fly(selected)
    else goHome()
  }, [geo, selected, fly, goHome])

  const closeDrawer = useCallback(() => {
    const id = selected
    close()
    if (id) document.querySelector<HTMLElement>(`[data-tile="${id}"]`)?.focus({ preventScroll: true })
  }, [selected, close])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return
      if (panel) setPanel(false)
      else if (selected) closeDrawer()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [panel, selected, closeDrawer])

  const toggle = useCallback((id: string) => {
    const o = OBJ_BY_ID.get(id)
    const before = saved.done
    const undo = { done: before }
    if (done.has(id)) {
      patch({ done: before.filter((x) => x !== id) })
      if (o) setToast({ text: (ui) => ui.unmarked(o[ui.id].name), undo })
      return
    }
    const added = o ? withPrerequisites(id, done) : [id]
    const after = new Set([...before, ...added])
    patch({ done: [...after] })
    const had = regionsOf(access)
    const opened = [...regionsOf(accessOf(after, prosperity(after)))].filter((r) => !had.has(r))
    if (o) setToast({ undo, text: (ui) => ui.marked(o[ui.id].name, added.length - 1) + (opened.length ? `. ${ui.opened(opened)}` : '') })
  }, [saved.done, done, access, patch])
  const reset = useCallback(() => { setToast({ text: (ui) => ui.wasReset, undo: { done: saved.done } }); patch({ done: [] }) }, [saved.done, patch])
  const applySave = useCallback((game: GameSave) => {
    const merged = mergeSave(game, done)
    const after = new Set(merged.done)
    const undo = { done: saved.done, learned: saved.learned, partner: saved.partner, raising: saved.raising, young: saved.young, clock: saved.clock, raised: saved.raised, goal: saved.goal }
    // Bebês não têm golpes: no modo Golpes, o parceiro continua o mesmo.
    patch({ done: [...after], learned: game.learned, raised: game.raised, clock: game.clock, young: game.young, ...(game.young && { raising: game.raising }), ...(game.partner && { partner: game.partner, raising: game.raising, goal: game.partner === saved.partner ? saved.goal : goalAfter(saved.goal, game.partner) }) })
    return { after, removed: merged.removed, undo }
  }, [done, saved, patch])
  // O jogo salvou de novo: conta o que mudou, sem mover o mapa de quem está olhando.
  const onLiveGame = useCallback((game: GameSave, before: GameSave) => {
    const { removed, undo } = applySave(game)
    const added = game.done.filter((id) => !done.has(id) && (!NANIMON_IDS.includes(id) || id === NANIMON_IDS.at(-1)))
    const moves = game.learned.filter((id) => !saved.learned.includes(id)).map((id) => MOVE_BY_ID.get(id)!.name)
    const partner = game.species !== before.species && game.species
    if (!added.length && !moves.length && !partner && !removed.length) return
    setToast({ undo, text: (ui) => {
      const { news, andMore } = ui.save
      const list = (names: string[]) => (names.length > 3 ? andMore(names.slice(0, 2).join(', '), names.length - 2) : names.join(', '))
      const name = (id: string) => OBJ_BY_ID.get(id)?.[ui.id].name ?? id
      const recruits = added.filter((id) => id !== 'fishrod').map(name)
      return [recruits.length && news.recruits(list(recruits), recruits.length), added.includes('fishrod') && news.got(name('fishrod')), partner && news.partner(partner), moves.length && news.moves(list(moves), moves.length), removed.length && news.removed(list(removed.map(name)))].filter(Boolean).join('. ')
    } })
  }, [applySave, done, saved.learned])
  const onLiveStop = useCallback((why: Stopped) => setToast({ text: (ui) => ui.save.stops[why] }), [])
  const { live, follow } = useLiveSave(onLiveGame, onLiveStop)
  const stopLive = useCallback(() => { follow(null); setToast({ text: (ui) => ui.save.stopped }) }, [follow])
  const importSave = useCallback((game: GameSave, next?: Live) => {
    const { after, undo } = applySave(game)
    const points = prosperity(after)
    follow(next ?? null)
    setToast({ text: (ui) => ui.save.applied(recruitCount(after), points, game.learned.length), undo })
    setPanel(false)
    if (game.tile && accessOf(after, points).reached.has(game.tile)) { const { x, y } = geo.at(game.tile); flyTo(x, y, insets(!!selected)) }
  }, [applySave, follow, geo, flyTo, selected])
  useEffect(() => {
    if (!toast) return
    let t: ReturnType<typeof setTimeout>
    // Aviso que chega com a aba escondida espera a pessoa voltar.
    const start = () => { clearTimeout(t); if (!document.hidden) t = setTimeout(() => setToast(null), 7000) }
    start()
    document.addEventListener('visibilitychange', start)
    return () => { clearTimeout(t); document.removeEventListener('visibilitychange', start) }
  }, [toast])

  // Modo Golpes. O golpe escolhido vale só para a visita; parceiro e golpes aprendidos ficam salvos.
  const moving = saved.mode === 'moves'
  // Com um bebê no save, dá para olhar os golpes de outro Digimon sem trocar o parceiro.
  const [glance, setGlance] = useState<string | null>(null)
  const partner = (moving && PARTNER_BY_ID.get((saved.young ? glance : saved.partner) ?? '')) || null
  const [moveId, setMoveId] = useState<string | null>(null)
  const move = (partner && moveId && MOVE_BY_ID.get(moveId)) || null
  const learned = useMemo(() => new Set(saved.learned), [saved.learned])
  const reach = useMemo(() => ({ access, statuses }), [access, statuses])
  const teachers = useMemo(() => (partner && move ? spotsOf(teachersOf(move.id), partner, reach).open : null), [partner, move, reach])
  const places = useMemo(() => tilesOf(teachers ?? []), [teachers])
  const chooseMove = useCallback((id: string | null) => {
    setMoveId(id)
    if (!id || !partner) return
    const at = tilesOf(spotsOf(teachersOf(id), partner, reach).open)
    // Sem lugar aberto, o painel continua à vista para explicar o que falta.
    if (!at.size) return
    if (selected) close()
    setPanel(false)
    map.fit(insets(false), geo.boxOf(at))
  }, [partner, reach, selected, close, map, geo])
  const learn = useCallback((id: string) => {
    const m = MOVE_BY_ID.get(id)!
    if (learned.has(id)) { patch({ learned: saved.learned.filter((x) => x !== id) }); return }
    setToast({ text: (ui) => ui.moves.marked(m.name, m.by.length), undo: { learned: saved.learned } })
    patch({ learned: [...saved.learned, id] })
    setMoveId(null)
  }, [learned, saved.learned, patch])
  const foesHere = useMemo(() => {
    if (!partner || !selected) return []
    const here = FOES.filter((f) => f.at.some((a) => a.tile === selected)).map((f) => ({ ...f, at: f.at.filter((a) => a.tile === selected) }))
    return spotsOf(here, partner, reach).open.filter((f) => f.moves.some((id) => MOVE_BY_ID.get(id)!.by.includes(partner.id) && !learned.has(id)))
  }, [partner, selected, reach, learned])
  const setMode = useCallback((mode: Saved['mode']) => {
    if (mode === 'evolve' && selected) close()
    patch({ mode }); setMoveId(null)
  }, [patch, selected, close])

  // Modo Evolução. Usa o mesmo parceiro, e os golpes aprendidos já entram na conta.
  const evolving = saved.mode === 'evolve'
  const young = (evolving && saved.young) || null
  const grown = (evolving && !young && PARTNER_BY_ID.get(saved.partner ?? '')) || null
  const raised = useMemo(() => new Set(saved.raised), [saved.raised])
  const raising = useMemo<Raising | null>(() => {
    if (!young && (!grown || !canEvolve(grown))) return null
    const r = saved.raising ?? freshFor(young ?? grown!.id)
    return { ...r, techs: r.techs ?? techCount(learned) }
  }, [grown, young, saved.raising, learned])
  const setRaising = useCallback((p: Partial<Raising>) => { const id = young ?? grown?.id; if (id) patch({ raising: { ...(saved.raising ?? freshFor(id)), ...p } }) }, [grown, young, saved.raising, patch])
  const clearRaising = useCallback(() => {
    const id = young ?? grown?.id
    if (!id) return
    setToast({ text: (ui) => ui.evolve.cleared, undo: { raising: saved.raising, clock: saved.clock } })
    patch({ raising: freshFor(id), clock: undefined })
  }, [grown, young, saved.raising, saved.clock, patch])
  const setPartner = useCallback((id: string) => {
    setMoveId(null)
    if (id !== saved.partner || saved.young) patch({ partner: id, young: undefined, clock: undefined, raising: freshFor(id, saved.raising), goal: id === saved.partner ? saved.goal : goalAfter(saved.goal, id) })
  }, [saved.partner, saved.young, saved.raising, saved.goal, patch])
  const board = useRef<HTMLDivElement>(null)
  const setGoal = (goal: Saved['goal']) => patch({ goal })
  const setListed = (listed: boolean) => patch({ listed })
  const views = <ViewSwitch view={saved.view} onView={(view) => patch({ view })} />
  const tree = saved.view === 'tree' && <EvolutionTree key={young ?? grown?.id} partner={grown} young={young} raising={grown ? raising : null} goal={grown && raising ? saved.goal ?? null : null} onGoal={setGoal} listed={saved.listed} onListed={setListed} />

  const saving = { live, onImport: importSave, onStop: stopLive }
  const tile = selected ? TILE_BY_ID.get(selected)! : null
  return (
    <LangContext value={lang}>
    <div className={`app${panel ? ' panel-open' : ''}${tile ? ' drawer-open' : ''}${evolving ? ' evolving' : ''}`}>
      <SidePanel done={done} pp={pp} statuses={statuses} next={next} readyCount={readyCount} onToggle={toggle} onGo={go} onReset={reset} saving={saving} onClose={() => setPanel(false)} mode={saved.mode} onMode={setMode}>
        {evolving
          ? <RaisingPanel key={young ?? grown?.id} doubled={saved.raising?.techs == null && techCount(learned) > learned.size} save={<SaveImport done={done} {...saving} />} partner={grown} young={young} clock={saved.clock} raising={raising} onPartner={setPartner} onChange={setRaising} onClear={clearRaising} />
          : <MovesPanel partner={partner} young={saved.young ?? null} onHome={() => { setMoveId(null); setGlance(null) }} listed={saved.listed} save={<SaveImport done={done} {...saving} />} move={move} learned={learned} world={reach} onPartner={saved.young ? (id) => { setMoveId(null); setGlance(id) } : setPartner} onMove={chooseMove} onLearn={learn} onGo={go} />}
      </SidePanel>
      <main>
        <MapView geo={geo} viewport={map.viewport} world={map.world} far={far} statuses={statuses} done={done} pp={pp} access={access} visible={visible} layers={saved.layers} hideDone={saved.hideDone} selected={selected} nextId={next[0]?.id ?? null} onSelect={go} mode={moving ? 'moves' : 'progress'} teachers={teachers} />
        {evolving && <div className="board" key={young ?? grown?.id} ref={board}>{young && raising ? <YoungBoard young={young} me={raising} raised={raised} listed={saved.listed} onListed={setListed} views={views} tree={tree} /> : !raising ? <>{views}{tree || <LimitsOverview onPick={setPartner} />}</> : grown && <EvolutionBoard key={grown.id} partner={grown} raising={raising} raised={raised} goal={saved.goal ?? null} onGoal={setGoal} listed={saved.listed} onListed={setListed} views={views} tree={tree} />}</div>}
        <div className="stage">
          {!evolving && <SearchBox visible={visible} onGo={go} />}
          <LangPicker onLang={(l) => { setLang(l); patch({ lang: l }) }} />
          {!moving && !evolving && <LayerBar layers={saved.layers} hideDone={saved.hideDone} reveal={saved.reveal} onLayer={(l: Layer) => patch({ layers: { ...saved.layers, [l]: !saved.layers[l] } })} onHideDone={() => patch({ hideDone: !saved.hideDone })} onReveal={() => patch({ reveal: !saved.reveal })} compact={saved.layout === 'simple'} onCompact={() => patch({ layout: saved.layout === 'real' ? 'simple' : 'real' })} />}
          {!evolving && <div className="zoom">
            <button type="button" className="home-btn frame" onClick={goHome} aria-label={ui.backHome}><House aria-hidden /><span>File City</span><ArrowUp className="needle" aria-hidden /></button>
            <div className="frame" role="group" aria-label={ui.zoom}>
              <button type="button" className="icon-btn" onClick={() => map.zoomBy(1.4)} aria-label={ui.zoomIn}><Plus aria-hidden /></button>
              <button type="button" className="icon-btn" onClick={() => map.zoomBy(1 / 1.4)} aria-label={ui.zoomOut}><Minus aria-hidden /></button>
              <button type="button" className="icon-btn" onClick={() => map.fit(insets(!!selected))} aria-label={ui.zoomFit}><Maximize aria-hidden /></button>
            </div>
          </div>}
        </div>
        {evolving ? raising && (grown || young) && <button type="button" className="open-panel frame only-mobile" onClick={() => board.current?.scrollIntoView({ behavior: 'smooth' })}>
          {young ? <YoungLine young={young} me={raising} raised={raised} listed={saved.listed} /> : <VerdictLine partner={grown!} raising={raising} raised={raised} goal={saved.goal ?? null} listed={saved.listed} />}</button>
        : <button type="button" className="open-panel frame only-mobile" onClick={() => { if (selected) close(); setPanel(true) }}>{moving
          ? <><BicepsFlexed aria-hidden />{move ? move.name : partner ? ui.moves.pick : saved.young ? ui.moves.knows(learned.size) : ui.moves.pickPartner}{move && <b>{ui.moves.short(places.size)}</b>}</>
          : <><ListChecks aria-hidden />{next[0] ? ui.nextUp(next[0][lang].name) : ui.objectives}<b>{pp} PP</b></>}</button>}
        {tile && <Drawer tile={tile} done={done} pp={pp} access={access} visible={visible} statuses={statuses} nextId={next[0]?.id ?? null} onToggle={toggle} onGo={go} onClose={closeDrawer}
          moves={moving ? { found: foesHere.length > 0, section: partner && access.reached.has(tile.id) && <TileFoes foes={foesHere} world={reach} partner={partner} move={move} learned={learned} onMove={chooseMove} /> } : null} />}
        <div className="toast-area" role="status">
          {toast && <div className="toast frame"><span>{toast.text(ui)}</span>{toast.undo && <button type="button" onClick={() => { patch(toast.undo!); setToast(null) }}><Undo2 aria-hidden />{ui.undo}</button>}</div>}
        </div>
      </main>
    </div>
    </LangContext>
  )
}
