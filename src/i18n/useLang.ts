import { createContext, useContext } from 'react'
import type { Lang } from './lang.ts'
import { UI } from './ui.ts'

export const LangContext = createContext<Lang>('pt')
/** Idioma ativo e os textos da interface nele. */
export function useLang() {
  const lang = useContext(LangContext)
  return { lang, ui: UI[lang] }
}
