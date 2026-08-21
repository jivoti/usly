import type { H3Event } from 'h3'
import { getCookie, getRequestHeader, getRequestIP } from 'h3'
import type { AppActor, RequestMeta } from '../core/context'
import { SESSION_COOKIE } from '../infrastructure/auth/session-token'
import { resolveActorFromToken } from '../features/identity/application/resolve-actor'

declare module 'h3' {
  interface H3EventContext {
    actor?: AppActor | null
  }
}

export function getRequestMeta(event: H3Event): RequestMeta {
  return {
    ip: getRequestIP(event, { xForwardedFor: true }) ?? null,
    userAgent: getRequestHeader(event, 'user-agent') ?? null,
  }
}

export async function getActor(event: H3Event): Promise<AppActor | null> {
  if (event.context.actor !== undefined) {
    return event.context.actor
  }

  const config = useRuntimeConfig(event)
  const token = getCookie(event, SESSION_COOKIE)
  const actor = await resolveActorFromToken(token, config.sessionSecret)
  event.context.actor = actor
  return actor
}

export function getSessionCookie(event: H3Event) {
  return getCookie(event, SESSION_COOKIE)
}
