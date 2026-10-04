import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api } from './api'
import { colorFamily } from './invitation/colors'
import TemplateCard from './TemplateCard'
import type { Template } from './types'

const languages = [
  ['all', 'All languages'],
  ['ms', 'Bahasa Melayu'],
  ['en', 'English'],
] as const

function Chip({ active, onClick, children, swatch }: { active: boolean; onClick: () => void; children: string; swatch?: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm ${active ? 'border-rose-700 bg-rose-700 text-white' : 'border-stone-300 text-stone-700 hover:border-rose-500'}`}
    >
      {swatch && <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full border border-black/20" style={{ background: swatch }} />}
      {children}
    </button>
  )
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="w-20 text-xs font-medium uppercase tracking-wide text-stone-500">{label}</span>
      {children}
    </div>
  )
}

/**
 * Everyone can browse the designs here, with no account. Every filter lives in the URL, so a filtered view can be
 * shared or bookmarked, and a style has its own page (/templates/style/elegant) that search engines can list.
 */
export default function Catalogue() {
  const { tag } = useParams()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [templates, setTemplates] = useState<Template[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    api<Template[]>('GET', '/templates')
      .then(setTemplates)
      .catch(() => setFailed(true))
  }, [])

  // The filter choices come from the designs themselves, so a choice never leads to an empty page.
  const styles = [...new Set((templates ?? []).flatMap((t) => t.tags ?? []))].sort()
  const colors = [...new Map((templates ?? []).map((t) => [colorFamily(t.theme.accent).name, colorFamily(t.theme.accent).swatch])).entries()].sort()

  const wanted = (tag ?? params.get('style') ?? '').toLowerCase()
  const style = styles.find((s) => s.toLowerCase() === wanted) ?? 'all'
  const language = ['ms', 'en'].includes(params.get('language') ?? '') ? (params.get('language') as 'ms' | 'en') : 'all'
  const color = colors.find(([name]) => name.toLowerCase() === (params.get('color') ?? '').toLowerCase())?.[0] ?? 'all'
  const sort = params.get('sort') === 'az' ? 'az' : 'featured'

  function choose(changes: Record<string, string>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value === 'all' || (key === 'sort' && value === 'featured')) next.delete(key)
      else next.set(key, value)
    }
    // Style is part of the path on its own page. Choosing another style goes back to the plain catalogue.
    if ('style' in changes) navigate({ pathname: '/templates', search: next.toString() })
    else setParams(next)
  }

  const shown = (templates ?? [])
    .filter((t) => (language === 'all' || t.locale === language) && (style === 'all' || t.tags?.includes(style)) && (color === 'all' || colorFamily(t.theme.accent).name === color))
    .sort((a, b) => (sort === 'az' ? a.name.localeCompare(b.name) : a.id - b.id))

  const filtered = style !== 'all' || language !== 'all' || color !== 'all'
  const unknownStyle = !!tag && !!templates && style === 'all'

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold text-stone-900">{style === 'all' ? 'Wedding card designs' : `${style} wedding card designs`}</h1>
      <p className="mt-2 max-w-2xl text-stone-600">Browse the designs and open any of them to see the full card with sample details. You only need an account when you want to save your own.</p>

      <div className="mt-6 space-y-3">
        <Group label="Language">
          {languages.map(([value, label]) => (
            <Chip key={value} active={language === value} onClick={() => choose({ language: value })}>
              {label}
            </Chip>
          ))}
        </Group>
        {styles.length > 0 && (
          <Group label="Style">
            <Chip active={style === 'all'} onClick={() => choose({ style: 'all' })}>
              Any style
            </Chip>
            {styles.map((s) => (
              <Chip key={s} active={style === s} onClick={() => choose({ style: s })}>
                {s}
              </Chip>
            ))}
          </Group>
        )}
        {colors.length > 1 && (
          <Group label="Colour">
            <Chip active={color === 'all'} onClick={() => choose({ color: 'all' })}>
              Any colour
            </Chip>
            {colors.map(([name, swatch]) => (
              <Chip key={name} active={color === name} swatch={swatch} onClick={() => choose({ color: name })}>
                {name}
              </Chip>
            ))}
          </Group>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-stone-600">
          {templates ? `${shown.length} ${shown.length === 1 ? 'design' : 'designs'}` : ''}
          {filtered && (
            <button type="button" onClick={() => navigate('/templates')} className="ml-3 text-rose-700 underline">
              Clear filters
            </button>
          )}
        </p>
        <label className="text-sm text-stone-600">
          Sort{' '}
          <select value={sort} onChange={(e) => choose({ sort: e.target.value })} className="rounded-md border border-stone-300 px-2 py-1 text-stone-800">
            <option value="featured">Featured</option>
            <option value="az">A to Z</option>
          </select>
        </label>
      </div>

      {failed && <p role="alert" className="mt-8 text-rose-700">Could not load the designs. Please try again.</p>}
      {!templates && !failed && <p className="mt-8 text-stone-600">Loading designs…</p>}
      {unknownStyle && (
        <p className="mt-8 text-stone-700">
          There are no designs with that style yet.{' '}
          <Link to="/templates" className="text-rose-700 underline">
            See all designs
          </Link>
        </p>
      )}

      <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((t) => (
          <li key={t.id}>
            <TemplateCard template={t} to={`/templates/${t.key}`} />
          </li>
        ))}
      </ul>
      {templates && shown.length === 0 && !unknownStyle && <p className="mt-8 text-stone-600">No designs match those filters.</p>}
    </main>
  )
}
