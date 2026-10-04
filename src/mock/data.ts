// ALL CONTENT HERE IS INVENTED. No real people, phone numbers, emails or venues.
// This is a frontend-only demo: nothing is sent anywhere and everything resets on reload.
import type { Invitation, Section, Theme } from '../types'

export type MockTemplate = { id: number; key: string; name: string; locale: 'ms' | 'en'; tags: string[]; theme: Theme; sections: Section[] }

export type MockEvent = { id: number; name: string; starts_at: string; ends_at: null; venue_name: string | null; venue_address: string | null }

export type MockGuest = { id: number; name: string; phone: string | null }
export type MockHousehold = { id: number; name: string; token: string; guests: MockGuest[]; rsvp_message: string | null; responded_at: string | null }
export type MockRsvp = { guest_id: number; event_id: number; attending: boolean; meal: string | null; dietary_notes: string | null }

export type MockState = {
  wedding: { id: number; name: string; slug: string; status: string; timezone: string; locale: 'ms' | 'en' }
  events: MockEvent[]
  templates: MockTemplate[]
  invitation: (Omit<Invitation, 'sections'> & { sections: Section[] }) | null
  households: MockHousehold[]
  rsvps: MockRsvp[]
}

const s = (type: Section['type'], settings: Section['settings']): Section => ({ type, enabled: true, settings })

const malay = (): Section[] => [
  s('hero', { title: 'Walimatul Urus', subtitle: 'Dengan penuh kesyukuran, kami menjemput anda', date_text: '' }),
  s('couple', { groom_name: '', bride_name: '', groom_parents: '', bride_parents: '' }),
  s('message', { heading: 'Jemputan', body: "Dengan penuh kesyukuran ke hadrat Ilahi, kami menjemput Dato'/Datin/Tuan/Puan/Encik/Cik ke majlis perkahwinan kami. Kehadiran dan doa restu anda amatlah dihargai." }),
  s('event_details', { heading: 'Butiran Majlis' }),
  s('countdown', { heading: 'Menghitung Hari' }),
  s('location', { heading: 'Lokasi', map_url: null, waze_url: null }),
  s('rsvp', { heading: 'RSVP', button_text: 'Sahkan Kehadiran' }),
  s('footer', { text: 'Terima kasih atas doa dan kehadiran anda.' }),
]

const english = (): Section[] => [
  s('hero', { title: 'We are getting married', subtitle: 'Join us as we celebrate', date_text: '' }),
  s('couple', { groom_name: '', bride_name: '', groom_parents: '', bride_parents: '' }),
  s('message', { heading: 'You are invited', body: 'We would be honoured to have you with us on our special day. Your presence and prayers mean the world to us.' }),
  s('event_details', { heading: 'Event details' }),
  s('countdown', { heading: 'Counting down' }),
  s('location', { heading: 'Location', map_url: null, waze_url: null }),
  s('rsvp', { heading: 'RSVP', button_text: 'Confirm attendance' }),
  s('footer', { text: 'Thank you for celebrating with us.' }),
]

type Overrides = Partial<Record<Section['type'], Section['settings']>>

const design = (id: number, key: string, name: string, locale: 'ms' | 'en', tags: string[], theme: Theme, overrides: Overrides = {}): MockTemplate => ({
  id,
  key,
  name,
  locale,
  tags,
  theme,
  sections: (locale === 'ms' ? malay() : english()).map((section) => ({ ...section, settings: { ...section.settings, ...overrides[section.type] } })),
})

