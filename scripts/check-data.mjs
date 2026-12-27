// Verifica se os dados do mapa são coerentes. Uso: npm test
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { EDGES, REGION_BY_ID, REGIONS, TILE_BY_ID, TILES, TRAVEL } from '../src/data/world.ts'
import { OBJECTIVES, OBJ_BY_ID, PHASES } from '../src/data/objectives.ts'
import { accessOf, gateFor } from '../src/lib/access.ts'
import { prosperity, statusOf, suggestions, withPrerequisites } from '../src/lib/progress.ts'

const has = (p) => fs.existsSync('public/assets/' + p)
assert.equal(TILE_BY_ID.size, TILES.length, 'ids de tela repetidos')
assert.equal(OBJ_BY_ID.size, OBJECTIVES.length, 'ids de objetivo repetidos')
for (const t of TILES) {
  assert(REGION_BY_ID.has(t.region), t.id)
  assert(has(`screens/${t.img}.webp`) && has(`screens/${t.img}.t.webp`), 'sem imagem: ' + t.id)
}
for (let i = 0; i < TILES.length; i++) for (let j = i + 1; j < TILES.length; j++) {
  const [a, b] = [TILES[i], TILES[j]]
  assert(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) >= 0.99, `telas coladas: ${a.id} ${b.id}`)
}
// Nenhuma linha pode passar por cima de uma tela que não liga.
const HALF = 0.37
for (const e of [...EDGES]) {
  const a = TILE_BY_ID.get(e.a), b = TILE_BY_ID.get(e.b)
  assert(a && b, `aresta inválida ${e.a} ${e.b}`)
  const pts = [[a.x, a.y], ...(e.via ?? []), [b.x, b.y]]
  for (let i = 1; i < pts.length; i++) {
    const [[x1, y1], [x2, y2]] = [pts[i - 1], pts[i]]
    if (x1 !== x2 && y1 !== y2) console.warn('diagonal', e.a, e.b)
    for (const t of TILES) {
      if (t === a || t === b) continue
      const hit = Math.min(x1, x2) < t.x + HALF && Math.max(x1, x2) > t.x - HALF && Math.min(y1, y2) < t.y + HALF && Math.max(y1, y2) > t.y - HALF
      assert(!hit, `linha ${e.a}-${e.b} cruza ${t.id}`)
    }
  }
}
for (const t of TRAVEL) assert(TILE_BY_ID.has(t.a) && TILE_BY_ID.has(t.b))
const linked = new Set([...EDGES, ...TRAVEL].flatMap((e) => [e.a, e.b]))
console.log('telas sem ligação:', TILES.filter((t) => !linked.has(t.id)).map((t) => t.id))
for (const o of OBJECTIVES) {
  assert(TILE_BY_ID.has(o.tile), o.id)
  assert(PHASES[o.phase], o.id)
  if (o.digi) assert(has(`digimon/${o.digi}.png`), 'sprite ' + o.digi)
  if (o.digi) assert(has(`stickers/digimon/${o.digi}.png`), 'adesivo ' + o.digi)
  if (o.item) assert(has(`items/${o.item}.png`), 'ícone ' + o.item)
  for (const n of [...(o.needs ?? []), ...(o.anyOf ?? []), ...(o.implies ?? [])]) assert(OBJ_BY_ID.has(n), `${o.id} -> ${n}`)
}
// A rota sugerida precisa ser jogável na ordem em que está escrita.
const done = new Set()
for (const o of OBJECTIVES) {
  assert.equal(statusOf(o, done, prosperity(done)), 'ready', `rota trava em ${o.id} com ${prosperity(done)} PP`)
  done.add(o.id)
}
// Seguir só as sugestões também precisa terminar tudo.
const run = new Set()
for (let i = 0; i < OBJECTIVES.length; i++) { const [n] = suggestions(run, prosperity(run), 1); assert(n, 'sugestões acabaram antes'); run.add(n.id) }
assert.equal(run.size, OBJECTIVES.length)
assert.deepEqual(new Set(withPrerequisites('shellmon', new Set())), new Set(['shellmon', 'ogre2', 'ogre1']))
// Névoa: o começo é pequeno, a borda nunca está liberada e tudo abre no fim.
const start = accessOf(new Set(), 0)
assert.deepEqual([...start.frontier.keys()].sort(), ['BETL01', 'LEOM02', 'MGEN01', 'MIHA00', 'TROP00', 'TUNN07'])
for (const id of start.frontier.keys()) assert(!start.reached.has(id))
for (const t of TILES) assert(TILE_BY_ID.has(gateFor(t.id, start)))
assert.equal(gateFor('GIAS03', start), 'TUNN07')
assert.equal(gateFor('OGRE11', start), 'TROP00')
assert(accessOf(new Set(['coelamon']), 2).frontier.has('GCAN09'), 'a ponte invisível abre com 6 PP')
const end = accessOf(done, prosperity(done))
assert.deepEqual(TILES.filter((t) => !end.reached.has(t.id)).map((t) => t.id), [], 'telas que nunca abrem')
for (const e of [...EDGES, ...TRAVEL]) for (const x of e.opens ?? []) assert(typeof x === 'number' || OBJ_BY_ID.has(x), `passagem ${e.a}-${e.b}: ${x}`)
console.log(`névoa: ${start.reached.size} telas abertas no começo, ${start.frontier.size} passagens fechadas`)
const recruits = OBJECTIVES.filter((o) => o.kind === 'recruit')
console.log(`ok: ${TILES.length} telas, ${REGIONS.length} regiões, ${EDGES.length} ligações, ${recruits.length} recrutas, ${prosperity(done)} PP no total`)

// Posição real: toda tela tem lugar próprio, e todo caminho liga as duas telas dele.
const real = JSON.parse(fs.readFileSync('src/data/layout-real.json', 'utf8'))
const { DRAWN, SUB } = await import('../src/lib/exits.ts')
const spots = new Set(Object.values(real.tiles).map(String))
const badReal = []
if (TILES.some((t) => !real.tiles[t.id])) badReal.push('tela sem posição')
if (spots.size !== TILES.length) badReal.push('duas telas no mesmo lugar')
for (const e of DRAWN) {
  const r = real.routes[`${e.a}-${e.b}`]
  const touches = (p, id) => Math.max(Math.abs(p[0] - real.tiles[id][0] * SUB), Math.abs(p[1] - real.tiles[id][1] * SUB)) === 2
  if (!r || !touches(r[0], e.a) || !touches(r[r.length - 1], e.b)) badReal.push(`caminho ${e.a}-${e.b}`)
}
if (badReal.length) { console.error('posição real:', badReal); process.exit(1) }
console.log(`ok: posição real com ${spots.size} telas e ${DRAWN.length} caminhos`)
