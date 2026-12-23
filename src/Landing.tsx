
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'
import CardPreview from './CardPreview'
import TemplateCard from './TemplateCard'
import type { Template } from './types'
import { useLanguage } from './i18n/LanguageContext'

const content = {
  en: {
    eyebrow: 'A beautiful beginning to forever',
    title: 'Your wedding story, beautifully invited.',
    description:
      'Create elegant digital wedding invitations, share them with the people you love, and bring every celebration together in one place.',
    primary: 'Create your invitation',
    secondary: 'Explore designs',
    highlights: [
      'Beautiful Telugu & English designs',
      'Personalised guest invitations',
      'Simple RSVP management',
    ],
    featured: 'Designed for your special day',
    featuredDescription:
      'Find a design that feels like your celebration. Explore elegant invitations for every wedding tradition and style.',
    seeAll: 'Explore all designs',
    howTitle: 'A beautiful invitation in three simple steps',
    steps: [
      {
        title: 'Choose your design',
        description:
          'Explore invitation styles and find the one that feels right for your celebration.',
      },
      {
        title: 'Make it personal',
        description:
          'Add your names, wedding details, events, preferred language and personal touches.',
      },
      {
        title: 'Share the celebration',
        description:
          'Share invitations with your guests and manage their responses from one dashboard.',
      },
    ],
    featuresTitle: 'Everything your celebration needs',
    features: [
      ['Elegant invitation designs', 'Choose from thoughtfully designed wedding invitation templates.'],
      ['Telugu and English', 'Create invitations in Telugu, English or both languages.'],
      ['Personalised guest links', 'Give each household its own private invitation and RSVP link.'],
      ['QR codes and sharing', 'Share invitations conveniently through QR codes and WhatsApp.'],
      ['Event-wise RSVPs', 'Track attendance for each wedding event and every guest.'],
      ['Guest management', 'Organise your guest list, meal preferences and dietary notes.'],
      ['A simple dashboard', 'View attendance summaries and manage guest responses.'],
      ['Easy corrections', 'Update RSVP responses when guests need assistance.'],
      ['CSV exports', 'Export guest lists and RSVP information for your records.'],
    ],
    finalTitle: 'Let the celebrations begin.',
    finalDescription:
      'Create an invitation that brings your family and friends together.',
    finalButton: 'Start creating',
    loading: 'Discovering beautiful designs...',
  },
  te: {
    eyebrow: 'జీవితాంతం గుర్తుండిపోయే అందమైన ఆరంభం',
    title: 'మీ వివాహ వేడుకకు అందమైన ఆహ్వానం.',
    description:
      'అందమైన డిజిటల్ వివాహ ఆహ్వానాలను రూపొందించండి. మీకు ఇష్టమైన వారితో పంచుకోండి. మీ వేడుకలన్నింటినీ ఒకే చోట నిర్వహించండి.',
    primary: 'ఆహ్వాన పత్రిక రూపొందించండి',
    secondary: 'డిజైన్లను చూడండి',
    highlights: [
      'తెలుగు మరియు ఆంగ్ల డిజైన్లు',
      'వ్యక్తిగత అతిథి ఆహ్వానాలు',
      'సులభమైన RSVP నిర్వహణ',
    ],
    featured: 'మీ ప్రత్యేకమైన రోజు కోసం',
    featuredDescription:
      'మీ వేడుకకు సరిపోయే అందమైన డిజైన్‌ను ఎంచుకోండి. వివిధ సంప్రదాయాలు మరియు అభిరుచులకు అనుగుణంగా ఆహ్వానాలను చూడండి.',
    seeAll: 'అన్ని డిజైన్లు చూడండి',
    howTitle: 'మూడు సులభమైన దశల్లో అందమైన ఆహ్వానం',
    steps: [
      {
        title: 'డిజైన్ ఎంచుకోండి',
        description:
          'మీ వేడుకకు సరిపోయే అందమైన ఆహ్వాన డిజైన్‌ను ఎంచుకోండి.',
      },
      {
        title: 'మీ వివరాలను జోడించండి',
        description:
          'పేర్లు, వివాహ వివరాలు, కార్యక్రమాలు మరియు మీకు నచ్చిన భాషను జోడించండి.',
      },
      {
        title: 'వేడుకను పంచుకోండి',
        description:
          'అతిథులతో ఆహ్వానాలను పంచుకుని, వారి స్పందనలను ఒకే డ్యాష్‌బోర్డ్‌లో నిర్వహించండి.',
      },
    ],
    featuresTitle: 'మీ వేడుకకు అవసరమైన అన్ని సదుపాయాలు',
    features: [
      ['అందమైన ఆహ్వాన డిజైన్లు', 'అందంగా రూపొందించిన వివాహ ఆహ్వాన నమూనాలను ఎంచుకోండి.'],
      ['తెలుగు మరియు ఆంగ్లం', 'తెలుగు, ఆంగ్లం లేదా రెండు భాషల్లో ఆహ్వానాలను రూపొందించండి.'],
      ['వ్యక్తిగత అతిథి లింకులు', 'ప్రతి కుటుంబానికి ప్రత్యేకమైన ఆహ్వాన మరియు RSVP లింక్ ఇవ్వండి.'],
      ['QR కోడ్లు మరియు షేరింగ్', 'QR కోడ్లు మరియు WhatsApp ద్వారా ఆహ్వానాలను పంచుకోండి.'],
      ['కార్యక్రమాల వారీగా RSVP', 'ప్రతి కార్యక్రమానికి అతిథుల హాజరును తెలుసుకోండి.'],
      ['అతిథుల నిర్వహణ', 'అతిథుల వివరాలు, భోజన ఎంపికలు మరియు ఆహార అవసరాలను నిర్వహించండి.'],
      ['సులభమైన డ్యాష్‌బోర్డ్', 'హాజరు వివరాలను చూడండి మరియు స్పందనలను నిర్వహించండి.'],
      ['స్పందనల సవరణ', 'అవసరమైనప్పుడు అతిథుల RSVP వివరాలను సవరించండి.'],
      ['CSV డౌన్‌లోడ్లు', 'అతిథుల జాబితా మరియు RSVP వివరాలను డౌన్‌లోడ్ చేసుకోండి.'],
    ],
    finalTitle: 'మీ వేడుకలకు అందమైన ఆరంభం.',
    finalDescription:
      'మీ కుటుంబ సభ్యులు, స్నేహితులను కలిపే అందమైన ఆహ్వానాన్ని రూపొందించండి.',
    finalButton: 'ఇప్పుడే ప్రారంభించండి',
    loading: 'అందమైన డిజైన్లను లోడ్ చేస్తున్నాము...',
  },
} as const

