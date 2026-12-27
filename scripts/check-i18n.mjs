// Verifica se tudo está escrito em todos os idiomas. Uso: npm test
import fs from 'node:fs'
import { EDGES, TILES, TRAVEL } from '../src/data/world.ts'
import { OBJECTIVES, PHASES, PP_MILESTONES } from '../src/data/objectives.ts'
import { LANGS, LANG_INFO, pickLang, startLang } from '../src/i18n/lang.ts'
import { UI } from '../src/i18n/ui.ts'

const problems = []
const check = (ok, message) => { if (!ok) problems.push(message) }
const numbers = (s) => (s.match(/\d+/g) ?? []).sort().join(' ')
/** Letras e palavras que só aparecem em português. Pega texto copiado sem traduzir. */
const PORTUGUESE = /[à-öø-ÿªº]|\b(da|das|de|dos|em|na|nas|ou|para|pela|pelo|um|uma)\b/i

function compare(where, versions, { sameNumbers = true } = {}) {
  for (const lang of LANGS) {
    const s = versions[lang]
    if (typeof s !== 'string' || !s.trim()) { problems.push(`${where}: falta em "${lang}"`); continue }
    if (lang === 'pt') continue
    check(!PORTUGUESE.test(s), `${where}: "${s}" parece português em "${lang}"`)
    if (sameNumbers && typeof versions.pt === 'string') check(numbers(s) === numbers(versions.pt), `${where}: números diferentes, "${versions.pt}" e "${s}"`)
  }
}
const text = (where, versions) => (versions ? compare(where, versions) : problems.push(`${where}: sem texto`))

// Interface: as mesmas chaves, com o mesmo tipo, em todos os idiomas.
function walk(where, versions) {
  const kinds = new Set(LANGS.map((l) => typeof versions[l]))
  if (kinds.size > 1) return problems.push(`ui${where}: falta ou tem outro tipo em algum idioma (${LANGS.map((l) => `${l}: ${typeof versions[l]}`).join(', ')})`)
  if (kinds.has('object')) {
    for (const k of new Set(LANGS.flatMap((l) => Object.keys(versions[l])))) walk(`${where}.${k}`, Object.fromEntries(LANGS.map((l) => [l, versions[l][k]])))
  } else if (kinds.has('string') && !SKIP.has(where)) compare(`ui${where}`, versions)
}
// O nome do idioma, o código dele e o trecho em volta dos PP que pode ficar vazio.
const SKIP = new Set(['.id', '.ppGoal.before'])
walk('', UI)
for (const l of LANGS) { check(LANG_INFO[l]?.name && LANG_INFO[l].code && LANG_INFO[l].html, `LANG_INFO: falta "${l}"`); check(UI[l]?.id === l, `ui.id errado em "${l}"`) }

// Objetivos: os mesmos campos e a mesma quantidade de passos.
for (const o of OBJECTIVES) {
  for (const l of LANGS) check(o[l]?.name && o[l].goal && o[l].steps?.length, `${o.id}: falta name, goal ou steps em "${l}"`)
  for (const k of new Set(LANGS.flatMap((l) => Object.keys(o[l] ?? {})))) {
    if (k !== 'steps') { compare(`${o.id}.${k}`, Object.fromEntries(LANGS.map((l) => [l, o[l]?.[k]]))); continue }
    const most = Math.max(...LANGS.map((l) => o[l]?.steps?.length ?? 0))
    for (let i = 0; i < most; i++) compare(`${o.id}.steps[${i}]`, Object.fromEntries(LANGS.map((l) => [l, o[l]?.steps?.[i]])))
  }
  for (const x of o.fights ?? []) text(`${o.id}.fights`, x.name)
  for (const x of o.trades ?? []) text(`${o.id}.trades`, x.who)
}
PHASES.forEach((p, i) => text(`PHASES[${i}]`, p))
for (const m of PP_MILESTONES) text(`PP_MILESTONES ${m.pp}`, m.label)

// Mapa.
for (const t of TILES) { text(`${t.id}.name`, t.name); if (t.note) text(`${t.id}.note`, t.note) }
for (const e of EDGES) if (e.gated) text(`${e.a}-${e.b}.gated`, e.gated)
for (const e of TRAVEL) text(`${e.a}-${e.b}.how`, e.how)

// Frases com plural e listas.
const expect = (got, want) => check(got === want, `esperado "${want}", veio "${got}"`)
expect(UI.pt.marked('Shellmon', 0), 'Shellmon marcado')
expect(UI.pt.marked('Shellmon', 1), 'Shellmon e 1 etapa anterior marcados')
expect(UI.pt.marked('Shellmon', 2), 'Shellmon e 2 etapas anteriores marcados')
expect(UI.en.marked('Shellmon', 0), 'Shellmon marked')
expect(UI.en.marked('Shellmon', 1), 'Shellmon and 1 earlier step marked')
expect(UI.en.marked('Shellmon', 2), 'Shellmon and 2 earlier steps marked')
expect(UI.pt.opened(['A', 'B', 'C']), 'Abriu 3 regiões!')
expect(UI.en.opened(['A', 'B']), 'Opened A and B!')
for (const [browser, want] of [['pt-BR', 'pt'], ['pt', 'pt'], ['PT-pt', 'pt'], ['en-US', 'en'], ['es', 'en'], ['ptx', 'en'], [undefined, 'en']]) expect(pickLang(browser), want)
for (const [path, saved, browser, want] of [['/', undefined, 'en-US', 'en'], ['/', undefined, 'pt-BR', 'pt'], ['/', 'en', 'pt-BR', 'en'], ['/pt/', undefined, 'en-US', 'pt'], ['/pt/', 'en', 'en-US', 'pt'], ['/ptx', undefined, 'en', 'en']]) expect(startLang(path, saved, browser), want)

// Texto escrito direto no componente não acompanha a troca de idioma.
for (const file of ['src/App.tsx', ...fs.readdirSync('src/components').map((f) => 'src/components/' + f)]) {
  const code = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, '')).replace(/(^|\s)\/\/.*/g, '')
  code.split('\n').forEach((line, i) => {
    const attr = line.match(/\b(?:aria-label|title|alt|placeholder)="([^"]+)"/)
    check(!/[À-ÖØ-öø-ÿªº]/.test(line) && !attr, `${file}:${i + 1}: texto fixo, mova para src/i18n/ui.ts`)
  })
}

if (problems.length) {
  console.error(`traduções com ${problems.length} problema(s):\n- ${problems.join('\n- ')}`)
  process.exit(1)
}
console.log(`ok: ${LANGS.length} idiomas, ${OBJECTIVES.length} objetivos e ${TILES.length} telas traduzidos`)
