
import { useEffect, useState, type ReactNode } from 'react'
import type { SectionType, WeddingEvent, InvitationLanguage } from '../types'

export type SectionProps = {
  settings: Record<string, string | null>
  events: WeddingEvent[]
  weddingName: string
  locale: InvitationLanguage
  timezone: string
}

const t = {
  te: {
    days: 'రోజులు',
    hours: 'గంటలు',
    minutes: 'నిమిషాలు',
    seconds: 'సెకన్లు',
    soon: 'తేదీ త్వరలో ప్రకటించబడుతుంది',
    map: 'మ్యాప్‌లో చూడండి',
    waze: 'Wazeలో చూడండి',
    rsvpSoon: 'హాజరు నిర్ధారణ త్వరలో ప్రారంభమవుతుంది',
    and: 'మరియు',
  },
  en: {
    days: 'Days',
    hours: 'Hours',
    minutes: 'Minutes',
    seconds: 'Seconds',
    soon: 'Date to be announced',
    map: 'Open in Maps',
    waze: 'Open in Waze',
    rsvpSoon: 'RSVP opens soon',
    and: 'and',
  },
  bi: {
    days: 'రోజులు | Days',
    hours: 'గంటలు | Hours',
    minutes: 'నిమిషాలు | Minutes',
    seconds: 'సెకన్లు | Seconds',
    soon: 'తేదీ త్వరలో ప్రకటించబడుతుంది | Date to be announced',
    map: 'మ్యాప్‌లో చూడండి | Open in Maps',
    waze: 'Wazeలో చూడండి | Open in Waze',
    rsvpSoon: 'హాజరు నిర్ధారణ త్వరలో | RSVP opens soon',
    and: 'మరియు | and',
  },
} as const

// Safely select translations, defaulting to English if locale is missing.
function getTranslations(locale?: InvitationLanguage) {
  return t[locale ?? 'en'] ?? t.en
}

function Block({
  children,
  heading,
}: {
  children: ReactNode
  heading?: string | null
}) {
  return (
    <section className="mx-auto max-w-xl px-6 py-10 text-center">
      {heading && (
        <h2 className="heading mb-4 text-2xl text-[var(--accent)]">
          {heading}
        </h2>
      )}
      {children}
    </section>
  )
}

function formatWhen(
  iso: string,
  locale: InvitationLanguage,
  timeZone: string,
) {
  const selectedLocale = locale ?? 'en'
  const dateLocale = selectedLocale === 'en' ? 'en-IN' : 'te-IN'

  const formatted = new Date(iso).toLocaleString(dateLocale, {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone,
  })

  if (selectedLocale === 'bi') {
    const englishDate = new Date(iso).toLocaleString('en-IN', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone,
    })

    return `${formatted} | ${englishDate}`
  }

  return formatted
}

function Hero({ settings }: SectionProps) {
  return (
    <section className="px-6 py-20 text-center">
      <p className="mb-4 text-sm uppercase tracking-widest opacity-70">
        {settings.subtitle}
      </p>
      <h1 className="heading text-5xl text-[var(--accent)]">
        {settings.title}
      </h1>
      {settings.date_text && (
        <p className="mt-6 text-lg">{settings.date_text}</p>
      )}
    </section>
  )
}

function Couple({ settings, locale }: SectionProps) {
  const row = (name: string | null, parents: string | null) => (
    <div>
      <p className="heading text-3xl">{name}</p>
      {parents && <p className="mt-1 text-sm opacity-70">{parents}</p>}
    </div>
  )

  return (
    <Block>
      <div className="space-y-4">
        {row(settings.groom_name, settings.groom_parents)}
        <p className="heading text-xl text-[var(--accent)]">
          {getTranslations(locale).and}
        </p>
        {row(settings.bride_name, settings.bride_parents)}
      </div>
    </Block>
  )
}

function Message({ settings }: SectionProps) {
  return (
    <Block heading={settings.heading}>
      <p className="whitespace-pre-line leading-relaxed">{settings.body}</p>
    </Block>
  )
}

function EventDetails({
  settings,
  events,
  locale,
  timezone,
}: SectionProps) {
  const labels = getTranslations(locale)

  return (
    <Block heading={settings.heading}>
      <ul className="space-y-4">
        {events.map((ev, i) => (
          <li key={i}>
            <p className="font-semibold">{ev.name}</p>
            <p className="text-sm">
              {formatWhen(ev.starts_at, locale ?? 'en', timezone)}
            </p>
            {ev.venue_name && (
              <p className="text-sm opacity-80">{ev.venue_name}</p>
            )}
            {ev.venue_address && (
              <p className="text-sm opacity-70">{ev.venue_address}</p>
            )}
          </li>
        ))}
        {events.length === 0 && (
          <li className="opacity-70">{labels.soon}</li>
        )}
      </ul>
    </Block>
  )
}

