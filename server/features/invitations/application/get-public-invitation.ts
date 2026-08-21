import { and, eq } from 'drizzle-orm'
import { getDb } from '../../../infrastructure/database/client'
import { eventTypes, events, invitations } from '../../../infrastructure/database/schema'
import { NotFoundError } from '../../../core/errors'
import type { PublicInvitation } from '#shared/types/api'

export async function getPublicInvitation(token: string): Promise<PublicInvitation> {
  const db = getDb()

  const [row] = await db
    .select({
      token: invitations.publicToken,
      titleOverride: invitations.titleOverride,
      message: invitations.message,
      status: invitations.status,
      eventTitle: events.title,
      scheduledAt: events.scheduledAt,
      venueName: events.venueName,
      venueAddress: events.venueAddress,
      typeName: eventTypes.name,
      typeSlug: eventTypes.slug,
    })
    .from(invitations)
    .innerJoin(events, eq(invitations.eventId, events.id))
    .innerJoin(eventTypes, eq(events.typeId, eventTypes.id))
    .where(and(eq(invitations.publicToken, token), eq(invitations.status, 'active')))
    .limit(1)

  if (!row) {
    throw new NotFoundError('دعوت‌نامه پیدا نشد یا دیگر فعال نیست.')
  }

  return {
    token: row.token,
    title: row.titleOverride || row.eventTitle,
    message: row.message,
    event: {
      title: row.eventTitle,
      typeSlug: row.typeSlug,
      typeName: row.typeName,
      scheduledAt: row.scheduledAt?.toISOString() ?? null,
      venueName: row.venueName,
      venueAddress: row.venueAddress,
    },
  }
}
