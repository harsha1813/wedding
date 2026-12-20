
import { createContext, useContext, useState, type ReactNode } from 'react'
import { en } from './en'
import { te } from './te'

export type WebsiteLanguage = 'en' | 'te'

const translations = { en, te }

type DeepStringify<T> = {
  [K in keyof T]: T[K] extends string
    ? string
    : T[K] extends object
      ? DeepStringify<T[K]>
      : T[K]
}

type TranslationType = DeepStringify<typeof en>

type LanguageContextType = {
  language: WebsiteLanguage
  setLanguage: (language: WebsiteLanguage) => void
  t: TranslationType
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<WebsiteLanguage>('en')

  const value: LanguageContextType = {
    language,
    setLanguage,
    t: translations[language] as TranslationType,
  }

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error('useLanguage must be used inside LanguageProvider')
  }

  return context
}
