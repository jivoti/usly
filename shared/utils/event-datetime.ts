/** Asia/Tehran is fixed UTC+03:30 (no DST since 2022). */
export const DEFAULT_EVENT_TIMEZONE = 'Asia/Tehran'
export const TEHRAN_OFFSET = '+03:30'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TIME_PATTERN = /^\d{2}:\d{2}$/

export function isValidDateOnly(value: string) {
  if (!DATE_PATTERN.test(value)) {
    return false
  }

  const probe = new Date(`${value}T12:00:00${TEHRAN_OFFSET}`)
  if (Number.isNaN(probe.getTime())) {
    return false
  }

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: DEFAULT_EVENT_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(probe)

  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const day = parts.find((part) => part.type === 'day')?.value

  return `${year}-${month}-${day}` === value
}

export function isValidTimeOnly(value: string) {
  if (!TIME_PATTERN.test(value)) {
    return false
  }

  const [hours, minutes] = value.split(':').map(Number)
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59
}

/**
 * Combine a calendar date and optional HH:mm into an instant.
 * When time is omitted, midnight in Asia/Tehran is used.
 */
export function combineEventDateTime(date: string, time?: string | null): Date {
  if (!isValidDateOnly(date)) {
    throw new Error('INVALID_DATE')
  }

  const wallTime = time && isValidTimeOnly(time) ? time : '00:00'
  const instant = new Date(`${date}T${wallTime}:00${TEHRAN_OFFSET}`)

  if (Number.isNaN(instant.getTime())) {
    throw new Error('INVALID_DATETIME')
  }

  return instant
}

function pad(value: number) {
  return String(value).padStart(2, '0')
}

/** Split an ISO instant into date + HH:mm as seen in Asia/Tehran. */
export function splitEventDateTime(iso: string | null | undefined): {
  date: string
  time: string
} | null {
  if (!iso) {
    return null
  }

  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return null
  }

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: DEFAULT_EVENT_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ''

  const year = get('year')
  const month = get('month')
  const day = get('day')
  const hour = get('hour')
  const minute = get('minute')

  if (!year || !month || !day) {
    return null
  }

  return {
    date: `${year}-${month}-${day}`,
    time: `${pad(Number(hour))}:${pad(Number(minute))}`,
  }
}

export type EventSettingsPayload = {
  endsAt?: string | null
  hasStartTime?: boolean
}

export function readEventSettings(raw: Record<string, unknown> | null | undefined): EventSettingsPayload {
  if (!raw || typeof raw !== 'object') {
    return {}
  }

  const endsAt = typeof raw.endsAt === 'string' ? raw.endsAt : null
  const hasStartTime = raw.hasStartTime === true

  return { endsAt, hasStartTime }
}

export function writeEventSettings(input: {
  endsAt: Date | null
  hasStartTime: boolean
  previous?: Record<string, unknown> | null
}): Record<string, unknown> {
  const next: Record<string, unknown> = { ...(input.previous ?? {}) }

  if (input.endsAt) {
    next.endsAt = input.endsAt.toISOString()
  } else {
    delete next.endsAt
  }

  if (input.hasStartTime) {
    next.hasStartTime = true
  } else {
    delete next.hasStartTime
  }

  return next
}
