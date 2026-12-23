
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from './api'
import type { RsvpOverview } from './types'
import { useLanguage } from './i18n/LanguageContext'

// CSV helpers
const cell = (v: unknown) => {
  let s = v === null || v === undefined ? '' : String(v)

  if (s && '=+-@\t\r'.includes(s[0])) {
    s = "'" + s
  }

  return /[",\n]/.test(s)
    ? '"' + s.replace(/"/g, '""') + '"'
    : s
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
        Object.values(g.responses).some(Boolean) ? 'yes' : 'no',
      ]),
    ),
  ])
}

function rsvpsCsv(d: RsvpOverview) {
  return toCsv([
    [
      'Household',
      'Guest',
      'Event',
      'Attending',
      'Meal',
      'Dietary notes',
      'Household message',
    ],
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

function download(name: string, content: string) {
  const url = URL.createObjectURL(
    new Blob(['\uFEFF' + content], {
      type: 'text/csv;charset=utf-8',
    }),
  )

  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()

  URL.revokeObjectURL(url)
}

type Filter = 'all' | 'responded' | 'pending' | 'attending' | 'declined'

export default function RsvpsPage() {
  const { id } = useParams()
  const { language } = useLanguage()
  const te = language === 'te'

  const [data, setData] = useState<RsvpOverview | null>(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const load = useCallback(
    () =>
      api<RsvpOverview>('GET', `/weddings/${id}/rsvps`)
        .then((result) => {
          setData(result)
          setError('')
        })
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

  // Overall event-response totals.
  const totals = useMemo(() => {
    if (!data) {
      return {
        invited: 0,
        attending: 0,
        declined: 0,
        pending: 0,
      }
    }

    return data.events.reduce(
      (result, event) => ({
        invited: result.invited + event.invited,
        attending: result.attending + event.attending,
        declined: result.declined + event.declined,
        pending: result.pending + event.pending,
      }),
      {
        invited: 0,
        attending: 0,
        declined: 0,
        pending: 0,
      },
    )
  }, [data])

  // Filter individual guests while keeping their household heading.
  const filteredHouseholds = useMemo(() => {
    if (!data) return []

    const query = search.trim().toLowerCase()

    return data.households
      .map((household) => {
        const householdMatches =
          !query || household.name.toLowerCase().includes(query)

        const visibleGuests = household.guests.filter((guest) => {
          const guestMatches =
            !query ||
            householdMatches ||
            guest.name.toLowerCase().includes(query)

          if (!guestMatches) return false

          const responses = data.events.map(
            (event) => guest.responses[event.id],
          )

          const hasAttending = responses.some(
            (response) => response?.attending === true,
          )

          const hasDeclined = responses.some(
            (response) => response?.attending === false,
          )

          const hasPending = responses.some(
            (response) => !response,
          )

          const hasResponded = responses.some(
            (response) => Boolean(response),
          )

          switch (filter) {
            case 'responded':
              return hasResponded
            case 'pending':
              return hasPending
            case 'attending':
              return hasAttending
            case 'declined':
              return hasDeclined
            default:
              return true
          }
        })

        return {
          ...household,
          visibleGuests,
        }
      })
      .filter((household) => household.visibleGuests.length > 0)
  }, [data, search, filter])

  const visibleGuestCount = filteredHouseholds.reduce(
    (total, household) => total + household.visibleGuests.length,
    0,
  )

  const labels = {
    invited: te ? 'ఆహ్వానితులు' : 'Invited',
    attending: te ? 'హాజరవుతారు' : 'Attending',
    declined: te ? 'రాలేరు' : 'Declined',
    pending: te ? 'పెండింగ్' : 'Pending',
    search: te ? 'కుటుంబం లేదా అతిథి కోసం వెతకండి' : 'Search household or guest',
    all: te ? 'అందరూ' : 'All',
    responded: te ? 'స్పందించారు' : 'Responded',
    filter: te ? 'స్థితి ఆధారంగా ఫిల్టర్' : 'Filter by status',
    households: te ? 'కుటుంబాల స్పందనలు' : 'Household responses',
    noResults: te ? 'సరిపోలిన ఫలితాలు లేవు.' : 'No matching guests found.',
    noHouseholds: te ? 'ఇంకా కుటుంబాలు లేవు.' : 'No households yet.',
    guest: te ? 'అతిథి' : 'Guest',
    event: te ? 'కార్యక్రమం' : 'Event',
    meal: te ? 'భోజనం' : 'Meal',
    dietary: te ? 'ఆహార వివరాలు' : 'Dietary notes',
    message: te ? 'కుటుంబ సందేశం' : 'Household message',
    noEvents: te
      ? 'హాజరు వివరాలను సేకరించడానికి ముందుగా ఒక ఈవెంట్‌ను జోడించండి.'
      : 'Add an event first to collect RSVPs.',
    noMeal: te ? 'పేర్కొనలేదు' : 'Not specified',
    save: te ? 'సేవ్ అవుతోంది...' : 'Saving...',
  }

  if (!data) {
    return (
      <main className="p-8 text-stone-600">
        {error || (te ? 'లోడ్ అవుతోంది…' : 'Loading…')}
      </main>
    )
  }

  const cards = [
    {
      label: labels.invited,
      value: totals.invited,
      detail: te ? 'మొత్తం ఈవెంట్ ఆహ్వానాలు' : 'Total event invitations',
      style: 'border-stone-200 bg-white',
    },
    {
      label: labels.attending,
      value: totals.attending,
      detail: te ? 'హాజరు నిర్ధారించిన వారు' : 'Confirmed attendance',
      style: 'border-emerald-200 bg-emerald-50',
    },
    {
      label: labels.declined,
      value: totals.declined,
      detail: te ? 'హాజరు కాలేని వారు' : 'Declined responses',
      style: 'border-rose-200 bg-rose-50',
    },
    {
      label: labels.pending,
      value: totals.pending,
      detail: te ? 'ఇంకా సమాధానం ఇవ్వనివారు' : 'Awaiting responses',
      style: 'border-amber-200 bg-amber-50',
    },
  ]

  const filterOptions: { value: Filter; label: string }[] = [
    { value: 'all', label: labels.all },
    { value: 'responded', label: labels.responded },
    { value: 'pending', label: labels.pending },
    { value: 'attending', label: labels.attending },
    { value: 'declined', label: labels.declined },
  ]

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link
        to={`/weddings/${id}`}
        className="text-sm text-stone-600 underline hover:text-rose-700"
      >
        {te ? 'వివాహ పేజీకి తిరిగి వెళ్లండి' : 'Back to wedding'}
      </Link>

      {/* Page heading and exports */}
      <div className="mb-6 mt-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">
            {te ? 'హాజరు డ్యాష్‌బోర్డ్' : 'RSVP Dashboard'}
          </h1>

          <p className="mt-1 text-sm text-stone-500">
            {te
              ? 'అతిథుల హాజరు వివరాలను ఇక్కడ నిర్వహించండి.'
              : 'Manage and track your guest responses.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-sm">
          <button
            className="rounded-md border border-stone-300 px-3 py-2 hover:border-rose-500"
            onClick={() => download('guests.csv', guestsCsv(data))}
          >
            {te ? 'అతిథుల CSV' : 'Guests CSV'}
          </button>

          <button
            className="rounded-md bg-rose-700 px-3 py-2 text-white hover:bg-rose-800"
            onClick={() => download('rsvps.csv', rsvpsCsv(data))}
          >
            {te ? 'హాజరు CSV' : 'RSVPs CSV'}
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-md bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      {/* Overall summary cards */}
      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold text-stone-900">
          {te ? 'మొత్తం వివరాలు' : 'Overall summary'}
        </h2>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {cards.map((card) => (
            <article
              key={card.label}
              className={`rounded-xl border p-4 ${card.style}`}
            >
              <p className="text-sm text-stone-600">{card.label}</p>

              <p className="mt-2 text-3xl font-semibold text-stone-900">
                {card.value}
              </p>

              <p className="mt-1 text-xs text-stone-500">
                {card.detail}
              </p>
            </article>
          ))}
        </div>

        <p className="mt-2 text-xs text-stone-500">
          {te
            ? 'ఈ మొత్తం అన్ని ఈవెంట్‌ల అతిథి-ఈవెంట్ స్పందనలను కలిపి చూపిస్తుంది.'
            : 'Totals count guest responses across all events; a guest attending multiple events is counted once per event.'}
        </p>
      </section>

      {/* Event-wise summaries */}
      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold text-stone-900">
          {te ? 'ఈవెంట్ వారీగా హాజరు' : 'Event-wise attendance'}
        </h2>

        {data.events.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {data.events.map((event) => {
              const percentage =
                event.invited > 0
                  ? Math.round((event.attending / event.invited) * 100)
                  : 0

              return (
                <article
                  key={event.id}
                  className="rounded-xl border border-stone-200 bg-white p-4"
                >
                  <h3 className="font-semibold text-stone-900">
                    {event.name}
                  </h3>

                  <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                    {[
                      [labels.invited, event.invited],
                      [labels.attending, event.attending],
                      [labels.declined, event.declined],
                      [labels.pending, event.pending],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p className="text-xl font-semibold text-stone-900">
                          {value}
                        </p>
                        <p className="text-xs text-stone-500">{label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-xs text-stone-500">
                      <span>{te ? 'హాజరు శాతం' : 'Attendance rate'}</span>
                      <span>{percentage}%</span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-emerald-600"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <p className="rounded-lg border border-stone-200 p-4 text-sm text-stone-600">
            {labels.noEvents}
          </p>
        )}
      </section>

      {/* Search and filters */}
      <section className="mb-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-stone-900">
            {labels.households}
          </h2>

          <span className="text-sm text-stone-500">
            {filteredHouseholds.length} {te ? 'కుటుంబాలు' : 'households'}
            {' · '}
            {visibleGuestCount} {te ? 'అతిథులు' : 'guests'}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={labels.search}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
            aria-label={labels.filter}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-rose-500"
          >
            {filterOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Household and guest response details */}
      <div className="space-y-4">
        {filteredHouseholds.map((household) => (
          <section
            key={household.id}
            className="overflow-hidden rounded-xl border border-stone-200 bg-white"
          >
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-100 bg-stone-50 px-4 py-3">
              <div>
                <h3 className="font-semibold text-stone-900">
                  {household.name}
                </h3>

                <span className="text-xs text-stone-500">
                  {household.responded_at
                    ? labels.responded
                    : te
                      ? 'ఇంకా స్పందించలేదు'
                      : 'No response yet'}
                </span>
              </div>

              <span className="rounded-full bg-white px-3 py-1 text-xs text-stone-600">
                {household.visibleGuests.length}{' '}
                {te ? 'అతిథులు' : 'guests'}
              </span>
            </div>

            {household.message && (
              <div className="border-b border-stone-100 px-4 py-3">
                <p className="text-xs font-medium text-stone-500">
                  {labels.message}
                </p>
                <p className="mt-1 text-sm italic text-stone-700">
                  “{household.message}”
                </p>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full min-w-max text-sm">
                <thead className="bg-stone-50 text-left text-xs text-stone-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">
                      {labels.guest}
                    </th>

                    {data.events.map((event) => (
                      <th
                        key={event.id}
                        className="px-4 py-3 font-medium"
                      >
                        {event.name}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {household.visibleGuests.map((guest) => (
                    <tr
                      key={guest.id}
                      className="border-t border-stone-100"
                    >
                      <td className="px-4 py-3 font-medium text-stone-800">
                        {guest.name}
                      </td>

                      {data.events.map((event) => {
                        const response = guest.responses[event.id]

                        return (
                          <td
                            key={event.id}
                            className="px-4 py-3 align-top"
                          >
                            <select
                              aria-label={`${guest.name}, ${event.name}`}
                              value={
                                response
                                  ? response.attending
                                    ? 'yes'
                                    : 'no'
                                  : ''
                              }
                              onChange={(e) =>
                                correct(
                                  household.id,
                                  guest.id,
                                  event.id,
                                  e.target.value,
                                )
                              }
                              className="rounded-md border border-stone-300 bg-white px-2 py-1.5 text-xs outline-none focus:border-rose-500"
                            >
                              <option value="">{labels.pending}</option>
                              <option value="yes">{labels.attending}</option>
                              <option value="no">{labels.declined}</option>
                            </select>

                            {response?.attending &&
                              (response.meal || response.dietary_notes) && (
                                <div className="mt-2 max-w-48 space-y-1 text-xs text-stone-500">
                                  {response.meal && (
                                    <p>
                                      <span className="font-medium">
                                        {labels.meal}:
                                      </span>{' '}
                                      {response.meal}
                                    </p>
                                  )}

                                  {response.dietary_notes && (
                                    <p>
                                      <span className="font-medium">
                                        {labels.dietary}:
                                      </span>{' '}
                                      {response.dietary_notes}
                                    </p>
                                  )}
                                </div>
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

        {filteredHouseholds.length === 0 && (
          <p className="rounded-lg border border-stone-200 p-6 text-center text-sm text-stone-500">
            {data.households.length === 0
              ? labels.noHouseholds
              : labels.noResults}
          </p>
        )}
      </div>
    </main>
  )
}