const fan = [
  'hidden -rotate-6 translate-y-6 sm:block',
  'z-10 sm:-mx-10',
  'hidden rotate-6 translate-y-6 sm:block',
]

export default function Landing() {
  const { language } = useLanguage()
  const t = content[language]

  const [templates, setTemplates] = useState<Template[]>([])

  useEffect(() => {
    api<Template[]>('GET', '/templates')
      .then(setTemplates)
      .catch(() => setTemplates([]))
  }, [])

  const hero = [templates[0], templates[1], templates[2]].filter(
    (template): template is Template => !!template,
  )

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blush opacity-70 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-4 py-2 text-xs font-medium tracking-wide text-rose-800">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
              {t.eyebrow}
            </div>

            <h1 className="display-heading max-w-2xl text-5xl font-semibold leading-tight text-ink sm:text-6xl lg:text-7xl">
              {t.title}
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-muted sm:text-lg">
              {t.description}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/templates"
                className="rounded-full bg-rose-700 px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-rose-800"
              >
                {t.primary}
              </Link>

              <Link
                to="/templates"
                className="rounded-full border border-line bg-white px-7 py-3.5 text-sm font-semibold text-ink transition hover:border-rose-300 hover:bg-blush"
              >
                {t.secondary}
              </Link>
            </div>

            <ul className="mt-9 flex flex-col gap-3 text-sm text-muted sm:flex-row sm:flex-wrap sm:gap-x-6">
              {t.highlights.map((highlight) => (
                <li key={highlight} className="flex items-center gap-2">
                  <span className="text-rose-700">✦</span>
                  {highlight}
                </li>
              ))}
            </ul>
          </div>

          {/* Invitation previews */}
          <div className="relative flex min-h-[25rem] items-center justify-center sm:min-h-[29rem]">
            <div
              aria-hidden="true"
              className="absolute h-72 w-72 rounded-full border border-rose-200/70 sm:h-96 sm:w-96"
            />

            <div
              aria-hidden="true"
              className="absolute h-60 w-60 rounded-full border border-rose-100 sm:h-80 sm:w-80"
            />

            {hero.length === 0 ? (
              <div className="relative z-10 flex h-[26rem] w-60 flex-col items-center justify-center rounded-[2rem] border border-rose-100 bg-white p-6 text-center shadow-xl">
                <span className="display-heading text-4xl text-rose-700">
                  ♥
                </span>
                <p className="mt-4 text-sm text-muted">{t.loading}</p>
              </div>
            ) : (
              hero.map((template, index) => (
                <CardPreview
                  key={template.key}
                  template={template}
                  limit={3}
                  className={`relative h-[26rem] w-60 shrink-0 shadow-xl transition-transform duration-500 hover:-translate-y-2 ${fan[index]}`}
                />
              ))
            )}
          </div>
        </div>
      </section>

      {/* Featured designs */}
      {templates.length > 0 && (
        <section
          className="mx-auto max-w-6xl px-4 py-16 sm:py-20"
          aria-labelledby="featured"
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-rose-700">
                {t.eyebrow}
              </p>

              <h2
                id="featured"
                className="display-heading text-3xl font-semibold sm:text-4xl"
              >
                {t.featured}
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-muted">
                {t.featuredDescription}
              </p>
            </div>

            <Link
              to="/templates"
              className="text-sm font-semibold text-rose-700 underline underline-offset-4 hover:text-rose-900"
            >
              {t.seeAll} →
            </Link>
          </div>

          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {templates.slice(0, 3).map((template) => (
              <li key={template.id}>
                <TemplateCard
                  template={template}
                  to={`/templates/${template.key}`}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* How it works */}
      <section
        className="border-y border-line bg-white py-16 sm:py-20"
        aria-labelledby="how"
      >
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-12 max-w-2xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-rose-700">
              {language === 'te' ? 'సులభమైన విధానం' : 'Simple and thoughtful'}
            </p>

            <h2
              id="how"
              className="display-heading text-3xl font-semibold sm:text-4xl"
            >
              {t.howTitle}
            </h2>
          </div>

          <ol className="grid gap-10 sm:grid-cols-3">
            {t.steps.map((step, index) => (
              <li key={step.title} className="relative border-t border-line pt-5">
                <span
                  aria-hidden="true"
                  className="display-heading text-5xl font-semibold text-rose-200"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>

                <h3 className="mt-4 text-lg font-semibold text-ink">
                  {step.title}
                </h3>

                <p className="mt-2 text-sm leading-7 text-muted">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Features */}
      <section
        className="mx-auto max-w-6xl px-4 py-16 sm:py-20"
        aria-labelledby="features"
      >
        <div className="mb-10 max-w-2xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-rose-700">
            {language === 'te' ? 'మీ వేడుక కోసం' : 'Thoughtfully brought together'}
          </p>

          <h2
            id="features"
            className="display-heading text-3xl font-semibold sm:text-4xl"
          >
            {t.featuresTitle}
          </h2>
        </div>

        <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {t.features.map(([title, description], index) => (
            <li
              key={title}
              className="border-t border-line pt-5"
            >
              <span className="text-xs font-semibold tracking-widest text-rose-600">
                {String(index + 1).padStart(2, '0')}
              </span>

              <h3 className="mt-3 font-semibold text-ink">
                {title}
              </h3>

              <p className="mt-2 text-sm leading-7 text-muted">
                {description}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#3b252b] px-6 py-16 text-center text-white sm:px-12 sm:py-20">
          <div
            aria-hidden="true"
            className="absolute -left-20 -top-20 h-64 w-64 rounded-full border border-white/10"
          />

          <div
            aria-hidden="true"
            className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full border border-white/10"
          />

          <div className="relative">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-rose-200">
              {language === 'te' ? 'మీ ప్రత్యేకమైన వేడుక' : 'Made for your moments'}
            </p>

            <h2 className="display-heading text-3xl font-semibold sm:text-5xl">
              {t.finalTitle}
            </h2>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-white/75 sm:text-base">
              {t.finalDescription}
            </p>

            <Link
              to="/templates"
              className="mt-8 inline-block rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-[#3b252b] transition hover:-translate-y-0.5 hover:bg-rose-50"
            >
              {t.finalButton}
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
