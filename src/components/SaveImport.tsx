import { useRef, useState, type DragEvent, type ReactNode } from 'react'
import { Check, Copy, FileCheck2, FileUp, LockKeyhole, MapPin, Monitor, TriangleAlert, X } from 'lucide-react'
import { OBJ_BY_ID } from '../data/objectives.ts'
import { TILE_BY_ID } from '../data/world.ts'
import { useLang } from '../i18n/useLang.ts'
import { prosperity, recruitCount, type Done } from '../lib/progress.ts'
import { mergeSave, readSave, SaveError, type GameSave, type SaveProblem } from '../lib/save.ts'
import { DigiIcon } from './Icons.tsx'
import '../save.css'

const FOLDER = '%APPDATA%\\Digimon World Reloaded\\saves'
const SLOTS = ['slot-01', 'slot-02', 'slot-03']
/** Um save tem menos de 10 KB. Acima disto nem vale ler. */
const TOO_BIG = 1_000_000

const rich = (s: string): ReactNode[] => s.split('**').map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x))

export function SaveImport({ done, onImport }: { done: Done; onImport: (save: GameSave) => void }) {
  const { lang, ui } = useLang()
  const t = ui.save
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [save, setSave] = useState<GameSave | null>(null)
  const [problem, setProblem] = useState<SaveProblem | null>(null)
  const [copied, setCopied] = useState(false)
  const [over, setOver] = useState(false)

  const show = () => { setSave(null); setProblem(null); setCopied(false); dialog.current?.showModal() }
  const read = async (file?: File) => {
    if (!file) return
    setSave(null); setProblem(null)
    try {
      if (file.size > TOO_BIG) throw new SaveError('type')
      setSave(readSave(new Uint8Array(await file.arrayBuffer())))
    } catch (e) { setProblem(e instanceof SaveError ? e.problem : 'damaged') }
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
  const drag = (e: DragEvent, on: boolean) => { e.preventDefault(); setOver(on) }

  const merged = save && mergeSave(save, done)
  const after = merged && new Set(merged.done)
  const leaving = merged?.removed.map((id) => OBJ_BY_ID.get(id)?.[lang].name ?? id) ?? []
  const place = save?.tile ? TILE_BY_ID.get(save.tile)!.name[lang] : null
  return (
    <>
      <button type="button" className="link save-open" onClick={show}>{t.open}</button>
      <dialog className={`frame sv${over ? ' over' : ''}`} ref={dialog} aria-labelledby="save-title"
        onDragOver={(e) => drag(e, true)} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false) }}
        onDrop={(e) => { drag(e, false); void read(e.dataTransfer.files[0]) }}>
        <header><h2 id="save-title">{save ? t.found : t.title}</h2>
          <button type="button" className="icon-btn" onClick={() => dialog.current?.close()} aria-label={t.close}><X aria-hidden /></button></header>
        <input ref={input} type="file" accept=".dw1save" hidden onChange={(e) => { void read(e.target.files?.[0]); e.target.value = '' }} />
        {save && after ? <section className="sv-game" aria-live="polite">
          <div className="sv-who"><DigiIcon name={save.species} /><p><strong>{save.species}</strong><span>{save.player && `${save.player}, `}{t.played(save.hours, save.minutes)}</span>{place && <span><MapPin aria-hidden />{place}</span>}</p></div>
          <dl><div><dt>{t.recruits}</dt><dd>{recruitCount(after)}</dd></div><div><dt>PP</dt><dd>{prosperity(after)}</dd></div><div><dt>{t.moves}</dt><dd>{save.learned.length}</dd></div></dl>
          {leaving.length > 0 && <p className="sv-note warn"><TriangleAlert aria-hidden /><span>{t.leaves(leaving.length > 4 ? t.andMore(leaving.slice(0, 3).join(', '), leaving.length - 3) : leaving.join(', '))}</span></p>}
          {!save.partner && <p className="sv-note">{t.baby(save.species)}</p>}
          <div className="sv-acts"><button type="button" onClick={() => input.current?.click()}>{t.other}</button>
            <button type="button" className="sv-main" autoFocus onClick={() => { dialog.current?.close(); onImport(save) }}><FileCheck2 aria-hidden />{t.apply}</button></div>
        </section> : <>
          <p>{t.intro}</p>
          <p className="sv-note only-mobile"><Monitor aria-hidden /><span>{t.onPhone}</span></p>
          <ol className="sv-steps">
            <li><strong>{t.steps.copy}</strong>
              <div className="sv-path"><code ref={path} aria-label={t.pathLabel}>{FOLDER}</code>
                <button type="button" onClick={copy}>{copied ? <Check aria-hidden /> : <Copy aria-hidden />}<span role="status">{copied ? t.copied : t.copy}</span></button></div></li>
            <li><strong>{rich(t.steps.paste)}</strong>
              <div className="sv-mock sv-name" aria-hidden><span>{t.fileName}</span><i>{FOLDER}</i><em>{t.openFile}</em></div></li>
            <li><strong>{rich(t.steps.pick)}</strong>
              <div className="sv-mock sv-files" aria-hidden>{SLOTS.map((s, i) => <span key={s} className={i === 2 ? 'sv-hit' : ''}><FileUp />{s}{i === 2 && <em>{t.newest}</em>}</span>)}</div></li>
          </ol>
          {problem && <p className="sv-note bad" role="alert"><TriangleAlert aria-hidden /><span>{rich(t.problem[problem])}</span></p>}
          <button type="button" className="sv-main" onClick={() => input.current?.click()}><FileUp aria-hidden />{t.choose}</button>
          <p className="sv-drop">{over ? t.dropNow : t.drop}</p>
          <p className="sv-private"><LockKeyhole aria-hidden />{t.private}</p>
        </>}
      </dialog>
    </>
  )
}
