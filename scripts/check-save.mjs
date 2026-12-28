// Leitor do save do Reloaded, com um save montado aqui. Uso: npm test
import assert from 'node:assert/strict'
import { crc32 } from 'node:zlib'
import { NANIMON_IDS } from '../src/data/objectives.ts'
import { TILE_BY_ID } from '../src/data/world.ts'
import screens from '../src/data/save-screens.json' with { type: 'json' }
import { mergeSave, readSave, SaveError } from '../src/lib/save.ts'
import { prosperity } from '../src/lib/progress.ts'

function build({ species = 31, recruits = [], flags = [], moves = [], shorts = {}, screen = 112, name = 'Tai' } = {}) {
  const file = Buffer.alloc(32 + 0xf00 + 40, 0x7b)
  file.fill(0, 0, 32 + 0xf00)
  const save = file.subarray(32, 32 + 0xf00)
  save.writeInt32LE(species, 0x1b8)
  for (const n of moves) save[0x1bc + (n >> 3)] |= 1 << (n & 7)
  for (const n of [...recruits.map((r) => 200 + r), ...flags]) save[0x385 + (n >> 3)] |= 1 << (n & 7)
  for (const [at, n] of Object.entries(shorts)) save.writeInt16LE(n, Number(at))
  save.write(name, 0x467, 'latin1')
  save[0x49a] = screen
  file.write('DW1SAVE\0', 0, 'latin1')
  file.writeUInt32LE(1, 8); file.writeUInt32LE(0xf00, 12); file.writeUInt32LE(crc32(save), 16)
  return new Uint8Array(file)
}
const fails = (bytes, problem) => assert.throws(() => readSave(bytes), (e) => e instanceof SaveError && e.problem === problem)

// Patamon com Agumon e Betamon recrutados, vara de pesca e os dois chutes que ocupam dois números.
const save = readSave(build({ recruits: [3, 4], flags: [45], moves: [0, 44, 48, 49, 55, 57], shorts: { 0x1da: 8, 0x1dc: 15, 0x208: 58, 0x20a: -20, 0x222: 9, 0x232: 2, 0x234: 7, 0x270: 61, 0x272: 52, 0x274: 66, 0x276: 37, 0x280: 841, 0x282: 413 } }))
assert.deepEqual(save, {
  player: 'Tai', hours: 8, minutes: 15, species: 'Patamon', partner: 'Patamon', done: ['agumon', 'betamon', 'fishrod'], tile: 'TRAI00',
  learned: ['fire-tower', 'dynamite-kick', 'odor-spray', 'horizontal-kick'],
  raising: { hp: 841, mp: 413, off: 61, def: 52, spd: 66, brn: 37, disc: 58, happy: -20, techs: null, weight: 9, care: 2, battles: 7 },
})
const baby = readSave(build({ species: 2 }))
assert.equal(baby.species, 'Koromon'); assert.equal(baby.partner, undefined); assert.equal(baby.raising, undefined)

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
console.log('ok: save do Reloaded lido, com arquivos errados recusados')
