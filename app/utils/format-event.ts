import type { RsvpSummary } from '#shared/types/api'

export function formatEventDate(
  iso: string | null | undefined,
  locale: string,
  timeZone = 'Asia/Tehran',
): string | null {
  if (!iso) {
    return null
  }

  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return null
  }

  return new Intl.DateTimeFormat(locale === 'fa' ? 'fa-IR' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone,
  }).format(date)
}

export function isUpcomingEvent(iso: string | null | undefined, now = Date.now()) {
  if (!iso) {
    return false
  }

  const time = new Date(iso).getTime()
  return !Number.isNaN(time) && time >= now
}

export function hasRsvpActivity(rsvp: RsvpSummary | null | undefined) {
  return Boolean(rsvp && rsvp.total > 0)
}

export function invitationTone(status: string | null | undefined) {
  switch (status) {
    case 'active':
      return 'success' as const
    case 'closed':
      return 'neutral' as const
    case 'draft':
    default:
      return 'warning' as const
  }
}

export function eventStatusTone(status: string) {
  switch (status) {
    case 'published':
      return 'success' as const
    case 'archived':
      return 'neutral' as const
    case 'draft':
    default:
      return 'warning' as const
  }
}
