import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, ApiError, getAuthToken } from './api'
import { emptyEvent, loadDraft, saveDraft, clearDraft, type DraftEvent } from './draftStore'
import InvitationBuilder from './InvitationBuilder'
import { SAMPLE_TIMEZONE, sampleEvents, sampleSections } from './invitation/sampleData'
import type { Section, Template, Theme } from './types'

const field =
  'mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500'

// "Your details" edits these fields of the sections directly, so the details and the section editor never disagree.
const getSetting = (sections: Section[], type: Section['type'], key: string) => sections.find((s) => s.type === type)?.settings[key] ?? ''
const setSetting = (sections: Section[], type: Section['type'], key: string, value: string): Section[] =>
  sections.map((s) => (s.type === type ? { ...s, settings: { ...s.settings, [key]: value } } : s))

/** Customise a design without an account. The work is kept in this browser until the visitor signs up to save it. */
export default function CreatePage() {
  const { key = '' } = useParams()
  // Keyed by design, so moving to another design starts from a clean state instead of reusing this one.
  return <CreateForm key={key} designKey={key} />
}

function CreateForm({ designKey: key }: { designKey: string }) {
  const navigate = useNavigate()
  const [template, setTemplate] = useState<Template | null>(null)
  const [state, setState] = useState<'loading' | 'missing' | 'ready'>('loading')
  const [theme, setTheme] = useState<Theme | null>(null)
  const [sections, setSections] = useState<Section[]>([])
  const [event, setEvent] = useState<DraftEvent>(emptyEvent)
  const [restored, setRestored] = useState(false)
  const [problems, setProblems] = useState<string[]>([])

  useEffect(() => {
    api<Template[]>('GET', '/templates')
      .then((all) => {
        const found = all.find((t) => t.key === key) ?? null
        setTemplate(found)
        if (!found) return setState('missing')

        const saved = loadDraft(found.key)
        setTheme(saved?.theme ?? found.theme)
        setSections(saved?.sections ?? found.sections)
        setEvent(saved?.event ?? emptyEvent)
        setRestored(!!saved)
        setState('ready')
      })
      .catch(() => setState('missing'))
  }, [key])

  // Autosave on every change, but only once the design has loaded, so an empty page never overwrites a draft.
  useEffect(() => {
    if (state !== 'ready' || !template || !theme) return
    saveDraft({ templateKey: template.key, theme, sections, event })
  }, [state, template, theme, sections, event])

  const previewSections = useMemo(() => (template ? sampleSections({ locale: template.locale, sections }) : []), [template, sections])

  const previewEvents = useMemo(() => {
    if (!template) return []
    // The visitor's own event once they have filled it in; sample events until then, for preview only.
    if (event.name.trim() && event.starts_at) {
      return [{ name: event.name, starts_at: new Date(`${event.starts_at}:00+05:30`).toISOString(), venue_name: event.venue_name || null }]
    }
    return sampleEvents(template)
  }, [template, event])

  if (state === 'loading') return <p className="p-8 text-stone-600">Loading…</p>
  if (state === 'missing' || !template || !theme) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
        <p className="text-stone-700">That design does not exist.</p>
        <Link to="/templates" className="text-rose-700 underline">
          Back to all designs
        </Link>
      </main>
    )
  }

  const startOver = () => {
    clearDraft(template.key)
    setTheme(template.theme)
    setSections(template.sections)
    setEvent(emptyEvent)
    setRestored(false)
  }


