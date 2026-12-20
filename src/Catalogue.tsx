
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api } from './api'
import { colorFamily } from './invitation/colors'
import TemplateCard from './TemplateCard'
import type { Template } from './types'
import { useLanguage } from './i18n/LanguageContext'

const pill = (active: boolean) =>
  `whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm transition-colors ${active ? 'border-rose-700 bg-rose-700 text-white' : 'border-line bg-white text-muted hover:border-rose-300 hover:text-ink'}`

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="w-16 shrink-0 text-xs font-medium uppercase tracking-wider text-muted"
      >
        {label}
      </span>
      <div className="-mx-1 flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-1 py-1 max-sm:[mask-image:linear-gradient(to_right,black_82%,transparent)]">
        {children}
      </div>
    </div>
  )
}

export default function Catalogue() {
  const { t } = useLanguage()
  const { tag } = useParams()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [templates, setTemplates] = useState<Template[] | null>(null)
  const [failed, setFailed] = useState(false)

  const languages = [
  ['all', t.catalogue.allLanguages],
  ['en', t.catalogue.english],
  ['te', t.catalogue.telugu],
  ['bi', 'తెలుగు + English'],
] as const

  useEffect(() => {
    api<Template[]>('GET', '/templates')
      .then(setTemplates)
      .catch(() => setFailed(true))
  }, [])

  // Get available styles from the templates.
  const styles = [
    ...new Set((templates ?? []).flatMap((t) => t.tags ?? [])),
  ].sort()

  const colors = [
    ...new Map(
      (templates ?? []).map((t) => [
        colorFamily(t.theme.accent).name,
        colorFamily(t.theme.accent).swatch,
      ]),
    ).entries(),
  ].sort()

  const wanted = (tag ?? params.get('style') ?? '').toLowerCase()
  const style = styles.find((s) => s.toLowerCase() === wanted) ?? 'all'

  // Supported invitation languages: English, Telugu and bilingual.
  const requestedLanguage = params.get('language')
  const language = ['en', 'te', 'bi'].includes(requestedLanguage ?? '')
    ? (requestedLanguage as 'en' | 'te' | 'bi')
    : 'all'

  const color =
    colors.find(
      ([name]) =>
        name.toLowerCase() === (params.get('color') ?? '').toLowerCase(),
    )?.[0] ?? 'all'

  const sort = params.get('sort') === 'az' ? 'az' : 'featured'

  function choose(changes: Record<string, string>) {
    const next = new URLSearchParams(params)

    for (const [key, value] of Object.entries(changes)) {
      if (value === 'all' || (key === 'sort' && value === 'featured')) {
        next.delete(key)
      } else {
        next.set(key, value)
      }
    }

    if ('style' in changes) {
      navigate({ pathname: '/templates', search: next.toString() })
    } else {
      setParams(next)
    }
  }

  const shown = (templates ?? [])
    .filter(
      (template) =>
        (language === 'all' || template.locale === language) &&
        (style === 'all' || template.tags?.includes(style)) &&
        (color === 'all' ||
          colorFamily(template.theme.accent).name === color),
    )
    .sort((a, b) =>
      sort === 'az' ? a.name.localeCompare(b.name) : a.id - b.id,
    )

  const filtered = style !== 'all' || language !== 'all' || color !== 'all'
  const unknownStyle = !!tag && !!templates && style === 'all'

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="display-heading text-4xl font-semibold sm:text-5xl">
        {style === 'all'
          ? t.catalogue.heading
          : `${style} ${t.catalogue.headingStyle}`}
      </h1>

      <p className="mt-3 max-w-2xl text-muted">
        {t.catalogue.description}
      </p>

      <div className="mt-8 space-y-1 rounded-2xl border border-line bg-white/70 p-4">
        <Row label={t.catalogue.language}>
          {languages.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={language === value}
              onClick={() => choose({ language: value })}
              className={pill(language === value)}
            >
              {label}
            </button>
          ))}
        </Row>

        {styles.length > 0 && (
          <Row label={t.catalogue.style}>
            <button
              type="button"
              aria-pressed={style === 'all'}
              onClick={() => choose({ style: 'all' })}
              className={pill(style === 'all')}
            >
              {t.catalogue.anyStyle}
            </button>

            {styles.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={style === s}
                onClick={() => choose({ style: s })}
                className={pill(style === s)}
              >
                {s}
              </button>
            ))}
          </Row>
        )}

        {colors.length > 1 && (
          <Row label={t.catalogue.colour}>
            <button
              type="button"
              aria-pressed={color === 'all'}
              onClick={() => choose({ color: 'all' })}
              className={pill(color === 'all')}
            >
              {t.catalogue.anyColour}
            </button>

            {colors.map(([name, swatch]) => (
              <button
                key={name}
                type="button"
                title={name}
                aria-pressed={color === name}
                onClick={() => choose({ color: name })}
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-white transition-colors ${
                  color === name
                    ? 'border-rose-700 ring-2 ring-rose-200'
                    : 'border-line hover:border-rose-300'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-5 w-5 rounded-full border border-black/15"
                  style={{ background: swatch }}
                />
                <span className="sr-only">{name}</span>
              </button>
            ))}
          </Row>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-muted">
          {templates
            ? `${shown.length} ${
                shown.length === 1
                  ? t.catalogue.design
                  : t.catalogue.designs
              }`
            : ''}

          {filtered && (
            <button
              type="button"
              onClick={() => navigate('/templates')}
              className="ml-3 font-medium text-rose-700 underline underline-offset-4"
            >
              {t.catalogue.clearFilters}
            </button>
          )}
        </p>

        <label className="text-sm text-muted">
          {t.catalogue.sort}{' '}
          <select
            value={sort}
            onChange={(e) => choose({ sort: e.target.value })}
            className="rounded-full border border-line bg-white px-3 py-1.5 text-ink"
          >
            <option value="featured">{t.catalogue.featured}</option>
            <option value="az">{t.catalogue.az}</option>
          </select>
        </label>
      </div>

      {failed && (
        <p role="alert" className="mt-8 text-rose-700">
          {t.catalogue.loadError}
        </p>
      )}

      {!templates && !failed && (
        <p className="mt-8 text-muted">
          {t.catalogue.loading}
        </p>
      )}

      {unknownStyle && (
        <p className="mt-8 text-ink">
          {t.catalogue.noStyle}{' '}
          <Link to="/templates" className="text-rose-700 underline">
            {t.catalogue.seeAll}
          </Link>
        </p>
      )}

      <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((template) => (
          <li key={template.id}>
            <TemplateCard
              template={template}
              to={`/templates/${template.key}`}
            />
          </li>
        ))}
      </ul>

      {templates && shown.length === 0 && !unknownStyle && (
        <p className="mt-8 text-muted">
          {t.catalogue.noMatch}
        </p>
      )}
    </main>
  )
}
