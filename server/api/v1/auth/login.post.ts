import { z } from 'zod'
import { loginUser } from '../../../features/identity/application/login-user'
import { cookieMaxAge, SESSION_COOKIE } from '../../../infrastructure/auth/session-token'
import { getRequestMeta } from '../../../utils/auth-context'
import { handleApi } from '../../../utils/http'
import { findActorByUserId } from '../../../features/access/infrastructure/access.repository'

const schema = z.object({
  email: z.string().trim().min(3).max(255),
  password: z.string().min(8).max(128),
})

export default defineEventHandler((event) =>
  handleApi(event, async () => {
    const input = schema.parse(await readBody(event))
    const config = useRuntimeConfig(event)
    const meta = getRequestMeta(event)
    const result = await loginUser({
      email: input.email,
      password: input.password,
      sessionSecret: config.sessionSecret,
      ip: meta.ip,
      userAgent: meta.userAgent,
    })

    setCookie(event, SESSION_COOKIE, result.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: cookieMaxAge(),
    })

    const actor = await findActorByUserId(result.user.id)
    return actor
  }),
)
