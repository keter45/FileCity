// Leitor do save do Reloaded, com um save montado aqui. Uso: npm test
import assert from 'node:assert/strict'
import { build } from './build-save.mjs'
import { NANIMON_IDS } from '../src/data/objectives.ts'
import { TILE_BY_ID } from '../src/data/world.ts'
import screens from '../src/data/save-screens.json' with { type: 'json' }
import { mergeSave, readSave, SaveError } from '../src/lib/save.ts'
import { firstLook, lookAgain } from '../src/lib/liveSave.ts'
import { prosperity } from '../src/lib/progress.ts'

const fails = (bytes, problem) => assert.throws(() => readSave(bytes), (e) => e instanceof SaveError && e.problem === problem)

// Patamon com Agumon e Betamon recrutados, vara de pesca e os dois chutes que ocupam dois números.
const save = readSave(build({ at: 7, recruits: [3, 4], flags: [45, 512 + 2, 512 + 31], moves: [0, 44, 48, 49, 55, 57], shorts: { 0x1da: 8, 0x1dc: 15, 0x208: 58, 0x20a: -20, 0x222: 9, 0x232: 2, 0x234: 7, 0x236: 64, 0x270: 61, 0x272: 52, 0x274: 66, 0x276: 37, 0x280: 841, 0x282: 413 } }))
assert.deepEqual(save, {
  at: 7000,
  player: 'Tai', hours: 8, minutes: 15, species: 'Patamon', partner: 'Patamon', young: undefined, clock: 64, raised: ['Koromon', 'Patamon'], done: ['agumon', 'betamon', 'fishrod'], tile: 'TRAI00',
  learned: ['fire-tower', 'dynamite-kick', 'odor-spray', 'horizontal-kick'],
  raising: { hp: 841, mp: 413, off: 61, def: 52, spd: 66, brn: 37, disc: 58, happy: -20, techs: null, weight: 9, care: 2, battles: 7 },
})
const baby = readSave(build({ species: 2, shorts: { 0x222: 9, 0x236: 10, 0x280: 841 } }))
assert.deepEqual([baby.species, baby.partner, baby.young, baby.clock, baby.raising.hp, baby.raising.weight], ['Koromon', undefined, 'Koromon', 10, 841, 9])
// Na forma final não há mais o que preencher.
const last = readSave(build({ species: 12 }))
assert.deepEqual([last.partner, last.young, last.raising], ['MetalGreymon', undefined, undefined])

// Arquivos errados.
fails(new Uint8Array(10), 'type')
fails(new TextEncoder().encode('{"done":[]}'.padEnd(5000)), 'type')
fails(build().fill(2, 8, 9), 'version')
fails(build().fill(9, 500, 501), 'damaged')
fails(build().subarray(0, 2000), 'damaged')
fails(build({ species: 114 }), 'empty')

// Todos os recrutas do jogo levam o mapa a 100 PP, sem sobrar nem faltar.
const all = Array.from({ length: 56 }, (_, i) => i + 3)
assert.equal(prosperity(new Set(mergeSave(readSave(build({ recruits: all })), new Set()).done)), 100)
// Anteriores obrigatórios entram; o que a pessoa marcou à mão fica; recruta que o save não tem sai.
const merged = mergeSave(readSave(build({ recruits: [9] })), new Set(['palmon', 'ogre1', 'bau-qualquer', ...NANIMON_IDS]))
assert.ok(['meramon', 'ogre1', 'bau-qualquer'].every((id) => merged.done.includes(id)))
assert.ok(merged.removed.includes('palmon') && !NANIMON_IDS.every((id) => merged.done.includes(id)))
assert.ok(screens.length === 255 && screens.every((id) => id === null || TILE_BY_ID.has(id)))

// Acompanhamento: a pasta de mentira muda entre uma leitura e outra. A data do arquivo fica parada, como no Firefox.
const disk = new Map()
const put = (slot, at, options) => disk.set(slot, new File([options instanceof Uint8Array ? options : build({ at, ...options })], `${slot}.dw1save`, { lastModified: 1 }))
const folder = async () => [...disk.values()]
await assert.rejects(firstLook(folder), (e) => e.problem === 'none')
const hours = (h) => ({ shorts: { 0x1da: h } })
put('slot-01', 9, { species: 114 }); put('slot-02', 1, { recruits: [4] }); put('slot-03', 5, { recruits: [3], ...hours(8) })
let live = await firstLook(folder)
assert.deepEqual([live.slot, live.game.done, live.game.at], ['slot-03', ['agumon'], 5000])
assert.equal(await lookAgain(live), null)
// Gravação pela metade espera a próxima leitura.
put('slot-03', 10, build().subarray(0, 900))
assert.equal(await lookAgain(live), null)
put('slot-03', 11, { recruits: [3, 4], ...hours(9) })
live = await lookAgain(live)
assert.deepEqual([live.slot, live.game.done], ['slot-03', ['agumon', 'betamon']])
// Outra partida em outro slot não interfere. A mesma partida salva em outro slot continua.
put('slot-02', 12, { recruits: [5], ...hours(30) })
assert.equal(await lookAgain(live), null)
put('slot-01', 13, { recruits: [3, 4, 9], ...hours(10) })
live = await lookAgain(live)
assert.equal(live.slot, 'slot-01')
put('slot-01', 14, { name: 'Mimi' })
assert.equal(await lookAgain(live), 'other')
disk.delete('slot-01')
await assert.rejects(lookAgain(live), /gone/)
console.log('ok: save do Reloaded lido e acompanhado, com arquivos errados recusados')
