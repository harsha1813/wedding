import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'
import TemplateCard from './TemplateCard'
import type { Template } from './types'

const steps = [
  ['1. Pick a design', 'Browse the designs and preview each one as a full card, in Malay or English.'],
  ['2. Make it yours', 'Change the names, wording, colours and fonts, add your events, and publish when you are ready.'],
  ['3. Invite and track', 'Give each household a private link or QR code. Guests answer without an account and you watch the replies arrive.'],
]

export default function Landing() {
  const [templates, setTemplates] = useState<Template[]>([])

  useEffect(() => {
    api<Template[]>('GET', '/templates')
      .then((all) => setTemplates(all.slice(0, 3)))
      .catch(() => setTemplates([]))
  }, [])

  return (
    <main>
      <section className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">Wedding cards you can share with a link</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-stone-600">
          Choose a design, personalise it, and send each household their own private RSVP link. This is an interactive demo: browse the designs, then try the owner side with invented data.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/templates" className="rounded-md bg-rose-700 px-6 py-3 font-medium text-white hover:bg-rose-800">
            Browse designs
          </Link>
          <Link to="/weddings/1" className="rounded-md border border-stone-300 px-6 py-3 font-medium text-stone-800 hover:border-rose-500">
            Try the owner demo
          </Link>
        </div>
      </section>

      {templates.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-12" aria-labelledby="featured">
          <div className="mb-4 flex items-end justify-between">
            <h2 id="featured" className="text-2xl font-semibold text-stone-900">
              Designs to start from
            </h2>
            <Link to="/templates" className="text-sm text-rose-700 underline">
              See all designs
            </Link>
          </div>
          <ul className="grid gap-6 sm:grid-cols-3">
            {templates.map((t) => (
              <li key={t.id}>
                <TemplateCard template={t} to={`/templates/${t.key}`} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="bg-stone-50 py-12" aria-labelledby="how">
        <div className="mx-auto max-w-6xl px-4">
          <h2 id="how" className="mb-6 text-2xl font-semibold text-stone-900">
            How it works
          </h2>
          <ol className="grid gap-6 sm:grid-cols-3">
            {steps.map(([title, text]) => (
              <li key={title}>
                <p className="font-medium text-stone-900">{title}</p>
                <p className="mt-1 text-sm text-stone-600">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  )
}
