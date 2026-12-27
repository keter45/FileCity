import { useMemo, useRef, useState, type ReactNode } from 'react'
import { ChevronDown, CloudOff, Dumbbell, EyeOff, KeyRound, Languages, Lock, Minimize2, Package, Search, Store, Toilet, UserPlus, X } from 'lucide-react'
import { OBJECTIVES } from '../data/objectives.ts'
import { REGION_BY_ID, TILES, TILE_BY_ID } from '../data/world.ts'
import { LANG_INFO, LANGS, type Lang } from '../i18n/lang.ts'
import { UI } from '../i18n/ui.ts'
import { useLang } from '../i18n/useLang.ts'
import type { Layer } from '../lib/store.ts'
import { ItemIcon, LOOT, ObjectiveIcon } from './Icons.tsx'

const count = (f: 'toilet' | 'training' | 'shop') => TILES.filter((t) => t.features.includes(f)).length
const LAYERS: { id: Layer; icon: ReactNode; n: number }[] = [
  { id: 'recruit', icon: <UserPlus aria-hidden />, n: OBJECTIVES.filter((o) => o.kind === 'recruit').length },
  { id: 'quest', icon: <KeyRound aria-hidden />, n: OBJECTIVES.filter((o) => o.kind !== 'recruit').length },
  { id: 'toilet', icon: <Toilet aria-hidden />, n: count('toilet') },
  { id: 'training', icon: <Dumbbell aria-hidden />, n: count('training') },
  { id: 'shop', icon: <Store aria-hidden />, n: count('shop') },
  { id: 'chest', icon: <Package aria-hidden />, n: Object.values(LOOT).reduce((s, t) => s + (t.chests?.length ?? 0), 0) },
]

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '')
interface Hit { key: string; label: string; sub: string; tile: string; icon: ReactNode; text: string }
function buildIndex(lang: Lang): Hit[] {
  const ui = UI[lang]
  const where = (id: string) => { const t = TILE_BY_ID.get(id)!; return `${REGION_BY_ID.get(t.region)!.name}, ${t.name[lang]}` }
  return [
  ...OBJECTIVES.map((o) => ({ key: o.id, label: o[lang].name, sub: where(o.tile), tile: o.tile, icon: <ObjectiveIcon o={o} />, text: fold(o[lang].name) })),
  ...TILES.map((t) => ({ key: t.id, label: t.name[lang], sub: [REGION_BY_ID.get(t.region)!.name, ...t.features.map((f) => ui.features[f])].join(', '), tile: t.id, icon: null, text: fold(`${t.name[lang]} ${REGION_BY_ID.get(t.region)!.name} ${t.features.map((f) => ui.features[f]).join(' ')}`) })),
  ...Object.entries(LOOT).flatMap(([id, l]) => (l.chests ?? []).map((c) => ({ key: c.id, label: c.item, sub: ui.chestIn(where(id)), tile: id, icon: <ItemIcon name={c.item} icon={c.icon} />, text: fold(c.item) }))),
  ...Object.entries(LOOT).flatMap(([id, l]) => (l.ground ?? []).filter((g) => !/^digimushrm$/i.test(g.item)).map((g) => ({ key: id + g.item, label: g.item, sub: ui.groundIn(g.chance, where(id)), tile: id, icon: <ItemIcon name={g.item} icon={g.icon} />, text: fold(g.item) }))),
  ]
}

