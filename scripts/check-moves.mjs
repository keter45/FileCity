// Confere o modo Golpes: dados completos e só lugares abertos na lista.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { OBJECTIVES, OBJ_BY_ID } from '../src/data/objectives.ts'
import { TILE_BY_ID } from '../src/data/world.ts'
import { accessOf } from '../src/lib/access.ts'
import { FOES, MOVES, MOVE_BY_ID, PARTNERS, PARTNER_BY_ID, movesOf, spotsOf, teachersOf } from '../src/lib/moves.ts'
import { prosperity, statusOf } from '../src/lib/progress.ts'

assert.equal(MOVE_BY_ID.size, MOVES.length)
for (const m of MOVES) {
  assert(teachersOf(m.id).length, `ninguém ensina ${m.name}`)
  for (const p of m.by) assert(PARTNER_BY_ID.has(p), `${m.name}: ${p}`)
}
for (const p of PARTNERS) assert(movesOf(p).length, `${p.id} sem golpes`)
for (const name of new Set([...PARTNERS.map((p) => p.id), ...FOES.map((f) => f.name)])) assert(fs.existsSync(`public/assets/stickers/digimon/${name}.png`), `sem ícone: ${name}`)
for (const f of FOES) {
  assert(f.at.length && f.at.every((a) => TILE_BY_ID.has(a.tile)), f.name)
  for (const id of f.event ?? []) assert(OBJ_BY_ID.has(id), id)
}

const worldOf = (ids) => {
  const done = new Set(ids)
  const pp = prosperity(done)
  const access = accessOf(done, pp)
  return { access, statuses: new Map(OBJECTIVES.map((o) => [o.id, statusOf(o, done, pp, access)])) }
}
const has = (list, name, tile) => list.some((f) => f.name === name && f.at.some((a) => a.tile === tile))
const start = worldOf([])
const all = worldOf(OBJECTIVES.map((o) => o.id))
for (const p of PARTNERS) for (const f of spotsOf(FOES, p, start).open) for (const a of f.at) assert(start.access.reached.has(a.tile), `${f.name} em área fechada`)
// Luta única: aparece enquanto dá para lutar e some depois de vencida.
const agumon = PARTNER_BY_ID.get('Agumon')
assert(has(spotsOf(FOES, agumon, start).open, 'Palmon', 'MAYO03'))
assert(!has(spotsOf(FOES, agumon, worldOf(['palmon'])).open, 'Palmon', 'MAYO03'))
// Ice Sanctuary só recebe Vacina, e a mansão só recebe Vírus.
const regions = (id) => new Set(spotsOf(FOES, PARTNER_BY_ID.get(id), all).open.flatMap((f) => f.at.map((a) => TILE_BY_ID.get(a.tile).region)))
assert(regions('Agumon').has('ice') && !regions('Agumon').has('mansion'))
assert(regions('Devimon').has('mansion') && !regions('Devimon').has('ice'))
console.log(`ok: ${MOVES.length} golpes, ${PARTNERS.length} parceiros, ${FOES.length} inimigos que ensinam`)
