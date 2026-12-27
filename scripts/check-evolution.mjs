// Confere o modo Evolução com exemplos conhecidos do jogo.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { PARTNER_BY_ID } from '../src/lib/moves.ts'
import { checkOf, drawGoal, EVOLVERS, evolutionsOf, fallbackOf, freshFor, inBand, readingOf, techCount, winnerOf, zoneOf } from '../src/lib/evolution.ts'

const p = (id) => PARTNER_BY_ID.get(id)
const me = (id, x) => ({ ...freshFor(id), ...x })
const ids = (list) => list.map((c) => c.evo.id)

for (const x of EVOLVERS) {
  for (const id of [...evolutionsOf(x).map((e) => e.id), fallbackOf(x).id]) assert(fs.existsSync(`public/assets/stickers/digimon/${id}.png`), `sem ícone: ${id}`)
  // A tabela da zona segura tem de concordar com o cálculo de cada evolução.
  const zone = zoneOf(x)
  for (let care = 0; care <= 20; care++) for (let weight = 0; weight <= 80; weight++) {
    const want = evolutionsOf(x).filter((e) => { const s = checkOf(e, me(x.id, { care, weight }), x).states; return s.care === 'ok' && s.weight === 'ok' }).map((e) => e.id).sort()
    const row = zone.rows.filter((r) => care >= r.from && (r.to === null || care <= r.to))
    assert.equal(row.length, 1)
    const got = [...new Set(row[0].cells.filter((_, i) => inBand(zone.bands[i], weight)).flat().map((e) => e.id))].sort()
    assert.deepEqual(got, want, `${x.id}: peso ${weight}, falhas ${care}`)
  }
}

// Limites que levam a Numemon.
assert.deepEqual(zoneOf(p('Agumon')).weights, [[15, 45]])
assert.deepEqual(zoneOf(p('Agumon')).badCare, [])
assert.deepEqual(zoneOf(p('Elecmon')).weights, [[15, 35]])
assert.deepEqual(zoneOf(p('Elecmon')).badCare, [{ from: 2, to: 2 }])
assert.deepEqual(zoneOf(p('Palmon')).weights, [[5, 15], [25, 45]])

assert.deepEqual(zoneOf(p('Numemon')).badCare, [{ from: 1, to: null }])

// Passar do limite manda para o fim, mas 3 dos 4 critérios ainda bastam.
const heavy = readingOf(p('Agumon'), me('Agumon', { weight: 30 }))
assert.deepEqual(ids(heavy.over).sort(), ['Birdramon', 'Meramon'])
const all = { hp: 2000, mp: 2000, off: 200, def: 200, spd: 200, brn: 200 }
assert(readingOf(p('Agumon'), me('Agumon', { ...all, weight: 60 })).open.some((c) => c.evo.id === 'Tyrannomon'))
assert.equal(readingOf(p('Agumon'), me('Agumon', { weight: 60 })).winner, null)
assert.equal(checkOf(evolutionsOf(p('Biyomon'))[0], me('Biyomon', {}), p('Biyomon')).states.bonus, 'ok')

// Exemplo de prioridade do guia de SydMontague: Greymon ganha com 115.
const tie = me('Agumon', { hp: 1600, mp: 900, off: 160, def: 100, spd: 100, brn: 100 })
assert.equal(winnerOf(evolutionsOf(p('Agumon')).filter((e) => ['Greymon', 'Centarumon', 'Monochromon', 'Tyrannomon'].includes(e.id)).map((evo) => ({ evo, enabled: true })), tie).id, 'Greymon')

assert.equal(techCount(new Set(['dynamite-kick', 'fire-tower'])), 3)
const start = me('Agumon', { weight: 30 })
for (let i = 0; i < 20; i++) { const id = drawGoal(p('Agumon'), start, 'Greymon', () => i / 20); assert(!['Greymon', 'Meramon', 'Birdramon'].includes(id)) }
console.log(`ok: ${EVOLVERS.length} parceiros com evolução, faixas e prioridade conferidas`)
