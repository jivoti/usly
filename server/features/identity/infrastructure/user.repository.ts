import { eq } from 'drizzle-orm'
import { getDb } from '../../../infrastructure/database/client'
import { credentials, sessions, users } from '../../../infrastructure/database/schema'

export async function findUserByEmail(email: string) {
  const db = getDb()
  const [row] = await db.select().from(users).where(eq(users.email, email)).limit(1)
  return row ?? null
}

export async function findCredentialByUserId(userId: string) {
  const db = getDb()
  const [row] = await db.select().from(credentials).where(eq(credentials.userId, userId)).limit(1)
  return row ?? null
}

export async function createUserWithPassword(input: {
  email: string
  name: string
  passwordHash: string
}) {
  const db = getDb()

  return db.transaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({
        email: input.email,
        name: input.name,
      })
      .returning()

    await tx.insert(credentials).values({
      userId: user.id,
      passwordHash: input.passwordHash,
    })

    return user
  })
}

export async function createSessionRecord(input: {
  userId: string
  tokenHash: string
  expiresAt: Date
  ip: string | null
  userAgent: string | null
}) {
  const db = getDb()
  const [row] = await db.insert(sessions).values(input).returning()
  return row
}

export async function findSessionByTokenHash(tokenHash: string) {
  const db = getDb()
  const [row] = await db.select().from(sessions).where(eq(sessions.tokenHash, tokenHash)).limit(1)
  return row ?? null
}

export async function deleteSessionByTokenHash(tokenHash: string) {
  const db = getDb()
  await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash))
}
