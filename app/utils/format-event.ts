import type { RsvpSummary } from '#shared/types/api'

export type FormatEventDateOptions = {
  /** When false, omit clock time (date-only events must not show midnight). */
  includeTime?: boolean
}

export function formatEventDate(
  iso: string | null | undefined,
  locale: string,
  timeZone = 'Asia/Tehran',
  options: FormatEventDateOptions = {},
): string | null {
  if (!iso) {
    return null
  }

  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return null
  }

  const includeTime = options.includeTime === true

  return new Intl.DateTimeFormat(locale === 'fa' ? 'fa-IR' : 'en-GB', {
    dateStyle: 'medium',
    ...(includeTime ? { timeStyle: 'short' as const } : {}),
    timeZone,
  }).format(date)
}

/**
 * Host-facing schedule label: date only when `hasStartTime` is false;
 * never fabricates an end time.
 */
export function formatEventSchedule(input: {
  scheduledAt: string | null | undefined
  endsAt?: string | null | undefined
  hasStartTime?: boolean
  timezone?: string
  locale: string
}): string | null {
  const timeZone = input.timezone ?? 'Asia/Tehran'
  const hasStartTime = input.hasStartTime === true

  const start = formatEventDate(input.scheduledAt, input.locale, timeZone, {
    includeTime: hasStartTime,
  })

  if (!start) {
    return null
  }

  if (!hasStartTime || !input.endsAt) {
    return start
  }

  const end = formatEventDate(input.endsAt, input.locale, timeZone, {
    includeTime: true,
  })

  return end ? `${start} – ${end}` : start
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
