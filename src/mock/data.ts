// ALL CONTENT HERE IS INVENTED. No real people, phone numbers, emails or venues.
// This is a frontend-only demo: nothing is sent anywhere and everything resets on reload.

import type { Invitation, Section, Theme, InvitationLanguage } from '../types'

export type MockTemplate = {
  id: number
  key: string
  name: string
  locale: InvitationLanguage
  tags: string[]
  theme: Theme
  sections: Section[]
}

export type MockEvent = {
  id: number
  name: string
  starts_at: string
  ends_at: null
  venue_name: string | null
  venue_address: string | null
}

export type MockGuest = { id: number; name: string; phone: string | null }

export type MockHousehold = {
  id: number
  name: string
  token: string
  guests: MockGuest[]
  rsvp_message: string | null
  responded_at: string | null
}

export type MockRsvp = {
  guest_id: number
  event_id: number
  attending: boolean
  meal: string | null
  dietary_notes: string | null
}

export type MockState = {
  wedding: {
    id: number
    name: string
    slug: string
    status: string
    timezone: string
    locale: InvitationLanguage
  }
  events: MockEvent[]
  templates: MockTemplate[]
  invitation: (Omit<Invitation, 'sections'> & { sections: Section[] }) | null
  households: MockHousehold[]
  rsvps: MockRsvp[]
}

const s = (type: Section['type'], settings: Section['settings']): Section => ({
  type,
  enabled: true,
  settings,
})

const telugu = (): Section[] => [
  s('hero', {
    title: 'శుభ వివాహం',
    subtitle: 'మా వివాహ వేడుకకు మీకు హృదయపూర్వక ఆహ్వానం',
    date_text: '',
  }),
  s('couple', {
    groom_name: '',
    bride_name: '',
    groom_parents: '',
    bride_parents: '',
  }),
  s('message', {
    heading: 'ఆహ్వానం',
    body: 'మా జీవితంలో ఒక ముఖ్యమైన రోజైన వివాహ వేడుకకు మిమ్మల్ని సాదరంగా ఆహ్వానిస్తున్నాము. మీ రాక, ఆశీస్సులు మాకు ఎంతో ఆనందాన్ని ఇస్తాయి.',
  }),
  s('event_details', { heading: 'వేడుక వివరాలు' }),
  s('countdown', { heading: 'వేడుకకు మిగిలిన సమయం' }),
  s('location', { heading: 'వేదిక వివరాలు', map_url: null, waze_url: null }),
  s('rsvp', { heading: 'మీ రాకను తెలియజేయండి', button_text: 'హాజరును నిర్ధారించండి' }),
  s('footer', { text: 'మీ రాకకు, ఆశీస్సులకు ధన్యవాదాలు.' }),
]

const english = (): Section[] => [
  s('hero', {
    title: 'We are getting married',
    subtitle: 'Join us as we celebrate our special day',
    date_text: '',
  }),
  s('couple', {
    groom_name: '',
    bride_name: '',
    groom_parents: '',
    bride_parents: '',
  }),
  s('message', {
    heading: 'You are invited',
    body: 'We would be honoured to have you with us on our special day. Your presence and blessings mean a lot to us.',
  }),
  s('event_details', { heading: 'Event details' }),
  s('countdown', { heading: 'Counting down to our day' }),
  s('location', { heading: 'Venue details', map_url: null, waze_url: null }),
  s('rsvp', { heading: 'RSVP', button_text: 'Confirm attendance' }),
  s('footer', { text: 'Thank you for your blessings and presence.' }),
]

