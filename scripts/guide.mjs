// Guia escrito: a rota inteira em uma página de texto por idioma, com os mesmos dados do mapa.
import { OBJECTIVES, OBJ_BY_ID, PHASES } from '../src/data/objectives.ts'
import { REGION_BY_ID, TILE_BY_ID } from '../src/data/world.ts'
import { LANGS, LANG_INFO } from '../src/i18n/lang.ts'
import { UI } from '../src/i18n/ui.ts'

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

const CSS = `
:root { --ink: #10131f; --mist: #e8f1f4; --soft: #4b5a68; --link: #0b6079; --display: 'Jersey 15', monospace }
* { box-sizing: border-box; margin: 0 }
html { scroll-behavior: smooth; scroll-padding-top: 16px }
body { padding: 28px 16px 64px; background: #1691ac; color: var(--ink); font: 400 17px/1.55 'Atkinson Hyperlegible Next Variable', system-ui, sans-serif; -webkit-font-smoothing: antialiased }
a { color: var(--link) }
a:hover { color: var(--ink) }
:focus-visible { outline: 3px solid #d3183a; outline-offset: 3px }
header, main { max-width: 720px; margin: 0 auto }
nav ol, article ol, article ul { padding-left: 24px }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; margin-bottom: 28px }
.top a { min-height: 44px; padding: 8px 16px; background: #d3183a; border: 4px solid var(--ink); color: #fff; font-weight: 600; text-decoration: none }
.top a + a { background: #fff; color: var(--ink) }
.top a:hover { text-decoration: underline }
.top a:focus-visible { outline-color: #fff }
h1, h2, h3 { font-family: var(--display); font-weight: 400; line-height: 1.1; text-wrap: balance }
h1 { font-size: 48px; color: #fff }
header p { margin: 8px 0 24px; color: #fff; font-size: 19px; font-weight: 600 }
header nav, section { background: #fff; border: 4px solid var(--ink); border-bottom-width: 12px; padding: 20px 28px }
nav h2 { font-size: 26px; margin-bottom: 8px }
nav li { padding: 4px 0 }
section { margin-top: 40px }
section > h2 { margin: -20px -28px 0; padding: 14px 28px 16px; background: var(--ink); color: #fff; font-size: 34px }
article { padding: 28px 0; border-top: 2px solid var(--mist) }
article:first-of-type { border: 0 }
article:last-child { padding-bottom: 8px }
article > * + * { margin-top: 12px }
.head { display: flex; align-items: center; gap: 16px }
.head img { flex: none; image-rendering: pixelated }
h3 { font-size: 30px }
.pp { display: inline-block; margin-left: 8px; padding: 2px 8px 4px; background: #ffc527; font: 400 20px/1 var(--display); vertical-align: middle; white-space: nowrap }
.where { color: var(--soft); font-size: 16px }
.goal { font-weight: 650 }
li + li { margin-top: 4px }
.warn { padding: 8px 12px; background: #ffe3e6 }
.tip { padding: 8px 12px; background: var(--mist) }
.map { display: inline-block; padding: 8px 0; font-weight: 600 }
footer { max-width: 720px; margin: 32px auto 0; color: var(--ink); font-weight: 600 }
@media (max-width: 560px) {
  h1 { font-size: 38px }
  header nav, section { padding: 16px }
  section > h2 { margin: -16px -16px 0; padding: 12px 16px 14px; font-size: 28px }
}
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto } }
`
const face = (family, weight, src) => `@font-face { font-family: '${family}'; font-weight: ${weight}; font-display: swap; src: url('${src}') format('woff2') }`

