import { and, count, desc, eq, inArray, sql } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../../../infrastructure/database/client'
import {
  eventModules,
  eventTypes,
  events,
  guests,
  invitations,
  moduleDefinitions,
} from '../../../infrastructure/database/schema'
import type { EventDetail, EventSummary, RsvpSummary } from '#shared/types/api'
import { NotFoundError } from '../../../core/errors'
import { readEventSettings } from '#shared/utils/event-datetime'

const emptyRsvp = (): RsvpSummary => ({
  total: 0,
  pending: 0,
  accepted: 0,
  declined: 0,
  maybe: 0,
})

function mapRsvp(row: {
  total: number | string | null
  pending: number | string | null
  accepted: number | string | null
  declined: number | string | null
  maybe: number | string | null
} | undefined): RsvpSummary {
  if (!row) {
    return emptyRsvp()
  }

  return {
    total: Number(row.total ?? 0),
    pending: Number(row.pending ?? 0),
    accepted: Number(row.accepted ?? 0),
    declined: Number(row.declined ?? 0),
    maybe: Number(row.maybe ?? 0),
  }
}

async function rsvpByEventIds(eventIds: string[]): Promise<Map<string, RsvpSummary>> {
  const result = new Map<string, RsvpSummary>()

  if (eventIds.length === 0) {
    return result
  }

  const db = getDb()
  const rows = await db
    .select({
      eventId: guests.eventId,
      total: count(),
      pending: sql<number>`count(*) filter (where ${guests.rsvpStatus} = 'pending')`,
      accepted: sql<number>`count(*) filter (where ${guests.rsvpStatus} = 'accepted')`,
      declined: sql<number>`count(*) filter (where ${guests.rsvpStatus} = 'declined')`,
      maybe: sql<number>`count(*) filter (where ${guests.rsvpStatus} = 'maybe')`,
    })
    .from(guests)
    .where(inArray(guests.eventId, eventIds))
    .groupBy(guests.eventId)

  for (const row of rows) {
    result.set(row.eventId, mapRsvp(row))
  }

  return result
}

async function invitationStatusByEventIds(eventIds: string[]): Promise<Map<string, string>> {
  const result = new Map<string, string>()

  if (eventIds.length === 0) {
    return result
  }

  const db = getDb()
  const rows = await db
    .select({
      eventId: invitations.eventId,
      status: invitations.status,
      createdAt: invitations.createdAt,
    })
    .from(invitations)
    .where(inArray(invitations.eventId, eventIds))
    .orderBy(desc(invitations.createdAt))

  for (const row of rows) {
    if (!result.has(row.eventId)) {
      result.set(row.eventId, row.status)
    }
  }

  return result
}

export async function countOwnedEvents(ownerId: string) {
  const db = getDb()
  const [row] = await db
    .select({ value: count() })
    .from(events)
    .where(eq(events.ownerId, ownerId))

  return Number(row?.value ?? 0)
}

export async function listEventsByOwner(ownerId: string): Promise<EventSummary[]> {
  const db = getDb()
  const rows = await db
    .select({
      id: events.id,
      title: events.title,
      status: events.status,
      scheduledAt: events.scheduledAt,
      timezone: events.timezone,
      settings: events.settings,
      createdAt: events.createdAt,
      typeSlug: eventTypes.slug,
      typeName: eventTypes.name,
    })
    .from(events)
    .innerJoin(eventTypes, eq(events.typeId, eventTypes.id))
    .where(eq(events.ownerId, ownerId))
    .orderBy(desc(events.createdAt))

  const ids = rows.map((row) => row.id)
  const [rsvpMap, invitationMap] = await Promise.all([
    rsvpByEventIds(ids),
    invitationStatusByEventIds(ids),
  ])

  return rows.map((row) => {
    const settings = readEventSettings(row.settings)

    return {
      id: row.id,
      title: row.title,
      status: row.status,
      scheduledAt: row.scheduledAt?.toISOString() ?? null,
      timezone: row.timezone,
      hasStartTime: settings.hasStartTime === true,
      type: {
        slug: row.typeSlug,
        name: row.typeName,
      },
      invitationStatus: invitationMap.get(row.id) ?? null,
      rsvp: rsvpMap.get(row.id) ?? emptyRsvp(),
      createdAt: row.createdAt.toISOString(),
    }
  })
}

