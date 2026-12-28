// Confere o modo Evolução com exemplos conhecidos do jogo.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { PARTNER_BY_ID, PARTNERS } from '../src/lib/moves.ts'
import { EVENTS, eggId, FAMILIES, layoutOf, nextOf, prevOf, stageOf, STAGES, TREE_IDS } from '../src/lib/tree.ts'
import { UI } from '../src/i18n/ui.ts'
import { goalAfter } from '../src/lib/store.ts'
import { isYoung, kidOf, raceOf, ROOKIES } from '../src/lib/young.ts'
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

// Árvore: todos aparecem, a partir dos 4 ovos se chega a cada um que não depende de um evento, e nenhum cartão cobre outro.
assert.equal(TREE_IDS.length, PARTNERS.length + 12)
const reached = new Set(FAMILIES.map((f) => eggId(f.egg)))
for (const id of reached) for (const x of nextOf(id)) reached.add(x)
for (const id of TREE_IDS) {
  assert(fs.existsSync(`public/assets/stickers/digimon/${id}.png`), `sem ícone: ${id}`)
  if (!EVENTS.includes(id) && !['Monzaemon', 'Etemon', 'Digitamamon'].includes(id)) assert(reached.has(id), `sem caminho desde o ovo: ${id}`)
  for (const x of nextOf(id)) assert(prevOf(x).includes(id) && STAGES.indexOf(stageOf(x)) >= STAGES.indexOf(stageOf(id)), `${id} → ${x}`)
  for (const room of [300, 720, 1010, 1500]) {
    const { nodes, edges, width, height } = layoutOf(id, room)
    assert.equal(new Set(nodes.map((n) => n.id)).size, nodes.length)
    for (const a of nodes) {
      assert(a.x >= 0 && a.y >= 0 && a.x + a.w <= width && a.y + a.h <= height, `${a.id} fora da árvore de ${id}`)
      for (const b of nodes) assert(a === b || a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${a.id} cobre ${b.id} na árvore de ${id}`)
    }
    assert(edges.every((e) => !/NaN|undefined/.test(e.d)))
  }
}
assert.deepEqual(prevOf('Garurumon'), ['Gabumon', 'Penguinmon'])
// Linha seguida: ao virar o do meio, o alvo passa a ser o final. Outra evolução ou alvo secreto encerra.
const line = { id: 'Kuwagamon', secret: false, then: 'Piximon' }
assert.deepEqual(goalAfter(line, 'Kuwagamon'), { id: 'Piximon', secret: false })
for (const [goal, id] of [[line, 'Vegiemon'], [{ ...line, secret: true }, 'Kuwagamon'], [{ id: 'Kuwagamon', secret: false }, 'Kuwagamon'], [undefined, 'Agumon']]) assert.equal(goalAfter(goal, id), undefined)
for (const ui of Object.values(UI)) for (const id of EVENTS) assert(ui.evolve.tree.event[id], `sem texto: ${id}`)

// Treinamento: ganha quem pede o status mais alto. HP e MP valem um décimo.
for (const f of FAMILIES) {
  assert(isYoung(f.baby) && isYoung(f.kid) && kidOf(f.baby) === f.kid && f.rookies.every((x) => !isYoung(x)))
  assert.deepEqual(ROOKIES[f.kid].map(([x]) => x).sort(), [...f.rookies].sort())
}
const race = (kid, x, raised = []) => raceOf(kid, me(kid, x), new Set(raised)).winner?.id ?? null
const strong = { hp: 841, mp: 413, off: 61, def: 52, spd: 66, brn: 37 }
assert.equal(race('Koromon', { ...strong, weight: 9 }), 'Agumon')
assert.equal(race('Koromon', { ...strong, spd: 90, weight: 9 }), 'Gabumon')
assert.equal(race('Botamon', { ...strong, spd: 90, weight: 9 }), 'Gabumon')
// Dentro do peso, o inédito ganha um ponto, e o empate fica com o primeiro da ordem do jogo. Fora dele, só o status mais alto serve.
assert.equal(race('Koromon', { ...strong, spd: 90, weight: 15 }, ['Gabumon']), 'Agumon')
assert.equal(race('Koromon', { ...strong, weight: 15 }, ['Agumon']), 'Agumon')
assert.equal(race('Koromon', { ...strong, weight: 21 }, ['Agumon']), 'Agumon')
// Ataque não serve a nenhum dos dois de Tanemon.
assert.equal(race('Tanemon', { off: 90, weight: 9 }), null)
assert.equal(race('Tanemon', { off: 90, weight: 10 }), 'Palmon')
assert.equal(race('Koromon', { weight: 15 }), null)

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
// Quem já foi criado não passa na frente de um inédito que vem antes.
const pair = (...names) => names.map((id) => ({ evo: evolutionsOf(p('Agumon')).find((e) => e.id === id), enabled: true }))
const quick = me('Agumon', { hp: 5000, off: 100, def: 500, spd: 100, brn: 100 })
assert.equal(winnerOf(pair('Greymon', 'Tyrannomon'), quick).id, 'Tyrannomon')
assert.equal(winnerOf(pair('Greymon', 'Tyrannomon'), quick, new Set(['Tyrannomon'])).id, 'Greymon')

assert.equal(techCount(new Set(['dynamite-kick', 'fire-tower'])), 3)
const start = me('Agumon', { weight: 30 })
for (let i = 0; i < 20; i++) { const id = drawGoal(p('Agumon'), start, 'Greymon', () => i / 20); assert(!['Greymon', 'Meramon', 'Birdramon'].includes(id)) }
console.log(`ok: ${EVOLVERS.length} parceiros com evolução, faixas e prioridade conferidas`)
