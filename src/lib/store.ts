import { useCallback, useEffect, useState } from 'react'
import { OBJ_BY_ID } from '../data/objectives.ts'
import { isLang, type Lang } from '../i18n/lang.ts'
import type { LayoutId } from './geometry.ts'
import { isRaising, type Raising } from './evolution.ts'
import { withPrerequisites } from './progress.ts'
import { isYoung } from './young.ts'

export type Layer = 'recruit' | 'quest' | 'toilet' | 'training' | 'shop' | 'chest'
/** `lang` só existe depois que a pessoa escolhe um idioma. Antes disso vale o do navegador. */
export interface Saved { done: string[]; layers: Record<Layer, boolean>; hideDone: boolean; reveal: boolean; lang?: Lang; mode: 'progress' | 'moves' | 'evolve'; partner?: string; learned: string[]; raising?: Raising; young?: string; clock?: number; raised?: string[]; goal?: Goal; listed: boolean; view: 'list' | 'tree'; layout: LayoutId }
/** `listed`: a pessoa abriu a lista de evoluções. Antes disso o modo Evolução não mostra nenhum nome. */
/** `view`: ver as evoluções por critérios (padrão) ou em árvore. */
/** `young`: bebê ou treinamento lido do save. Enquanto existir, `raising` é dele, e `partner` guarda o anterior para o modo Golpes. */
/** `clock` e `raised`: horas desde a última evolução e quem já foi criado, também do save. */
/** Alvo sorteado no modo Evolução. Fica secreto até a pessoa pedir para ver. */
export interface Goal { id: string; secret: boolean; /** Linha escolhida na árvore: quem vem depois de `id`. */ then?: string }
/** Ao virar o Digimon seguido, o alvo passa a ser o próximo da linha. Outra evolução encerra a linha. */
export const goalAfter = (goal: Goal | undefined, id: string): Goal | undefined => (goal?.then && !goal.secret && goal.id === id ? { id: goal.then, secret: false } : undefined)

const KEY = 'dw1-map:v1'
const DEFAULT: Saved = {
  done: [],
  layers: { recruit: true, quest: true, toilet: true, training: false, shop: false, chest: false },
  hideDone: false,
  reveal: false,
  mode: 'progress',
  learned: [],
  listed: false,
  view: 'list',
  layout: 'simple',
}

/** O site antigo (filecity.pages.dev) manda o progresso no fim do link, porque cada endereço guarda o seu. */
const MOVED = '#from-filecity='
function receive() {
  if (!location.hash.startsWith(MOVED)) return
  const [sent, tile = ''] = location.hash.slice(MOVED.length).split('&at=')
  history.replaceState(null, '', location.pathname + location.search + (tile && '#' + tile))
  const here = JSON.parse(localStorage.getItem(KEY) ?? 'null')
  // Quem já começou aqui não perde nada.
  if (here?.done?.length || here?.learned?.length || here?.partner) return
  const raw = JSON.parse(decodeURIComponent(sent))
  if (raw && Array.isArray(raw.done)) localStorage.setItem(KEY, JSON.stringify(raw))
}

function load(): Saved {
  try { receive() } catch { /* link incompleto: segue com o que já existe aqui */ }
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    // Progresso salvo antes de uma etapa nova existir: completa o que vem obrigatoriamente antes.
    if (raw && Array.isArray(raw.done)) {
      const done = new Set<string>(raw.done)
      for (const id of [...done]) if (OBJ_BY_ID.has(id)) { done.delete(id); for (const x of withPrerequisites(id, done)) done.add(x) }
      raw.done = [...done]
      return { ...DEFAULT, ...raw, layers: { ...DEFAULT.layers, ...raw.layers }, layout: raw.layout === 'real' ? 'real' : 'simple', view: raw.view === 'tree' ? 'tree' : 'list', lang: isLang(raw.lang) ? raw.lang : undefined, learned: Array.isArray(raw.learned) ? raw.learned : [], raising: isRaising(raw.raising) ? raw.raising : undefined, young: isYoung(raw.young) ? raw.young : undefined, clock: typeof raw.clock === 'number' ? raw.clock : undefined, raised: Array.isArray(raw.raised) ? raw.raised : undefined, goal: typeof raw.goal?.id === 'string' ? raw.goal : undefined }
    }
  } catch { /* armazenamento indisponível ou corrompido: começa do zero */ }
  return DEFAULT
}

export function useSaved() {
  const [saved, setSaved] = useState<Saved>(load)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* sem espaço ou modo privado */ }
  }, [saved])
  // Com o mapa aberto em duas abas, a outra acompanha. Sem isso, a mais antiga gravaria por cima da mais nova.
  useEffect(() => {
    const sync = (e: StorageEvent) => { if (e.key === KEY && e.newValue) setSaved(load()) }
    addEventListener('storage', sync)
    return () => removeEventListener('storage', sync)
  }, [])
  const patch = useCallback((p: Partial<Saved>) => setSaved((s) => ({ ...s, ...p })), [])
  return [saved, patch] as const
}

const readHash = (valid: (id: string) => boolean) => {
  const id = decodeURIComponent(location.hash.slice(1))
  return valid(id) ? id : null
}

/** A tela aberta fica na URL, e o botão Voltar do navegador fecha o painel. */
export function useSelection(valid: (id: string) => boolean) {
  const [id, setId] = useState<string | null>(() => readHash(valid))
  useEffect(() => {
    const sync = () => setId(readHash(valid))
    addEventListener('popstate', sync)
    addEventListener('hashchange', sync)
    return () => { removeEventListener('popstate', sync); removeEventListener('hashchange', sync) }
  }, [valid])
  const open = useCallback((next: string) => {
    if (readHash(valid)) history.replaceState(history.state, '', '#' + next)
    else history.pushState({ drawer: true }, '', '#' + next)
    setId(next)
  }, [valid])
  const close = useCallback(() => {
    if (history.state?.drawer) history.back()
    else history.replaceState(null, '', location.pathname + location.search)
    setId(null)
  }, [])
  return { id, open, close }
}