export async function getOwnedEventDetail(eventId: string, ownerId: string): Promise<EventDetail> {
  const db = getDb()
  const [row] = await db
    .select({
      id: events.id,
      title: events.title,
      description: events.description,
      status: events.status,
      scheduledAt: events.scheduledAt,
      timezone: events.timezone,
      venueName: events.venueName,
      venueAddress: events.venueAddress,
      settings: events.settings,
      createdAt: events.createdAt,
      updatedAt: events.updatedAt,
      typeSlug: eventTypes.slug,
      typeName: eventTypes.name,
    })
    .from(events)
    .innerJoin(eventTypes, eq(events.typeId, eventTypes.id))
    .where(and(eq(events.id, eventId), eq(events.ownerId, ownerId)))
    .limit(1)

  if (!row) {
    throw new NotFoundError('رویداد پیدا نشد.')
  }

  const [rsvpMap, invitationMap] = await Promise.all([
    rsvpByEventIds([row.id]),
    invitationStatusByEventIds([row.id]),
  ])

  const settings = readEventSettings(row.settings)

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    scheduledAt: row.scheduledAt?.toISOString() ?? null,
    timezone: row.timezone,
    venueName: row.venueName,
    venueAddress: row.venueAddress,
    endsAt: settings.endsAt ?? null,
    hasStartTime: settings.hasStartTime === true,
    type: {
      slug: row.typeSlug,
      name: row.typeName,
    },
    invitationStatus: invitationMap.get(row.id) ?? null,
    rsvp: rsvpMap.get(row.id) ?? emptyRsvp(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export async function createEventRecord(input: {
  ownerId: string
  typeId: string
  title: string
  description: string | null
  scheduledAt: Date
  timezone: string
  venueName: string | null
  venueAddress: string | null
  settings: Record<string, unknown>
  defaultModules: string[]
  canUsePremium: boolean
}) {
  const db = getDb()

  return db.transaction(async (tx) => {
    const [event] = await tx
      .insert(events)
      .values({
        ownerId: input.ownerId,
        typeId: input.typeId,
        title: input.title,
        description: input.description,
        scheduledAt: input.scheduledAt,
        timezone: input.timezone,
        venueName: input.venueName,
        venueAddress: input.venueAddress,
        settings: input.settings,
        status: 'draft',
      })
      .returning()

    const modules = await tx.select().from(moduleDefinitions)
    const allowed = modules.filter((module) => {
      if (!input.defaultModules.includes(module.slug)) {
        return false
      }

      if (module.isPremium && !input.canUsePremium) {
        return false
      }

      return true
    })

    if (allowed.length > 0) {
      await tx.insert(eventModules).values(
        allowed.map((module, index) => ({
          eventId: event.id,
          moduleId: module.id,
          isEnabled: true,
          sortOrder: index,
        })),
      )
    }

    // Draft invitation shell — not published / not publicly active.
    await tx.insert(invitations).values({
      eventId: event.id,
      publicToken: nanoid(21),
      status: 'draft',
      templateSlug: 'classic-warm',
      config: {},
    })

    return event
  })
}

export async function updateOwnedEventRecord(input: {
  eventId: string
  ownerId: string
  typeId: string
  title: string
  description: string | null
  scheduledAt: Date
  timezone: string
  venueName: string | null
  venueAddress: string | null
  settings: Record<string, unknown>
}) {
  const db = getDb()

  const [updated] = await db
    .update(events)
    .set({
      typeId: input.typeId,
      title: input.title,
      description: input.description,
      scheduledAt: input.scheduledAt,
      timezone: input.timezone,
      venueName: input.venueName,
      venueAddress: input.venueAddress,
      settings: input.settings,
      updatedAt: new Date(),
    })
    .where(and(eq(events.id, input.eventId), eq(events.ownerId, input.ownerId)))
    .returning()

  if (!updated) {
    throw new NotFoundError('رویداد پیدا نشد.')
  }

  return updated
}

export async function findOwnedEvent(eventId: string, ownerId: string) {
  const db = getDb()
  const [row] = await db
    .select()
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.ownerId, ownerId)))
    .limit(1)

  if (!row) {
    throw new NotFoundError('رویداد پیدا نشد.')
  }

  return row
}
