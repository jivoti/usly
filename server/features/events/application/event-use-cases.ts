import type { AppActor } from '../../../core/context'
import { NotFoundError, ValidationError } from '../../../core/errors'
import { Permission } from '#shared/utils/permissions'
import { assertMaxEvents, canUsePremiumModules, requireActor, requirePermission } from '../../access/application/policies'
import { findEventTypeById } from '../../catalog/application/list-event-types'
import type { EventWriteInput } from '#shared/schemas/event-write'
import {
  combineEventDateTime,
  DEFAULT_EVENT_TIMEZONE,
  writeEventSettings,
} from '#shared/utils/event-datetime'
import {
  countOwnedEvents,
  createEventRecord,
  findOwnedEvent,
  getOwnedEventDetail,
  listEventsByOwner,
  updateOwnedEventRecord,
} from '../infrastructure/event.repository'

function resolveSchedule(input: EventWriteInput) {
  const timezone = input.timezone?.trim() || DEFAULT_EVENT_TIMEZONE
  const hasStartTime = Boolean(input.startTime)

  let scheduledAt: Date
  let endsAt: Date | null = null

  try {
    scheduledAt = combineEventDateTime(input.date, input.startTime)
  } catch {
    throw new ValidationError('تاریخ رویداد معتبر نیست.')
  }

  if (input.endTime) {
    if (!input.startTime) {
      throw new ValidationError('برای تعیین پایان، ساعت شروع لازم است.')
    }

    try {
      endsAt = combineEventDateTime(input.date, input.endTime)
    } catch {
      throw new ValidationError('ساعت پایان معتبر نیست.')
    }

    if (endsAt.getTime() < scheduledAt.getTime()) {
      throw new ValidationError('ساعت پایان نمی‌تواند قبل از ساعت شروع باشد.')
    }
  }

  return { timezone, hasStartTime, scheduledAt, endsAt }
}

export async function listMyEvents(actor: AppActor | null) {
  const user = requireActor(actor)
  requirePermission(user, Permission.EventsRead)
  return listEventsByOwner(user.id)
}

export async function getMyEvent(actor: AppActor | null, eventId: string) {
  const user = requireActor(actor)
  requirePermission(user, Permission.EventsRead)
  return getOwnedEventDetail(eventId, user.id)
}

export async function createEvent(actor: AppActor | null, input: EventWriteInput) {
  const user = requireActor(actor)
  requirePermission(user, Permission.EventsWrite)

  const eventType = await findEventTypeById(input.typeId)

  if (!eventType || !eventType.isActive) {
    throw new NotFoundError('نوع رویداد معتبر نیست.')
  }

  const currentCount = await countOwnedEvents(user.id)
  assertMaxEvents(user, currentCount)

  const { timezone, hasStartTime, scheduledAt, endsAt } = resolveSchedule(input)

  const event = await createEventRecord({
    ownerId: user.id,
    typeId: eventType.id,
    title: input.title,
    description: input.description ?? null,
    scheduledAt,
    timezone,
    venueName: input.venueName ?? null,
    venueAddress: input.venueAddress ?? null,
    settings: writeEventSettings({
      endsAt,
      hasStartTime,
    }),
    defaultModules: eventType.defaultModules,
    canUsePremium: canUsePremiumModules(user),
  })

  return {
    id: event.id,
    title: event.title,
    status: event.status,
  }
}

export async function updateMyEvent(
  actor: AppActor | null,
  eventId: string,
  input: EventWriteInput,
) {
  const user = requireActor(actor)
  requirePermission(user, Permission.EventsWrite)

  const existing = await findOwnedEvent(eventId, user.id)

  const eventType = await findEventTypeById(input.typeId)

  if (!eventType || !eventType.isActive) {
    throw new NotFoundError('نوع رویداد معتبر نیست.')
  }

  const { timezone, hasStartTime, scheduledAt, endsAt } = resolveSchedule(input)

  // Preserve unrelated settings keys; never touch invitation rows here.
  const settings = writeEventSettings({
    endsAt,
    hasStartTime,
    previous: existing.settings as Record<string, unknown>,
  })

  const updated = await updateOwnedEventRecord({
    eventId,
    ownerId: user.id,
    typeId: eventType.id,
    title: input.title,
    description: input.description ?? null,
    scheduledAt,
    timezone,
    venueName: input.venueName ?? null,
    venueAddress: input.venueAddress ?? null,
    settings,
  })

  return {
    id: updated.id,
    title: updated.title,
    status: updated.status,
  }
}
