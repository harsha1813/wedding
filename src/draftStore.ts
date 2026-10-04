import type { Section, Theme } from './types'

// A visitor's card in progress lives only in this browser. It is sent to the server once, after they sign up.

export type DraftEvent = { name: string; starts_at: string; venue_name: string }

export type Draft = {
  templateKey: string
  theme: Theme
  sections: Section[]
  event: DraftEvent
  savedAt: number
}

type Store = { last: string | null; drafts: Record<string, Draft> }

const STORAGE_KEY = 'wedding-system-draft-v1'
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000

export const emptyEvent: DraftEvent = { name: '', starts_at: '', venue_name: '' }

// Storage can throw (private mode, blocked cookies) or hold something that is not ours, so every access is guarded.
function read(): Store {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (parsed && typeof parsed === 'object' && parsed.drafts && typeof parsed.drafts === 'object') return parsed as Store
  } catch {
    // fall through to an empty store
  }
  return { last: null, drafts: {} }
}

function write(store: Store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch {
    // The draft still works for this visit; it just will not survive a reload.
  }
}

const fresh = (d: Draft | undefined): d is Draft => !!d && typeof d.savedAt === 'number' && Date.now() - d.savedAt < MAX_AGE_MS

export function loadDraft(templateKey: string): Draft | null {
  const draft = read().drafts[templateKey]
  return fresh(draft) && Array.isArray(draft.sections) && draft.theme ? draft : null
}

/** The draft the visitor was last working on: the one to send when they sign up. */
export function loadLastDraft(): Draft | null {
  const { last } = read()
  return last ? loadDraft(last) : null
}

export function saveDraft(draft: Omit<Draft, 'savedAt'>) {
  const store = read()
  store.drafts[draft.templateKey] = { ...draft, savedAt: Date.now() }
  store.last = draft.templateKey
  write(store)
}

export function clearDraft(templateKey: string) {
  const store = read()
  delete store.drafts[templateKey]
  if (store.last === templateKey) store.last = null
  write(store)
}
