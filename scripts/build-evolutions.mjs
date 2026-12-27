// Gera src/data/evolutions.json.
// Uso: node scripts/build-evolutions.mjs <digimon.json da digiworldwiki> <digimon.js da Phoenix-Staffel>
// Os requisitos vêm da wiki. A ordem das evoluções, que decide empates, vem da Phoenix-Staffel.
import fs from 'node:fs'

const [wikiFile, orderFile] = process.argv.slice(2)
if (!orderFile) throw new Error('Informe os dois arquivos de origem.')
const wiki = JSON.parse(fs.readFileSync(wikiFile, 'utf8'))
const order = new Map([...fs.readFileSync(orderFile, 'utf8').matchAll(/^EvolutionPaths\["([^"]+)"\] = new EvolutionPath\(\[([^\]]*)\]/gm)]
  .map(([, from, to]) => [from, [...to.matchAll(/"([^"]+)"/g)].map((m) => m[1])]))

const STATS = { HP: 'hp', MP: 'mp', OFF: 'off', DEF: 'def', SPD: 'spd', BRN: 'brn' }
const number = (s) => Number(String(s).replace(/\D/g, ''))
const limit = (s) => ({ [/≤/.test(s) ? 'max' : 'min']: number(s) })
const natural = wiki.filter((d) => ['CHAMPION', 'ULTIMATE'].includes(d.level) && !d.req.special)
const known = new Set(natural.map((d) => d.id))
const evolutions = natural.map(({ id, req }) => ({
  id,
  stats: Object.fromEntries(Object.entries(STATS).filter(([k]) => req[k]).map(([k, v]) => [v, req[k]])),
  weight: req.weight.split('–').map(Number),
  care: limit(req.care),
  bonus: {
    ...(req.techs && { techs: number(req.techs) }),
    ...(req.disc && { disc: number(req.disc) }),
    ...(req.happy && { happy: number(req.happy) }),
    ...(req.battles && { battles: limit(req.battles) }),
    ...(req.bonus && { partner: req.bonus }),
  },
}))
const partners = {}
for (const d of wiki) {
  if (!['ROOKIE', 'CHAMPION'].includes(d.level)) continue
  const to = (order.get(d.id) ?? []).filter((x) => known.has(x))
  const listed = natural.filter((x) => x.req && x.from.includes(d.id)).map((x) => x.id)
  if ([...to].sort().join() !== listed.sort().join()) throw new Error(`fontes divergem em ${d.id}: ${to} / ${listed}`)
  if (to.length) partners[d.id] = { to, weight: d.care.defWeight }
}
fs.writeFileSync('src/data/evolutions.json', JSON.stringify({ evolutions, partners }))
console.log('evoluções', evolutions.length, 'parceiros', Object.keys(partners).length)
