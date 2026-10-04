import QRCode from 'qrcode'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, ApiError } from './api'
import type { Household, Wedding } from './types'

const HASH_BASE = `${window.location.origin}${window.location.pathname}#`

const button = 'rounded-md border border-stone-300 px-3 py-1.5 text-sm hover:border-rose-500'
const input =
  'rounded-md border border-stone-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500'

const linkFor = (h: Household) => `${HASH_BASE}/rsvp/${h.token}`

function shareMessage(wedding: Wedding, h: Household) {
  return wedding.locale === 'ms'
    ? `Assalamualaikum ${h.name}, anda dijemput ke majlis perkahwinan ${wedding.name}. Sila sahkan kehadiran di sini: ${linkFor(h)}`
    : `Hello ${h.name}, you are invited to the wedding of ${wedding.name}. Please RSVP here: ${linkFor(h)}`
}

function QrPanel({ household }: { household: Household }) {
  const [src, setSrc] = useState('')

  useEffect(() => {
    // Generated in the browser from the link, so nothing is stored or sent anywhere.
    QRCode.toDataURL(linkFor(household), { width: 320, margin: 2 }).then(setSrc)
  }, [household])

  if (!src) return null
  return (
    <div className="mt-3 flex items-center gap-4">
      <img src={src} alt={`QR code for ${household.name}`} width={160} height={160} />
      <a href={src} download={`rsvp-${household.name.replace(/[^\w-]+/g, '-')}.png`} className={button}>
        Download QR
      </a>
    </div>
  )
}

export default function GuestsPage() {
  const { id } = useParams()
  const [wedding, setWedding] = useState<Wedding | null>(null)
  const [households, setHouseholds] = useState<Household[]>([])
  const [qrFor, setQrFor] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const base = `/weddings/${id}/households`

  useEffect(() => {
    Promise.all([api<Wedding>('GET', `/weddings/${id}`), api<Household[]>('GET', base)])
      .then(([w, h]) => {
        setWedding(w)
        setHouseholds(h)
      })
      .catch(() => setMessage('Could not load guests.'))
  }, [id, base])

  const replace = (h: Household) => setHouseholds((list) => list.map((x) => (x.id === h.id ? h : x)))

  async function guard(fn: () => Promise<void>) {
    setMessage('')
    try {
      await fn()
    } catch (err) {
      setMessage(err instanceof ApiError ? Object.values(err.errors).flat().join(' ') || err.message : 'Something went wrong.')
    }
  }

  const addHousehold = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const name = String(new FormData(form).get('name') ?? '')
    return guard(async () => {
      const h = await api<Household>('POST', base, { name })
      setHouseholds((list) => [...list, h].sort((a, b) => a.name.localeCompare(b.name)))
      form.reset()
    })
  }

  const addGuest = (e: FormEvent<HTMLFormElement>, h: Household) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    return guard(async () => {
      const guest = await api<Household['guests'][number]>('POST', `${base}/${h.id}/guests`, {
        name: f.get('name'),
        phone: f.get('phone') || null,
      })
      replace({ ...h, guests: [...h.guests, guest] })
      form.reset()
    })
  }

  const removeGuest = (h: Household, guestId: number) =>
    guard(async () => {
      await api('DELETE', `${base}/${h.id}/guests/${guestId}`)
      replace({ ...h, guests: h.guests.filter((g) => g.id !== guestId) })
    })

  const removeHousehold = (h: Household) =>
    window.confirm(`Delete ${h.name} and their guests?`)
      ? guard(async () => {
          await api('DELETE', `${base}/${h.id}`)
          setHouseholds((list) => list.filter((x) => x.id !== h.id))
        })
      : undefined

  const regenerate = (h: Household) =>
    window.confirm('The old link and QR code will stop working. Continue?')
      ? guard(async () => replace(await api<Household>('POST', `${base}/${h.id}/regenerate-token`)))
      : undefined

  const copy = (h: Household) =>
    guard(async () => {
      await navigator.clipboard.writeText(linkFor(h))
      setMessage(`Link for ${h.name} copied.`)
    })

  if (!wedding) return <main className="p-8 text-stone-600">{message || 'Loading…'}</main>

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link to={`/weddings/${id}`} className="text-sm text-stone-600 underline">
        Back to {wedding.name}
      </Link>
      <h1 className="mb-6 mt-2 text-2xl font-semibold text-stone-900">Guests</h1>

      <form onSubmit={addHousehold} className="mb-4 flex gap-2">
        <input name="name" required maxLength={120} placeholder="Keluarga Ahmad" aria-label="Household name" className={`${input} flex-1`} />
        <button className="rounded-md bg-rose-700 px-4 py-2 text-sm font-medium text-white hover:bg-rose-800">Add household</button>
      </form>
      <p role="status" className="mb-4 min-h-5 text-sm text-stone-600">
        {message}
      </p>

      <ul className="space-y-4">
        {households.map((h) => (
          <li key={h.id} className="rounded-lg border border-stone-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-medium text-stone-900">{h.name}</h2>
              <div className="flex flex-wrap gap-2">
                <Link to={`/rsvp/${h.token}`} className={`${button} border-rose-700 text-rose-700`}>
                  Open as guest
                </Link>
                <button onClick={() => copy(h)} className={button}>
                  Copy link
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(shareMessage(wedding, h))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={button}
                >
                  WhatsApp
                </a>
                <button onClick={() => setQrFor(qrFor === h.id ? null : h.id)} className={button}>
                  QR
                </button>
                <button onClick={() => regenerate(h)} className={button}>
                  New link
                </button>
              </div>
            </div>

            {qrFor === h.id && <QrPanel household={h} />}

            <ul className="mt-3 divide-y divide-stone-100">
              {h.guests.map((g) => (
                <li key={g.id} className="flex items-center justify-between py-1.5 text-sm">
                  <span>
                    {g.name}
                    {g.phone && <span className="ml-2 text-stone-500">{g.phone}</span>}
                  </span>
                  <button onClick={() => removeGuest(h, g.id)} aria-label={`Remove ${g.name}`} className="text-stone-500 hover:text-rose-700">
                    ✕
                  </button>
                </li>
              ))}
              {h.guests.length === 0 && <li className="py-1.5 text-sm text-stone-500">No guests yet.</li>}
            </ul>

            <form onSubmit={(e) => addGuest(e, h)} className="mt-2 flex gap-2">
              <input name="name" required maxLength={120} placeholder="Guest name" aria-label={`Add guest to ${h.name}`} className={`${input} flex-1`} />
              <input name="phone" maxLength={32} placeholder="Phone (optional)" aria-label="Phone" className={`${input} w-40`} />
              <button className={button}>Add</button>
            </form>

            <button onClick={() => removeHousehold(h)} className="mt-3 text-xs text-rose-700 underline">
              Delete household
            </button>
          </li>
        ))}
        {households.length === 0 && <li className="text-stone-600">No households yet.</li>}
      </ul>
    </main>
  )
}
