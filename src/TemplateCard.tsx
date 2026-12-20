
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Renderer from './invitation/Renderer'
import { languageName } from './invitation/language'
import { SAMPLE_TIMEZONE, sampleEvents, sampleSections } from './invitation/sampleData'
import type { Template } from './types'
import { useLanguage } from './i18n/LanguageContext'

const PREVIEW_WIDTH = 390

function Thumbnail({ template }: { template: Template }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.5)

  useEffect(() => {
    const el = box.current
    if (!el) return

    const update = () => setScale(el.clientWidth / PREVIEW_WIDTH)
    update()

    const observer = new ResizeObserver(update)
    observer.observe(el)

    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={box}
      className="relative aspect-[4/5] overflow-hidden bg-blush/40"
      style={{
        maskImage: 'linear-gradient(to bottom, black 78%, transparent)',
        WebkitMaskImage: 'linear-gradient(to bottom, black 78%, transparent)',
      }}
      aria-hidden="true"
    >
      <div
        style={{
          width: PREVIEW_WIDTH,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
        className="pointer-events-none absolute left-0 top-0 select-none"
      >
        <Renderer
          theme={template.theme}
          sections={sampleSections(template).slice(0, 3)}
          events={sampleEvents(template)}
          weddingName="Sample"
          locale={template.locale}
          timezone={SAMPLE_TIMEZONE}
        />
      </div>
    </div>
  )
}

type Props = { template: Template } & (
  | { to: string; onSelect?: never }
  | { onSelect: () => void; to?: never }
)

/** A design in the catalogue. Either links to its preview, or (inside the editor) selects it. */
export default function TemplateCard({ template, to, onSelect }: Props) {
  const { t } = useLanguage()

  const label = `${template.name}, ${languageName(template.locale)}`
  const swatches = [
    template.theme.background,
    template.theme.text,
    template.theme.accent,
  ]

  const body = (
    <>
      <Thumbnail template={template} />

      <div className="flex items-start justify-between gap-3 p-4">
        <div className="text-left">
          <p className="display-heading text-lg font-semibold text-ink">
            {template.name}
          </p>

          <p className="mt-0.5 text-xs text-muted">
            {[languageName(template.locale), ...(template.tags ?? [])].join(' · ')}
          </p>
        </div>

        <span className="mt-1 flex shrink-0 -space-x-1.5" aria-hidden="true">
          {swatches.map((c, i) => (
            <span
              key={i}
              className="h-5 w-5 rounded-full border-2 border-white shadow-sm"
              style={{ background: c }}
            />
          ))}
        </span>
      </div>
    </>
  )

  const shell =
    'group block w-full overflow-hidden rounded-2xl border border-line bg-white transition duration-200 hover:-translate-y-1 hover:border-rose-300 hover:shadow-[0_18px_40px_-18px_rgba(42,35,33,0.35)] focus-visible:outline-2 focus-visible:outline-rose-600'

  return (
    <article>
      {to ? (
        <Link
          to={to}
          aria-label={`${t.templateCard.preview} ${label}`}
          className={shell}
        >
          {body}
        </Link>
      ) : (
        <button
          type="button"
          onClick={onSelect}
          aria-label={`${t.templateCard.use} ${label}`}
          className={shell}
        >
          {body}
        </button>
      )}
    </article>
  )
}
