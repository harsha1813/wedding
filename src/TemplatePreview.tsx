import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from './api'
import Renderer from './invitation/Renderer'
import { languageName } from './invitation/language'
import { SAMPLE_TIMEZONE, sampleEvents, sampleSections } from './invitation/sampleData'
import type { Template } from './types'

/** One design, shown as the full card with sample details. Anyone can open this without an account. */
export default function TemplatePreview() {
  const { key } = useParams()
  const [template, setTemplate] = useState<Template | null>(null)
  const [state, setState] = useState<'loading' | 'missing' | 'ready'>('loading')
  const [wide, setWide] = useState(false)

  useEffect(() => {
    api<Template[]>('GET', '/templates')
      .then((all) => {
        const found = all.find((t) => t.key === key) ?? null
        setTemplate(found)
        setState(found ? 'ready' : 'missing')
      })
      .catch(() => setState('missing'))
  }, [key])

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

  // In the demo, "use" applies the design to the demo wedding so you can keep editing it.
  const start = `/weddings/1/invitation?template=${encodeURIComponent(template.key)}`

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[1fr_320px]">
      <div>
        <Link to="/templates" className="text-sm text-stone-600 underline">
          All designs
        </Link>
        <div className="mb-3 mt-2 flex items-center justify-between">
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
        <p className="mt-1 text-sm text-stone-600">{languageName(template.locale)}</p>
        <dl className="mt-4 space-y-2 text-sm text-stone-700">
          <div className="flex items-center gap-2">
            <dt className="w-24 text-stone-500">Colours</dt>
            <dd className="flex gap-1" aria-label="Design colours">
              {[template.theme.background, template.theme.text, template.theme.accent].map((c) => (
                <span key={c} title={c} className="h-5 w-5 rounded-full border border-stone-300" style={{ background: c }} />
              ))}
            </dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-24 text-stone-500">Fonts</dt>
            <dd>
              {template.theme.font_heading} headings, {template.theme.font_body} text
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-sm text-stone-600">You can change the colours, fonts, wording and section order after you pick a design.</p>
        <Link to={start} className="mt-5 block rounded-md bg-rose-700 px-4 py-3 text-center font-medium text-white hover:bg-rose-800">
          Use this template
        </Link>
      </aside>
    </main>
  )
}
