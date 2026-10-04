import { useEffect, useState } from 'react'
import { api } from './api'
import TemplateCard from './TemplateCard'
import type { Template } from './types'

const filters = [
  ['all', 'All designs'],
  ['ms', 'Bahasa Melayu'],
  ['en', 'English'],
] as const

type Filter = (typeof filters)[number][0]

/** Everyone can browse the designs here, with no account. */
export default function Catalogue() {
  const [templates, setTemplates] = useState<Template[] | null>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    api<Template[]>('GET', '/templates')
      .then(setTemplates)
      .catch(() => setFailed(true))
  }, [])

  const shown = templates?.filter((t) => filter === 'all' || t.locale === filter) ?? []

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold text-stone-900">Wedding card designs</h1>
      <p className="mt-2 max-w-2xl text-stone-600">Browse the designs and open any of them to see the full card with sample details. You only need an account when you want to make your own.</p>

      <div role="group" aria-label="Filter by language" className="mt-6 flex flex-wrap gap-2">
        {filters.map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={`rounded-full border px-4 py-1.5 text-sm ${filter === value ? 'border-rose-700 bg-rose-700 text-white' : 'border-stone-300 text-stone-700 hover:border-rose-500'}`}
          >
            {label}
          </button>
        ))}
      </div>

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
