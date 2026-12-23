
import { useEffect, useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import { api, ApiError } from './api'
import type { PublicRsvp, InvitationLanguage } from './types'

const text: Record<InvitationLanguage, {
  title: string
  hello: string
  yes: string
  no: string
  meal: string
  dietary: string
  message: string
  submit: string
  privacyNote: string
  saved: string
  pick: string
  gone: string
  wait: string
  language: string
}> = {
  te: {
    title: 'హాజరు నిర్ధారణ',
    hello: 'నమస్కారం',
    yes: 'హాజరవుతాను',
    no: 'హాజరు కాలేను',
    meal: 'భోజన ఎంపిక (ఐచ్ఛికం)',
    dietary: 'ఆహార పరిమితులు / అలర్జీలు',
    message: 'వధూవరులకు సందేశం (ఐచ్ఛికం)',
    submit: 'పంపించండి',
    privacyNote: 'మీ సమాధానాలు సురక్షితంగా సేవ్ చేయబడతాయి.',
    saved: 'ధన్యవాదాలు! మీ సమాధానం సేవ్ చేయబడింది. ఈ లింక్‌ను మళ్లీ తెరిచి ఎప్పుడైనా మార్చుకోవచ్చు.',
    pick: 'దయచేసి కనీసం ఒక అతిథి హాజరును నిర్ధారించండి.',
    gone: 'ఈ లింక్ చెల్లదు లేదా ఆహ్వానం ఇంకా ప్రారంభం కాలేదు.',
    wait: 'చాలా ప్రయత్నాలు జరిగాయి. దయచేసి కొద్దిసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.',
    language: 'భాష',
  },

  en: {
    title: 'RSVP',
    hello: 'Hello',
    yes: 'Attending',
    no: 'Not attending',
    meal: 'Meal preference (optional)',
    dietary: 'Dietary notes / allergies',
    message: 'A message for the couple (optional)',
    submit: 'Send',
    privacyNote: 'Your responses are securely saved.',
    saved: 'Thank you! Your answer is saved. You can change it any time by opening this link again.',
    pick: 'Please answer for at least one guest.',
    gone: 'This link is not valid, or the invitation is not open yet.',
    wait: 'Too many attempts. Please try again shortly.',
    language: 'Language',
  },

  bi: {
    title: 'హాజరు నిర్ధారణ | RSVP',
    hello: 'నమస్కారం | Hello',
    yes: 'హాజరవుతాను | Attending',
    no: 'హాజరు కాలేను | Not attending',
    meal: 'భోజన ఎంపిక | Meal preference (optional)',
    dietary: 'ఆహార పరిమితులు / అలర్జీలు | Dietary notes / allergies',
    message: 'వధూవరులకు సందేశం | A message for the couple (optional)',
    submit: 'పంపించండి | Send',
    privacyNote: 'మీ సమాధానాలు సేవ్ చేయబడతాయి | Your responses are saved.',
    saved: 'ధన్యవాదాలు! మీ సమాధానం సేవ్ చేయబడింది. | Thank you! Your answer is saved.',
    pick: 'దయచేసి కనీసం ఒక అతిథికి సమాధానం ఇవ్వండి. | Please answer for at least one guest.',
    gone: 'ఈ లింక్ చెల్లదు లేదా ఆహ్వానం ఇంకా ప్రారంభం కాలేదు. | This link is invalid or the invitation is not open yet.',
    wait: 'దయచేసి కొద్దిసేపటి తర్వాత మళ్లీ ప్రయత్నించండి. | Please try again shortly.',
    language: 'భాష | Language',
  },
}

type Answer = {
  attending: boolean | null
  meal: string
  dietary_notes: string
}

const key = (guest: number, event: number) => `${guest}:${event}`

export default function RsvpPage() {
  const { token } = useParams()

  const [data, setData] = useState<PublicRsvp | null>(null)
  const [answers, setAnswers] = useState<Record<string, Answer>>({})
  const [message, setMessage] = useState('')
  const [language, setLanguage] = useState<InvitationLanguage>('en')

  const [state, setState] = useState<'loading' | 'gone' | 'ready'>('loading')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function adopt(d: PublicRsvp) {
    setData(d)
    setMessage(d.household.message ?? '')

    setAnswers(
      Object.fromEntries(
        d.responses.map((r) => [
          key(r.guest_id, r.event_id),
          {
            attending: r.attending,
            meal: r.meal ?? '',
            dietary_notes: r.dietary_notes ?? '',
          },
        ]),
      ),
    )

    setState('ready')
  }

  useEffect(() => {
    api<PublicRsvp>('GET', `/public/rsvp/${token}`)
      .then((d) => {
        adopt(d)
        setLanguage(d.wedding.locale ?? 'en')
      })
      .catch(() => setState('gone'))
  }, [token])

  if (state === 'loading') {
    return (
      <p className="p-8 text-center text-stone-600">
        …
      </p>
    )
  }

  if (state === 'gone' || !data) {
    return (
      <p className="p-8 text-center text-stone-600">
        {text[language].gone}
      </p>
    )
  }

  const t = text[language] ?? text.en

  const get = (g: number, e: number): Answer =>
    answers[key(g, e)] ?? {
      attending: null,
      meal: '',
      dietary_notes: '',
    }

  const set = (g: number, e: number, change: Partial<Answer>) =>
    setAnswers((a) => ({
      ...a,
      [key(g, e)]: { ...get(g, e), ...change },
    }))

  async function submit(ev: FormEvent) {
    ev.preventDefault()

    if (!data) return

    const responses = data.guests.flatMap((g) =>
      data.events.flatMap((e) => {
        const a = get(g.id, e.id)

        return a.attending === null
          ? []
          : [{
              guest_id: g.id,
              event_id: e.id,
              attending: a.attending,
              meal: a.meal || null,
              dietary_notes: a.dietary_notes || null,
            }]
      }),
    )

    setNotice('')
    setError('')

    if (responses.length === 0) {
      setError(t.pick)
      return
    }

    setBusy(true)

    try {
      const updated = await api<PublicRsvp>(
        'POST',
        `/public/rsvp/${token}`,
        {
          message: message || null,
          responses,
        },
      )

      // Update saved server data without resetting the selected language.
      setData(updated)
      setMessage(updated.household.message ?? '')
      setNotice(t.saved)
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 429
          ? t.wait
          : err instanceof ApiError
            ? Object.values(err.errors).flat().join(' ')
            : t.gone,
      )
    } finally {
      setBusy(false)
    }
  }

  const field =
    'mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500'

  return (
    <main className="mx-auto max-w-lg px-4 py-8">

      {/* Wedding name and language selector */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

        <p className="text-sm text-stone-500">
          {data.wedding.name}
        </p>

        <div className="flex items-center gap-2">
          <label
            htmlFor="rsvp-language"
            className="text-xs text-stone-500"
          >
            {t.language}:
          </label>

          <select
            id="rsvp-language"
            value={language}
            onChange={(e) =>
              setLanguage(e.target.value as InvitationLanguage)
            }
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-rose-500 focus:outline-none"
          >
            <option value="te">తెలుగు</option>
            <option value="en">English</option>
            <option value="bi">తెలుగు + English</option>
          </select>
        </div>

      </div>

      <h1 className="mb-1 text-2xl font-semibold text-stone-900">
        {t.title}
      </h1>

      <p className="mb-6 text-stone-600">
        {t.hello} {data.household.name}
      </p>

      <form onSubmit={submit} className="space-y-6">

        {data.guests.map((g) => (
          <fieldset
            key={g.id}
            className="rounded-lg border border-stone-200 p-4"
          >
            <legend className="px-1 font-medium">
              {g.name}
            </legend>

            {data.events.map((e) => {
              const a = get(g.id, e.id)

              return (
                <div key={e.id} className="mb-3 last:mb-0">

                  <p className="text-sm font-medium text-stone-700">
                    {e.name}
                  </p>

                  <div className="mt-1 flex flex-wrap gap-4 text-sm">

                    {([true, false] as const).map((v) => (
                      <label
                        key={String(v)}
                        className="flex items-center gap-1.5"
                      >
                        <input
                          type="radio"
                          name={key(g.id, e.id)}
                          checked={a.attending === v}
                          onChange={() =>
                            set(g.id, e.id, { attending: v })
                          }
                        />

                        {v ? t.yes : t.no}
                      </label>
                    ))}

                  </div>

                  {a.attending && (
                    <div className="mt-2 grid gap-2">

                      <label className="text-xs">
                        {t.meal}

                        <input
                          value={a.meal}
                          maxLength={80}
                          onChange={(x) =>
                            set(g.id, e.id, {
                              meal: x.target.value,
                            })
                          }
                          className={field}
                        />
                      </label>

                      <label className="text-xs">
                        {t.dietary}

                        <input
                          value={a.dietary_notes}
                          maxLength={1000}
                          onChange={(x) =>
                            set(g.id, e.id, {
                              dietary_notes: x.target.value,
                            })
                          }
                          className={field}
                        />
                      </label>

                    </div>
                  )}

                </div>
              )
            })}

          </fieldset>
        ))}

        <label className="block text-sm">
          {t.message}

          <textarea
            value={message}
            maxLength={2000}
            rows={3}
            onChange={(x) => setMessage(x.target.value)}
            className={field}
          />
        </label>

        {error && (
          <p role="alert" className="text-sm text-rose-700">
            {error}
          </p>
        )}

        {notice && (
          <p
            role="status"
            className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-800"
          >
            {notice}
          </p>
        )}

        <p className="text-xs text-stone-500">
          {t.privacyNote}
        </p>

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-md bg-rose-700 px-4 py-2.5 font-medium text-white hover:bg-rose-800 disabled:opacity-60"
        >
          {busy ? '...' : t.submit}
        </button>

      </form>
    </main>
  )
}
