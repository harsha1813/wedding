
import type { Invitation, Section } from '../types'
import { newToken, seed, type MockState } from './data'

// An in-memory stand-in for the Laravel API. It answers the same endpoints with the same response shapes
// and enforces the same validation rules as the real backend, so the real screens run on it unchanged.

export class ApiError extends Error {
  status: number
  errors: Record<string, string[]>

  constructor(status: number, errors: Record<string, string[]> = {}, message = 'Request failed') {
    super(message)
    this.status = status
    this.errors = errors
  }
}

// The demo keeps its state in this browser only (localStorage), so a copied link works in a new tab.
// Nothing leaves the device. 'Reset demo' clears it. Storage can throw (private mode), so every access is guarded.
const STORAGE_KEY = 'wedding-showcase-state-v4'

function load(): MockState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as MockState) : null
  } catch {
    return null
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // keep working in memory
  }
}

const stored = load()
let state: MockState = stored ?? seed()
if (!stored) persist()

export function resetDemo() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
  state = seed()
  persist()
}

const fail422 = (errors: Record<string, string[]>): never => {
  throw new ApiError(422, errors, 'The given data was invalid.')
}

const notFound = (): never => {
  throw new ApiError(404, {}, 'Not found')
}

const TEXT_LIMITS: Record<string, number> = {
  title: 120,
  subtitle: 160,
  date_text: 80,
  groom_name: 80,
  bride_name: 80,
  groom_parents: 160,
  bride_parents: 160,
  heading: 80,
  body: 1200,
  button_text: 40,
  text: 200,
}

const URL_KEYS = ['map_url', 'waze_url']

const ALLOWED: Record<Section['type'], string[]> = {
  hero: ['title', 'subtitle', 'date_text'],
  couple: ['groom_name', 'bride_name', 'groom_parents', 'bride_parents'],
  message: ['heading', 'body'],
  event_details: ['heading'],
  countdown: ['heading'],
  location: ['heading', 'map_url', 'waze_url'],
  rsvp: ['heading', 'button_text'],
  footer: ['text'],
}

const HEX = /^#[0-9a-fA-F]{6}$/

// Same rules as the PHP SectionTypes registry: plain text only, no angle brackets, https links, unknown keys dropped.
function cleanSections(sections: Section[], prefix = ''): Section[] {
  const errors: Record<string, string[]> = {}

  const clean = sections.map((section, i) => {
    const settings: Record<string, string | null> = {}

    for (const key of ALLOWED[section.type] ?? []) {
      const raw = section.settings?.[key]
      const value = raw === '' || raw === undefined ? null : raw
      const path = `${prefix}sections.${i}.settings.${key}`

      if (value !== null) {
        if (/[<>]/.test(value)) errors[path] = ['The format is invalid.']
        else if (URL_KEYS.includes(key) && !/^https:\/\/[^\s]+$/.test(value)) {
          errors[path] = ['The field must be a valid https URL.']
        } else if (value.length > (TEXT_LIMITS[key] ?? 500)) {
          errors[path] = [`Must not be longer than ${TEXT_LIMITS[key] ?? 500} characters.`]
        }
      }

      settings[key] = value
    }

    return { type: section.type, enabled: section.enabled, settings }
  })

  if (Object.keys(errors).length) fail422(errors)

  return clean
}

const nextId = (items: { id: number }[]) =>
  Math.max(0, ...items.map((i) => i.id)) + 1

function recordRsvp(householdId: number, body: any, withMessage: boolean) {
  const household = state.households.find((h) => h.id === householdId) ?? notFound()
  const guestIds = household!.guests.map((g) => g.id)
  const eventIds = state.events.map((e) => e.id)
  const responses: any[] = Array.isArray(body?.responses) ? body.responses : []
  const errors: Record<string, string[]> = {}

  if (responses.length === 0) errors.responses = ['Answer for at least one guest.']

  if (typeof body?.message === 'string' && /[<>]/.test(body.message)) {
    errors.message = ['The format is invalid.']
  }

  responses.forEach((r, i) => {
    if (!guestIds.includes(r.guest_id)) {
      errors[`responses.${i}.guest_id`] = ['That guest is not in this household.']
    }

    if (!eventIds.includes(r.event_id)) {
      errors[`responses.${i}.event_id`] = ['That event does not belong to this wedding.']
    }

    if (typeof r.attending !== 'boolean') {
      errors[`responses.${i}.attending`] = ['Must be yes or no.']
    }

    for (const k of ['meal', 'dietary_notes']) {
      if (typeof r[k] === 'string' && /[<>]/.test(r[k])) {
        errors[`responses.${i}.${k}`] = ['The format is invalid.']
      }
    }
  })

  if (Object.keys(errors).length) fail422(errors)

  for (const r of responses) {
    const existing = state.rsvps.find(
      (x) => x.guest_id === r.guest_id && x.event_id === r.event_id,
    )

    const row = {
      guest_id: r.guest_id,
      event_id: r.event_id,
      attending: r.attending,
      meal: r.attending ? r.meal || null : null,
      dietary_notes: r.attending ? r.dietary_notes || null : null,
    }

    if (existing) Object.assign(existing, row)
    else state.rsvps.push(row)
  }

  if (withMessage && 'message' in (body ?? {})) {
    household!.rsvp_message = body.message || null
  }

  household!.responded_at = new Date().toISOString()
}

