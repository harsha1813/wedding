
import type { InvitationLanguage, Section, Template, WeddingEvent } from '../types'

// Fictional sample details used only for template previews.
const SAMPLE: Record<
  InvitationLanguage,
  {
    hero: { date_text: string }
    couple: {
      groom_name: string
      bride_name: string
      groom_parents: string
      bride_parents: string
    }
    events: Omit<WeddingEvent, 'id' | 'ends_at'>[]
  }
> = {
  te: {
    hero: {
      date_text: '20 మార్చి 2027',
    },
    couple: {
      groom_name: 'అర్జున్',
      bride_name: 'సీత',
      groom_parents: 'శ్రీ మరియు శ్రీమతి ఉదాహరణ గారి కుమారుడు',
      bride_parents: 'శ్రీ మరియు శ్రీమతి ఉదాహరణ గారి కుమార్తె',
    },
    events: [
      {
        name: 'నిశ్చితార్థం',
        starts_at: '2027-03-20T04:00:00.000Z',
        venue_name: 'ఉదాహరణ ఫంక్షన్ హాల్',
        venue_address: 'హైదరాబాద్, తెలంగాణ',
      },
      {
        name: 'వివాహం',
        starts_at: '2027-03-20T06:30:00.000Z',
        venue_name: 'ఉదాహరణ కళ్యాణ మండపం',
        venue_address: 'హైదరాబాద్, తెలంగాణ',
      },
    ],
  },

  en: {
    hero: {
      date_text: '12 June 2027',
    },
    couple: {
      groom_name: 'Arjun',
      bride_name: 'Seetha',
      groom_parents: 'Son of Mr and Mrs Example',
      bride_parents: 'Daughter of Mr and Mrs Example',
    },
    events: [
      {
        name: 'Engagement',
        starts_at: '2027-06-12T04:00:00.000Z',
        venue_name: 'Example Function Hall',
        venue_address: 'Hyderabad, Telangana',
      },
      {
        name: 'Wedding Ceremony',
        starts_at: '2027-06-12T06:30:00.000Z',
        venue_name: 'Example Convention Hall',
        venue_address: 'Hyderabad, Telangana',
      },
    ],
  },

  bi: {
    hero: {
      date_text: '20 మార్చి 2027 | 20 March 2027',
    },
    couple: {
      groom_name: 'అర్జున్ | Arjun',
      bride_name: 'సీత | Seetha',
      groom_parents: 'శ్రీ మరియు శ్రీమతి ఉదాహరణ గారి కుమారుడు | Son of Mr and Mrs Example',
      bride_parents: 'శ్రీ మరియు శ్రీమతి ఉదాహరణ గారి కుమార్తె | Daughter of Mr and Mrs Example',
    },
    events: [
      {
        name: 'నిశ్చితార్థం | Engagement',
        starts_at: '2027-03-20T04:00:00.000Z',
        venue_name: 'ఉదాహరణ ఫంక్షన్ హాల్ | Example Function Hall',
        venue_address: 'హైదరాబాద్, తెలంగాణ | Hyderabad, Telangana',
      },
      {
        name: 'వివాహం | Wedding Ceremony',
        starts_at: '2027-03-20T06:30:00.000Z',
        venue_name: 'ఉదాహరణ కళ్యాణ మండపం | Example Convention Hall',
        venue_address: 'హైదరాబాద్, తెలంగాణ | Hyderabad, Telangana',
      },
    ],
  },
}

export const SAMPLE_TIMEZONE = 'Asia/Kolkata'

const isBlank = (value: string | null | undefined) =>
  value === null || value === undefined || value === ''

function getSample(locale: InvitationLanguage) {
  return SAMPLE[locale] ?? SAMPLE.en
}

/** Fill empty template fields with fictional preview details. */
export function sampleSections(
  template: Pick<Template, 'locale' | 'sections'>,
): Section[] {
  const sample = getSample(template.locale)

  return template.sections.map((section) => {
    const fill: Record<string, string> =
      section.type === 'hero'
        ? sample.hero
        : section.type === 'couple'
          ? sample.couple
          : {}

    const settings = { ...section.settings }

    for (const [key, value] of Object.entries(fill)) {
      if (isBlank(settings[key])) {
        settings[key] = value
      }
    }

    return { ...section, settings }
  })
}

export function sampleEvents(
  template: Pick<Template, 'locale'>,
): WeddingEvent[] {
  return getSample(template.locale).events.map((event, index) => ({
    ...event,
    id: index + 1,
    ends_at: null,
  }))
}
