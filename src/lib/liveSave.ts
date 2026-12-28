// Acompanha o save enquanto a aba está aberta. A pessoa arrasta o arquivo (ou a pasta) uma vez, e a página relê o que recebeu.
// O acesso permanente dos navegadores (showOpenFilePicker) não serve: o Chrome bloqueia tudo em %APPDATA%.
import { useCallback, useEffect, useRef, useState } from 'react'
import { readSave, SaveError, TOO_BIG, type GameSave } from './save.ts'

/** Devolve os saves como estão agora no disco. */
export type Source = () => Promise<File[]>
export interface Live {
  source: Source
  /** arquivo que está sendo acompanhado, como `slot-03` */
  slot: string
  game: GameSave
  /** versão já lida de cada arquivo */
  seen: ReadonlyMap<string, string>
}
export type Stopped = 'gone' | 'other'

const EVERY = 2000
/** Leituras seguidas sem achar o arquivo antes de desistir. Trocar o arquivo ao salvar pode falhar uma vez. */
const MISSES = 4
const SAVE = /\.dw1save$/i
interface Read { slot: string; bytes: Uint8Array; stamp: string; at: number }
/** O cabeçalho do save traz a assinatura do conteúdo e a hora. A data do arquivo não serve: ao arrastar um arquivo só, o Firefox a congela. */
async function readAll(files: File[]): Promise<Read[]> {
  const all = await Promise.all(files.map(async (f) => {
    if (f.size > TOO_BIG) throw new SaveError('type')
    const bytes = new Uint8Array(await f.arrayBuffer())
    const at = bytes.length < 32 ? 0 : new DataView(bytes.buffer).getUint32(20, true)
    return { slot: f.name.replace(SAVE, ''), bytes, at, stamp: `${bytes.length}:${bytes.subarray(0, 32).join()}` }
  }))
  return all.sort((a, b) => b.at - a.at)
}

const fileOf = (e: FileSystemFileEntry) => new Promise<File>((ok, no) => e.file(ok, no))
async function childrenOf(dir: FileSystemDirectoryEntry): Promise<FileSystemEntry[]> {
  const reader = dir.createReader(), all: FileSystemEntry[] = []
  // Cada chamada devolve só uma parte da pasta.
  for (;;) {
    const part = await new Promise<FileSystemEntry[]>((ok, no) => reader.readEntries(ok, no))
    if (!part.length) return all
    all.push(...part)
  }
}
async function savesIn(dir: FileSystemDirectoryEntry): Promise<File[]> {
  const inside = await childrenOf(dir)
  const saves = inside.filter((e) => e.isFile && SAVE.test(e.name)) as FileSystemFileEntry[]
  if (saves.length) return Promise.all(saves.map(fileOf))
  // Arrastou a pasta do jogo em vez da pasta dos saves.
  const sub = inside.find((e) => e.isDirectory && e.name.toLowerCase() === 'saves')
  return sub ? savesIn(sub as FileSystemDirectoryEntry) : []
}

/** Precisa ser chamada durante o evento de soltar: depois dele o navegador esvazia a lista. */
export function sourceOf(data: DataTransfer): Source | null {
  const entries = [...data.items].map((i) => i.webkitGetAsEntry?.()).filter((e) => !!e)
  if (!entries.length) return null
  return async () => (await Promise.all(entries.map((e) => (e.isDirectory ? savesIn(e as FileSystemDirectoryEntry) : fileOf(e as FileSystemFileEntry).then((f) => [f]))))).flat()
}

/** O save mais recente que dá para ler. */
export async function firstLook(source: Source): Promise<Live> {
  const files = await readAll(await source())
  if (!files.length) throw new SaveError('none')
  let problem: unknown
  for (const f of files) {
    try { return { source, slot: f.slot, game: readSave(f.bytes), seen: new Map(files.map((x) => [x.slot, x.stamp])) } } catch (e) { problem ??= e }
  }
  throw problem
}

const played = (g: GameSave) => g.hours * 60 + g.minutes
/** Outro slot só é seguido se continuar a mesma partida: mesmo jogador, mais tempo de jogo e nenhum recruta a menos. */
const continues = (next: GameSave, before: GameSave) => next.player === before.player && played(next) >= played(before) && before.done.every((id) => next.done.includes(id))
/** O mesmo slot passou a guardar outra partida. */
const replaced = (next: GameSave, before: GameSave) => next.player !== before.player || (before.done.length > 0 && !before.done.some((id) => next.done.includes(id)))

/** Relê os arquivos. `null` quando nada mudou no jogo acompanhado. */
export async function lookAgain(last: Live): Promise<Live | 'other' | null> {
  const files = await readAll(await last.source())
  if (!files.some((f) => f.slot === last.slot)) throw new Error('gone')
  const seen = new Map(last.seen)
  let found: Live | 'other' | null = null
  for (const f of files) {
    if (seen.get(f.slot) === f.stamp) continue
    let game: GameSave
    // O jogo pode estar no meio da gravação: não marca como lido e tenta de novo na próxima vez.
    try { game = readSave(f.bytes) } catch { continue }
    seen.set(f.slot, f.stamp)
    if (found) continue
    if (f.slot === last.slot && replaced(game, last.game)) found = 'other'
    else if (f.slot === last.slot || continues(game, last.game)) found = { ...last, slot: f.slot, game }
  }
  return found && found !== 'other' ? { ...found, seen } : found
}

export function useLiveSave(onGame: (game: GameSave, before: GameSave) => void, onStop: (why: Stopped) => void) {
  const [live, setLive] = useState<Live | null>(null)
  const last = useRef<Live | null>(null)
  const heard = useRef({ onGame, onStop })
  useEffect(() => { heard.current = { onGame, onStop } })
  const follow = useCallback((next: Live | null) => { last.current = next; setLive(next) }, [])

  const source = live?.source
  useEffect(() => {
    if (!source) return
    let misses = 0, busy = false, over = false
    const stop = (why: Stopped) => { follow(null); heard.current.onStop(why) }
    const check = async () => {
      const before = last.current
      if (busy || !before) return
      busy = true
      try {
        const next = await lookAgain(before)
        if (over) return
        misses = 0
        if (next === 'other') stop('other')
        else if (next) { follow(next); heard.current.onGame(next.game, before.game) }
      } catch { if (!over && ++misses >= MISSES) stop('gone') } finally { busy = false }
    }
    const timer = setInterval(check, EVERY)
    // Aba em segundo plano tem o relógio desacelerado: ao voltar, lê na hora.
    document.addEventListener('visibilitychange', check)
    addEventListener('focus', check)
    return () => { over = true; clearInterval(timer); document.removeEventListener('visibilitychange', check); removeEventListener('focus', check) }
  }, [source, follow])
  return { live, follow }
}
