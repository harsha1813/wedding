import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, ApiError } from './api'
import InvitationBuilder from './InvitationBuilder'
import TemplateCard from './TemplateCard'
import type {
  Wedding,
  Template,
  Invitation,
  Theme,
  Section,
  InvitationLanguage,
} from './types'

const HASH_BASE = `${window.location.origin}${window.location.pathname}#`

const languageOptions: { value: InvitationLanguage; label: string }[] = [
  { value: 'te', label: 'à°¤à±†à°²à±à°—à±' },
  { value: 'en', label: 'English' },
  { value: 'bi', label: 'à°¤à±†à°²à±à°—à± + English' },
]

export default function InvitationEditor() {
  const { id } = useParams()

  const [wedding, setWedding] = useState<Wedding | null>(null)
  const [templates, setTemplates] = useState<Template[]>([])
  const [invitation, setInvitation] = useState<Invitation | null>(null)
  const [theme, setTheme] = useState<Theme | null>(null)
  const [sections, setSections] = useState<Section[]>([])
  const [status, setStatus] = useState('')
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [loaded, setLoaded] = useState(false)

  const [selectedLanguage, setSelectedLanguage] =
    useState<InvitationLanguage>('te')

  const [showTemplates, setShowTemplates] = useState(false)

  function adopt(inv: Invitation) {
    setInvitation(inv)
    setTheme(inv.theme)
    setSections(inv.sections)
  }


  useEffect(() => {
    if (!id) {
      setStatus('Wedding ID is missing.')
      return
    }

    let cancelled = false

    async function loadEditor() {
      try {
        setStatus('Loading editor...')

        const [w, tpls] = await Promise.all([
          api<Wedding & { invitation?: Invitation | null }>(
            'GET',
            `/weddings/${id}`,
          ),
          api<Template[]>('GET', '/templates'),
        ])

        if (cancelled) return

        setWedding(w)
        setTemplates(tpls)
        setSelectedLanguage(w.locale ?? 'en')

        if (w.invitation) {
          adopt(w.invitation)
        } else {
          setInvitation(null)
          setTheme(null)
          setSections([])
        }

        setLoaded(true)
        setStatus('')
      } catch (err) {
        if (cancelled) return

        console.error('Editor loading error:', err)

        setStatus(
          err instanceof Error
            ? `Could not load editor: ${err.message}`
            : 'Could not load the editor.',
        )
      }
    }

    loadEditor()

    return () => {
      cancelled = true
    }
  }, [id])


  async function chooseTemplate(template: Template) {
    try {
      setStatus('Changing invitation design...')
      setErrors({})

      const updatedInvitation = await api<Invitation>(
        'POST',
        `/weddings/${id}/invitation`,
        {
          template_id: template.id,
        },
      )

      adopt(updatedInvitation)

      setWedding((current) =>
        current
          ? { ...current, locale: template.locale }
          : current,
      )

      setSelectedLanguage(template.locale)
      setShowTemplates(false)
      setStatus('Invitation language and design updated.')
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        setErrors(err.errors)
      }

      setStatus('Could not change the invitation design.')
    }
  }

  async function run(label: string, fn: () => Promise<void>) {
    setStatus(label)
    setErrors({})

    try {
      await fn()
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        setErrors(err.errors)
      }

      setStatus('Could not save. Check the highlighted fields.')
    }
  }

  const body = () => ({
    theme,
    sections: sections.map(({ type, enabled, settings }) => ({
      type,
      enabled,
      settings,
    })),
  })

  const save = () =>
    run('Saving...', async () => {
      adopt(
        await api<Invitation>(
          'PUT',
          `/weddings/${id}/invitation`,
          body(),
        ),
      )

      setStatus('Saved.')
    })

  const setPublished = (publish: boolean) =>
    run(publish ? 'Publishing...' : 'Unpublishing...', async () => {
      await api('PUT', `/weddings/${id}/invitation`, body())

      adopt(
        await api<Invitation>(
          publish ? 'POST' : 'DELETE',
          `/weddings/${id}/invitation/publish`,
        ),
      )

      setStatus(publish ? 'Published.' : 'Unpublished.')
    })

  if (!loaded || !wedding) {
    return (
      <main className="p-8 text-stone-600">
        {status || 'Loading...'}
      </main>
    )
  }

  const filteredTemplates = templates.filter(
    (template) => template.locale === selectedLanguage,
  )

  if (!invitation || !theme) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Link to={`/weddings/${id}`} className="text-sm underline">
          Back to {wedding.name}
        </Link>

        <h1 className="mb-3 mt-4 text-2xl font-semibold">
          Choose your invitation language
        </h1>

        <div className="mb-6 flex flex-wrap gap-2">
          {languageOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setSelectedLanguage(option.value)}
              className={`rounded-full border px-4 py-2 text-sm ${
                selectedLanguage === option.value
                  ? 'border-rose-700 bg-rose-700 text-white'
                  : 'border-stone-300 text-stone-700 hover:border-rose-500'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <h2 className="mb-4 text-xl font-semibold">
          Choose a design
        </h2>

        {filteredTemplates.length === 0 ? (
          <p className="text-stone-600">
            No designs are currently available for this language.
          </p>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template) => (
              <li key={template.id}>
                <TemplateCard
                  template={template}
                  onSelect={() => chooseTemplate(template)}
                />
              </li>
            ))}
          </ul>
        )}

        {status && (
          <p role="status" className="mt-4 text-sm text-stone-600">
            {status}
          </p>
        )}
      </main>
    )
  }

  const publicUrl = `${HASH_BASE}/invite/${wedding.slug}`

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <InvitationBuilder
        theme={theme}
        onTheme={setTheme}
        sections={sections}
        onSections={setSections}
        errors={errors}
        events={wedding.events ?? []}
        weddingName={wedding.name}
        locale={wedding.locale}
        timezone={wedding.timezone}
        top={
          <>
            <Link to={`/weddings/${id}`} className="text-sm underline">
              Back to {wedding.name}
            </Link>

            <h1 className="mb-3 mt-2 text-xl font-semibold">
              Invitation Editor
            </h1>

            <div className="mb-4 rounded-lg border border-stone-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-stone-800">
                    Invitation language
                  </p>
                  <p className="mt-1 text-sm text-stone-500">
                    Current language: {
                      languageOptions.find(
                        (option) => option.value === wedding.locale,
                      )?.label ?? 'English'
                    }
                  </p>
                </div>

                <button
                  onClick={() => {
                    setSelectedLanguage(wedding.locale)
                    setShowTemplates(!showTemplates)
                  }}
                  className="rounded-md border border-rose-700 px-4 py-2 text-sm text-rose-700 hover:bg-rose-50"
                >
                  {showTemplates
                    ? 'Close language selection'
                    : 'Change language / design'}
                </button>
              </div>

              {showTemplates && (
                <div className="mt-5 border-t border-stone-200 pt-4">
                  <h2 className="mb-3 font-semibold">
                    Select invitation language
                  </h2>

                  <div className="mb-5 flex flex-wrap gap-2">
                    {languageOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setSelectedLanguage(option.value)}
                        className={`rounded-full border px-4 py-2 text-sm ${
                          selectedLanguage === option.value
                            ? 'border-rose-700 bg-rose-700 text-white'
                            : 'border-stone-300 text-stone-700 hover:border-rose-500'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>

                  <h3 className="mb-3 font-medium">
                    Choose a design
                  </h3>

                  {filteredTemplates.length === 0 ? (
                    <p className="text-sm text-stone-500">
                      No designs available for this language.
                    </p>
                  ) : (
                    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {filteredTemplates.map((template) => (
                        <li key={template.id}>
                          <TemplateCard
                            template={template}
                            onSelect={() => chooseTemplate(template)}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <div className="mb-4 flex flex-wrap items-center gap-2">
              <button
                onClick={save}
                className="rounded-md bg-rose-700 px-4 py-2 text-sm font-medium text-white hover:bg-rose-800"
              >
                Save
              </button>

              {invitation.published_at ? (
                <button
                  onClick={() => setPublished(false)}
                  className="rounded-md border border-stone-300 px-4 py-2 text-sm"
                >
                  Unpublish
                </button>
              ) : (
                <button
                  onClick={() => setPublished(true)}
                  className="rounded-md border border-rose-700 px-4 py-2 text-sm text-rose-700"
                >
                  Publish
                </button>
              )}

              <span role="status" className="text-sm text-stone-600">
                {status}
              </span>
            </div>

            {invitation.published_at && (
              <p className="mb-4 break-all text-sm">
                Live at{' '}
                <a
                  href={publicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-rose-700 underline"
                >
                  {publicUrl}
                </a>
              </p>
            )}
          </>
        }
      />
    </main>
  )
}
