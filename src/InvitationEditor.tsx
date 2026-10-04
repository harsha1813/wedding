import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, ApiError } from './api'
import InvitationBuilder from './InvitationBuilder'
import TemplateCard from './TemplateCard'
import type { Invitation, Section, Template, Theme, Wedding } from './types'

const HASH_BASE = `${window.location.origin}${window.location.pathname}#`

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

  function adopt(inv: Invitation) {
    setInvitation(inv)
    setTheme(inv.theme)
    setSections(inv.sections)
  }

  useEffect(() => {
    Promise.all([
      api<Wedding>('GET', `/weddings/${id}`),
      api<Template[]>('GET', '/templates'),
      api<Invitation>('GET', `/weddings/${id}/invitation`).catch((e) => {
        if (e instanceof ApiError && e.status === 404) return null
        throw e
      }),
    ])
      .then(([w, tpls, inv]) => {
        setWedding(w)
        setTemplates(tpls)
        if (inv) adopt(inv)
        setLoaded(true)
      })
      .catch(() => setStatus('Could not load the editor.'))
  }, [id])

  async function chooseTemplate(templateId: number) {
    adopt(await api<Invitation>('POST', `/weddings/${id}/invitation`, { template_id: templateId }))
  }

  async function run(label: string, fn: () => Promise<void>) {
    setStatus(label)
    setErrors({})
    try {
      await fn()
    } catch (err) {
      if (err instanceof ApiError && err.errors) setErrors(err.errors)
      setStatus('Could not save. Check the highlighted fields.')
    }
  }

  const body = () => ({ theme, sections: sections.map(({ type, enabled, settings }) => ({ type, enabled, settings })) })

  const save = () =>
    run('Saving…', async () => {
      adopt(await api<Invitation>('PUT', `/weddings/${id}/invitation`, body()))
      setStatus('Saved.')
    })

  const setPublished = (publish: boolean) =>
    run(publish ? 'Publishing…' : 'Unpublishing…', async () => {
      // Publish what the owner is looking at, not an older saved version.
      await api('PUT', `/weddings/${id}/invitation`, body())
      adopt(await api<Invitation>(publish ? 'POST' : 'DELETE', `/weddings/${id}/invitation/publish`))
      setStatus(publish ? 'Published.' : 'Unpublished.')
    })

  if (!loaded || !wedding) {
    return <main className="p-8 text-stone-600">{status || 'Loading…'}</main>
  }

  if (!invitation || !theme) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Link to={`/weddings/${id}`} className="text-sm underline">
          Back to {wedding.name}
        </Link>
        <h1 className="mb-4 mt-2 text-2xl font-semibold">Choose a template</h1>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((tpl) => (
            <li key={tpl.id}>
              <TemplateCard template={tpl} onSelect={() => chooseTemplate(tpl.id)} />
            </li>
          ))}
        </ul>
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
            <h1 className="mb-4 mt-2 text-xl font-semibold">Invitation</h1>

            <div className="mb-4 flex flex-wrap items-center gap-2">
              <button onClick={save} className="rounded-md bg-rose-700 px-4 py-2 text-sm font-medium text-white hover:bg-rose-800">
                Save
              </button>
              {invitation.published_at ? (
                <button onClick={() => setPublished(false)} className="rounded-md border border-stone-300 px-4 py-2 text-sm">
                  Unpublish
                </button>
              ) : (
                <button onClick={() => setPublished(true)} className="rounded-md border border-rose-700 px-4 py-2 text-sm text-rose-700">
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
                <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="text-rose-700 underline">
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