// Mirrors backend/database/seeders/TemplateSeeder.php in the real app. Keep the two in step.
export const TEMPLATES: MockTemplate[] = [
  design(1, 'melur-ms', 'Melur (Bahasa Melayu)', 'ms', ['Traditional', 'Elegant'], { background: '#fbf7f2', text: '#3b2f2f', accent: '#9a6b4f', font_heading: 'script', font_body: 'serif' }),
  design(2, 'linen-en', 'Linen (English)', 'en', ['Minimal', 'Modern'], { background: '#ffffff', text: '#1f2937', accent: '#be123c', font_heading: 'serif', font_body: 'sans' }),
  design(3, 'seri-ms', 'Seri (Bahasa Melayu)', 'ms', ['Traditional', 'Elegant'], { background: '#f3f7f1', text: '#1f3a2e', accent: '#b8860b', font_heading: 'serif', font_body: 'serif' }, {
    hero: { title: 'Majlis Perkahwinan', subtitle: 'Dengan hormatnya mempersilakan' },
    message: { heading: 'Dengan Hormatnya' },
    footer: { text: 'Doa restu anda amat kami hargai.' },
  }),
  design(4, 'kasturi-ms', 'Kasturi (Bahasa Melayu)', 'ms', ['Modern', 'Elegant'], { background: '#14213d', text: '#f5efe6', accent: '#e0a899', font_heading: 'script', font_body: 'sans' }, {
    hero: { title: 'Walimatul Urus', subtitle: 'Bersama keluarga tercinta' },
    message: { heading: 'Salam Hormat' },
    footer: { text: 'Semoga hari bahagia ini diberkati.' },
  }),
  design(5, 'blush-en', 'Blush (English)', 'en', ['Elegant', 'Minimal'], { background: '#fff5f5', text: '#4a3040', accent: '#b5547a', font_heading: 'script', font_body: 'serif' }, {
    hero: { title: 'Save the Date', subtitle: 'We are tying the knot' },
    message: { heading: 'Come celebrate with us' },
    footer: { text: 'With love and gratitude.' },
  }),
  design(6, 'midnight-en', 'Midnight (English)', 'en', ['Modern'], { background: '#1c1c1e', text: '#ece6da', accent: '#d4af37', font_heading: 'serif', font_body: 'sans' }, {
    hero: { title: 'The Wedding of', subtitle: 'An evening to remember' },
    message: { heading: 'Join us' },
    footer: { text: 'We cannot wait to celebrate with you.' },
  }),
]

// The demo wedding starts from Melur with its own invented details filled in.
function demoSections(): Section[] {
  const fill: Overrides = {
    hero: { date_text: '20 Mac 2027' },
    couple: { groom_name: 'Farid Contoh', bride_name: 'Nadia Contoh', groom_parents: 'Putera kepada Encik dan Puan Contoh', bride_parents: 'Puteri kepada Encik dan Puan Contoh' },
    location: { map_url: 'https://maps.google.com/', waze_url: 'https://waze.com/' },
  }
  return TEMPLATES[0].sections.map((section) => ({ ...section, settings: { ...section.settings, ...fill[section.type] } }))
}

function token(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(30))
  return Array.from(bytes, (b) => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('').slice(0, 40)
}

export const newToken = token

export function seed(): MockState {
  const melur = TEMPLATES[0]
  return {
    wedding: { id: 1, name: 'Nadia & Farid', slug: 'nadia-farid-demo', status: 'draft', timezone: 'Asia/Kuala_Lumpur', locale: 'ms' },
    events: [
      { id: 1, name: 'Akad Nikah', starts_at: '2027-03-20T02:00:00.000Z', ends_at: null, venue_name: 'Masjid Contoh', venue_address: 'Jalan Contoh 1, Kuala Lumpur' },
      { id: 2, name: 'Walimatul Urus', starts_at: '2027-03-20T04:30:00.000Z', ends_at: null, venue_name: 'Dewan Contoh', venue_address: 'Jalan Contoh 2, Kuala Lumpur' },
    ],
    templates: TEMPLATES,
    invitation: { id: 1, template_id: melur.id, theme: { ...melur.theme }, published_at: new Date().toISOString(), sections: demoSections() },
    households: [
      { id: 1, name: 'Keluarga Contoh A', token: token(), rsvp_message: 'Selamat pengantin baru!', responded_at: new Date().toISOString(), guests: [{ id: 1, name: 'Aiman Contoh', phone: null }, { id: 2, name: 'Balqis Contoh', phone: null }] },
      { id: 2, name: 'Keluarga Contoh B', token: token(), rsvp_message: null, responded_at: new Date().toISOString(), guests: [{ id: 3, name: 'Daniel Contoh', phone: null }] },
      { id: 3, name: 'Keluarga Contoh C', token: token(), rsvp_message: null, responded_at: null, guests: [{ id: 4, name: 'Elin Contoh', phone: null }, { id: 5, name: 'Faris Contoh', phone: null }] },
    ],
    rsvps: [
      { guest_id: 1, event_id: 1, attending: true, meal: 'Nasi Briyani', dietary_notes: null },
      { guest_id: 1, event_id: 2, attending: true, meal: null, dietary_notes: null },
      { guest_id: 2, event_id: 1, attending: true, meal: null, dietary_notes: 'No peanuts' },
      { guest_id: 2, event_id: 2, attending: false, meal: null, dietary_notes: null },
      { guest_id: 3, event_id: 1, attending: false, meal: null, dietary_notes: null },
      { guest_id: 3, event_id: 2, attending: true, meal: 'Nasi Ayam', dietary_notes: null },
    ],
  }
}
