
import { useEffect, useRef, useState, type ReactNode } from 'react'
import Renderer from './invitation/Renderer'
import { SAMPLE_TIMEZONE, sampleEvents, sampleSections } from './invitation/sampleData'
import type {
  Section,
  Template,
  Theme,
  WeddingEvent,
  InvitationLanguage,
} from './types'

/** A phone-shaped frame. With `scroll` the card inside scrolls like it would on a guest's phone. */
export function DeviceFrame({
  children,
  scroll = false,
  wide = false,
  className = '',
}: {
  children: ReactNode
  scroll?: boolean
  wide?: boolean
  className?: string
}) {
  const outer = wide ? 'rounded-2xl border-[6px]' : 'rounded-[2.25rem] border-[9px]'
  const inner = wide ? 'rounded-lg' : 'rounded-[1.6rem]'

  return (
    <div className={`${outer} border-ink bg-ink shadow-[0_24px_60px_-20px_rgba(42,35,33,0.55)] ${className}`}>
      <div className={`h-full overflow-hidden bg-white ${inner} ${scroll ? 'overflow-y-auto' : ''}`}>
        {children}
      </div>
    </div>
  )
}

const DESIGN_WIDTH = 390

/** Draws its children at the design width and scales them to fit. */
function Scaled({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.6)

  useEffect(() => {
    const el = box.current
    if (!el) return

    const update = () => setScale(Math.min(1, el.clientWidth / DESIGN_WIDTH))

    update()

    const observer = new ResizeObserver(update)
    observer.observe(el)

    return () => observer.disconnect()
  }, [])

  return (
    <div ref={box} className="relative h-full w-full overflow-hidden">
      <div
        style={{
          width: DESIGN_WIDTH,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
        className="absolute left-0 top-0"
      >
        {children}
      </div>
    </div>
  )
}

type Props = {
  template: Pick<Template, 'locale' | 'theme' | 'sections'>
  limit?: number
  className?: string
  scroll?: boolean
  wide?: boolean
}

/** A design shown with invented sample details, inside a phone frame. */
export default function CardPreview({
  template,
  limit,
  className = '',
  scroll = false,
  wide = false,
}: Props) {
  const sections = sampleSections(template)

  const card = (
    <Renderer
      theme={template.theme}
      sections={limit ? sections.slice(0, limit) : sections}
      events={sampleEvents(template)}
      weddingName="Sample"
      locale={template.locale ?? 'en'}
      timezone={SAMPLE_TIMEZONE}
    />
  )

  return (
    <DeviceFrame scroll={scroll} wide={wide} className={className}>
      {scroll ? (
        card
      ) : (
        <div className="pointer-events-none h-full select-none">
          <Scaled>{card}</Scaled>
        </div>
      )}
    </DeviceFrame>
  )
}

/** The same frame around a card being edited. */
export function EditablePreview(props: {
  theme: Theme
  sections: Section[]
  events: WeddingEvent[]
  weddingName: string
  locale: InvitationLanguage
  timezone: string
  className?: string
}) {
  const { className = '', ...card } = props

  return (
    <DeviceFrame scroll className={className}>
      <Renderer
        {...card}
        sections={card.sections.filter((s) => s.enabled)}
        locale={card.locale ?? 'en'}
      />
    </DeviceFrame>
  )
}