function Countdown({ settings, events, locale }: SectionProps) {
  const labels = getTranslations(locale)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const next = events
    .map((e) => new Date(e.starts_at).getTime())
    .find((ms) => ms > now)

  if (next === undefined) {
    return (
      <Block heading={settings.heading}>
        {events.length === 0 && (
          <p className="opacity-70">{labels.soon}</p>
        )}
      </Block>
    )
  }

  const left = Math.floor((next - now) / 1000)

  const cells: [number, string][] = [
    [Math.floor(left / 86400), labels.days],
    [Math.floor((left % 86400) / 3600), labels.hours],
    [Math.floor((left % 3600) / 60), labels.minutes],
    [left % 60, labels.seconds],
  ]

  return (
    <Block heading={settings.heading}>
      <div className="grid grid-cols-4 gap-2">
        {cells.map(([n, label]) => (
          <div
            key={label}
            className="rounded-lg border border-[var(--accent)]/40 py-3"
          >
            <div className="heading text-3xl text-[var(--accent)]">
              {n}
            </div>
            <div className="text-xs uppercase tracking-wide opacity-70">
              {label}
            </div>
          </div>
        ))}
      </div>
    </Block>
  )
}

function Location({ settings, events, locale }: SectionProps) {
  const labels = getTranslations(locale)

  const link = (href: string | null, label: string) =>
    href?.startsWith('https://') ? (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full border border-[var(--accent)] px-5 py-2 text-sm text-[var(--accent)]"
      >
        {label}
      </a>
    ) : null

  return (
    <Block heading={settings.heading}>
      {events[0]?.venue_name && (
        <p className="mb-1 font-semibold">{events[0].venue_name}</p>
      )}
      {events[0]?.venue_address && (
        <p className="mb-4 text-sm opacity-80">
          {events[0].venue_address}
        </p>
      )}
      <div className="flex flex-wrap justify-center gap-3">
        {link(settings.map_url, labels.map)}
        {link(settings.waze_url, labels.waze)}
      </div>
    </Block>
  )
}

function Rsvp({ settings, locale }: SectionProps) {
  const labels = getTranslations(locale)

  return (
    <Block heading={settings.heading}>
      <button
        disabled
        className="rounded-full bg-[var(--accent)] px-6 py-3 text-white opacity-60"
        title={labels.rsvpSoon}
      >
        {settings.button_text}
      </button>
      <p className="mt-2 text-xs opacity-60">{labels.rsvpSoon}</p>
    </Block>
  )
}

function Footer({ settings }: SectionProps) {
  return (
    <footer className="px-6 py-10 text-center text-sm opacity-70">
      {settings.text}
    </footer>
  )
}

export type FieldDef = {
  key: string
  label: string
  multiline?: boolean
}

// Section type -> label, editable fields and component.
export const SECTIONS: Record<
  SectionType,
  {
    label: string
    fields: FieldDef[]
    Component: (p: SectionProps) => ReactNode
  }
> = {
  hero: {
    label: 'Hero',
    Component: Hero,
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'subtitle', label: 'Subtitle' },
      { key: 'date_text', label: 'Date text' },
    ],
  },
  couple: {
    label: 'Couple',
    Component: Couple,
    fields: [
      { key: 'groom_name', label: 'Groom' },
      { key: 'groom_parents', label: 'Groom’s parents' },
      { key: 'bride_name', label: 'Bride' },
      { key: 'bride_parents', label: 'Bride’s parents' },
    ],
  },
  message: {
    label: 'Message',
    Component: Message,
    fields: [
      { key: 'heading', label: 'Heading' },
      { key: 'body', label: 'Message', multiline: true },
    ],
  },
  event_details: {
    label: 'Event details',
    Component: EventDetails,
    fields: [{ key: 'heading', label: 'Heading' }],
  },
  countdown: {
    label: 'Countdown',
    Component: Countdown,
    fields: [{ key: 'heading', label: 'Heading' }],
  },
  location: {
    label: 'Location',
    Component: Location,
    fields: [
      { key: 'heading', label: 'Heading' },
      { key: 'map_url', label: 'Google Maps link (https)' },
      { key: 'waze_url', label: 'Waze link (https)' },
    ],
  },
  rsvp: {
    label: 'RSVP',
    Component: Rsvp,
    fields: [
      { key: 'heading', label: 'Heading' },
      { key: 'button_text', label: 'Button text' },
    ],
  },
  footer: {
    label: 'Footer',
    Component: Footer,
    fields: [{ key: 'text', label: 'Text' }],
  },
}
