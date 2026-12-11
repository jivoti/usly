import { and, desc, eq } from 'drizzle-orm'
import { getDb } from '../../../infrastructure/database/client'
import { eventTypes, events, invitations } from '../../../infrastructure/database/schema'
import { NotFoundError } from '../../../core/errors'
import type {
  InvitationDetail,
  InvitationLifecycleResult,
  InvitationWriteResult,
} from '#shared/types/api'
import type { InvitationConfig } from '#shared/types/invitation-config'
import { normalizeInvitationConfig } from '#shared/utils/invitation-config'
import { DEFAULT_INVITATION_TEMPLATE_SLUG } from '#shared/utils/invitation-templates'
import { readEventSettings } from '#shared/utils/event-datetime'

function mapConfig(raw: unknown): InvitationConfig {
  return normalizeInvitationConfig(raw)
}

export async function findOwnedInvitationDetail(
  eventId: string,
  ownerId: string,
): Promise<InvitationDetail> {
  const db = getDb()

  const [row] = await db
    .select({
      invitationId: invitations.id,
      eventId: invitations.eventId,
      status: invitations.status,
      templateSlug: invitations.templateSlug,
      titleOverride: invitations.titleOverride,
      message: invitations.message,
      config: invitations.config,
      publicToken: invitations.publicToken,
      updatedAt: invitations.updatedAt,
      eventTitle: events.title,
      eventDescription: events.description,
      scheduledAt: events.scheduledAt,
      timezone: events.timezone,
      venueName: events.venueName,
      venueAddress: events.venueAddress,
      settings: events.settings,
      typeSlug: eventTypes.slug,
      typeName: eventTypes.name,
    })
    .from(invitations)
    .innerJoin(events, eq(invitations.eventId, events.id))
    .innerJoin(eventTypes, eq(events.typeId, eventTypes.id))
    .where(and(eq(invitations.eventId, eventId), eq(events.ownerId, ownerId)))
    .orderBy(desc(invitations.createdAt))
    .limit(1)

  if (!row) {
    throw new NotFoundError('دعوت‌نامه پیدا نشد.')
  }

  const settings = readEventSettings(row.settings)
  const config = mapConfig(row.config)

  return {
    id: row.invitationId,
    eventId: row.eventId,
    status: row.status,
    templateSlug: row.templateSlug || DEFAULT_INVITATION_TEMPLATE_SLUG,
    titleOverride: row.titleOverride,
    message: row.message,
    config: {
      intro: config.intro ?? null,
      accent: config.accent ?? 'bronze',
      showDate: config.showDate !== false,
      showVenue: config.showVenue !== false,
    },
    publicToken: row.publicToken,
    updatedAt: row.updatedAt.toISOString(),
    event: {
      title: row.eventTitle,
      description: row.eventDescription,
      typeSlug: row.typeSlug,
      typeName: row.typeName,
      scheduledAt: row.scheduledAt?.toISOString() ?? null,
      hasStartTime: settings.hasStartTime === true,
      endsAt: settings.endsAt ?? null,
      timezone: row.timezone,
      venueName: row.venueName,
      venueAddress: row.venueAddress,
    },
  }
}

export async function updateOwnedInvitationDraft(input: {
  eventId: string
  ownerId: string
  templateSlug: string
  titleOverride: string | null
  message: string | null
  config: InvitationConfig
}): Promise<InvitationWriteResult> {
  const db = getDb()

  const [owned] = await db
    .select({
      invitationId: invitations.id,
      status: invitations.status,
    })
    .from(invitations)
    .innerJoin(events, eq(invitations.eventId, events.id))
    .where(and(eq(invitations.eventId, input.eventId), eq(events.ownerId, input.ownerId)))
    .orderBy(desc(invitations.createdAt))
    .limit(1)

  if (!owned) {
    throw new NotFoundError('دعوت‌نامه پیدا نشد.')
  }

  const [updated] = await db
    .update(invitations)
    .set({
      templateSlug: input.templateSlug,
      titleOverride: input.titleOverride,
      message: input.message,
      config: normalizeInvitationConfig(input.config),
      updatedAt: new Date(),
    })
    .where(eq(invitations.id, owned.invitationId))
    .returning({
      id: invitations.id,
      status: invitations.status,
      templateSlug: invitations.templateSlug,
      updatedAt: invitations.updatedAt,
    })

  if (!updated) {
    throw new NotFoundError('دعوت‌نامه پیدا نشد.')
  }

  return {
    id: updated.id,
    status: updated.status,
    templateSlug: updated.templateSlug,
    updatedAt: updated.updatedAt.toISOString(),
  }
}

export type InvitationStatus = 'draft' | 'active' | 'closed'

export async function findOwnedInvitationLifecycle(
  eventId: string,
  ownerId: string,
): Promise<{ id: string; status: InvitationStatus; publicToken: string; updatedAt: Date } | null> {
  const db = getDb()

  const [owned] = await db
    .select({
      id: invitations.id,
      status: invitations.status,
      publicToken: invitations.publicToken,
      updatedAt: invitations.updatedAt,
    })
    .from(invitations)
    .innerJoin(events, eq(invitations.eventId, events.id))
    .where(and(eq(invitations.eventId, eventId), eq(events.ownerId, ownerId)))
    .limit(1)

  if (!owned) {
    return null
  }

  return {
    id: owned.id,
    status: owned.status as InvitationStatus,
    publicToken: owned.publicToken,
    updatedAt: owned.updatedAt,
  }
}

export async function updateOwnedInvitationStatus(input: {
  invitationId: string
  nextStatus: InvitationStatus
}): Promise<InvitationLifecycleResult> {
  const db = getDb()

  const [updated] = await db
    .update(invitations)
    .set({
      status: input.nextStatus,
      updatedAt: new Date(),
    })
    .where(eq(invitations.id, input.invitationId))
    .returning({
      id: invitations.id,
      status: invitations.status,
      publicToken: invitations.publicToken,
      updatedAt: invitations.updatedAt,
    })

  if (!updated) {
    throw new NotFoundError('دعوت‌نامه پیدا نشد.')
  }

  return {
    id: updated.id,
    status: updated.status,
    publicToken: updated.publicToken,
    updatedAt: updated.updatedAt.toISOString(),
  }
}
