import { useRef, useState, type DragEvent, type ReactNode } from 'react'
import { Check, Copy, FileCheck2, FileUp, LockKeyhole, MapPin, Monitor, Radio, Sparkles, TriangleAlert, X } from 'lucide-react'
import { OBJ_BY_ID } from '../data/objectives.ts'
import { TILE_BY_ID } from '../data/world.ts'
import { LANG_INFO } from '../i18n/lang.ts'
import { useLang } from '../i18n/useLang.ts'
import { firstLook, sourceOf, type Live } from '../lib/liveSave.ts'
import { prosperity, recruitCount, type Done } from '../lib/progress.ts'
import { mergeSave, readSave, SaveError, TOO_BIG, type GameSave, type SaveProblem } from '../lib/save.ts'
import { DigiIcon } from './Icons.tsx'
import '../save.css'

const FOLDER = '%APPDATA%\\Digimon World Reloaded\\saves'
const SLOTS = ['slot-01', 'slot-02', 'slot-03']

const rich = (s: string): ReactNode[] => s.split('**').map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x))

export interface SaveProps {
  done: Done
  live: Live | null
  /** `live` só vem quando o arquivo foi arrastado e dá para acompanhar */
  onImport: (save: GameSave, live?: Live) => void
  onStop: () => void
}

function Who({ save, children }: { save: GameSave; children?: ReactNode }) {
  const { lang, ui } = useLang()
  const place = save.tile ? TILE_BY_ID.get(save.tile)!.name[lang] : null
  return <div className="sv-who"><DigiIcon name={save.species} /><p><strong>{save.species}</strong><span>{save.player && `${save.player}, `}{ui.save.played(save.hours, save.minutes)}</span>{place && <span><MapPin aria-hidden />{place}</span>}{children}</p></div>
}

