import { useState, type ReactNode } from 'react'
import Renderer from './invitation/Renderer'
import { SECTIONS } from './invitation/sections'
import type { Font, Section, Theme, WeddingEvent } from './types'

const FONTS: Font[] = ['serif', 'sans', 'script']

const input =
  'w-full rounded-md border border-stone-300 px-2 py-1.5 text-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500'

type Props = {
  theme: Theme
  onTheme: (theme: Theme) => void
  sections: Section[]
  onSections: (sections: Section[]) => void
  /** Validation errors from the server, keyed like "sections.0.settings.title" (or with a "draft." prefix). */
  errors?: Record<string, string[]>
  errorPrefix?: string
  /** Sections to preview. Defaults to the enabled ones; the create page fills blanks with sample text here. */
  previewSections?: Section[]
  events: WeddingEvent[]
  weddingName: string
  locale: 'ms' | 'en'
  timezone: string
  /** Host-specific controls, shown above the theme (the editor's save and publish bar, for example). */
  top?: ReactNode
}

/** Theme controls, the section list and a live preview. Used by the editor and by the signed-out create page. */
export default function InvitationBuilder({
  theme,
  onTheme,
  sections,
  onSections,
  errors = {},
  errorPrefix = '',
  previewSections,
  events,
  weddingName,
  locale,
  timezone,
  top,
}: Props) {
  const [open, setOpen] = useState<string | null>(null)

  function move(index: number, delta: number) {
    const next = [...sections]
    const target = index + delta
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    onSections(next)
  }

  const patch = (index: number, change: Partial<Section>) => onSections(sections.map((s, i) => (i === index ? { ...s, ...change } : s)))
  const errorFor = (i: number, key: string) => errors[`${errorPrefix}sections.${i}.settings.${key}`]?.join(' ')

  return (
    <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
      <div>
        {top}

        <fieldset className="mb-4 rounded-md border border-stone-200 p-3">
          <legend className="px-1 text-sm font-medium">Theme</legend>
          <div className="grid grid-cols-3 gap-2">
            {(['background', 'text', 'accent'] as const).map((k) => (
              <label key={k} className="text-xs capitalize">
                {k}
                <input type="color" value={theme[k]} onChange={(e) => onTheme({ ...theme, [k]: e.target.value })} className="mt-1 h-9 w-full" />
              </label>
            ))}
            {(['font_heading', 'font_body'] as const).map((k) => (
              <label key={k} className="col-span-3 text-xs sm:col-span-1">
                {k === 'font_heading' ? 'Heading font' : 'Body font'}
                <select value={theme[k]} onChange={(e) => onTheme({ ...theme, [k]: e.target.value as Font })} className={`${input} mt-1`}>
                  {FONTS.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </fieldset>

        <ul className="space-y-2">
          {sections.map((s, i) => {
            const def = SECTIONS[s.type]
            const isOpen = open === s.type
            return (
              <li key={s.type} className="rounded-md border border-stone-200">
                <div className="flex items-center gap-2 px-3 py-2">
                  <input type="checkbox" checked={s.enabled} onChange={(e) => patch(i, { enabled: e.target.checked })} aria-label={`Show ${def.label}`} />
                  <button type="button" onClick={() => setOpen(isOpen ? null : s.type)} className="flex-1 text-left text-sm font-medium">
                    {def.label}
                  </button>
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${def.label} up`} className="px-1 disabled:opacity-30">
                    ↑
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === sections.length - 1} aria-label={`Move ${def.label} down`} className="px-1 disabled:opacity-30">
                    ↓
                  </button>
                </div>
                {isOpen && (
                  <div className="space-y-2 border-t border-stone-200 p-3">
                    {def.fields.map((f) => (
                      <label key={f.key} className="block text-xs">
                        {f.label}
                        {f.multiline ? (
                          <textarea
                            rows={5}
                            value={s.settings[f.key] ?? ''}
                            onChange={(e) => patch(i, { settings: { ...s.settings, [f.key]: e.target.value } })}
                            className={`${input} mt-1`}
                          />
                        ) : (
                          <input
                            value={s.settings[f.key] ?? ''}
                            onChange={(e) => patch(i, { settings: { ...s.settings, [f.key]: e.target.value } })}
                            className={`${input} mt-1`}
                          />
                        )}
                        {errorFor(i, f.key) && (
                          <span role="alert" className="text-rose-700">
                            {errorFor(i, f.key)}
                          </span>
                        )}
                      </label>
                    ))}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>

      <div className="lg:sticky lg:top-4 lg:self-start">
        <p className="mb-2 text-sm text-stone-600">Live preview</p>
        <div className="mx-auto h-[75vh] max-w-[420px] overflow-y-auto rounded-2xl border-4 border-stone-800">
          <Renderer
            theme={theme}
            sections={(previewSections ?? sections).filter((s) => s.enabled)}
            events={events}
            weddingName={weddingName}
            locale={locale}
            timezone={timezone}
          />
        </div>
      </div>
    </div>
  )
}