const finish = async () => {
  setProblems([])

  // Require login before saving the invitation.
  if (!getAuthToken()) {
    const returnPath = `/create/${template.key}`
    navigate(`/auth?redirect=${encodeURIComponent(returnPath)}`)
    return
  }

  const groom = getSetting(sections, 'couple', 'groom_name').trim()
  const bride = getSetting(sections, 'couple', 'bride_name').trim()
  const hasEvent = event.name.trim() !== '' && event.starts_at !== ''

  try {
    const response = await api<{
      message: string
      wedding: {
        id: number
        name: string
        slug: string
        status: string
      }
    }>('POST', '/weddings', {
      name: groom && bride ? `${groom} & ${bride}` : 'My wedding',
      draft: {
        template_key: template.key,
        theme,
        sections: sections.map(({ type, enabled, settings }) => ({
          type,
          enabled,
          settings,
        })),
        events: hasEvent
          ? [{
              name: event.name,
              starts_at: event.starts_at,
              venue_name: event.venue_name || null,
            }]
          : [],
      },
    })

    clearDraft(template.key)

    // Navigate using the real wedding ID returned by Laravel.
    navigate(`/weddings/${response.wedding.id}/invitation`)
  } catch (err) {
    setProblems(
      err instanceof ApiError
        ? Object.values(err.errors).flat()
        : ['Something went wrong.'],
    )
  }
}

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12">
      <div className="-mx-4 mb-6 border-b border-line bg-ivory/95 px-4 py-3 backdrop-blur lg:sticky lg:top-14 lg:z-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <Link
              to={`/templates/${template.key}`}
              className="text-xs text-muted underline underline-offset-4"
            >
              Back to the preview
            </Link>
            <h1 className="display-heading text-2xl font-semibold">
              Make your card: {template.name}
            </h1>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={startOver}
              className="rounded-full border border-line bg-white px-4 py-2 text-sm text-muted transition-colors hover:border-rose-300 hover:text-ink"
            >
              Start over
            </button>
            <button
              type="button"
              onClick={finish}
              className="rounded-full bg-rose-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-800"
            >
              Save &amp; publish
            </button>
          </div>
        </div>
        <p className="mt-1 text-xs text-muted">
          No account needed to customise. In the demo, saving applies the card
          to the demo wedding. Your changes are saved automatically in this
          browser, so you can leave and come back.
        </p>
      </div>

      {restored && (
        <p
          role="status"
          className="mb-4 rounded-xl bg-blush p-3 text-sm text-ink"
        >
          Welcome back: we kept your earlier changes in this browser.
        </p>
      )}

      {problems.length > 0 && (
        <ul
          role="alert"
          className="mb-4 list-disc space-y-1 pl-5 text-sm text-rose-700"
        >
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}

      <InvitationBuilder
        theme={theme}
        onTheme={setTheme}
        sections={sections}
        onSections={setSections}
        previewSections={previewSections}
        events={previewEvents}
        weddingName="Preview"
        locale={template.locale}
        timezone={SAMPLE_TIMEZONE}
        stickyTop="lg:top-40"
        details={
          <fieldset className="grid gap-3 rounded-xl border border-line bg-white p-4 sm:grid-cols-2">
            <legend className="px-1 text-sm font-semibold">Your details</legend>
            <label className="text-xs text-muted">
              Groom
              <input
                value={getSetting(sections, "couple", "groom_name")}
                onChange={(e) =>
                  setSections(
                    setSetting(
                      sections,
                      "couple",
                      "groom_name",
                      e.target.value,
                    ),
                  )
                }
                className={field}
              />
            </label>
            <label className="text-xs text-muted">
              Bride
              <input
                value={getSetting(sections, "couple", "bride_name")}
                onChange={(e) =>
                  setSections(
                    setSetting(
                      sections,
                      "couple",
                      "bride_name",
                      e.target.value,
                    ),
                  )
                }
                className={field}
              />
            </label>
            <label className="text-xs text-muted">
              Date shown on the card
              <input
                value={getSetting(sections, "hero", "date_text")}
                placeholder={
                  template.locale === "te"
                    ? "20 మార్చి 2027"
                    : template.locale === "bi"
                      ? "20 మార్చి 2027 | 20 March 2027"
                      : "12 June 2027"
                }
                onChange={(e) =>
                  setSections(
                    setSetting(sections, "hero", "date_text", e.target.value),
                  )
                }
                className={field}
              />
            </label>
            <label className="text-xs text-muted">
              Event name
              <input
                value={event.name}
                onChange={(e) => setEvent({ ...event, name: e.target.value })}
                placeholder={
                  template.locale === "te"
                    ? "వివాహ వేడుక"
                    : template.locale === "bi"
                      ? "వివాహ వేడుక | Wedding Ceremony"
                      : "Ceremony"
                }
                className={field}
              />
            </label>
            <label className="text-xs text-muted">
              Starts at
              <input
                type="datetime-local"
                value={event.starts_at}
                onChange={(e) =>
                  setEvent({ ...event, starts_at: e.target.value })
                }
                className={field}
              />
            </label>
            <label className="text-xs text-muted">
              Venue
              <input
                value={event.venue_name}
                onChange={(e) =>
                  setEvent({ ...event, venue_name: e.target.value })
                }
                className={field}
              />
            </label>
          </fieldset>
        }
      />
    </main>
  );
}
