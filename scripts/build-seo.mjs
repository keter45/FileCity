// Prepara dist/ para os buscadores, depois do vite build: uma página por idioma, sitemap, robots e 404.
import fs from 'node:fs'
import { LANGS, LANG_INFO, SITE } from '../src/i18n/lang.ts'
import { UI } from '../src/i18n/ui.ts'
import { esc, guidePage } from './guide.mjs'

/** Cada página existe em todos os idiomas: `path` é o mapa, `guide` é o guia escrito. */
const PAGES = ['path', 'guide']
const url = (lang, page) => SITE + LANG_INFO[lang][page]
const DEFAULT = 'en'

const template = fs.readFileSync('dist/index.html', 'utf8')
const swap = (html, from, to) => {
  if (html.split(from).length !== 2) throw new Error(`index.html precisa ter "${from}" uma vez`)
  return html.replace(from, () => to)
}

const alternates = (page) => [...LANGS.map((l) => [l, url(l, page)]), ['x-default', url(DEFAULT, page)]]

function head(lang, page) {
  const ui = UI[lang]
  const { seoTitle, description } = page === 'guide' ? ui.guide : ui
  const image = `${SITE}/share-${lang}.jpg`
  const meta = (attr, name, content) => `<meta ${attr}="${name}" content="${esc(content)}" />`
  return [
    `<link rel="canonical" href="${url(lang, page)}" />`,
    ...alternates(page).map(([code, href]) => `<link rel="alternate" hreflang="${code}" href="${href}" />`),
    '<link rel="apple-touch-icon" href="/favicon.png" />',
    meta('property', 'og:type', page === 'guide' ? 'article' : 'website'),
    meta('property', 'og:site_name', 'File Island'),
    meta('property', 'og:title', seoTitle),
    meta('property', 'og:description', description),
    meta('property', 'og:url', url(lang, page)),
    meta('property', 'og:locale', LANG_INFO[lang].html === 'en' ? 'en_US' : LANG_INFO[lang].html.replace('-', '_')),
    meta('property', 'og:image', image),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', ui.title),
    meta('name', 'twitter:card', 'summary_large_image'),
    ...(page === 'guide' ? [] : [`<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'File Island', alternateName: ui.title, url: url(lang, page), inLanguage: LANG_INFO[lang].html }).replace(/</g, '\\u003c')}</script>`,
    '<noscript><style>#root { display: none } .guide { max-width: 70ch; margin: auto; padding: 24px; background: #fff }</style></noscript>']),
  ].join('\n    ')
}

/** Para quem abre sem JavaScript: o mapa não funciona, mas o guia escrito sim. */
const fallback = (lang) => `<noscript><div class="guide"><h1>${esc(UI[lang].title)}</h1><p>${esc(UI[lang].description)}</p><p><a href="${LANG_INFO[lang].guide}">${esc(UI[lang].guide.link)}</a></p></div></noscript>`

const built = (name) => {
  const file = fs.readdirSync('dist/assets').find((f) => f.startsWith(name) && f.endsWith('.woff2'))
  if (!file) throw new Error(`falta a fonte ${name} em dist/assets`)
  return `/assets/${file}`
}
const fonts = { display: built('jersey-15-latin-400-normal'), body: built('atkinson-hyperlegible-next-latin-wght-normal') }

for (const lang of LANGS) {
  if (!fs.existsSync(`dist/share-${lang}.jpg`)) throw new Error(`falta public/share-${lang}.jpg`)
  const ui = UI[lang]
  let html = template
  html = swap(html, '<html lang="en">', `<html lang="${LANG_INFO[lang].html}">`)
  html = swap(html, '<title>Digimon World Map</title>', `<title>${esc(ui.seoTitle)}</title>`)
  html = swap(html, '<meta name="description" content="" />', `<meta name="description" content="${esc(ui.description)}" />`)
  html = swap(html, '<!--seo-->', head(lang, 'path'))
  html = swap(html, '<!--guide-->', fallback(lang))
  fs.mkdirSync(`dist${LANG_INFO[lang].path}`, { recursive: true })
  fs.writeFileSync(`dist${LANG_INFO[lang].path}index.html`, html)
  fs.mkdirSync(`dist${LANG_INFO[lang].guide}`, { recursive: true })
  fs.writeFileSync(`dist${LANG_INFO[lang].guide}index.html`, guidePage(lang, { tags: head(lang, 'guide'), fonts }))
}

fs.writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
const links = (page) => alternates(page).map(([code, href]) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${href}"/>`).join('\n')
fs.writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${PAGES.flatMap((page) => LANGS.map((l) => `  <url>\n    <loc>${url(l, page)}</loc>\n${links(page)}\n  </url>`)).join('\n')}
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
    <title>404 | File Island</title>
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
console.log(`ok: ${LANGS.length * PAGES.length} páginas, sitemap, robots e 404`)
