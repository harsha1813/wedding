import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Renderer from './invitation/Renderer'
import { languageName } from './invitation/language'
import { SAMPLE_TIMEZONE, sampleEvents, sampleSections } from './invitation/sampleData'
import type { Template } from './types'

const PREVIEW_WIDTH = 390 // the width the card is designed for; the thumbnail scales this down to fit

// A small, non-interactive live render of the design. Only the first three sections are drawn,
// so no countdown timers run for every card in the grid.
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
      className="relative aspect-[4/5] overflow-hidden bg-stone-50"
      // Fade the bottom edge so the crop reads as intentional rather than a card cut in half.
      style={{ maskImage: 'linear-gradient(to bottom, black 78%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, black 78%, transparent)' }}
      aria-hidden="true"
    >
      <div style={{ width: PREVIEW_WIDTH, transform: `scale(${scale})`, transformOrigin: 'top left' }} className="pointer-events-none absolute left-0 top-0 select-none">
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

type Props = { template: Template } & ({ to: string; onSelect?: never } | { onSelect: () => void; to?: never })

/** A design in the catalogue. Either links to its preview, or (inside the editor) selects it. */
export default function TemplateCard({ template, to, onSelect }: Props) {
  const label = `${template.name}, ${languageName(template.locale)}`
  const swatches = [template.theme.background, template.theme.text, template.theme.accent]

  const body = (
    <>
      <Thumbnail template={template} />
      <div className="flex items-center justify-between gap-2 p-3">
        <div className="text-left">
          <p className="font-medium text-stone-900">{template.name}</p>
          <p className="text-xs text-stone-500">
            {[languageName(template.locale), ...(template.tags ?? [])].join(' · ')}
          </p>
        </div>
        <span className="flex gap-1" aria-hidden="true">
          {swatches.map((c, i) => (
            <span key={i} className="h-4 w-4 rounded-full border border-stone-300" style={{ background: c }} />
          ))}
        </span>
      </div>
    </>
  )

  const shell = 'block w-full overflow-hidden rounded-xl border border-stone-200 bg-white transition hover:border-rose-500 hover:shadow-md focus-visible:outline-2 focus-visible:outline-rose-600'

  return (
    <article>
      {to ? (
        <Link to={to} aria-label={`Preview ${label}`} className={shell}>
          {body}
        </Link>
      ) : (
        <button type="button" onClick={onSelect} aria-label={`Use ${label}`} className={shell}>
          {body}
        </button>
      )}
    </article>
  )
}
