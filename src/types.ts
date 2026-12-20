export type WebsiteLanguage = 'en' | 'te'
export type InvitationLanguage = 'en' | 'te' | 'bi'
export type WeddingEvent = {
  id?: number
  name: string
  starts_at: string
  ends_at?: string | null
  venue_name: string | null
  venue_address?: string | null
}

export type Wedding = {
  id: number
  name: string
  slug: string
  status: string
  timezone: string
  locale: InvitationLanguage
  events?: WeddingEvent[]
}

export type Guest = { id: number; name: string; phone: string | null }

export type Household = { id: number; name: string; token: string; guests: Guest[] }

export type Font = 'serif' | 'sans' | 'script'

export type Theme = {
  background: string
  text: string
  accent: string
  font_heading: Font
  font_body: Font
}

export type SectionType =
  | 'hero'
  | 'couple'
  | 'message'
  | 'event_details'
  | 'countdown'
  | 'location'
  | 'rsvp'
  | 'footer'

export type Section = {
  type: SectionType
  enabled: boolean
  settings: Record<string, string | null>
}

export type Template = {
  id: number;
  key: string;
  name: string;
  locale: InvitationLanguage;
  tags: string[] | null;
  theme: Theme;
  sections: Section[];
};

export type Invitation = {
  id: number
  template_id: number | null
  theme: Theme
  published_at: string | null
  sections: Section[]
}

export type PublicInvitation = {
  wedding: Pick<Wedding, 'name' | 'slug' | 'locale' | 'timezone'>
  theme: Theme
  sections: Pick<Section, 'type' | 'settings'>[]
  events: WeddingEvent[]
}

export type RsvpAnswer = { attending: boolean; meal: string | null; dietary_notes: string | null }

export type PublicRsvp = {
  wedding: Pick<Wedding, 'name' | 'slug' | 'locale' | 'timezone'>
  household: { name: string; message: string | null; responded_at: string | null }
  events: (WeddingEvent & { id: number })[]
  guests: { id: number; name: string }[]
  responses: (RsvpAnswer & { guest_id: number; event_id: number })[]
}

export type RsvpOverview = {
  events: { id: number; name: string; starts_at: string; invited: number; attending: number; declined: number; pending: number }[]
  households: {
    id: number
    name: string
    message: string | null
    responded_at: string | null
    guests: { id: number; name: string; responses: Record<number, RsvpAnswer> }[]
  }[]
}
