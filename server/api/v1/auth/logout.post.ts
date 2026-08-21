import { logoutUser } from '../../../features/identity/application/logout-user'
import { SESSION_COOKIE } from '../../../infrastructure/auth/session-token'
import { getSessionCookie } from '../../../utils/auth-context'
import { handleApi } from '../../../utils/http'

export default defineEventHandler((event) =>
  handleApi(event, async () => {
    const config = useRuntimeConfig(event)
    await logoutUser(getSessionCookie(event), config.sessionSecret)
    deleteCookie(event, SESSION_COOKIE, { path: '/' })
    return { ok: true }
  }),
)
