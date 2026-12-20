
import type { CSSProperties } from 'react'
import type { Font, Section, Theme, WeddingEvent, InvitationLanguage } from '../types'
import { SECTIONS } from './sections'

const FONT_STACKS: Record<Font, string> = {
  serif: 'Georgia, "Times New Roman", serif',
  sans: 'system-ui, -apple-system, "Segoe UI", sans-serif',
  script: '"Segoe Script", "Brush Script MT", "Lucida Handwriting", cursive',
}

type Props = {
  theme: Theme
  sections: Pick<Section, 'type' | 'settings'>[]
  events: WeddingEvent[]
  weddingName: string
  locale: InvitationLanguage
  timezone: string
}

// One renderer, used by both the editor preview and the public page.
export default function Renderer({
  theme,
  sections,
  events,
  weddingName,
  locale,
  timezone,
}: Props) {
  const style = {
    '--bg': theme.background,
    '--fg': theme.text,
    '--accent': theme.accent,
    '--font-heading': FONT_STACKS[theme.font_heading],
    '--font-body': FONT_STACKS[theme.font_body],
    background: 'var(--bg)',
    color: 'var(--fg)',
    fontFamily: 'var(--font-body)',
  } as CSSProperties

  return (
    <div style={style} className="min-h-full [&_.heading]:font-[family-name:var(--font-heading)]">
      {sections.map((s) => {
        const { Component } = SECTIONS[s.type]

        return (
          <Component
            key={s.type}
            settings={s.settings}
            events={events}
            weddingName={weddingName}
            locale={locale ?? 'en'}
            timezone={timezone}
          />
        )
      })}
    </div>
  )
}