const bilingual = (): Section[] => [
  s('hero', {
    title: 'శుభ వివాహం | Wedding Celebration',
    subtitle: 'మా వేడుకకు మీకు ఆహ్వానం | You are warmly invited',
    date_text: '',
  }),
  s('couple', {
    groom_name: '',
    bride_name: '',
    groom_parents: '',
    bride_parents: '',
  }),
  s('message', {
    heading: 'ఆహ్వానం | You are invited',
    body: 'మా వివాహ వేడుకకు మిమ్మల్ని సాదరంగా ఆహ్వానిస్తున్నాము. మీ ఆశీస్సులు మాకు ఎంతో విలువైనవి. We warmly invite you to celebrate our wedding. Your presence and blessings mean a lot to us.',
  }),
  s('event_details', { heading: 'వేడుక వివరాలు | Event details' }),
  s('countdown', { heading: 'వేడుకకు మిగిలిన సమయం | Counting down' }),
  s('location', { heading: 'వేదిక వివరాలు | Venue details', map_url: null, waze_url: null }),
  s('rsvp', { heading: 'హాజరు నిర్ధారణ | RSVP', button_text: 'నిర్ధారించండి | Confirm' }),
  s('footer', { text: 'ధన్యవాదాలు | Thank you for celebrating with us.' }),
]

type Overrides = Partial<Record<Section['type'], Section['settings']>>

const design = (
  id: number,
  key: string,
  name: string,
  locale: InvitationLanguage,
  tags: string[],
  theme: Theme,
  overrides: Overrides = {},
): MockTemplate => {
  const sections =
    locale === 'te' ? telugu() :
    locale === 'bi' ? bilingual() :
    english()

  return {
    id,
    key,
    name,
    locale,
    tags,
    theme,
    sections: sections.map((section) => ({
      ...section,
      settings: { ...section.settings, ...overrides[section.type] },
    })),
  }
}

// Keep the mock templates aligned with the real application's template seed data.
export const TEMPLATES: MockTemplate[] = [
  design(
    1,
    'melur-te',
    'Melur (తెలుగు)',
    'te',
    ['Traditional', 'Elegant'],
    {
      background: '#fbf7f2',
      text: '#3b2f2f',
      accent: '#9a6b4f',
      font_heading: 'script',
      font_body: 'serif',
    },
  ),
  design(
    2,
    'linen-en',
    'Linen (English)',
    'en',
    ['Minimal', 'Modern'],
    {
      background: '#ffffff',
      text: '#1f2937',
      accent: '#be123c',
      font_heading: 'serif',
      font_body: 'sans',
    },
  ),
  design(
    3,
    'seri-te',
    'Seri (తెలుగు)',
    'te',
    ['Traditional', 'Elegant'],
    {
      background: '#f3f7f1',
      text: '#1f3a2e',
      accent: '#b8860b',
      font_heading: 'serif',
      font_body: 'serif',
    },
    {
      hero: {
        title: 'మంగళకరమైన వివాహ వేడుక',
        subtitle: 'సాదరంగా ఆహ్వానిస్తున్నాము',
      },
      message: { heading: 'సాదర ఆహ్వానం' },
      footer: { text: 'మీ ఆశీస్సులకు మా హృదయపూర్వక ధన్యవాదాలు.' },
    },
  ),
  design(
    4,
    'kasturi-te',
    'Kasturi (తెలుగు)',
    'te',
    ['Modern', 'Elegant'],
    {
      background: '#14213d',
      text: '#f5efe6',
      accent: '#e0a899',
      font_heading: 'script',
      font_body: 'sans',
    },
    {
      hero: {
        title: 'శుభ వివాహం',
        subtitle: 'కుటుంబ సభ్యుల సమక్షంలో',
      },
      message: { heading: 'సాదర ఆహ్వానం' },
      footer: { text: 'మీ రాకతో మా వేడుక మరింత ప్రత్యేకం అవుతుంది.' },
    },
  ),
  design(
    5,
    'blush-en',
    'Blush (English)',
    'en',
    ['Elegant', 'Minimal'],
    {
      background: '#fff5f5',
      text: '#4a3040',
      accent: '#b5547a',
      font_heading: 'script',
      font_body: 'serif',
    },
    {
      hero: {
        title: 'Save the Date',
        subtitle: 'We are tying the knot',
      },
      message: { heading: 'Come celebrate with us' },
      footer: { text: 'With love and gratitude.' },
    },
  ),
  design(
    6,
    'midnight-bi',
    'Midnight (తెలుగు + English)',
    'bi',
    ['Modern', 'Elegant'],
    {
      background: '#1c1c1e',
      text: '#ece6da',
      accent: '#d4af37',
      font_heading: 'serif',
      font_body: 'sans',
    },
    {
      hero: {
        title: 'శుభ వివాహం | The Wedding',
        subtitle: 'ఒక అందమైన వేడుక | A day to remember',
      },
    },
  ),
]

