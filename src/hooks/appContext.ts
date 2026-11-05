import { createContext } from 'react'
import type { strings, Lang } from '../i18n/strings'

export type AppState = {
  lang: Lang
  setLang: (l: Lang) => void
  t: (k: keyof typeof strings) => string
  opened: boolean
  open: () => void
  musicOn: boolean
  toggleMusic: () => void
}

export const AppCtx = createContext<AppState | null>(null)