function entry(o, lang) {
  const ui = UI[lang]
  const text = o[lang]
  const tile = TILE_BY_ID.get(o.tile)
  const jump = (id) => `<a href="#${id}">${esc(OBJ_BY_ID.get(id)[lang].name)}</a>`
  const icon = o.item ? `items/${o.item}` : o.digi ? `digimon/${encodeURIComponent(o.digi)}` : null
  const needs = [
    ...(o.needs ?? []).map(jump),
    ...(o.anyOf ? [ui.oneOf(o.anyOf.map(jump))] : []),
    ...(o.minPP ? [`${o.minPP} PP`] : []),
    ...(text.time ? [esc(text.time)] : []),
    ...(text.partner ? [esc(ui.partner(text.partner))] : []),
  ]
  const line = (label, html, cls) => `<p${cls ? ` class="${cls}"` : ''}><b>${esc(label)}:</b> ${html}</p>`
  return `<article id="${o.id}">
<div class="head">${icon ? `<img src="/assets/stickers/${icon}.png" alt="" width="60" height="60" loading="lazy" />` : ''}<div>
<h3>${esc(text.name)}${o.pp ? `<span class="pp">+${o.pp} PP</span>` : ''}</h3>
<p class="where">${esc(REGION_BY_ID.get(tile.region).name)}, ${esc(tile.name[lang])} · ${esc(o.level ?? ui.kind[o.kind])}${o.optional ? ` · ${esc(ui.optional)}` : ''}</p>
</div></div>
<p class="goal">${esc(text.goal)}</p>
${needs.length ? line(ui.requirements, needs.join('; ')) : ''}
<ol>${text.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
${(o.trades ?? []).map((t) => `<p><b>${esc(t.who[lang])}</b></p><ul>${t.list.map(([a, b]) => `<li>${esc(a)} → ${esc(b)}</li>`).join('')}</ul>`).join('')}
${o.fights ? line(ui.fight, o.fights.map((x) => `${esc(x.name[lang])} (${x.hp} HP, ${esc(ui.attack.toLowerCase())} ${x.off})`).join('; ')) : ''}
${text.warn ? line(ui.warning, esc(text.warn), 'warn') : ''}
${text.tip ? line(ui.tip, esc(text.tip), 'tip') : ''}
${text.reward ? line(ui.reward, esc(text.reward)) : ''}
<a class="map" href="${LANG_INFO[lang].path}#${o.tile}">${esc(ui.showOnMap)}</a>
</article>`
}

/** `tags`: o que vai no <head> para os buscadores. `fonts`: endereço do arquivo de cada fonte. */
export function guidePage(lang, { tags = '', fonts }) {
  const g = UI[lang].guide
  const others = LANGS.filter((l) => l !== lang).map((l) => `<a href="${LANG_INFO[l].guide}" lang="${LANG_INFO[l].html}" hreflang="${l}">${LANG_INFO[l].name}</a>`)
  return `<!doctype html>
<html lang="${LANG_INFO[lang].html}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="theme-color" content="#1691ac" />
<title>${esc(g.seoTitle)}</title>
<meta name="description" content="${esc(g.description)}" />
<link rel="icon" type="image/png" sizes="192x192" href="/favicon.png" />
${tags}
<style>${face('Jersey 15', 400, fonts.display)}
${face('Atkinson Hyperlegible Next Variable', '200 800', fonts.body)}${CSS}</style>
</head>
<body>
<header>
<div class="top"><a href="${LANG_INFO[lang].path}">${esc(g.back)}</a>${others.join('')}</div>
<h1>${esc(g.title)}</h1>
<p>${esc(g.intro)}</p>
<nav aria-labelledby="toc"><h2 id="toc">${esc(g.onPage)}</h2><ol>${PHASES.map((name, p) => `<li><a href="#${g.anchor}-${p + 1}">${esc(name[lang])}</a></li>`).join('')}</ol></nav>
</header>
<main>
${PHASES.map((name, p) => `<section id="${g.anchor}-${p + 1}">\n<h2>${esc(name[lang])}</h2>\n${OBJECTIVES.filter((o) => o.phase === p).map((o) => entry(o, lang)).join('\n')}\n</section>`).join('\n')}
</main>
<footer><p>${esc(UI[lang].sourcesText)}</p></footer>
</body>
</html>
`.replace(/\n{2,}/g, '\n')
}
