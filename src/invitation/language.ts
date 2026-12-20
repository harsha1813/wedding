import type { InvitationLanguage } from '../types'

export const languageName = (locale: InvitationLanguage): string => {
  switch (locale) {
    case 'te':
      return 'తెలుగు'
    case 'bi':
      return 'తెలుగు + English'
    case 'en':
    default:
      return 'English'
  }
}