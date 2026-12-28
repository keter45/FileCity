// Lê o save do Digimon World Reloaded (.dw1save) no próprio navegador. O arquivo nunca é enviado.
// Formato do arquivo: github.com/loafykitten/dw1-silicon. Campos do save: github.com/jype0/dw_decomp.
import { NANIMON_IDS, OBJECTIVES, OBJ_BY_ID } from '../data/objectives.ts'
import screens from '../data/save-screens.json' with { type: 'json' }
import { canEvolve, freshFor, type Raising } from './evolution.ts'
import { MOVES, PARTNER_BY_ID } from './moves.ts'
import { withPrerequisites, type Done } from './progress.ts'
import { isYoung } from './young.ts'

/** `empty`: partida criada, mas ainda sem Digimon parceiro. `none`: pasta sem nenhum save. */
export type SaveProblem = 'type' | 'version' | 'damaged' | 'empty' | 'none'
export class SaveError extends Error {
  problem: SaveProblem
  constructor(problem: SaveProblem) { super(problem); this.problem = problem }
}
export interface GameSave {
  /** quando o jogo salvou, em milissegundos */
  at: number
  player: string
  /** tempo de jogo */
  hours: number
  minutes: number
  /** Digimon que está com o jogador, em qualquer nível */
  species: string
  /** objetivos que o save confirma */
  done: string[]
  learned: string[]
  /** parceiro, só a partir de Rookie */
  partner?: string
  /** bebê ou em treinamento */
  young?: string
  /** peso, falhas, status e bônus de quem ainda evolui */
  raising?: Raising
  /** horas desde a última evolução */
  clock: number
  /** todos os que a pessoa já criou nesta partida */
  raised: string[]
  /** tela do mapa em que o jogo foi salvo */
  tile: string | null
}

/** Um save tem menos de 10 KB. Acima disto nem vale ler. */
export const TOO_BIG = 1_000_000
const HEADER = 32
const PAYLOAD = 0xf00
/** Número de cada Digimon no jogo, a partir do 1. */
const SPECIES = ('Botamon Koromon Agumon Betamon Greymon Devimon Airdramon Tyrannomon Meramon Seadramon Numemon MetalGreymon Mamemon Monzaemon Punimon Tsunomon Gabumon Elecmon Kabuterimon Angemon '
  + 'Birdramon Garurumon Frigimon Whamon Vegiemon SkullGreymon MetalMamemon Vademon Poyomon Tokomon Patamon Kunemon Unimon Ogremon Shellmon Centarumon Bakemon Drimogemon Sukamon Andromon '
  + 'Giromon Etemon Yuramon Tanemon Biyomon Palmon Monochromon Leomon Coelamon Kokatorimon Kuwagamon Mojyamon Nanimon Megadramon Piximon Digitamamon Penguinmon Ninjamon '
  + 'Phoenixmon H-Kabuterimon MegaSeadramon WereGarurumon Panjyamon Gigadramon MetalEtemon').split(' ')
/** O sinal de "recrutado" de cada Digimon é este número mais o dele. */
const RECRUITED = 200
const HAS_FISHROD = 45
/** O sinal de "já criado" segue a mesma conta. */
const RAISED = 512
/** Os golpes seguem a ordem do jogo. Dynamite Kick ocupa também o 48, e Horizontal Kick, o 57. */
const SECOND_DYNAMITE = 48

const RECRUITS = OBJECTIVES.filter((o) => o.kind === 'recruit').map((o) => o.id)
const isRecruit = new Set(RECRUITS)

function crc32(data: Uint8Array): number {
  let crc = ~0
  for (const byte of data) {
    crc ^= byte
    for (let i = 0; i < 8; i++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1
  }
  return ~crc >>> 0
}

export function readSave(file: Uint8Array): GameSave {
  if (file.length < HEADER || new TextDecoder().decode(file.subarray(0, 8)) !== 'DW1SAVE\0') throw new SaveError('type')
  const head = new DataView(file.buffer, file.byteOffset, HEADER)
  if (head.getUint32(8, true) !== 1) throw new SaveError('version')
  // O Reloaded guarda dados próprios depois do save. Eles não entram na conta.
  const save = file.subarray(HEADER, HEADER + PAYLOAD)
  if (head.getUint32(12, true) !== PAYLOAD || save.length !== PAYLOAD || crc32(save) !== head.getUint32(16, true)) throw new SaveError('damaged')

  const view = new DataView(save.buffer, save.byteOffset, PAYLOAD)
  const num = (at: number) => view.getInt16(at, true)
  const flag = (n: number) => !!(save[0x385 + (n >> 3)] & (1 << (n & 7)))
  const text = (at: number) => new TextDecoder('shift_jis').decode(save.subarray(at, at + 20)).split('\0')[0].trim()

  const species = SPECIES[view.getInt32(0x1b8, true) - 1]
  if (!species) throw new SaveError('empty')
  const recruited = new Set(SPECIES.filter((_, i) => flag(RECRUITED + i + 1)).map((name) => name.toLowerCase()))
  const learned = MOVES.filter((_, i) => { const n = i < SECOND_DYNAMITE ? i : i + 1; return view.getUint32(0x1bc + (n >> 5) * 4, true) & (1 << (n & 31)) }).map((m) => m.id)
  const partner = PARTNER_BY_ID.get(species)
  return {
    at: head.getUint32(20, true) * 1000,
    player: text(0x467),
    hours: num(0x1da),
    minutes: num(0x1dc),
    species,
    done: [...RECRUITS.filter((id) => recruited.has(id)), ...(recruited.has('nanimon') ? NANIMON_IDS : []), ...(flag(HAS_FISHROD) ? ['fishrod'] : [])],
    learned,
    partner: partner?.id,
    young: isYoung(species) ? species : undefined,
    clock: num(0x236),
    raised: SPECIES.filter((_, i) => flag(RAISED + i + 1)),
    raising: isYoung(species) || (partner && canEvolve(partner)) ? {
      ...freshFor(species),
      off: num(0x270), def: num(0x272), spd: num(0x274), brn: num(0x276), hp: num(0x280), mp: num(0x282),
      disc: num(0x208), happy: num(0x20a), weight: num(0x222), care: num(0x232), battles: num(0x234),
    } : undefined,
    tile: screens[save[0x49a]] ?? null,
  }
}

/** Junta o save ao que já está marcado. O save manda nos recrutas; missões e baús marcados à mão continuam. */
export function mergeSave(save: GameSave, before: Done): { done: string[]; removed: string[] } {
  const done = new Set<string>()
  const add = (id: string) => { for (const x of withPrerequisites(id, done)) done.add(x) }
  save.done.forEach(add)
  const nanimon = NANIMON_IDS.every((id) => before.has(id)) && !NANIMON_IDS.every((id) => done.has(id))
  for (const id of before) {
    if (done.has(id) || isRecruit.has(id) || (nanimon && id === NANIMON_IDS.at(-1))) continue
    if (!OBJ_BY_ID.has(id)) { done.add(id); continue }
    // Etapa que só existe depois de um recruta que o save não tem.
    if (!withPrerequisites(id, done).some((x) => isRecruit.has(x))) add(id)
  }
  return { done: [...done], removed: [...before].filter((id) => !done.has(id)) }
}
