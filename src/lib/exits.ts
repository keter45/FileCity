// Lado real de cada saída. Cada código tem a borda (U, D, L, R) e o ponto nela (C é o meio).
import raw from '../data/exits.json' with { type: 'json' }
import { EDGES, type Edge } from '../data/world.ts'

const EXITS = raw as Record<string, Record<string, string>>
/** Casas da grade fina por casa do mapa, na posição real. */
export const SUB = 6

// Passagens que a fonte não informa em nenhum dos lados.
const EXTRA: Record<string, string> = { 'GCAN03-GCAN06': 'DC', 'GCAN06-GCAN03': 'UC', 'YAKA02-YAKA23': 'DC', 'YAKA23-YAKA02': 'UC', 'YAKA24-YAKA17': 'DC', 'YAKA17-YAKA24': 'UC' }
const OPPOSITE: Record<string, string> = { U: 'D', D: 'U', L: 'R', R: 'L', C: 'C' }
export function sideOf(a: string, b: string): string {
  const own = EXITS[a]?.[b] ?? EXTRA[`${a}-${b}`]
  if (own) return own
  // Só um lado informado: entra pelo lado oposto.
  const other = EXITS[b]?.[a]
  return other ? OPPOSITE[other[0]] + 'C' : 'DC'
}

/** Passagens como são no jogo. A parte de baixo da entrada da lava é que leva à saída e à sala escondida. */
export const DRAWN: Edge[] = [
  ...EDGES.filter((e) => !(e.a === 'TUNN08' && e.b === 'TUNN09')),
  { a: 'TUNN07', b: 'TUNN09' },
  { a: 'TUNN07', b: 'TUNN10' },
  { a: 'GCAN02', b: 'GCAN04', opens: ['ogre2'] },
]
