import { findSessionByTokenHash } from '../infrastructure/user.repository'
import { findActorByUserId } from '../../access/infrastructure/access.repository'
import { hashSessionToken } from '../../../infrastructure/auth/session-token'
import type { AppActor } from '../../../core/context'

export async function resolveActorFromToken(
  token: string | undefined,
  sessionSecret: string,
): Promise<AppActor | null> {
  if (!token) {
    return null
  }

  const session = await findSessionByTokenHash(hashSessionToken(token, sessionSecret))

  if (!session || session.expiresAt.getTime() < Date.now()) {
    return null
  }

  return findActorByUserId(session.userId)
}