export function SearchBox({ visible, onGo }: { visible: ReadonlySet<string>; onGo: (tile: string, what?: string) => void }) {
  const { lang, ui } = useLang()
  const index = useMemo(() => buildIndex(lang), [lang])
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const hits = useMemo(() => {
    const k = fold(q.trim())
    if (k.length < 2) return []
    return index.map((h) => ({ h, s: h.text.startsWith(k) ? 0 : h.text.includes(' ' + k) ? 1 : h.text.includes(k) ? 2 : 9 })).filter((x) => x.s < 9).sort((a, b) => a.s - b.s).slice(0, 8).map((x) => x.h)
  }, [q, index])
  const pick = (h: Hit) => { onGo(h.tile, h.label); setOpen(false); setQ(''); input.current?.blur() }
  const show = open && q.trim().length >= 2
  return (
      <div className="search frame" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
        <Search aria-hidden />
        <input ref={input} type="text" value={q} placeholder={ui.searchHint} aria-label={ui.searchLabel} role="combobox" aria-expanded={show} aria-controls="hits" aria-activedescendant={show && hits[at] ? `hit-${at}` : undefined} autoComplete="off"
          onChange={(e) => { setQ(e.target.value); setAt(0); setOpen(true) }} onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setAt((i) => Math.min(hits.length - 1, i + 1)) }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setAt((i) => Math.max(0, i - 1)) }
            else if (e.key === 'Enter' && hits[at]) pick(hits[at])
            else if (e.key === 'Escape') { e.stopPropagation(); setQ(''); setOpen(false) }
          }} />
        {q && <button type="button" className="clear" aria-label={ui.searchClear} onClick={() => { setQ(''); input.current?.focus() }}><X aria-hidden /></button>}
        {show && (
          <ul id="hits" role="listbox" aria-label={ui.results}>
            {hits.map((h, i) => <li key={h.key} id={`hit-${i}`} role="option" aria-selected={i === at} onPointerDown={(e) => { e.preventDefault(); pick(h) }} onPointerEnter={() => setAt(i)}><i>{h.icon}</i><span>{h.label}<small>{visible.has(h.tile) ? h.sub : <><Lock aria-hidden />{ui.stillClosed}</>}</small></span></li>)}
            {!hits.length && <li className="none">{ui.noResults}</li>}
          </ul>
        )}
      </div>
  )
}

/** Nome do idioma nele mesmo. O `select` nativo fica invisível por cima e cuida de teclado, toque e leitor de tela. */
export function LangPicker({ onLang }: { onLang: (lang: Lang) => void }) {
  const { lang, ui } = useLang()
  return (
    <div className="lang frame">
      <Languages aria-hidden /><span className="full" aria-hidden>{LANG_INFO[lang].name}</span><span className="code" aria-hidden>{LANG_INFO[lang].code}</span><ChevronDown aria-hidden />
      <select aria-label={ui.language} title={ui.language} value={lang} onChange={(e) => onLang(e.target.value as Lang)}>
        {LANGS.map((l) => <option key={l} value={l} lang={LANG_INFO[l].html}>{LANG_INFO[l].name}</option>)}
      </select>
    </div>
  )
}

interface LayerProps {
  layers: Record<Layer, boolean>
  hideDone: boolean
  reveal: boolean
  compact: boolean
  onCompact: () => void
  onLayer: (id: Layer) => void
  onHideDone: () => void
  onReveal: () => void
}
/** Barra de atalhos: serve de filtro e de legenda dos ícones do mapa. */
export function LayerBar({ layers, hideDone, reveal, onLayer, onHideDone, onReveal, compact, onCompact }: LayerProps) {
  const { ui } = useLang()
  return (
    <div className="layers frame" role="group" aria-label={ui.layersLabel}>
      {LAYERS.map((l) => <button key={l.id} type="button" className={`slot ${l.id}`} title={ui.layers[l.id]} aria-label={`${ui.layers[l.id]}, ${l.n}`} aria-pressed={layers[l.id]} onClick={() => onLayer(l.id)}><i>{l.icon}</i><span>{ui.layers[l.id]}</span></button>)}
      <hr />
      <button type="button" className="slot" title={ui.hideDone} aria-pressed={hideDone} onClick={onHideDone} aria-label={ui.hideDone}><i><EyeOff aria-hidden /></i><span>{ui.hideDoneShort}</span></button>
      <button type="button" className="slot" title={ui.reveal} aria-pressed={reveal} onClick={onReveal} aria-label={ui.reveal}><i><CloudOff aria-hidden /></i><span>{ui.revealShort}</span></button>
      <button type="button" className="slot" title={ui.compact} aria-pressed={compact} onClick={onCompact} aria-label={ui.compact}><i><Minimize2 aria-hidden /></i><span>{ui.compactShort}</span></button>
    </div>
  )
}
