import { eq } from 'drizzle-orm'
import { getDb } from '../../../infrastructure/database/client'
import { eventTypes } from '../../../infrastructure/database/schema'
import type { EventTypeSummary } from '#shared/types/api'
import { EVENT_TYPE_CATALOG } from '#shared/utils/event-catalog'

const typeOrder = new Map(EVENT_TYPE_CATALOG.map((item, index) => [item.slug, index]))

export async function listEventTypes(): Promise<EventTypeSummary[]> {
  const db = getDb()
  const rows = await db.select().from(eventTypes).where(eq(eventTypes.isActive, true))

  return rows
    .map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      description: row.description,
      defaultModules: row.defaultModules,
    }))
    .sort((a, b) => (typeOrder.get(a.slug) ?? 999) - (typeOrder.get(b.slug) ?? 999))
}

export async function findEventTypeById(id: string) {
  const db = getDb()
  const [row] = await db.select().from(eventTypes).where(eq(eventTypes.id, id)).limit(1)
  return row ?? null
}

export async function findEventTypeBySlug(slug: string) {
  const db = getDb()
  const [row] = await db.select().from(eventTypes).where(eq(eventTypes.slug, slug)).limit(1)
  return row ?? null
}
