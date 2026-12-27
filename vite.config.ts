import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const FILES = '/node_modules/@fontsource'
/** No build, o guia escrito é gerado por scripts/build-seo.mjs. Aqui ele só aparece em `npm run dev`. */
const guide: Plugin = {
  name: 'guide',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const { guidePage } = await server.ssrLoadModule('/scripts/guide.mjs')
      const { LANGS, LANG_INFO } = await server.ssrLoadModule('/src/i18n/lang.ts')
      const lang = LANGS.find((l: string) => LANG_INFO[l].guide === req.url?.split('?')[0])
      if (!lang) return next()
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.end(guidePage(lang, { fonts: { display: `${FILES}/jersey-15/files/jersey-15-latin-400-normal.woff2`, body: `${FILES}-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2` } }))
    })
  },
}
export default defineConfig({ base: '/', plugins: [react(), guide] })
