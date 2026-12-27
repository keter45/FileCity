// Gera src/data/moves.json a partir dos JSON públicos da digiworldwiki.
// Uso: node scripts/build-moves.mjs <pasta com techniques, digimon, digimon_extra, enemy_stats e enemy_by_map .json>
import fs from 'node:fs'
import path from 'node:path'
import { TILES } from '../src/data/world.ts'
import { OBJECTIVES } from '../src/data/objectives.ts'

const dir = process.argv[2]
if (!dir) throw new Error('Informe a pasta com os JSON de origem.')
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f + '.json'), 'utf8'))
const [techniques, digimon, extra, stats, byMap] = ['techniques', 'digimon', 'digimon_extra', 'enemy_stats', 'enemy_by_map'].map(read)
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
const NAME = { 'Inifinity Burn': 'Infinity Burn' }
// Código escrito errado na origem.
const CODE = { FACTO2: 'FACT02' }
// Registros que não são lutas comuns: narrador, versões de fim de jogo e status de enfeite.
const SKIP = (e) => e.isNpc || !e.moves.length || e.name === 'Analogman' || (e.name === 'Machinedramon' && e.hp === 9999)
  || (e.name === 'Airdramon' && e.hp === 300) || (e.name === 'Soulmon' && e.hp === 300)

const partners = digimon.filter((d) => ['ROOKIE', 'CHAMPION', 'ULTIMATE'].includes(d.level))
const finishers = new Set(Object.values(extra).map((x) => x.finisher).filter(Boolean))
const moves = new Map()
for (const t of techniques) {
  if (finishers.has(t.name) || moves.has(t.name)) continue
  const by = partners.filter((p) => t.compatible.includes(p.id)).map((p) => p.id)
  if (by.length) moves.set(t.name, { id: slug(NAME[t.name] ?? t.name), name: NAME[t.name] ?? t.name, type: t.type, power: t.power, mp: t.mp, by })
}

const tileOf = new Map(TILES.flatMap((t) => t.codes.map((c) => [c, t.id])))
const countOf = new Map(byMap.map((b) => [b.map, new Map(b.enemies.map((e) => [e.name, e.count]))]))
// Luta que faz parte de um objetivo só acontece uma vez.
const plain = (f) => (f.name.en ?? f.name).replace(/( ×\d+|,.*)$/, '')
const eventsAt = (tile, name) => OBJECTIVES.filter((o) => o.tile === tile && (o.fights ?? []).some((f) => plain(f) === name)).map((o) => o.id)

const foes = []
for (const e of stats) {
  if (SKIP(e)) continue
  const teaches = [...new Set(e.moves)].filter((m) => moves.has(m)).map((m) => moves.get(m).id)
  if (!teaches.length) continue
  const at = new Map()
  for (const m of e.maps) {
    const raw = m.replace('.MAP', '')
    const code = CODE[raw] ?? raw
    const tile = tileOf.get(code)
    if (!tile) { if (!/^TWNA/.test(code)) console.log('tela desconhecida', e.name, code); continue }
    const n = countOf.get(raw)?.get(e.name) ?? 1
    at.set(tile, Math.max(at.get(tile) ?? 0, n))
  }
  for (const [tile, count] of at) {
    const event = eventsAt(tile, e.name)
    const key = [e.name, e.hp, e.off, e.def, e.speed, e.brains, teaches.join(), event.join()].join('|')
    let foe = foes.find((f) => f.key === key)
    if (!foe) foes.push(foe = { key, name: e.name, hp: e.hp, off: e.off, def: e.def, spd: e.speed, brn: e.brains, moves: teaches, ...(event.length && { event }), at: [] })
    if (!foe.at.some((a) => a.tile === tile)) foe.at.push({ tile, count })
  }
}
const out = {
  moves: [...moves.values()],
  partners: partners.map((p) => ({ id: p.id, level: p.level.toLowerCase(), type: p.type.toLowerCase() })),
  foes: foes.map(({ key, ...f }) => f),
}
fs.writeFileSync('src/data/moves.json', JSON.stringify(out))
console.log('golpes', out.moves.length, 'parceiros', out.partners.length, 'inimigos', out.foes.length, 'lutas únicas', out.foes.filter((f) => f.event).length)
for (const o of OBJECTIVES) for (const f of o.fights ?? []) { const n = plain(f); if (!out.foes.some((x) => x.event?.includes(o.id) && x.name === n)) console.log('luta sem golpes:', o.id, n) }
