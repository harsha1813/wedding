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

const pill = (active: boolean) =>
  `whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm transition-colors ${active ? 'border-rose-700 bg-rose-700 text-white' : 'border-line bg-white text-muted hover:border-rose-300 hover:text-ink'}`

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-3">
      <span aria-hidden="true" className="w-16 shrink-0 text-xs font-medium uppercase tracking-wider text-muted">
        {label}
      </span>
      {/* One line that scrolls sideways on a phone, instead of wrapping into extra rows. */}
      <div className="-mx-1 flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-1 py-1 max-sm:[mask-image:linear-gradient(to_right,black_82%,transparent)]">{children}</div>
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
      <h1 className="display-heading text-4xl font-semibold sm:text-5xl">{style === 'all' ? 'Wedding card designs' : `${style} wedding card designs`}</h1>
      <p className="mt-3 max-w-2xl text-muted">Open any design to see the full card with sample details. You only need an account when you want to save your own.</p>

      <div className="mt-8 space-y-1 rounded-2xl border border-line bg-white/70 p-4">
        <Row label="Language">
          {languages.map(([value, label]) => (
            <button key={value} type="button" aria-pressed={language === value} onClick={() => choose({ language: value })} className={pill(language === value)}>
              {label}
            </button>
          ))}
        </Row>
        {styles.length > 0 && (
          <Row label="Style">
            <button type="button" aria-pressed={style === 'all'} onClick={() => choose({ style: 'all' })} className={pill(style === 'all')}>
              Any style
            </button>
            {styles.map((s) => (
              <button key={s} type="button" aria-pressed={style === s} onClick={() => choose({ style: s })} className={pill(style === s)}>
                {s}
              </button>
            ))}
          </Row>
        )}
        {colors.length > 1 && (
          <Row label="Colour">
            <button type="button" aria-pressed={color === 'all'} onClick={() => choose({ color: 'all' })} className={pill(color === 'all')}>
              Any colour
            </button>
            {colors.map(([name, swatch]) => (
              <button
                key={name}
                type="button"
                title={name}
                aria-pressed={color === name}
                onClick={() => choose({ color: name })}
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-white transition-colors ${color === name ? 'border-rose-700 ring-2 ring-rose-200' : 'border-line hover:border-rose-300'}`}
              >
                <span aria-hidden="true" className="h-5 w-5 rounded-full border border-black/15" style={{ background: swatch }} />
                <span className="sr-only">{name}</span>
              </button>
            ))}
          </Row>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-muted">
          {templates ? `${shown.length} ${shown.length === 1 ? 'design' : 'designs'}` : ''}
          {filtered && (
            <button type="button" onClick={() => navigate('/templates')} className="ml-3 font-medium text-rose-700 underline underline-offset-4">
              Clear filters
            </button>
          )}
        </p>
        <label className="text-sm text-muted">
          Sort{' '}
          <select value={sort} onChange={(e) => choose({ sort: e.target.value })} className="rounded-full border border-line bg-white px-3 py-1.5 text-ink">
            <option value="featured">Featured</option>
            <option value="az">A to Z</option>
          </select>
        </label>
      </div>

      {failed && <p role="alert" className="mt-8 text-rose-700">Could not load the designs. Please try again.</p>}
      {!templates && !failed && <p className="mt-8 text-muted">Loading designs…</p>}
      {unknownStyle && (
        <p className="mt-8 text-ink">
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
      {templates && shown.length === 0 && !unknownStyle && <p className="mt-8 text-muted">No designs match those filters.</p>}
    </main>
  )
}
