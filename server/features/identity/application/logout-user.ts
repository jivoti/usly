import { deleteSessionByTokenHash } from '../infrastructure/user.repository'
import { hashSessionToken } from '../../../infrastructure/auth/session-token'

export async function logoutUser(token: string | undefined, sessionSecret: string) {
  if (!token) {
    return
  }

  await deleteSessionByTokenHash(hashSessionToken(token, sessionSecret))
}
