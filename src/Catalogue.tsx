import { useEffect, useState } from 'react'
import { api } from './api'
import TemplateCard from './TemplateCard'
import type { Template } from './types'

const languages = [
  ['all', 'All languages'],
  ['ms', 'Bahasa Melayu'],
  ['en', 'English'],
] as const

type Language = (typeof languages)[number][0]

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-4 py-1.5 text-sm ${active ? 'border-rose-700 bg-rose-700 text-white' : 'border-stone-300 text-stone-700 hover:border-rose-500'}`}
    >
      {children}
    </button>
  )
}

/** Everyone can browse the designs here, with no account. */
export default function Catalogue() {
  const [templates, setTemplates] = useState<Template[] | null>(null)
  const [language, setLanguage] = useState<Language>('all')
  const [style, setStyle] = useState('all')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    api<Template[]>('GET', '/templates')
      .then(setTemplates)
      .catch(() => setFailed(true))
  }, [])

  // Style filters come from the tags the designs actually have, so a tag never leads to an empty page.
  const styles = [...new Set((templates ?? []).flatMap((t) => t.tags ?? []))].sort()
  const shown = templates?.filter((t) => (language === 'all' || t.locale === language) && (style === 'all' || t.tags?.includes(style))) ?? []

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold text-stone-900">Wedding card designs</h1>
      <p className="mt-2 max-w-2xl text-stone-600">Browse the designs and open any of them to see the full card with sample details. You only need an account when you want to make your own.</p>

      <div role="group" aria-label="Filter by language" className="mt-6 flex flex-wrap gap-2">
        {languages.map(([value, label]) => (
          <Chip key={value} active={language === value} onClick={() => setLanguage(value)}>
            {label}
          </Chip>
        ))}
      </div>
      {styles.length > 0 && (
        <div role="group" aria-label="Filter by style" className="mt-3 flex flex-wrap gap-2">
          <Chip active={style === 'all'} onClick={() => setStyle('all')}>
            Any style
          </Chip>
          {styles.map((tag) => (
            <Chip key={tag} active={style === tag} onClick={() => setStyle(tag)}>
              {tag}
            </Chip>
          ))}
        </div>
      )}

      {failed && <p role="alert" className="mt-8 text-rose-700">Could not load the designs. Please try again.</p>}
      {!templates && !failed && <p className="mt-8 text-stone-600">Loading designs…</p>}

      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((t) => (
          <li key={t.id}>
            <TemplateCard template={t} to={`/templates/${t.key}`} />
          </li>
        ))}
      </ul>
      {templates && shown.length === 0 && <p className="mt-8 text-stone-600">No designs match that filter.</p>}
    </main>
  )
}
