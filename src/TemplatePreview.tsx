import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from './api'
import { colorFamily } from './invitation/colors'
import Renderer from './invitation/Renderer'
import { languageName } from './invitation/language'
import { SAMPLE_TIMEZONE, sampleEvents, sampleSections } from './invitation/sampleData'
import { SECTIONS } from './invitation/sections'
import TemplateCard from './TemplateCard'
import type { Template } from './types'

/** One design, shown as the full card with sample details. Anyone can open this without an account. */
export default function TemplatePreview() {
  const { key } = useParams()
  const [all, setAll] = useState<Template[]>([])
  const [state, setState] = useState<'loading' | 'missing' | 'ready'>('loading')
  const [wide, setWide] = useState(false)
  const [shared, setShared] = useState('')

  useEffect(() => {
    api<Template[]>('GET', '/templates')
      .then((list) => {
        setAll(list)
        setState(list.some((t) => t.key === key) ? 'ready' : 'missing')
      })
      .catch(() => setState('missing'))
  }, [key])

  const template = all.find((t) => t.key === key)

  if (state === 'loading') return <p className="p-8 text-stone-600">Loading…</p>
  if (state === 'missing' || !template) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
        <p className="text-stone-700">That design does not exist.</p>
        <Link to="/templates" className="text-rose-700 underline">
          Back to all designs
        </Link>
      </main>
    )
  }

  const start = `/create/${encodeURIComponent(template.key)}`
  const colour = colorFamily(template.theme.accent)
  // Designs that share a style with this one, to keep browsing.
  const related = all.filter((t) => t.key !== template.key && t.tags?.some((tag) => template.tags?.includes(tag))).slice(0, 3)

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: template?.name, url })
      else {
        await navigator.clipboard.writeText(url)
        setShared('Link copied.')
      }
    } catch {
      setShared('Could not share from this browser. Copy the address instead.')
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-stone-500">
        <ol className="flex flex-wrap gap-1">
          <li>
            <Link to="/" className="underline">
              Home
            </Link>{' '}
            ›
          </li>
          <li>
            <Link to="/templates" className="underline">
              Designs
            </Link>{' '}
            ›
          </li>
          <li aria-current="page" className="text-stone-800">
            {template.name}
          </li>
        </ol>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm text-stone-500">Sample details only</p>
            <div role="group" aria-label="Preview size" className="flex gap-1 text-sm">
              {[
                [false, 'Phone'],
                [true, 'Desktop'],
              ].map(([isWide, label]) => (
                <button
                  key={String(label)}
                  type="button"
                  aria-pressed={wide === isWide}
                  onClick={() => setWide(Boolean(isWide))}
                  className={`rounded-md border px-3 py-1 ${wide === isWide ? 'border-stone-800 bg-stone-800 text-white' : 'border-stone-300 text-stone-700'}`}
                >
                  {String(label)}
                </button>
              ))}
            </div>
          </div>
          <div className={`mx-auto h-[75vh] overflow-y-auto rounded-2xl border-4 border-stone-800 ${wide ? 'w-full' : 'max-w-[420px]'}`}>
            <Renderer
              theme={template.theme}
              sections={sampleSections(template)}
              events={sampleEvents(template)}
              weddingName="Sample"
              locale={template.locale}
              timezone={SAMPLE_TIMEZONE}
            />
          </div>
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <h1 className="text-2xl font-semibold text-stone-900">{template.name}</h1>
          <p className="mt-1 text-sm text-stone-600">{[languageName(template.locale), ...(template.tags ?? [])].join(' · ')}</p>

          <Link to={start} className="mt-5 block rounded-md bg-rose-700 px-4 py-3 text-center font-medium text-white hover:bg-rose-800">
            Use this template
          </Link>
          <p className="mt-2 text-xs text-stone-500">Customise it next. You do not need an account until you save.</p>

          <div className="mt-3 flex items-center gap-3">
            <button type="button" onClick={share} className="rounded-md border border-stone-300 px-4 py-1.5 text-sm text-stone-700 hover:border-rose-500">
              Share this design
            </button>
            <span role="status" className="text-xs text-stone-500">
              {shared}
            </span>
          </div>

          <dl className="mt-6 space-y-3 border-t border-stone-200 pt-4 text-sm text-stone-700">
            <div className="flex items-center gap-2">
              <dt className="w-24 text-stone-500">Colours</dt>
              <dd className="flex items-center gap-2">
                <span className="flex gap-1" aria-hidden="true">
                  {[template.theme.background, template.theme.text, template.theme.accent].map((c) => (
                    <span key={c} title={c} className="h-5 w-5 rounded-full border border-stone-300" style={{ background: c }} />
                  ))}
                </span>
                {colour.name}
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-24 text-stone-500">Fonts</dt>
              <dd>
                {template.theme.font_heading} headings, {template.theme.font_body} text
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 text-stone-500">Included</dt>
              <dd>
                <ul className="space-y-0.5">
                  {template.sections.map((s) => (
                    <li key={s.type}>{SECTIONS[s.type].label}</li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </aside>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-12">
          <h2 id="related" className="mb-4 text-xl font-semibold text-stone-900">
            More designs like this
          </h2>
          <ul className="grid gap-6 sm:grid-cols-3">
            {related.map((t) => (
              <li key={t.id}>
                <TemplateCard template={t} to={`/templates/${t.key}`} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
