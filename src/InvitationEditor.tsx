import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api, ApiError } from './api'
import { SECTIONS } from './invitation/sections'
import Renderer from './invitation/Renderer'
import type { Font, Invitation, Section, Template, Theme, Wedding } from './types'

const FONTS: Font[] = ['serif', 'sans', 'script']
const HASH_BASE = `${window.location.origin}${window.location.pathname}#`

const input =
  'w-full rounded-md border border-stone-300 px-2 py-1.5 text-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500'

export default function InvitationEditor() {
  const { id } = useParams()
  const [params, setParams] = useSearchParams()
  const [wedding, setWedding] = useState<Wedding | null>(null)
  const [templates, setTemplates] = useState<Template[]>([])
  const [invitation, setInvitation] = useState<Invitation | null>(null)
  const [theme, setTheme] = useState<Theme | null>(null)
  const [sections, setSections] = useState<Section[]>([])
  const [open, setOpen] = useState<string | null>(null)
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
      .then(async ([w, tpls, inv]) => {
        setWedding(w)
        setTemplates(tpls)

        // Arriving from the catalogue: switch the demo invitation to the chosen design, then drop the
        // param so a reload does not overwrite later edits.
        const wanted = tpls.find((t) => t.key === params.get('template'))
        if (wanted && inv?.template_id !== wanted.id) {
          inv = await api<Invitation>('POST', `/weddings/${id}/invitation`, { template_id: wanted.id })
          setWedding(await api<Wedding>('GET', `/weddings/${id}`))
        }
        if (wanted) setParams({}, { replace: true })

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

  const save = () =>
    run('Saving…', async () => {
      const inv = await api<Invitation>('PUT', `/weddings/${id}/invitation`, {
        theme,
        sections: sections.map(({ type, enabled, settings }) => ({ type, enabled, settings })),
      })
      adopt(inv)
      setStatus('Saved.')
    })

  const setPublished = (publish: boolean) =>
    run(publish ? 'Publishing…' : 'Unpublishing…', async () => {
      // Publish what the owner is looking at, not an older saved version.
      await api('PUT', `/weddings/${id}/invitation`, {
        theme,
        sections: sections.map(({ type, enabled, settings }) => ({ type, enabled, settings })),
      })
      adopt(await api<Invitation>(publish ? 'POST' : 'DELETE', `/weddings/${id}/invitation/publish`))
      setStatus(publish ? 'Published.' : 'Unpublished.')
    })

  function move(index: number, delta: number) {
    const next = [...sections]
    const target = index + delta
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    setSections(next)
  }

  const patch = (index: number, change: Partial<Section>) =>
    setSections((list) => list.map((s, i) => (i === index ? { ...s, ...change } : s)))

  if (!loaded || !wedding) {
    return <main className="p-8 text-stone-600">{status || 'Loading…'}</main>
  }

  if (!invitation || !theme) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Link to={`/weddings/${id}`} className="text-sm underline">
          Back to {wedding.name}
        </Link>
        <h1 className="mb-4 mt-2 text-2xl font-semibold">Choose a template</h1>
        <ul className="grid gap-3 sm:grid-cols-2">
          {templates.map((tpl) => (
            <li key={tpl.id}>
              <button
                onClick={() => chooseTemplate(tpl.id)}
                className="w-full rounded-lg border border-stone-300 p-5 text-left hover:border-rose-500"
              >
                <span className="block font-medium">{tpl.name}</span>
                <span className="text-sm text-stone-500">{tpl.locale === 'ms' ? 'Bahasa Melayu' : 'English'}</span>
              </button>
            </li>
          ))}
        </ul>
      </main>
    )
  }

  const publicUrl = `${HASH_BASE}/invite/${wedding.slug}`
  const errorFor = (i: number, key: string) => errors[`sections.${i}.settings.${key}`]?.join(' ')

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[400px_1fr]">
      <div>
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

        <fieldset className="mb-4 rounded-md border border-stone-200 p-3">
          <legend className="px-1 text-sm font-medium">Theme</legend>
          <div className="grid grid-cols-3 gap-2">
            {(['background', 'text', 'accent'] as const).map((k) => (
              <label key={k} className="text-xs capitalize">
                {k}
                <input
                  type="color"
                  value={theme[k]}
                  onChange={(e) => setTheme({ ...theme, [k]: e.target.value })}
                  className="mt-1 h-9 w-full"
                />
              </label>
            ))}
            {(['font_heading', 'font_body'] as const).map((k) => (
              <label key={k} className="col-span-3 text-xs sm:col-span-1">
                {k === 'font_heading' ? 'Heading font' : 'Body font'}
                <select
                  value={theme[k]}
                  onChange={(e) => setTheme({ ...theme, [k]: e.target.value as Font })}
                  className={`${input} mt-1`}
                >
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
                  <input
                    type="checkbox"
                    checked={s.enabled}
                    onChange={(e) => patch(i, { enabled: e.target.checked })}
                    aria-label={`Show ${def.label}`}
                  />
                  <button onClick={() => setOpen(isOpen ? null : s.type)} className="flex-1 text-left text-sm font-medium">
                    {def.label}
                  </button>
                  <button onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${def.label} up`} className="px-1 disabled:opacity-30">
                    ↑
                  </button>
                  <button onClick={() => move(i, 1)} disabled={i === sections.length - 1} aria-label={`Move ${def.label} down`} className="px-1 disabled:opacity-30">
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
            sections={sections.filter((s) => s.enabled)}
            events={wedding.events ?? []}
            weddingName={wedding.name}
            locale={wedding.locale}
            timezone={wedding.timezone}
          />
        </div>
      </div>
    </main>
  )
}
