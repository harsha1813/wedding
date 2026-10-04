import type { Section, Template, WeddingEvent } from '../types'

// Invented details used only for previews, so a design looks complete without touching the stored template.
const SAMPLE = {
  ms: {
    hero: { date_text: '20 Mac 2027' },
    couple: {
      groom_name: 'Farid',
      bride_name: 'Nadia',
      groom_parents: 'Putera kepada Encik dan Puan Contoh',
      bride_parents: 'Puteri kepada Encik dan Puan Contoh',
    },
    events: [
      { name: 'Akad Nikah', starts_at: '2027-03-20T02:00:00.000Z', venue_name: 'Masjid Contoh', venue_address: 'Jalan Contoh 1, Kuala Lumpur' },
      { name: 'Walimatul Urus', starts_at: '2027-03-20T04:30:00.000Z', venue_name: 'Dewan Contoh', venue_address: 'Jalan Contoh 2, Kuala Lumpur' },
    ],
  },
  en: {
    hero: { date_text: '12 June 2027' },
    couple: {
      groom_name: 'Daniel',
      bride_name: 'Aisha',
      groom_parents: 'Son of Mr and Mrs Example',
      bride_parents: 'Daughter of Mr and Mrs Example',
    },
    events: [
      { name: 'Ceremony', starts_at: '2027-06-12T07:00:00.000Z', venue_name: 'Example Garden', venue_address: '1 Example Road, Penang' },
    ],
  },
} as const

export const SAMPLE_TIMEZONE = 'Asia/Kuala_Lumpur'

const isBlank = (v: string | null | undefined) => v === null || v === undefined || v === ''

/** The template's own sections with sample values filled in wherever the template leaves a field empty. */
export function sampleSections(template: Pick<Template, 'locale' | 'sections'>): Section[] {
  const sample = SAMPLE[template.locale]

  return template.sections.map((section) => {
    const fill: Record<string, string> = section.type === 'hero' ? sample.hero : section.type === 'couple' ? sample.couple : {}
    const settings = { ...section.settings }
    for (const [key, value] of Object.entries(fill)) if (isBlank(settings[key])) settings[key] = value
    return { ...section, settings }
  })
}

export function sampleEvents(template: Pick<Template, 'locale'>): WeddingEvent[] {
  return SAMPLE[template.locale].events.map((e) => ({ ...e, ends_at: null }))
}
