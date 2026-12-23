import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, ApiError } from './api'
import type { Wedding, WeddingEvent } from './types'

const steps = [
  { to: '/weddings/1/invitation', title: '1. Edit the invitation', text: 'Change colours and text, reorder sections, try pasting a <script> tag or a non-https link, and see it get rejected.' },
  { to: '/weddings/1/guests', title: '2. Open a guest’s private link', text: 'Each household has its own link and QR code. Click "Open as guest" and answer for them.' },
  { to: '/weddings/1/rsvps', title: '3. Watch the dashboard update', text: 'Counts change as guests answer. You can correct any answer and export a CSV.' },
]

export default function Overview() {
  const { id } = useParams<{ id: string }>()
  const [wedding, setWedding] = useState<Wedding | null>(null)
  const [events, setEvents] = useState<WeddingEvent[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
  if (!id) return

  api<Wedding>('GET', `/weddings/${id}`)
    .then((w) => {
      setWedding(w)
      setEvents(w.events ?? [])
    })
    .catch((err) => {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to load wedding details.',
      )
    })
}, [id])

  async function addEvent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    setError('')
    try {
      const event = await api<WeddingEvent>('POST', '/weddings/1/events', {
        name: f.get('name'),
        starts_at: f.get('starts_at'),
        venue_name: f.get('venue_name') || null,
      })
      setEvents((list) => [...list, event].sort((a, b) => a.starts_at.localeCompare(b.starts_at)))
      form.reset()
    } catch (err) {
      setError(err instanceof ApiError ? Object.values(err.errors).flat().join(' ') : 'Something went wrong.')
    }
  }

  if (!wedding) return <p className="p-8 text-stone-600">Loading…</p>

  const input =
    'rounded-md border border-stone-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500'

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-stone-900">{wedding.name}</h1>
      <p className="mb-6 text-sm text-stone-500">An invented couple. Try the whole loop in three steps:</p>

      <ol className="mb-8 grid gap-3 sm:grid-cols-3">
        {steps.map((s) => (
          <li key={s.to}>
            <Link to={s.to} className="block h-full rounded-lg border border-stone-200 p-4 hover:border-rose-500">
              <span className="block font-medium text-stone-900">{s.title}</span>
              <span className="mt-1 block text-sm text-stone-600">{s.text}</span>
            </Link>
          </li>
        ))}
      </ol>

      <h2 className="mb-2 font-medium text-stone-800">Events</h2>
      <ul className="mb-4 space-y-2">
        {events.map((ev) => (
          <li key={ev.id} className="rounded-md border border-stone-200 px-4 py-3">
            <span className="font-medium">{ev.name}</span>
            <span className="ml-2 text-sm text-stone-500">
              {new Date(ev.starts_at).toLocaleString(undefined, { timeZone: wedding.timezone })}
              {ev.venue_name && ` · ${ev.venue_name}`}
            </span>
          </li>
        ))}
      </ul>

      <form onSubmit={addEvent} className="grid gap-2 sm:grid-cols-[1fr_auto_1fr_auto]">
        <input name="name" required placeholder="Event name" aria-label="Event name" className={input} />
        <input name="starts_at" type="datetime-local" required aria-label="Starts at" className={input} />
        <input name="venue_name" placeholder="Venue" aria-label="Venue" className={input} />
        <button className="rounded-md bg-rose-700 px-4 py-2 text-sm font-medium text-white hover:bg-rose-800">Add</button>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      <section className="mt-10 rounded-lg bg-stone-50 p-4 text-sm text-stone-600">
        <h2 className="mb-1 font-medium text-stone-800">What the real product adds</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Accounts with cookie-based auth, and every wedding isolated from every other (a test checks every route).</li>
          <li>Private 40-character tokens for RSVP links, rate limited, never shown in page HTML.</li>
          <li>Server-rendered share pages so WhatsApp link previews work.</li>
          <li>Event times entered in the wedding&rsquo;s time zone and stored as UTC.</li>
        </ul>
      </section>
    </main>
  )
}
