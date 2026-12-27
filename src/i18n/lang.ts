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

/** Nome de cada idioma nele mesmo, código curto e valor do atributo `lang`. */
export const LANG_INFO: Record<Lang, { name: string; code: string; html: string }> = {
  pt: { name: 'Português', code: 'PT', html: 'pt-BR' },
  en: { name: 'English', code: 'EN', html: 'en' },
}

export const isLang = (x: unknown): x is Lang => LANGS.includes(x as Lang)
/** Português para `pt*`, inglês para os demais. */
export const pickLang = (browser: string | undefined): Lang => (/^pt\b/i.test(browser ?? '') ? 'pt' : 'en')
