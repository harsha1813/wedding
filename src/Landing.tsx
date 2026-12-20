import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'
import CardPreview from './CardPreview'
import TemplateCard from './TemplateCard'
import type { Template } from './types'

// Only things the product really does today.
const features = [
  ['Private RSVP links', 'Every household gets its own link, so guests answer without making an account.'],
  ['QR codes and WhatsApp', 'Share a link or a QR code, or send a ready-written WhatsApp message.'],
  ['Telugu, English and Bilingual', 'Designs in both languages, and the guest pages follow the design you pick.'],
  ['Every guest, every event', 'See who is coming to each event, with meal and dietary notes.'],
  ['Your own dashboard', 'Counts per event, answer corrections, and a CSV export of guests and replies.'],
  ['Try before you sign up', 'Change names, wording, colours and fonts first. You only sign up to save.'],
] as const

const steps = [
  ['Pick a design', 'Browse the designs and preview each one as a full card, in Telugu, English or both languages.'],
  ['Make it yours', 'Change the names, wording, colours and fonts, add your events, and publish when you are ready.'],
  ['Invite and track', 'Give each household a private link or QR code. Guests answer without an account and you watch the replies arrive.'],
] as const

// Three real designs fanned out like cards on a table; on a phone only the middle one is shown.
const fan = [
  'hidden -rotate-6 translate-y-6 sm:block',
  'z-10 sm:-mx-10',
  'hidden rotate-6 translate-y-6 sm:block',
]

export default function Landing() {
  const [templates, setTemplates] = useState<Template[]>([])

  useEffect(() => {
    api<Template[]>('GET', '/templates')
      .then(setTemplates)
      .catch(() => setTemplates([]))
  }, [])

  // The hero shows a Telugu, an English and a bilingual design, so both languages are visible at once.
  const hero = [templates[0], templates[1], templates[2]].filter((t): t is Template => !!t)

  return (
    <main>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 lg:grid-cols-[1.05fr_1fr] lg:py-20">
        <div>
          <p className="mb-4 inline-block rounded-full bg-blush px-3 py-1 text-xs font-medium uppercase tracking-wider text-rose-800">Digital wedding invitations</p>
          <h1 className="display-heading text-5xl font-semibold sm:text-6xl">Wedding cards you can share with a link</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
            Choose a design, make it yours, and send each household their own private RSVP link. Guests answer without an account. This is an interactive demo with invented data: browse the designs, build a card, then try the owner side.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/templates" className="rounded-full bg-rose-700 px-7 py-3 font-medium text-white shadow-sm transition-colors hover:bg-rose-800">
              Browse designs
            </Link>
            <Link
              to="/weddings/1"
              className="rounded-full border border-line bg-white px-7 py-3 font-medium text-ink transition-colors hover:border-rose-300"
            >
              Try the owner demo
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            <li>Telugu, English and Telugu + English</li>
            <li>No guest accounts</li>
            <li>Nothing to sign up for until you save</li>
          </ul>
        </div>

        <div className="flex min-h-[26rem] items-start justify-center" aria-hidden={hero.length === 0 ? undefined : 'true'}>
          {hero.length === 0 ? (
            <div className="h-[26rem] w-60 animate-pulse rounded-[2.25rem] bg-blush" />
          ) : (
            hero.map((t, i) => <CardPreview key={t.key} template={t} limit={3} className={`relative h-[26rem] w-60 shrink-0 transition-transform ${fan[i]}`} />)
          )}
        </div>
      </section>

      {templates.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-16" aria-labelledby="featured">
          <div className="mb-6 flex items-end justify-between">
            <h2 id="featured" className="display-heading text-3xl font-semibold">
              Designs to start from
            </h2>
            <Link to="/templates" className="text-sm font-medium text-rose-700 underline underline-offset-4">
              See all {templates.length} designs
            </Link>
          </div>
          <ul className="grid gap-6 sm:grid-cols-3">
            {templates.slice(0, 3).map((t) => (
              <li key={t.id}>
                <TemplateCard template={t} to={`/templates/${t.key}`} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="border-y border-line bg-white py-16" aria-labelledby="how">
        <div className="mx-auto max-w-6xl px-4">
          <h2 id="how" className="display-heading mb-10 text-3xl font-semibold">
            How it works
          </h2>
          <ol className="grid gap-10 sm:grid-cols-3">
            {steps.map(([title, text], i) => (
              <li key={title}>
                <span aria-hidden="true" className="display-heading text-5xl font-semibold text-rose-200">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="mt-2 text-lg font-semibold">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="features">
        <h2 id="features" className="display-heading mb-8 text-3xl font-semibold">
          What you get
        </h2>
        <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(([title, text]) => (
            <li key={title} className="border-t border-line pt-4">
              <p className="font-semibold">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="rounded-3xl bg-blush px-6 py-14 text-center">
          <h2 className="display-heading text-3xl font-semibold sm:text-4xl">Ready to make yours?</h2>
          <p className="mx-auto mt-3 max-w-md text-muted">Pick a design and start customising. Nothing here needs an account.</p>
          <Link to="/templates" className="mt-6 inline-block rounded-full bg-rose-700 px-7 py-3 font-medium text-white transition-colors hover:bg-rose-800">
            Choose a design
          </Link>
        </div>
      </section>
    </main>
  )
}
