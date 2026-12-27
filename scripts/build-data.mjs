// Gera src/data/loot.json a partir dos JSON públicos da digiworldwiki.
// Uso: node scripts/build-data.mjs <pasta com chests.json, item_spawns.json, enemy_by_map.json, items.json>
import fs from 'node:fs'
import path from 'node:path'
import { TILES } from '../src/data/world.ts'

const dir = process.argv[2]
if (!dir) throw new Error('Informe a pasta com os JSON de origem.')
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f + '.json'), 'utf8'))
const [chests, spawns, enemies, items] = ['chests', 'item_spawns', 'enemy_by_map', 'items'].map(read)
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const icons = Object.fromEntries(items.map((i) => [norm(i.Name), path.basename(i.Image, '.png')]))
const missing = new Set()
const icon = (name) => {
  const k = icons[norm(name)]
  if (!k || !fs.existsSync(`public/assets/items/${k}.png`)) { missing.add(name); return null }
  return k
}
const QUEST = new Set(['oldfishrod', 'leomonstone', 'mansionkey', 'frigkey', 'gear', 'steak'])

const tiles = {}
for (const t of TILES) {
  const own = (r) => t.codes.includes(r.map)
  const seen = new Set()
  const c = []
  for (const r of chests.filter(own)) {
    const id = `c${r.trigger}`
    if (seen.has(id)) continue
    seen.add(id)
    c.push({ id, item: r.item, icon: icon(r.item) })
  }
  const g = {}
  for (const r of spawns.filter(own)) if (r.chance > 0 && !QUEST.has(norm(r.item))) g[r.item] = Math.max(g[r.item] ?? 0, r.chance)
  const e = {}
  for (const r of enemies.filter(own)) for (const x of r.enemies) e[x.name] = Math.max(e[x.name] ?? 0, x.count)
  const row = {}
  if (c.length) row.chests = c
  if (Object.keys(g).length) row.ground = Object.entries(g).sort((a, b) => b[1] - a[1]).map(([item, chance]) => ({ item, icon: icon(item), chance }))
  if (Object.keys(e).length) row.enemies = Object.entries(e).map(([name, count]) => ({ name, count }))
  if (Object.keys(row).length) tiles[t.id] = row
}
const names = Object.fromEntries(items.map((i) => [i.Name, icon(i.Name)]).filter(([, v]) => v))
fs.writeFileSync('src/data/loot.json', JSON.stringify({ tiles, icons: names }))
const all = Object.values(tiles).flatMap((t) => t.chests ?? [])
console.log('baús', all.length, 'ids únicos', new Set(all.map((c) => c.id)).size, 'sem ícone', [...missing])