function publicRsvp(token: string) {
  const household = state.households.find((h) => h.token === token)

  if (!household || !state.invitation?.published_at) return notFound()

  const guestIds = household.guests.map((g) => g.id)

  return {
    wedding: {
      name: state.wedding.name,
      slug: state.wedding.slug,
      locale: state.wedding.locale,
      timezone: state.wedding.timezone,
    },
    household: {
      name: household.name,
      message: household.rsvp_message,
      responded_at: household.responded_at,
    },
    events: state.events,
    guests: household.guests.map((g) => ({ id: g.id, name: g.name })),
    responses: state.rsvps.filter((r) => guestIds.includes(r.guest_id)),
  }
}

function overview() {
  const guestTotal = state.households.reduce((n, h) => n + h.guests.length, 0)

  return {
    events: state.events.map((e) => {
      const answers = state.rsvps.filter((r) => r.event_id === e.id)
      const attending = answers.filter((r) => r.attending).length
      const declined = answers.length - attending

      return {
        id: e.id,
        name: e.name,
        starts_at: e.starts_at,
        invited: guestTotal,
        attending,
        declined,
        pending: guestTotal - attending - declined,
      }
    }),

    households: [...state.households]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((h) => ({
        id: h.id,
        name: h.name,
        message: h.rsvp_message,
        responded_at: h.responded_at,
        guests: h.guests.map((g) => ({
          id: g.id,
          name: g.name,
          responses: Object.fromEntries(
            state.rsvps
              .filter((r) => r.guest_id === g.id)
              .map((r) => [
                r.event_id,
                {
                  attending: r.attending,
                  meal: r.meal,
                  dietary_notes: r.dietary_notes,
                },
              ]),
          ),
        })),
      })),
  }
}

type Handler = (m: RegExpMatchArray, body: any) => unknown

