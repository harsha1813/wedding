import { useState, type ReactNode } from 'react'
import { EditablePreview } from './CardPreview'
import { SECTIONS } from './invitation/sections'
import type { Font, Section, Theme, WeddingEvent } from './types'

const FONTS: Font[] = ['serif', 'sans', 'script']

const input =
  'w-full rounded-lg border border-line bg-white px-2.5 py-1.5 text-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500'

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
  locale: 'en' | 'te' | 'bi'
  timezone: string
  /** Host-specific controls, shown above everything (the editor's save and publish bar, for example). */
  top?: ReactNode
  /** Fields that belong with the card but are not sections, such as the create page's "Your details". */
  details?: ReactNode
  /** Where the preview sticks on a wide screen, as a Tailwind class. Hosts with a sticky header lower it. */
  stickyTop?: string
}

/**
 * Theme controls, the section list and a live preview, used by the editor and by the signed-out create page.
 * On a wide screen the preview stays in view beside the controls; on a phone, tabs switch between the two.
 */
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
  details,
  stickyTop = 'lg:top-4',
}: Props) {
  const [open, setOpen] = useState<string | null>(null)
  const [tab, setTab] = useState<'edit' | 'preview'>('edit')

  function move(index: number, delta: number) {
    const next = [...sections]
    const target = index + delta
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    onSections(next)
  }

  const patch = (index: number, change: Partial<Section>) => onSections(sections.map((s, i) => (i === index ? { ...s, ...change } : s)))
  const errorFor = (i: number, key: string) => errors[`${errorPrefix}sections.${i}.settings.${key}`]?.join(' ')

  const tabClass = (active: boolean) => `flex-1 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${active ? 'bg-rose-700 text-white' : 'text-muted'}`

  return (
    <div>
      <div role="group" aria-label="Edit or preview" className="mb-4 flex gap-1 rounded-full border border-line bg-white p-1 lg:hidden">
        <button type="button" aria-pressed={tab === 'edit'} onClick={() => setTab('edit')} className={tabClass(tab === 'edit')}>
          Edit card
        </button>
        <button type="button" aria-pressed={tab === 'preview'} onClick={() => setTab('preview')} className={tabClass(tab === 'preview')}>
          See preview
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div className={`min-w-0 space-y-4 ${tab === 'edit' ? '' : 'hidden lg:block'}`}>
          {top}
          {details}

          <fieldset className="rounded-xl border border-line bg-white p-4">
            <legend className="px-1 text-sm font-semibold">Theme</legend>
            <div className="grid grid-cols-3 gap-3">
              {(['background', 'text', 'accent'] as const).map((k) => (
                <label key={k} className="text-xs capitalize text-muted">
                  {k}
                  <input type="color" value={theme[k]} onChange={(e) => onTheme({ ...theme, [k]: e.target.value })} className="mt-1 h-9 w-full cursor-pointer rounded-md border border-line bg-white p-0.5" />
                </label>
              ))}
              {(['font_heading', 'font_body'] as const).map((k) => (
                <label key={k} className="col-span-3 text-xs text-muted sm:col-span-1">
                  {k === 'font_heading' ? 'Heading font' : 'Body font'}
                  <select value={theme[k]} onChange={(e) => onTheme({ ...theme, [k]: e.target.value as Font })} className={`${input} mt-1 text-ink`}>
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
                <li key={s.type} className="rounded-xl border border-line bg-white">
                  <div className="flex items-center gap-2 px-3 py-2.5">
                    <input type="checkbox" checked={s.enabled} onChange={(e) => patch(i, { enabled: e.target.checked })} aria-label={`Show ${def.label}`} className="h-4 w-4 accent-rose-700" />
                    <button type="button" onClick={() => setOpen(isOpen ? null : s.type)} aria-expanded={isOpen} className="flex-1 text-left text-sm font-medium">
                      {def.label}
                    </button>
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${def.label} up`} className="rounded px-1.5 text-muted hover:text-ink disabled:opacity-30">
                      ↑
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === sections.length - 1} aria-label={`Move ${def.label} down`} className="rounded px-1.5 text-muted hover:text-ink disabled:opacity-30">
                      ↓
                    </button>
                  </div>
                  {isOpen && (
                    <div className="space-y-3 border-t border-line p-3">
                      {def.fields.map((f) => (
                        <label key={f.key} className="block text-xs text-muted">
                          {f.label}
                          {f.multiline ? (
                            <textarea
                              rows={5}
                              value={s.settings[f.key] ?? ''}
                              onChange={(e) => patch(i, { settings: { ...s.settings, [f.key]: e.target.value } })}
                              className={`${input} mt-1 text-ink`}
                            />
                          ) : (
                            <input
                              value={s.settings[f.key] ?? ''}
                              onChange={(e) => patch(i, { settings: { ...s.settings, [f.key]: e.target.value } })}
                              className={`${input} mt-1 text-ink`}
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

        <div className={`min-w-0 ${tab === 'preview' ? '' : 'hidden lg:block'} lg:sticky lg:self-start ${stickyTop}`}>
          <p className="mb-2 text-center text-xs font-medium uppercase tracking-wider text-muted">Live preview</p>
          <EditablePreview
            theme={theme}
            sections={previewSections ?? sections}
            events={events}
            weddingName={weddingName}
            locale={locale}
            timezone={timezone}
            className="mx-auto h-[70vh] min-h-[26rem] w-full max-w-[24rem] lg:h-[calc(100vh-10rem)]"
          />
        </div>
      </div>
    </div>
  )
}
