
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from './api'
import type { RsvpOverview } from './types'
import { useLanguage } from './i18n/LanguageContext'

// Client-side CSV, with the same formula-injection guard as the real export.
const cell = (v: unknown) => {
  let s = v === null || v === undefined ? '' : String(v)
  if (s && '=+-@\t\r'.includes(s[0])) s = "'" + s
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}

const toCsv = (rows: unknown[][]) =>
  rows.map((r) => r.map(cell).join(',')).join('\n')

function guestsCsv(d: RsvpOverview) {
  return toCsv([
    ['Household', 'Guest', 'Responded'],
    ...d.households.flatMap((h) =>
      h.guests.map((g) => [
        h.name,
        g.name,
        h.responded_at ? 'yes' : 'no',
      ]),
    ),
  ])
}

function rsvpsCsv(d: RsvpOverview) {
  return toCsv([
    ['Household', 'Guest', 'Event', 'Attending', 'Meal', 'Dietary notes', 'Household message'],
    ...d.households.flatMap((h) =>
      h.guests.flatMap((g) =>
        d.events.map((e) => {
          const r = g.responses[e.id]
          return [
            h.name,
            g.name,
            e.name,
            r ? (r.attending ? 'yes' : 'no') : 'pending',
            r?.meal,
            r?.dietary_notes,
            h.message,
          ]
        }),
      ),
    ),
  ])
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(
    new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

export default function RsvpsPage() {
  const { id } = useParams()
  const { language } = useLanguage()
  const te = language === 'te'

  const [data, setData] = useState<RsvpOverview | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(
    () =>
      api<RsvpOverview>('GET', `/weddings/${id}/rsvps`)
        .then(setData)
        .catch(() =>
          setError(
            te
              ? 'హాజరు వివరాలను లోడ్ చేయలేకపోయాము.'
              : 'Could not load RSVPs.',
          ),
        ),
    [id, te],
  )

  useEffect(() => {
    load()
  }, [load])

  async function correct(
    householdId: number,
    guestId: number,
    eventId: number,
    value: string,
  ) {
    if (value === '') return

    setError('')

    try {
      await api(
        'POST',
        `/weddings/${id}/households/${householdId}/rsvp`,
        {
          responses: [
            {
              guest_id: guestId,
              event_id: eventId,
              attending: value === 'yes',
            },
          ],
        },
      )
      await load()
    } catch {
      setError(
        te
          ? 'ఆ మార్పును సేవ్ చేయలేకపోయాము.'
          : 'Could not save that change.',
      )
    }
  }

  if (!data) {
    return (
      <main className="p-8 text-stone-600">
        {error || (te ? 'లోడ్ అవుతోంది…' : 'Loading…')}
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link
        to={`/weddings/${id}`}
        className="text-sm text-stone-600 underline"
      >
        {te ? 'వివాహ పేజీకి తిరిగి వెళ్లండి' : 'Back to wedding'}
      </Link>

      <div className="mb-6 mt-2 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold text-stone-900">
          {te ? 'హాజరు స్పందనలు' : 'RSVPs'}
        </h1>

        <div className="flex flex-wrap gap-2 text-sm">
          <button
            className="rounded-md border border-stone-300 px-3 py-1.5 hover:border-rose-500"
            onClick={() => download('guests.csv', guestsCsv(data))}
          >
            {te ? 'అతిథుల CSV' : 'Guests CSV'}
          </button>

          <button
            className="rounded-md border border-stone-300 px-3 py-1.5 hover:border-rose-500"
            onClick={() => download('rsvps.csv', rsvpsCsv(data))}
          >
            {te ? 'హాజరు CSV' : 'RSVPs CSV'}
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-4 text-sm text-rose-700">
          {error}
        </p>
      )}

      <ul className="mb-8 grid gap-3 sm:grid-cols-2">
        {data.events.map((e) => (
          <li
            key={e.id}
            className="rounded-lg border border-stone-200 p-4"
          >
            <p className="mb-2 font-medium">{e.name}</p>

            <dl className="grid grid-cols-4 gap-2 text-center text-sm">
              {(
                [
                  [te ? 'ఆహ్వానితులు' : 'Invited', e.invited],
                  [te ? 'హాజరవుతారు' : 'Attending', e.attending],
                  [te ? 'రాలేరు' : 'Declined', e.declined],
                  [te ? 'పెండింగ్' : 'Pending', e.pending],
                ] as const
              ).map(([label, n]) => (
                <div key={label}>
                  <dd className="text-xl font-semibold text-rose-700">
                    {n}
                  </dd>
                  <dt className="text-xs text-stone-500">{label}</dt>
                </div>
              ))}
            </dl>
          </li>
        ))}

        {data.events.length === 0 && (
          <li className="text-stone-600">
            {te
              ? 'హాజరు వివరాలను సేకరించడానికి ముందుగా ఒక ఈవెంట్‌ను జోడించండి.'
              : 'Add an event first to collect RSVPs.'}
          </li>
        )}
      </ul>

      <div className="space-y-4">
        {data.households.map((h) => (
          <section
            key={h.id}
            className="rounded-lg border border-stone-200 p-4"
          >
            <h2 className="font-medium">
              {h.name}

              <span className="ml-2 text-xs font-normal text-stone-500">
                {h.responded_at
                  ? te
                    ? 'స్పందించారు'
                    : 'responded'
                  : te
                    ? 'ఇంకా స్పందించలేదు'
                    : 'no response yet'}
              </span>
            </h2>

            {h.message && (
              <p className="mt-1 text-sm italic text-stone-600">
                “{h.message}”
              </p>
            )}

            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-sm">
                <tbody>
                  {h.guests.map((g) => (
                    <tr key={g.id} className="border-t border-stone-100">
                      <td className="py-1.5 pr-2">{g.name}</td>

                      {data.events.map((e) => {
                        const r = g.responses[e.id]

                        return (
                          <td key={e.id} className="py-1.5 pr-2">
                            <select
                              aria-label={`${g.name}, ${e.name}`}
                              value={
                                r
                                  ? r.attending
                                    ? 'yes'
                                    : 'no'
                                  : ''
                              }
                              onChange={(x) =>
                                correct(
                                  h.id,
                                  g.id,
                                  e.id,
                                  x.target.value,
                                )
                              }
                              className="rounded border border-stone-300 px-2 py-1"
                            >
                              <option value="">
                                {te ? 'పెండింగ్' : 'Pending'}
                              </option>
                              <option value="yes">
                                {te ? 'హాజరవుతారు' : 'Attending'}
                              </option>
                              <option value="no">
                                {te ? 'రాలేరు' : 'Declined'}
                              </option>
                            </select>

                            {r?.attending &&
                              (r.meal || r.dietary_notes) && (
                                <span className="ml-2 text-xs text-stone-500">
                                  {[r.meal, r.dietary_notes]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </span>
                              )}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}

        {data.households.length === 0 && (
          <p className="text-stone-600">
            {te ? 'ఇంకా కుటుంబాలు లేవు.' : 'No households yet.'}
          </p>
        )}
      </div>
    </main>
  )
}