export function SaveImport({ done, live, onImport, onStop }: SaveProps) {
  const { lang, ui } = useLang()
  const t = ui.save
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [found, setFound] = useState<{ game: GameSave; live?: Live } | null>(null)
  const [problem, setProblem] = useState<SaveProblem | null>(null)
  const [copied, setCopied] = useState(false)
  const [over, setOver] = useState(false)
  const [way, setWay] = useState<'live' | 'once'>('live')
  /** acompanhando um save e querendo trocar por outro */
  const [another, setAnother] = useState(false)

  const show = () => {
    setFound(null); setProblem(null); setCopied(false); setAnother(false)
    // No celular não há de onde arrastar.
    if (matchMedia('(max-width: 860px)').matches) setWay('once')
    dialog.current?.showModal()
  }
  const attempt = async (look: () => Promise<{ game: GameSave; live?: Live }>) => {
    setFound(null); setProblem(null)
    try { setFound(await look()) } catch (e) { setProblem(e instanceof SaveError ? e.problem : 'damaged') }
  }
  const read = (file?: File) => {
    if (file) void attempt(async () => {
      if (file.size > TOO_BIG) throw new SaveError('type')
      return { game: readSave(new Uint8Array(await file.arrayBuffer())) }
    })
  }
  const drop = (data: DataTransfer) => {
    const source = sourceOf(data)
    if (!source) return read(data.files[0])
    void attempt(async () => { const next = await firstLook(source); return { game: next.game, live: next } })
  }
  const path = useRef<HTMLElement>(null)
  const copy = async () => {
    try { await navigator.clipboard.writeText(FOLDER); setCopied(true) } catch {
      // Navegador que bloqueia a área de transferência: tenta o jeito antigo. Se falhar, o caminho fica selecionado para Ctrl+C.
      getSelection()?.selectAllChildren(path.current!)
      setCopied(document.execCommand('copy'))
    }
  }
  // Sem o preventDefault, soltar o arquivo fora do lugar trocaria a página por ele.
  const drag = (e: DragEvent, on: boolean) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; setOver(on) }

  const save = found?.game
  const merged = save && mergeSave(save, done)
  const after = merged && new Set(merged.done)
  const leaving = merged?.removed.map((id) => OBJ_BY_ID.get(id)?.[lang].name ?? id) ?? []
  const following = live && !another && !save
  const auto = way === 'live'
  const clock = (at: number) => new Date(at).toLocaleTimeString(LANG_INFO[lang].html, { hour: '2-digit', minute: '2-digit' })
  return (
    <>
      <button type="button" className={`link save-open${live ? ' on' : ''}`} onClick={show}>{live && <i className="sv-dot" aria-hidden />}{live ? t.live : t.open}</button>
      <dialog className={`frame sv${over ? ' over' : ''}`} ref={dialog} aria-labelledby="save-title"
        onDragOver={(e) => drag(e, true)} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false) }}
        onDrop={(e) => { drag(e, false); drop(e.dataTransfer) }}>
        <header><h2 id="save-title">{save ? t.found : following ? t.live : t.title}</h2>
          <button type="button" className="icon-btn" onClick={() => dialog.current?.close()} aria-label={t.close}><X aria-hidden /></button></header>
        <input ref={input} type="file" accept=".dw1save" hidden onChange={(e) => { read(e.target.files?.[0]); e.target.value = '' }} />
        {save && after ? <section className="sv-game" aria-live="polite">
          <Who save={save} />
          <dl><div><dt>{t.recruits}</dt><dd>{recruitCount(after)}</dd></div><div><dt>PP</dt><dd>{prosperity(after)}</dd></div><div><dt>{t.moves}</dt><dd>{save.learned.length}</dd></div></dl>
          {leaving.length > 0 && <p className="sv-note warn"><TriangleAlert aria-hidden /><span>{t.leaves(leaving.length > 4 ? t.andMore(leaving.slice(0, 3).join(', '), leaving.length - 3) : leaving.join(', '))}</span></p>}
          {found.live ? <p className="sv-note good"><Radio aria-hidden /><span>{t.willFollow(found.live.slot)}</span></p>  : null}
          {save.raising && <p className="sv-note"><Sparkles aria-hidden /><span>{rich(t.fills(save.species))}</span></p>}
          <div className="sv-acts"><button type="button" onClick={() => setFound(null)}>{t.other}</button>
            <button type="button" className="sv-main" autoFocus onClick={() => { dialog.current?.close(); onImport(save, found.live) }}><FileCheck2 aria-hidden />{found.live ? t.follow : t.apply}</button></div>
        </section> : following ? <section className="sv-game">
          <Who save={live.game} />
          <p className="sv-note good"><i className="sv-dot" aria-hidden /><span>{rich(t.lastRead(live.slot, clock(live.game.at)))}</span></p>
          <p>{t.keepOpen}</p>
          <div className="sv-acts even"><button type="button" onClick={() => setAnother(true)}>{t.other}</button>
            <button type="button" onClick={() => { onStop(); dialog.current?.close() }}>{t.stop}</button></div>
        </section> : <>
          <div className="sv-ways" role="group" aria-label={t.ways}>
            <button type="button" aria-pressed={auto} onClick={() => setWay('live')}><Radio aria-hidden />{t.wayLive}</button>
            <button type="button" aria-pressed={!auto} onClick={() => setWay('once')}><FileUp aria-hidden />{t.wayOnce}</button>
          </div>
          <p>{auto ? t.introLive : t.intro}</p>
          <p className="sv-note only-mobile"><Monitor aria-hidden /><span>{t.onPhone}</span></p>
          <ol className="sv-steps">
            <li><strong>{t.steps.copy}</strong>
              <div className="sv-path"><code ref={path} aria-label={t.pathLabel}>{FOLDER}</code>
                <button type="button" onClick={copy}>{copied ? <Check aria-hidden /> : <Copy aria-hidden />}<span role="status">{copied ? t.copied : t.copy}</span></button></div></li>
            <li><strong>{rich(auto ? t.steps.run : t.steps.paste)}</strong>
              <div className="sv-mock sv-name" aria-hidden><span>{auto ? t.runLabel : t.fileName}</span><i>{FOLDER}</i><em>{auto ? 'OK' : t.openFile}</em></div></li>
            <li><strong>{rich(auto ? t.steps.drag : t.steps.pick)}</strong>
              <div className="sv-mock sv-files" aria-hidden>{SLOTS.map((s, i) => <span key={s} className={i === 2 ? 'sv-hit' : ''}><FileUp />{s}{i === 2 && <em>{t.newest}</em>}</span>)}</div></li>
          </ol>
          {problem && <p className="sv-note bad" role="alert"><TriangleAlert aria-hidden /><span>{rich(t.problem[problem])}</span></p>}
          {auto ? <p className="sv-drop"><FileUp aria-hidden />{over ? t.dropNow : t.drop}</p>
            : <button type="button" className="sv-main" onClick={() => input.current?.click()}><FileUp aria-hidden />{t.choose}</button>}
          <p className="sv-private"><LockKeyhole aria-hidden />{t.private}</p>
        </>}
      </dialog>
    </>
  )
}
