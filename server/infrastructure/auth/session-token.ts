import { createHash, randomBytes } from 'node:crypto'

const SESSION_TTL_DAYS = 30
export const SESSION_COOKIE = 'usly_session'

export function hashSessionToken(token: string, secret: string) {
  return createHash('sha256').update(`${secret}:${token}`).digest('hex')
}

export function createSessionToken() {
  return randomBytes(32).toString('hex')
}

export function sessionExpiryDate() {
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + SESSION_TTL_DAYS)
  return expiresAt
}

export function cookieMaxAge() {
  return SESSION_TTL_DAYS * 24 * 60 * 60
}
