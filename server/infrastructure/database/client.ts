import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

let client: ReturnType<typeof postgres> | null = null
let db: ReturnType<typeof drizzle<typeof schema>> | null = null

export function getDb() {
  const config = useRuntimeConfig()
  const url = config.databaseUrl || process.env.DATABASE_URL

  if (!url) {
    throw createError({
      statusCode: 500,
      statusMessage: 'DATABASE_URL is not configured',
    })
  }

  if (!client || !db) {
    client = postgres(url, { max: 10 })
    db = drizzle(client, { schema })
  }

  return db
}

export async function checkDatabase() {
  try {
    const database = getDb()
    await database.execute(sql`select 1`)
    return true
  } catch {
    return false
  }
}
