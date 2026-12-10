import type { AppActor } from '../../../core/context'
import { NotFoundError, ValidationError } from '../../../core/errors'
import { Permission } from '#shared/utils/permissions'
import { assertMaxEvents, canUsePremiumModules, requireActor, requirePermission } from '../../access/application/policies'
import { findEventTypeById } from '../../catalog/application/list-event-types'
import {
  countOwnedEvents,
  createEventRecord,
  getOwnedEventDetail,
  listEventsByOwner,
} from '../infrastructure/event.repository'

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

export async function createEvent(
  actor: AppActor | null,
  input: {
    typeId: string
    title: string
    scheduledAt?: string | null
  },
) {
  const user = requireActor(actor)
  requirePermission(user, Permission.EventsWrite)

  const title = input.title.trim()

  if (title.length < 2) {
    throw new ValidationError('عنوان رویداد خیلی کوتاه است.')
  }

  const eventType = await findEventTypeById(input.typeId)

  if (!eventType || !eventType.isActive) {
    throw new NotFoundError('نوع رویداد معتبر نیست.')
  }

  const currentCount = await countOwnedEvents(user.id)
  assertMaxEvents(user, currentCount)

  const scheduledAt = input.scheduledAt ? new Date(input.scheduledAt) : null

  if (scheduledAt && Number.isNaN(scheduledAt.getTime())) {
    throw new ValidationError('تاریخ رویداد معتبر نیست.')
  }

  const event = await createEventRecord({
    ownerId: user.id,
    typeId: eventType.id,
    title,
    scheduledAt,
    defaultModules: eventType.defaultModules,
    canUsePremium: canUsePremiumModules(user),
  })

  return {
    id: event.id,
    title: event.title,
    status: event.status,
  }
}
