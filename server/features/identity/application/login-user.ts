import bcrypt from 'bcryptjs'
import { UnauthorizedError } from '../../../core/errors'
import {
  createSessionRecord,
  findCredentialByUserId,
  findUserByEmail,
} from '../infrastructure/user.repository'
import {
  createSessionToken,
  hashSessionToken,
  sessionExpiryDate,
} from '../../../infrastructure/auth/session-token'

export async function loginUser(input: {
  email: string
  password: string
  sessionSecret: string
  ip: string | null
  userAgent: string | null
}) {
  const email = input.email.trim().toLowerCase()
  const user = await findUserByEmail(email)
  const invalid = new UnauthorizedError('ایمیل یا رمز عبور نادرست است.')

  if (!user || user.status !== 'active') {
    throw invalid
  }

  const credential = await findCredentialByUserId(user.id)

  if (!credential) {
    throw invalid
  }

  const matches = await bcrypt.compare(input.password, credential.passwordHash)

  if (!matches) {
    throw invalid
  }

  const token = createSessionToken()
  const tokenHash = hashSessionToken(token, input.sessionSecret)

  await createSessionRecord({
    userId: user.id,
    tokenHash,
    expiresAt: sessionExpiryDate(),
    ip: input.ip,
    userAgent: input.userAgent,
  })

  return {
    token,
    user,
  }
}
