import { eq } from 'drizzle-orm'
import { getDb } from '../../../infrastructure/database/client'
import { eventTypes } from '../../../infrastructure/database/schema'
import type { EventTypeSummary } from '#shared/types/api'

export async function listEventTypes(): Promise<EventTypeSummary[]> {
  const db = getDb()
  const rows = await db.select().from(eventTypes).where(eq(eventTypes.isActive, true))

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    defaultModules: row.defaultModules,
  }))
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
