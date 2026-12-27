// Gera src/data/exits.json: de que ponto da borda de cada tela sai cada passagem.
// Fonte: github.com/fliegenfuerst/dw1 (items2/js/maps.js, campo adjacentMaps), lido como texto.
// Uso: node scripts/build-exits.mjs <arquivo baixado>
import fs from 'node:fs'
import { TILES } from '../src/data/world.ts'

if (!process.argv[2]) throw new Error('Informe o arquivo maps.js baixado.')
const text = fs.readFileSync(process.argv[2], 'utf8')
const maps = JSON.parse(text.slice(text.indexOf('['), text.lastIndexOf(']') + 1).replace(/,(\s*[\]}])/g, '$1'))
const nameOf = new Map(maps.map((m) => [m.id, m.internalName]))
const tileOf = new Map(TILES.flatMap((t) => [...t.codes, t.id].map((c) => [c, t.id])))
// Variantes da mesma tela com outro nome de arquivo.
tileOf.set('TWNA01', 'TWNA')

const SIDE = { Up: 'U', Bottom: 'D', Left: 'L', Right: 'R', Roght: 'R', Center: 'C' }
const short = (d) => (/^(Up|Bottom|Left|R[io]ght)(Center|Up|Bottom|Left|Right)/.exec(d) ?? []).slice(1).map((x) => SIDE[x]).join('')
const exits = {}
for (const m of maps) {
  const from = tileOf.get(m.internalName)
  if (!from) continue
  for (const a of m.adjacentMaps ?? []) {
    const to = tileOf.get(nameOf.get(a.id))
    if (!to || to === from || !short(a.direction)) continue
    exits[from] ??= {}
    exits[from][to] ??= short(a.direction)
  }
}
const lines = Object.entries(exits).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
fs.writeFileSync('src/data/exits.json', `{\n${lines.join(',\n')}\n}\n`)
console.log(Object.keys(exits).length, 'telas com saídas')
