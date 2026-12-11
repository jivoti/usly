import { and, eq } from 'drizzle-orm'
import { getDb } from '../../../infrastructure/database/client'
import { eventTypes, events, invitations } from '../../../infrastructure/database/schema'
import { NotFoundError } from '../../../core/errors'
import type { PublicInvitation } from '#shared/types/api'
import { normalizeInvitationConfig } from '#shared/utils/invitation-config'
import { DEFAULT_INVITATION_TEMPLATE_SLUG } from '#shared/utils/invitation-templates'
import { readEventSettings } from '#shared/utils/event-datetime'

export async function getPublicInvitation(token: string): Promise<PublicInvitation> {
  const db = getDb()

  const [row] = await db
    .select({
      token: invitations.publicToken,
      titleOverride: invitations.titleOverride,
      message: invitations.message,
      status: invitations.status,
      templateSlug: invitations.templateSlug,
      config: invitations.config,
      eventTitle: events.title,
      scheduledAt: events.scheduledAt,
      timezone: events.timezone,
      venueName: events.venueName,
      venueAddress: events.venueAddress,
      settings: events.settings,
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

  const settings = readEventSettings(row.settings)
  const config = normalizeInvitationConfig(row.config)

  return {
    token: row.token,
    title: row.titleOverride || row.eventTitle,
    message: row.message,
    templateSlug: row.templateSlug || DEFAULT_INVITATION_TEMPLATE_SLUG,
    config: {
      intro: config.intro ?? null,
      accent: config.accent ?? 'bronze',
      showDate: config.showDate !== false,
      showVenue: config.showVenue !== false,
    },
    event: {
      title: row.eventTitle,
      typeSlug: row.typeSlug,
      typeName: row.typeName,
      scheduledAt: row.scheduledAt?.toISOString() ?? null,
      hasStartTime: settings.hasStartTime === true,
      endsAt: settings.endsAt ?? null,
      timezone: row.timezone || 'Asia/Tehran',
      venueName: row.venueName,
      venueAddress: row.venueAddress,
    },
  }
}
