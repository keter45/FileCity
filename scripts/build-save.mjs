// Monta um save do Reloaded para os testes.
import { crc32 } from 'node:zlib'

export function build({ species = 31, recruits = [], flags = [], moves = [], shorts = {}, screen = 112, name = 'Tai', at = 0 } = {}) {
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
  file.writeUInt32LE(1, 8); file.writeUInt32LE(0xf00, 12); file.writeUInt32LE(crc32(save), 16); file.writeUInt32LE(at, 20)
  return new Uint8Array(file)
}