// The demo wedding starts with the Telugu Melur design.
function demoSections(): Section[] {
  const fill: Overrides = {
    hero: { date_text: '20 మార్చి 2027' },
    couple: {
      groom_name: 'అర్జున్ ఉదాహరణ',
      bride_name: 'సీత ఉదాహరణ',
      groom_parents: 'శ్రీ మరియు శ్రీమతి ఉదాహరణ కుమారుడు',
      bride_parents: 'శ్రీ మరియు శ్రీమతి ఉదాహరణ కుమార్తె',
    },
    location: {
      map_url: 'https://maps.google.com/',
      waze_url: 'https://waze.com/',
    },
  }

  return TEMPLATES[0].sections.map((section) => ({
    ...section,
    settings: { ...section.settings, ...fill[section.type] },
  }))
}

function token(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(30))
  return Array.from(bytes, (b) => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36])
    .join('')
    .slice(0, 40)
}

export const newToken = token

export function seed(): MockState {
  const selectedTemplate = TEMPLATES[0]

  return {
    wedding: {
      id: 1,
      name: 'అర్జున్ & సీత',
      slug: 'arjun-seetha-demo',
      status: 'draft',
      timezone: 'Asia/Kolkata',
      locale: 'te',
    },

    events: [
      {
        id: 1,
        name: 'వివాహ వేడుక',
        starts_at: '2027-03-20T04:30:00.000Z',
        ends_at: null,
        venue_name: 'ఉదాహరణ కల్యాణ మండపం',
        venue_address: 'హైదరాబాద్, తెలంగాణ',
      },
      {
        id: 2,
        name: 'రిసెప్షన్',
        starts_at: '2027-03-20T12:30:00.000Z',
        ends_at: null,
        venue_name: 'ఉదాహరణ ఫంక్షన్ హాల్',
        venue_address: 'హైదరాబాద్, తెలంగాణ',
      },
    ],

    templates: TEMPLATES,

    invitation: {
      id: 1,
      template_id: selectedTemplate.id,
      theme: { ...selectedTemplate.theme },
      published_at: new Date().toISOString(),
      sections: demoSections(),
    },

    households: [
      {
        id: 1,
        name: 'ఉదాహరణ కుటుంబం A',
        token: token(),
        rsvp_message: 'మీకు ధన్యవాదాలు!',
        responded_at: new Date().toISOString(),
        guests: [
          { id: 1, name: 'రవి ఉదాహరణ', phone: null },
          { id: 2, name: 'లక్ష్మి ఉదాహరణ', phone: null },
        ],
      },
      {
        id: 2,
        name: 'ఉదాహరణ కుటుంబం B',
        token: token(),
        rsvp_message: null,
        responded_at: new Date().toISOString(),
        guests: [{ id: 3, name: 'కిరణ్ ఉదాహరణ', phone: null }],
      },
      {
        id: 3,
        name: 'ఉదాహరణ కుటుంబం C',
        token: token(),
        rsvp_message: null,
        responded_at: null,
        guests: [
          { id: 4, name: 'దీప్తి ఉదాహరణ', phone: null },
          { id: 5, name: 'మహేష్ ఉదాహరణ', phone: null },
        ],
      },
    ],

    rsvps: [
      { guest_id: 1, event_id: 1, attending: true, meal: 'వెజ్', dietary_notes: null },
      { guest_id: 1, event_id: 2, attending: true, meal: null, dietary_notes: null },
      { guest_id: 2, event_id: 1, attending: true, meal: null, dietary_notes: null },
      { guest_id: 2, event_id: 2, attending: false, meal: null, dietary_notes: null },
      { guest_id: 3, event_id: 1, attending: false, meal: null, dietary_notes: null },
      { guest_id: 3, event_id: 2, attending: true, meal: 'వెజ్', dietary_notes: null },
    ],
  }
}