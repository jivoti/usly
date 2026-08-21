import { and, count, desc, eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../../../infrastructure/database/client'
import {
  eventModules,
  eventTypes,
  events,
  invitations,
  moduleDefinitions,
} from '../../../infrastructure/database/schema'
import type { EventSummary } from '#shared/types/api'
import { NotFoundError } from '../../../core/errors'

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
      createdAt: events.createdAt,
      typeSlug: eventTypes.slug,
      typeName: eventTypes.name,
    })
    .from(events)
    .innerJoin(eventTypes, eq(events.typeId, eventTypes.id))
    .where(eq(events.ownerId, ownerId))
    .orderBy(desc(events.createdAt))

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    status: row.status,
    scheduledAt: row.scheduledAt?.toISOString() ?? null,
    type: {
      slug: row.typeSlug,
      name: row.typeName,
    },
    createdAt: row.createdAt.toISOString(),
  }))
}

export async function createEventRecord(input: {
  ownerId: string
  typeId: string
  title: string
  scheduledAt: Date | null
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
        scheduledAt: input.scheduledAt,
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

    await tx.insert(invitations).values({
      eventId: event.id,
      publicToken: nanoid(12),
      status: 'active',
    })

    return event
  })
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
