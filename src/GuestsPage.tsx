
import QRCode from 'qrcode'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, ApiError } from './api'
import type { Household, Wedding } from './types'
import { useLanguage } from './i18n/LanguageContext'

const HASH_BASE = `${window.location.origin}${window.location.pathname}#`

const button =
  'rounded-md border border-stone-300 px-3 py-1.5 text-sm hover:border-rose-500'
const input =
  'rounded-md border border-stone-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500'

const linkFor = (h: Household) => `${HASH_BASE}/rsvp/${h.token}`

function shareMessage(wedding: Wedding, h: Household) {
  const link = linkFor(h)

  switch (wedding.locale) {
    case 'te':
      return `${h.name} గారికి, ${wedding.name} వారి వివాహ వేడుకకు మీకు ఆహ్వానం. దయచేసి ఇక్కడ మీ హాజరును నిర్ధారించండి: ${link}`

    case 'bi':
      return `${h.name} గారికి | Dear ${h.name},

${wedding.name} వారి వివాహ వేడుకకు మీకు ఆహ్వానం.
You are invited to the wedding of ${wedding.name}.

దయచేసి ఇక్కడ మీ హాజరును నిర్ధారించండి | Please RSVP here: ${link}`

    case 'en':
    default:
      return `Hello ${h.name}, you are invited to the wedding of ${wedding.name}. Please RSVP here: ${link}`
  }
}

function QrPanel({
  household,
  telugu,
}: {
  household: Household
  telugu: boolean
}) {
  const [src, setSrc] = useState('')

  useEffect(() => {
    QRCode.toDataURL(linkFor(household), { width: 320, margin: 2 }).then(setSrc)
  }, [household])

  if (!src) return null

  return (
    <div className="mt-3 flex items-center gap-4">
      <img
        src={src}
        alt={`${telugu ? 'QR కోడ్' : 'QR code'} - ${household.name}`}
        width={160}
        height={160}
      />
      <a
        href={src}
        download={`rsvp-${household.name.replace(/[^\w-]+/g, '-')}.png`}
        className={button}
      >
        {telugu ? 'QR కోడ్ డౌన్‌లోడ్' : 'Download QR'}
      </a>
    </div>
  )
}