const routes: [string, RegExp, Handler][] = [
  // The real API creates a new wedding from a visitor's draft in one request.
  // The demo has one wedding, so it replaces it with a new unpublished invitation and events.
  ['POST', /^\/weddings$/, (_m, b) => {
    const draft = b?.draft
    const errors: Record<string, string[]> = {}
    const template = state.templates.find((t) => t.key === draft?.template_key)

    if (!template) {
      errors['draft.template_key'] = ['That design does not exist.']
    }

    for (const k of ['background', 'text', 'accent'] as const) {
      if (!HEX.test(draft?.theme?.[k] ?? '')) {
        errors[`draft.theme.${k}`] = ['Must be a hex colour like #aabbcc.']
      }
    }

    const events: any[] = Array.isArray(draft?.events) ? draft.events : []

    events.forEach((e, i) => {
      if (!e?.name?.trim()) errors[`draft.events.${i}.name`] = ['The event needs a name.']
      if (!e?.starts_at) errors[`draft.events.${i}.starts_at`] = ['The event needs a start time.']
    })

    if (Object.keys(errors).length) fail422(errors)

    const sections = cleanSections(draft.sections ?? [], 'draft.')
    const name = String(b?.name || 'My wedding').trim().slice(0, 120)

    state.wedding = {
      ...state.wedding,
      name,
      slug: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'wedding'}-demo`,
      locale: template!.locale,
    }

    state.events = events.map((e, i) => ({
      id: i + 1,
      name: String(e.name),
      starts_at: new Date(`${e.starts_at}:00+05:30`).toISOString(),
      ends_at: null,
      venue_name: e.venue_name || null,
      venue_address: null,
    }))

    state.invitation = {
      id: 1,
      template_id: template!.id,
      theme: draft.theme,
      published_at: null,
      sections,
    }

    state.rsvps = []

    for (const h of state.households) {
      h.responded_at = null
      h.rsvp_message = null
    }

    return state.wedding
  }],

  ['GET', /^\/weddings\/1$/, () => ({
    ...state.wedding,
    events: state.events,
  })],

  ['GET', /^\/templates$/, () => state.templates],

  ['POST', /^\/weddings\/1\/events$/, (_m, b) => {
    if (!b?.name || !b?.starts_at) {
      fail422({ name: ['Name and start time are required.'] })
    }

    // Entered as wall-clock time in the wedding's zone (UTC+5:30), stored as UTC.
    const event = {
      id: nextId(state.events),
      name: String(b.name),
      starts_at: new Date(`${b.starts_at}:00+05:30`).toISOString(),
      ends_at: null,
      venue_name: b.venue_name || null,
      venue_address: null,
    }

    state.events.push(event)
    state.events.sort((a, b2) => a.starts_at.localeCompare(b2.starts_at))

    return event
  }],

  ['GET', /^\/weddings\/1\/invitation$/, () => state.invitation ?? notFound()],

  ['POST', /^\/weddings\/1\/invitation$/, (_m, b) => {
    const template = state.templates.find((t) => t.id === b?.template_id) ?? notFound()

    const published_at = state.invitation?.published_at ?? null

    state.invitation = {
      id: 1,
      template_id: template!.id,
      theme: { ...template!.theme },
      published_at,
      sections: structuredClone(template!.sections),
    }

    state.wedding.locale = template!.locale

    return state.invitation
  }],

  ['PUT', /^\/weddings\/1\/invitation$/, (_m, b) => {
    const errors: Record<string, string[]> = {}

    for (const k of ['background', 'text', 'accent'] as const) {
      if (!HEX.test(b?.theme?.[k] ?? '')) {
        errors[`theme.${k}`] = ['Must be a hex colour like #aabbcc.']
      }
    }

    if (Object.keys(errors).length) fail422(errors)

    const inv = state.invitation ?? notFound()
    inv!.theme = b.theme
    inv!.sections = cleanSections(b.sections)

    return inv
  }],

  ['POST', /^\/weddings\/1\/invitation\/publish$/, () => {
    const inv = state.invitation ?? notFound()
    inv!.published_at = new Date().toISOString()
    return inv
  }],

  ['DELETE', /^\/weddings\/1\/invitation\/publish$/, () => {
    const inv = state.invitation ?? notFound()
    inv!.published_at = null
    return inv
  }],

  ['GET', /^\/weddings\/1\/households$/, () =>
    [...state.households].sort((a, b) => a.name.localeCompare(b.name))],

  ['POST', /^\/weddings\/1\/households$/, (_m, b) => {
    if (!b?.name?.trim()) fail422({ name: ['The name field is required.'] })

    const h = {
      id: nextId(state.households),
      name: String(b.name).trim(),
      token: newToken(),
      guests: [],
      rsvp_message: null,
      responded_at: null,
    }

    state.households.push(h)
    return h
  }],

  ['DELETE', /^\/weddings\/1\/households\/(\d+)$/, (m) => {
    const id = Number(m[1])
    const h = state.households.find((x) => x.id === id) ?? notFound()

    state.rsvps = state.rsvps.filter(
      (r) => !h!.guests.some((g) => g.id === r.guest_id),
    )

    state.households = state.households.filter((x) => x.id !== id)

    return undefined
  }],

  ['POST', /^\/weddings\/1\/households\/(\d+)\/regenerate-token$/, (m) => {
    const h = state.households.find((x) => x.id === Number(m[1])) ?? notFound()
    h!.token = newToken()
    return h
  }],

  ['POST', /^\/weddings\/1\/households\/(\d+)\/guests$/, (m, b) => {
    const h = state.households.find((x) => x.id === Number(m[1])) ?? notFound()

    if (!b?.name?.trim()) fail422({ name: ['The name field is required.'] })
    if (b.phone && !/^[0-9+\-\s()]*$/.test(b.phone)) {
      fail422({ phone: ['The phone format is invalid.'] })
    }

    const id = Math.max(
      0,
      ...state.households.flatMap((x) => x.guests.map((g) => g.id)),
    ) + 1

    const guest = {
      id,
      name: String(b.name).trim(),
      phone: b.phone || null,
    }

    h!.guests.push(guest)

    return guest
  }],

  ['DELETE', /^\/weddings\/1\/households\/(\d+)\/guests\/(\d+)$/, (m) => {
    const h = state.households.find((x) => x.id === Number(m[1])) ?? notFound()
    const gid = Number(m[2])

    h!.guests = h!.guests.filter((g) => g.id !== gid)
    state.rsvps = state.rsvps.filter((r) => r.guest_id !== gid)

    return undefined
  }],

  ['GET', /^\/weddings\/1\/rsvps$/, () => overview()],

  ['POST', /^\/weddings\/1\/households\/(\d+)\/rsvp$/, (m, b) => {
    recordRsvp(Number(m[1]), b, false)
    return undefined
  }],

  ['GET', /^\/public\/rsvp\/([\w-]+)$/, (m) => publicRsvp(m[1])],

  ['POST', /^\/public\/rsvp\/([\w-]+)$/, (m, b) => {
    const household = state.households.find((h) => h.token === m[1])

    if (!household || !state.invitation?.published_at) notFound()

    recordRsvp(household!.id, b, true)

    return publicRsvp(m[1])
  }],

  ['GET', /^\/public\/invitations\/([\w-]+)$/, (m) => {
    if (m[1] !== state.wedding.slug || !state.invitation?.published_at) notFound()

    const inv = state.invitation as Invitation

    return {
      wedding: {
        name: state.wedding.name,
        slug: state.wedding.slug,
        locale: state.wedding.locale,
        timezone: state.wedding.timezone,
      },
      theme: inv.theme,
      sections: inv.sections
        .filter((s) => s.enabled)
        .map(({ type, settings }) => ({ type, settings })),
      events: state.events,
    }
  }],
]

export async function handle<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  await new Promise((r) => setTimeout(r, 60))

  for (const [m, pattern, fn] of routes) {
    const match = m === method ? path.match(pattern) : null

    if (match) {
      const result = structuredClone(fn(match, body)) as T

      if (method !== 'GET') persist()

      return result
    }
  }

  throw new ApiError(404, {}, 'Not found')
}
