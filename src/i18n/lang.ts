export const LANGS = ['pt', 'en'] as const
export type Lang = (typeof LANGS)[number]
/** O mesmo conteúdo em todos os idiomas. Faltar um deles é erro de tipo. */
export type Localized<T> = Record<Lang, T>
export type Text = Localized<string>

/** Texto traduzido: português e inglês, nesta ordem. */
export const t = (pt: string, en: string): Text => ({ pt, en })
/** Nome próprio do jogo, igual nos dois idiomas. */
export const same = (name: string): Text => ({ pt: name, en: name })
/** Monta um texto composto em cada idioma. */
export const each = (make: (lang: Lang) => string): Text => ({ pt: make('pt'), en: make('en') })

/** Endereço público, usado nas tags de busca. Sem barra no fim. */
export const SITE = 'https://fileisland.pages.dev'

/** Nome de cada idioma nele mesmo, código curto, valor do atributo `lang` e endereços do mapa e do guia escrito. */
export const LANG_INFO: Record<Lang, { name: string; code: string; html: string; path: string; guide: string }> = {
  pt: { name: 'Português', code: 'PT', html: 'pt-BR', path: '/pt/', guide: '/pt/guia/' },
  en: { name: 'English', code: 'EN', html: 'en', path: '/', guide: '/guide/' },
}

export const isLang = (x: unknown): x is Lang => LANGS.includes(x as Lang)
/** Português para `pt*`, inglês para os demais. */
export const pickLang = (browser: string | undefined): Lang => (/^pt\b/i.test(browser ?? '') ? 'pt' : 'en')
/** `/pt/` é sempre português. Na raiz vale a escolha salva ou o idioma do navegador. */
export const startLang = (path: string, saved: Lang | undefined, browser: string | undefined): Lang =>
  /^\/pt(\/|$)/.test(path) ? 'pt' : saved ?? pickLang(browser)