export default function GuestsPage() {
  const { id } = useParams()
  const { language } = useLanguage()
  const te = language === 'te'

  const [wedding, setWedding] = useState<Wedding | null>(null)
  const [households, setHouseholds] = useState<Household[]>([])
  const [qrFor, setQrFor] = useState<number | null>(null)
  const [message, setMessage] = useState('')

  const base = `/weddings/${id}/households`

  useEffect(() => {
    Promise.all([
      api<Wedding>('GET', `/weddings/${id}`),
      api<Household[]>('GET', base),
    ])
      .then(([w, h]) => {
        setWedding(w)
        setHouseholds(h)
      })
      .catch(() =>
        setMessage(
          te ? 'అతిథుల వివరాలను లోడ్ చేయలేకపోయాము.' : 'Could not load guests.',
        ),
      )
  }, [id, base, te])

  const replace = (h: Household) =>
    setHouseholds((list) => list.map((x) => (x.id === h.id ? h : x)))

  async function guard(fn: () => Promise<void>) {
    setMessage('')
    try {
      await fn()
    } catch (err) {
      setMessage(
        err instanceof ApiError
          ? Object.values(err.errors).flat().join(' ') || err.message
          : te
            ? 'ఏదో తప్పు జరిగింది.'
            : 'Something went wrong.',
      )
    }
  }

  const addHousehold = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const name = String(new FormData(form).get('name') ?? '')

    return guard(async () => {
      const h = await api<Household>('POST', base, { name })
      setHouseholds((list) =>
        [...list, h].sort((a, b) => a.name.localeCompare(b.name)),
      )
      form.reset()
      setMessage(te ? 'కుటుంబం జోడించబడింది.' : 'Household added.')
    })
  }

  const addGuest = (e: FormEvent<HTMLFormElement>, h: Household) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)

    return guard(async () => {
      const guest = await api<Household['guests'][number]>(
        'POST',
        `${base}/${h.id}/guests`,
        {
          name: f.get('name'),
          phone: f.get('phone') || null,
        },
      )
      replace({ ...h, guests: [...h.guests, guest] })
      form.reset()
      setMessage(te ? 'అతిథి జోడించబడ్డారు.' : 'Guest added.')
    })
  }

  const removeGuest = (h: Household, guestId: number) =>
    guard(async () => {
      await api('DELETE', `${base}/${h.id}/guests/${guestId}`)
      replace({ ...h, guests: h.guests.filter((g) => g.id !== guestId) })
      setMessage(te ? 'అతిథి తొలగించబడ్డారు.' : 'Guest removed.')
    })

  const removeHousehold = (h: Household) =>
    window.confirm(
      te
        ? `${h.name} కుటుంబాన్ని మరియు వారి అతిథులను తొలగించాలా?`
        : `Delete ${h.name} and their guests?`,
    )
      ? guard(async () => {
          await api('DELETE', `${base}/${h.id}`)
          setHouseholds((list) => list.filter((x) => x.id !== h.id))
          setMessage(te ? 'కుటుంబం తొలగించబడింది.' : 'Household deleted.')
        })
      : undefined

  const regenerate = (h: Household) =>
    window.confirm(
      te
        ? 'పాత లింక్ మరియు QR కోడ్ పనిచేయవు. కొనసాగించాలా?'
        : 'The old link and QR code will stop working. Continue?',
    )
      ? guard(async () => {
          replace(
            await api<Household>(
              'POST',
              `${base}/${h.id}/regenerate-token`,
            ),
          )
          setMessage(te ? 'కొత్త లింక్ సృష్టించబడింది.' : 'New link generated.')
        })
      : undefined

  const copy = (h: Household) =>
    guard(async () => {
      await navigator.clipboard.writeText(linkFor(h))
      setMessage(
        te
          ? `${h.name} వారి లింక్ కాపీ చేయబడింది.`
          : `Link for ${h.name} copied.`,
      )
    })

  if (!wedding) {
    return (
      <main className="p-8 text-stone-600">
        {message || (te ? 'లోడ్ అవుతోంది…' : 'Loading…')}
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link
        to={`/weddings/${id}`}
        className="text-sm text-stone-600 underline"
      >
        {te ? 'వెనక్కి వెళ్లండి:' : 'Back to'} {wedding.name}
      </Link>

      <h1 className="mb-6 mt-2 text-2xl font-semibold text-stone-900">
        {te ? 'అతిథులు & కుటుంబాలు' : 'Guests & Households'}
      </h1>

      <form onSubmit={addHousehold} className="mb-4 flex gap-2">
        <input
          name="name"
          required
          maxLength={120}
          placeholder={te ? 'ఉదా: రామారావు కుటుంబం' : 'Example Family'}
          aria-label={te ? 'కుటుంబం పేరు' : 'Household name'}
          className={`${input} flex-1`}
        />
        <button className="rounded-md bg-rose-700 px-4 py-2 text-sm font-medium text-white hover:bg-rose-800">
          {te ? 'కుటుంబాన్ని జోడించండి' : 'Add household'}
        </button>
      </form>

      <p role="status" className="mb-4 min-h-5 text-sm text-stone-600">
        {message}
      </p>

      <ul className="space-y-4">
        {households.map((h) => (
          <li
            key={h.id}
            className="rounded-lg border border-stone-200 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-medium text-stone-900">{h.name}</h2>

              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/rsvp/${h.token}`}
                  className={`${button} border-rose-700 text-rose-700`}
                >
                  {te ? 'అతిథిగా తెరవండి' : 'Open as guest'}
                </Link>

                <button onClick={() => copy(h)} className={button}>
                  {te ? 'లింక్ కాపీ' : 'Copy link'}
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(shareMessage(wedding, h))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={button}
                >
                  WhatsApp
                </a>

                <button
                  onClick={() => setQrFor(qrFor === h.id ? null : h.id)}
                  className={button}
                >
                  {te ? 'QR కోడ్' : 'QR'}
                </button>

                <button onClick={() => regenerate(h)} className={button}>
                  {te ? 'కొత్త లింక్' : 'New link'}
                </button>
              </div>
            </div>

            {qrFor === h.id && <QrPanel household={h} telugu={te} />}

            <ul className="mt-3 divide-y divide-stone-100">
              {h.guests.map((g) => (
                <li
                  key={g.id}
                  className="flex items-center justify-between py-1.5 text-sm"
                >
                  <span>
                    {g.name}
                    {g.phone && (
                      <span className="ml-2 text-stone-500">{g.phone}</span>
                    )}
                  </span>

                  <button
                    onClick={() => removeGuest(h, g.id)}
                    aria-label={`${te ? 'తొలగించండి' : 'Remove'} ${g.name}`}
                    className="text-stone-500 hover:text-rose-700"
                  >
                    ✕
                  </button>
                </li>
              ))}

              {h.guests.length === 0 && (
                <li className="py-1.5 text-sm text-stone-500">
                  {te ? 'ఇంకా అతిథులు లేరు.' : 'No guests yet.'}
                </li>
              )}
            </ul>

            <form
              onSubmit={(e) => addGuest(e, h)}
              className="mt-2 flex flex-wrap gap-2"
            >
              <input
                name="name"
                required
                maxLength={120}
                placeholder={te ? 'అతిథి పేరు' : 'Guest name'}
                aria-label={`${te ? 'అతిథిని జోడించండి' : 'Add guest to'} ${h.name}`}
                className={`${input} min-w-0 flex-1`}
              />

              <input
                name="phone"
                maxLength={32}
                placeholder={te ? 'ఫోన్ (ఐచ్ఛికం)' : 'Phone (optional)'}
                aria-label={te ? 'ఫోన్ నంబర్' : 'Phone'}
                className={`${input} w-40`}
              />

              <button className={button}>
                {te ? 'జోడించండి' : 'Add'}
              </button>
            </form>

            <button
              onClick={() => removeHousehold(h)}
              className="mt-3 text-xs text-rose-700 underline"
            >
              {te ? 'కుటుంబాన్ని తొలగించండి' : 'Delete household'}
            </button>
          </li>
        ))}

        {households.length === 0 && (
          <li className="text-stone-600">
            {te ? 'ఇంకా కుటుంబాలు లేవు.' : 'No households yet.'}
          </li>
        )}
      </ul>
    </main>
  )
}
