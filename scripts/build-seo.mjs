// Prepara dist/ para os buscadores, depois do vite build: uma página por idioma, sitemap, robots e 404.
import fs from 'node:fs'
import { OBJECTIVES, PHASES } from '../src/data/objectives.ts'
import { REGION_BY_ID, TILE_BY_ID } from '../src/data/world.ts'
import { LANGS, LANG_INFO, SITE } from '../src/i18n/lang.ts'
import { UI } from '../src/i18n/ui.ts'

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const url = (lang) => SITE + LANG_INFO[lang].path
const DEFAULT = 'en'

const template = fs.readFileSync('dist/index.html', 'utf8')
const swap = (html, from, to) => {
  if (html.split(from).length !== 2) throw new Error(`index.html precisa ter "${from}" uma vez`)
  return html.replace(from, () => to)
}

const alternates = [...LANGS.map((l) => [l, url(l)]), ['x-default', url(DEFAULT)]]

function head(lang) {
  const ui = UI[lang]
  const image = `${SITE}/share-${lang}.jpg`
  const meta = (attr, name, content) => `<meta ${attr}="${name}" content="${esc(content)}" />`
  return [
    `<link rel="canonical" href="${url(lang)}" />`,
    ...alternates.map(([code, href]) => `<link rel="alternate" hreflang="${code}" href="${href}" />`),
    '<link rel="apple-touch-icon" href="/favicon.png" />',
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', 'File City'),
    meta('property', 'og:title', ui.seoTitle),
    meta('property', 'og:description', ui.description),
    meta('property', 'og:url', url(lang)),
    meta('property', 'og:locale', LANG_INFO[lang].html === 'en' ? 'en_US' : LANG_INFO[lang].html.replace('-', '_')),
    meta('property', 'og:image', image),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', ui.title),
    meta('name', 'twitter:card', 'summary_large_image'),
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'File City', alternateName: ui.title, url: url(lang), inLanguage: LANG_INFO[lang].html }).replace(/</g, '\\u003c')}</script>`,
    '<noscript><style>html, body { height: auto; overflow: auto } #root { display: none } .guide { max-width: 70ch; margin: auto; padding: 24px; background: #fff } .guide li, .guide h2 { margin: 12px 0 }</style></noscript>',
  ].join('\n    ')
}

/** A rota em texto, para quem abre sem JavaScript. É o mesmo conteúdo do painel. */
function guide(lang) {
  const place = (o) => { const tile = TILE_BY_ID.get(o.tile); return `${REGION_BY_ID.get(tile.region).name}, ${tile.name[lang]}` }
  const phases = PHASES.map((name, p) => `<h2>${esc(name[lang])}</h2><ul>${OBJECTIVES.filter((o) => o.phase === p)
    .map((o) => `<li><strong>${esc(o[lang].name)}</strong> (${esc(place(o))}): ${esc(o[lang].goal)}</li>`).join('')}</ul>`)
  const others = LANGS.filter((l) => l !== lang).map((l) => `<a href="${LANG_INFO[l].path}" hreflang="${LANG_INFO[l].html}">${LANG_INFO[l].name}</a>`)
  return `<noscript><div class="guide"><h1>${esc(UI[lang].title)}</h1><p>${esc(UI[lang].description)}</p><p>${others.join(' ')}</p>${phases.join('')}</div></noscript>`
}

for (const lang of LANGS) {
  if (!fs.existsSync(`dist/share-${lang}.jpg`)) throw new Error(`falta public/share-${lang}.jpg`)
  const ui = UI[lang]
  let html = template
  html = swap(html, '<html lang="en">', `<html lang="${LANG_INFO[lang].html}">`)
  html = swap(html, '<title>Digimon World Map</title>', `<title>${esc(ui.seoTitle)}</title>`)
  html = swap(html, '<meta name="description" content="" />', `<meta name="description" content="${esc(ui.description)}" />`)
  html = swap(html, '<!--seo-->', head(lang))
  html = swap(html, '<!--guide-->', guide(lang))
  fs.mkdirSync(`dist${LANG_INFO[lang].path}`, { recursive: true })
  fs.writeFileSync(`dist${LANG_INFO[lang].path}index.html`, html)
}

fs.writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
const links = alternates.map(([code, href]) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${href}"/>`).join('\n')
fs.writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.map((l) => `  <url>\n    <loc>${url(l)}</loc>\n${links}\n  </url>`).join('\n')}
</urlset>
`)

// Com este arquivo, o Cloudflare Pages responde 404 em endereço errado, em vez de repetir a página inicial.
fs.writeFileSync('dist/404.html', `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <title>404 | File City</title>
    <style>
      body { box-sizing: border-box; margin: 0; min-height: 100vh; display: grid; place-content: center; justify-items: center; gap: 16px; padding: 24px; text-align: center; background: #1691ac; color: #fff; font: 600 20px/1.4 system-ui, sans-serif }
      img { image-rendering: pixelated }
      h1, p { margin: 0 }
      a { display: inline-block; margin: 4px; padding: 12px 20px; background: #d3183a; border: 4px solid #10131f; color: #fff; text-decoration: none }
      a:focus-visible { outline: 3px solid #fff; outline-offset: 3px }
    </style>
  </head>
  <body>
    <img src="/favicon.png" width="96" height="96" alt="" />
    <h1>404</h1>
    <p>Page not found<br /><span lang="pt-BR">Página não encontrada</span></p>
    <p><a href="/">Open the map</a><a href="/pt/" lang="pt-BR" hreflang="pt-BR">Abrir o mapa</a></p>
  </body>
</html>
`)
console.log(`ok: ${LANGS.length} páginas, sitemap, robots e 404`)
